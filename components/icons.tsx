/* Small dot icons for the plan cards. One letter per dot; the letter picks the colour in globals.css. */
const ICONS = {
  bars: [
    '........hh',
    '........hh',
    '....hh..hh',
    '....hh..hh',
    'hh..hh..hh',
    'hh..hh..hh',
    'hh..hh..hh',
    '..........',
    'hhhhhhhhhh',
  ],
  flow: [
    'kkk.......',
    'kkkkkk....',
    'kkk..k....',
    '.....k....',
    '....kkk...',
    '...kkkkk..',
    '....kkk...',
    '.....k..kk',
    '.....kkkkk',
    '........kk',
  ],
  list: [
    'kk.kkkkkkk',
    'kk.kkkkkkk',
    '..........',
    'kk.kkkkk..',
    'kk.kkkkk..',
    '..........',
    'll.kkkkkkk',
    'll.kkkkkkk',
  ],
  talk: ['.kkkkkkkk.', 'kkkkkkkkkk', 'kk.kk.kk.k', 'kkkkkkkkkk', '.kkkkkkkk.', '..kk......', '..k.......'],
  file: [
    '....k.....',
    '...kkk....',
    '..kkkkk...',
    '....k.....',
    '....k.....',
    '....k.....',
    '..........',
    'k.......k.',
    'kkkkkkkkk.',
  ],
  time: [
    'kkkkkkkkk',
    '.k.....k.',
    '..kkkkk..',
    '...kkk...',
    '....k....',
    '...k.k...',
    '..k.k.k..',
    '.k.kkk.k.',
    'kkkkkkkkk',
  ],
};
export type IconName = keyof typeof ICONS;

export function DotIcon({ name }: { name: IconName }) {
  const map = ICONS[name];
  const paths: Record<string, string> = {};
  map.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c !== '.') paths[c] = (paths[c] ?? '') + `M${x + 0.5} ${y + 0.5}h0`;
    }),
  );
  return (
    <svg className="dots" viewBox={`0 0 ${map[0].length} ${map.length}`} aria-hidden="true">
      {Object.entries(paths).map(([c, d]) => (
        <path key={c} className={`${c}0`} d={d} />
      ))}
    </svg>
  );
}

export function Logo() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#ff4b20" />
      <path d="M0 12 27 5.5q2.5 0 2 2.5L12 17l15.5 6.5q.8 2.6-1.8 3L0 27z" fill="#1a181d" />
      <circle cx="8.5" cy="13.7" r="2" fill="#ffb3e7" />
    </svg>
  );
}
