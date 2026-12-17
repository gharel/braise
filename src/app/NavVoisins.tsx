import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { suivreBalayage } from './fiches';
import { remplacerChemin } from './route';
import { useEtat } from './store';
import { voisinsDe, type TypeFiche } from './voisins';

const adresseDe = (type: TypeFiche, id: string) => (type === 'notion' ? `notion/${id}` : `fiche/${type}/${id}`);

/**
 * Passer à la fiche précédente ou suivante de la liste d’où l’on vient : boutons de l’en-tête, balayage du doigt et
 * flèches du clavier. La nouvelle fiche prend la place de l’ancienne dans l’historique : Retour ramène à la liste.
 * `actif` faux (retouche d’un schéma en cours) coupe tout, pour ne rien perdre par un geste maladroit.
 */
export function useVoisins(type: TypeFiche, id: string, actif = true) {
  const etat = useEtat();
  const { prec, suiv, rang, total } = useMemo(() => voisinsDe(etat, type, id), [etat, type, id]);
  useEffect(() => {
    if (!actif) return;
    return suivreBalayage(document.body, {
      aller: (sens) => {
        const x = sens < 0 ? prec : suiv;
        if (!x) return false;
        remplacerChemin(adresseDe(type, x));
        return true;
      },
      arrivee: 'main.contenu',
    });
  }, [type, prec, suiv, actif]);
  const vers = (x: string | null) => () => { if (x) remplacerChemin(adresseDe(type, x)); };
  // Ligne sous l’en-tête (à 320 px, il n’y a pas de place pour deux boutons de plus dans l’en-tête lui-même).
  const barre = total > 1 && rang > 0 ? (
    <nav className="barre-voisins" aria-label="Fiches voisines">
      <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" aria-label="Fiche précédente" disabled={!actif || !prec} onClick={vers(prec)}><ChevronLeft size={16} aria-hidden />Précédente</button>
      <span className="petit attenue chiffres">{rang} sur {total}</span>
      <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" aria-label="Fiche suivante" disabled={!actif || !suiv} onClick={vers(suiv)}>Suivante<ChevronRight size={16} aria-hidden /></button>
    </nav>
  ) : null;
  return { prec, suiv, barre };
}
