// The Maps page, /map (owner's ask 2, eng review 2026-10-19, D4): one big map with every business (station bubbles
// when zoomed out, from the shared bizLayers()), the temple / fort / village / other layers (with the Places to visit
// and the places people added as bigger dots), and a search box that understands "what + where" ("beaches in kudal",
// "किल्ला मालवण", "hotels near malvan") as well as names ("Pinguli", "Rameshwar"), in English or Marathi.
// Opened from the Map button next to Search on Home (with the typed words) and from Places to visit.
// Switched off by the owner on 2026-10-19 ("hide, don't delete; I will open it once lots of users are on the app").
// true brings back the Maps page (/map) and its Map buttons on Home and Places to visit.
const MAPS_ON = false;
const MAPP = { q: '', view: null, auto: false, index: null, placesFailed: false, found: [], hl: null };
const MAPP_KINDS = { temple: 'Temple', fort: 'Fort', village: 'Village', hamlet: 'Vadi', isolated_dwelling: 'Vadi' };
const MAPP_NEAR_KM = 30; // "beaches in kudal": what lies within this distance of Kudal; if nothing, the nearest ones

function viewMap() {
  return `<div class="mappage">
    <form class="mapq" id="mapq-form" role="search" autocomplete="off">
      ${ic('search')}<label class="sr" for="mapq">${t('mp.label')}</label>
      <input id="mapq" class="inp" type="search" enterkeyhint="search" placeholder="${esc(t('mp.ph'))}" value="${esc(MAPP.q)}">
      <ul id="mapq-list" class="mapq-list" hidden></ul>
    </form>
    <div class="lmap full" id="lmap-page"></div>
  </div>`;
}

// One list of everything that has a name and a place: businesses, Places to visit, people's places, stations and gaons,
// and the OpenStreetMap / Wikidata temples, forts and villages (data/map-places.json, if it loads). `g` says what it is.
async function mapIndex() {
  const [data, spots] = await Promise.all([loadMapPlaces(), loadSpots()]);
  MAPP.placesFailed = !data;
  const out = [];
  allBiz().forEach(b => out.push({ g: 'biz', cat: b.cat, n: b.name, k: bizType(b), w: `${b.gaon}, ${stName(b.station)}`, ll: [b.lat, b.lng], biz: b.id, rank: 0 }));
  (CACHE.places || []).forEach(p => out.push({ g: 'pt', pt: p.type, n: p.name_en, mr: p.name_mr, k: t(PLACE_TYPE[p.type][0]), w: stName(p.station), ll: [p.lat, p.lng], place: p.slug, rank: 1 }));
  (spots || []).forEach(s => out.push({ g: 'sp', sk: s.kind, n: s.name, mr: s.name_mr, k: spotKind(s), w: t('sp.by') + ' @' + (s.author_username || 'user'), ll: [s.lat, s.lng], spot: s.id, rank: 2 }));
  STATIONS.forEach(st => {
    out.push({ g: 'st', n: st.en, mr: st.mr, k: t('mp.station'), w: st.dist || '', ll: [st.lat, st.lng], z: 13, rank: 3 });
    st.gaons.forEach(g => out.push({ g: 'gaon', n: g.name, k: t('Village'), w: stName(st.k), ll: [g.lat, g.lng], z: 15, rank: 4 }));
  });
  if (data) ['t', 'h', 'v'].forEach(k => (data[k] || []).forEach(([name, mr, lat, lng, kind]) => {
    if (name || mr) out.push({ g: 'osm', l: k, ok: kind || '', n: name, mr, k: t(MAP_KIND[kind] || MAPP_KINDS[kind] || (k === 't' ? 'Temple' : 'Village')), ll: [lat, lng], z: 16, rank: 5 });
  }));
  out.forEach(e => { e.s = ((e.n || '') + ' ' + (e.mr || '')).toLowerCase(); });
  return out;
}

