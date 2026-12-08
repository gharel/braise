// Logique pure des mini-jeux (spec 004) et du bingo (spec 005).
import type { Anatomie, Chaleur, Theme } from '@/contenu/types';
import type { Carte, Envie, FaceDe, Question } from '@/contenu/types-jeux';
import { graine } from './defi';
import type { Etat, PartieEnvies, PartieQuiz, Qui, Reponse } from './etat';
import { texteSansPenetration } from './penetration';
import { anatomieOk } from './roles';
import { permisParProfil } from './tirage';

type AvecChaleur = { chaleur: Chaleur; themes?: Theme[]; joueur?: Anatomie; cible?: Anatomie; couple?: Anatomie[]; texte?: string };

/** Ce que le profil permet (chaleur, thèmes, anatomie du couple), et au plus la chaleur choisie pour la partie. */
export function permis<T extends AvecChaleur>(etat: Etat, liste: T[], chaleur?: Chaleur, joueur?: Qui): T[] {
  const sans = etat.reglages.sansPenetration;
  return liste.filter((x) => (!sans || !x.texte || texteSansPenetration(x.texte)) && permisParProfil(etat, x.chaleur, x.themes) && (!chaleur || x.chaleur <= chaleur) && anatomieOk(etat, x, joueur));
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

/** Un niveau de chaleur pour un lancer : le plus souvent le niveau choisi, parfois un niveau en dessous ; geste et zone sont tirés au même niveau pour rester cohérents. */
export function niveauLancer(chaleur: Chaleur, hasard = Math.random): Chaleur {
  return (chaleur > 1 && hasard() < 0.3 ? chaleur - 1 : chaleur) as Chaleur;
}

/** Faces d'un seul niveau ; qui fait le geste (les zones visent l'autre). */
export function facesDuNiveau(etat: Etat, faces: FaceDe[], niveau: Chaleur, fait?: Qui): string[] {
  return permis(etat, faces.filter((f) => f.chaleur === niveau), niveau, fait).map((f) => f.texte);
}

/** Faces permises ; qui fait le geste (les zones visent l'autre). */
export function facesPermises(etat: Etat, faces: FaceDe[], perso: string[], chaleur: Chaleur, fait?: Qui): string[] {
  return [...permis(etat, faces, chaleur, fait).map((f) => f.texte), ...perso];
}

/** Montée d'un cran tous les 6 lancers, jusqu'au plafond du profil. */
export function chaleurDes(depart: Chaleur, lancers: number, montee: boolean, max: Chaleur): Chaleur {
  if (!montee) return depart;
  return Math.min(max, depart + Math.floor(lancers / 6)) as Chaleur;
}

/* ---------- Action ou vérité ---------- */

/** Une carte du type demandé, pas encore vue ; la chaleur choisie sort plus souvent que les précédentes. */
export function tirerCarte(etat: Etat, cartes: Carte[], type: Carte['type'], chaleur: Chaleur, vus: string[], hasard = Math.random, joueur?: Qui): { carte: Carte | null; vus: string[] } {
  const toutes = permis(etat, cartes, chaleur, joueur).filter((c) => c.type === type);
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

/** Grille de 9 (3 × 3) ou 16 (4 × 4) défis, la même tout le mois. */
export function grilleBingo<T extends AvecChaleur & { id: string }>(etat: Etat, defis: T[], m: string, taille: 9 | 16 = 16): string[] {
  return melanger(permis(etat, defis), graine(`bingo:${m}`)).slice(0, taille).map((d) => d.id);
}

function lignes(n: number): number[][] {
  const k = [...Array(n).keys()];
  return [...k.map((r) => k.map((c) => r * n + c)), ...k.map((c) => k.map((r) => r * n + c)), k.map((i) => i * n + i), k.map((i) => i * n + (n - 1 - i))];
}

/** Lignes, colonnes et diagonales complètes (côté 3 ou 4). */
export function lignesBingo(cochees: number[], cote: 3 | 4 = 4): number[][] {
  const s = new Set(cochees);
  return lignes(cote).filter((l) => l.every((i) => s.has(i)));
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
