// Placement HQ app: UI, storage on this device, feed decryption, sync. The logic it relies on is in core.js.
import * as C from './core.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = C.esc, KIND = C.KIND;
const VIEWS = ['home', 'guide', 'status', 'companies', 'pay', 'jds', 'calendar', 'shortlists', 'cv', 'dsa', 'settings'];
const LABEL = { not_applied: 'Not applied', applied: 'Applied', shortlisted: 'Shortlisted', test_scheduled: 'Test scheduled', test_done: 'Test done',
  interview_scheduled: 'Interview scheduled', interview_done: 'Interview done', offer: 'Offer', rejected: 'Rejected', withdrawn: 'Withdrawn', not_eligible: 'Not eligible' };
const ls =(k, v) => { try { if (v === undefined) return localStorage.getItem('hq:' + k); if (v === null) localStorage.removeItem('hq:' + k); else localStorage.setItem('hq:' + k, v); } catch { return null; } };

/* ---------------------------------------------------------------- storage: IndexedDB, localStorage fallback */
const idb = new Promise(res => {
  try { const q = indexedDB.open('hq', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => res(q.result); q.onerror = q.onblocked = () => res(null); }
  catch { res(null); }
});
async function get(k) {
  const db = await idb;
  if (!db) { try { return JSON.parse(ls('db:' + k)); } catch { return null; } }
  return new Promise(res => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result ?? null); q.onerror = () => res(null); });
}
async function put(k, v) {
  const db = await idb;
  if (!db) return ls('db:' + k, v == null ? null : JSON.stringify(v));
  return new Promise(res => { const t = db.transaction('kv', 'readwrite'); v == null ? t.objectStore('kv').delete(k) : t.objectStore('kv').put(v, k); t.oncomplete = t.onerror = () => res(); });
}

/* ---------------------------------------------------------------- state */
let FEED = null, JR = false, BY = {}, S = C.emptyState(), XTOPIC = '', ASK = 'all', LASTU = 0, SYNC = null, VIEW = 'home', CHANGES = [], PEND = [], UNDO = null, MONTH = '', DAY = '', KWS = null, DEFER = null;
const DEV = ls('dev') || (() => { const d = C.hex(C.rnd(8)); ls('dev', d); return d; })();
const today = () => C.istDate(Date.now());

function setRec(sec, key, patch) {
  LASTU = C.tick(LASTU);
  const m = { u: LASTU, d: DEV };
  if (key == null) S[sec] = Object.assign({}, S[sec], patch, m);
  else S[sec][key] = Object.assign({}, S[sec][key], patch, m);
  save();
}
function delRec(sec, key) {
  LASTU = C.tick(LASTU);
  S.tomb[key == null ? sec : sec + '/' + key] = LASTU;
  if (key == null) delete S[sec]; else delete S[sec][key];
  save();
}
function save() { put('state', S); queuePush(); }
function absorb(remote) {
  S = C.merge(S, remote);
  LASTU = Math.max(LASTU, C.maxU(S));
  put('state', S);
  if (!document.activeElement || !document.activeElement.matches('input,textarea,select')) draw();
}

const evs = () => C.events(FEED, S.apps, S.sheet || {});
const mineAny = () => Object.values(S.apps).some(r => r.status && r.status !== 'not_applied');
const myIds = () => { const i = S.ids || {}; return [...(i.names || []), ...(i.emails || []), ...(i.srs || [])]; };
const name = slug => (BY[slug] || {}).company || slug;

