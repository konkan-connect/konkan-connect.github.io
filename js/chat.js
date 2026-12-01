/* Maharashtra Connect: chats and private seller contacts (docs/designs/konkan-next-round.md step 2, T7 + T8).
   A classic script loaded before the main one. It uses the main script's globals (S, sb, esc, ic, t, go, render,
   toast, getBiz ...) only inside functions, which run after both scripts have loaded.
   The database rules (supabase/migrations/0016_contacts_chat.sql) decide what each person can read; this file
   only shows it. A seller's phone, WhatsApp and email come from contact_for() and are never in the page HTML. */
"use strict";

const CHAT = { convs: [], msgs: {}, reqs: [], wrote: new Set(), contacts: {}, draft: {}, failed: {}, at: 0, loading: null, live: null, down: false, timer: null };
const REQ_DAYS = 7 * 864e5;
const CONV_COLS = 'id,business_id,buyer_id,last_at,last_text,buyer_unread,seller_unread,blocked_by,buyer:profiles!conversations_buyer_id_fkey(full_name,gaon)';
const MSG_COLS = 'id,conversation_id,sender_id,kind,body,created_at';

const fromConv = r => ({ id: r.id, bizId: r.business_id, buyer: r.buyer_id, buyerName: r.buyer?.full_name || 'Buyer', buyerPlace: r.buyer?.gaon || '',
  at: Date.parse(r.last_at), last: r.last_text || '', bu: r.buyer_unread, su: r.seller_unread, blocked: r.blocked_by || '' });
const fromMsg = r => ({ id: r.id, conv: r.conversation_id, from: r.sender_id, kind: r.kind, text: r.body, at: Date.parse(r.created_at) });
// An unanswered request ends after 7 days (the database refuses to approve it after that).
const fromReq = r => {
  const at = Date.parse(r.created_at), stale = r.status === 'pending' && Date.now() - at > REQ_DAYS;
  return { id: r.id, bizId: r.business_id, buyer: r.buyer_id, status: stale ? 'expired' : r.status, at,
    end: stale ? at + REQ_DAYS : r.decided_at ? Date.parse(r.decided_at) : null };
};

const iAmBuyer = c => !!S.user && c.buyer === S.user.id;
const convUnread = c => (iAmBuyer(c) ? c.bu : c.su) || 0;
const unreadChats = () => S.user ? CHAT.convs.reduce((n, c) => n + convUnread(c), 0) : 0;
const convFor = bizId => CHAT.convs.find(c => c.bizId === bizId && iAmBuyer(c));
const reqOf = (bizId, buyer) => CHAT.reqs.filter(r => r.bizId === bizId && r.buyer === buyer).sort((a, b) => b.at - a.at)[0] || null;
const askAgainOn = r => r && r.end && ['declined', 'revoked', 'expired'].includes(r.status) ? r.end + REQ_DAYS : 0;
const pendingReqsForMe = () => S.user ? CHAT.reqs.filter(r => r.status === 'pending' && myBizIds().includes(r.bizId)) : [];
const chatBadge = () => unreadChats();

/* ---------- loading ---------- */
// Only this person's own chats, also for the admin account (which may read every chat for reports in admin.exe).
function mine(q) {
  const ids = myBizIds();
  return ids.length ? q.or(`buyer_id.eq.${S.user.id},business_id.in.(${ids.join(',')})`) : q.eq('buyer_id', S.user.id);
}
function loadChats() {
  if (!S.user || !sb) return Promise.resolve();
  if (CHAT.loading) return CHAT.loading;
  const uid = S.user.id;
  const p = CHAT.loading = (async () => {
    const [cv, rq, me] = await Promise.all([
      mine(sb.from('conversations').select(CONV_COLS)).order('last_at', { ascending: false }).limit(300),
      mine(sb.from('contact_requests').select('id,business_id,buyer_id,status,created_at,decided_at')).order('created_at', { ascending: false }).limit(500),
      sb.from('messages').select('conversation_id').eq('sender_id', S.user.id).eq('kind', 'text').limit(3000),
    ]);
    if (S.user?.id !== uid) return; // signed out (or another login) meanwhile: these chats are not theirs
    if (!cv.error) CHAT.convs = cv.data.map(fromConv);
    if (!rq.error) CHAT.reqs = rq.data.map(fromReq);
    if (!me.error) CHAT.wrote = new Set(me.data.map(x => x.conversation_id));
    CHAT.at = Date.now();
  })().finally(() => { if (CHAT.loading === p) CHAT.loading = null; });
  return p;
}
async function loadMsgs(convId) {
  const uid = S.user?.id;
  const { data, error } = await sb.from('messages').select(MSG_COLS).eq('conversation_id', convId).order('id', { ascending: false }).limit(300);
  if (error || S.user?.id !== uid) return false;
  CHAT.msgs[convId] = data.reverse().map(fromMsg);
  return true;
}
// A seller's contact, only when the rules allow it (null otherwise).
async function getContact(bizId, fresh) {
  if (!S.user || !sb) return null;
  if (!fresh && bizId in CHAT.contacts) return CHAT.contacts[bizId];
  const { data, error } = await sb.rpc('contact_for', { bid: bizId });
  if (error) return null;
  const r = data && data[0];
  return CHAT.contacts[bizId] = r ? { phone: r.phone, wa: r.whatsapp || r.phone, email: r.email || '' } : null;
}
function chatReset() {
  Object.assign(CHAT, { convs: [], msgs: {}, reqs: [], wrote: new Set(), contacts: {}, draft: {}, failed: {}, at: 0, loading: null });
  chatLive(false);
}

