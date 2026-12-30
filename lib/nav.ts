import { paths } from '@/lib/site';

export type NavSection = {
  text: string;
  href: string;
  /** The main pages of the part, shown as tabs above their titles and as links in the footer. */
  pages: [text: string, href: string][];
  /** Where the other pages of this part begin, for the ones that are not below one of `pages`. */
  also?: string[];
};

/** The parts of the site, in the order of the menu. Every page belongs to one of them, except home and progress. */
export const SECTIONS: NavSection[] = [
  { text: 'DSA', href: paths.dsa, pages: [['DSA questions', paths.dsa]] },
  {
    text: 'SQL',
    href: paths.problems,
    pages: [
      ['Questions', paths.problems],
      ['Practice lists', paths.lists],
      ['Fix the query', paths.fixes],
      ['Datasets', paths.datasets],
    ],
    also: [paths.companies, '/topics/'],
  },
  {
    text: 'Learn',
    href: paths.lessons,
    pages: [
      ['SQL lessons', paths.lessons],
      ['Business analyst', paths.baPath],
      ['Compare SQL types', paths.sqlTypes],
    ],
    also: ['/test/'],
  },
  {
    text: 'Interview',
    href: paths.interview,
    pages: [
      ['Spoken questions', paths.interview],
      ['Mock round', paths.mock],
    ],
  },
];

/** The part of the site that an address belongs to. */
export const sectionOf = (path: string) =>
  SECTIONS.find((s) => [...s.pages.map(([, href]) => href), ...(s.also ?? [])].some((start) => path.startsWith(start)));
