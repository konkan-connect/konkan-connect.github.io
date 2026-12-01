/* Maharashtra Connect: ST bus times between any two stands (RFD 0042 and 0043; owner, 2026-10-26).
   The times are MSRTC's own timetable boards (msrtc.maharashtra.gov.in, June 2025), typed into data/st-timetable and loaded
   into Supabase (migration 0040, tools/build_st_buses.py). st_search(from, to) returns the buses printed at <from> ("exact")
   and the ones passing <from> on their route ("about" times, worked out from the road distance). Fares are a rough guide.
   Every screen says "Route or times may be different, kindly confirm at the stand" (owner, 2026-10-26).
   The map draws the bus road on OpenStreetMap (data/st-roads.json, built from OSRM); Directions open Google Maps.
   A classic script loaded before the main one; it uses the main script's globals only inside functions. */
"use strict";

const BUS_ON = true;
const BUS_BOOK = 'https://npublic.msrtcors.com/reservation-home?faces-redirect=true&deviceType=browser';
// Kadamba (KTCL, Goa) buses: KTCL's open data (CC BY 4.0) checked with its Jan 2026 Citizen Charter (tools/ktcl_import.py,
// migration 0053). Seats are booked on Kadamba's own site; its fares are not known here, so none is shown.
const BUS_KTCL_BOOK = 'https://www.goakadamba.com/';
const busKtclData = r => /^KTCL /.test(r.source || ''); // times from KTCL's open data or Charter (not a "(कदंबा)" board row)
const busKtcl = r => r.operator === 'ktcl' || busKtclData(r); // source: also before migration 0053 is applied
const BUS_FARE = { ordinary: 1.85, hirkani: 2.5, shivshahi: 2.6, sleeper: 2.6, 'e-shivai': 3.4, shivneri: 3.8 }; // ₹ per km, MSRTC 2025 (rough)
const BUS = { places: null, byId: {}, loading: null, err: false, from: '', to: '', fromQ: '', toQ: '', rows: null, busy: false,
  board: false, type: '', open: null, roads: null, searchErr: false };
const BUS_RECENT = 'kc.bus.recent';
const BUS_ME = '@me'; // From = the phone's location (asked when picked; never saved or put in the address)

const busName = id => { const p = BUS.byId[id]; return p ? (S.lang === 'mr' ? p.name_mr : p.name_en) : id || ''; };
const busCompact = s => String(s || '').toLowerCase().normalize('NFC').replace(/[\s.\-()]/g, '').replace(/[ीइ]/g, 'ि').replace(/[ूउ]/g, 'ु').replace(/w/g, 'v');
const busMin = hm => { const [h, m] = String(hm || '0:0').split(':').map(Number); return h * 60 + m; };
const busHM = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const busDur = m => { m = Math.round(m); const h = Math.floor(m / 60), mm = m % 60; return h ? `${h} ${t('bs.h')}${mm ? ` ${mm} ${t('bs.m')}` : ''}` : `${mm} ${t('bs.m')}`; };
function busNow() { const d = new Date(Date.now() + 330 * 60e3); return d.getUTCHours() * 60 + d.getUTCMinutes(); } // India time
function busFare(km, type) {
  if (!km || km < 3) return null;
  const f = Math.max(10, km * (BUS_FARE[type] || BUS_FARE.ordinary));
  return Math.round(f / 5) * 5;
}
const BUS_TYPE_CLS = { ordinary: 'lal', hirkani: 'hir', shivshahi: 'shiv', shivneri: 'shiv', 'e-shivai': 'shiv', sleeper: 'hir', electric: 'shiv' };

/* ---------- places (st_places, about 1,000; kept on the phone for a day) ---------- */
function loadBusPlaces() {
  if (BUS.places) return Promise.resolve();
  return BUS.loading ||= (async () => {
    try {
      const c = JSON.parse(localStorage.getItem('kc.bus.places') || 'null');
      if (c && Date.now() - c.at < 864e5 && c.list?.length) setBusPlaces(c.list);
    } catch (e) {}
    if (sb) { // always ask again (the copy on the phone shows at once meanwhile)
      try {
        let list = [], from = 0;
        while (sb) {
          const { data, error } = await sb.from('st_places').select('id,name_mr,name_en,lat,lng,district,is_stand').order('id').range(from, from + 999);
          if (error) throw error;
          list = list.concat(data || []);
          if (!data || data.length < 1000) break;
          from += 1000;
        }
        if (list.length) { setBusPlaces(list); try { localStorage.setItem('kc.bus.places', JSON.stringify({ at: Date.now(), list })); } catch (e) {} }
      } catch (e) { if (!BUS.places) BUS.err = true; }
    }
    await loadBusGaons();
    if (S.view.name === 'bus') drawBusAll();
  })();
}
function setBusPlaces(list) {
  BUS.places = list; BUS.byId = Object.fromEntries(list.map(p => [p.id, p]));
  list.forEach(p => { p._k = busCompact(p.name_en) + '|' + busCompact(p.name_mr); });
  (BUS.gaons || []).forEach(g => { BUS.byId[g.id] = g; });
}
// "To" can be any village on the map, not only a stop in the timetables (owner, 27 Oct 2026: "from shall be taken from
// bus stop time tables data and to shall be taken on maps ... show user all that buses passing from that route").
// The villages are the site's own list (gaons.json, OpenStreetMap); one that is already a bus place is left out.
async function loadBusGaons() {
  if (BUS.gaons) return;
  try {
    const doc = await fetch('/gaons.json').then(r => r.ok ? r.json() : null);
    const have = (BUS.places || []).filter(p => p.lat != null).map(p => [busCompact(p.name_en), p]);
    const out = [];
    for (const [st, rows] of Object.entries(doc?.stations || {})) {
      for (const [en, lat, lng, mr] of rows) {
        const k = busCompact(en);
        if (lat == null || have.some(([n, p]) => n === k && busKm(lat, lng, p.lat, p.lng) < 3)) continue;
        out.push({ id: `g-${st}-${k.replace(/[^a-z0-9]/g, '')}`.slice(0, 60), name_en: en, name_mr: mr || en, lat, lng, gaon: true, district: st, _k: `${k}|${busCompact(mr || '')}` });
      }
    }
    BUS.gaons = out;
    out.forEach(g => { BUS.byId[g.id] ||= g; });
  } catch (e) { BUS.gaons = []; }
}
function busMatches(q, k = 'from') {
  const c = busCompact(q);
  if (!c || !BUS.places) return [];
  const out = [];
  for (const p of [...BUS.places, ...(BUS.gaons || [])]) {
    const i = p._k.indexOf(c);
    if (i < 0) continue;
    const start = i === 0 || p._k[i - 1] === '|';
    out.push([p, (start ? 0 : 3) + (p.is_stand ? 0 : p.gaon ? 1.5 : 1) + p._k.split('|')[0].length / 100]);
  }
  return out.sort((a, b) => a[1] - b[1]).slice(0, 8).map(x => x[0]);
}

/* ---------- the page ---------- */
function viewBus() {
  const u = new URLSearchParams(location.search);
  if (u.get('from') && !BUS.from && u.get('from') !== BUS_ME) { BUS.from = u.get('from'); BUS.to = u.get('to') || ''; }
  else if (!BUS.from && !u.get('from') && store.get('myTown', '') && (!BUS.places || BUS.byId[store.get('myTown', '')])) BUS.from = store.get('myTown', ''); // the app guide's town card
  const field = (k, lab, ph) => {
    const id = BUS[k];
    return `<div class="bfield"><label for="bus-${k}">${lab}</label>
      <input class="inp" id="bus-${k}" data-bq="${k}" value="${esc(id ? busName(id) : BUS[k + 'Q'])}" placeholder="${ph}" autocomplete="off" enterkeyhint="search" role="combobox" aria-expanded="false" aria-controls="bus-sug-${k}">
      <div class="bsug" id="bus-sug-${k}" role="listbox" hidden></div></div>`;
  };
  return `<div class="wrap trains buspage">
    ${travelTabs('bus')}
    <div class="pagehead"><h1>${ic('bus')}${t('bs.title')}</h1><p>${t('bs.sub')}</p></div>
    ${guest() ? loginSearch('Log in to search buses') : `<form class="bform panel" id="busform" role="search">
      ${field('from', t('bs.from'), t('bs.fromPh'))}
      <button type="button" class="bswap" data-act="bus-swap" aria-label="${t('bs.swap')}">${ic('swap')}</button>
      ${field('to', t('bs.to'), t('bs.toPh'))}
      <button type="submit" class="btn primary block">${ic('search')}${t('bs.find')}</button>
    </form>`}
    <div class="confirm">${ic('info')}<span><b>${t('bs.confirmT')}</b> ${t('bs.confirm')}</span></div>
    <div id="busout">${busOutHTML()}</div>
    <div class="tgrid" style="margin:18px 0 36px">
      <section class="panel"><h2>${ic('check')}${t('bs.bookT')}</h2><p class="fine">${t('bs.book')}</p>
        <a class="btn ghost block" href="${BUS_BOOK}" target="_blank" rel="noopener">MSRTC ${ic('ext')}</a></section>
      <section class="panel"><h2>${ic('info')}${t('bs.aboutT')}</h2><p class="fine">${t('bs.aboutTxt')}</p></section>
    </div>
  </div>`;
}
function busOutHTML() {
  if (BUS.err && !BUS.places) return `<div class="empty">${ic('info')}<p>${t('bs.loadErr')}</p></div>`;
  if (BUS.busy) return loadingCard();
  if (BUS.searchErr) return `<div class="empty">${ic('info')}<p>${t('bs.loadErr')}</p></div>`;
  if (!BUS.rows) return busStartHTML();
  return BUS.board ? busBoardHTML() : busResultsHTML();
}
function busRecent() { try { return JSON.parse(localStorage.getItem(BUS_RECENT) || '[]'); } catch (e) { return []; } }
function busStartHTML() {
  const rec = busRecent().filter(r => BUS.byId[r[0]] && (!r[1] || BUS.byId[r[1]]));
  const pop = [['ratnagiri', 'chiplun'], ['ratnagiri', 'mumbai-central'], ['chiplun', 'khed'], ['kankavli', 'kolhapur'], ['sawantwadi', 'panaji'], ['alibag', 'panvel'], ['mahad', 'pune-station'], ['dapoli', 'khed']]
    .filter(([a, b]) => BUS.byId[a] && BUS.byId[b]);
  // the "Next bus" line comes from the saved times (busNextLoad fills them in), so it survives every redraw of this list
  const cache = busNextCache();
  const row = ([a, b], icn, sub) => {
    const next = sub ? '' : b && cache[`${a}|${b}`] ? esc(busNextText(cache[`${a}|${b}`].t)) : '';
    return `<button type="button" class="li" data-broute="${esc(a)}|${esc(b || '')}"><span class="lic">${ic(icn)}</span><span>${esc(busName(a))}${b ? ` → ${esc(busName(b))}` : ''}${sub ? `<small>${sub}</small>` : next ? `<small class="bnext">${next}</small>` : ''}</span>${ic('chev')}</button>`;
  };
  return `${rec.length ? `<h2 class="bh">${t('bs.recent')}</h2><div class="panel blist">${rec.slice(0, 4).map(r => row(r, 'clock')).join('')}</div>` : ''}
    ${pop.length ? `<h2 class="bh">${t('bs.popular')}</h2><div class="panel blist">${pop.map(r => row(r, 'bus')).join('')}</div>` : ''}
    <p class="fine" style="margin-top:10px">${t('bs.onlyFrom')}</p>`;
}
/* "Next bus" under each popular and recent route on the start screen. One st_search per route, kept on the phone for
   30 minutes, one after another so the page is not asked 8 things at once. Times are the printed ones (exact + about). */