/* ---------- live updates ---------- */
// New messages arrive at once through Supabase Realtime. If that is not available, the chat list is checked every
// 20 seconds on chat screens and every minute elsewhere. A live link that dropped is joined again on the next check
// or when the page comes back into view.
function chatLive(on) {
  const old = CHAT.live; CHAT.live = null; CHAT.down = false;
  if (old) { try { sb.removeChannel(old); } catch (e) { /* already gone */ } }
  clearInterval(CHAT.timer); CHAT.timer = null;
  if (!on || !sb || !S.user) return;
  try {
    // a new topic each time: supabase-js hands back a channel that is still leaving if the name is reused
    const ch = CHAT.live = sb.channel('kc-chat-' + S.user.id + '-' + (CHAT.joins = (CHAT.joins || 0) + 1))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, p => {
        const m = fromMsg(p.new), list = CHAT.msgs[m.conv];
        if (list && !list.some(x => x.id === m.id)) list.push(m);
        chatSoon();
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversations' }, () => chatSoon())
      .subscribe(st => { if (CHAT.live === ch) CHAT.down = st !== 'SUBSCRIBED' && (CHAT.down || ['CHANNEL_ERROR', 'TIMED_OUT', 'CLOSED'].includes(st)); });
  } catch (e) { CHAT.live = null; CHAT.down = true; }
  let tick = 0;
  CHAT.timer = setInterval(() => {
    if (document.hidden) return;
    if (CHAT.down) { chatLive(true); refreshChats(); return; }
    if (!['chat', 'enq', 'dash'].includes(S.view.name) && ++tick % 3) return;
    refreshChats();
  }, 20000);
}
// Back from sleep or another app: catch up at once instead of waiting for the next check.
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !S.user || !CHAT.timer) return;
  if (CHAT.down) chatLive(true);
  refreshChats();
});
let chatSoonT;
function chatSoon() { clearTimeout(chatSoonT); chatSoonT = setTimeout(refreshChats, 400); }
const chatSig = () => CHAT.convs.map(c => [c.id, c.at, c.bu, c.su, c.blocked].join()).join('|') + CHAT.reqs.map(r => r.status).join();
async function refreshChats() {
  if (!S.user) return;
  const before = chatSig();
  await loadChats();
  const open = S.view.name === 'chat' ? chatConv() : null, list = open && CHAT.msgs[open.id];
  let changed = before !== chatSig();
  if (open && (!list || (list.length ? list[list.length - 1].at : 0) < open.at)) { await loadMsgs(open.id); changed = true; }
  if (!changed) return;
  if (['chat', 'enq', 'dash', 'biz'].includes(S.view.name)) renderKeep(); else renderHeader();
}
// Re-draw without losing what the person is typing in the chat box.
function renderKeep() {
  if (document.activeElement?.id === 'chat-q') { renderHeader(); return; } // typing a chat search: keep the box and the keyboard; the list catches up on the next redraw
  const ta = document.getElementById('chat-in'), had = ta && document.activeElement === ta;
  if (ta) CHAT.draft[ta.dataset.key] = ta.value;
  render();
  if (had) document.getElementById('chat-in')?.focus();
}
function markRead(c) {
  if (!c || !convUnread(c)) return;
  if (iAmBuyer(c)) c.bu = 0; else c.su = 0;
  sb.rpc('chat_read', { conv: c.id }).then(() => {}, () => {});
  renderHeader();
}
// No notifications for now (owner's choice, 2026-10-18): people see new messages when they open the site. (Until 0051.)
// Since 0051 (owner, 15 Nov 2026) the database itself calls supabase/functions/notify for every new message, so the
// page has nothing to do here.
function notifyChat(convId) { /* notifications come from the database trigger (migration 0051) */ }

