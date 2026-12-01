/* Maharashtra Connect: Katta (कट्टा), the Konkan discussion place (owner, 2026-11-03; replaces Bites; docs/designs/katta-plan.md,
   mockups/11-katta.png). A post has up to 500 letters and an optional photo; it can be a Question (the asker marks one
   reply Helpful) or a Poll (2-4 answers, 1/3/7 days, results after voting, votes private). Up to 2 links (they open in the
   phone's browser) and 3 @tags. Like, reply, share, follow. Feed: Near me, All Maharashtra, Following, Questions. Report,
   Mute and Block; 3 reports hide a post until the admin decides (admin.exe → Katta). In-app alerts under the bell for
   replies, @tags and helpful answers. Posts stay for ever; old Bites show as posts with a photo.
   Database: supabase/migrations/0045_katta.sql (on the Bites tables). Jobs (js/jobs.js) are posts of kind 'job'.
   After every 10 posts an ad card (every 25 for subscribers, none for a subscribed seller: adPolicy() in js/ads.js):
   a seller's live banner ad, else the house ad (site_settings.bite_ad: off / paid / all). No Google ads here.
   A classic script loaded before the main one; it uses the main script's globals only inside functions. */
"use strict";

// place: '' = All Konkan (the default), else a station key. today: the newest automatic posts (shown apart from the feed).
const BITE = { list: [], more: true, loading: false, tab: 'all', place: '', today: [], who: null, liked: new Set(), following: null, followers: {}, followBusy: new Set(), draft: null,
  polls: {}, replies: {}, blocks: null, alerts: [], unseen: 0, compose: {} };
const BITE_PAGE = 20, BITE_AD_EVERY = 10;
const BITE_COLS = 'id,user_id,author_username,path,kind,seconds,caption,likes,comments,created_at,station_key,is_question,helpful_id,poll_options,poll_ends,job,expires_at,auto';
const fromBite = r => ({ id: r.id, user: r.user_id, name: r.author_username || 'user', username: r.author_username || '', path: r.path, kind: r.kind,
  seconds: r.seconds, caption: r.caption || '', likes: r.likes || 0, comments: r.comments || 0, at: Date.parse(r.created_at),
  station: r.station_key || '', q: !!r.is_question, helpful: r.helpful_id || null, opts: r.poll_options || null,
  ends: r.poll_ends ? Date.parse(r.poll_ends) : 0, job: r.job || null, until: r.expires_at && r.expires_at !== 'infinity' ? Date.parse(r.expires_at) : 0,
  auto: !!r.auto }); // auto: posted by the automatic Katta job (0047, tools/katta_auto.py), shown as Maharashtra Connect
const biteUrl = path => sb.storage.from('bites').getPublicUrl(path).data.publicUrl;
const onKatta = () => S.view.name === 'bites' || S.view.name === 'jobs';
const findPost = id => BITE.list.find(x => x.id === id) || BITE.today.find(x => x.id === id) || (typeof JOB !== 'undefined' ? JOB.list.find(x => x.id === id) : null);
const kRedraw = () => { drawBites(); if (typeof drawJobs === 'function') drawJobs(); };
const kOpen = id => { const b = findPost(id); go(b && b.kind === 'job' ? 'jobs' : 'bites', { id }); };

/* ---------- text: @tags and web addresses ---------- */
const K_URL = /(?:https?:\/\/|www\.)[^\s<>"']+/gi;
function kUrl(raw) {
  try {
    const u = new URL(/^www\./i.test(raw) ? 'https://' + raw : raw);
    if (!/^https?:$/.test(u.protocol)) return null;
    return { href: u.href, host: u.hostname.replace(/^www\./, ''), path: (u.pathname + u.search).replace(/^\/$/, '').slice(0, 48) };
  } catch (e) { return null; }
}
const kPlain = s => esc(s).replace(/(^|[^a-zA-Z0-9_.@])@([a-zA-Z0-9_.]{3,24})/g, '$1<b class="kmention">@$2</b>');
// A post shows its links as cards under the text (inline = false); a reply keeps them in the text.
function kText(text, inline) {
  const src = text || '', out = []; let last = 0;
  for (const m of src.matchAll(K_URL)) {
    const raw = m[0].replace(/[).,!?;:]+$/, ''), l = kUrl(raw);
    out.push(kPlain(src.slice(last, m.index)));
    last = m.index + raw.length;
    out.push(!l ? kPlain(raw) : inline ? `<a class="kurl" href="${esc(l.href)}" target="_blank" rel="noopener nofollow ugc">${esc(l.host + l.path)}</a>` : '');
  }
  out.push(kPlain(src.slice(last)));
  return out.join('').trim();
}
// A link to one of our comic strips shows the whole strip as a picture, readable in the feed (owner, 25 Nov 2026:
// "one rectangle where everything is readable, not a link"); a tap opens the strip's page.
const kComic = l => { const m = /maharashtra-connect.example$/.test(l.host) && /^\/(?:mr\/)?comic\/(\d+)$/.exec(l.path); return m && m[1]; };
const kCards = text => [...(text || '').matchAll(K_URL)].map(m => kUrl(m[0].replace(/[).,!?;:]+$/, ''))).filter(Boolean).slice(0, 2)
  .map(l => kComic(l)
    ? `<a class="kcomic" href="${esc(l.path)}"><img src="/comic/strips/${kComic(l)}.webp" alt="मन्याची वाडी #${kComic(l)}" loading="lazy" width="1600" height="803"></a>`
    : `<a class="klink" href="${esc(l.href)}" target="_blank" rel="noopener nofollow ugc">${ic('ext')}<span><b>${esc(l.host + l.path)}</b><small>${t('bt.opensBrowser')}</small></span></a>`).join('');

/* ---------- loading ---------- */
async function loadFollowing() {
  if (!S.user || BITE.following) return;
  const { data } = await sb.from('follows').select('followee_id').eq('follower_id', S.user.id).limit(2000);
  BITE.following = new Set((data || []).map(x => x.followee_id));
}
async function loadBlocks() {
  if (!S.user || BITE.blocks) return;
  const { data } = await sb.from('katta_blocks').select('other_id,kind').eq('user_id', S.user.id).limit(2000);
  BITE.blocks = new Map((data || []).map(x => [x.other_id, x.kind]));
}
async function loadPolls(list) {
  const ids = list.filter(b => b.kind === 'poll').map(b => b.id); if (!ids.length) return;
  const { data } = await sb.rpc('poll_counts', { p_ids: ids });
  (data || []).forEach(r => { BITE.polls[r.bite_id] = { total: r.total, counts: r.counts, mine: r.mine }; });
}
async function loadLikes(list) {
  if (!S.user || !list.length) return;
  const { data } = await sb.from('bite_likes').select('bite_id').in('bite_id', list.map(b => b.id));
  (data || []).forEach(x => BITE.liked.add(x.bite_id));
}
// The next 20 posts for the open tab (Near me, All Konkan, Following, Questions) or one person's page.
async function loadBites(reset) {
  if (!sb || BITE.loading) return;
  let again = false;
  if (reset) Object.assign(BITE, { list: [], more: true, autoFeed: false });
  if (!BITE.more) return;
  BITE.loading = true;
  try {
    await Promise.all([loadFollowing(), loadBlocks()]);
    let q = sb.from('bites').select(BITE_COLS).neq('kind', 'job').eq('hidden', false);
    if (BITE.who) q = q.eq('user_id', BITE.who);
    // All posts is one feed: people's posts and Maharashtra Connect's automatic posts together, newest first (owner,
    // 24 Nov 2026: only one post showed, the rest hid behind the Poll / Question buttons; "it should be effortless").
    else if (BITE.tab === 'all') BITE.autoFeed = true;
    else if (!BITE.autoFeed) q = q.eq('auto', false); // Following: people only
    if (!BITE.who && BITE.place) q = q.eq('station_key', BITE.place);

    if (!BITE.who && BITE.tab === 'following') {
      const ids = [...(BITE.following || [])];
      if (!ids.length) { BITE.more = false; return; }
      q = q.in('user_id', ids.slice(0, 300));
    }
    const { data, error } = await q.order('created_at', { ascending: false }).range(BITE.list.length, BITE.list.length + BITE_PAGE - 1);
    if (error) throw error;
    // Nobody's post in All Konkan yet: the feed shows every automatic post instead, old ones too (owner, 12 Nov 2026:
    // "all the old posts have vanished"), until people's posts take over.
    if (!data.length && !BITE.list.length && !BITE.autoFeed && !BITE.who && BITE.tab === 'all' && !BITE.place) { BITE.autoFeed = true; again = true; return; }
    const fresh = data.map(fromBite).filter(b => !BITE.list.some(x => x.id === b.id));
    BITE.list.push(...fresh);
    BITE.more = data.length === BITE_PAGE;
    await Promise.all([loadLikes(fresh), loadPolls(fresh)]);
  } catch (e) { toast(niceError(e)); BITE.more = false; }
  finally { BITE.loading = false; if (again) loadBites(); else if (S.view.name === 'bites') drawBites(); }
}
async function loadOneBite(id) {
  await loadBlocks();
  const { data } = await sb.from('bites').select(BITE_COLS).eq('id', id).maybeSingle();
  if (data && !BITE.list.some(x => x.id === id)) BITE.list.unshift(fromBite(data));
  if (data) await Promise.all([loadLikes([fromBite(data)]), loadPolls([fromBite(data)])]);
  BITE.single = data ? id : 'missing';
  if (onKatta()) drawBites();
}
async function loadReplies(id) {
  const { data, error } = await sb.from('bite_comments').select('id,user_id,author_username,body,created_at').eq('bite_id', id).eq('hidden', false).order('created_at').limit(300);
  BITE.replies[id] = error ? [] : data;
  if (onKatta()) drawBites();
}
async function loadPerson(id) {
  const [{ count: fol }, { count: ing }] = await Promise.all([
    sb.from('follows').select('follower_id', { count: 'exact', head: true }).eq('followee_id', id),
    sb.from('follows').select('followee_id', { count: 'exact', head: true }).eq('follower_id', id),
  ]);
  BITE.followers[id] = { followers: fol || 0, following: ing || 0 };
  if (S.view.name === 'bites') drawBites();
}
// In-app alerts: a reply to your post, an @tag, your answer marked helpful. The count shows on the Katta tab.
async function loadAlerts() {
  if (!S.user || !sb) return;
  BITE.alertsAt = Date.now();
  const { data, error } = await sb.from('katta_alerts').select('id,kind,bite_id,from_username,snippet,seen,created_at').order('created_at', { ascending: false }).limit(50);
  if (error) return;
  const before = BITE.unseen;
  BITE.alerts = data; BITE.unseen = data.filter(a => !a.seen).length;
  if (before !== BITE.unseen) renderHeader();
  document.querySelectorAll('.kbell').forEach(x => { x.outerHTML = bellBtn(); });
}

