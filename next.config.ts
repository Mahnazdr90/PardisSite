import type { NextConfig } from 'next';

/**
 * BASE_PATH, read when building: the subfolder the site will live in, such as
 * /preview when it is uploaded to example.com/preview/. Leave it unset when the
 * site sits at the top of its address. See the README, "Hosting".
 */
const basePath = (process.env.BASE_PATH ?? '').replace(/\/$/, '');

const config: NextConfig = {
  // The finished site is a folder of plain files (out/) that any web host can serve.
  // Remove this line to run the site on a Node.js server instead, for features that need one.
  output: 'export',
  // Every page is a folder with its own index.html, which every plain web host understands.
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // The photographs are already sized for the site, and plain hosting has no image server.
  images: { unoptimized: true },
  // The development server answers on 127.0.0.1: some locked-down machines refuse ::1.
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
};

export default config;
