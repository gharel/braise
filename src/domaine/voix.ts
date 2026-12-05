// Voix de lecture (spec 011) : choix de la voix la plus naturelle et découpage en phrases avec pauses de conteur.
import type { PageLue } from './histoires';

/** Ce qu'on utilise d'une SpeechSynthesisVoice (testable sans navigateur). */
export interface VoixInfo { name: string; lang: string; voiceURI: string; localService: boolean }

const NEURONALES = /natural|neural|enhanced|premium|améliorée|amélioré|wavenet|studio/i;
const BONNES = /audrey|aur[ée]lie|am[ée]lie|thomas|marie|daniel|google|siri|denise|henri|vivienne|remy|rémy|eloise|éloïse|jerome|jérôme|celeste|céleste|claude|yves/i;
const MEDIOCRES = /hortense|julie|paul|compact|espeak|pico|desktop/i;

/** Note de naturel d'une voix française ; -1 si elle n'est pas française. */
export function noteVoix(v: VoixInfo): number {
  if (!v.lang.toLowerCase().startsWith('fr')) return -1;
  let n = 10;
  if (NEURONALES.test(v.name)) n += 50;
  if (BONNES.test(v.name)) n += 20;
  if (MEDIOCRES.test(v.name)) n -= 15;
  if (/fr[-_]fr/i.test(v.lang)) n += 3;
  if (v.localService) n += 5; // discrétion : pas de texte envoyé à un service en ligne
  return n;
}

/** Voix françaises, la plus naturelle d'abord. */
export function classerVoix<T extends VoixInfo>(voix: T[]): T[] {
  return voix.filter((v) => noteVoix(v) >= 0).sort((a, b) => noteVoix(b) - noteVoix(a) || a.name.localeCompare(b.name));
}

/** Voix choisie si elle existe encore, sinon la mieux classée. */
export function choisirVoix<T extends VoixInfo>(voix: T[], uri?: string): T | undefined {
  return (uri ? voix.find((v) => v.voiceURI === uri) : undefined) ?? classerVoix(voix)[0];
}

/** Seules des voix de base : on propose d'installer une voix améliorée. */
export function voixDeBase(voix: VoixInfo[]): boolean {
  const fr = classerVoix(voix);
  return fr.length === 0 || noteVoix(fr[0]) < 30;
}

export interface Segment { texte: string; qui: 'A' | 'B' | 'recit'; pause: number }

/** Pauses après un segment, en millisecondes. */
export const PAUSES = { phrase: 280, suspension: 650, paragraphe: 750 };

/** Découpe un paragraphe en phrases, chacune suivie de sa pause. */
export function phrases(paragraphe: string, qui: Segment['qui'] = 'recit'): Segment[] {
  const morceaux = paragraphe.replace(/\s+/g, ' ').trim().match(/[^.!?…]+(?:[.!?…]+(?:\s?[»"”)])*|$)/g) ?? [];
  const res = morceaux.map((m) => m.trim()).filter(Boolean).map((texte) => ({
    texte, qui, pause: /(\.\.\.|…)(?:\s?[»"”)])*$/.test(texte) ? PAUSES.suspension : PAUSES.phrase,
  }));
  if (res.length) res[res.length - 1].pause = Math.max(res[res.length - 1].pause, PAUSES.paragraphe);
  return res;
}

/** Segments à lire pour une page ; les répliques gardent leur personnage (une voix chacun). */
export function segmentsDe(page: PageLue, remplacer: (t: string) => string = (t) => t): Segment[] {
  if (page.genre === 'voix') return page.repliques.flatMap((r) => phrases(remplacer(r.texte), r.qui));
  const paras = page.paragraphes.map(remplacer);
  if (page.genre === 'choix' && page.fin) paras.push(page.fin);
  return paras.flatMap((p) => phrases(p));
}
