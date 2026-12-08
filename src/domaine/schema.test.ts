import { describe, expect, it } from 'vitest';
import { ECHELLE, POSES, type Trait } from '@/contenu/poses';
import type { PoseId } from '@/contenu/types';
import {
  ajouterObjet,
  angleDe,
  borner,
  changerVue,
  deplacerCalque,
  deplacerObjet,
  depuisDessin,
  depuisPose,
  horsLimites,
  LIMITES,
  memeTrait,
  nouvelEquipement,
  pivoter,
  placer,
  redimensionner,
  regardeDevant,
  retirerObjet,
  retournerTete,
  schemaValide,
  tournerPersonne,
  versTraits,
  type Personne,
} from './schema';

const IDS = Object.keys(POSES) as PoseId[];
const dist = (p: readonly number[], q: readonly number[]) => Math.hypot(q[0] - p[0], q[1] - p[1]);

/** Dessin tel qu’il s’affiche : un trait dessiné deux fois ne compte qu’à son dernier passage. */
const visibles = (t: Trait[]) => t.filter((x, i) => t.lastIndexOf(x) === i);

function longueurs(p: Personne) {
  const q = placer(p);
  return [
    dist(p.b, q.epaule),
    dist(q.epaule, q.tete),
    ...[0, 1].flatMap((i) => [dist(p.b, q.genoux[i]), dist(q.genoux[i], q.chevilles[i]), dist(q.chevilles[i], q.pieds[i]), dist(q.epaule, q.coudes[i]), dist(q.coudes[i], q.mains[i])]),
  ];
}
const ATTENDU = [ECHELLE.tronc, ECHELLE.cou, ...[0, 1].flatMap(() => [ECHELLE.cuisse, ECHELLE.tibia, ECHELLE.pied, ECHELLE.bras, ECHELLE.avantBras])];

describe('conversion des 80 dessins', () => {
  it('compte 80 dessins', () => expect(IDS.length).toBe(80));

  it.each(IDS)('%s : dessin identique', (id) => {
    const s = depuisDessin(id);
    const avant = visibles(POSES[id]);
    const apres = versTraits(s);
    expect(apres.length).toBe(avant.length);
    apres.forEach((t, i) => expect(memeTrait(t, avant[i], 0.35), `${i} ${JSON.stringify(t)} ≠ ${JSON.stringify(avant[i])}`).toBe(true));
    expect(schemaValide(s)).toBe(true);
  });
});

describe('gestes', () => {
  const s = depuisPose(IDS[0]);
  const p = s.personnes.A;

  it('chaque geste garde les longueurs', () => {
    const gestes = [pivoter(p, 'genou0', [0, 0]), pivoter(p, 'cheville1', [128, 0]), pivoter(p, 'pied0', [0, 128]), pivoter(p, 'epaule', [64, 0]), pivoter(p, 'coude1', [0, 64]), pivoter(p, 'main0', [128, 128]), pivoter(p, 'tete', [0, 0]), tournerPersonne(p, 15)];
    for (const g of gestes) longueurs(g).forEach((l, i) => expect(l).toBeCloseTo(ATTENDU[i], 0));
  });

  it('l’articulation du dessus reste fixe', () => {
    const q = placer(p);
    const a = placer(pivoter(p, 'cheville0', [0, 0]));
    expect(a.genoux[0]).toEqual(q.genoux[0]);
    expect(a.bassin).toEqual(q.bassin);
    const b = placer(pivoter(p, 'main1', [0, 0]));
    expect(b.coudes[1]).toEqual(q.coudes[1]);
    const c = placer(pivoter(p, 'genou1', [0, 0]));
    expect(c.bassin).toEqual(q.bassin);
    expect(c.genoux[0]).toEqual(q.genoux[0]);
  });

  it('le bassin déplace toute la personne', () => {
    const r = pivoter(p, 'bassin', [10, 20]);
    expect(r.b).toEqual([10, 20]);
    expect(r.t).toBe(p.t);
  });

  it('la tête se tourne vers l’avant ou l’arrière', () => {
    const r = retournerTete(p);
    expect(regardeDevant(r)).toBe(!regardeDevant(p));
    expect(retournerTete(r).nez).toBeCloseTo(p.nez, 1);
  });
});

