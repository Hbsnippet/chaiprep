{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const Q = QUESTIONS, L = LESSONS, I = INTERVIEW, byId = (a, id) => a.find(x => x.id === id);
const LV = ['', 'Easy', 'Medium', 'Hard'], ROLE = { da: 'Data analyst', ba: 'Business analyst' };
const main = $('main'), S = () => Store.s;
/* how far along something is: a plain green check when done, as on LeetCode. MARK also has the signs for tried, wrong and skipped */
const MARK = { on: ['Done', 'M4.5 12.5l5 5L19.5 7'], tried: ['Tried, not solved yet', 'M12 4.5a7.5 7.5 0 1 0 0 15a7.5 7.5 0 1 0 0-15zM12 4.5v15a7.5 7.5 0 0 0 0-15z'], no: ['Wrong', 'M6.5 6.5l11 11M17.5 6.5l-11 11'], skip: ['Skipped', 'M7 12h10'] };
const mark = (k, label) => `<span class="tick ${k}" role="img" aria-label="${label || MARK[k][0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MARK[k][1]}"/></svg></span>`;
const tick = (on, tried) => on ? mark('on') : tried ? mark('tried') : '<span class="tick" role="img" aria-label="Not done"></span>';
function dots(map, swap = {}) {
  const by = {}, w = Math.max(...map.map(r => r.length));
  map.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') (by[c] = by[c] || []).push(`M${x + .5} ${y + .5}h0`); }));
  return `<svg class="dots" viewBox="0 0 ${w} ${map.length}" aria-hidden="true">${Object.entries(by).map(([c, d]) => `<path class="${swap[c] || c}0" d="${d.join('')}"/>`).join('')}</svg>`;
}
const ICON = {
  bars: ['........kk', '........kk', '....kk..kk', '....kk..kk', 'kk..kk..kk', 'kk..kk..kk', 'kk..kk..kk', '..........', 'kkkkkkkkkk'],
  flow: ['kkk.......', 'kkkkkk....', 'kkk..k....', '.....k....', '....kkk...', '...kkkkk..', '....kkk...', '.....k..kk', '.....kkkkk', '........kk'],
  list: ['kk.kkkkkkk', 'kk.kkkkkkk', '..........', 'kk.kkkkk..', 'kk.kkkkk..', '..........', 'll.kkkkkkk', 'll.kkkkkkk'],
  talk: ['.kkkkkkkk.', 'kkkkkkkkkk', 'kk.kk.kk.k', 'kkkkkkkkkk', '.kkkkkkkk.', '..kk......', '..k.......'],
  file: ['....k.....', '...kkk....', '..kkkkk...', '....k.....', '....k.....', '....k.....', '..........', 'k.......k.', 'kkkkkkkkk.'],
  time: ['kkkkkkkkk', '.k.....k.', '..kkkkk..', '...kkk...', '....k....', '...k.k...', '..k.k.k..', '.k.kkk.k.', 'kkkkkkkkk']
};
/* moving dot pictures: all stand still when the device asks for less motion, and redraw when the theme changes */
const calm = matchMedia('(prefers-reduced-motion: reduce)'), paints = new Map();
const repaint = () => paints.forEach((f, cv) => cv.isConnected ? f() : paints.delete(cv));
const onScreen = cv => { const r = cv.getBoundingClientRect(); return cv.isConnected && !document.hidden && r.bottom > 0 && r.top < innerHeight; };
/* the picture on the home page: a dot field with the crocodile standing on the same grid, in the theme's blues */
function scene(cv) {
  const cols = 106, rows = 47, x0 = 1, y0 = 3, meal = [97, 17];
  let shut = false, gap = 0; // gap: how far the food still has to slide in
  const draw = () => {
    const W = cv.clientWidth; if (!W) return;
    const cell = W / cols, d = Math.min(devicePixelRatio || 1, 2), css = getComputedStyle(cv), C = n => css.getPropertyValue('--d' + n), m = shut ? ART.crocShut : ART.croc;
    cv.width = W * d; cv.height = rows * cell * d; cv.style.height = rows * cell + 'px';
    const g = cv.getContext('2d'); g.scale(d, d);
    const ink = { k: C(3), w: C(2) }, field = C(1), food = C(4);
    const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc((x + .5) * cell, (y + .5) * cell, r * cell, 0, 7); g.fill(); };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = (m[y - y0] || '')[x - x0], e = Math.hypot(x - x0 - meal[0] - gap, y - y0 - meal[1]);
      if (c && c !== '.') dot(x, y, .43, ink[c] || ink.k);
      else if (!shut && e < 2.2) { if (e < 1.5) dot(x, y, .46, food); }
      else dot(x, y, .1 + .32 * Math.min(1, y / 34), field);
    }
  };
  let busy = false;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const bite = async () => {
    if (busy) return; busy = true;
    const show = async (s, g, ms) => { shut = s; gap = g; if (cv.isConnected) { draw(); await wait(ms); } };
    await show(true, 0, 420);
    if (!calm.matches) { await show(false, 9, 500); for (let g = 8; g > 0; g--) await show(false, g, 55); }
    await show(false, 0, 0); busy = false;
  };
  const idle = async () => { await wait(2500); while (cv.isConnected) { if (!calm.matches && onScreen(cv)) await bite(); await wait(5000 + Math.random() * 3000); } };
  draw(); const ro = new ResizeObserver(() => cv.isConnected ? draw() : ro.disconnect()); ro.observe(cv);
  paints.set(cv, draw); cv.onclick = bite; idle();
}
/* a right answer: the crocodile walks in and eats the table, one column a bite */
function feast(cv) {
  const cols = 160, rows = 42, C0 = 105, STEP = 13, BITES = 4, WALK = 900, BITE = 440, END = WALK + BITES * BITE;
  let t0 = 0, last = '';
  const draw = t => {
    const W = cv.clientWidth; if (!W) return;
    const n = Math.floor((t - WALK) / BITE), part = ((t - WALK) % BITE) / BITE, over = t >= END;
    const eaten = over ? BITES : t < WALK ? 0 : n + (part > .5 ? 1 : 0), shut = over || (t >= WALK && part > .5);
    const x0 = t < WALK ? Math.round(-88 + 102 * t / WALK) : 14 + STEP * (over ? BITES - 1 : Math.min(BITES - 1, n) - (n && part < .3 ? 1 - Math.round(part / .3 * 4) / 4 : 0) | 0);
    const y0 = 1 + (t < WALK && Math.floor(t / 110) % 2 ? -1 : 0), key = [x0, y0, shut, eaten].join();
    if (key === last) return; last = key;
    const cell = W / cols, d = Math.min(devicePixelRatio || 1, 2), css = getComputedStyle(cv), C = i => css.getPropertyValue('--d' + i), ink = { k: C(3), w: C(2) }, m = shut ? ART.crocShut : ART.croc;
    cv.width = Math.round(W * d); cv.height = Math.round(rows * cell * d); const g = cv.getContext('2d'); g.scale(d * cell, d * cell);
    const dot = (x, y, c) => { g.fillStyle = c; g.beginPath(); g.arc(x + .5, y + .5, .43, 0, 7); g.fill(); };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = (m[y - y0] || '')[x - x0]; if (c && c !== '.') { dot(x, y, ink[c] || ink.k); continue; }
      const u = x - C0, v = y - 5; if (u < STEP * eaten || u >= STEP * BITES || u % STEP > 10 || v < 0 || v > 28 || v % 6 > 3) continue;
      dot(x, y, v < 6 ? C(4) : (x + y) % 2 ? C(2) : C(1));
    }
  };
  const loop = now => { t0 = t0 || now; if (!cv.isConnected) return; const t = Math.min(END, now - t0); draw(t); if (t < END) requestAnimationFrame(loop); };
  const end = () => { last = ''; draw(END); };
  paints.set(cv, () => { if (calm.matches || (t0 && performance.now() - t0 >= END)) end(); else last = ''; });
  calm.matches ? end() : requestAnimationFrame(loop);
}
/* the name in the footer, set in dots that thin out towards the bottom */
function wordmark(cv) {
  const draw = () => {
    const W = cv.clientWidth; if (!W) return;
    const cols = W < 600 ? 96 : 190, cell = W / cols, t = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), font = n => `700 ${n}px Inter, system-ui, sans-serif`;
    t.font = font(100); const m = t.measureText('Sqlprep'), fit = 100 * cols / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), rows = Math.round(fit * .86);
    t.canvas.width = cols; t.canvas.height = rows; t.font = font(fit); t.textBaseline = 'alphabetic'; t.fillText('Sqlprep', m.actualBoundingBoxLeft * fit / 100, Math.round(fit * .76));
    const px = t.getImageData(0, 0, cols, rows).data, d = Math.min(devicePixelRatio || 1, 2), css = getComputedStyle(cv), C = i => css.getPropertyValue('--d' + i), g = cv.getContext('2d');
    cv.style.height = rows * cell + 'px'; cv.width = Math.round(W * d); cv.height = Math.round(rows * cell * d); g.scale(d * cell, d * cell);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (px[(y * cols + x) * 4 + 3] < 128) continue; const f = y / rows;
      g.fillStyle = C((x * 7 + y * 13) % 10 / 10 < 1.15 - f * 1.5 ? 3 : 2); g.beginPath(); g.arc(x + .5, y + .5, .45 - .3 * f * f, 0, 7); g.fill();
    }
  };
  let was = 0; draw(); new ResizeObserver(() => { if (cv.clientWidth !== was) { was = cv.clientWidth; draw(); } }).observe(cv);
  paints.set(cv, draw); document.fonts && document.fonts.load('700 40px Inter').then(draw, () => { });
}
wordmark($('#wordmark'));
const FEAST = '<canvas class="feast" role="img" aria-label="The crocodile eats the table"></canvas>';
/* the hourglass on the mock page: sand runs dot by dot on the same grid, then the glass turns over. Tap to turn it early */
function hourglass(cv, level) { // level: how much has run, 0 to 1, for a real countdown. That one is small, so it has fewer, bigger dots
  const G = level ? [] : ART.glass, H = level ? 25 : G.length, W = level ? 17 : Math.max(...G.map(r => r.length)), R = level ? 26 : 66, cx = level ? 8 : 18.5, RUN = 16000, TURN = 1300, NECK = level ? 12 : 27, FLOOR = level ? 2 : 5;
  const frame = [], room = [];
  if (level) for (let y = 0; y < H; y++) {
    if (y < 2 || y > H - 3) { for (let x = y % (H - 1) ? 1 : 0; x < W - (y % (H - 1) ? 1 : 0); x++) frame.push([x, y, 'k']); continue; }
    const w = Math.min(6, Math.round(Math.abs(y - NECK) * .75));
    frame.push([cx - w - 1, y, 'p'], [cx + w + 1, y, 'k']); for (let x = cx - w; x <= cx + w; x++) room.push([x, y]);
  }
  G.forEach((r, y) => {
    const cap = y < 5 || y >= H - 5;
    if (cap) { [...r].forEach((c, x) => c !== '.' && frame.push([x, y, c])); return; }
    const l = r.search(/[^.]/); let a = l; while (r[a] === 'p') a++;
    let z = r.length; const wall = y === NECK ? 3 : y > H - 10 ? 2 : r.slice(0, z).match(/k+$/)[0].length; z -= Math.min(wall, 3);
    for (let x = l; x < a; x++) frame.push([x, y, 'p']); for (let x = z; x < r.length; x++) frame.push([x, y, 'k']);
    for (let x = a; x < z; x++) room.push([x, y]);
  });
  const by = f => (a, b) => f(a) - f(b), off = c => Math.abs(c[0] - cx);
  const upper = room.filter(c => c[1] < NECK), lower = room.filter(c => c[1] > NECK), n = Math.min(level ? 74 : 330, upper.length);
  const top = upper.sort(by(c => -c[1] - off(c) * .001)).slice(0, n).sort(by(c => c[1] + off(c) * (level ? .16 : .3))); // the middle sinks first
  const low = lower.sort(by(c => H - c[1] + off(c) * .75)).slice(0, n); // a cone, built from the bottom
  const flat = a => [...a].sort((p, q) => p[1] - q[1] || p[0] - q[0]), from = flat(low.map(c => [W + 1 - c[0], H - 1 - c[1]])), to = flat(top);
  let time = RUN * .3, was = 0, rate = 1, seen = true, prev = '';
  const draw = now => {
    const w = cv.clientWidth; if (!w) return;
    time += Math.min(now - was, 100) * rate; was = now;
    if (time >= RUN) rate = 1; if (time >= RUN + TURN) time = 0;
    const t = level ? Math.min(RUN - 1, level() * RUN) : calm.matches ? RUN * .5 : time;
    const u = Math.max(0, (t - RUN) / TURN), run = Math.min(n, t / RUN * n), k = Math.floor(run), part = run - k, flow = calm.matches ? 0 : (level ? now : t) / (level ? 85 : 42), key = u || flow + '/' + run + '/' + w;
    if (key === prev) return; prev = key;
    const d = Math.min(devicePixelRatio || 1, 2), cell = w / R, css = getComputedStyle(cv), C = i => css.getPropertyValue('--d' + i), ink = { p: C(level ? 2 : 1), k: C(3) }, sand = C(4), g = cv.getContext('2d');
    if (cv.width !== Math.round(w * d)) { cv.width = cv.height = Math.round(w * d); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.scale(d * cell, d * cell); g.translate(R / 2, R / 2);
    const dot = (x, y, c, r = 1) => { g.fillStyle = c; g.beginPath(); g.arc(x - cx, y - (H - 1) / 2, .42 * r, 0, 7); g.fill(); };
    const ease = v => v < .5 ? 4 * v * v * v : 1 - (2 - 2 * v) ** 3 / 2;
    if (!u) {
      frame.forEach(([x, y, c]) => dot(x, y, ink[c]));
      for (let i = k; i < n; i++) dot(...top[i], sand, i === k ? 1 - part : 1); // one grain shrinks above while one grows below
      for (let i = 0; i < k; i++) dot(...low[i], sand);
      if (k < n) {
        dot(...low[k], sand, part);
        // the stream: an unbroken line of grains that slides down by less than a dot each frame
        const mid = low.slice(0, k).reduce((m, c) => off(c) < 1 ? Math.min(m, c[1]) : m, H - FLOOR), from = NECK - 1, slide = flow % 1;
        for (const [x, lag] of level ? [[cx, 0]] : [[18, 0], [19, .5]]) for (let y = from + (slide + lag) % 1; y < mid - .4; y++) dot(x, y, sand, .92);
        if (!calm.matches && mid - from > 3) for (let i = 0; i < 4; i++) { const a = (flow / 7 + i / 4) % 1, side = i % 2 ? 1 : -1; dot(cx + side * a * (level ? 2.4 : 4), mid - 1 - Math.sin(a * Math.PI) * (1.2 + i * .3), sand, .7 * (1 - a)); } // grains bounce where it lands
      }
      return;
    }
    // turning over: the frame fades into its own upright picture, so light still falls from the same side
    const a = ease(Math.min(1, u / .8)) * Math.PI, fall = ease(Math.max(0, (u - .45) / .55));
    [[a, 1 - a / Math.PI], [a - Math.PI, a / Math.PI]].forEach(([r, o]) => { g.save(); g.rotate(r); g.globalAlpha = o; frame.forEach(([x, y, c]) => dot(x, y, ink[c])); g.restore(); });
    g.save(); g.rotate(a - Math.PI); from.forEach((c, i) => dot(c[0] + (to[i][0] - c[0]) * fall, c[1] + (to[i][1] - c[1]) * fall, sand)); g.restore();
  };
  const loop = now => { if (!cv.isConnected) return io.disconnect(); if (seen) draw(now); calm.matches ? level && setTimeout(() => loop(performance.now()), 1000) : requestAnimationFrame(loop); };
  const io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; }); io.observe(cv);
  const again = () => { prev = ''; draw(performance.now()); }, ro = new ResizeObserver(() => cv.isConnected ? again() : ro.disconnect()); ro.observe(cv);
  paints.set(cv, again);
  if (!level) cv.onclick = () => { if (time < RUN) rate = 14; };
  requestAnimationFrame(loop);
}
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

