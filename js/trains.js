/* Maharashtra Connect: trains between Konkan and Goa (owner, 2026-10-19).
   The list is the regular trains between Panvel, Ratnagiri and Madgaon (data/konkan-trains.json, both directions).
   Tap a train for its live running status through the site's server (/api/train/<number>, functions/[[path]].js):
   one lookup serves every visitor for 30 minutes, and only 3 new lookups a day are allowed, so after that the last
   saved update is shown with its time. The provider is not named on screen (owner, 2026-10-19: not required).
   Each train's start and end are in the list (tools/fetch_train_ends.py). "Show on map" draws the
   train's stations and its place on a Leaflet map with OpenStreetMap tiles (the site's own map file covers only
   Maharashtra); station places are from OpenStreetMap (data/rail-stations.json, tools/fetch_rail_stations.py).
   A classic script loaded before the main one; it uses the main script's globals only inside functions. */
"use strict";

const TRAINS_ON = true;
const TRAIN_LINKS = { irctc: 'https://www.irctc.co.in/' };
const BIG_STN = { PNVL: 'Panvel', RN: 'Ratnagiri', MAO: 'Madgaon' };
const DAYS7 = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const TLIST = { trains: null, stations: {}, err: false, loading: null, q: '', way: 'south', live: {}, open: null, map: false };
const stnName = c => TLIST.stations[c] || BIG_STN[c] || c;

const compact = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const hhmm = iso => (iso && /T(\d\d:\d\d)/.exec(iso) || [])[1] || '';
function daysText(days) {
  const d = (days || []).map(x => String(x).toLowerCase().slice(0, 3)).filter(x => DAYS7.includes(x));
  if (d.length >= 7) return t('tr.daily');
  return d.sort((a, b) => DAYS7.indexOf(a) - DAYS7.indexOf(b)).map(x => x[0].toUpperCase() + x.slice(1)).join(', ');
}
function lateText(min) {
  if (min == null) return { late: false, text: '' };
  if (min <= 0) return { late: false, text: t('tr.onTime') };
  const h = Math.floor(min / 60), m = min % 60;
  return { late: true, text: `${h ? h + ' h ' : ''}${m ? m + ' min ' : ''}${t('tr.late')}` };
}

function loadTrainList() {
  return TLIST.loading ||= fetch('/data/konkan-trains.json').then(r => r.json())
    .then(j => { TLIST.trains = j.trains || []; TLIST.stations = j.stations || {}; }, () => { TLIST.trains = []; TLIST.err = true; })
    .then(() => { if (S.view.name === 'trains') drawTrainList(); });
}
const endsText = tr => tr.from ? `${stnName(tr.from)} → ${stnName(tr.to)}` : '';
function trainMatches(tr, q) {
  if (!q) return true;
  const hay = compact(`${tr.no} ${tr.name} ${tr.from || ''} ${tr.to || ''} ${endsText(tr)}`), qq = compact(q);
  return hay.includes(qq) || q.toLowerCase().split(/\s+/).filter(Boolean).every(w => hay.includes(compact(w)));
}
function trainRow(tr) {
  const stops = tr.stops.map(([c, time]) => `${esc(BIG_STN[c] || c)} <b class="tnum">${esc(time || '')}</b>`).join(' → ');
  return `<button type="button" class="trow" data-train="${esc(tr.no)}" aria-label="${esc(tr.no)} ${esc(tr.name)}: live status">
    <span class="tno tnum">${esc(tr.no)}</span>
    <span class="tmid"><b>${esc(tr.name)}</b>${tr.from ? `<span class="tends">${esc(endsText(tr))}</span>` : ''}<small>${esc(daysText(tr.days))}</small><span class="twhere">${ic('clock')}<span>${stops}</span></span></span>
    <span class="tgo">${ic('chev')}</span>
  </button>`;
}
// The station pages (tools/build_site.py, docs/designs/train-search-plan.md) of the main Konkan stations, north to south.
const TRAIN_STATIONS = [['panvel', 'Panvel', 'पनवेल'], ['roha', 'Roha', 'रोहा'], ['mangaon', 'Mangaon', 'माणगाव'], ['khed', 'Khed', 'खेड'],
  ['chiplun', 'Chiplun', 'चिपळूण'], ['sangameshwar-road', 'Sangameshwar Road', 'संगमेश्वर रोड'], ['ratnagiri', 'Ratnagiri', 'रत्नागिरी'],
  ['rajapur-road', 'Rajapur Road', 'राजापूर रोड'], ['vaibhavwadi-road', 'Vaibhavwadi Road', 'वैभववाडी रोड'], ['kankavli', 'Kankavli', 'कणकवली'],
  ['sindhudurg', 'Sindhudurg', 'सिंधुदुर्ग'], ['kudal', 'Kudal', 'कुडाळ'], ['sawantwadi-road', 'Sawantwadi Road', 'सावंतवाडी रोड'],
  ['pernem', 'Pernem', 'पेडणे'], ['thivim', 'Thivim', 'थिवी'], ['karmali', 'Karmali', 'करमळी'], ['madgaon', 'Madgaon', 'मडगाव'], ['canacona', 'Canacona', 'काणकोण']];
