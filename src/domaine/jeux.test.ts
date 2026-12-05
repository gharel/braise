import { describe, expect, it } from 'vitest';
import { CARTES } from '@/contenu/cartes';
import { DEFIS } from '@/contenu/defis';
import { ENVIES } from '@/contenu/envies';
import { LIEUX, PIECES, POSITIONS } from '@/contenu';
import { etatVide, type Etat, type PartieEnvies, type PartieQuiz } from './etat';
import { remplir } from './histoires';
import { chaleurDes, etapeQuiz, grilleBingo, lignesBingo, paquetEnvies, repondreEnvie, repondreQuiz, reveler, scoreQuiz, tirerCarte } from './jeux';
import { bilan } from './progression';

const profil = (e: Etat): Etat => ({ ...e, profil: { a: { prenom: 'Léa', pronom: 'elle' }, b: { prenom: 'Sam', pronom: 'iel' }, chaleurMax: 2, themesEcartes: ['eau'] } });
const cat = { positions: POSITIONS, pieces: PIECES, lieux: LIEUX };

describe('envies croisées', () => {
  it('paquet de 40 permis, varié, sans les envies déjà communes', () => {
    const e = profil(etatVide());
    e.jeux.accords = [ENVIES[0].id];
    const p = paquetEnvies(e, ENVIES);
    expect(p).toHaveLength(40);
    expect(p).not.toContain(ENVIES[0].id);
    const envies = p.map((id) => ENVIES.find((x) => x.id === id)!);
    expect(envies.every((x) => x.chaleur <= 2 && !x.themes?.includes('eau'))).toBe(true);
    expect(new Set(envies.map((x) => x.theme)).size).toBeGreaterThanOrEqual(6);
  });
  it('révèle les accords et les « à discuter », jamais un non', () => {
    let p: PartieEnvies = { paquet: ['a', 'b', 'c', 'd'], reponses: { A: {}, B: {} }, tour: 'A', passage: false };
    for (const [id, r] of [['a', 2], ['b', 2], ['c', 1], ['d', 0]] as const) p = repondreEnvie(p, id, r);
    expect(p.tour).toBe('B');
    expect(p.passage).toBe(true);
    for (const [id, r] of [['a', 2], ['b', 1], ['c', 1], ['d', 2]] as const) p = repondreEnvie(p, id, r);
    expect(p.tour).toBe('revelation');
    expect(reveler(p)).toEqual({ accords: ['a'], aDiscuter: ['b', 'c'] });
  });
});

describe('dés, cartes, bingo', () => {
  it('la chaleur monte tous les 6 lancers sans dépasser le plafond', () => {
    expect(chaleurDes(1, 5, true, 4)).toBe(1);
    expect(chaleurDes(1, 6, true, 4)).toBe(2);
    expect(chaleurDes(1, 60, true, 2)).toBe(2);
    expect(chaleurDes(1, 60, false, 4)).toBe(1);
  });
  it('les cartes respectent la chaleur et ne reviennent pas avant la fin du paquet', () => {
    const e = profil(etatVide());
    let vus: string[] = [];
    const n = CARTES.filter((c) => c.type === 'verite' && c.chaleur <= 1 && !c.themes?.includes('eau')).length;
    for (let i = 0; i < n; i++) {
      const r = tirerCarte(e, CARTES, 'verite', 1, vus);
      expect(r.carte!.chaleur).toBe(1);
      expect(vus).not.toContain(r.carte!.id);
      vus = r.vus;
    }
    expect(tirerCarte(e, CARTES, 'verite', 1, vus).carte).not.toBeNull();
  });
  it('grille du mois reproductible ; lignes, colonnes, diagonales', () => {
    const e = profil(etatVide());
    const g = grilleBingo(e, DEFIS, '2026-12');
    expect(g).toHaveLength(16);
    expect(grilleBingo(e, DEFIS, '2026-12')).toEqual(g);
    expect(lignesBingo([0, 1, 2])).toHaveLength(0);
    expect(lignesBingo([0, 1, 2, 3])).toHaveLength(1);
    expect(lignesBingo([3, 6, 9, 12, 0, 4, 8])).toHaveLength(2);
    expect(lignesBingo([2, 4, 6], 3)).toHaveLength(1);
    const etat = { ...e, jeux: { ...e.jeux, bingo: { '2026-12': { cases: g, cochees: [0, 5, 10, 15] } } } };
    expect(bilan(etat, cat).badges.map((b) => b.id)).toContain('bingo');
  });
});

describe('vous me connaissez ?', () => {
  it('score commun des bonnes devinettes', () => {
    let p: PartieQuiz = { questions: ['q1', 'q2'], reponses: { A: {}, B: {} }, tour: 'A', passage: false };
    expect(etapeQuiz(p)).toEqual({ id: 'q1', quoi: 0, rang: 0 });
    p = repondreQuiz(p, 'q1', 0, 1); p = repondreQuiz(p, 'q1', 1, 2); p = repondreQuiz(p, 'q2', 0, 0); p = repondreQuiz(p, 'q2', 1, 3);
    expect(p.tour).toBe('B');
    p = repondreQuiz(p, 'q1', 0, 2); p = repondreQuiz(p, 'q1', 1, 1); p = repondreQuiz(p, 'q2', 0, 0); p = repondreQuiz(p, 'q2', 1, 1);
    expect(p.tour).toBe('revelation');
    // A devine q1 (2 = 2), B devine q1 (1 = 1), A rate q2 (3 ≠ 0), B rate q2 (1 ≠ 0)
    expect(scoreQuiz(p)).toBe(2);
  });
});

describe('histoires sur mesure', () => {
  it('prénoms, pièce, envie et accords selon les pronoms', () => {
    const p = profil(etatVide()).profil!;
    const t = remplir('{A} attend {B} dans {piece}. {A:Elle|Il|Iel} est {A:prête|prêt|prêt·e}, {B:elle|lui|iel} aussi, pour {envie}.', p, { piece: 'la cuisine', envie: 'danser' });
    expect(t).toBe('Léa attend Sam dans la cuisine. Elle est prête, iel aussi, pour danser.');
  });
});
