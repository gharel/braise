import { Delete } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toutEffacer } from '@/donnees/stockage';
import { ICONE_APPLI } from './Coque';
import { deverrouiller } from './store';

/** Spec 007 : pavé numérique ; le code se valide dès 4 chiffres, puis à 5 et 6. */
export function Verrou() {
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState(false);
  const [oubli, setOubli] = useState(false);
  const [occupe, setOccupe] = useState(false);

  // La longueur du code est connue (4 à 6) : on essaie dès qu'elle est atteinte.
  const longueur = Number(localStorage.getItem('braise:longueur')) || 0;
  const essayer = async (c: string) => {
    if (c.length < 4 || (longueur && c.length !== longueur)) return;
    setOccupe(true);
    const ok = await deverrouiller(c);
    setOccupe(false);
    if (!ok && (longueur || c.length === 6)) { setErreur(true); setCode(''); }
  };
  const taper = (ch: string) => {
    if (occupe || code.length >= 6) return;
    const n = code + ch;
    setErreur(false);
    setCode(n);
    void essayer(n);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) taper(e.key);
      else if (e.key === 'Backspace') setCode((c) => c.slice(0, -1));
      else if (e.key === 'Enter' && code.length >= 4 && code.length < 6) { setErreur(true); setCode(''); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  if (oubli) {
    return (
      <main className="verrou-plein"><div className="verrou-ecran" style={{ maxWidth: 420, margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center' }}>Code oublié</h1>
        <p className="petit attenue" style={{ textAlign: 'center' }}>Vos données sont chiffrées avec ce code : sans lui, personne ne peut les relire, pas même Braise. La seule issue est de tout effacer et de recommencer.</p>
        <button type="button" className="ui-btn ui-btn--destructive ui-btn--block" onClick={() => void toutEffacer().then(() => location.reload())}>Tout effacer</button>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--block" onClick={() => setOubli(false)}>Revenir au code</button>
      </div></main>
    );
  }

  return (
    <main className="verrou-plein">
      <div className="verrou-ecran">
        <img src={ICONE_APPLI} alt="" width={56} height={56} style={{ borderRadius: 14 }} />
        <h1 style={{ fontSize: 'var(--text-base)' }}>Code</h1>
        <p className="sr-only" aria-live="polite">{code.length} chiffres saisis</p>
        <div className={`pin${erreur ? ' pin--erreur' : ''}`} aria-hidden>
          {Array.from({ length: longueur || 6 }, (_, i) => <span key={i} className={i < code.length ? 'on' : ''} />)}
        </div>
        <p className="petit" role="status" style={{ minHeight: 20, color: 'var(--destructive)' }}>{erreur ? 'Code erroné.' : ''}</p>
        <div className="pave">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => <button key={n} type="button" onClick={() => taper(n)}>{n}</button>)}
          <button type="button" className="vide" onClick={() => setOubli(true)}>Oubli</button>
          <button type="button" onClick={() => taper('0')}>0</button>
          <button type="button" className="vide" aria-label="Effacer un chiffre" onClick={() => setCode((c) => c.slice(0, -1))}><Delete size={22} aria-hidden /></button>
        </div>
      </div>
    </main>
  );
}
