/* Site login through Supabase. Does nothing until config.js is filled in. */
window.SiteLogin = (function () {
  const c = window.SQLPREP_LOGIN || {};
  if (!c.url || !c.key) return null;
  const home = location.origin + location.pathname;
  let sb, user = null, error = '';
  const back = new URLSearchParams(location.hash.slice(1));
  if (back.get('error_description')) { error = back.get('error_description'); history.replaceState(null, '', home + '#progress'); }
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const adapter = {
    async load() { const { data, error } = await sb.from('progress').select('data').eq('user_id', user.id).maybeSingle(); if (error) throw error; return data && data.data; },
    async save(d) { const { error } = await sb.from('progress').upsert({ user_id: user.id, data: d, updated_at: new Date().toISOString() }); if (error) throw error; }
  };
  const ready = (async () => {
    try {
      const returning = back.has('access_token');
      await script('supabase.js');
      sb = supabase.createClient(c.url, c.key, { auth: { flowType: 'implicit' } });
      const { data } = await sb.auth.getSession(); user = data.session && data.session.user;
      if (returning) { history.replaceState(null, '', home + '#progress'); dispatchEvent(new Event('hashchange')); }
      return true;
    } catch (e) { error = 'Login could not be reached. You can keep going as a guest.'; return false; }
  })();
  return {
    ready, adapter, methods: c.methods || [], get user() { return user; }, get error() { return error; },
    async social(provider) { const { error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo: home } }); if (error) throw error; },
    async email(address) { const { error } = await sb.auth.signInWithOtp({ email: address, options: { emailRedirectTo: home } }); if (error) throw error; },
    async out() { await sb.auth.signOut({ scope: 'local' }); user = null; },
    async forget() { const { error } = await sb.from('progress').delete().eq('user_id', user.id); if (error) throw error; }
  };
})();
