import { dot, pixelRatio, themeColour, watch } from './dots';

const NAME = 'Sqlprep';

/** The name in the footer, set in dots that thin out towards the bottom. */
export function wordmark(cv: HTMLCanvasElement) {
  let stopped = false;
  const draw = () => {
    const width = cv.clientWidth;
    if (!width || stopped) return;
    const cols = width < 600 ? 96 : 190;
    const cell = width / cols;

    // write the name on a small hidden canvas, one pixel for each dot
    const t = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const family = getComputedStyle(document.body).fontFamily;
    const font = (px: number) => `700 ${px}px ${family}`;
    t.font = font(100);
    const m = t.measureText(NAME);
    const size = (100 * cols) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
    const rows = Math.round(size * 0.86);
    t.canvas.width = cols;
    t.canvas.height = rows;
    t.font = font(size);
    t.fillText(NAME, (m.actualBoundingBoxLeft * size) / 100, Math.round(size * 0.76));
    const pixels = t.getImageData(0, 0, cols, rows).data;

    const ratio = pixelRatio();
    const colour = themeColour(cv);
    const light = colour('--d2');
    const dark = colour('--d3');
    const height = rows * cell + 'px';
    if (cv.style.height !== height) cv.style.height = height;
    cv.width = Math.round(width * ratio);
    cv.height = Math.round(rows * cell * ratio);
    const g = cv.getContext('2d')!;
    g.scale(ratio * cell, ratio * cell);
    for (let y = 0; y < rows; y++) {
      const f = y / rows;
      for (let x = 0; x < cols; x++) {
        if (pixels[(y * cols + x) * 4 + 3] < 128) continue;
        const isDark = ((x * 7 + y * 13) % 10) / 10 < 1.15 - f * 1.5;
        dot(g, x + 0.5, y + 0.5, 0.45 - 0.3 * f * f, isDark ? dark : light);
      }
    }
  };
  draw();
  void document.fonts.ready.then(draw);
  const unwatch = watch(cv, draw);
  return () => {
    stopped = true;
    unwatch();
  };
}
