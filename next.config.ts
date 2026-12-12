import type { NextConfig } from 'next';

/**
 * BASE_PATH, read when building: the subfolder the site will live in, such as
 * /preview when it runs at example.com/preview/. Leave it unset when the site
 * sits at the top of its address. See the README, "Hosting".
 */
const basePath = (process.env.BASE_PATH ?? '').replace(/\/$/, '');

const config: NextConfig = {
  // The site runs on a Node.js server (next start): the user panel needs one for signing in
  // and for its database. The storefront pages are still built ahead of time.
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // The photographs are already sized for the site, so Next.js does not need to resize them.
  images: { unoptimized: true },
  // The development server answers on 127.0.0.1: some locked-down machines refuse ::1.
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
};

export default config;