/* ---------------------------------------------------------------- formatting */
const TZ = { timeZone: 'Asia/Kolkata' };
const fDay = d => new Date(C.istMs(d, '12:00')).toLocaleDateString('en-IN', Object.assign({ weekday: 'short', day: 'numeric', month: 'short' }, TZ));
const fWhen = iso => new Date(iso).toLocaleString('en-IN', Object.assign({ weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, TZ));
const cdText = iso => { const c = C.countdown(Date.now(), iso); return c ? (c.past ? 'closed' : c.text + ' left') : ''; };
const cdSpan = iso => { const c = C.countdown(Date.now(), iso); return c ? `<span class="cd${c.urgent ? ' urgent' : ''}${c.past ? ' past' : ''}" data-cd="${esc(iso)}">${cdText(iso)}</span>` : ''; };
const span = e => esc(e.start ? e.start + (e.end ? '–' + e.end : '') : 'All day');
const chip = (t, cls = '') => `<span class="chip${cls ? ' ' + cls : ''}">${esc(t)}</span>`;

function evLi(e, links) {
  const tags = [e.task && chip('task'), e.tentative && chip('tentative'), e.mine && chip('yours', 'ok'), e.short === 'yes' && chip('on shortlist', 'ok'), e.short === 'no' && chip('not on shortlist')].filter(Boolean).join(' ');
  const sub = [esc(e.mode), e.kind === 'deadline' ? cdSpan(e.iso) : ''].filter(Boolean).join(' · ');
  return `<li class="ev k-${e.kind}"><span class="when">${span(e)}</span><div><b>${KIND[e.kind]}:</b> ${esc(e.company)}${e.title ? ' · ' + esc(e.title) : ''} ${tags}${sub ? `<div class="mu">${sub}</div>` : ''}${links
    ? `<div class="links"><a href="${esc(C.gcalUrl(C.calItems([e])[0]))}" target="_blank" rel="noopener">Add to Google Calendar</a><button class="link" data-act="ics1" data-uid="${esc(e.uid)}">Download .ics</button></div>` : ''}</div></li>`;
}
function dayList(list, links) {
  const g = {}, t = today();
  for (const e of list) (g[e.date] = g[e.date] || []).push(e);
  return Object.entries(g).map(([d, xs]) => `<h3 class="dayh">${fDay(d)}${d === t ? ' · today' : ''}</h3><ul class="evs">${xs.map(e => evLi(e, links)).join('')}</ul>`).join('');
}
function download(file, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = file;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------------------------------------------------------------- views */
const V = {};

V.home = () => {
  const now = Date.now(), all = evs(), my = mineAny(), only = my && ls('homeAll') !== '1';
  const ag = C.agenda(all, now).filter(e => e.kind === 'deadline' ? Date.parse(e.iso) > now : (!only || e.mine) && e.short !== 'no');
  const cl = C.clashes(all, now), fresh = stFresh();
  let h = '';
  if (fresh.length) {
    const lines = stGet().data.items.filter(i => fresh.includes(i.id)).map(C.statusLine);
    h += `<section class="card note" aria-labelledby="h-stn"><h2 id="h-stn">New in My status</h2><ul>${lines.slice(0, 5).map(l => `<li>${esc(l)}</li>`).join('')}${
      lines.length > 5 ? `<li>and ${lines.length - 5} more</li>` : ''}</ul><div class="bar"><button data-act="go" data-v="status">Open My status</button><button class="ghost" data-act="stseen">Mark all seen</button></div></section>`;
  }
  if (CHANGES.length) h += `<section class="card note" aria-labelledby="h-chg"><h2 id="h-chg">What changed since your last visit</h2><ul>${CHANGES.map(changeLi).join('')}</ul><button data-act="seen">Got it</button></section>`;
  if (cl.length) h += `<section class="card warn" aria-labelledby="h-cl"><h2 id="h-cl">Possible clashes</h2><ul>${cl.map(([a, b]) =>
    `<li>${KIND[a.kind]} at ${esc(a.company)} and ${KIND[b.kind].toLowerCase()} at ${esc(b.company)}, ${fDay(a.date)} ${a.start && b.start ? `(${span(a)} and ${span(b)})` : '(same day)'}</li>`).join('')}</ul></section>`;
  h += `<div class="head"><h2>Next 7 days</h2>${my ? `<label class="ck"><input type="checkbox" id="homeMine"${only ? ' checked' : ''}> Only my roles</label>` : ''}</div>`;
  h += ag.length ? dayList(ag) : '<p class="mu">Nothing in the next 7 days.</p>';
  if (FEED.guide && !ls('noguide')) h += `<section class="card note" aria-labelledby="h-gh"><h2 id="h-gh">Internships coming up?</h2><p>The guide has a full season's pattern, an eight-week plan you can tick off, and ${FEED.interviews ? `interview reports from ${FEED.interviews.length} companies` : `the topics interviewers keep asking`}.</p><div class="bar"><button data-act="go" data-v="guide">Open the guide</button><button class="ghost" data-act="noguide">Hide this</button></div></section>`;
  if (!my) h += '<p class="mu">Mark the roles you applied to under Companies: Home then shows your tests and interviews and warns about clashes.</p>';
  $('#v-home').innerHTML = h + installHint();
};
const tiText = x => x ? [fDay(x.date), x.time, x.mode, x.confirmed ? '' : 'tentative'].filter(Boolean).join(', ') : 'removed';
const changeLi = x => `<li>${x.what === 'new' ? 'New' : x.what === 'role' ? 'New role' : KIND[x.what] + ' changed'}: <b>${esc(x.company)}</b>${x.title ? ' · ' + esc(x.title) : ''}${
  x.what === 'deadline' ? ' → ' + (x.to ? fWhen(x.to) : 'none') : x.what === 'test' || x.what === 'interview' ? ' → ' + esc(tiText(x.to)) : ''}</li>`;

function installHint() {
  if (ls('nohint') || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return '';
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  const how = ios ? 'In Safari, tap Share, then <b>Add to Home Screen</b>. iPhones keep the installed app\'s data apart from Safari, so open it from the home screen and paste your link once.'
    : DEFER ? '<button data-act="install">Install the app</button>' : 'Open the browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.';
  return `<section class="card" aria-labelledby="h-inst"><h2 id="h-inst">Use it like an app</h2><p>${how} It works offline after the first visit.</p><button class="ghost" data-act="nohint">Hide this</button></section>`;
}

V.companies = () => {
  const q = $('#q').value.trim().toLowerCase(), trk = $('#trk').value, mine = $('#mine').checked, now = Date.now(), open = c => Date.parse(c.deadline) > now;
  const list = FEED.companies.filter(c => (!q || (c.company + ' ' + c.roles.map(r => r.title).join(' ')).toLowerCase().includes(q))
    && (!trk || c.roles.some(r => r.track === trk)) && (!mine || c.roles.some(r => C.statusOf(S.apps, c, r) !== 'not_applied')))
    .sort((a, b) => open(b) - open(a) || (open(a) ? Date.parse(a.deadline) - Date.parse(b.deadline) : a.company.localeCompare(b.company)));
  const was = $$('#co-list details[open]').map(d => d.dataset.slug);
  $('#co-n').textContent = `${list.length} of ${FEED.companies.length}`;
  $('#co-list').innerHTML = list.map(c => `<details class="card co" data-slug="${esc(c.slug)}"${was.includes(c.slug) ? ' open' : ''}><summary>${coSum(c)}</summary><div class="body">${
    was.includes(c.slug) ? coBody(c) : ''}</div></details>`).join('') || '<p class="mu">No companies match.</p>';
};
function coSum(c) {
  const st = c.roles.map(r => C.statusOf(S.apps, c, r)).filter(s => s !== 'not_applied');
  return `<span><b>${esc(c.company)}</b>${c.kind === 'task' ? ' ' + chip('task') : ''} ${c.deadline ? cdSpan(c.deadline) : ''}</span>
    <span class="mu">${esc([...new Set(c.roles.map(r => r.track))].join(' · '))}${c.ctc ? ' · ' + esc(c.ctc) : ''}</span>${st.length ? `<span class="mine">You: ${st.map(s => LABEL[s]).join(', ')}</span>` : ''}`;
}
function coBody(c) {
  const rows = [['Deadline', c.deadline && fWhen(c.deadline) + ' IST'], ['Max roles', c.max_roles], ['CTC', c.ctc], ['Location', c.location], ['Test', c.test && tiText(c.test)],
    ['Interview', c.interview && tiText(c.interview)], ['OCCaP contact', (c.poc || []).join(', ')]].filter(x => x[1] != null && x[1] !== '');
  return `<dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${(c.process || []).length ? `<h3>Process</h3><ol>${c.process.map(p => `<li>${esc(p)}</li>`).join('')}</ol>` : ''}${
    c.info ? `<p>${esc(c.info)}</p>` : ''}${c.roles.map(r => roleBox(c, r)).join('')}`;
}
function roleBox(c, r) {
  const k = C.keyOf(c, r), s = S.apps[k] || {}, a = f => `name="${f}-${C.h32(k)}" data-k="${esc(k)}" data-f="${f}"`, v = f => esc(s[f] || '');
  const meta = [r.ctc && r.ctc !== c.ctc ? 'CTC ' + r.ctc : '', r.location && r.location !== c.location ? r.location : '', r.eligibility].filter(Boolean);
  return `<fieldset class="role"><legend>${esc(r.title)} ${chip(r.track)}</legend>${meta.length ? `<p class="mu">${esc(meta.join(' · '))}</p>` : ''}
    <label>My status <select ${a('status')}>${C.STATUSES.map(x => `<option value="${x}"${x === (s.status || 'not_applied') ? ' selected' : ''}>${LABEL[x]}</option>`).join('')}</select></label>
    <div class="two"><label>Test date <input type="date" ${a('test_date')} value="${v('test_date')}"></label><label>Test time <input type="time" ${a('test_time')} value="${v('test_time')}"></label></div>
    <div class="two"><label>Interview date <input type="date" ${a('interview_date')} value="${v('interview_date')}"></label><label>Interview time <input type="time" ${a('interview_time')} value="${v('interview_time')}"></label></div>
    <label>Notes <textarea rows="2" ${a('notes')}>${v('notes')}</textarea></label></fieldset>`;
}

/* ---- Guide: internships, interview bank, what gets asked, season log (all from the feed; ticks are yours) */
const TRACK_NAME = { all: 'All companies', AIML: 'AI and ML', DS: 'Data science', SW: 'Software', HPC: 'HPC', EMBEDDED: 'Embedded', HARDWARE: 'Hardware', MECH: 'Mechanical' };
const gLink = v => v === 'interviews' ? '<button class="link" data-act="gseg" data-s="exp">Open interviews</button>' : v ? `<button class="link" data-act="go" data-v="${esc(v)}">Open ${esc({ cv: 'CV match', dsa: 'DSA', jds: 'JDs', companies: 'Companies' }[v] || v)}</button>` : '';
const isDate = d => /^\d{4}-\d\d-\d\d$/.test(d || '');
const sDay = d => isDate(d) ? new Date(C.istMs(d, '12:00')).toLocaleDateString('en-IN', Object.assign({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }, TZ))
  : String(d || '').replace(/\d{4}-\d\d-\d\d/g, sDay);
const GUIDE = {
  intern: () => {
    const g = FEED.guide, p = C.planProgress(g.plan, S.todo);
    const row = r => `<tr><td class="co">${esc(r.c)}<small>${esc(r.s)}</small></td><td${r.td ? '' : ' class="e"'} data-l="Test">${esc(sDay(r.td))}${r.tt && r.tt !== r.td ? `<small>${esc([r.tt, r.tm !== r.td && r.tm].filter(Boolean).join(' · '))}</small>` : ''}</td>`
      + `<td${r.id ? '' : ' class="e"'} data-l="Interview">${esc(sDay(r.id)) || '–'}${r.im ? `<small>${esc(r.im)}</small>` : ''}</td><td${r.g == null ? ' class="e"' : ''} data-l="Days between">${r.g == null ? '–' : esc(r.g)}</td></tr>`;
    $('#g-intern').innerHTML = `<p>${esc(g.about)}</p>
      <section class="card" aria-labelledby="h-pl"><div class="head"><h3 id="h-pl">Your eight-week plan</h3><span class="mu">${p.done} of ${p.all} done</span></div><meter min="0" max="${p.all}" value="${p.done}" aria-label="${p.done} of ${p.all} steps done"></meter>${
      g.plan.map(b => `<h4>${esc(b.t)}</h4><ul class="todo">${b.x.map(i => { const on = !!(S.todo[i.id] || {}).done; return `<li><label class="ck"><input type="checkbox" data-todo="${esc(i.id)}"${on ? ' checked' : ''}><span${on ? ' class="is-done"' : ''}>${esc(i.t)}</span></label>${gLink(i.v)}</li>`; }).join('')}</ul>`).join('')}
      <p class="mu">Ticks stay on this device, and follow you if you turn sync on in Settings.</p></section>
      <h3>How a season runs</h3><ul class="facts">${g.facts.map(([t, x]) => `<li><b>${esc(t)}</b>${esc(x)}</li>`).join('')}</ul>
      <h3>Rules that catch people out</h3><ul>${g.rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      <h3>One full season, date by date</h3><p class="mu">The ${esc(g.season_name)} internship schedule: ${g.season.length} entries. Yours will differ; the rhythm is what to learn from it.</p>
      <div class="tw"><table class="pay"><thead><tr><th>Company</th><th>Test</th><th>Interview</th><th>Days between</th></tr></thead><tbody>${g.season.map(row).join('')}</tbody></table></div>`;
  },
  exp: () => {
    const bank = FEED.interviews || [], q = $('#xq').value.trim(), topic = XTOPIC && (FEED.topics || []).flatMap(g => g.x).find(r => r.t === XTOPIC);
    const list = C.expFilter(bank, q, $('#xk').value, topic && topic.c), was = $$('#x-list details[open]').map(d => d.dataset.slug);
    $('#x-top').innerHTML = topic ? `<p class="card note">Reports that mention <b>${esc(topic.t)}</b>. <button class="link" data-act="xtopic" data-t="">Show all reports</button></p>` : '';
    $('#x-n').textContent = `${list.length} of ${bank.length} companies`;
    $('#x-list').innerHTML = list.map(({ x, n, hits }) => `<details class="card xp" data-slug="${esc(x.slug)}"${was.includes(x.slug) ? ' open' : ''}><summary><span><b>${esc(x.company)}</b> ${x.intern ? chip('internship', 'up') : ''}${x.ft ? ' ' + chip('full-time') : ''}</span>
      <span class="mu">${esc((x.roles || []).slice(0, 4).join(' · '))}${x.roles && x.roles.length ? ' · ' : ''}${n} notes${x.stipend && x.stipend.length ? ` · stipend reported ₹${x.stipend.map(v => v.toLocaleString('en-IN')).join(' and ₹')} a month` : ''}</span>${
      hits.map(l => `<span>“${esc(l.length > 170 ? l.slice(0, 170) + '…' : l)}”</span>`).join('')}</summary><div class="body xs">${was.includes(x.slug) ? xpBody(x) : ''}</div></details>`).join('')
      || '<p class="mu">No report matches. Try one word, such as a topic or a company.</p>';
  },
  ask: () => {
    const nOf = C.topicN, T = FEED.topics || [], D = FEED.demand || {}, d = D[ASK] || D.all || { n: 0, x: [] }, n = FEED.topics_n || (FEED.interviews || []).length, bank = !!FEED.interviews;
    $('#g-ask').innerHTML = `<h3>In interviews</h3><p class="mu">Seniors' reports from ${n} companies, internships and full-time: how many mention each topic.${bank ? ' Tap a topic to read those reports.' : ' Start with the longest bars.'}</p>${
      T.map(g => `<h4>${esc(g.g)}</h4><ul class="asked">${g.x.map(r => `<li>${bank ? `<button class="link" data-act="xtopic" data-t="${esc(r.t)}">${esc(r.t)}</button>` : `<span>${esc(r.t)}</span>`}<span class="n">${nOf(r)}</span><meter min="0" max="${n}" value="${nOf(r)}" aria-label="${nOf(r)} of ${n} companies"></meter></li>`).join('')}</ul>`).join('')}
      <h3>In job descriptions</h3><p class="mu">How many companies' full-time JDs this season name each skill. It updates as JDs arrive.</p>
      <div class="bar"><label>Kind of role <select id="ask">${Object.keys(TRACK_NAME).filter(k => D[k]).map(k => `<option value="${k}"${k === ASK ? ' selected' : ''}>${TRACK_NAME[k]} (${D[k].n})</option>`).join('')}</select></label></div>
      <ul class="asked">${d.x.map(([t, c]) => `<li><span>${esc(t)}</span><span class="n">${c}</span><meter min="0" max="${d.n}" value="${c}" aria-label="${c} of ${d.n} companies"></meter></li>`).join('')}</ul>`;
  },
  log: () => {
    const L = [...(FEED.log || [])].reverse();
    $('#g-log').innerHTML = `<p class="mu">Everything each update added, newest first. Nothing is taken off the site when a process ends: closed companies, their JDs, pay and results stay for whoever comes next.</p>${
      L.map(e => `<section class="card"><h3>${esc(sDay(e.d))}</h3>${e.new ? `<p><b>New:</b> ${esc(e.new.join(', '))}</p>` : ''}${e.upd ? `<p><b>News on:</b> ${esc(e.upd.join(', '))}</p>` : ''}${e.jd ? `<p class="mu">${e.jd} JD file${e.jd === 1 ? '' : 's'} added</p>` : ''}</section>`).join('')}${
      FEED.log_before ? `<p class="mu">${FEED.log_before} companies were on the site before this log began.</p>` : ''}`;
  },
};
const xpBody = x => x.secs.map(s => {
  let h = '', open = false;
  for (const l of s.x) {
    if (l.startsWith('# ')) { h += (open ? '</ul>' : '') + `<h5>${esc(l.slice(2))}</h5>`; open = false; } else { h += (open ? '' : '<ul>') + `<li>${esc(l)}</li>`; open = true; }
  }
  return s.t === 'Questions' && !s.x.length ? '' : `<h4>${esc(s.t)}</h4>${h}${open ? '</ul>' : ''}`;
}).join('') + (BY[x.slug] ? `<p><button class="link" data-act="coopen" data-slug="${esc(x.slug)}">See ${esc(BY[x.slug].company)} this season</button></p>` : '');
V.guide = () => {
  if (!FEED.guide) { $('#g-intern').innerHTML = '<p class="mu">The guide is not in this feed yet.</p>'; return; }
  const has = k => k === 'exp' ? !!FEED.interviews : k === 'log' ? !!FEED.log : !!GUIDE[k], s = has(ls('gseg')) ? ls('gseg') : 'intern';
  for (const b of $$('.segs button')) { b.setAttribute('aria-pressed', String(b.dataset.s === s)); b.hidden = !has(b.dataset.s); }
  for (const k of Object.keys(GUIDE)) $('#g-' + k).hidden = k !== s;
  GUIDE[s]();
};

// Pay per role for every company of the season (feed.comp). Phase comes from the company's latest known date.
const NOHIRE = /no hiring|not hiring|no direct|not participating/i;
const PAYC = [['base', 'Base / fixed'], ['variable', 'Variable / bonus'], ['joining', 'Joining'], ['relocation', 'Relocation'],
  ['stock', 'Stock / RSU'], ['retention', 'Retention'], ['retirals', 'PF / retirals'], ['other', 'Other']];
V.pay = () => {
  const q = $('#pq').value.trim().toLowerCase(), ph = $('#pph').value, k = { ctc: 'ctc_l', base: 'base_l' }[$('#psort').value], disc = $('#pdisc').checked, t = today();
  const phase = c => NOHIRE.test(c.hs || '') ? 'Not hiring' : !c.d ? 'No dates yet' : c.d >= t ? 'Current' : 'Earlier';
  const xs = (FEED.comp || []).flatMap(c => (c.roles.length ? c.roles : [{ role: '' }]).map(r => ({ c, r, p: phase(c) })))
    .filter(x => (!ph || x.p === ph) && (!disc || x.r.ctc_l != null || x.r.base_l != null)
      && (!q || [x.c.company, x.c.hs, ...Object.values(x.r)].join(' ').toLowerCase().includes(q)));
  if (k) xs.sort((a, b) => (b.r[k] ?? -1) - (a.r[k] ?? -1)); // stable: ties keep company order
  const v = xs.map(x => x.r.ctc_l).filter(n => n != null).sort((a, b) => a - b), n = v.length;
  $('#pay-n').textContent = `${new Set(xs.map(x => x.c.slug)).size} companies · ${xs.filter(x => x.r.role).length} roles · ${n} with a CTC`
    + (n ? ` · median ${((v[(n - 1) >> 1] + v[n >> 1]) / 2).toFixed(2)} L` : '');
  const td = (l, s) => s == null || s === '' ? `<td class="e" data-l="${l}">–</td>` : `<td data-l="${l}">${esc(s)}</td>`;
  $('#pay-list').innerHTML = xs.length ? `<table class="pay"><thead><tr><th>Company</th><th>Role</th><th>CTC</th>${PAYC.map(([, l]) => `<th>${l}</th>`).join('')}<th>Notes</th></tr></thead><tbody>${
    xs.map(({ c, r, p }) => `<tr><td class="co">${esc(c.company)} ${chip(p, p === 'Current' ? 'up' : p === 'Not hiring' ? 'no' : '')}${c.hs ? `<small>OCCaP list: ${esc(c.hs)}</small>` : ''}</td>`
      + `<td>${r.role ? esc(r.role) : '<span class="mu">No role posted yet</span>'}${r.degree ? `<small>${esc(r.degree)}</small>` : ''}</td>`
      + `<td class="n" data-l="CTC"><b>${r.ctc ? esc(r.ctc) : '<span class="mu">Not disclosed</span>'}</b>${r.first_year ? `<small>1st year: ${esc(r.first_year)}</small>` : ''}</td>`
      + PAYC.map(([f, l]) => td(l, r[f])).join('')
      + `<td class="nt${r.notes || r.source ? '' : ' e'}" data-l="Notes">${esc(r.notes || '')}${r.source ? ` <span class="mu">(${esc(r.source)})</span>` : ''}</td></tr>`).join('')}</tbody></table>`
    : '<p class="mu">No rows match.</p>';
};

// The full text of every JD/JAF file; bodies fill in when opened, and only the first 40 matches show until "Show all".
V.jds = () => {
  const all = FEED.jd_docs || [], sel = $('#jdc'), more = $('#jdmore');
  $('#jd-bar').hidden = !all.length;
  if (!all.length) { $('#jd-n').textContent = ''; $('#jd-list').innerHTML = '<p class="mu">No JD texts in this feed yet.</p>'; more.hidden = true; return; }
  if (!sel.options.length) sel.innerHTML = '<option value="">All companies</option>' + C.jdGroups(all).sort((a, b) => a.company.localeCompare(b.company))
    .map(g => `<option value="${esc(g.slug)}">${esc(g.company)} (${g.docs.length})</option>`).join('');
  const list = C.jdFilter(all, $('#jdq').value.trim(), sel.value), shown = more.dataset.all ? list : list.slice(0, 40);
  const was = $$('#jd-list details[open]').map(d => d.dataset.i);
  $('#jd-n').textContent = `${list.length} of ${all.length} documents${shown.length < list.length ? `, first ${shown.length} shown` : ''}`;
  $('#jd-list').innerHTML = C.jdGroups(shown).map(g => `<h3>${esc(g.company)}</h3>${BY[g.slug] ? jdCo(BY[g.slug]) : ''}${g.docs.map(d => {
    const i = String(all.indexOf(d)), open = was.includes(i);
    return `<details class="card jd" data-i="${i}"${open ? ' open' : ''}><summary><b>${esc(d.file)}</b><span class="mu">${esc(d.company)}</span></summary><div class="jdt">${open ? C.linkify(d.text) : ''}</div></details>`;
  }).join('')}`).join('') || '<p class="mu">No documents match.</p>';
  more.hidden = shown.length === list.length;
};
const jdCo = c => `<div class="links"><span class="mu">${[c.deadline && `Deadline ${esc(fWhen(c.deadline))} IST, ${cdSpan(c.deadline)}`, c.ctc && 'CTC ' + esc(c.ctc)]
  .filter(Boolean).join(' · ')}</span><button class="link" data-act="coopen" data-slug="${esc(c.slug)}">Open in Companies</button></div>`;

const calList = () => evs().filter(e => (!$('#calMine').checked || e.mine) && e.short !== 'no');
V.calendar = () => {
  const t = today(), all = calList();
  MONTH = MONTH || t.slice(0, 7);
  const [y, m] = MONTH.split('-').map(Number), first = new Date(Date.UTC(y, m - 1, 1)), n = new Date(Date.UTC(y, m, 0)).getUTCDate(), by = {};
  for (const e of all) (by[e.date] = by[e.date] || []).push(e);
  $('#mon').textContent = first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  let g = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span class="wd" aria-hidden="true">${d}</span>`).join('') + '<span></span>'.repeat((first.getUTCDay() + 6) % 7);
  for (let d = 1; d <= n; d++) {
    const iso = `${MONTH}-${String(d).padStart(2, '0')}`, xs = by[iso] || [];
    g += `<button class="${iso === t ? 'today' : ''}" data-day="${iso}" aria-pressed="${iso === DAY}" aria-label="${fDay(iso)}, ${xs.length || 'no'} item${xs.length === 1 ? '' : 's'}">${d}<span class="dots">${
      [...new Set(xs.map(e => e.kind))].map(k => `<i class="dot k-${k}"></i>`).join('')}</span></button>`;
  }
  $('#grid').innerHTML = g;
  const list = DAY ? all.filter(e => e.date === DAY) : all.filter(e => e.date >= t);
  $('#cal-h').textContent = DAY ? fDay(DAY) : 'Upcoming';
  $('#cal-list').innerHTML = list.length ? dayList(list, true) : '<p class="mu">Nothing here.</p>';
};
function exportIcs(list, file) {
  const prev = (S.ics || {}).seq || {}, { items, seq } = C.icsSeq(prev, C.calItems(list));
  if (JSON.stringify(seq) !== JSON.stringify(prev)) setRec('ics', null, { seq });
  download(file, C.buildIcs(items), 'text/calendar');
}

V.shortlists = () => {
  const sh = S.sheet || {}, short = sh.short || [], sched = sh.sched || [];
  $('#sl-ids').innerHTML = myIds().length ? '' : '<p class="card warn">Add your name, email or SR number in <button class="link" data-act="go" data-v="settings">Settings</button> first, so your rows can be found.</p>';
  $('#sl-saved').innerHTML = short.length || sched.length ? `<ul>${short.map(x => `<li>${KIND[x.what]} shortlist, ${esc(name(x.slug))}: ${x.me ? '<b>you are on it</b>' : 'you are not on it'}</li>`).join('')}${
    sched.map(x => `<li>${KIND[x.kind]}, ${esc(name(x.slug))}: ${fDay(x.date)}, ${span(x)}${x.mode ? ', ' + esc(x.mode) : ''}${x.tentative ? ' (tentative)' : ''}</li>`).join('')}</ul>
    <button class="ghost" data-act="sheetdel">Clear saved sheet data</button>` : '<p class="mu">Nothing saved yet.</p>';
};
function checkSheet() {
  const text = $('#sp').value, out = $('#sl-res');
  $('#sp').value = ''; // other students' rows are never kept, not even in the text box
  const res = C.analyzeTab($('#sk').value, text, FEED.companies, myIds()), sh = S.sheet || {};
  PEND = []; UNDO = null;
  if (!res.kind) { out.innerHTML = '<p class="card warn">Could not tell what this tab is. Choose its type above and paste it again.</p>'; return; }
  const w = res.kind.what;
  if (res.kind.type === 'schedule') {
    const hit = new Set(res.sched.map(x => x.slug));
    setRec('sheet', null, { sched: (sh.sched || []).filter(x => !(x.kind === w && hit.has(x.slug))).concat(res.sched), short: sh.short || [] });
    out.innerHTML = `<p class="card">${res.sched.length} ${w} slot${res.sched.length === 1 ? '' : 's'} saved for ${hit.size} compan${hit.size === 1 ? 'y' : 'ies'} in the feed (${res.rows} rows pasted). Your calendar now uses them.</p>`;
  } else {
    setRec('sheet', null, { sched: sh.sched || [], short: (sh.short || []).filter(x => !(x.what === w && res.all.includes(x.slug))).concat(res.all.map(slug => ({ what: w, slug, me: res.me.includes(slug) }))) });
    const ac = C.autoChanges(S.apps, FEED.companies, res, S.sheet.sched);
    PEND = ac.changes;
    out.innerHTML = `<div class="card"><p>${res.me.length ? `You are on this ${w} shortlist for <b>${esc(res.me.map(name).join(', '))}</b>.` : `None of your identifiers is on this ${w} shortlist${res.all.length ? ` (it covers ${esc(res.all.map(name).join(', '))})` : ''}.`}</p>${
      ac.absent.length ? `<p>Not on it, though you applied: ${esc(ac.absent.join(', '))}.</p>` : ''}${ac.none.length ? `<p>Mark which role you applied to at ${esc(ac.none.join(', '))} under Companies, then paste again.</p>` : ''}${
      PEND.length ? `<h3>Suggested updates</h3><ul>${PEND.map(c => `<li>${esc(c.label)}: ${LABEL[c.from.status]} → <b>${LABEL[c.to.status]}</b>${c.to.interview_date ? `, interview ${fDay(c.to.interview_date)}${c.to.interview_time ? ' ' + c.to.interview_time : ''}` : ''}</li>`).join('')}</ul><button data-act="apply">Apply</button>` : ''}</div>`;
  }
  V.shortlists();
}

async function cvFile(f) {
  $('#cv-msg').textContent = 'Reading the PDF on this device…';
  try {
    const pdf = await import('./vendor/pdf.min.mjs');
    pdf.GlobalWorkerOptions.workerSrc = new URL('vendor/pdf.worker.min.mjs', location.href).href;
    const doc = await pdf.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise;
    let text = '';
    for (let i = 1; i <= doc.numPages; i++) text += (await (await doc.getPage(i)).getTextContent()).items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join('') + '\n';
    $('#cvt').value = text.trim();
    setRec('cv', null, { text: text.trim(), name: f.name });
    scoreCv();
  } catch { $('#cv-msg').textContent = 'Could not read that PDF. Paste the text instead.'; }
}
function scoreCv() {
  const text = (S.cv || {}).text || '', more = $('#cvmore');
  if (!text) { $('#cv-list').innerHTML = ''; $('#cv-msg').textContent = 'No CV yet.'; more.hidden = true; return; }
  if (!KWS) { const dict = C.buildDict(FEED.skills); KWS = FEED.jds.map(j => ({ id: j.id, label: j.label, kws: C.atsKeywords(j.text, dict) })); }
  const q = $('#cvq').value.trim().toLowerCase(), rank = C.atsRank(KWS, text).filter(r => !q || r.label.toLowerCase().includes(q)), shown = more.dataset.all ? rank : rank.slice(0, 20);
  $('#cv-msg').textContent = `${S.cv.name || 'Your CV'} against ${KWS.length} job descriptions: the share of each JD's keywords your CV contains.`;
  $('#cv-list').innerHTML = shown.map(r => `<li class="card"><div class="head"><b>${esc(r.label)}</b><span class="pct">${r.pct}%</span></div><meter min="0" max="100" value="${r.pct}" aria-label="Match ${r.pct}%"></meter>${
    r.hit.length ? `<p><span class="mu">Matched:</span> ${r.hit.map(k => chip(k.term, 'ok')).join(' ')}</p>` : ''}${r.miss.length ? `<p><span class="mu">Missing:</span> ${r.miss.slice(0, 15).map(k => chip(k.term)).join(' ')}</p>` : ''}</li>`).join('');
  more.hidden = shown.length === rank.length;
}
V.cv = () => { if (!$('#cvt').value) $('#cvt').value = (S.cv || {}).text || ''; scoreCv(); };

const lc = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
V.dsa = () => {
  const t = today(), it = S.dsa, f = $('#df').value, q = $('#dq').value.trim().toLowerCase(), st = p => (it[p.problem] || {}).status || 'todo';
  const due = FEED.dsa.filter(p => C.srsDue(it[p.problem], t)), act = {};
  for (const r of Object.values(it)) for (const d of [r.done_on, r.rev_on]) if (d) act[d] = 1;
  const sk = C.streak(act, t), done = FEED.dsa.filter(p => st(p) !== 'todo').length;
  $('#d-sum').textContent = `${done} of ${FEED.dsa.length} solved · ${due.length} due for review · streak ${sk.n} day${sk.n === 1 ? '' : 's'}`;
  $('#d-due').innerHTML = due.map(p => `<li><span>${esc(p.problem)}</span><button data-act="rev" data-ok="1" data-p="${esc(p.problem)}">Recalled</button><button class="ghost" data-act="rev" data-ok="" data-p="${esc(p.problem)}">Struggled</button></li>`).join('')
    || '<li class="mu">Nothing due. A solved problem comes back after 1, 3, 7 and 21 days.</li>';
  const g = {};
  for (const p of FEED.dsa) if ((!f || st(p) === f) && (!q || (p.problem + ' ' + p.topic).toLowerCase().includes(q))) (g[p.topic] = g[p.topic] || []).push(p);
  $('#d-list').innerHTML = Object.entries(g).map(([topic, ps]) => `<h3>${esc(topic)}</h3><ul class="dsa">${ps.map(p => `<li><label class="ck"><input type="checkbox" name="dsa-${C.h32(p.problem)}" data-dsa="${esc(p.problem)}"${st(p) !== 'todo' ? ' checked' : ''}> ${esc(p.problem)}</label>${
    chip(p.difficulty)}${st(p) === 'revisit' ? chip('revisit') : ''}<a href="https://leetcode.com/problems/${lc(p.problem)}/" target="_blank" rel="noopener" aria-label="${esc(p.problem)} on LeetCode">LeetCode</a></li>`).join('')}</ul>`).join('')
    || '<p class="mu">No problems match.</p>';
};

V.settings = () => {
  const i = S.ids || {};
  if (!$('#v-settings').contains(document.activeElement)) { $('#idn').value = (i.names || []).join('\n'); $('#ide').value = (i.emails || []).join('\n'); $('#idsr').value = (i.srs || []).join('\n'); }
  const tok = `<p><a href="https://github.com/settings/tokens/new?scopes=gist&amp;description=Placement%20HQ%20sync" target="_blank" rel="noopener">Create a GitHub token with only the gist scope</a>.
      Why: the app writes one secret gist in your account; the token never leaves your devices except to api.github.com.</p><label>Token <input id="stok" type="password" autocomplete="off" spellcheck="false"></label>`;
  const stop = '<button class="ghost" data-act="sstop">Stop syncing on this device</button>', qr = $('#qrbox') && $('#qrbox').open;
  $('#sync').innerHTML = !SYNC ? `<p>Keep your phone and laptop in step through a secret gist in your own GitHub account. Only ciphertext goes there.</p>${tok}
      <button data-act="screate">Start syncing</button><details><summary>Join your other device instead</summary><p class="mu">Scan its QR, or type its code and gist id here, with a token from the same GitHub account above.</p>
      <label>Sync code <input id="scode" autocomplete="off" spellcheck="false" autocapitalize="characters"></label><label>Gist id <input id="sgist" autocomplete="off" spellcheck="false"></label><button class="ghost" data-act="sjoin">Join</button></details>`
    : SYNC.err === 401 ? `<p class="card warn">Token revoked or expired: paste a new one. Your data stays on this device.</p>${tok}<button data-act="stoken">Save token</button> ${stop}`
    : SYNC.err === 404 ? `<p class="card warn">The synced copy is gone: its gist was deleted on GitHub.</p><button data-act="snew">Create a new one</button> ${stop}<p class="mu">Your other devices then need the new QR.</p>`
    : `<p>Sync is on. <span id="snote" class="mu">${esc(SYNC.msg || '')}</span></p><details id="qrbox"${qr ? ' open' : ''}><summary>Show the code and QR for another device</summary><p class="code">${C.groups(SYNC.code)}</p>
      <p>Gist id <span class="code">${esc(SYNC.id)}</span></p><img id="qr" alt="QR code that opens this app on another device and joins your sync">
      <p class="mu">This QR is a credential for your own devices: it holds your sync code and GitHub token, so anyone with it can read and change your synced data and your gists.</p></details>
      <div class="bar">${stop}<button class="bad" data-act="sdel">Delete synced copy</button></div>`;
  if (qr) drawQr();
};

/* ---------------------------------------------------------------- My status (Microsoft sign-in on the Azure address; GET /api/status) */
// ME: undefined while checking; null where this address has no sign-in (GitHub Pages, a local server); false when
// signed out; else {email, ok}. Per account on this device, under the SHA-256 of its email: st:<hash> = {data,
// seen, told} and stcode:<hash> = the personal code from the student's IISc mail, sent as x-hq-code. The API
// answers need: 'code' until the right code comes with the sign-in (NEEDCODE; CODEMSG explains a wrong one).
let ME, MEH = '', STMSG = '', CODEMSG = '', NEEDCODE = false, stBusy = false, stAt = 0;
const stGet = () => { try { return MEH && JSON.parse(ls('st:' + MEH)) || {}; } catch { return {}; } };
const stPut = x => ls('st:' + MEH, JSON.stringify(Object.assign(stGet(), x)));
const stFresh = () => { const s = ME && ME.ok && !NEEDCODE ? stGet() : {}; return s.data ? C.newIds(s.data.items, s.seen) : []; };
const fShort = d => new Date(C.istMs(d, '12:00')).toLocaleDateString('en-IN', Object.assign({ day: 'numeric', month: 'short' }, TZ));

async function authMe() {
  if (/\.github\.io$/.test(location.hostname)) return null; // no sign-in on GitHub Pages: skip a 404 on every start
  try {
    const r = await fetch('/.auth/me', { cache: 'no-store', redirect: 'manual' });
    const j = r.ok && /json/.test(r.headers.get('content-type') || '') ? await r.json() : null;
    if (!j || !('clientPrincipal' in j)) return null;
    const p = j.clientPrincipal, email = p ? String(p.userDetails || '').trim().toLowerCase() : '';
    return p ? { email, ok: p.identityProvider === 'aad' && C.okEmail(email) } : false;
  } catch { return null; }
}
async function stInit() {
  ME = await authMe();
  if (ME && ME.ok) MEH = await C.sha256hex(ME.email);
  stDraw();
  stRefresh(true);
}
// On start, when the app comes back on screen, and every 10 minutes while it is on screen (at most once a minute).
async function stRefresh(force) {
  if (!ME || !ME.ok || stBusy || !force && Date.now() - stAt < 60000) return;
  stBusy = true; stAt = Date.now();
  try {
    const code = ls('stcode:' + MEH);
    const r = await fetch('/api/status', { cache: 'no-store', redirect: 'manual', headers: code ? { 'x-hq-code': code } : {} });
    if (r.type === 'opaqueredirect' || r.status === 401) { ME = false; STMSG = 'Your sign-in has expired. Sign in again.'; }
    else if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      if (j.need === 'code') {
        NEEDCODE = true; STMSG = '';
        CODEMSG = code ? j.error || 'That code does not match your IISc account.' : '';
        if (code) ls('stcode:' + MEH, null);
      } else STMSG = j.error || `Could not load your entries (error ${r.status}). Try again later.`;
    } else {
      const data = await r.json(), s = stGet();
      STMSG = ''; CODEMSG = ''; NEEDCODE = false;
      // The first load seeds `told`: what is already there is shown as new, without a notification.
      stPut({ data, seen: s.seen || [], told: s.told || data.items.map(i => i.id) });
      await stTell();
    }
  } catch { STMSG = 'Offline: showing what this device saved last time.'; }
  finally { stBusy = false; stDraw(); }
}
// A system notification for entries not reported before, if the student turned notifications on.
async function stTell() {
  const s = stGet(), fresh = C.newIds(s.data.items, s.told);
  if (!fresh.length) return;
  stPut({ told: s.told.concat(fresh) });
  if (ls('stnote') !== '1' || !('Notification' in window) || Notification.permission !== 'granted') return;
  const lines = s.data.items.filter(i => fresh.includes(i.id)).map(C.statusLine), title = 'Placement HQ: new in My status';
  const opt = { body: lines.slice(0, 4).join('\n') + (lines.length > 4 ? `\nand ${lines.length - 4} more` : ''), tag: 'hq-status', icon: 'icons/icon-192.png', data: { v: 'status' } };
  try {
    const reg = 'serviceWorker' in navigator && await Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(r, 3000))]);
    if (reg) await reg.showNotification(title, opt); else new Notification(title, opt);
  } catch { /* notifications unavailable here */ }
}
function stDraw() {
  const n = stFresh().length, b = $('#stb');
  b.textContent = n; b.hidden = !n;
  $('#nav button[data-v=status]').setAttribute('aria-label', n ? `My status, ${n} new` : 'My status');
  try { (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch { /* no app badge */ }
  if (FEED && (VIEW === 'status' || VIEW === 'home')) V[VIEW]();
  congrats();
}

// A one-time congratulation on this device for each new win: a role the student marks "Offer" in their own tracker
// (works on every address, no sign-in), or a selection in My status (their own OCCaP entries, when signed in).
// Everything stays on the device; confetti is skipped under reduced motion.
function congrats() {
  if (!FEED || document.querySelector('dialog.cg')) return;
  const d = ME && ME.ok && !NEEDCODE ? stGet().data : null;
  const st = d ? C.placedCards(C.statusCards(d, FEED.companies, Date.now())).won.map(c => ({ id: 'st:' + c.key, company: c.company, roles: c.roles })) : [];
  const { fresh, ids } = C.newWins(C.offerWins(FEED.companies, S.apps).concat(st), (ls('cg') || '').split('|').filter(Boolean));
  if (!fresh.length) return;
  ls('cg', ids.join('|'));
  const what = fresh.map(w => `<b>${esc(w.company)}</b>${w.roles.length ? ' (' + esc(w.roles.join(', ')) + ')' : ''}`).join(' and ');
  const dlg = document.createElement('dialog');
  dlg.className = 'cg';
  dlg.setAttribute('aria-labelledby', 'cg-h');
  dlg.innerHTML = `<canvas aria-hidden="true"></canvas><div class="cgb"><p class="cgk">Placed</p><h2 id="cg-h">Congratulations!</h2>
    <p>You have been selected by ${what}.</p><p class="mu">All the best for what comes next. Check the offer details in the OCCaP mail.</p>
    <form method="dialog"><button class="pri" autofocus>Thank you</button></form></div>`;
  document.body.append(dlg);
  dlg.addEventListener('close', () => dlg.remove());
  try { dlg.showModal(); } catch { dlg.setAttribute('open', ''); }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) confetti(dlg.querySelector('canvas'));
}
function confetti(cv) {
  const x = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; x.scale(dpr, dpr);
  const cs = getComputedStyle(document.documentElement), col = ['--acc', '--ok', '--iv', '--dl', '--ts'].map(v => cs.getPropertyValue(v).trim() || '#1957c2');
  const P = Array.from({ length: 150 }, (_, i) => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35, vx: (Math.random() - .5) * 9, vy: -4 - Math.random() * 9,
    s: 5 + Math.random() * 6, r: Math.random() * 6.3, vr: (Math.random() - .5) * .3, c: col[i % col.length] }));
  const t0 = performance.now();
  (function f(t) {
    const k = (t - t0) / 3200;
    if (k >= 1 || !cv.isConnected) { x.clearRect(0, 0, W, H); return; }
    x.clearRect(0, 0, W, H); x.globalAlpha = Math.min(1, 3 * (1 - k));
    for (const p of P) {
      p.vy += .22; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore();
    }
    requestAnimationFrame(f);
  })(t0);
}