/* ---------- screen ---------- */
function biteAdCard(n) {
  const mode = CACHE.settings?.bite_ad || 'all'; if (mode === 'off') return '';
  const a = pickAd('banner'), b = a && getBiz(a.bizId); // seller banners show between posts too (pop-up ads stay in the pop-up)
  if (b) return `<article class="bite bitead" data-adid="${esc(a.id)}"><header><span class="adtag">AD</span><b>${esc(b.name)}</b></header>
    ${a.photo ? `<img class="bmedia" src="${esc(a.photo)}" alt="" loading="lazy">` : `<div class="bmedia">${cover(b, 300)}</div>`}
    <p class="bcap"><b>${esc(a.title || b.name)}</b> ${esc(a.text || `${bizType(b)} · ${b.gaon}, ${stName(b.station)}`)}</p>
    <div class="bacts"><button type="button" class="btn primary sm" data-adgo="${esc(a.id)}">${ctaLabel(adCta(a, b))}</button></div></article>`;
  if (mode !== 'all' || !adPolicy('bites').houseAllowed) return '';
  return `<article class="bite bitead house"><header><span class="adtag">AD</span><b>Maharashtra Connect</b></header>
    <div class="bhouse"><h3>${t('bt.houseT')}</h3><p>${t('bt.houseS')}</p><button type="button" class="btn primary" data-go="list">${ic('plus')}${t('nav.list')}</button></div></article>`;
}
const kLeft = ts => { const h = Math.max(1, Math.round((ts - Date.now()) / 36e5)); const d = Math.round(h / 24); return h < 24 ? t('bt.hoursLeft', { n: h }) : d === 1 ? t('bt.dayLeft') : t('bt.daysLeft', { n: d }); };
function pollHTML(b) {
  const p = BITE.polls[b.id], open = b.ends > Date.now(), total = p ? p.total : 0, when = open ? kLeft(b.ends) : t('bt.pollClosed');
  if (p && p.counts) return `<div class="kpoll">${b.opts.map((o, i) => {
      const pc = total ? Math.round((p.counts[i] || 0) * 100 / total) : 0;
      return `<div class="kopt res${p.mine === i ? ' mine' : ''}" style="--w:${pc}%"><span>${p.mine === i ? '✓ ' : ''}${esc(o)}</span><b class="tnum">${pc}%</b></div>`;
    }).join('')}<small>${t('bt.votes', { n: total })}${p.mine != null ? ' · ' + t('bt.youVoted') : ''} · ${when} · ${t('bt.private')}</small></div>`;
  return `<div class="kpoll">${b.opts.map((o, i) => `<button type="button" class="kopt" data-bvote="${esc(b.id)}" data-i="${i}" ${open ? '' : 'disabled'}>${esc(o)}</button>`).join('')}
    <small>${t('bt.votes', { n: total })} · ${when}${open ? ' · ' + t('bt.tapVote') : ''}</small></div>`;
}
function biteCard(b, full) {
  if (b.kind === 'job') return jobCard(b, full);
  const liked = BITE.liked.has(b.id), tag = b.q ? `<span class="ktag q">${t('bt.question')}</span> ` : b.kind === 'poll' ? `<span class="ktag p">${t('bt.poll')}</span> ` : '';
  const text = kText(b.caption);
  return `<article class="bite kpost" data-bite="${esc(b.id)}">
    <header>
      ${b.auto ? `<span class="bwho"><span class="av kc">KC</span><span><b>Maharashtra Connect</b><small>${ago(b.at)}</small></span></span>`
      : `<button type="button" class="bwho" data-bperson="${esc(b.user)}"><span class="av" style="background:${avColor(b.name)}">${esc(initials(b.name))}</span>
        <span><b>@${esc(b.name)}</b><small>${b.station ? esc(stName(b.station)) + ' · ' : ''}${ago(b.at)}</small></span></button>`}
      ${b.auto || S.user && b.user === S.user.id ? '' : BITE.following?.has(b.user) // Follow next to the name, like Instagram (owner, 22 Nov 2026)
        ? `<button type="button" class="kfollow on" data-bunfollow="${esc(b.user)}">${t('bt.followingShort')}</button>`
        : `<button type="button" class="kfollow" data-bfollow="${esc(b.user)}">${t('bt.follow')}</button>`}
      <button type="button" class="btn link xs kmenu" data-bmenu="${esc(b.id)}" aria-label="${t('bt.more')}">${ic('list')}</button>
    </header>
    ${tag || text ? `<p class="bcap">${tag}${text}</p>` : ''}
    ${kCards(b.caption)}
    ${b.kind === 'poll' && b.opts ? pollHTML(b) : ''}
    ${b.path ? `<img class="bmedia" src="${esc(biteUrl(b.path))}" alt="${esc(b.caption ? b.caption.slice(0, 120) : 'Photo by @' + b.name)}" loading="lazy">` : ''}
    <div class="bacts">
      <button type="button" class="bact" data-bopen="${esc(b.id)}" aria-label="${t('bt.replies')}">${ic('msg')}<span class="tnum">${b.comments}</span></button>
      <button type="button" class="bact${liked ? ' on' : ''}" data-blike="${esc(b.id)}" aria-pressed="${liked}" aria-label="${t('bt.like')}">${ic('heart')}<span class="tnum">${b.likes}</span></button>
      <button type="button" class="bact" data-bshare="${esc(b.id)}" aria-label="${t('bt.share')}">${ic('share')}</button>
      ${full || !b.comments ? '' : `<button type="button" class="btn link xs bmorec" data-bopen="${esc(b.id)}">${b.q ? t('bt.seeAnswers', { n: b.comments }) : t('bt.viewComments', { n: b.comments })}</button>`}
    </div>
  </article>`;
}
const muted = b => BITE.blocks?.has(b.user) && BITE.who !== b.user;
function bitesListHTML() {
  let list = BITE.list.filter(b => !muted(b));
  // "For you" (index.html fyRank): posts matching recent searches first, only in the feed, never on a person's page.
  // shortcut: reorders the pages loaded so far, so a later page can move a match up; rank on the server if that bothers anyone
  // The visitor's own posts from the last 10 minutes stay on top, so a post just written does not seem lost.
  if (!BITE.who && fyList().length) { const fresh = b => b.user === S.user?.id && Date.now() - b.at < 6e5;
    list = list.filter(fresh).concat(fyOrder(list.filter(b => !fresh(b)), b => [fyHay(b.caption), b.station])); }
  if (!list.length && BITE.loading) return loadingCard();
  if (!list.length) {
    if (BITE.who) return `<div class="empty"><h3>${t('bt.noneT')}</h3></div>`;
    if (BITE.tab === 'following') return `<div class="empty"><h3>${t('bt.noFollowT')}</h3><p>${t('bt.noFollow')}</p><button type="button" class="btn ghost" data-btab="all">${t('bt.all')}</button></div>`;
    return `<div class="empty"><h3>${t(BITE.tab === 'questions' ? 'bt.noQT' : 'bt.noneT')}</h3><p>${t(BITE.tab === 'questions' ? 'bt.noQ' : 'bt.none')}</p><button type="button" class="btn primary" data-bpost="1">${ic('plus')}${t('bt.post')}</button></div>`;
  }
  const cards = [], every = adPolicy('bites').scrollEvery;
  list.forEach((b, i) => { cards.push(biteCard(b)); if (every && (i + 1) % every === 0) cards.push(biteAdCard(i)); });
  // .kfill: the feed is showing the automatic posts, so the side does not repeat them (style sheet)
  return (BITE.autoFeed ? '<span class="kfill" hidden></span>' : '') + (BITE.who ? '' : fyLine()) + cards.join('') + (BITE.more ? `<div class="bmore" id="bmore">${BITE.loading ? loadingCard() : `<button type="button" class="btn ghost block" data-bmore="1">${t('bt.loadMore')}</button>`}</div>` : '');
}
// One post with its replies (/katta/<id>; a job: /jobs/<id>). The helpful answer comes first.
function repliesHTML(b, list) {
  const asker = S.user && b.user === S.user.id;
  const sorted = list.filter(c => c.id === b.helpful).concat(list.filter(c => c.id !== b.helpful && !BITE.blocks?.has(c.user_id)));
  if (!sorted.length) return `<p class="fine kempty">${t(b.q ? 'bt.noAnswers' : 'bt.noComments')}</p>`;
  return sorted.map(c => {
    const help = c.id === b.helpful, mine = S.user && c.user_id === S.user.id, who = c.author_username || 'user';
    return `<div class="bc${help ? ' khelp' : ''}">${help ? `<span class="khelp-t">${ic('check')}${t('bt.helpful')}</span>` : ''}
      <span class="av" style="background:${avColor(who)}">${esc(initials(who))}</span>
      <div><b>@${esc(who)}</b> <small>${ago(Date.parse(c.created_at))}</small><p>${kText(c.body, true)}</p>
        ${asker && b.q && !mine ? `<button type="button" class="btn link xs" data-bhelp="${esc(c.id)}" data-bite="${esc(b.id)}">${help ? t('bt.unhelp') : t('bt.markHelpful')}</button>` : ''}</div>
      ${mine || asker ? `<button type="button" class="btn link xs" data-bcdel="${esc(c.id)}" data-bite="${esc(b.id)}">${t('bt.delete')}</button>`
        : S.user ? `<button type="button" class="btn link xs" data-bcreport="${esc(c.id)}" aria-label="${t('bt.report')}">${ic('flag')}</button>` : ''}</div>`;
  }).join('');
}
function singleHTML() {
  if (BITE.single === 'missing') return `<div class="empty"><h3>${t('bt.goneT')}</h3><p>${t('bt.gone')}</p></div>`;
  const b = findPost(BITE.single); if (!b) return loadingCard();
  const r = BITE.replies[b.id];
  return biteCard(b, true) + `<section class="kreplies" aria-label="${t('bt.replies')}"><h2 class="kreplies-h">${t(b.q ? 'bt.answers' : 'bt.replies')} <span class="tnum">${b.comments}</span></h2>${r ? repliesHTML(b, r) : loadingCard()}</section>`;
}
function replyFormHTML(id) {
  return S.user ? `<form class="kreply" id="bcform" data-bite="${esc(id)}"><div class="ksug" hidden></div><label class="sr" for="bc-in">${t('bt.addComment')}</label>
      <textarea class="inp" id="bc-in" rows="1" maxlength="500" placeholder="${t('bt.replyPh')}" data-ktag="1"></textarea>
      <button class="btn primary sm" type="submit" aria-label="${t('bt.send')}">${ic('send')}</button></form>`
    : `<button type="button" class="btn primary block kreply-login" data-act="login">${t('bt.loginComment')}</button>`;
}
function personHead() {
  if (!BITE.who) return '';
  const first = BITE.list.find(b => b.user === BITE.who), name = first ? first.name : '', c = BITE.followers[BITE.who];
  const mine = S.user && BITE.who === S.user.id, follows = BITE.following?.has(BITE.who), bl = BITE.blocks?.get(BITE.who);
  return `<div class="panel bperson"><span class="av" style="background:${avColor(name || '?')};width:56px;height:56px;font-size:20px">${esc(initials(name || '?'))}</span>
    <div><h2>${name ? '@' + esc(name) : t('bt.person')}</h2><small class="tnum">${c ? t('bt.counts', { f: c.followers, g: c.following }) : ''}</small>
      ${bl ? `<small class="kbl">${t(bl === 'block' ? 'bt.youBlocked' : 'bt.youMuted')} <button type="button" class="btn link xs" data-bunblock="${esc(BITE.who)}">${t(bl === 'block' ? 'bt.unblock' : 'bt.unmute')}</button></small>` : ''}</div>
    ${mine ? '' : follows ? `<button type="button" class="btn ghost sm" data-bunfollow="${esc(BITE.who)}">${t('bt.following')}</button>` : `<button type="button" class="btn primary sm" data-bfollow="${esc(BITE.who)}">${ic('plus')}${t('bt.follow')}</button>`}</div>`;
}
const bellBtn = () => S.user ? `<button type="button" class="btn ghost sm kbell" data-balerts="1" aria-label="${t('bt.alerts')}${BITE.unseen ? ` (${BITE.unseen})` : ''}">${ic('bell')}${BITE.unseen ? `<span class="badge">${BITE.unseen}</span>` : ''}</button>` : '';
/* Layout (owner, 11 Nov 2026; mockups/13-katta-styles.png): on a computer "rooms" at the left (place, then topic), the
   feed in the middle and "Today" at the right (style E); on a phone, in the app and the browser, round "Today" buttons
   over the feed (style D). All Maharashtra is the default place; a town is chosen from the list. */
