import { ART } from './art';
import { animate, dot, isCalm, pixelRatio, themeColour, watch } from './dots';

const COLS = 160;
const ROWS = 42;
const TABLE_X = 105;
const COLUMN = 13; // width of one table column, in dots
const BITES = 4;
const WALK = 900;
const BITE = 440;
const END = WALK + BITES * BITE;

/** A right answer: the crocodile walks in and eats the table, one column a bite. */
export function feast(cv: HTMLCanvasElement) {
  let start = 0;
  let last = '';

  const draw = (t: number) => {
    const width = cv.clientWidth;
    if (!width) return;
    const bite = Math.floor((t - WALK) / BITE);
    const part = ((t - WALK) % BITE) / BITE;
    const walking = t < WALK;
    const over = t >= END;
    const eaten = over ? BITES : walking ? 0 : bite + (part > 0.5 ? 1 : 0);
    const shut = over || (!walking && part > 0.5);
    let x0: number;
    if (walking) x0 = Math.round(-88 + (102 * t) / WALK);
    else if (over) x0 = 14 + COLUMN * (BITES - 1);
    else
      x0 =
        14 +
        Math.trunc(
          COLUMN * (Math.min(BITES - 1, bite) - (bite && part < 0.3 ? 1 - Math.round((part / 0.3) * 4) / 4 : 0)),
        );
    const y0 = 1 + (walking && Math.floor(t / 110) % 2 ? -1 : 0);

    const key = [x0, y0, shut, eaten].join();
    if (key === last) return;
    last = key;

    const cell = width / COLS;
    const ratio = pixelRatio();
    const colour = themeColour(cv);
    const [pale, light, dark, ink] = ['--d1', '--d2', '--d3', '--d4'].map(colour);
    const map = shut ? ART.crocShut : ART.croc;
    cv.width = Math.round(width * ratio);
    cv.height = Math.round(ROWS * cell * ratio);
    const g = cv.getContext('2d')!;
    g.scale(ratio * cell, ratio * cell);
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const c = map[y - y0]?.[x - x0];
        if (c && c !== '.') {
          dot(g, x + 0.5, y + 0.5, 0.43, c === 'w' ? light : dark);
          continue;
        }
        const u = x - TABLE_X;
        const v = y - 5;
        const outside = u < COLUMN * eaten || u >= COLUMN * BITES || v < 0 || v > 28;
        const line = u % COLUMN > 10 || v % 6 > 3;
        if (outside || line) continue;
        dot(g, x + 0.5, y + 0.5, 0.43, v < 6 ? ink : (x + y) % 2 ? light : pale);
      }
    }
  };

  const redraw = () => {
    last = '';
    draw(isCalm() ? END : start ? Math.min(END, performance.now() - start) : 0);
  };
  const stop = isCalm()
    ? () => {}
    : animate((now) => {
        start ||= now;
        draw(Math.min(END, Math.max(0, now - start)));
        return now - start < END;
      });
  const unwatch = watch(cv, redraw);
  return () => {
    stop();
    unwatch();
  };
}
