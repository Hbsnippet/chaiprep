'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { Note } from '@/components/message';
import { emailLink, loginMethods, loginOn, signInWith, signOut, useAccount } from '@/lib/account';
import { clearProgress, exportCode, importCode, useSaveStatus } from '@/lib/progress';

const errorText = (e: unknown, fallback: string) => (e instanceof Error && e.message) || fallback;

/** Login, moving progress by code, and starting over. */
export function Account() {
  const status = useSaveStatus();
  const { user, error } = useAccount();
  return (
    <div>
      <h2>Where it is saved</h2>
      <p>
        {status === 'connecting' && 'Connecting to your account.'}
        {status === 'account' &&
          `You are signed in${user?.email ? ' as ' + user.email : ''}. Progress is saved to your account and on this device.`}
        {status === 'failed' && 'You are signed in, but your account is not answering.'}
        {status === 'guest' && 'You are a guest. Progress is saved in this browser only.'}
      </p>
      {error && <Note kind="bad">{error}</Note>}
      {status === 'failed' && (
        <Note kind="bad">
          Your account could not be reached or does not allow saving here. Progress is still kept in this browser.
        </Note>
      )}
      {user ? (
        <SignOut />
      ) : loginOn ? (
        <SignIn />
      ) : (
        <p className="foot">Sign-in is not available here yet. Use the code below to change devices.</p>
      )}
      <MoveByCode />
      <StartOver signedIn={!!user} />
    </div>
  );
}

function SignOut() {
  const [note, setNote] = useState('');
  const go = async () => {
    try {
      if (await signOut()) return;
    } catch {}
    setNote(
      'Your latest progress is not saved to your account yet, so you are still signed in. Check your connection and try again.',
    );
  };
  return (
    <>
      <button type="button" className="btn line" onClick={go}>
        Sign out
      </button>
      <div aria-live="polite">{note && <Note kind="bad">{note}</Note>}</div>
    </>
  );
}

function SignIn() {
  const [note, setNote] = useState<ReactNode>(null);
  const withSite = async (provider: 'google' | 'github') => {
    try {
      await signInWith(provider);
    } catch (e) {
      setNote(<Note kind="bad">{errorText(e, 'Sign-in did not start. Try again.')}</Note>);
    }
  };
  const byEmail = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const address = String(new FormData(e.currentTarget).get('email')).trim();
    try {
      await emailLink(address);
      setNote(<Note kind="good">We sent a link to {address}. Open it on this device to sign in.</Note>);
    } catch (x) {
      setNote(<Note kind="bad">{errorText(x, 'The email was not sent. Try again.')}</Note>);
    }
  };
  return (
    <>
      <p>Sign in to keep your progress on every device.</p>
      <p className="acts">
        {loginMethods.includes('google') && (
          <button type="button" className="btn" onClick={() => withSite('google')}>
            Continue with Google
          </button>
        )}
        {loginMethods.includes('github') && (
          <button type="button" className="btn" onClick={() => withSite('github')}>
            Continue with GitHub
          </button>
        )}
      </p>
      {loginMethods.includes('email') && (
        <form onSubmit={byEmail}>
          <label>
            Or get a sign-in link by email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <p className="acts">
            <button className="btn line">Email me a link</button>
          </p>
        </form>
      )}
      <p className="foot">We store your email address and your progress, and nothing else.</p>
      <div aria-live="polite">{note}</div>
    </>
  );
}

function MoveByCode() {
  const [note, setNote] = useState<ReactNode>(null);
  const [shown, setShown] = useState(''); // the code itself, when the browser does not allow copying
  const [pasted, setPasted] = useState('');
  const copy = async () => {
    const code = exportCode();
    try {
      await navigator.clipboard.writeText(code);
      setNote(<Note kind="good">Copied.</Note>);
    } catch {
      setShown(code);
      setNote(<Note>Select the code above and copy it.</Note>);
    }
  };
  const load = () => {
    try {
      importCode(pasted);
      setPasted('');
      setNote(<Note kind="good">Your progress was added.</Note>);
    } catch {
      setNote(<Note kind="bad">That code is not complete. Copy it again from the other device.</Note>);
    }
  };
  return (
    <>
      <h2>Move to another device</h2>
      <p>Copy this code and paste it on the other device.</p>
      <p className="acts">
        <button type="button" className="btn line" onClick={copy}>
          Copy my progress code
        </button>
      </p>
      {shown && (
        <textarea
          className="ans"
          rows={2}
          readOnly
          value={shown}
          onFocus={(e) => e.target.select()}
          aria-label="Your progress code"
        />
      )}
      <label>
        Paste a progress code
        <input value={pasted} autoComplete="off" onChange={(e) => setPasted(e.target.value)} />
      </label>
      <p className="acts">
        <button type="button" className="btn line" onClick={load}>
          Add this progress
        </button>
      </p>
      <div aria-live="polite">{note}</div>
    </>
  );
}

function StartOver({ signedIn }: { signedIn: boolean }) {
  return (
    <details>
      <summary>Start over</summary>
      <p>
        This clears solved questions, lessons and saved SQL{signedIn && ', in your account too'}. It cannot be undone.
      </p>
      <button type="button" className="btn line" onClick={clearProgress}>
        Clear my progress
      </button>
    </details>
  );
}