function trainListHTML() {
  if (!TLIST.trains) return loadingCard();
  if (TLIST.err) return `<div class="empty">${ic('info')}<p>${t('tr.listErr')}</p></div>`;
  const q = TLIST.q, list = TLIST.trains.filter(tr => (q || tr.way === TLIST.way) && trainMatches(tr, q));
  return list.length ? `<div class="panel tlist">${list.map(trainRow).join('')}</div>`
    : `<div class="empty"><h3>${t('tr.noneT')}</h3><p>${t('tr.none')}</p></div>`;
}
function viewTrains() {
  if (guest()) TLIST.q = ''; // the box is a login button now: no filter the visitor cannot see or clear
  return `<div class="wrap trains">
    ${travelTabs('trains')}
    <div class="pagehead"><h1>${ic('train')}${t('tr.title')}</h1><p>${t('tr.sub')}</p></div>
    ${guest() ? loginSearch('Log in to search trains') : `<form class="tsearch" id="trainform" role="search"><label class="sr" for="train-q">${t('tr.searchL')}</label>
      <input class="inp" id="train-q" value="${esc(TLIST.q)}" placeholder="${t('tr.searchPh')}" autocomplete="off" enterkeyhint="search"></form>`}
    <div class="filters" style="margin:4px 0 10px" role="tablist">${[['south', t('tr.toGoa')], ['north', t('tr.toMumbai')]].map(([k, l]) =>
      `<button type="button" class="chip" role="tab" data-tway="${k}" aria-pressed="${TLIST.way === k}">${l}</button>`).join('')}</div>
    <div id="trainlist">${trainListHTML()}</div>
    <div class="tgrid" style="margin:18px 0 36px">
      <section class="panel"><h2>${ic('pin')}${t('tr.stationsT')}</h2><p class="fine">${t('tr.stations')}</p>
        <div class="tstations">${TRAIN_STATIONS.map(([slug, en, mr]) => `<a class="chip" href="${S.lang === 'mr' ? '/mr' : ''}/station/${slug}">${esc(S.lang === 'mr' ? mr : en)}</a>`).join('')}</div></section>
      <section class="panel"><h2>${ic('check')}${t('tr.bookT')}</h2><p class="fine">${t('tr.book')}</p>
        <a class="btn ghost block" href="${TRAIN_LINKS.irctc}" target="_blank" rel="noopener">IRCTC ${ic('ext')}</a></section>
      <section class="panel"><h2>${ic('info')}About these times</h2><p class="fine" data-keep-en>The times here are a guide. Trains can run late, be rescheduled or be cancelled, and special trains for festivals such as Ganeshotsav are added and removed through the year. The live position is the last update we received, so it can be a few minutes behind. Before you travel, confirm your train and date on IRCTC or the National Train Enquiry System, or ask at the railway station.</p></section>
    </div>
  </div>`;
}
function drawTrainList() { const el = document.getElementById('trainlist'); if (el) el.innerHTML = trainListHTML(); }
function afterTrains() {
  loadTrainList();
  const q = document.getElementById('train-q');
  if (q && !q.dataset.wired) { q.dataset.wired = '1'; q.addEventListener('input', () => { TLIST.q = q.value.trim(); drawTrainList(); }); }
}

