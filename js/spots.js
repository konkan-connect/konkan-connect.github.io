// People add places to the map (owner, 2026-10-19): temples, forts, villages and vadis, or any other place.
// Needed: 3 to 5 photos, the name, and the phone's live location at the place, which stays as the place's fixed
// location (it cannot be typed in or moved). Details are optional. 5 points for each place added.
// Temples and villages may instead be placed by tapping the spot on a map from anywhere (eng review D5); those give
// their 5 points only when the admin confirms them in admin.exe (D6).
// Database: migrations 0025 and 0026 (spots, points; limits and checks live there). Photos are made ~1000 px on the
// phone and go to the public 'spots' bucket. The map layers in index.html (addPlaceLayers) draw these places with a photo.
const SPOT = { list: null, loading: null, draft: null };
const SPOT_COLS = 'id,user_id,author_username,kind,name,name_mr,details,lat,lng,photos,created_at,located_by,checked';
const SPOT_MAP_KINDS = ['temple', 'village']; // may be placed on the map; the database allows only these (0026)
// kind -> [label, map layer]: t temples, h forts and history, v villages and vadis, o other places
const SPOT_KINDS = { temple: ['Temple', 't'], fort: ['Fort or historic place', 'h'], village: ['Village or vadi', 'v'], beach: ['Beach', 'o'],
  waterfall: ['Waterfall', 'o'], viewpoint: ['Viewpoint', 'o'], water: ['Lake, river or dam', 'o'], church: ['Church', 'o'], mosque: ['Mosque or dargah', 'o'], other: ['Other place', 'o'] };
const SPOT_BOX = { s: 15.6, n: 22.1, w: 72.6, e: 80.9 }; // Maharashtra (the database checks the same, migration 0059)
const SPOT_MAX_ACC = 100; // metres: a looser fix is not taken as the place's location
const spotUrl = p => sb.storage.from('spots').getPublicUrl(p).data.publicUrl;
const spotLayer = s => (SPOT_KINDS[s.kind] || SPOT_KINDS.other)[1];
const spotName = s => (S.lang === 'mr' && s.name_mr) || s.name;
const spotKind = s => t('sp.k.' + (SPOT_KINDS[s.kind] ? s.kind : 'other'));
const spotById = id => (SPOT.list || []).find(s => s.id === id);

// All places people added (a few thousand at most). Until migration 0025 is in, the table is missing: then none.
function loadSpots(force) {
  if (force) SPOT.loading = null;
  return SPOT.loading ||= !sb ? Promise.resolve(SPOT.list = [])
    : sb.from('spots').select(SPOT_COLS).eq('hidden', false).order('created_at', { ascending: false }).limit(5000)
      .then(({ data, error }) => (SPOT.list = error ? [] : data), () => (SPOT.list = []));
}
// The popup on the map: first photo, name, kind, who added it, and a button for all photos and details.
function spotPopup(s) {
  return `<div class="sppop"><img src="${esc(spotUrl(s.photos[0]))}" alt="" loading="lazy"><b>${esc(spotName(s))}</b><br>
    <small>${esc(spotKind(s))} · ${t('sp.by')} @${esc(s.author_username || 'user')}</small>${s.located_by === 'map' ? `<br><small class="spmap">${t('sp.onMap')}</small>` : ''}
    <div class="macts"><button type="button" class="btn link xs" data-spot="${esc(s.id)}">${t('sp.see')}</button>${dirBtn(s.lat, s.lng)}</div></div>`;
}
function spotOpen(id) {
  const s = spotById(id); if (!s) return;
  const mine = S.user && S.user.id === s.user_id;
  openModal(`<h2>${esc(spotName(s))}</h2>${s.name_mr && S.lang !== 'mr' ? `<p class="fine" lang="mr" style="margin-top:-6px">${esc(s.name_mr)}</p>` : ''}
    <div class="spstrip">${s.photos.map(p => `<img src="${esc(spotUrl(p))}" alt="${esc(spotName(s))}" loading="lazy">`).join('')}</div>
    <p><b>${esc(spotKind(s))}</b> · ${t('sp.by')} @${esc(s.author_username || 'user')} · ${fmtDate(Date.parse(s.created_at))}${s.located_by === 'map' ? ` · <span class="spmap">${t('sp.onMap')}</span>` : ''}</p>
    ${s.details ? `<p class="spdet">${esc(s.details)}</p>` : ''}
    <div class="acts" style="margin-top:12px"><a class="btn primary sm" href="${dirLink(s.lat, s.lng)}" target="_blank" rel="noopener">${ic('navi')}${t('sp.dir')}</a>
      ${mine ? `<button type="button" class="btn danger sm" data-spdel="${esc(s.id)}">${ic('trash')}${t('sp.del')}</button>`
        : `<button type="button" class="btn ghost sm" data-spreport="${esc(s.id)}">${ic('flag')}${t('sp.report')}</button>`}</div>`);
}
function spotReport(id) {
  if (needLogin(t('bt.loginReport'))) return;
  S.reportTarget = { type: 'spot', id };
  openModal(`<h2>${t('sp.reportT')}</h2><form class="form" id="reportform">${['Fake or not a real place', 'Wrong location on the map', 'Someone else\'s photos', 'Not suitable for everyone', 'Already on the map'].map((r, i) => `<label class="check"><input type="radio" name="why" value="${r}" ${i === 0 ? 'checked' : ''}> ${r}</label>`).join('')}
    <button type="submit" class="btn primary block">Send report</button><p class="fine">The Maharashtra Connect admin checks every report in admin.exe.</p></form>`);
}
async function spotDelete(id) {
  const s = spotById(id); if (!s || !confirm(t('sp.delAsk'))) return;
  const { error } = await sb.from('spots').delete().eq('id', id);
  if (error) { toast(niceError(error)); return; }
  sb.storage.from('spots').remove(s.photos).catch(() => {});
  SPOT.list = SPOT.list.filter(x => x.id !== id);
  closeModal(); toast(t('sp.deleted')); render();
}

