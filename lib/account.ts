import type { SupabaseClient, User } from '@supabase/supabase-js';
import { useSyncExternalStore } from 'react';
import { connect, disconnect, flush, type Remote } from '@/lib/progress';
import { BASE_PATH, paths } from '@/lib/site';

/* Login with Supabase. It stays off until the two keys in .env.example are filled in.
   The table and its access rules are in supabase/progress.sql. */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export type LoginMethod = 'google' | 'github' | 'email';
export const loginMethods = (process.env.NEXT_PUBLIC_LOGIN_METHODS || 'google')
  .split(',')
  .map((m) => m.trim()) as LoginMethod[];
export const loginOn = !!(url && key);

type Account = { user: User | null; error: string };
const GUEST: Account = { user: null, error: '' };
let account = GUEST;
const listeners = new Set<() => void>();
const set = (next: Partial<Account>) => {
  account = { ...account, ...next };
  listeners.forEach((f) => f());
};
export const useAccount = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => void listeners.delete(f);
    },
    () => account,
    () => GUEST,
  );

let client: Promise<SupabaseClient> | null = null;
const supabase = () =>
  (client ??= import('@supabase/supabase-js').then(({ createClient }) =>
    // "implicit" lets an email link work in another browser than the one that asked for it
    createClient(url!, key!, { auth: { flowType: 'implicit' } }),
  ));

const saveTo = (sb: SupabaseClient, user: User): Remote => ({
  async load() {
    const { data, error } = await sb.from('progress').select('data').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    return data?.data;
  },
  async save(data) {
    const { error } = await sb
      .from('progress')
      .upsert({ user_id: user.id, data, updated_at: new Date().toISOString() });
    if (error) throw error;
  },
});

let started = false;
/** Picks up an earlier login, or the one that Google or an email link just sent back. Runs once, from the header. */
export async function startLogin() {
  if (!loginOn || started) return;
  started = true;
  const back = new URLSearchParams(location.hash.slice(1));
  const failed = back.get('error_description');
  if (failed) {
    set({ error: failed });
    history.replaceState(history.state, '', location.pathname);
  }
  try {
    const sb = await supabase();
    const { data } = await sb.auth.getSession();
    const user = data.session?.user ?? null;
    if (back.has('access_token')) history.replaceState(history.state, '', location.pathname);
    if (!user) return;
    set({ user });
    await connect(saveTo(sb, user));
  } catch {
    set({ error: 'Login could not be reached. You can keep going as a guest.' });
  }
}

const returnTo = () => location.origin + BASE_PATH + paths.progress;
export async function signInWith(provider: 'google' | 'github') {
  const { error } = await (await supabase()).auth.signInWithOAuth({ provider, options: { redirectTo: returnTo() } });
  if (error) throw error;
}
export async function emailLink(email: string) {
  const { error } = await (await supabase()).auth.signInWithOtp({ email, options: { emailRedirectTo: returnTo() } });
  if (error) throw error;
}
/** False when the latest progress could not be saved first. The person then stays signed in. */
export async function signOut() {
  if (!(await flush())) return false;
  await (await supabase()).auth.signOut({ scope: 'local' });
  set(GUEST);
  disconnect();
  return true;
}
