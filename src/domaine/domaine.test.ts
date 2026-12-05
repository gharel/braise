import { describe, expect, it } from 'vitest';
import { LIEUX, PIECES, POSITIONS } from '@/contenu';
import { chiffrer, dechiffrer, deriverCle, nouveauSel } from './crypto';
import { choisirDefi, lundi } from './defi';
import { cle, etatDe, etatVide, type Etat } from './etat';
import { bilan, synthese } from './progression';
import { autorise, poids, tirer, type Candidat } from './tirage';
import { exporter, fusionner, importer } from '@/donnees/stockage';

const profil = (e: Etat): Etat => ({ ...e, profil: { a: { prenom: 'Léa', pronom: 'elle' }, b: { prenom: 'Sam', pronom: 'il' }, chaleurMax: 2, themesEcartes: ['eau'] } });
const cat = { positions: POSITIONS, pieces: PIECES, lieux: LIEUX };

describe('états des éléments', () => {
  it('« pas pour nous » l’emporte, puis fait, puis à essayer', () => {
    let e = etatVide();
    expect(etatDe(e, 'piece', 'cuisine')).toBe('neutre');
    e = { ...e, statuts: { [cle('piece', 'cuisine')]: 'essayer' } };
    expect(etatDe(e, 'piece', 'cuisine')).toBe('essayer');
    e = { ...e, moments: [{ id: '1', date: '2026-12-01', type: 'piece', ref: 'cuisine' }] };
    expect(etatDe(e, 'piece', 'cuisine')).toBe('fait');
    e = { ...e, statuts: { [cle('piece', 'cuisine')]: 'non' } };
    expect(etatDe(e, 'piece', 'cuisine')).toBe('non');
  });
  it('un élément associé à un moment compte comme fait', () => {
    const e: Etat = { ...etatVide(), moments: [{ id: '1', date: '2026-12-01', type: 'piece', ref: 'salon', avec: [{ type: 'position', ref: 'lotus' }] }] };
    expect(etatDe(e, 'position', 'lotus')).toBe('fait');
  });
});

describe('tirage', () => {
  const liste: Candidat[] = [
    { type: 'position', id: 'a', chaleur: 1 },
    { type: 'position', id: 'b', chaleur: 1 },
    { type: 'position', id: 'chaud', chaleur: 3 },
    { type: 'position', id: 'douche', chaleur: 1, themes: ['eau'] },
  ];
  it('ne tire jamais un « pas pour nous », une chaleur trop haute ou un thème écarté', () => {
    const e = { ...profil(etatVide()), statuts: { [cle('position', 'b')]: 'non' as const } };
    for (let i = 0; i < 2000; i++) expect(tirer(e, liste)?.id).toBe('a');
    expect(autorise(e, liste[2])).toBe(false);
    expect(autorise(e, liste[3])).toBe(false);
  });
  it('pondère : « à essayer » deux fois plus, fait récemment trois fois moins', () => {
    const maintenant = Date.parse('2026-12-05');
    const e: Etat = { ...profil(etatVide()), statuts: { [cle('position', 'a')]: 'essayer' } };
    expect(poids(e, liste[0], maintenant)).toBe(2);
    const e2: Etat = { ...e, moments: [{ id: '1', date: '2026-12-01', type: 'position', ref: 'b' }] };
    expect(poids(e2, liste[1], maintenant)).toBeCloseTo(1 / 3);
    let a = 0;
    for (let i = 0; i < 10_000; i++) if (tirer(e2, liste, Math.random, maintenant)?.id === 'a') a++;
    // a : 2 / (2 + 1/3) ≈ 0,857
    expect(a / 10_000).toBeGreaterThan(0.83);
    expect(a / 10_000).toBeLessThan(0.88);
  });
});

describe('progression', () => {
  it('ne compte que les nouveautés, plus défis et badges', () => {
    const e: Etat = { ...etatVide(), moments: [
      { id: '1', date: '2026-12-01', type: 'position', ref: 'missionnaire' },
      { id: '2', date: '2026-12-02', type: 'position', ref: 'missionnaire' },
      { id: '3', date: '2026-12-03', type: 'defi', ref: 'piece:cuisine', avec: [{ type: 'piece', ref: 'cuisine' }] },
    ] };
    const s = synthese(e);
    expect(s.positions.size).toBe(1);
    expect(s.pieces.size).toBe(1);
    const b = bilan(e, cat);
    // 2 nouveautés (20) + 1 défi (5) + badge « premier pas » (25)
    expect(b.points).toBe(50);
    expect(b.badges.map((x) => x.id)).toEqual(['premier-pas']);
  });
  it('tour de la maison quand toutes les pièces sont faites', () => {
    const e: Etat = { ...etatVide(), moments: PIECES.map((p, i) => ({ id: String(i), date: '2026-12-01', type: 'piece' as const, ref: p.id })) };
    expect(bilan(e, cat).badges.some((b) => b.id === 'tour-maison')).toBe(true);
  });
});

describe('défi de la semaine', () => {
  it('lundi de la semaine', () => {
    expect(lundi(new Date(2026, 11, 5))).toBe('2026-11-30');
    expect(lundi(new Date(2026, 10, 30))).toBe('2026-11-30');
  });
  it('reproductible, jamais déjà fait ni interdit', () => {
    const e = profil(etatVide());
    const pool: Candidat[] = PIECES.map((p) => ({ type: 'piece', id: p.id, themes: p.themes }));
    const d1 = choisirDefi(e, pool, '2026-11-30', false);
    const d2 = choisirDefi(e, pool, '2026-11-30', false);
    expect(d1).toEqual(d2);
    expect(['douche', 'salle-de-bain']).not.toContain(d1!.ref);
    const autre = choisirDefi(e, pool, '2026-11-30', true, d1!.ref);
    expect(autre!.ref).not.toBe(d1!.ref);
  });
});

describe('chiffrement et sauvegarde', () => {
  it('chiffre et refuse un code faux', async () => {
    const sel = nouveauSel();
    const k = await deriverCle('1234', sel);
    const p = await chiffrer({ x: 1 }, k, sel);
    expect(p.donnees).not.toContain('"x"');
    expect(await dechiffrer(p, k)).toEqual({ x: 1 });
    await expect(dechiffrer(p, await deriverCle('9999', sel))).rejects.toThrow();
  });
  it('export, import et fusion', async () => {
    const a: Etat = { ...profil(etatVide()), moments: [{ id: '1', date: '2026-12-01', type: 'piece', ref: 'salon' }] };
    const b: Etat = { ...etatVide(), moments: [{ id: '2', date: '2026-11-01', type: 'piece', ref: 'cuisine' }], statuts: { [cle('lieu', 'x')]: 'non' } };
    const f = await exporter(b, 'secret123');
    const lu = await importer(JSON.stringify(f), 'secret123');
    await expect(importer(JSON.stringify(f), 'faux')).rejects.toThrow();
    const m = fusionner(a, lu);
    expect(m.moments.map((x) => x.id)).toEqual(['2', '1']);
    expect(m.profil?.a.prenom).toBe('Léa');
    expect(m.statuts[cle('lieu', 'x')]).toBe('non');
  });
});
