import { describe, expect, it } from 'vitest';
import { BONUS, LIEUX, PIECES, POSITIONS } from '.';
import { CLES, POSES, type Cles, type Pt } from './poses';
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

/** Spec 013 : faisabilité des schémas (proportions, contact, genoux). */
describe('schémas faisables', () => {
  const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const poses = Object.entries(CLES) as [keyof typeof CLES & string, NonNullable<(typeof CLES)[keyof typeof CLES]>][];
  const FOURCHETTES = { tronc: [46, 56], cuisse: [24, 30], tibia: [22, 28], bras: [18, 26] } as const;
  const dans = (v: number, [min, max]: readonly [number, number]) => v >= min - 0.5 && v <= max + 0.5;

  /** Poses du catalogue dont les points clés ne sont pas encore déclarés (silhouettes debout ou schémas à repenser) : à réduire. */
  const SANS_CLES: string[] = [
    // Debout, assis droit ou à genoux droit : avec un tronc de 46 à 56, la tête sort du repère (84 de haut) ; ces silhouettes gardent un tronc raccourci. Points clés à déclarer (tête, bassin, genoux) quand elles seront redessinées.
    'debout', 'debout-dos', 'plie-en-deux', 'escalier', 'sous-la-douche', 'face-au-miroir', 'valse', 'danseuse', 'portage', 'portage-au-mur', 'table-de-cuisine', 'accoudoir', 'pied-du-lit', 'au-bord', 'papillon', 'equerre', 'brouette', 'pont', 'chandelle', 'demi-lune', 'massage', 'trone', 'trone-inverse', 'lotus', 'araignee', 'coin-du-canape', 'balancoire',
    // A debout ou à genoux droit au-dessus de B (même contrainte de hauteur) : à repenser en penchant A, comme Le genou levé.
    'par-derriere', 'reverence', 'renes', 'saut-de-grenouille', 'surplomb', 'vague-couchee', 'jambes-relevees', 'genou-au-coeur', 'pied-sur-l-epaule', 'v-ouvert', 'livre-ouvert',
    // Vue de dessus ou corps à corps dont le contact reste à tracer.
    'bascule', 'le-t', 'croix', 'nage-lente', 'doigts', 'arc', 'amazone-de-cote', 'descente', 'chemin-des-baisers', 'cunnilingus', 'fellation',
  ];

  it('toute pose a ses points clés, ou figure dans la liste des poses non couvertes', () => {
    for (const k of Object.keys(POSES)) expect(CLES[k as keyof typeof CLES] !== undefined || SANS_CLES.includes(k), k).toBe(true);
    for (const k of SANS_CLES) expect(CLES[k as keyof typeof CLES], `${k} est couverte, retirez-la de la liste`).toBeUndefined();
  });
  it('les points clés sont bien des extrémités des segments dessinés', () => {
    for (const [id, cles] of poses) {
      for (const qui of ['A', 'B'] as const) {
        const c: Cles = cles[qui];
        const traits = POSES[id].filter((t) => 'qui' in t && t.qui === qui);
        const sur = (p: Pt, nature: string) => expect(
          traits.some((t) => (t.k === 'tete' ? Math.hypot(t.x - p[0], t.y - p[1]) < 0.5 : t.k === 'corps' && nature !== 'tete' && (Math.hypot(t.x1 - p[0], t.y1 - p[1]) < 0.5 || Math.hypot(t.x2 - p[0], t.y2 - p[1]) < 0.5))),
          `${id} ${qui} : ${nature} (${p}) ne correspond à aucun trait`,
        ).toBe(true);
        sur(c.tete, 'tete');
        sur(c.bassin, 'bassin');
        if (c.epaule) sur(c.epaule, 'epaule');
        c.genoux?.forEach((g) => sur(g, 'genou'));
        c.pieds?.forEach((p) => sur(p, 'pied'));
      }
    }
  });
  it('proportions : tronc, cuisse et tibia dans les fourchettes', () => {
    for (const [id, cles] of poses) {
      for (const qui of ['A', 'B'] as const) {
        const c = cles[qui];
        if (c.epaule) expect(dans(dist(c.epaule, c.bassin), FOURCHETTES.tronc), `${id} ${qui} : tronc ${dist(c.epaule, c.bassin).toFixed(1)}`).toBe(true);
        c.genoux?.forEach((g, i) => {
          expect(dans(dist(c.bassin, g), FOURCHETTES.cuisse), `${id} ${qui} : cuisse ${dist(c.bassin, g).toFixed(1)}`).toBe(true);
          const pied = c.pieds?.[i];
          if (pied) expect(dans(dist(g, pied), FOURCHETTES.tibia), `${id} ${qui} : tibia ${dist(g, pied).toFixed(1)}`).toBe(true);
        });
      }
    }
  });
  it('contact : bassin contre bassin à moins de 8, ou bouche contre bassin à l’oral', () => {
    for (const [id, cles] of poses) {
      if (cles.contact === 'bassin') expect(dist(cles.A.bassin, cles.B.bassin), `${id} : bassins à ${dist(cles.A.bassin, cles.B.bassin).toFixed(1)}`).toBeLessThan(8);
      if (cles.contact === 'bouche') {
        expect(cles.donne?.length, `${id} : qui donne ?`).toBeGreaterThan(0);
        // La tête est un disque de rayon 8 : elle touche le bassin de l’autre quand son centre en est à moins de 14.
        for (const qui of cles.donne ?? []) {
          const autre = qui === 'A' ? 'B' : 'A';
          expect(dist(cles[qui].tete, cles[autre].bassin), `${id} : tête de ${qui} au bassin de ${autre}`).toBeLessThan(14);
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
