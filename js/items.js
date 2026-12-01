/* Maharashtra Connect: many listings per login, and what each listing sells (owner decisions O18, 25 Oct 2026;
   docs/designs/konkan-listing-model-eng-review.md; migration 0033).
   - A listing keeps one phone, one place and one payment. What it sells sits inside it as items: the products of a
     shop, the menu of a restaurant, the packages of a tour company, the rooms of a hotel. Item names feed the search.
     Property has no items: each house or plot is its own listing.
   - Up to 10 listings per login (the admin can allow more for one seller), shown to the seller grouped by box.
   - "More from this seller" under every listing, and one page for everything a seller lists: /s/<username>.
   - A seller asks the admin to delete one listing (deleting still needs the admin's approval).
   Marathi lines are a first draft: have a Marathi reader check them.
   A classic script loaded before the main one; it uses the main script's globals only inside functions. */
"use strict";

const ITEMS = { names: {}, full: {}, loading: {}, sellers: {}, pages: {}, limit: 10, dels: [], edit: null };
const ITEM_MAX = 20;
const ITEM_KIND = { hotel: 'room', tours: 'package', food: 'dish', goods: 'product', services: 'service', fruits: 'product',
  cars: 'vehicle', medical: 'service', programs: 'programme' };
const itemKind = cat => ITEM_KIND[cat] || '';
const itemNames = id => ITEMS.names[id] || [];
const ITEM_COLS = 'id,business_id,name,detail,rate_min,rate_max,rate_unit,photo_url,available,position';
const fromItem = r => ({ id: r.id, bizId: r.business_id, name: r.name, detail: r.detail || '', rateMin: r.rate_min || null, rateMax: r.rate_max || null,
  rateUnit: r.rate_unit || '', photo: r.photo_url || '', available: r.available !== false, pos: r.position || 0 });

/* ---------- loading ---------- */
// Only the names of every item the visitor may see, for the search (the listing's own rule decides who sees them).
async function loadItemNames() {
  if (!sb) return;
  const { data, error } = await sb.from('listing_items').select('business_id,name').order('position').limit(20000);
  if (error) return; // before migration 0033 the table is not there: the site works as before
  const m = {};
  data.forEach(r => (m[r.business_id] ||= []).push(r.name));
  ITEMS.names = m;
}
// The full items of one listing, when its page or its edit form opens.
async function loadItems(bizId, force) {
  if (!sb || (!force && (ITEMS.full[bizId] || ITEMS.loading[bizId]))) return;
  ITEMS.loading[bizId] = true;
  const { data, error } = await sb.from('listing_items').select(ITEM_COLS).eq('business_id', bizId).order('position').order('created_at');
  delete ITEMS.loading[bizId];
  if (error) { ITEMS.full[bizId] = []; return; }
  ITEMS.full[bizId] = data.map(fromItem);
  ITEMS.names[bizId] = ITEMS.full[bizId].map(x => x.name);
}
// The seller's own extras: their listing limit and the listings they asked to delete. Called by loadMine().
async function loadMyListingExtras() {
  const [lim, dels] = await Promise.all([
    sb.rpc('my_listing_limit'),
    sb.from('listing_delete_requests').select('id,business_id,created_at').eq('user_id', S.user.id).eq('status', 'pending'),
  ]);
  ITEMS.limit = !lim.error && lim.data > 0 ? lim.data : 10;
  ITEMS.dels = (dels.data || []).map(r => ({ id: r.id, bizId: r.business_id, at: Date.parse(r.created_at) }));
  loadSellerNames([S.user.id]).then(ok => { if (ok && ['dash', 'account'].includes(S.view.name)) render(); });
}
// Public names of sellers (only sellers with a live listing), for "More from …" and the seller page link.
async function loadSellerNames(ids) {
  const need = [...new Set(ids)].filter(id => id && !(id in ITEMS.sellers));
  if (!sb || !need.length) return false;
  need.forEach(id => { ITEMS.sellers[id] = null; });
  const { data, error } = await sb.rpc('seller_names', { p_owners: need });
  if (error || !data) return false;
  data.forEach(r => { ITEMS.sellers[r.owner_id] = { ownerId: r.owner_id, username: r.username, name: r.full_name }; });
  return data.length > 0;
}
async function loadSellerPage(u) {
  if (!sb || u in ITEMS.pages) return;
  ITEMS.pages[u] = undefined;
  const { data, error } = await sb.rpc('seller_page', { p_username: u });
  if (error) { delete ITEMS.pages[u]; ITEMS.pageFailed = true; }
  else ITEMS.pages[u] = data[0] ? { ownerId: data[0].owner_id, username: data[0].username, name: data[0].full_name, joined: Date.parse(data[0].joined) } : null;
  if (S.view.name === 'seller' && S.view.p.u === u) render();
}

