// @ts-check
import { defineConfig } from 'astro/config';

// Final domain goes here once bought (used for canonical URLs, sitemap and hreflang).
export default defineConfig({
  site: 'https://eridelab-website.eridelab0.workers.dev',
  trailingSlash: 'always',
});
