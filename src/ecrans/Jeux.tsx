import { ChevronRight, CircleHelp, ClipboardList, Dices, Gift, Grid3x3, Heart, Hourglass, MessagesSquare, type LucideIcon } from 'lucide-react';
import { useEtat } from '@/app/store';
import type { Etat } from '@/domaine/etat';
import { mois } from '@/domaine/jeux';

interface Jeu { id: string; nom: string; sous: string; Icone: LucideIcon; enCours?: (e: Etat) => string | null }

export const JEUX: Jeu[] = [
  { id: 'envies', nom: 'Envies croisées', sous: 'Oui, peut-être, non : seuls les accords s’affichent', Icone: Heart, enCours: (e) => (e.jeux.envies ? 'Partie en cours' : e.jeux.accords.length ? `${e.jeux.accords.length} envies communes` : null) },
  { id: 'des', nom: 'Dés coquins', sous: 'Un geste, une zone, une durée', Icone: Dices },
  { id: 'action-verite', nom: 'Action ou vérité', sous: '320 cartes, 4 niveaux de chaleur', Icone: MessagesSquare },
  { id: 'bingo', nom: 'Bingo du mois', sous: '9 ou 16 défis à cocher, une ligne = un badge', Icone: Grid3x3, enCours: (e) => { const b = e.jeux.bingo[mois()]; return b?.cochees.length ? `${b.cochees.length} sur ${b.cases.length} ce mois-ci` : null; } },
  { id: 'sablier', nom: 'Sablier', sous: 'Massage guidé, la consigne change toutes les 2 min', Icone: Hourglass, enCours: (e) => (e.jeux.sablier.partie ? 'Séance en cours' : null) },
  { id: 'surprise', nom: 'Surprise', sous: 'L’un prépare un défi caché, l’autre le découvre', Icone: Gift, enCours: (e) => (e.jeux.surprise && !e.jeux.surprise.ouverte ? 'Une surprise attend' : null) },
  { id: 'bilan', nom: 'Bilan à deux', sous: 'Garder, améliorer, commencer, arrêter : le point à deux', Icone: ClipboardList, enCours: (e) => (e.jeux.bilan ? 'Bilan en cours' : null) },
  { id: 'quiz', nom: 'Vous me connaissez ?', sous: 'Devinez les goûts de l’autre', Icone: CircleHelp, enCours: (e) => (e.jeux.quiz ? 'Partie en cours' : null) },
];

export function Jeux() {
  const etat = useEtat();
  return (
    <>
      <div className="entete"><h1>Jeux</h1><p className="petit attenue">Un téléphone pour deux. Chacun peut passer un gage sans se justifier.</p></div>
      <ul className="liste carte" style={{ gap: 0, padding: '4px 16px' }}>
        {JEUX.map(({ id, nom, sous, Icone, enCours }) => {
          const statut = enCours?.(etat);
          return (
            <li key={id}>
              <a className="lien-ligne ligne jeu" href={`#jeux/${id}`}>
                <span className="jeu__icone"><Icone size={22} aria-hidden /></span>
                <span className="ligne__texte"><span className="ligne__titre">{nom}</span><span className="ligne__sous">{sous}</span>{statut && <span className="ui-badge ui-badge--secondary" style={{ alignSelf: 'flex-start', marginTop: 4 }}>{statut}</span>}</span>
                <ChevronRight size={18} className="attenue" aria-hidden />
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
