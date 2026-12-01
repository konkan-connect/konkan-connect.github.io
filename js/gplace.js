/* Maharashtra Connect: Google's own list of hotels or restaurants on a hotel or restaurant search (owner's ask, Nov 2026;
   docs/designs/google-hotels-search.md).
   - A hotel or restaurant search shows a small card "From Google" with one button. Nothing from Google loads before the tap.
   - Tap: Google's Place Search element lists the places Google knows for the searched place. Tap one: Google's Place
     Details element shows its name and phone number (the list itself cannot show a phone). Our own "Directions" link,
     under the card and outside it, opens Google Maps for that place.
   - Only Google's Places UI Kit elements are used. Each element is one "Places UI Kit Query" (70,000 free a month).
     Never used here: the Places API, the google.maps.places.Place class, the maps library or any map, an Advanced
     element, Autocomplete.
   - Nothing from Google is stored or sent anywhere (no database, no localStorage, no JSON-LD, no event). The one thing
     kept is the ID of the place that is open, in memory only (GH.placeId), for the Directions link. Google's elements
     draw their own names, phone numbers, logo and attribution; nothing of ours is put over them.
   - A guard against loops and button-mashing, because Google lets nobody cap this API: one browser tab builds at most
     GH_LIMIT Google elements. The count is a plain number, kept in memory and in sessionStorage under "kc.gh".
   - A daily count for the owner (admin Analytics tab, migration 0055): every counted build adds 1 for its kind, 'list' or
     'details', to today's total in our own database (ghRecord). Only the kind is sent: no place, no ID, no words.
   - The card has its own blue colour family (the gh- variables in website/index.html), so it reads as Google's block.
   - GPLACES_KEY (website/index.html) empty = the feature is off: no card, no Google script, no request.
   Marathi lines are a first draft: have a Marathi reader check them.
   A classic script loaded before the main one; it uses the main script's globals only inside functions. */
"use strict";

// The searches that get a Google list: the type key (a key of CATS) -> what to ask Google for. word: put in the text
// query (always English, our own word). type: Google's place type filter (Table A of Google's place types). To add a
// kind, add a line here and its two words to GH_T, English and Marathi: gh.<key> (many) and gh.<key>1 (one).
const GH_KINDS = {
  hotel: { word: 'hotels', type: 'lodging' },
  food: { word: 'restaurants', type: 'restaurant' },
  tours: { word: 'tours and treks', type: 'travel_agency' }, // owner 28 Nov 2026: tours, cars and medical too
  cars: { word: 'car rentals', type: 'car_rental' },
  medical: { word: 'hospitals', type: 'hospital' },
};
const GH_MAX = 6; // places in Google's list
const GH_LIMIT = 12; // Google elements one browser tab may build: every list and every place opened counts (ghCount)
// view: idle (the button), loading (Google's script on its way), list (Google's list), detail (one place).
// search and details are Google's own elements. They are kept here so a redraw of the page puts the same ones back:
// a new element is a new request, and a request is a charge.
// placeId: the ID of the place open in detail, for the Directions link. In memory only, never stored.
// used: how many Google elements this tab has built so far (GH_LIMIT).
const GH = { key: '', view: 'idle', err: '', lib: null, gen: 0, search: null, details: null, request: null, placeId: '', used: ghUsed() };
const ghEl = id => document.getElementById(id);

// The count lives in memory and in sessionStorage ("kc.gh", a plain number, nothing from Google), so a reload of the
// tab does not start it again. A tab without storage still counts in memory.
function ghUsed() { try { return Math.max(0, parseInt(sessionStorage.getItem('kc.gh'), 10) || 0); } catch (e) { return 0; } }
const ghFull = () => GH.used >= GH_LIMIT;
// A Google element is about to be built (a list, or a place opened: each one is a Google request). kind: 'list' or
// 'details'. An element put back after a redraw is not built again, so it does not come here.
function ghCount(kind) {
  GH.used++;
  try { sessionStorage.setItem('kc.gh', String(GH.used)); } catch (e) { /* the count in memory still works */ }
  setTimeout(() => ghRecord(kind), 0); // after the element is built, so the count never delays Google's element
}
// Adds 1 to today's count of Google requests for the owner's Analytics tab (record_google_use, migration 0055). Only the
// kind goes, nothing the visitor typed and nothing from Google. Fire and forget: it never throws and nothing waits for it.
function ghRecord(kind) {
  try { if (GPLACES_KEY && sb) sb.rpc('record_google_use', { p_kind: kind }).then(() => {}, () => {}); } catch (e) { /* only a help for the owner */ }
}
// The words of a kind in the visitor's language, for the lines of the card (What: the same with a capital letter).
const ghWords = cat => { const what = t('gh.' + cat); return { what, What: what.charAt(0).toUpperCase() + what.slice(1), one: t('gh.' + cat + '1') }; };