async function loadToday() {
  if (!sb || Date.now() - (BITE.todayAt || 0) < 600e3) return;
  BITE.todayAt = Date.now();
  const { data, error } = await sb.from('bites').select(BITE_COLS).eq('auto', true).eq('hidden', false).order('created_at', { ascending: false }).limit(8);
  if (error) return;
  BITE.today = data.map(fromBite);
  await loadPolls(BITE.today);
  if (S.view.name === 'bites') drawBites();
}
// the newest automatic post of each kind: [key, icon, post]
function kToday() {
  const fact = b => b.caption.startsWith('तुम्हाला माहीत'), news = b => b.caption.startsWith('आजची बातमी'), poll = b => b.kind === 'poll';
  return [['poll', 'poll', poll], ['q', 'help', b => !poll(b) && !fact(b) && !news(b)], ['fact', 'fort', fact], ['news', 'news', news]]
    .map(([k, icon, f]) => [k, icon, BITE.today.find(f)]).filter(x => x[2]);
}
// Today's poll / question / fact are in the All posts feed now, so the round buttons keep only Jobs and the guide.
const kStories = () => `<button type="button" class="kst" data-go="jobs"><i>${ic('brief')}</i>${t('jb.title')}</button>`
  + (IN_APP ? `<button type="button" class="kst" data-act="guide"><i>${ic('help')}</i>${S.lang === 'mr' ? 'कसे वापरावे' : 'How to use'}</button>` : '');
const kSide = () => kToday().map(([k, , b]) => `<div class="panel ktoday kauto"><div class="klab">${t('bt.s.' + k)} · Maharashtra Connect</div>
    <p class="bcap">${kText(b.caption)}</p>${kCards(b.caption)}${b.kind === 'poll' && b.opts ? pollHTML(b) : ''}
    <button type="button" class="btn link xs" data-bopen="${esc(b.id)}">${t('bt.viewComments', { n: b.comments })} ›</button></div>`).join('')
  + `<div class="panel ktoday"><div class="klab">${t('bt.rulesT')}</div><p class="fine">${t('bt.rule2')}</p><button type="button" class="btn link xs" data-brules="1">${t('bt.rulesLink')} ›</button></div>`;
