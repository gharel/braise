import { useEffect } from 'react';
import { useDefilement } from './defilement';
import { Accueil } from '@/ecrans/Accueil';
import { Carnet } from '@/ecrans/Carnet';
import { Debrief } from '@/ecrans/Debrief';
import { FicheNotion } from '@/ecrans/Savoir';
import { Explorer } from '@/ecrans/Explorer';
import { Editer } from '@/ecrans/Editer';
import { Fiche } from '@/ecrans/Fiche';
import { Histoires } from '@/ecrans/Histoires';
import { Jeux } from '@/ecrans/Jeux';
import { ActionVerite } from '@/ecrans/jeux/ActionVerite';
import { Bilan } from '@/ecrans/jeux/Bilan';
import { Bingo } from '@/ecrans/jeux/Bingo';
import { Des } from '@/ecrans/jeux/Des';
import { Envies } from '@/ecrans/jeux/Envies';
import { Quiz } from '@/ecrans/jeux/Quiz';
import { Sablier } from '@/ecrans/jeux/Sablier';
import { Surprise } from '@/ecrans/jeux/Surprise';
import { Lecture } from '@/ecrans/Lecture';
import { Reglages } from '@/ecrans/Reglages';
import { Roue } from '@/ecrans/Roue';
import { Coque } from './Coque';
import { Leurre } from './Leurre';
import { PremierLancement } from './PremierLancement';
import { arreterVoix } from './lecteurVoix';
import { useRoute } from './route';
import { leurre, lireMemoire, useMemoire, verrouiller } from './store';
import { Verrou } from './Verrou';

export function App() {
  const { phase, etat } = useMemoire();
  useDiscretion();
  if (phase === 'chargement') return null;
  if (phase === 'verrou') return <Verrou />;
  if (phase === 'leurre') return <Leurre />;
  if (!etat.profil) return <PremierLancement />;
  return <Ecrans />;
}

function Ecrans() {
  const { chemin } = useRoute();
  // Après le rendu d’une nouvelle page : en haut, ou à la position retrouvée au retour arrière.
  useDefilement();
  const [racine, sous] = chemin;
  // Une fiche par adresse : passer d’une fiche à l’autre referme l’éditeur de schéma au lieu de le garder ouvert.
  if (racine === 'fiche') return <Fiche key={chemin.join('/')} />;
  if (racine === 'editer') return <Editer key={chemin.join('/')} />;
  if (racine === 'reglages') return <Reglages />;
  if (racine === 'histoire') return <Lecture />;
  if (racine === 'notion') return <FicheNotion />;
  if (racine === 'debrief') return <Debrief />;
  if (racine === 'jeux' && sous && JEU[sous]) { const J = JEU[sous]; return <J />; }
  const onglet = (ONGLETS as readonly string[]).includes(racine) ? racine : 'accueil';
  const E = ECRAN[onglet];
  return <Coque onglet={onglet}><E /></Coque>;
}

const JEU: Record<string, () => React.JSX.Element> = { envies: Envies, des: Des, 'action-verite': ActionVerite, bingo: Bingo, sablier: Sablier, surprise: Surprise, quiz: Quiz, bilan: Bilan };
const ONGLETS = ['accueil', 'explorer', 'roue', 'jeux', 'histoires', 'carnet'] as const;
const ECRAN: Record<string, () => React.JSX.Element> = { accueil: Accueil, explorer: Explorer, roue: Roue, jeux: Jeux, histoires: Histoires, carnet: Carnet };

/** Spec 007 : contenu flouté en arrière-plan, verrou après le délai, sortie rapide par Échap deux fois. */
function useDiscretion() {
  useEffect(() => {
    let minuteur: number | undefined;
    const surVisibilite = () => {
      const m = lireMemoire();
      if (document.visibilityState === 'hidden') {
        document.body.classList.add('cache-ecran');
        arreterVoix();
        if (m.cle) minuteur = window.setTimeout(() => void verrouiller(), m.etat.reglages.verrouDelai * 1000);
      } else {
        document.body.classList.remove('cache-ecran');
        window.clearTimeout(minuteur);
      }
    };
    let dernierEchap = 0;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const m = lireMemoire();
      if (m.phase !== 'pret' || !m.etat.reglages.sortieRapide) return;
      const t = Date.now();
      if (t - dernierEchap < 600) leurre();
      dernierEchap = t;
    };
    document.addEventListener('visibilitychange', surVisibilite);
    window.addEventListener('pagehide', () => document.body.classList.add('cache-ecran'));
    window.addEventListener('pageshow', () => document.body.classList.remove('cache-ecran'));
    window.addEventListener('keydown', surTouche);
    return () => {
      document.removeEventListener('visibilitychange', surVisibilite);
      window.removeEventListener('keydown', surTouche);
    };
  }, []);
}
