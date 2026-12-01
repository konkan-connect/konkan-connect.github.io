/* Maharashtra Connect: Jobs (owner, 2026-11-03: "add one more box for Job reference and Job posting, where people will
   advertise the jobs for Maharashtra people"). Home → Jobs box → /jobs. Two kinds: Hiring (an employer posts a job) and Job
   reference (someone shares a job they know of). A job is a Katta post of kind 'job' (supabase/migrations/0045_katta.sql),
   so likes, questions under it, reports, blocks and the admin's Katta tab work the same. A job shows until its last
   date (at most 60 days, else 30 days). The phone number shows only to people who are signed in (job_contacts).
   Free for now (paid postings wait for payments, 31 Mar 2027). Loaded after js/katta.js, before the main script. */
"use strict";

const JOB = { list: [], more: true, loading: false, tab: 'all', phones: {}, key: null };
const JOB_PAGE = 20;
const jobDate = ts => new Date(ts).toLocaleDateString(S.lang === 'mr' ? 'mr-IN' : 'en-IN', { day: 'numeric', month: 'short' });

async function loadJobPhones(list) {
  if (!S.user || !list.length) return;
  const { data } = await sb.from('job_contacts').select('bite_id,phone').in('bite_id', list.map(b => b.id));
  (data || []).forEach(x => { JOB.phones[x.bite_id] = x.phone; });
}
async function loadJobs(reset) {
  if (!sb || JOB.loading) return;
  if (reset) Object.assign(JOB, { list: [], more: true });
  if (!JOB.more) return;
  JOB.loading = true;
  try {
    await loadBlocks();
    let q = sb.from('bites').select(BITE_COLS).eq('kind', 'job').eq('hidden', false).gt('expires_at', new Date().toISOString());
    if (JOB.tab === 'hiring' || JOB.tab === 'reference') q = q.eq('job->>type', JOB.tab);
    else if (JOB.tab === 'near') {
      if (!S.user?.station) { JOB.more = false; return; }
      q = q.eq('station_key', S.user.station);
    }
    const { data, error } = await q.order('created_at', { ascending: false }).range(JOB.list.length, JOB.list.length + JOB_PAGE - 1);
    if (error) throw error;
    const fresh = data.map(fromBite).filter(b => !JOB.list.some(x => x.id === b.id));
    JOB.list.push(...fresh);
    JOB.more = data.length === JOB_PAGE;
    await Promise.all([loadLikes(fresh), loadJobPhones(fresh)]);
  } catch (e) { toast(niceError(e)); JOB.more = false; }
  finally { JOB.loading = false; drawJobs(); }
}

