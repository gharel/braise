// Notions (spec 018) : ce qui s’affiche, et la notion du jour.
import { NOTIONS, type Notion } from '@/contenu/notions';
import { graine } from './defi';
import type { Etat } from './etat';
import { permisParProfil } from './tirage';

/** Notions permises par la chaleur maximale et les sujets écartés. */
export function notionsPermises(etat: Etat, liste: Notion[] = NOTIONS): Notion[] {
  return liste.filter((n) => permisParProfil(etat, n.chaleur, n.themes));
}

/** Une notion non lue, stable pour la journée ; `autre` en change ; null quand tout est lu. */
export function notionDuJour(etat: Etat, jour: string, autre = 0, liste: Notion[] = NOTIONS): Notion | null {
  const pasLues = notionsPermises(etat, liste).filter((n) => !etat.savoir.lues.includes(n.id));
  if (pasLues.length === 0) return null;
  return pasLues[Math.floor(graine(`notion:${jour}:${autre}`)() * pasLues.length)];
}
