import { POSES, type Trait } from '@/contenu/poses';
import type { PoseId } from '@/contenu/types';

const COULEUR = { A: 'var(--p1)', B: 'var(--p2)' };
const DECOR = 'var(--input)';
const SOL = 76;

/** Profil d’un escalier de n marches qui monte vers la droite. */
function marches(t: Extract<Trait, { k: 'marche' }>): string {
  let d = `M${t.x} ${SOL}`;
  for (let i = 1; i <= t.n; i++) d += `V${SOL - i * t.h}H${t.x + i * t.l}`;
  return `${d}V${SOL}Z`;
}

/** inverse : A et B échangent leurs couleurs (rôles inversés pour ce couple). */
export function Pictogramme({ pose, nom, inverse = false }: { pose: PoseId; nom?: string; inverse?: boolean }) {
  const coul = (q: 'A' | 'B') => COULEUR[inverse ? (q === 'A' ? 'B' : 'A') : q];
  return (
    <svg viewBox="0 0 160 84" preserveAspectRatio="xMidYMid meet" role={nom ? 'img' : undefined} aria-label={nom ? `Schéma : ${nom}` : undefined} aria-hidden={nom ? undefined : true}>
      {POSES[pose].map((t, i) => {
        switch (t.k) {
          case 'sol': return <line key={i} x1="14" y1={t.y ?? SOL} x2="146" y2={t.y ?? SOL} stroke={DECOR} strokeWidth="2" strokeLinecap="round" />;
          case 'mur': return <line key={i} x1={t.x} y1="8" x2={t.x} y2={SOL} stroke={DECOR} strokeWidth="3" />;
          case 'meuble': return <rect key={i} x={t.x} y={t.y} width={t.l} height={t.h} rx="6" fill={DECOR} opacity=".5" />;
          case 'lit': return <rect key={i} x={t.x} y={t.y} width={t.l} height={t.h} rx="8" fill={DECOR} opacity=".14" />;
          case 'coussin': return <rect key={i} x={t.x} y={t.y} width={t.l} height={t.h} rx={Math.min(t.l, t.h) / 2} fill={DECOR} opacity=".5" />;
          case 'accoudoir': return <rect key={i} x={t.x} y={t.y} width={t.l} height={t.h} rx="6" fill={DECOR} opacity=".28" />;
          case 'table': return (
            <g key={i} fill={DECOR} opacity=".5">
              <rect x={t.x} y={t.y} width={t.l} height="5" rx="2" />
              <rect x={t.x + 4} y={t.y + 5} width="4" height={SOL - t.y - 5} />
              <rect x={t.x + t.l - 8} y={t.y + 5} width="4" height={SOL - t.y - 5} />
            </g>
          );
          case 'marche': return <path key={i} d={marches(t)} fill={DECOR} opacity=".5" />;
          case 'baignoire': return (
            <g key={i}>
              <rect x={t.x} y={SOL - t.h} width={t.l} height={t.h} rx="5" fill={DECOR} opacity=".5" />
              <line x1={t.x - 2} y1={SOL - t.h} x2={t.x + t.l + 2} y2={SOL - t.h} stroke={DECOR} strokeWidth="3" strokeLinecap="round" />
            </g>
          );
          case 'douche': return (
            <g key={i} stroke={DECOR} strokeLinecap="round">
              <path d={`M${t.x} ${t.y}H${t.x + 11}`} strokeWidth="2.5" fill="none" />
              <line x1={t.x + 8} y1={t.y + 3} x2={t.x + 17} y2={t.y + 3} strokeWidth="4" />
              <path d={`M${t.x + 9} ${t.y + 8}v14M${t.x + 12.5} ${t.y + 8}v14M${t.x + 16} ${t.y + 8}v14`} strokeWidth="1.6" strokeDasharray="3 4" />
            </g>
          );
          case 'miroir': return (
            <g key={i} stroke={DECOR}>
              <rect x={t.x} y={t.y} width={t.l} height={t.h} rx="2" fill={DECOR} fillOpacity=".15" strokeWidth="2.5" />
              <path d={`M${t.x + 4} ${t.y + 24}L${t.x + t.l - 4} ${t.y + 14}M${t.x + 4} ${t.y + 34}L${t.x + t.l - 4} ${t.y + 24}`} strokeWidth="1.6" strokeLinecap="round" />
            </g>
          );
          case 'trace': return <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={coul(t.qui)} strokeWidth="2.6" strokeDasharray="0.1 5" strokeLinecap="round" />;
          case 'habit': return <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="var(--background)" strokeOpacity=".5" strokeWidth={t.ep ?? 6} strokeLinecap="round" />;
          case 'tete': return <circle key={i} cx={t.x} cy={t.y} r="8" fill={coul(t.qui)} />;
          case 'corps': return <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={coul(t.qui)} strokeWidth={t.ep ?? 13} strokeLinecap="round" />;
        }
      })}
    </svg>
  );
}
