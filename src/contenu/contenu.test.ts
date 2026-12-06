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

/** Specs 013 à 015 : faisabilité des 80 schémas (proportions uniques, quatre membres, mains, pieds, nez, contact, genoux). */
describe('schémas faisables', () => {
  const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const pres = (a: Pt, x: number, y: number) => Math.hypot(a[0] - x, a[1] - y) < 0.5;
  const poses = Object.entries(CLES) as [keyof typeof CLES & string, ClesPose][];
  /** Échelle unique de la spec 014, dans le repère carré 128 × 128 ; pied et nez de la spec 015. */
  const FOURCHETTES = { tronc: [44, 50], cuisse: [26, 30], tibia: [24, 28], bras: [20, 26], cou: [9, 13], pied: [5, 8], nez: [9.5, 12] } as const;
  const dans = (v: number, [min, max]: readonly [number, number]) => v >= min - 0.5 && v <= max + 0.5;
  const chaque = (f: (id: keyof typeof CLES, qui: 'A' | 'B', c: Cles) => void) => {
    for (const [id, cles] of poses) for (const qui of ['A', 'B'] as const) f(id, qui, cles[qui]);
  };

  it('toutes les poses déclarent leurs points clés, même sans contact voulu', () => {
    expect(Object.keys(CLES).sort()).toEqual(Object.keys(POSES).sort());
  });
  it('chaque personnage a deux bras et deux jambes complets, et un nez (spec 015)', () => {
    chaque((id, qui, c) => {
      expect(c.bras, `${id} ${qui} : bras`).toHaveLength(2);
      expect(c.jambes, `${id} ${qui} : jambes`).toHaveLength(2);
      for (const b of c.bras) for (const p of [b.epaule, b.main]) expect(p.every(Number.isFinite), `${id} ${qui} : bras incomplet`).toBe(true);
      for (const j of c.jambes) for (const p of [j.hanche, j.genou, j.cheville, j.pied]) expect(p.every(Number.isFinite), `${id} ${qui} : jambe incomplète`).toBe(true);
      expect(c.nez.every(Number.isFinite), `${id} ${qui} : nez`).toBe(true);
      // Les deux membres d’une paire ne se superposent pas exactement : le membre éloigné dépasse.
      expect(dist(c.bras[0].main, c.bras[1].main), `${id} ${qui} : mains confondues`).toBeGreaterThan(2);
      expect(dist(c.jambes[0].genou, c.jambes[1].genou) + dist(c.jambes[0].pied, c.jambes[1].pied), `${id} ${qui} : jambes confondues`).toBeGreaterThan(3);
    });
  });
  it('les points clés sont les extrémités réelles des segments dessinés', () => {
    chaque((id, qui, c) => {
      const traits = POSES[id].filter((t) => 'qui' in t && t.qui === qui);
      /** Un segment de cette nature relie p et q (dans un sens ou dans l’autre), avec le bon éclaircissement. */
      const relie = (p: Pt, q: Pt, nature: 'corps' | 'pied', loin: boolean, quoi: string) => expect(
        traits.some((t) => t.k === nature && !!t.loin === loin && ((pres(p, t.x1, t.y1) && pres(q, t.x2, t.y2)) || (pres(q, t.x1, t.y1) && pres(p, t.x2, t.y2)))),
        `${id} ${qui} : ${quoi} (${p} → ${q}) ne correspond à aucun trait`,
      ).toBe(true);
      relie(c.bassin, c.epaule, 'corps', false, 'tronc');
      expect(traits.some((t) => t.k === 'tete' && pres(c.tete, t.x, t.y)), `${id} ${qui} : tête`).toBe(true);
      expect(traits.some((t) => t.k === 'nez' && pres(c.nez, t.x, t.y)), `${id} ${qui} : nez`).toBe(true);
      for (const b of c.bras) {
        expect(b.epaule, `${id} ${qui} : bras attaché ailleurs qu’à l’épaule`).toEqual(c.epaule);
        relie(b.epaule, b.main, 'corps', b.loin, 'bras');
        expect(traits.some((t) => t.k === 'main' && !!t.loin === b.loin && pres(b.main, t.x, t.y)), `${id} ${qui} : main (${b.main}) non dessinée`).toBe(true);
      }
      for (const j of c.jambes) {
        expect(j.hanche, `${id} ${qui} : jambe attachée ailleurs qu’au bassin`).toEqual(c.bassin);
        relie(j.hanche, j.genou, 'corps', j.loin, 'cuisse');
        relie(j.genou, j.cheville, 'corps', j.loin, 'tibia');
        relie(j.cheville, j.pied, 'pied', j.loin, 'pied');
      }
      // Un seul côté éloigné au plus, et jamais le membre proche.
      expect(c.bras.filter((b) => b.loin).length, `${id} ${qui} : bras éloignés`).toBeLessThanOrEqual(1);
      expect(c.jambes.filter((j) => j.loin).length, `${id} ${qui} : jambes éloignées`).toBeLessThanOrEqual(1);
      expect(c.bras[0].loin || c.jambes[0].loin, `${id} ${qui} : membre proche éclairci`).toBe(false);
    });
  });
  it('proportions : tronc, cou, nez, cuisse, tibia, pied et bras dans les fourchettes', () => {
    chaque((id, qui, c) => {
      const mesure = (v: number, f: keyof typeof FOURCHETTES, quoi: string) => expect(dans(v, FOURCHETTES[f]), `${id} ${qui} : ${quoi} ${v.toFixed(1)}`).toBe(true);
      mesure(dist(c.epaule, c.bassin), 'tronc', 'tronc');
      mesure(dist(c.epaule, c.tete), 'cou', 'tête à l’épaule');
      mesure(dist(c.tete, c.nez), 'nez', 'nez au centre de la tête');
      for (const j of c.jambes) {
        mesure(dist(j.hanche, j.genou), 'cuisse', 'cuisse');
        mesure(dist(j.genou, j.cheville), 'tibia', 'tibia');
        mesure(dist(j.cheville, j.pied), 'pied', 'pied');
      }
      for (const b of c.bras) mesure(dist(b.epaule, b.main), 'bras', 'bras');
    });
  });
  it('tout tient dans le cadre carré, sans passer sous le sol', () => {
    for (const [id, traits] of Object.entries(POSES)) {
      const dedans = (x: number, y: number, r: number, quoi: string) => expect(x - r >= -1 && x + r <= 129 && y - r >= -1 && y + r <= 121, `${id} : ${quoi} (${x}, ${y}) hors cadre`).toBe(true);
      for (const t of traits) {
        if (t.k === 'tete') dedans(t.x, t.y, 7, `tête ${t.qui}`);
        if (t.k === 'nez') dedans(t.x, t.y, 0.8, `nez ${t.qui}`);
        if (t.k === 'main') dedans(t.x, t.y, 4.2, `main ${t.qui}`);
        if (t.k === 'corps' || t.k === 'pied') {
          const r = t.k === 'pied' ? 2.75 : (t.ep ?? 12) / 2;
          for (const [x, y] of [[t.x1, t.y1], [t.x2, t.y2]]) expect(x - r >= -1 && x + r <= 129 && y - r >= -1 && y <= 120, `${id} : ${t.k} ${t.qui} (${x}, ${y}) hors cadre`).toBe(true);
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
  it('à genoux ou à quatre pattes : ni genou ni cheville plus haut que la hanche (sauf jambes relevées)', () => {
    chaque((id, qui, c) => {
      if (c.appui !== 'genoux') return;
      for (const j of c.jambes) for (const p of [j.genou, j.cheville]) expect(p[1], `${id} ${qui} : (${p}) au-dessus de la hanche (${c.bassin})`).toBeGreaterThanOrEqual(c.bassin[1] - 2);
    });
  });
});