/* ---------- editor ---------- */
const KW = /(--[^\n]*)|('(?:[^']|'')*'?)|\b(SELECT|FROM|WHERE|GROUP|ORDER|BY|HAVING|LIMIT|OFFSET|FETCH|NEXT|ONLY|TOP|JOIN|LEFT|INNER|RIGHT|FULL|CROSS|ON|USING|AS|AND|OR|NOT|IN|IS|NULL|EXISTS|BETWEEN|LIKE|ILIKE|CASE|WHEN|THEN|ELSE|END|WITH|RECURSIVE|UNION|INTERSECT|EXCEPT|ALL|DISTINCT|OVER|PARTITION|ROWS|RANGE|UNBOUNDED|PRECEDING|FOLLOWING|CURRENT|ROW|DESC|ASC|COUNT|SUM|AVG|MIN|MAX|ROUND|COALESCE|CAST|LAG|LEAD|ROW_NUMBER|RANK|DENSE_RANK|NTILE|CREATE|TABLE|TEMPORARY|VIEW|INDEX|TRIGGER|PROCEDURE|FUNCTION|ALTER|ADD|DROP|RENAME|COLUMN|TRUNCATE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|MERGE|PRIMARY|FOREIGN|KEY|REFERENCES|UNIQUE|CHECK|DEFAULT|INTEGER|INT|VARCHAR|DECIMAL|DATE|CONFLICT|DO|NOTHING|BEGIN|START|TRANSACTION|COMMIT|ROLLBACK|GRANT|REVOKE|TO|EXPLAIN|QUERY|PLAN|CALL|EXEC|GO|RETURNS|RETURN)\b|\b(\d+(?:\.\d+)?)\b/gi;
function paint(t) {
  let o = '', i = 0;
  t.replace(KW, (m, c, s, k, n, at) => { o += esc(t.slice(i, at)) + `<span class="${c ? 'c' : s ? 's' : k ? 'k' : 'n'}">${esc(m)}</span>`; i = at + m.length; });
  return o + esc(t.slice(i)) + '\n';
}
function editor(box, { id, value, label, ds, run, reset, eng = 'SQLite' }) {
  box.innerHTML = `<div class="ide"><div class="bar"><span class="file">query.sql</span><span class="eng">${eng}</span>${reset === undefined ? '' : '<button type="button" data-e="reset">Reset</button>'}<button type="button" data-e="copy">Copy</button></div><div class="ed"><div class="gut" aria-hidden="true"></div><div class="code"><pre aria-hidden="true"></pre><textarea id="${id}" aria-label="${esc(label)}. Tab indents. Press Escape, then Tab, to leave." wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea></div></div></div>` + (ds ? `<div class="keys scroll" role="group" aria-label="Insert into the query"></div>` : '');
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
/* ---------- messages: a dotted strip with a sign in it, in the theme's quiet red, amber, green or blue ---------- */
const SIGN = {
  empty: ['kkkkkkk', '...k...', '...k...', '...k...', '...k...', '...k...', 'kkkkkkk'],
  error: ['kk...kk', 'kkk.kkk', '.kkkkk.', '..kkk..', '.kkkkk.', 'kkk.kkk', 'kk...kk'],
  warn: ['..kkk..', '..kkk..', '..kkk..', '...k...', '...k...', '.......', '..kkk..', '..kkk..'],
  good: ['......kk', '.....kkk', 'kk..kkk.', 'kkkkkk..', '.kkkk...', '..kk....']
};
function strip(cv, kind) { // the dots arrive scattered and settle on the grid
  const m = SIGN[kind], cell = 5, t0 = performance.now(), rnd = (x, y, k) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5; return v - Math.floor(v); };
  const draw = now => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2), css = getComputedStyle(cv), C = i => css.getPropertyValue('--m' + i), left = calm.matches ? 0 : (1 - Math.min(1, (now - t0) / 650)) ** 3;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); const g = cv.getContext('2d'); g.scale(d, d);
    const cols = Math.floor(w / cell), rows = Math.ceil(h / cell), x0 = 3, y0 = Math.max(2, Math.min(4, Math.round((h / cell - m.length) / 2)));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const on = (m[y - y0] || '')[x - x0] === 'k', near = x >= x0 - 1 && x <= x0 + m[0].length && y >= y0 - 1 && y <= y0 + m.length, r = on ? .46 : near ? 0 : .4 * (1 - x / cols); if (r < .05) continue;
      g.fillStyle = C(on ? 3 : rnd(x, y, 3) < .35 * (1 - x / cols) ? 2 : 1); g.beginPath();
      g.arc((x + .5 + (rnd(x, y, 1) - .5) * 9 * left) * cell, (y + .5 + (rnd(x, y, 2) - .5) * 9 * left) * cell, r * cell, 0, 7); g.fill();
    }
  };
  const loop = now => { if (!cv.isConnected) return; draw(now); if (!calm.matches && now - t0 < 700) requestAnimationFrame(loop); };
  const ro = new ResizeObserver(() => cv.isConnected ? draw(performance.now()) : ro.disconnect()); ro.observe(cv);
  paints.set(cv, () => draw(performance.now())); requestAnimationFrame(loop);
}
function message(el, kind, title, html = '') {
  el.className = 'note msg ' + kind; el.innerHTML = `<canvas aria-hidden="true"></canvas><div class="mt"><p><b>${esc(title)}</b></p>${html}</div>`; strip($('canvas', el), kind);
}
const blank = sql => !sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?(\*\/|$)/g, '').replace(/[;\s]/g, '');
const emptyMsg = (el, box, check) => {
  message(el, 'empty', check ? 'There is no answer to check yet' : 'There is nothing to run yet', '<p>The editor is empty. Write a query that starts with SELECT, then try again.</p>');
  const ed = $('.ide', box), ta = $('textarea', box); ed.classList.add('miss'); if (matchMedia('(pointer:fine)').matches) ta.focus();
  ta.addEventListener('input', () => { ed.classList.remove('miss'); if (el.classList.contains('empty')) { el.className = 'note'; el.innerHTML = ''; } }, { once: true });
};
/* what went wrong, and the line it is on when that word is there only once */
function errorMsg(el, e, sql, foot = '') {
  const m = e.message || String(e), word = (m.match(/near "(.+)": syntax error/) || m.match(/no such (?:column|table|function): (.+)/) || [])[1];
  let at = ''; const lines = sql.split('\n');
  if (word) {
    const hits = lines.flatMap((l, i) => { const a = []; for (let j = l.indexOf(word); j >= 0; j = l.indexOf(word, j + word.length)) if (!/\w/.test(word[0]) || !/\w/.test(l[j - 1] || '') && !/\w/.test(l[j + word.length] || '')) a.push([i, j]); return a; });
    if (hits.length === 1) { const [i, j] = hits[0], l = lines[i]; at = `<pre class="at scroll"><span>Line ${i + 1}</span>${esc(l.slice(0, j).trimStart())}<mark>${esc(word)}</mark>${esc(l.slice(j + word.length))}</pre>`; }
  }
  const slow = /ran for more than/.test(m), load = /Could not load/.test(m), none = /^Nothing to show/.test(m);
  message(el, slow || load || none ? 'warn' : 'error', slow ? 'Your query took too long' : load ? 'The data did not load' : none ? 'There is no result to show' : 'Your query has an error', `<p>${esc(friendly(e, sql))}</p>${at}${foot}`);
}
function friendly(e, sql = '') {
  const m = e.message || String(e); let x;
  if (x = m.match(/no such column: (.+)/)) return `There is no column called ${x[1]}. Check the spelling in the table list, and that its table is in FROM or JOIN. Text values need single quotes.`;
  if (x = m.match(/no such table: (.+)/)) return `There is no table called ${x[1]} here. The table list shows the names you can use.`;
  if (x = m.match(/ambiguous column name: (.+)/)) return `${x[1]} is in more than one table. Say which one you mean, such as o.${x[1].split('.').pop()}.`;
  const start = (sql.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').match(/[a-z]+/i) || [''])[0].toUpperCase();
  if (/syntax error/.test(m) && start && !/^(SELECT|WITH|VALUES|EXPLAIN|INSERT|UPDATE|DELETE|REPLACE|CREATE|DROP|ALTER|BEGIN|COMMIT|ROLLBACK|PRAGMA|ANALYZE|SAVEPOINT|RELEASE|END)$/.test(start)) return `A query starts with SELECT, or WITH for a CTE. Yours starts with ${start}.`;
  if (x = m.match(/near "(.*)": syntax error/)) return `SQL stopped understanding at "${x[1]}". The mistake is usually just before it: a comma too many or too few, or a missing bracket or keyword.`;
  if (/incomplete input/.test(m)) return 'The query stops too early. Look for an unclosed bracket or quote.';
  if (/misuse of aggregate/.test(m)) return 'COUNT, SUM and AVG cannot go in WHERE. Use HAVING, after GROUP BY.';
  if (/misuse of window/.test(m)) return 'A window function cannot go in WHERE. Put it in a CTE, then filter outside.';
  if (/readonly|read-only/.test(m)) return 'The practice tables are read-only. Use SELECT.';
  if (x = m.match(/no such function: (.+)/)) return `${x[1]} does not exist in SQLite, which runs here. Look up the SQLite version on the SQL types page, under Lessons.`;
  if (x = m.match(/UNIQUE constraint failed: (.+)/)) return `The database refused this row. ${x[1]} must be unique, and that value is already there.`;
  if (x = m.match(/CHECK constraint failed: (.+)/)) return `The database refused this row. It breaks the rule: ${x[1]}.`;
  if (x = m.match(/NOT NULL constraint failed: (.+)/)) return `The database refused this row. ${x[1]} needs a value.`;
  if (/FOREIGN KEY constraint failed/.test(m)) return 'The database refused this. The foreign key points to a row that does not exist.';
  return m;
}
function tablesOf(ds) {
  if (ds === 'lab') ds = 'company';
  if (ds === 'mine') return Object.entries(Engine.mine).map(([name, t]) => ({ name, cols: t.info.cols.map((c, i) => [c, t.info.types[i].toLowerCase()]) }));
  return Object.entries(DATASETS[ds].tables).map(([name, t]) => ({ name, cols: t.cols }));
}
const schema = (ds, open) => tablesOf(ds).map(t => `<details${open ? ' open' : ''}><summary>${esc(t.name)}</summary><ul>${t.cols.map(c => `<li><code>${esc(c[0])}</code>${c[1] ? ` <span>${esc(c[1])}</span>` : ''}</li>`).join('')}</ul></details>`).join('');

/* ---------- SQL question workspace ---------- */
function workspace(el, q, o = {}) {
  const key = o.key || q.id;
  el.innerHTML = `<div class="edbox"></div><div class="acts ws"><button class="btn line" data-a="run">Run</button><button class="btn hot" data-a="check">Check answer</button>${o.mock ? '' : '<button class="btn text" data-a="hint">Hint</button><button class="btn text" data-a="answer">Show answer</button>'}</div><div class="note" aria-live="polite"></div><div class="out"></div>`;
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
      if (!o.ex && !S().solved[q.id]) Store.mark('seen', q.id, Date.now());
      say('info', `<pre class="sol scroll">${paint(q.sql).trimEnd()}</pre>${q.why ? `<p>${md(q.why)}</p>` : ''}<button class="btn line" data-a="use">Put this in the editor</button>`); return;
    }
    if (a === 'use') { ed.value = q.sql; Store.draft(key, q.sql); say('', ''); return go('run'); }
    const sql = ed.value.trim(); if (blank(sql)) { out.innerHTML = ''; return emptyMsg(note, el, a === 'check'); }
    busy = true; $$('.acts button', el).forEach(b => b.disabled = true);
    const wait = setTimeout(() => say('info', '<p>Running</p>'), 250), tell = t => { clearTimeout(wait); say('info', `<p>${esc(t)}</p>`); };
    try {
      if (a === 'run') { const r = await Engine.run(q.db, sql, tell); clearTimeout(wait); out.innerHTML = grid(r);
        if (quiet) say('', ''); else if (!r.rows.length) message(note, 'warn', 'It ran, but no rows came back', '<p>Take out one condition at a time to see which one removes everything.</p>');
        else say('ran', '<p>It ran. This is your result, not a check. Press Check answer when it looks right.</p>'); }
      else {
        const r = await Engine.check(q, sql, tell); clearTimeout(wait); out.innerHTML = grid(r.res);
        if (!quiet && !o.ex) Store.mark('tries', q.id, (S().tries[q.id] || 0) + 1);
        o.onCheck && o.onCheck(r.ok);
        if (r.ok && o.ex) { Store.mark('ex', key, Date.now()); message(note, 'good', 'Correct', '<p>Your result matches.</p>' + FEAST); feast($('.feast', note)); }
        else if (r.ok) {
          if (!quiet && !S().solved[q.id]) Store.mark('solved', q.id, { at: Date.now(), help: S().seen[q.id] ? 1 : 0 });
          message(note, 'good', 'Correct', o.mock ? '<p>Your result matches. Go to the next question.</p>' : `<p>${md(q.why)}</p>${FEAST}${follow(q)}`); if (!o.mock) feast($('.feast', note));
        } else if (o.mock) message(note, 'error', 'Wrong answer', '<p>Your query ran, but the result does not match. You can change it and check again. The reason comes after the round.</p>');
        else message(note, r.trap ? 'warn' : 'error', r.trap ? 'You hit a classic trap' : 'Wrong answer', `<p>${r.trap ? md(r.why) : esc(r.why)}</p><details><summary>See the expected result</summary>${grid(r.ref, 10)}</details>`);
      }
    } catch (e) { clearTimeout(wait); out.innerHTML = ''; errorMsg(note, e, sql, a === 'check' && o.mock ? '<p class="foot">This does not count as a wrong answer.</p>' : ''); }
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
  if (o.auto) go(o.auto, true);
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
const prow = p => `<li data-p="${esc(p.id)}">${p.site === 'us' ? tick(isDone(p), S().tries[p.id]) : `<button class="tk" aria-pressed="${isDone(p)}" aria-label="Mark ${esc(p.title)} as done" title="Mark as done">${tick(isDone(p)).replace(/ role="img" aria-label="[^"]*"/, '')}</button>`}<a href="${esc(p.href)}"${p.site === 'us' ? '' : ' target="_blank" rel="noopener"'}><span class="t">${esc(p.title)}</span><span class="m">${esc(siteName(p.site))}${p.co ? ', ' + esc(p.co) : ''}</span></a><span class="m tp">${esc(TOPICS[p.topic])}</span><span class="pill lv${p.level}">${LV[p.level]}</span><button class="st" aria-pressed="${starred(p)}" aria-label="Save ${esc(p.title)} for later" title="Save for later"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.00 3.50L14.53 9.22L20.75 9.86L16.09 14.03L17.41 20.14L12.00 17.00L6.59 20.14L7.91 14.03L3.25 9.86L9.47 9.22z"/></svg></button></li>`;
function wire(ul, after) {
  ul.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const p = PROBS.find(x => x.id === b.closest('li').dataset.p);
    if (b.classList.contains('tk')) { const on = !isDone(p); flip('ext', p.id, on); b.setAttribute('aria-pressed', on); $('.tick', b).outerHTML = tick(on).replace(/ role="img" aria-label="[^"]*"/, ''); }
    else { const on = !starred(p); flip('star', p.id, on); b.setAttribute('aria-pressed', on); }
    after && after();
  });
}
const totals = () => { const c = l => { const a = PROBS.filter(p => !l || p.level === l); return `<b>${a.filter(isDone).length}</b>/${a.length}`; }; return `<span>${c(0)} <small>Done</small></span><span>${c(1)} <small>Easy</small></span><span>${c(2)} <small>Medium</small></span><span>${c(3)} <small>Hard</small></span>`; };
const THEAD = '<div class="thead" aria-hidden="true"><span>Done</span><span>Title</span><span>Source</span><span>Topic</span><span>Level</span><span>Save</span></div>';
const LEGEND = `<p class="legend"><span>${mark('on')}Done</span><span>${mark('tried')}Tried</span><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.00 3.50L14.53 9.22L20.75 9.86L16.09 14.03L17.41 20.14L12.00 17.00L6.59 20.14L7.91 14.03L3.25 9.86L9.47 9.22z"/></svg>Saved for later</span></p>`;
const matrix = list => `<svg class="dots grow" viewBox="0 0 ${Math.min(list.length, 40)} ${Math.ceil(list.length / 40)}" role="img" aria-label="${list.filter(isDone).length} of ${list.length} done"><path class="e0" d="${list.map((p, i) => isDone(p) ? '' : `M${i % 40 + .5} ${(i / 40 | 0) + .5}h0`).join('')}"/><path class="h0" d="${list.map((p, i) => isDone(p) ? `M${i % 40 + .5} ${(i / 40 | 0) + .5}h0` : '').join('')}"/></svg>`;

/* ---------- list rows ---------- */
const qrow = q => `<li><a href="#q-${q.id}">${tick(S().solved[q.id], S().tries[q.id])}<span class="t">${esc(q.title)}</span><span class="m lv${q.level}">${LV[q.level]}</span></a></li>`;
const irow = q => `<li><a href="#say-${q.id}">${tick(S().said[q.id])}<span class="t">${esc(q.q)}</span><span class="m">${esc(q.kind)}</span></a></li>`;
const lrow = l => `<li><a href="#lesson-${l.id}">${tick(Store.lessonDone(l.id))}<span class="t">${esc(l.title)}</span><span class="m">${l.mins} min</span></a></li>`;
const daPath = L.filter(l => l.track === 'sql'), baPath = [...L.filter(l => l.track === 'ba'), ...['first', 'where', 'select', 'groupby', 'joins', 'case', 'metricdrop'].map(i => byId(L, i))];
const done = p => p.filter(l => Store.lessonDone(l.id)).length;

/* ---------- the type of SQL a person uses ---------- */
const TYPES = { sqlite: 'SQLite', my: 'MySQL', pg: 'PostgreSQL', ms: 'SQL Server' };
let kind = 'sqlite'; try { kind = localStorage.getItem('sqlprep:sql') || kind; } catch (e) { }
const type = () => TYPES[kind] ? kind : 'sqlite';
const pickType = () => `<fieldset class="types"><legend>Which SQL do you use?</legend>${Object.entries(TYPES).map(([k, t]) => `<input class="vh" type="radio" name="sqlt" id="ty-${k}" value="${k}"${k === type() ? ' checked' : ''}><label for="ty-${k}">${t}</label>`).join('')}</fieldset>`;
function wireType(after) { const f = $('.types'); if (f) f.onchange = e => { kind = e.target.value; try { localStorage.setItem('sqlprep:sql', kind); } catch (x) { } after && after(); }; }

/* ---------- lesson parts ---------- */
/* An example with one tab for each spelling. Types that share a spelling share a tab. */
function example(el, l, i) {
  const b = l.body[i], code = b[0] === 'code', ds = code ? null : b[1], sql = code ? b[1] : b[2], other = (code ? b[2] : b[3]) || {}, k = `les-${l.id}-${i}`;
  const tabs = []; for (const t of Object.keys(TYPES)) { const v = other[t] || sql, x = tabs.find(y => y.v === v); x ? x.t.push(t) : tabs.push({ v, t: [t] }); }
  let on = tabs.findIndex(x => x.t.includes(type()));
  const show = () => {
    const here = tabs[on], live = !code && here.v === sql;
    el.innerHTML = `${tabs.length > 1 ? `<div class="vers" role="group" aria-label="Type of SQL">${tabs.map((x, j) => `<button type="button" data-v="${j}" aria-pressed="${j === on}">${x.t.map(t => TYPES[t]).join(', ')}</button>`).join('')}</div>` : ''}<div class="edbox"></div>${code ? '' : `<div class="acts"><button class="btn line" data-run>Run</button><span class="foot">${!live ? 'Your browser runs the SQLite version.' : b[0] === 'fail' ? 'This one fails on purpose.' : ds === 'lab' ? 'Runs on a practice copy. It resets each time.' : 'Change it and run it again.'}</span></div><div class="note" aria-live="polite"></div><div class="out"></div>`}`;
    let ed = null;
    if (live) { ed = editor($('.edbox', el), { id: k, value: Store.draft(k) ?? sql, label: 'Example query', run: () => go(), reset: sql, eng: 'SQLite' }); ed.ta.addEventListener('input', () => Store.draft(k, ed.value)); }
    else {
      $('.edbox', el).innerHTML = `<div class="ide"><div class="bar"><span class="file">${here.t.map(t => TYPES[t]).join(', ')}</span><span class="eng"></span><button type="button" data-copy>Copy</button></div><pre class="ro scroll" tabindex="0">${paint(here.v).trimEnd()}</pre></div>`;
      $('[data-copy]', el).onclick = async e => { try { await navigator.clipboard.writeText(here.v); e.target.textContent = 'Copied'; } catch (x) { getSelection().selectAllChildren($('.ro', el)); e.target.textContent = 'Selected'; } };
    }
    $$('[data-v]', el).forEach(x => x.onclick = () => { on = +x.dataset.v; show(); $(`[data-v="${on}"]`, el).focus({ preventScroll: true }); });
    const n = $('.note', el), go = async () => { if (ed && blank(ed.value)) { $('.out', el).innerHTML = ''; return emptyMsg(n, el); } try { const r = await Engine.run(ds, ed ? ed.value : sql, t => { n.className = 'note info'; n.textContent = t; }); n.className = 'note'; n.textContent = ''; $('.out', el).innerHTML = grid(r, 30); } catch (e) { errorMsg(n, e, ed ? ed.value : sql); $('.out', el).innerHTML = ''; } };
    if (!code) $('[data-run]', el).onclick = go;
  };
  show();
}
function quiz(el, b, after) {
  const [, q, opts, a, why] = b;
  el.innerHTML = `<div role="group" aria-label="Quick check"><p class="soq">${md(q)}</p>${opts.map((x, i) => `<button type="button" class="opt" data-o="${i}">${md(x)}</button>`).join('')}<p class="sowhy" aria-live="polite"></p></div>`;
  el.onclick = e => {
    const p = e.target.closest('[data-o]'); if (!p || p.disabled) return; const i = +p.dataset.o, ok = i === a;
    $$('[data-o]', el).forEach((x, j) => { x.disabled = true; x.classList.toggle('yes', j === a); x.classList.toggle('no', j === i && !ok); });
    $('.sowhy', el).innerHTML = `<b>${ok ? 'Right.' : 'Not quite.'}</b> ${md(why)}`; after && after(ok);
  };
}

/* ---------- views ---------- */
const V = {
  home() {
    const q = byId(Q, 'dept-headcount');
    const n = done(daPath), nx = daPath.find(l => !Store.lessonDone(l.id)), ROAD = { start: 'SELECT, WHERE and NULL', easy: 'GROUP BY, CASE and joins', medium: 'Subqueries, CTEs and pivots', build: 'Create, insert and update', hard: 'Window functions and tuning' };
    const plan = (icon, href, h, t, tag) => `<a class="plan" href="${href}"><span class="ic">${dots(ICON[icon], icon === 'bars' ? { k: 'h' } : {})}</span><h3>${h}</h3><p>${t}</p><span class="m">${tag}</span></a>`;
    const pick = [...PROBS.filter(p => p.site === 'us').sort((a, b) => a.level - b.level).filter((p, i) => i % 6 === 0), ...['lc', 'dl', 'hr'].flatMap(k => PROBS.filter(p => p.site === k).slice(0, k === 'hr' ? 1 : 2))].slice(0, 10);
    main.innerHTML = `<section class="band hero"><div class="ask2"><div><h1>Learn SQL and pass the analyst interview</h1><p class="lead">Start from zero with ${daPath.length} short lessons. Then solve ${Q.length} problems on real store and website data, and see which mistake you made when an answer is wrong.</p><p class="acts"><a class="btn" href="#${nx ? 'lesson-' + nx.id : 'learn'}">${n ? 'Continue learning' : 'Start from zero'}</a><a class="btn line" href="#problems">Solve problems</a></p><p class="foot">Free, no login needed. For data analyst and business analyst roles.</p></div>
    <figure class="scene"><canvas id="croc" role="img" aria-label="A crocodile made of blue dots, about to eat a small square of dots"></canvas><figcaption>An INNER JOIN eating the department with no employees. Try it below.</figcaption></figure></div></section>
    <section class="band course5"><div class="headline"><h2 class="big">SQL from zero to advanced</h2><p class="foot">${n} of ${plural(daPath.length, 'lesson')} done</p></div><ol class="road">${STAGES.filter(g => g.id !== 'ba').map((g, i) => { const a = L.filter(l => l.stage === g.id), d = done(a), to = a.find(l => !Store.lessonDone(l.id)) || a[0]; return `<li><a href="#lesson-${to.id}"${nx && nx.stage === g.id ? ' class="now"' : ''}><span class="sn">${i + 1}</span><b>${esc(g.title)}</b><span class="d">${esc(ROAD[g.id])}</span><span class="pips" aria-hidden="true">${a.map(l => `<i${Store.lessonDone(l.id) ? ' class="on"' : ''}></i>`).join('')}</span><span class="m">${d ? `${d} of ${a.length} done` : plural(a.length, 'lesson')}</span></a></li>`; }).join('')}</ol><p class="acts"><a class="btn line" href="#learn">See all lessons</a></p></section>
    <section class="band alt sheet"><div class="headline"><h2 class="big">Problems</h2><p class="counts" id="tot" aria-live="polite"></p></div><div class="table">${THEAD}<ul class="list probs" id="ql">${pick.map(prow).join('')}</ul></div><div class="over"><a class="btn line" href="#problems">See all ${PROBS.length} problems</a>${LEGEND}</div></section>
    <section class="band"><h2 class="big">See why an answer is wrong</h2><p class="lead">This query runs, but it loses a department. Fix it and check again.</p><div class="win"><div class="side"><h3>${esc(q.title)}</h3><p>${md(q.ask)}</p><div class="schema">${schema(q.db, innerWidth > 860)}</div></div><div id="live"></div></div></section>
    <section class="band alt"><h2 class="big">Study plans and practice</h2><div class="three">${plan('bars', '#types', 'Compare SQL types', 'The same job in SQLite, MySQL, PostgreSQL and SQL Server.', 'Four types')}${plan('flow', '#path-ba', 'Business analyst path', 'Requirements, stakeholders and the SQL most courses skip.', plural(baPath.length, 'lesson'))}${plan('time', '#mock', 'Mock round', 'Five questions against the clock, no hints.', '40 minutes')}${plan('talk', '#interview', 'Spoken questions', 'Answer out loud, then tick what you covered.', plural(I.length, 'question'))}${plan('list', '#data', 'Real datasets', 'Two years of store orders and 12,330 website visits.', 'With project briefs')}${plan('file', '#data-mine', 'Your own CSV', 'Open a Kaggle file here. It never leaves your device.', 'CSV, TSV')}</div></section>
    <section class="band"><h2 class="big">Questions</h2><div class="faq">${[
      ['Do I need an account?', 'No. Everything works as a guest and your progress stays in this browser. Signing in only keeps it for your other devices.'],
      ['Is the data real?', 'The store orders and website visits are real, published for research and reused under an open licence. The small company used for warm-up questions is invented, and it says so.'],
      ['Which SQL does it use?', 'You choose: SQLite, MySQL, PostgreSQL or SQL Server. The lessons show commands in the type you pick. Queries here run on SQLite, inside your browser, and most work unchanged in the others.'],
      ['Can you see what I solve on LeetCode?', 'No. Those problems open on their own site. Come back and tick them here to keep one list.'],
      ['Where does my own CSV go?', 'Nowhere. The file is read on your device and is gone when you close the page.']
    ].map(([a, b]) => `<details name="faq"><summary>${a}</summary><p>${b}</p></details>`).join('')}</div></section>`;
    const tot = () => $('#tot').innerHTML = totals(); tot(); wire($('#ql'), tot);
    scene($('#croc'));
    workspace($('#live'), q, { key: 'home-join', starter: 'SELECT d.department_name,\n       COUNT(*) AS employees\nFROM departments d\nJOIN employees e\n  ON e.department_id = d.department_id\nGROUP BY d.department_name;', auto: 'check' });
  },
  learn() {
    const cur = daPath.find(l => !Store.lessonDone(l.id)), n = done(daPath), wide = innerWidth > 860;
    const stage = (g, i) => {
      const a = L.filter(l => l.stage === g.id), d = done(a), sql = g.id !== 'ba';
      return `<details class="stage"${wide || (cur ? cur.stage === g.id : i === 0) ? ' open' : ''}><summary><span class="sn">${sql ? i + 1 : ''}</span><span class="st1"><b>${esc(g.title)}</b><span>${esc(g.text)}</span></span><span class="pr"><span class="pips" aria-hidden="true">${a.map(l => `<i${Store.lessonDone(l.id) ? ' class="on"' : ''}></i>`).join('')}</span><span>${d} of ${a.length}</span></span></summary><ol class="lessons">${a.map(l => `<li><a href="#lesson-${l.id}">${tick(Store.lessonDone(l.id))}<span class="t">${esc(l.title)}</span><span class="m">${l.mins} min</span></a></li>`).join('')}</ol>${d < a.length ? `<p class="know">Know this already? <a href="#test-${g.id}">Take an 8-question test</a> and skip the stage.</p>` : ''}</details>`;
    };
    main.innerHTML = `<section class="band top"><h1>Learn SQL from zero to advanced</h1><p class="lead">${daPath.length} short lessons in five stages. Run real queries as you read, and check yourself as you go.</p>
    <div class="start">${pickType()}<p class="acts"><a class="btn" href="#lesson-${(cur || daPath[0]).id}">${cur ? (n ? 'Continue: ' : 'Start: ') + esc(cur.title) : 'All done. Read it again'}</a><a class="btn line" href="#types">Compare SQL types</a></p><p class="foot">${n} of ${plural(daPath.length, 'lesson')} done</p></div></section>
    <section class="band sheet"><div class="stages">${STAGES.map(stage).join('')}</div></section>`;
    wireType();
  },
  types() {
    main.innerHTML = `<section class="band top"><p class="back"><a href="#learn">All lessons</a></p><h1>How the types of SQL differ</h1><p class="lead">Most of SQL is the same everywhere. These are the parts that change.</p>${pickType()}</section><section class="band sheet"><div class="diffs" id="df"></div><p class="foot">SQLite, MySQL 8 and PostgreSQL 16 entries were run on those databases. SQL Server entries follow its documentation and were not run.</p></section>`;
    const draw = () => { $('#df').innerHTML = SQLTYPES.map(([g, rows]) => `<h2>${esc(g)}</h2><div class="table scroll"><table class="diff"><thead><tr><th>Task</th>${Object.entries(TYPES).map(([k, t]) => `<th${k === type() ? ' class="me"' : ''}>${t}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${esc(r[0])}</th>${Object.keys(TYPES).map((k, i) => `<td data-t="${TYPES[k]}"${k === type() ? ' class="me"' : ''}>${/[()=*|'"`[]|[A-Z]{3}|^\d/.test(r[i + 1]) && !/^(no,|yes,|drops)/.test(r[i + 1]) ? `<code>${esc(r[i + 1])}</code>` : esc(r[i + 1])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join(''); };
    draw(); wireType(draw);
  },
  test(id) {
    const g = byId(STAGES, id); if (!g) return V.none();
    const mix = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), a = L.filter(l => l.stage === id);
    // one question from as many different lessons as possible
    const all = mix(a.map(l => mix(l.body.filter(b => b[0] === 'quiz')).map((b, i) => ({ b, l, i })))).flat().sort((x, y) => x.i - y.i).slice(0, 8), pass = Math.ceil(all.length * .8);
    let right = 0, n = 0; const miss = [];
    main.innerHTML = `<section class="band read"><p class="back"><a href="#learn">All lessons</a></p><h1>${esc(g.title)}: quick test</h1><p class="lead">${all.length} questions. Get ${pass} right to skip this stage.</p>${all.map((x, i) => `<div class="quiz" data-q="${i}"></div>`).join('')}<div id="res" aria-live="polite"></div></section>`;
    $$('.quiz').forEach((el, i) => quiz(el, all[i].b, ok => {
      n++; ok ? right++ : miss.push(all[i].l); if (n < all.length) return;
      const won = right >= pass, back = [...new Set(miss)];
      $('#res').innerHTML = `<div class="box"><b>${right} of ${all.length} right</b><p>${won ? 'You know this stage. Mark it as done and move on.' : 'Read these lessons first, then try again.'}</p></div>${back.length ? `<ul class="list">${back.map(lrow).join('')}</ul>` : ''}<p class="acts">${won ? '<button class="btn" id="skip">Mark stage as done</button>' : '<button class="btn" id="redo">Try new questions</button>'}<a class="btn line" href="#learn">All lessons</a></p>`;
      if (won) $('#skip').onclick = () => { a.forEach(l => Store.lessonDone(l.id) || flip('lessons', l.id, true)); location.hash = '#learn'; };
      else $('#redo').onclick = () => { V.test(id); scrollTo(0, 0); };
      $('#res').scrollIntoView({ block: 'nearest' });
    }));
  },
  path(r) {
    if (!ROLE[r]) return V.none();
    if (r === 'da') return V.learn();
    const p = baPath, n = done(p), nx = p.find(l => !Store.lessonDone(l.id)), says = I.filter(q => q.role.includes(r));
    main.innerHTML = `<section class="band top"><h1>${ROLE[r]} path</h1><p class="lead">Requirements and stakeholders first, then the SQL most courses for this role leave out.</p></section><section class="band"><p>${n} of ${plural(p.length, 'lesson')} done</p>${nx ? `<p><a class="btn go" href="#lesson-${nx.id}">${n ? 'Continue' : 'Start'}: ${esc(nx.title)}</a></p>` : '<p><a class="btn" href="#mock">All lessons done. Try a mock round</a></p>'}<div class="two"><div><h2>Lessons</h2><ul class="list">${p.map(lrow).join('')}</ul></div><div><h2>Spoken questions for this role</h2><ul class="list">${says.map(irow).join('')}</ul></div></div></section>`;
  },
  lesson(id) {
    const l = byId(L, id); if (!l) return V.none();
    const track = L.filter(x => x.track === l.track), at = track.indexOf(l), pv = track[at - 1], nx = track[at + 1], g = byId(STAGES, l.stage), a = L.filter(x => x.stage === l.stage);
    const box = (c, h) => b => `<div class="box ${c}"><b>${h}</b><p>${md(b[1])}</p></div>`;
    const B = {
      p: b => `<p>${md(b[1])}</p>`, h: b => `<h2>${md(b[1])}</h2>`, list: b => `<ul class="plain">${b[1].map(x => `<li>${md(x)}</li>`).join('')}</ul>`,
      table: b => `<div class="scroll grid tbl" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${b[1][0].map(x => `<th>${md(x)}</th>`).join('')}</tr></thead><tbody>${b[1].slice(1).map(r => `<tr>${r.map(x => `<td>${md(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
      trap: box('trap', 'Trap'), db: box('dbs', 'SQL types'), say: box('', 'Say it in the interview'),
      run: (b, i) => `<div class="snip" data-i="${i}"></div>`, code: (b, i) => `<div class="snip" data-i="${i}"></div>`, fail: (b, i) => `<div class="snip" data-i="${i}"></div>`,
      quiz: (b, i) => `<div class="quiz" data-q="${i}"></div>`, try: (b, i) => `<section class="try" data-x="${i}"><h2>Your turn</h2><p class="ask">${md(b[2])}</p><details class="tabs"><summary>Tables and columns</summary><div class="schema">${schema(b[1], true)}</div></details><div class="wsx"></div></section>`
    };
    const toc = STAGES.filter(x => L.some(y => y.stage === x.id && y.track === l.track)).map(x => { const m = L.filter(y => y.stage === x.id); return `<details${x.id === l.stage ? ' open' : ''}><summary>${esc(x.title)} <span>${done(m)}/${m.length}</span></summary><ol>${m.map(y => `<li><a href="#lesson-${y.id}"${y.id === id ? ' aria-current="page"' : ''}>${tick(Store.lessonDone(y.id))}${esc(y.title)}</a></li>`).join('')}</ol></details>`; }).join('');
    const work = [...(l.qs || []).map(i => qrow(byId(Q, i))), ...(l.iqs || []).map(i => irow(byId(I, i)))].join(''), hasSql = l.body.some(b => b[0] === 'run' || b[0] === 'code');
    main.innerHTML = `<div class="course"><aside><details class="toc"${innerWidth > 1040 ? ' open' : ''}><summary>All lessons</summary><nav aria-label="Lessons">${toc}</nav></details></aside><article class="read">
    <p class="back"><a href="#learn">${esc(g.title)}</a>, lesson ${a.indexOf(l) + 1} of ${a.length}</p><h1>${esc(l.title)}</h1><p class="lead">${esc(l.goal)}. About ${l.mins} minutes.</p>${hasSql ? pickType() : ''}
    ${l.body.map((b, i) => (b[0] === 'quiz' && (l.body[i - 1] || [])[0] !== 'quiz' ? '<h2>Quick check</h2>' : '') + B[b[0]](b, i)).join('')}
    <div class="recap"><h2>Remember</h2><ul class="plain">${l.recap.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>
    ${work ? `<h2>Practise it</h2><div class="table"><ul class="list">${work}</ul></div>` : ''}
    <div class="acts end">${pv ? `<a class="btn line" href="#lesson-${pv.id}">Back</a>` : ''}<button class="btn" id="fin"></button>${Store.lessonDone(id) ? '<button class="btn text" id="undo">Mark as not done</button>' : ''}</div></article></div>`;
    const draw = () => $$('.snip').forEach(el => example(el, l, +el.dataset.i)); draw(); if (hasSql) wireType(draw);
    $$('.quiz').forEach(el => quiz(el, l.body[el.dataset.q]));
    $$('.try').forEach(el => { const [, ds, , hint, sql, ordered] = l.body[el.dataset.x]; workspace($('.wsx', el), { id: `${l.id}-${el.dataset.x}`, title: l.title, db: ds, sql, hint, traps: [], ordered: !!ordered }, { ex: true, key: `ex-${l.id}-${el.dataset.x}` }); });
    const me = $('.toc [aria-current]'), side = $('.course aside'); if (me && side.scrollHeight > side.clientHeight) side.scrollTop = me.offsetTop - side.clientHeight / 2;
    $('#fin').textContent = nx ? (Store.lessonDone(id) ? 'Next: ' : 'Done. Next: ') + nx.title : Store.lessonDone(id) ? 'All lessons' : 'Finish the course';
    $('#fin').onclick = () => { if (!Store.lessonDone(id)) flip('lessons', id, true); location.hash = nx ? '#lesson-' + nx.id : '#learn'; };
    if ($('#undo')) $('#undo').onclick = () => { flip('lessons', id, false); V.lesson(id); };
  },
  problems() {
    const f = V.f = V.f || { text: '', site: '', topic: '', level: '', state: '' }; let show = 40;
    const sel = (id, lab, opts) => `<label>${lab}<select id="f-${id}">${opts.map(([v, t]) => `<option value="${v}"${String(f[id]) === String(v) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
    main.innerHTML = `<section class="band top"><h1>Problems</h1><p class="lead">Solve ours here. The rest open on their own site, then you tick them off. Tap a star to save a problem for later.</p><p class="counts" id="tot" aria-live="polite"></p><div id="mx"></div></section>
    <section class="band sheet"><div class="filters"><label>Search<input id="f-text" type="search" value="${esc(f.text)}" placeholder="Title, topic or company"></label>${sel('site', 'Site', [['', 'All sites'], ['us', 'Sqlprep'], ...Object.entries(SITES).map(([k, x]) => [k, x.name])])}${sel('topic', 'Topic', [['', 'All topics'], ...Object.entries(TOPICS)])}${sel('level', 'Level', [['', 'All levels'], [1, 'Easy'], [2, 'Medium'], [3, 'Hard']])}${sel('state', 'Status', [['', 'All'], ['open', 'Not done'], ['done', 'Done'], ['star', 'Saved for later']])}</div><div class="over"><p class="foot" id="cnt" aria-live="polite"></p>${LEGEND}</div><div class="table">${THEAD}<ul class="list probs" id="ql"></ul></div><p class="mid"><button class="btn line" id="more" hidden>Show 40 more</button></p>
    <div class="three sites">${Object.values(SITES).map(x => `<div><h2 class="sm">${esc(x.name)}</h2><p>${esc(x.about)}</p><a href="${x.home}" target="_blank" rel="noopener">Open ${esc(x.name)}</a></div>`).join('')}</div><p class="foot">Sqlprep is not connected to these sites and cannot see your account there. Topics are our own labels.</p></section>`;
    const tot = () => { $('#tot').innerHTML = totals(); $('#mx').innerHTML = matrix(PROBS); };
    const draw = () => {
      const t = f.text.trim().toLowerCase(), a = PROBS.filter(p => (!f.site || p.site === f.site) && (!f.topic || p.topic === f.topic) && (!f.level || p.level === +f.level) && (!f.state || (f.state === 'star' ? starred(p) : isDone(p) === (f.state === 'done'))) && (!t || (p.title + ' ' + TOPICS[p.topic] + ' ' + (p.co || '') + ' ' + siteName(p.site) + ' ' + p.words).toLowerCase().includes(t))).sort((x, y) => x.level - y.level);
      $('#cnt').textContent = `${plural(a.length, 'problem')}, ${a.filter(isDone).length} done`;
      $('#ql').innerHTML = a.slice(0, show).map(prow).join('') || `<li class="none">${f.state === 'star' ? 'Nothing saved yet. Tap the star on a problem to keep it here.' : 'No problems match. Clear a filter to see more.'}</li>`;
      $('#more').hidden = a.length <= show;
    };
    $('.filters').addEventListener('input', e => { f[e.target.id.slice(2)] = e.target.value; show = 40; draw(); });
    $('#more').onclick = () => { show += 40; draw(); }; wire($('#ql'), tot); tot(); draw();
  },
  practice() { V.problems(); },
  q(id) {
    const q = byId(Q, id); if (!q) return V.none();
    const like = PROBS.filter(p => p.site !== 'us' && p.topic === q.topic).sort((a, b) => Math.abs(a.level - q.level) - Math.abs(b.level - q.level)).slice(0, 4);
    main.innerHTML = `<section class="band stageband"><p class="back"><a href="#problems">All problems</a></p><div class="win"><div class="side"><h1 class="sm">${esc(q.title)}</h1><p class="foot"><span class="lv${q.level}">${LV[q.level]}</span>, ${q.role.map(r => ROLE[r].toLowerCase()).join(' and ')}</p><p class="ask">${md(q.ask)}</p><p class="foot">Lesson: <a href="#lesson-${q.topic}">${esc(byId(L, q.topic).title)}</a><br>Data: <a href="#data-${q.db}">${esc(DATASETS[q.db].name)}</a></p><div class="schema">${schema(q.db, innerWidth > 860)}</div></div><div id="ws"></div></div></section>${like.length ? `<section class="band sheet"><h2>More on ${esc(TOPICS[q.topic].toLowerCase().replace('nulls', 'NULLs').replace('ctes', 'CTEs'))}, on other sites</h2><div class="table">${THEAD}<ul class="list probs" id="like">${like.map(prow).join('')}</ul></div></section>` : ''}`;
    workspace($('#ws'), q); if (like.length) wire($('#like'));
  },
  interview() {
    const kinds = [...new Set(I.map(q => q.kind))];
    main.innerHTML = `<section class="band top"><h1>Spoken questions</h1><p class="lead">Answer first, in your own words. Then tick what you covered and read a strong answer.</p></section><section class="band"><div class="masonry">${kinds.map(k => `<div><h2>${esc(k)}</h2><ul class="list">${I.filter(q => q.kind === k).map(q => `<li><a href="#say-${q.id}">${tick(S().said[q.id])}<span class="t">${esc(q.q)}</span></a></li>`).join('')}</ul></div>`).join('')}</div></section>`;
  },
  say(id) {
    const q = byId(I, id); if (!q) return V.none();
    const nx = I[(I.indexOf(q) + 1) % I.length];
    main.innerHTML = `<section class="band read"><p class="back"><a href="#interview">All spoken questions</a></p><h1 class="sm">${esc(q.q)}</h1><p class="foot">${esc(q.kind)}, ${q.role.map(r => ROLE[r].toLowerCase()).join(' and ')}</p><div id="sp"></div><p class="acts"><a class="btn line" href="#say-${nx.id}">Next question</a></p></section>`;
    spoken($('#sp'), q);
  },
  data(id) {
    if (!id) {
      main.innerHTML = `<section class="band top"><h1>Datasets</h1><p class="lead">Explore freely, or follow a project brief you can talk about in interviews.</p></section><section class="band"><div class="two">${Object.entries(DATASETS).map(([k, d]) => `<div class="ds"><h2>${esc(d.name)}</h2><p>${esc(d.about)}</p><p class="foot">${esc(d.size)}</p><a class="btn line" href="#data-${k}">Open</a></div>`).join('')}<div class="ds"><h2>Your own CSV</h2><p>Download any dataset from Kaggle, open the CSV here and query it. The file never leaves your device.</p><a class="btn line" href="#data-mine">Open a file</a></div></div></section>`; return;
    }
    if (id !== 'mine' && !DATASETS[id]) return V.none();
    const d = DATASETS[id], mine = id === 'mine';
    main.innerHTML = `<section class="band"><p class="back"><a href="#data">All datasets</a></p><h1 class="sm">${mine ? 'Your own CSV' : esc(d.name)}</h1><p class="lead">${mine ? 'Files are read in your browser and are not uploaded. They are gone when you close or reload the page.' : esc(d.about)}</p>${mine ? '<p><label class="btn" for="csv">Add CSV files</label><input id="csv" class="vh" type="file" accept=".csv,.tsv,.txt,text/csv" multiple></p><p class="note" id="csvn" aria-live="polite"></p>' : `<p class="foot">${esc(d.size)}. ${esc(d.span)}.</p>`}</section><section class="band stageband"><div class="win"><div class="side"><h2 class="sm">Tables</h2><div class="schema" id="sch"></div></div><div id="pg"><div class="edbox"></div><div class="acts"><button class="btn">Run</button></div><div class="note" aria-live="polite"></div><div class="out"></div></div></div></section>${mine || !d.real ? '' : `<section class="band"><div class="two"><div><h2>${esc(d.brief.title)}</h2><p>${esc(d.brief.goal)}</p><ol class="plain">${d.brief.steps.map(s => `<li>${md(s)}</li>`).join('')}</ol></div><div><h2>About this data</h2><p>${md(d.changes)}</p><p>${esc(d.credit)} <a href="${d.link}">Source</a>. Licence: <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p></div></div></section>`}`;
    const pg = $('#pg'), n = $('.note', pg), go = async () => { if (mine && !tablesOf('mine').length) { n.className = 'note info'; n.textContent = 'Add a CSV file first.'; return; } if (blank(ed.value)) { $('.out', pg).innerHTML = ''; return emptyMsg(n, pg); } try { const r = await Engine.run(id, ed.value, t => { n.className = 'note info'; n.textContent = t; }); n.className = 'note'; n.textContent = ''; $('.out', pg).innerHTML = grid(r, 200); } catch (e) { errorMsg(n, e, ed.value); $('.out', pg).innerHTML = ''; } };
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
    main.innerHTML = `<section class="band top"><h1>Your progress</h1><div class="figs"><p><b>${n}</b> of ${Q.length} SQL questions solved${help ? `, ${help} after seeing the answer` : ''}</p><p><b>${so.filter(x => x.ok).length}</b> of ${so.length || Q.length} business follow-ups right first time</p><p><b>${L.filter(l => Store.lessonDone(l.id)).length}</b> of ${L.length} lessons done</p><p><b>${Object.keys(s.said).length}</b> of ${I.length} spoken questions tried</p><p><b>${PROBS.filter(p => p.site !== 'us' && isDone(p)).length}</b> of ${PROBS.length - Q.length} ticked on other sites</p></div></section><section class="band">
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
const ROUND = 40 * 60000;
let mock = null, clock = null;
try { mock = JSON.parse(localStorage.getItem('sqlprep:mock')); } catch (e) { }
const keep = () => { try { mock ? localStorage.setItem('sqlprep:mock', JSON.stringify(mock)) : localStorage.removeItem('sqlprep:mock'); } catch (e) { } };
function mockView() {
  clearInterval(clock);
  if (!mock) {
    main.innerHTML = `<section class="band hero"><div class="ask2"><div><h1>Mock round</h1><p class="lead">Three SQL questions and two spoken ones, in 40 minutes. No hints until the end. Questions you have not solved come first.</p><p class="acts"><button class="btn" data-r="da">Start as data analyst</button><button class="btn line" data-r="ba">Start as business analyst</button></p></div><canvas class="mockart" id="glass" role="img" aria-label="An hourglass made of dots, with sand running through it"></canvas></div></section>`;
    hourglass($('#glass'));
    main.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
      const r = b.dataset.r, mix = a => a.map(x => [Math.random() + (S().solved[x.id] || S().said[x.id] ? 1 : 0), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]), pool = mix(Q.filter(q => q.role.includes(r)));
      const pick = l => pool.find(q => q.level === l), sq = r === 'ba' ? [pick(1), pool.filter(q => q.level === 2)[0], pool.filter(q => q.level === 2)[1]] : [1, 2, 3].map(pick), says = mix(I.filter(q => q.role.includes(r)));
      const first = says[0], second = says.find(x => x.kind !== first.kind);
      mock = { r, end: Date.now() + ROUND, i: 0, items: [sq[0], first, sq[1], sq[2], second].map(q => ({ id: q.id, t: q.sql ? 'q' : 'say', res: null })) };
      mock.items.forEach(x => x.t === 'q' && Store.draft('mock-' + x.id, '')); keep(); mockView();
    }); return;
  }
  if (mock.over || Date.now() > mock.end) return mockEnd();
  const it = mock.items[mock.i], q = it.t === 'q' ? byId(Q, it.id) : byId(I, it.id);
  if (!q) { mock = null; keep(); return mockView(); }
  main.innerHTML = `<section class="band stageband"><div class="mbar"><span>Question ${mock.i + 1} of ${mock.items.length}</span><span class="clock"><canvas id="sand" role="img" aria-label="Hourglass showing the time left"></canvas><b id="left" role="timer"></b></span><button class="btn text" id="stop">End round</button></div>${it.t === 'q' ? `<div class="win"><div class="side"><h1 class="sm">${esc(q.title)}</h1><p class="ask">${md(q.ask)}</p><div class="schema">${schema(q.db, innerWidth > 860)}</div></div><div id="ws"></div></div>` : `<div class="win solo"><div class="read"><h1 class="sm">${esc(q.q)}</h1><div id="ws"></div></div></div>`}<p class="acts">${mock.i ? '<button class="btn line" id="pv">Back</button>' : ''}<button class="btn" id="nx">${mock.i < mock.items.length - 1 ? 'Next question' : 'Finish round'}</button></p><div class="note" id="sure" aria-live="polite"></div></section>`;
  if (it.t === 'q') workspace($('#ws'), q, { mock: true, key: 'mock-' + q.id, onCheck: ok => { it.res = it.res === true || ok; keep(); } });
  else spoken($('#ws'), q, { mock: true, onScore: (n, of) => { it.res = [n, of]; keep(); } });
  hourglass($('#sand'), () => 1 - (mock ? mock.end - Date.now() : 0) / ROUND);
  const mv = d => { mock.i += d; keep(); mockView(); scrollTo(0, 0); };
  const finish = () => { // ending is final, so first say what would be left behind
    const end = () => { mock.over = 1; keep(); mockEnd(); scrollTo(0, 0); }, nums = f => mock.items.map((x, i) => f(x) ? i + 1 : 0).filter(Boolean), say = (a, one, many) => a.length ? `<p>${a.length > 1 ? `Questions ${a.slice(0, -1).join(', ')} and ${a[a.length - 1]} ${many}` : `Question ${a[0]} ${one}`}.</p>` : '';
    const wrote = x => x.t === 'q' && !blank(Store.draft('mock-' + x.id) || ''), open = nums(x => x.res === null && !wrote(x)), loose = nums(x => x.res === null && wrote(x));
    if (!open.length && !loose.length) return end();
    message($('#sure'), 'warn', 'End the round now?', `${say(loose, 'has SQL that you did not check, so it will not count', 'have SQL that you did not check, so they will not count')}${say(open, 'has no answer yet', 'have no answer yet')}<p class="acts"><button class="btn" id="stay">Keep going</button><button class="btn line" id="sureend">End round</button></p>`);
    $('#stay').onclick = () => { $('#sure').className = 'note'; $('#sure').innerHTML = ''; }; $('#sureend').onclick = end;
    $('#sure').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); $('#stay').focus({ preventScroll: true });
  };
  $('#nx').onclick = () => { if (mock.i < mock.items.length - 1) mv(1); else finish(); };
  if ($('#pv')) $('#pv').onclick = () => mv(-1);
  $('#stop').onclick = () => finish();
  const tickr = () => { const s = Math.max(0, Math.round((mock.end - Date.now()) / 1000)); const el = $('#left'); if (!el) return clearInterval(clock); el.innerHTML = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}<i> left</i>`; el.classList.toggle('low', s <= 300); if (!s) { mock.over = 1; keep(); mockEnd(); } };
  tickr(); clock = setInterval(tickr, 1000);
}
function mockEnd() {
  clearInterval(clock);
  const its = mock.items.map(x => ({ ...x, q: byId(x.t === 'q' ? Q : I, x.id), sql: x.t === 'q' ? Store.draft('mock-' + x.id) || '' : '' })).filter(x => x.q), sq = its.filter(x => x.t === 'q'), sp = its.filter(x => x.t !== 'q');
  const ok = sq.filter(x => x.res === true).length, said = sp.filter(x => x.res).length;
  const row = x => {
    const [k, text] = x.t !== 'q' ? (x.res ? [x.res[0] / x.res[1] >= .6 ? 'on' : 'tried', `${x.res[0]} of ${x.res[1]} points covered`] : ['skip', 'Skipped']) : x.res === true ? ['on', 'Right'] : x.res === false ? ['no', 'Wrong'] : blank(x.sql) ? ['skip', 'Skipped'] : ['skip', 'Not checked'];
    return `<li><a href="#${x.t}-${x.id}">${mark(k, text)}<span class="t">${esc(x.q.title || x.q.q)}</span><span class="m">${text}</span></a></li>`;
  };
  const wrote = sq.filter(x => !blank(x.sql));
  main.innerHTML = `<section class="band read result"><h1>Your mock round result</h1><p class="lead">${ok === sq.length ? 'Every SQL question was right.' : its.some(x => x.res !== null) || wrote.length ? 'See what went well and what to practise next.' : 'You ended this round without answering, so there is nothing to score yet.'} Open a question to see its answer and the usual mistakes.</p>
  <h2>SQL questions <span>${ok} of ${sq.length} right</span></h2><ul class="list">${sq.map(row).join('')}</ul>
  <h2>Spoken questions <span>${said} of ${sp.length} answered</span></h2><p class="foot">You score these yourself, so they are not part of the SQL score.</p><ul class="list">${sp.map(row).join('')}</ul>
  ${wrote.length ? `<h2>Your SQL from this round</h2>${wrote.map(x => `<details><summary>${esc(x.q.title)}</summary><pre class="sol scroll">${paint(x.sql).trimEnd()}</pre></details>`).join('')}` : ''}<p class="acts"><button class="btn" id="again">Start a new round</button></p></section>`;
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
  const name = { '': 'home' }[a] || a; const known = ['home', 'learn', 'path', 'lesson', 'practice', 'q', 'interview', 'say', 'data', 'mock', 'progress', 'problems', 'types', 'test'];
  (known.includes(name) ? V[name] : V.none)(b);
  const sec = { lesson: 'learn', path: 'learn', types: 'learn', test: 'learn', q: 'problems', practice: 'problems', say: 'interview' }[name] || name;
  $$('header nav a').forEach(x => x.hash === '#' + sec ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
}
/* light or dark: follows the device until the person picks one */
const root = document.documentElement, sysDark = matchMedia('(prefers-color-scheme: dark)'), isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : sysDark.matches;
const theme = () => { const d = isDark(), b = $('#th'); b.setAttribute('aria-label', d ? 'Use light mode' : 'Use dark mode'); b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">${d ? '<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>' : '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" stroke-linejoin="round"/>'}</svg>`; repaint(); };
$('#th').onclick = () => { const t = isDark() ? 'light' : 'dark'; root.dataset.theme = t; try { localStorage.setItem('sqlprep:theme', t); } catch (e) { } };
sysDark.addEventListener('change', theme); new MutationObserver(theme).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); theme();
addEventListener('hashchange', () => { route(); scrollTo(0, 0); const h = $('main h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } });
const begin = d => { if (d && d.drafts) Store.drafts = { ...d.drafts, ...Store.drafts }; badge(); route(); };
const hot = window.claude && claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ drafts: Store.drafts }));
if (hot && hot.ready) hot.ready(begin); else begin(hot && hot.data);
}