const TONE = { upcoming: 'up', waitlisted: 'wait', selected: 'ok', not_selected: 'no', not_shortlisted: 'no', withdrawn: 'no', awaiting: '' };
const STEPW = { done: 'done', wait: 'waitlisted', next: 'coming up', todo: 'not yet', no: 'not on the list' };
function stCard(c, lead, fresh) {
  const n = c.next, iso = n && new Date(n.ms).toISOString(), venue = n && (/^tbd$/i.test(n.venue) ? 'venue to be announced' : n.venue);
  const when = n ? [`<b>${n.stage === 'test' ? 'Test' : 'Interview'}</b>`, esc(fDay(n.date)), esc(n.end ? n.start + '–' + n.end : n.time || n.start), esc(n.mode), esc(venue), n.tentative ? 'tentative' : '']
    .filter(Boolean).join(' · ') + (lead ? '' : ' · ' + cdSpan(iso)) : c.tba ? '<b>Next step:</b> date not announced yet' : '';
  return `<article class="card st${lead ? ' lead' : ''}"><div class="sh"><div><h4>${esc(c.company)}</h4>${c.roles.length ? `<p class="mu">${esc(c.roles.join(' · '))}</p>` : ''}</div><div class="chips">${
    c.ids.some(id => fresh.has(id)) ? chip('New', 'new') : ''}${chip(c.outcome.label, TONE[c.outcome.code])}</div></div>${lead && n ? `<p class="big">${cdSpan(iso)}</p>` : ''}${
    when ? `<p class="nx">${when}</p>` : ''}<ol class="steps" aria-label="Steps">${c.steps.map(s => `<li class="${s.state}">${esc(s.label)}${s.date ? ' · ' + esc(fShort(s.date)) : ''}<span class="vh"> (${STEPW[s.state]})</span></li>`).join('')}</ol>${
    c.gone.length ? `<p class="mu">Later removed from: ${esc([...new Set(c.gone.map(i => i.list))].join(', '))}.</p>` : ''}</article>`;
}
// Asked once per device; the code is kept with this account's entries and removed by Sign out.
const stCodeForm = () => `<form id="st-code" class="card"><p>Enter the personal code OCCaP-helper sent to your IISc email. You need it once on each device.</p>${
  CODEMSG ? `<p class="warn" role="alert">${esc(CODEMSG)}</p>` : ''}<label>Personal code <input id="stcode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX" maxlength="24"></label>
  <button>Continue</button><p class="mu">Wrong code? Ask the site admin to resend it.</p></form>`;
