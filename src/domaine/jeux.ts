// Logique pure des mini-jeux (spec 004) et du bingo (spec 005).
import type { Chaleur, Theme } from '@/contenu/types';
import type { Carte, Envie, FaceDe, Question } from '@/contenu/types-jeux';
import { graine } from './defi';
import type { Etat, PartieEnvies, PartieQuiz, Qui, Reponse } from './etat';
import { permisParProfil } from './tirage';

type AvecChaleur = { chaleur: Chaleur; themes?: Theme[] };

/** Ce que le profil permet, et au plus la chaleur choisie pour la partie. */
export function permis<T extends AvecChaleur>(etat: Etat, liste: T[], chaleur?: Chaleur): T[] {
  return liste.filter((x) => permisParProfil(etat, x.chaleur, x.themes) && (!chaleur || x.chaleur <= chaleur));
}

export function melanger<T>(liste: T[], hasard = Math.random): T[] {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

export const autre = (q: Qui): Qui => (q === 'A' ? 'B' : 'A');

/* ---------- Envies croisées ---------- */

/** Paquet de n envies réparties entre les thèmes, sans celles déjà en commun. */
export function paquetEnvies(etat: Etat, envies: Envie[], n = 40, hasard = Math.random): string[] {
  const deja = new Set([...etat.jeux.accords, ...etat.jeux.aDiscuter]);
  const pool = melanger(permis(etat, envies).filter((e) => !deja.has(e.id)), hasard);
  const parTheme = new Map<string, Envie[]>();
  pool.forEach((e) => parTheme.set(e.theme, [...(parTheme.get(e.theme) ?? []), e]));
  const pris: string[] = [];
  // Tour à tour dans chaque thème, pour un paquet varié.
  while (pris.length < n && [...parTheme.values()].some((l) => l.length > 0)) {
    for (const l of parTheme.values()) {
      const e = l.shift();
      if (e && pris.length < n) pris.push(e.id);
    }
  }
  return melanger(pris, hasard);
}

/** Révélation : oui et oui = accord ; oui et peut-être, ou peut-être et peut-être = à discuter ; un non n'est jamais révélé. */
export function reveler(p: PartieEnvies): { accords: string[]; aDiscuter: string[] } {
  const accords: string[] = [];
  const aDiscuter: string[] = [];
  for (const id of p.paquet) {
    const a = p.reponses.A[id];
    const b = p.reponses.B[id];
    if (a === undefined || b === undefined || a === 0 || b === 0) continue;
    if (a === 2 && b === 2) accords.push(id);
    else aDiscuter.push(id);
  }
  return { accords, aDiscuter };
}

export function repondreEnvie(p: PartieEnvies, id: string, r: Reponse): PartieEnvies {
  if (p.tour === 'revelation') return p;
  const qui = p.tour;
  const reponses = { ...p.reponses, [qui]: { ...p.reponses[qui], [id]: r } };
  const fini = p.paquet.every((x) => reponses[qui][x] !== undefined);
  if (!fini) return { ...p, reponses };
  return { ...p, reponses, tour: qui === 'A' ? 'B' : 'revelation', passage: true };
}

/* ---------- Dés coquins ---------- */

export function facesPermises(etat: Etat, faces: FaceDe[], perso: string[], chaleur: Chaleur): string[] {
  return [...permis(etat, faces, chaleur).map((f) => f.texte), ...perso];
}

/** Montée d'un cran tous les 6 lancers, jusqu'au plafond du profil. */
export function chaleurDes(depart: Chaleur, lancers: number, montee: boolean, max: Chaleur): Chaleur {
  if (!montee) return depart;
  return Math.min(max, depart + Math.floor(lancers / 6)) as Chaleur;
}

/* ---------- Action ou vérité ---------- */

/** Une carte du type demandé, pas encore vue ; la chaleur choisie sort plus souvent que les précédentes. */
export function tirerCarte(etat: Etat, cartes: Carte[], type: Carte['type'], chaleur: Chaleur, vus: string[], hasard = Math.random): { carte: Carte | null; vus: string[] } {
  const toutes = permis(etat, cartes, chaleur).filter((c) => c.type === type);
  if (toutes.length === 0) return { carte: null, vus };
  let neuves = toutes.filter((c) => !vus.includes(c.id));
  let v = vus;
  if (neuves.length === 0) { // paquet épuisé : on rebat les cartes de ce type
    v = vus.filter((id) => !toutes.some((c) => c.id === id));
    neuves = toutes;
  }
  const auNiveau = neuves.filter((c) => c.chaleur === chaleur);
  const liste = auNiveau.length > 0 && hasard() < 0.7 ? auNiveau : neuves;
  const carte = liste[Math.floor(hasard() * liste.length)];
  return { carte, vus: [...v, carte.id] };
}

/* ---------- Bingo du mois ---------- */

export const mois = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

export function grilleBingo<T extends AvecChaleur & { id: string }>(etat: Etat, defis: T[], m: string): string[] {
  return melanger(permis(etat, defis), graine(`bingo:${m}`)).slice(0, 16).map((d) => d.id);
}

const LIGNES: number[][] = [
  ...[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => r * 4 + c)),
  ...[0, 1, 2, 3].map((c) => [0, 1, 2, 3].map((r) => r * 4 + c)),
  [0, 5, 10, 15],
  [3, 6, 9, 12],
];