const BUS_NEXT_KEY = 'kc.bus.next';
function busNextCache() { try { return JSON.parse(localStorage.getItem(BUS_NEXT_KEY) || '{}'); } catch (e) { return {}; } }
function busNextText(times) {
  if (!times || !times.length) return '';
  const now = busNow(), next = times.find(m => m >= now);
  return next != null ? t('bs.nextBus', { t: busHM(next) }) : t('bs.nextTomorrow', { t: busHM(times[0]) });
}
// Puts the saved "Next bus" text on the buttons that are on screen now (the list is redrawn while the times load).
function busNextPaint() {
  const cache = busNextCache();
  document.querySelectorAll('#busout [data-broute]').forEach(b => {
    const c = cache[b.dataset.broute], host = b.querySelector('span:nth-child(2)'), txt = c && busNextText(c.t);
    if (!txt || !host || host.querySelector('small')) return;
    host.insertAdjacentHTML('beforeend', `<small class="bnext">${esc(txt)}</small>`);
  });
}
async function busNextLoad() {
  if (!sb || BUS.rows || BUS.nextBusy) return;
  const keys = [...new Set([...document.querySelectorAll('#busout [data-broute]')].map(b => b.dataset.broute).filter(k => k.split('|')[1]))];
  if (!keys.length) return;
  BUS.nextBusy = true;
  const cache = busNextCache();
  try {
    for (const key of keys) {
      if (BUS.rows) break; // a search was started: the start screen is gone
      const [a, to] = key.split('|');
      let c = cache[key];
      if (!c || Date.now() - c.at > 30 * 60e3) {
        const { data, error } = await sb.rpc('st_search', { p_from: a, p_to: to });
        if (error) continue;
        c = cache[key] = { at: Date.now(), t: [...new Set(busTidy(data || []).map(r => r.tFrom % 1440))].sort((x, y) => x - y) };
        try { localStorage.setItem(BUS_NEXT_KEY, JSON.stringify(cache)); } catch (e) {}
      }
      busNextPaint();
    }
  } catch (e) {} finally { BUS.nextBusy = false; }
}
function drawBusOut() { const el = document.getElementById('busout'); if (el) { el.innerHTML = busOutHTML(); if (BUS.rows && BUS.rows.length) busLiveMark(); else if (!BUS.rows) busNextLoad(); } }
function drawBusAll() {
  if (S.view.name !== 'bus') return;
  ['from', 'to'].forEach(k => { const i = document.getElementById('bus-' + k); if (i && document.activeElement !== i) i.value = BUS[k] ? busName(BUS[k]) : BUS[k + 'Q']; });
  drawBusOut();
}
function afterBus() {
  const auto = BUS.seq || 0;
  loadBusPlaces().then(() => { if (BUS.from && !BUS.rows && !BUS.busy && (BUS.seq || 0) === auto && S.user) busSearch(true); else busNextLoad(); });
  ['from', 'to'].forEach(k => {
    const i = document.getElementById('bus-' + k);
    if (!i || i.dataset.wired) return;
    i.dataset.wired = '1';
    i.addEventListener('input', () => { BUS[k] = ''; BUS[k + 'Q'] = i.value; busSuggest(k); });
    i.addEventListener('focus', () => { if ((i.value || k === 'from') && !BUS[k]) busSuggest(k); });
    i.addEventListener('blur', () => setTimeout(() => busHideSug(k), 160));
    i.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      const first = document.querySelector(`#bus-sug-${k} [data-bpick]`);
      if (first && !BUS[k]) { e.preventDefault(); first.click(); }
    });
    // a press on the list (a name or its scroll bar) keeps the typing box focused, so the list stays open until the click picks
    document.getElementById('bus-sug-' + k)?.addEventListener('mousedown', e => e.preventDefault());
  });
}
// "kudal" typed but not picked from the list: take the best match, as the list would show it first
function busPickTyped() {
  ['from', 'to'].forEach(k => {
    if (BUS[k] || !BUS[k + 'Q'].trim()) return;
    const best = busMatches(BUS[k + 'Q'], k)[0];
    if (best) { BUS[k] = best.id; BUS[k + 'Q'] = ''; const i = document.getElementById('bus-' + k); if (i) i.value = busName(best.id); }
  });
}
function busSuggest(k) {
  const box = document.getElementById('bus-sug-' + k), inp = document.getElementById('bus-' + k);
  if (!box) return;
  const list = busMatches(BUS[k + 'Q'], k);
  if (!BUS.places) loadBusPlaces();
  const me = k === 'from' && navigator.geolocation
    ? `<button type="button" role="option" data-bpick="from|${BUS_ME}" class="bme">${ic('locate')}<span><b>${t('bs.me')}</b><small>${t('bs.meSub')}</small></span></button>` : '';
  box.innerHTML = me + (list.length ? list.map(p => `<button type="button" role="option" data-bpick="${k}|${esc(p.id)}"><b>${esc(S.lang === 'mr' ? p.name_mr : p.name_en)}</b><small>${esc(S.lang === 'mr' ? p.name_en : p.name_mr)}${p.is_stand ? ` · ${t('bs.stand')}` : p.gaon ? ` · ${t('bs.village')}` : ''}</small></button>`).join('')
    : BUS[k + 'Q'] ? `<p class="fine">${BUS.places ? t('bs.noPlace') : t('bs.loading')}</p>` : '');
  box.hidden = !box.innerHTML;
  inp?.setAttribute('aria-expanded', String(!box.hidden));
}
// "My location" in From: the phone's place, used like a village on the map (buses passing within BUS_NEAR_KM)
function busPickMe(btn) {
  btn.disabled = true;
  navigator.geolocation.getCurrentPosition(p => {
    btn.disabled = false;
    BUS.byId[BUS_ME] = { id: BUS_ME, name_en: t('bs.me'), name_mr: t('bs.me'), lat: p.coords.latitude, lng: p.coords.longitude, gaon: true, me: true };
    BUS.from = BUS_ME; BUS.fromQ = '';
    const inp = document.getElementById('bus-from'); if (inp) inp.value = t('bs.me');
    busHideSug('from');
    if (BUS.to) busSearch(); else document.getElementById('bus-to')?.focus();
  }, e => {
    btn.disabled = false;
    toast(t(e.code === 1 ? 'Location is blocked for Maharashtra Connect. Allow it in the browser or phone settings.' : 'Your location could not be found. Turn on GPS and try again.'));
  }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 30000 });
}
function busHideSug(k) { const b = document.getElementById('bus-sug-' + k); if (b) b.hidden = true; document.getElementById('bus-' + k)?.setAttribute('aria-expanded', 'false'); }

/* ---------- search ---------- */
// Only the newest search shows its buses: on a slow phone the page's own first search (the stand in the address,
// once the places have loaded) can finish after the one the person started, and must not replace it.
async function busSearch(auto) {
  if (!S.user) { // search needs a login (owner, 22 Nov 2026); the page stays open
    if (!auto) {
      if (BUS.from && BUS.from !== BUS_ME && location.pathname === '/bus') history.replaceState(history.state, '', `/bus?from=${encodeURIComponent(BUS.from)}${BUS.to ? `&to=${encodeURIComponent(BUS.to)}` : ''}`); // the route comes back after the login
      needLogin('Log in to search buses');
    }
    return;
  }
  if (!BUS.from) { const q = document.getElementById('bus-from'); q && q.focus(); toast(t('bs.pickFrom')); return; }
  const seq = BUS.seq = (BUS.seq || 0) + 1, from = BUS.from, to = BUS.to;
  BUS.busy = true; BUS.searchErr = false; BUS.rows = null; BUS.type = ''; BUS.shown = [from, to]; drawBusOut();
  let rows = null, board = false, near = null, err = false, chg = false;
  try {
    const fp = BUS.byId[from], tp = BUS.byId[to];
    if (to) {
      rows = [];
      if (!fp?.gaon && !tp?.gaon) {
        const { data, error } = await sb.rpc('st_search', { p_from: from, p_to: to });
        if (error) throw error;
        rows = data || [];
      }
      // like map directions (owner, 27 Oct 2026): also every bus whose road passes within BUS_NEAR_KM of both places,
      // in that order, even when MSRTC lists the place as a stop of only a few buses ("why only 1 bus at crowded
      // location"). A place with no map point is matched only as a stop.
      if (fp && tp) {
        const pt = p => ({ ...p, map: p.lat != null });
        const have = new Set(rows.map(r => r.trip_id));
        rows = rows.concat((await busRouteSearch(pt(fp), pt(tp))).filter(r => !have.has(r.trip_id)));
      }
      if (rows.some(r => r.board || r.near)) near = [from, to];
      rows = busTidy(rows);
      // few direct buses: also one change of bus at a big stand (its own errors only hide that section)
      // (looked for after the direct buses are drawn, below, so a slow change search never holds them back)
      chg = fp && tp && !fp.gaon && !tp.gaon && rows.length < BUS_CHANGE_FEW;
    } else if (fp?.gaon) {
      if (seq === BUS.seq) { toast(t('bs.pickTo')); document.getElementById('bus-to')?.focus(); }
    } else {
      const { data, error } = await sb.from('st_trips').select('id,to_place,label,dep_time,bus_type,flags,note,via,start_place,source,depot,route_id,updated_by')
        .eq('from_place', from).eq('kind', 'dep').order('dep_time').limit(1500);
      if (error) throw error;
      rows = (data || []).map(r => ({ ...r, exact: true, from_place: from, tFrom: busMin(r.dep_time) })); board = true;
    }
  } catch (e) { err = true; }
  if (seq !== BUS.seq) return; // a newer search has started
  BUS.rows = rows; BUS.board = board; BUS.near = near; BUS.searchErr = err; BUS.changes = null;
  if (!err && from !== BUS_ME) { // "my location" is never kept or put in the address
    const rec = busRecent().filter(r => !(r[0] === from && (r[1] || '') === (to || '')));
    try { localStorage.setItem(BUS_RECENT, JSON.stringify([[from, to], ...rec].slice(0, 6))); } catch (e) {}
    const url = `/bus?from=${encodeURIComponent(from)}${to ? `&to=${encodeURIComponent(to)}` : ''}`;
    if (location.pathname === '/bus') history.replaceState(history.state, '', url);
  }
  BUS.busy = false; drawBusOut();
  if (chg && !err) {
    const changes = await busChanges(from, to, rows).catch(() => null);
    if (seq === BUS.seq && changes?.length) { BUS.changes = changes; drawBusOut(); }
  }
}
const busKmText = d => d < 1 ? `${Math.max(100, Math.round(d * 10) * 100)} m` : `${d.toFixed(1)} km`;
// "get on: its road passes 400 m from Pinguli" / "get down at Kudal MIDC, 1.2 km from Pinguli"
const busEndText = (e, p, on) => e.road ? t(on ? 'bs.onRoad' : 'bs.nearRoad', { d: busKmText(e.km), p: esc(busName(p)) })
  : t(on ? 'bs.onStop' : 'bs.nearStop', { s: esc(busName(e.stop)), d: busKmText(e.km), p: esc(busName(p)) });
const busNearText = r => [r.board && (r.board.km > 0.05 ? busEndText(r.board, BUS.near[0], true) : t('bs.onP', { p: esc(busName(BUS.near[0])) })),
  r.near && (r.near.km > 0.05 ? busEndText(r.near, BUS.near[1]) : t('bs.passP', { p: esc(busName(BUS.near[1])) }))].filter(Boolean).join(' · ');
