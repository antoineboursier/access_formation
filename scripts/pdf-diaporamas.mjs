/**
 * Génère le PDF de référence de chaque diaporama (sélection par défaut, état final des animations).
 * Usage : lancer le site (npm run dev ou npm run preview), puis
 *   node scripts/pdf-diaporamas.mjs [adresse du site] [slug ...]
 * Les PDF sont écrits dans public/diaporama/<slug>.pdf, balisés (tagged PDF) avec signets.
 */
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:4321';
const slugs = process.argv.slice(3).length ? process.argv.slice(3) : ['demo'];

const navigateur = await chromium.launch({ channel: process.env.PDF_NAVIGATEUR ?? 'chrome' });
const page = await navigateur.newPage();
for (const slug of slugs) {
  await page.goto(`${base}/diaporama/${slug}/?impression`, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    // Version sans variante de formateur
    document.querySelectorAll('[data-pour]').forEach((el) => el.classList.add('hors-formateur'));
    // Les liens du PDF pointent vers le site public, jamais vers la machine locale
    document.querySelectorAll('a[data-url-complete]').forEach((a) => { a.href = a.dataset.urlComplete; });
  });
  await page.pdf({
    path: `public/diaporama/${slug}.pdf`,
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
    outline: true,
  });
  console.log(`PDF écrit : public/diaporama/${slug}.pdf`);
}
await navigateur.close();
