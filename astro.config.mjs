// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://access-formation.vercel.app',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
