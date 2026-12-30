/* Addresses in one place. If a page moves, change it here. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

const onVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
/** The public address, used in canonical links, the sitemap and share previews. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || onVercel || 'http://localhost:3000').replace(/\/$/, '');

/** The name of the site, everywhere it is shown. To rename the site, change it here, in README.md and in public/share.png. */
export const SITE_NAME = 'ChaiPrep';

/** The source code on GitHub. The deploy fills in the repository's name of the day. */
export const REPO_URL = process.env.NEXT_PUBLIC_REPO_URL || 'https://github.com/Hbsnippet/chaiprep';

export const paths = {
  home: '/',
  lessons: '/lessons/',
  lesson: (id: string) => `/lessons/${id}/`,
  baPath: '/business-analyst/',
  sqlTypes: '/sql-types/',
  stageTest: (id: string) => `/test/${id}/`,
  problems: '/problems/',
  dsa: '/dsa/',
  dsaCompany: (id: string) => `/dsa/${id}/`,
  problem: (id: string) => `/problems/${id}/`,
  topic: (id: string) => `/topics/${id}/`,
  fixes: '/fix/',
  fix: (id: string) => `/fix/${id}/`,
  companies: '/companies/',
  company: (id: string) => `/companies/${id}/`,
  lists: '/lists/',
  list: (id: string) => `/lists/${id}/`,
  datasets: '/datasets/',
  dataset: (id: string) => `/datasets/${id}/`,
  ownCsv: '/datasets/your-csv/',
  interview: '/interview/',
  spoken: (id: string) => `/interview/${id}/`,
  mock: '/mock/',
  progress: '/progress/',
};

/** Files in public/ that code loads by itself. Next.js adds the base path to links, but not to these. */
export const asset = (file: string) => `${BASE_PATH}/${file}`;
