// Éléments partagés par les jeux : écran, chaleur, tour, écran de passage.
import { Pause } from 'lucide-react';
import type { ReactNode } from 'react';
import { EcranPlein } from '@/app/Coque';
import { modifier, useEtat } from '@/app/store';
import { NOMS_CHALEUR, type Chaleur } from '@/contenu/types';
import type { Jeux, Qui } from '@/domaine/etat';

/** Écran plein d'un jeu ; Pause revient à la liste, la partie est gardée. */
export function EcranJeu({ titre, children, actions }: { titre: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <EcranPlein titre={titre} actions={<>{actions}<a className="ui-btn ui-btn--ghost ui-btn--sm" href="#jeux"><Pause size={16} aria-hidden />Pause</a></>}>
      <h1 className="sr-only">{titre}</h1>
      {children}
    </EcranPlein>
  );
}

export function majJeux(f: (j: Jeux) => Partial<Jeux>): void {
  modifier((e) => ({ ...e, jeux: { ...e.jeux, ...f(e.jeux) } }));
}

/** Choix de la chaleur, plafonné par Réglages. */
export function ChoixChaleur({ valeur, onChange }: { valeur: Chaleur; onChange: (c: Chaleur) => void }) {
  const max = useEtat().profil!.chaleurMax;
  const niveaux = ([1, 2, 3, 4] as Chaleur[]).filter((n) => n <= max);
  return (
    <div className="chaleur" role="group" aria-label="Chaleur" style={{ gridTemplateColumns: `repeat(${niveaux.length}, 1fr)` }}>
      {niveaux.map((n) => <button key={n} type="button" aria-pressed={valeur === n} onClick={() => onChange(n)}>{NOMS_CHALEUR[n]}</button>)}
    </div>
  );
}

export function usePrenoms(): Record<Qui, string> {
  const p = useEtat().profil!;
  return { A: p.a.prenom, B: p.b.prenom };
}

export function Initiale({ qui }: { qui: Qui }) {
  const n = usePrenoms()[qui];
  return <span className={`initiale initiale--${qui === 'A' ? 1 : 2}`} aria-hidden>{(n.trim()[0] ?? qui).toUpperCase()}</span>;
}

/** « Rendez le téléphone à Sam » : rien de la partie n'est visible. */
export function Passage({ qui, texte, onPret }: { qui: Qui | null; texte: string; onPret: () => void }) {
  const prenoms = usePrenoms();
  return (
    <div className="carte-envie" style={{ minHeight: 300 }}>
      {qui && <span style={{ alignSelf: 'center' }}><Initiale qui={qui} /></span>}
      <p className="carte-envie__texte">{texte}</p>
      <button type="button" className="ui-btn ui-btn--lg" onClick={onPret}>{qui ? `C’est ${prenoms[qui]}, je commence` : 'Nous regardons ensemble'}</button>
    </div>
  );
}

export function Tour({ qui, children }: { qui: Qui; children: ReactNode }) {
  return <div className="ligne-flex"><Initiale qui={qui} /><span className="petit">{children}</span></div>;
}