function jobCard(b, full) {
  const j = b.job || {}, ph = JOB.phones[b.id], ref = j.type === 'reference', liked = BITE.liked.has(b.id);
  const place = [j.place, b.station && stName(b.station)].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(', ');
  const rows = [[t('jb.salary'), j.salary], [t('jb.apply'), j.apply], [t('jb.until'), j.last_date ? jobDate(Date.parse(j.last_date + 'T12:00:00+05:30')) : '']].filter(r => r[1]);
  return `<article class="bite kjob" data-bite="${esc(b.id)}">
    <header><span class="ktag ${ref ? 'r' : 'h'}">${ref ? t('jb.ref') : t('jb.hiring')}</span>
      <small>${t('jb.by', { u: '@' + esc(b.name) })} · ${ago(b.at)}</small>
      <button type="button" class="btn link xs kmenu" data-bmenu="${esc(b.id)}" aria-label="${t('bt.more')}">${ic('list')}</button></header>
    <div class="kjob-b">
      <h3>${full ? esc(j.title) : `<a href="${esc(viewPath('jobs', { id: b.id }))}" data-bopen="${esc(b.id)}">${esc(j.title)}</a>`}</h3>
      ${j.employer || place ? `<p class="kjob-m">${[j.employer, place].filter(Boolean).map(esc).join(' · ')}</p>` : ''}
      ${rows.length ? `<dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : ''}
      ${b.caption ? `<p class="bcap${full ? '' : ' clamp'}">${kText(b.caption, true)}</p>` : ''}
      ${full ? `<p class="jnote">${ic('shield')}${t('jb.safe')}</p>` : ''}
    </div>
    <div class="kjob-acts">
      ${ph ? `<a class="btn primary sm" href="tel:+91${esc(ph)}">${ic('phone')}${t('jb.call')}</a><a class="btn ghost sm" href="https://wa.me/91${esc(ph)}?text=${encodeURIComponent(t('jb.waText', { t: j.title || '' }))}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a>`
        : S.user ? '' : `<button type="button" class="btn ghost sm" data-act="login">${ic('phone')}${t('jb.loginPhone')}</button>`}
      <button type="button" class="bact" data-bopen="${esc(b.id)}" aria-label="${t('jb.ask')}">${ic('msg')}<span class="tnum">${b.comments}</span></button>
      <button type="button" class="bact${liked ? ' on' : ''}" data-blike="${esc(b.id)}" aria-pressed="${liked}" aria-label="${t('bt.like')}">${ic('heart')}<span class="tnum">${b.likes}</span></button>
      <button type="button" class="bact" data-bshare="${esc(b.id)}" aria-label="${t('bt.share')}">${ic('share')}</button>
    </div>
  </article>`;
}
function jobsListHTML() {
  const list = JOB.list.filter(b => !BITE.blocks?.has(b.user));
  if (!list.length && JOB.loading) return loadingCard();
  if (!list.length) return JOB.tab === 'near' && !S.user?.station
    ? `<div class="empty"><h3>${t('bt.nearT')}</h3><p>${t('bt.nearNo')}</p><button type="button" class="btn ghost" data-jtab="all">${t('jb.all')}</button></div>`
    : `<div class="empty">${ic('brief')}<h3>${t('jb.noneT')}</h3><p>${t('jb.none')}</p><button type="button" class="btn primary" data-jpost="1">${ic('plus')}${t('jb.post')}</button></div>`;
  return list.map(b => jobCard(b)).join('') + (JOB.more ? `<div class="bmore">${JOB.loading ? loadingCard() : `<button type="button" class="btn ghost block" data-jmore="1">${t('bt.loadMore')}</button>`}</div>` : '');
}
function viewJobs() {
  const p = S.view.p || {};
  if (p.id) BITE.single = p.id;
  const tabs = [['all', t('jb.all')], ['hiring', t('jb.hiring')], ['reference', t('jb.refs')], ['near', `${ic('pin')}${t('bt.near')}`]];
  return `<div class="wrap bites jobs">
    <div class="bhead"><h1>${t('jb.title')}${S.lang === 'mr' ? '' : ' <small lang="mr">· नोकऱ्या</small>'}</h1>
      <span class="bhead-r"><button type="button" class="btn primary sm" data-jpost="1">${ic('plus')}${t('jb.postShort')}</button></span></div>
    ${p.id ? `<button type="button" class="back" data-jtab="${JOB.tab}">${ic('back')}${t('jb.back')}</button><div class="bfeed" id="bfeed">${singleHTML()}</div>${replyFormHTML(p.id)}`
      : `<p class="jintro">${t('jb.intro')}</p>
        <div class="filters" role="tablist">${tabs.map(([k, l]) => `<button type="button" class="chip" role="tab" data-jtab="${k}" aria-pressed="${JOB.tab === k}">${l}</button>`).join('')}</div>
        <div class="bfeed" id="jfeed">${jobsListHTML()}</div>`}
  </div>`;
}
function drawJobs() { const el = document.getElementById('jfeed'); if (el) el.innerHTML = jobsListHTML(); }
function afterJobs() {
  const p = S.view.p || {};
  if (p.id) { if (S.user && !JOB.phones[p.id]) loadJobPhones([{ id: p.id }]).then(() => drawBites()); afterSingle(p.id); return; }
  BITE.single = null;
  if (!JOB.list.length || JOB.key !== JOB.tab) { JOB.key = JOB.tab; loadJobs(true); }
}

/* ---------- posting a job ---------- */
function jobPostOpen() {
  if (needLogin(t('jb.loginPost'))) return;
  const today = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10), max = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
  const fld = (id, label, attrs, hint) => `<div class="fld"><label for="${id}">${label}</label><input class="inp" id="${id}" ${attrs}>${hint ? `<small class="fine">${hint}</small>` : ''}</div>`;
  openModal(`<h2>${t('jb.post')}</h2>
    <form class="form" id="jobform">
      <fieldset class="fld"><legend>${t('jb.kind')}</legend>
        <label class="check"><input type="radio" name="jtype" value="hiring" checked> ${t('jb.kindH')}</label>
        <label class="check"><input type="radio" name="jtype" value="reference"> ${t('jb.kindR')}</label></fieldset>
      ${fld('jb-title', t('jb.fTitle'), `maxlength="80" placeholder="${t('jb.fTitlePh')}"`)}
      ${fld('jb-emp', t('jb.fEmp'), `maxlength="80" placeholder="${t('jb.fEmpPh')}"`)}
      ${fld('jb-place', t('jb.fPlace'), `maxlength="60" value="${esc(S.user.gaon || '')}" placeholder="${t('jb.fPlacePh')}"`)}
      ${fld('jb-sal', t('jb.fSal'), `maxlength="60" placeholder="${t('jb.fSalPh')}"`)}
      <div class="fld"><label for="jb-det">${t('jb.fDet')}</label><textarea class="inp" id="jb-det" maxlength="500" rows="4" placeholder="${t('jb.fDetPh')}"></textarea></div>
      ${fld('jb-apply', t('jb.fApply'), `maxlength="160" placeholder="${t('jb.fApplyPh')}"`)}
      ${fld('jb-phone', t('jb.fPhone'), `type="tel" inputmode="numeric" maxlength="14" value="${esc(S.user.phone || '')}" placeholder="98XXXXXXXX"`, t('jb.fPhoneHint'))}
      ${fld('jb-last', t('jb.fLast'), `type="date" min="${today}" max="${max}"`, t('jb.fLastHint'))}
      <p class="jnote">${ic('shield')}${t('jb.rules')}</p>
      <p class="err" id="jb-err" hidden></p>
      <button class="btn primary block" type="submit">${t('jb.publish')}</button>
    </form>`);
}
async function jobPost(f) {
  const err = msg => { const e = $('#jb-err'); e.hidden = false; e.textContent = msg; };
  const v = id => $('#' + id, f).value.trim();
  const job = { type: f.jtype.value, title: v('jb-title'), employer: v('jb-emp'), place: v('jb-place'), salary: v('jb-sal'), apply: v('jb-apply'), last_date: v('jb-last') };
  Object.keys(job).forEach(k => { if (!job[k]) delete job[k]; });
  if ((job.title || '').length < 3) return err(t('jb.needTitle'));
  const phone = v('jb-phone').replace(/\D/g, '').slice(-10);
  if (phone && !/^[6-9]\d{9}$/.test(phone)) return err(t('jb.badPhone'));
  const btn = $('button[type="submit"]', f); busy(btn, true, t('bt.posting'));
  const { data: id, error } = await sb.rpc('katta_post_job', { p_job: job, p_details: v('jb-det') || null, p_phone: phone || null, p_station: S.user.station || '' });
  if (error) { busy(btn, false); err(niceError(error)); return; }
  closeModal(); toast(t('jb.posted'));
  if (phone) JOB.phones[id] = phone;
  JOB.key = null; go('jobs', { id });
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-jpost],[data-jtab],[data-jmore]');
  if (!el) return;
  const d = el.dataset;
  if (d.jpost) { closeModal(); jobPostOpen(); return; }
  if (d.jtab) { if (d.jtab === 'near' && needLogin()) return; JOB.tab = d.jtab; go('jobs'); return; }
  if (d.jmore) { loadJobs(); drawJobs(); }
});
document.addEventListener('submit', e => { if (e.target.id === 'jobform') { e.preventDefault(); jobPost(e.target); } });

const JOB_T = {
  en: { 'jb.title': 'Jobs', 'jb.box': 'Jobs', 'jb.boxS': 'Post or find a job', 'jb.post': 'Post a job', 'jb.postShort': 'Post a job', 'jb.all': 'All jobs',
    'jb.hiring': 'Hiring', 'jb.ref': 'Job reference', 'jb.refs': 'Job references', 'jb.back': 'All jobs', 'jb.by': 'by {u}',
    'jb.intro': 'Jobs in Maharashtra, for Maharashtra people. Free to post. Never pay anyone to get a job.',
    'jb.salary': 'Pay', 'jb.apply': 'How to apply', 'jb.until': 'Last date', 'jb.call': 'Call', 'jb.ask': 'Questions',
    'jb.loginPhone': 'Log in to see the number', 'jb.waText': 'Hello, I saw your job "{t}" on Maharashtra Connect.',
    'jb.safe': 'Never pay money to get a job. If anyone asks for a fee or deposit, report the job.',
    'jb.noneT': 'No jobs yet', 'jb.none': 'Hiring, or know of a job? Post it here for Maharashtra people. It is free.',
    'jb.report': 'Report job', 'jb.loginPost': 'Log in to post a job. It is free.',
    'jb.kind': 'What are you posting?', 'jb.kindH': 'I am hiring', 'jb.kindR': 'A job I know of (job reference)',
    'jb.fTitle': 'Job title', 'jb.fTitlePh': 'e.g. Tempo driver, shop helper, cook', 'jb.fEmp': 'Employer or shop (optional)', 'jb.fEmpPh': 'e.g. Patkar Traders',
    'jb.fPlace': 'Place', 'jb.fPlacePh': 'Gaon or town', 'jb.fSal': 'Pay (optional)', 'jb.fSalPh': 'e.g. ₹12,000 a month',
    'jb.fDet': 'Details (optional)', 'jb.fDetPh': 'Work, timings, who can apply, documents needed', 'jb.fApply': 'How to apply (optional)',
    'jb.fApplyPh': 'e.g. Walk in, Monday to Saturday, 10 am to 5 pm', 'jb.fPhone': 'Phone for this job (optional)',
    'jb.fPhoneHint': 'Shown only to people who are logged in.', 'jb.fLast': 'Last date (optional)', 'jb.fLastHint': 'The job hides after this date, or after 30 days.',
    'jb.rules': 'Real jobs only. No fees from job seekers, no network-marketing or work-from-home schemes. Up to 5 jobs a day.',
    'jb.publish': 'Post the job', 'jb.posted': 'Your job is up on Maharashtra Connect.', 'jb.needTitle': 'Write the job title.', 'jb.badPhone': 'Enter a 10-digit mobile number, or leave it empty.' },
  mr: { 'jb.title': 'नोकऱ्या', 'jb.box': 'नोकऱ्या', 'jb.boxS': 'नोकरी द्या किंवा शोधा', 'jb.post': 'नोकरी टाका', 'jb.postShort': 'नोकरी टाका', 'jb.all': 'सर्व नोकऱ्या',
    'jb.hiring': 'भरती', 'jb.ref': 'नोकरीची माहिती', 'jb.refs': 'नोकरीची माहिती', 'jb.back': 'सर्व नोकऱ्या', 'jb.by': '{u} यांनी',
    'jb.intro': 'महाराष्ट्रातील नोकऱ्या, महाराष्ट्रातील लोकांसाठी. टाकणे मोफत. नोकरीसाठी कोणालाही पैसे देऊ नका.',
    'jb.salary': 'पगार', 'jb.apply': 'अर्ज कसा करायचा', 'jb.until': 'शेवटची तारीख', 'jb.call': 'फोन करा', 'jb.ask': 'प्रश्न',
    'jb.loginPhone': 'नंबर पाहण्यासाठी लॉग इन करा', 'jb.waText': 'नमस्कार, महाराष्ट्र कनेक्टवर तुमची "{t}" नोकरी पाहिली.',
    'jb.safe': 'नोकरीसाठी कधीही पैसे देऊ नका. कोणी फी किंवा डिपॉझिट मागितल्यास तक्रार करा.',
    'jb.noneT': 'अजून नोकऱ्या नाहीत', 'jb.none': 'भरती करताय किंवा नोकरी माहीत आहे? महाराष्ट्रातील लोकांसाठी इथे टाका. मोफत आहे.',
    'jb.report': 'नोकरीची तक्रार करा', 'jb.loginPost': 'नोकरी टाकण्यासाठी लॉग इन करा. हे मोफत आहे.',
    'jb.kind': 'तुम्ही काय टाकत आहात?', 'jb.kindH': 'मी भरती करत आहे', 'jb.kindR': 'मला माहीत असलेली नोकरी',
    'jb.fTitle': 'नोकरीचे नाव', 'jb.fTitlePh': 'उदा. टेम्पो ड्रायव्हर, दुकान मदतनीस, स्वयंपाकी', 'jb.fEmp': 'मालक किंवा दुकान (ऐच्छिक)', 'jb.fEmpPh': 'उदा. पाटकर ट्रेडर्स',
    'jb.fPlace': 'ठिकाण', 'jb.fPlacePh': 'गाव किंवा शहर', 'jb.fSal': 'पगार (ऐच्छिक)', 'jb.fSalPh': 'उदा. महिना ₹१२,०००',
    'jb.fDet': 'माहिती (ऐच्छिक)', 'jb.fDetPh': 'काम, वेळ, कोण अर्ज करू शकतो, लागणारी कागदपत्रे', 'jb.fApply': 'अर्ज कसा करायचा (ऐच्छिक)',
    'jb.fApplyPh': 'उदा. सोमवार ते शनिवार, सकाळी १० ते ५, थेट या', 'jb.fPhone': 'या नोकरीसाठी फोन (ऐच्छिक)',
    'jb.fPhoneHint': 'फक्त लॉग इन केलेल्यांना दिसतो.', 'jb.fLast': 'शेवटची तारीख (ऐच्छिक)', 'jb.fLastHint': 'या तारखेनंतर किंवा ३० दिवसांनी नोकरी लपते.',
    'jb.rules': 'फक्त खऱ्या नोकऱ्या. नोकरी शोधणाऱ्यांकडून फी नाही, नेटवर्क मार्केटिंग किंवा घरबसल्या कामाच्या योजना नाहीत. दिवसाला ५ नोकऱ्या.',
    'jb.publish': 'नोकरी टाका', 'jb.posted': 'तुमची नोकरी महाराष्ट्र कनेक्टवर आली.', 'jb.needTitle': 'नोकरीचे नाव लिहा.', 'jb.badPhone': '१० अंकी मोबाईल नंबर लिहा किंवा रिकामे ठेवा.' },
};
