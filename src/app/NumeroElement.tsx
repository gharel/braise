import { useEtat } from './store';

const LIBELLES: Record<string, string> = { position: 'Position', piece: 'Pièce', lieu: 'Lieu', notion: 'Notion', histoire: 'Histoire' };

/**
 * Numéro d’identification d’un élément pour un retour rapide : « Position n° 37 · missionnaire ».
 * Le numéro (champ num des données, stable) passe en premier, l’identifiant reste à côté ; en mode discret, le numéro seul
 * (l’identifiant en clair révèle le contenu).
 */
export function NumeroElement({ type, num, id }: { type: string; num: number; id: string }) {
  const discret = useEtat().reglages.discret;
  return (
    <p className="tres-petit attenue numero-element" style={{ userSelect: 'all' }}>
      <span className="chiffres">{LIBELLES[type] ?? type} n° {num}</span>
      {!discret && <span> · {id}</span>}
    </p>
  );
}
