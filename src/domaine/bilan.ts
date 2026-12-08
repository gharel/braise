// Bilan à deux (spec 020) et débrief (spec 021) : logique pure des deux outils.
import { colonnesVides, nouvelId, reponseDebriefVide, type BilanFait, type Colonnes, type DebriefFait, type Etat, type Idee, type PartieBilan, type PartieDebrief, type Qui, type ReponseDebrief } from './etat';

export const COLONNES: { cle: keyof Colonnes; nom: string; anglais: string; question: string }[] = [
  { cle: 'garder', nom: 'Garder', anglais: 'Keep', question: 'Qu’est-ce qui nous plaît et qu’on veut garder ?' },
  { cle: 'ameliorer', nom: 'Améliorer', anglais: 'Improve', question: 'Qu’est-ce qu’on aimerait faire encore mieux ?' },
  { cle: 'commencer', nom: 'Commencer', anglais: 'Start', question: 'Qu’est-ce qu’on aimerait essayer ?' },
  { cle: 'arreter', nom: 'Arrêter', anglais: 'Stop', question: 'Qu’est-ce qui ne nous convient plus ? On parle de ce qu’on ressent, pas de ce que l’autre a mal fait.' },
];

export function nouveauBilan(): PartieBilan {
  return { etape: 0, tour: 'A', passage: true, A: colonnesVides(), B: colonnesVides() };
}

/** Ajoute une phrase (non vide, sans doublon) dans la colonne d’un partenaire. */
export function ajouterAuBilan(p: PartieBilan, qui: Qui, colonne: keyof Colonnes, texte: string): PartieBilan {
  const t = texte.trim();
  if (!t || p[qui][colonne].includes(t)) return p;
  return { ...p, [qui]: { ...p[qui], [colonne]: [...p[qui][colonne], t] } };
}

export function retirerDuBilan(p: PartieBilan, qui: Qui, colonne: keyof Colonnes, index: number): PartieBilan {
  return { ...p, [qui]: { ...p[qui], [colonne]: p[qui][colonne].filter((_, i) => i !== index) } };
}

/** Colonne suivante ; après la dernière, on passe au partenaire suivant (écran de passage), puis à la révélation. */
export function suivanteDuBilan(p: PartieBilan): PartieBilan {
  if (p.etape < COLONNES.length - 1) return { ...p, etape: p.etape + 1 };
  if (p.tour === 'A') return { ...p, tour: 'B', etape: 0, passage: true };
  return { ...p, tour: 'revelation', etape: 0, passage: true };
}

export function archiverBilan(p: PartieBilan, date: string): BilanFait {
  return { id: nouvelId(), date, A: p.A, B: p.B };
}

export const totalBilan = (c: Colonnes) => c.garder.length + c.ameliorer.length + c.commencer.length + c.arreter.length;

/* ---------- Débrief ---------- */

export const CHOIX_DEBRIEF: { id: string; nom: string }[] = [
  { id: 'geste', nom: 'Un geste' },
  { id: 'mot', nom: 'Un mot' },
  { id: 'lieu', nom: 'L’endroit' },
  { id: 'rythme', nom: 'Le rythme' },
  { id: 'ambiance', nom: 'L’ambiance' },
  { id: 'regards', nom: 'Les regards' },
  { id: 'lenteur', nom: 'Prendre le temps' },
  { id: 'surprise', nom: 'La surprise' },
];

export function nouveauDebrief(): PartieDebrief {
  return { tour: 'A', passage: true, A: reponseDebriefVide(), B: reponseDebriefVide() };
}

export function majDebrief(p: PartieDebrief, qui: Qui, f: Partial<ReponseDebrief>): PartieDebrief {
  return { ...p, [qui]: { ...p[qui], ...f } };
}

export function basculerChoix(r: ReponseDebrief, id: string): ReponseDebrief {
  return { ...r, plu: r.plu.includes(id) ? r.plu.filter((x) => x !== id) : [...r.plu, id] };
}

export function suivantDebrief(p: PartieDebrief): PartieDebrief {
  return p.tour === 'A' ? { ...p, tour: 'B', passage: true } : { ...p, tour: 'revelation', passage: true };
}

export const debriefVide = (r: ReponseDebrief) => r.plu.length === 0 && !r.texte.trim() && !r.refaire.trim() && !r.autrement.trim();

export function archiverDebrief(p: PartieDebrief, date: string): DebriefFait {
  return { id: nouvelId(), date, A: p.A, B: p.B };
}

/** Une phrase du couple devient une idée à essayer (sans doublon). */
export function ajouterIdee(etat: Etat, texte: string, de: Qui, date: string): Etat {
  const t = texte.trim();
  if (!t || etat.idees.some((i) => i.texte === t)) return etat;
  const idee: Idee = { id: nouvelId(), texte: t, de, date };
  return { ...etat, idees: [...etat.idees, idee] };
}
