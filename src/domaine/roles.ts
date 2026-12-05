// Rôles des positions et anatomie du couple (0.3.0).
// Convention des contenus : quand une position est asymétrique, son champ `femme` dit quel rôle (A ou B) prend
// d'habitude la femme d'un couple femme-homme. On inverse A et B si, dans ce couple, c'est l'autre qui a une vulve.
import type { Anatomie, Position } from '@/contenu/types';
import type { Etat, Partenaire, Qui } from './etat';

export function anatomie(p: Partenaire): Anatomie | null {
  if (p.sexe === 'penis' || p.sexe === 'vulve') return p.sexe;
  if (p.sexe === 'autre') return null;
  return p.pronom === 'elle' ? 'vulve' : p.pronom === 'il' ? 'penis' : null;
}

export function anatomies(etat: Etat): Record<Qui, Anatomie | null> {
  const p = etat.profil;
  return { A: p ? anatomie(p.a) : null, B: p ? anatomie(p.b) : null };
}

/** Le texte et le dessin de la position doivent-ils échanger A et B pour ce couple ? */
export function inverse(etat: Etat, pos: Pick<Position, 'id' | 'femme'>): boolean {
  const a = anatomies(etat);
  let auto = false;
  if (pos.femme && a.A !== a.B && a.A && a.B) {
    const qui: Qui = a.A === 'vulve' ? 'A' : 'B';
    auto = qui !== pos.femme;
  }
  return etat.perso.inverses.includes(pos.id) !== auto;
}

/** Échange A et B dans un texte (lettres isolées). */
export function echanger(texte: string): string {
  return texte.replace(/\b([AB])\b/g, (m) => (m === 'A' ? 'B' : 'A'));
}

/** Un contenu qui exige une anatomie de qui joue, de l'autre, ou dans le couple, convient-il ? */
export function anatomieOk(etat: Etat, x: { joueur?: Anatomie; cible?: Anatomie; couple?: Anatomie[] }, joueur?: Qui): boolean {
  const a = anatomies(etat);
  if (x.couple?.some((n) => a.A !== n && a.B !== n)) return false;
  if (!joueur) return !x.joueur && !x.cible ? true : [a.A, a.B].includes(x.joueur ?? x.cible ?? null);
  const autre: Qui = joueur === 'A' ? 'B' : 'A';
  if (x.joueur && a[joueur] !== x.joueur) return false;
  if (x.cible && a[autre] !== x.cible) return false;
  return true;
}
