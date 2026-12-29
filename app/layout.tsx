import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { asset, SITE_URL } from '@/lib/site';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Sqlprep', template: '%s | Sqlprep' },
  applicationName: 'Sqlprep',
  authors: [{ name: 'Sqlprep', url: SITE_URL }],
  creator: 'Sqlprep',
  publisher: 'Sqlprep',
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
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#282828' },
  ],
};

// Sets light or dark before anything is painted: the saved choice, or else what the device uses.
const themeScript = `(function(){var t;try{t=localStorage.getItem('sqlprep:theme')}catch(e){}
document.documentElement.dataset.theme=t==='light'||t==='dark'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()`;

/** Visitor counts from Cloudflare Web Analytics, without cookies. Only the live site sets the token. */
const analyticsToken = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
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
