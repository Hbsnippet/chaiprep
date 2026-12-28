/* Shared by the moving dot pictures. Each picture is a function that starts drawing on a canvas and returns a function
   that stops it, so it can be returned straight from useEffect (see components/pictures.tsx). */

/** The device asks for less motion: pictures then stand still. */
export const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isOnScreen = (cv: HTMLCanvasElement) => {
  const r = cv.getBoundingClientRect();
  return !document.hidden && r.bottom > 0 && r.top < innerHeight;
};
export const pixelRatio = () => Math.min(devicePixelRatio || 1, 2);

/** Reads a colour from the theme, such as --d3. The colours are in app/globals.css. */
export const themeColour = (cv: HTMLCanvasElement) => {
  const css = getComputedStyle(cv);
  return (name: string) => css.getPropertyValue(name);
};

export function dot(g: CanvasRenderingContext2D, x: number, y: number, radius: number, colour: string) {
  g.fillStyle = colour;
  g.beginPath();
  g.arc(x, y, radius, 0, 7);
  g.fill();
}

/** Calls redraw when the canvas changes size or the theme changes. */
export function watch(cv: HTMLCanvasElement, redraw: () => void) {
  const size = new ResizeObserver(redraw);
  size.observe(cv);
  const theme = new MutationObserver(redraw);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const device = matchMedia('(prefers-color-scheme: dark)');
  device.addEventListener('change', redraw);
  return () => {
    size.disconnect();
    theme.disconnect();
    device.removeEventListener('change', redraw);
  };
}

/** Runs draw on every frame until it returns false or the returned function is called. */
export function animate(draw: (now: number) => boolean | void) {
  let id = requestAnimationFrame(function loop(now) {
    if (draw(now) !== false) id = requestAnimationFrame(loop);
  });
  return () => cancelAnimationFrame(id);
}
