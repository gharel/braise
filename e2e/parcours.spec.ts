import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

async function sansDebordement(page: Page, ecran = '') {
  const l = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const trop = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > w + 1).slice(0, 3).map((e) => `${e.tagName}.${e.className}`);
    return { d: document.documentElement.scrollWidth - w, trop };
  });
  expect(l.d, `défilement horizontal ${ecran} : ${l.trop.join(' ')}`).toBeLessThanOrEqual(0);
}

async function axe(page: Page, ecran: string) {
  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    await page.waitForTimeout(250); // fin des transitions de couleur (150 ms)
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(r.violations.map((v) => `${ecran} (${theme}) : ${v.id} ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  }
  await page.evaluate(() => { delete document.documentElement.dataset.theme; });
}

async function premierLancement(page: Page, code?: string) {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Bienvenue à vous deux' })).toBeVisible();
  await axe(page, 'premier lancement');
  await page.getByRole('textbox').first().fill('Léa');
  await page.getByRole('textbox').nth(1).fill('Sam');
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('radio', { name: /Chaud/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Eau, douche, bain' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  if (code) {
    await page.getByLabel('Code de 4 à 6 chiffres').fill(code);
    await page.getByRole('button', { name: 'Poser le code et commencer' }).click();
  } else {
    await page.getByRole('button', { name: 'Commencer sans code' }).click();
  }
  await expect(page.getByRole('heading', { name: /Léa et Sam/ })).toBeVisible();
}

test('parcours complet : lancement, bibliothèque, roue, carnet', async ({ page }) => {
  const requetes: string[] = [];
  await premierLancement(page);
  page.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1')) requetes.push(r.url()); });
  await sansDebordement(page);
  await axe(page, 'accueil');

  // Bibliothèque : cocher depuis la grille, puis la fiche.
  await page.goto('./#explorer/positions');
  await expect(page.getByText(/faites sur/)).toBeVisible();
  await page.getByRole('button', { name: /Marquer Le missionnaire comme faite/ }).click();
  await expect(page.getByText(/^1 faites sur/)).toBeVisible();
  await sansDebordement(page);
  await axe(page, 'explorer');
  await page.getByRole('link', { name: 'Le lotus' }).click();
  await expect(page.getByRole('heading', { name: 'Comment faire' })).toBeVisible();
  await page.getByRole('button', { name: 'À essayer' }).click();
  await expect(page.getByRole('button', { name: 'À essayer' })).toHaveAttribute('aria-pressed', 'true');
  await sansDebordement(page);
  await axe(page, 'fiche');

  // Thème écarté : la douche n'apparaît pas.
  await page.goto('./#explorer/pieces');
  await expect(page.getByRole('link', { name: /Cuisine/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Douche/ })).toHaveCount(0);
  await axe(page, 'pièces');
  await page.goto('./#explorer/lieux');
  await axe(page, 'lieux');

  // Roue : un tirage complet, puis « c'est fait ».
  await page.goto('./#roue');
  await page.getByRole('button', { name: 'Lancer la roue' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Tirage :' })).toBeVisible();
  await sansDebordement(page);
  await axe(page, 'roue');
  await page.getByRole('button', { name: 'C’est fait' }).click();
  await page.getByRole('button', { name: '5 sur 5' }).click();
  await page.getByRole('button', { name: 'Enregistrer' }).click();

  // Carnet : badges obtenus.
  await page.goto('./#carnet');
  await expect(page.getByText('obtenu').first()).toBeAttached();
  await expect(page.getByRole('heading', { name: 'Vos moments' })).toBeVisible();
  await sansDebordement(page);
  await axe(page, 'carnet');

  await page.goto('./#reglages');
  await expect(page.getByRole('heading', { name: 'Discrétion' })).toBeVisible();
  await sansDebordement(page);
  await axe(page, 'réglages');

  expect(requetes, 'aucune requête hors du site').toEqual([]);
});

test('code : données chiffrées, verrou, sortie rapide', async ({ page }) => {
  await premierLancement(page, '2468');
  await page.goto('./#explorer/positions');
  await page.getByRole('button', { name: /Marquer Le missionnaire comme faite/ }).click();
  await page.waitForTimeout(300);

  // Rien de lisible dans IndexedDB.
  const brut = await page.evaluate(() => new Promise<string>((ok) => {
    const r = indexedDB.open('braise');
    r.onsuccess = () => {
      const t = r.result.transaction('coffre').objectStore('coffre').get('etat');
      t.onsuccess = () => ok(JSON.stringify(t.result));
    };
  }));
  expect(brut).not.toContain('Léa');
  expect(brut).not.toContain('missionnaire');

  // Verrou à la main, puis au rechargement.
  await page.getByRole('button', { name: 'Verrouiller' }).click();
  await expect(page.getByRole('heading', { name: 'Code' })).toBeVisible();
  await axe(page, 'verrou');
  for (const n of '1357') await page.getByRole('button', { name: n, exact: true }).click();
  await expect(page.getByText('Code erroné.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Code' })).toBeVisible();
  for (const n of '2468') await page.getByRole('button', { name: n, exact: true }).click();
  await expect(page.getByText(/faites sur/)).toBeVisible();
  await expect(page.getByText(/^1 faites sur/)).toBeVisible();

  // Sortie rapide : liste de courses, retour par le code.
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Courses' })).toBeVisible();
  await expect(page.getByText('Braise')).toHaveCount(0);
  await page.getByRole('heading', { name: 'Courses' }).dblclick();
  await expect(page.getByRole('heading', { name: 'Code' })).toBeVisible();
});
