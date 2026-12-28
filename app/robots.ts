import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

// Search engines read this only at the root of a domain, so it starts to work once the site has its own.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: SITE_URL + '/sitemap.xml' };
}
