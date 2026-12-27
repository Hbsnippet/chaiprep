{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const Q = QUESTIONS, L = LESSONS, I = INTERVIEW, byId = (a, id) => a.find(x => x.id === id);
const LV = ['', 'Easy', 'Medium', 'Hard'], ROLE = { da: 'Data analyst', ba: 'Business analyst' };
const main = $('main'), S = () => Store.s;
const tick = on => `<span class="tick${on ? ' on' : ''}" role="img" aria-label="${on ? 'Done' : 'Not done'}"></span>`;
const INK = { k: '#1a181d', w: '#fff6f1', p: '#ffb3e7', o: '#ff4b20', l: '#edfe5a', g: '#ffdc4a', r: '#cc3a18' };
function dots(map, swap = {}) {
  const by = {}, w = Math.max(...map.map(r => r.length));
  map.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') (by[c] = by[c] || []).push(`M${x + .5} ${y + .5}h0`); }));
  return `<svg class="dots" viewBox="0 0 ${w} ${map.length}" aria-hidden="true">${Object.entries(by).map(([c, d]) => `<path stroke="${INK[swap[c] || c]}" d="${d.join('')}"/>`).join('')}</svg>`;
}
const ICON = {
  bars: ['........kk', '........kk', '....kk..kk', '....kk..kk', 'kk..kk..kk', 'kk..kk..kk', 'kk..kk..kk', '..........', 'kkkkkkkkkk'],
  flow: ['kkk.......', 'kkkkkk....', 'kkk..k....', '.....k....', '....kkk...', '...kkkkk..', '....kkk...', '.....k..kk', '.....kkkkk', '........kk'],
  list: ['kk.kkkkkkk', 'kk.kkkkkkk', '..........', 'kk.kkkkk..', 'kk.kkkkk..', '..........', 'll.kkkkkkk', 'll.kkkkkkk'],
  talk: ['.kkkkkkkk.', 'kkkkkkkkkk', 'kk.kk.kk.k', 'kkkkkkkkkk', '.kkkkkkkk.', '..kk......', '..k.......'],
  file: ['....k.....', '...kkk....', '..kkkkk...', '....k.....', '....k.....', '....k.....', '..........', 'k.......k.', 'kkkkkkkkk.'],
  time: ['kkkkkkkkk', '.k.....k.', '..kkkkk..', '...kkk...', '....k....', '...k.k...', '..k.k.k..', '.k.kkk.k.', 'kkkkkkkkk']
};
/* the wide picture on the home page: a dot field with the crocodile standing on the same grid */
function scene(cv) {
  const draw = shut => {
    const W = cv.clientWidth; if (!W) return;
    const small = W < 700, cell = small ? W / 90 : Math.min(11, W / 126), cols = Math.ceil(W / cell), rows = small ? 52 : 47, d = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * d; cv.height = rows * cell * d; cv.style.height = rows * cell + 'px';
    const g = cv.getContext('2d'); g.scale(d, d);
    const x0 = small ? cols - 105 : Math.round((cols - 118) / 2), y0 = rows - 43, m = shut ? ART.crocShut : ART.croc, meal = small ? [97, 17] : [97, 17];
    const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc((x + .5) * cell, (y + .5) * cell, r * cell, 0, 7); g.fill(); };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = (m[y - y0] || '')[x - x0], ex = x - x0 - meal[0], ey = y - y0 - meal[1];
      if (c && c !== '.') dot(x, y, .43, INK[c]);
      else if (!shut && Math.hypot(ex, ey) < 2.2) { if (Math.hypot(ex, ey) < 1.5) dot(x, y, .46, INK.l); }
      else dot(x, y, .07 + .33 * Math.min(1, y / 15), y > rows - 3 ? INK.r : INK.o);
    }
  };
  draw(); const ro = new ResizeObserver(() => cv.isConnected ? draw() : ro.disconnect()); ro.observe(cv);
  document.fonts && document.fonts.ready.then(() => draw());
  cv.onclick = () => { draw(true); setTimeout(() => cv.isConnected && draw(), 420); };
}
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

