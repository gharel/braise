// Points, niveaux et badges (spec 005) : tout se recalcule à partir des moments, rien n'est figé.
import type { Lieu, Piece, Position } from '@/contenu/types';
import type { Etat, TypeElement } from './etat';
import { lignesBingo } from './jeux';

export interface Catalogue {
  positions: Position[];
  pieces: Piece[];
  lieux: Lieu[];
}

export interface Badge {
  id: string;
  nom: string;
  description: string;
  icone: string;
  obtenu: (s: Synthese, c: Catalogue) => boolean;
}

/** Ce qui a été fait au moins une fois, par type. */
export interface Synthese {
  positions: Set<string>;
  pieces: Set<string>;
  lieux: Set<string>;
  defis: number;
  moments: Etat['moments'];
  jeux: Etat['jeux'];
  lues: number;
}

export function synthese(etat: Etat): Synthese {
  const s: Synthese = { positions: new Set(), pieces: new Set(), lieux: new Set(), defis: 0, moments: etat.moments, jeux: etat.jeux, lues: etat.histoires.lues.length };
  const ajouter = (type: TypeElement | 'defi', ref: string) => {
    if (type === 'position') s.positions.add(ref);
    else if (type === 'piece') s.pieces.add(ref);
    else if (type === 'lieu') s.lieux.add(ref);
  };
  for (const m of etat.moments) {
    if (m.type === 'defi') s.defis++;
    else ajouter(m.type, m.ref);
    m.avec?.forEach((x) => ajouter(x.type, x.ref));
  }
  return s;
}

const parmi = (faits: Set<string>, liste: { id: string }[]) => liste.filter((x) => faits.has(x.id));

