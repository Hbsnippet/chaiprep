import 'server-only';
import dsa from '@/content/dsa.json';
import free from '@/content/dsa-free.json';
import { companyId } from '@/lib/companies';
import { readDsa } from '@/lib/dsa-rows';

/* LeetCode's problems that are not SQL: every one, those linked to most companies first. */
export const DSA_DATA = { ...dsa, free };
export const DSA = readDsa(DSA_DATA);
/** How many rows are in the page itself. The browser fetches the others. */
export const DSA_FIRST = 40;

/** Companies with enough questions for a page of their own. */
export const DSA_COMPANIES = dsa.companies
  .map((name) => ({ id: companyId(name), name, problems: DSA.filter((p) => p.companies.includes(name)) }))
  .filter((c) => c.problems.length >= 20);

export const DSA_COUNTS = {
  all: DSA.length,
  free: DSA.filter((p) => !p.premium).length,
  premium: DSA.filter((p) => p.premium).length,
  same: DSA.filter((p) => p.free?.same).length,
  similar: DSA.filter((p) => p.free && !p.free.same).length,
  companies: dsa.companies.length,
};
