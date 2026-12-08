// Marqueur « sans pénétration » (spec 019) : positions et textes (envies, cartes, défis, dés, bonus).
import type { Position } from '@/contenu/types';

/** Position qui ne comporte pas de pénétration : les préliminaires, ou le choix du couple pour ses propres positions. */
export function positionSansPenetration(p: Pick<Position, 'famille' | 'sansPenetration'>): boolean {
  return p.sansPenetration ?? p.famille === 'preliminaires';
}

const MOTS = /pénétr|faire l’amour|faites l’amour|fais l’amour|faisons l’amour|sodomi|gode|\bplug\b|vibro|prends[- ]moi|me prendre|te prendre|nous prendre|prendre l’autre|dans le sexe|doigt(?:er|ez|e)\b|\bqueue\b|entre en moi|à quatre pattes|\bbais(?:er|e|ez|ons|ent)\b/i;
/** « baiser » nom (un baiser, le premier baiser, des baisers) : à ne pas prendre pour le verbe. */
const BAISER_NOM = /\b(?:un|le|ce|du|au|ton|son|mon|notre|votre|premier|long|doux|dernier|ses|ces|d’un|par un)\s+baiser\b/gi;

/** Un texte n’évoque-t-il aucune pénétration ? Détection par mots, relue sur tout le catalogue (voir les tests). */
export function texteSansPenetration(texte: string): boolean {
  return !MOTS.test(texte.replace(BAISER_NOM, ' '));
}