/** Lignes, colonnes et diagonales complètes. */
export function lignesBingo(cochees: number[]): number[][] {
  const s = new Set(cochees);
  return LIGNES.filter((l) => l.every((i) => s.has(i)));
}

/* ---------- Vous me connaissez ? ---------- */

export function questionsQuiz(etat: Etat, questions: Question[], n = 10, hasard = Math.random): string[] {
  return melanger(permis(etat, questions), hasard).slice(0, n).map((q) => q.id);
}

/** Pour soi (0) puis sur l'autre (1), question après question. */
export function repondreQuiz(p: PartieQuiz, id: string, quoi: 0 | 1, choix: number): PartieQuiz {
  if (p.tour === 'revelation') return p;
  const qui = p.tour;
  const actuel = p.reponses[qui][id] ?? [];
  const nouveau: [number?, number?] = quoi === 0 ? [choix, actuel[1]] : [actuel[0], choix];
  const reponses = { ...p.reponses, [qui]: { ...p.reponses[qui], [id]: nouveau } };
  const fini = p.questions.every((x) => reponses[qui][x]?.[0] !== undefined && reponses[qui][x]?.[1] !== undefined);
  if (!fini) return { ...p, reponses };
  return { ...p, reponses, tour: qui === 'A' ? 'B' : 'revelation', passage: true };
}

/** Bonnes devinettes à deux (sur 2 × nombre de questions) : un score commun, jamais l'un contre l'autre. */
export function scoreQuiz(p: PartieQuiz): number {
  let n = 0;
  for (const id of p.questions) {
    const a = p.reponses.A[id];
    const b = p.reponses.B[id];
    if (a?.[1] !== undefined && a[1] === b?.[0]) n++;
    if (b?.[1] !== undefined && b[1] === a?.[0]) n++;
  }
  return n;
}

/** Prochaine question sans réponse et l'étape (pour soi ou sur l'autre) pour qui joue. */
export function etapeQuiz(p: PartieQuiz): { id: string; quoi: 0 | 1; rang: number } | null {
  if (p.tour === 'revelation') return null;
  const r = p.reponses[p.tour];
  for (let i = 0; i < p.questions.length; i++) {
    const id = p.questions[i];
    if (r[id]?.[0] === undefined) return { id, quoi: 0, rang: i };
    if (r[id]?.[1] === undefined) return { id, quoi: 1, rang: i };
  }
  return null;
}
