/* Which companies a problem belongs to, and the names people type for them. */

/** DataLemur's label for five big companies at once. Its questions count for each of them. */
const FAANG = ['Meta', 'Amazon', 'Apple', 'Netflix', 'Google'];
/** Other names for the same company, for the search. */
const ALSO: Record<string, string> = {
  Meta: 'Facebook Instagram WhatsApp',
  Twitter: 'X',
  Google: 'Alphabet YouTube',
  TikTok: 'ByteDance',
  Douyin: 'TikTok ByteDance',
  Taobao: 'Alibaba',
  Alibaba: 'Taobao',
  JPMorgan: 'JP Morgan Chase',
  'JD.com': 'Jingdong',
  Didi: 'DiDi Chuxing',
  TCS: 'Tata Consultancy Services',
  'NY Times': 'New York Times',
};

/** Meta's page was made when DataLemur's label was still Facebook. */
export const companyId = (name: string) =>
  name === 'Meta' ? 'facebook' : name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
export const otherNames = (name: string) => ALSO[name] ?? '';

/** All the companies behind the label another site uses. */
export function companiesOf(label?: string): string[] {
  if (!label) return [];
  if (label === 'FAANG') return ['FAANG', ...FAANG];
  return [label === 'Facebook' ? 'Meta' : label];
}

/** For a small space: two names, and how many more there are. */
export function companyText(names: string[]): string {
  if (names[0] === 'FAANG') return 'FAANG';
  return names.slice(0, 2).join(', ') + (names.length > 2 ? ` +${names.length - 2}` : '');
}