// How far a bus's road may pass from a place and still be listed; each bus says how far it passes.
// My location: 1 km (owner, 27 Oct 2026: "make this 1km only"). A village or stop picked by name: 2 km, because its map
// point is the middle of the village and its bus stop is on the road (Mhapan's is 1.8 km from its middle).
const BUS_NEAR_KM = 1, BUS_NEAR_PLACE_KM = 2;
const busNearKm = p => p?.me ? BUS_NEAR_KM : BUS_NEAR_PLACE_KM;
// km from point p to a road line, and how far along the line (0 to 1) the nearest point is
function busLineDist(p, line) {
  const cos = Math.cos(p.lat * Math.PI / 180), xy = ([la, ln]) => [(ln - p.lng) * cos * 111.32, (la - p.lat) * 111.32];
  let best = Infinity, at = 0, run = 0, total = 0;
  const seg = [];
  for (let i = 1; i < line.length; i++) { const a = xy(line[i - 1]), b = xy(line[i]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push([a, b, l]); total += l; }
  for (const [a, b, l] of seg) {
    const u = l ? Math.max(0, Math.min(1, -(a[0] * (b[0] - a[0]) + a[1] * (b[1] - a[1])) / (l * l))) : 0;
    const d = Math.hypot(a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]));
    if (d < best) { best = d; at = total ? (run + u * l) / total : 0; }
    run += l;
  }
  return { km: best, f: at };
}
// Every bus route, once (for a search between two points on the map)
const loadAllBusRoutes = () => BUS.allRoutes ||= (async () => {
  let all = [], from = 0;
  for (;;) {
    const { data, error } = await sb.from('st_routes').select('id,stops,mins,km,road').order('id').range(from, from + 999);
    if (error) { BUS.allRoutes = null; throw error; }
    all = all.concat(data || []);
    if (!data || data.length < 1000) return all;
    from += 1000;
  }
})();
// Where a route comes closest to a point, from stop <start> on: a stop of the bus, or a point on the main road
// between two of its stops (a dashed, straight part of a route is a guess and is not used). A bus stop we list is
// matched only as itself. Returns {j: the stop at or just after it, km, m: about minutes from the route's start, road}.
// <after>: the point found for From when it is on the road between two stops; To may then be further along that same
// stretch (owner, 27 Oct 2026: from near Kudal, Mhapan lies on the road to Nivati before the bus's next stop).
function busApproach(r, p, start, lines, legStart = start, after = null) {
  if (!p.map) { const j = r.stops.indexOf(p.id, start); return j < 0 ? null : { j, km: 0, m: r.mins[j], road: false, stop: p.id }; }
  let best = null;
  const lim = busNearKm(p);
  for (let j = Math.min(start, legStart); j < r.stops.length; j++) {
    const s = BUS.byId[r.stops[j]];
    if (j >= start && s && s.lat != null) {
      const d = busKm(p.lat, p.lng, s.lat, s.lng);
      if (d <= lim && (!best || d < best.km)) best = { j, km: d, m: r.mins[j], road: false, stop: r.stops[j] };
    }
    if ((j >= legStart || (after && j === after.j)) && j > 0) {
      const a = r.stops[j - 1], b = r.stops[j];
      const ln = r.road[j] && (lines[`${a}|${b}`] || (lines[`${b}|${a}`] || []).slice().reverse());
      if (ln && ln.length > 1) {
        const x = busLineDist(p, ln);
        if (after && j === after.j && x.f <= after.f) continue; // behind From on that stretch
        if (x.km <= lim && (!best || x.km < best.km - 0.2)) best = { j, km: x.km, f: x.f, m: r.mins[j - 1] + (r.mins[j] - r.mins[j - 1]) * x.f, road: true, stop: b };
      }
    }
  }
  return best;
}
// Like map directions (owner, 27 Oct 2026: "from and to take it via maps. identify his route and give him the list of
// buses travel from those routes"): every bus whose road passes within BUS_NEAR_KM of <from> and then of <to>.
async function busRouteSearch(from, to) {
  const [routes, lines] = await Promise.all([loadAllBusRoutes(), loadBusRoads()]);
  const hits = new Map();
  for (const r of routes) {
    const a = busApproach(r, from, 0, lines);
    if (!a) continue;
    // the stops after it, the road after it, and (From on a stretch of road) the rest of that stretch
    const b = busApproach(r, to, a.road ? a.j : a.j + 1, lines, a.j + 1, a.road ? { j: a.j, f: a.f } : null);
    const ahead = b && (b.j > a.j || (b.j === a.j && a.road && (!b.road || b.f > a.f)));
    if (ahead && b.m > a.m - 1) hits.set(r.id, { a, b, r });
  }
  const ids = [...hits.keys()], trips = [];
  for (let k = 0; k < ids.length; k += 150) {
    const { data, error } = await sb.from('st_trips').select('id,from_place,to_place,start_place,label,bus_type,flags,note,depot,source,dep_time,route_id,updated_by')
      .in('route_id', ids.slice(k, k + 150)).eq('kind', 'dep').limit(3000);
    if (error) throw error;
    trips.push(...(data || []));
  }
  return trips.map(t => {
    const { a, b, r } = hits.get(t.route_id), m0 = Math.round(a.m);
    const i = a.road ? a.j - 1 : a.j; // the stop where it is, or the one it has just passed
    const atFrom = !a.road && a.stop === from.id, atTo = !b.road && b.stop === to.id; // the bus stops at the place itself
    return { ...t, trip_id: t.id, exact: !a.road && a.j === 0 && (atFrom || !from.map), at_from: m0, at_to: Math.round(b.m), km: (r.km[b.j] || 0) - (r.km[i] || 0),
      stops: r.stops.slice(i, b.j + 1), stop_mins: r.mins.slice(i, b.j + 1).map(x => x - m0), road: r.road.slice(i, b.j + 1),
      board: from.map && !atFrom ? a : null, near: to.map && !atTo ? b : null };
  });
}
// Printed times first; a passing bus whose "about" time is close to a printed one for the same place is the same bus.
function busTidy(rows) {
  const out = rows.map(r => {
    const tFrom = busMin(r.dep_time) + (r.at_from || 0);
    return { ...r, tFrom, tTo: r.at_to != null ? tFrom + (r.at_to - (r.at_from || 0)) : null };
  });
  const exact = out.filter(r => r.exact), est = out.filter(r => !r.exact);
  const keep = [];
  const seen = new Set();
  for (const r of exact) { const k = `${r.to_place}|${r.tFrom}|${busKtcl(r)}`; if (!seen.has(k)) { seen.add(k); keep.push(r); } }
  for (const r of est.sort((a, b) => a.tFrom - b.tFrom)) {
    const near = keep.some(x => Math.abs(((x.tFrom - r.tFrom + 720) % 1440) - 720) <= (x.exact ? 35 : 12) && (x.to_place === r.to_place || x.label === r.label)
      && busKtcl(x) === busKtcl(r));
    if (!near) keep.push(r);
  }
  return keep.sort((a, b) => (a.tFrom % 1440) - (b.tFrom % 1440));
}
// One change of bus (Phase D of docs/designs/goa-buses-plan.md; owner, 17 Nov 2026: "build all B C D"): when few or no
// buses go direct, a bus to a big stand and a second bus from there, 20 min to 4 h later on the same day. The time a bus
// reaches the stand is always worked out from the road distance, so every change is shown as "possible, check times".
const BUS_HUBS = ['sawantwadi', 'banda', 'kudal', 'kankavli', 'panaji', 'mapusa', 'margao', 'ponda-goa', 'kolhapur', 'ratnagiri',
  'chiplun', 'panvel', 'pune-station', 'swargate-pune', 'belagavi'];
const BUS_CHANGE_MIN = 20, BUS_CHANGE_MAX = 240, BUS_CHANGE_FEW = 3, BUS_CHANGE_SHOW = 5, BUS_CHANGE_HUBS = 4;
// the change stands a bus reaches after <from> and a bus leaves before <to>, the most-served first; only these are
// searched (2 st_search calls each), so a search makes at most 2 * BUS_CHANGE_HUBS calls more.
// shortcut: buses with no route (977 board rows printed with only a destination) are not seen here; add them if asked.
function busHubs(routes, from, to) {
  const a = new Map(), b = new Map(), hub = new Set(BUS_HUBS);
  for (const r of routes) {
    const i = r.stops.indexOf(from), j = r.stops.indexOf(to);
    if (i >= 0) r.stops.slice(i + 1).forEach(h => hub.has(h) && a.set(h, (a.get(h) || 0) + 1));
    if (j > 0) r.stops.slice(0, j).forEach(h => hub.has(h) && b.set(h, (b.get(h) || 0) + 1));
  }
  return [...a.keys()].filter(h => b.has(h) && h !== from && h !== to)
    .sort((x, y) => Math.min(b.get(y), a.get(y)) - Math.min(b.get(x), a.get(x))).slice(0, BUS_CHANGE_HUBS);
}
// first: buses from -> hub, second: hub -> to (busTidy rows). For each first bus, the second bus that arrives earliest of
// those leaving 20 min to 4 h after it reaches the hub; a shuttle (every N min) leaves at its next turn.
// Sorted second buses and a binary search keep it fast (no pass over every pair).
// A night bus that reaches the hub after midnight (Pune to Kolhapur) joins a bus that leaves the hub that morning: the
// join is on the time of day at the hub, and bDep / bArr stay on the first bus's clock (+1440), so the wait and the
// whole trip time are true. A first-leg shuttle is tried at every turn; busPickChanges keeps the latest per second bus.
// shortcut: a second bus that leaves after midnight (a wait across midnight) is not tried; add it if asked.
function busRuns(r) {
  const ev = busEvery(r);
  if (!ev || r.tTo == null) return [r];
  const out = [];
  for (let d = r.tFrom; d <= Math.min(ev.last, 1439); d += ev.n) out.push({ ...r, tFrom: d, tTo: d + r.tTo - r.tFrom, exact: false, run0: r.tFrom });
  return out;
}
function busJoin(first, second, hub) {
  const two = second.filter(r => r.tTo != null && !busEvery(r) && r.tFrom < 1440).sort((x, y) => x.tFrom - y.tFrom);
  const shuttles = second.filter(r => r.tTo != null && busEvery(r));
  const out = [];
  for (const a of first.flatMap(busRuns)) {
    if (a.tTo == null || a.tTo >= 2880) continue;
    const day = a.tTo >= 1440 ? 1440 : 0, at = a.tTo - day; // day: reaches the hub after midnight, so the next morning
    const lo = at + BUS_CHANGE_MIN, hi = at + BUS_CHANGE_MAX;
    let k = 0, n = two.length, best = null;
    while (k < n) { const m = (k + n) >> 1; if (two[m].tFrom < lo) k = m + 1; else n = m; }
    for (; k < two.length && two[k].tFrom <= hi; k++) {
      const b = two[k];
      if (b.trip_id !== a.trip_id && (!best || b.tTo + day < best.bArr)) best = { b, bDep: b.tFrom + day, bArr: b.tTo + day, bExact: !!b.exact };
    }
    for (const b of shuttles) {
      const ev = busEvery(b), dep = b.tFrom + Math.max(0, Math.ceil((lo - b.tFrom) / ev.n)) * ev.n;
      if (dep <= Math.min(hi, ev.last, 1439) && (!best || dep + b.tTo - b.tFrom + day < best.bArr)) best = { b, bDep: dep + day, bArr: dep + b.tTo - b.tFrom + day, bExact: false };
    }
    if (best) out.push({ hub, a, ...best });
  }
  return out;
}
// a direct bus (a shuttle at its next turn) that leaves at or after the first bus and arrives by the end of the change
// makes the change pointless: staying on the bus, or waiting for the direct one, is as fast
function busDirectBeats(c, direct) {
  return direct.some(d => {
    if (d.tTo == null) return false;
    const ev = busEvery(d), dep = ev ? d.tFrom + Math.max(0, Math.ceil((c.a.tFrom - d.tFrom) / ev.n)) * ev.n : d.tFrom;
    return dep >= c.a.tFrom && (!ev || dep <= ev.last) && dep + d.tTo - d.tFrom <= c.bArr;
  });
}
// the best few: one per second bus and its arrival (the same pair of buses passes several hubs; a shuttle's turns differ
// in bArr): the first bus that leaves latest (shortest wait), then the longest first ride; earliest arrival first
function busPickChanges(list, direct = []) {
  const by = new Map();
  for (const c of list) {
    if (busDirectBeats(c, direct)) continue;
    const k = `${c.b.trip_id}|${c.bArr}`, o = by.get(k);
    if (!o || c.a.tFrom > o.a.tFrom || (c.a.tFrom === o.a.tFrom && c.a.tTo > o.a.tTo)) by.set(k, c);
  }
  return [...by.values()].sort((x, y) => x.bArr - y.bArr || y.a.tFrom - x.a.tFrom).slice(0, BUS_CHANGE_SHOW);
}
async function busChanges(from, to, direct) {
  const hubs = busHubs(await loadAllBusRoutes(), from, to);
  const legs = await Promise.all(hubs.flatMap(h => [[from, h], [h, to]]).map(async ([a, b]) => {
    const { data, error } = await sb.rpc('st_search', { p_from: a, p_to: b });
    if (error) throw error;
    return busTidy(data || []);
  }));
  return busPickChanges(hubs.flatMap((h, k) => busJoin(legs[2 * k], legs[2 * k + 1], h)), direct);
}
const busTo = d =>S.lang === 'mr' ? `${d}कडे` : `to ${d}`;
const busTypeName = ty => ty ? t('bs.ty.' + ty) : t('bs.ty.st');
// the bus's tag: its MSRTC type, or "Kadamba" (and "Electric") for a Kadamba bus; the type filter chips use the same kinds
const busKind = r => busKtcl(r) ? 'ktcl' : r.bus_type || 'st';
const busTagHTML = r => busKtcl(r) ? `<span class="btag ktcl">${esc(t('bs.ty.ktcl') + (r.bus_type === 'electric' ? ` · ${t('bs.ty.electric')}` : ''))}</span>`
  : `<span class="btag ${BUS_TYPE_CLS[r.bus_type] || 'st'}">${esc(busTypeName(r.bus_type))}</span>`;
const busRowFare = r => r.km && !busKtcl(r) ? busFare(r.km, r.bus_type) : null;
// CC BY 4.0 asks for links to the licence and the source where practicable; with Kadamba's buses inside Goa shown
// (flag 'goa': no Charter checks them) the credit says the Charter check is only for buses that leave Goa
const busKtclCredit = rows => `${t(rows.some(r => (r.flags || []).includes('goa')) ? 'bs.ktclCreditGoa' : 'bs.ktclCredit').replace('CC BY 4.0', '<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>')
  .replace(t('bs.ktclData'), `<a href="https://www.ktclgoa.com/gtfs" target="_blank" rel="noopener">${t('bs.ktclData')}</a>`)} <a href="${BUS_KTCL_BOOK}" target="_blank" rel="noopener">${t('bs.ktclBook')}</a>`;
