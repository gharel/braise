import { expect, test, type Page } from '@playwright/test';

// Bibliothèque d’Explorer : ouverture d’une fiche en haut, retour à la position de la liste, tri par numéro,
// fiche précédente et suivante (flèches, balayage, boutons). Tests muets : aucune voix, aucun son.
test.use({ reducedMotion: 'reduce' });

async function demarrer(page: Page) {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Bienvenue à vous deux' })).toBeVisible();
  await page.getByRole('textbox').first().fill('Léa');
  await page.getByRole('textbox').nth(1).fill('Sam');
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('radio', { name: /Chaud/ }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Eau, douche, bain' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Commencer sans code' }).click();
  await expect(page.getByRole('heading', { name: /Léa et Sam/ })).toBeVisible();
}

const defilement = (page: Page) => page.evaluate(() => Math.round(window.scrollY));
const hash = (page: Page) => page.evaluate(() => location.hash);
const entrees = (page: Page) => page.evaluate(() => history.length);
const liste = (page: Page) => page.evaluate(() => (JSON.parse(sessionStorage.getItem('braise:liste') ?? '{}').ids ?? []) as string[]);

/** Balayage du doigt : touchstart puis touchend, comme un vrai geste (le test tourne avec hasTouch). */
async function balayer(page: Page, de: number, vers: number) {
  await page.evaluate(({ de, vers }) => {
    const cible = document.querySelector('main.contenu')!;
    const y = Math.round(innerHeight / 2);
    const toucher = (x: number) => new Touch({ identifier: 1, target: cible, clientX: x, clientY: y });
    cible.dispatchEvent(new TouchEvent('touchstart', { touches: [toucher(de)], changedTouches: [toucher(de)], bubbles: true, cancelable: true }));
    cible.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: [toucher(vers)], bubbles: true, cancelable: true }));
  }, { de, vers });
}

