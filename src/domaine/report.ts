// Report des schémas retouchés dans l’appli (spec 022) : logique pure de scripts/appliquer-schemas.mjs.
// L’export des Réglages est relu comme à l’import ; chaque schéma retenu va dans src/contenu/schemas-retouches.json.
import { CLES, POSES } from '@/contenu/poses';
import type { PoseId } from '@/contenu/types';
import { lireFichierSchemas } from './retouches';
import { depuisDessin, horsLimites, memeSchema, placer, type Points, type Qui, type Schema } from './schema';

export type Reportes = Record<string, { schema: Schema; date: string }>;

const r2 = (v: number) => Math.round(v * 100) / 100;
/** Valeurs arrondies au centième, clés gardées dans leur ordre. */
function arrondir<T>(x: T): T {
  if (typeof x === 'number') return r2(x) as T;
  if (Array.isArray(x)) return x.map(arrondir) as T;
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, arrondir(v)])) as T;
  return x;
}
const trier = (r: Reportes): Reportes => Object.fromEntries(Object.entries(r).sort(([a], [b]) => a.localeCompare(b)));
const ecart = (p: readonly [number, number], q: readonly [number, number]) => Math.hypot(q[0] - p[0], q[1] - p[1]);

/** Ce qui mérite un coup d’œil dans un schéma reporté : amplitude nouvellement dépassée, contact perdu, sortie du cadre. */
export function signalements(pose: PoseId, s: Schema): string[] {
  const dit: string[] = [];
  const avant = depuisDessin(pose);
  const qui: Qui[] = ['A', 'B'];
  for (const q of qui) {
    const deja = new Set(horsLimites(avant.personnes[q], avant.vue).map((h) => h.j));
    for (const h of horsLimites(s.personnes[q], s.vue)) if (!deja.has(h.j)) dit.push(`amplitude : ${q} ${h.j} à ${Math.round(h.angle)}°`);
  }
  const pts: Record<Qui, Points> = { A: placer(s.personnes.A), B: placer(s.personnes.B) };
  const c = CLES[pose];
  if (c.contact === 'bassin' && ecart(pts.A.bassin, pts.B.bassin) > 10) dit.push(`contact perdu : bassins à ${Math.round(ecart(pts.A.bassin, pts.B.bassin))}`);
  if (c.contact === 'bouche')
    for (const q of c.donne ?? []) {
      const d = ecart(pts[q].tete, pts[q === 'A' ? 'B' : 'A'].bassin);
      if (d > 14) dit.push(`contact perdu : tête de ${q} à ${Math.round(d)} du bassin`);
    }
  for (const q of qui) {
    const p = pts[q];
    const hors = [p.tete, ...p.mains, ...p.pieds].some(([x, y]) => x < 0 || x > 128 || y < 0 || y > 128);
    if (hors) dit.push(`hors du cadre : ${q}`);
  }
  return dit;
}

export interface Ligne {
  pose: string;
  etat: 'nouvelle' | 'remplacee' | 'identique';
  signalements: string[];
}

/** Reporte les schémas d’un export (tous, ou seulement ceux de `seulement`) dans les schémas déjà reportés. */
export function reporter(texte: string, actuels: Reportes, seulement?: readonly string[]): { reportes: Reportes; lignes: Ligne[] } {
  const lus = lireFichierSchemas(texte, Object.keys(POSES));
  const reportes = { ...actuels };
  const lignes: Ligne[] = [];
  for (const [pose, r] of Object.entries(lus)) {
    if (seulement && !seulement.includes(pose)) continue;
    const id = pose as PoseId;
    const schema = arrondir(r.schema);
    if (memeSchema(schema, actuels[pose]?.schema ?? depuisDessin(id))) {
      lignes.push({ pose, etat: 'identique', signalements: [] });
      continue;
    }
    lignes.push({ pose, etat: actuels[pose] ? 'remplacee' : 'nouvelle', signalements: signalements(id, schema) });
    // Un schéma qui redevient le dessin construit n’a rien à faire dans le fichier.
    if (memeSchema(schema, depuisDessin(id))) delete reportes[pose];
    else reportes[pose] = { schema, date: r.date };
  }
  return { reportes: trier(reportes), lignes };
}

/** Retire des poses du fichier : leur dessin construit revient. */
export function retirer(actuels: Reportes, poses: readonly string[]): { reportes: Reportes; retirees: string[] } {
  const retirees = poses.filter((p) => p in actuels);
  return { reportes: trier(Object.fromEntries(Object.entries(actuels).filter(([p]) => !poses.includes(p)))), retirees };
}