// Kadamba's buses inside Goa (Phase C, tools/ktcl_import.py goa_trips): flag 'goa' brings the "private buses also run"
// note; a shuttle is one row, flags 'every:N' and 'last:HH:MM' (its first bus is the row's time), never made-up times
const busEvery = r => {
  const f = r.flags || [], n = f.find(x => x.startsWith('every:')), l = f.find(x => x.startsWith('last:'));
  return n && l ? { n: +n.slice(6), last: busMin(l.slice(5)) + (r.at_from || 0) } : null;
};
const busGoaNote = rows => rows.some(r => (r.flags || []).includes('goa')) ? ` ${t('bs.goaNote')}` : '';
function busFlagsHTML(r) {
  const ev = busEvery(r);
  return (r.flags || []).filter(f => ['extra', 'seasonal', 'school', 'check', 'old', 'night', 'approx'].includes(f))
    .map(f => `<span class="btag ${f === 'check' ? 'warn' : 'grey'}">${t('bs.fl.' + f)}</span>`).join('')
    + (ev ? `<span class="btag grey">${t('bs.every', { n: ev.n, a: busHM(r.tFrom), b: busHM(ev.last) })}</span>` : '');
}
function busRowHTML(r, i, now) {
  const gone = ((busEvery(r)?.last ?? r.tFrom) % 1440) < now - 2; // a shuttle is gone after its last bus
  const dest = BUS.byId[r.to_place] ? busName(r.to_place) : r.label;
  const mid = (r.stops || []).slice(1, -1).filter(s => BUS.byId[s]);
  const via = [...mid.filter(s => BUS.byId[s].is_stand), ...mid.filter(s => !BUS.byId[s].is_stand)].slice(0, 2).map(busName);
  const fare = busRowFare(r);
  const mins = r.tTo != null ? r.tTo - r.tFrom : null;
  return `<button type="button" class="brow${gone ? ' gone' : ''}" data-bus="${i}">
    <span class="bt"><b class="tnum">${r.exact ? '' : `<small>${t('bs.about')}</small>`}${busHM(r.tFrom)}</b>${r.tTo != null ? `<small class="tnum">${t('bs.reach')} ${busHM(r.tTo)}</small>` : ''}</span>
    <span class="bm"><b>${esc(busTo(dest))}</b>
      <small>${[r.near || r.board ? busNearText(r) : r.exact ? '' : t('bs.passes'), via.length ? `${t('bs.via')} ${esc(via.join(', '))}` : '', mins ? busDur(mins) : ''].filter(Boolean).join(' · ')}</small>
      <span class="bb">${busTagHTML(r)}${busFlagsHTML(r)}</span></span>
    <span class="bf">${fare ? `<b>≈ ₹${fare}</b>` : ''}${ic('chev')}</span></button>`;
}
function busTypesChips(rows) {
  const n = {};
  rows.forEach(r => { const k = busKind(r); n[k] = (n[k] || 0) + 1; });
  const keys = Object.keys(n);
  if (keys.length < 2) return '';
  return `<div class="filters" role="tablist">${[['', t('bs.all'), rows.length], ...keys.map(k => [k, k === 'ktcl' ? t('bs.ty.ktcl') : busTypeName(k === 'st' ? '' : k), n[k]])]
    .map(([k, l, c]) => `<button type="button" class="chip" data-btype="${k}" aria-pressed="${BUS.type === k}">${esc(l)} ${c}</button>`).join('')}</div>`;
}
function busVisible() { return (BUS.rows || []).filter(r => !BUS.type || busKind(r) === BUS.type); }
// after the direct buses: "Possible change, check times at the stand"; each leg opens its own list of buses
function busChangesHTML() {
  const ch = BUS.changes, [from, to] = BUS.shown;
  if (!ch || !ch.length) return '';
  const about = `<small>${t('bs.about')}</small>`;
  return `<h3 class="bchg-t" style="margin:16px 0 2px">${t('bs.chgT')}</h3><p class="fine">${t('bs.chgNote', { a: BUS_CHANGE_MIN, b: BUS_CHANGE_MAX / 60 })}</p>
    <div class="panel blist bchg">${ch.map(c => `<div class="brow">
      <span class="bt"><b class="tnum">${c.a.exact ? '' : about}${busHM(c.a.tFrom)}</b><small class="tnum">${t('bs.reach')} ${t('bs.about')} ${busHM(c.bArr)}</small></span>
      <span class="bm"><b>${t('bs.chgAt', { p: esc(busName(c.hub)) })}</b>
        <small>${[t('bs.chgLeg1', { p: esc(busName(c.hub)), t: busHM(c.a.tTo) }), t('bs.chgWait', { d: busDur(c.bDep - c.a.tTo) }),
          t('bs.chgLeg2', { t: `${c.bExact ? '' : `${t('bs.about')} `}${busHM(c.bDep)}` }), busDur(c.bArr - c.a.tFrom)].join(' · ')}</small>
        <span class="bb">${[...new Set([busTagHTML(c.a), busTagHTML(c.b)])].join('')}${c.a.run0 != null ? `<span class="btag grey">${t('bs.every', { n: busEvery(c.a).n, a: busHM(c.a.run0), b: busHM(busEvery(c.a).last) })}</span>` : ''}<span class="btag grey">${t('bs.fl.approx')}</span></span>
        <span class="bb"><button type="button" class="btn ghost sm" data-broute="${esc(from)}|${esc(c.hub)}">${esc(busName(from))} → ${esc(busName(c.hub))}</button>
          <button type="button" class="btn ghost sm" data-broute="${esc(c.hub)}|${esc(to)}">${esc(busName(c.hub))} → ${esc(busName(to))}</button></span></span></div>`).join('')}</div>
    ${ch.some(c => busKtclData(c.a) || busKtclData(c.b)) ? `<p class="fine">${busKtclCredit(ch.flatMap(c => [c.a, c.b]))}</p>` : ''}`;
}
function busResultsHTML() {
  const rows = BUS.rows, now = busNow(), [from, to] = BUS.shown; // the pair searched, even while a new name is being typed
  if (!rows.length) {
    // From is a village or "my location" and no bus road passes within BUS_NEAR_KM: the nearest ST stand instead
    const fp = BUS.byId[from], st = fp?.gaon && fp.lat != null ? (BUS.places || []).filter(p => p.is_stand && p.lat != null)
      .map(p => [p, busKm(fp.lat, fp.lng, p.lat, p.lng)]).sort((x, y) => x[1] - y[1])[0] : null;
    return `<div class="empty"><h3>${t(BUS.changes?.length ? 'bs.noDirectT' : 'bs.noneT')}</h3><p>${st ? t('bs.noneNear', { km: busNearKm(fp), p: esc(busName(from)), s: esc(busName(st[0].id)), d: busKmText(st[1]) }) : t(BUS.changes?.length ? 'bs.noDirect' : 'bs.none')}</p>
    <div class="acts" style="justify-content:center">${st ? `<button type="button" class="btn primary" data-broute="${esc(st[0].id)}|${esc(to || '')}">${t('bs.fromStand', { s: esc(busName(st[0].id)) })}</button>`
      : `<button type="button" class="btn ghost" data-broute="${esc(from)}|">${t('bs.allFrom')} ${esc(busName(from))}</button>`}
    <button type="button" class="btn ghost" data-act="bus-missing">${ic('flag')}${t('bs.missingT')}</button></div></div>${busChangesHTML()}`;
  }
  // a shuttle has no single times to count down to: "next bus" names it only when no other bus is left
  const vis = busVisible(), next = vis.filter(r => !busEvery(r) && (r.tFrom % 1440) >= now).slice(0, 3);
  const run = vis.find(r => busEvery(r) && (busEvery(r).last % 1440) >= now);
  return `<div class="bhead"><b>${esc(busName(from))} → ${esc(busName(to))}</b>
      <small>${rows.length} ${t('bs.buses')} · ${t('bs.first')} ${busHM(rows[0].tFrom)}, ${t('bs.last')} ${busHM(rows[rows.length - 1].tFrom)}</small></div>
    ${BUS.near ? `<p class="fine bnearnote">${ic('pin')}<span>${t('bs.nearNote', { p: esc(([from, to].filter(k => BUS.byId[k]?.gaon).length ? [from, to].filter(k => BUS.byId[k]?.gaon) : [from, to]).map(busName).join(t('bs.and'))), km: busNearKm(BUS.byId[from]?.me ? BUS.byId[from] : BUS.byId[to]) })}</span></p>` : ''}
    ${busTypesChips(rows)}
    ${next.length ? `<div class="bnext">${ic('clock')}<span>${t('bs.next')} <b>${busHM(next[0].tFrom)}</b>, ${t('bs.in')} <b>${busDur((next[0].tFrom % 1440) - now)}</b>${next.length > 1 ? `. ${t('bs.then')} ${next.slice(1).map(r => busHM(r.tFrom)).join(', ')}` : ''}.</span></div>` : `<div class="bnext">${ic('clock')}<span>${run ? t('bs.everyNow', { n: busEvery(run).n, b: busHM(busEvery(run).last) }) : t('bs.noMore')}</span></div>`}
    <div class="panel blist">${vis.map(r => busRowHTML(r, BUS.rows.indexOf(r), now)).join('')}</div>
    <p class="fine" style="margin-top:8px">${t('bs.aboutNote')}${vis.some(busKtclData) ? ` ${busKtclCredit(vis)}` : ''}${busGoaNote(vis)}</p>
    ${busChangesHTML()}
    <button type="button" class="btn ghost sm" data-act="bus-missing" style="margin-top:4px">${ic('flag')}${t('bs.missingT')}</button>`;
}
// The stand's official numbers (data/phones.json, made into dist/data/stand-phones.json by tools/bus_pages.py)
const loadBusPhones = () => BUS.phonesP ||= fetch('/data/stand-phones.json').then(x => x.ok ? x.json() : {}).catch(() => ({}))
  .then(j => { BUS.phones = j; drawBusOut(); });
function busPhonesHTML(id) {
  if (!BUS.phones) { loadBusPhones(); return ''; }
  const p = BUS.phones[id]?.[S.lang === 'mr' ? 'mr' : 'en'];
  return p ? `<div class="phones"><h3>${t('bs.phoneT')}</h3><ul>${p.rows.map(([label, number, dial]) => `<li>${esc(label)}: <a href="tel:${esc(dial)}">${esc(number)}</a></li>`).join('')}</ul><p class="fine">${esc(p.src)}</p></div>` : '';
}
function busBoardHTML() {
  const rows = BUS.rows, now = busNow();
  if (!rows.length) return `<div class="empty"><h3>${t('bs.noneT')}</h3><p>${t('bs.noBoard')}</p></div>`;
  const vis = busVisible();
  return `<div class="bhead"><b>${t('bs.allFrom')} ${esc(busName(BUS.shown[0]))}</b><small>${rows.length} ${t('bs.buses')} · ${t('bs.pickTo')}</small></div>
    ${busPhonesHTML(BUS.shown[0])}
    ${busTypesChips(rows)}
    <div class="panel blist">${vis.map(r => busRowHTML(r, BUS.rows.indexOf(r), now)).join('')}</div>
    ${vis.some(busKtclData) ? `<p class="fine" style="margin-top:8px">${busKtclCredit(vis)}${busGoaNote(vis)}</p>` : ''}`;
}

