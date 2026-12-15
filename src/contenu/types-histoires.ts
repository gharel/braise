// Types des histoires (spec 006).
import type { Chaleur, Theme } from './types';

export interface HistoireBase {
  id: string;
  /** Numéro d’identification stable (1..N, toutes histoires confondues). */
  num: number;
  titre: string;
  resume: string; // une phrase
  chaleur: Chaleur;
  minutes: number;
  themes?: Theme[];
  /** Avertissements affichés avant la lecture (ex. « Yeux bandés »). */
  avertissements?: string[];
}

/** Nouvelle : paragraphes. */
export interface Nouvelle extends HistoireBase {
  format: 'nouvelle';
  paragraphes: string[];
}

/** À deux voix : répliques de A et B (et narration). */
export interface DeuxVoix extends HistoireBase {
  format: 'deux-voix';
  intro: string;
  repliques: { qui: 'A' | 'B' | 'recit'; texte: string }[];
}

/** Interactive : pages reliées par des choix ; une page sans choix est une fin. */
export interface Interactive extends HistoireBase {
  format: 'interactive';
  debut: string; // id de la première page
  pages: Record<string, { paragraphes: string[]; choix?: { texte: string; vers: string }[]; fin?: string }>;
}

/**
 * Sur mesure : gabarit à variables.
 * {A} {B} prénoms ; {piece} nom de pièce en minuscules avec article (« la cuisine ») ; {envie} une envie commune en minuscules à l'infinitif.
 * Accords selon les pronoms : {A:elle|il|iel} choisit la forme pour A (ex. « {A:allongée|allongé|allongé·e} »), idem {B:…}.
 */
export interface Gabarit extends HistoireBase {
  format: 'sur-mesure';
  paragraphes: string[];
}

export type Histoire = Nouvelle | DeuxVoix | Interactive | Gabarit;
