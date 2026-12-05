import { POSES } from '@/contenu/poses';
import type { PoseId } from '@/contenu/types';

const COULEUR = { A: 'var(--p1)', B: 'var(--p2)' };

/** inverse : A et B échangent leurs couleurs (rôles inversés pour ce couple). */
export function Pictogramme({ pose, nom, inverse = false }: { pose: PoseId; nom?: string; inverse?: boolean }) {
  const coul = (q: 'A' | 'B') => COULEUR[inverse ? (q === 'A' ? 'B' : 'A') : q];
  return (
    <svg viewBox="0 0 160 84" preserveAspectRatio="xMidYMid meet" role={nom ? 'img' : undefined} aria-label={nom ? `Schéma : ${nom}` : undefined} aria-hidden={nom ? undefined : true}>
      {POSES[pose].map((t, i) => {
        switch (t.k) {
          case 'sol': return <line key={i} x1="14" y1={t.y ?? 76} x2="146" y2={t.y ?? 76} stroke="var(--input)" strokeWidth="2" strokeLinecap="round" />;
          case 'mur': return <line key={i} x1={t.x} y1="8" x2={t.x} y2="76" stroke="var(--input)" strokeWidth="3" />;
          case 'meuble': return <rect key={i} x={t.x} y={t.y} width={t.l} height={t.h} rx="6" fill="var(--input)" opacity=".5" />;
          case 'tete': return <circle key={i} cx={t.x} cy={t.y} r="8" fill={coul(t.qui)} />;
          case 'corps': return <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={coul(t.qui)} strokeWidth={t.ep ?? 13} strokeLinecap="round" />;
        }
      })}
    </svg>
  );
}
