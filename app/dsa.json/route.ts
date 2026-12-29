import { DSA_DATA } from '@/lib/dsa';

/** The whole DSA list. The page shows its first rows by itself and fetches this for the others. */
export const dynamic = 'force-static';

export const GET = () => Response.json(DSA_DATA);
