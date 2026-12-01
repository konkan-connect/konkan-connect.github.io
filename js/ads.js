/* Maharashtra Connect: who sees which ads (docs/designs/konkan-ads-plan.md, section A). adPolicy() is the one place
   that decides it, so the pop-up, banners, featured listings, the Google ad and the Bites cards follow the same rules.
   - Before the start date (site_settings.paid_start, set by the owner in admin.exe): the Google ad and Maharashtra
     Connect's own house cards only. No seller ads, no pop-up, and the ad form is closed (owner: seller ads start
     6 months after launch, on the same day as the paid plans).
   - From the start date, people who do not pay: the pop-up first (3 a day, an hour apart), then seller or Google
     ads in the page, and a sponsored card after every 10 Bites.
   - Subscribers (paid, or inside the 15 days' grace): no pop-up, one ad in the page, a Bites card after every 25.
     A subscribed seller sees Google ads only, so no seller ads and no Bites cards (owner's sheet).
   Marathi lines are a first draft: have a Marathi reader check them.
   A classic script loaded before the main one; it uses the main script's globals only inside functions. */
"use strict";

const ADS = { touched: false, afterPop: null, focus: null };
// The pop-up comes only before the person does anything on the page: a tap, a key or a scroll wheel means no
// pop-up this time, and it does not use up one of the 3 a day (eng review R8: Google's rules on full-screen ads).
['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(ev =>
  addEventListener(ev, e => { if (e.isTrusted) ADS.touched = true; }, { capture: true, passive: true }));

// The start date of paid plans and seller ads ('YYYY-MM-DD'), or '' while the owner has not set one.
function paidStart() {
  const v = CACHE.settings?.paid_start;
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
}
const adsOpen = () => !!paidStart() && todayIST() >= paidStart();
const addDaysISO = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
// "Subscribed" means paid, or inside the 15 days' grace after the paid-until date (payments plan A7, eng review R10).
// S.plan is the person's own plan_status row from the payments plan; until that is built nobody is subscribed.
const AD_GRACE_DAYS = 15;
const paidOn = d => !!d && todayIST() <= addDaysISO(d, AD_GRACE_DAYS);
function adSubs() {
  const p = S.plan || {};
  return { buyer: paidOn(p.buyerUntil), seller: paidOn(p.sellerUntil) || (S.myBiz || []).some(b => paidOn(b.paidUntil)) };
}
function adPolicy(view = S.view?.name) {
  const open = adsOpen(), sub = adSubs(), any = sub.buyer || sub.seller;
  return {
    popupAllowed: false,                   // no full-screen opening ad: Google's pop-up rules (owner, 9 Nov 2026)
    internalAllowed: open && !sub.seller,  // seller ads (pop-up, banner, featured, Bites card)
    houseAllowed: !any,                    // Maharashtra Connect's own "advertise here" cards
    externalAllowed: GAD_VIEWS.includes(view) && !locked(view, view === S.view?.name ? S.view.p : {}), // Google: reading pages only, never sign-in (the login screen), forms, account or chat
    bodySlots: any ? 1 : 2,                // a seller banner and the Google ad, or just one of them
    scrollEvery: sub.seller ? 0 : sub.buyer ? 25 : BITE_AD_EVERY,
  };
}
// "Ads open on 20 Apr 2027", or "Ads are coming soon" while there is no start date.
const adsOpenNote = () => paidStart() ? t('ad.openOn', { d: fmtDate(Date.parse(paidStart())) }) : t('ad.soon');

/* ---------- the button on an ad follows the seller's contact setting (owner O14, design review DR15) ---------- */
// A seller who keeps the number private never gets Call or WhatsApp on an ad: "See our page" instead, or
// "Send a message" (the chat). Chosen when the ad is drawn, so a live ad changes if the setting changes.
const adCtaChoices = b => b?.copen ? ['call', 'wa', 'page', 'chat'] : ['page', 'chat'];
const adCta = (a, b) => adCtaChoices(b).includes(a.cta) ? a.cta : 'page';

/* ---------- the pop-up and the Back button ---------- */
// While the pop-up is open, Back closes it (counted as a skip) instead of leaving the page (eng review R18).
function adBackArm() { if (!history.state?.kcAd) history.pushState({ kcAd: 1 }, '', location.href); }
// Called first by the page's popstate handler; true when the Back step belonged to the pop-up.
function adPop() {
  if (ADS.afterPop) { const f = ADS.afterPop; ADS.afterPop = null; f(); return true; }
  if (!$('#ad').hidden) { hideAd('back'); return true; }
  return false;
}
// The pop-up is closed by Skip, its button or the timer: take back the Back step it added, then go on.
function adBackDisarm(then) {
  if (history.state?.kcAd) { ADS.afterPop = then || (() => {}); history.back(); }
  else if (then) then();
}
// Escape closes it once Skip is ready (after 5 s).
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#ad').hidden && !$('#ad-skip').disabled) { e.preventDefault(); hideAd(); }
});

