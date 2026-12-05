import { useEtat } from '@/app/store';
import { CARTES } from '@/contenu/cartes';
import type { Carte } from '@/contenu/types-jeux';
import { autre, tirerCarte } from '@/domaine/jeux';
import { ChoixChaleur, EcranJeu, majJeux, Tour, usePrenoms } from './commun';

export function ActionVerite() {
  const etat = useEtat();
  const a = etat.jeux.aov;
  const prenoms = usePrenoms();
  const chaleur = Math.min(a.chaleur, etat.profil!.chaleurMax) as typeof a.chaleur;
  const carte = CARTES.find((c) => c.id === a.carte);

  const tirer = (type: Carte['type']) => majJeux((j) => {
    const r = tirerCarte(etat, CARTES, type, chaleur, j.aov.vus, Math.random, j.aov.tour);
    return { aov: { ...j.aov, vus: r.vus, carte: r.carte?.id } };
  });
  const suivant = () => majJeux((j) => ({ aov: { ...j.aov, carte: undefined, tour: autre(j.aov.tour) } }));

  return (
    <EcranJeu titre="Action ou vérité">
      <ChoixChaleur valeur={chaleur} onChange={(c) => majJeux((j) => ({ aov: { ...j.aov, chaleur: c, carte: undefined } }))} />
      <Tour qui={a.tour}>Au tour de <b>{prenoms[a.tour]}</b></Tour>
      {carte ? (
        <>
          <div className="carte-envie" aria-live="polite">
            <span className="ui-badge ui-badge--secondary" style={{ alignSelf: 'center' }}>{carte.type === 'action' ? 'Action' : 'Vérité'}</span>
            <p className="carte-envie__texte" style={{ fontSize: 20 }}>{carte.texte}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={suivant}>Fait, au tour de {prenoms[autre(a.tour)]}</button>
            <button type="button" className="ui-btn ui-btn--block ui-btn--outline" onClick={() => tirer(carte.type)}>Joker : une autre carte</button>
          </div>
        </>
      ) : (
        <>
          <div className="carte-envie"><p className="carte-envie__texte">{prenoms[a.tour]}, action ou vérité ?</p><p className="petit attenue">Le joker est illimité : on passe une carte sans se justifier.</p></div>
          <div className="rangee">
            <button type="button" className="ui-btn ui-btn--lg" style={{ flex: 1 }} onClick={() => tirer('action')}>Action</button>
            <button type="button" className="ui-btn ui-btn--lg ui-btn--outline" style={{ flex: 1 }} onClick={() => tirer('verite')}>Vérité</button>
          </div>
        </>
      )}
    </EcranJeu>
  );
}
