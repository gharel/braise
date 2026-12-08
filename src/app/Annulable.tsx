// Bandeau « Annuler » après une action faite trop vite (par exemple « Fait » par erreur), ou « Rétablir » après un abandon.
import { useEffect, useSyncExternalStore } from 'react';

interface Annonce { id: number; texte: string; annuler: () => void; libelle: string }
let courante: Annonce | null = null;
const abonnes = new Set<() => void>();
const publier = (a: Annonce | null) => { courante = a; abonnes.forEach((f) => f()); };

export function annoncerAnnulable(texte: string, annuler: () => void, libelle = 'Annuler'): void {
  publier({ id: Date.now(), texte, annuler, libelle });
}

export function BandeauAnnulable() {
  const a = useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => courante);
  useEffect(() => {
    if (!a) return;
    const t = window.setTimeout(() => { if (courante?.id === a.id) publier(null); }, 8000);
    return () => window.clearTimeout(t);
  }, [a]);
  if (!a) return null;
  return (
    <div className="bandeau-annulable" role="status">
      <span>{a.texte}</span>
      <button type="button" className="ui-btn ui-btn--sm ui-btn--outline" onClick={() => { a.annuler(); publier(null); }}>{a.libelle}</button>
    </div>
  );
}