/* ---------- editor ---------- */
const KW = /(--[^\n]*)|('(?:[^']|'')*'?)|\b(SELECT|FROM|WHERE|GROUP|ORDER|BY|HAVING|LIMIT|JOIN|LEFT|INNER|RIGHT|FULL|CROSS|ON|USING|AS|AND|OR|NOT|IN|IS|NULL|EXISTS|BETWEEN|LIKE|CASE|WHEN|THEN|ELSE|END|WITH|UNION|ALL|DISTINCT|OVER|PARTITION|ROWS|PRECEDING|CURRENT|ROW|DESC|ASC|COUNT|SUM|AVG|MIN|MAX|ROUND|COALESCE|LAG|LEAD|ROW_NUMBER|RANK|DENSE_RANK|NTILE)\b|\b(\d+(?:\.\d+)?)\b/gi;
function paint(t) {
  let o = '', i = 0;
  t.replace(KW, (m, c, s, k, n, at) => { o += esc(t.slice(i, at)) + `<span class="${c ? 'c' : s ? 's' : k ? 'k' : 'n'}">${esc(m)}</span>`; i = at + m.length; });
  return o + esc(t.slice(i)) + '\n';
}
function editor(box, { id, value, label, ds, run, reset }) {
  box.innerHTML = `<div class="ide"><div class="bar"><span class="file">query.sql</span><span class="eng">SQLite</span>${reset === undefined ? '' : '<button type="button" data-e="reset">Reset</button>'}<button type="button" data-e="copy">Copy</button></div><div class="ed"><div class="gut" aria-hidden="true"></div><div class="code"><pre aria-hidden="true"></pre><textarea id="${id}" aria-label="${esc(label)}. Tab indents. Press Escape, then Tab, to leave." wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></div></div></div>` + (ds ? `<div class="keys scroll" role="group" aria-label="Insert into the query"></div>` : '');
  const ta = $('textarea', box), pre = $('pre', box), gut = $('.gut', box); let free = false;
  const sync = () => { pre.innerHTML = paint(ta.value); const n = ta.value.split('\n').length; if (gut.childElementCount !== n) gut.innerHTML = Array.from({ length: n }, (_, i) => `<i>${i + 1}</i>`).join(''); };
  const fire = () => ta.dispatchEvent(new Event('input', { bubbles: true }));
  // insertText keeps the browser's own undo history
  const put = (x, a = ta.selectionStart, b = ta.selectionEnd) => { ta.focus({ preventScroll: true }); ta.setSelectionRange(a, b); if (!document.execCommand(x ? 'insertText' : 'delete', false, x)) { ta.setRangeText(x, a, b, 'end'); fire(); } };
  ta.value = value; sync();
  const insert = x => { ta.focus({ preventScroll: true }); const a = ta.selectionStart, pad = /\w/.test(ta.value[a - 1] || '') && /^\w/.test(x) ? ' ' : ''; put(pad + x); };
  const lines = f => { const v = ta.value, a = v.lastIndexOf('\n', ta.selectionStart - 1) + 1; let b = v.indexOf('\n', Math.max(ta.selectionEnd - (ta.selectionEnd > ta.selectionStart ? 1 : 0), a)); if (b < 0) b = v.length; const t = f(v.slice(a, b).split('\n')).join('\n'); put(t, a, b); ta.setSelectionRange(a, a + t.length); };
  ta.addEventListener('input', sync);
  ta.addEventListener('blur', () => { free = false; });
  ta.addEventListener('keydown', e => {
    if (e.isComposing) return;
    const mod = e.ctrlKey || e.metaKey, multi = ta.value.slice(ta.selectionStart, ta.selectionEnd).includes('\n');
    if (e.key === 'Enter' && mod) { e.preventDefault(); run(); }
    else if (e.key === 'Escape') free = true;
    else if (e.key === 'Tab' && !free && !mod) { e.preventDefault(); if (e.shiftKey) lines(l => l.map(x => x.replace(/^ {1,2}/, ''))); else if (multi) lines(l => l.map(x => '  ' + x)); else put('  '); }
    else if (e.key === '/' && mod) { e.preventDefault(); lines(l => l.every(x => /^\s*--/.test(x)) ? l.map(x => x.replace(/-- ?/, '')) : l.map(x => '-- ' + x)); }
    else if (e.key === 'Enter' && !e.shiftKey) { const v = ta.value, a = ta.selectionStart, ind = v.slice(v.lastIndexOf('\n', a - 1) + 1, a).match(/^ */)[0] + (v[a - 1] === '(' ? '  ' : ''); if (ind) { e.preventDefault(); put('\n' + ind); } }
  });
  $('.ed', box).addEventListener('click', e => { if (e.target !== ta) ta.focus(); });
  $('.bar', box).addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.e === 'reset') return put(reset, 0, ta.value.length);
    try { await navigator.clipboard.writeText(ta.value); b.textContent = 'Copied'; } catch (x) { ta.focus(); ta.select(); b.textContent = 'Selected'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 1500);
  });
  if (ds) {
    const words = [...new Set(tablesOf(ds).flatMap(t => [t.name, ...t.cols.map(c => c[0])]))];
    $('.keys', box).innerHTML = ['SELECT ', 'FROM ', 'WHERE ', 'GROUP BY ', 'ORDER BY ', 'JOIN ', ' ON ', 'COUNT(*)', 'SUM(', '(', ')', "'", ', ', '= '].map(k => `<button type="button" data-k="${esc(k)}">${esc(k.trim())}</button>`).join('') + words.map(k => `<button type="button" class="w" data-k="${esc(k)}">${esc(k)}</button>`).join('');
    $('.keys', box).addEventListener('click', e => { const b = e.target.closest('button'); if (b) insert(b.dataset.k); });
  }
  return { get value() { return ta.value; }, set value(v) { ta.value = v; fire(); }, ta };
}
const num = v => typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(+v.toFixed(4))) : v;
function grid(res, max = 100) {
  const nums = res.cols.map((_, i) => res.rows.some(r => typeof r[i] === 'number'));
  const foot = `${res.more ? 'First 20,000 rows' : plural(res.rows.length, 'row')}${res.rows.length > max ? `, showing ${max}` : ''}`;
  return `<div class="scroll grid" tabindex="0" role="region" aria-label="Query result"><table><thead><tr>${res.cols.map((c, i) => `<th${nums[i] ? ' class="r"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${res.rows.slice(0, max).map(r => `<tr>${r.map((v, i) => v === null ? `<td class="null${nums[i] ? ' r' : ''}">NULL</td>` : `<td${nums[i] ? ' class="r"' : ''}>${esc(num(v))}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="foot">${foot}</p>`;
}
function friendly(e) {
  const m = e.message || String(e); let x;
  if (x = m.match(/no such column: (.+)/)) return `There is no column called ${x[1]}. Check the spelling in the table list, and that its table is in FROM or JOIN. Text values need single quotes.`;
  if (x = m.match(/no such table: (.+)/)) return `There is no table called ${x[1]} here. The table list shows the names you can use.`;
  if (x = m.match(/ambiguous column name: (.+)/)) return `${x[1]} is in more than one table. Say which one you mean, such as o.${x[1].split('.').pop()}.`;
  if (x = m.match(/near "(.*)": syntax error/)) return `SQL stopped understanding at "${x[1]}". The mistake is usually just before it: a missing comma, bracket or keyword.`;
  if (/incomplete input/.test(m)) return 'The query stops too early. Look for an unclosed bracket or quote.';
  if (/misuse of aggregate/.test(m)) return 'COUNT, SUM and AVG cannot go in WHERE. Use HAVING, after GROUP BY.';
  if (/misuse of window/.test(m)) return 'A window function cannot go in WHERE. Put it in a CTE, then filter outside.';
  if (/readonly|read-only/.test(m)) return 'The practice tables are read-only. Use SELECT.';
  if (x = m.match(/no such function: (.+)/)) return `${x[1]} does not exist in SQLite, which runs here. The dates lesson lists the SQLite versions of common functions.`;
  return m;
}
function tablesOf(ds) {
  if (ds === 'mine') return Object.entries(Engine.mine).map(([name, t]) => ({ name, cols: t.info.cols.map((c, i) => [c, t.info.types[i].toLowerCase()]) }));
  return Object.entries(DATASETS[ds].tables).map(([name, t]) => ({ name, cols: t.cols }));
}
const schema = (ds, open) => tablesOf(ds).map(t => `<details${open ? ' open' : ''}><summary>${esc(t.name)}</summary><ul>${t.cols.map(c => `<li><code>${esc(c[0])}</code>${c[1] ? ` <span>${esc(c[1])}</span>` : ''}</li>`).join('')}</ul></details>`).join('');

/* ---------- SQL question workspace ---------- */
function workspace(el, q, o = {}) {
  const key = o.key || q.id;
  el.innerHTML = `<div class="edbox"></div><div class="acts"><button class="btn line" data-a="run">Run</button><button class="btn hot" data-a="check">Check answer</button>${o.mock ? '' : '<button class="btn text" data-a="hint">Hint</button><button class="btn text" data-a="answer">Show answer</button>'}</div><div class="note" aria-live="polite"></div><div class="out"></div>`;
  const note = $('.note', el), out = $('.out', el);
  const ed = editor($('.edbox', el), { id: 'sql-' + key, value: Store.draft(key) ?? o.starter ?? '', label: 'Your SQL for: ' + q.title, ds: q.db, run: () => go('run'), reset: o.starter ?? '' });
  ed.ta.placeholder = 'SELECT ...';
  ed.ta.addEventListener('input', () => Store.draft(key, ed.value));
  const say = (cls, html) => { note.className = 'note ' + cls; note.innerHTML = html; };
  let busy = false;
  async function go(a, quiet) {
    if (busy) return;
    if (a === 'hint') return say('info', '<p>' + md(q.hint) + '</p>');
    if (a === 'answer') {
      if (!S().solved[q.id]) Store.mark('seen', q.id, Date.now());
      say('info', `<pre class="sol scroll">${paint(q.sql).trimEnd()}</pre><p>${md(q.why)}</p><button class="btn line" data-a="use">Put this in the editor</button>`); return;
    }
    if (a === 'use') { ed.value = q.sql; Store.draft(key, q.sql); say('', ''); return go('run'); }
    const sql = ed.value.trim(); if (!sql) return say('info', '<p>Write a query first. The hint can get you started.</p>');
    busy = true; $$('.acts button', el).forEach(b => b.disabled = true);
    const wait = setTimeout(() => say('info', '<p>Running</p>'), 250), tell = t => { clearTimeout(wait); say('info', `<p>${esc(t)}</p>`); };
    try {
      if (a === 'run') { const r = await Engine.run(q.db, sql, tell); clearTimeout(wait); if (!quiet) say('', ''); else say('', quiet); out.innerHTML = grid(r); }
      else {
        const r = await Engine.check(q, sql, tell); clearTimeout(wait); out.innerHTML = grid(r.res);
        Store.mark('tries', q.id, (S().tries[q.id] || 0) + 1);
        o.onCheck && o.onCheck(r.ok);
        if (r.ok) {
          if (!S().solved[q.id]) Store.mark('solved', q.id, { at: Date.now(), help: S().seen[q.id] ? 1 : 0 });
          say('good', o.mock ? '<p><b>Correct.</b></p>' : `<p><b>Correct.</b> ${md(q.why)}</p>${follow(q)}`);
        } else say('bad', o.mock ? '<p><b>Not yet.</b> You will see why at the end of the round.</p>' : `<p><b>${r.trap ? 'You hit a classic trap.' : 'Not yet.'}</b> ${r.trap ? md(r.why) : esc(r.why)}</p>`);
      }
    } catch (e) { clearTimeout(wait); out.innerHTML = ''; say('bad', `<p>${esc(friendly(e))}</p>`); }
    busy = false; $$('.acts button', el).forEach(b => b.disabled = false);
  }
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (b) return go(b.dataset.a);
    const p = e.target.closest('[data-so]'); if (!p) return;
    const i = +p.dataset.so, ok = i === q.so.a;
    $$('[data-so]', el).forEach((x, j) => { x.disabled = true; x.classList.toggle('yes', j === q.so.a); x.classList.toggle('no', j === i && !ok); });
    $('.sowhy', el).innerHTML = `<b>${ok ? 'Yes.' : 'Not the best choice.'}</b> ${md(q.so.why)}`;
    if (!S().so[q.id]) Store.mark('so', q.id, { at: Date.now(), ok: ok ? 1 : 0 });
    const nx = $('.nx', el); if (nx) nx.hidden = false;
  });
  if (o.auto) go('run', o.auto);
  return ed;
}
const follow = q => { const n = nextQ(q); return `<div class="so"><p class="soq">${md(q.so.q)}</p>${q.so.options.map((x, i) => `<button class="opt" data-so="${i}">${md(x)}</button>`).join('')}<p class="sowhy" aria-live="polite"></p>${n ? `<a class="btn go nx" hidden href="#q-${n.id}">Next: ${esc(n.title)}</a>` : ''}</div>`; };
function nextQ(q) { const list = [...Q].sort((a, b) => a.level - b.level), i = list.findIndex(x => x.id === q.id); return [...list.slice(i + 1), ...list.slice(0, i)].find(x => !S().solved[x.id]); }