/* ---------- counting ad views and clicks (migration 0027) ---------- */
// An ad counts as seen once per page open, when at least half of it is on screen for 1 second. All ads seen on a
// page go to the database in one call. Seller ads carry data-adid: banners, paid featured listings, Bites cards.
ADS.page = 0;           // goes up on every page open (show() in the main script)
ADS.counted = new Set(); // "page:ad" already counted
ADS.pending = new Set();
ADS.timers = new Map();
function adSeen(id) {
  const key = ADS.page + ':' + id;
  if (!id || ADS.counted.has(key)) return;
  ADS.counted.add(key); ADS.pending.add(id);
  clearTimeout(ADS.flushT); ADS.flushT = setTimeout(adFlush, 1500);
}
function adFlush() {
  if (!sb || !ADS.pending.size) return;
  const ids = [...ADS.pending].slice(0, 10); ids.forEach(x => ADS.pending.delete(x));
  sb.rpc('record_ad_seen', { p_ads: ids, p_device: deviceId() }).then(() => {}, () => {});
  if (ADS.pending.size) adFlush();
}
addEventListener('pagehide', adFlush);
function adClick(id) { if (sb && id) sb.rpc('record_ad_click', { p_ad: id, p_device: deviceId() }).then(() => {}, () => {}); }
const adIO = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => entries.forEach(en => {
  const el = en.target, seen = () => el.dataset.adid ? adSeen(el.dataset.adid) : specialEvent(el.dataset.special, 'view');
  if (en.isIntersecting && en.intersectionRatio >= .5) {
    if (!ADS.timers.has(el)) ADS.timers.set(el, setTimeout(() => { ADS.timers.delete(el); if (el.isConnected) seen(); }, 1000));
  } else { clearTimeout(ADS.timers.get(el)); ADS.timers.delete(el); }
}), { threshold: [0, .5] }) : null;
function adWatch() {
  if (!adIO) return;
  document.querySelectorAll('#view [data-adid]:not([data-adw]), #view [data-special]:not([data-adw])').forEach(el => { el.dataset.adw = '1'; adIO.observe(el); });
}
addEventListener('DOMContentLoaded', () => new MutationObserver(adWatch).observe($('#view'), { childList: true, subtree: true }));
// A tap on a button or link inside a seller ad is a click; a tap on Directions is counted for the listing.
document.addEventListener('click', e => {
  const card = e.target.closest('#view [data-adid]');
  if (card && e.target.closest('button, a')) adClick(card.dataset.adid);
  const dir = e.target.closest('[data-bizdir]');
  if (dir) logEvent(dir.dataset.bizdir, 'directions');
}, true);

/* ---------- the seller's numbers on the dashboard (design review DR1, DR4) ---------- */
function dashNumbers(b, ch) {
  const per = S.dashPeriod, failed = S.statsFailed, loading = !failed && !CACHE.sellerAt;
  const s = stat(b.id, per) || (loading || failed ? null : { views: 0, people: 0, exact: per === 'month' ? 0 : null, back: 0, taps: 0 });
  const v = x => loading ? '…' : failed ? '–' : x;
  const people = s && per === 'month' && s.exact != null ? s.exact : s?.people;
  const since = S.stats[b.id]?.since;
  const tile = (icon, l, val, d) => `<div class="kpi"><div class="l">${ic(icon)}${l}</div><div class="v tnum">${val}</div><div class="d">${d}</div></div>`;
  const ads = S.adReqs.filter(r => r.bizId === b.id && ['live', 'ended'].includes(r.status));
  return `<div class="filters dper" role="group" aria-label="${t('dn.period')}">${[['month', 'dn.month'], ['d7', 'dn.d7'], ['d30', 'dn.d30']].map(([k, l]) =>
      `<button type="button" class="chip" data-dperiod="${k}" aria-pressed="${per === k}">${t(l)}</button>`).join('')}</div>
    ${since ? `<p class="fine" style="margin:-4px 0 10px">${t('dn.since', { d: fmtDate(Date.parse(since)) })}</p>` : ''}
    <div class="kpis" aria-live="polite">
      ${tile('eye', t('dn.views'), v(s?.views), t('dn.viewsD'))}
      ${tile('user', t('dn.people'), v(people), per === 'month' && s ? t('dn.peopleM', { n: s.back }) : t('dn.peopleD'))}
      ${tile('phone', t('dn.taps'), v(s?.taps), t('dn.tapsD'))}
      ${tile('msg', t('nav.enq'), ch.count, t('dn.unread', { n: ch.unread }))}
    </div>
    ${failed ? `<div class="pending" role="alert">${ic('info')}<div>${t('dn.err')} <button type="button" class="btn link xs" data-dretry="1">${t('dn.retry')}</button></div></div>`
      : !loading && per === 'month' && s && !s.views ? `<div class="pending">${ic('share')}<div>${t('dn.zero')} <button type="button" class="btn link xs" data-share="${esc(b.id)}">${t('dn.share')}</button></div></div>` : ''}
    ${ads.length ? `<div class="panel" style="margin-top:14px"><h2>${ic('mega')}${t('dn.ads')}</h2>${ads.map(r => dashAdRow(r, b)).join('')}</div>` : ''}`;
}
function dashAdRow(r, b) {
  const st = S.adStats[r.id] || { views: 0, people: 0, clicks: 0 };
  const end = Date.parse(r.start) + (r.days - 1) * 864e5;
  const rate = st.views ? (st.clicks / st.views * 100).toFixed(1) + '%' : '–';
  return `<div class="areq"><span class="av ctone" style="border-radius:10px;${catVars(b.cat)}">${ic(AD_TYPE[r.type].icon)}</span>
    <div style="flex:1;min-width:0"><b>${AD_TYPE[r.type].en}</b> · ${esc(whereLabel(r.where, b, r))}
      <div class="fine">${fmtDate(Date.parse(r.start))} – ${fmtDate(end)}</div>
      <div class="fine tnum">${t('dn.adLine', { v: st.views, p: st.people, c: st.clicks, r: rate })}</div></div></div>`;
}
document.addEventListener('click', e => {
  const p = e.target.closest('[data-dperiod]');
  if (p) { S.dashPeriod = p.dataset.dperiod; render(); return; }
  if (e.target.closest('[data-dretry]')) { S.statsFailed = false; CACHE.sellerAt = 0; render(); loadSeller().then(() => { if (S.view.name === 'dash') render(); }); }
});

