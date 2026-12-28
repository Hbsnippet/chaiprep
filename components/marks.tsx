/* How far along something is: a plain green check when done, and signs for tried, wrong and skipped. */
const MARKS = {
  on: ['Done', 'M4.5 12.5l5 5L19.5 7'],
  tried: ['Tried, not solved yet', 'M12 4.5a7.5 7.5 0 1 0 0 15a7.5 7.5 0 1 0 0-15zM12 4.5v15a7.5 7.5 0 0 0 0-15z'],
  no: ['Wrong', 'M6.5 6.5l11 11M17.5 6.5l-11 11'],
  skip: ['Skipped', 'M7 12h10'],
} as const;
export type MarkKind = keyof typeof MARKS;

/** decorative: something next to the mark already says it, such as a pressed button. */
export function Mark({ kind, label, decorative }: { kind: MarkKind; label?: string; decorative?: boolean }) {
  const [name, path] = MARKS[kind];
  return (
    <span className={`tick ${kind}`} {...(decorative ? {} : { role: 'img', 'aria-label': label ?? name })}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={path} />
      </svg>
    </span>
  );
}

export function Tick({ done, tried, decorative }: { done: boolean; tried?: boolean; decorative?: boolean }) {
  if (done) return <Mark kind="on" decorative={decorative} />;
  if (tried) return <Mark kind="tried" decorative={decorative} />;
  return <span className="tick" {...(decorative ? {} : { role: 'img', 'aria-label': 'Not done' })} />;
}

export function Star() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12.00 3.50L14.53 9.22L20.75 9.86L16.09 14.03L17.41 20.14L12.00 17.00L6.59 20.14L7.91 14.03L3.25 9.86L9.47 9.22z" />
    </svg>
  );
}

export function Legend() {
  return (
    <p className="legend">
      <span>
        <Mark kind="on" decorative />
        Done
      </span>
      <span>
        <Mark kind="tried" decorative />
        Tried
      </span>
      <span>
        <Star />
        Saved for later
      </span>
    </p>
  );
}

/** One dot for each lesson or question, filled when done. */
export function Pips({ done }: { done: boolean[] }) {
  return (
    <span className="pips" aria-hidden="true">
      {done.map((on, i) => (
        <i key={i} className={on ? 'on' : undefined} />
      ))}
    </span>
  );
}
