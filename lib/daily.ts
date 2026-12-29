/* The question of the day. Everyone gets the same one, worked out from the date, so no server is needed. */

/** A fixed shuffle: easy and hard questions, and topics, come in a mixed order that is the same for everyone. */
const spread = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100003, 7);

/** day: the person's own date, as "2026-12-29". */
export function daily<T extends { id: string }>(questions: T[], day: string): T {
  const order = [...questions].sort((a, b) => spread(a.id) - spread(b.id) || a.id.localeCompare(b.id));
  const [y, m, d] = day.split('-').map(Number);
  return order[(Date.UTC(y, m - 1, d) / 864e5) % order.length];
}