/* ---------- one train: live running status ---------- */
const STATUS = { running: 'tr.running', 'not-started': 'tr.notStarted', scheduled: 'tr.notStarted', upcoming: 'tr.notStarted', completed: 'tr.reached', arrived: 'tr.reached', cancelled: 'tr.cancelled' };
function trainDetailHTML(no) {
  const tr = (TLIST.trains || []).find(x => x.no === no) || { no, name: '', stops: [] };
  const L = TLIST.live[no];
  const head = `<h2 style="margin-bottom:2px">${esc(no)} ${esc(tr.name || (L && L.name) || '')}</h2>`;
  const ends = L && L.from ? `${L.from.name} → ${L.to ? L.to.name : ''}` : endsText(tr);
  if (!L) return `<div id="tdetail">${head}${ends ? `<p class="fine" style="margin:0">${esc(ends)}</p>` : ''}${loadingCard()}</div>`;
  if (!L.status) return `<div id="tdetail">${head}${ends ? `<p class="fine" style="margin:0">${esc(ends)}</p>` : ''}
    <div class="pending" style="margin-top:10px">${ic('info')}<div>${t(L.error ? 'tr.err' : 'tr.limit')}</div></div>
    <p class="fine" style="margin-top:10px">${tr.stops.map(([c, time]) => `${esc(BIG_STN[c] || c)} ${esc(time)}`).join(' → ')} · ${esc(daysText(tr.days))}</p></div>`;
  const d = lateText(L.delay), st = STATUS[L.status] ? t(STATUS[L.status]) : String(L.status);
  const n = L.now || {}, where = n.name ? (n.state === 'at-station' ? `${t('tr.at')} ${n.name}` : L.prev && L.next ? `${t('tr.between')} ${L.prev.name} ${t('tr.and')} ${L.next.name}` : n.name) : '';
  const route = L.route || [];
  let cur = route.findIndex(r => r.code === n.code);
  if (cur < 0) cur = route.reduce((k, r, i) => (r.state === 'departed' || r.state === 'arrived' ? i : k), -1);
  const from = 0, to = route.length - 1; // every station on the way, passed ones greyed (the list scrolls to the train, see showTrainHere)
  const next = L.next && L.next.km != null && n.km != null ? Math.max(0, Math.round(L.next.km - n.km)) : null;
  return `<div id="tdetail">${head}
    <p class="fine" style="margin:0 0 10px">${esc(ends)}${L.startDate ? ` · ${t('tr.started')} ${esc(L.startDate)}` : ''}</p>
    <div class="tnowbox"><span>${ic('pin')}<b>${esc(st)}${where ? ' · ' + esc(where) : ''}</b></span>${d.text ? `<span class="tdl ${d.late ? 'late' : 'ok'}">${esc(d.text)}</span>` : ''}</div>
    ${L.next ? `<div class="tnext">${ic('navi')}<span>${t('tr.next')}: <b>${esc(L.next.name)}</b>${next != null ? ` · ${next} km` : ''}</span></div>` : ''}
    ${route.length ? myStationHTML(no, L, route) : ''}
    ${route.length && window.L ? `<button type="button" class="btn ghost block tmapbtn" data-tmap="${esc(no)}" aria-expanded="${TLIST.map}">${ic('map')}${t(TLIST.map ? 'tr.mapHide' : 'tr.map')}</button>
      <div id="tmap"${TLIST.map ? '' : ' hidden'}></div>` : ''}
    <button type="button" class="btn ghost block" style="margin-top:8px" data-tshare="${esc(no)}">${ic('share')}${t('tr.share')}</button>
    ${route.length ? `<div class="ttlh"><span></span><span>${t('tr.colStn')}</span><span>${t('tr.colTime')}</span></div>` : ''}
    ${route.length ? `<ol class="ttl">${from > 0 ? `<li class="more">… ${from} ${t('tr.before')}</li>` : ''}${route.slice(from, to + 1).map((r, k) => {
      const i = from + k, cls = i < cur ? 'past' : i === cur ? 'now here' : 'next';
      const sched = hhmm(r.sd || r.sa), act = hhmm(r.ad || r.aa);
      return `<li class="${cls}"><span class="tdot">${i === cur ? ic('train') : ''}</span><span>${esc(r.name)}${r.pf ? ` <small>PF ${esc(r.pf)}</small>` : ''}</span>
        <small class="tnum">${esc(sched)}${act && act !== sched ? ` <b class="${r.dl > 0 ? 'tlate' : ''}">${esc(act)}</b>` : ''}</small></li>`;
    }).join('')}${to < route.length - 1 ? `<li class="more">… ${route.length - 1 - to} ${t('tr.after')}</li>` : ''}</ol>` : ''}
    <p class="fine" style="margin-top:10px">${t('tr.source')} ${esc(hhmm(L.updatedAt) || hhmm(L.fetchedAt))}${L.fresh ? '' : ` · ${t('tr.old')}`}</p></div>`;
}
// With every station listed, bring the one the train is at into the middle of the box.
// The list scrolls inside its own frame (css: #tdetail .ttl), so the status and the delay above it stay in view.
const showTrainHere = () => setTimeout(() => {
  const ol = document.querySelector('#tdetail .ttl'), li = ol && ol.querySelector('li.here');
  if (li) ol.scrollTop = Math.max(0, li.offsetTop - ol.clientHeight / 2 + li.offsetHeight / 2);
}, 60);
// "My station": pick one stop (kept on this phone) and see when the train reaches it, with today's delay counted in
const trainClock = ms => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
function myStationHTML(no, L0, route) {
  const code = store.get('trainStn', ''), mine = route.find(r => r.code === code);
  let line = '';
  if (mine) {
    const done = mine.state === 'arrived' || mine.state === 'departed', aa = isoMs(mine.aa), sa = isoMs(mine.sa);
    const at = aa ?? (sa != null ? sa + (L0.delay || 0) * 60e3 : null);
    if (at != null) line = `<div class="tmine">${ic('pin')}<span>${t(done ? 'tr.reachedAt' : 'tr.reachesAt', { s: esc(mine.name), t: trainClock(at) })}</span></div>`;
  }
  return `<div class="tmy"><select class="inp" data-tmy="${esc(no)}" aria-label="${t('tr.myStn')}"><option value="">${t('tr.pickStn')}</option>${route.map(r => `<option value="${esc(r.code)}"${r.code === code ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select>${line}</div>`;
}
document.addEventListener('change', e => {
  const s = e.target.closest && e.target.closest('[data-tmy]'); if (!s) return;
  store.set('trainStn', s.value);
  const no = s.dataset.tmy, box = document.getElementById('tdetail');
  if (box && TLIST.open === no) { box.outerHTML = trainDetailHTML(no); if (TLIST.map) drawTrainMap(no); else showTrainHere(); }
});
async function openTrain(no) {
  if (needLogin('Log in to see where the train is now.')) return; // live status: few lookups a day (functions /api/train)
  TLIST.open = no; TLIST.map = true; // a full page has room for the map from the start (owner, 24 Nov 2026)
  const tr0 = (TLIST.trains || []).find(x => x.no === no);
  openPage(trainDetailHTML(no), `${no} ${tr0?.name || ''}`.trim());
  if (TLIST.live[no]?.route?.length) drawTrainMap(no);
  showTrainHere();
  if (TLIST.live[no] && Date.now() - (TLIST.live[no].seenAt || 0) < 5 * 60e3) return;
  try {
    const r = await fetch(`/api/train/${encodeURIComponent(no)}`, { cache: 'no-store' });
    TLIST.live[no] = { ...(await r.json()), seenAt: Date.now() };
    if (!r.ok) TLIST.live[no].error = true;
  } catch (e) { TLIST.live[no] = { error: true, seenAt: 0 }; }
  const box = document.getElementById('tdetail');
  if (box && TLIST.open === no) { box.outerHTML = trainDetailHTML(no); if (TLIST.map) drawTrainMap(no); else showTrainHere(); }
}

/* ---------- one train on the map ---------- */
let railStations = null;
const loadRailStations = () => railStations ||= fetch('/data/rail-stations.json').then(r => r.ok ? r.json() : null).catch(() => null);
// The stations on the way that have a place on the map, in order, with their km from the start.
function trainPoints(lv, pos) {
  const ends = {}; [lv.from, lv.to].forEach(x => { if (x && x.pos) ends[x.code] = x.pos; });
  const path = lv.path && lv.path.length ? lv.path : (lv.route || []).map(r => [r.code, r.km]);
  return path.map(([code, km]) => ({ code, km, ll: pos[code] || ends[code] })).filter(p => p.ll);
}
// Where to draw the train: at its station, or between two stations by its km from the start (close, not exact).
// `atKm` (optional) is the km worked out for this moment (see trainKmNow), else the km of the last update.
function trainSpot(lv, pts, pos, atKm) {
  const n = lv.now || {}, nk = atKm != null ? atKm : n.km;
  if (nk != null) for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (a.km == null || b.km == null || nk < a.km || nk > b.km) continue;
    const f = b.km > a.km ? (nk - a.km) / (b.km - a.km) : 0;
    return [a.ll[0] + (b.ll[0] - a.ll[0]) * f, a.ll[1] + (b.ll[1] - a.ll[1]) * f];
  }
  if (n.code && pos[n.code]) return pos[n.code];
  if (lv.status === 'completed' || lv.status === 'arrived') return pts.length ? pts[pts.length - 1].ll : null;
  return null;
}
/* ---------- the train moves between updates ----------
   Only 3 new live updates a day are allowed, so the map cannot ask again and again. Between updates the train is moved
   along its route by the timetable: its times at the stations it has passed are actual, the ones ahead are the schedule
   plus today's delay. The move is counted from the km of the last update and stops 90 minutes after it, so a guess never
   runs far from the truth. The note under the map says it is a guess. */
const isoMs = s => { const v = typeof s === 'number' ? s : s ? Date.parse(s) : NaN; return Number.isNaN(v) ? null : v; };
function trainKnots(lv) {
  const dl = (lv.delay || 0) * 60e3;
  return (lv.route || []).filter(r => r.km != null).map(r => {
    const aA = isoMs(r.aa), aD = isoMs(r.ad), sA = isoMs(r.sa), sD = isoMs(r.sd);
    const arr = aA ?? (sA != null ? sA + dl : null), dep = aD ?? (sD != null ? sD + dl : null);
    return { km: r.km, arr: arr ?? dep, dep: dep ?? arr };
  }).filter(k => k.arr != null);
}
// km on the route at time `at`: standing at a station until it leaves, then in a straight run to the next one
function trainKmAt(knots, at) {
  for (let i = 0; i < knots.length; i++) {
    const k = knots[i];
    if (at <= k.arr) {
      if (!i) return k.km;
      const p = knots[i - 1], span = k.arr - p.dep;
      return span > 0 ? p.km + (k.km - p.km) * Math.min(1, Math.max(0, (at - p.dep) / span)) : k.km;
    }
    if (at <= k.dep) return k.km;
  }
  return knots.length ? knots[knots.length - 1].km : null;
}
const TRAIN_GUESS_MS = 90 * 60e3;
function trainMoves(lv) { return lv.status === 'running' && lv.now && lv.now.km != null && trainKnots(lv).length > 1; }
function trainKmNow(lv, knots, now) {
  const base = lv.now && lv.now.km;
  if (base == null || lv.status !== 'running' || knots.length < 2) return base;
  const upd = isoMs(lv.updatedAt) ?? isoMs(lv.fetchedAt) ?? now;
  const moved = trainKmAt(knots, Math.min(now, upd + TRAIN_GUESS_MS)) - trainKmAt(knots, upd);
  let km = base + Math.max(0, moved);
  if (lv.next && lv.next.km != null) km = Math.max(base, Math.min(km, lv.next.km));
  return km;
}
async function drawTrainMap(no) {
  const box = document.getElementById('tmap'), lv = TLIST.live[no];
  if (!box || !lv || !window.L) return;
  dropLive('train');
  box.innerHTML = loadingCard();
  const pos = await loadRailStations();
  if (document.getElementById('tmap') !== box || TLIST.open !== no) return; // closed or another train opened meanwhile
  const pts = pos ? trainPoints(lv, pos) : [];
  if (pts.length < 2) { box.innerHTML = `<p class="fine">${t('tr.mapNone')}</p>`; return; }
  const moves = trainMoves(lv), upd = hhmm(lv.updatedAt) || hhmm(lv.fetchedAt);
  box.innerHTML = `<div class="lmap tmapbox" id="lmap-train"></div><p class="fine" style="margin-top:6px">${moves ? t('tr.mapMove', { t: upd }) : t('tr.mapNote')}</p>`;
  const map = newLiveMap('lmap-train', { dragging: !L.Browser.mobile, tap: false });
  L.tileLayer(TILE_URL, { maxZoom: 18, attribution: TILE_ATTR }).addTo(map); // map and station places are both OpenStreetMap's
  const knots = trainKnots(lv), kmNow = () => moves ? trainKmNow(lv, knots, Date.now()) : (lv.now && lv.now.km != null ? lv.now.km : null);
  // the train's place, and the line behind it (drawn solid) and ahead of it (dotted), for a km on the route
  const split = km => {
    const here = trainSpot(lv, pts, pos, km);
    return { here, past: here && km != null ? pts.filter(p => p.km != null && p.km <= km).map(p => p.ll).concat([here]) : [],
      ahead: here && km != null ? [here].concat(pts.filter(p => p.km == null || p.km > km).map(p => p.ll)) : pts.map(p => p.ll) };
  };
  const s0 = split(kmNow()), here = s0.here;
  const pastLine = L.polyline(s0.past.length > 1 ? s0.past : [], { className: 'tline past', weight: 5 }).addTo(map);
  const aheadLine = L.polyline(s0.ahead, { className: 'tline', weight: 4 }).addTo(map);
  const last = (lv.route || []).length - 1;
  (lv.route || []).forEach((r, i) => {
    const ll = pos[r.code] || pts.find(p => p.code === r.code)?.ll; if (!ll) return;
    const done = r.state === 'departed' || r.state === 'arrived', end = i === 0 || i === last;
    const sched = hhmm(r.sd || r.sa), act = hhmm(r.ad || r.aa);
    L.circleMarker(ll, { className: `tstop${done ? ' past' : ''}${end ? ' end' : ''}`, radius: end ? 7 : 5, weight: 2, fillOpacity: 1 })
      .bindPopup(`<b>${esc(r.name)}</b><span class="meta">${esc(sched)}${act && act !== sched ? ` · ${t('tr.actual')} ${esc(act)}` : ''}${r.pf ? ` · PF ${esc(r.pf)}` : ''}</span>`, { maxWidth: 220 })
      .addTo(map);
    if (end) L.tooltip({ permanent: true, direction: i === 0 ? 'left' : 'right', className: 'ltip', offset: [i === 0 ? -8 : 8, 0] }).setLatLng(ll).setContent(esc(r.name)).addTo(map);
  });
  LIVE.train = { map };
  addFullMap('train'); pageMapFold(document.getElementById('lmap-train'));
  if (here) {
    const marker = L.marker(here, { icon: L.divIcon({ className: 'ttrain', html: `<span>${ic('train')}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] }), zIndexOffset: 1000, title: lv.now && lv.now.name || '' })
      .bindPopup(`<b>${esc(no)} ${esc(lv.name || '')}</b><span class="meta">${esc(lateText(lv.delay).text)}${moves ? ` · ${t('tr.estimate')}` : ''}</span>`).addTo(map);
    const near = [here].concat([lv.prev, lv.next].map(x => x && (pos[x.code] || pts.find(p => p.code === x.code)?.ll)).filter(Boolean));
    map.fitBounds(near, { padding: [40, 40], maxZoom: 10 });
    if (moves) trainMover(map, marker, pastLine, aheadLine, kmNow, split);
  } else map.fitBounds(pts.map(p => p.ll), { padding: [30, 30] });
}
// Moves the train every few seconds; the marker glides (css .ttrain.moving), and stops gliding while the map zooms.
function trainMover(map, marker, pastLine, aheadLine, kmNow, split) {
  const el = () => marker.getElement && marker.getElement();
  setTimeout(() => el() && el().classList.add('moving'), 400);
  map.on('zoomstart', () => el() && el().classList.remove('moving'));
  map.on('zoomend', () => setTimeout(() => el() && el().classList.add('moving'), 350));
  const tick = () => {
    const km = kmNow(); if (km == null) return;
    const s = split(km); if (!s.here) return;
    marker.setLatLng(s.here);
    if (s.past.length > 1) pastLine.setLatLngs(s.past);
    aheadLine.setLatLngs(s.ahead);
  };
  const timer = setInterval(() => { if (!document.hidden) tick(); }, 4000);
  map.on('unload', () => clearInterval(timer));
}