/* ---------- actions ---------- */
async function ensureConv(bizId) {
  let c = convFor(bizId); if (c) return c;
  await loadChats(); c = convFor(bizId); if (c) return c;
  const { data, error } = await sb.from('conversations').insert({ business_id: bizId, buyer_id: S.user.id }).select(CONV_COLS).single();
  if (error) throw error;
  c = fromConv(data); CHAT.convs.unshift(c); CHAT.msgs[c.id] = [];
  return c;
}
// Sends one message. On failure the text is kept under the chat with the reason; "Not sent, tap to retry" only when
// trying again can help (not for the hourly limit, a block or a business that is no longer listed).
const chatFailKey = bizId => convFor(bizId)?.id || 'b-' + bizId;
async function sendChat(bizId, convId, text) {
  const key = convId || 'b-' + bizId;
  let c = null;
  try {
    c = convId ? CHAT.convs.find(x => x.id === convId) : await ensureConv(bizId);
    // texts that failed before the chat existed move under the new chat, where the chat screen shows them
    if (CHAT.failed[key] && key !== c.id) { (CHAT.failed[c.id] ||= []).unshift(...CHAT.failed[key]); delete CHAT.failed[key]; }
    const { data, error } = await sb.from('messages').insert({ conversation_id: c.id, sender_id: S.user.id, body: text }).select(MSG_COLS).single();
    if (error) throw error;
    const m = fromMsg(data), list = CHAT.msgs[c.id] ||= [];
    if (!list.some(x => x.id === m.id)) list.push(m);
    Object.assign(c, { at: m.at, last: text }); CHAT.wrote.add(c.id);
    notifyChat(c.id);
    return c;
  } catch (e) {
    const m = String(e?.message || ''), limit = /60 messages|10 new chats/.test(m), closed = /row-level security/i.test(m);
    (CHAT.failed[c ? c.id : key] ||= []).push({ text, retry: !limit && !closed,
      error: limit ? m : !closed ? niceError(e) : getBiz(bizId)?.status === 'live' || getBiz(bizId)?.demo ? 'This chat is closed. You cannot send messages here.' : 'This business is no longer listed' });
    return null;
  }
}
async function startChat(bizId, text) {
  const c = await sendChat(bizId, null, text);
  if (!c) { toast(CHAT.failed[chatFailKey(bizId)]?.at(-1)?.error || 'Not sent. Check your internet and try again.'); return false; }
  go('chat', { id: c.id });
  return true;
}
function chatSubmit(f) {
  const ta = $('#chat-in'), text = ta.value.trim(); if (!text) { ta.focus(); return; }
  const key = f.dataset.key, c = key.startsWith('b-') ? null : CHAT.convs.find(x => x.id === key);
  const run = async () => {
    ta.value = ''; CHAT.draft[key] = '';
    const btn = $('button[type="submit"]', f); if (btn) btn.disabled = true;
    const done = await sendChat(f.dataset.biz, c ? c.id : null, text);
    if (done && !c) { S.view.p = { id: done.id }; history.replaceState(null, '', viewPath('chat', S.view.p)); }
    renderKeep();
    document.getElementById('chat-in')?.focus();
  };
  if (c && !iAmBuyer(c)) run(); else safetyGate(run); // buyers see the once-a-day safety note first
}
function chatRetry(key, i) {
  const list = CHAT.failed[key], f = list?.[i]; if (!f) return;
  list.splice(i, 1); if (!list.length) delete CHAT.failed[key];
  renderKeep(); // re-number the other retry buttons at once
  const c = key.startsWith('b-') ? null : CHAT.convs.find(x => x.id === key);
  sendChat(c ? c.bizId : key.slice(2), c ? c.id : null, f.text).then(renderKeep);
}
function askContact(bizId) {
  if (!S.user) { toast('Log in to ask for the phone number.'); openAuth(); return; }
  safetyGate(async () => {
    const { error } = await sb.from('contact_requests').insert({ business_id: bizId, buyer_id: S.user.id });
    if (error) { toast(/one_open/.test(error.message) ? 'You have already asked. Wait for the seller to answer.' : niceError(error)); return; }
    await loadChats();
    const c = convFor(bizId); if (c) await loadMsgs(c.id);
    notifyChat(c?.id);
    toast('Asked. The seller sees your request in their chats.');
    renderKeep();
  });
}
async function answerReq(reqId, status) {
  const { error } = await sb.from('contact_requests').update({ status }).eq('id', reqId);
  if (error) { toast(niceError(error)); return; }
  await loadChats();
  const r = CHAT.reqs.find(x => x.id === reqId), c = r && CHAT.convs.find(x => x.bizId === r.bizId && x.buyer === r.buyer);
  if (c) { await loadMsgs(c.id); notifyChat(c.id); }
  toast({ approved: 'Your number is shared with this buyer.', declined: 'Request declined.', revoked: 'You stopped sharing your number with this buyer.' }[status]);
  renderKeep();
}
async function blockChat(convId, on) {
  const { data, error } = await sb.rpc('chat_block', { conv: convId, block: on });
  if (error) { toast(niceError(error)); return; }
  const c = CHAT.convs.find(x => x.id === convId); if (c) c.blocked = data || '';
  if (c) delete CHAT.contacts[c.bizId];
  if (on) await loadChats();
  toast(on ? 'Chat blocked. Nobody can send messages here until you unblock it.' : 'Chat unblocked.');
  renderKeep();
}
function reportChat(convId) {
  S.reportTarget = { type: 'chat', id: convId };
  openModal(`<h2>Report this chat</h2>
    <form class="form" id="reportform">${['Rude or abusive', 'Asking for money, an OTP or a bank detail', 'Spam or advertising', 'Fake business or fake buyer'].map((r, i) => `<label class="check"><input type="radio" name="why" value="${r}" ${i === 0 ? 'checked' : ''}> ${r}</label>`).join('')}
    <button type="submit" class="btn primary block">Send report</button><p class="fine">The Maharashtra Connect admin checks reports every day, reads this chat and acts within 24 hours. You can also block the chat.</p></form>`);
}
async function setContactOpen(bizId, open) {
  const { error } = await sb.from('businesses').update({ contact_open: open }).eq('id', bizId);
  if (error) { toast(niceError(error)); return; }
  [S.myBiz, CACHE.biz || []].forEach(list => { const x = list.find(y => y.id === bizId); if (x) x.copen = open; });
  toast(open ? 'Signed-in visitors can now see your number.' : 'Now only buyers you approve see your number.');
  render();
}
// Call / WhatsApp / Email buttons anywhere (cards, map, ads, chats): only with a contact the rules allow.
async function contactGo(b, kind) {
  if (!b) return;
  if (b.demo) { if (kind === 'mail') toast('Sample listing. On the real site this opens your email app.'); else contactToast(b, kind); return; }
  if (!S.user) { toast('Log in to see the phone number. It is free.'); openAuth(); return; }
  const c = b.owner === S.user.id || b.copen || reqOf(b.id, S.user.id)?.status === 'approved' ? await getContact(b.id) : null;
  if (!c) {
    if (S.view.name !== 'biz' || S.view.p.id !== b.id) go('biz', { id: b.id });
    toast('This seller shares their number when you ask. Tap “Ask for number”.');
    return;
  }
  if (kind !== 'mail') { contactToast({ ...b, phone: c.phone, wa: c.wa }, kind); return; }
  if (!c.email) { toast('This seller does not share their email. Chat or call them instead.'); return; }
  logEvent(b.id, 'email');
  openModal(`<h2>Email ${esc(b.contact)}</h2><div class="numrow"><span>${esc(c.email)}</span><button type="button" class="btn link" data-copy="${esc(c.email)}">${ic('copy')}Copy</button></div>
    <a class="btn teal block" href="mailto:${esc(c.email)}">${ic('mail')}Open email app</a>`);
}
function openChatWith(bizId) {
  if (!S.user) { toast('Log in to chat with this business. It is free.'); openAuth(); return; }
  const c = convFor(bizId);
  go('chat', { id: c ? c.id : 'b-' + bizId });
}