describe('amplitudes', () => {
  const debout: Personne = { b: [64, 70], t: -90, tete: -90, nez: 0, sg: -1, jambes: [{ a: 90, b: 90, c: 0 }, { a: 90, b: 90, c: 0 }], bras: [{ a: 90, b: 90 }, { a: 90, b: 90 }] };

  it('debout : tout à zéro, la cheville à 90', () => {
    expect(angleDe(debout, 'hanche0')).toBeCloseTo(0);
    expect(angleDe(debout, 'genou0')).toBeCloseTo(0);
    expect(angleDe(debout, 'cheville0')).toBeCloseTo(90);
    expect(angleDe(debout, 'epaule0')).toBeCloseTo(0);
    expect(angleDe(debout, 'cou')).toBeCloseTo(0);
    expect(horsLimites(debout)).toEqual([]);
  });

  it('un geste ne dépasse jamais une amplitude', () => {
    // Genou plié vers l’avant (à l’envers) : ramené à la borne.
    const g = borner(debout, pivoter(debout, 'cheville0', [20, 140]));
    const v = angleDe(g, 'genou0')!;
    expect(v).toBeGreaterThanOrEqual(LIMITES.genou[0] - 0.5);
    expect(v).toBeLessThanOrEqual(LIMITES.genou[1] + 0.5);
    expect(horsLimites(g)).toEqual([]);
  });

  it('pas de mesure de face ou de dessus', () => {
    expect(angleDe(debout, 'genou0', 'face')).toBeNull();
    expect(angleDe({ ...debout, plein: true }, 'genou0')).toBeNull();
  });
});

describe('calques, vues, équipements', () => {
  const s = depuisPose(IDS[0]);

  it('monte et descend un calque', () => {
    const o = deplacerCalque(s.ordre, 0, 1);
    expect(o[1]).toBe(s.ordre[0]);
    expect(deplacerCalque(s.ordre, 0, -1)).toBe(s.ordre);
  });

  it('ajoute, déplace, redimensionne et retire un équipement', () => {
    const a = ajouterObjet(s, nouvelEquipement('table', 'profil'));
    const i = a.objets.length - 1;
    expect(a.ordre[0]).toBe(`o:${i}`);
    expect(schemaValide(a)).toBe(true);
    const t = deplacerObjet(a.objets[i], 5, -5);
    expect(t).toMatchObject({ x: 45, y: 75 });
    expect(redimensionner(t, [100, 70])).toMatchObject({ l: 55 });
    const r = retirerObjet(a, 0);
    expect(r.objets.length).toBe(a.objets.length - 1);
    expect(schemaValide(r)).toBe(true);
  });

  it('change de vue : de dessus sans sol, de face sans nez', () => {
    const d = changerVue(s, 'dessus');
    expect(d.objets.some((o) => o.k === 'sol')).toBe(false);
    expect(d.personnes.A.plein).toBe(true);
    expect(schemaValide(d)).toBe(true);
    const f = changerVue(d, 'face');
    expect(f.objets.some((o) => o.k === 'sol')).toBe(true);
    expect(versTraits(f).some((t) => t.k === 'nez')).toBe(false);
    expect(versTraits(f).some((t) => 'loin' in t)).toBe(false);
    expect(changerVue(f, 'profil').personnes.A.plein).toBeUndefined();
  });

  it('refuse un fichier abîmé', () => {
    expect(schemaValide({ ...s, ordre: s.ordre.slice(1) })).toBe(false);
    expect(schemaValide({ ...s, vue: 'biais' })).toBe(false);
    expect(schemaValide({ ...s, objets: [{ k: 'script' }] })).toBe(false);
  });
});