// What Google is asked: our own place names only (in English), never the words the visitor typed.
function ghQuery(s) {
  const kind = GH_KINDS[s.cat]; if (!kind?.word) return null; // no word: not a kind (a key such as "constructor" comes from the prototype)
  const st = ST[s.station], state = (st ? st.dist : s.dist) === 'Goa' ? 'Goa' : 'Maharashtra';
  const place = s.gaon && st ? [s.gaon, fold(s.gaon).includes(fold(st.en)) ? '' : st.en, state] // "Palolem, Canacona, Goa"
    : st ? [st.en, state]
    : s.dist ? (s.dist === 'Goa' ? ['Goa', 'India'] : [s.dist + ' district', state])
    : ['Maharashtra', 'India'];
  const text = `${kind.word} in ${place.filter(Boolean).join(', ')}`;
  return { key: s.cat + '|' + text, text, type: kind.type };
}

/* ---------- the card, drawn by viewResults() ---------- */
function gPlacesCard(s) {
  try {
    const q = GPLACES_KEY && S.user && ghQuery(s); // logged in only (owner, 22 Nov 2026): it costs money; this covers every way in
    ghSync(q ? q.key : ''); // another place or type: the old Google elements go
    if (!q) return '';
    return `<section class="gh-card" id="gh-card" aria-labelledby="gh-title">
      <h2 class="gh-title" id="gh-title" tabindex="-1">${esc(t('gh.title'))}</h2>
      <p class="gh-help">${esc(t('gh.help', ghWords(s.cat)))}</p>
      <p class="sr" id="gh-live" role="status"></p>
      <div id="gh-ctl">${ghCtl(s)}</div>
      <div class="gh-holder" id="gh-holder" data-keep-en translate="no" hidden></div>
    </section><div class="gh-dir" id="gh-dir">${ghDir(s)}</div>`;
  } catch (e) { return ''; } // never break the results page
}
// What is under the help line: the button, a short message, or the Back button. Once the tab has used its GH_LIMIT
// there is no button, only the limit line (it is also what a refused tap on a place shows, with the list left as it is).
function ghCtl(s) {
  const msg = k => `<p class="gh-msg">${esc(t('gh.' + k, ghWords(s.cat)))}</p>`;
  if (GH.view === 'loading') return msg('loading');
  if (GH.view === 'detail') return `<button type="button" class="btn ghost sm" id="gh-back" data-gh="back">${ic('back')}${esc(t('gh.back'))}</button>`;
  if (GH.view === 'list') return GH.err ? msg(GH.err) : '';
  return (GH.err ? msg(GH.err) : '')
    + (ghFull() ? msg('limit') : `<button type="button" class="btn ghost" id="gh-show" data-gh="show">${ic('search')}${esc(t('gh.show', { ...ghWords(s.cat), where: whereOf(s) }))}</button>`);
}
// Our own "Directions" link, under the card and outside it: it is ours, not Google's, and it reads nothing from Google.
// Shown only while one place is open. A plain link to Google Maps, like the other Directions links of the site: no key,
// no Google script, no charge. Maps opens the place by its ID; the words (what Google was asked, for example "hotels in
// Kudal, Maharashtra") are only a fallback, ignored when the ID is good.
function ghDir(s) {
  const q = ghQuery(s);
  if (GH.view !== 'detail' || !GH.placeId || !q) return '';
  const href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q.text) + '&destination_place_id=' + encodeURIComponent(GH.placeId);
  return `<a class="btn ghost sm" href="${esc(href)}" target="_blank" rel="noopener">${ic('navi')}${esc(t('sp.dir'))}</a>`;
}
// Only the part under the help line and the Directions link are drawn again when the state changes, so Google's
// elements are not moved. The live region (empty in the card from the start, so a screen reader sees its text change)
// says the message line or that a place's details are open.
function ghDraw() {
  const ctl = ghEl('gh-ctl'), live = ghEl('gh-live'), dir = ghEl('gh-dir'); if (!ctl || !live || !dir) return;
  ctl.innerHTML = ghCtl(S.search);
  dir.innerHTML = ghDir(S.search);
  live.textContent = ctl.querySelector('.gh-msg')?.textContent || (GH.view === 'detail' ? t('gh.detail', ghWords(S.search.cat)) : '');
  ghShow();
}
function ghShow() {
  const holder = ghEl('gh-holder'); if (!holder) return;
  if (GH.search) GH.search.hidden = GH.view === 'detail';
  if (GH.details) GH.details.hidden = GH.view !== 'detail';
  holder.hidden = !(GH.search || GH.details);
}
// After render() has drawn the page again (any filter, sort, data load or language change): the same Google elements
// go back into the new card. Nothing is built here, so nothing is counted.
function gPlacesAfter() {
  try {
    const holder = ghEl('gh-holder'); if (!holder) return;
    [GH.search, GH.details].forEach(el => { if (el && el.parentNode !== holder) holder.append(el); });
    ghShow();
  } catch (e) { /* the page works without the card */ }
}