// "Share status": the train, where it is and how late, to WhatsApp or the phone's share sheet
function shareTrain(no) {
  const tr = (TLIST.trains || []).find(x => x.no === no), L0 = TLIST.live[no]; if (!L0 || !L0.status) return;
  const n = L0.now || {}, where = n.name ? (n.state === 'at-station' ? `${t('tr.at')} ${n.name}` : L0.prev && L0.next ? `${t('tr.between')} ${L0.prev.name} ${t('tr.and')} ${L0.next.name}` : n.name) : '';
  const st = STATUS[L0.status] ? t(STATUS[L0.status]) : String(L0.status), d = lateText(L0.delay).text;
  const text = `${no} ${tr && tr.name || L0.name || ''}: ${st}${where ? ' · ' + where : ''}${d ? ' · ' + d : ''}${L0.next ? ` · ${t('tr.next')}: ${L0.next.name}` : ''} (${t('tr.source')} ${hhmm(L0.updatedAt) || hhmm(L0.fetchedAt)}) ${location.origin}/trains`;
  if (navigator.share) navigator.share({ text }).catch(() => {});
  else window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}
document.addEventListener('click', e => {
  const sh = e.target.closest('[data-tshare]'); if (sh) { shareTrain(sh.dataset.tshare); return; }
  const m = e.target.closest('[data-tmap]');
  if (m) {
    TLIST.map = !TLIST.map;
    m.setAttribute('aria-expanded', String(TLIST.map));
    m.innerHTML = `${ic('map')}${t(TLIST.map ? 'tr.mapHide' : 'tr.map')}`;
    const box = document.getElementById('tmap');
    if (box) box.hidden = !TLIST.map;
    if (TLIST.map) drawTrainMap(m.dataset.tmap); else dropLive('train');
    return;
  }
  const el = e.target.closest('[data-train],[data-tway]'); if (!el) return;
  if (el.dataset.train) { openTrain(el.dataset.train); return; }
  TLIST.way = el.dataset.tway; TLIST.q = ''; const q = document.getElementById('train-q'); if (q) q.value = '';
  document.querySelectorAll('[data-tway]').forEach(b => b.setAttribute('aria-pressed', String(b === el)));
  drawTrainList();
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'trainform') return;
  e.preventDefault(); document.getElementById('train-q')?.blur();
});