// "What" in a search: the place types of the home search (parseQuery's ptype) plus villages, and Marathi words.
const MAPP_WANT = {
  beach: e => (e.g === 'pt' && e.pt === 'beach') || (e.g === 'sp' && e.sk === 'beach'),
  fort: e => (e.g === 'pt' && e.pt === 'fort') || (e.g === 'osm' && e.l === 'h' && /fort|castle/.test(e.ok)) || (e.g === 'sp' && e.sk === 'fort'),
  temple: e => (e.g === 'pt' && e.pt === 'temple') || (e.g === 'osm' && e.l === 't') || (e.g === 'sp' && e.sk === 'temple'),
  nature: e => (e.g === 'pt' && e.pt === 'nature') || (e.g === 'sp' && ['waterfall', 'viewpoint', 'water'].includes(e.sk)),
  heritage: e => (e.g === 'pt' && (e.pt === 'heritage' || e.pt === 'fort')) || (e.g === 'osm' && e.l === 'h') || (e.g === 'sp' && e.sk === 'fort'),
  activity: e => e.g === 'pt' && e.pt === 'activity',
  village: e => (e.g === 'osm' && e.l === 'v') || e.g === 'gaon' || (e.g === 'sp' && e.sk === 'village'),
};
const MAPP_WORDS = [[/\b(villages?|vadis?|wadis?|gaons?)\b|गाव|वाडी|वाड्या/, 'village'], [/किल्ल|गड\b/, 'fort'], [/मंदिर|देऊळ|देवस्थान/, 'temple'],
  [/किनार|बीच|चौपाटी/, 'beach'], [/धबधब|निसर्ग/, 'nature']];
const kmLL = (a, b) => Math.hypot((b[1] - a[1]) * 111.32 * Math.cos(a[0] * Math.PI / 180), (b[0] - a[0]) * 110.57);