/* ---------- pieces used on other screens ---------- */
// Call (and WhatsApp) on cards when the seller always shows the number; otherwise a Chat button.
function cardCall(b, withWa) {
  if (!b.demo && !b.copen) return `<button type="button" class="btn teal xs" data-chatwith="${esc(b.id)}">${ic('msg')}Chat</button>`;
  return `<button type="button" class="btn teal xs" data-call="${esc(b.id)}">${ic('phone')}${t('b.call')}</button>`
    + (withWa ? `<button type="button" class="btn wa xs" data-wa="${esc(b.id)}">${ic('wa')}${t('b.wa')}</button>` : '');
}
// The buyer's view of the seller's number: the number itself, or the request and where it stands.
function contactBar(b, blocked) {
  const req = reqOf(b.id, S.user.id), c = CHAT.contacts[b.id], loaded = b.id in CHAT.contacts;
  if (c) return `<div class="cbar ok">${ic('phone')}<span><b class="tnum">+91 ${esc(c.phone)}</b>${c.wa !== c.phone ? `<small>WhatsApp +91 ${esc(c.wa)}</small>` : ''}${c.email ? `<small>${esc(c.email)}</small>` : ''}</span>
    <span class="acts"><button type="button" class="btn teal xs" data-call="${esc(b.id)}">${ic('phone')}${t('b.call')}</button><button type="button" class="btn wa xs" data-wa="${esc(b.id)}">${ic('wa')}${t('b.wa')}</button>${c.email ? `<button type="button" class="btn ghost xs" data-mail="${esc(b.id)}">${ic('mail')}${t('b.email')}</button>` : ''}</span></div>`;
  if (!loaded && (b.copen || req?.status === 'approved')) return `<div class="cbar">${ic('phone')}<span>Loading the phone number…</span></div>`;
  if (blocked) return '';
  if (req?.status === 'pending') return `<div class="cbar">${ic('clock')}<span><b>Waiting for the seller</b><small>You asked for the phone number ${ago(req.at)}. A request with no answer ends after 7 days.</small></span></div>`;
  const again = askAgainOn(req);
  if (again > Date.now()) {
    const why = { declined: 'The seller did not share their number.', expired: 'The seller did not answer in 7 days.', revoked: 'The seller stopped sharing their contact.' }[req.status];
    return `<div class="cbar">${ic('lock')}<span><b>${why}</b><small>You can ask again on ${fmtDate(again)}. You can still chat.</small></span></div>`;
  }
  return `<div class="cbar">${ic('lock')}<span><b>Phone number on request</b><small>This seller shares their number with buyers they approve.</small></span><button type="button" class="btn primary xs" data-askcontact="${esc(b.id)}">Ask for number</button></div>`;
}
// The contact box on a business page.
function contactBlock(b, isMine) {
  if (b.demo) return `<div class="cgrid"><button type="button" class="btn teal" data-call="${esc(b.id)}">${ic('phone')}${t('b.call')}</button><button type="button" class="btn wa" data-wa="${esc(b.id)}">${ic('wa')}${t('b.wa')}</button><button type="button" class="btn ghost" data-mail="${esc(b.id)}">${ic('mail')}${t('b.email')}</button></div>
    <div class="numrow"><span class="tnum">${esc(b.phoneMask || '')}</span><small class="fine">Sample number</small></div>`;
  if (!S.user) return `<div class="cbar">${ic('lock')}<span><b>Log in to contact this business</b><small>Phone numbers and chats are only for people with a free Maharashtra Connect account.</small></span><button type="button" class="btn primary xs" data-act="login">Log in</button></div>`;
  if (isMine) {
    const c = CHAT.contacts[b.id];
    return `${c ? `<div class="numrow"><span class="tnum">+91 ${esc(c.phone)}</span></div>${c.email ? `<div class="numrow"><span>${esc(c.email)}</span></div>` : ''}` : ''}
      <p class="fine">${ic('lock')} ${b.copen ? 'Everyone who is signed in sees your number.' : 'Only buyers you approve see your number.'} <button type="button" class="btn link" data-go="dash">Change</button></p>`;
  }
  const conv = convFor(b.id);
  return contactBar(b, conv?.blocked) + `<button type="button" class="btn ghost block" style="margin-top:10px" data-chatwith="${esc(b.id)}">${ic('msg')}${conv ? 'Open the chat' : 'Chat with ' + esc(b.contact)}</button>`;
}
// Load what a business page or chat needs: the chat list, then the number if it may be shown.
function contactLoad(b) {
  if (!S.user || !b || b.demo) return;
  const need = () => !!S.user && !(b.id in CHAT.contacts) && (b.owner === S.user.id || b.copen || reqOf(b.id, S.user.id)?.status === 'approved');
  const done = () => { if (['biz', 'chat'].includes(S.view.name)) renderKeep(); };
  (CHAT.at ? Promise.resolve() : loadChats().then(done)).then(() => { if (need()) getContact(b.id).then(done); });
}

