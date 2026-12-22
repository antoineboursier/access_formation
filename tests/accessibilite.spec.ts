/** Audit automatique de chaque page, dans chaque ambiance. Ne remplace pas un audit humain. */
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = ['/', '/session/', '/rejoindre/', '/ecran/', '/outils/', '/bilan/', '/plan-du-site/', '/accessibilite/', '/formateurs/', '/focus/', '/focus/1/', '/focus/fin/', '/typo/', '/simulateur/', '/parcours/', '/lecteur-ecran/', '/liens-evitement/', '/diaporama/', '/diaporama/demo/'];
const marque = { id: 'perso', nom: 'Organisme Test', principale: '#4a1d52', accent: '#d9480f', tp: '#a8380b', clair: '#b7a5ba', signature: 'Équipe Test' };
const modes: { nom: string; affichage?: object; marque?: object; largeur?: number }[] = [
  { nom: 'clair' }, { nom: 'nuit', affichage: { ambiance: 'nuit' } }, { nom: 'contraste renforcé', affichage: { contraste: 'renforce' } },
  { nom: 'autre marque', marque }, { nom: 'mobile 320', largeur: 320 },
];

for (const mode of modes) {
  test(`axe : ${mode.nom}`, async ({ page }) => {
    if (mode.largeur) await page.setViewportSize({ width: mode.largeur, height: 800 });
    await page.goto('/session/?demo');
    await expect(page.locator('#clore')).toContainText('Camille');
    await page.evaluate((m) => {
      if (m.affichage) localStorage.setItem('af-affichage', JSON.stringify(m.affichage));
      if (!m.marque) return;
      localStorage.setItem('af-marque', JSON.stringify(m.marque));
      localStorage.setItem('af-session', JSON.stringify({ ...JSON.parse(localStorage['af-session']), marque: m.marque }));
    }, mode);
    const defauts: string[] = [];
    for (const url of pages) {
      await page.goto(url);
      await page.waitForTimeout(150);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .exclude('.acme') // boutique fictive : ses défauts sont volontaires
        .analyze();
      violations.forEach((v) => defauts.push(`${url} ${v.id} ${v.nodes[0].target.join(' ')}`));
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) defauts.push(`${url} déborde en largeur`);
      if (mode.marque) {
        const vu = await page.evaluate(() => document.title + document.body.innerText + [...document.images].map((i) => i.alt + i.src).join(' '));
        if (/urbilog/i.test(vu)) defauts.push(`${url} montre une autre marque`);
      }
    }
    expect(defauts).toEqual([]);
  });
}