/* ---------- adding a place ---------- */
function spotAddOpen() {
  if (needLogin(t('sp.login'))) return;
  SPOT.draft = { photos: [], loc: null };
  dropLive('sppick');
  openModal(`<h2>${t('sp.add')}</h2><p class="fine" style="margin-top:-6px">${t('sp.intro')}</p>
    <form class="form" id="spotform" novalidate>
      <div class="fld"><label for="sp-kind">${t('sp.f.kind')}</label><select class="inp" id="sp-kind">${Object.keys(SPOT_KINDS).map(k => `<option value="${k}">${t('sp.k.' + k)}</option>`).join('')}</select></div>
      <div class="fld"><label>${t('sp.f.loc')}</label><button type="button" class="btn ghost block" data-sploc="1">${ic('pin')}${t('sp.locBtn')}</button>
        <button type="button" class="btn ghost block" data-sppick="1" style="margin-top:8px">${ic('map')}${t('sp.pickBtn')}</button>
        <div id="sp-pick" class="sppick" hidden></div><p class="fine" id="sp-loc" aria-live="polite">${t('sp.locHint')}</p></div>
      <div class="fld"><label for="sp-file">${t('sp.f.photos')}</label><label class="btn ghost block" for="sp-file">${ic('camera')}${t('sp.pick')}</label>
        <input type="file" id="sp-file" accept="image/*" multiple hidden><div id="sp-photos" class="spphotos"></div></div>
      <div class="fld"><label for="sp-name">${t('sp.f.name')}</label><input class="inp" id="sp-name" maxlength="80" autocomplete="off" placeholder="${t('sp.namePh')}"></div>
      <div class="fld"><label for="sp-mr">${t('sp.f.mr')}</label><input class="inp" id="sp-mr" maxlength="80" lang="mr" autocomplete="off"></div>
      <div class="fld"><label for="sp-det">${t('sp.f.det')}</label><textarea class="inp" id="sp-det" maxlength="1000" rows="3" placeholder="${t('sp.detPh')}"></textarea></div>
      <p class="err" id="sp-err" hidden></p>
      <button class="btn primary block" type="submit">${t('sp.submit')}</button>
      <p class="fine">${t('sp.rules')}</p>
    </form>`, spotKindChange);
}
// Temples and villages may be picked on the map; any other kind needs the phone's location at the place, so a spot
// picked on the map is dropped when the kind changes to one of those.
function spotKindChange() {
  const d = SPOT.draft, kind = $('#sp-kind')?.value, mapOk = SPOT_MAP_KINDS.includes(kind), pickBtn = $('[data-sppick]');
  if (!d || !pickBtn) return;
  pickBtn.hidden = !mapOk;
  if (!mapOk && d.loc?.by === 'map') {
    d.loc = null; $('#sp-pick').hidden = true; dropLive('sppick');
    const out = $('#sp-loc'); out.classList.remove('ok'); out.textContent = t('sp.gpsOnly');
  }
}
// A small map in the form: zoom in close and tap where the temple or village is (drag the pin to adjust).
function spotPickOpen() {
  const box = $('#sp-pick'), d = SPOT.draft; if (!box || !d || !liveOK()) return;
  box.hidden = false;
  if (LIVE.sppick) return;
  const st = S.user && ST[S.user.station], at = d.loc ? [d.loc.lat, d.loc.lng] : st ? [st.lat, st.lng] : [16.4, 73.5];
  const map = newLiveMap('sp-pick');
  map.setView(at, d.loc ? 17 : st ? 13 : 8);
  let marker = null;
  const out = $('#sp-loc');
  out.classList.remove('ok'); out.textContent = t('sp.pickHint');
  const setSpot = async ll => {
    if (map.getZoom() < 15) { out.classList.remove('ok'); out.textContent = t('sp.pickZoom'); return; }
    if (marker) marker.setLatLng(ll); else marker = L.marker(ll, { draggable: true, autoPan: true }).addTo(map).on('dragend', () => setSpot(marker.getLatLng()));
    d.loc = null; out.classList.remove('ok');
    const { data: inside, error } = await sb.rpc('in_konkan', { p_lat: ll.lat, p_lng: ll.lng }).then(r => r, () => ({ error: true }));
    const outside = error ? ll.lat < SPOT_BOX.s || ll.lat > SPOT_BOX.n || ll.lng < SPOT_BOX.w || ll.lng > SPOT_BOX.e : inside === false;
    if (outside) { out.textContent = t('sp.locOut'); return; }
    d.loc = { lat: ll.lat, lng: ll.lng, acc: null, by: 'map' };
    out.classList.add('ok'); out.innerHTML = `${ic('check')}${esc(t('sp.pickOk'))}`;
  };
  map.on('click', e => setSpot(e.latlng));
  LIVE.sppick = { map };
  addTiles(map, () => { dropLive('sppick'); box.hidden = true; out.textContent = t('mp.fail'); });
}
// The place's location is the phone's live location now; it is not taken if it is rough or outside Konkan and Goa.
function spotLocate(btn) {
  const out = $('#sp-loc'), d = SPOT.draft; if (!out || !d) return;
  if (!navigator.geolocation) { out.textContent = t('sp.locNone'); return; }
  busy(btn, true, t('sp.locWait'));
  navigator.geolocation.getCurrentPosition(async p => {
    const { latitude: lat, longitude: lng, accuracy } = p.coords, acc = Math.round(accuracy);
    d.loc = null; out.classList.remove('ok');
    // Within 25 km of a Konkan or Goa station or gaon (the database's own check; the box is only a fallback)
    const { data: inside, error } = await sb.rpc('in_konkan', { p_lat: lat, p_lng: lng }).then(r => r, () => ({ error: true }));
    busy(btn, false);
    const outside = error ? lat < SPOT_BOX.s || lat > SPOT_BOX.n || lng < SPOT_BOX.w || lng > SPOT_BOX.e : inside === false;
    if (outside) { out.textContent = t('sp.locOut'); return; }
    if (acc > SPOT_MAX_ACC) { out.textContent = t('sp.locRough', { m: acc }); return; }
    d.loc = { lat, lng, acc, by: 'gps' };
    $('#sp-pick').hidden = true; dropLive('sppick');
    out.classList.add('ok');
    out.innerHTML = `${ic('check')}${esc(t('sp.locOk', { m: acc }))} <a href="${osmLink(lat, lng)}" target="_blank" rel="noopener">${t('sp.locSee')}</a>`;
  }, e => { busy(btn, false); out.textContent = e.code === 1 ? t('sp.locDenied') : t('sp.locFail'); },
  { enableHighAccuracy: true, timeout: 25000, maximumAge: 0 });
}
function spotPhotos(files) {
  const d = SPOT.draft; if (!d) return;
  const room = 5 - d.photos.length;
  Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, room).forEach(f => readImage(f, 1000, url => { if (d.photos.length < 5) { d.photos.push(url); spotThumbs(); } }));
  if (files.length > room) toast(t('sp.max5'));
}
function spotThumbs() {
  const box = $('#sp-photos'), d = SPOT.draft; if (!box || !d) return;
  box.innerHTML = d.photos.map((u, i) => `<span><img src="${u}" alt=""><button type="button" data-sprm="${i}" aria-label="${t('sp.rm')}">${ic('x')}</button></span>`).join('')
    + `<small>${t('sp.count', { n: d.photos.length })}</small>`;
}
async function spotSubmit(f) {
  const err = msg => { const e = $('#sp-err'); e.hidden = false; e.textContent = msg; };
  const d = SPOT.draft, name = $('#sp-name').value.trim(); $('#sp-err').hidden = true;
  if (!d.loc) return err(t('sp.needLoc'));
  if (d.photos.length < 3) return err(t('sp.need3'));
  if (name.length < 2) return err(t('sp.needName'));
  const btn = $('button[type="submit"]', f); busy(btn, true, t('sp.adding'));
  const paths = [];
  try {
    const { data: room } = await sb.rpc('spot_room');
    if (room === false) throw new Error(t('sp.paused'));
    for (const url of d.photos) {
      const blob = await (await fetch(url)).blob();
      const path = `${S.user.id}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}.jpg`;
      const up = await sb.storage.from('spots').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
      if (up.error) throw up.error;
      paths.push(path);
    }
    const byMap = d.loc.by === 'map';
    const { data, error } = await sb.from('spots').insert({ user_id: S.user.id, kind: $('#sp-kind').value, name, name_mr: $('#sp-mr').value.trim() || null,
      details: $('#sp-det').value.trim() || null, lat: d.loc.lat, lng: d.loc.lng, accuracy_m: byMap ? null : d.loc.acc, located_by: byMap ? 'map' : 'gps', photos: paths })
      .select(SPOT_COLS).single();
    if (error) throw error;
    const { data: pts } = await sb.rpc('my_points');
    (SPOT.list ||= []).unshift(data); SPOT.draft = null; dropLive('sppick');
    store.set('mapLayers', [...new Set([...store.get('mapLayers', []), spotLayer(data)])]); // show the layer it is on
    closeModal(); toast(byMap ? t('sp.addedMap') : t('sp.added', { n: pts ?? 5 })); render();
  } catch (e) {
    if (paths.length) sb.storage.from('spots').remove(paths).catch(() => {});
    busy(btn, false); err(niceError(e));
  }
}
// "My points" on the account page; the number fills in when it arrives.
function spotPointsPanel() {
  if (sb && S.user) sb.rpc('my_points').then(({ data, error }) => { const el = document.getElementById('sp-points'); if (el && !error) el.textContent = data ?? 0; });
  return `<div class="panel"><h2>${ic('star')}${t('sp.points')}</h2><p class="sppts"><b id="sp-points">…</b></p><p class="fine" style="margin-bottom:10px">${t('sp.pointsHow')}</p>
    <button type="button" class="btn ghost sm" data-spadd="1">${ic('plus')}${t('sp.add')}</button></div>`;
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-spadd],[data-spot],[data-sploc],[data-sppick],[data-sprm],[data-spdel],[data-spreport]');
  if (!el) return;
  const d = el.dataset;
  if (d.spadd) { e.preventDefault(); closeModal(); spotAddOpen(); return; }
  if (d.spot) { e.preventDefault(); spotOpen(d.spot); return; }
  if (d.sploc) { spotLocate(el); return; }
  if (d.sppick) { spotPickOpen(); return; }
  if (d.sprm) { SPOT.draft.photos.splice(+d.sprm, 1); spotThumbs(); return; }
  if (d.spdel) { spotDelete(d.spdel); return; }
  if (d.spreport) { spotReport(d.spreport); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'sp-file') { spotPhotos(e.target.files); e.target.value = ''; }
  else if (e.target.id === 'sp-kind') spotKindChange();
});
document.addEventListener('submit', e => { if (e.target.id === 'spotform') { e.preventDefault(); spotSubmit(e.target); } });

