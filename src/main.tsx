import '@fontsource-variable/inter';
import './styles/socle-shadcn.css';
import './styles/app.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { demarrerMaj } from './app/maj';
import { demarrer, lireMemoire, surChangement } from './app/store';

// Une nouvelle version attend l’accord de l’utilisateur (spec 023) : jamais de rechargement au milieu d’un jeu.
if (import.meta.env.PROD) demarrerMaj({ url: `${import.meta.env.BASE_URL}sw.js` });

void demarrer();
createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Écran de lancement (index.html) : retiré en fondu dès que les données sont lues (écran du code ou accueil),
// au plus tard après 10 s.
const lancement = document.getElementById('lancement');
function retirerLancement() {
  if (!lancement?.isConnected || lancement.dataset['fin']) return;
  lancement.dataset['fin'] = '1';
  lancement.setAttribute('aria-hidden', 'true');
  lancement.classList.add('fini');
  setTimeout(() => lancement.remove(), 300);
}
const arreter = surChangement(() => {
  if (lireMemoire().phase === 'chargement') return;
  // Une image peinte d’abord, pour que l’appli soit derrière quand l’écran s’efface.
  requestAnimationFrame(retirerLancement);
  arreter();
});
setTimeout(retirerLancement, 10_000);