function stBody() {
  const s = stGet(), d = s.data, fresh = new Set(stFresh()), N = 'Notification' in window ? Notification.permission : '';
  let h = `<div class="acct"><span>Signed in as <b>${esc(ME.email)}</b></span><button class="link" data-act="stout">Sign out</button></div>
    <p class="mu">Signing out also removes your saved entries and your personal code from this device.</p>`;
  if (NEEDCODE) return h + stCodeForm();
  const bar = [N && N !== 'denied' && !(N === 'granted' && ls('stnote') === '1') && '<button class="ghost" data-act="stnote">Enable notifications</button>',
    fresh.size && `<button class="ghost" data-act="stseen">Mark all seen (${fresh.size})</button>`].filter(Boolean);
  if (bar.length) h += `<div class="bar">${bar.join('')}</div>`;
  if (N === 'granted' && ls('stnote') === '1') h += '<p class="mu">Notifications are on: they arrive while the app is open, or when it comes back on screen.</p>';
  if (STMSG) h += `<p class="card warn" role="status">${esc(STMSG)}</p>`;
  if (!d) return h + (STMSG ? '' : '<p class="mu">Loading your entries…</p>');
  const cards = C.statusCards(d, FEED.companies, Date.now()), up = cards.filter(c => c.upcoming), past = cards.filter(c => !c.upcoming);
  const foot = `<p class="mu">Last updated ${esc(fWhen(d.updated))} from the OCCaP sheet. Only you can see your entries here. Always confirm in the OCCaP mail.</p>`;
  if (!cards.length) return h + '<p class="card">You are not on any OCCaP list yet. When OCCaP adds you to a test or interview shortlist, a waitlist or the selections, it appears here.</p>' + foot;
  return h + '<h3>Upcoming</h3>' + (up.map((c, i) => stCard(c, i === 0, fresh)).join('') || '<p class="mu">Nothing scheduled for you right now.</p>') +
    '<h3>History</h3>' + (past.map(c => stCard(c, false, fresh)).join('') || '<p class="mu">Nothing here yet.</p>') + foot;
}
V.status = () => {
  const there = C.STATUS_ORIGIN && location.origin !== C.STATUS_ORIGIN && `${C.STATUS_ORIGIN}/#k=${ls('k') || ''}`;
  let h = '<h2 id="h-st">My status</h2>';
  if (ME === undefined) h += '<p class="mu">Checking your sign-in…</p>';
  else if (ME === null) h += `<div class="card"><p>Your own OCCaP results in one place: test and interview shortlists, waitlists and selections, with your next date and an alert when something new appears.</p>${
    there ? `<p>It needs a sign-in with your IISc Microsoft account, which works at the app's second address. Your batch link goes along, so the app opens there unlocked.</p><a class="btn pri" href="${esc(there)}">Open My status</a><p class="mu">For alerts, install the app from that address as well.</p>`
      : C.STATUS_ORIGIN ? '<p class="warn">The sign-in service did not answer. Check your connection and reload.</p>' : '<p class="mu">This is being set up. Check back soon.</p>'}</div>`;
  else if (!ME) h += `<div class="card">${STMSG ? `<p class="warn">${esc(STMSG)}</p>` : ''}<p>Sign in with your IISc Microsoft account (yourname@iisc.ac.in) to see your shortlists, waitlists and selections from the OCCaP sheet. Only you can see your entries.</p><button data-act="stin">Sign in with Microsoft (IISc account)</button></div>`;
  else if (!ME.ok) h += `<div class="card warn"><p>You are signed in as <b>${esc(ME.email || 'an account without an email address')}</b>. My status works only with your IISc Microsoft account (yourname@iisc.ac.in).</p><p>Sign out, then sign in with that account. If Microsoft picks the same account again, use a private window.</p><button class="ghost" data-act="stout">Sign out</button></div>`;
  else h += stBody();
  $('#v-status').innerHTML = h;
};

function draw() { if (FEED) { V[VIEW](); congrats(); } }
// The juniors' edition holds only the guide and DSA practice, so only those views (and Settings) exist there.
const views = () => JR ? C.JUNIOR_VIEWS : VIEWS;
const myLink = () => `${location.origin}${location.pathname}#${JR ? 'j' : 'k'}=${ls(JR ? 'j' : 'k')}`;
function show(v) {
  if (!FEED) return; // locked: no views without the feed
  VIEW = views().includes(v) ? v : views()[0];
  ls('view', VIEW);
  for (const x of VIEWS) $('#v-' + x).hidden = x !== VIEW;
  for (const b of $$('#nav button')) b.dataset.v === VIEW ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  V[VIEW]();
  scrollTo(0, 0);
}