const TRAIN_T = {
  en: { 'tr.title': 'Trains across Maharashtra', 'tr.sub': 'Trains between Mumbai, Maharashtra and Goa, both ways. Tap a train for its live running status.',
    'tr.searchL': 'Train number or name', 'tr.searchPh': 'Train number or name, e.g. 20111 or Maharashtra Kanya', 'tr.toGoa': 'Towards Goa', 'tr.toMumbai': 'Towards Mumbai',
    'tr.daily': 'Daily', 'tr.onTime': 'On time', 'tr.late': 'late', 'tr.noneT': 'No train found', 'tr.none': 'Check the number or the name. Only trains between Maharashtra and Goa are listed.',
    'tr.listErr': 'The train list could not load. Check your internet and try again.',
    'tr.stationsT': 'Station timetables', 'tr.stations': 'Every train at each Maharashtra station, both ways.',
    'tr.bookT': 'Book a ticket', 'tr.book': 'Tickets are booked only on IRCTC or at the railway station. Maharashtra Connect does not sell tickets.',
    'tr.running': 'Running', 'tr.notStarted': 'Not started yet', 'tr.reached': 'Reached', 'tr.cancelled': 'Cancelled', 'tr.at': 'At', 'tr.between': 'Between', 'tr.and': 'and',
    'tr.next': 'Next stop', 'tr.started': 'started', 'tr.before': 'stops before', 'tr.after': 'more stops', 'tr.source': 'Updated',
    'tr.old': 'this is the last saved update (the free plan allows a few new updates a day)',
    'tr.limit': "Today's live updates are used up (free plan: 3 new updates a day). Please check again tomorrow, or on IRCTC.",
    'tr.err': 'Live status is not available for this train right now. Please try again later.',
    'tr.map': 'Show on map', 'tr.mapHide': 'Hide map', 'tr.mapNone': 'The map is not available for this train.', 'tr.actual': 'actual',
    'tr.mapNote': 'The train is placed by its distance on the route, so its place on the map is close, not exact.',
    'tr.myStn': 'My station', 'tr.pickStn': 'Pick my station: see when the train reaches it', 'tr.reachesAt': 'Reaches {s} at about {t}', 'tr.reachedAt': 'Reached {s} at {t}',
    'tr.share': 'Share status', 'tr.colStn': 'Station', 'tr.colTime': 'Time · expected',
    'tr.mapMove': 'The train moves on the map by its timetable and delay since the last update ({t}). Its place is close, not exact.', 'tr.estimate': 'estimated place' },
  mr: { 'tr.title': 'महाराष्ट्र व गोव्याच्या रेल्वे', 'tr.sub': 'मुंबई आणि महाराष्ट्रामधील दोन्ही दिशांच्या गाड्या. गाडीची थेट स्थिती पाहण्यासाठी टॅप करा.',
    'tr.searchL': 'गाडी क्रमांक किंवा नाव', 'tr.searchPh': 'गाडी क्रमांक किंवा नाव, उदा. 20111 किंवा महाराष्ट्र कन्या', 'tr.toGoa': 'गोव्याकडे', 'tr.toMumbai': 'मुंबईकडे',
    'tr.daily': 'रोज', 'tr.onTime': 'वेळेवर', 'tr.late': 'उशीर', 'tr.noneT': 'गाडी सापडली नाही', 'tr.none': 'क्रमांक किंवा नाव तपासा. फक्त महाराष्ट्रामधील गाड्या आहेत.',
    'tr.listErr': 'गाड्यांची यादी उघडली नाही. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.',
    'tr.stationsT': 'स्टेशनचे वेळापत्रक', 'tr.stations': 'प्रत्येक महाराष्ट्र स्टेशनवरच्या सर्व गाड्या, दोन्ही दिशा.',
    'tr.bookT': 'तिकीट काढा', 'tr.book': 'तिकीट फक्त IRCTC वर किंवा रेल्वे स्थानकावर मिळते. महाराष्ट्र कनेक्ट तिकीट विकत नाही.',
    'tr.running': 'धावत आहे', 'tr.notStarted': 'अजून सुटली नाही', 'tr.reached': 'पोहोचली', 'tr.cancelled': 'रद्द', 'tr.at': 'येथे:', 'tr.between': 'दरम्यान:', 'tr.and': 'आणि',
    'tr.next': 'पुढचा थांबा', 'tr.started': 'सुटली', 'tr.before': 'मागील थांबे', 'tr.after': 'पुढील थांबे', 'tr.source': 'अद्ययावत',
    'tr.old': 'ही शेवटची जतन केलेली माहिती आहे (मोफत योजनेत दिवसाला काही नवीन अपडेट मिळतात)',
    'tr.limit': 'आजचे थेट अपडेट संपले (मोफत योजना: दिवसाला ३ नवीन अपडेट). उद्या पुन्हा पहा किंवा IRCTC वर पहा.',
    'tr.err': 'या गाडीची थेट स्थिती आत्ता उपलब्ध नाही. नंतर पुन्हा प्रयत्न करा.',
    'tr.map': 'नकाशावर पहा', 'tr.mapHide': 'नकाशा लपवा', 'tr.mapNone': 'या गाडीचा नकाशा उपलब्ध नाही.', 'tr.actual': 'प्रत्यक्ष',
    'tr.mapNote': 'गाडीची जागा मार्गावरील अंतरावरून दाखवली आहे, त्यामुळे नकाशावरील जागा अंदाजे आहे, अचूक नाही.',
    'tr.myStn': 'माझे स्थानक', 'tr.pickStn': 'माझे स्थानक निवडा: गाडी तिथे कधी पोहोचेल ते पहा', 'tr.reachesAt': '{s} येथे सुमारे {t} ला पोहोचेल', 'tr.reachedAt': '{s} येथे {t} ला पोहोचली',
    'tr.share': 'स्थिती शेअर करा', 'tr.colStn': 'स्थानक', 'tr.colTime': 'वेळ · अपेक्षित',
    'tr.mapMove': 'शेवटच्या अपडेटनंतर ({t}) गाडी वेळापत्रक आणि उशिरानुसार नकाशावर पुढे सरकते. तिची जागा अंदाजे आहे, अचूक नाही.', 'tr.estimate': 'अंदाजे जागा' },
};
const TRAINS_MR = { 'Trains': 'रेल्वे', 'Book a ticket': 'तिकीट काढा' };
