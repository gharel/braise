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
  await page.getByRole('button', { name: /Le missionnaire : faite, appuyer pour décocher/ }).click();
  await expect(page.getByText(/^0 faites sur/)).toBeVisible();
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

  // « Fait » par erreur : bandeau Annuler, puis « Retirer « fait » » sur la fiche.
  await page.goto('./#fiche/position/chandelle');
  await page.getByRole('button', { name: 'Fait', exact: true }).click();
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('button', { name: 'Encore' })).toBeVisible();
  await axe(page, 'bandeau annuler');
  await page.getByRole('button', { name: 'Annuler', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Fait', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Fait', exact: true }).click();
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('button', { name: 'Retirer « fait »' }).click();
  await expect(page.getByRole('button', { name: 'Fait', exact: true })).toBeVisible();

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

  // Écran leurre (désactivé d'office) : on l'active, puis liste de courses, retour par le code.
  await page.goto('./#reglages');
  await page.getByRole('switch', { name: /Écran leurre/ }).check();
  await page.goto('./#accueil');
  await page.getByRole('button', { name: 'Écran leurre', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Courses' })).toBeVisible();
  await expect(page.getByText('Braise')).toHaveCount(0);
  await page.getByRole('heading', { name: 'Courses' }).dblclick();
  await expect(page.getByRole('heading', { name: 'Code' })).toBeVisible();
});

