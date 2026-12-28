import type { NextConfig } from 'next';

// STATIC_EXPORT writes plain files to out/, for hosts without a server such as GitHub Pages. Vercel does not need it.
const nextConfig: NextConfig = {
  output: process.env.STATIC_EXPORT ? 'export' : undefined,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
};

export default nextConfig;
