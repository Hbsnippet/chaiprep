import type { Problem } from '@/lib/types';

/* Which companies a problem belongs to, and the names people type for them. */

/** DataLemur's label for five big companies at once. Its questions count for each of them. */
const FAANG = ['Facebook', 'Amazon', 'Apple', 'Netflix', 'Google'];
/** Other names for the same company, for the search. */
const ALSO: Record<string, string> = {
  Facebook: 'Meta Instagram WhatsApp',
  Twitter: 'X',
  Google: 'Alphabet YouTube',
  TikTok: 'ByteDance',
  Douyin: 'TikTok ByteDance',
  Taobao: 'Alibaba',
  Alibaba: 'Taobao',
  JPMorgan: 'JP Morgan Chase',
  'JD.com': 'Jingdong',
  Didi: 'DiDi Chuxing',
  'NY Times': 'New York Times',
};

export const companyId = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const otherNames = (name: string) => ALSO[name] ?? '';

export function companiesOf({ company }: Pick<Problem, 'company'>): string[] {
  if (!company) return [];
  return company === 'FAANG' ? ['FAANG', ...FAANG] : [company];
}
