export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
/** A copy in random order. */
export const shuffle = <T>(a: T[]): T[] =>
  a
    .map((x) => [Math.random(), x] as const)
    .sort((x, y) => x[0] - y[0])
    .map((x) => x[1]);
/** True when a query holds nothing but spaces, semicolons and comments. */
export const isBlank = (sql: string) =>
  !sql
    .replace(/--.*$/gm, '')
    .replace(/\/\*[\s\S]*?(\*\/|$)/g, '')
    .replace(/[;\s]/g, '');
/** Plain text for page descriptions: drops `code` and **bold** marks and cuts at a word. */
export function plain(text: string, max = 155) {
  const s = text.replace(/`|\*\*/g, '');
  return s.length <= max ? s : s.slice(0, s.lastIndexOf(' ', max - 3)) + '...';
}
