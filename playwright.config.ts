import { defineConfig } from '@playwright/test';
// Utilise le Chrome installé et le site construit (npm run build avant npm test)
export default defineConfig({
  testDir: 'tests',
  timeout: 120_000,
  use: { channel: 'chrome', baseURL: 'http://localhost:4400', viewport: { width: 1440, height: 950 } },
  webServer: { command: 'npx astro preview --port 4400', url: 'http://localhost:4400', reuseExistingServer: true },
});