/* ---------------------------------------------------------------- sync (a secret gist in the student's own GitHub account) */
// SYNC = {code, id (gist), token, err?, msg?} on this device only. ETag and dirty stay in memory, so the first
// round after a reload pulls the whole gist and pushes whatever this device has that the gist lacks.
let GC = null, KEY = null, ETAG = '', dirty = false, busy = false, again = false, pushT = 0, lastPull = 0;
async function setSync(x) {
  SYNC = x; GC = x && C.gistClient(x.token); KEY = x && await C.syncKey(C.unb32(x.code)); ETAG = '';
  await put('sync', x);
  if (VIEW === 'settings') V.settings();
}
const syncNote = msg => { if (!SYNC) return; SYNC.msg = msg; put('sync', SYNC); const n = $('#snote'); if (n) n.textContent = msg; };
function queuePush() { if (SYNC) { dirty = true; clearTimeout(pushT); pushT = setTimeout(round, 2000); } }

// One request sequence in flight at a time; a change or poll meanwhile runs one more round after it.
async function round() {
  if (!SYNC || SYNC.err) return;
  if (busy) { again = true; return; }
  busy = true; lastPull = Date.now();
  const d = dirty;
  dirty = false;
  try {
    const r = await C.gistSync(GC, SYNC.id, ETAG, KEY, S, d);
    ETAG = r.etag;
    if (r.pulled) absorb(r.state);
    syncNote('Last synced ' + fWhen(new Date().toISOString()) + '.');
  } catch (e) {
    dirty = dirty || d;
    if (e.status === 401 || e.status === 404) { SYNC.err = e.status; await setSync(SYNC); } // stop until the student acts; data stays
    else syncNote(e.reset ? `GitHub rate limit reached; sync resumes after ${fWhen(new Date(e.reset).toISOString())}.` : `Sync failed (${e.message}); will retry.`);
  } finally { busy = false; if (again) { again = false; round(); } }
}
const poll = () => Date.now() - lastPull > 5000 && round();
setInterval(() => document.visibilityState === 'visible' && poll(), 60000);
setInterval(() => document.visibilityState === 'visible' && stRefresh(), 600000);
addEventListener('focus', poll);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { poll(); stRefresh(); } });

