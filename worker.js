/* Runs queries off the main thread so a slow one can be stopped. */
let ready;
async function boot() {
  importScripts('dbcore.js');
  try { importScripts('sql-wasm-inline.js'); return new SqlCore(await initSqlJs()); }
  catch (e) { importScripts('sql-asm.js'); const c = new SqlCore(await initSqlJs()); c.slow = true; return c; }
}
onmessage = async ({ data: m }) => {
  try {
    const core = await (ready = ready || boot());
    postMessage({ id: m.id, ok: m.op === 'load' ? core.load(m.name, m.text, m.clean) : m.op === 'run' ? core.run(m.sql) : m.op === 'lab' ? core.lab(m.sql) : { slow: !!core.slow } });
  } catch (e) { postMessage({ id: m.id, err: String(e && e.message || e) }); }
};
