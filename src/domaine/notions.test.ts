import { describe, expect, it } from 'vitest';
import { LIEUX, PIECES, POSITIONS, BONUS } from '@/contenu';
import { CARTES } from '@/contenu/cartes';
import { DEFIS } from '@/contenu/defis';
import { ENVIES } from '@/contenu/envies';
import { NOTIONS } from '@/contenu/notions';
import { archiverBilan, ajouterAuBilan, ajouterIdee, basculerChoix, COLONNES, majDebrief, nouveauBilan, nouveauDebrief, retirerDuBilan, suivanteDuBilan, suivantDebrief } from './bilan';
import { etatVide, reponseDebriefVide, type Etat } from './etat';
import { paquetEnvies, tirerCarte } from './jeux';
import { positionSansPenetration, texteSansPenetration } from './penetration';
import { notionDuJour, notionsPermises } from './savoir';
import { autorise } from './tirage';

const profil = (e: Etat, chaleurMax: 1 | 2 | 3 | 4 = 4): Etat => ({ ...e, profil: { a: { prenom: 'Léa', pronom: 'elle' }, b: { prenom: 'Sam', pronom: 'iel' }, chaleurMax, themesEcartes: [] } });
const sans = (e: Etat): Etat => ({ ...e, reglages: { ...e.reglages, sansPenetration: true } });

describe('sans pénétration (spec 019)', () => {
  it('positions : les préliminaires, sauf choix contraire du couple', () => {
    expect(POSITIONS.filter(positionSansPenetration)).toHaveLength(13);
    expect(positionSansPenetration({ famille: 'debout' })).toBe(false);
    expect(positionSansPenetration({ famille: 'debout', sansPenetration: true })).toBe(true);
    expect(positionSansPenetration({ famille: 'preliminaires', sansPenetration: false })).toBe(false);
  });
  it('textes : reconnaît la pénétration et pas le nom « baiser »', () => {
    expect(texteSansPenetration('Faire l’amour à la lueur des bougies')).toBe(false);
    expect(texteSansPenetration('Baiser dans le jardin, la nuit')).toBe(false);
    expect(texteSansPenetration('Se raconter notre premier baiser')).toBe(true);
    expect(texteSansPenetration('Échanger de longs baisers, comme aux premiers temps')).toBe(true);
    expect(texteSansPenetration('Se masser les pieds en racontant sa journée')).toBe(true);
  });
  it('assez de contenus sans pénétration pour que rien ne se vide', () => {
    expect(ENVIES.filter((e) => texteSansPenetration(e.texte)).length).toBeGreaterThanOrEqual(40);
    expect(CARTES.filter((c) => texteSansPenetration(c.texte)).length).toBeGreaterThanOrEqual(100);
    expect(DEFIS.filter((d) => texteSansPenetration(d.texte)).length).toBeGreaterThanOrEqual(60);
    expect(BONUS.filter((b) => texteSansPenetration(b.texte)).length).toBeGreaterThanOrEqual(20);
    expect(PIECES.length + LIEUX.length).toBeGreaterThan(0);
  });
  it('un candidat pénétrant est écarté quand le filtre est actif, pas sinon', () => {
    const c = { type: 'position' as const, id: 'x', penetrant: true };
    expect(autorise(profil(etatVide()), c)).toBe(true);
    expect(autorise(sans(profil(etatVide())), c)).toBe(false);
    expect(autorise(sans(profil(etatVide())), { ...c, penetrant: false })).toBe(true);
  });
  it('jeux : aucune envie ni carte pénétrante quand le filtre est actif', () => {
    const e = sans(profil(etatVide()));
    const ids = paquetEnvies(e, ENVIES, 40);
    expect(ids.length).toBeGreaterThan(20);
    for (const id of ids) expect(texteSansPenetration(ENVIES.find((x) => x.id === id)!.texte), id).toBe(true);
    for (let i = 0; i < 40; i++) {
      const { carte: c } = tirerCarte(e, CARTES, 'action', 4, [], () => i / 40, 'A');
      if (c) expect(texteSansPenetration(c.texte), c.id).toBe(true);
    }
  });
});

