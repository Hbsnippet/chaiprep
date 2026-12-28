import { ART } from './art';
import { animate, dot, isCalm, pixelRatio, themeColour, watch } from './dots';

type Point = [x: number, y: number];
type Shape = {
  width: number;
  height: number;
  centre: number;
  neck: number; // the row where the glass is narrowest
  cap: number; // rows of the wooden top and bottom
  size: number; // rows that the canvas shows
  grains: number;
  dip: number; // how much faster the middle sinks
  frame: [...Point, 'light' | 'dark'][];
  room: Point[]; // where sand can lie
};

/** The big glass on the mock page, from the drawing in art.ts. */
function bigGlass(): Shape {
  const map = ART.glass;
  const height = map.length;
  const neck = 27;
  const frame: Shape['frame'] = [];
  const room: Point[] = [];
  map.forEach((row, y) => {
    if (y < 5 || y >= height - 5) {
      [...row].forEach((c, x) => c !== '.' && frame.push([x, y, c === 'p' ? 'light' : 'dark']));
      return;
    }
    const left = row.search(/[^.]/);
    let from = left;
    while (row[from] === 'p') from++;
    const wall = y === neck ? 3 : y > height - 10 ? 2 : Math.min(3, row.match(/k+$/)![0].length);
    const to = row.length - wall;
    for (let x = left; x < from; x++) frame.push([x, y, 'light']);
    for (let x = to; x < row.length; x++) frame.push([x, y, 'dark']);
    for (let x = from; x < to; x++) room.push([x, y]);
  });
  const width = Math.max(...map.map((r) => r.length));
  return { width, height, centre: 18.5, neck, cap: 5, size: 66, grains: 330, dip: 0.3, frame, room };
}

/** The small one beside the timer. Fewer, bigger dots, so that it stays clear at 70 pixels. */
function smallGlass(): Shape {
  const width = 17;
  const height = 25;
  const centre = 8;
  const neck = 12;
  const frame: Shape['frame'] = [];
  const room: Point[] = [];
  for (let y = 0; y < height; y++) {
    if (y < 2 || y > height - 3) {
      const edge = y % (height - 1) ? 1 : 0;
      for (let x = edge; x < width - edge; x++) frame.push([x, y, 'dark']);
      continue;
    }
    const w = Math.min(6, Math.round(Math.abs(y - neck) * 0.75));
    frame.push([centre - w - 1, y, 'light'], [centre + w + 1, y, 'dark']);
    for (let x = centre - w; x <= centre + w; x++) room.push([x, y]);
  }
  return { width, height, centre, neck, cap: 2, size: 26, grains: 74, dip: 0.16, frame, room };
}

const RUN = 16_000;
const TURN = 1300;
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (2 - 2 * v) ** 3 / 2);

/** Sand runs dot by dot, then the glass turns over. Tap to turn it early.
    With level (how much has run, 0 to 1) it is the small glass and follows a real countdown. */