// Questions and polls show in All posts with their tag (owner, 12 Nov 2026: no pages of their own)
const K_TOPICS = [['all', 'bt.allPosts'], ['following', 'bt.followingTab']];
const kPlaceSel = () => `<select class="inp" data-bplacesel="1" aria-label="${t('bt.chooseTown')}"><option value="">${t('bt.all')}</option>${stationOptions(BITE.place)}</select>`;
// Left column on a computer, plain like X: the place first (All Konkan, your town, any town), then Jobs, Rules and Post.
function kRooms() {
  const room = (attr, icon, label, on) => `<button type="button" class="kroom" ${attr} aria-pressed="${on}">${ic(icon)}<span>${label}</span></button>`, mine = S.user?.station;
  return `<nav class="krooms" aria-label="${t('bt.title')}">
    ${room('data-bplace=""', 'wave', t('bt.all'), !BITE.place)}
    ${mine ? room(`data-bplace="${esc(mine)}"`, 'pin', esc(stName(mine)), BITE.place === mine) : ''}
    ${BITE.place && BITE.place !== mine ? room(`data-bplace="${esc(BITE.place)}"`, 'pin', esc(stName(BITE.place)), true) : ''}
    ${kPlaceSel()}
    ${room('data-go="jobs"', 'brief', t('jb.title'), false)}
    ${room('data-brules="1"', 'shield', t('bt.rulesLink'), false)}
    <button type="button" class="kpostbtn" data-bpost="1">${t('bt.post')}</button></nav>`;
}
function viewBites() {
  const p = S.view.p || {};
  if (p.id) BITE.single = p.id; else BITE.who = p.user || null; // the person page header needs the person before the first draw
  const feed = !p.id && !p.user, me = S.user && (S.user.username || S.user.name);
  if (feed) return `<div class="wrap bites kwide"><h1 class="sr">${t('bt.title')}</h1>
    <div class="kgrid">${kRooms()}
      <div class="kmain">
        <div class="filters kchips" role="tablist">${kPlaceSel()}${K_TOPICS.map(([k, l]) => `<button type="button" class="ktab" role="tab" data-btab="${k}" aria-pressed="${BITE.tab === k}">${t(l)}</button>`).join('')}${bellBtn()}</div>
        <div class="kstories" id="kstories">${kStories()}</div>
        <button type="button" class="kcompose" data-bpost="1">${me ? `<span class="av" style="background:${avColor(me)}">${esc(initials(me))}</span>` : ic('edit')}<span>${t('bt.mind')}</span><b>${t('bt.share2')}</b></button>
        <div class="bfeed" id="bfeed">${bitesListHTML()}</div></div>
      <aside class="kside" id="kside">${kSide()}</aside></div>
  </div>`;
  return `<div class="wrap bites">
    <div class="bhead"><h1>${t('bt.title')}${S.lang === 'mr' ? '' : ' <small lang="mr">· कट्टा</small>'}</h1>
      <span class="bhead-r"><button type="button" class="btn link sm" data-brules="1">${t('bt.rulesLink')}</button>${bellBtn()}</span></div>
    ${p.id ? `<button type="button" class="back" data-btab="${BITE.tab}">${ic('back')}${t('bt.back')}</button>`
      : `<button type="button" class="back" data-btab="${BITE.tab}">${ic('back')}${t('bt.back')}</button>${personHead()}`}
    <div class="bfeed" id="bfeed">${p.id ? singleHTML() : bitesListHTML()}</div>
    ${p.id ? replyFormHTML(p.id) : ''}
  </div>`;
}
function drawBites() {
  const el = document.getElementById('bfeed');
  if (el) { el.innerHTML = BITE.single ? singleHTML() : bitesListHTML(); wireBites(); }
  const h = document.querySelector('.bperson'); if (h) h.outerHTML = personHead();
  document.querySelectorAll('.kbell').forEach(x => { x.outerHTML = bellBtn(); });
  const side = document.getElementById('kside'); if (side) side.innerHTML = kSide();
  const st = document.getElementById('kstories'); if (st) st.innerHTML = kStories();
}
// The next page loads when the end of the feed comes into view.
let biteSeen;
function wireBites() {
  biteSeen?.disconnect();
  if (!('IntersectionObserver' in window)) return;
  biteSeen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) loadBites(); }), { threshold: 0.6 });
  const m = document.getElementById('bmore'); if (m) biteSeen.observe(m);
}
function afterSingle(id) {
  BITE.single = id;
  if (!findPost(id)) loadOneBite(id); else drawBites();
  loadReplies(id);
}
function afterBites() {
  const p = S.view.p || {};
  if (S.user && Date.now() - (BITE.alertsAt || 0) > 60e3) loadAlerts();
  loadToday();
  // Follow and block lists for the post headers: the feed may have been drawn before the login was known (app start, a shared post, logging in here)
  if (S.user && (!BITE.following || !BITE.blocks)) Promise.all([loadFollowing(), loadBlocks()]).then(() => { if (onKatta()) drawBites(); });
  if (p.id) { afterSingle(p.id); return; }
  BITE.single = null;
  BITE.who = p.user || null;
  if (BITE.who && !BITE.followers[BITE.who]) loadPerson(BITE.who);
  const key = BITE.who || BITE.tab + '|' + BITE.place;
  if (!BITE.list.length || BITE.listKey !== key) { BITE.listKey = key; loadBites(true); } else wireBites();
}

