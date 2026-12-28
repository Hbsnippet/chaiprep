import { ART } from './art';
import { dot, isCalm, isOnScreen, pixelRatio, themeColour, watch } from './dots';

const COLS = 106;
const ROWS = 47;
const X0 = 1;
const Y0 = 3;
const FOOD = [97, 17];

/** The home page: a dot field with the crocodile standing on the same grid. It bites now and then, and when tapped. */
export function crocodile(cv: HTMLCanvasElement) {
  let shut = false;
  let gap = 0; // how far the food still has to slide in
  let busy = false;
  let stopped = false;

  const draw = () => {
    const width = cv.clientWidth;
    if (!width) return;
    const cell = width / COLS;
    const ratio = pixelRatio();
    const colour = themeColour(cv);
    const [field, light, dark, food] = ['--d1', '--d2', '--d3', '--d4'].map(colour);
    const height = ROWS * cell;
    if (cv.style.height !== height + 'px') cv.style.height = height + 'px';
    cv.width = width * ratio;
    cv.height = height * ratio;
    const g = cv.getContext('2d')!;
    g.scale(ratio * cell, ratio * cell);
    const map = shut ? ART.crocShut : ART.croc;
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const c = map[y - Y0]?.[x - X0];
        const fromFood = Math.hypot(x - X0 - FOOD[0] - gap, y - Y0 - FOOD[1]);
        if (c && c !== '.') dot(g, x + 0.5, y + 0.5, 0.43, c === 'w' ? light : dark);
        else if (!shut && fromFood < 2.2) {
          if (fromFood < 1.5) dot(g, x + 0.5, y + 0.5, 0.46, food);
        } else dot(g, x + 0.5, y + 0.5, 0.1 + 0.32 * Math.min(1, y / 34), field);
      }
    }
  };

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const show = async (isShut: boolean, g: number, ms: number) => {
    if (stopped) return;
    shut = isShut;
    gap = g;
    draw();
    await wait(ms);
  };
  const bite = async () => {
    if (busy) return;
    busy = true;
    await show(true, 0, 420);
    if (!isCalm()) {
      await show(false, 9, 500);
      for (let g = 8; g > 0; g--) await show(false, g, 55);
    }
    await show(false, 0, 0);
    busy = false;
  };
  const idle = async () => {
    await wait(2500);
    while (!stopped) {
      if (!isCalm() && isOnScreen(cv)) await bite();
      await wait(5000 + Math.random() * 3000);
    }
  };

  draw();
  void idle();
  cv.addEventListener('click', bite);
  const unwatch = watch(cv, draw);
  return () => {
    stopped = true;
    cv.removeEventListener('click', bite);
    unwatch();
  };
}