export const BADGES: Badge[] = [
  { id: 'premier-pas', nom: 'Premier pas', description: 'Cocher un premier moment', icone: 'sparkles', obtenu: (s) => s.moments.length > 0 },
  { id: 'demi-maison', nom: 'Demi-tour', description: 'Six pièces de la maison', icone: 'door-open', obtenu: (s, c) => parmi(s.pieces, c.pieces).length >= 6 },
  { id: 'tour-maison', nom: 'Tour de la maison', description: 'Toutes les pièces de la maison', icone: 'house', obtenu: (s, c) => c.pieces.length > 0 && parmi(s.pieces, c.pieces).length >= c.pieces.length },
  { id: 'curieux', nom: 'Curieux', description: 'Dix positions', icone: 'eye', obtenu: (s) => s.positions.size >= 10 },
  { id: 'explorateurs', nom: 'Explorateurs', description: 'Vingt-cinq positions', icone: 'compass', obtenu: (s) => s.positions.size >= 25 },
  { id: 'encyclopedie', nom: 'Encyclopédie', description: 'Cinquante positions', icone: 'book-open', obtenu: (s) => s.positions.size >= 50 },
  { id: 'toutes-familles', nom: 'Éclectiques', description: 'Une position de chaque famille', icone: 'shapes', obtenu: (s, c) => {
    const familles = new Set(c.positions.map((p) => p.famille));
    const faites = new Set(c.positions.filter((p) => s.positions.has(p.id)).map((p) => p.famille));
    return familles.size > 0 && faites.size >= familles.size;
  } },
  { id: 'acrobates', nom: 'Acrobates', description: 'Cinq positions difficiles', icone: 'flame', obtenu: (s, c) => c.positions.filter((p) => p.difficulte === 3 && s.positions.has(p.id)).length >= 5 },
  { id: 'grand-air', nom: 'Grand air', description: 'Trois lieux dans la nature', icone: 'mountain', obtenu: (s, c) => c.lieux.filter((l) => l.famille === 'nature' && s.lieux.has(l.id)).length >= 3 },
  { id: 'globe-trotteurs', nom: 'Globe-trotteurs', description: 'Dix lieux', icone: 'map', obtenu: (s) => s.lieux.size >= 10 },
  { id: 'voyageurs', nom: 'Voyageurs', description: 'Un lieu de chaque famille', icone: 'luggage', obtenu: (s, c) => {
    const familles = new Set(c.lieux.map((l) => l.famille));
    const faites = new Set(c.lieux.filter((l) => s.lieux.has(l.id)).map((l) => l.famille));
    return familles.size > 0 && faites.size >= familles.size;
  } },
  { id: 'tirage-complet', nom: 'Coup de roue', description: 'Un moment avec une pièce et une position tirées ensemble', icone: 'ferris-wheel', obtenu: (s) => s.moments.some((m) => m.type !== 'defi' && m.avec && m.avec.length > 0) },
  { id: 'defis-4', nom: 'Relevé', description: 'Quatre défis de la semaine', icone: 'target', obtenu: (s) => s.defis >= 4 },
  { id: 'defis-12', nom: 'Saison pleine', description: 'Douze défis de la semaine', icone: 'trophy', obtenu: (s) => s.defis >= 12 },
  { id: 'coups-de-coeur', nom: 'Coups de cœur', description: 'Cinq moments notés 5 sur 5', icone: 'heart', obtenu: (s) => s.moments.filter((m) => m.note === 5).length >= 5 },
  { id: 'souvenirs', nom: 'Mémoires', description: 'Dix moments avec un mot', icone: 'feather', obtenu: (s) => s.moments.filter((m) => m.mot && m.mot.trim()).length >= 10 },
  { id: 'accords-10', nom: 'Sur la même longueur', description: 'Dix envies en commun', icone: 'heart-handshake', obtenu: (s) => s.jeux.accords.length >= 10 },
  { id: 'bingo', nom: 'Bingo', description: 'Une ligne au bingo du mois', icone: 'grid', obtenu: (s) => Object.values(s.jeux.bingo).some((b) => lignesBingo(b.cochees, b.cases.length === 9 ? 3 : 4).length > 0) },
  { id: 'sablier', nom: 'Mains de velours', description: 'Un massage guidé jusqu’au bout', icone: 'hourglass', obtenu: (s) => s.jeux.sablier.fini > 0 },
  { id: 'surprise', nom: 'Surprise', description: 'Ouvrir une surprise préparée par l’autre', icone: 'gift', obtenu: (s) => s.jeux.surprisesOuvertes > 0 },
  { id: 'telepathes', nom: 'Télépathes', description: 'Quinze bonnes devinettes sur vingt à « Vous me connaissez ? »', icone: 'brain', obtenu: (s) => s.jeux.quizMeilleur >= 15 },
  { id: 'conteurs', nom: 'Conteurs', description: 'Trois histoires lues', icone: 'feather', obtenu: (s) => s.lues >= 3 },
];

export const NIVEAUX = [
  { nom: 'Curieux', seuil: 0 },
  { nom: 'Complices', seuil: 100 },
  { nom: 'Audacieux', seuil: 250 },
  { nom: 'Inséparables', seuil: 500 },
  { nom: 'Légendaires', seuil: 900 },
];

export const POINTS = { nouveaute: 10, defi: 5, badge: 25 };

export interface Bilan {
  points: number;
  badges: Badge[];
  niveau: number; // index dans NIVEAUX
  prochain: number | null; // seuil suivant
}

export function bilan(etat: Etat, c: Catalogue): Bilan {
  const s = synthese(etat);
  const badges = BADGES.filter((b) => b.obtenu(s, c));
  const points = (s.positions.size + s.pieces.size + s.lieux.size) * POINTS.nouveaute + s.defis * POINTS.defi + badges.length * POINTS.badge;
  let niveau = 0;
  NIVEAUX.forEach((n, i) => { if (points >= n.seuil) niveau = i; });
  const prochain = NIVEAUX[niveau + 1]?.seuil ?? null;
  return { points, badges, niveau, prochain };
}
