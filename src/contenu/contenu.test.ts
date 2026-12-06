import { describe, expect, it } from 'vitest';
import { BONUS, LIEUX, PIECES, POSITIONS } from '.';
import { CLES, POSES, type Cles, type ClesPose, type Pt } from './poses';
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

/** Specs 013 et 014 : faisabilité des 80 schémas (proportions uniques, contact, genoux). */
describe('schémas faisables', () => {
  const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const poses = Object.entries(CLES) as [keyof typeof CLES & string, ClesPose][];
  /** Échelle unique de la spec 014, dans le repère carré 128 × 128. */
  const FOURCHETTES = { tronc: [44, 50], cuisse: [26, 30], tibia: [24, 28], bras: [20, 26], cou: [9, 13] } as const;
  const dans = (v: number, [min, max]: readonly [number, number]) => v >= min - 0.5 && v <= max + 0.5;

  it('toutes les poses déclarent leurs points clés, même sans contact voulu', () => {
    expect(Object.keys(CLES).sort()).toEqual(Object.keys(POSES).sort());
  });
  it('les points clés sont bien des extrémités des segments dessinés', () => {
    for (const [id, cles] of poses) {
      for (const qui of ['A', 'B'] as const) {
        const c: Cles = cles[qui];
        const traits = POSES[id].filter((t) => 'qui' in t && t.qui === qui);
        const sur = (p: Pt, nature: string) => expect(
          traits.some((t) => (t.k === 'tete' ? nature === 'tete' && Math.hypot(t.x - p[0], t.y - p[1]) < 0.5 : t.k === 'corps' && nature !== 'tete' && (Math.hypot(t.x1 - p[0], t.y1 - p[1]) < 0.5 || Math.hypot(t.x2 - p[0], t.y2 - p[1]) < 0.5))),
          `${id} ${qui} : ${nature} (${p}) ne correspond à aucun trait`,
        ).toBe(true);
        sur(c.tete, 'tete');
        sur(c.epaule, 'epaule');
        sur(c.bassin, 'bassin');
        c.genoux?.forEach((g) => sur(g, 'genou'));
        c.pieds?.forEach((p) => sur(p, 'pied'));
        c.mains?.forEach((m) => sur(m, 'main'));
      }
    }
  });
  it('proportions : tronc, cou, cuisse, tibia et bras dans les fourchettes', () => {
    for (const [id, cles] of poses) {
      for (const qui of ['A', 'B'] as const) {
        const c = cles[qui];
        expect(dans(dist(c.epaule, c.bassin), FOURCHETTES.tronc), `${id} ${qui} : tronc ${dist(c.epaule, c.bassin).toFixed(1)}`).toBe(true);
        expect(dans(dist(c.epaule, c.tete), FOURCHETTES.cou), `${id} ${qui} : tête à ${dist(c.epaule, c.tete).toFixed(1)} de l’épaule`).toBe(true);
        c.genoux?.forEach((g, i) => {
          expect(dans(dist(c.bassin, g), FOURCHETTES.cuisse), `${id} ${qui} : cuisse ${dist(c.bassin, g).toFixed(1)}`).toBe(true);
          const pied = c.pieds?.[i];
          if (pied) expect(dans(dist(g, pied), FOURCHETTES.tibia), `${id} ${qui} : tibia ${dist(g, pied).toFixed(1)}`).toBe(true);
        });
        c.mains?.forEach((m) => expect(dans(dist(c.epaule, m), FOURCHETTES.bras), `${id} ${qui} : bras ${dist(c.epaule, m).toFixed(1)}`).toBe(true));
      }
    }
  });
  it('chaque silhouette a ses deux jambes ou au moins une, dessinées en cuisse et tibia', () => {
    for (const [id, cles] of poses) for (const qui of ['A', 'B'] as const) expect(cles[qui].genoux?.length ?? 0, `${id} ${qui}`).toBeGreaterThan(0);
  });
  it('tout tient dans le cadre carré, sans passer sous le sol', () => {
    for (const [id, traits] of Object.entries(POSES)) {
      for (const t of traits) {
        if (t.k === 'tete') expect(t.x - 7 >= -0.5 && t.x + 7 <= 128.5 && t.y - 7 >= -0.5 && t.y + 7 <= 128.5, `${id} : tête (${t.x}, ${t.y}) hors cadre`).toBe(true);
        if (t.k === 'corps') {
          const r = (t.ep ?? 12) / 2;
          for (const [x, y] of [[t.x1, t.y1], [t.x2, t.y2]]) expect(x - r >= -1 && x + r <= 129 && y - r >= -1 && y <= 120, `${id} : segment ${t.qui} (${x}, ${y}) hors cadre`).toBe(true);
        }
      }
    }
  });
  it('contact : bassin contre bassin à moins de 8, ou bouche contre bassin à l’oral', () => {
    for (const [id, cles] of poses) {
      if (cles.contact === 'bassin') expect(dist(cles.A.bassin, cles.B.bassin), `${id} : bassins à ${dist(cles.A.bassin, cles.B.bassin).toFixed(1)}`).toBeLessThan(8);
      if (cles.contact === 'bouche') {
        expect(cles.donne?.length, `${id} : qui donne ?`).toBeGreaterThan(0);
        // La tête est un disque de rayon 7 : elle touche le bassin de l’autre (épaisseur 12) quand son centre en est à moins de 13.
        for (const qui of cles.donne ?? []) {
          const autre = qui === 'A' ? 'B' : 'A';
          expect(dist(cles[qui].tete, cles[autre].bassin), `${id} : tête de ${qui} au bassin de ${autre}`).toBeLessThan(13);
        }
      }
    }
  });
  it('à genoux ou à quatre pattes : ni genou ni pied plus haut que la hanche (sauf jambes relevées)', () => {
    for (const [id, cles] of poses) {
      for (const qui of ['A', 'B'] as const) {
        const c = cles[qui];
        if (c.appui !== 'genoux') continue;
        for (const p of [...(c.genoux ?? []), ...(c.pieds ?? [])]) expect(p[1], `${id} ${qui} : (${p}) au-dessus de la hanche (${c.bassin})`).toBeGreaterThanOrEqual(c.bassin[1] - 2);
      }
    }
  });
});
