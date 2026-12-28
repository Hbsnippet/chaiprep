/* Runs SQLite away from the page, so that a slow query cannot freeze it and can be stopped.
   lib/engine.ts starts this worker and talks to it. sql-wasm.js, sql-wasm.wasm and sql-asm.js are copied here from the sql.js package. */

function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  const first = text.slice(0, text.search(/\r?\n|$/)), count = d => first.split(d).length;
  const sep = [',', ';', '\t'].sort((a, b) => count(b) - count(a))[0];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && cell === '') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = [];
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const id = n => '"' + n.replace(/"/g, '""') + '"';
function cleanNames(h) {
  const seen = {};
  return h.map((x, i) => {
    let n = x.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '') || 'col_' + (i + 1);
    if (/^\d/.test(n)) n = 'c_' + n;
    while (seen[n]) n += '_2';
    seen[n] = 1; return n;
  });
}
class SqlCore {
  constructor(SQL) { this.SQL = SQL; this.db = new SQL.Database(); }
  load(name, text, clean) {
    const rows = parseCSV(text), width = rows[0].length;
    const head = clean ? cleanNames(rows[0]) : rows[0], body = rows.slice(1);
    const types = head.map((_, i) => {
      let int = true, real = true, any = false;
      for (const r of body) {
        const v = r[i]; if (v === '' || v === undefined) continue; any = true;
        if (!/^-?(0|[1-9]\d{0,14})$/.test(v)) int = false;
        if (!/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(v) || /^-?0\d/.test(v)) { real = false; break; }
      }
      return !any || !real ? 'TEXT' : int ? 'INTEGER' : 'REAL';
    });
    const db = this.db;
    db.run('PRAGMA query_only=OFF');
    db.run('DROP TABLE IF EXISTS ' + id(name));
    db.run(`CREATE TABLE ${id(name)}(${head.map((h, i) => id(h) + ' ' + types[i]).join(',')})`);
    db.run('BEGIN');
    const st = db.prepare(`INSERT INTO ${id(name)} VALUES(${Array(width).fill('?').join(',')})`);
    for (const r of body) st.run(head.map((_, i) => { const v = r[i]; return v === '' || v === undefined ? null : types[i] === 'TEXT' ? v : Number(v); }));
    st.free(); db.run('COMMIT'); db.run('PRAGMA query_only=ON');
    return { cols: head, types, rows: body.length };
  }
  run(sql) {
    const out = this.each(this.db, sql);
    if (!out) throw new Error('Nothing to show. Start your query with SELECT or WITH.');
    return out;
  }
  /* A fresh practice copy of the company tables for each run, so that lessons can change data. */
  lab(sql) {
    const db = new this.SQL.Database();
    try {
      db.run('CREATE TABLE departments (department_id INTEGER PRIMARY KEY, department_name VARCHAR(50), city VARCHAR(50));'
        + 'CREATE TABLE employees (employee_id INTEGER PRIMARY KEY, name VARCHAR(50), department_id INTEGER, manager_id INTEGER, salary INTEGER, hire_date DATE);');
      for (const t of ['departments', 'employees']) for (const r of this.db.exec('SELECT * FROM ' + t)[0].values) db.run(`INSERT INTO ${t} VALUES(${r.map(() => '?').join(',')})`, r);
      db.run('PRAGMA foreign_keys=ON');
      return this.each(db, sql) || { cols: ['result'], rows: [['It ran. Add a SELECT at the end to see the table.']], ms: 0 };
    } finally { db.close(); }
  }
  each(db, sql) {
    if (/query_only|attach\s/i.test(sql)) throw new Error('That command is turned off here.');
    let out = null; const t = Date.now(), MAX = 20000;
    for (const st of db.iterateStatements(sql)) {
      const cols = st.getColumnNames(), rows = []; let more = false;
      while (st.step()) { if (rows.length >= MAX) { more = true; break; } if (cols.length) rows.push(st.get()); }
      if (cols.length) out = { cols, rows, more };
    }
    if (out) out.ms = Date.now() - t;
    return out;
  }
}

let ready;
async function boot() {
  importScripts('sql-wasm.js');
  try {
    return new SqlCore(await initSqlJs({ locateFile: (file) => new URL(file, self.location.href).href }));
  } catch {
    // browsers with WebAssembly turned off: the same database in plain JavaScript, several times slower
    importScripts('sql-asm.js');
    const core = new SqlCore(await initSqlJs());
    core.slow = true;
    return core;
  }
}

onmessage = async ({ data: m }) => {
  try {
    const core = await (ready = ready || boot());
    const jobs = {
      ping: () => ({ slow: !!core.slow }),
      load: () => core.load(m.name, m.text, m.clean),
      run: () => core.run(m.sql),
      lab: () => core.lab(m.sql),
    };
    postMessage({ id: m.id, ok: jobs[m.op]() });
  } catch (e) {
    postMessage({ id: m.id, err: String((e && e.message) || e) });
  }
};
