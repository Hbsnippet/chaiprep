/* Progress. Guests keep it in this browser. When the host offers accounts, the same data is also saved there.
   Store.connect takes any object with load() and save(data). login.js supplies one for the site's own login. */
window.Store = (function () {
  const KEY = 'sqlprep:v1', D = 'sqlprep:drafts', M = 'sqlprep:mode';
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const empty = () => ({ solved: {}, so: {}, seen: {}, lessons: {}, said: {}, tries: {}, ext: {}, star: {}, ex: {}, reset: 0 });
  let s = null, drafts = get(D, {}), remote = null, status = 'guest', subs = [], timer, saving = false, again = false;
  const loadLocal = () => { s = tidy(get(KEY, {})); };
  const tell = () => subs.forEach(f => f());
  /* lessons are {at, on} so that undoing one survives a merge; older saves hold a plain time */
  const tidy = d => { d = { ...empty(), ...d }; d.lessons = Object.fromEntries(Object.entries(d.lessons).map(([k, v]) => [k, typeof v === 'number' ? { at: v, on: 1 } : v])); return d; };
  function merge(a, b) {
    a = tidy(a); b = tidy(b);
    if (a.reset !== b.reset) return a.reset > b.reset ? a : b;
    const o = empty(); o.reset = a.reset;
    for (const k of ['solved', 'so', 'seen', 'lessons', 'said', 'tries', 'ext', 'star', 'ex']) {
      const x = a[k] || {}, y = b[k] || {};
      for (const i of new Set([...Object.keys(x), ...Object.keys(y)])) {
        const p = x[i], q = y[i];
        o[k][i] = p === undefined ? q : q === undefined ? p : typeof p === 'number' ? (k === 'tries' ? Math.max(p, q) : Math.min(p, q)) : (p.at >= q.at ? p : q);
      }
    }
    return o;
  }
  loadLocal();
  async function push() {
    if (!remote) return; if (saving) { again = true; return; }
    saving = true;
    try { const r = remote; s = merge(s, await r.load() || {}); put(KEY, s); await r.save(JSON.parse(JSON.stringify(s))); if (remote) status = 'account'; } catch (e) { if (remote) status = 'failed'; }
    saving = false; tell(); if (again) { again = false; push(); }
  }
  function save() { put(KEY, s); clearTimeout(timer); timer = setTimeout(push, 800); tell(); }
  async function connect(r) {
    remote = r; status = 'connecting'; put(M, 'account'); tell(); await push();
  }
  return {
    get s() { return s; }, get status() { return status; }, get wasAccount() { return get(M, '') === 'account'; },
    on: f => subs.push(f), save, connect,
    lessonDone: id => { const l = s.lessons[id]; return !!(l && l.on); },
    /* saves what is pending. True when the account has everything */
    async flush() { clearTimeout(timer); while (saving) await new Promise(r => setTimeout(r, 100)); await push(); return status === 'account'; },
    leave(clear) { remote = null; clearTimeout(timer); status = 'guest'; put(M, 'guest'); if (clear) { s = empty(); drafts = {}; put(KEY, s); put(D, drafts); } tell(); },
    mark(k, id, v) { s[k][id] = v; save(); },
    reset() { s = empty(); s.reset = Date.now(); drafts = {}; put(D, drafts); save(); },
    draft: (id, v) => v === undefined ? drafts[id] : (drafts[id] = v, put(D, drafts)),
    get drafts() { return drafts; }, set drafts(v) { drafts = v || {}; },
    code: () => btoa(unescape(encodeURIComponent(JSON.stringify(s)))),
    load(code) { const d = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (!d || typeof d.solved !== 'object') throw 0; d.reset = s.reset; s = merge(s, d); save(); }
  };
})();
/* Claude account, available when the page is opened on claude.ai by a signed-in viewer who may save. */
window.claudeAccount = (async () => {
  try {
    if (!window.claude || !claude.use) return null;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = db && user && await user.id(); if (!id) return null;
    const doc = db.doc('data/users/' + id + '/progress');
    return { async load() { const x = await doc.get(); if (!x.exists) { if (x.metadata && x.metadata.fromCache) throw new Error('offline'); return null; } return JSON.parse(x.data().json); }, save: d => doc.set({ json: JSON.stringify(d) }) };
  } catch (e) { return null; }
})();
