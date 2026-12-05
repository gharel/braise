import { Moon, Sun, SunMoon } from 'lucide-react';
import { useEffect, useState } from 'react';

// Thème commun aux outils de gharel.github.io (perso/design.md § 8) : système, clair, sombre.
type Choix = 'systeme' | 'light' | 'dark';
const CLE = 'skazy-outils:theme';
const lire = (): Choix => {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) ?? 'null');
    return v === 'light' || v === 'dark' ? v : 'systeme';
  } catch { return 'systeme'; }
};
const NOMS: Record<Choix, string> = { systeme: 'celui du système', light: 'clair', dark: 'sombre' };

export function appliquerTheme(c: Choix) {
  if (c === 'systeme') { delete document.documentElement.dataset.theme; localStorage.removeItem(CLE); }
  else { document.documentElement.dataset.theme = c; localStorage.setItem(CLE, JSON.stringify(c)); }
}

export function BoutonTheme() {
  const [choix, setChoix] = useState<Choix>(lire);
  useEffect(() => {
    const maj = () => { const c = lire(); setChoix(c); appliquerTheme(c); };
    window.addEventListener('storage', maj);
    window.addEventListener('pageshow', maj);
    return () => { window.removeEventListener('storage', maj); window.removeEventListener('pageshow', maj); };
  }, []);
  const suivant = () => {
    const n: Choix = choix === 'systeme' ? 'light' : choix === 'light' ? 'dark' : 'systeme';
    appliquerTheme(n);
    setChoix(n);
  };
  const I = choix === 'light' ? Sun : choix === 'dark' ? Moon : SunMoon;
  return (
    <button type="button" id="bouton-theme" className="ui-btn ui-btn--ghost ui-btn--icon" onClick={suivant} aria-label={`Thème : ${NOMS[choix]}. Changer de thème`}>
      <I size={18} aria-hidden />
    </button>
  );
}
