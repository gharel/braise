// Pictogrammes des positions (ADR 0003) : deux silhouettes abstraites, une tête et des segments arrondis.
// A dans la couleur de marque, B en bleu ; repère 160 × 84.
import type { PoseId } from './types';

export type Trait =
  | { k: 'tete'; x: number; y: number; qui: 'A' | 'B' }
  | { k: 'corps'; x1: number; y1: number; x2: number; y2: number; qui: 'A' | 'B'; ep?: number }
  | { k: 'sol'; y?: number }
  | { k: 'mur'; x: number }
  | { k: 'meuble'; x: number; y: number; l: number; h: number };

const t = (x: number, y: number, qui: 'A' | 'B'): Trait => ({ k: 'tete', x, y, qui });
const c = (x1: number, y1: number, x2: number, y2: number, qui: 'A' | 'B', ep?: number): Trait => ({ k: 'corps', x1, y1, x2, y2, qui, ep });
const sol: Trait = { k: 'sol' };

export const POSES: Record<PoseId, Trait[]> = {
  'face-a-face': [sol, t(28, 62, 'B'), c(44, 64, 108, 64, 'B'), c(108, 64, 134, 68, 'B', 11), t(36, 46, 'A'), c(50, 50, 110, 54, 'A'), c(110, 54, 138, 58, 'A', 11)],
  cuillere: [sol, t(30, 52, 'A'), c(46, 56, 112, 58, 'A'), c(112, 58, 130, 66, 'A', 11), t(40, 40, 'B'), c(54, 44, 116, 48, 'B'), c(116, 48, 134, 56, 'B', 11)],
  amazone: [sol, t(30, 62, 'A'), c(46, 64, 108, 64, 'A'), c(108, 64, 132, 68, 'A', 11), c(92, 56, 90, 28, 'B'), t(90, 12, 'B'), c(92, 58, 112, 66, 'B', 11)],
  'amazone-dos': [sol, t(30, 62, 'A'), c(46, 64, 108, 64, 'A'), c(108, 64, 132, 68, 'A', 11), c(92, 56, 94, 28, 'B'), t(96, 12, 'B'), c(90, 58, 70, 66, 'B', 11)],
  'par-derriere': [sol, t(36, 38, 'B'), c(50, 44, 94, 46, 'B'), c(52, 48, 50, 74, 'B', 10), c(94, 48, 96, 74, 'B', 11), c(112, 70, 114, 32, 'A'), t(116, 16, 'A'), c(112, 72, 132, 74, 'A', 11)],
  lotus: [sol, c(52, 70, 104, 70, 'A', 11), c(66, 66, 70, 34, 'A'), t(70, 18, 'A'), c(88, 62, 90, 32, 'B'), t(92, 16, 'B'), c(90, 60, 62, 66, 'B', 11)],
  trone: [sol, { k: 'meuble', x: 54, y: 48, l: 44, h: 28 }, c(74, 46, 72, 18, 'A'), t(72, 4, 'A'), c(74, 48, 100, 50, 'A', 11), c(88, 46, 88, 22, 'B'), t(90, 8, 'B'), c(90, 48, 112, 70, 'B', 11)],
  debout: [sol, { k: 'mur', x: 128 }, c(98, 74, 98, 30, 'A'), t(98, 14, 'A'), c(112, 74, 114, 32, 'B'), t(116, 16, 'B')],
  'debout-dos': [sol, { k: 'mur', x: 40 }, c(60, 74, 58, 30, 'B'), t(56, 14, 'B'), c(76, 74, 74, 32, 'A'), t(76, 16, 'A')],
  ciseaux: [sol, t(24, 60, 'A'), c(40, 62, 84, 62, 'A'), c(84, 62, 120, 52, 'A', 11), t(136, 60, 'B'), c(120, 62, 86, 60, 'B'), c(86, 60, 50, 50, 'B', 11)],
  'jambes-relevees': [sol, t(24, 62, 'B'), c(40, 64, 90, 64, 'B'), c(90, 64, 106, 24, 'B', 11), c(118, 74, 104, 68, 'A', 11), c(104, 66, 112, 30, 'A'), t(114, 14, 'A')],
  'au-bord': [sol, { k: 'meuble', x: 18, y: 56, l: 80, h: 20 }, t(30, 46, 'B'), c(44, 48, 92, 50, 'B'), c(92, 50, 110, 38, 'B', 11), c(118, 76, 116, 34, 'A'), t(118, 18, 'A')],
  'plat-ventre': [sol, t(28, 64, 'B'), c(42, 66, 110, 66, 'B'), c(110, 66, 136, 68, 'B', 11), t(40, 50, 'A'), c(54, 54, 112, 58, 'A'), c(112, 58, 138, 60, 'A', 11)],
  pont: [sol, c(34, 74, 48, 46, 'B', 11), c(48, 46, 98, 44, 'B'), c(98, 46, 104, 74, 'B', 10), t(112, 58, 'B'), c(26, 72, 26, 34, 'A'), t(24, 18, 'A')],
  'cote-face': [sol, t(32, 44, 'A'), c(46, 48, 112, 50, 'A'), c(112, 50, 132, 60, 'A', 11), t(32, 62, 'B'), c(46, 62, 112, 58, 'B'), c(112, 58, 132, 48, 'B', 11)],
  massage: [sol, t(26, 66, 'B'), c(40, 68, 126, 68, 'B'), c(96, 74, 78, 72, 'A', 11), c(96, 72, 94, 34, 'A'), t(94, 18, 'A'), c(94, 40, 72, 60, 'A', 7)],
  caresse: [sol, t(26, 66, 'B'), c(40, 68, 126, 68, 'B'), t(40, 40, 'A'), c(52, 44, 110, 54, 'A'), c(110, 54, 134, 58, 'A', 11), c(60, 46, 80, 62, 'A', 7)],
};
