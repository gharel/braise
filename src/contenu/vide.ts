// Valeurs par défaut d'un élément créé par le couple.
import type { Bonus, Lieu, Piece, Position } from './types';

export const POSITION_VIDE: Omit<Position, 'id' | 'num' | 'nom'> = {
  famille: 'face-a-face', pose: 'face-a-face', mene: 'deux', orientation: 'face', posture: 'allonges',
  difficulte: 1, intimite: 2, energie: 2, chaleur: 2, comment: '', astuce: '', enchainer: [],
};
export const PIECE_VIDE: Omit<Piece, 'id' | 'num' | 'nom'> = { icone: 'house', idees: [] };
export const LIEU_VIDE: Omit<Lieu, 'id' | 'num' | 'nom'> = { famille: 'chez-soi', icone: 'star', idees: [], horsPrive: false, chaleur: 1 };
export const BONUS_VIDE: Omit<Bonus, 'id' | 'num' | 'texte'> = { type: 'ambiance', chaleur: 2 };