/* ---------- sellers do not see businesses of their own type (migration 0028, design review DR5) ---------- */
// The database leaves those listings out while the seller is signed in; here the screens say why, without ever
// saying how many are hidden. Same type: the main category, plus the sub-category for goods, services, programs.
const RIVAL_BY_SUB = ['goods', 'services', 'programs'];
const rivalKey = (cat, sub) => RIVAL_BY_SUB.includes(cat) ? cat + ':' + String(sub || '').toLowerCase() : cat;
function myRivalBiz() { return S.user ? (S.myBiz || []).filter(b => b.owner === S.user.id && b.status === 'live') : []; }
// The seller's own listing of this type when a search for it hides others, else null.
function rivalOwn(cat, sub) {
  if (!cat || (RIVAL_BY_SUB.includes(cat) && !sub)) return null;
  return myRivalBiz().find(b => rivalKey(b.cat, b.sub) === rivalKey(cat, sub)) || null;
}
function rivalCard(cat, sub, own, back) {
  const what = RIVAL_BY_SUB.includes(cat) && sub ? subLabel(sub, S.lang) : catName(cat);
  return `<div class="empty rival">${ic(CAT[cat]?.icon || 'store')}<h3>${esc(t('rv.title', { what }))}</h3><p>${t('rv.text')}</p>
    <div class="acts" style="justify-content:center">${own ? `<button type="button" class="btn primary" data-open="${esc(own.id)}">${t('rv.mine')}</button>` : ''}${back ? `<button type="button" class="btn ghost" data-go="results">${t('rv.back')}</button>` : ''}</div></div>`;
}
// /biz/<id> of a listing the seller cannot see: ask the database once whether it is one of their type.
function rivalBizCard() {
  const p = S.view.p;
  if (!S.user || !myRivalBiz().length || !sb) return '';
  if (p.rival === undefined) {
    p.rival = null;
    sb.rpc('rival_kind', { p_id: p.id }).then(({ data }) => { p.rival = data && CAT[data.cat] ? data : false; if (S.view.p === p) render(); }, () => { p.rival = false; });
  }
  if (!p.rival) return p.rival === null ? `<div class="wrap" style="margin-top:24px">${loadingCard()}</div>` : '';
  return `<div class="wrap" style="margin-top:24px">${rivalCard(p.rival.cat, p.rival.sub, rivalOwn(p.rival.cat, p.rival.sub) || myRivalBiz()[0], true)}</div>`;
}

/* ---------- the owner's seasonal box, first on the home page (migration 0030, section K, DR16) ---------- */
const fromSpecial = r => ({ id: r.id, title: r.title_en, titleMr: r.title_mr || '', line: r.line_en || '', lineMr: r.line_mr || '',
  start: r.start_date, end: r.end_date, area: r.area, station: r.target_station || '', dist: r.target_district || '',
  cats: r.categories || [], listings: r.listings || [], at: Date.parse(r.created_at) });
// The box for the place the visitor is looking at; when two overlap, the one that started later (R22). Its
// listings: the ones the owner chose, else live listings of its types anywhere in the box's area, those in the
// visitor's station first, then their district, then featured and newest. (An all-Konkan box must not go empty
// just because the visitor last searched a place with no such listing.) A box with nothing to show is skipped.
function homeSpecial() {
  const p = visitorPlace(), today = todayIST();
  const l = (CACHE.specials || []).filter(x => x.start <= today && today <= x.end
    && (x.area === 'konkan' || (x.area === 'district' && x.dist === p.dist) || (x.area === 'station' && x.station === p.st)))
    .sort((a, b) => b.start.localeCompare(a.start) || b.at - a.at);
  for (const x of l) { const list = specialListings(x); if (list.length) return { x, list: list.slice(0, 10) }; }
  return null;
}
function specialListings(x) {
  const p = visitorPlace(), near = b => (p.st && b.station === p.st ? 2 : 0) + (p.dist && ST[b.station]?.dist === p.dist ? 1 : 0);
  const inArea = b => x.area === 'konkan' || (x.area === 'district' ? ST[b.station]?.dist === x.dist : b.station === x.station);
  const chosen = x.listings.map(getBiz).filter(Boolean);
  return chosen.length ? chosen : allBiz().filter(b => x.cats.includes(b.cat) && inArea(b))
    .sort((a, b) => near(b) - near(a) || (b.featured - a.featured) || b.createdAt - a.createdAt);
}
const specialById = id => (CACHE.specials || []).find(y => y.id === id);
const specialTitle = id => { const x = specialById(id); return x ? (S.lang === 'mr' && x.titleMr ? x.titleMr : x.title) : t('ad.spTag'); };
// The box's own page (/season/<id>), opened by "See all": the same warm header and every listing in it.
function viewSpecial() {
  if (!CACHE.ready) return `<div class="wrap" style="margin-top:24px">${CACHE.failed ? failedCard() : loadingCard()}</div>`;
  const x = specialById(S.view.p.id), mr = S.lang === 'mr';
  if (!x || todayIST() > x.end) return `<div class="wrap"><div class="empty" style="margin:24px 0 36px">${ic('star')}<h3>${t('ad.spGoneT')}</h3><p>${t('ad.spGone')}</p>
    <button type="button" class="btn primary" data-go="home">${t('nav.home')}</button></div></div>`;
  const list = specialListings(x), line = mr && x.lineMr ? x.lineMr : x.line;
  return `<div class="wrap">
    <section class="special sp-page" data-special="${esc(x.id)}">
      <span class="sp-tag">${ic('star')}${t('ad.spTag')}</span><h1>${esc(specialTitle(x.id))}</h1>${line ? `<p>${esc(line)}</p>` : ''}
      <div class="sp-until">${t('ad.spUntil', { d: fmtDate(Date.parse(x.end)) })} · ${list.length === 1 ? t('r.found1') : t('r.found', { n: list.length })}</div>
    </section>
    ${list.length ? `<div class="sp-list" data-special="${esc(x.id)}">${list.map((b, i) => resultCard(b, i)).join('')}</div>`
      : `<div class="empty" style="margin:18px 0 36px">${ic('store')}<h3>${t('ad.spNoneT')}</h3><p>${t('ad.spNone')}</p><button type="button" class="btn primary" data-go="list">${ic('plus')}${t('nav.list')}</button></div>`}
  </div>`;
}
function specialHTML() {
  const h = CACHE.ready && homeSpecial(); if (!h) return '';
  const { x, list } = h, mr = S.lang === 'mr';
  return `<section class="special" aria-labelledby="sp-h" data-special="${esc(x.id)}">
    <div class="sp-head"><div><span class="sp-tag">${ic('star')}${t('ad.spTag')}</span><h2 id="sp-h">${esc(mr && x.titleMr ? x.titleMr : x.title)}</h2>${x.line || x.lineMr ? `<p>${esc(mr && x.lineMr ? x.lineMr : x.line)}</p>` : ''}</div>
      <button type="button" class="btn sm" data-spall="${esc(x.id)}">${t('home.seeAll')} →</button></div>
    <div class="sp-row">${list.map(miniCard).join('')}</div>
  </section>`;
}
// "See all" opens the box's own page with every listing in it.
document.addEventListener('click', e => { const el = e.target.closest('[data-spall]'); if (el) go('special', { id: el.dataset.spall }); });

