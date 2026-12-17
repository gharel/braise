import { BookOpen, Dices, EyeOff, Feather, FerrisWheel, House, Lock, NotebookPen, SlidersHorizontal } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import { BandeauAnnulable } from './Annulable';
import { BoutonTheme } from './BoutonTheme';
import { LienPerso } from './LienPerso';
import { BandeauMaj } from './MiseAJour';
import { aUnCode, leurre, useEtat, verrouiller } from './store';

const ONGLETS = [
  { id: 'accueil', nom: 'Accueil', Icone: House, href: '#accueil' },
  { id: 'explorer', nom: 'Explorer', Icone: BookOpen, href: '#explorer/positions' },
  { id: 'roue', nom: 'Roue', Icone: FerrisWheel, href: '#roue' },
  { id: 'jeux', nom: 'Jeux', Icone: Dices, href: '#jeux' },
  { id: 'histoires', nom: 'Histoires', Icone: Feather, href: '#histoires' },
] as const;

export const ICONE_APPLI = `${import.meta.env.BASE_URL}favicon.svg`;

/** Coque des onglets : barre du haut, onglets en bas (téléphone) ou barre latérale (dès 900 px). */
export function Coque({ onglet, children }: { onglet: string; children: ReactNode }) {
  return (
    <div className="app">
      <nav className="lateral" aria-label="Navigation principale">
        <div className="lateral__marque"><img src={ICONE_APPLI} alt="" />Braise</div>
        {ONGLETS.map(({ id, nom, Icone, href }) => (
          <a key={id} className="nav-lat" href={href} aria-current={id === onglet ? 'page' : undefined}><Icone size={18} aria-hidden />{nom}</a>
        ))}
        <a className="nav-lat" href="#carnet" aria-current={onglet === 'carnet' ? 'page' : undefined}><NotebookPen size={18} aria-hidden />Carnet</a>
        <a className="nav-lat" href="#reglages"><SlidersHorizontal size={18} aria-hidden />Réglages</a>
      </nav>
      <div className="coque">
        <BarreHaut />
        <BandeauMaj />
        <main className="contenu" id="contenu">{children}</main>
        <nav className="onglets-bas" aria-label="Navigation">
          {ONGLETS.map(({ id, nom, Icone, href }) => (
            <a key={id} href={href} aria-current={id === (onglet === 'carnet' ? 'accueil' : onglet) ? 'page' : undefined}><Icone size={22} aria-hidden />{nom}</a>
          ))}
        </nav>
        <BandeauAnnulable />
      </div>
    </div>
  );
}

function BarreHaut() {
  const etat = useEtat();
  const dernier = useRef(0);
  // Sortie rapide : deux appuis rapides sur le nom de l'appli.
  const surAppui = () => {
    const t = Date.now();
    if (etat.reglages.sortieRapide && t - dernier.current < 400) leurre();
    dernier.current = t;
  };
  return (
    <header className="barre-haut">
      <button type="button" className="ligne-flex marque-tel" onClick={surAppui} style={{ border: 0, background: 'none', padding: 0, minHeight: 44 }} aria-label={etat.reglages.sortieRapide ? 'Braise. Deux appuis : écran leurre' : 'Braise'}>
        <img className="ui-appbar__icon" src={ICONE_APPLI} alt="" />
        <span className="barre-haut__titre">Braise</span>
      </button>
      <div className="barre-haut__actions">
        {etat.reglages.sortieRapide && <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Écran leurre" title="Écran leurre" onClick={leurre}><EyeOff size={18} aria-hidden /></button>}
        {aUnCode() && <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Verrouiller" onClick={() => void verrouiller()}><Lock size={18} aria-hidden /></button>}
        <BoutonTheme />
        <LienPerso />
        <a className="ui-btn ui-btn--ghost ui-btn--icon" href="#reglages" aria-label="Réglages"><SlidersHorizontal size={18} aria-hidden /></a>
      </div>
    </header>
  );
}

/** En-tête d'un écran plein (fiche, carnet, réglages) avec retour. */
export function EnteteRetour({ titre, actions }: { titre: string; actions?: ReactNode }) {
  return (
    <header className="barre-haut">
      <button type="button" className="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Retour" onClick={() => (history.length > 1 ? history.back() : (location.hash = '#accueil'))}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m15 18-6-6 6-6" /></svg>
      </button>
      <span className="barre-haut__titre">{titre}</span>
      <div className="barre-haut__actions">{actions}</div>
    </header>
  );
}

/** Mise en page d'un écran plein, sans onglets. */
export function EcranPlein({ titre, actions, voisins, children }: { titre: string; actions?: ReactNode; voisins?: ReactNode; children: ReactNode }) {
  return (
    <div className="coque" style={{ minHeight: '100dvh', height: 'auto', overflow: 'visible' }}>
      <EnteteRetour titre={titre} actions={actions} />
      {voisins}
      <main className="contenu" style={{ overflow: 'visible', maxWidth: 'var(--contenu-max, 720px)', width: '100%', margin: '0 auto', paddingBottom: 'calc(32px + env(safe-area-inset-bottom))' }}>{children}</main>
      <div className="plein"><BandeauAnnulable /></div>
    </div>
  );
}
