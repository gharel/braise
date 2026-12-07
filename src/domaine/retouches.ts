// Fichier des schémas retouchés (spec 017) : en clair, il ne contient que des dessins (ni prénom, ni moment).
import { POSITIONS } from '@/contenu/positions';
import type { Etat, SchemaRetouche } from './etat';
import { schemaValide, type Schema } from './schema';

export interface FichierSchemas {
  app: 'braise';
  type: 'schemas-retouches';
  version: 1;
  date: string;
  schemas: { pose: string; noms: string[]; schema: Schema; date: string }[];
}

/** Noms des positions de l’appli dessinées par chaque pose (une pose peut servir à plusieurs). */
const nomsDe = (pose: string) => POSITIONS.filter((p) => p.pose === pose).map((p) => p.nom);

export function fichierSchemas(etat: Etat, date = new Date()): FichierSchemas {
  return {
    app: 'braise',
    type: 'schemas-retouches',
    version: 1,
    date: date.toISOString(),
    schemas: Object.entries(etat.perso.schemas)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([pose, r]) => ({ pose, noms: nomsDe(pose), schema: r.schema, date: r.date })),
  };
}

/** Lit un fichier exporté ; lève une erreur si ce n’est pas un fichier de schémas de Braise. */
export function lireFichierSchemas(texte: string, poses: readonly string[]): Record<string, SchemaRetouche> {
  const f = JSON.parse(texte) as Partial<FichierSchemas>;
  if (f.app !== 'braise' || f.type !== 'schemas-retouches' || f.version !== 1 || !Array.isArray(f.schemas)) throw new Error('fichier');
  const r: Record<string, SchemaRetouche> = {};
  for (const s of f.schemas) {
    if (!s || !poses.includes(s.pose) || !schemaValide(s.schema)) continue;
    r[s.pose] = { schema: s.schema, date: typeof s.date === 'string' ? s.date : new Date().toISOString() };
  }
  return r;
}