const checked = async token => { const gc = C.gistClient(token); await gc.check(); return gc; };
async function joinSync(code, id, token, gc) {
  const c = C.unb32(code || '');
  if (c.length !== 16) throw new Error('that is not a sync code (26 letters and digits)');
  if (!/^\w+$/.test(id || '')) throw new Error('that is not a gist id');
  const r = await C.gistSync(gc || await checked(token), id, '', await C.syncKey(c), S, false); // fails on a wrong code or id
  await setSync({ code: C.b32(c), id, token });
  ETAG = r.etag;
  absorb(r.state);
}
// Settings buttons that talk to GitHub: progress and errors go to #smsg.
const gh = f => async () => {
  const m = $('#smsg');
  m.textContent = 'Talking to GitHub…';
  try { await f(); m.textContent = ''; } catch (e) { m.textContent = 'Could not do that: ' + e.message + '.'; }
};

async function drawQr() {
  const { default: qrcode } = await import('./vendor/qrcode.mjs'), q = qrcode(0, 'M'), img = $('#qr');
  if (!img) return; // Settings now shows another sync state
  q.addData(`${myLink()}&sync=${SYNC.code}&g=${SYNC.id}&t=${SYNC.token}`);
  q.make();
  img.src = q.createDataURL(5, 4);
}