/* ---------- buyer side: items on a listing, "sells …" in results ---------- */
function itemCard(b, x, mine) {
  const wa = b.demo || b.copen;
  return `<div class="item${x.available ? '' : ' off'}">
    <div class="iph ctone" style="${catVars(b.cat)}">${x.photo ? `<img src="${esc(x.photo)}" alt="" loading="lazy">` : ic(CAT[b.cat].icon)}</div>
    <div class="ibd"><b>${esc(x.name)}</b>${x.detail ? `<small>${esc(x.detail)}</small>` : ''}${rateText(x) ? `<span class="rateinfo tnum">${esc(rateText(x))}</span>` : ''}${x.available ? '' : `<span class="tag mute">${t('it.sold')}</span>`}</div>
    ${mine ? '' : `<button type="button" class="btn ${wa ? 'wa' : 'ghost'} xs" data-itemask="${esc(b.id)}" data-item="${esc(x.id)}">${ic(wa ? 'wa' : 'msg')}${t(wa ? 'it.askWa' : 'it.ask')}</button>`}
  </div>`;
}
function itemsPanel(b, mine) {
  const kind = itemKind(b.cat); if (!kind) return '';
  const list = ITEMS.full[b.id];
  if (!list) return itemNames(b.id).length ? `<div class="panel"><h2>${ic(CAT[b.cat].icon)}${t('it.h.' + kind)}</h2><p class="fine">${t('it.loading')}</p></div>` : '';
  if (!list.length) return mine ? `<div class="panel"><h2>${ic(CAT[b.cat].icon)}${t('it.h.' + kind)}</h2><p class="fine">${t('it.mineNone')}</p>
    <button class="btn ghost sm" type="button" data-act="edit-items" data-id="${esc(b.id)}">${ic('plus')}${t('it.add.' + kind)}</button></div>` : '';
  return `<div class="panel" id="items"><h2>${ic(CAT[b.cat].icon)}${t('it.h.' + kind)} <small class="tnum">(${list.length})</small></h2>
    <div class="items">${list.map(x => itemCard(b, x, mine)).join('')}</div>
    ${mine ? `<button class="btn ghost sm" type="button" data-act="edit-items" data-id="${esc(b.id)}">${ic('edit')}${t('it.editAll.' + kind)}</button>` : `<p class="fine" style="margin-top:8px">${t(b.copen ? 'it.waNote' : 'it.chatNote')}</p>`}</div>`;
}
// The words of a search that can name an item: what was typed, without the place. ("kokum sarbat Kudal" is read as
// the type "Cashew & kokum" in Kudal, so the typed words are used, not only the leftover text.)
function itemWords(s) {
  const st = ST[s.station], place = [s.gaon, st?.en, st?.mr, s.dist].filter(Boolean).map(fold);
  return qWords(s.raw || s.text).filter(w => !/^\d+$/.test(w) && !place.some(p => p.includes(w) || w.includes(p)));
}
// Listings with an item whose name has every searched word; results() adds them and puts them first.
function itemMatches(s) {
  const q = itemWords(s), out = new Set(); if (!q.length) return out;
  for (const [id, names] of Object.entries(ITEMS.names)) if (names.some(n => { const f = fold(n); return q.every(w => f.includes(w)); })) out.add(id);
  return out;
}
// The item a search matched, shown on the result card ("Sells Kokum sarbat").
function itemHit(b) {
  const q = itemWords(S.search); if (!q.length) return '';
  const names = itemNames(b.id), f = names.map(fold);
  const i = f.findIndex(n => q.every(w => n.includes(w))), j = i >= 0 ? i : f.findIndex(n => q.some(w => n.includes(w)));
  return j >= 0 ? `<div class="sells1">${ic('check')}${esc(t('it.sells', { x: names[j] }))}</div>` : '';
}
// A buyer asks about one item: WhatsApp with the item named when the seller shares the number with them,
// otherwise the same question goes into the chat (the number stays private, contact rules of 0016).
function itemAsk(bizId, itemId) {
  const b = getBiz(bizId), x = (ITEMS.full[bizId] || []).find(i => i.id === itemId); if (!b || !x) return;
  const text = t('it.askText', { item: x.name, biz: b.name });
  if (b.demo) { contactToast(b, 'wa', text); return; }
  if (!S.user) { toast(t('it.login')); openAuth(); return; }
  safetyGate(async () => {
    const c = b.copen || reqOf(b.id, S.user.id)?.status === 'approved' ? await getContact(b.id) : null;
    if (c) { contactToast({ ...b, phone: c.phone, wa: c.wa }, 'wa', text); return; }
    const conv = convFor(b.id);
    CHAT.draft[conv ? conv.id : 'b-' + b.id] = text;
    openChatWith(b.id);
  });
}

/* ---------- more from this seller, and the seller page ---------- */
const liveOf = owner => allBiz().filter(x => x.owner === owner && x.status === 'live');
function moreFromSeller(b) {
  const others = liveOf(b.owner).filter(x => x.id !== b.id); if (!others.length) return '';
  const s = ITEMS.sellers[b.owner];
  return `<section class="sec more-seller"><div class="sec-h"><h2>${esc(t('sl.more', { name: s?.name || b.contact }))}</h2>${s ? `<button type="button" class="btn link" data-seller="${esc(s.username)}">${t('sl.page')} →</button>` : ''}</div>
    <div class="grid3">${others.slice(0, 6).map(x => miniCard(x, itemLine(x))).join('')}</div></section>`;
}
const itemLine = b => { const k = itemKind(b.cat), n = itemNames(b.id).length; return k && n ? `<div class="meta tnum">${t('it.h.' + k)}: ${n}</div>` : ''; };
function viewSeller() {
  const u = S.view.p.u || '', pg = ITEMS.pages[u];
  if (pg === undefined && !ITEMS.pageFailed || !CACHE.ready && !CACHE.failed) return `<div class="wrap" style="margin-top:24px">${loadingCard()}</div>`;
  const list = pg ? liveOf(pg.ownerId) : [];
  if (!pg || !list.length) return `<div class="wrap"><div class="empty" style="margin:24px 0 36px">${ic('store')}<h3>${t('sl.goneT')}</h3><p>${t('sl.gone')}</p>
    <button type="button" class="btn primary" data-go="results">${ic('search')}${t('nav.search')}</button></div></div>`;
  const groups = CATS.filter(c => list.some(b => b.cat === c.k));
  return `<div class="wrap">
    <div class="pagehead seller-head"><span class="av" style="background:${avColor(pg.name)}">${esc(initials(pg.name))}</span>
      <div class="sh-t"><h1>${esc(pg.name)}</h1><p>@${esc(pg.username)} · ${list.length === 1 ? t('sl.listing1') : t('sl.listings', { n: list.length })} · ${esc(t('sl.since', { d: fmtDate(pg.joined) }))}</p></div>
      <button type="button" class="btn ghost sm" data-sellershare="${esc(pg.username)}">${ic('share')}${t(S.user?.id === pg.ownerId ? 'sl.share' : 'sl.shareThis')}</button></div>
    ${groups.map(c => `<section class="sec"><div class="sec-h"><h2 class="sl-box"><span class="dot ctone" style="${catVars(c.k)}">${ic(c.icon)}</span>${esc(catName(c.k))} <small class="tnum">${list.filter(b => b.cat === c.k).length}</small></h2></div>
      <div class="grid3">${list.filter(b => b.cat === c.k).map(b => miniCard(b, itemLine(b))).join('')}</div></section>`).join('')}
    <div style="height:28px"></div>
  </div>`;
}
function afterSeller() { const u = S.view.p.u; if (u && !(u in ITEMS.pages)) loadSellerPage(u); }
const sellerTitle = u => ITEMS.pages[u]?.name || '';
function shareSeller(u) {
  const pg = ITEMS.pages[u] || Object.values(ITEMS.sellers).find(s => s?.username === u);
  const url = location.origin + '/s/' + encodeURIComponent(u) + '?src=wa', text = t('sl.shareText', { name: pg?.name || '@' + u });
  if (navigator.share) { navigator.share({ title: pg?.name || u, text, url }).catch(() => {}); return; }
  window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
}