describe('notions (spec 018)', () => {
  it('8 notions, ids uniques, à deux, sans tiret cadratin ni apostrophe droite', () => {
    expect(NOTIONS).toHaveLength(8);
    expect(new Set(NOTIONS.map((n) => n.id)).size).toBe(8);
    for (const n of NOTIONS) for (const t of [n.titre, ...n.texte]) {
      expect(t, t).not.toMatch(/'|—|–/);
      expect(t, t).not.toMatch(/\p{Extended_Pictographic}/u);
      expect(t, t).not.toMatch(/\bfap\b/i);
    }
  });
  it('la chaleur maximale écarte les notions trop chaudes', () => {
    expect(notionsPermises(profil(etatVide(), 4))).toHaveLength(8);
    expect(notionsPermises(profil(etatVide(), 1)).length).toBeLessThan(8);
  });
  it('notion du jour : stable dans la journée, jamais une notion lue, nulle quand tout est lu', () => {
    const e = profil(etatVide());
    const a = notionDuJour(e, '2026-12-08');
    expect(a).toEqual(notionDuJour(e, '2026-12-08'));
    const lue = { ...e, savoir: { lues: [a!.id], aRelire: [] } };
    expect(notionDuJour(lue, '2026-12-08')!.id).not.toBe(a!.id);
    expect(notionDuJour({ ...e, savoir: { lues: NOTIONS.map((n) => n.id), aRelire: [] } }, '2026-12-08')).toBeNull();
  });
});

describe('bilan à deux (spec 020)', () => {
  it('chaque partenaire remplit quatre colonnes, puis révélation ; pas de doublon ni de phrase vide', () => {
    let p = nouveauBilan();
    for (const qui of ['A', 'B'] as const) {
      expect(p.tour).toBe(qui);
      for (let i = 0; i < COLONNES.length; i++) {
        p = ajouterAuBilan(p, qui, COLONNES[i].cle, '  une phrase  ');
        p = ajouterAuBilan(p, qui, COLONNES[i].cle, 'une phrase');
        p = ajouterAuBilan(p, qui, COLONNES[i].cle, '   ');
        p = suivanteDuBilan(p);
      }
    }
    expect(p.tour).toBe('revelation');
    expect(p.A.garder).toEqual(['une phrase']);
    expect(p.B.arreter).toEqual(['une phrase']);
    expect(retirerDuBilan(p, 'A', 'garder', 0).A.garder).toEqual([]);
    expect(archiverBilan(p, '2026-12-08').A.commencer).toEqual(['une phrase']);
  });
  it('après la saisie de A, l’écran de passage s’affiche avant B', () => {
    let p = nouveauBilan();
    for (let i = 0; i < COLONNES.length; i++) p = suivanteDuBilan(p);
    expect(p.tour).toBe('B');
    expect(p.passage).toBe(true);
    expect(p.etape).toBe(0);
  });
  it('un « commencer » devient une idée à essayer, sans doublon', () => {
    let e = etatVide();
    e = ajouterIdee(e, 'Un massage lent', 'A', '2026-12-08');
    e = ajouterIdee(e, 'Un massage lent', 'B', '2026-12-08');
    expect(e.idees).toHaveLength(1);
  });
});

describe('débrief (spec 021)', () => {
  it('chacun répond à son tour, avec passage, puis révélation ; aucune réponse obligatoire', () => {
    let p = nouveauDebrief();
    p = majDebrief(p, 'A', { texte: 'Le rythme lent' });
    p = { ...p, A: basculerChoix(p.A, 'geste') };
    p = suivantDebrief(p);
    expect(p.tour).toBe('B');
    expect(p.passage).toBe(true);
    p = suivantDebrief(p);
    expect(p.tour).toBe('revelation');
    expect(p.B).toEqual(reponseDebriefVide());
    expect(basculerChoix(basculerChoix(reponseDebriefVide(), 'x'), 'x').plu).toEqual([]);
  });
});