/* ---------- actions ---------- */
const needLogin = msg => { if (S.user) return false; if (guest()) { toast(msg || t('bt.login')); openAuth(); } else toast('Signing you in…'); return true; }; // guest(): not while a saved login is being checked
async function biteLike(id, btn) {
  if (needLogin()) return;
  const b = findPost(id); if (!b) return;
  const on = !BITE.liked.has(id);
  if (on) BITE.liked.add(id); else BITE.liked.delete(id);
  b.likes = Math.max(0, b.likes + (on ? 1 : -1));
  btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); btn.querySelector('span').textContent = b.likes;
  const { error } = on ? await sb.from('bite_likes').insert({ bite_id: id, user_id: S.user.id })
    : await sb.from('bite_likes').delete().eq('bite_id', id).eq('user_id', S.user.id);
  if (error && !/bite_likes_pkey/.test(error.message)) { toast(niceError(error)); if (on) BITE.liked.delete(id); else BITE.liked.add(id); b.likes += on ? -1 : 1; kRedraw(); }
}
async function biteVote(id, i) {
  if (needLogin()) return;
  const { error } = await sb.from('bite_votes').insert({ bite_id: id, user_id: S.user.id, choice: i });
  if (error && !/bite_votes_pkey/.test(error.message)) { toast(niceError(error)); return; }
  const b = findPost(id); if (b) await loadPolls([b]);
  kRedraw();
}
async function biteFollow(user, follow) {
  if (needLogin() || BITE.followBusy.has(user)) return; // a 2nd tap while the 1st request is on its way
  closeModal(); // the ⋯ menu closes now: closing when the answer comes would close whatever was opened meanwhile
  BITE.followBusy.add(user);
  try {
    await loadFollowing();
    const { error } = follow ? await sb.from('follows').insert({ follower_id: S.user.id, followee_id: user })
      : await sb.from('follows').delete().eq('follower_id', S.user.id).eq('followee_id', user);
    if (error && !/follows_pkey/.test(error.message)) { toast(niceError(error)); return; }
    if (follow) BITE.following.add(user); else BITE.following.delete(user);
    const c = BITE.followers[user]; if (c && !error) c.followers = Math.max(0, c.followers + (follow ? 1 : -1)); // follows_pkey: the row was there already
    toast(follow ? t('bt.followed') : t('bt.unfollowed'));
    const pid = document.activeElement?.matches?.('.kfollow') && document.activeElement.closest('[data-bite]')?.dataset.bite;
    drawBites();
    if (pid) document.querySelector(`[data-bite="${pid}"] .kfollow`)?.focus(); // keyboard and TalkBack stay on the button
  } finally { BITE.followBusy.delete(user); }
}
// Block: they cannot reply to your posts or tag you, and you stop seeing them. Mute: you only stop seeing them.
async function biteBlock(user, kind) {
  if (needLogin()) return;
  await loadBlocks();
  const { error } = kind ? await sb.from('katta_blocks').upsert({ user_id: S.user.id, other_id: user, kind }, { onConflict: 'user_id,other_id' })
    : await sb.from('katta_blocks').delete().eq('user_id', S.user.id).eq('other_id', user);
  if (error) { toast(niceError(error)); return; }
  if (kind) BITE.blocks.set(user, kind); else BITE.blocks.delete(user);
  closeModal(); toast(t(kind === 'block' ? 'bt.blocked' : kind === 'mute' ? 'bt.muted' : 'bt.unblocked'));
  kRedraw();
}
function biteShare(id) {
  const b = findPost(id); if (!b) return;
  const job = b.kind === 'job', url = location.origin + viewPath(job ? 'jobs' : 'bites', { id });
  const text = `${job ? (b.job?.title || t('jb.title')) : (b.caption || t('bt.title')).slice(0, 140)} · @${b.name} on Maharashtra Connect`;
  if (navigator.share) { navigator.share({ title: 'Maharashtra Connect', text, url }).catch(() => {}); return; }
  window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
}
async function biteDelete(id) {
  const b = findPost(id); if (!b) return;
  const { error } = await sb.from('bites').delete().eq('id', id);
  if (error) { toast(niceError(error)); return; }
  if (b.path) sb.storage.from('bites').remove([b.path]).catch(() => {});
  BITE.list = BITE.list.filter(x => x.id !== id);
  if (typeof JOB !== 'undefined') JOB.list = JOB.list.filter(x => x.id !== id);
  closeModal(); toast(t('bt.deleted'));
  if (BITE.single === id) { BITE.single = null; go(b.kind === 'job' ? 'jobs' : 'bites'); } else kRedraw();
}
const REPORT_WHY = ['Party politics or religious debate', 'Abusive, rude or hateful', 'Fake news or misleading', 'Spam or advertisement', 'Fake job or asks for money', 'Someone else\'s photo or private details', 'Something else'];
function biteReport(type, id) {
  if (needLogin(t('bt.loginReport'))) return;
  S.reportTarget = { type, id };
  openModal(`<h2>${type === 'bite' ? t('bt.reportT') : t('bt.reportC')}</h2><form class="form" id="reportform">${REPORT_WHY.map((r, i) => `<label class="check"><input type="radio" name="why" value="${r}" ${i === 0 ? 'checked' : ''}> ${r}</label>`).join('')}
    <button type="submit" class="btn primary block">Send report</button><p class="fine">${t('bt.reportNote')}</p></form>`);
}
function biteMenu(id) {
  const b = findPost(id); if (!b) return;
  const mine = S.user && b.user === S.user.id, bl = BITE.blocks?.get(b.user), follows = BITE.following?.has(b.user), h = '@' + esc(b.name);
  const row = (attr, icon, label, danger) => `<button type="button" ${attr}${danger ? ' class="danger"' : ''}><span class="av ctone" style="--c:${danger ? '#B42318' : '#475569'}">${ic(icon)}</span><span><b>${label}</b></span></button>`;
  openModal(`<h2>${b.auto ? 'Maharashtra Connect' : h}</h2><div class="sheet">
    ${row(`data-bshare="${esc(id)}"`, 'share', t('bt.share'))}
    ${mine ? row(`data-bdel="${esc(id)}"`, 'trash', t('bt.delete'), 1) : b.auto ? row(`data-breport="${esc(id)}"`, 'flag', t('bt.reportT'), 1) : `
      ${row(follows ? `data-bunfollow="${esc(b.user)}"` : `data-bfollow="${esc(b.user)}"`, follows ? 'check' : 'plus', follows ? t('bt.following') : t('bt.follow') + ' ' + h)}
      ${row(bl === 'mute' ? `data-bunblock="${esc(b.user)}"` : `data-bmute="${esc(b.user)}"`, 'eye', (bl === 'mute' ? t('bt.unmute') : t('bt.mute')) + ' ' + h)}
      ${row(`data-breport="${esc(id)}"`, 'flag', b.kind === 'job' ? t('jb.report') : t('bt.reportT'), 1)}
      ${row(bl === 'block' ? `data-bunblock="${esc(b.user)}"` : `data-bblock="${esc(b.user)}"`, 'ban', (bl === 'block' ? t('bt.unblock') : t('bt.block')) + ' ' + h, 1)}`}
  </div>${mine || b.auto ? '' : `<p class="fine">${t('bt.blockNote')}</p>`}`);
}
async function biteCommentSend(f) {
  const inp = $('#bc-in', f), body = inp.value.trim(); if (!body) return;
  const id = f.dataset.bite, btn = $('button[type="submit"]', f); btn.disabled = true;
  const { data, error } = await sb.from('bite_comments').insert({ bite_id: id, user_id: S.user.id, body }).select('id,user_id,author_username,body,created_at').single();
  btn.disabled = false;
  if (error) { toast(niceError(error)); return; }
  inp.value = ''; $('.ksug', f).hidden = true;
  (BITE.replies[id] = BITE.replies[id] || []).push(data);
  const b = findPost(id); if (b) b.comments += 1;
  drawBites();
}
async function biteCommentDelete(cid, bid) {
  const { error } = await sb.from('bite_comments').delete().eq('id', cid);
  if (error) { toast(niceError(error)); return; }
  BITE.replies[bid] = (BITE.replies[bid] || []).filter(c => c.id !== cid);
  const b = findPost(bid); if (b) { b.comments = Math.max(0, b.comments - 1); if (b.helpful === cid) b.helpful = null; }
  drawBites();
}
async function biteHelpful(cid, bid) {
  const b = findPost(bid); if (!b) return;
  const off = b.helpful === cid;
  const { error } = await sb.rpc('katta_helpful', { p_bite: bid, p_comment: off ? null : cid });
  if (error) { toast(niceError(error)); return; }
  b.helpful = off ? null : cid; toast(off ? t('bt.unhelped') : t('bt.helped'));
  drawBites();
}
function biteAlerts() {
  openModal(`<h2>${t('bt.alerts')}</h2><div class="sheet kalerts">${BITE.alerts.length ? BITE.alerts.map(a => {
    const who = a.from_username || 'user';
    return `<button type="button" data-balert="${esc(a.bite_id)}"${a.seen ? '' : ' class="new"'}><span class="av" style="background:${avColor(who)}">${esc(initials(who))}</span>
      <span><b>${t('bt.al.' + a.kind, { u: '@' + esc(who) })}</b><small>${esc(a.snippet)} · ${ago(Date.parse(a.created_at))}</small></span></button>`;
  }).join('') : `<p class="fine">${t('bt.noAlerts')}</p>`}</div>`);
  if (!BITE.unseen) return;
  BITE.unseen = 0; renderHeader(); drawBites();
  sb.from('katta_alerts').update({ seen: true }).eq('user_id', S.user.id).eq('seen', false).then(() => BITE.alerts.forEach(a => { a.seen = true; }));
}
function kattaRules(thenPost) {
  openModal(`<h2>${t('bt.rulesT')}</h2><ol class="krules">${[1, 2, 3, 4, 5].map(i => `<li>${t('bt.rule' + i)}</li>`).join('')}</ol>
    ${thenPost ? `<button type="button" class="btn primary block" data-bagree="1">${t('bt.agree')}</button>` : `<button type="button" class="btn ghost block" data-act="close-modal">${t('bt.ok')}</button>`}`);
}

/* ---------- @tag suggestions (people who are signed in can look up usernames) ---------- */
let kSugTimer;
function kTagInput(el) {
  const box = el.closest('form')?.querySelector('.ksug'); if (!box || !S.user) return;
  const m = el.value.slice(0, el.selectionStart).match(/(?:^|\s)@([a-zA-Z0-9_.]{1,24})$/);
  clearTimeout(kSugTimer);
  if (!m) { box.hidden = true; return; }
  kSugTimer = setTimeout(async () => {
    const { data } = await sb.from('profiles').select('username').ilike('username', m[1].toLowerCase().replace(/[_%\\]/g, '\\$&') + '%').limit(5);
    box.hidden = !data?.length;
    box.innerHTML = (data || []).map(p => `<button type="button" class="chip" data-ksug="${esc(p.username)}">@${esc(p.username)}</button>`).join('');
  }, 250);
}
function kTagPick(btn) {
  const form = btn.closest('form'), el = form.querySelector('[data-ktag]'), pos = el.selectionStart;
  const before = el.value.slice(0, pos).replace(/@([a-zA-Z0-9_.]{0,24})$/, '@' + btn.dataset.ksug + ' ');
  el.value = before + el.value.slice(pos); el.focus(); el.selectionStart = el.selectionEnd = before.length;
  form.querySelector('.ksug').hidden = true; kCount();
}

