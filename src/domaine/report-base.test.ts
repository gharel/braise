// Spec 022 : un schéma reporté devient le dessin de base ; une retouche locale identique est retirée à l’ouverture.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { POSES } from '@/contenu/poses';
import type { PoseId } from '@/contenu/types';

const ID = Object.keys(POSES)[0] as PoseId;
const AUTRE = Object.keys(POSES)[1] as PoseId;

// Le fichier simulé est rempli après le chargement de schema.ts (qui en garde la référence).
const reportes = vi.hoisted(() => ({}) as Record<string, unknown>);
vi.mock('@/contenu/schemas-retouches.json', () => ({ default: reportes }));

beforeAll(async () => {
  const { depuisDessin, tournerPersonne } = await import('./schema');
  const s = depuisDessin(ID);
  reportes[ID] = { schema: { ...s, personnes: { ...s.personnes, A: tournerPersonne(s.personnes.A, 15) } }, date: '2026-12-08T00:00:00.000Z' };
});

describe('dessin de base', () => {
  it('depuisPose et traitsPose prennent le schéma reporté', async () => {
    const { depuisDessin, depuisPose, memeSchema, SCHEMAS_REPORTES, traitsPose, versTraits } = await import('./schema');
    const reporte = SCHEMAS_REPORTES[ID]!.schema;
    expect(memeSchema(depuisPose(ID), reporte)).toBe(true);
    expect(memeSchema(depuisPose(ID), depuisDessin(ID))).toBe(false);
    expect(traitsPose(ID)).toEqual(versTraits(reporte));
    expect(traitsPose(AUTRE)).toBe(POSES[AUTRE]);
  });

  it('retire à l’ouverture la retouche locale identique au dessin de base, garde les autres', async () => {
    const { depuisDessin, SCHEMAS_REPORTES } = await import('./schema');
    const { completer } = await import('@/donnees/stockage');
    const date = '2026-12-07T00:00:00.000Z';
    const e = completer({ perso: { positions: [], pieces: [], lieux: [], bonus: [], modifs: {}, supprimes: [], inverses: [], schemas: { [ID]: { schema: SCHEMAS_REPORTES[ID]!.schema, date }, [AUTRE]: { schema: { ...depuisDessin(AUTRE), vue: 'face' }, date } } } });
    expect(Object.keys(e.perso.schemas)).toEqual([AUTRE]);
  });
});
