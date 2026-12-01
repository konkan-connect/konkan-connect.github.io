/* Maharashtra Connect: paid plans (docs/designs/konkan-payments-plan.md; owner decisions O1-O18; migration 0034).
   - Before the owner's start date (site_settings.paid_start) nothing is sold: people see "Free until <date>" and,
     sellers, what they will pay after it. From the start date: My plan with a Pay button (Razorpay Checkout).
   - Each person sees only their own price (design D20): a seller never sees the buyer plan or other tiers, a buyer
     sees only "Fewer ads". The general price list is on /pricing for people who are not signed in.
   - The price always comes from the database (quote_my_plan); the site's server makes the Razorpay order and the
     database confirms the payment once (functions/[[path]].js, /api/pay/*).
   - In the Android app nothing is paid yet: Google Play's rules need Play billing there (payments plan eng D20),
     which comes later. The app shows the plan and dates only, and never points to another way to pay.
   Marathi lines are a first draft: have a Marathi reader check them.
   A classic script loaded before the main one; it uses the main script's globals only inside functions. */
"use strict";

const PAY = { q: null, rows: {}, status: null, payments: [], failed: false, at: 0, confirming: null };
const PAY_GRACE = 15;
const inr = paise => '₹' + Math.round(paise / 100).toLocaleString('en-IN');
const isoDate = d => d ? fmtDate(Date.parse(d + 'T00:00:00+05:30')) : '';
const daysTo = d => Math.round((Date.parse(d + 'T00:00:00+05:30') - Date.parse(todayIST() + 'T00:00:00+05:30')) / 864e5);
// Yearly prices in paise; the owner may change them (site_settings.plan_prices), the database uses the same numbers.
const PLAN_PRICE = k => +(CACHE.settings?.plan_prices?.[k]) || { tier_1_3: 34800, tier_4_plus: 58800, hotel: 118800, property: 9900, buyer: 22800 }[k];

/* ---------- loading ---------- */
async function loadMyPlan() {
  if (!sb || !S.user) return;
  const [q, rows, st, pays] = await Promise.all([
    sb.rpc('quote_my_plan'), sb.rpc('my_plan_rows'),
    sb.from('plan_status').select('seller_tier,seller_until,buyer_until,discount_pct,discount_until').eq('user_id', S.user.id).maybeSingle(),
    sb.from('payments').select('id,method,amount_paise,status,created_at,paid_at,razorpay_payment_id').eq('user_id', S.user.id).order('created_at', { ascending: false }).limit(20),
  ]);
  PAY.failed = !!q.error; // before migration 0034 these calls fail: no plan screens at all
  PAY.q = q.error ? null : q.data;
  PAY.rows = Object.fromEntries((rows.data || []).map(r => [r.business_id, { due: r.due, state: r.state }]));
  PAY.status = st.data || null;
  PAY.payments = pays.data || [];
  PAY.at = Date.now();
  // For the ad rules (js/ads.js adSubs): paid or inside the 15 days' grace counts as subscribed.
  const covered = (PAY.q?.lines || []).filter(l => l.status === 'paid' || (l.status === 'due' && l.until)).map(l => l.until).filter(Boolean).sort();
  S.plan = { buyerUntil: PAY.status?.buyer_until || null, sellerUntil: covered.length ? covered[covered.length - 1] : (PAY.status?.seller_until || null) };
}
const planStart = () => PAY.q?.paid_start || paidStart();
const isSellerPlan = () => (PAY.q?.lines || []).some(l => l.kind !== 'buyer');

/* ---------- words for one line ---------- */
function lineLabel(l) {
  if (l.kind === 'free') return t('pl.free', { name: l.name });
  if (l.kind === 'hotel') return t('pl.hotel', { name: l.name });
  if (l.kind === 'property') return t('pl.property', { name: l.name });
  if (l.kind === 'tier') return t(l.tier === 'tier_4_plus' ? 'pl.tier4' : 'pl.tier3', { n: l.count });
  if (l.kind === 'upgrade') return t('pl.upgrade', { n: l.count });
  return t('pl.buyer');
}
const linePer = l => l.kind === 'property' ? t('pl.once6') : l.kind === 'upgrade' ? t('pl.onceUp') : l.kind === 'free' ? '' : t('pl.perYear');
function lineState(l) {
  if (l.status === 'free') return `<span class="tag ok">${t('pl.sFree')}</span>`;
  if (l.status === 'later') return `<span class="tag mute">${t('pl.sLater', { d: isoDate(planStart()) })}</span>`;
  if (l.status === 'paid') return `<span class="tag ok">${t('pl.sPaid', { d: isoDate(l.until) })}</span>`;
  return `<span class="tag warn">${t('pl.sDue')}</span>`;
}