/* ---------- writing a post ---------- */
function bitePostOpen() {
  if (needLogin(t('bt.loginPost'))) return;
  if (!store.get('kattaRules')) { kattaRules(true); return; }
  BITE.draft = null; BITE.compose = { q: false, poll: false };
  const st = S.user.station;
  openModal(`<h2>${t('bt.newPost')}</h2>
    <form class="form kform" id="biteform">
      <div class="fld"><label class="sr" for="bt-cap">${t('bt.newPost')}</label><textarea class="inp" id="bt-cap" maxlength="500" rows="5" placeholder="${t('bt.capPh')}" data-ktag="1"></textarea>
        <div class="ksug" hidden></div><small class="kcount tnum" id="bt-count">0 / 500</small></div>
      <div class="kchips">
        <label class="chip" for="bt-file" id="bt-photo">${ic('camera')}${t('bt.photo')}</label><input type="file" id="bt-file" accept="image/*" hidden>
        <button type="button" class="chip" data-kq="1" aria-pressed="false">${ic('help')}${t('bt.question')}</button>
        <button type="button" class="chip" data-bpoll="1" aria-pressed="false">${ic('poll')}${t('bt.poll')}</button>
        ${st ? `<span class="chip static">${ic('pin')}${esc(stName(st))}</span>` : ''}
      </div>
      <div id="bt-prev" class="bt-prev" hidden></div>
      <div id="bt-poll" class="kpollf" hidden>
        <p class="fine">${t('bt.pollHelp')}</p>
        <div id="bt-opts">${[1, 2].map(kOptInput).join('')}</div>
        <button type="button" class="btn ghost sm" data-baddopt="1">${ic('plus')}${t('bt.addAnswer')}</button>
        <div class="fld"><label for="bt-days">${t('bt.pollOpen')}</label><select class="inp" id="bt-days">${[1, 3, 7].map(d => `<option value="${d}" ${d === 3 ? 'selected' : ''}>${t(d === 1 ? 'bt.day1' : 'bt.days', { n: d })}</option>`).join('')}</select></div>
      </div>
      <p class="fine">${t('bt.linkNote')}</p>
      <p class="err" id="bt-err" hidden></p>
      <button class="btn primary block" type="submit">${t('bt.share2')}</button>
    </form>`);
}
const kOptInput = n => `<input class="inp" maxlength="40" placeholder="${t('bt.answerN', { n })}" aria-label="${t('bt.answerN', { n })}">`;
const kCount = () => { const c = $('#bt-cap'), n = $('#bt-count'); if (c && n) n.textContent = `${c.value.length} / 500`; };
function kSetMode(kind) { // Question and Poll go one at a time; a poll has no photo
  const c = BITE.compose;
  if (kind === 'q') { c.q = !c.q; if (c.q) c.poll = false; }
  if (kind === 'poll') { c.poll = !c.poll; if (c.poll) { c.q = false; BITE.draft = null; $('#bt-prev').hidden = true; } }
  $('[data-kq]').setAttribute('aria-pressed', c.q); $('[data-bpoll]').setAttribute('aria-pressed', c.poll);
  $('#bt-poll').hidden = !c.poll; $('#bt-photo').classList.toggle('off', c.poll);
}
// A photo is made smaller on the phone first.
function bitePick(file) {
  const err = msg => { const e = $('#bt-err'); e.hidden = false; e.textContent = msg; BITE.draft = null; };
  const prev = $('#bt-prev'); $('#bt-err').hidden = true;
  if (!file) return;
  if (!file.type.startsWith('image/')) return err(t('bt.badType'));
  if (BITE.compose.poll) kSetMode('poll');
  readImage(file, 1440, url => { BITE.draft = { kind: 'photo', url }; prev.hidden = false; prev.innerHTML = `<img src="${url}" alt="">`; });
}
async function bitePost(f) {
  const err = msg => { const e = $('#bt-err'); e.hidden = false; e.textContent = msg; };
  const cap = $('#bt-cap').value.trim(), c = BITE.compose || {};
  const row = { user_id: S.user.id, kind: 'text', caption: cap || null, is_question: !!c.q, station_key: S.user.station || store.get('myTown', '') || null }; // myTown: the app guide's town card
  if (c.poll) {
    const opts = $$('#bt-opts input').map(i => i.value.trim()).filter(Boolean);
    if (!cap) return err(t('bt.pollNeedQ'));
    if (opts.length < 2) return err(t('bt.pollNeed2'));
    Object.assign(row, { kind: 'poll', poll_options: opts, poll_ends: new Date(Date.now() + Number($('#bt-days').value) * 864e5).toISOString() });
  } else if (!cap && !BITE.draft) return err(t('bt.noText'));
  if ((cap.match(K_URL) || []).length > 2) return err(t('bt.twoLinks'));
  const btn = $('button[type="submit"]', f); busy(btn, true, t('bt.posting'));
  try {
    if (BITE.draft && !c.poll) {
      const { data: room } = await sb.rpc('bite_room');
      if (room === false) throw new Error(t('bt.paused'));
      const blob = await (await fetch(BITE.draft.url)).blob();
      row.path = `${S.user.id}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}.jpg`;
      const up = await sb.storage.from('bites').upload(row.path, blob, { contentType: 'image/jpeg', upsert: false });
      if (up.error) throw up.error;
      row.kind = 'photo';
    }
    const { data, error } = await sb.from('bites').insert(row).select(BITE_COLS).single();
    if (error) { if (row.path) sb.storage.from('bites').remove([row.path]).catch(() => {}); throw error; }
    closeModal(); toast(t('bt.posted'));
    const b = fromBite(data); BITE.draft = null;
    if (b.kind === 'poll') BITE.polls[b.id] = { total: 0, counts: b.opts.map(() => 0), mine: null };
    if (S.view.name === 'bites' && !S.view.p?.id && !BITE.who && BITE.tab === 'all' && !BITE.place) { BITE.list.unshift(b); drawBites(); }
    else { BITE.tab = 'all'; BITE.place = ''; BITE.listKey = null; go('bites'); }
  } catch (e) { busy(btn, false); err(niceError(e)); }
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-bpost],[data-btab],[data-bmore],[data-blike],[data-bopen],[data-bshare],[data-bdel],[data-breport],[data-bfollow],[data-bunfollow],[data-bperson],[data-bcdel],[data-bcreport],[data-bmenu],[data-bvote],[data-bhelp],[data-bblock],[data-bmute],[data-bunblock],[data-balerts],[data-balert],[data-brules],[data-bagree],[data-kq],[data-bpoll],[data-baddopt],[data-ksug],[data-bplace]');
  if (!el) return;
  const d = el.dataset;
  if (d.bpost) { closeModal(); bitePostOpen(); return; }
  if (d.btab) { BITE.tab = d.btab; if (d.btab === 'following' && needLogin()) { BITE.tab = 'all'; return; } go('bites'); return; }
  if ('bplace' in d) { BITE.place = d.bplace; go('bites'); render(); return; }
  if (d.bmore) { loadBites(); drawBites(); return; }
  if (d.blike) { biteLike(d.blike, el); return; }
  if (d.bopen) { e.preventDefault(); closeModal(); kOpen(d.bopen); return; }
  if (d.bshare) { closeModal(); biteShare(d.bshare); return; }
  if (d.bdel) { biteDelete(d.bdel); return; }
  if (d.breport) { closeModal(); biteReport('bite', d.breport); return; }
  if (d.bfollow) { biteFollow(d.bfollow, true); return; }
  if (d.bunfollow) { biteFollow(d.bunfollow, false); return; }
  if (d.bperson) { go('bites', { user: d.bperson }); return; }
  if (d.bcdel) { biteCommentDelete(d.bcdel, d.bite); return; }
  if (d.bcreport) { biteReport('comment', d.bcreport); return; }
  if (d.bmenu) { biteMenu(d.bmenu); return; }
  if (d.bvote) { biteVote(d.bvote, Number(d.i)); return; }
  if (d.bhelp) { biteHelpful(d.bhelp, d.bite); return; }
  if (d.bblock) { biteBlock(d.bblock, 'block'); return; }
  if (d.bmute) { biteBlock(d.bmute, 'mute'); return; }
  if (d.bunblock) { biteBlock(d.bunblock, null); return; }
  if (d.balerts) { biteAlerts(); return; }
  if (d.balert) { closeModal(); go('bites', { id: d.balert }); return; }
  if (d.brules) { kattaRules(false); return; }
  if (d.bagree) { store.set('kattaRules', Date.now()); closeModal(); bitePostOpen(); return; }
  if (d.kq) { kSetMode('q'); return; }
  if (d.bpoll) { kSetMode('poll'); return; }
  if (d.baddopt) { const box = $('#bt-opts'), n = box.children.length; if (n < 4) box.insertAdjacentHTML('beforeend', kOptInput(n + 1)); if (n + 1 >= 4) el.hidden = true; return; }
  if (d.ksug) kTagPick(el);
});
document.addEventListener('change', e => {
  if (e.target.id === 'bt-file') bitePick(e.target.files[0]);
  if (e.target.dataset?.bplacesel) { BITE.place = e.target.value; go('bites'); render(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'bt-cap') kCount();
  if (e.target.dataset?.ktag) kTagInput(e.target);
});
document.addEventListener('submit', e => {
  if (e.target.id === 'biteform') { e.preventDefault(); bitePost(e.target); }
  else if (e.target.id === 'bcform') { e.preventDefault(); biteCommentSend(e.target); }
});

const BITE_T = {
  en: { 'bt.title': 'Katta', 'bt.post': 'Write a post', 'bt.newPost': 'New post', 'bt.mind': 'काय चाललंय? What is on your mind?', 'bt.near': 'Near me',
    'bt.all': 'All Maharashtra', 'bt.followingTab': 'Following', 'bt.questions': 'Questions', 'bt.follow': 'Follow', 'bt.followingShort': 'Following', 'bt.following': 'Following ✓',
    'bt.delete': 'Delete', 'bt.report': 'Report', 'bt.like': 'Like', 'bt.comments': 'Replies', 'bt.replies': 'Replies', 'bt.answers': 'Answers', 'bt.share': 'Share', 'bt.more': 'More',
    'bt.viewComments': 'See {n} replies', 'bt.seeAnswers': 'See {n} answers', 'bt.loadMore': 'Load more', 'bt.back': 'Katta', 'bt.person': 'Katta',
    'bt.counts': '{f} followers · {g} following', 'bt.noneT': 'Nothing here yet', 'bt.none': 'Start the talk: news from your gaon, a question, or a poll.',
    'bt.noQT': 'No questions yet', 'bt.noQ': 'Ask Maharashtra anything: buses, doctors, fishing, farming, work.',
    'bt.nearT': 'Posts near you', 'bt.nearNo': 'Add your station in your account to see posts from near you.',
    'bt.noFollowT': 'Nobody here yet', 'bt.noFollow': 'Follow people from All Maharashtra to see their posts here.', 'bt.goneT': 'This post is not available',
    'bt.gone': 'It may have been removed by the person who wrote it or by the admin.', 'bt.login': 'Log in to like, reply, vote and follow. It is free.',
    'bt.loginPost': 'Log in to write on Katta. It is free.', 'bt.loginReport': 'Please log in to report. This stops fake reports.', 'bt.loginComment': 'Log in to reply',
    'bt.addComment': 'Write a reply', 'bt.replyPh': 'Reply… (@ to tag someone)', 'bt.send': 'Send', 'bt.noComments': 'No replies yet. Be the first.', 'bt.noAnswers': 'No answers yet. Do you know? Reply below.',
    'bt.reportT': 'Report post', 'bt.reportC': 'Report this reply', 'bt.reportNote': 'The admin checks reports every day. A post reported by 3 people is hidden until the admin decides.',
    'bt.followed': 'Following. Their posts show in your Following tab.', 'bt.unfollowed': 'Unfollowed.', 'bt.deleted': 'Deleted.',
    'bt.rule': 'Your opinion, a question or a poll, for all of Maharashtra.', 'bt.photo': 'Photo', 'bt.question': 'Question', 'bt.poll': 'Poll',
    'bt.capPh': 'e.g. गणपतीपुळ्याला रविवारी सकाळी कोणती बस आहे?', 'bt.share2': 'Post', 'bt.opensBrowser': 'Opens in your browser',
    'bt.pollHelp': 'Write the question above, then 2 to 4 answers.', 'bt.addAnswer': 'Add answer', 'bt.answerN': 'Answer {n}', 'bt.pollOpen': 'Poll open for',
    'bt.day1': '1 day', 'bt.days': '{n} days', 'bt.linkNote': 'Links are allowed (up to 2) and open in the phone\'s browser. New accounts can add links after 3 days.',
    'bt.pollNeedQ': 'Write the poll question first.', 'bt.pollNeed2': 'A poll needs at least 2 answers.', 'bt.noText': 'Write something first.', 'bt.twoLinks': 'A post can have up to 2 links.',
    'bt.badType': 'Choose a photo. Videos cannot be posted for now.', 'bt.posting': 'Posting…', 'bt.posted': 'Posted on Katta.',
    'bt.paused': 'Photos are paused for a few days. You can still post without a photo.',
    'bt.votes': '{n} votes', 'bt.youVoted': 'you voted', 'bt.private': 'votes are private', 'bt.tapVote': 'tap to vote', 'bt.pollClosed': 'poll closed',
    'bt.hoursLeft': '{n} h left', 'bt.dayLeft': '1 day left', 'bt.daysLeft': '{n} days left', 'bt.helpful': 'Helpful answer', 'bt.markHelpful': 'Mark helpful', 'bt.unhelp': 'Not helpful',
    'bt.helped': 'Marked as the helpful answer.', 'bt.unhelped': 'Helpful mark taken off.',
    'bt.mute': 'Mute', 'bt.unmute': 'Unmute', 'bt.block': 'Block', 'bt.unblock': 'Unblock', 'bt.muted': 'Muted. You will not see their posts.',
    'bt.blocked': 'Blocked. They cannot reply to your posts or tag you, and you will not see them.', 'bt.unblocked': 'Done. You will see their posts again.',
    'bt.youBlocked': 'You blocked this person.', 'bt.youMuted': 'You muted this person.',
    'bt.blockNote': 'Mute hides their posts from you. Block also stops them replying to your posts or tagging you.',
    'bt.alerts': 'Alerts', 'bt.noAlerts': 'Replies to your posts, @tags and helpful answers show here.',
    'bt.al.reply': '{u} replied to your post', 'bt.al.tag': '{u} tagged you', 'bt.al.helpful': '{u} marked your answer helpful',
    'bt.allPosts': 'All posts', 'bt.polls': 'Polls', 'bt.placeH': 'Place', 'bt.topicH': 'Show', 'bt.chooseTown': 'Choose a town',
    'bt.s.poll': 'Poll', 'bt.s.q': 'Question', 'bt.s.fact': 'Did you know', 'bt.s.news': 'News', 'bt.rulesLink': 'Rules', 'bt.rulesT': 'Katta rules', 'bt.agree': 'I agree', 'bt.ok': 'OK',
    'bt.rule1': 'Talk about Maharashtra: places, work, buses, fishing, farming, festivals, problems and ideas.',
    'bt.rule2': 'No party politics or religious debates, no abuse, no fake news.',
    'bt.rule3': 'No ads or spam; links only if they help. Never ask anyone for money.',
    'bt.rule4': 'Only your own photos. Never post someone else\'s phone number or private details.',
    'bt.rule5': 'Posts reported by several people are hidden until the admin checks them. Posts stay until you delete them.',
    'bt.houseT': 'Your business could be here', 'bt.houseS': 'List it free on Maharashtra Connect. People from all of Maharashtra find you.' },
  mr: { 'bt.title': 'कट्टा', 'bt.post': 'पोस्ट लिहा', 'bt.newPost': 'नवीन पोस्ट', 'bt.mind': 'काय चाललंय? तुमच्या मनात काय आहे?', 'bt.near': 'माझ्याजवळ',
    'bt.all': 'संपूर्ण महाराष्ट्र', 'bt.followingTab': 'फॉलो करत असलेले', 'bt.questions': 'प्रश्न', 'bt.follow': 'फॉलो करा', 'bt.followingShort': 'फॉलो केले', 'bt.following': 'फॉलो करत आहात ✓',
    'bt.delete': 'काढा', 'bt.report': 'तक्रार', 'bt.like': 'आवडले', 'bt.comments': 'उत्तरे', 'bt.replies': 'उत्तरे', 'bt.answers': 'उत्तरे', 'bt.share': 'शेअर', 'bt.more': 'आणखी',
    'bt.viewComments': '{n} उत्तरे पहा', 'bt.seeAnswers': '{n} उत्तरे पहा', 'bt.loadMore': 'आणखी पहा', 'bt.back': 'कट्टा', 'bt.person': 'कट्टा',
    'bt.counts': '{f} फॉलोअर्स · {g} फॉलो करत आहेत', 'bt.noneT': 'इथे अजून काही नाही', 'bt.none': 'गप्पा सुरू करा: गावातली बातमी, एखादा प्रश्न किंवा पोल.',
    'bt.noQT': 'अजून प्रश्न नाहीत', 'bt.noQ': 'महाराष्ट्राला काहीही विचारा: बस, डॉक्टर, मासेमारी, शेती, काम.',
    'bt.nearT': 'तुमच्याजवळच्या पोस्ट', 'bt.nearNo': 'जवळच्या पोस्ट पाहण्यासाठी खात्यात तुमचे स्टेशन जोडा.',
    'bt.noFollowT': 'इथे अजून कोणी नाही', 'bt.noFollow': '"संपूर्ण महाराष्ट्र" मधून लोकांना फॉलो करा, त्यांच्या पोस्ट इथे दिसतील.', 'bt.goneT': 'ही पोस्ट उपलब्ध नाही',
    'bt.gone': 'लिहिणाऱ्याने किंवा अ‍ॅडमिनने ती काढली असेल.', 'bt.login': 'आवडणे, उत्तर, मत आणि फॉलोसाठी लॉग इन करा. हे मोफत आहे.',
    'bt.loginPost': 'कट्ट्यावर लिहिण्यासाठी लॉग इन करा. हे मोफत आहे.', 'bt.loginReport': 'तक्रारीसाठी लॉग इन करा.', 'bt.loginComment': 'उत्तरासाठी लॉग इन करा',
    'bt.addComment': 'उत्तर लिहा', 'bt.replyPh': 'उत्तर… (टॅगसाठी @)', 'bt.send': 'पाठवा', 'bt.noComments': 'अजून उत्तरे नाहीत. पहिले व्हा.', 'bt.noAnswers': 'अजून उत्तर नाही. तुम्हाला माहीत आहे? खाली लिहा.',
    'bt.reportT': 'पोस्टची तक्रार करा', 'bt.reportC': 'या उत्तराची तक्रार करा', 'bt.reportNote': 'अ‍ॅडमिन रोज तक्रारी पाहतो. ३ जणांनी तक्रार केलेली पोस्ट अ‍ॅडमिन ठरवेपर्यंत लपते.',
    'bt.followed': 'फॉलो केले. त्यांच्या पोस्ट "फॉलो करत असलेले" मध्ये दिसतील.', 'bt.unfollowed': 'अनफॉलो केले.', 'bt.deleted': 'काढले.',
    'bt.rule': 'तुमचे मत, प्रश्न किंवा पोल, संपूर्ण महाराष्ट्रासाठी.', 'bt.photo': 'फोटो', 'bt.question': 'प्रश्न', 'bt.poll': 'पोल',
    'bt.capPh': 'उदा. गणपतीपुळ्याला रविवारी सकाळी कोणती बस आहे?', 'bt.share2': 'पोस्ट करा', 'bt.opensBrowser': 'ब्राउझरमध्ये उघडते',
    'bt.pollHelp': 'वर प्रश्न लिहा, मग २ ते ४ उत्तरे.', 'bt.addAnswer': 'उत्तर जोडा', 'bt.answerN': 'उत्तर {n}', 'bt.pollOpen': 'पोल किती दिवस',
    'bt.day1': '१ दिवस', 'bt.days': '{n} दिवस', 'bt.linkNote': 'लिंक चालतात (२ पर्यंत), त्या फोनच्या ब्राउझरमध्ये उघडतात. नवीन खाती ३ दिवसांनी लिंक टाकू शकतात.',
    'bt.pollNeedQ': 'आधी पोलचा प्रश्न लिहा.', 'bt.pollNeed2': 'पोलला किमान २ उत्तरे लागतात.', 'bt.noText': 'आधी काहीतरी लिहा.', 'bt.twoLinks': 'एका पोस्टमध्ये २ पर्यंत लिंक.',
    'bt.badType': 'फोटो निवडा. सध्या व्हिडिओ टाकता येत नाहीत.', 'bt.posting': 'पोस्ट करत आहे…', 'bt.posted': 'कट्ट्यावर पोस्ट झाली.',
    'bt.paused': 'काही दिवस फोटो बंद आहेत. फोटोशिवाय पोस्ट करू शकता.',
    'bt.votes': '{n} मते', 'bt.youVoted': 'तुम्ही मत दिले', 'bt.private': 'मते गुप्त', 'bt.tapVote': 'मत देण्यासाठी दाबा', 'bt.pollClosed': 'पोल बंद',
    'bt.hoursLeft': '{n} तास बाकी', 'bt.dayLeft': '१ दिवस बाकी', 'bt.daysLeft': '{n} दिवस बाकी', 'bt.helpful': 'उपयोगी उत्तर', 'bt.markHelpful': 'उपयोगी म्हणून निवडा', 'bt.unhelp': 'उपयोगी नाही',
    'bt.helped': 'उपयोगी उत्तर निवडले.', 'bt.unhelped': 'उपयोगी खूण काढली.',
    'bt.mute': 'म्यूट', 'bt.unmute': 'म्यूट काढा', 'bt.block': 'ब्लॉक', 'bt.unblock': 'अनब्लॉक', 'bt.muted': 'म्यूट केले. त्यांच्या पोस्ट दिसणार नाहीत.',
    'bt.blocked': 'ब्लॉक केले. ते तुमच्या पोस्टवर उत्तर देऊ किंवा टॅग करू शकणार नाहीत.', 'bt.unblocked': 'झाले. त्यांच्या पोस्ट पुन्हा दिसतील.',
    'bt.youBlocked': 'तुम्ही यांना ब्लॉक केले आहे.', 'bt.youMuted': 'तुम्ही यांना म्यूट केले आहे.',
    'bt.blockNote': 'म्यूटमुळे त्यांच्या पोस्ट तुम्हाला दिसत नाहीत. ब्लॉकमुळे ते तुमच्या पोस्टवर उत्तर किंवा टॅगही करू शकत नाहीत.',
    'bt.alerts': 'सूचना', 'bt.noAlerts': 'तुमच्या पोस्टवरची उत्तरे, @टॅग आणि उपयोगी उत्तरे इथे दिसतील.',
    'bt.al.reply': '{u} यांनी तुमच्या पोस्टला उत्तर दिले', 'bt.al.tag': '{u} यांनी तुम्हाला टॅग केले', 'bt.al.helpful': '{u} यांनी तुमचे उत्तर उपयोगी ठरवले',
    'bt.allPosts': 'सर्व पोस्ट', 'bt.polls': 'पोल', 'bt.placeH': 'ठिकाण', 'bt.topicH': 'दाखवा', 'bt.chooseTown': 'गाव निवडा',
    'bt.s.poll': 'पोल', 'bt.s.q': 'प्रश्न', 'bt.s.fact': 'माहीत आहे का', 'bt.s.news': 'बातमी', 'bt.rulesLink': 'नियम', 'bt.rulesT': 'कट्ट्याचे नियम', 'bt.agree': 'मान्य आहे', 'bt.ok': 'ठीक',
    'bt.rule1': 'महाराष्ट्राबद्दल बोला: ठिकाणे, काम, बस, मासेमारी, शेती, सण, अडचणी आणि कल्पना.',
    'bt.rule2': 'पक्षीय राजकारण किंवा धार्मिक वाद नको, शिवीगाळ नको, खोट्या बातम्या नको.',
    'bt.rule3': 'जाहिराती किंवा स्पॅम नको; उपयोगी असतील तरच लिंक. कोणाकडेही पैसे मागू नका.',
    'bt.rule4': 'फक्त तुमचे स्वतःचे फोटो. दुसऱ्याचा फोन नंबर किंवा खासगी माहिती टाकू नका.',
    'bt.rule5': 'अनेकांनी तक्रार केलेल्या पोस्ट अ‍ॅडमिन पाहीपर्यंत लपतात. तुम्ही काढेपर्यंत पोस्ट राहतात.',
    'bt.houseT': 'तुमचा व्यवसाय इथे दिसू शकतो', 'bt.houseS': 'महाराष्ट्र कनेक्टवर मोफत नोंदवा. संपूर्ण महाराष्ट्रातील लोक तुम्हाला शोधतील.' },
};