test('ouvrir une fiche après avoir défilé : en haut ; Retour : la liste retrouve sa position', async ({ page }) => {
  await demarrer(page);
  await page.goto('./#explorer/positions');
  await expect(page.getByText(/faites sur/)).toBeVisible();
  await page.waitForTimeout(300); // l’ouverture de la page garde le haut deux ou trois images
  await page.evaluate(() => window.scrollTo(0, 99999));
  const bas = await defilement(page);
  expect(bas).toBeGreaterThan(1000);
  // Une tuile vers le milieu : on la rend visible puis on mémorise la position réelle de la liste.
  await page.evaluate(() => window.scrollTo(0, 1500));
  await expect.poll(() => defilement(page)).toBe(1500);
  await page.locator('.tuile').nth(18).click({ position: { x: 20, y: 60 } });
  await expect.poll(() => page.evaluate(() => location.hash)).toMatch(/^#fiche\/position\//);
  await expect(page.locator('h1.sr-only')).toBeAttached();
  await expect.poll(() => defilement(page)).toBe(0);
  // Même une fois la fiche entièrement dessinée.
  await page.waitForTimeout(300);
  expect(await defilement(page)).toBe(0);
  await page.goBack();
  await expect.poll(() => hash(page)).toMatch(/^#explorer\/positions/);
  await expect.poll(async () => Math.abs((await defilement(page)) - (await page.evaluate(() => JSON.parse(sessionStorage.getItem('braise:defil') ?? '{}')['#explorer/positions'] as number)))).toBeLessThanOrEqual(2);
  expect(await defilement(page)).toBeGreaterThan(1000);
  // Un simple changement de tri (adresse remplacée) ne fait pas remonter la page.
  const avant = await defilement(page);
  // clic sans faire défiler jusqu’au bouton (le test ne doit pas remonter la page à la place du code)
  await page.getByRole('button', { name: 'Nom', exact: true }).evaluate((b) => (b as HTMLElement).click());
  await expect.poll(() => hash(page)).toContain('tri=nom');
  await page.waitForTimeout(200);
  expect(await defilement(page)).toBe(avant);
});

test('tri par numéro, puis fiche suivante au clavier, Retour ramène à la liste', async ({ page }) => {
  await demarrer(page);
  await page.goto('./#explorer/positions');
  await page.getByRole('button', { name: 'N°', exact: true }).click();
  await expect.poll(() => hash(page)).toContain('tri=num');
  await expect(page.getByRole('button', { name: 'N°', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => (await liste(page)).length).toBeGreaterThan(10);
  await page.locator('.tuile').first().click({ position: { x: 20, y: 60 } });
  await expect(page.getByText(/^Position n° 1\b/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Fiche précédente' })).toBeDisabled();
  const entreesAvant = await entrees(page);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText(/^Position n° 2\b/)).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText(/^Position n° 3\b/)).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByText(/^Position n° 2\b/)).toBeVisible();
  await page.getByRole('button', { name: 'Fiche suivante' }).click();
  await expect(page.getByText(/^Position n° 3\b/)).toBeVisible();
  expect(await entrees(page)).toBe(entreesAvant); // remplacement, pas d’entrée en plus
  expect(await defilement(page)).toBe(0);
  await page.getByRole('button', { name: 'Retour' }).click();
  await expect.poll(() => hash(page)).toContain('#explorer/positions');
  expect(await hash(page)).toContain('tri=num');
});

test('les voisins suivent la liste filtrée et triée vue dans l’onglet', async ({ page }) => {
  await demarrer(page);
  await page.goto('./#explorer/positions?tri=nom&famille=assis');
  await expect(page.getByText(/faites sur/)).toBeVisible();
  const ids = await liste(page);
  expect(ids.length).toBeGreaterThan(2);
  await page.locator('.tuile').nth(1).click({ position: { x: 20, y: 60 } });
  await expect.poll(() => hash(page)).toBe(`#fiche/position/${ids[1]}`);
  await expect(page.getByRole('button', { name: 'Fiche suivante' })).toBeEnabled();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => hash(page)).toBe(`#fiche/position/${ids[2]}`);
});

test('balayage du doigt vers la fiche suivante et précédente, pas dans l’éditeur de schéma', async ({ page }, info) => {
  test.skip(!info.project.use.hasTouch, 'geste tactile');
  await demarrer(page);
  await page.goto('./#explorer/positions?tri=num');
  await expect.poll(async () => (await liste(page)).length).toBeGreaterThan(10);
  await page.locator('.tuile').first().click({ position: { x: 20, y: 60 } });
  await expect(page.getByText(/^Position n° 1\b/)).toBeVisible();
  const w = page.viewportSize()!.width;
  await balayer(page, w - 40, 40); // vers la gauche : suivante
  await expect(page.getByText(/^Position n° 2\b/)).toBeVisible();
  await balayer(page, 40, w - 40); // vers la droite : précédente
  await expect(page.getByText(/^Position n° 1\b/)).toBeVisible();
  await balayer(page, 40, w - 40); // pas de précédente : rien ne bouge
  await expect(page.getByText(/^Position n° 1\b/)).toBeVisible();
  // L’éditeur de schéma garde le doigt pour lui, et coupe aussi les flèches du clavier.
  await page.getByRole('button', { name: 'Retoucher le schéma' }).click();
  await expect(page.locator('.editeur')).toBeVisible();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const ici = await hash(page);
  await balayer(page, w - 40, 40);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(250);
  expect(await hash(page)).toBe(ici);
  await expect(page.getByRole('button', { name: 'Fiche suivante' })).toBeDisabled();
});

test('pièces, lieux et savoir : tri et fiches voisines', async ({ page }) => {
  await demarrer(page);
  const numero = async () => Number((await page.getByText(/^(Pièce|Lieu|Notion) n° \d+/).first().textContent())!.match(/n° (\d+)/)![1]);
  for (const onglet of ['pieces', 'lieux', 'savoir']) {
    await page.goto(`./#explorer/${onglet}?tri=num`);
    await expect(page.getByRole('button', { name: 'N°', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(async () => (await liste(page)).length).toBeGreaterThan(1);
    const ids = await liste(page);
    await page.locator(onglet === 'savoir' ? 'a.lien-ligne' : '.liste a.lien-ligne').first().click();
    await expect(page.getByText(/^(Pièce|Lieu|Notion) n° \d+/).first()).toBeVisible();
    const premier = await numero();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => hash(page)).toContain(ids[1]);
    await expect.poll(numero).toBeGreaterThan(premier); // tri par numéro : le suivant a un numéro plus grand
    await page.getByRole('button', { name: 'Retour' }).click();
    await expect.poll(() => hash(page)).toContain(`#explorer/${onglet}`);
  }
});
