import { describe, expect, it } from 'vitest';
import { CARTES } from './cartes';
import { DEFIS } from './defis';
import { DES } from './des';
import { DEUX_VOIX } from './deux-voix';
import { ENVIES } from './envies';
import { GABARITS } from './gabarits';
import { INTERACTIVES } from './interactives';
import { NOUVELLES } from './nouvelles';
import { QUESTIONS } from './questions';
import { SABLIER } from './sablier';
import { THEMES_ENVIES } from './types-jeux';

const textes = (o: unknown): string[] => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(textes) : o && typeof o === 'object' ? Object.values(o).flatMap(textes) : []);

describe('contenus des lots 2 et 3', () => {
  it('volumes', () => {
    expect(ENVIES).toHaveLength(120);
    expect(CARTES).toHaveLength(320);
    expect(DEFIS).toHaveLength(155);
    expect(SABLIER).toHaveLength(40);
    expect(QUESTIONS).toHaveLength(40);
    expect(NOUVELLES).toHaveLength(6);
    expect(DEUX_VOIX).toHaveLength(3);
    expect(INTERACTIVES).toHaveLength(3);
    expect(GABARITS).toHaveLength(4);
    for (const t of THEMES_ENVIES) expect(ENVIES.filter((e) => e.theme === t.id).length).toBeGreaterThanOrEqual(5);
    for (const c of [1, 2, 3, 4]) for (const type of ['action', 'verite']) expect(CARTES.filter((x) => x.chaleur === c && x.type === type).length).toBeGreaterThan(10);
    expect(DES.gestes.some((g) => g.chaleur === 1) && DES.zones.some((z) => z.chaleur === 1)).toBe(true);
  });
  it('ids uniques', () => {
    for (const l of [ENVIES, CARTES, DEFIS, SABLIER, QUESTIONS, [...NOUVELLES, ...DEUX_VOIX, ...INTERACTIVES, ...GABARITS]]) expect(new Set(l.map((x) => x.id)).size).toBe(l.length);
  });
  it('histoires interactives : renvois valides, pages atteignables, au moins deux fins', () => {
    for (const h of INTERACTIVES) {
      expect(h.pages[h.debut]).toBeDefined();
      const vues = new Set<string>();
      const pile = [h.debut];
      while (pile.length) {
        const id = pile.pop()!;
        if (vues.has(id)) continue;
        vues.add(id);
        for (const c of h.pages[id].choix ?? []) { expect(h.pages[c.vers], `${h.id} → ${c.vers}`).toBeDefined(); pile.push(c.vers); }
      }
      expect(vues.size).toBe(Object.keys(h.pages).length);
      expect(Object.values(h.pages).filter((p) => !p.choix?.length).length).toBeGreaterThanOrEqual(2);
    }
  });
  it('gabarits : seules les variables connues, trois formes par accord', () => {
    for (const g of GABARITS) for (const p of g.paragraphes) for (const m of p.matchAll(/\{([^}]*)\}/g)) {
      const v = m[1];
      if (/^[AB]:/.test(v)) expect(v.slice(2).split('|'), v).toHaveLength(3);
      else expect(['A', 'B', 'piece', 'envie'], v).toContain(v);
    }
  });
  it('typographie : pas d’apostrophe droite, de tiret cadratin ni d’emoji', () => {
    const tout = textes([ENVIES, CARTES, DEFIS, DES, SABLIER, QUESTIONS, NOUVELLES, DEUX_VOIX, INTERACTIVES, GABARITS]).filter((t) => !/^[a-z0-9-]+$/.test(t));
    for (const t of tout) {
      expect(t, t).not.toMatch(/'/);
      expect(t, t).not.toMatch(/[—–]/);
      expect(t, t).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });
});