/* ---------- My plan (My account) ---------- */
// The worst state of the person's listings, for the status line: hidden, then grace, then due soon.
function planHead() {
  const q = PAY.q, rows = Object.values(PAY.rows), due = q.due;
  if (!q.open) return { cls: 'ok', text: t('pl.freeUntil', { d: isoDate(planStart()) }), sub: isSellerPlan() ? t('pl.after') : t('pl.afterBuyer') };
  if (rows.some(r => r.state === 'hidden')) return { cls: 'bad', text: t('pl.hidden'), sub: t('pl.hiddenS') };
  const g = rows.filter(r => r.state === 'grace').sort((a, b) => a.due.localeCompare(b.due))[0];
  if (g) return { cls: 'warn', text: t('pl.grace', { n: Math.max(0, PAY_GRACE + daysTo(g.due)) }), sub: t('pl.graceS') };
  if (due > 0) { const soon = rows.filter(r => r.state === 'due soon').sort((a, b) => a.due.localeCompare(b.due))[0];
    return { cls: 'warn', text: soon ? t('pl.dueOn', { d: isoDate(soon.due) }) : t('pl.dueNow'), sub: t('pl.dueS') }; }
  const paid = (q.lines || []).filter(l => l.status === 'paid').map(l => l.until).sort()[0];
  return { cls: 'ok', text: paid ? t('pl.paidUntil', { d: isoDate(paid) }) : t('pl.allFree'), sub: '' };
}
function myPlanPanel() {
  if (!S.user) return '';
  if (!PAY.q) return '';
  if (!PAY.q.paid_start) return ''; // no start date set: nothing to say yet (design D17)
  const q = PAY.q, h = planHead(), lines = q.lines || [], seller = isSellerPlan();
  const c = PAY.confirming;
  const payBtn = !q.open || !(q.due > 0) ? '' : IN_APP ? `<p class="fine">${t('pl.appSoon')}</p>`
    : c ? `<div class="pending" role="status">${ic('clock')}<div>${c.slow ? t('pl.slow', { ref: c.ref }) : t('pl.confirming')}</div></div>`
    : `<button type="button" class="btn primary block paybtn" data-act="pay">${ic('check')}${t('pl.pay', { amt: inr(q.due) })}</button><p class="fine">${t('pl.payNote')}</p>`;
  const past = PAY.payments.filter(p => p.status !== 'created');
  return `<div class="panel myplan" id="plan"><h2>${ic('shield')}${t(seller ? 'pl.title' : 'pl.titleBuyer')}</h2>
    <div class="pl-head ${h.cls}"><b>${esc(h.text)}</b>${h.sub ? `<small>${esc(h.sub)}</small>` : ''}</div>
    ${q.open && q.due > 0 ? `<div class="pl-due tnum">${t('pl.dueAmt', { amt: inr(q.due) })}</div>` : ''}${q.discount ? `<p class="fine">${t('pl.discount', { n: q.discount })}</p>` : ''}
    ${payBtn}
    ${lines.length ? `<h3>${t(q.open ? 'pl.what' : 'pl.whatLater', { d: isoDate(planStart()) })}</h3><div class="pl-lines">${lines.map(l => `<div class="pl-line"><span><b>${esc(lineLabel(l))}</b>${linePer(l) ? `<small>${esc(linePer(l))}</small>` : ''}</span>
      <span class="pl-amt tnum">${l.kind === 'free' ? t('pl.zero') : inr(l.amount)}</span>${lineState(l)}</div>`).join('')}</div>` : ''}
    ${seller ? `<p class="fine">${t('pl.rule')}</p>` : `<p class="fine">${t('pl.buyerWhat')}</p>`}
    ${past.length ? `<h3>${t('pl.past')}</h3><div class="pl-past">${past.map(p => `<div><span class="tnum">${fmtDate(Date.parse(p.paid_at || p.created_at))} · ${p.method === 'gift' ? t('pl.gift') : inr(p.amount_paise)}</span>
      <small>${esc(p.method === 'razorpay' ? 'Razorpay' : p.method === 'gift' ? 'Maharashtra Connect' : p.method.toUpperCase())}${p.razorpay_payment_id ? ' · Ref ' + esc(p.razorpay_payment_id) : ''}${p.status !== 'paid' ? ' · ' + esc(t('pl.st.' + p.status)) : ''}</small></div>`).join('')}</div>` : ''}
    <button type="button" class="btn link" data-go="pricing">${t('pl.howPrice')}</button>
  </div>`;
}

