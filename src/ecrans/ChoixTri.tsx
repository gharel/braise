import { remplacerParams } from '@/app/route';
import { lireTri, TRIS, type Tri } from '@/domaine/tri';

/** Choix du tri d’une liste d’Explorer : gardé dans l’adresse avec les filtres (`?tri=num`). */
export function ChoixTri({ chemin, params }: { chemin: string; params: URLSearchParams }) {
  const tri = lireTri(params.get('tri'));
  const choisir = (v: Tri) => {
    const n = new URLSearchParams(params);
    if (v) n.set('tri', v); else n.delete('tri');
    remplacerParams(chemin, n);
  };
  return (
    <div className="puces choix-tri" role="group" aria-label="Trier la liste">
      <span className="petit attenue" aria-hidden>Trier</span>
      {TRIS.map((t) => <button key={t.id} type="button" className="puce" aria-pressed={tri === t.id} onClick={() => choisir(t.id)}>{t.nom}</button>)}
    </div>
  );
}
