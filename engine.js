/* Page side of the SQL engine: loads tables on demand, runs queries with a time limit, compares answers. */
window.Engine = (function () {
  let LIMIT = 10000, w = null, n = 0, wait = {}, local = null, loaded = {}, texts = {};
  function script(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + src)); document.head.append(s); }); }
  async function bootLocal() {
    await script('dbcore.js');
    try { await script('sql-wasm-inline.js'); return new SqlCore(await initSqlJs()); }
    catch (e) { await script('sql-asm.js'); return new SqlCore(await initSqlJs()); }
  }
  function kill(msg) { if (w) w.terminate(); w = null; loaded = {}; const p = wait; wait = {}; Object.values(p).forEach(x => x.no(new Error(msg))); }
  function send(m, ms) {
    return new Promise((ok, no) => {
      if (!w) {
        w = new Worker('worker.js');
        w.onmessage = ({ data }) => { const p = wait[data.id]; if (!p) return; delete wait[data.id]; clearTimeout(p.t); 'err' in data ? p.no(new Error(data.err)) : p.ok(data.ok); };
        w.onerror = e => { e.preventDefault && e.preventDefault(); kill('worker failed'); };
      }
      const id = ++n;
      wait[id] = { ok, no, t: ms && setTimeout(() => kill(`This query ran for more than ${LIMIT / 1000} seconds, so it was stopped. Look for a join with no ON condition, or a recursive query that never ends.`), ms) };
      w.postMessage({ ...m, id });
    });
  }
  let mode = null;
  function start() {
    return mode = mode || (async () => {
      try { const hi = await Promise.race([send({ op: 'ping' }), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 15000))]); if (hi.slow) LIMIT = 40000; /* the fallback engine for browsers without WebAssembly */ return 'worker'; }
      catch (e) { kill('restart'); local = local || await bootLocal(); return 'page'; }
    })();
  }
  async function call(m, ms) {
    if (await start() === 'worker') return send(m, ms);
    await new Promise(r => setTimeout(r));
    return m.op === 'load' ? local.load(m.name, m.text, m.clean) : local[m.op](m.sql);
  }
  async function text(file, tell) {
    if (texts[file]) return texts[file];
    const r = await fetch('data/' + file); if (!r.ok) throw new Error('Could not load the data. Check your connection and try again.');
    let out = '';
    if (r.body && r.body.getReader) {
      const rd = r.body.getReader(), dec = new TextDecoder(); let got = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; got += value.length; out += dec.decode(value, { stream: true }); tell && tell(`Loading data, ${Math.round(got / 1024)} KB`); }
    } else out = await r.text();
    return texts[file] = out;
  }
  const busy = {};
  async function need(ds, tell) {
    if (ds === 'mine') { for (const [k, v] of Object.entries(mine)) if (!loaded[k]) { loaded[k] = 1; await call({ op: 'load', name: k, text: v.text, clean: true }); } return; }
    if (busy[ds]) return busy[ds];
    const job = (async () => { for (const [name, t] of Object.entries(DATASETS[ds].tables)) if (!loaded[name]) { const csv = await text(t.file, tell); tell && tell('Preparing tables'); await call({ op: 'load', name, text: csv }); loaded[name] = 1; } })();
    busy[ds] = job; try { await job; } finally { delete busy[ds]; }
  }
  const mine = {};
  async function addCSV(name, csv) { const info = await call({ op: 'load', name, text: csv, clean: true }); mine[name] = { text: csv, info }; loaded[name] = 1; return info; }
  async function run(ds, sql, tell) { const lab = ds === 'lab'; await need(lab ? 'company' : ds, tell); return call({ op: lab ? 'lab' : 'run', sql }, LIMIT); }

  /* ---- comparing answers ---- */
  const cell = v => v === null ? '\u0000' : typeof v === 'number' ? (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(4)) : String(v).trim();
  const near = (a, b) => a === b || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= 0.011) || cell(a) === cell(b);
  const cmp = (a, b) => { for (let i = 0; i < a.length; i++) { const x = a[i], y = b[i]; if (near(x, y)) continue; if (typeof x === 'number' && typeof y === 'number') return x - y; return cell(x) < cell(y) ? -1 : 1; } return 0; };
  const eqRows = (A, B) => A.length === B.length && A.every((r, i) => r.length === B[i].length && r.every((v, j) => near(v, B[i][j])));
  const same = (A, B, ordered) => ordered ? eqRows(A, B) : eqRows([...A].sort(cmp), [...B].sort(cmp));
  const loose = r => r.map(cell).sort().join('\u0001');
  function diagnose(u, ref, ordered) {
    const a = u.rows, b = ref.rows;
    if (u.cols.length !== ref.cols.length) return `You returned ${u.cols.length} column${u.cols.length > 1 ? 's' : ''}. The question asks for ${ref.cols.length}: ${ref.cols.join(', ')}.`;
    if (!a.length) return 'Your query ran but returned no rows. Take out one condition at a time to see which one removes everything.';
    if (a.length === b.length && a.map(loose).sort().join() === b.map(loose).sort().join() && !same(a, b, false)) return `The values are right but the columns are in a different order. Expected: ${ref.cols.join(', ')}.`;
    if (ordered && same(a, b, false)) return 'You have the right rows in the wrong order. Check your ORDER BY.';
    if (a.length !== b.length) return `You returned ${a.length.toLocaleString()} row${a.length > 1 ? 's' : ''}. The answer has ${b.length.toLocaleString()}. ${a.length > b.length ? 'Look for a missing filter, a missing GROUP BY or a join that repeats rows.' : 'Look for a filter that is too strict, or a join that drops unmatched rows.'}`;
    const A = ordered ? a : [...a].sort(cmp), B = ordered ? b : [...b].sort(cmp), bad = ref.cols.filter((_, j) => A.some((r, i) => !near(r[j], B[i][j])));
    return `The number of rows is right, but values differ in: ${bad.join(', ')}. Check the calculation, the rounding and which rows go into it.`;
  }
  async function check(q, sql, tell) {
    const u = await run(q.db, sql, tell), ref = await run(q.db, q.sql);
    if (same(u.rows, ref.rows, q.ordered) && u.cols.length === ref.cols.length) return { ok: true, res: u };
    for (const t of q.traps) { if (t.when && !t.when.test(sql)) continue; try { const r = await run(q.db, t.sql); if (r.cols.length === u.cols.length && same(u.rows, r.rows, q.ordered)) return { ok: false, res: u, why: t.why, trap: true, ref }; } catch (e) { } }
    return { ok: false, res: u, why: diagnose(u, ref, q.ordered), ref };
  }
  return { run, check, need, addCSV, mine, same, start };
})();
