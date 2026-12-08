// Débrief après coup (spec 021).
import { useState } from 'react';
import { EcranPlein } from '@/app/Coque';
import { aller } from '@/app/route';
import { modifier, useEtat } from '@/app/store';
import { aujourdhui, type Qui } from '@/domaine/etat';
import { ajouterIdee, archiverDebrief, basculerChoix, CHOIX_DEBRIEF, debriefVide, majDebrief, nouveauDebrief, suivantDebrief } from '@/domaine/bilan';
import { Initiale, majJeux, Passage, Tour, usePrenoms } from './jeux/commun';

export function Debrief() {
  const etat = useEtat();
  const p = etat.jeux.debrief;
  const prenoms = usePrenoms();
  const [fini, setFini] = useState(false);
  const quitter = () => aller('accueil');

  if (fini) return (
    <EcranPlein titre="Débrief"><h1 className="sr-only">Débrief</h1>
      <p className="petit">Enregistré dans le Carnet.</p>
      <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={quitter}>Terminer</button>
    </EcranPlein>
  );

  // Premier appui : la partie commence ; « Plus tard » ferme sans trace.
  if (!p) {
    return (
      <EcranPlein titre="Débrief">
        <h1 className="sr-only">Débrief</h1>
        <p className="petit attenue">Quelques mots chacun, pour savoir ce qui vous a plu. Pas de note, pas besoin d’orgasme pour que ce soit réussi.</p>
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={() => majJeux(() => ({ debrief: nouveauDebrief() }))}>Commencer</button>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--block" onClick={quitter}>Plus tard</button>
      </EcranPlein>
    );
  }

  const pret = () => majJeux((j) => ({ debrief: j.debrief && { ...j.debrief, passage: false } }));
  const abandonner = () => { majJeux(() => ({ debrief: null })); quitter(); };

  if (p.tour === 'revelation') {
    if (p.passage) return <EcranPlein titre="Débrief"><h1 className="sr-only">Débrief</h1><Passage qui={null} texte="Vos réponses sont prêtes. Lisez-les ensemble." onPret={pret} /></EcranPlein>;
    const idee = (t: string, de: Qui) => modifier((e) => ajouterIdee(e, t, de, aujourdhui()));
    const enregistrer = () => {
      modifier((e) => ({ ...e, debriefs: [...e.debriefs, archiverDebrief(p, aujourdhui())], jeux: { ...e.jeux, debrief: null } }));
      setFini(true);
    };
    return (
      <EcranPlein titre="Débrief">
        <h1 className="sr-only">Débrief</h1>
        <div className="entete"><h2>Ce qui vous a plu</h2><p className="petit attenue">{prenoms.A} dans la marque, {prenoms.B} en bleu.</p></div>
        {(['A', 'B'] as Qui[]).map((qui) => {
          const r = p[qui];
          return (
            <section key={qui} className="carte" style={{ gap: 6 }} aria-label={prenoms[qui]}>
              <div className="ligne-flex"><Initiale qui={qui} /><b>{prenoms[qui]}</b></div>
              {debriefVide(r) && <p className="petit attenue">Rien de noté.</p>}
              {r.plu.length > 0 && <p className="petit">{r.plu.map((id) => CHOIX_DEBRIEF.find((c) => c.id === id)?.nom).join(', ')}</p>}
              {r.texte && <p className="petit">{r.texte}</p>}
              {r.refaire && (
                <div className="ligne-flex petit"><span style={{ flex: 1 }}>À refaire : {r.refaire}</span>
                  {etat.idees.some((i) => i.texte === r.refaire) ? <span className="tres-petit attenue">Dans les idées</span> : <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => idee(r.refaire, qui)}>Garder l’idée</button>}
                </div>
              )}
              {r.autrement && <p className="petit">Autrement : {r.autrement}</p>}
            </section>
          );
        })}
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={enregistrer}>Enregistrer dans le Carnet</button>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--block" onClick={abandonner}>Ne pas le garder</button>
      </EcranPlein>
    );
  }

  const qui = p.tour;
  if (p.passage) return <EcranPlein titre="Débrief"><h1 className="sr-only">Débrief</h1><Passage qui={qui} texte={`Rendez le téléphone à ${prenoms[qui]}. ${prenoms[qui === 'A' ? 'B' : 'A']} ne regarde pas.`} onPret={pret} /></EcranPlein>;
  const r = p[qui];
  const maj = (f: Parameters<typeof majDebrief>[2]) => majJeux((j) => ({ debrief: j.debrief && majDebrief(j.debrief, qui, f) }));
  return (
    <EcranPlein titre="Débrief" actions={<button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={abandonner}>Plus tard</button>}>
      <h1 className="sr-only">Débrief</h1>
      <Tour qui={qui}><b>{prenoms[qui]}</b>&nbsp;: ce qui m’a plu</Tour>
      <div className="puces" role="group" aria-label="Ce qui m’a plu">
        {CHOIX_DEBRIEF.map((c) => <button key={c.id} type="button" className="puce" aria-pressed={r.plu.includes(c.id)} onClick={() => majJeux((j) => ({ debrief: j.debrief && { ...j.debrief, [qui]: basculerChoix(j.debrief[qui], c.id) } }))}>{c.nom}</button>)}
      </div>
      <label className="champ"><span>En une phrase&nbsp;: «&nbsp;J’ai aimé…&nbsp;»</span>
        <textarea className="ui-textarea" rows={2} maxLength={200} value={r.texte} onChange={(e) => maj({ texte: e.target.value })} />
      </label>
      <label className="champ"><span>Ce que j’aimerais refaire (facultatif)</span>
        <input className="ui-input" maxLength={140} value={r.refaire} onChange={(e) => maj({ refaire: e.target.value })} />
      </label>
      <label className="champ"><span>Ce que je préférerais autrement (facultatif)</span>
        <input className="ui-input" maxLength={140} value={r.autrement} onChange={(e) => maj({ autrement: e.target.value })} />
      </label>
      <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={() => majJeux((j) => ({ debrief: j.debrief && suivantDebrief(j.debrief) }))}>{qui === 'A' ? 'J’ai fini' : 'Voir nos réponses'}</button>
      <p className="tres-petit attenue" style={{ textAlign: 'center' }}>Toutes les cases peuvent rester vides.</p>
    </EcranPlein>
  );
}