/* ---------- state ---------- */
function ghDispose() {
  GH.gen++; // an answer still on its way belongs to the old search
  [GH.search, GH.details].forEach(el => el && el.remove());
  GH.search = GH.details = GH.request = null;
  GH.view = 'idle'; GH.placeId = ''; // GH.used stays: the limit is for the whole tab
}
function ghSync(key) {
  if (GH.key === key) return;
  ghDispose(); GH.key = key; GH.err = '';
}
// err: the key of the message under the card title (errLoad, errShow or none); the button comes back.
function ghFail(err) { ghDispose(); GH.err = err; ghDraw(); }

/* ---------- Google ---------- */
// Google's script is loaded once, on the first tap. A page that already has google.maps.importLibrary (a test, or
// anything else that loaded it) does not load it again. Nothing here replaces window.google.
function ghLoad() {
  GH.lib ||= (async () => {
    if (!window.google?.maps?.importLibrary) await ghScript();
    await window.google.maps.importLibrary('places'); // never 'maps': that is the paid map
  })().catch(e => { GH.lib = null; throw e; });
  return GH.lib;
}
function ghScript() {
  return new Promise((ok, fail) => {
    window.__ghMapsReady = () => { delete window.__ghMapsReady; ok(); };
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://maps.googleapis.com/maps/api/js?' + new URLSearchParams({ key: GPLACES_KEY, v: 'weekly', loading: 'async', region: 'IN', callback: '__ghMapsReady' });
    s.onerror = () => { delete window.__ghMapsReady; s.remove(); fail(new Error('Google script did not load')); };
    document.head.appendChild(s);
  });
}
// Google's Place Search element: a list of places for the text query. selectable: a tap on a place sends gmp-select.
// A photo, rating and address are shown in the list (photos cost nothing extra: Google bills the list once); Google's attribution is a direct child, outside the template.
function ghSearchHTML(q) {
  return `<gmp-place-search id="gh-search" selectable>
    <gmp-place-text-search-request text-query="${esc(q.text)}" included-type="${q.type}" use-strict-type-filtering max-result-count="${GH_MAX}"></gmp-place-text-search-request>
    <template slot="details-item"><gmp-place-media></gmp-place-media><gmp-place-name></gmp-place-name><gmp-place-rating></gmp-place-rating><gmp-place-address></gmp-place-address></template>
    <gmp-place-attribution light-scheme-color="gray" dark-scheme-color="white"></gmp-place-attribution>
  </gmp-place-search>`;
}
// Google's Place Details element for one place: photos, name, phone, rating, address, website, drawn by Google.
function ghDetailsHTML(id) {
  return `<gmp-place-details id="gh-details">
    <gmp-place-details-place-request place="${esc(id)}"></gmp-place-details-place-request>
    <gmp-place-media></gmp-place-media>
    <gmp-place-name></gmp-place-name>
    <gmp-place-phone-number></gmp-place-phone-number>
    <gmp-place-rating></gmp-place-rating>
    <gmp-place-address></gmp-place-address>
    <gmp-place-website></gmp-place-website>
    <gmp-place-attribution light-scheme-color="gray" dark-scheme-color="white"></gmp-place-attribution>
  </gmp-place-details>`;
}

