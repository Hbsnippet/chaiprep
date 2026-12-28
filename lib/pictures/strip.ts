import { animate, dot, isCalm, pixelRatio, themeColour, watch } from './dots';

export type Sign = 'empty' | 'error' | 'warn' | 'good';
const SIGNS: Record<Sign, string[]> = {
  empty: ['kkkkkkk', '...k...', '...k...', '...k...', '...k...', '...k...', 'kkkkkkk'],
  error: ['kk...kk', 'kkk.kkk', '.kkkkk.', '..kkk..', '.kkkkk.', 'kkk.kkk', 'kk...kk'],
  warn: ['..kkk..', '..kkk..', '..kkk..', '...k...', '...k...', '.......', '..kkk..', '..kkk..'],
  good: ['......kk', '.....kkk', 'kk..kkk.', 'kkkkkk..', '.kkkk...', '..kk....'],
};
const CELL = 5;
const X0 = 3;
const SETTLE = 650;

/** Always the same "random" number, 0 to 1, for a dot. */
const noise = (x: number, y: number, k: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5;
  return v - Math.floor(v);
};

/** The left side of a message: a sign in a field of dots, which arrive scattered and settle on the grid. */
export function strip(cv: HTMLCanvasElement, sign: Sign) {
  const map = SIGNS[sign];
  const begin = performance.now();

  const draw = (now: number) => {
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (!w || !h) return;
    const ratio = pixelRatio();
    const colour = themeColour(cv);
    const [pale, light, dark] = ['--m1', '--m2', '--m3'].map(colour);
    const scatter = isCalm() ? 0 : 9 * (1 - Math.min(1, Math.max(0, now - begin) / SETTLE)) ** 3;
    cv.width = Math.round(w * ratio);
    cv.height = Math.round(h * ratio);
    const g = cv.getContext('2d')!;
    g.scale(ratio * CELL, ratio * CELL);
    const cols = Math.floor(w / CELL);
    const rows = Math.ceil(h / CELL);
    const y0 = Math.max(2, Math.min(4, Math.round((h / CELL - map.length) / 2)));
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const fade = 1 - x / cols;
        const isSign = map[y - y0]?.[x - X0] === 'k';
        const aroundSign = x >= X0 - 1 && x <= X0 + map[0].length && y >= y0 - 1 && y <= y0 + map.length;
        const r = isSign ? 0.46 : aroundSign ? 0 : 0.4 * fade;
        if (r < 0.05) continue;
        const c = isSign ? dark : noise(x, y, 3) < 0.35 * fade ? light : pale;
        dot(g, x + 0.5 + (noise(x, y, 1) - 0.5) * scatter, y + 0.5 + (noise(x, y, 2) - 0.5) * scatter, r, c);
      }
    }
  };

  const stop = animate((now) => {
    draw(now);
    return !isCalm() && now - begin < SETTLE + 50;
  });
  const unwatch = watch(cv, () => draw(performance.now()));
  return () => {
    stop();
    unwatch();
  };
}