/* ---------- one list of problems: ours and other sites' ---------- */
const PROBS = [...Q.map(q => ({ id: q.id, site: 'us', title: q.title, level: q.level, topic: q.topic, role: q.role, href: '#q-' + q.id, words: q.ask })),
  ...Object.entries(ELSEWHERE).flatMap(([k, a]) => a.map(([slug, title, level, topic, co]) => ({ id: k + ':' + slug, site: k, title, level, topic, co, href: SITES[k].url(slug), words: '' })))];
const isDone = p => p.site === 'us' ? !!S().solved[p.id] : !!(S().ext[p.id] || {}).on, starred = p => !!(S().star[p.id] || {}).on;
const siteName = k => k === 'us' ? 'Sqlprep' : SITES[k].name;
const flip = (k, id, on) => Store.mark(k, id, { at: Date.now(), on: on ? 1 : 0 });
const prow = p => `<li data-p="${esc(p.id)}">${p.site === 'us' ? tick(isDone(p)) : `<button class="tk" aria-pressed="${isDone(p)}" aria-label="Mark ${esc(p.title)} as done">${tick(isDone(p)).replace(/ role="img" aria-label="[^"]*"/, '')}</button>`}<a href="${esc(p.href)}"${p.site === 'us' ? '' : ' target="_blank" rel="noopener"'}><span class="t">${esc(p.title)}</span><span class="m">${esc(siteName(p.site))}${p.co ? ', ' + esc(p.co) : ''}</span></a><span class="m tp">${esc(TOPICS[p.topic])}</span><span class="m lv${p.level}">${LV[p.level]}</span><button class="st" aria-pressed="${starred(p)}" aria-label="Save ${esc(p.title)} for later"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17.1 6.700 20l1.100-6L3.400 9.800l6-.8z"/></svg></button></li>`;
function wire(ul, after) {
  ul.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const p = PROBS.find(x => x.id === b.closest('li').dataset.p);
    if (b.classList.contains('tk')) { const on = !isDone(p); flip('ext', p.id, on); b.setAttribute('aria-pressed', on); $('.tick', b).classList.toggle('on', on); }
    else { const on = !starred(p); flip('star', p.id, on); b.setAttribute('aria-pressed', on); }
    after && after();
  });
}
const matrix = list => `<svg class="dots grow" viewBox="0 0 ${Math.min(list.length, 40)} ${Math.ceil(list.length / 40)}" role="img" aria-label="${list.filter(isDone).length} of ${list.length} done"><path stroke="#1a181d" stroke-opacity=".28" stroke-width=".28" d="${list.map((p, i) => isDone(p) ? '' : `M${i % 40 + .5} ${(i / 40 | 0) + .5}h0`).join('')}"/><path stroke="#1a181d" d="${list.map((p, i) => isDone(p) ? `M${i % 40 + .5} ${(i / 40 | 0) + .5}h0` : '').join('')}"/></svg>`;

/* ---------- list rows ---------- */
const qrow = q => `<li><a href="#q-${q.id}">${tick(S().solved[q.id])}<span class="t">${esc(q.title)}</span><span class="m lv${q.level}">${LV[q.level]}</span></a></li>`;
const irow = q => `<li><a href="#say-${q.id}">${tick(S().said[q.id])}<span class="t">${esc(q.q)}</span><span class="m">${esc(q.kind)}</span></a></li>`;
const lrow = l => `<li><a href="#lesson-${l.id}">${tick(Store.lessonDone(l.id))}<span class="t">${esc(l.title)}</span><span class="m">${l.mins} min</span></a></li>`;
const daPath = L.filter(l => l.track === 'sql'), baPath = [...L.filter(l => l.track === 'ba'), ...['select', 'groupby', 'joins', 'case', 'metricdrop'].map(i => byId(L, i))];
const done = p => p.filter(l => Store.lessonDone(l.id)).length;

/* ---------- views ---------- */
const V = {
  home() {
    const q = byId(Q, 'conversion'), out = PROBS.filter(p => p.site !== 'us').length;
    const card = (c, icon, href, h, t, tag, swap) => `<a class="card ${c}" href="${href}"><span class="tag">${tag}</span><span class="ic">${dots(ICON[icon], swap)}</span><h3>${h}</h3><p>${t}</p></a>`;
    main.innerHTML = `<section class="band pink hero"><h1>Your join ate a department</h1><p class="lead">Write real SQL for data and business analyst interviews. When rows go missing, Sqlprep shows you which mistake did it. No login needed.</p><p class="acts mid"><a class="btn go" href="#q-dept-headcount">Find the missing rows</a></p></section>
    <div class="scene"><canvas id="croc" role="img" aria-label="A crocodile made of dots, about to eat one yellow dot"></canvas><p class="label"><b>Legal, 0 people</b><span>Eaten by INNER JOIN</span></p></div>
    <section class="band ink"><p class="mid soft">Keep practising on</p><p class="names"><a href="${SITES.lc.home}" target="_blank" rel="noopener">LeetCode</a><a href="${SITES.dl.home}" target="_blank" rel="noopener">DataLemur</a><a href="${SITES.hr.home}" target="_blank" rel="noopener">HackerRank</a></p>
    <h2 class="big mid">Wrong answers that<br>explain themselves</h2><p class="lead mid">Three steps, the same way a good interviewer would push you.</p>
    <div class="three big3"><div class="card orange"><span class="pic">${dots(ART.venn)}</span><h3>Run it on real orders</h3><p>Two years of a UK online store, with its gaps and cancellations left in.</p></div><div class="card pink"><span class="pic">${dots(ART.table)}</span><h3>See which rows you lost</h3><p>Common traps are recognised by name, not just marked wrong.</p></div><div class="card cream"><span class="pic">${dots(ART.bars)}</span><h3>Then say what it means</h3><p>Every query ends with the business question behind it.</p></div></div></section>
    <section class="band"><h2 class="big mid">This one is<br>half finished</h2><p class="lead mid">Add the share of visits that ended in a purchase, then check it.</p><div class="stage"><div class="win"><div class="side"><h3>${esc(q.title)}</h3><p>${md(q.ask)}</p><p class="foot">12,330 real visits to an online shop</p></div><div id="live"></div></div></div></section>
    <section class="band orange"><div class="heads"><h2 class="big">Start where your<br>interview starts</h2><p class="lead">${L.length} short lessons, ${PROBS.length} problems and ${I.length} spoken questions. Take a path, or go straight to the part that worries you.</p></div>
    <div class="three">${card('ink', 'bars', '#path-da', 'Data analyst path', 'SQL from the first SELECT to retention and metric drops.', plural(daPath.length, 'lesson'), { k: 'o' })}${card('pink', 'flow', '#path-ba', 'Business analyst path', 'Requirements, stakeholders and the SQL most courses skip.', plural(baPath.length, 'lesson'))}${card('cream', 'list', '#problems', 'Problem list', `Ours, plus ${out} from LeetCode, DataLemur and HackerRank.`, plural(PROBS.length, 'problem'), { l: 'o' })}${card('pink', 'talk', '#interview', 'Spoken questions', 'Answer out loud, then tick what you covered.', plural(I.length, 'question'))}${card('cream', 'file', '#data-mine', 'Your own CSV', 'Open a Kaggle file here. It never leaves your device.', 'CSV, TSV')}${card('ink', 'time', '#mock', 'Mock round', 'Five questions against the clock, no hints.', '40 minutes', { k: 'l' })}</div></section>
    <section class="band pale"><div class="ask2"><div><h2 class="big">What people<br>ask first</h2><p class="lead">Still unsure? Open any problem and try it.</p><a class="btn go" href="#problems">Open the list</a></div><div class="faq">${[
      ['Do I need an account?', 'No. Everything works as a guest and your progress stays in this browser. Signing in only keeps it for your other devices.'],
      ['Is the data real?', 'The store orders and website visits are real, published for research and reused under an open licence. The small company used for warm-up questions is invented, and it says so.'],
      ['Which SQL does it use?', 'SQLite, which runs inside your browser. Most queries work unchanged in MySQL and PostgreSQL. Where they differ, mainly dates, the lesson shows the other version.'],
      ['Can you see what I solve on LeetCode?', 'No. Those problems open on their own site. Come back and tick them here to keep one list.'],
      ['Where does my own CSV go?', 'Nowhere. The file is read on your device and is gone when you close the page.']
    ].map(([a, b], i) => `<details name="faq"${i ? '' : ' open'}><summary>${a}</summary><p>${b}</p></details>`).join('')}</div></div></section>
    <section class="band orange last"><div class="ask2 end"><div><h2 class="big">Forty minutes,<br>five questions</h2><p class="lead">Three queries and two spoken answers. You find out what went wrong at the end, like the real thing.</p><p class="acts"><a class="btn go" href="#mock">Start a mock round</a><a class="btn line" href="#learn">Read a lesson first</a></p></div><span class="pic tall">${dots(ART.glass)}</span></div></section>`;
    scene($('#croc'));
    workspace($('#live'), q, { key: 'home-live', starter: 'SELECT visitor_type,\n       COUNT(*) AS sessions\nFROM sessions\nGROUP BY visitor_type;', auto: ' ' });
  },
  learn() {
    main.innerHTML = `<section class="band pink top"><div class="heads"><h1>Ten minutes<br>a lesson</h1><p class="lead">Every example is a live query. Change it, break it, run it again.</p></div></section><section class="band"><div class="two"><div id="sql"><h2>SQL</h2><ul class="list">${daPath.map(lrow).join('')}</ul></div><div><h2>Business analysis</h2><ul class="list">${L.filter(l => l.track === 'ba').map(lrow).join('')}</ul></div></div></section>`;
  },
  path(r) {
    if (!ROLE[r]) return V.none();
    const p = r === 'da' ? daPath : baPath, n = done(p), nx = p.find(l => !Store.lessonDone(l.id)), says = I.filter(q => q.role.includes(r));
    main.innerHTML = `<section class="band ${r === 'da' ? 'orange' : 'pink'} top"><div class="heads"><h1>${ROLE[r]}<br>path</h1><p class="lead">${r === 'da' ? 'SQL first, then the case questions. Do the practice at the end of each lesson before you move on.' : 'Requirements and stakeholders first, then the SQL most courses for this role leave out.'}</p></div></section><section class="band"><p>${n} of ${plural(p.length, 'lesson')} done</p>${nx ? `<p><a class="btn go" href="#lesson-${nx.id}">${n ? 'Continue' : 'Start'}: ${esc(nx.title)}</a></p>` : '<p><a class="btn" href="#mock">All lessons done. Try a mock round</a></p>'}<div class="two"><div><h2>Lessons</h2><ul class="list">${p.map(lrow).join('')}</ul></div><div><h2>Spoken questions for this role</h2><ul class="list">${says.map(irow).join('')}</ul></div></div></section>`;
  },
  lesson(id) {
    const l = byId(L, id); if (!l) return V.none();
    const p = l.track === 'ba' ? baPath : daPath, nx = p[p.indexOf(l) + 1];
    const B = { p: b => `<p>${md(b[1])}</p>`, trap: b => `<div class="box trap"><b>Trap</b><p>${md(b[1])}</p></div>`, db: b => `<div class="box"><b>Other databases</b><p>${md(b[1])}</p></div>`, say: b => `<div class="box"><b>Say it in the interview</b><p>${md(b[1])}</p></div>`, list: b => `<ul class="plain">${b[1].map(x => `<li>${md(x)}</li>`).join('')}</ul>`, run: (b, i) => `<div class="snip" data-i="${i}"></div>` };
    main.innerHTML = `<article class="band read"><p class="back"><a href="#learn">All lessons</a></p><h1>${esc(l.title)}</h1>${l.body.map((b, i) => B[b[0]](b, i)).join('')}
    <h2>Practise it</h2><ul class="list">${(l.qs || []).map(i => qrow(byId(Q, i))).join('')}${(l.iqs || []).map(i => irow(byId(I, i))).join('')}</ul><div class="acts"><button class="btn" id="fin"></button>${nx ? `<a class="btn line" href="#lesson-${nx.id}">Next: ${esc(nx.title)}</a>` : ''}</div></article>`;
    $$('.snip').forEach(el => {
      const [, ds, sql] = l.body[el.dataset.i], k = `les-${l.id}-${el.dataset.i}`;
      el.innerHTML = `<div class="edbox"></div><div class="acts"><button class="btn line">Run</button><span class="foot">Change it and run again. Tables: ${tablesOf(ds).map(t => `<code>${t.name}</code>`).join(' ')}</span></div><div class="note" aria-live="polite"></div><div class="out"></div>`;
      const go = async () => { const n = $('.note', el); try { const r = await Engine.run(ds, ed.value, t => { n.className = 'note info'; n.textContent = t; }); n.className = 'note'; n.textContent = ''; $('.out', el).innerHTML = grid(r, 30); } catch (e) { n.className = 'note bad'; n.textContent = friendly(e); $('.out', el).innerHTML = ''; } };
      const ed = editor($('.edbox', el), { id: k, value: Store.draft(k) ?? sql, label: 'Example query', run: go, reset: sql });
      ed.ta.addEventListener('input', () => Store.draft(k, ed.value));
      $('.btn', el).onclick = go;
    });
    const f = $('#fin'), lab = () => f.textContent = Store.lessonDone(id) ? 'Lesson done. Undo' : 'Mark lesson as done'; lab();
    f.onclick = () => { Store.mark('lessons', id, { at: Date.now(), on: Store.lessonDone(id) ? 0 : 1 }); lab(); };
  },
  problems() {
    const f = V.f = V.f || { text: '', site: '', topic: '', level: '', state: '' }; let show = 40;
    const sel = (id, lab, opts) => `<label>${lab}<select id="f-${id}">${opts.map(([v, t]) => `<option value="${v}"${String(f[id]) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
    main.innerHTML = `<section class="band pink top"><div class="heads"><h1>One list,<br>every problem</h1><div><p class="lead">Solve ours here. The rest open on their own site, then you tick them off. One dot is one problem.</p><p class="counts" id="tot" aria-live="polite"></p></div></div><div id="mx"></div></section>
    <section class="band"><div class="filters"><label>Search<input id="f-text" type="search" value="${esc(f.text)}" placeholder="Title, topic or company"></label>${sel('site', 'Site', [['', 'All sites'], ['us', 'Sqlprep'], ...Object.entries(SITES).map(([k, x]) => [k, x.name])])}${sel('topic', 'Topic', [['', 'All topics'], ...Object.entries(TOPICS)])}${sel('level', 'Level', [['', 'All levels'], [1, 'Easy'], [2, 'Medium'], [3, 'Hard']])}${sel('state', 'Status', [['', 'All'], ['open', 'Not done'], ['done', 'Done'], ['star', 'Saved for later']])}</div><p class="foot" id="cnt" aria-live="polite"></p><ul class="list probs" id="ql"></ul><p class="mid"><button class="btn line" id="more" hidden>Show 40 more</button></p>
    <div class="three sites">${Object.values(SITES).map(x => `<div><h2 class="sm">${esc(x.name)}</h2><p>${esc(x.about)}</p><a href="${x.home}" target="_blank" rel="noopener">Open ${esc(x.name)}</a></div>`).join('')}</div><p class="foot">Sqlprep is not connected to these sites and cannot see your account there. Topics are our own labels.</p></section>`;
    const totals = () => { const c = l => { const a = PROBS.filter(p => !l || p.level === l); return `<b>${a.filter(isDone).length}</b> / ${a.length}`; }; $('#tot').innerHTML = `<span>${c(0)} done</span><span>${c(1)} easy</span><span>${c(2)} medium</span><span>${c(3)} hard</span>`; $('#mx').innerHTML = matrix(PROBS); };
    const draw = () => {
      const t = f.text.trim().toLowerCase(), a = PROBS.filter(p => (!f.site || p.site === f.site) && (!f.topic || p.topic === f.topic) && (!f.level || p.level === +f.level) && (!f.state || (f.state === 'star' ? starred(p) : isDone(p) === (f.state === 'done'))) && (!t || (p.title + ' ' + TOPICS[p.topic] + ' ' + (p.co || '') + ' ' + siteName(p.site) + ' ' + p.words).toLowerCase().includes(t))).sort((x, y) => x.level - y.level);
      $('#cnt').textContent = `${plural(a.length, 'problem')}, ${a.filter(isDone).length} done`;
      $('#ql').innerHTML = a.slice(0, show).map(prow).join('') || `<li class="none">${f.state === 'star' ? 'Nothing saved yet. Tap the star on a problem to keep it here.' : 'No problems match. Clear a filter to see more.'}</li>`;
      $('#more').hidden = a.length <= show;
    };
    $('.filters').addEventListener('input', e => { f[e.target.id.slice(2)] = e.target.value; show = 40; draw(); });
    $('#more').onclick = () => { show += 40; draw(); }; wire($('#ql'), totals); totals(); draw();
  },
  practice() { V.problems(); },
  q(id) {
    const q = byId(Q, id); if (!q) return V.none();
    const like = PROBS.filter(p => p.site !== 'us' && p.topic === q.topic).sort((a, b) => Math.abs(a.level - q.level) - Math.abs(b.level - q.level)).slice(0, 4);
    main.innerHTML = `<section class="band stageband"><p class="back"><a href="#problems">All problems</a></p><div class="win"><div class="side"><h1 class="sm">${esc(q.title)}</h1><p class="foot"><span class="lv${q.level}">${LV[q.level]}</span>, ${q.role.map(r => ROLE[r].toLowerCase()).join(' and ')}</p><p class="ask">${md(q.ask)}</p><p class="foot">Lesson: <a href="#lesson-${q.topic}">${esc(byId(L, q.topic).title)}</a><br>Data: <a href="#data-${q.db}">${esc(DATASETS[q.db].name)}</a></p><div class="schema">${schema(q.db, innerWidth > 860)}</div></div><div id="ws"></div></div></section>${like.length ? `<section class="band"><h2>More on ${esc(TOPICS[q.topic].toLowerCase().replace('nulls', 'NULLs').replace('ctes', 'CTEs'))}, on other sites</h2><ul class="list probs" id="like">${like.map(prow).join('')}</ul></section>` : ''}`;
    workspace($('#ws'), q); if (like.length) wire($('#like'));
  },
  interview() {
    const kinds = [...new Set(I.map(q => q.kind))];
    main.innerHTML = `<section class="band pale top"><div class="heads"><h1>Say it<br>out loud</h1><p class="lead">Answer first, in your own words. Then tick what you covered and read a strong answer.</p></div></section><section class="band"><div class="masonry">${kinds.map(k => `<div><h2>${esc(k)}</h2><ul class="list">${I.filter(q => q.kind === k).map(q => `<li><a href="#say-${q.id}">${tick(S().said[q.id])}<span class="t">${esc(q.q)}</span></a></li>`).join('')}</ul></div>`).join('')}</div></section>`;
  },
  say(id) {
    const q = byId(I, id); if (!q) return V.none();
    const nx = I[(I.indexOf(q) + 1) % I.length];
    main.innerHTML = `<section class="band read"><p class="back"><a href="#interview">All spoken questions</a></p><h1 class="sm">${esc(q.q)}</h1><p class="foot">${esc(q.kind)}, ${q.role.map(r => ROLE[r].toLowerCase()).join(' and ')}</p><div id="sp"></div><p class="acts"><a class="btn line" href="#say-${nx.id}">Next question</a></p></section>`;
    spoken($('#sp'), q);
  },
  data(id) {
    if (!id) {
      main.innerHTML = `<section class="band pink top"><div class="heads"><h1>Real data,<br>gaps included</h1><p class="lead">Explore freely, or follow a project brief you can talk about in interviews.</p></div></section><section class="band"><div class="two">${Object.entries(DATASETS).map(([k, d]) => `<div class="ds"><h2>${esc(d.name)}</h2><p>${esc(d.about)}</p><p class="foot">${esc(d.size)}</p><a class="btn line" href="#data-${k}">Open</a></div>`).join('')}<div class="ds"><h2>Your own CSV</h2><p>Download any dataset from Kaggle, open the CSV here and query it. The file never leaves your device.</p><a class="btn line" href="#data-mine">Open a file</a></div></div></section>`; return;
    }
    if (id !== 'mine' && !DATASETS[id]) return V.none();
    const d = DATASETS[id], mine = id === 'mine';
    main.innerHTML = `<section class="band"><p class="back"><a href="#data">All datasets</a></p><h1 class="sm">${mine ? 'Your own CSV' : esc(d.name)}</h1><p class="lead">${mine ? 'Files are read in your browser and are not uploaded. They are gone when you close or reload the page.' : esc(d.about)}</p>${mine ? '<p><label class="btn" for="csv">Add CSV files</label><input id="csv" class="vh" type="file" accept=".csv,.tsv,.txt,text/csv" multiple></p><p class="note" id="csvn" aria-live="polite"></p>' : `<p class="foot">${esc(d.size)}. ${esc(d.span)}.</p>`}</section><section class="band stageband"><div class="win"><div class="side"><h2 class="sm">Tables</h2><div class="schema" id="sch"></div></div><div id="pg"><div class="edbox"></div><div class="acts"><button class="btn">Run</button></div><div class="note" aria-live="polite"></div><div class="out"></div></div></div></section>${mine || !d.real ? '' : `<section class="band pale"><div class="two"><div><h2>${esc(d.brief.title)}</h2><p>${esc(d.brief.goal)}</p><ol class="plain">${d.brief.steps.map(s => `<li>${md(s)}</li>`).join('')}</ol></div><div><h2>About this data</h2><p>${md(d.changes)}</p><p>${esc(d.credit)} <a href="${d.link}">Source</a>. Licence: <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p></div></div></section>`}`;
    const pg = $('#pg'), n = $('.note', pg), go = async () => { if (mine && !tablesOf('mine').length) { n.className = 'note info'; n.textContent = 'Add a CSV file first.'; return; } try { const r = await Engine.run(id, ed.value, t => { n.className = 'note info'; n.textContent = t; }); n.className = 'note'; n.textContent = ''; $('.out', pg).innerHTML = grid(r, 200); } catch (e) { n.className = 'note bad'; n.textContent = friendly(e); $('.out', pg).innerHTML = ''; } };
    let ed; const build = v => { ed = editor($('.edbox', pg), { id: 'free-' + id, value: v, label: 'Your SQL', ds: id, run: go, reset: mine ? v : d.start }); ed.ta.addEventListener('input', () => Store.draft('free-' + id, ed.value)); };
    build(Store.draft('free-' + id) ?? (mine ? '' : d.start)); $('.btn', pg).onclick = go;
    const sch = () => $('#sch').innerHTML = schema(id, innerWidth > 860) || '<p class="foot">No files yet.</p>'; sch();
    if (!mine) return go();
    $('#csv').onchange = async e => {
      const m = $('#csvn');
      for (const f of e.target.files) {
        if (f.size > 40e6) { m.className = 'note bad'; m.textContent = `${f.name} is over 40 MB. Try a smaller sample.`; continue; }
        let name = f.name.replace(/\.\w+$/, '').toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '') || 'data'; if (/^\d/.test(name)) name = 't_' + name;
        if (Object.values(DATASETS).some(x => x.tables[name])) name = 'my_' + name;
        m.className = 'note info'; m.textContent = 'Reading ' + f.name;
        try { const i = await Engine.addCSV(name, await f.text()); m.className = 'note good'; m.textContent = `${f.name} is ready as table ${name}, with ${plural(i.rows, 'row')}.`; sch(); build(`SELECT *\nFROM ${name}\nLIMIT 20;`); await go(); }
        catch (x) { m.className = 'note bad'; m.textContent = `Could not read ${f.name}. Save it as a CSV with column names in the first row.`; }
      }
      e.target.value = '';
    };
  },
  mock() { mockView(); },
  progress() {
    const s = S(), n = Object.keys(s.solved).length, help = Object.values(s.solved).filter(x => x.help).length;
    const so = Object.values(s.so), T = Object.entries(TOPICS).map(([k, t]) => { const a = Q.filter(q => q.topic === k); return { k, t, n: a.length, d: a.filter(q => s.solved[q.id]).length }; });
    const next = T.filter(t => t.d < t.n).sort((a, b) => a.d / a.n - b.d / b.n)[0];
    main.innerHTML = `<section class="band pink top"><h1>Your progress</h1><div class="figs"><p><b>${n}</b> of ${Q.length} SQL questions solved${help ? `, ${help} after seeing the answer` : ''}</p><p><b>${so.filter(x => x.ok).length}</b> of ${so.length || Q.length} business follow-ups right first time</p><p><b>${L.filter(l => Store.lessonDone(l.id)).length}</b> of ${L.length} lessons done</p><p><b>${Object.keys(s.said).length}</b> of ${I.length} spoken questions tried</p><p><b>${PROBS.filter(p => p.site !== 'us' && isDone(p)).length}</b> of ${PROBS.length - Q.length} ticked on other sites</p></div></section><section class="band">
    ${n && next ? `<p><a class="btn" href="#lesson-${next.k}">Work on ${esc(next.t)} next</a></p>` : n ? '' : '<p><a class="btn" href="#q-payroll-list">Solve your first question</a></p>'}
    <div class="two"><div><h2>By topic</h2><ul class="bars">${T.map(t => `<li><a href="#lesson-${t.k}">${esc(t.t)}</a><span class="pips" aria-hidden="true">${'<i class="on"></i>'.repeat(t.d)}${'<i></i>'.repeat(t.n - t.d)}</span><span>${t.d} of ${t.n}</span></li>`).join('')}</ul></div>
    <div id="acct"></div></div></section>`;
    account();
  },
  none() { main.innerHTML = '<section class="band"><h1>That page does not exist</h1><p><a class="btn" href="#problems">Go to practice</a></p></section>'; }
};
function spoken(el, q, o = {}) {
  const k = 'say-' + q.id;
  el.innerHTML = `<label for="a-${q.id}">Your answer in short notes (optional)</label><textarea id="a-${q.id}" class="ans" rows="5"></textarea><p class="acts"><button class="btn">Check my answer</button></p><div class="pts" hidden><h2>What did you cover?</h2><p class="foot">Tick only what you actually said.</p>${q.points.map((p, i) => `<label class="ck"><input type="checkbox" id="p-${q.id}-${i}"><span>${md(p)}</span></label>`).join('')}<p class="score" aria-live="polite"></p><h2>One strong answer</h2><p>${md(q.sample)}</p><div class="box trap"><b>What weak answers do</b><p>${md(q.miss)}</p></div></div>`;
  const ta = $('.ans', el); ta.value = Store.draft(k) || ''; ta.oninput = () => Store.draft(k, ta.value);
  const pts = $('.pts', el), btn = $('.btn', el), prev = S().said[q.id];
  const count = () => { const c = $$('.ck input', el), n = c.filter(x => x.checked).length; $('.score', el).textContent = `${n} of ${c.length} covered`; Store.mark('said', q.id, { at: Date.now(), n, of: c.length }); o.onScore && o.onScore(n, c.length); };
  btn.onclick = () => { pts.hidden = false; btn.parentElement.hidden = true; count(); };
  pts.addEventListener('change', count);
  if (prev && !o.mock) $('.foot', pts).textContent = `Tick only what you actually said. Last time you covered ${prev.n} of ${prev.of}.`;
}

/* ---------- mock round ---------- */
let mock = null, clock = null;
try { mock = JSON.parse(localStorage.getItem('sqlprep:mock')); } catch (e) { }
const keep = () => { try { mock ? localStorage.setItem('sqlprep:mock', JSON.stringify(mock)) : localStorage.removeItem('sqlprep:mock'); } catch (e) { } };
function mockView() {
  clearInterval(clock);
  if (!mock) {
    main.innerHTML = `<section class="band orange last full"><div class="ask2 end"><div><h1>Forty minutes,<br>five questions</h1><p class="lead">Three SQL questions and two spoken ones, in 40 minutes. No hints until the end. Questions you have not solved come first.</p><p class="acts"><button class="btn" data-r="da">Start as data analyst</button><button class="btn line" data-r="ba">Start as business analyst</button></p></div><span class="pic tall">${dots(ART.glass)}</span></div></section>`;
    main.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
      const r = b.dataset.r, mix = a => a.map(x => [Math.random() + (S().solved[x.id] || S().said[x.id] ? 1 : 0), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), pool = mix(Q.filter(q => q.role.includes(r)));
      const pick = l => pool.find(q => q.level === l), sq = r === 'ba' ? [pick(1), pool.filter(q => q.level === 2)[0], pool.filter(q => q.level === 2)[1]] : [1, 2, 3].map(pick), says = mix(I.filter(q => q.role.includes(r)));
      const first = says[0], second = says.find(x => x.kind !== first.kind);
      mock = { r, end: Date.now() + 40 * 60000, i: 0, items: [sq[0], first, sq[1], sq[2], second].map(q => ({ id: q.id, t: q.sql ? 'q' : 'say', res: null })) };
      mock.items.forEach(x => x.t === 'q' && Store.draft('mock-' + x.id, '')); keep(); mockView();
    }); return;
  }
  if (mock.over || Date.now() > mock.end) return mockEnd();
  const it = mock.items[mock.i], q = it.t === 'q' ? byId(Q, it.id) : byId(I, it.id);
  if (!q) { mock = null; keep(); return mockView(); }
  main.innerHTML = `<section class="band stageband"><div class="mbar"><span>Question ${mock.i + 1} of ${mock.items.length}</span><b id="left" role="timer"></b><button class="btn text" id="stop">End round</button></div>${it.t === 'q' ? `<div class="win"><div class="side"><h1 class="sm">${esc(q.title)}</h1><p class="ask">${md(q.ask)}</p><div class="schema">${schema(q.db, innerWidth > 860)}</div></div><div id="ws"></div></div>` : `<div class="win solo"><div class="read"><h1 class="sm">${esc(q.q)}</h1><div id="ws"></div></div></div>`}<p class="acts">${mock.i ? '<button class="btn line" id="pv">Back</button>' : ''}<button class="btn" id="nx">${mock.i < mock.items.length - 1 ? 'Next question' : 'Finish round'}</button></p></section>`;
  if (it.t === 'q') workspace($('#ws'), q, { mock: true, key: 'mock-' + q.id, onCheck: ok => { it.res = it.res === true || ok; keep(); } });
  else spoken($('#ws'), q, { mock: true, onScore: (n, of) => { it.res = [n, of]; keep(); } });
  const mv = d => { mock.i += d; keep(); mockView(); scrollTo(0, 0); };
  $('#nx').onclick = () => { if (mock.i < mock.items.length - 1) mv(1); else { mock.over = 1; keep(); mockEnd(); scrollTo(0, 0); } };
  if ($('#pv')) $('#pv').onclick = () => mv(-1);
  $('#stop').onclick = () => { mock.over = 1; keep(); mockEnd(); };
  const tickr = () => { const s = Math.max(0, Math.round((mock.end - Date.now()) / 1000)); const el = $('#left'); if (!el) return clearInterval(clock); el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} left`; if (!s) { mock.over = 1; keep(); mockEnd(); } };
  tickr(); clock = setInterval(tickr, 1000);
}
function mockEnd() {
  clearInterval(clock);
  const sq = mock.items.filter(x => x.t === 'q'), ok = sq.filter(x => x.res === true).length;
  main.innerHTML = `<section class="band read"><h1>Round over: ${ok} of ${sq.length} SQL questions right</h1><ul class="list">${mock.items.map(x => { const q = byId(x.t === 'q' ? Q : I, x.id); if (!q) return ''; return `<li><a href="#${x.t}-${x.id}">${tick(x.res === true || (x.res && x.res[0] / x.res[1] >= .6))}<span class="t">${esc(q.title || q.q)}</span><span class="m">${x.t === 'q' ? (x.res === true ? 'Right' : x.res === false ? 'Not solved' : 'Skipped') : x.res ? `${x.res[0]} of ${x.res[1]} points` : 'Skipped'}</span></a></li>`; }).join('')}</ul><p>Open any question to see the answer and the usual traps. Your SQL from the round stays below.</p>${sq.map(x => Store.draft('mock-' + x.id) ? `<details><summary>${esc(byId(Q, x.id).title)}: your SQL</summary><pre class="sol scroll">${paint(Store.draft('mock-' + x.id)).trimEnd()}</pre></details>` : '').join('')}<p class="acts"><button class="btn" id="again">New round</button></p></section>`;
  $('#again').onclick = () => { mock = null; keep(); mockView(); scrollTo(0, 0); };
}

/* ---------- account ---------- */
let acct = null, sent = '';
const site = window.SiteLogin, NAMES = { google: 'Google', github: 'GitHub' };
function account() {
  const el = $('#acct'); if (!el) return;
  const st = Store.status, on = st === 'account' || st === 'connecting', inSite = site && site.user, where = inSite ? 'your account' : 'your Claude account';
  const state = st === 'connecting' ? 'Connecting to your account.' : on ? `You are signed in${inSite && site.user.email ? ' as ' + esc(site.user.email) : ''}. Progress is saved to ${where} and on this device.` : inSite ? 'You are signed in, but your account is not answering.' : 'You are a guest. Progress is saved in this browser only.';
  const ways = !site ? (acct ? '<button class="btn" id="in">Save to my Claude account</button>' : '<p class="foot">Sign-in is not available here. Use the code below to change devices.</p>')
    : `<p>Sign in to keep your progress on every device.</p><p class="acts">${site.methods.filter(m => NAMES[m]).map(m => `<button class="btn" data-with="${m}">Continue with ${NAMES[m]}</button>`).join('')}</p>${site.methods.includes('email') ? `<form id="mail"><label for="addr">Or get a sign-in link by email</label><input id="addr" type="email" autocomplete="email" required><p class="acts"><button class="btn line">Email me a link</button></p></form>` : ''}<p class="foot">We store your email address and your progress, and nothing else.</p>`;
  const trouble = site && site.error ? site.error : st === 'failed' ? 'Your account could not be reached or does not allow saving here. Progress is still kept in this browser.' : '';
  el.innerHTML = `<h2>Where it is saved</h2><p>${state}</p>${trouble ? `<p class="note bad">${esc(trouble)}</p>` : ''}${on || inSite ? `<button class="btn line" id="out">${inSite ? 'Sign out' : 'Continue as guest'}</button>` : ways}<p class="note" id="ln" aria-live="polite"></p>
  <h2>Move to another device</h2><p>Copy this code and paste it on the other device.</p><p class="acts"><button class="btn line" id="copy">Copy my progress code</button></p><textarea id="codeout" class="ans" rows="2" readonly hidden aria-label="Your progress code"></textarea><label for="codein">Paste a progress code</label><input id="codein" autocomplete="off"><p class="acts"><button class="btn line" id="load">Add this progress</button></p><p class="note" id="cn" aria-live="polite"></p>
  <details><summary>Start over</summary><p>This clears solved questions, lessons and saved SQL${on ? ', in your account too' : ''}. It cannot be undone.</p><button class="btn line" id="wipe">Clear my progress</button></details>`;
  const n = $('#cn'), say = (c, t) => { n.className = 'note ' + c; n.textContent = t; };
  const ln = (c, t) => { const x = $('#ln'); x.className = 'note ' + c; x.textContent = t; };
  if (sent) ln('good', sent);
  if ($('#in')) $('#in').onclick = () => Store.connect(acct);
  if ($('#out')) $('#out').onclick = async () => {
    if (!site) return Store.leave();
    const saved = await Store.flush();
    if (!saved) { ln('bad', 'Your latest progress is not saved to your account yet, so you are still signed in. Check your connection and try again.'); return; }
    await site.out(); Store.leave(true); V.progress();
  };
  $$('[data-with]', el).forEach(b => b.onclick = async () => { try { await site.social(b.dataset.with); } catch (e) { ln('bad', e.message || 'Sign-in did not start. Try again.'); } });
  if ($('#mail')) $('#mail').onsubmit = async e => { e.preventDefault(); const a = $('#addr').value.trim(); try { await site.email(a); sent = `We sent a link to ${a}. Open it on this device to sign in.`; ln('good', sent); } catch (x) { ln('bad', x.message || 'The email was not sent. Try again.'); } };
  $('#copy').onclick = async () => { const c = Store.code(); try { await navigator.clipboard.writeText(c); say('good', 'Copied.'); } catch (e) { const t = $('#codeout'); t.hidden = false; t.value = c; t.select(); say('info', 'Select the code above and copy it.'); } };
  $('#load').onclick = () => { try { Store.load($('#codein').value); V.progress(); } catch (e) { say('bad', 'That code is not complete. Copy it again from the other device.'); } };
  $('#wipe').onclick = () => { Store.reset(); V.progress(); };
}
function badge() { const n = PROBS.filter(isDone).length; $('#me').textContent = Store.status === 'account' ? `Signed in, ${n} done` : `Guest, ${n} done`; }
let last = '';
Store.on(() => { badge(); if (Store.status !== last) { last = Store.status; if (location.hash === '#progress') V.progress(); } });
if (site) site.ready.then(() => { if (site.user) Store.connect(site.adapter); if (location.hash === '#progress') account(); });
else claudeAccount.then(a => { acct = a; if (a && Store.wasAccount) Store.connect(a); else if (location.hash === '#progress') account(); });

/* ---------- router ---------- */
function route() {
  clearInterval(clock);
  const raw = location.hash.slice(1), h = raw.includes('=') ? 'progress' : raw, i = h.indexOf('-'), a = i < 0 ? h : h.slice(0, i), b = i < 0 ? undefined : h.slice(i + 1);
  const name = { '': 'home' }[a] || a; const known = ['home', 'learn', 'path', 'lesson', 'practice', 'q', 'interview', 'say', 'data', 'mock', 'progress', 'problems'];
  (known.includes(name) ? V[name] : V.none)(b);
  const sec = { lesson: 'learn', path: 'learn', q: 'problems', practice: 'problems', say: 'interview' }[name] || name;
  $$('nav a').forEach(x => x.hash === '#' + sec ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
}
$('#word').innerHTML = dots(ART.word);
addEventListener('hashchange', () => { route(); scrollTo(0, 0); const h = $('main h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } });
const begin = d => { if (d && d.drafts) Store.drafts = { ...d.drafts, ...Store.drafts }; badge(); route(); };
const hot = window.claude && claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ drafts: Store.drafts }));
if (hot && hot.ready) hot.ready(begin); else begin(hot && hot.data);
}