// "beaches in kudal": the kind of place asked for, nearest first around the place named (or the map's middle).
function mapSmart(q) {
  if (!MAPP.index || typeof parseQuery !== 'function') return null;
  const p = parseQuery(q), low = q.toLowerCase();
  const want = (MAPP_WORDS.find(([re]) => re.test(low)) || [])[1] || p.ptype || '';
  const cat = !want && p.cat ? p.cat : '';
  if (!want && !cat) return null;
  const st = ST[p.station], g = st && p.gaon ? st.gaons.find(x => x.name === p.gaon) : null;
  const inDist = p.dist ? STATIONS.filter(s => s.dist === p.dist) : [];
  const where = g ? { ll: [g.lat, g.lng], name: g.name }
    : st ? { ll: [st.lat, st.lng], name: stName(st.k) }
    : inDist.length ? { ll: [inDist.reduce((a, s) => a + s.lat, 0) / inDist.length, inDist.reduce((a, s) => a + s.lng, 0) / inDist.length], name: distName(p.dist) }
    : null;
  const c = LIVE.page?.map.getCenter(), from = where ? where.ll : c ? [c.lat, c.lng] : [16.4, 73.5];
  const test = cat ? (e => e.g === 'biz' && e.cat === cat) : MAPP_WANT[want];
  const all = MAPP.index.filter(test).map(e => ({ ...e, km: kmLL(from, e.ll) })).sort((a, b) => a.km - b.km);
  const near = all.filter(e => e.km <= MAPP_NEAR_KM);
  const what = cat ? catName(cat) : t('mp.w.' + want);
  return { items: (near.length ? near : all).slice(0, 25), near: near.length > 0, where, what, total: near.length };
}
function mapFind(q) {
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length || !MAPP.index) return [];
  const hits = MAPP.index.filter(e => words.every(w => e.s.includes(w)));
  const score = e => (e.s.startsWith(words[0]) ? 0 : e.s.includes(' ' + words[0]) ? 1 : 2) * 10 + e.rank;
  return hits.sort((a, b) => score(a) - score(b) || (a.n || '').length - (b.n || '').length).slice(0, 8);
}
// A name in the page's language, or in Marathi when the person typed in Marathi.
const mapName = e => ((S.lang === 'mr' || /[ऀ-ॿ]/.test(MAPP.q)) && e.mr) || e.n || e.mr;
const low = w => S.lang === 'mr' ? w : w.toLowerCase(); // "No beaches within…"
const mapKm = km => km < 1 ? `${Math.round(km * 1000)} m` : `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
// The list under the search box. "what + where" first; otherwise names that match every word.
function mapList(q) {
  const list = $('#mapq-list'); if (!list) return null;
  if (!q.trim()) { list.hidden = true; MAPP.found = []; return null; }
  const smart = mapSmart(q), found = smart ? smart.items : mapFind(q);
  MAPP.found = found;
  list.hidden = false;
  const head = smart ? `<li class="head"><b>${esc(smart.near
      ? (smart.where ? t('mp.nearT', { what: smart.what, where: smart.where.name, n: smart.total }) : t('mp.nearHere', { what: smart.what, n: smart.total }))
      : (smart.where ? t('mp.nearestT', { what: low(smart.what), where: smart.where.name, km: MAPP_NEAR_KM }) : t('mp.nearestHere', { what: low(smart.what) })))}</b>
      ${found.length > 1 ? `<button type="button" class="btn link xs" data-mapall="1">${t('mp.showAll')}</button>` : ''}</li>` : '';
  list.innerHTML = head + (found.length ? found.slice(0, smart ? 10 : 8).map((e, i) => `<li><button type="button" data-mapgo="${i}"><b>${esc(mapName(e))}</b>
      <small>${esc(e.k)}${e.w ? ' · ' + esc(e.w) : ''}${e.km != null ? ' · ' + mapKm(e.km) : ''}</small></button></li>`).join('')
    : `<li class="none">${esc(t('mp.none', { q: q.trim() }))}</li>`)
    + (MAPP.placesFailed ? `<li class="none">${esc(t('mp.noLayers'))}</li>` : '');
  return smart;
}
// Rings around every result of a "what + where" search, and the map fitted to them; a tap on a ring opens its card.
function mapShowAll() {
  const map = LIVE.page?.map, found = MAPP.found || []; if (!map || !found.length) return;
  $('#mapq-list').hidden = true;
  mapClearRings();
  MAPP.hl = L.layerGroup(found.map(e => L.circleMarker(e.ll, { radius: 14, color: '#C2410C', weight: 3, fillColor: '#C2410C', fillOpacity: .12 })
    .on('click', () => mapGo(e, true)))).addTo(map);
  map.fitBounds(L.latLngBounds(found.map(e => e.ll)), { padding: [60, 60], maxZoom: 14 });
}
function mapClearRings() { if (MAPP.hl && LIVE.page) LIVE.page.map.removeLayer(MAPP.hl); MAPP.hl = null; }
// Fly to a result and open its card: a business pin's own popup; for everything else a popup at the spot.
function mapGo(e, keepRings) {
  const map = LIVE.page?.map; if (!map || !e) return;
  $('#mapq-list').hidden = true;
  if (!keepRings) mapClearRings();
  map.setView(e.ll, Math.max(map.getZoom(), e.z || 16), { animate: false });
  if (e.biz && LIVE.page.markers[e.biz]) { LIVE.page.swap(); LIVE.page.markers[e.biz].openPopup(); return; }
  if (e.spot) { const s = spotById(e.spot); if (s) L.popup({ maxWidth: 240, className: 'mlpop' }).setLatLng(e.ll).setContent(spotPopup(s)).openOn(map); return; }
  L.popup({ maxWidth: 240 }).setLatLng(e.ll).setContent(`<b>${esc(mapName(e))}</b><br><small>${esc(e.k)}${e.w ? ' · ' + esc(e.w) : ''}</small>`
    + `<div class="macts">${e.place ? `<button type="button" class="btn link xs" data-place="${esc(e.place)}">${t('mp.open')}</button>` : ''}${dirBtn(e.ll[0], e.ll[1])}</div>`).openOn(map);
}
// Enter, or words brought from Home: show every match of a "what + where" search, or go to the best name match.
function mapSearch(q) {
  const smart = mapList(q);
  if (smart) mapShowAll(); else if (MAPP.found.length) mapGo(MAPP.found[0]);
}

function drawMapPage() {
  const box = $('#lmap-page'); if (!box || !liveOK()) return;
  const map = newLiveMap('lmap-page', { wheel: 'free' });
  wirePopups(map);
  const { markers, swap } = bizLayers(map, allBiz(), { region: true, onCluster: (k, ll) => map.setView(ll, 12) });
  // Everything is shown on the Maps page until the person chooses their own layers.
  if (store.get('mapLayers', null) === null) store.set('mapLayers', Object.keys(MAP_LAYERS));
  addPlaceLayers(map, innerWidth < 600 ? 'bottomright' : 'topright'); // on phones the layer boxes would cover the cards
  if (MAPP.view) map.setView(MAPP.view.c, MAPP.view.z, { animate: false });
  else map.fitBounds(STATIONS.map(s => [s.lat, s.lng]), { padding: [20, 20] });
  swap();
  map.on('moveend', () => { MAPP.view = { c: map.getCenter(), z: map.getZoom() }; });
  LIVE.page = { map, markers, swap }; MAPP.hl = null;
  addTiles(map, () => { dropLive('page'); box.innerHTML = `<div class="empty">${ic('map')}<h3>${t('mp.failT')}</h3><p>${t('mp.fail')}</p></div>`; });
  mapIndex().then(ix => {
    MAPP.index = ix;
    if (!$('#mapq') || !MAPP.q) return;
    if (MAPP.auto) mapSearch(MAPP.q); else mapList(MAPP.q);
    MAPP.auto = false;
  });
}

let mapqTimer;
document.addEventListener('input', e => {
  if (e.target.id !== 'mapq') return;
  MAPP.q = e.target.value;
  clearTimeout(mapqTimer); mapqTimer = setTimeout(() => mapList(MAPP.q), 150);
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'mapq-form') return;
  e.preventDefault();
  mapSearch(MAPP.q = $('#mapq').value);
});
document.addEventListener('click', e => {
  const el = e.target.closest('[data-mapgo],[data-mapall],[data-qmap]'); if (!el) return;
  if ('mapgo' in el.dataset) { mapGo((MAPP.found || [])[+el.dataset.mapgo]); return; }
  if ('mapall' in el.dataset) { mapShowAll(); return; }
  // The Map button next to Search on Home: open the Maps page at what was typed.
  const inp = el.closest('form')?.querySelector('.q-in');
  MAPP.q = inp ? inp.value.trim() : ''; MAPP.auto = !!MAPP.q; MAPP.view = null;
  go('map');
});

const MAPP_T = {
  en: { 'mp.title': 'Map', 'mp.label': 'Search the map', 'mp.ph': 'e.g. beaches in Kudal, fort near Malvan, Pinguli', 'mp.none': 'Nothing found for “{q}”.',
    'mp.noLayers': 'Temples, forts and villages could not load. Other places can still be found.', 'mp.open': 'Open the place page', 'mp.station': 'Railway station',
    'mp.failT': 'The map could not load', 'mp.fail': 'Check your internet connection and open the map again.',
    'mp.nearT': '{what} near {where} ({n})', 'mp.nearHere': '{what} on this part of the map ({n})', 'mp.nearestT': 'No {what} within {km} km of {where}. The nearest:',
    'mp.nearestHere': 'Nearest {what}', 'mp.showAll': 'Show all on the map',
    'mp.w.beach': 'Beaches', 'mp.w.fort': 'Forts', 'mp.w.temple': 'Temples', 'mp.w.nature': 'Nature spots', 'mp.w.heritage': 'Heritage places',
    'mp.w.activity': 'Activities', 'mp.w.village': 'Villages and vadis' },
  mr: { 'mp.title': 'नकाशा', 'mp.label': 'नकाशावर शोधा', 'mp.ph': 'उदा. कुडाळमधील किनारे, मालवण किल्ला, पिंगुळी', 'mp.none': '“{q}” सापडले नाही.',
    'mp.noLayers': 'मंदिरे, किल्ले व गावे लोड झाली नाहीत. इतर ठिकाणे तरीही शोधता येतात.', 'mp.open': 'ठिकाणाचे पान उघडा', 'mp.station': 'रेल्वे स्टेशन',
    'mp.failT': 'नकाशा लोड झाला नाही', 'mp.fail': 'इंटरनेट तपासा आणि नकाशा पुन्हा उघडा.',
    'mp.nearT': '{where} जवळ {what} ({n})', 'mp.nearHere': 'नकाशाच्या या भागात {what} ({n})', 'mp.nearestT': '{where} पासून {km} किमीमध्ये {what} नाहीत. सर्वात जवळचे:',
    'mp.nearestHere': 'सर्वात जवळचे {what}', 'mp.showAll': 'सर्व नकाशावर दाखवा',
    'mp.w.beach': 'समुद्रकिनारे', 'mp.w.fort': 'किल्ले', 'mp.w.temple': 'मंदिरे', 'mp.w.nature': 'निसर्गस्थळे', 'mp.w.heritage': 'वारसा स्थळे',
    'mp.w.activity': 'उपक्रम', 'mp.w.village': 'गावे व वाड्या' },
};
