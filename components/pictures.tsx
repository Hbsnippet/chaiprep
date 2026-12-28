'use client';

import { useEffect, useRef } from 'react';
import { crocodile } from '@/lib/pictures/crocodile';
import { feast } from '@/lib/pictures/feast';
import { hourglass } from '@/lib/pictures/hourglass';
import { strip, type Sign } from '@/lib/pictures/strip';
import { wordmark } from '@/lib/pictures/wordmark';

export function Crocodile() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => crocodile(ref.current!), []);
  return (
    <canvas
      ref={ref}
      className="croc"
      role="img"
      aria-label="A crocodile made of blue dots, about to eat a small square of dots"
    />
  );
}

export function Feast() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => feast(ref.current!), []);
  return <canvas ref={ref} className="feast" role="img" aria-label="The crocodile eats the table" />;
}

export function Hourglass() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => hourglass(ref.current!), []);
  return (
    <canvas
      ref={ref}
      className="mockart"
      role="img"
      aria-label="An hourglass made of dots, with sand running through it"
    />
  );
}

/** Runs out when the clock reaches end. */
export function SandClock({ end, length }: { end: number; length: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => hourglass(ref.current!, () => 1 - (end - Date.now()) / length), [end, length]);
  return <canvas ref={ref} className="sand" role="img" aria-label="Hourglass showing the time left" />;
}

export function Strip({ sign }: { sign: Sign }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => strip(ref.current!, sign), [sign]);
  return <canvas ref={ref} aria-hidden="true" />;
}

export function Wordmark() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => wordmark(ref.current!), []);
  return <canvas ref={ref} className="wordmark" aria-hidden="true" />;
}
