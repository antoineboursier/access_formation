/** Toute la chaîne : le formateur ouvre, une personne s'inscrit, joue, répond, puis reçoit ses résultats. */
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { unzipSync } from 'fflate';

test('une formation du début à la fin', async ({ context }) => {
  const f = await context.newPage();
  await f.goto('/session/');
  await f.getByRole('button', { name: 'Ouvrir la session' }).click();
  const code = (await f.locator('.code-geant').textContent())!.slice(-6);

  const p = await context.newPage();
  await p.goto(`/rejoindre/?code=${code}`);
  await p.getByRole('button', { name: 'Rejoindre' }).click();
  await expect(p.getByLabel('Prénom')).toBeFocused();
  await p.getByLabel('Prénom').fill('Zoé');
  await p.getByLabel('Nom', { exact: true }).fill('Test');
  await p.getByLabel('Email (facultatif)').fill('zoe@exemple.fr');
  await p.keyboard.press('Enter');
  await expect(p.locator('h1')).toHaveText('Bienvenue, Zoé.');

  await f.getByRole('button', { name: /Lancer la question : Que dit/ }).click();
  await p.getByRole('radio', { name: /Bannière promo, image/ }).check();
  await p.getByRole('button', { name: 'Envoyer ma réponse' }).click();
  await expect(p.locator('h1')).toHaveText('C\'est envoyé.');
  await f.getByRole('button', { name: /Montrer la réponse/ }).click();
  await expect(p.locator('[data-intro]')).toHaveText('Bonne réponse !');

  await f.getByRole('button', { name: 'Envoyer le quiz de fin' }).click();
  await p.getByRole('button', { name: 'Envoyer mes réponses' }).click();
  await expect(p.getByRole('alert').getByRole('link')).toHaveCount(10);
  for (let i = 1; i <= 10; i++) await p.locator(`input[name=f${i}]`).nth(2).check();
  await p.getByRole('button', { name: 'Envoyer mes réponses' }).click();

  await f.getByRole('button', { name: 'Tout cocher', exact: true }).click();
  const [kit] = await Promise.all([f.waitForEvent('download'), f.getByRole('button', { name: /Télécharger le kit/ }).click()]);
  const contenu = unzipSync(new Uint8Array(readFileSync(await kit.path())));
  expect(Object.keys(contenu)).toEqual(expect.arrayContaining(['Resultats.xlsx', 'Bilan-de-la-formation.pdf', 'Certificats-de-presence/Zoe-Test.pdf']));
  const excel = unzipSync(contenu['Resultats.xlsx']);
  expect(Buffer.concat(Object.values(excel).map((x) => Buffer.from(x))).toString()).not.toContain('zoe@exemple.fr');

  await f.getByRole('button', { name: 'Clore la session' }).click();
  await expect(p.locator('h1')).toHaveText('Merci, Zoé.');
  await expect(p.getByRole('button', { name: /certificat de présence/ })).toBeVisible();
});

test('les adresses email disparaissent après un mois', async ({ page }) => {
  await page.goto('/session/?demo');
  await expect(page.locator('#clore')).toContainText('@exemple.fr');
  await page.evaluate(() => { const s = JSON.parse(localStorage['af-session']); s.effacement = 1; localStorage['af-session'] = JSON.stringify(s); });
  await page.reload();
  await expect(page.locator('#clore')).toContainText('sans email');
  expect(await page.evaluate(() => localStorage['af-session'])).not.toContain('@');
});