// One seller could fill a whole results page with many listings: after a seller's first 2 results, the rest move
// to the end, in the same order (eng review loophole 3). Featured listings keep their place.
function ownerCap(list, per = 2) {
  const n = {}, first = [], rest = [];
  list.forEach(b => ((n[b.owner] = (n[b.owner] || 0) + 1) <= per || b.featured ? first : rest).push(b));
  return first.concat(rest);
}

/* ---------- seller side: my businesses, items in the form, copy, delete one listing ---------- */
function myBizPanel(mine, selId) {
  const max = ITEMS.limit, groups = CATS.filter(c => mine.some(b => b.cat === c.k)), me = S.user && ITEMS.sellers[S.user.id];
  return `<div class="panel mybiz"><div class="mb-h"><h2>${ic('store')}${t('mb.title')}</h2><span class="fine tnum">${t('mb.used', { n: mine.length, max })}</span></div>
    ${groups.map(c => { const l = mine.filter(b => b.cat === c.k); return `<div class="mb-g"><div class="mb-gh"><span class="dot ctone" style="${catVars(c.k)}">${ic(c.icon)}</span><b>${esc(catName(c.k))}</b><small class="tnum">${l.length}</small></div>
      ${l.map(b => mbRow(b, b.id === selId)).join('')}</div>`; }).join('')}
    <div class="acts">${mine.length < max ? `<button class="btn primary sm" type="button" data-act="add-another">${ic('plus')}${t('mb.add')}</button>` : `<p class="fine">${esc(t('mb.full', { max, mail: CONTACT_EMAIL }))}</p>`}
      ${me ? `<button class="btn ghost sm" type="button" data-seller="${esc(me.username)}">${ic('user')}${t('mb.myPage')}</button><button class="btn ghost sm" type="button" data-sellershare="${esc(me.username)}">${ic('share')}${t('sl.share')}</button>` : ''}</div></div>`;
}
function mbRow(b, on) {
  const kind = itemKind(b.cat), n = itemNames(b.id).length, del = ITEMS.dels.some(r => r.bizId === b.id);
  return `<button type="button" class="mb-row${on ? ' on' : ''}" data-dash="${esc(b.id)}" aria-pressed="${on}"><span class="mb-t"><b>${esc(b.name)}</b><small>${esc(b.gaon)}, ${esc(stName(b.station))}${kind ? ` · ${t('it.h.' + kind)}: ${n}` : ''}</small></span>
    ${del ? `<span class="tag warn">${t('mb.delWait')}</span>` : b.status !== 'live' ? `<span class="tag mute">${t('mb.hidden')}</span>` : planHidden(b.id) ? `<span class="tag new">${t('mb.notPaid')}</span>` : `<span class="tag ok">${t('mb.live')}</span>`}</button>`;
}
// Right column of the dashboard for the chosen listing: its items, and asking to delete it.
function dashListingPanels(b) {
  const kind = itemKind(b.cat), list = ITEMS.full[b.id], del = ITEMS.dels.find(r => r.bizId === b.id);
  return `${kind ? `<div class="panel"><h2>${ic(CAT[b.cat].icon)}${t('it.h.' + kind)} <small class="tnum">(${list ? list.length : itemNames(b.id).length})</small></h2>
      ${list && list.length ? `<div class="items sm">${list.slice(0, 6).map(x => itemCard(b, x, true)).join('')}</div>${list.length > 6 ? `<p class="fine">+ ${list.length - 6}</p>` : ''}` : `<p class="fine">${t('it.dashNone.' + kind)}</p>`}
      <button class="btn ghost sm" type="button" data-act="edit-items" data-id="${esc(b.id)}">${ic(list && list.length ? 'edit' : 'plus')}${t(list && list.length ? 'it.editAll.' + kind : 'it.add.' + kind)}</button></div>` : ''}
    <div class="panel"><h2>${ic('trash')}${t('dl.h')}</h2>${del ? `<div class="pending">${ic('clock')}<div>${esc(t('dl.wait', { d: fmtDate(del.at) }))}</div></div>
      <div class="acts" style="margin-top:10px"><button class="btn ghost sm" type="button" data-act="cancel-listing-del" data-id="${esc(del.id)}">${t('dl.cancel')}</button></div>`
      : `<p class="fine" style="margin-bottom:10px">${t('dl.note')}</p><button class="btn danger sm" type="button" data-act="ask-listing-del" data-id="${esc(b.id)}">${t('mb.del')}</button>`}</div>`;
}
// Listing form, new listing: start from one of the seller's listings (contact, place, hours) so nothing is typed twice.
function copyFromHTML(d) {
  const mine = S.user ? (S.myBiz || []).filter(b => b.owner === S.user.id) : [];
  if (d.id || !mine.length) return '';
  return `<div class="fld copyfrom"><label for="f-copy">${ic('copy')}${t('cp.label')}</label><select class="inp" id="f-copy"><option value="">${t('cp.none')}</option>
    ${mine.map(b => `<option value="${esc(b.id)}" ${d.copiedFrom === b.id ? 'selected' : ''}>${esc(b.name)} · ${esc(b.gaon)}</option>`).join('')}</select>
    <span class="hint">${t('cp.hint')}</span></div>`;
}
async function copyFrom(id) {
  const b = getBiz(id); readDraft(); const d = S.draft;
  if (!b) { d.copiedFrom = ''; return; }
  const c = await getContact(b.id);
  Object.assign(d, { copiedFrom: b.id, contact: b.contact, copen: b.copen, station: b.station, gaon: b.gaon, pin: b.pin, address: b.address,
    lat: b.lat, lng: b.lng, pinSet: true, allDay: b.allDay, open: b.open, close: b.close, closedDay: b.closedDay == null ? '' : String(b.closedDay) });
  if (c) Object.assign(d, { phone: c.phone, waSame: !c.wa || c.wa === c.phone, wa: c.wa === c.phone ? '' : c.wa, email: c.email || d.email });
  render();
  toast(t('cp.done', { name: b.name }));
}
// Section 6 of the listing form: the items, edited one at a time in a small window.
function itemsFormSec(d) {
  const kind = itemKind(d.cat); if (!kind) return '';
  const list = d.items || [];
  return `<div class="fsec" id="items-sec"><h3><span class="n">6</span>${t('it.h.' + kind)} <small class="fine">${t('it.optional')}</small></h3>
    <span class="hint">${t('it.formHint.' + kind)}</span>
    ${list.length ? `<div class="items edit">${list.map((x, i) => `<div class="item${x.available ? '' : ' off'}"><div class="iph ctone" style="${catVars(d.cat)}">${x.photo ? `<img src="${esc(x.photo)}" alt="">` : ic(CAT[d.cat].icon)}</div>
      <div class="ibd"><b>${esc(x.name)}</b>${x.detail ? `<small>${esc(x.detail)}</small>` : ''}${rateText(x) ? `<span class="rateinfo tnum">${esc(rateText(x))}</span>` : ''}${x.available ? '' : `<span class="tag mute">${t('it.sold')}</span>`}</div>
      <button type="button" class="btn ghost xs" data-itemedit="${i}">${ic('edit')}${t('it.edit')}</button></div>`).join('')}</div>` : ''}
    ${list.length < ITEM_MAX ? `<button type="button" class="btn ghost sm" data-itemedit="new">${ic('plus')}${t('it.add.' + kind)}</button>` : `<p class="fine">${t('it.full')}</p>`}
  </div>`;
}
function itemPhotoTile() {
  const p = ITEMS.edit?.photo;
  return p ? `<div class="ph"><img src="${esc(p)}" alt=""><button type="button" data-itemrmph="1" aria-label="${t('it.rmPhoto')}">${ic('x')}</button></div>`
    : `<label class="add" for="it-file">${ic('camera')}${t('it.addPhoto')}<input id="it-file" type="file" accept="image/*" class="sr"></label>`;
}
function openItemEdit(i) {
  readDraft();
  const d = S.draft, kind = itemKind(d.cat); if (!kind) return;
  const x = i === 'new' ? { name: '', detail: '', rateMin: '', rateMax: '', rateUnit: '', photo: '', available: true } : d.items[+i];
  ITEMS.edit = { i, photo: x.photo || '' };
  openModal(`<h2>${esc(i === 'new' ? t('it.add.' + kind) : x.name)}</h2>
    <form class="form" id="itemform" novalidate>
      <div class="fld"><label for="it-name">${t('it.name')}<span class="req" aria-hidden="true">*</span></label><input class="inp" id="it-name" maxlength="60" value="${esc(x.name)}" placeholder="${esc(t('it.ph.' + kind))}" required></div>
      <div class="fld"><label for="it-detail">${t('it.detail')}</label><input class="inp" id="it-detail" maxlength="120" value="${esc(x.detail || '')}" placeholder="${esc(t('it.detailPh.' + kind))}"></div>
      <div class="fld"><label for="it-rmin">${t('it.rate')}</label><div class="rates"><input class="inp tnum" id="it-rmin" inputmode="numeric" maxlength="11" value="${esc(x.rateMin || '')}" placeholder="From ₹" aria-label="Lowest rate in rupees">
        <input class="inp tnum" id="it-rmax" inputmode="numeric" maxlength="11" value="${esc(x.rateMax || '')}" placeholder="To ₹" aria-label="Highest rate in rupees"><select class="inp" id="it-runit" aria-label="Rate for">${unitOptions(x.rateUnit)}</select></div></div>
      <div class="fld"><span class="lbl">${t('it.photo')}</span><div class="photos" id="it-photo">${itemPhotoTile()}</div></div>
      <label class="check"><input type="checkbox" id="it-avail" ${x.available !== false ? 'checked' : ''}> ${t('it.avail')}</label>
      <span class="err" id="it-err" hidden></span>
      <div class="acts"><button type="submit" class="btn primary">${ic('check')}${t('it.save')}</button>${i === 'new' ? '' : `<button type="button" class="btn danger" data-itemdel="${i}">${ic('trash')}${t('it.remove')}</button>`}</div>
      <p class="fine">${t('it.saveNote')}</p>
    </form>`);
}
function saveItemEdit() {
  const v = id => ($('#' + id)?.value || '').trim();
  const err = m => { const e = $('#it-err'); e.hidden = false; e.textContent = m; };
  const x = { name: v('it-name'), detail: v('it-detail'), rateMin: v('it-rmin').replace(/\D/g, ''), rateMax: v('it-rmax').replace(/\D/g, ''), rateUnit: v('it-runit'),
    photo: ITEMS.edit.photo, available: $('#it-avail').checked };
  if (x.name.length < 2) return err(t('it.errName'));
  const price = (x.name + ' ' + x.detail).match(PRICE_RE); if (price) return err(t('it.errPrice', { p: price[0].trim() }));
  if (x.rateMax && !x.rateMin) return err('Add the lowest rate too.');
  if (x.rateMin && x.rateMax && +x.rateMax < +x.rateMin) return err('The second rate must be the same or higher.');
  if (!x.rateMin) x.rateUnit = '';
  const d = S.draft, i = ITEMS.edit.i;
  d.items ||= [];
  if (i === 'new') d.items.push(x); else d.items[+i] = { ...d.items[+i], ...x };
  ITEMS.edit = null; closeModal();
  const w = $('#items-wrap'); if (w) w.innerHTML = itemsFormSec(d);
}
// After the listing itself is saved: remove, add and change its items, then drop photo files no item uses now.
const itemRow = (x, i) => ({ name: x.name.trim(), detail: x.detail?.trim() || null, rate_min: x.rateMin ? +x.rateMin : null, rate_max: x.rateMin && x.rateMax ? +x.rateMax : null,
  rate_unit: x.rateMin && x.rateUnit ? x.rateUnit : null, available: x.available !== false, position: i });
