// Spec 022 : report des schémas retouchés dans l’appli.
import { describe, expect, it } from 'vitest';
import { CLES, POSES } from '@/contenu/poses';
import REPORTES from '@/contenu/schemas-retouches.json';
import type { PoseId } from '@/contenu/types';
import { reporter, retirer, signalements, type Reportes } from './report';
import { depuisDessin, horsLimites, placer, schemaValide, tournerPersonne, type Schema } from './schema';

const IDS = Object.keys(POSES) as PoseId[];
const ID = IDS[0];
const fichier = (schemas: { pose: string; schema: unknown }[]) =>
  JSON.stringify({ app: 'braise', type: 'schemas-retouches', version: 1, date: '2026-12-08T00:00:00.000Z', schemas: schemas.map((s) => ({ ...s, noms: [], date: '2026-12-08T00:00:00.000Z' })) });
/** Une retouche nette : le bras proche de A légèrement tourné, avec des décimales à arrondir. */
const retouche = (id: PoseId): Schema => {
  const s = depuisDessin(id);
  const A = s.personnes.A;
  return { ...s, personnes: { ...s.personnes, A: { ...A, bras: [{ ...A.bras[0], b: A.bras[0].b + 7.123456 }, A.bras[1]] } } };
};

describe('fichier src/contenu/schemas-retouches.json', () => {
  const entrees = Object.entries(REPORTES as Reportes);
  it('ne contient que des poses connues et des schémas valides', () => {
    for (const [pose, r] of entrees) {
      expect(IDS, pose).toContain(pose);
      expect(schemaValide(r.schema), pose).toBe(true);
      expect(typeof r.date).toBe('string');
    }
  });
  it('garde chaque personne dans le cadre, sans amplitude dépassée de plus que le dessin construit', () => {
    for (const [pose, r] of entrees) {
      for (const q of ['A', 'B'] as const) {
        const p = placer(r.schema.personnes[q]);
        for (const [x, y] of [p.tete, ...p.mains, ...p.pieds]) expect(x >= 0 && x <= 128 && y >= 0 && y <= 128, `${pose} ${q}`).toBe(true);
        const avant = depuisDessin(pose as PoseId);
        expect(horsLimites(r.schema.personnes[q], r.schema.vue).length, `${pose} ${q}`).toBeLessThanOrEqual(horsLimites(avant.personnes[q], avant.vue).length);
      }
    }
  });
});

describe('reporter', () => {
  it('reporte une retouche, arrondie au centième', () => {
    const { reportes, lignes } = reporter(fichier([{ pose: ID, schema: retouche(ID) }]), {});
    expect(lignes).toEqual([{ pose: ID, etat: 'nouvelle', signalements: [] }]);
    const b = reportes[ID].schema.personnes.A.bras[0].b;
    expect(b).toBe(Math.round(b * 100) / 100);
    expect(schemaValide(reportes[ID].schema)).toBe(true);
  });

  it('dit « remplacée » pour une pose déjà reportée, « identique » sans changement', () => {
    const { reportes } = reporter(fichier([{ pose: ID, schema: retouche(ID) }]), {});
    expect(reporter(fichier([{ pose: ID, schema: retouche(ID) }]), reportes).lignes[0].etat).toBe('identique');
    const autre = { ...retouche(ID), personnes: { ...retouche(ID).personnes, B: tournerPersonne(retouche(ID).personnes.B, 1) } };
    expect(reporter(fichier([{ pose: ID, schema: autre }]), reportes).lignes[0].etat).toBe('remplacee');
  });

  it('ne garde que les poses demandées, ignore les poses inconnues et les schémas invalides', () => {
    const { reportes, lignes } = reporter(
      fichier([{ pose: IDS[0], schema: retouche(IDS[0]) }, { pose: IDS[1], schema: retouche(IDS[1]) }, { pose: 'inconnue', schema: retouche(IDS[2]) }, { pose: IDS[3], schema: { vue: 'profil' } }]),
      {},
      [IDS[1], 'inconnue', IDS[3]],
    );
    expect(Object.keys(reportes)).toEqual([IDS[1]]);
    expect(lignes.map((l) => l.pose)).toEqual([IDS[1]]);
  });

  it('retire du fichier un schéma revenu au dessin construit', () => {
    const { reportes } = reporter(fichier([{ pose: ID, schema: retouche(ID) }]), {});
    const retour = reporter(fichier([{ pose: ID, schema: depuisDessin(ID) }]), reportes);
    expect(retour.lignes[0].etat).toBe('remplacee');
    expect(retour.reportes[ID]).toBeUndefined();
  });

  it('refuse un fichier qui n’est pas un export de schémas', () => {
    expect(() => reporter(JSON.stringify({ app: 'acro', type: 'schemas-retouches', version: 1, schemas: [] }), {})).toThrow();
  });
});

describe('signalements', () => {
  it('rien pour le dessin construit', () => {
    for (const id of IDS) expect(signalements(id, depuisDessin(id)).filter((s) => !s.startsWith('hors')), id).toEqual([]);
  });
  it('signale un contact perdu et une sortie du cadre', () => {
    const id = IDS.find((i) => CLES[i].contact === 'bassin')!;
    const s = depuisDessin(id);
    const loin: Schema = { ...s, personnes: { ...s.personnes, B: { ...s.personnes.B, b: [s.personnes.B.b[0] + 200, s.personnes.B.b[1]] } } };
    const dit = signalements(id, loin);
    expect(dit.some((x) => x.startsWith('contact perdu : bassins'))).toBe(true);
    expect(dit.some((x) => x.startsWith('hors du cadre : B'))).toBe(true);
  });
});

describe('retirer', () => {
  it('retire les poses nommées et dit lesquelles l’étaient', () => {
    const { reportes } = reporter(fichier([{ pose: IDS[0], schema: retouche(IDS[0]) }, { pose: IDS[1], schema: retouche(IDS[1]) }]), {});
    const r = retirer(reportes, [IDS[0], 'inconnue']);
    expect(r.retirees).toEqual([IDS[0]]);
    expect(Object.keys(r.reportes)).toEqual([IDS[1]]);
  });
});
