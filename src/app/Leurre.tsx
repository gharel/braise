import { useRef, useState } from 'react';
import { quitterLeurre } from './store';

// Sortie rapide (spec 007) : une liste de courses banale. Deux appuis sur le titre ramènent à Braise (par le code s'il existe).
const CLE = 'braise:courses';

export function Leurre() {
  const [texte, setTexte] = useState(() => localStorage.getItem(CLE) ?? 'Pain\nLait\nPommes\nCafé\nLessive');
  const dernier = useRef(0);
  const appui = () => {
    const t = Date.now();
    if (t - dernier.current < 400) void quitterLeurre();
    dernier.current = t;
  };
  return (
    <main className="leurre">
      <h1 onClick={appui} style={{ userSelect: 'none' }}>Courses</h1>
      <textarea className="ui-textarea" aria-label="Liste de courses" value={texte} onChange={(e) => { setTexte(e.target.value); localStorage.setItem(CLE, e.target.value); }} />
    </main>
  );
}
