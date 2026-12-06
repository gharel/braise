import { describe, expect, it } from 'vitest';
import { BONUS, LIEUX, PIECES, POSITIONS } from '.';
import { CLES, POSES, type Cles, type ClesPose, type Pt, type Sur } from './poses';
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

/** Specs 013 à 016 : faisabilité des 80 schémas (proportions uniques, quatre membres, coudes, mains posées, pieds, nez, contact, genoux). */
describe('schémas faisables', () => {
  const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const pres = (a: Pt, x: number, y: number) => Math.hypot(a[0] - x, a[1] - y) < 0.5;
  const poses = Object.entries(CLES) as [keyof typeof CLES & string, ClesPose][];
  /** Échelle unique de la spec 014, dans le repère carré 128 × 128 ; pied et nez de la spec 015 ; bras et avant-bras de la spec 016. */
  const FOURCHETTES = { tronc: [44, 50], cuisse: [26, 30], tibia: [24, 28], bras: [26, 30], avantBras: [22, 26], cou: [9, 13], pied: [5, 8], nez: [9.5, 12] } as const;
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
      for (const b of c.bras) for (const p of [b.epaule, b.coude, b.main]) expect(p.every(Number.isFinite), `${id} ${qui} : bras incomplet`).toBe(true);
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
      /** Un segment de cette nature relie p et q (dans un sens ou dans l’autre), avec le bon éclaircissement (et la bonne épaisseur, si donnée). */
      const relie = (p: Pt, q: Pt, nature: 'corps' | 'pied', loin: boolean, quoi: string, ep?: number) => expect(
        traits.some((t) => t.k === nature && !!t.loin === loin && (ep === undefined || (t.k === 'corps' && t.ep === ep))
          && ((pres(p, t.x1, t.y1) && pres(q, t.x2, t.y2)) || (pres(q, t.x1, t.y1) && pres(p, t.x2, t.y2)))),
        `${id} ${qui} : ${quoi} (${p} → ${q}) ne correspond à aucun trait`,
      ).toBe(true);
      relie(c.bassin, c.epaule, 'corps', false, 'tronc');
      expect(traits.some((t) => t.k === 'tete' && pres(c.tete, t.x, t.y)), `${id} ${qui} : tête`).toBe(true);
      expect(traits.some((t) => t.k === 'nez' && pres(c.nez, t.x, t.y)), `${id} ${qui} : nez`).toBe(true);
      for (const b of c.bras) {
        expect(b.epaule, `${id} ${qui} : bras attaché ailleurs qu’à l’épaule`).toEqual(c.epaule);
        relie(b.epaule, b.coude, 'corps', b.loin, 'bras', 7);
        relie(b.coude, b.main, 'corps', b.loin, 'avant-bras', 6);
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
      for (const b of c.bras) {
        mesure(dist(b.epaule, b.coude), 'bras', 'bras');
        mesure(dist(b.coude, b.main), 'avantBras', 'avant-bras');
      }
    });
  });
  it('coude plié dans le sens naturel, sans hyperextension ni repli au-delà de 145° (spec 016)', () => {
    chaque((id, qui, c) => {
      // La poitrine regarde vers `avant` : bras pendant, la main plie de ce côté ; ce sens tourne avec le bras quand il se lève.
      const [dx, dy] = [c.bassin[0] - c.epaule[0], c.bassin[1] - c.epaule[1]];
      const sens = Math.sign(dx * c.avant[1] - dy * c.avant[0]);
      expect(Math.abs(c.avant[0] * dx + c.avant[1] * dy) / Math.hypot(dx, dy), `${id} ${qui} : avant non perpendiculaire au tronc`).toBeLessThan(0.02);
      for (const b of c.bras) {
        const [ux, uy] = [b.coude[0] - b.epaule[0], b.coude[1] - b.epaule[1]];
        // Distance signée de la main à la droite du bras (positive du côté horaire, vu de l’épaule vers le coude).
        const cote = (ux * (b.main[1] - b.coude[1]) - uy * (b.main[0] - b.coude[0])) / Math.hypot(ux, uy);
        if (!c.face) expect(cote * sens, `${id} ${qui} : coude à l’envers (main à ${cote.toFixed(1)} du bras)`).toBeGreaterThan(-1);
        expect(dist(b.epaule, b.main), `${id} ${qui} : bras replié au-delà de 145°`).toBeGreaterThan(15);
      }
    });
  });
  it('mains posées là où le dit le texte : à moins de 6 de la cible, et la cible sur la bonne partie du corps ou du décor (spec 016)', () => {
    const versSeg = (p: Pt, a: Pt, b: Pt) => {
      const [vx, vy] = [b[0] - a[0], b[1] - a[1]];
      const l2 = vx * vx + vy * vy;
      const f = l2 === 0 ? 0 : Math.min(1, Math.max(0, ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l2));
      return dist(p, [a[0] + f * vx, a[1] + f * vy]);
    };
    const milieu = (a: Pt, b: Pt, f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    /** Parties du corps : segments (ou points) et distance tolérée, épaisseur du corps comprise. */
    const parties: Record<Exclude<Sur, 'sol' | 'mur' | 'meuble'>, [(c: Cles) => [Pt, Pt][], number]> = {
      hanche: [(c) => [[c.bassin, c.bassin]], 12], fesses: [(c) => [[c.bassin, c.bassin]], 12], sexe: [(c) => [[c.bassin, c.bassin]], 12],
      taille: [(c) => [[c.bassin, milieu(c.bassin, c.epaule, 0.45)]], 9],
      ventre: [(c) => [[c.bassin, c.epaule]], 9], torse: [(c) => [[c.bassin, c.epaule]], 9], dos: [(c) => [[c.bassin, c.epaule]], 9],
      epaule: [(c) => [[c.epaule, c.epaule]], 10], nuque: [(c) => [[c.epaule, c.tete]], 9], tete: [(c) => [[c.tete, c.tete]], 11],
      cuisse: [(c) => c.jambes.map((j) => [j.hanche, j.genou] as [Pt, Pt]), 9],
      genou: [(c) => c.jambes.map((j) => [j.genou, j.genou] as [Pt, Pt]), 9],
      cheville: [(c) => c.jambes.map((j) => [j.cheville, j.pied] as [Pt, Pt]), 9],
      jambe: [(c) => c.jambes.flatMap((j) => [[j.hanche, j.genou], [j.genou, j.cheville]] as [Pt, Pt][]), 9],
      bras: [(c) => c.bras.flatMap((b) => [[b.epaule, b.coude], [b.coude, b.main]] as [Pt, Pt][]), 9],
      main: [(c) => c.bras.map((b) => [b.main, b.main] as [Pt, Pt]), 9],
    };
    let cibles = 0;
    for (const [id, cles] of poses) for (const qui of ['A', 'B'] as const) for (const b of cles[qui].bras) {
      if (!b.cible || !b.sur) continue;
      cibles++;
      const quoi = `${id} ${qui} : main sur ${b.sur}${b.de ? ` de ${b.de}` : ''}`;
      expect(dist(b.main, b.cible), `${quoi}, à ${dist(b.main, b.cible).toFixed(1)} de sa cible`).toBeLessThan(6);
      const decor = POSES[id].filter((t) => !('qui' in t));
      const p = b.cible;
      if (b.sur === 'sol') {
        // La main repose sur le sol (y = 120) ou sur le plateau d’un meuble sous elle.
        const plateaux = [120, ...decor.flatMap((t) => ((t.k === 'meuble' || t.k === 'table') && p[0] >= t.x && p[0] <= t.x + t.l ? [t.y] : []))];
        expect(plateaux.some((y) => Math.abs(p[1] + 4.2 - y) <= 3), `${quoi} : pas posée sur une surface (${p})`).toBe(true);
      } else if (b.sur === 'mur') {
        expect(decor.some((t) => t.k === 'mur' && Math.abs(p[0] - t.x) <= 7), `${quoi} : loin du mur (${p})`).toBe(true);
      } else if (b.sur === 'meuble') {
        const contre = (x: number, y: number, l: number, h: number) => Math.hypot(Math.max(x - p[0], 0, p[0] - x - l), Math.max(y - p[1], 0, p[1] - y - h)) <= 6;
        expect(decor.some((t) => (t.k === 'meuble' || t.k === 'accoudoir' ? contre(t.x, t.y, t.l, t.h) : t.k === 'table' ? contre(t.x, t.y, t.l, 5) : false)), `${quoi} : loin du meuble (${p})`).toBe(true);
      } else {
        expect(b.de, `${quoi} : à qui ?`).toBeDefined();
        const [segs, tol] = parties[b.sur];
        const d = Math.min(...segs(cles[b.de ?? qui]).map(([a, z]) => versSeg(p, a, z)));
        expect(d, `${quoi} : cible à ${d.toFixed(1)} de la partie visée`).toBeLessThanOrEqual(tol);
      }
    }
    expect(cibles, 'cibles de main déclarées').toBeGreaterThan(80);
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
