// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://access-formation.vercel.app',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  // Préparées au démarrage : sinon le serveur local les découvre en route et sert des pages cassées
  vite: { optimizeDeps: { include: ['fflate', 'pdfkit', 'qrcode'] } },
});