describe('fichier des schémas retouchés', () => {
  it('s’exporte et se relit', async () => {
    const { fichierSchemas, lireFichierSchemas } = await import('./retouches');
    const { etatVide } = await import('./etat');
    const e = etatVide();
    const s = depuisPose(IDS[3]);
    e.perso.schemas[IDS[3]] = { schema: s, date: '2026-12-08T00:00:00.000Z' };
    const f = fichierSchemas(e);
    expect(f).toMatchObject({ app: 'braise', type: 'schemas-retouches', version: 1 });
    expect(f.schemas[0].noms.length).toBeGreaterThan(0);
    expect(JSON.stringify(f)).not.toContain(e.profil?.a.prenom ?? '§');
    const lu = lireFichierSchemas(JSON.stringify(f), IDS);
    expect(lu[IDS[3]].schema).toEqual(s);
    expect(() => lireFichierSchemas('{"app":"acro"}', IDS)).toThrow();
    expect(lireFichierSchemas(JSON.stringify({ ...f, schemas: [{ pose: 'inconnue', schema: s }] }), IDS)).toEqual({});
  });
});

describe('deboutSchema (bouton « Défaut »)', () => {
  it('met les deux personnes debout, de profil, sur le sol, sans toucher aux calques', async () => {
    const { deboutSchema, depuisPose, placer, schemaValide, SOL } = await import('./schema');
    const { POSES } = await import('@/contenu/poses');
    const id = Object.keys(POSES)[0] as Parameters<typeof depuisPose>[0];
    const d = deboutSchema({ ...depuisPose(id), vue: 'dessus' });
    expect(d.vue).toBe('profil');
    expect(schemaValide(d)).toBe(true);
    for (const q of ['A', 'B'] as const) {
      const pts = placer(d.personnes[q]);
      expect(pts.chevilles[0][1]).toBeGreaterThan(SOL - 5);
      expect(pts.chevilles[0][1]).toBeLessThan(SOL);
      expect(pts.tete[1]).toBeGreaterThan(0);
    }
  });
});