test('jeux et histoires : parties gardées, accords, lecture reprise', async ({ page }) => {
  await premierLancement(page);
  const ecran = async (nom: string) => { await sansDebordement(page, nom); await axe(page, nom); };

  await page.getByRole('link', { name: 'Jeux' }).last().click();
  await expect(page.getByRole('heading', { name: 'Jeux' })).toBeVisible();
  await ecran('jeux');

  // Envies croisées : Léa répond à tout, passage, Sam répond, révélation.
  await page.getByRole('link', { name: /Envies croisées/ }).click();
  await page.getByRole('button', { name: /Nouvelle partie/ }).click();
  await page.getByRole('button', { name: 'C’est Léa, je commence' }).click();
  await ecran('envies');
  for (let i = 0; i < 40; i++) await page.getByRole('button', { name: i % 2 ? 'Oui, j’en ai envie' : 'Non, pas pour moi' }).click();
  await expect(page.getByRole('button', { name: 'C’est Sam, je commence' })).toBeVisible();
  await page.waitForTimeout(300); // fin de l'écriture en base
  // La partie se reprend après rechargement.
  await page.reload();
  await page.getByRole('button', { name: 'C’est Sam, je commence' }).click();
  for (let i = 0; i < 40; i++) await page.getByRole('button', { name: 'Oui, j’en ai envie' }).click();
  await page.getByRole('button', { name: 'Nous regardons ensemble' }).click();
  await expect(page.getByRole('heading', { name: '20 envies en commun' })).toBeVisible();
  await ecran('révélation');
  await page.getByRole('button', { name: 'Garder et terminer' }).click();
  await expect(page.getByRole('heading', { name: /Vos envies communes/ })).toBeVisible();

  // Dés, action ou vérité, bingo, sablier, surprise, quiz.
  await page.goto('./#jeux/des');
  await page.getByRole('button', { name: '1 minute' }).click();
  await page.getByRole('button', { name: 'Lancer les dés' }).click();
  await expect(page.getByRole('timer')).toBeVisible();
  await ecran('dés');
  await page.goto('./#jeux/action-verite');
  await page.getByRole('button', { name: 'Vérité' }).click();
  await expect(page.getByRole('button', { name: /Joker/ })).toBeVisible();
  await ecran('action ou vérité');
  await page.goto('./#jeux/bingo');
  await page.getByRole('button', { name: /16 défis/ }).click();
  await page.getByRole('button', { name: 'Défi 1', exact: true }).click();
  await page.getByRole('button', { name: 'Relevé' }).click();
  await expect(page.getByRole('status')).toContainText('1 sur 16');
  await ecran('bingo');
  await page.goto('./#jeux/sablier');
  await ecran('sablier');
  await page.getByRole('button', { name: 'Retourner le sablier' }).click();
  await expect(page.locator('.sablier-nuit')).toContainText('Consigne 1 sur 10');
  await ecran('sablier en cours');
  await page.getByRole('button', { name: 'Arrêter' }).click();
  await page.goto('./#jeux/surprise');
  await page.getByRole('button', { name: 'Tirer un défi' }).click();
  await page.getByRole('button', { name: 'Cacher la surprise' }).click();
  await expect(page.getByText('Une surprise de Léa attend Sam')).toBeVisible();
  await ecran('surprise');
  await page.goto('./#jeux/quiz');
  await page.getByRole('button', { name: 'Nouvelle partie' }).click();
  await page.getByRole('button', { name: 'C’est Léa, je commence' }).click();
  await ecran('quiz');

  // Histoires : filtre, lecture d'une nouvelle, reprise à la bonne page, sur mesure avec les prénoms.
  await page.goto('./#histoires');
  await ecran('histoires');
  await page.getByRole('button', { name: 'Nouvelles' }).click();
  await page.locator('a.histoire').first().click();
  await expect(page.getByText(/Chaleur :/)).toBeVisible();
  await ecran('avant la lecture');
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByRole('button', { name: 'Suivante' }).click();
  await expect(page.getByText(/page 2 \//)).toBeVisible();
  await ecran('lecture');
  await page.getByRole('button', { name: 'Réglages de la voix' }).click();
  await page.getByLabel('Ton').selectOption('0.9');
  await expect(page.getByRole('region', { name: 'Réglages de la voix' })).toBeVisible();
  await ecran('réglages de la voix');
  await page.reload();
  await page.getByRole('button', { name: 'Reprendre' }).click();
  await expect(page.getByText(/page 2 \//)).toBeVisible();
  await page.goto('./#histoires?filtre=sur-mesure');
  await page.locator('a.histoire').first().click();
  await page.getByRole('button', { name: 'Commencer' }).click();
  await expect(page.locator('.lecture')).toContainText('Léa');
  await page.goto('./#histoires?filtre=deux-voix');
  await page.locator('a.histoire').first().click();
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByRole('button', { name: 'Suivante' }).click();
  await expect(page.locator('.replique--2').first()).toContainText('Sam');
  await ecran('deux voix');
});

test('personnaliser, rôles selon les pronoms, roue cohérente', async ({ page }) => {
  await premierLancement(page);
  const ecran = async (nom: string) => { await sansDebordement(page, nom); await axe(page, nom); };

  // Ajouter un bonus, le retrouver ; modifier puis rétablir un élément de l'appli ; supprimer une pièce.
  await page.goto('./#explorer/bonus');
  await page.getByRole('link', { name: 'Ajouter un bonus' }).click();
  await page.getByLabel('Texte').fill('Un bonus à nous');
  await ecran('éditeur de bonus');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByText('Un bonus à nous')).toBeVisible();
  await ecran('bonus');
  await page.goto('./#fiche/piece/cuisine');
  await page.getByRole('link', { name: 'Modifier' }).click();
  await page.getByLabel('Nom').fill('Notre cuisine');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Notre cuisine').first()).toBeVisible();
  await page.getByRole('link', { name: 'Modifier' }).click();
  await page.getByRole('button', { name: /Revenir à la version/ }).click();
  await page.getByRole('button', { name: 'Supprimer' }).click();
  await page.getByRole('button', { name: 'Supprimer' }).last().click();
  await expect(page.getByRole('link', { name: /Cuisine/ })).toHaveCount(0);
  await page.goto('./#reglages');
  await page.getByRole('button', { name: 'Tout rétablir' }).click();
  await page.goto('./#explorer/positions');
  await page.getByRole('link', { name: 'Ajouter une position' }).click();
  await page.getByLabel('Nom').fill('La nôtre');
  await ecran('éditeur de position');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('link', { name: 'La nôtre' })).toBeVisible();

  // Léa (elle) est A, Sam (il) est B : dans une position où B reçoit, les rôles s'inversent.
  await page.goto('./#fiche/position/missionnaire');
  const texte = await page.locator('main').innerText();
  expect(texte).toContain('Léa');
  await page.getByRole('button', { name: 'Inverser les rôles' }).click();
  expect(await page.locator('main').innerText()).not.toEqual(texte);
  await ecran('fiche inversée');

  // Roue : vingt tirages, jamais une position qui demande un support absent de l'endroit.
  await page.goto('./#roue');
  for (let i = 0; i < 20; i++) {
    await page.getByRole('button', { name: 'Lancer la roue' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Tirage :' })).toBeVisible();
    const t = await page.getByRole('status').filter({ hasText: 'Tirage :' }).innerText();
    expect(t.includes('Douche') && /table|bureau|canapé/i.test(t), t).toBe(false);
  }
});

test('retoucher un schéma : pivot, tête, calques, vue, équipements, export (spec 017)', async ({ page }) => {
  await premierLancement(page);
  await page.goto('./#fiche/position/chandelle');
  await page.getByRole('button', { name: 'Retoucher le schéma' }).click();
  const dessin = page.getByRole('application');
  await expect(dessin).toBeVisible();
  await sansDebordement(page, 'éditeur');
  await axe(page, 'éditeur');

  // Au clavier : l’articulation choisie pivote, la mention se met à jour.
  await page.getByLabel('Articulation').selectOption('main0');
  await dessin.focus();
  await page.keyboard.press('Shift+ArrowUp');
  await page.keyboard.press('Shift+ArrowUp');
  await expect(page.getByRole('status').filter({ hasText: 'main proche' })).toHaveCount(1);
  await page.keyboard.press('r');
  await page.getByRole('button', { name: /Tourner la tête vers/ }).click();

  // Au doigt ou à la souris : faire glisser le genou de la personne choisie.
  const boite = (await dessin.boundingBox())!;
  const genou = await page.locator('.editeur__point--choisi').nth(4).boundingBox();
  if (genou) {
    await page.mouse.move(genou.x + genou.width / 2, genou.y + genou.height / 2);
    await page.mouse.down();
    await page.mouse.move(boite.x + boite.width * 0.2, boite.y + boite.height * 0.2, { steps: 5 });
    await page.mouse.up();
  }

  // Équipement : ajouter une table, la monter dans les calques, puis changer de vue.
  await page.getByRole('combobox', { name: 'Ajouter' }).selectOption('table');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await page.getByRole('button', { name: 'Monter : Table' }).click();
  await expect(page.getByRole('button', { name: 'Retirer : Table' })).toBeVisible();
  await page.getByRole('radio', { name: 'Dessus' }).click();
  await expect(page.getByRole('button', { name: 'Retirer : Sol' })).toHaveCount(0);
  await page.getByRole('radio', { name: 'Profil' }).click();
  await sansDebordement(page, 'éditeur modifié');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Schéma retouché')).toBeVisible();
  await axe(page, 'fiche retouchée');

  // Réglages : export en clair, sans prénom.
  await page.goto('./#reglages');
  await expect(page.getByText('1 schéma retouché.')).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter' }).first().click()]);
  expect(dl.suggestedFilename()).toMatch(/^braise-schemas-\d{4}-\d{2}-\d{2}\.json$/);
  const texte = await (await dl.createReadStream()).toArray().then((b) => Buffer.concat(b).toString('utf8'));
  const f = JSON.parse(texte);
  expect(f).toMatchObject({ app: 'braise', type: 'schemas-retouches', version: 1 });
  expect(f.schemas[0].schema.objets.some((o: { k: string }) => o.k === 'table')).toBe(true);
  expect(texte).not.toContain('Léa');
  await sansDebordement(page, 'réglages');
  await axe(page, 'réglages');

  // Revenir au schéma d’origine.
  await page.goto('./#fiche/position/chandelle');
  await page.getByRole('button', { name: 'Retoucher le schéma' }).click();
  await page.getByRole('button', { name: 'Revenir au schéma d’origine' }).click();
  await expect(page.getByText('Schéma retouché')).toHaveCount(0);
});

test('notions, sans pénétration, bilan à deux, débrief (specs 018 à 021)', async ({ page }) => {
  await premierLancement(page);

  // Savoir : liste, fiche, marquée lue.
  await page.goto('./#explorer/savoir');
  await expect(page.getByRole('link', { name: /Le cerveau, premier organe/ })).toBeVisible();
  await sansDebordement(page, 'savoir');
  await axe(page, 'savoir');
  await page.getByRole('link', { name: /Le cerveau, premier organe/ }).click();
  await expect(page.getByRole('heading', { name: 'Le cerveau, premier organe' })).toBeVisible();
  await page.getByRole('button', { name: 'Marquer comme lue' }).click();
  await expect(page.getByRole('button', { name: 'Lue', exact: true })).toBeVisible();
  await sansDebordement(page, 'notion');
  await axe(page, 'notion');

  // Accueil : notion du jour.
  await page.goto('./#accueil');
  await expect(page.getByText('Notion du jour')).toBeVisible();

  // Sans pénétration : filtre d'Explorer et roue.
  await page.goto('./#explorer/positions?sans=1');
  await expect(page.getByRole('link', { name: 'Le massage du dos' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Le missionnaire' })).toHaveCount(0);
  await page.goto('./#roue');
  await page.getByRole('switch', { name: /Sans pénétration/ }).check();
  await axe(page, 'roue sans pénétration');

  // Bilan : A puis B, révélation, idée gardée, enregistrement dans le carnet.
  await page.goto('./#jeux/bilan');
  await page.getByRole('button', { name: 'Nouveau bilan' }).click();
  await page.getByRole('button', { name: /C’est Léa, je commence/ }).click();
  await page.getByRole('textbox').fill('Les massages du dimanche');
  await page.getByRole('button', { name: 'Ajouter' }).click();
  await expect(page.getByText('Les massages du dimanche')).toBeVisible();
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: 'Colonne suivante' }).click();
  await page.getByRole('textbox').fill('Un week-end sans écran');
  await page.getByRole('button', { name: 'Ajouter' }).click();
  await page.getByRole('button', { name: 'Colonne suivante' }).click();
  await page.getByRole('button', { name: 'J’ai fini' }).click();
  await expect(page.getByText(/Rendez le téléphone à Sam/)).toBeVisible();
  await page.getByRole('button', { name: /C’est Sam, je commence/ }).click();
  await expect(page.getByText('Les massages du dimanche')).toHaveCount(0);
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Colonne suivante' }).click();
  await page.getByRole('button', { name: 'J’ai fini' }).click();
  await page.getByRole('button', { name: /Nous regardons ensemble/ }).click();
  await expect(page.getByText('Les massages du dimanche')).toBeVisible();
  await sansDebordement(page, 'bilan');
  await axe(page, 'bilan');
  await page.getByRole('button', { name: 'Garder l’idée' }).click();
  await page.getByRole('button', { name: 'Enregistrer dans le Carnet' }).click();
  await page.goto('./#carnet');
  await expect(page.getByRole('heading', { name: 'Idées à essayer' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Bilans et débriefs' })).toBeVisible();
  await axe(page, 'carnet');

  // Débrief : réponses facultatives, plus tard sans trace.
  await page.goto('./#debrief');
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByRole('button', { name: /C’est Léa, je commence/ }).click();
  await page.getByRole('button', { name: 'Un geste' }).click();
  await page.getByRole('button', { name: 'J’ai fini' }).click();
  await page.getByRole('button', { name: /C’est Sam, je commence/ }).click();
  await page.getByRole('button', { name: 'Voir nos réponses' }).click();
  await page.getByRole('button', { name: /Nous regardons ensemble/ }).click();
  await expect(page.getByText('Un geste')).toBeVisible();
  await sansDebordement(page, 'débrief');
  await axe(page, 'débrief');
  await page.getByRole('button', { name: 'Enregistrer dans le Carnet' }).click();
  await expect(page.getByText('Enregistré dans le Carnet.')).toBeVisible();
});
