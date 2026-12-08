import type { ReactNode } from 'react';
import { useEtat } from '@/app/store';
import { cheminNez, type Trait } from '@/contenu/poses';
import type { PoseId } from '@/contenu/types';
import { traitsPose, versTraits } from '@/domaine/schema';

// Repère carré 128 × 128, sol à y = 120 (spec 014) ; même rendu que scripts/planche-poses.mjs.
const COULEUR = { A: 'var(--p1)', B: 'var(--p2)' };
/** Membres du côté éloigné (spec 015) : la couleur du partenaire mêlée au fond de la vignette, plus claire en clair, plus sourde en sombre. */
const LOIN = { A: 'color-mix(in oklab, var(--p1) 55%, var(--muted))', B: 'color-mix(in oklab, var(--p2) 55%, var(--muted))' };
const DECOR = 'var(--input)';
const SOL = 120;

/** Profil d’un escalier de n marches qui monte vers la droite. */
function marches(t: Extract<Trait, { k: 'marche' }>): string {
  let d = `M${t.x} ${SOL}`;
  for (let i = 1; i <= t.n; i++) d += `V${SOL - i * t.h}H${t.x + i * t.l}`;
  return `${d}V${SOL}Z`;
}

/** inverse : A et B échangent leurs couleurs (rôles inversés pour ce couple). Un schéma retouché (spec 017) remplace le dessin de base (schéma reporté, spec 022, ou dessin de poses.ts). */
export function Pictogramme({ pose, nom, inverse = false }: { pose: PoseId; nom?: string; inverse?: boolean }) {
  const r = useEtat().perso.schemas[pose];
  return <Dessin traits={r ? versTraits(r.schema) : traitsPose(pose)} nom={nom} inverse={inverse} />;
}

export function traitSvg(t: Trait, i: number, coul: (q: 'A' | 'B', loin?: boolean) => string): ReactNode {
  // Meuble tourné dans l’éditeur (spec 017) : rotation autour de son centre.
  if ('r' in t && t.r) return <g key={i} transform={`rotate(${t.r} ${t.x + t.l / 2} ${t.y + t.h / 2})`}>{traitSvg({ ...t, r: 0 }, i, coul)}</g>;
  switch (t.k) {
    case 'sol': return <line key={i} x1="6" y1={t.y ?? SOL} x2="122" y2={t.y ?? SOL} stroke={DECOR} strokeWidth="2" strokeLinecap="round" />;
    case 'mur': return <line key={i} x1={t.x} y1="4" x2={t.x} y2={SOL} stroke={DECOR} strokeWidth="3" />;
    case 'meuble': return <rect key={i} x={t.x} y={t.y} width={t.l} height={t.h} rx="5" fill={DECOR} opacity=".5" />;
    case 'lit': return <rect key={i} x={t.x} y={t.y} width={t.l} height={t.h} rx="8" fill={DECOR} opacity=".14" />;
    case 'coussin': return <rect key={i} x={t.x} y={t.y} width={t.l} height={t.h} rx={Math.min(t.l, t.h) / 2} fill={DECOR} opacity=".5" />;
    case 'accoudoir': return <rect key={i} x={t.x} y={t.y} width={t.l} height={t.h} rx="5" fill={DECOR} opacity=".28" />;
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
        <path d={`M${t.x + 9} ${t.y + 8}v20M${t.x + 12.5} ${t.y + 8}v20M${t.x + 16} ${t.y + 8}v20`} strokeWidth="1.6" strokeDasharray="3 4" />
      </g>
    );
    case 'miroir': return (
      <g key={i} stroke={DECOR}>
        <rect x={t.x} y={t.y} width={t.l} height={t.h} rx="2" fill={DECOR} fillOpacity=".15" strokeWidth="2.5" />
        <path d={`M${t.x + 3} ${t.y + 30}L${t.x + t.l - 3} ${t.y + 20}M${t.x + 3} ${t.y + 42}L${t.x + t.l - 3} ${t.y + 32}`} strokeWidth="1.6" strokeLinecap="round" />
      </g>
    );
    case 'trace': return <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={coul(t.qui)} strokeWidth="2.6" strokeDasharray="0.1 5" strokeLinecap="round" />;
    case 'habit': return <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={DECOR} strokeOpacity=".7" strokeWidth={t.ep ?? 8} strokeLinecap="round" />;
    case 'tete': return <circle key={i} cx={t.x} cy={t.y} r="7" fill={coul(t.qui)} />;
    case 'nez': return <path key={i} d={cheminNez(t)} fill={coul(t.qui)} stroke={coul(t.qui)} strokeWidth="1.2" strokeLinejoin="round" />;
    case 'corps': return <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={coul(t.qui, t.loin)} strokeWidth={t.ep ?? 12} strokeLinecap="round" />;
    case 'main': return <circle key={i} cx={t.x} cy={t.y} r="4.2" fill={coul(t.qui, t.loin)} />;
    case 'pied': return <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={coul(t.qui, t.loin)} strokeWidth="5.5" strokeLinecap="round" />;
  }
}

export const couleurs = (inverse: boolean) => (q: 'A' | 'B', loin?: boolean) => (loin ? LOIN : COULEUR)[inverse ? (q === 'A' ? 'B' : 'A') : q];

/** Dessin d’une liste de traits (repère 128 × 128). */
export function Dessin({ traits, nom, inverse = false }: { traits: Trait[]; nom?: string; inverse?: boolean }) {
  const coul = couleurs(inverse);
  return (
    <svg viewBox="0 0 128 128" preserveAspectRatio="xMidYMid meet" role={nom ? 'img' : undefined} aria-label={nom ? `Schéma : ${nom}` : undefined} aria-hidden={nom ? undefined : true}>
      {traits.map((t, i) => traitSvg(t, i, coul))}
    </svg>
  );
}
