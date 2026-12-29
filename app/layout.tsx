import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { asset, SITE_URL, SITE_NAME } from '@/lib/site';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: { index: true, follow: true }, // pages that should stay out of search results say so themselves
  icons: {
    icon: [
      { url: asset('favicon.ico'), sizes: '16x16 32x32 48x48' },
      { url: asset('icon.svg'), sizes: 'any', type: 'image/svg+xml' },
    ],
    apple: asset('apple-icon.png'),
  },
};
export const viewport: Viewport = {
  themeColor: '#282828',
};

// Dark is the default. This sets light before anything is painted, for people who chose it.
const themeScript = `(function(){var t;try{t=localStorage.getItem('sqlprep:theme')}catch(e){}
document.documentElement.dataset.theme=t==='light'?t:'dark'})()`;

/** Visitor counts from Cloudflare Web Analytics, without cookies. Only the live site sets the token. */
const analyticsToken = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        {analyticsToken && (
          <script
            type="module"
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: analyticsToken })}
          />
        )}
      </body>
    </html>
  );
}