/* ---------- screens ---------- */
const lastLine = c => {
  const buyer = iAmBuyer(c);
  return {
    contact_request: buyer ? 'You asked for the phone number' : 'Asked for your phone number',
    contact_approved: buyer ? 'The seller shared their phone number' : 'You shared your phone number',
    contact_declined: buyer ? 'The seller did not share their number' : 'You said not now',
    contact_revoked: buyer ? 'The seller stopped sharing their contact' : 'You stopped sharing your number',
  }[c.last] || c.last;
};
const chatTitle = c => { const b = getBiz(c.bizId); return iAmBuyer(c) ? (b ? b.name : 'Business no longer listed') : c.buyerName; };
// The round picture of the other side: the business's category icon (buyer) or the buyer's initials (seller).
const chatAv = (c, b, title) => iAmBuyer(c) && b ? `<span class="av ctone" style="${catVars(b.cat)}">${ic(CAT[b.cat].icon)}</span>` : `<span class="av" style="background:${avColor(title)}">${esc(initials(title))}</span>`;
// Inbox like Instagram's messages (owner, 22 Nov 2026): one compact row each, name, last message · time, a dot when unread.
function chatRow(c) {
  const b = getBiz(c.bizId), n = convUnread(c), buyer = iAmBuyer(c), title = chatTitle(c), req = reqOf(c.bizId, c.buyer), last = lastLine(c);
  const which = !buyer && b && myBizIds().length > 1 ? b.name : ''; // a seller with several listings: which one this chat is about
  const note = [!buyer && req?.status === 'pending' && 'Asked for number', c.blocked && 'Blocked'].filter(Boolean).join(' · ');
  const q = (title + ' ' + (buyer && b ? b.gaon : which) + ' ' + last).toLowerCase(), sq = (S.view.p.q || '').trim().toLowerCase();
  return `<button type="button" class="crow${n ? ' unread' : ''}" data-chat="${esc(c.id)}" data-q="${esc(q)}"${sq && !q.includes(sq) ? ' hidden' : ''}>
    ${chatAv(c, b, title)}
    <span class="cmid"><b>${esc(title)}</b>${which ? `<small class="cwhich">${esc(which)}</small>` : ''}<span class="clast"><span>${esc(last)}</span><small>${last ? ' · ' : ''}<span>${ago(c.at)}</span></small></span>${note ? `<small class="cnote">${note}</small>` : ''}</span>
    ${n ? `<span class="cdot" role="img" aria-label="${esc(t('dn.unread', { n }))}"></span>` : ''}
  </button>`;
}
function viewChats() {
  if (!S.user) return gate('Log in to chat with businesses and read their replies.');
  if (!CHAT.at) return `<div class="wrap" style="margin-top:24px">${loadingCard()}</div>`;
  const tab = S.view.p.tab || 'all', seller = myBizIds().length > 0;
  const list = CHAT.convs.filter(c => tab === 'all' || (tab === 'buy') === iAmBuyer(c));
  const asks = pendingReqsForMe().length;
  return `<div class="wrap inbox">
    <h1 class="ihead">${t('nav.enq')}</h1>
    ${CHAT.convs.length ? `<label class="isearch">${ic('search')}<span class="sr">Search chats</span><input type="search" id="chat-q" value="${esc(S.view.p.q || '')}" placeholder="Search" autocomplete="off"></label>` : ''}
    ${seller ? `<div class="itabs">${[['all', 'All'], ['sell', 'My business'], ['buy', 'Businesses I asked']].map(([k, l]) => `<button type="button" data-chattab="${k}" aria-pressed="${tab === k}">${l}</button>`).join('')}</div>` : ''}
    ${asks ? `<div class="pending">${ic('lock')}<div><b>${asks === 1 ? 'A buyer asked' : asks + ' buyers asked'} for your phone number.</b> Open the chat to share it or say not now.</div></div>` : ''}
    <div class="chatlist">${list.length ? list.map(chatRow).join('') + '<p class="fine cnone" role="status"></p>'
      : `<div class="empty" style="border:0"><h3>No chats yet</h3><p>Open any business and tap “Chat”. You can ask if they have what you need.</p><button class="btn primary" type="button" data-go="results">${ic('search')}Find a business</button></div>`}</div>
  </div>`;
}
// Search box: hides rows that do not match, without redrawing (the box keeps the cursor). The text is kept in
// S.view.p.q, so a redraw of the inbox (new message, tab tap, timer) draws the same search; a new visit starts empty.
function chatFilter() {
  const q = (S.view.p.q || '').trim().toLowerCase(), rows = [...document.querySelectorAll('.chatlist .crow')];
  rows.forEach(r => { r.hidden = !!q && !r.dataset.q.includes(q); });
  const none = document.querySelector('.chatlist .cnone'), msg = rows.some(r => !r.hidden) ? '' : 'No chats match.';
  if (none && none.textContent !== msg) none.textContent = msg; // a status line: screen readers say it once (mrWatch puts it in Marathi)
}
document.addEventListener('input', e => { if (e.target.id === 'chat-q') { S.view.p.q = e.target.value; chatFilter(); } });
const chatConv = () => { const id = S.view.p.id || ''; return id.startsWith('b-') ? convFor(id.slice(2)) : CHAT.convs.find(c => c.id === id); };
const dayLabel = at => { const d = new Date(at).toDateString(); return d === new Date().toDateString() ? 'Today' : d === new Date(Date.now() - 864e5).toDateString() ? 'Yesterday' : fmtDate(at); };
function msgHTML(m, prev, c, req, marks) {
  const me = m.from === S.user.id, buyer = !c || iAmBuyer(c);
  const day = !prev || new Date(prev.at).toDateString() !== new Date(m.at).toDateString() ? `<div class="cday"><span>${dayLabel(m.at)}</span></div>` : '';
  const time = new Date(m.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  if (m.kind === 'text') return `${day}<div class="msg${me ? ' mine' : ''}"><div class="bubble${me ? ' me' : ''}">${esc(m.text)}<small>${time}</small></div></div>`;
  let text = '', acts = '';
  if (m.kind === 'contact_request') {
    text = buyer ? 'You asked for the phone number.' : `${c.buyerName} asked for your phone number.`;
    if (!buyer && m.id === marks.ask && req?.status === 'pending') acts = `<span class="acts"><button type="button" class="btn teal xs" data-answer="${esc(req.id)}" data-st="approved">${ic('check')}Share my number</button><button type="button" class="btn ghost xs" data-answer="${esc(req.id)}" data-st="declined">Not now</button></span>`;
  } else if (m.kind === 'contact_approved') {
    text = buyer ? 'The seller shared their phone number with you.' : 'You shared your phone number.';
    if (!buyer && m.id === marks.yes && req?.status === 'approved') acts = `<button type="button" class="btn link xs" data-answer="${esc(req.id)}" data-st="revoked">Stop sharing</button>`;
  } else if (m.kind === 'contact_declined') text = buyer ? 'The seller did not share their number this time.' : 'You said not now.';
  else if (m.kind === 'contact_revoked') text = buyer ? 'The seller stopped sharing their contact.' : 'You stopped sharing your number.';
  return `${day}<div class="msg sys"><div class="syscard">${ic(m.kind === 'contact_approved' ? 'phone' : 'lock')}<span>${esc(text)} <small>${time}</small></span>${acts}</div></div>`;
}
function viewChat() {
  if (!S.user) return gate('Log in to chat with this business.');
  const id = S.view.p.id || '', c = chatConv();
  const bizId = c ? c.bizId : id.startsWith('b-') ? id.slice(2) : '', b = bizId ? getBiz(bizId) : null;
  if (!c && (!CHAT.at || (!b && !CACHE.ready))) return `<div class="wrap" style="margin-top:24px">${loadingCard()}</div>`;
  if (!c && !b) return `<div class="wrap"><div class="empty" style="margin-top:24px"><h3>Chat not found</h3><button class="btn ghost" type="button" data-go="enq">All chats</button></div></div>`;
  const msgs = c ? CHAT.msgs[c.id] : [];
  if (!msgs) return `<div class="wrap" style="margin-top:24px">${loadingCard()}</div>`;
  const buyer = !c || iAmBuyer(c), key = c ? c.id : 'b-' + bizId, blocked = c ? c.blocked : '';
  const req = reqOf(bizId, buyer ? S.user.id : c.buyer), fails = CHAT.failed[key] || [];
  const side = buyer ? 'buyer' : 'seller', mineBlock = blocked === side || blocked === 'both';
  const gone = CACHE.ready && (!b || (!b.demo && b.status !== 'live')); // hidden or removed: the database refuses messages
  const marks = { ask: [...msgs].reverse().find(x => x.kind === 'contact_request')?.id, yes: [...msgs].reverse().find(x => x.kind === 'contact_approved')?.id };
  const br = c && S.buyerRatings[c.buyer];
  const sub = buyer ? (b ? `${bizType(b)} · ${b.gaon}, ${stName(b.station)}` : '') : [b ? b.name : '', c.buyerPlace && 'from ' + c.buyerPlace, br && `buyer rating ★ ${br.stars}`].filter(Boolean).join(' · ');
  const quick = buyer && !msgs.length && b && !gone ? (QUICK_ASK[b.cat] || QUICK_ASK.goods) : [];
  return `<div class="wrap chatwrap">
    <div class="chathead">
      <button type="button" class="btn ghost sm" data-act="back" data-backto="enq" aria-label="Back">${ic('back')}</button>
      ${c ? chatAv(c, b, chatTitle(c)) : b ? `<span class="av ctone" style="${catVars(b.cat)}">${ic(CAT[b.cat].icon)}</span>` : ''}
      <div class="ct">${buyer && b ? `<button type="button" class="btn link" data-open="${esc(b.id)}">${esc(b.name)}</button>` : `<b>${esc(c ? chatTitle(c) : '')}</b>`}<small>${esc(sub)}</small></div>
      ${c ? `<div class="cacts"><button type="button" class="btn ghost xs" data-chatblock="${esc(c.id)}" data-on="${mineBlock ? 0 : 1}" aria-label="${mineBlock ? 'Unblock' : 'Block'}" title="${mineBlock ? 'Unblock' : 'Block'}">${ic('ban')}<span class="hide-xs">${mineBlock ? 'Unblock' : 'Block'}</span></button><button type="button" class="btn ghost xs" data-chatreport="${esc(c.id)}" aria-label="Report" title="Report">${ic('flag')}<span class="hide-xs">Report</span></button></div>` : ''}
    </div>
    ${buyer && b ? contactBar(b, blocked) : ''}
    <div class="chatbox" id="chatbox">
      <p class="warnline">${ic('shield')}<span>${buyer ? t('d.warn') : 'Never share an OTP, UPI PIN or bank password in a chat.'}</span></p>
      ${msgs.length ? msgs.map((m, i) => msgHTML(m, msgs[i - 1], c, req, marks)).join('') : `<p class="fine cempty">Say hello and ask your question. ${esc(b ? b.contact : 'They')} replies here.</p>`}
      ${fails.map((f, i) => `<div class="msg mine failed"><div class="bubble me">${esc(f.text)}</div><small class="fine">${esc(f.error)}</small>${f.retry ? `<button type="button" class="btn link xs" data-chatretry="${esc(key)}" data-i="${i}">${ic('x')}Not sent, tap to retry</button>` : ''}</div>`).join('')}
    </div>
    ${quick.length ? `<div class="quick">${quick.map(q => `<button type="button" class="btn ghost xs" data-cquick="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : ''}
    ${blocked ? `<div class="chatclosed">${ic('ban')}<span>${mineBlock ? 'You blocked this chat. Unblock it to send messages.' : 'This chat is closed. You cannot send messages here.'}</span></div>`
      : gone ? `<div class="chatclosed">${ic('ban')}<span>This business is no longer listed</span></div>`
      : `<form class="chatform" id="chatform" data-key="${esc(key)}" data-biz="${esc(bizId)}"><label class="sr" for="chat-in">Message</label><textarea class="inp" id="chat-in" data-key="${esc(key)}" rows="1" maxlength="1000" placeholder="Message…">${esc(CHAT.draft[key] || '')}</textarea><button type="submit" class="btn primary" aria-label="Send">${ic('send')}</button></form>`}
  </div>`;
}
const QUICK_ASK = { hotel: ['Room for 2 adults this Saturday?', 'Do you have parking?'], tours: ['Package for 4 people this weekend?', 'What time does the trip start?'], food: ['Is fish thali available today?', 'Table for 6 at 8 pm?'], goods: ['Is this available today?', 'Do you deliver at home?'], services: ['Can you come today?', 'When are you free this week?'], fruits: ['Are Hapus boxes available now?', 'Do you courier to Mumbai?'], cars: ['Pickup from Kudal station tomorrow 6 am?', 'Car for 7 people?'], medical: ['Is the doctor available today?', 'What are the clinic timings?'], programs: ['Are you free for a programme on Sunday evening?', 'How many members come?'], property: ['Is it still available?', 'Can I see it this weekend?'] };
function afterChat() {
  if (!S.user) return; // nothing to load (loadChats would return at once and this would draw again, for ever)
  const c = chatConv(), id = S.view.p.id || '';
  if (!CHAT.at) { loadChats().then(() => { if (S.view.name === 'chat') render(); }); return; }
  if (c && !CHAT.msgs[c.id]) { loadMsgs(c.id).then(() => { if (S.view.name === 'chat') render(); }); return; }
  if (c && id.startsWith('b-')) { S.view.p = { id: c.id }; history.replaceState(null, '', viewPath('chat', S.view.p)); }
  if (c && iAmBuyer(c) || !c) contactLoad(getBiz(c ? c.bizId : id.slice(2)));
  markRead(c);
  const box = $('#chatbox'); if (box) box.scrollTop = box.scrollHeight;
  const ta = $('#chat-in');
  if (ta && !ta.dataset.wired) {
    ta.dataset.wired = '1';
    const fit = () => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 140) + 'px'; };
    ta.addEventListener('input', () => { CHAT.draft[ta.dataset.key] = ta.value; fit(); });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer: fine)').matches) { e.preventDefault(); ta.form.requestSubmit(); } });
    fit();
  }
}
// Dashboard: chats, number requests and who sees the number, for one business.
function dashChats(b) {
  const convs = CHAT.convs.filter(c => c.bizId === b.id), unread = convs.reduce((n, c) => n + c.su, 0);
  const reqs = CHAT.reqs.filter(r => r.bizId === b.id && ['pending', 'approved'].includes(r.status));
  const who = r => convs.find(c => c.buyer === r.buyer)?.buyerName || 'Buyer';
  return {
    unread, count: convs.length,
    chats: `<div class="panel"><h2>${ic('msg')}Chats ${unread ? `<span class="badge">${unread}</span>` : ''}</h2>
      ${convs.length ? `<div class="chatlist">${convs.slice(0, 8).map(chatRow).join('')}</div>${convs.length > 8 ? `<button class="btn link" type="button" data-go="enq">See all ${convs.length} chats</button>` : ''}`
        : `<div class="empty" style="border:0;padding:18px 8px"><h3>No chats yet</h3><p>When buyers ask “Do you have it?”, their messages show up here. Reply like on WhatsApp.</p></div>`}</div>`,
    numbers: `<div class="panel"><h2>${ic('lock')}Your phone number</h2>
      <p class="fine" style="margin-bottom:8px">Who can see it? People who are not signed in never see it.</p>
      <label class="check"><input type="radio" name="copen-${esc(b.id)}" data-copen="${esc(b.id)}" value="1" ${b.copen ? 'checked' : ''}> Everyone who is signed in</label>
      <label class="check"><input type="radio" name="copen-${esc(b.id)}" data-copen="${esc(b.id)}" value="0" ${b.copen ? '' : 'checked'}> Only buyers I approve (they ask in the chat)</label>
      ${reqs.length ? `<h3 style="margin:14px 0 6px;font-size:15px">Requests</h3>${reqs.map(r => `<div class="reqrow"><span><b>${esc(who(r))}</b><small>${r.status === 'pending' ? 'asked ' + ago(r.at) : 'sees your number'}</small></span><span class="acts">${r.status === 'pending'
        ? `<button type="button" class="btn teal xs" data-answer="${esc(r.id)}" data-st="approved">${ic('check')}Share</button><button type="button" class="btn ghost xs" data-answer="${esc(r.id)}" data-st="declined">Not now</button>`
        : `<button type="button" class="btn ghost xs" data-answer="${esc(r.id)}" data-st="revoked">Stop sharing</button>`}</span></div>`).join('')}` : ''}
    </div>`,
  };
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-chat],[data-chatwith],[data-chattab],[data-askcontact],[data-answer],[data-chatblock],[data-chatreport],[data-chatretry],[data-cquick]');
  if (!el) return;
  const d = el.dataset;
  if (d.chat) { go('chat', { id: d.chat }); return; }
  if (d.chatwith) { closeModal(); openChatWith(d.chatwith); return; }
  if (d.chattab) { S.view.p.tab = d.chattab; render(); return; }
  if (d.askcontact) { askContact(d.askcontact); return; }
  if (d.answer) { el.disabled = true; answerReq(d.answer, d.st); return; }
  if (d.chatblock) { blockChat(d.chatblock, d.on === '1'); return; }
  if (d.chatreport) { reportChat(d.chatreport); return; }
  if (d.chatretry) { chatRetry(d.chatretry, +d.i); return; }
  if (d.cquick) { const ta = $('#chat-in'); if (ta) { ta.value = d.cquick; CHAT.draft[ta.dataset.key] = ta.value; ta.focus(); } }
});
document.addEventListener('change', e => {
  const r = e.target.closest('[data-copen]'); if (r && r.checked) setContactOpen(r.dataset.copen, r.value === '1');
});

