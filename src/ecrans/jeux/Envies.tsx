import { X } from 'lucide-react';
import { useEtat } from '@/app/store';
import { ENVIES } from '@/contenu/envies';
import { THEMES_ENVIES } from '@/contenu/types-jeux';
import { autre, paquetEnvies, repondreEnvie, reveler } from '@/domaine/jeux';
import type { Reponse } from '@/domaine/etat';
import { EcranJeu, majJeux, Passage, Tour, usePrenoms } from './commun';

const texte = (id: string) => ENVIES.find((e) => e.id === id)?.texte ?? id;

function Liste({ titre, ids, cle }: { titre: string; ids: string[]; cle: 'accords' | 'aDiscuter' }) {
  if (ids.length === 0) return null;
  return (
    <section className="carte" style={{ gap: 4 }} aria-label={titre}>
      <h2 className="carte__titre">{titre} <span className="attenue petit chiffres">{ids.length}</span></h2>
      <ul className="liste">
        {ids.map((id) => (
          <li key={id} className="ligne" style={{ padding: '6px 0' }}>
            <span className="ligne__texte"><span className="ligne__titre" style={{ fontWeight: 400 }}>{texte(id)}</span></span>
            <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Retirer : ${texte(id)}`} onClick={() => majJeux((j) => ({ [cle]: j[cle].filter((x) => x !== id) }))}><X size={16} aria-hidden /></button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Envies() {
  const etat = useEtat();
  const prenoms = usePrenoms();
  const p = etat.jeux.envies;

  if (!p) {
    const dispo = paquetEnvies(etat, ENVIES).length;
    return (
      <EcranJeu titre="Envies croisées">
        <p className="petit attenue">Chacun répond seul, en secret : oui, peut-être ou non. À la fin, seuls les oui communs et les envies à discuter s’affichent. Un non n’est jamais révélé.</p>
        {dispo >= 5
          ? <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={() => majJeux(() => ({ envies: { paquet: paquetEnvies(etat, ENVIES), reponses: { A: {}, B: {} }, tour: 'A', passage: true } }))}>Nouvelle partie ({Math.min(dispo, 40)} envies)</button>
          : <p className="vide">Toutes les envies permises par vos réglages ont déjà été jouées.</p>}
        <Liste titre="Vos envies communes" ids={etat.jeux.accords} cle="accords" />
        <Liste titre="À discuter" ids={etat.jeux.aDiscuter} cle="aDiscuter" />
      </EcranJeu>
    );
  }

  if (p.tour === 'revelation') {
    if (p.passage) return <EcranJeu titre="Envies croisées"><Passage qui={null} texte="Vos réponses sont prêtes. Regardez ensemble ce que vous partagez." onPret={() => majJeux((j) => ({ envies: j.envies && { ...j.envies, passage: false } }))} /></EcranJeu>;
    const r = reveler(p);
    const terminer = () => majJeux((j) => ({
      envies: null, // les réponses individuelles disparaissent
      accords: [...new Set([...j.accords, ...r.accords])],
      aDiscuter: [...new Set([...j.aDiscuter.filter((x) => !r.accords.includes(x)), ...r.aDiscuter])],
    }));
    return (
      <EcranJeu titre="Envies croisées">
        <div className="entete"><h2>{r.accords.length === 0 ? 'Pas d’accord parfait cette fois' : `${r.accords.length} envie${r.accords.length > 1 ? 's' : ''} en commun`}</h2>
          <p className="petit attenue">Les non restent secrets.</p></div>
        {r.accords.length > 0 && <ul className="liste carte" style={{ gap: 6 }}>{r.accords.map((id) => <li key={id}>{texte(id)}</li>)}</ul>}
        {r.aDiscuter.length > 0 && <><h2 className="carte__titre">À discuter ({r.aDiscuter.length})</h2><ul className="liste carte" style={{ gap: 6 }}>{r.aDiscuter.map((id) => <li key={id}>{texte(id)}</li>)}</ul></>}
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={terminer}>Garder et terminer</button>
      </EcranJeu>
    );
  }

  const qui = p.tour;
  if (p.passage) return <EcranJeu titre="Envies croisées"><Passage qui={qui} texte={`Rendez le téléphone à ${prenoms[qui]}. ${prenoms[autre(qui)]} ne regarde pas.`} onPret={() => majJeux((j) => ({ envies: j.envies && { ...j.envies, passage: false } }))} /></EcranJeu>;

  const faites = p.paquet.filter((id) => p.reponses[qui][id] !== undefined).length;
  const id = p.paquet.find((x) => p.reponses[qui][x] === undefined)!;
  const envie = ENVIES.find((e) => e.id === id);
  const repondre = (r: Reponse) => majJeux((j) => ({ envies: j.envies && repondreEnvie(j.envies, id, r) }));
  return (
    <EcranJeu titre="Envies croisées" actions={<span className="tres-petit attenue chiffres">{faites + 1} / {p.paquet.length}</span>}>
      <Tour qui={qui}>Au tour de <b>{prenoms[qui]}</b>. {prenoms[autre(qui)]} ne regarde pas.</Tour>
      <div className="jauge" aria-hidden><span style={{ width: `${(faites / p.paquet.length) * 100}%` }} /></div>
      <div className="carte-envie">
        {envie && <span className="ui-badge ui-badge--secondary" style={{ alignSelf: 'center' }}>{THEMES_ENVIES.find((t) => t.id === envie.theme)?.nom}</span>}
        <p className="carte-envie__texte">{texte(id)}</p>
        <p className="petit attenue">Votre réponse reste secrète.</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={() => repondre(2)}>Oui, j’en ai envie</button>
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block ui-btn--outline" onClick={() => repondre(1)}>Peut-être, on en parle</button>
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block ui-btn--ghost" onClick={() => repondre(0)}>Non, pas pour moi</button>
      </div>
    </EcranJeu>
  );
}