/* ---------- a listing's plan, for its owner (dashboard, My businesses, its own page) ---------- */
function planPill(bizId) {
  const r = PAY.rows[bizId]; if (!r || !PAY.q?.paid_start) return '';
  const map = { free: ['ok', t('pl.pFree')], later: ['ok', t('pl.pLater', { d: isoDate(planStart()) })], paid: ['ok', t('pl.pPaid', { d: isoDate(r.due) })],
    'due soon': ['warn', t('pl.pDue', { d: isoDate(r.due) })], grace: ['warn', t('pl.pGrace', { n: Math.max(0, PAY_GRACE + daysTo(r.due)) })], hidden: ['bad', t('pl.pHidden')] };
  const [cls, text] = map[r.state] || map.free;
  return `<button type="button" class="planpill ${cls}" data-go="account" data-plan="1">${esc(text)}${cls !== 'ok' ? ` · ${t('pl.myPlan')} →` : ''}</button>`;
}
const planHidden = bizId => PAY.rows[bizId]?.state === 'hidden';
// On the owner's own copy of a hidden listing (design D6).
const planHiddenBar = bizId => planHidden(bizId) ? `<div class="pending" style="margin-bottom:12px">${ic('lock')}<div><b>${t('pl.barT')}</b> ${t('pl.barS', { amt: inr(PAY.q?.due || 0) })}
  <button type="button" class="btn primary xs" data-go="account" data-plan="1">${t('pl.myPlan')}</button></div></div>` : '';

/* ---------- reminders (design D8): one at a time, sellers only, once a day ---------- */
function planBanner() {
  const q = PAY.q; if (!S.user || !q?.paid_start || !isSellerPlan()) return '';
  const day = todayIST(); let seen = ''; try { seen = localStorage.getItem('kc.planBanner') || ''; } catch (e) {}
  if (seen === day) return '';
  let text = '';
  const rows = Object.values(PAY.rows);
  if (!q.open) { const n = daysTo(q.paid_start), mine = (q.lines || []).reduce((s, l) => s + (l.status === 'later' ? l.amount : 0), 0);
    if (mine > 0 && [30, 7, 1].some(k => n <= k) && n > 0) text = t('pl.bStart', { d: isoDate(q.paid_start), amt: inr(mine) }); }
  else if (rows.some(r => r.state === 'hidden')) text = t('pl.bHidden');
  else if (rows.some(r => r.state === 'grace')) text = t('pl.bGrace');
  else if (rows.some(r => r.state === 'due soon' && daysTo(r.due) <= 15)) text = t('pl.bSoon');
  return text ? `<div class="wrap"><div class="planbar" role="status">${ic('info')}<span>${esc(text)}</span><button type="button" class="btn sm" data-go="account" data-plan="1">${t('pl.myPlan')}</button>
    <button type="button" class="x" data-act="plan-banner-off" aria-label="${t('pl.later')}">${ic('x')}</button></div></div>` : '';
}

/* ---------- the price of a new listing, in the listing form (design D21) ---------- */
function listPriceNote(d) {
  if (!S.user || !d.cat || d.id || !paidStart()) return '';
  const mine = (S.myBiz || []).filter(b => b.owner === S.user.id && b.status === 'live');
  const start = isoDate(paidStart()), before = !adsOpen(), first = d.cat !== 'hotel' && !mine.some(b => b.cat !== 'hotel');
  let text;
  if (d.cat === 'hotel') text = t('pl.nHotel', { amt: inr(PLAN_PRICE('hotel')) });
  else if (first) text = t('pl.nFirst');
  else if (d.cat === 'property') text = t('pl.nProperty', { amt: inr(PLAN_PRICE('property')) });
  else { const n = mine.filter(b => !['hotel', 'property'].includes(b.cat)).length + 1;
    text = t(n <= 3 ? 'pl.nTier3' : 'pl.nTier4', { amt: inr(PLAN_PRICE(n <= 3 ? 'tier_1_3' : 'tier_4_plus')) }); }
  return `<div class="gnote">${ic('info')}<span>${esc((before && !first ? t('pl.nBefore', { d: start }) + ' ' : '') + text)}</span></div>`;
}