/* ---------- one bus: map, stops, directions, report ---------- */
// The villages a bus's road passes through between two of its stops (owner, 27 Oct 2026: "why not stops"): any
// place on the map within 300 m of the road, with an about time. MSRTC does not list them; ordinary buses stop on
// request, so the list says "on the way".
async function busOnWay(stops) {
  const lines = await loadBusRoads(), out = [], used = new Set(stops.map(s => s.id));
  const cands = [...(BUS.places || []).filter(p => p.lat != null), ...(BUS.gaons || [])];
  stops.forEach((s, i) => {
    const prev = stops[i - 1];
    const ln = i > 0 && s.road && (lines[`${prev.id}|${s.id}`] || (lines[`${s.id}|${prev.id}`] || []).slice().reverse());
    if (ln && ln.length > 1) {
      const la = ln.map(x => x[0]), lo = ln.map(x => x[1]);
      const [a0, a1, o0, o1] = [Math.min(...la) - 0.01, Math.max(...la) + 0.01, Math.min(...lo) - 0.01, Math.max(...lo) + 0.01];
      const mid = [];
      for (const p of cands) {
        if (used.has(p.id) || p.lat < a0 || p.lat > a1 || p.lng < o0 || p.lng > o1) continue;
        const x = busLineDist(p, ln);
        if (x.km <= 0.3 && x.f > 0.02 && x.f < 0.98) mid.push([x.f, p]);
      }
      const taken = [prev, s].map(x => BUS.byId[x.id]).filter(x => x && x.lat != null);
      mid.sort((x, y) => x[0] - y[0]).forEach(([f, p]) => {
        // one village under two spellings (Bhogave / Bhogwe, from two lists): the first only
        if (taken.some(q => busKm(p.lat, p.lng, q.lat, q.lng) < 0.5)) return;
        taken.push(p); used.add(p.id);
        out.push({ id: p.id, m: prev.m != null && s.m != null ? prev.m + (s.m - prev.m) * f : null, road: true, onway: true });
      });
    }
    out.push(s);
  });
  return out;
}
async function busStops(r) {
  if (r.stops && r.stop_mins) return r.stops.map((s, i) => ({ id: s, m: r.stop_mins[i], road: r.road ? r.road[i] : false }));
  if (r.route_id) {
    const { data } = await sb.from('st_routes').select('stops,mins,road').eq('id', r.route_id).maybeSingle();
    if (data) return data.stops.map((s, i) => ({ id: s, m: data.mins[i], road: data.road[i] }));
  }
  return [{ id: r.from_place, m: 0, road: true }, { id: r.to_place, m: null, road: false }];
}
function busDetailHTML(r, stops) {
  const from = stops[0]?.id || r.from_place, fp = BUS.byId[from];
  const dest = BUS.byId[r.to_place] ? busName(r.to_place) : r.label;
  const last = stops[stops.length - 1];
  const km = r.km;
  const fare = busRowFare({ ...r, km });
  const start = r.start_place && r.start_place !== r.from_place ? busName(r.start_place) : '';
  return `<div id="bdetail">
    <h2 style="margin-bottom:2px">${r.exact ? '' : `${t('bs.about')} `}${busHM(r.tFrom)} · ${esc(busName(from))} → ${esc(BUS.board ? dest : busName(last?.id || r.to_place))}</h2>
    <p class="fine" style="margin:0 0 8px">${busTagHTML(r)} ${busFlagsHTML(r)}
      ${t('bs.goesTo')} ${esc(dest)}${start ? ` · ${t('bs.startsAt')} ${esc(start)}` : ''}${r.depot ? ` · ${esc(r.depot)} ${t('bs.depot')}` : ''}${fare ? ` · ≈ ₹${fare}` : ''}</p>
    ${r.near || r.board ? `<p class="bnearnote">${ic('pin')}<span>${busNearText(r)}</span></p>` : ''}
    <div class="confirm">${ic('info')}<span><b>${t('bs.confirmT')}</b> ${t('bs.confirmShort')}</span></div>
    <div class="acts bacts">
      ${fp && fp.lat != null ? `<a class="btn primary" href="${dirLink(fp.lat, fp.lng)}" target="_blank" rel="noopener">${ic('navi')}${t('bs.dir')}</a>` : ''}
      <button type="button" class="btn wa" data-act="bus-share">${ic('share')}${t('bs.share')}</button>
    </div>
    <div id="blive" class="blive-box"></div>
    <div id="bmapwrap">${window.L ? `<div class="lmap tmapbox bmap" id="lmap-bus"></div><p class="fine" style="margin-top:6px">${t('bs.mapNote')}</p>` : ''}</div>
    <div class="tlh"><b>${stops.filter(s => !s.onway).length} ${t('bs.stops')}${stops.some(s => s.onway) ? ` · ${stops.filter(s => s.onway).length} ${t('bs.onWayN')}` : ''}</b>${r.exact ? '' : `<small>${t('bs.estNote')}</small>`}</div>
    <ol class="ttl bttl">${stops.map((s, i) => {
      const p = BUS.byId[s.id], end = i === 0 || i === stops.length - 1;
      const tm = s.m != null ? busHM(r.tFrom + s.m) : '';
      return `<li class="${i === 0 ? 'past here' : end ? 'next end' : 'next'}${p && p.is_stand ? ' stand' : ''}${s.onway ? ' onway' : ''}"><span class="tdot">${i === 0 ? ic('bus') : ''}</span>
        <span>${esc(busName(s.id))}${s.onway ? ` <small>${t('bs.onWay')}</small>` : ''}</span>
        <small class="tnum">${tm ? (i === 0 && r.exact ? `<b>${tm}</b>` : `${i === 0 ? '' : '≈ '}${tm}`) : ''}${p && p.lat != null ? ` <a class="bdir" href="${dirLink(p.lat, p.lng)}" target="_blank" rel="noopener" aria-label="${t('bs.dirTo')} ${esc(busName(s.id))}">${ic('navi')}</a>` : ''}</small></li>`;
    }).join('')}</ol>
    ${busKtclData(r) ? `<p class="fine" style="margin-top:10px">${busKtclCredit([r])}${busGoaNote([r])}</p>` : ''}
    <p class="fine" style="margin-top:10px">${t(busKtclData(r) ? 'bs.ktclSource' : 'bs.source')} ${esc(r.source || '')}${r.updated_by === 'admin' ? ` · ${t('bs.fixed')}` : ''}. ${esc(r.note ? `${t('bs.printed')} “${r.note}”` : '')}</p>
    ${busReportHTML(t('bs.report'))}
  </div>`;
}
// "Report a mistake": a wrong time or route, or a stop that is missing or in the wrong place, with the stand's name and
// its exact spot (the phone's GPS at the stop, or a tap on the map). The admin checks it before the stop is added.
function busReportHTML(title, open) {
  return `<details class="breport"${open ? ' open' : ''}><summary>${ic('flag')}${title}</summary>
    <form id="busreport">
      <div class="bkind" role="radiogroup">
        <label><input type="radio" name="rk" value="mistake" checked> ${t('bs.rkMistake')}</label>
        <label><input type="radio" name="rk" value="stop"> ${t('bs.rkStop')}</label>
      </div>
      <div class="bstopf" hidden>
        <p class="fine">${t('bs.stopHow')}</p>
        <label for="bus-stopname">${t('bs.stopName')}</label>
        <input class="inp" id="bus-stopname" maxlength="80" placeholder="${t('bs.stopNamePh')}" autocomplete="off">
        <div class="lmap bpick" id="lmap-stop"></div>
        <div class="pickrow"><button type="button" class="btn ghost sm" data-act="bus-stophere">${ic('locate')}${t('bs.stopHere')}</button><small id="bus-stopll">${t('bs.stopTap')}</small></div>
      </div>
      <label class="sr" for="bus-rep">${title}</label>
      <textarea class="inp" id="bus-rep" rows="3" maxlength="500" placeholder="${t('bs.repPh')}"></textarea>
      <button type="submit" class="btn ghost">${ic('send')}${t('bs.repSend')}</button></form></details>`;
}
function openBusMissing() {
  BUS.open = null; BUS.pick = null;
  openModal(`<div id="bdetail"><h2 style="margin-bottom:4px">${t('bs.missingT')}</h2><p class="fine">${t('bs.missingSub')}</p>${busReportHTML(t('bs.missingT'), true)}</div>`);
}
function busStopKind(form) {
  const stop = form.querySelector('input[name="rk"]:checked')?.value === 'stop';
  form.querySelector('.bstopf').hidden = !stop;
  if (stop && !LIVE.busstop) drawBusPick();
}
// a small map to mark the stop: around the bus's stops, or the stand searched from
function drawBusPick() {
  const box = document.getElementById('lmap-stop');
  if (!box || !window.L) { box && box.remove(); return; }
  dropLive('busstop');
  const map = newLiveMap('lmap-stop', { dragging: !L.Browser.mobile, tap: false });
  L.tileLayer(TILE_URL, { maxZoom: 19, attribution: TILE_ATTR }).addTo(map);
  const pts = (BUS.open?._stops || [{ id: BUS.shown?.[0] }, { id: BUS.shown?.[1] }]).map(s => BUS.byId[s.id]).filter(p => p && p.lat != null).map(p => [p.lat, p.lng]);
  if (pts.length > 1) map.fitBounds(pts, { padding: [20, 20] }); else map.setView(pts[0] || [16.2, 73.4], pts.length ? 13 : 8);
  map.on('click', e => busSetPick(e.latlng.lat, e.latlng.lng, null));
  LIVE.busstop = { map };
}
function busSetPick(lat, lng, acc) {
  BUS.pick = { lat: +lat.toFixed(6), lng: +lng.toFixed(6), acc: acc != null ? Math.round(acc) : null };
  const L0 = LIVE.busstop;
  if (L0) {
    if (L0.pin) L0.pin.setLatLng([lat, lng]);
    else L0.pin = L.marker([lat, lng], { draggable: true, autoPan: true, icon: L.divIcon({ className: 'ttrain bstopin', html: `<span>${ic('bus')}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] }) }).addTo(L0.map).on('dragend', e => { const p = e.target.getLatLng(); busSetPick(p.lat, p.lng, null); });
    L0.map.setView([lat, lng], Math.max(L0.map.getZoom(), 16));
  }
  const s = document.getElementById('bus-stopll');
  if (s) s.textContent = `${t('bs.stopSet')}: ${BUS.pick.lat.toFixed(5)}, ${BUS.pick.lng.toFixed(5)}${BUS.pick.acc != null ? ` (± ${BUS.pick.acc} m)` : ''}`;
}
function busStopHere(btn) {
  if (!navigator.geolocation) { toast(t('bs.liveNoGps')); return; }
  btn.disabled = true;
  navigator.geolocation.getCurrentPosition(p => { btn.disabled = false; busSetPick(p.coords.latitude, p.coords.longitude, p.coords.accuracy); },
    e => { btn.disabled = false; toast(t(e.code === 1 ? 'Location is blocked for Maharashtra Connect. Allow it in the browser or phone settings.' : 'Your location could not be found. Turn on GPS and try again.')); },
    { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
}
async function openBusTrip(i) {
  const r = BUS.rows && BUS.rows[i];
  if (!r) return;
  BUS.open = r;
  openPage(`<div id="bdetail">${loadingCard()}</div>`, `${busHM(r.tFrom)} ${busName(r.from_place)} → ${busName(r.to_place) || r.label}`);
  const stops = await busOnWay(await busStops(r));
  if (BUS.open !== r) return;
  r._stops = stops;
  const box = document.getElementById('bdetail');
  if (box) { box.outerHTML = busDetailHTML(r, stops); drawBusMap(r, stops).then(() => busLiveDraw(r)); }
}
// main-road lines between neighbouring stops; a bus that skips main-road stops gets their pieces joined ("paths")
const loadBusRoads = () => BUS.roads ||= fetch('/data/st-roads.json').then(x => x.ok ? x.json() : null).then(j => {
  const lines = j ? j.lines : {};
  const piece = (a, b) => lines[`${a}|${b}`] || (lines[`${b}|${a}`] || []).slice().reverse();
  for (const [key, p] of Object.entries(j?.paths || {})) {
    const line = [];
    for (let i = 1; i < p.length; i++) { const part = piece(p[i - 1], p[i]); if (!part.length) { line.length = 0; break; } line.push(...(line.length ? part.slice(1) : part)); }
    if (line.length) lines[key] = line;
  }
  return lines;
}).catch(() => ({}));
async function drawBusMap(r, stops) {
  const box = document.getElementById('lmap-bus');
  if (!box || !window.L) return;
  dropLive('bus');
  const lines = await loadBusRoads();
  if (!document.getElementById('lmap-bus') || BUS.open !== r) return;
  const ll = id => { const p = BUS.byId[id]; return p && p.lat != null ? [p.lat, p.lng] : null; };
  const way = stops.filter(s => s.onway && ll(s.id));
  const pts = stops.filter(s => !s.onway).map(s => ({ ...s, ll: ll(s.id) })).filter(s => s.ll);
  if (pts.length < 2) { document.getElementById('bmapwrap').innerHTML = `<p class="fine">${t('bs.mapNone')}</p>`; return; }
  const map = newLiveMap('lmap-bus', { dragging: !L.Browser.mobile, tap: false });
  L.tileLayer(TILE_URL, { maxZoom: 18, attribution: TILE_ATTR }).addTo(map);
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k];
    const road = b.road && (lines[`${a.id}|${b.id}`] || (lines[`${b.id}|${a.id}`] || []).slice().reverse());
    if (road && road.length) L.polyline(road, { className: 'bline', weight: 5 }).addTo(map);
    else L.polyline([a.ll, b.ll], { className: 'bline off', weight: 4 }).addTo(map);
  }
  pts.forEach((s, k) => {
    const end = k === 0 || k === pts.length - 1, p = BUS.byId[s.id];
    const tm = s.m != null ? busHM(r.tFrom + s.m) : '';
    L.circleMarker(s.ll, { className: `tstop${k === 0 ? ' past' : ''}${end ? ' end' : ''}`, radius: end ? 7 : p && p.is_stand ? 5 : 4, weight: 2, fillOpacity: 1 })
      .bindPopup(`<b>${esc(busName(s.id))}</b><span class="meta">${tm ? (k === 0 && r.exact ? tm : '≈ ' + tm) : ''}</span>
        ${p ? `<div class="acts"><a class="btn ghost sm" href="${dirLink(p.lat, p.lng)}" target="_blank" rel="noopener">${ic('navi')}${t('bs.dir')}</a></div>` : ''}`, { maxWidth: 220 }).addTo(map);
    if (end) L.tooltip({ permanent: true, direction: k === 0 ? 'left' : 'right', className: 'ltip', offset: [k === 0 ? -8 : 8, 0] }).setLatLng(s.ll).setContent(esc(busName(s.id))).addTo(map);
  });
  way.forEach(s => L.circleMarker(ll(s.id), { className: 'tstop via', radius: 3, weight: 1.5, fillOpacity: 1 })
    .bindPopup(`<b>${esc(busName(s.id))}</b><span class="meta">${t('bs.onWay')}${s.m != null ? ` · ≈ ${busHM(r.tFrom + s.m)}` : ''}</span>`, { maxWidth: 220 }).addTo(map));
  map.fitBounds(pts.map(s => s.ll), { padding: [28, 28] });
  LIVE.bus = { map };
  addFullMap('bus'); pageMapFold(document.getElementById('lmap-bus'));
  busMover(r, pts, lines, map);
}
/* ---------- the bus moves on the map by its timetable ----------
   While the trip is running (from its first departure to its last stop) a bus is drawn where the timetable says it
   should be now, and moves along the road every few seconds. This is a guess from the board times, not a live place, so
   it has its own look (teal, dashed ring) and says so. When a passenger shares the real place (green bus), only that one
   shows. */
function busAlong(line, f) {
  const seg = []; let tot = 0;
  for (let i = 1; i < line.length; i++) { const d = Math.hypot(line[i][0] - line[i - 1][0], (line[i][1] - line[i - 1][1]) * Math.cos(line[i][0] * Math.PI / 180)); seg.push(d); tot += d; }
  let want = tot * Math.min(1, Math.max(0, f));
  for (let i = 0; i < seg.length; i++) {
    if (want <= seg[i] || i === seg.length - 1) { const g = seg[i] ? Math.min(1, want / seg[i]) : 0; return [line[i][0] + (line[i + 1][0] - line[i][0]) * g, line[i][1] + (line[i + 1][1] - line[i][1]) * g]; }
    want -= seg[i];
  }
  return line[0];
}
function busEstPos(r, pts, lines) {
  const now = busNow() + new Date().getUTCSeconds() / 60;
  let d = now - (r.tFrom % 1440);
  if (d < -720) d += 1440; else if (d > 720) d -= 1440;
  const ks = pts.map((s, i) => ({ s, m: i === 0 ? 0 : s.m })).filter(k => k.m != null);
  if (ks.length < 2 || d < 0 || d > ks[ks.length - 1].m) return null;
  for (let i = 1; i < ks.length; i++) {
    if (d > ks[i].m) continue;
    const a = ks[i - 1].s, b = ks[i].s, span = ks[i].m - ks[i - 1].m, f = span > 0 ? (d - ks[i - 1].m) / span : 1;
    const road = b.road && (lines[`${a.id}|${b.id}`] || (lines[`${b.id}|${a.id}`] || []).slice().reverse());
    return busAlong(road && road.length > 1 ? road : [a.ll, b.ll], f);
  }
  return null;
}
function busMover(r, pts, lines, map) {
  const st = LIVE.bus; if (!st) return;
  const glide = on => { const e = st.est && st.est.getElement && st.est.getElement(); if (e) e.classList.toggle('moving', on); };
  map.on('zoomstart', () => glide(false));
  map.on('zoomend', () => setTimeout(() => glide(true), 350));
  const tick = () => {
    if (BUS.open !== r) return;
    if (st.liveDot) { if (st.est) { st.est.remove(); st.est = null; } return; } // the real place is shared: show that
    const ll = busEstPos(r, pts, lines);
    if (!ll) { if (st.est) { st.est.remove(); st.est = null; } return; }
    if (st.est) { st.est.setLatLng(ll); return; }
    st.est = L.marker(ll, { icon: L.divIcon({ className: 'ttrain best', html: `<span>${ic('bus')}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] }), zIndexOffset: 900, keyboard: false })
      .bindTooltip(t('bs.estMap')).addTo(map);
    setTimeout(() => glide(true), 400);
  };
  tick();
  const timer = setInterval(() => { if (!document.hidden) tick(); }, 4000);
  map.on('unload', () => clearInterval(timer));
}
async function sendBusReport(form) {
  const r = BUS.open, ta = form.querySelector('textarea'), msg = (ta.value || '').trim();
  const stop = form.querySelector('input[name="rk"]:checked')?.value === 'stop';
  const name = stop ? (document.getElementById('bus-stopname')?.value || '').trim() : '';
  if (stop && (name.length < 2 || !BUS.pick)) { toast(t('bs.stopNeed')); return; }
  if (!stop && msg.length < 3) { ta.focus(); return; }
  const btn = form.querySelector('button[type="submit"]'); btn.disabled = true;
  const what = r ? `${busHM(r.tFrom || 0)} ${busName(r.from_place)} → ${r.label || busName(r.to_place)}` : `${busName(BUS.shown?.[0])} → ${busName(BUS.shown?.[1])}`;
  const p = BUS.pick;
  const row = { trip_id: r ? busTripId(r) : null, from_place: BUS.shown?.[0] || r?.from_place || null, to_place: BUS.shown?.[1] || r?.to_place || null,
    message: `${what}: ${stop ? `${t('bs.stopName')}: ${name} (${p.lat}, ${p.lng}${p.acc != null ? ` ± ${p.acc} m` : ''}). ` : ''}${msg}`.slice(0, 600), user_id: S.user?.id || null };
  let { error } = await sb.from('st_reports').insert(stop ? { ...row, kind: 'stop', stop_name: name.slice(0, 80), lat: p.lat, lng: p.lng, acc: p.acc } : row);
  if (error && stop && /column|schema/i.test(`${error.code} ${error.message}`)) ({ error } = await sb.from('st_reports').insert(row)); // the stop is in the message too
  btn.disabled = false;
  if (error) { toast(t('bs.repErr')); return; }
  dropLive('busstop'); BUS.pick = null;
  form.closest('details').innerHTML = `<p class="fine">${ic('check')} ${t(stop ? 'bs.repOkStop' : 'bs.repOk')}</p>`;
}

