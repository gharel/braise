import { describe, expect, it } from 'vitest';
import { BONUS, LIEUX, PIECES, POSITIONS } from '.';
import { POSES } from './poses';
import { FAMILLES, FAMILLES_LIEUX } from './types';

const textes = (o: unknown): string[] => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(textes) : o && typeof o === 'object' ? Object.values(o).flatMap(textes) : []);

describe('contenus', () => {
  it('volumes du lot 1', () => {
    expect(POSITIONS).toHaveLength(80);
    expect(PIECES).toHaveLength(12);
    expect(LIEUX).toHaveLength(40);
    expect(BONUS).toHaveLength(40);
  });
  it('ids uniques et renvois valides', () => {
    for (const l of [POSITIONS, PIECES, LIEUX, BONUS]) expect(new Set(l.map((x) => x.id)).size).toBe(l.length);
    const ids = new Set(POSITIONS.map((p) => p.id));
    for (const p of POSITIONS) {
      for (const x of p.enchainer) expect(ids.has(x), `${p.id} → ${x}`).toBe(true);
      expect(POSES[p.pose]).toBeDefined();
    }
  });
  it('chaque pose n’est utilisée que par une position du catalogue (spec 010)', () => {
    const vues = new Map<string, string>();
    for (const p of POSITIONS) {
      expect(vues.get(p.pose), `${p.pose} : ${vues.get(p.pose)} et ${p.id}`).toBeUndefined();
      vues.set(p.pose, p.id);
    }
    expect(vues.size).toBe(Object.keys(POSES).length);
  });
  it('chaque famille est représentée', () => {
    for (const f of FAMILLES) expect(POSITIONS.some((p) => p.famille === f.id)).toBe(true);
    for (const f of FAMILLES_LIEUX) expect(LIEUX.filter((l) => l.famille === f.id).length).toBeGreaterThan(0);
  });
  it('les lieux hors d’un espace privé portent le thème « hors de chez soi »', () => {
    for (const l of LIEUX.filter((x) => x.horsPrive)) expect(l.themes).toContain('exterieur');
  });
  it('typographie : pas d’apostrophe droite, de tiret cadratin ni d’emoji', () => {
    const tout = textes([POSITIONS, PIECES, LIEUX, BONUS]).filter((t) => !/^[a-z0-9-]+$/.test(t));
    for (const t of tout) {
      expect(t, t).not.toMatch(/'/);
      expect(t, t).not.toMatch(/—/);
      expect(t, t).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });
});