/* ---------- numbers for the owner's Analytics tab (migration 0031, section L) ---------- */
// One call per browser visit: only buckets (app or website, phone or computer, language, where the visitor came
// from, new or returning, the first screen). The site's server adds the approximate city; nothing else is sent.
// Shared links carry ?src=wa so a WhatsApp share is counted even when WhatsApp hides where the visit came from.
const HIT_SRC = { wa: 'whatsapp', ig: 'instagram', fb: 'facebook', yt: 'youtube' };
const SRC_PARAM = (() => { // read once, then taken out of the address bar
  try {
    const u = new URL(location.href), v = u.searchParams.get('src');
    if (v != null) { u.searchParams.delete('src'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
    return v || '';
  } catch (e) { return ''; }
})();
function hitSource() {
  if (HIT_SRC[SRC_PARAM]) return HIT_SRC[SRC_PARAM];
  let h = '';
  try { h = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  if (!h || h === location.hostname) return 'direct';
  return /(^|\.)google\./.test(h) ? 'google' : /whatsapp|wa\.me/.test(h) ? 'whatsapp' : /instagram/.test(h) ? 'instagram'
    : /facebook|fb\.(com|me)/.test(h) ? 'facebook' : /youtube|youtu\.be/.test(h) ? 'youtube' : h.startsWith('android-app') ? 'direct' : 'other';
}
function sendHit() {
  try { if (sessionStorage.getItem('kc.hit')) return; sessionStorage.setItem('kc.hit', '1'); } catch (e) { return; }
  const first = !store.get('firstSeen', ''); if (first) store.set('firstSeen', todayIST());
  const d = { dev: deviceId(), app: IN_APP ? 'app' : 'web', device: matchMedia('(pointer: coarse)').matches || innerWidth < 760 ? 'phone' : 'computer',
    lang: S.lang === 'mr' ? 'mr' : 'en', source: hitSource(), visitor: first ? 'new' : 'returning', start: guest() && locked() ? 'login' : S.view.name };
  const body = JSON.stringify(d);
  try { if (navigator.sendBeacon && navigator.sendBeacon('/api/hit', new Blob([body], { type: 'application/json' }))) return; } catch (e) {}
  fetch('/api/hit', { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(() => {});
}
// A search counts once it settles (Enter or a chosen suggestion), with the place, the type and how many results.
// The database lower-cases it and removes long digit runs (phone numbers) whatever is sent.
function countSearch() {
  const s = S.search; if (!sb || !s.raw || s.raw.length < 2) return;
  clearTimeout(ADS.searchT);
  ADS.searchT = setTimeout(() => sb.rpc('record_search', { p_words: s.raw.slice(0, 80), p_station: s.station || '', p_cat: s.cat || '', p_results: results().length }).then(() => {}, () => {}), 1500);
}
// The seasonal box: seen (half on screen for 1 s, once per page open) and taps on it.
function specialEvent(id, kind) {
  const key = 'sp:' + ADS.page + ':' + id;
  if (!sb || (kind === 'view' && ADS.counted.has(key))) return;
  if (kind === 'view') ADS.counted.add(key);
  sb.rpc('record_special', { p_id: id, p_kind: kind, p_device: deviceId() }).then(() => {}, () => {});
}
document.addEventListener('click', e => { const box = e.target.closest('#view [data-special]'); if (box && e.target.closest('button, a')) specialEvent(box.dataset.special, 'click'); }, true);

/* ---------- booking an ad with payment (ads plan section B, D4 and D10; migration 0035) ---------- */
// From the start date the seller picks type, place, start and 1-12 months (or their one free week), sees the price
// the database works out, and pays through Razorpay; the ad goes live when the payment is confirmed. The price on
// screen comes from my_ad_quote; the server charges its own quote of the saved request (/api/pay/order with ad_id).
const AD_MONTHS = [1, 2, 3, 6, 12];
const adDays = d => d.free ? 7 : 30 * (d.months || 1);
const ADQ = { key: '', q: null, err: '', timer: null, confirming: null };
const adQuoteKey = d => [d.bizId, d.type, d.where, d.station, d.dist, d.start, adDays(d)].join('|');
function adQuoteLoad() {
  const d = S.adDraft; if (!d || !sb || !S.user || !adsOpen() || !$('#a-price')) return;
  const key = adQuoteKey(d); if (ADQ.key === key) { drawAdPrice(); return; }
  Object.assign(ADQ, { key, q: null, err: '' }); drawAdPrice();
  clearTimeout(ADQ.timer);
  ADQ.timer = setTimeout(async () => {
    const b = getBiz(d.bizId); if (!b) return;
    const { data, error } = await sb.rpc('my_ad_quote', { p_business: d.bizId, p_type: AD_TYPE_DB[d.type], p_area: d.where,
      p_station: d.where === 'station' ? (d.station || b.station) : null, p_district: d.where === 'district' ? (d.dist || ST[b.station].dist) : null,
      p_start: d.start, p_days: adDays(d), p_exclude: openAdReq(d)?.id || null });
    if (ADQ.key !== key) return;
    if (error) ADQ.err = t('ab.qErr'); else ADQ.q = data;
    drawAdPrice();
  }, 250);
}
const adQuoteOk = d => !!ADQ.q && ADQ.key === adQuoteKey(d) && ADQ.q.available && ADQ.q.inside_plan && (!d.free || ADQ.q.free_week_ok);
function adPriceHTML(d) {
  const q = ADQ.key === adQuoteKey(d) ? ADQ.q : null;
  if (ADQ.confirming) return `<div class="pending" role="status">${ic('clock')}<div>${ADQ.confirming.slow ? t('pl.slow', { ref: ADQ.confirming.ref }) : t('ab.confirming')}</div></div>`;
  if (ADQ.err) return `<p class="fine">${ADQ.err}</p>`;
  if (!q) return `<p class="fine">${t('ab.working')}</p>`;
  if (!q.available) return `<div class="pending">${ic('clock')}<div><b>${t('ab.taken')}</b> ${q.taken_until ? `${t('ab.next', { d: fmtDate(Date.parse(q.taken_until)) })} <button type="button" class="btn ghost xs" data-adnext="${esc(q.taken_until)}">${t('ab.useNext')}</button>` : ''}</div></div>`;
  if (!q.inside_plan) return `<div class="pending">${ic('info')}<div>${t('ab.plan', { d: fmtDate(Date.parse(q.plan_until)) })} <button type="button" class="btn link" data-go="account" data-plan="1">${t('pl.myPlan')}</button></div></div>`;
  if (d.free) return q.free_week_ok ? `<div class="adprice"><b>${t('ab.freeWeek')}</b><small>${t('ab.freeWeekS')}</small></div>` : `<p class="fine">${t('ab.freeUsed')}</p>`;
  return `<div class="adprice"><b class="tnum">${inr(q.amount)}</b><small>${esc(q.festival_days ? t('ab.daysFest', { n: q.normal_days, f: q.festival_days, names: q.festivals.join(', ') }) : t('ab.days', { n: q.normal_days }))}</small></div>`;
}
function drawAdPrice() {
  const d = S.adDraft, el = $('#a-price'); if (!d || !el) return;
  el.innerHTML = adPriceHTML(d);
  const btn = $('#adform button[type="submit"]');
  if (btn && !ADQ.busy) { btn.disabled = !adQuoteOk(d) || !!ADQ.confirming; btn.innerHTML = `${ic('check')}${d.free ? t('ab.bookFree') : adQuoteOk(d) ? t('pl.pay', { amt: inr(ADQ.q.amount) }) : t('ab.pay')}`; }
}
const AB_ERR = { taken: 'ab.taken', plan: 'ab.planShort', gone: 'ab.gone', used: 'ab.freeUsed', closed: 'pl.eClosed', changed: 'pl.eChanged' };
// Save the request (new, or the seller's own unpaid one), then the free week or the payment.
async function bookAd() {
  readAdDraft();
  const d = S.adDraft, err = $('#a-err'), btn = $('#adform button[type="submit"]'), b = getBiz(d.bizId);
  const msg = d.type !== 'featured' && !d.title.trim() ? 'Write a headline for your ad.' : !d.start ? 'Choose a start date.' : !adQuoteOk(d) ? t('ab.notYet') : '';
  if (msg) { err.hidden = false; err.textContent = msg; return; }
  if (!d.free && IN_APP) return;
  err.hidden = true; ADQ.busy = true; busy(btn, true, t('ab.saving'));
  try {
    const photo = d.type !== 'featured' && d.photo ? await uploadPhoto(d.photo, 'ads') : null;
    if (photo) d.photo = photo;
    const row = { headline: d.type === 'featured' ? null : d.title.trim(), message: d.type === 'featured' ? null : (d.text.trim() || null), photo_url: d.type === 'featured' ? null : photo,
      button: d.type === 'featured' ? null : AD_BTN_DB[adCta(d, b)], area: d.where, target_station: d.where === 'station' ? (d.station || b.station) : null,
      target_district: d.where === 'district' ? (d.dist || ST[b.station].dist) : null, days: adDays(d), start_date: d.start };
    let id = openAdReq(d)?.id;
    if (id) { const { error } = await sb.from('ad_requests').update(row).eq('id', id); if (error) throw error; }
    else { const { data, error } = await sb.from('ad_requests').insert({ ...row, business_id: d.bizId, requested_by: S.user.id, ad_type: AD_TYPE_DB[d.type] }).select('id').single(); if (error) throw error; id = data.id; }
    if (d.free) {
      const { data, error } = await sb.rpc('claim_free_week', { p_ad: id }); if (error) throw error;
      ADQ.busy = false; busy(btn, false); await loadMine();
      if (data !== 'live') { ADQ.key = ''; render(); toast(t(AB_ERR[data] || 'pl.eStart')); return; }
      S.adDraft = null; render(); window.scrollTo({ top: 0 }); toast(t('ab.booked', { d: fmtDate(Date.parse(d.start)) })); return;
    }
    const r = await fetch('/api/pay/order', { method: 'POST', headers: { Authorization: 'Bearer ' + S.session.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify({ ad_id: id }) });
    const o = await r.json().catch(() => ({}));
    if (!r.ok) { ADQ.busy = false; busy(btn, false); await loadMine(); ADQ.key = ''; render(); toast(t(AB_ERR[o.error] || PAY_ERR[o.error] || 'pl.eStart')); return; }
    await loadRazorpay();
    const rz = new window.Razorpay({ key: o.key_id, amount: o.amount, currency: 'INR', order_id: o.order_id, name: 'Maharashtra Connect', description: AD_TYPE[d.type].en + ' · ' + b.name,
      prefill: { name: S.user.name, email: S.user.email, contact: S.user.phone ? '+91' + S.user.phone : '' }, theme: { color: '#C2410C' },
      handler: resp => adConfirm(resp, id, d.start), modal: { ondismiss: () => { if (!ADQ.confirming) toast(t('pl.eClosedCheckout')); } } });
    rz.on('payment.failed', e => toast(t('pl.eFailed', { why: e?.error?.description || '' })));
    ADQ.busy = false; busy(btn, false); drawAdPrice();
    rz.open();
  } catch (e) { ADQ.busy = false; busy(btn, false); err.hidden = false; err.textContent = niceError(e); }
}
// After Checkout: the server checks the payment; the request turns live (booked) or, if the slot went meanwhile,
// cancelled for a refund. Up to 60 seconds, then the reference to quote (as for plans).
async function adConfirm(resp, id, start) {
  ADQ.confirming = { ref: resp.razorpay_payment_id, slow: false }; drawAdPrice();
  fetch('/api/pay/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ order_id: resp.razorpay_order_id, payment_id: resp.razorpay_payment_id, signature: resp.razorpay_signature }) }).catch(() => {});
  const until = Date.now() + 60000;
  while (Date.now() < until) {
    await new Promise(f => setTimeout(f, 3000));
    await loadMine().catch(() => {});
    const a = S.adReqs.find(x => x.id === id);
    if (a && (a.status === 'live' || (a.status === 'cancelled' && a.note))) {
      ADQ.confirming = null; S.adDraft = null; render(); window.scrollTo({ top: 0 });
      toast(a.status === 'live' ? t('ab.booked', { d: fmtDate(Date.parse(start)) }) : t('ab.soldAfter', { amt: inr(a.price || 0) }));
      return;
    }
  }
  ADQ.confirming.slow = true; drawAdPrice();
}
// The status line of one of the seller's ads in "My ads".
function adReqState(r) {
  if (r.status === 'live') return `<span class="tag ok">${r.freeWeek ? t('ab.sFree') : t('ab.sBooked')}</span>`;
  if (r.status === 'cancelled' && r.note) return `<span class="tag new">${t('ab.sRefund')}</span>`;
  if (r.status === 'requested') return `<span class="tag mute">${adsOpen() ? t('ab.sUnpaid') : 'Waiting for a call from Maharashtra Connect'}</span>`;
  return { confirmed: '<span class="tag info">Confirmed</span>', ended: '<span class="tag mute">Ended</span>', cancelled: '<span class="tag mute">Cancelled</span>' }[r.status] || '';
}
// "Report this ad" on every seller ad (R26).
function openReportAd(id) {
  if (!id) return;
  S.reportTarget = { type: 'ad', id };
  openModal(`<h2>${t('ab.repT')}</h2><form class="form" id="reportform">${['ab.rep1', 'ab.rep2', 'ab.rep3', 'ab.rep4'].map((k, i) => `<label class="check"><input type="radio" name="why" value="${esc(t(k))}" ${i === 0 ? 'checked' : ''}> ${esc(t(k))}</label>`).join('')}
    <button type="submit" class="btn primary block">${t('ab.repSend')}</button><p class="fine">${t('ab.repNote')}</p></form>`);
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-admonths],[data-adfree],[data-adnext],[data-adreport]'); if (!el) return;
  if (el.dataset.adreport) { e.stopPropagation(); openReportAd(el.dataset.adreport); return; }
  const d = S.adDraft; if (!d) return;
  readAdDraft();
  if (el.dataset.admonths) Object.assign(d, { months: +el.dataset.admonths, free: false });
  if ('adfree' in el.dataset) d.free = !d.free;
  if (el.dataset.adnext) { d.start = el.dataset.adnext; const s = $('#a-start'); if (s) s.value = d.start; }
  $$('[data-admonths]').forEach(x => x.setAttribute('aria-pressed', String(!d.free && +x.dataset.admonths === (d.months || 1))));
  $$('[data-adfree]').forEach(x => x.setAttribute('aria-pressed', String(!!d.free)));
  adQuoteLoad();
}, true);
['change', 'input'].forEach(ev => document.addEventListener(ev, e => { if (e.target.closest?.('#adform') && e.target.type !== 'file') { readAdDraft(); adQuoteLoad(); } }));

const ADS_T = {
  en: { 'ad.openOn': 'Ads open on {d}', 'ad.soon': 'Ads are coming soon',
    'ad.closedS': 'Seller ads start on the same day as the paid plans. Then you can make your ad here: pick the type, the place and the dates.',
    'ad.hResT': 'Advertise here', 'ad.hResS': 'Sellers can show their business at the top of these results. {when}.',
    'ad.hHomeS': 'List it free on Maharashtra Connect. {when}.', 'ad.featAd': '★ Featured · Ad', 'ad.spTag': 'Season special', 'ad.spUntil': 'Until {d}', 'ad.spGoneT': 'This season special has ended',
    'ad.spGone': 'See what is new on the home page.', 'ad.spNoneT': 'Nothing listed here yet', 'ad.spNone': 'Own a business that fits this season? List it free.',
    'ad.ctaPrivate': 'Your number is private, so your ad offers “See our page” or “Send a message”, never Call or WhatsApp.',
    'dn.period': 'Period', 'dn.month': 'This month', 'dn.d7': 'Last 7 days', 'dn.d30': 'Last 30 days', 'dn.since': 'Counted since {d}',
    'dn.views': 'Views', 'dn.viewsD': 'times your page was opened', 'dn.people': 'People', 'dn.peopleD': 'different people, counted once a day',
    'dn.peopleM': 'different people this month · {n} came back', 'dn.taps': 'Calls + WhatsApp', 'dn.tapsD': 'taps on your buttons', 'dn.unread': '{n} unread',
    'dn.rating': 'from {n} customers', 'dn.err': 'Could not load your numbers.', 'dn.retry': 'Tap to try again',
    'dn.zero': 'No visits yet this month. Share your page on WhatsApp so people find you.', 'dn.share': 'Share your page',
    'dn.ads': 'Your ads', 'dn.adLine': '{v} views · {p} people · {c} clicks · click rate {r}',
    'rv.title': 'Other {what} are hidden for sellers', 'rv.text': "Sellers don't see other businesses of their own type. Buyers see everyone.",
    'rv.mine': 'See my listing', 'rv.back': 'Back to search',
    'ab.priceH': 'Price', 'ab.sub': 'Pick your place and dates, then pay. Your ad starts on its start date.', 'ab.for': 'For', 'ab.month1': '1 month', 'ab.months': '{n} months', 'ab.freeChip': 'First week free',
    'ab.working': 'Working out your price…', 'ab.qErr': 'Could not work out the price. Check your internet and try again.',
    'ab.taken': 'Taken for these dates.', 'ab.next': 'Next free start: {d}.', 'ab.useNext': 'Start then',
    'ab.plan': 'Your plan covers this listing until {d}. An ad must end by then: choose earlier dates, or renew your plan first.', 'ab.planShort': 'An ad must end inside your paid plan. Choose earlier dates or renew your plan.',
    'ab.freeWeek': 'Free for 7 days', 'ab.freeWeekS': 'Your first ad week for this listing.', 'ab.freeUsed': 'This listing has used its free week.',
    'ab.days': '{n} days', 'ab.daysFest': '{n} normal days + {f} festival days at double price ({names})', 'ab.pay': 'Pay', 'ab.bookFree': 'Book my free week', 'ab.saving': 'Please wait…',
    'ab.notYet': 'Wait for the price, or choose other dates.', 'ab.gone': 'This request changed. Check it and try again.',
    'ab.confirming': 'Confirming your payment… You can close this page; your ad shows under My ads when it is confirmed.',
    'ab.booked': 'Your ad is booked. It starts on {d}.', 'ab.soldAfter': 'Payment received, but someone booked this slot a moment earlier. Maharashtra Connect will refund {amt} to you; refunds take 5-7 working days.',
    'ab.rules': 'Ads must be for your own real business. No false claims, and no alcohol, tobacco, gambling or adult content. Ads that break these rules are removed without a refund.',
    'ab.sBooked': 'Booked', 'ab.sFree': 'Free week', 'ab.sRefund': 'Slot taken: refund coming', 'ab.sUnpaid': 'Not paid yet',
    'ab.repT': 'Report this ad', 'ab.rep1': 'False or misleading', 'ab.rep2': 'Alcohol, tobacco or adult content', 'ab.rep3': 'Not a real business', 'ab.rep4': 'Rude or offensive',
    'ab.repSend': 'Send report', 'ab.repNote': 'The Maharashtra Connect admin checks every report.', 'ab.repLink': 'Report' },
  mr: { 'ad.openOn': 'जाहिराती {d} पासून सुरू', 'ad.soon': 'जाहिराती लवकरच सुरू होतील',
    'ad.closedS': 'विक्रेत्यांच्या जाहिराती सशुल्क योजनांच्या दिवसापासूनच सुरू होतील. तेव्हा इथे जाहिरात तयार करा: प्रकार, ठिकाण आणि तारखा निवडा.',
    'ad.hResT': 'इथे जाहिरात करा', 'ad.hResS': 'विक्रेते आपला व्यवसाय या निकालांच्या सर्वात वर दाखवू शकतात. {when}.',
    'ad.hHomeS': 'महाराष्ट्र कनेक्टवर मोफत नोंदवा. {when}.', 'ad.featAd': '★ फीचर्ड · जाहिरात', 'ad.spTag': 'हंगामी खास', 'ad.spUntil': '{d} पर्यंत', 'ad.spGoneT': 'हा हंगामी विभाग संपला आहे',
    'ad.spGone': 'मुख्यपृष्ठावर नवीन काय आहे ते पहा.', 'ad.spNoneT': 'इथे अजून काही नोंदलेले नाही', 'ad.spNone': 'या हंगामासाठी योग्य व्यवसाय आहे? मोफत नोंदवा.',
    'ad.ctaPrivate': 'तुमचा नंबर खाजगी आहे, म्हणून जाहिरातीवर “आमचे पान पहा” किंवा “संदेश पाठवा” असेल; कॉल किंवा व्हॉट्सॲप नाही.',
    'dn.period': 'कालावधी', 'dn.month': 'हा महिना', 'dn.d7': 'मागील ७ दिवस', 'dn.d30': 'मागील ३० दिवस', 'dn.since': '{d} पासून मोजणी',
    'dn.views': 'पाहिले', 'dn.viewsD': 'तुमचे पान किती वेळा उघडले', 'dn.people': 'लोक', 'dn.peopleD': 'वेगवेगळे लोक, दिवसातून एकदा मोजले',
    'dn.peopleM': 'या महिन्यातील वेगवेगळे लोक · {n} पुन्हा आले', 'dn.taps': 'कॉल + व्हॉट्सॲप', 'dn.tapsD': 'तुमच्या बटणांवर टॅप', 'dn.unread': '{n} न वाचलेले',
    'dn.rating': '{n} ग्राहकांकडून', 'dn.err': 'तुमचे आकडे आणता आले नाहीत.', 'dn.retry': 'पुन्हा प्रयत्न करा',
    'dn.zero': 'या महिन्यात अजून कोणी पान पाहिले नाही. लोकांना तुम्ही सापडावे म्हणून तुमचे पान व्हॉट्सॲपवर शेअर करा.', 'dn.share': 'पान शेअर करा',
    'dn.ads': 'तुमच्या जाहिराती', 'dn.adLine': '{v} वेळा पाहिली · {p} लोक · {c} क्लिक · क्लिक दर {r}',
    'rv.title': 'इतर {what} विक्रेत्यांना दिसत नाहीत', 'rv.text': 'विक्रेत्यांना त्यांच्याच प्रकारचे इतर व्यवसाय दिसत नाहीत. ग्राहकांना सर्व दिसतात.',
    'rv.mine': 'माझी नोंद पहा', 'rv.back': 'शोधाकडे परत',
    'ab.priceH': 'दर', 'ab.sub': 'ठिकाण आणि तारखा निवडा, मग पैसे भरा. तुमची जाहिरात सुरुवातीच्या तारखेला सुरू होते.', 'ab.for': 'कालावधी', 'ab.month1': '१ महिना', 'ab.months': '{n} महिने', 'ab.freeChip': 'पहिला आठवडा मोफत',
    'ab.working': 'तुमचा दर काढत आहोत…', 'ab.qErr': 'दर काढता आला नाही. इंटरनेट तपासून पुन्हा प्रयत्न करा.',
    'ab.taken': 'या तारखांना जागा भरली आहे.', 'ab.next': 'पुढची मोकळी सुरुवात: {d}.', 'ab.useNext': 'तेव्हापासून सुरू करा',
    'ab.plan': 'तुमची योजना या नोंदीसाठी {d} पर्यंत आहे. जाहिरात तोपर्यंत संपली पाहिजे: आधीच्या तारखा निवडा किंवा आधी योजना भरा.', 'ab.planShort': 'जाहिरात तुमच्या भरलेल्या योजनेतच संपली पाहिजे. आधीच्या तारखा निवडा किंवा योजना भरा.',
    'ab.freeWeek': '७ दिवस मोफत', 'ab.freeWeekS': 'या नोंदीचा पहिला जाहिरात आठवडा.', 'ab.freeUsed': 'या नोंदीने मोफत आठवडा वापरला आहे.',
    'ab.days': '{n} दिवस', 'ab.daysFest': '{n} साधे दिवस + {f} सणाचे दिवस दुप्पट दराने ({names})', 'ab.pay': 'भरा', 'ab.bookFree': 'माझा मोफत आठवडा बुक करा', 'ab.saving': 'कृपया थांबा…',
    'ab.notYet': 'दराची वाट पहा, किंवा इतर तारखा निवडा.', 'ab.gone': 'ही विनंती बदलली आहे. तपासून पुन्हा प्रयत्न करा.',
    'ab.confirming': 'तुमचे पैसे तपासत आहोत… हे पान बंद केले तरी चालेल; खात्री झाल्यावर जाहिरात माझ्या जाहिराती मध्ये दिसेल.',
    'ab.booked': 'तुमची जाहिरात बुक झाली. ती {d} रोजी सुरू होईल.', 'ab.soldAfter': 'पैसे मिळाले, पण एका क्षणापूर्वी दुसऱ्याने ही जागा घेतली. महाराष्ट्र कनेक्ट तुम्हाला {amt} परत करेल; परताव्याला ५-७ कामाचे दिवस लागतात.',
    'ab.rules': 'जाहिरात तुमच्या स्वतःच्या खऱ्या व्यवसायाचीच हवी. खोटे दावे नकोत, आणि दारू, तंबाखू, जुगार किंवा अश्लील काही नको. नियम मोडणाऱ्या जाहिराती परतावा न देता काढल्या जातात.',
    'ab.sBooked': 'बुक झाली', 'ab.sFree': 'मोफत आठवडा', 'ab.sRefund': 'जागा भरली: परतावा येईल', 'ab.sUnpaid': 'अजून भरलेले नाही',
    'ab.repT': 'या जाहिरातीची तक्रार करा', 'ab.rep1': 'खोटी किंवा दिशाभूल करणारी', 'ab.rep2': 'दारू, तंबाखू किंवा अश्लील', 'ab.rep3': 'खरा व्यवसाय नाही', 'ab.rep4': 'असभ्य किंवा अपमानास्पद',
    'ab.repSend': 'तक्रार पाठवा', 'ab.repNote': 'महाराष्ट्र कनेक्टचे ॲडमिन प्रत्येक तक्रार तपासतात.', 'ab.repLink': 'तक्रार' },
};
