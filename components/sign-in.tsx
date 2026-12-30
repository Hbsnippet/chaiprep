'use client';

import { ChartNoAxesColumn, CircleUserRound, LoaderCircle, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Message } from '@/components/message';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { emailLink, loginMethods, loginOn, profile, signInWith, signOut, useAccount } from '@/lib/account';
import { paths, SITE_NAME } from '@/lib/site';

const errorText = (e: unknown, fallback: string) => (e instanceof Error && e.message) || fallback;

// Lucide has no company logos
const LOGOS = {
  github:
    'M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2 0 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1 .9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3',
  google:
    'M12.5 10.9v3.3h7.8c-.2 1.8-.9 3.2-1.9 4.1-1.2 1.2-3 2.5-5.9 2.5a8.6 8.6 0 0 1 0-17.2c2.6 0 4.5 1 5.9 2.3l2.3-2.3C18.7 1.7 16.1.5 12.5.5a11.8 11.8 0 0 0 0 23.5c3.5 0 6.1-1.1 8.2-3.3 2.1-2.1 2.8-5.1 2.8-7.5 0-.7-.1-1.4-.2-2z',
};
const PROVIDERS = [
  { id: 'google', name: 'Google' },
  { id: 'github', name: 'GitHub' },
] as const;

/** The ways to sign in that are switched on in NEXT_PUBLIC_LOGIN_METHODS. */
export function SignInOptions() {
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState<ReactNode>(null);
  const providers = PROVIDERS.filter((p) => loginMethods.includes(p.id));

  const withSite = async (provider: 'google' | 'github') => {
    setBusy(provider);
    setNote(null);
    try {
      await signInWith(provider); // the browser then leaves for that site
    } catch (e) {
      setNote(<Message kind="bad">{errorText(e, 'Sign-in did not start. Try again.')}</Message>);
    }
    setBusy('');
  };
  const byEmail = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const address = String(new FormData(e.currentTarget).get('email')).trim();
    setBusy('email');
    setNote(null);
    try {
      await emailLink(address);
      setNote(<Message kind="good">We sent a link to {address}. Open it on this device to sign in.</Message>);
    } catch (x) {
      setNote(<Message kind="bad">{errorText(x, 'The email was not sent. Try again.')}</Message>);
    }
    setBusy('');
  };

  return (
    <div className="space-y-4">
      {providers.length > 0 && (
        <div className="grid gap-2">
          {providers.map(({ id, name }, i) => (
            <Button
              key={id}
              size="lg"
              variant={i ? 'outline' : 'default'}
              disabled={!!busy}
              onClick={() => withSite(id)}
            >
              {busy === id ? (
                <LoaderCircle className="size-5 animate-spin" />
              ) : (
                <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                  <path d={LOGOS[id]} />
                </svg>
              )}
              Continue with {name}
            </Button>
          ))}
        </div>
      )}
      {loginMethods.includes('email') && (
        <form onSubmit={byEmail} className="space-y-2">
          <Label htmlFor="sign-in-email">
            {providers.length > 0 ? 'Or get a link by email' : 'Get a link by email'}
          </Label>
          <Input id="sign-in-email" name="email" type="email" autoComplete="email" required />
          <Button variant="outline" size="lg" className="w-full" disabled={!!busy}>
            {busy === 'email' && <LoaderCircle className="animate-spin" />}
            Email me a link
          </Button>
        </form>
      )}
      <p className="text-sm text-muted-foreground">
        We store your progress and what the sign-in shares with us: your email address and, if you have them there, your
        name and picture.
      </p>
      <div aria-live="polite">{note}</div>
    </div>
  );
}

/** In the header: "Sign in" for guests, and the account menu for everyone else. Nothing while login is off. */
export function AccountButton() {
  const { user, ready } = useAccount();
  if (!loginOn || !ready) return null;
  return user ? <AccountMenu {...profile(user)} email={user.email} /> : <SignInDialog />;
}

function SignInDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="max-sm:bg-transparent max-sm:px-2.5 max-sm:text-foreground max-sm:hover:bg-accent sm:px-3">
          <CircleUserRound className="size-5 sm:hidden" />
          <span className="max-sm:sr-only">Sign in</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Sign in to {SITE_NAME}</DialogTitle>
          <DialogDescription>
            Keep your progress on every device. What you did as a guest comes with you.
          </DialogDescription>
        </DialogHeader>
        <SignInOptions />
      </DialogContent>
    </Dialog>
  );
}

function AccountMenu({ name, picture, email }: { name: string; picture?: string; email?: string }) {
  const [state, setState] = useState<'' | 'busy' | 'failed'>('');
  const leave = async () => {
    setState('busy');
    // After signing out this menu is gone, so only a failure needs an answer
    setState((await signOut().catch(() => false)) ? '' : 'failed');
  };
  return (
    <DropdownMenu onOpenChange={() => setState((s) => (s === 'failed' ? '' : s))}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label="Your account">
          <Avatar>
            <AvatarImage src={picture} alt="" referrerPolicy="no-referrer" />
            <AvatarFallback className="bg-secondary font-medium text-secondary-foreground">
              {name[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate font-medium">{name}</p>
          {email && email !== name && <p className="truncate text-muted-foreground">{email}</p>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="min-h-10">
          <Link href={paths.progress}>
            <ChartNoAxesColumn />
            Your progress
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="min-h-10"
          disabled={state === 'busy'}
          onSelect={(e) => {
            e.preventDefault(); // stay open until it is done
            void leave();
          }}
        >
          {state === 'busy' ? <LoaderCircle className="animate-spin" /> : <LogOut />}
          Sign out
        </DropdownMenuItem>
        <p role="status" className={state === 'failed' ? 'px-2 py-1.5 text-sm text-bad' : 'sr-only'}>
          {state === 'failed' &&
            'Your latest progress is not saved to your account yet, so you are still signed in. Check your connection and try again.'}
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