/* ---------------------------------------------------------------- actions */
const lines = id => $(id).value.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
const ACT = {
  go: b => show(b.dataset.v),
  // From a JD: the Companies view searched for that company, its card open.
  coopen: b => {
    const c = BY[b.dataset.slug];
    $('#q').value = c.company; $('#trk').value = ''; $('#mine').checked = false;
    show('companies');
    const d = $$('#co-list details.co').find(x => x.dataset.slug === c.slug);
    if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); d.querySelector('summary').focus({ preventScroll: true }); }
  },
  jdmore: b => { b.dataset.all = '1'; V.jds(); },
  seen: () => { setRec('seen', null, { feedUpdated: FEED.updated, keys: C.feedKeys(FEED) }); CHANGES = []; V.home(); },
  // Sign-in and sign-out leave the app for /.auth and come back to My status.
  stin: () => { ls('view', 'status'); location.href = '/.auth/login/aad?post_login_redirect_uri=' + encodeURIComponent(location.origin + '/'); },
  stout: () => {
    if (MEH) { ls('st:' + MEH, null); ls('stcode:' + MEH, null); } // this account's entries, seen list and code leave this device
    ls('view', 'status');
    location.href = '/.auth/logout?post_logout_redirect_uri=' + encodeURIComponent(location.origin + '/');
  },
  stseen: () => { const s = stGet(); if (s.data) stPut({ seen: s.data.items.map(i => i.id) }); stDraw(); },
  stnote: async () => {
    const p = await Notification.requestPermission();
    if (p === 'granted') ls('stnote', '1');
    else STMSG = 'Notifications are blocked for this site. Allow them in the browser\'s site settings, then press the button again.';
    V.status();
  },
  nohint: () => { ls('nohint', '1'); V.home(); },
  noguide: () => { ls('noguide', '1'); V.home(); },
  gseg: b => { ls('gseg', b.dataset.s); V.guide(); scrollTo(0, 0); },
  xtopic: b => { XTOPIC = b.dataset.t; $('#xq').value = ''; $('#xk').value = ''; ls('gseg', 'exp'); V.guide(); scrollTo(0, 0); },
  install: () => { if (DEFER) DEFER.prompt(); DEFER = null; V.home(); },
  'm-1': () => shiftMonth(-1), 'm+1': () => shiftMonth(1),
  icsAll: () => exportIcs(calList(), 'placement-hq.ics'),
  ics1: b => exportIcs(evs().filter(e => e.uid === b.dataset.uid), b.dataset.uid + '.ics'),
  sheet: checkSheet,
  apply: () => { for (const c of PEND) setRec('apps', c.key, c.to); UNDO = PEND; PEND = []; $('#sl-res').innerHTML = '<p class="card">Applied. <button class="ghost" data-act="undo">Undo</button></p>'; },
  undo: () => { for (const x of C.undoChanges(S.apps, UNDO)) setRec('apps', x.key, x.patch); UNDO = null; $('#sl-res').innerHTML = '<p class="card">Undone.</p>'; },
  sheetdel: () => { if (confirm('Clear the saved schedule rows and shortlist results?')) { delRec('sheet'); V.shortlists(); } },
  cv: () => { const text = $('#cvt').value.trim(); if (text && text !== (S.cv || {}).text) setRec('cv', null, { text, name: 'Pasted CV' }); scoreCv(); },
  cvdel: () => { if (S.cv) delRec('cv'); $('#cvt').value = ''; scoreCv(); },
  cvmore: b => { b.dataset.all = '1'; scoreCv(); },
  rev: b => { const p = b.dataset.p; setRec('dsa', p, C.srsReview(S.dsa[p] || {}, today(), !!b.dataset.ok)); V.dsa(); },
  ids: () => { setRec('ids', null, { names: lines('#idn'), emails: lines('#ide'), srs: lines('#idsr') }); $('#idmsg').textContent = 'Saved on this device.'; },
  screate: gh(async () => {
    const token = $('#stok').value.trim(), gc = await checked(token), code = C.rnd(16);
    const { id, etag } = await gc.create(await C.seal(await C.syncKey(code), S));
    await setSync({ code: C.b32(code), id, token });
    ETAG = etag;
  }),
  sjoin: gh(() => joinSync($('#scode').value, $('#sgist').value.trim(), $('#stok').value.trim())),
  stoken: gh(async () => { const token = $('#stok').value.trim(); await checked(token); await setSync({ code: SYNC.code, id: SYNC.id, token }); round(); }),
  snew: gh(async () => { const { id, etag } = await GC.create(await C.seal(KEY, S)); await setSync({ code: SYNC.code, id, token: SYNC.token }); ETAG = etag; }),
  sstop: async () => {
    if (confirm('Stop syncing on this device? It forgets the token, gist id and sync code. Your data stays here, and the synced copy stays on GitHub.')) await setSync(null);
  },
  sdel: () => confirm('Delete the synced copy from your GitHub account? This device keeps its data; your other devices stop syncing.') && gh(async () => {
    await GC.del(SYNC.id).catch(e => { if (e.status !== 404) throw e; });
    await setSync(null);
  })(),
  bexp: async () => {
    const pw = $('#bpw').value, msg = $('#bmsg');
    if (pw.length < 8) { msg.textContent = 'Choose a passphrase of at least 8 characters; you need it to import.'; return; }
    msg.textContent = 'Encrypting…';
    download(`placement-hq-backup-${today()}.json`, JSON.stringify(await C.wrapBackup(pw, S)), 'application/json');
    msg.textContent = 'Saved. Keep the file and the passphrase: neither is stored anywhere else.';
  },
  csv: () => download('placement-hq-roles.csv', C.toCsv(FEED.companies.flatMap(c => c.roles.map(r => [c, r, S.apps[C.keyOf(c, r)]]))
    .filter(x => x[2]).map(([c, r, s]) => ({ company: c.company, role: r.title, track: r.track, status: s.status || 'not_applied', test_date: s.test_date || '', test_time: s.test_time || '',
      interview_date: s.interview_date || '', interview_time: s.interview_time || '', notes: s.notes || '' }))), 'text/csv'),
  link: async () => {
    try { await navigator.clipboard.writeText(myLink()); $('#dmsg').textContent = JR ? 'Link copied. It opens this guide and DSA practice.' : 'Batch link copied. Share it only with your batch.'; }
    catch { $('#dmsg').textContent = 'Could not copy here.'; }
  },
  wipe: async () => {
    if (!confirm(`Delete everything Placement HQ stored on this device: ${JR ? "plan ticks, DSA progress, sync code, GitHub token and this link's key" : 'statuses, notes, CV text, identifiers, sync code, GitHub token and the batch key'}? Copies on your other devices and in your sync gist stay.`)) return;
    try { (await idb).close(); } catch { /* none open */ }
    try { indexedDB.deleteDatabase('hq'); localStorage.clear(); } catch { /* storage blocked */ }
    try { for (const k of await caches.keys()) await caches.delete(k); for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch { /* no SW */ }
    location.replace(location.pathname);
  },
};
function shiftMonth(n) {
  const [y, m] = MONTH.split('-').map(Number), d = new Date(Date.UTC(y, m - 1 + n, 1));
  MONTH = d.toISOString().slice(0, 7); DAY = '';
  V.calendar();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-day],#nav button');
  if (!b) return;
  if (b.dataset.day) { DAY = DAY === b.dataset.day ? '' : b.dataset.day; return V.calendar(); }
  if (b.dataset.act) return ACT[b.dataset.act] && ACT[b.dataset.act](b);
  show(b.dataset.v);
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.k) {
    setRec('apps', t.dataset.k, { [t.dataset.f]: t.value });
    const d = t.closest('details.co');
    if (d && t.dataset.f === 'status') d.querySelector('summary').innerHTML = coSum(BY[d.dataset.slug]);
    if (t.dataset.f === 'status' && t.value === 'offer') congrats();
    return;
  }
  if (t.dataset.dsa) {
    const p = t.dataset.dsa;
    setRec('dsa', p, t.checked ? C.srsDone(S.dsa[p] || {}, today()) : { status: 'todo', stage: 0, next_due: '', done_on: '', rev_on: '' });
    V.dsa();
    const again = $$('#d-list input[data-dsa]').find(x => x.dataset.dsa === p);
    if (again) again.focus();
    return;
  }
  if (t.dataset.todo) {
    const id = t.dataset.todo;
    setRec('todo', id, { done: t.checked });
    V.guide();
    const again = $$('#g-intern input[data-todo]').find(x => x.dataset.todo === id);
    if (again) again.focus({ preventScroll: true });
    return;
  }
  if (t.id === 'xk') V.guide();
  else if (t.id === 'ask') { ASK = t.value; V.guide(); $('#ask').focus({ preventScroll: true }); }
  else if (t.id === 'trk' || t.id === 'mine') V.companies();
  else if (t.id === 'pph' || t.id === 'psort' || t.id === 'pdisc') V.pay();
  else if (t.id === 'jdc') V.jds();
  else if (t.id === 'calMine') V.calendar();
  else if (t.id === 'homeMine') { ls('homeAll', t.checked ? null : '1'); V.home(); }
  else if (t.id === 'df') V.dsa();
  else if (t.id === 'cvf' && t.files[0]) cvFile(t.files[0]);
  else if (t.id === 'bimp' && t.files[0]) {
    const f = t.files[0], msg = $('#bmsg');
    t.value = '';
    f.text().then(s => C.unwrapBackup($('#bpw').value, JSON.parse(s))).then(st => { absorb(st); save(); msg.textContent = 'Imported and merged with this device.'; })
      .catch(() => { msg.textContent = 'Wrong passphrase, or not a Placement HQ backup. Type the passphrase first, then choose the file.'; });
  }
});
let debT = 0;
document.addEventListener('input', e => {
  const f = { q: V.companies, xq: V.guide, pq: V.pay, jdq: V.jds, dq: V.dsa, cvq: scoreCv }[e.target.id];
  if (f) { clearTimeout(debT); debT = setTimeout(f, 150); }
});
// Company cards and JD texts fill in when opened; the QR is drawn when shown.
document.addEventListener('toggle', e => {
  const d = e.target;
  if (!d.open) return;
  if (d.matches('details.co')) { const b = d.querySelector('.body'); if (!b.innerHTML) b.innerHTML = coBody(BY[d.dataset.slug]); }
  if (d.matches('details.xp')) { const b = d.querySelector('.body'); if (!b.innerHTML) b.innerHTML = xpBody(FEED.interviews.find(x => x.slug === d.dataset.slug)); }
  if (d.matches('details.jd')) { const b = d.querySelector('.jdt'); if (!b.innerHTML) b.innerHTML = C.linkify(FEED.jd_docs[d.dataset.i].text); }
  if (d.id === 'qrbox') drawQr();
}, true);
document.addEventListener('submit', e => {
  if (e.target.id !== 'st-code') return;
  e.preventDefault();
  const c = C.normCode($('#stcode').value);
  if (!c) { CODEMSG = 'A personal code has 10 letters and digits, like ABCDE-12345.'; V.status(); $('#stcode').focus(); return; }
  ls('stcode:' + MEH, c); CODEMSG = '';
  stRefresh(true);
});
$('#lock-form').addEventListener('submit', e => {
  e.preventDefault();
  const { k, j, bare, p } = C.linkKey($('#lock-in').value);
  if (!k && !j && !bare) { $('#lock-msg').textContent = 'That does not look like a Placement HQ link. Paste the whole link.'; return; }
  $('#lock-in').value = '';
  // A bare key does not say which edition it is for, so it is kept as both until one of the two files opens (see unlock).
  if (k || bare) ls('k', k || bare);
  if (j || bare) ls('j', j || bare);
  (async () => {
    if (!await unlock()) return;
    if (!JR) stInit();
    await joinPrompt(p);
  })();
});
addEventListener('beforeinstallprompt', e => { DEFER = e; if (VIEW === 'home' && FEED) V.home(); });
setInterval(() => { for (const el of $$('[data-cd]')) el.textContent = cdText(el.dataset.cd); }, 30000);