async function saveItems(bizId, d) {
  const now = itemKind(d.cat) ? (d.items || []) : []; // property has no items
  const before = d.itemsOrig || {}, keep = new Set(now.filter(x => x.id).map(x => x.id));
  const gone = Object.keys(before).filter(id => !keep.has(id));
  if (gone.length) { const { error } = await sb.from('listing_items').delete().in('id', gone); if (error) throw error; }
  for (const [i, x] of now.entries()) {
    const photo = x.photo ? await uploadPhoto(x.photo, 'item') : null;
    if (photo !== x.photo) x.photo = photo; // uploaded once, even if a later item fails
    const row = { ...itemRow(x, i), photo_url: photo };
    if (x.id && before[x.id] === JSON.stringify(row)) continue; // unchanged
    const { data, error } = x.id ? await sb.from('listing_items').update(row).eq('id', x.id).select('id').single()
      : await sb.from('listing_items').insert({ ...row, business_id: bizId }).select('id').single();
    if (error) throw error;
    x.id = data.id; before[x.id] = JSON.stringify(row);
  }
  const used = new Set(now.map(x => x.photo).filter(Boolean));
  removeOwnFiles(Object.values(d.itemPhotosOrig || {}).filter(p => p && !used.has(p)));
  delete ITEMS.full[bizId];
}
// The seller's own files in storage (others cannot be removed: storage rules of the 'media' bucket).
function removeOwnFiles(urls) {
  const mark = '/storage/v1/object/public/media/';
  const paths = urls.map(u => String(u).split(mark)[1]).filter(p => p && S.user && p.startsWith(S.user.id + '/'));
  if (paths.length) sb.storage.from('media').remove(paths).then(() => {}, () => {});
}
// Edit form opened for an existing listing: its items, with a copy to see later what changed.
async function draftItems(id) {
  await loadItems(id, true);
  const list = ITEMS.full[id] || [];
  return { items: list.map(x => ({ ...x })), itemsOrig: Object.fromEntries(list.map((x, i) => [x.id, JSON.stringify({ ...itemRow(x, i), photo_url: x.photo || null })])),
    itemPhotosOrig: Object.fromEntries(list.map(x => [x.id, x.photo])) };
}
function askListingDel(bizId) {
  const b = getBiz(bizId); if (!b) return;
  openModal(`<h2>${t('dl.title')}</h2><p class="fine" style="margin-top:-6px">${esc(b.name)} · ${esc(b.gaon)}</p><p>${t('dl.text')}</p>
    <div class="fld"><label for="ld-reason">${t('dl.why')}</label><select class="inp" id="ld-reason"><option value="">${t('dl.choose')}</option>
      ${['dl.r1', 'dl.r2', 'dl.r3', 'dl.r4'].map(k => `<option>${esc(t(k))}</option>`).join('')}</select></div>
    <div class="acts"><button type="button" class="btn danger" data-act="send-listing-del" data-id="${esc(b.id)}">${ic('trash')}${t('dl.send')}</button><button type="button" class="btn ghost" data-act="close-modal">${t('dl.keep')}</button></div>`);
}
async function sendListingDel(bizId, btn) {
  const b = getBiz(bizId); if (!b) return;
  busy(btn, true);
  const { data, error } = await sb.from('listing_delete_requests').insert({ business_id: b.id, business_name: b.name, user_id: S.user.id, reason: $('#ld-reason')?.value || null })
    .select('id,business_id,created_at').single();
  busy(btn, false);
  if (error) { toast(niceError(error)); return; }
  ITEMS.dels.push({ id: data.id, bizId: data.business_id, at: Date.parse(data.created_at) });
  closeModal(); toast(t('dl.sent')); render();
}
async function cancelListingDel(id) {
  const { error } = await sb.from('listing_delete_requests').update({ status: 'cancelled' }).eq('id', id);
  if (error) { toast(niceError(error)); return; }
  ITEMS.dels = ITEMS.dels.filter(r => r.id !== id);
  toast(t('dl.cancelled')); render();
}
// A new listing when the seller already has some: the form starts empty, or copied from one of them.
function addAnother() {
  const mine = S.user ? (S.myBiz || []).filter(b => b.owner === S.user.id) : [];
  if (mine.length >= ITEMS.limit) { toast(t('mb.full', { max: ITEMS.limit, mail: CONTACT_EMAIL })); return; }
  S.draft = { ...blankDraft(), items: [] };
  go('list');
}
// No form when the seller has used every place: a note with the way to ask for more.
function listLimitCard() {
  return `<div class="wrap"><div class="empty" style="margin-top:28px;margin-bottom:36px">${ic('store')}<h3>${t('mb.fullT', { max: ITEMS.limit })}</h3>
    <p>${esc(t('mb.full', { max: ITEMS.limit, mail: CONTACT_EMAIL }))}</p><div class="acts" style="justify-content:center"><button class="btn primary" type="button" data-go="dash">${t('nav.dash')}</button></div></div></div>`;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-itemedit],[data-itemdel],[data-itemrmph],[data-itemask],[data-seller],[data-sellershare],[data-act]'); if (!el) return;
  const d = el.dataset;
  if (d.itemedit) { openItemEdit(d.itemedit); return; }
  if (d.itemdel) { S.draft.items.splice(+d.itemdel, 1); ITEMS.edit = null; closeModal(); const w = $('#items-wrap'); if (w) w.innerHTML = itemsFormSec(S.draft); return; }
  if (d.itemrmph) { ITEMS.edit.photo = ''; $('#it-photo').innerHTML = itemPhotoTile(); return; }
  if (d.itemask) { itemAsk(d.itemask, d.item); return; }
  if (d.seller) { go('seller', { u: d.seller }); return; }
  if (d.sellershare) { shareSeller(d.sellershare); return; }
  switch (d.act) {
    case 'add-another': addAnother(); break;
    case 'edit-items': editListing(d.id, 'items'); break;
    case 'ask-listing-del': askListingDel(d.id); break;
    case 'send-listing-del': sendListingDel(d.id, el); break;
    case 'cancel-listing-del': cancelListingDel(d.id); break;
  }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'it-file') { readImage(el.files[0], 700, url => { if (!ITEMS.edit) return; ITEMS.edit.photo = url; $('#it-photo').innerHTML = itemPhotoTile(); }); return; }
  if (el.id === 'f-copy') { copyFrom(el.value); return; }
  if (el.id === 'f-cat') { readDraft(); const w = $('#items-wrap'), pn = $('#price-note'); if (w) w.innerHTML = itemsFormSec(S.draft); if (pn) pn.innerHTML = listPriceNote(S.draft); } // price: js/pay.js
});
document.addEventListener('submit', e => { if (e.target.id === 'itemform') { e.preventDefault(); saveItemEdit(); } });

