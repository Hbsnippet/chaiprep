import type { DsaProblem, Level } from '@/lib/types';

/* The DSA list is long, so it travels in short form: numbers instead of topic and company names. */

export type DsaData = {
  topics: string[];
  companies: string[];
  /** Picked by us: ['lint', number, title, 1 if it is the same question] or ['lc', slug, title, 0] */
  free: Record<string, (string | number)[]>;
  rows: (string | number | number[])[][];
};

const leetcode = (slug: string) => `https://leetcode.com/problems/${slug}/`;

export function readDsa({ topics, companies, free, rows }: DsaData): DsaProblem[] {
  return rows.map((row) => {
    const [number, slug, title, level, t, c, premium] = row as [
      number,
      string,
      string,
      Level,
      number[],
      number[],
      0 | 1,
    ];
    const match = premium ? free[slug] : undefined;
    const lint = match?.[0] === 'lint';
    return {
      id: `lc:${slug}`,
      site: 'lc',
      title: `${number}. ${title}`,
      level,
      groups: t.map((i) => topics[i]),
      companies: c.map((i) => companies[i]),
      premium: !!premium,
      href: lint ? `https://www.lintcode.com/problem/${match[1]}/` : leetcode(match ? String(match[1]) : slug),
      free: match && { site: lint ? 'LintCode' : 'LeetCode', title: String(match[2]), same: !!match[3] },
    };
  });
}