/* ---------------------------------------------------------------- boot */
function lock(msg) {
  FEED = null;
  for (const s of $$('main > section')) s.hidden = true;
  $('#boot').hidden = true; $('#nav').hidden = true; $('#lock').hidden = false;
  $('#lock-msg').textContent = msg || 'Open the link you were sent, or paste it here.';
  return false;
}
// A batch key that opens the batch feed always wins. A juniors' key opens the juniors' edition, a separate file under a separate key:
// it is used when there is no batch key, or when the stored one is too old for the current feed. A key is never deleted because a
// download failed, and an old one stays stored: the next feed may be the one it opens.
async function unlock() {
  const tries = [['k', 'feed.enc.json'], ['j', 'juniors.enc.json']].filter(([n]) => ls(n));
  let file, used;
  for (const [n, name] of tries) {
    try { const r = await fetch(name, { cache: 'no-cache' }); if (!r.ok) throw new Error(); file = await r.json(); }
    catch { return lock('The feed could not be loaded. Check your connection and reload.'); }
    try { FEED = await C.openFeed(ls(n), file); used = n; break; } catch { /* not this file's key: try the other */ }
  }
  if (!used) return lock(tries.length ? 'This link does not open the current feed. It may be old or incomplete.' : '');
  JR = used === 'j';
  if (ls('k') === ls('j')) ls(JR ? 'k' : 'j', null); // a bare key was pasted: now its edition is known
  FEED.updated = file.updated; BY = Object.fromEntries(FEED.companies.map(c => [c.slug, c])); KWS = null; $('#jdc').textContent = '';
  $('#upd').textContent = 'Feed updated ' + fWhen(file.updated) + (navigator.onLine ? '' : ' (offline copy)');
  for (const b of $$('#nav button')) b.hidden = !views().includes(b.dataset.v);
  for (const x of $$('[data-ed]')) x.hidden = x.dataset.ed !== (JR ? 'juniors' : 'batch');
  const keys = C.feedKeys(FEED);
  if (JR) CHANGES = [];
  else if (!S.seen) setRec('seen', null, { feedUpdated: file.updated, keys });
  else if (S.seen.feedUpdated !== file.updated && !(CHANGES = C.feedChanges(S.seen.keys, FEED)).length) setRec('seen', null, { feedUpdated: file.updated, keys });
  $('#lock').hidden = true; $('#boot').hidden = true; $('#nav').hidden = false;
  show(ls('view') || views()[0]);
  congrats();
  return true;
}
// A pairing link from another device: #k=<batch>&sync=<code>&g=<gist id>&t=<token>. Anyone can craft such a link
// with their own token and gist, so a link never replaces existing sync, and before joining the student sees which
// GitHub account would receive the data.
async function joinPrompt(p) {
  const code = p.get('sync');
  if (!code || SYNC && SYNC.code === C.b32(C.unb32(code))) return;
  if (SYNC) { alert('This device already syncs, so the sync part of that link was ignored. To switch, stop syncing in Settings first, then join from there.'); return; }
  try {
    const gc = C.gistClient(p.get('t') || ''), login = await gc.check();
    if (!confirm(`Join sync with the GitHub account "${login}"?\n\nYour ${JR ? 'plan ticks and DSA progress' : 'statuses, notes, CV text and identifiers'} would be stored, encrypted, in a secret gist (${p.get('g')}) of that account, and merged with what it holds.\n\nContinue only if "${login}" is your own GitHub account and you opened this link from your own device.`)) return;
    await joinSync(code, p.get('g'), '', gc);
  } catch (e) { alert('Could not join: ' + e.message + '.'); return; }
  show('settings');
}
(async () => {
  const { k, j, p: h } = C.linkKey(location.hash);
  if (k) ls('k', k);
  if (j) ls('j', j);
  if (VIEWS.includes(h.get('v'))) ls('view', h.get('v')); // #v=status from a notification
  if (location.hash) history.replaceState(null, '', location.pathname + location.search); // the key and token do not stay in the address bar
  S = Object.assign(C.emptyState(), await get('state'));
  LASTU = C.maxU(S);
  await setSync(await get('sync'));
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('message', e => { if (e.data && VIEWS.includes(e.data.v)) show(e.data.v); }); // a tapped notification
  }
  if (!await unlock()) return;
  if (!JR) stInit();
  await joinPrompt(h);
  round();
})();