/* ---------- paying (website): Razorpay Checkout ---------- */
let rzpScript = null;
const loadRazorpay = () => rzpScript ||= new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js';
  s.onload = () => window.Razorpay ? ok() : no(new Error('no Razorpay')); s.onerror = () => { rzpScript = null; no(new Error('load')); };
  document.head.appendChild(s);
});
const PAY_ERR = { login: 'pl.eLogin', closed: 'pl.eClosed', nothing_due: 'pl.eNothing', changed: 'pl.eChanged', slow: 'pl.eStart', failed: 'pl.eStart', not_ready: 'pl.eReady' };
async function payNow(btn) {
  if (IN_APP || !S.session) return;
  if (!navigator.onLine) { toast(t('pl.eOffline')); return; }
  busy(btn, true, t('pl.opening'));
  try {
    const r = await fetch('/api/pay/order', { method: 'POST', headers: { Authorization: 'Bearer ' + S.session.access_token, 'Content-Type': 'application/json' }, body: '{}' });
    const o = await r.json().catch(() => ({}));
    if (!r.ok) { busy(btn, false); toast(t(PAY_ERR[o.error] || 'pl.eStart')); if (o.error === 'changed' || o.error === 'nothing_due') { await loadMyPlan(); render(); } return; }
    await loadRazorpay();
    const rz = new window.Razorpay({ key: o.key_id, amount: o.amount, currency: 'INR', order_id: o.order_id, name: 'Maharashtra Connect',
      description: o.lines.map(lineLabel).join(', ').slice(0, 250), prefill: { name: S.user.name, email: S.user.email, contact: S.user.phone ? '+91' + S.user.phone : '' },
      theme: { color: '#C2410C' }, handler: resp => confirmPay(resp),
      modal: { ondismiss: () => { if (!PAY.confirming) toast(t('pl.eClosedCheckout')); } } });
    rz.on('payment.failed', e => toast(t('pl.eFailed', { why: e?.error?.description || '' })));
    busy(btn, false);
    rz.open();
  } catch (e) { busy(btn, false); toast(t('pl.eStart')); }
}
// After Checkout says paid: the server checks it with Razorpay, then the plan is read again until the payment shows
// as confirmed. After 60 seconds the person gets the reference to quote (eng D12); the webhook still confirms later.
async function confirmPay(resp) {
  PAY.confirming = { ref: resp.razorpay_payment_id, slow: false };
  renderPlan();
  fetch('/api/pay/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ order_id: resp.razorpay_order_id, payment_id: resp.razorpay_payment_id, signature: resp.razorpay_signature }) }).catch(() => {});
  const until = Date.now() + 60000;
  while (Date.now() < until) {
    await new Promise(f => setTimeout(f, 3000));
    await loadMyPlan().catch(() => {});
    if (PAY.payments.some(p => p.razorpay_payment_id === resp.razorpay_payment_id && p.status === 'paid')) {
      PAY.confirming = null; renderPlan(); toast(t('pl.received')); return;
    }
  }
  PAY.confirming.slow = true; renderPlan();
}
function renderPlan() { if (['account', 'dash', 'pricing'].includes(S.view.name)) render(); }

/* ---------- /pricing: the general price list for people who are not signed in (design D3, D19) ---------- */
function viewPricing() {
  const start = paidStart(), open = adsOpen();
  if (S.user && PAY.q?.paid_start) return `<div class="wrap"><div class="pagehead"><h1>${t('pl.title')}</h1><p>${t('pl.ownOnly')}</p></div><div class="pricing-own">${myPlanPanel()}</div></div>`;
  const row = (what, price, note) => `<div class="pr-row"><span>${esc(what)}</span><b class="tnum">${esc(price)}</b>${note ? `<small>${esc(note)}</small>` : ''}</div>`;
  return `<div class="wrap"><div class="pagehead"><h1>${t('pr.title')}</h1><p><b>${esc(start ? (open ? t('pr.started', { d: isoDate(start) }) : t('pr.freeUntil', { d: isoDate(start) })) : t('pr.freeNow'))}</b></p></div>
    <div class="dgrid2" style="margin-top:0">
      <div class="panel"><h2>${ic('store')}${t('pr.biz')}</h2>
        ${row(t('pr.first'), t('pr.firstP'), t('pr.firstN'))}
        ${row(t('pr.shops'), inr(PLAN_PRICE('tier_1_3')) + ' ' + t('pl.perYear'), t('pr.shops3'))}
        ${row(t('pr.shops4'), inr(PLAN_PRICE('tier_4_plus')) + ' ' + t('pl.perYear'), t('pr.shops4N'))}
        ${row(t('pr.hotel'), inr(PLAN_PRICE('hotel')) + ' ' + t('pl.perYear'), t('pr.hotelN'))}
        ${CAT.property.hidden ? '' : row(t('pr.property'), inr(PLAN_PRICE('property')) + ' ' + t('pl.once6'), t('pr.propertyN'))}
        <h3>${t('pr.examples')}</h3><p class="fine">${t('pr.ex')}</p>
        <h3>${t('pr.ifNot')}</h3><p class="fine">${t('pr.ifNotS')}</p></div>
      <div class="panel"><h2>${ic('user')}${t('pr.buyers')}</h2><p>${t('pr.buyersFree')}</p>
        ${row(t('pr.fewer'), inr(PLAN_PRICE('buyer')) + ' ' + t('pl.perYear'), t('pr.fewerN'))}
        ${S.user ? '' : `<button type="button" class="btn primary" data-act="login">${t('pr.signIn')}</button>`}</div>
    </div>
    <p class="fine" style="margin:14px 0 30px">${t('pr.foot')} <button type="button" class="btn link" data-go="refunds">${t('pr.refunds')}</button></p></div>`;
}
// My account, the dashboard and /pricing read the plan again when it is older than 30 seconds.
function payAfterRender() { if (S.user && !PAY.confirming && (!PAY.at || Date.now() - PAY.at > 30000)) { PAY.at = Date.now(); loadMyPlan().then(renderPlan).catch(() => {}); } }

function viewRefunds() {
  return docPage('Refund and cancellation', '25 October 2026', `
    <p>This page explains paying for a plan on Maharashtra Connect, and getting money back. Questions: ${mailLink()}.</p>
    <h2>What you pay for</h2>
    <ul><li>Paid plans start on the date shown on the <button type="button" class="btn link" data-go="pricing">Pricing</button> page. Before it everything is free.</li>
      <li>A seller's first listing outside Hotels stays free. Hotels, and further listings, pay as shown on the Pricing page.</li>
      <li>A plan is paid once a year. There is no automatic renewal: we remind you before the end.</li>
      <li>Prices include everything. No GST is added.</li></ul>
    <h2>If you do not pay</h2>
    <p>After the end date you have 15 days to pay. Then buyers stop seeing that listing. It is never deleted, and shows again as soon as the payment is confirmed.</p>
    <h2>Cancelling</h2>
    <p>You can stop at any time by not paying again. To remove a listing, ask from your dashboard. Time already paid is not refunded when you stop early, delete a listing or delete your profile, unless the owner of Maharashtra Connect chooses to.</p>
    <h2>Refunds</h2>
    <ul><li>If you were charged twice, or charged for something you did not get, write to ${mailLink()} within 30 days with the payment reference (Ref) from My account. We check it and refund the money to the same card, UPI or bank account through Razorpay, usually within 5 to 7 working days.</li>
      <li>A listing or ad removed for breaking our Terms is not refunded.</li></ul>
    <h2>Payments</h2>
    <p>Payments on the website are handled by Razorpay. Maharashtra Connect never sees or keeps your card, UPI PIN or bank details.</p>`);
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act="pay"],[data-act="plan-banner-off"],[data-plan]'); if (!el) return;
  if (el.dataset.act === 'pay') { payNow(el); return; }
  if (el.dataset.act === 'plan-banner-off') { try { localStorage.setItem('kc.planBanner', todayIST()); } catch (x) {} el.closest('.wrap')?.remove(); return; }
  if (el.dataset.plan) setTimeout(() => $('#plan')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 80);
});

