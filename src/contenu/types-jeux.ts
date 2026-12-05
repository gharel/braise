// Types des contenus des mini-jeux (spec 004) et des défis (spec 005).
import type { Anatomie, Chaleur, Theme } from './types';

/** Envies croisées : une proposition à laquelle chacun répond oui, peut-être ou non. */
export type ThemeEnvie = 'ambiance' | 'tendresse' | 'jeux' | 'lieux' | 'sens' | 'audace' | 'rythme' | 'mots';
export const THEMES_ENVIES: { id: ThemeEnvie; nom: string }[] = [
  { id: 'ambiance', nom: 'Ambiance' },
  { id: 'tendresse', nom: 'Tendresse' },
  { id: 'jeux', nom: 'Jeux' },
  { id: 'lieux', nom: 'Lieux' },
  { id: 'sens', nom: 'Les sens' },
  { id: 'audace', nom: 'Audace' },
  { id: 'rythme', nom: 'Rythme et moments' },
  { id: 'mots', nom: 'Les mots' },
];
export interface Envie {
  id: string;
  texte: string; // une phrase courte à l'infinitif : « Faire l’amour à la lueur des bougies »
  theme: ThemeEnvie;
  chaleur: Chaleur;
  themes?: Theme[];
  /** Le couple doit compter ces anatomies (un pénis, une vulve) si le texte en nomme. */
  couple?: Anatomie[];
}

/** Action ou vérité. */
export interface Carte {
  id: string;
  type: 'action' | 'verite';
  /** Tutoiement entre partenaires ; « l’autre » désigne le partenaire. */
  texte: string;
  chaleur: Chaleur;
  themes?: Theme[];
  /** Anatomie exigée de qui joue (tu) et de l'autre, si le texte nomme un sexe. */
  joueur?: Anatomie;
  cible?: Anatomie;
}

/** Dés coquins : faces par chaleur (une face vaut pour sa chaleur et les suivantes). */
export interface FaceDe {
  texte: string;
  chaleur: Chaleur;
  themes?: Theme[];
  /** Anatomie exigée de qui reçoit (zones). */
  cible?: Anatomie;
}
export interface Des {
  gestes: FaceDe[]; // « Embrasser », « Effleurer du bout des doigts »
  zones: FaceDe[]; // « la nuque », « l’intérieur des cuisses »
  durees: { texte: string; secondes: number }[];
}

/** Défis : bingo du mois, surprise, défi de la semaine enrichi. */
export interface Defi {
  id: string;
  texte: string; // impératif à la 2e personne du pluriel : « Prenez une douche ensemble »
  chaleur: Chaleur;
  duree: 'instant' | 'soiree' | 'journee';
  themes?: Theme[];
  couple?: Anatomie[];
}

/** Sablier : consignes de massage guidé, enchaînées toutes les 2 minutes. */
export interface ConsigneSablier {
  id: string;
  texte: string; // impératif à la 2e personne du singulier, s'adresse à qui masse
  chaleur: Chaleur;
  themes?: Theme[];
  /** Anatomie exigée de qui est massé. */
  cible?: Anatomie;
}

/** Vous me connaissez ? : questions de goûts, avec choix. */
export interface Question {
  id: string;
  texte: string; // « Mon moment préféré pour un câlin »
  choix: string[]; // 3 ou 4 réponses
  chaleur: Chaleur;
}