/* ---------- taps ---------- */
async function ghOpen() {
  const q = GPLACES_KEY && S.user && ghQuery(S.search);
  if (!q || GH.view !== 'idle') return;
  ghSync(q.key);
  if (ghFull()) { ghDraw(); return; } // the limit is reached: no Google script, no element, the card says so
  const gen = GH.gen;
  GH.view = 'loading'; GH.err = ''; ghDraw();
  ghEl('gh-title')?.focus(); // the button just used is gone: keep the focus in the card, not on the page body
  try {
    await ghLoad();
    if (gen !== GH.gen) return; // the place or type changed while Google loaded
    const holder = ghEl('gh-holder');
    if (!holder) { GH.view = 'idle'; return; } // the visitor left the results: no request is made
    holder.hidden = false; // shown before Google's element is made, so it never starts in a hidden box
    ghCount('list');
    holder.insertAdjacentHTML('beforeend', ghSearchHTML(q));
    const el = GH.search = holder.querySelector('gmp-place-search');
    el.addEventListener('gmp-select', e => { if (el === GH.search) ghPick(e.place?.id); });
    el.addEventListener('gmp-load', () => { if (el === GH.search && Array.isArray(el.places) && !el.places.length) ghFail('none'); });
    el.addEventListener('gmp-error', () => { if (el === GH.search) ghFail('errShow'); });
    GH.view = 'list'; ghDraw();
  } catch (e) { if (gen === GH.gen) ghFail('errLoad'); }
}
// A place was picked in Google's list: one Place Details element, made on the first pick and given the new place on
// every later one (a second element would be a second charge). Every pick is a Google request, so it is counted; at
// the limit nothing is built and the list stays as it is, with the limit line above it.
function ghPick(id) {
  const holder = ghEl('gh-holder'); if (!id || !holder || !GH.search) return;
  if (ghFull()) { GH.err = 'limit'; ghDraw(); return; }
  try {
    ghCount('details');
    if (GH.details) GH.request.place = id;
    else {
      holder.insertAdjacentHTML('beforeend', ghDetailsHTML(id));
      const el = GH.details = holder.querySelector('gmp-place-details');
      GH.request = el.querySelector('gmp-place-details-place-request');
      el.addEventListener('gmp-error', () => { if (el === GH.details) ghFail('errShow'); });
    }
    GH.placeId = id;
    GH.view = 'detail'; ghDraw();
    ghEl('gh-back')?.focus();
  } catch (e) { ghFail('errShow'); }
}
function ghBack() { if (GH.view === 'detail') { GH.view = 'list'; GH.placeId = ''; ghDraw(); ghEl('gh-title')?.focus(); } } // Back is gone: focus to the card title
document.addEventListener('click', e => {
  const el = e.target.closest('[data-gh]'); if (!el) return;
  if (el.dataset.gh === 'show') ghOpen(); else if (el.dataset.gh === 'back') ghBack();
});

const GH_T = {
  en: { 'gh.title': 'From Google', 'gh.help': '{What} listed by Google, not by Maharashtra Connect sellers. Tap a {one} to see its phone number.',
    'gh.show': 'Show Google {what} in {where}', 'gh.back': 'Back to the list', 'gh.loading': 'Loading from Google…',
    'gh.errLoad': 'Google could not be reached. Check your internet and try again.', 'gh.errShow': 'Google could not show the {what} now. Try again later.',
    'gh.none': 'Google lists no {what} for this place.', 'gh.detail': 'The {one} details are shown below.',
    'gh.limit': 'You have used the Google list a lot. Try again later, or look at the listings below.',
    'gh.hotel': 'hotels', 'gh.hotel1': 'hotel', 'gh.food': 'restaurants', 'gh.food1': 'restaurant',
    'gh.tours': 'tours and treks', 'gh.tours1': 'tour', 'gh.cars': 'car rentals', 'gh.cars1': 'car rental', 'gh.medical': 'hospitals', 'gh.medical1': 'hospital' },
  mr: { 'gh.title': 'Google कडून', 'gh.help': 'Google वर दिसणारी {what}; ही महाराष्ट्र कनेक्टच्या विक्रेत्यांची नाहीत. फोन नंबर पाहण्यासाठी {one}वर टॅप करा.',
    'gh.show': 'Google वरील {what} दाखवा: {where}', 'gh.back': 'यादीकडे परत', 'gh.loading': 'Google वरून आणत आहोत…',
    'gh.errLoad': 'Google शी संपर्क होऊ शकला नाही. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.', 'gh.errShow': 'Google आत्ता {what} दाखवू शकत नाही. नंतर पुन्हा प्रयत्न करा.',
    'gh.none': 'Google वर या ठिकाणासाठी {what} नाहीत.', 'gh.detail': '{one}ची माहिती खाली दाखवली आहे.',
    'gh.limit': 'तुम्ही Google ची यादी खूप वेळा वापरली आहे. नंतर पुन्हा प्रयत्न करा, किंवा खालील व्यवसाय पहा.',
    'gh.hotel': 'हॉटेल्स', 'gh.hotel1': 'हॉटेल', 'gh.food': 'रेस्टॉरंट्स', 'gh.food1': 'रेस्टॉरंट',
    'gh.tours': 'टूर्स आणि ट्रेक', 'gh.tours1': 'टूर', 'gh.cars': 'भाड्याच्या गाड्या', 'gh.cars1': 'गाडी', 'gh.medical': 'हॉस्पिटल्स', 'gh.medical1': 'हॉस्पिटल' },
};