const PAY_T = {
  en: { 'pl.title': 'My plan', 'pl.titleBuyer': 'Fewer ads', 'pl.freeUntil': 'Free until {d}', 'pl.after': 'After that, this is what you pay:', 'pl.afterBuyer': 'Maharashtra Connect stays free for buyers.',
    'pl.hidden': 'Hidden from buyers: plan not paid', 'pl.hiddenS': 'Buyers cannot see the listing below. It shows again as soon as you pay.',
    'pl.grace': '{n} days left to pay', 'pl.graceS': 'After that, buyers stop seeing the listing until you pay.', 'pl.dueOn': 'Due on {d}', 'pl.dueNow': 'Due now', 'pl.dueS': 'You have 15 days after the due date.',
    'pl.paidUntil': 'Paid until {d}', 'pl.allFree': 'Nothing to pay', 'pl.dueAmt': '{amt} to pay now', 'pl.discount': 'Your discount: {n}% off.',
    'pl.pay': 'Pay {amt}', 'pl.payNote': 'UPI, card or net banking, through Razorpay. No GST is added.', 'pl.opening': 'Opening Razorpay…',
    'pl.confirming': 'Confirming your payment…', 'pl.slow': 'Razorpay has your payment. We will confirm it within a day. Ref {ref}', 'pl.received': 'Payment received. Thank you.',
    'pl.appSoon': 'Paying in the app opens soon.', 'pl.what': 'What you pay for', 'pl.whatLater': 'From {d}', 'pl.zero': '₹0', 'pl.past': 'Past payments', 'pl.gift': 'free time',
    'pl.st.failed': 'not finished', 'pl.st.refunded': 'refunded', 'pl.st.paid': 'paid',
    'pl.free': '{name} · your free listing', 'pl.hotel': '{name} · hotel', 'pl.property': '{name} · property', 'pl.tier3': 'Plan for your {n} listings (up to 3)', 'pl.tier4': 'Plan for your {n} listings (4 or more)',
    'pl.upgrade': 'More listings: {n} now (4 or more)', 'pl.buyer': 'Fewer ads: no pop-up ads, fewer ads while you scroll',
    'pl.perYear': 'a year', 'pl.once6': 'once, for 6 months', 'pl.onceUp': 'once, to the end of your plan year',
    'pl.sFree': 'Free', 'pl.sLater': 'from {d}', 'pl.sPaid': 'Paid until {d}', 'pl.sDue': 'Due',
    'pl.rule': 'Your first listing outside Hotels stays free. Each hotel pays for itself. If a payment is late, you get 15 days; then buyers stop seeing that listing until you pay. Nothing is ever deleted.',
    'pl.buyerWhat': 'Optional. Using Maharashtra Connect stays free.', 'pl.howPrice': 'How prices work',
    'pl.pFree': 'Free listing', 'pl.pLater': 'Free until {d}', 'pl.pPaid': 'Paid until {d}', 'pl.pDue': 'Due on {d}', 'pl.pGrace': '{n} days left to pay', 'pl.pHidden': 'Hidden from buyers: plan not paid', 'pl.myPlan': 'My plan',
    'pl.barT': 'Buyers cannot see this page.', 'pl.barS': 'Pay {amt} in My plan to show it again.',
    'pl.bStart': 'Paid plans start on {d}. Your price: {amt}. You will have 15 days to pay.', 'pl.bHidden': 'A listing of yours is hidden from buyers: its plan is not paid.',
    'pl.bGrace': 'A payment is late. Pay within 15 days so buyers keep seeing your listing.', 'pl.bSoon': 'Your plan ends soon. Renew it in My plan.', 'pl.later': 'Not now',
    'pl.nBefore': 'Free until {d}. After that:', 'pl.nHotel': 'each hotel listing pays {amt} a year.', 'pl.nFirst': 'Free: your first listing outside Hotels stays free.',
    'pl.nProperty': 'this property listing pays {amt} once, for 6 months.', 'pl.nTier3': 'your plan for up to 3 listings is {amt} a year.', 'pl.nTier4': 'your plan for 4 or more listings is {amt} a year.',
    'pl.ownOnly': 'Your own price, worked out from your listings.',
    'pl.eLogin': 'Please log in again, then pay.', 'pl.eClosed': 'Paid plans have not started yet. Nothing was charged.', 'pl.eNothing': 'Nothing is due right now.',
    'pl.eChanged': 'Your price changed just now. Check it and tap Pay again. Nothing was charged.', 'pl.eStart': "Couldn't start the payment. Nothing was charged. Try again.",
    'pl.eReady': 'Payments are not open yet. Nothing was charged.', 'pl.eOffline': "You're offline. Connect and try again.", 'pl.eClosedCheckout': 'Payment not finished. Nothing was charged.',
    'pl.eFailed': 'Payment failed: {why} Nothing was charged. Try again or use another UPI app.',
    'pr.title': 'Plans on Maharashtra Connect', 'pr.freeNow': 'Free for now. We will post the start date here 30 days ahead.', 'pr.freeUntil': 'Free until {d}. After that:', 'pr.started': 'Paid plans started on {d}.',
    'pr.biz': 'For businesses', 'pr.first': 'Your first listing (any box except Hotels)', 'pr.firstP': 'Free', 'pr.firstN': 'for ever',
    'pr.shops': 'Shops, food, tours, services and others: 2-3 listings', 'pr.shops3': 'one plan for all of them', 'pr.shops4': 'The same: 4 or more listings', 'pr.shops4N': 'up to 10 listings on one login',
    'pr.hotel': 'Hotels and homestays', 'pr.hotelN': 'for each hotel listing', 'pr.property': 'Property for rent or sale (after your free listing)', 'pr.propertyN': 'for each property listing',
    'pr.examples': 'Examples', 'pr.ex': '1 shop = free · 2 shops = ₹348 a year · 1 hotel + 1 shop = ₹1,188 a year · 5 shops = ₹588 a year.',
    'pr.ifNot': "If you don't pay", 'pr.ifNotS': '15 days to pay after the due date. Then buyers stop seeing that listing. It is never deleted and comes back as soon as you pay.',
    'pr.buyers': 'For buyers', 'pr.buyersFree': 'Using Maharashtra Connect is free.', 'pr.fewer': 'Fewer ads (optional)', 'pr.fewerN': 'no pop-up ads, fewer ads while you scroll',
    'pr.signIn': 'Sign in to see your own price', 'pr.foot': 'No GST is added. Pay by UPI, card or net banking through Razorpay. Cash or UPI to the owner is fine too: write to us.', 'pr.refunds': 'Refund and cancellation' },
  mr: { 'pl.title': 'माझी योजना', 'pl.titleBuyer': 'कमी जाहिराती', 'pl.freeUntil': '{d} पर्यंत मोफत', 'pl.after': 'त्यानंतर तुम्ही हे भरता:', 'pl.afterBuyer': 'ग्राहकांसाठी महाराष्ट्र कनेक्ट मोफतच राहते.',
    'pl.hidden': 'ग्राहकांना दिसत नाही: योजना भरलेली नाही', 'pl.hiddenS': 'खालील नोंद ग्राहकांना दिसत नाही. पैसे भरताच ती पुन्हा दिसेल.',
    'pl.grace': 'भरण्यासाठी {n} दिवस उरले', 'pl.graceS': 'त्यानंतर पैसे भरेपर्यंत ग्राहकांना नोंद दिसणार नाही.', 'pl.dueOn': '{d} रोजी देय', 'pl.dueNow': 'आता देय', 'pl.dueS': 'देय तारखेनंतर तुम्हाला १५ दिवस मिळतात.',
    'pl.paidUntil': '{d} पर्यंत भरले', 'pl.allFree': 'काही भरायचे नाही', 'pl.dueAmt': 'आता भरायचे: {amt}', 'pl.discount': 'तुमची सूट: {n}%.',
    'pl.pay': '{amt} भरा', 'pl.payNote': 'Razorpay मार्फत UPI, कार्ड किंवा नेट बँकिंग. GST लागत नाही.', 'pl.opening': 'Razorpay उघडत आहे…',
    'pl.confirming': 'तुमचे पैसे तपासत आहोत…', 'pl.slow': 'Razorpay कडे तुमचे पैसे आले आहेत. एका दिवसात आम्ही खात्री करू. Ref {ref}', 'pl.received': 'पैसे मिळाले. धन्यवाद.',
    'pl.appSoon': 'ॲपमध्ये पैसे भरणे लवकरच सुरू होईल.', 'pl.what': 'तुम्ही कशासाठी भरता', 'pl.whatLater': '{d} पासून', 'pl.zero': '₹0', 'pl.past': 'आधी भरलेले', 'pl.gift': 'मोफत वेळ',
    'pl.st.failed': 'अपूर्ण', 'pl.st.refunded': 'परत केले', 'pl.st.paid': 'भरले',
    'pl.free': '{name} · तुमची मोफत नोंद', 'pl.hotel': '{name} · हॉटेल', 'pl.property': '{name} · मालमत्ता', 'pl.tier3': 'तुमच्या {n} नोंदींसाठी योजना (३ पर्यंत)', 'pl.tier4': 'तुमच्या {n} नोंदींसाठी योजना (४ किंवा जास्त)',
    'pl.upgrade': 'जास्त नोंदी: आता {n} (४ किंवा जास्त)', 'pl.buyer': 'कमी जाहिराती: पॉप-अप जाहिरात नाही, स्क्रोल करताना कमी जाहिराती',
    'pl.perYear': 'वर्षाला', 'pl.once6': 'एकदाच, ६ महिन्यांसाठी', 'pl.onceUp': 'एकदाच, योजनेच्या वर्षाच्या शेवटपर्यंत',
    'pl.sFree': 'मोफत', 'pl.sLater': '{d} पासून', 'pl.sPaid': '{d} पर्यंत भरले', 'pl.sDue': 'देय',
    'pl.rule': 'हॉटेल सोडून तुमची पहिली नोंद मोफतच राहते. प्रत्येक हॉटेल स्वतःसाठी भरते. पैसे उशिरा झाल्यास १५ दिवस मिळतात; नंतर पैसे भरेपर्यंत ती नोंद ग्राहकांना दिसत नाही. काहीही कधीच हटवले जात नाही.',
    'pl.buyerWhat': 'ऐच्छिक. महाराष्ट्र कनेक्ट वापरणे मोफतच राहते.', 'pl.howPrice': 'दर कसे ठरतात',
    'pl.pFree': 'मोफत नोंद', 'pl.pLater': '{d} पर्यंत मोफत', 'pl.pPaid': '{d} पर्यंत भरले', 'pl.pDue': '{d} रोजी देय', 'pl.pGrace': 'भरण्यासाठी {n} दिवस उरले', 'pl.pHidden': 'ग्राहकांना दिसत नाही: योजना भरलेली नाही', 'pl.myPlan': 'माझी योजना',
    'pl.barT': 'हे पान ग्राहकांना दिसत नाही.', 'pl.barS': 'पुन्हा दाखवण्यासाठी माझी योजना मध्ये {amt} भरा.',
    'pl.bStart': 'सशुल्क योजना {d} पासून सुरू होतील. तुमचा दर: {amt}. भरण्यासाठी १५ दिवस मिळतील.', 'pl.bHidden': 'तुमची एक नोंद ग्राहकांना दिसत नाही: तिची योजना भरलेली नाही.',
    'pl.bGrace': 'पैसे उशिरा झाले आहेत. ग्राहकांना नोंद दिसत राहण्यासाठी १५ दिवसांत भरा.', 'pl.bSoon': 'तुमची योजना लवकरच संपते. माझी योजना मध्ये पुन्हा भरा.', 'pl.later': 'आत्ता नको',
    'pl.nBefore': '{d} पर्यंत मोफत. त्यानंतर:', 'pl.nHotel': 'प्रत्येक हॉटेल नोंदीला वर्षाला {amt}.', 'pl.nFirst': 'मोफत: हॉटेल सोडून तुमची पहिली नोंद मोफतच राहते.',
    'pl.nProperty': 'या मालमत्ता नोंदीला एकदाच {amt}, ६ महिन्यांसाठी.', 'pl.nTier3': '३ पर्यंत नोंदींची तुमची योजना वर्षाला {amt}.', 'pl.nTier4': '४ किंवा जास्त नोंदींची तुमची योजना वर्षाला {amt}.',
    'pl.ownOnly': 'तुमच्या नोंदींवरून ठरलेला तुमचाच दर.',
    'pl.eLogin': 'पुन्हा लॉग इन करा, मग भरा.', 'pl.eClosed': 'सशुल्क योजना अजून सुरू झाल्या नाहीत. काहीही कापले गेले नाही.', 'pl.eNothing': 'आत्ता काही देय नाही.',
    'pl.eChanged': 'तुमचा दर आत्ताच बदलला. तपासा आणि पुन्हा भरा दाबा. काहीही कापले गेले नाही.', 'pl.eStart': 'पैसे भरणे सुरू करता आले नाही. काहीही कापले गेले नाही. पुन्हा प्रयत्न करा.',
    'pl.eReady': 'पैसे भरणे अजून सुरू झाले नाही. काहीही कापले गेले नाही.', 'pl.eOffline': 'इंटरनेट नाही. जोडून पुन्हा प्रयत्न करा.', 'pl.eClosedCheckout': 'पैसे भरणे पूर्ण झाले नाही. काहीही कापले गेले नाही.',
    'pl.eFailed': 'पैसे भरता आले नाहीत: {why} काहीही कापले गेले नाही. पुन्हा प्रयत्न करा किंवा दुसरे UPI ॲप वापरा.',
    'pr.title': 'महाराष्ट्र कनेक्टवरील योजना', 'pr.freeNow': 'सध्या मोफत. सुरुवातीची तारीख ३० दिवस आधी इथे देऊ.', 'pr.freeUntil': '{d} पर्यंत मोफत. त्यानंतर:', 'pr.started': 'सशुल्क योजना {d} पासून सुरू झाल्या.',
    'pr.biz': 'व्यवसायांसाठी', 'pr.first': 'तुमची पहिली नोंद (हॉटेल सोडून कोणताही विभाग)', 'pr.firstP': 'मोफत', 'pr.firstN': 'कायमची',
    'pr.shops': 'दुकाने, खानावळ, पर्यटन, सेवा व इतर: २-३ नोंदी', 'pr.shops3': 'सर्वांसाठी एकच योजना', 'pr.shops4': 'तसेच: ४ किंवा जास्त नोंदी', 'pr.shops4N': 'एका लॉगिनवर १० नोंदींपर्यंत',
    'pr.hotel': 'हॉटेल व होमस्टे', 'pr.hotelN': 'प्रत्येक हॉटेल नोंदीसाठी', 'pr.property': 'भाड्याने किंवा विक्रीसाठी मालमत्ता (मोफत नोंदीनंतर)', 'pr.propertyN': 'प्रत्येक मालमत्ता नोंदीसाठी',
    'pr.examples': 'उदाहरणे', 'pr.ex': '१ दुकान = मोफत · २ दुकाने = वर्षाला ₹348 · १ हॉटेल + १ दुकान = वर्षाला ₹1,188 · ५ दुकाने = वर्षाला ₹588.',
    'pr.ifNot': 'पैसे न भरल्यास', 'pr.ifNotS': 'देय तारखेनंतर १५ दिवस. नंतर ती नोंद ग्राहकांना दिसत नाही. ती कधीच हटवली जात नाही आणि पैसे भरताच परत येते.',
    'pr.buyers': 'ग्राहकांसाठी', 'pr.buyersFree': 'महाराष्ट्र कनेक्ट वापरणे मोफत आहे.', 'pr.fewer': 'कमी जाहिराती (ऐच्छिक)', 'pr.fewerN': 'पॉप-अप जाहिरात नाही, स्क्रोल करताना कमी जाहिराती',
    'pr.signIn': 'तुमचा दर पाहण्यासाठी साइन इन करा', 'pr.foot': 'GST लागत नाही. Razorpay मार्फत UPI, कार्ड किंवा नेट बँकिंगने भरा. मालकाला रोख किंवा UPI ने भरणेही चालते: आम्हाला लिहा.', 'pr.refunds': 'परतावा व रद्द करणे' },
};