// Marathi for the fixed chat texts (the main script's translator uses this list).
const CHAT_MR = {
  'Chat': 'चॅट', 'Open the chat': 'चॅट उघडा', 'All chats': 'सर्व चॅट', 'Block': 'ब्लॉक करा', 'Unblock': 'अनब्लॉक करा', 'Report': 'तक्रार करा',
  'Ask for number': 'नंबर मागा', 'Phone number on request': 'नंबर विनंतीवर मिळतो', 'This seller shares their number with buyers they approve.': 'हे विक्रेते त्यांनी मान्य केलेल्या खरेदीदारांनाच नंबर देतात.',
  'Waiting for the seller': 'विक्रेत्याच्या उत्तराची वाट', 'Loading the phone number…': 'नंबर येत आहे…', 'Message…': 'संदेश लिहा…', 'Message': 'संदेश', 'Search': 'शोधा', 'Search chats': 'चॅट शोधा', 'No chats match.': 'जुळणारे चॅट नाहीत.', 'Asked for number': 'नंबर मागितला', 'Blocked': 'ब्लॉक केले',
  'Share my number': 'माझा नंबर द्या', 'Share': 'नंबर द्या', 'Not now': 'आता नाही', 'Stop sharing': 'नंबर देणे थांबवा',
  'You asked for the phone number.': 'तुम्ही फोन नंबर मागितला.', 'The seller shared their phone number with you.': 'विक्रेत्याने तुम्हाला फोन नंबर दिला.',
  'You shared your phone number.': 'तुम्ही तुमचा फोन नंबर दिला.', 'The seller did not share their number this time.': 'विक्रेत्याने या वेळी नंबर दिला नाही.',
  'You said not now.': 'तुम्ही "आता नाही" म्हणालात.', 'The seller stopped sharing their contact.': 'विक्रेत्याने संपर्क देणे थांबवले.', 'You stopped sharing your number.': 'तुम्ही नंबर देणे थांबवले.',
  'Never share an OTP, UPI PIN or bank password in a chat.': 'चॅटमध्ये OTP, UPI PIN किंवा बँक पासवर्ड कधीही देऊ नका.',
  'You blocked this chat. Unblock it to send messages.': 'तुम्ही हे चॅट ब्लॉक केले आहे. संदेश पाठवण्यासाठी अनब्लॉक करा.', 'This chat is closed. You cannot send messages here.': 'हे चॅट बंद आहे. इथे संदेश पाठवता येत नाहीत.',
  'You have started 10 new chats today. Please try again tomorrow.': 'तुम्ही आज 10 नवीन चॅट सुरू केले आहेत. कृपया उद्या पुन्हा प्रयत्न करा.',
  'You have sent 60 messages in the last hour. Please wait a little.': 'तुम्ही गेल्या तासात 60 संदेश पाठवले आहेत. कृपया थोडा वेळ थांबा.',
  'Not sent, tap to retry': 'पाठवला नाही, पुन्हा पाठवण्यासाठी टॅप करा', 'This business is no longer listed': 'हा व्यवसाय आता यादीत नाही', 'Report this chat': 'या चॅटची तक्रार करा', 'Send report': 'तक्रार पाठवा',
  'No chats yet': 'अजून चॅट नाहीत', 'Find a business': 'व्यवसाय शोधा', 'My business': 'माझा व्यवसाय', 'Businesses I asked': 'मी विचारलेले व्यवसाय', 'All': 'सर्व',
  'Log in to contact this business': 'या व्यवसायाशी संपर्कासाठी लॉग इन करा', 'Log in': 'लॉग इन', 'Your phone number': 'तुमचा फोन नंबर',
  'Everyone who is signed in': 'लॉग इन केलेले सर्वजण', 'Only buyers I approve (they ask in the chat)': 'मी मान्य केलेले खरेदीदारच (ते चॅटमध्ये विचारतात)',
  'Requests': 'विनंत्या', 'Chats': 'चॅट', 'Today': 'आज', 'Yesterday': 'काल',
  'Who can see your phone number?': 'तुमचा फोन नंबर कोण पाहू शकतो?',
  'My chats': 'माझे चॅट', 'Open my chats': 'माझे चॅट उघडा', 'Reply to chats and number requests within an hour.': 'चॅट आणि नंबरच्या विनंत्यांना तासाभरात उत्तर द्या.',
  'Everyone who is signed in to Maharashtra Connect': 'महाराष्ट्र कनेक्टवर लॉग इन केलेले सर्वजण', 'Only buyers I approve (they ask in the chat)': 'मी मान्य केलेले खरेदीदारच (ते चॅटमध्ये विचारतात)', 'Show my email ID to people who see my number': 'माझा नंबर पाहणाऱ्यांना माझा ईमेलही दाखवा',
};