describe('éditeur : butées, rotation des équipements, recadrage (interface commune)', () => {
  const debout: Personne = { b: [64, 70], t: -90, tete: -90, nez: 0, sg: -1, jambes: [{ a: 90, b: 90, c: 0 }, { a: 90, b: 90, c: 0 }], bras: [{ a: 90, b: 90 }, { a: 90, b: 90 }] };

  it('dit quelle jointure s’arrête à sa limite, et à quel angle', async () => {
    const { bornerGeste } = await import('./schema');
    const g = bornerGeste(debout, pivoter(debout, 'cheville0', [108, 140])); // genou plié vers l’avant
    expect(g.butee?.j).toBe('genou0');
    expect(g.butee?.angle).toBe(LIMITES.genou[0]);
    expect(bornerGeste(debout, pivoter(debout, 'cheville0', [60, 110])).butee).toBeNull();
  });

  it('relie chaque point à la jointure que son geste règle', async () => {
    const { BOUT, JOINTURE_DE } = await import('./schema');
    for (const [j, a] of Object.entries(BOUT)) expect(JOINTURE_DE[a]).toBe(j);
    expect(JOINTURE_DE.bassin).toBeUndefined();
  });

  it('ramène toutes les jointures dans leur amplitude', async () => {
    const { ramener } = await import('./schema');
    const tordu: Personne = { ...debout, jambes: [{ a: 90, b: 30, c: -40 }, debout.jambes[1]] };
    expect(horsLimites(tordu).length).toBeGreaterThan(0);
    expect(horsLimites(ramener(tordu))).toEqual([]);
  });

  it('tourne un meuble autour de son centre, un drap par ses bouts, jamais une table', async () => {
    const { centreDe, contient, poignee, rotationDe, tournerObjet } = await import('./schema');
    const lit = nouvelEquipement('lit', 'dessus');
    const t = tournerObjet(lit, 90);
    expect(rotationDe(t)).toBe(90);
    expect(centreDe(t)).toEqual(centreDe(lit));
    expect(rotationDe(tournerObjet(t, -90))).toBe(0);
    expect('r' in tournerObjet(t, -90)).toBe(false);
    const oreiller = nouvelEquipement('oreiller', 'dessus'); // 16 × 40 en (8, 44)
    const o = tournerObjet(oreiller, 90);
    expect(contient(o, [16, 64], 0)).toBe(true);
    expect(contient(o, [30, 64], 0)).toBe(true); // couché : plus large que haut
    expect(contient(oreiller, [30, 64], 0)).toBe(false);
    const pg = poignee(o)!;
    expect(pg[0]).toBeCloseTo(-4, 1);
    expect(pg[1]).toBeCloseTo(72, 1);
    const drap = nouvelEquipement('drap', 'profil');
    const d = tournerObjet(drap, 90);
    expect(centreDe(d)).toEqual(centreDe(drap));
    expect(d).toMatchObject({ x1: 64, x2: 64 });
    const table = nouvelEquipement('table', 'profil');
    expect(tournerObjet(table, 15)).toBe(table);
  });

  it('redimensionne un meuble tourné sans bouger son coin opposé', async () => {
    const { coins, redimensionner, tournerObjet } = await import('./schema');
    const o = tournerObjet(nouvelEquipement('fauteuil', 'profil'), 30);
    const avant = coins(o)[0];
    const r = redimensionner(o, [100, 120]);
    const apres = coins(r)[0];
    expect(apres[0]).toBeCloseTo(avant[0], 1);
    expect(apres[1]).toBeCloseTo(avant[1], 1);
  });

  it('accepte une rotation sur un meuble, la refuse ailleurs', async () => {
    const { tournerObjet } = await import('./schema');
    const s = depuisPose(IDS[0]);
    const a = ajouterObjet(s, tournerObjet(nouvelEquipement('lit', 'profil'), 15));
    expect(schemaValide(a)).toBe(true);
    expect(schemaValide(ajouterObjet(s, { ...nouvelEquipement('table', 'profil'), r: 15 } as never))).toBe(false);
  });

  it('recadre : centré de gauche à droite de profil, dans les deux sens de dessus', async () => {
    const { recadrer } = await import('./schema');
    const s = depuisPose(IDS[0]);
    const decale = { ...s, personnes: { A: pivoter(s.personnes.A, 'bassin', [s.personnes.A.b[0] - 30, s.personnes.A.b[1]]), B: pivoter(s.personnes.B, 'bassin', [s.personnes.B.b[0] - 30, s.personnes.B.b[1]]) } };
    const r = recadrer(decale);
    expect(r.personnes.A.b[1]).toBe(decale.personnes.A.b[1]);
    expect(r.personnes.A.b[0]).toBeGreaterThan(decale.personnes.A.b[0]);
    expect(recadrer(r)).toBe(r);
    expect(schemaValide(r)).toBe(true);
    const d = changerVue(s, 'dessus');
    const haut = { ...d, personnes: { A: pivoter(d.personnes.A, 'bassin', [d.personnes.A.b[0], d.personnes.A.b[1] - 20]), B: pivoter(d.personnes.B, 'bassin', [d.personnes.B.b[0], d.personnes.B.b[1] - 20]) } };
    expect(recadrer(haut).personnes.A.b[1]).not.toBe(haut.personnes.A.b[1]);
  });

  it('reconnaît un schéma revenu à l’origine, quel que soit l’ordre des clés', async () => {
    const { memeSchema } = await import('./schema');
    const s = depuisPose(IDS[0]);
    const aller = { ...s, personnes: { ...s.personnes, A: tournerPersonne(tournerPersonne(s.personnes.A, 15), -15) } };
    expect(memeSchema(aller, s)).toBe(true);
    const renverse = Object.fromEntries(Object.entries(s.personnes.A).reverse()) as unknown as Personne;
    expect(memeSchema({ ...s, personnes: { ...s.personnes, A: renverse } }, s)).toBe(true);
    expect(memeSchema({ ...s, personnes: { ...s.personnes, A: tournerPersonne(s.personnes.A, 15) } }, s)).toBe(false);
    expect(memeSchema({ b: 1, a: [1, 2] }, { a: [1, 2.004], b: 1, c: undefined })).toBe(true);
  });
});
