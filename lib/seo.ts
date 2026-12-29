import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { plain } from '@/lib/text';

/** Title, description, canonical address and share preview for a page. Every page calls this. */
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const text = plain(description);
  const url = SITE_URL + path;
  return {
    title,
    description: text,
    alternates: { canonical: url },
    openGraph: { title, description: text, url, siteName: SITE_NAME, type: 'website', images: SHARE_IMAGE },
    twitter: { card: 'summary_large_image', title, description: text, images: SHARE_IMAGE },
  };
}
const SHARE_IMAGE = [
  {
    url: SITE_URL + '/share.png',
    width: 1200,
    height: 630,
    alt: `${SITE_NAME}: LeetCode DSA and SQL questions by company`,
  },
];

/** Facts about a page for search engines (schema.org), as the inside of a script tag. */
export const jsonLd = (data: Record<string, unknown>) => ({
  __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c'),
});
