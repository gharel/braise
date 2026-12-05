import { useEffect } from 'react';
import { Accueil } from '@/ecrans/Accueil';
import { Carnet } from '@/ecrans/Carnet';
import { Explorer } from '@/ecrans/Explorer';
import { Fiche } from '@/ecrans/Fiche';
import { Reglages } from '@/ecrans/Reglages';
import { Roue } from '@/ecrans/Roue';
import { Coque } from './Coque';
import { Leurre } from './Leurre';
import { PremierLancement } from './PremierLancement';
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
  const [racine] = chemin;
  if (racine === 'fiche') return <Fiche />;
  if (racine === 'reglages') return <Reglages />;
  const onglet = racine === 'explorer' || racine === 'roue' || racine === 'carnet' ? racine : 'accueil';
  return (
    <Coque onglet={onglet}>
      {onglet === 'explorer' ? <Explorer /> : onglet === 'roue' ? <Roue /> : onglet === 'carnet' ? <Carnet /> : <Accueil />}
    </Coque>
  );
}

/** Spec 007 : contenu flouté en arrière-plan, verrou après le délai, sortie rapide par Échap deux fois. */
function useDiscretion() {
  useEffect(() => {
    let minuteur: number | undefined;
    const surVisibilite = () => {
      const m = lireMemoire();
      if (document.visibilityState === 'hidden') {
        document.body.classList.add('cache-ecran');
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