const ITEM_T = {
  en: { 'it.h.room': 'Rooms', 'it.h.package': 'Packages', 'it.h.dish': 'Menu', 'it.h.product': 'Products', 'it.h.service': 'Services', 'it.h.vehicle': 'Vehicles', 'it.h.programme': 'Programmes',
    'it.add.room': 'Add a room', 'it.add.package': 'Add a package', 'it.add.dish': 'Add a dish', 'it.add.product': 'Add a product', 'it.add.service': 'Add a service', 'it.add.vehicle': 'Add a vehicle', 'it.add.programme': 'Add a programme',
    'it.editAll.room': 'Edit rooms', 'it.editAll.package': 'Edit packages', 'it.editAll.dish': 'Edit the menu', 'it.editAll.product': 'Edit products', 'it.editAll.service': 'Edit services', 'it.editAll.vehicle': 'Edit vehicles', 'it.editAll.programme': 'Edit programmes',
    'it.ph.room': 'e.g. AC sea view room', 'it.ph.package': 'e.g. Maharashtra 3-day trip', 'it.ph.dish': 'e.g. Fish thali', 'it.ph.product': 'e.g. Kokum sarbat', 'it.ph.service': 'e.g. Fan repair', 'it.ph.vehicle': 'e.g. 7-seater SUV', 'it.ph.programme': 'e.g. Ganpati bhajan',
    'it.detailPh.room': 'e.g. 2 adults · sea view · breakfast', 'it.detailPh.package': 'e.g. 3 days · 10–25 people · from Mumbai', 'it.detailPh.dish': 'e.g. Surmai, rice, sol kadhi', 'it.detailPh.product': 'e.g. 1 litre bottle',
    'it.detailPh.service': 'e.g. Comes home within 2 hours', 'it.detailPh.vehicle': 'e.g. AC · driver included', 'it.detailPh.programme': 'e.g. 12 members · 3 hours',
    'it.formHint.room': 'Each room type with a photo, a short line and a rate. Buyers searching for it find your listing. Up to 20.',
    'it.formHint.package': 'Each tour package with a photo, a short line and a rate. Buyers searching for it find your listing. Up to 20.',
    'it.formHint.dish': 'Your dishes with a photo and a rate. Buyers searching for a dish find you. Up to 20.',
    'it.formHint.product': 'What you sell, with a photo and a rate. Buyers searching for a product find your shop. Up to 20.',
    'it.formHint.service': 'Each service with a short line and a rate. Buyers searching for it find you. Up to 20.',
    'it.formHint.vehicle': 'Each vehicle with a photo and a rate. Up to 20.', 'it.formHint.programme': 'Each programme with a short line and a rate. Up to 20.',
    'it.dashNone.room': 'Add your room types so buyers see what you offer.', 'it.dashNone.package': 'Add your tour packages: each one gets its own photo and rate.',
    'it.dashNone.dish': 'Add your menu so people searching for a dish find you.', 'it.dashNone.product': 'Add your products so people searching for them find your shop.',
    'it.dashNone.service': 'Add the services you give.', 'it.dashNone.vehicle': 'Add your vehicles.', 'it.dashNone.programme': 'Add your programmes.',
    'it.optional': '(optional)', 'it.name': 'Name', 'it.detail': 'Short line (optional)', 'it.rate': 'Rate (optional)', 'it.photo': 'Photo (optional)', 'it.addPhoto': 'Add', 'it.rmPhoto': 'Remove photo',
    'it.avail': 'Available now', 'it.sold': 'Not available now', 'it.save': 'Done', 'it.remove': 'Remove', 'it.edit': 'Edit', 'it.ask': 'Ask', 'it.askWa': 'WhatsApp',
    'it.saveNote': 'Then tap “Save changes” at the end of the form.', 'it.errName': 'Write a name of at least 2 letters.', 'it.errPrice': 'Put rates in the Rate boxes, not in the words. Remove “{p}”.',
    'it.full': 'This listing has 20 items, the most it can have.', 'it.loading': 'Loading…', 'it.mineNone': 'Nothing added yet. Buyers find you by these names.',
    'it.askText': 'Hello, I saw {item} of {biz} on Maharashtra Connect. Is it available?', 'it.login': 'Log in to ask the seller. It is free.',
    'it.waNote': 'WhatsApp opens with a message about that item.', 'it.chatNote': 'Ask opens a chat with a message about that item. Your phone number stays private.',
    'it.sells': 'Sells {x}',
    'sl.title': 'Seller', 'sl.more': 'More from {name}', 'sl.page': 'See all', 'sl.listings': '{n} listings', 'sl.listing1': '1 listing', 'sl.since': 'On Maharashtra Connect since {d}', 'sl.share': 'Share my page', 'sl.shareThis': 'Share this page',
    'sl.shareText': '{name} on Maharashtra Connect: all their listings in one place.', 'sl.goneT': 'This seller page is not available', 'sl.gone': 'The seller may have no live listing now. Search for what you need instead.',
    'mb.title': 'My businesses', 'mb.used': '{n} of {max} listings', 'mb.add': 'Add another business', 'mb.fullT': 'You have used all {max} listings',
    'mb.full': 'One login can have up to {max} listings. To list more, write to {mail}.', 'mb.del': 'Ask to delete this listing', 'mb.delWait': 'Delete asked',
    'mb.hidden': 'Hidden', 'mb.live': 'Live', 'mb.notPaid': 'Hidden: not paid', 'mb.myPage': 'My seller page',
    'cp.label': 'Copy contact, place and hours from', 'cp.none': 'No, start empty', 'cp.hint': 'Your other listings stay as they are.', 'cp.done': 'Copied from {name}. Change what is different.',
    'dl.h': 'Delete this listing', 'dl.note': 'Only this listing goes. Your other listings and your account stay. The admin checks every request.',
    'dl.title': 'Delete this listing?', 'dl.text': 'The Maharashtra Connect admin checks the request and deletes the listing, its items and photos. Your other listings and your account stay.',
    'dl.why': 'Why? (optional)', 'dl.choose': 'Choose a reason', 'dl.r1': 'Business closed', 'dl.r2': 'Listed twice by mistake', 'dl.r3': 'Sold or rented out', 'dl.r4': 'Other',
    'dl.send': 'Send the request', 'dl.keep': 'Keep it', 'dl.sent': 'Request sent to the admin.', 'dl.cancel': 'Cancel the request', 'dl.cancelled': 'Request cancelled.',
    'dl.wait': 'You asked to delete this listing on {d}. It stays until the admin checks it.' },
  mr: { 'it.h.room': 'खोल्या', 'it.h.package': 'पॅकेजेस', 'it.h.dish': 'मेनू', 'it.h.product': 'वस्तू', 'it.h.service': 'सेवा', 'it.h.vehicle': 'गाड्या', 'it.h.programme': 'कार्यक्रम',
    'it.add.room': 'खोली जोडा', 'it.add.package': 'पॅकेज जोडा', 'it.add.dish': 'पदार्थ जोडा', 'it.add.product': 'वस्तू जोडा', 'it.add.service': 'सेवा जोडा', 'it.add.vehicle': 'गाडी जोडा', 'it.add.programme': 'कार्यक्रम जोडा',
    'it.editAll.room': 'खोल्या बदला', 'it.editAll.package': 'पॅकेजेस बदला', 'it.editAll.dish': 'मेनू बदला', 'it.editAll.product': 'वस्तू बदला', 'it.editAll.service': 'सेवा बदला', 'it.editAll.vehicle': 'गाड्या बदला', 'it.editAll.programme': 'कार्यक्रम बदला',
    'it.ph.room': 'उदा. एसी सी-व्ह्यू खोली', 'it.ph.package': 'उदा. महाराष्ट्र ३ दिवसांची सहल', 'it.ph.dish': 'उदा. फिश थाळी', 'it.ph.product': 'उदा. कोकम सरबत', 'it.ph.service': 'उदा. पंखा दुरुस्ती', 'it.ph.vehicle': 'उदा. ७ सीटर एसयूव्ही', 'it.ph.programme': 'उदा. गणपती भजन',
    'it.detailPh.room': 'उदा. २ व्यक्ती · समुद्र दिसतो · नाश्ता', 'it.detailPh.package': 'उदा. ३ दिवस · १०–२५ लोक · मुंबईहून', 'it.detailPh.dish': 'उदा. सुरमई, भात, सोलकढी', 'it.detailPh.product': 'उदा. १ लिटर बाटली',
    'it.detailPh.service': 'उदा. २ तासांत घरी येतो', 'it.detailPh.vehicle': 'उदा. एसी · चालकासह', 'it.detailPh.programme': 'उदा. १२ सदस्य · ३ तास',
    'it.formHint.room': 'प्रत्येक प्रकारची खोली फोटो, एक ओळ आणि दरासह. ती शोधणाऱ्यांना तुमची नोंद सापडते. २० पर्यंत.',
    'it.formHint.package': 'प्रत्येक पॅकेज फोटो, एक ओळ आणि दरासह. ते शोधणाऱ्यांना तुमची नोंद सापडते. २० पर्यंत.',
    'it.formHint.dish': 'तुमचे पदार्थ फोटो आणि दरासह. पदार्थ शोधणाऱ्यांना तुम्ही सापडता. २० पर्यंत.',
    'it.formHint.product': 'तुम्ही काय विकता, फोटो आणि दरासह. वस्तू शोधणाऱ्यांना तुमचे दुकान सापडते. २० पर्यंत.',
    'it.formHint.service': 'प्रत्येक सेवा एक ओळ आणि दरासह. ती शोधणाऱ्यांना तुम्ही सापडता. २० पर्यंत.',
    'it.formHint.vehicle': 'प्रत्येक गाडी फोटो आणि दरासह. २० पर्यंत.', 'it.formHint.programme': 'प्रत्येक कार्यक्रम एक ओळ आणि दरासह. २० पर्यंत.',
    'it.dashNone.room': 'तुमच्या खोल्यांचे प्रकार जोडा.', 'it.dashNone.package': 'तुमची पॅकेजेस जोडा: प्रत्येकाला स्वतःचा फोटो आणि दर.',
    'it.dashNone.dish': 'तुमचा मेनू जोडा, म्हणजे पदार्थ शोधणाऱ्यांना तुम्ही सापडाल.', 'it.dashNone.product': 'तुमच्या वस्तू जोडा, म्हणजे त्या शोधणाऱ्यांना तुमचे दुकान सापडेल.',
    'it.dashNone.service': 'तुम्ही देता त्या सेवा जोडा.', 'it.dashNone.vehicle': 'तुमच्या गाड्या जोडा.', 'it.dashNone.programme': 'तुमचे कार्यक्रम जोडा.',
    'it.optional': '(ऐच्छिक)', 'it.name': 'नाव', 'it.detail': 'एक ओळ (ऐच्छिक)', 'it.rate': 'दर (ऐच्छिक)', 'it.photo': 'फोटो (ऐच्छिक)', 'it.addPhoto': 'जोडा', 'it.rmPhoto': 'फोटो काढा',
    'it.avail': 'आत्ता उपलब्ध', 'it.sold': 'आत्ता उपलब्ध नाही', 'it.save': 'झाले', 'it.remove': 'काढा', 'it.edit': 'बदला', 'it.ask': 'विचारा', 'it.askWa': 'व्हॉट्सॲप',
    'it.saveNote': 'मग फॉर्मच्या शेवटी “बदल जतन करा” दाबा.', 'it.errName': 'किमान २ अक्षरांचे नाव लिहा.', 'it.errPrice': 'दर शब्दांत नव्हे, दराच्या चौकटीत लिहा. “{p}” काढा.',
    'it.full': 'या नोंदीत २० गोष्टी आहेत, यापेक्षा जास्त जोडता येत नाहीत.', 'it.loading': 'आणत आहोत…', 'it.mineNone': 'अजून काही जोडलेले नाही. ग्राहक या नावांनी तुम्हाला शोधतात.',
    'it.askText': 'नमस्कार, महाराष्ट्र कनेक्टवर {biz} चे {item} पाहिले. ते उपलब्ध आहे का?', 'it.login': 'विक्रेत्याला विचारण्यासाठी लॉग इन करा. हे मोफत आहे.',
    'it.waNote': 'व्हॉट्सॲप त्या गोष्टीबद्दलच्या संदेशासह उघडते.', 'it.chatNote': '“विचारा” त्या गोष्टीबद्दलच्या संदेशासह चॅट उघडते. तुमचा फोन नंबर खाजगी राहतो.',
    'it.sells': '{x} मिळते',
    'sl.title': 'विक्रेता', 'sl.more': '{name} यांच्या आणखी नोंदी', 'sl.page': 'सर्व पहा', 'sl.listings': '{n} नोंदी', 'sl.listing1': '१ नोंद', 'sl.since': '{d} पासून महाराष्ट्र कनेक्टवर', 'sl.share': 'माझे पान शेअर करा', 'sl.shareThis': 'हे पान शेअर करा',
    'sl.shareText': 'महाराष्ट्र कनेक्टवर {name}: त्यांच्या सर्व नोंदी एकाच ठिकाणी.', 'sl.goneT': 'हे विक्रेत्याचे पान उपलब्ध नाही', 'sl.gone': 'या विक्रेत्याची सध्या कोणतीही नोंद सुरू नसेल. तुम्हाला हवे ते शोधा.',
    'mb.title': 'माझे व्यवसाय', 'mb.used': '{max} पैकी {n} नोंदी', 'mb.add': 'आणखी व्यवसाय जोडा', 'mb.fullT': 'तुमच्या सर्व {max} नोंदी वापरल्या',
    'mb.full': 'एका लॉगिनवर {max} पर्यंत नोंदी करता येतात. जास्त हव्या असल्यास {mail} वर लिहा.', 'mb.del': 'ही नोंद काढण्याची विनंती करा', 'mb.delWait': 'काढण्याची विनंती',
    'mb.hidden': 'लपवलेली', 'mb.live': 'सुरू', 'mb.notPaid': 'लपलेली: भरलेले नाही', 'mb.myPage': 'माझे विक्रेता पान',
    'cp.label': 'संपर्क, ठिकाण आणि वेळ येथून घ्या', 'cp.none': 'नको, रिकामे सुरू करा', 'cp.hint': 'तुमच्या इतर नोंदी आहेत तशाच राहतात.', 'cp.done': '{name} मधून घेतले. जे वेगळे आहे ते बदला.',
    'dl.h': 'ही नोंद काढा', 'dl.note': 'फक्त ही नोंद जाते. तुमच्या इतर नोंदी आणि खाते राहते. प्रत्येक विनंती ॲडमिन तपासतात.',
    'dl.title': 'ही नोंद काढायची?', 'dl.text': 'महाराष्ट्र कनेक्टचे ॲडमिन विनंती तपासून नोंद, तिच्यातील गोष्टी आणि फोटो काढतात. तुमच्या इतर नोंदी आणि खाते राहते.',
    'dl.why': 'का? (ऐच्छिक)', 'dl.choose': 'कारण निवडा', 'dl.r1': 'व्यवसाय बंद झाला', 'dl.r2': 'चुकून दोनदा नोंदवले', 'dl.r3': 'विकले किंवा भाड्याने गेले', 'dl.r4': 'इतर',
    'dl.send': 'विनंती पाठवा', 'dl.keep': 'राहू द्या', 'dl.sent': 'विनंती ॲडमिनकडे पाठवली.', 'dl.cancel': 'विनंती रद्द करा', 'dl.cancelled': 'विनंती रद्द केली.',
    'dl.wait': 'तुम्ही {d} रोजी ही नोंद काढण्याची विनंती केली. ॲडमिन तपासेपर्यंत ती राहते.' },
};