/* ---------- "I'm on this bus" (owner, 27 Oct 2026): a passenger's phone shares where the bus is ----------
   Logged-in passengers only (keeps fake places away); nobody sees who shares. While sharing, the phone sends its place
   every 15 seconds and keeps the screen on; it stops at the last stop, on "Stop sharing", or after 4 hours (migration 0042).
   Everyone sees the bus on the map and a "Live" tag in the list (st_live_get, places from the last 3 minutes). */
const busTripId = r => r.trip_id ?? r.id;
async function busLiveGet(ids) {
  ids = [...new Set(ids.filter(Boolean))].slice(0, 400);
  if (BUS.liveOff || !sb || !ids.length) return {};
  const { data, error } = await sb.rpc('st_live_get', { p_trips: ids });
  if (error) { if (/PGRST202|function/i.test(`${error.code} ${error.message}`)) BUS.liveOff = true; return {}; }
  return Object.fromEntries((data || []).map(x => [x.trip_id, x]));
}
const busAgo = at => { const m = Math.max(0, Math.round((Date.now() - new Date(at)) / 60e3)); return m ? t('bs.ago', { m }) : t('bs.agoNow'); };
// the "Live" tag on the rows of the list
async function busLiveMark() {
  if (!BUS.rows || BUS.liveOff) return;
  const live = await busLiveGet(busVisible().map(busTripId));
  document.querySelectorAll('#busout .brow[data-bus]').forEach(b => {
    const r = BUS.rows[+b.dataset.bus], on = r && live[busTripId(r)];
    b.querySelector('.btag.live')?.remove();
    if (on) b.querySelector('.bb')?.insertAdjacentHTML('afterbegin', `<span class="btag live">● ${t('bs.liveNow')}</span>`);
  });
}
setInterval(() => { if (S.view?.name === 'bus' && !document.hidden) busLiveMark(); }, 60e3);
// can this passenger be on this bus now? from 30 minutes before it reaches the stop until an hour after its last stop
function busCanShare(r) {
  const st = r._stops || [], last = st[st.length - 1];
  const dur = last && last.m != null ? last.m : 180;
  let d = busNow() - (r.tFrom % 1440);
  if (d < -720) d += 1440; else if (d > 720) d -= 1440;
  return d >= -30 && d <= dur + 60;
}
function busLiveHTML(r, live) {
  if (BUS.liveOff) return '';
  const mine = BUS.share && BUS.share.trip === busTripId(r);
  const seen = live ? `<p class="blive-on"><span class="dot"></span><b>${t('bs.liveNow')}</b> ${t('bs.liveSeen', { n: live.riders, ago: busAgo(live.at) })}</p>` : '';
  if (mine) return `${seen}<div class="bshare-in"><span>${ic('check')} ${t('bs.liveYou')}</span><button type="button" class="btn ghost sm" data-act="bus-livestop">${t('bs.liveStop')}</button></div>`;
  if (!busCanShare(r)) return `${seen}<p class="fine">${t('bs.liveLater')}</p>`;
  return `${seen}<div class="bshare-in"><button type="button" class="btn ghost" data-act="bus-live">${ic('locate')}${t('bs.liveBtn')}</button><small>${t('bs.liveWhy')}</small></div>`;
}
async function busLiveDraw(r) {
  if (BUS.liveOff || BUS.open !== r) return;
  const live = (await busLiveGet([busTripId(r)]))[busTripId(r)];
  if (BUS.open !== r) return;
  const box = document.getElementById('blive');
  if (box) box.innerHTML = busLiveHTML(r, live);
  const m = LIVE.bus;
  if (m && m.map) {
    if (live) {
      const ll = [live.lat, live.lng], tip = `${t('bs.liveMap')} · ${busAgo(live.at)}`;
      if (m.liveDot) m.liveDot.setLatLng(ll).setTooltipContent(tip);
      else {
        m.liveDot = L.marker(ll, { icon: L.divIcon({ className: 'ttrain blive', html: `<span>${ic('bus')}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] }), zIndexOffset: 1000 })
          .bindTooltip(tip).addTo(m.map);
        // each new place from the passenger's phone glides there (css .ttrain.moving) instead of jumping
        const glide = on => { const e = m.liveDot && m.liveDot.getElement && m.liveDot.getElement(); if (e) e.classList.toggle('moving', on); };
        setTimeout(() => glide(true), 400);
        m.map.on('zoomstart', () => glide(false)); m.map.on('zoomend', () => setTimeout(() => glide(true), 350));
      }
    } else if (m.liveDot) { m.liveDot.remove(); m.liveDot = null; }
  }
  clearTimeout(BUS.liveT);
  BUS.liveT = setTimeout(() => { if (document.getElementById('blive')) busLiveDraw(r); }, 20e3);
}
function busShareStart(r) {
  if (!S.user) { toast(t('bs.liveLogin')); openAuth(); return; }
  if (!navigator.geolocation) { toast(t('bs.liveNoGps')); return; }
  const btn = document.querySelector('[data-act="bus-live"]'); if (btn) btn.disabled = true;
  navigator.geolocation.getCurrentPosition(async p => {
    const c = p.coords, pts = (r._stops || []).map(s => BUS.byId[s.id]).filter(x => x && x.lat != null);
    if (pts.length && Math.min(...pts.map(x => busKm(c.latitude, c.longitude, x.lat, x.lng))) > 15) { if (btn) btn.disabled = false; toast(t('bs.liveFar')); return; }
    const { data, error } = await sb.rpc('st_live_start', { p_trip: busTripId(r), p_lat: c.latitude, p_lng: c.longitude, p_acc: c.accuracy });
    if (btn) btn.disabled = false;
    if (error) { toast(/log in/i.test(error.message) ? t('bs.liveLogin') : /many/i.test(error.message) ? error.message : t('bs.liveErr')); return; }
    const end = pts[pts.length - 1];
    BUS.share = { id: data, trip: busTripId(r), r, pos: p, end, endName: end ? busName((r._stops || []).slice(-1)[0].id) : '' };
    BUS.share.watch = navigator.geolocation.watchPosition(q => {
      if (!BUS.share) return;
      BUS.share.pos = q;
      if (end && busKm(q.coords.latitude, q.coords.longitude, end.lat, end.lng) < 0.3) busShareStop(t('bs.liveReached', { p: BUS.share.endName }));
    }, () => {}, { enableHighAccuracy: true, maximumAge: 5000 });
    BUS.share.timer = setInterval(busSharePing, 15e3);
    busWakeLock();
    busShareBar();
    if (BUS.open === r) busLiveDraw(r);
  }, e => {
    if (btn) btn.disabled = false;
    toast(t(e.code === 1 ? 'Location is blocked for Maharashtra Connect. Allow it in the browser or phone settings.' : 'Your location could not be found. Turn on GPS and try again.'));
  }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
}
const busKm = (a, b, c, d) => 111.32 * Math.hypot(c - a, (d - b) * Math.cos((a + c) / 2 * Math.PI / 180));
async function busSharePing() {
  const s = BUS.share; if (!s || !s.pos) return;
  const c = s.pos.coords;
  const { data, error } = await sb.rpc('st_live_ping', { p_id: s.id, p_lat: c.latitude, p_lng: c.longitude, p_acc: c.accuracy, p_speed: c.speed });
  if (!error && data === false && BUS.share === s) busShareStop(t('bs.liveEnded'));
}
// keep the screen on while sharing (a phone with its screen off stops sending its place)
async function busWakeLock() {
  const s = BUS.share; if (!s || !navigator.wakeLock || document.hidden) return;
  try { s.lock = await navigator.wakeLock.request('screen'); } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && BUS.share) { busWakeLock(); busSharePing(); } });
function busShareStop(msg) {
  const s = BUS.share; if (!s) return;
  BUS.share = null;
  clearInterval(s.timer); navigator.geolocation.clearWatch(s.watch);
  try { s.lock?.release(); } catch (e) {}
  sb.rpc('st_live_stop', { p_id: s.id }).then(() => {}, () => {});
  busShareBar();
  if (msg) toast(msg);
  if (BUS.open && document.getElementById('blive')) busLiveDraw(BUS.open);
}
// a bar at the bottom of every page while sharing, with Stop
function busShareBar() {
  let bar = document.getElementById('busshare');
  if (!BUS.share) { bar?.remove(); return; }
  if (!bar) { bar = document.createElement('div'); bar.id = 'busshare'; bar.className = 'bsharebar'; document.body.appendChild(bar); }
  bar.innerHTML = `<span class="dot"></span><span>${t('bs.liveBar')}${BUS.share.endName ? ` · ${esc(busTo(BUS.share.endName))}` : ''}</span><button type="button" class="btn sm" data-act="bus-livestop">${t('bs.liveStop')}</button>`;
}
function shareBus() {
  const r = BUS.open; if (!r) return;
  const link = `${location.origin}/bus?from=${encodeURIComponent(BUS.from || r.from_place)}${BUS.to ? `&to=${encodeURIComponent(BUS.to)}` : ''}`;
  const text = `${t('bs.shareText')} ${busHM(r.tFrom)} ${busName(r.from_place)} → ${r.label || busName(r.to_place)} (${busKtcl(r) ? t('bs.ty.ktcl') : busTypeName(r.bus_type)}). ${t('bs.confirmShort')}${busKtclData(r) ? ` ${t('bs.ktclShare')}` : ''} ${link}`;
  if (navigator.share) navigator.share({ text }).catch(() => {});
  else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}

document.addEventListener('click', e => {
  const pick = e.target.closest('[data-bpick]');
  if (pick) {
    const [k, id] = pick.dataset.bpick.split('|');
    if (id === BUS_ME) { busPickMe(pick); return; }
    BUS[k] = id; BUS[k + 'Q'] = '';
    const inp = document.getElementById('bus-' + k); if (inp) inp.value = busName(id);
    busHideSug(k);
    if (k === 'to') busPickTyped(); // "kudal" typed in From and not picked: take its best match
    if (k === 'from' && !BUS.to) document.getElementById('bus-to')?.focus();
    else if (BUS.from) busSearch();
    return;
  }
  const rt = e.target.closest('[data-broute]');
  if (rt) { const [a, b] = rt.dataset.broute.split('|'); BUS.from = a; BUS.to = b || ''; BUS.fromQ = BUS.toQ = ''; drawBusAll(); busSearch(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const row = e.target.closest('[data-bus]');
  if (row) { openBusTrip(+row.dataset.bus); return; }
  const ty = e.target.closest('[data-btype]');
  if (ty) { BUS.type = ty.dataset.btype; drawBusOut(); return; }
  const act = e.target.closest('[data-act^="bus-"]');
  if (!act) return;
  switch (act.dataset.act) {
    case 'bus-share': shareBus(); return;
    case 'bus-missing': openBusMissing(); return;
    case 'bus-stophere': busStopHere(act); return;
    case 'bus-live': if (BUS.open) busShareStart(BUS.open); return;
    case 'bus-livestop': busShareStop(t('bs.liveEnded')); return;
    case 'bus-swap': break;
    default: return;
  }
  [BUS.from, BUS.to] = [BUS.to, BUS.from]; [BUS.fromQ, BUS.toQ] = [BUS.toQ, BUS.fromQ];
  drawBusAll(); if (BUS.from) busSearch();
});
document.addEventListener('submit', e => {
  if (e.target.id === 'busform') { e.preventDefault(); ['from', 'to'].forEach(busHideSug); busPickTyped(); busSearch(); return; }
  if (e.target.id === 'busreport') { e.preventDefault(); sendBusReport(e.target); }
});
document.addEventListener('change', e => { if (e.target.name === 'rk' && e.target.closest('#busreport')) busStopKind(e.target.closest('form')); });

const BUS_T = {
  en: { 'bs.nav': 'ST Bus', 'bs.title': 'ST bus times', 'bs.sub': 'MSRTC buses between any two stands in Maharashtra, and to and from Goa, Mumbai, Pune and Kolhapur, with Kadamba buses between Goa and Maharashtra, Kolhapur, Belagavi and Karwar, and between the main stands in Goa. Tap a bus for its stops and map.',
    'bs.from': 'From', 'bs.to': 'To', 'bs.fromPh': 'Stand or village, e.g. Ratnagiri', 'bs.toPh': 'e.g. Chiplun (empty: all buses)', 'bs.swap': 'Swap From and To', 'bs.find': 'Find buses',
    'bs.confirmT': 'Route or times may be different.', 'bs.confirm': 'Kindly confirm at the ST stand or depot before you travel. These are MSRTC timetable boards of June 2025, checked against the MSRTC website in October 2026.',
    'bs.confirmShort': 'Kindly confirm at the ST stand before you travel.',
    'bs.bookT': 'Book a seat', 'bs.book': 'Seats on long-distance buses are booked on the MSRTC website or at the stand. Maharashtra Connect does not sell tickets.',
    'bs.aboutT': 'About these times', 'bs.aboutTxt': 'The stops of a bus are the ones the MSRTC website lists for it, and its time at the stand where it starts is the MSRTC time. For a bus passing your stop, the time is about, worked out from the road distance. Fares are a rough guide.',
    'bs.loadErr': 'Bus times could not load. Check your internet and try again.', 'bs.loading': 'Loading places…', 'bs.noPlace': 'No stand or village with that name. Try another spelling.',
    'bs.stand': 'ST stand', 'bs.recent': 'Your recent searches', 'bs.popular': 'Popular routes', 'bs.onlyFrom': 'Leave "To" empty to see every bus leaving a stand.',
    'bs.pickFrom': 'Pick where you start from', 'bs.pickTo': 'pick "To" to see only one place', 'bs.buses': 'buses', 'bs.first': 'first', 'bs.last': 'last',
    'bs.next': 'Next bus', 'bs.in': 'in', 'bs.then': 'Then', 'bs.noMore': 'No more buses today on this list. The first one tomorrow is at the top.',
    'bs.noneT': 'No bus found', 'bs.none': 'No direct bus is listed between these two places. Try the nearest big stand, or see every bus from your stand.',
    'bs.noBoard': 'MSRTC prints no board for this place. Try the nearest ST stand.', 'bs.allFrom': 'All buses from', 'bs.all': 'All',
    'bs.about': 'about', 'bs.reach': 'reaches', 'bs.toW': 'to', 'bs.via': 'via', 'bs.passes': 'passes here', 'bs.h': 'h', 'bs.m': 'min',
    'bs.aboutNote': 'Times marked "about" are for buses that start before your stop; they are worked out from the road distance.',
    'bs.ty.st': 'ST bus', 'bs.ty.ordinary': 'Lalpari', 'bs.ty.hirkani': 'Hirkani', 'bs.ty.shivshahi': 'Shivshahi AC', 'bs.ty.shivneri': 'Shivneri', 'bs.ty.e-shivai': 'e-Shivai', 'bs.ty.sleeper': 'Sleeper', 'bs.ty.ktcl': 'Kadamba', 'bs.ty.electric': 'Electric',
    'bs.fl.extra': 'Extra', 'bs.fl.seasonal': 'Seasonal', 'bs.fl.school': 'School days', 'bs.fl.check': 'Check this time', 'bs.fl.old': 'Old board', 'bs.fl.night': 'Night halt', 'bs.fl.approx': 'approx. times',
    'bs.goesTo': 'Goes to', 'bs.startsAt': 'starts at', 'bs.depot': 'depot', 'bs.phoneT': 'Phone / enquiry', 'bs.dir': 'Directions to the stand', 'bs.dirTo': 'Directions to', 'bs.share': 'Share',
    'bs.nextBus': 'Next bus {t}', 'bs.nextTomorrow': 'First bus tomorrow {t}',
    'bs.estMap': 'Where the bus should be now by its timetable (not live)', 'bs.mapNote': 'The line follows the main roads; a dashed line is a village road, drawn straight. While the bus is on its way, the teal bus moves by the timetable, not live; a green bus is shared by a passenger.', 'bs.mapNone': 'The map is not available for this bus.',
    'bs.stops': 'stops', 'bs.estNote': 'about times', 'bs.source': 'From the MSRTC timetable:', 'bs.ktclSource': 'From the Kadamba timetable:',
    'bs.ktclCredit': 'Kadamba bus times: Kadamba Transport Corporation Limited open data (CC BY 4.0), Jan 2025, checked with its Citizen Charter of Jan 2026. Times past the first stop are approx.',
    'bs.ktclCreditGoa': 'Kadamba bus times: Kadamba Transport Corporation Limited open data (CC BY 4.0), Jan 2025. Only buses that leave Goa are checked with its Citizen Charter of Jan 2026. Times past the first stop are approx.', 'bs.ktclBook': 'Book on the Kadamba website', 'bs.ktclData': 'open data',
    'bs.ktclShare': 'Times: Kadamba Transport Corporation Limited open data, CC BY 4.0.',
    'bs.goaNote': 'Buses inside Goa: Kadamba buses only, approx. times. Many private buses also run; times may differ, check at the stand.',
    'bs.every': 'every {n} min, first bus {a}, last bus {b}', 'bs.everyNow': 'A Kadamba bus about every {n} min, last bus {b}.', 'bs.fixed': 'corrected by Maharashtra Connect', 'bs.printed': 'Printed with it:',
    'bs.report': 'Report a mistake in this bus', 'bs.repPh': 'What is different? e.g. "This bus now leaves at 7:15" or "It does not stop at Sangameshwar".',
    'bs.repSend': 'Send', 'bs.repOk': 'Thank you. Maharashtra Connect will check it and correct the timetable.', 'bs.repErr': 'Could not send. Please try again.',
    'bs.shareText': 'ST bus:',
    'bs.rkMistake': 'The time or route is wrong', 'bs.rkStop': 'A stop is missing or in the wrong place',
    'bs.stopHow': 'Give the stop\'s name as people call it, and its exact spot: stand at the stop and press "I am at the stop", or tap the map. Maharashtra Connect will check it, and the stop is added once it is confirmed.',
    'bs.stopName': 'Stop or stand name', 'bs.stopNamePh': 'e.g. Mhapan Vitthal Mandir', 'bs.stopHere': 'I am at the stop',
    'bs.stopTap': 'Or tap the map where the stop is.', 'bs.stopSet': 'Spot marked', 'bs.stopNeed': 'Give the stop\'s name and mark its spot on the map.',
    'bs.repOkStop': 'Thank you. Maharashtra Connect will check this stop and add it once it is confirmed.',
    'bs.missingT': 'Is a bus or stop missing? Tell us', 'bs.missingSub': 'Tell us which bus is missing (its time, from and to), or which stop. Maharashtra Connect will check it with MSRTC and add it.',
    'bs.liveBtn': "I'm on this bus", 'bs.liveWhy': 'Share where the bus is, so people waiting at the stops can see it. Your name is not shown. Keep this page open; sharing stops by itself at the last stop or after 4 hours.',
    'bs.liveLater': 'When you are on this bus, you can share where it is from here, so people waiting can see it.',
    'bs.liveNow': 'Live', 'bs.liveSeen': '{n} passenger(s) on this bus share where it is · {ago}', 'bs.ago': '{m} min ago', 'bs.agoNow': 'just now',
    'bs.liveYou': 'You are sharing where this bus is. Thank you!', 'bs.liveStop': 'Stop sharing', 'bs.liveBar': 'Sharing where your bus is',
    'bs.liveLogin': 'Please log in to share the bus. This keeps fake places away.', 'bs.liveNoGps': 'Location is not available on this phone.',
    'bs.liveEnded': 'Sharing has stopped. Thank you for helping!', 'bs.liveReached': 'You reached {p}. Sharing has stopped. Thank you!',
    'bs.liveErr': 'Could not start sharing. Please try again.', 'bs.liveMap': 'The bus now (shared by a passenger)',
    'bs.liveFar': 'You are far from this bus\'s stops. Share only when you are on the bus.',
    'bs.village': 'village on the map', 'bs.nearRoad': 'its road passes {d} from {p}', 'bs.nearStop': 'get down at {s}, {d} from {p}',
    'bs.nearNote': 'Found on the map: these buses pass within {km} km of {p} on the main road, or stop near it. Ask the conductor where to get on and where to get down.',
    'bs.and': ' and ', 'bs.onRoad': 'get on where its road passes {d} from {p}', 'bs.onStop': 'get on at {s}, {d} from {p}', 'bs.me': 'My location', 'bs.noneNear': 'No bus road passes within {km} km of {p}. The nearest ST stand is {s}, {d} away.', 'bs.fromStand': 'Buses from {s}', 'bs.onWay': 'on the way', 'bs.onWayN': 'villages on the way', 'bs.onP': 'get on at {p}', 'bs.passP': 'passes {p}',
    'bs.meSub': 'buses passing near you',
    'bs.noDirectT': 'No direct bus', 'bs.noDirect': 'You can go with one change of bus, below.', 'bs.chgT': 'Possible change, check times at the stand', 'bs.chgAt': 'Change at {p}',
    'bs.chgNote': 'One change of bus: a wait of {a} min to {b} h, the same day. The time a bus reaches the change stand is worked out from the road distance; a late bus can miss the next one.',
    'bs.chgLeg1': 'reach {p} about {t}', 'bs.chgWait': 'wait {d}', 'bs.chgLeg2': 'next bus {t}' },
  mr: { 'bs.nav': 'एसटी बस', 'bs.title': 'एसटी बसच्या वेळा', 'bs.sub': 'महाराष्ट्रातील कोणत्याही दोन स्थानकांमधील, तसेच गोवा, मुंबई, पुणे व कोल्हापूरकडे जाणाऱ्या-येणाऱ्या एसटी बस, आणि गोवा ते महाराष्ट्र, कोल्हापूर, बेळगाव व कारवार, तसेच गोव्यातील मुख्य स्थानकांमधील कदंबा बस. थांबे व नकाशा पाहण्यासाठी बसवर टॅप करा.',
    'bs.from': 'कुठून', 'bs.to': 'कुठे', 'bs.fromPh': 'स्थानक किंवा गाव, उदा. रत्नागिरी', 'bs.toPh': 'उदा. चिपळूण (रिकामे: सर्व बस)', 'bs.swap': 'कुठून आणि कुठे अदलाबदल करा', 'bs.find': 'बस शोधा',
    'bs.confirmT': 'मार्ग किंवा वेळ वेगळी असू शकते.', 'bs.confirm': 'प्रवासापूर्वी कृपया एसटी स्थानक किंवा आगारात खात्री करा. ही एसटीची जून २०२५ ची वेळापत्रके आहेत, ऑक्टोबर २०२६ मध्ये एसटीच्या संकेतस्थळावरून तपासलेली.',
    'bs.confirmShort': 'प्रवासापूर्वी कृपया एसटी स्थानकावर खात्री करा.',
    'bs.bookT': 'आसन आरक्षण', 'bs.book': 'लांब पल्ल्याच्या बसचे आरक्षण एसटीच्या संकेतस्थळावर किंवा स्थानकावर होते. महाराष्ट्र कनेक्ट तिकीट विकत नाही.',
    'bs.aboutT': 'या वेळांबद्दल', 'bs.aboutTxt': 'बसचे थांबे एसटीच्या संकेतस्थळावर दिलेले आहेत. बस सुटते त्या स्थानकाची वेळ एसटीची आहे; तुमच्या थांब्यावरून जाणाऱ्या बसची वेळ रस्त्याच्या अंतरावरून काढलेली अंदाजे वेळ आहे. भाडे अंदाजे आहे.',
    'bs.loadErr': 'बसच्या वेळा उघडल्या नाहीत. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.', 'bs.loading': 'ठिकाणे उघडत आहेत…', 'bs.noPlace': 'या नावाचे स्थानक किंवा गाव नाही. दुसरे स्पेलिंग वापरून पहा.',
    'bs.stand': 'एसटी स्थानक', 'bs.recent': 'तुमचे अलीकडील शोध', 'bs.popular': 'लोकप्रिय मार्ग', 'bs.onlyFrom': 'स्थानकातून सुटणाऱ्या सर्व बस पाहण्यासाठी "कुठे" रिकामे ठेवा.',
    'bs.pickFrom': 'कुठून निघणार ते निवडा', 'bs.pickTo': 'एकाच ठिकाणासाठी "कुठे" निवडा', 'bs.buses': 'बस', 'bs.first': 'पहिली', 'bs.last': 'शेवटची',
    'bs.next': 'पुढची बस', 'bs.in': 'आणखी', 'bs.then': 'नंतर', 'bs.noMore': 'आज या यादीत आणखी बस नाही. उद्याची पहिली बस वर आहे.',
    'bs.noneT': 'बस सापडली नाही', 'bs.none': 'या दोन ठिकाणांमध्ये थेट बस दिसत नाही. जवळचे मोठे स्थानक निवडा, किंवा तुमच्या स्थानकातून सुटणाऱ्या सर्व बस पहा.',
    'bs.noBoard': 'या ठिकाणाचा एसटी फलक नाही. जवळचे एसटी स्थानक निवडा.', 'bs.allFrom': 'येथून सुटणाऱ्या सर्व बस:', 'bs.all': 'सर्व',
    'bs.about': 'सुमारे', 'bs.reach': 'पोहोच', 'bs.toW': 'ला', 'bs.via': 'मार्गे', 'bs.passes': 'येथून जाते', 'bs.h': 'तास', 'bs.m': 'मि.',
    'bs.aboutNote': '"सुमारे" लिहिलेल्या वेळा तुमच्या थांब्याआधी सुटणाऱ्या बसच्या आहेत; त्या रस्त्याच्या अंतरावरून काढल्या आहेत.',
    'bs.ty.st': 'एसटी बस', 'bs.ty.ordinary': 'लालपरी', 'bs.ty.hirkani': 'हिरकणी', 'bs.ty.shivshahi': 'शिवशाही एसी', 'bs.ty.shivneri': 'शिवनेरी', 'bs.ty.e-shivai': 'ई-शिवाई', 'bs.ty.sleeper': 'शयनयान', 'bs.ty.ktcl': 'कदंबा', 'bs.ty.electric': 'इलेक्ट्रिक',
    'bs.fl.extra': 'जादा', 'bs.fl.seasonal': 'हंगामी', 'bs.fl.school': 'शाळेच्या दिवशी', 'bs.fl.check': 'वेळ तपासा', 'bs.fl.old': 'जुना फलक', 'bs.fl.night': 'मुक्काम', 'bs.fl.approx': 'अंदाजे वेळा',
    'bs.goesTo': 'जाते:', 'bs.startsAt': 'सुटते:', 'bs.depot': 'आगार', 'bs.phoneT': 'फोन / चौकशी', 'bs.dir': 'स्थानकाकडे दिशा', 'bs.dirTo': 'दिशा:', 'bs.share': 'शेअर करा',
    'bs.nextBus': 'पुढची बस {t}', 'bs.nextTomorrow': 'उद्याची पहिली बस {t}',
    'bs.estMap': 'वेळापत्रकानुसार बस आत्ता इथे असायला हवी (थेट नाही)', 'bs.mapNote': 'रेषा मुख्य रस्त्यांवरून जाते; तुटक रेषा गावाचा रस्ता आहे, सरळ दाखवला आहे. बस प्रवासात असताना निळसर बस वेळापत्रकानुसार पुढे सरकते, थेट नाही; हिरवी बस प्रवाशाने शेअर केलेली असते.', 'bs.mapNone': 'या बसचा नकाशा उपलब्ध नाही.',
    'bs.stops': 'थांबे', 'bs.estNote': 'अंदाजे वेळा', 'bs.source': 'एसटीच्या वेळापत्रकातून:', 'bs.ktclSource': 'कदंबाच्या वेळापत्रकातून:',
    'bs.ktclCredit': 'कदंबा बसच्या वेळा: कदंबा ट्रान्सपोर्ट कॉर्पोरेशन लिमिटेडचा खुला डेटा (CC BY 4.0), जानेवारी २०२५, त्यांच्या जानेवारी २०२६ च्या नागरिक सनदेशी तपासलेला. पहिल्या थांब्यानंतरच्या वेळा अंदाजे आहेत.',
    'bs.ktclCreditGoa': 'कदंबा बसच्या वेळा: कदंबा ट्रान्सपोर्ट कॉर्पोरेशन लिमिटेडचा खुला डेटा (CC BY 4.0), जानेवारी २०२५. फक्त गोव्याबाहेर जाणाऱ्या बस त्यांच्या जानेवारी २०२६ च्या नागरिक सनदेशी तपासलेल्या आहेत. पहिल्या थांब्यानंतरच्या वेळा अंदाजे आहेत.', 'bs.ktclBook': 'कदंबाच्या संकेतस्थळावर आरक्षण करा', 'bs.ktclData': 'खुला डेटा',
    'bs.ktclShare': 'वेळा: कदंबा ट्रान्सपोर्ट कॉर्पोरेशन लिमिटेडचा खुला डेटा, CC BY 4.0.',
    'bs.goaNote': 'गोव्यातील बस: फक्त कदंबा बस, अंदाजे वेळा. अनेक खासगी बसही धावतात; वेळा वेगळ्या असू शकतात, स्थानकावर खात्री करा.',
    'bs.every': 'दर {n} मिनिटांनी, पहिली बस {a}, शेवटची बस {b}', 'bs.everyNow': 'कदंबा बस सुमारे दर {n} मिनिटांनी, शेवटची बस {b}.', 'bs.fixed': 'महाराष्ट्र कनेक्टने दुरुस्त केले', 'bs.printed': 'सोबत छापलेले:',
    'bs.report': 'या बसमधील चूक कळवा', 'bs.repPh': 'काय वेगळे आहे? उदा. "ही बस आता ७:१५ ला सुटते" किंवा "संगमेश्वरला थांबत नाही".',
    'bs.repSend': 'पाठवा', 'bs.repOk': 'धन्यवाद. महाराष्ट्र कनेक्ट तपासून वेळापत्रक दुरुस्त करेल.', 'bs.repErr': 'पाठवता आले नाही. पुन्हा प्रयत्न करा.',
    'bs.shareText': 'एसटी बस:',
    'bs.rkMistake': 'वेळ किंवा मार्ग चुकीचा आहे', 'bs.rkStop': 'थांबा यादीत नाही किंवा चुकीच्या जागी आहे',
    'bs.stopHow': 'लोक म्हणतात ते थांब्याचे नाव आणि त्याची नेमकी जागा द्या: थांब्यावर उभे राहून "मी थांब्यावर आहे" दाबा, किंवा नकाशावर टॅप करा. महाराष्ट्र कनेक्ट तपासेल आणि खात्री झाल्यावर थांबा जोडला जाईल.',
    'bs.stopName': 'थांब्याचे / स्थानकाचे नाव', 'bs.stopNamePh': 'उदा. म्हापण विठ्ठल मंदिर', 'bs.stopHere': 'मी थांब्यावर आहे',
    'bs.stopTap': 'किंवा नकाशावर थांब्याच्या जागी टॅप करा.', 'bs.stopSet': 'जागा खूण केली', 'bs.stopNeed': 'थांब्याचे नाव लिहा आणि नकाशावर त्याची जागा खूण करा.',
    'bs.repOkStop': 'धन्यवाद. महाराष्ट्र कनेक्ट हा थांबा तपासेल आणि खात्री झाल्यावर जोडेल.',
    'bs.missingT': 'बस किंवा थांबा यादीत नाही? आम्हाला कळवा', 'bs.missingSub': 'कोणती बस नाही (वेळ, कुठून, कुठे) किंवा कोणता थांबा नाही ते लिहा. महाराष्ट्र कनेक्ट एसटीकडे तपासून ती जोडेल.',
    'bs.liveBtn': 'मी या बसमध्ये आहे', 'bs.liveWhy': 'बस कुठे आहे ते शेअर करा, म्हणजे थांब्यावर वाट पाहणाऱ्यांना ती दिसेल. तुमचे नाव दिसत नाही. हे पान उघडे ठेवा; शेवटच्या थांब्यावर किंवा ४ तासांनी शेअरिंग आपोआप थांबते.',
    'bs.liveLater': 'तुम्ही या बसमध्ये असाल तेव्हा इथून ती कुठे आहे ते शेअर करू शकता, म्हणजे वाट पाहणाऱ्यांना दिसेल.',
    'bs.liveNow': 'लाइव्ह', 'bs.liveSeen': 'या बसमधील {n} प्रवासी ती कुठे आहे ते शेअर करत आहेत · {ago}', 'bs.ago': '{m} मि. पूर्वी', 'bs.agoNow': 'आत्ताच',
    'bs.liveYou': 'तुम्ही ही बस कुठे आहे ते शेअर करत आहात. धन्यवाद!', 'bs.liveStop': 'शेअरिंग थांबवा', 'bs.liveBar': 'तुमची बस कुठे आहे ते शेअर होत आहे',
    'bs.liveLogin': 'बस शेअर करण्यासाठी लॉग इन करा. यामुळे खोट्या जागा टाळता येतात.', 'bs.liveNoGps': 'या फोनवर लोकेशन मिळत नाही.',
    'bs.liveEnded': 'शेअरिंग थांबले. मदतीबद्दल धन्यवाद!', 'bs.liveReached': '{p} आले. शेअरिंग थांबले. धन्यवाद!',
    'bs.liveErr': 'शेअरिंग सुरू झाले नाही. पुन्हा प्रयत्न करा.', 'bs.liveMap': 'बस आत्ता (प्रवाशाने शेअर केलेली)',
    'bs.liveFar': 'तुम्ही या बसच्या थांब्यांपासून दूर आहात. बसमध्ये असतानाच शेअर करा.',
    'bs.village': 'नकाशावरील गाव', 'bs.nearRoad': 'हिचा रस्ता {p} पासून {d} वरून जातो', 'bs.nearStop': '{s} ला उतरा, {p} पासून {d}',
    'bs.nearNote': 'नकाशावरून शोधले: या बस मुख्य रस्त्याने {p} पासून {km} किमीच्या आतून जातात किंवा जवळ थांबतात. कुठे चढायचे व कुठे उतरायचे ते वाहकाला विचारा.',
    'bs.and': ' व ', 'bs.onRoad': '{p} पासून {d} वरून जाणाऱ्या रस्त्यावर चढा', 'bs.onStop': '{s} ला चढा, {p} पासून {d}', 'bs.me': 'माझी जागा', 'bs.noneNear': '{p} पासून {km} किमीच्या आत बसचा रस्ता नाही. जवळचे एसटी स्थानक {s}, {d} अंतरावर आहे.', 'bs.fromStand': '{s} येथून बस', 'bs.onWay': 'वाटेत', 'bs.onWayN': 'वाटेतील गावे', 'bs.onP': '{p} ला चढा', 'bs.passP': '{p} वरून जाते',
    'bs.meSub': 'तुमच्या जवळून जाणाऱ्या बस',
    'bs.noDirectT': 'थेट बस नाही', 'bs.noDirect': 'खाली एकदा बस बदलून जाता येईल.', 'bs.chgT': 'बस बदलून जाता येईल, वेळा स्थानकावर तपासा', 'bs.chgAt': '{p} येथे बस बदला',
    'bs.chgNote': 'एकदा बस बदलून: त्याच दिवशी {a} मि. ते {b} तास थांबणे. बदलाच्या स्थानकावर बस पोहोचण्याची वेळ रस्त्याच्या अंतरावरून काढली आहे; बस उशिरा आल्यास पुढची बस चुकू शकते.',
    'bs.chgLeg1': '{p} ला सुमारे {t} ला पोहोच', 'bs.chgWait': '{d} थांबा', 'bs.chgLeg2': 'पुढची बस {t}' },
};