export function hourglass(cv: HTMLCanvasElement, level?: () => number) {
  const { width, height, centre, neck, cap, size, grains, dip, frame, room } = level ? smallGlass() : bigGlass();
  const off = (c: Point) => Math.abs(c[0] - centre);
  const by = (f: (c: Point) => number) => (a: Point, b: Point) => f(a) - f(b);

  const upper = room.filter((c) => c[1] < neck);
  const n = Math.min(grains, upper.length);
  // the middle sinks first
  const top = upper
    .sort(by((c) => -c[1] - off(c) * 0.001))
    .slice(0, n)
    .sort(by((c) => c[1] + off(c) * dip));
  // a cone, built from the bottom
  const low = room
    .filter((c) => c[1] > neck)
    .sort(by((c) => height - c[1] + off(c) * 0.75))
    .slice(0, n);
  // where each grain is just after the turn, and where it settles
  const inRows = (a: Point[]) => [...a].sort((p, q) => p[1] - q[1] || p[0] - q[0]);
  const from = inRows(low.map((c): Point => [width + 1 - c[0], height - 1 - c[1]]));
  const to = inRows(top);

  let time = RUN * 0.3;
  let was = 0;
  let rate = 1;
  let onScreen = true;
  let last = '';

  const draw = (now: number) => {
    const w = cv.clientWidth;
    if (!w) return;
    const calm = isCalm();
    time += Math.min(now - was, 100) * rate;
    was = now;
    if (time >= RUN) rate = 1;
    if (time >= RUN + TURN) time = 0;

    const t = level ? Math.min(RUN - 1, Math.max(0, level()) * RUN) : calm ? RUN * 0.5 : time;
    const turn = Math.max(0, (t - RUN) / TURN);
    const fallen = Math.min(n, (t / RUN) * n);
    const k = Math.floor(fallen);
    const part = fallen - k;
    const flow = calm ? 0 : level ? now / 85 : t / 42;
    const key = turn ? String(turn) : [flow, fallen, w].join();
    if (key === last) return;
    last = key;

    const ratio = pixelRatio();
    const scale = (ratio * w) / size;
    const colour = themeColour(cv);
    const ink = { light: colour(level ? '--d2' : '--d1'), dark: colour('--d3') };
    const sand = colour('--d4');
    const g = cv.getContext('2d')!;
    const px = Math.round(w * ratio);
    if (cv.width !== px) cv.width = cv.height = px;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, px, px);
    g.scale(scale, scale);
    g.translate(size / 2, size / 2);
    const put = (x: number, y: number, c: string, r = 1) => dot(g, x - centre, y - (height - 1) / 2, 0.42 * r, c);

    if (!turn) {
      frame.forEach(([x, y, c]) => put(x, y, ink[c]));
      // one grain shrinks above while one grows below
      for (let i = k; i < n; i++) put(...top[i], sand, i === k ? 1 - part : 1);
      for (let i = 0; i < k; i++) put(...low[i], sand);
      if (k >= n) return;
      put(...low[k], sand, part);

      // the stream: an unbroken line of grains that slides down by less than a dot each frame
      const pile = low.slice(0, k).reduce((m, c) => (off(c) < 1 ? Math.min(m, c[1]) : m), height - cap);
      const start = neck - 1;
      const streams: [x: number, lag: number][] = level ? [[centre, 0]] : [[18, 0], [19, 0.5]]; // prettier-ignore
      for (const [x, lag] of streams)
        for (let y = start + ((flow + lag) % 1); y < pile - 0.4; y++) put(x, y, sand, 0.92);
      // grains bounce where it lands
      if (!calm && pile - start > 3) {
        for (let i = 0; i < 4; i++) {
          const a = (flow / 7 + i / 4) % 1;
          const side = i % 2 ? 1 : -1;
          put(
            centre + side * a * (level ? 2.4 : 4),
            pile - 1 - Math.sin(a * Math.PI) * (1.2 + i * 0.3),
            sand,
            0.7 * (1 - a),
          );
        }
      }
      return;
    }

    // turning over: the frame fades into its own upright picture, so light still falls from the same side
    const angle = ease(Math.min(1, turn / 0.8)) * Math.PI;
    const fall = ease(Math.max(0, (turn - 0.45) / 0.55));
    for (const [rotate, alpha] of [
      [angle, 1 - angle / Math.PI],
      [angle - Math.PI, angle / Math.PI],
    ]) {
      // prettier-ignore
      g.save();
      g.rotate(rotate);
      g.globalAlpha = alpha;
      frame.forEach(([x, y, c]) => put(x, y, ink[c]));
      g.restore();
    }
    g.save();
    g.rotate(angle - Math.PI);
    from.forEach((c, i) => put(c[0] + (to[i][0] - c[0]) * fall, c[1] + (to[i][1] - c[1]) * fall, sand));
    g.restore();
  };

  const seen = new IntersectionObserver((e) => (onScreen = e[e.length - 1].isIntersecting));
  seen.observe(cv);
  const hurry = () => {
    if (!level && time < RUN) rate = 14;
  };
  cv.addEventListener('click', hurry);
  const redraw = () => {
    last = '';
    draw(performance.now());
  };
  const unwatch = watch(cv, redraw);
  // without motion, a countdown still has to move on now and then
  const ticker = level && isCalm() ? setInterval(redraw, 1000) : undefined;
  const stop = isCalm() ? () => {} : animate((now) => void (onScreen && draw(now)));
  return () => {
    stop();
    clearInterval(ticker);
    seen.disconnect();
    cv.removeEventListener('click', hurry);
    unwatch();
  };
}