const SPOT_T = {
  en: { 'sp.add': 'Add a place', 'sp.addS': 'Temples, forts, villages, beaches… +5 points each',
    'sp.intro': 'Stand at the place and use your location: it stays as the place location. A temple or village can also be picked on the map. 5 points for each place (for a spot picked on the map, after the admin checks it).',
    'sp.f.loc': '2. Location', 'sp.locBtn': 'Use my location here', 'sp.locHint': 'Turn on location (GPS) and stand at the place.',
    'sp.locWait': 'Finding you…', 'sp.locOk': 'Location taken (±{m} m). It stays as the place\'s location.', 'sp.locSee': 'See it',
    'sp.locRough': 'Your location is only known to ±{m} m. Turn on GPS, step outside and try again.',
    'sp.locOut': 'You are outside Maharashtra. Places can be added only here.', 'sp.locDenied': 'Location is blocked. Allow location for this site and try again.',
    'sp.locFail': 'Could not find your location. Turn on GPS and try again.', 'sp.locNone': 'This phone or browser cannot share its location.',
    'sp.f.photos': '3. Photos (3 to 5)', 'sp.pick': 'Add photos', 'sp.count': '{n} of 3–5 photos', 'sp.rm': 'Remove photo', 'sp.max5': 'Up to 5 photos.',
    'sp.f.kind': '1. What is it?', 'sp.f.name': '4. Name of the place', 'sp.namePh': 'e.g. Shri Dev Rameshwar Mandir',
    'sp.f.mr': 'Name in Marathi (optional)', 'sp.f.det': 'Details (optional)', 'sp.detPh': 'History, festival, timings, how to reach…',
    'sp.submit': 'Add the place · +5 points', 'sp.adding': 'Adding…',
    'sp.rules': 'Only your own photos, taken at the place. Fake or copied places are removed and their points taken back. Up to 10 places a day.',
    'sp.needLoc': 'Set the location first: "Use my location here" at the place, or for a temple or village, pick the spot on the map.',
    'sp.pickBtn': 'Pick the spot on the map', 'sp.pickHint': 'Zoom in close and tap where the place is. Drag the pin to adjust.',
    'sp.pickZoom': 'Zoom in closer (street level) before tapping the spot.', 'sp.pickOk': 'Spot picked on the map.',
    'sp.gpsOnly': 'For this kind of place, stand there and use your location.', 'sp.onMap': 'Spot picked on map',
    'sp.addedMap': 'Place added. It is on the map now; you get 5 points when the admin checks it.', 'sp.need3': 'Add at least 3 photos of the place.', 'sp.needName': 'Write the name of the place.',
    'sp.paused': 'Adding places is paused for a few days. Please try again later.', 'sp.added': 'Place added. +5 points! You now have {n} points.',
    'sp.login': 'Log in to add a place. It is free, and you get 5 points for each place.',
    'sp.by': 'added by', 'sp.see': 'Photos and details', 'sp.dir': 'Directions', 'sp.del': 'Delete', 'sp.report': 'Report',
    'sp.reportT': 'Report this place', 'sp.delAsk': 'Delete this place? Its 5 points go too.', 'sp.deleted': 'Place deleted.',
    'sp.points': 'My points', 'sp.pointsHow': 'You get 5 points for each place you add to the map (for a spot picked on the map, after the admin checks it).',
    'sp.k.temple': 'Temple', 'sp.k.fort': 'Fort or historic place', 'sp.k.village': 'Village or vadi', 'sp.k.beach': 'Beach', 'sp.k.waterfall': 'Waterfall',
    'sp.k.viewpoint': 'Viewpoint', 'sp.k.water': 'Lake, river or dam', 'sp.k.church': 'Church', 'sp.k.mosque': 'Mosque or dargah', 'sp.k.other': 'Other place' },
  mr: { 'sp.add': 'ठिकाण जोडा', 'sp.addS': 'मंदिरे, किल्ले, गावे, किनारे… प्रत्येकी +5 गुण',
    'sp.intro': 'ठिकाणावर उभे राहून फोनचे स्थान वापरा; तेच ठिकाणाचे स्थान राहते. मंदिर किंवा गाव नकाशावरही निवडता येते. प्रत्येक ठिकाणासाठी 5 गुण (नकाशावर निवडलेल्या जागेसाठी अॅडमिनने तपासल्यावर).',
    'sp.f.loc': '2. स्थान', 'sp.locBtn': 'माझे इथले स्थान वापरा', 'sp.locHint': 'लोकेशन (GPS) चालू करा आणि ठिकाणावर उभे राहा.',
    'sp.locWait': 'स्थान शोधत आहे…', 'sp.locOk': 'स्थान घेतले (±{m} मी). हेच ठिकाणाचे स्थान राहील.', 'sp.locSee': 'पाहा',
    'sp.locRough': 'तुमचे स्थान फक्त ±{m} मी इतकेच कळले. GPS चालू करा, बाहेर या आणि पुन्हा प्रयत्न करा.',
    'sp.locOut': 'तुम्ही महाराष्ट्राबाहेर आहात. ठिकाणे फक्त इथेच जोडता येतात.', 'sp.locDenied': 'लोकेशन बंद आहे. या साइटला लोकेशनची परवानगी द्या आणि पुन्हा प्रयत्न करा.',
    'sp.locFail': 'तुमचे स्थान सापडले नाही. GPS चालू करा आणि पुन्हा प्रयत्न करा.', 'sp.locNone': 'हा फोन किंवा ब्राउझर स्थान देऊ शकत नाही.',
    'sp.f.photos': '3. फोटो (3 ते 5)', 'sp.pick': 'फोटो जोडा', 'sp.count': '3–5 पैकी {n} फोटो', 'sp.rm': 'फोटो काढा', 'sp.max5': 'जास्तीत जास्त 5 फोटो.',
    'sp.f.kind': '1. हे काय आहे?', 'sp.f.name': '4. ठिकाणाचे नाव', 'sp.namePh': 'उदा. श्री देव रामेश्वर मंदिर',
    'sp.f.mr': 'मराठीत नाव (ऐच्छिक)', 'sp.f.det': 'माहिती (ऐच्छिक)', 'sp.detPh': 'इतिहास, उत्सव, वेळा, कसे पोहोचायचे…',
    'sp.submit': 'ठिकाण जोडा · +5 गुण', 'sp.adding': 'जोडत आहे…',
    'sp.rules': 'फक्त तुमचे स्वतःचे, ठिकाणी काढलेले फोटो. खोटी किंवा कॉपी केलेली ठिकाणे काढली जातात आणि त्यांचे गुण परत घेतले जातात. दिवसाला 10 ठिकाणे.',
    'sp.needLoc': 'आधी स्थान ठरवा: ठिकाणावर "माझे इथले स्थान वापरा", किंवा मंदिर/गावासाठी नकाशावर जागा निवडा.',
    'sp.pickBtn': 'नकाशावर जागा निवडा', 'sp.pickHint': 'नकाशा मोठा करा आणि ठिकाण जिथे आहे तिथे टॅप करा. पिन ओढून जागा जुळवा.',
    'sp.pickZoom': 'जागा टॅप करण्यापूर्वी नकाशा आणखी मोठा करा (रस्ते दिसतील इतका).', 'sp.pickOk': 'नकाशावर जागा निवडली.',
    'sp.gpsOnly': 'अशा ठिकाणासाठी तिथे उभे राहून तुमचे स्थान वापरा.', 'sp.onMap': 'नकाशावर निवडलेली जागा',
    'sp.addedMap': 'ठिकाण जोडले. ते आता नकाशावर आहे; अॅडमिनने तपासल्यावर तुम्हाला 5 गुण मिळतील.', 'sp.need3': 'ठिकाणाचे किमान 3 फोटो जोडा.', 'sp.needName': 'ठिकाणाचे नाव लिहा.',
    'sp.paused': 'ठिकाणे जोडणे काही दिवस थांबवले आहे. कृपया नंतर प्रयत्न करा.', 'sp.added': 'ठिकाण जोडले. +5 गुण! आता तुमचे {n} गुण.',
    'sp.login': 'ठिकाण जोडण्यासाठी लॉग इन करा. हे मोफत आहे आणि प्रत्येक ठिकाणासाठी 5 गुण मिळतात.',
    'sp.by': 'जोडले', 'sp.see': 'फोटो व माहिती', 'sp.dir': 'रस्ता दाखवा', 'sp.del': 'काढून टाका', 'sp.report': 'तक्रार',
    'sp.reportT': 'या ठिकाणाची तक्रार करा', 'sp.delAsk': 'हे ठिकाण काढायचे? त्याचे 5 गुणही जातील.', 'sp.deleted': 'ठिकाण काढले.',
    'sp.points': 'माझे गुण', 'sp.pointsHow': 'नकाशावर जोडलेल्या प्रत्येक ठिकाणासाठी 5 गुण मिळतात (नकाशावर निवडलेल्या जागेसाठी अॅडमिनने तपासल्यावर).',
    'sp.k.temple': 'मंदिर', 'sp.k.fort': 'किल्ला किंवा ऐतिहासिक ठिकाण', 'sp.k.village': 'गाव किंवा वाडी', 'sp.k.beach': 'समुद्रकिनारा', 'sp.k.waterfall': 'धबधबा',
    'sp.k.viewpoint': 'व्ह्यू पॉइंट', 'sp.k.water': 'तलाव, नदी किंवा धरण', 'sp.k.church': 'चर्च', 'sp.k.mosque': 'मशीद किंवा दर्गा', 'sp.k.other': 'इतर ठिकाण' },
};
