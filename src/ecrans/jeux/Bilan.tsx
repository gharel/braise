// Bilan à deux, méthode KISS (spec 020).
import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { modifier, useEtat } from '@/app/store';
import { aujourdhui, type Qui } from '@/domaine/etat';
import { ajouterAuBilan, ajouterIdee, archiverBilan, COLONNES, nouveauBilan, retirerDuBilan, suivanteDuBilan } from '@/domaine/bilan';
import { EcranJeu, Initiale, majJeux, Passage, Tour, usePrenoms } from './commun';

const TITRE = 'Bilan à deux';

export function Bilan() {
  const etat = useEtat();
  const p = etat.jeux.bilan;
  const prenoms = usePrenoms();
  const [texte, setTexte] = useState('');

  if (!p) {
    return (
      <EcranJeu titre={TITRE}>
        <p className="petit attenue">Quatre colonnes&nbsp;: ce qu’on garde, ce qu’on améliore, ce qu’on commence, ce qu’on arrête. Chacun écrit seul, sans que l’autre regarde, puis vous comparez.</p>
        <p className="petit attenue">Ici, on parle de ce qu’on ressent, pas de ce que l’autre a mal fait. Rien n’est noté et rien n’est obligatoire.</p>
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={() => majJeux(() => ({ bilan: nouveauBilan() }))}>Nouveau bilan</button>
        <a className="ui-btn ui-btn--ghost ui-btn--block" href="#notion/bilan-kiss">Lire la notion</a>
      </EcranJeu>
    );
  }

  const pret = () => majJeux((j) => ({ bilan: j.bilan && { ...j.bilan, passage: false } }));

  if (p.tour === 'revelation') {
    if (p.passage) return <EcranJeu titre={TITRE}><Passage qui={null} texte="Vos deux bilans sont prêts. Lisez-les ensemble." onPret={pret} /></EcranJeu>;
    const idee = (t: string, de: Qui) => modifier((e) => ajouterIdee(e, t, de, aujourdhui()));
    const enregistrer = () => {
      modifier((e) => ({ ...e, bilans: [...e.bilans, archiverBilan(p, aujourdhui())], jeux: { ...e.jeux, bilan: null } }));
    };
    return (
      <EcranJeu titre={TITRE}>
        <div className="entete"><h2>Vos deux bilans</h2><p className="petit attenue">{prenoms.A} dans la marque, {prenoms.B} en bleu.</p></div>
        {COLONNES.map((c) => (
          <section key={c.cle} className="carte" aria-labelledby={`col-${c.cle}`} style={{ gap: 8 }}>
            <h3 id={`col-${c.cle}`} className="carte__titre">{c.nom} <span className="tres-petit attenue">{c.anglais}</span></h3>
            {(['A', 'B'] as Qui[]).map((qui) => (
              <div key={qui} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {p[qui][c.cle].length === 0 && <div className="ligne-flex petit attenue"><Initiale qui={qui} />rien</div>}
                {p[qui][c.cle].map((t) => (
                  <div key={t} className="ligne-flex petit">
                    <Initiale qui={qui} /><span style={{ flex: 1 }}>{t}</span>
                    {c.cle === 'commencer' && (etat.idees.some((i) => i.texte === t)
                      ? <span className="tres-petit attenue">Dans les idées</span>
                      : <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => idee(t, qui)}>Garder l’idée</button>)}
                  </div>
                ))}
              </div>
            ))}
            {c.cle === 'arreter' && <p className="tres-petit attenue">Un sujet entier ne vous convient plus&nbsp;? <a href="#reglages">Réglages, «&nbsp;Pas pour nous&nbsp;»</a> le retire de l’appli.</p>}
          </section>
        ))}
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={enregistrer}>Enregistrer dans le Carnet</button>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--block" onClick={() => majJeux(() => ({ bilan: null }))}>Ne pas le garder</button>
      </EcranJeu>
    );
  }

  const qui = p.tour;
  if (p.passage) return <EcranJeu titre={TITRE}><Passage qui={qui} texte={`Rendez le téléphone à ${prenoms[qui]}. ${prenoms[qui === 'A' ? 'B' : 'A']} ne regarde pas.`} onPret={pret} /></EcranJeu>;

  const col = COLONNES[p.etape];
  const liste = p[qui][col.cle];
  const ajouter = () => { majJeux((j) => ({ bilan: j.bilan && ajouterAuBilan(j.bilan, qui, col.cle, texte) })); setTexte(''); };
  const dernier = p.etape === COLONNES.length - 1;
  return (
    <EcranJeu titre={TITRE} actions={<span className="tres-petit attenue chiffres">{p.etape + 1} / {COLONNES.length}</span>}>
      <Tour qui={qui}><b>{prenoms[qui]}</b> : {col.nom} ({col.anglais})</Tour>
      <p>{col.question}</p>
      <form className="ligne-flex" onSubmit={(e) => { e.preventDefault(); ajouter(); }}>
        <label style={{ flex: 1 }}><span className="sr-only">{col.nom}</span>
          <input className="ui-input" maxLength={140} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Une phrase" />
        </label>
        <button type="submit" className="ui-btn ui-btn--outline ui-btn--icon" aria-label="Ajouter" disabled={!texte.trim()}><Plus size={16} aria-hidden /></button>
      </form>
      <ul className="liste" style={{ gap: 6 }}>
        {liste.map((t, i) => (
          <li key={t} className="ligne"><span className="ligne__texte">{t}</span>
            <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Retirer : ${t}`} onClick={() => majJeux((j) => ({ bilan: j.bilan && retirerDuBilan(j.bilan, qui, col.cle, i) }))}><X size={16} aria-hidden /></button>
          </li>
        ))}
      </ul>
      <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={() => { setTexte(''); majJeux((j) => ({ bilan: j.bilan && suivanteDuBilan(j.bilan) })); }}>
        {dernier ? 'J’ai fini' : 'Colonne suivante'}
      </button>
      <p className="tres-petit attenue" style={{ textAlign: 'center' }}>Une colonne peut rester vide.</p>
    </EcranJeu>
  );
}
