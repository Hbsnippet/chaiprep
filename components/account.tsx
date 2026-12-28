'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { Message } from '@/components/message';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { emailLink, loginMethods, loginOn, signInWith, signOut, useAccount } from '@/lib/account';
import { clearProgress, exportCode, importCode, useSaveStatus } from '@/lib/progress';

const errorText = (e: unknown, fallback: string) => (e instanceof Error && e.message) || fallback;

/** Login, moving progress by code, and starting over. */
export function Account() {
  const status = useSaveStatus();
  const { user, error } = useAccount();
  return (
    <div className="space-y-4">
      <h2 className="text-xl">Where it is saved</h2>
      <p>
        {status === 'connecting' && 'Connecting to your account.'}
        {status === 'account' &&
          `You are signed in${user?.email ? ' as ' + user.email : ''}. Progress is saved to your account and on this device.`}
        {status === 'failed' && 'You are signed in, but your account is not answering.'}
        {status === 'guest' && 'You are a guest. Progress is saved in this browser only.'}
      </p>
      {error && <Message kind="bad">{error}</Message>}
      {status === 'failed' && (
        <Message kind="bad">
          Your account could not be reached or does not allow saving here. Progress is still kept in this browser.
        </Message>
      )}
      {user ? (
        <SignOut />
      ) : loginOn ? (
        <SignIn />
      ) : (
        <p className="text-sm text-muted-foreground">
          Sign-in is not available here yet. Use the code below to change devices.
        </p>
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
      <Button variant="outline" onClick={go}>
        Sign out
      </Button>
      <div aria-live="polite">{note && <Message kind="bad">{note}</Message>}</div>
    </>
  );
}

function SignIn() {
  const [note, setNote] = useState<ReactNode>(null);
  const withSite = async (provider: 'google' | 'github') => {
    try {
      await signInWith(provider);
    } catch (e) {
      setNote(<Message kind="bad">{errorText(e, 'Sign-in did not start. Try again.')}</Message>);
    }
  };
  const byEmail = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const address = String(new FormData(e.currentTarget).get('email')).trim();
    try {
      await emailLink(address);
      setNote(<Message kind="good">We sent a link to {address}. Open it on this device to sign in.</Message>);
    } catch (x) {
      setNote(<Message kind="bad">{errorText(x, 'The email was not sent. Try again.')}</Message>);
    }
  };
  return (
    <>
      <p>Sign in to keep your progress on every device.</p>
      <div className="flex flex-wrap gap-2">
        {loginMethods.includes('google') && <Button onClick={() => withSite('google')}>Continue with Google</Button>}
        {loginMethods.includes('github') && <Button onClick={() => withSite('github')}>Continue with GitHub</Button>}
      </div>
      {loginMethods.includes('email') && (
        <form onSubmit={byEmail} className="space-y-3">
          <label className="block space-y-2">
            <span>Or get a sign-in link by email</span>
            <Input name="email" type="email" autoComplete="email" required />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline">Email me a link</Button>
          </div>
        </form>
      )}
      <p className="text-sm text-muted-foreground">We store your email address and your progress, and nothing else.</p>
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
      setNote(<Message kind="good">Copied.</Message>);
    } catch {
      setShown(code);
      setNote(<Message>Select the code above and copy it.</Message>);
    }
  };
  const load = () => {
    try {
      importCode(pasted);
      setPasted('');
      setNote(<Message kind="good">Your progress was added.</Message>);
    } catch {
      setNote(<Message kind="bad">That code is not complete. Copy it again from the other device.</Message>);
    }
  };
  return (
    <>
      <h2 className="pt-6 text-xl">Move to another device</h2>
      <p>Copy this code and paste it on the other device.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={copy}>
          Copy my progress code
        </Button>
      </div>
      {shown && <Textarea readOnly value={shown} onFocus={(e) => e.target.select()} aria-label="Your progress code" />}
      <label className="block space-y-2">
        <span>Paste a progress code</span>
        <Input value={pasted} autoComplete="off" onChange={(e) => setPasted(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={load}>
          Add this progress
        </Button>
      </div>
      <div aria-live="polite">{note}</div>
    </>
  );
}

function StartOver({ signedIn }: { signedIn: boolean }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className="-ml-4 text-bad hover:text-bad">
          Clear my progress
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Clear all your progress?</AlertDialogTitle>
          <AlertDialogDescription>
            This clears solved questions, lessons and saved SQL{signedIn && ', in your account too'}. It cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={clearProgress}>
            Clear my progress
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
