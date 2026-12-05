import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useEtat } from '@/app/store';
import { DEFIS } from '@/contenu/defis';
import { grilleBingo, lignesBingo, mois } from '@/domaine/jeux';
import { EcranJeu, majJeux } from './commun';

export function Bingo() {
  const etat = useEtat();
  const m = mois();
  const b = etat.jeux.bingo[m];
  const [choisi, setChoisi] = useState<number | null>(null);

  // Grille d'avant la réécriture des défis : des cases renvoient à des défis disparus, on la refait.
  const perimee = b && b.cases.some((id) => !DEFIS.some((d) => d.id === id));
  useEffect(() => {
    if (perimee) majJeux((j) => { const { [m]: _x, ...reste } = j.bingo; void _x; return { bingo: reste }; });
  }, [perimee, m]);

  const nomMois = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  if (!b || perimee) {
    const creer = (taille: 9 | 16) => { const cases = grilleBingo(etat, DEFIS, m, taille); if (cases.length === taille) majJeux((j) => ({ bingo: { ...j.bingo, [m]: { cases, cochees: [] } } })); };
    const dispo = grilleBingo(etat, DEFIS, m).length;
    return (
      <EcranJeu titre="Bingo du mois">
        <div className="entete"><p className="surtitre">{nomMois}</p><p className="petit attenue">Choisissez la taille de la grille du mois. Une ligne, une colonne ou une diagonale : badge Bingo.</p></div>
        <div className="choix-histoire" role="group" aria-label="Taille de la grille">
          <button type="button" className="ui-btn ui-btn--outline ui-btn--lg" disabled={dispo < 9} onClick={() => creer(9)}>9 défis (3 × 3), pour un mois tranquille</button>
          <button type="button" className="ui-btn ui-btn--outline ui-btn--lg" disabled={dispo < 16} onClick={() => creer(16)}>16 défis (4 × 4), pour un mois chargé</button>
        </div>
        {dispo < 9 && <p className="vide">Pas assez de défis permis par vos réglages pour remplir une grille.</p>}
      </EcranJeu>
    );
  }

  const cote = b.cases.length === 9 ? 3 : 4;
  const lignes = lignesBingo(b.cochees, cote).length;
  const basculer = (i: number) => majJeux((j) => {
    const g = j.bingo[m];
    const cochees = g.cochees.includes(i) ? g.cochees.filter((x) => x !== i) : [...g.cochees, i];
    return { bingo: { ...j.bingo, [m]: { ...g, cochees } } };
  });
  const defi = choisi !== null ? DEFIS.find((d) => d.id === b.cases[choisi]) : null;

  return (
    <EcranJeu titre="Bingo du mois">
      <div className="entete"><p className="surtitre">{nomMois}</p>
        <p className="petit attenue">{b.cases.length} défis jusqu’à la fin du mois. Une ligne, une colonne ou une diagonale : badge Bingo. Rien ne se perd si le mois passe.</p></div>
      <div className="bingo" style={{ gridTemplateColumns: `repeat(${cote}, 1fr)` }} role="group" aria-label="Grille du bingo">
        {b.cases.map((id, i) => (
          <button key={id} type="button" className="bingo__case" aria-pressed={choisi === i} data-cochee={b.cochees.includes(i) || undefined} onClick={() => setChoisi(i)}
            aria-label={`Défi ${i + 1}${b.cochees.includes(i) ? ', relevé' : ''}`}>
            {b.cochees.includes(i) ? <Check size={20} aria-hidden /> : <span className="chiffres">{i + 1}</span>}
          </button>
        ))}
      </div>
      <p className="petit chiffres" role="status">{b.cochees.length} sur {b.cases.length}{lignes > 0 ? ` · ${lignes} ligne${lignes > 1 ? 's' : ''} : bingo !` : ''}</p>
      {defi && choisi !== null ? (
        <section className="carte" aria-live="polite">
          <p className="surtitre">Défi {choisi + 1}</p>
          <p className="defi__titre">{defi.texte}</p>
          <button type="button" className={`ui-btn${b.cochees.includes(choisi) ? ' ui-btn--outline' : ''}`} onClick={() => basculer(choisi)}>{b.cochees.includes(choisi) ? 'Décocher' : 'Relevé'}</button>
        </section>
      ) : <p className="petit attenue">Touchez une case pour lire son défi.</p>}
    </EcranJeu>
  );
}
