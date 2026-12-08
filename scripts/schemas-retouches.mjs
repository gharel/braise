// Schémas retouchés (spec 017) : liste ce que contient un export des Réglages et écrit, pour chaque dessin, la
// référence PNG de 1024 px (A en orange, B en bleu, fond blanc) à donner à l’IA locale. Le report dans l’appli se fait
// par node scripts/appliquer-schemas.mjs (spec 022).
// node scripts/schemas-retouches.mjs <braise-schemas-AAAA-MM-JJ.json> [dossier]  → <pose>.png (par défaut dans captures/schemas)
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const racine = resolve(import.meta.dirname, '..');
const source = process.argv[2];
if (!source) {
  console.error('Usage : node scripts/schemas-retouches.mjs <fichier exporté> [dossier]');
  process.exit(1);
}
const sortie = resolve(process.argv[3] ?? join(racine, 'captures', 'schemas'));
mkdirSync(sortie, { recursive: true });

// Le fichier est relu par le même code que l’import de l’appli, puis chaque schéma est converti en traits.
const entree = join(racine, 'src', '_schemas.ts');
writeFileSync(entree, `import { readFileSync } from 'node:fs';
import { POSES, cheminNez } from './contenu/poses';
import { lireFichierSchemas } from './domaine/retouches';
import { horsLimites, versTraits } from './domaine/schema';
const f = JSON.parse(readFileSync(${JSON.stringify(resolve(source))}, 'utf8'));
const lus = lireFichierSchemas(JSON.stringify(f), Object.keys(POSES));
const noms = Object.fromEntries(f.schemas.map((s: { pose: string; noms: string[] }) => [s.pose, s.noms]));
console.log(JSON.stringify(Object.entries(lus).map(([pose, r]) => ({
  pose, noms: noms[pose] ?? [], vue: r.schema.vue, objets: r.schema.objets.length,
  hors: (['A', 'B'] as const).flatMap((q) => horsLimites(r.schema.personnes[q], r.schema.vue).map((h) => q + ' ' + h.j + ' ' + h.angle + '°')),
  traits: versTraits(r.schema).map((t) => (t.k === 'nez' ? { ...t, d: cheminNez(t) } : t)),
}))));
`);
let d;
try {
  d = JSON.parse(execSync(`npx --yes esbuild "${entree}" --bundle --platform=node --log-level=error | node`, { cwd: racine, encoding: 'utf8', maxBuffer: 1 << 26 }));
} finally {
  rmSync(entree, { force: true });
}

// Même rendu que src/app/Pictogramme.tsx, en couleurs franches pour l’IA ; les membres éloignés plus clairs.
const SOL = 120;
const DECOR = '#9ca3af';
const col = { A: '#f97316', B: '#2563eb' };
const loin = { A: '#fdba74', B: '#93c5fd' };
const c = (t) => (t.loin ? loin : col)[t.qui];
const marches = (t) => { let p = `M${t.x} ${SOL}`; for (let i = 1; i <= t.n; i++) p += `V${SOL - i * t.h}H${t.x + i * t.l}`; return `${p}V${SOL}Z`; };
const trait = (t) => {
  // Meuble tourné dans l’éditeur : rotation autour de son centre.
  if (t.r && ['meuble', 'lit', 'coussin', 'accoudoir', 'miroir'].includes(t.k)) return `<g transform="rotate(${t.r} ${t.x + t.l / 2} ${t.y + t.h / 2})">${trait({ ...t, r: 0 })}</g>`;
  switch (t.k) {
    case 'sol': return `<line x1="6" y1="${t.y ?? SOL}" x2="122" y2="${t.y ?? SOL}" stroke="${DECOR}" stroke-width="2" stroke-linecap="round"/>`;
    case 'mur': return `<line x1="${t.x}" y1="4" x2="${t.x}" y2="${SOL}" stroke="${DECOR}" stroke-width="3"/>`;
    case 'meuble': return `<rect x="${t.x}" y="${t.y}" width="${t.l}" height="${t.h}" rx="5" fill="${DECOR}" opacity=".5"/>`;
    case 'lit': return `<rect x="${t.x}" y="${t.y}" width="${t.l}" height="${t.h}" rx="8" fill="${DECOR}" opacity=".14"/>`;
    case 'coussin': return `<rect x="${t.x}" y="${t.y}" width="${t.l}" height="${t.h}" rx="${Math.min(t.l, t.h) / 2}" fill="${DECOR}" opacity=".5"/>`;
    case 'accoudoir': return `<rect x="${t.x}" y="${t.y}" width="${t.l}" height="${t.h}" rx="5" fill="${DECOR}" opacity=".28"/>`;
    case 'table': return `<g fill="${DECOR}" opacity=".5"><rect x="${t.x}" y="${t.y}" width="${t.l}" height="5" rx="2"/><rect x="${t.x + 4}" y="${t.y + 5}" width="4" height="${SOL - t.y - 5}"/><rect x="${t.x + t.l - 8}" y="${t.y + 5}" width="4" height="${SOL - t.y - 5}"/></g>`;
    case 'marche': return `<path d="${marches(t)}" fill="${DECOR}" opacity=".5"/>`;
    case 'baignoire': return `<rect x="${t.x}" y="${SOL - t.h}" width="${t.l}" height="${t.h}" rx="5" fill="${DECOR}" opacity=".5"/><line x1="${t.x - 2}" y1="${SOL - t.h}" x2="${t.x + t.l + 2}" y2="${SOL - t.h}" stroke="${DECOR}" stroke-width="3" stroke-linecap="round"/>`;
    case 'douche': return `<g stroke="${DECOR}" stroke-linecap="round"><path d="M${t.x} ${t.y}H${t.x + 11}" stroke-width="2.5" fill="none"/><line x1="${t.x + 8}" y1="${t.y + 3}" x2="${t.x + 17}" y2="${t.y + 3}" stroke-width="4"/><path d="M${t.x + 9} ${t.y + 8}v20M${t.x + 12.5} ${t.y + 8}v20M${t.x + 16} ${t.y + 8}v20" stroke-width="1.6" stroke-dasharray="3 4"/></g>`;
    case 'miroir': return `<g stroke="${DECOR}"><rect x="${t.x}" y="${t.y}" width="${t.l}" height="${t.h}" rx="2" fill="${DECOR}" fill-opacity=".15" stroke-width="2.5"/></g>`;
    case 'trace': return `<line x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" stroke="${col[t.qui]}" stroke-width="2.6" stroke-dasharray="0.1 5" stroke-linecap="round"/>`;
    case 'habit': return `<line x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" stroke="${DECOR}" stroke-opacity=".7" stroke-width="${t.ep ?? 8}" stroke-linecap="round"/>`;
    case 'tete': return `<circle cx="${t.x}" cy="${t.y}" r="7" fill="${col[t.qui]}"/>`;
    case 'nez': return `<path d="${t.d}" fill="${col[t.qui]}" stroke="${col[t.qui]}" stroke-width="1.2" stroke-linejoin="round"/>`;
    case 'corps': return `<line x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" stroke="${c(t)}" stroke-width="${t.ep ?? 12}" stroke-linecap="round"/>`;
    case 'main': return `<circle cx="${t.x}" cy="${t.y}" r="4.2" fill="${c(t)}"/>`;
    case 'pied': return `<line x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" stroke="${c(t)}" stroke-width="5.5" stroke-linecap="round"/>`;
    default: return '';
  }
};

if (!d.length) {
  console.log('Aucun schéma lisible dans ce fichier.');
  process.exit(0);
}
// Tests et vérifications muets (règle de l’utilisateur).
const b = await chromium.launch({ args: ['--mute-audio'] });
const page = await b.newPage({ viewport: { width: 1024, height: 1024 } });
for (const s of d) {
  await page.setContent(`<body style="margin:0;background:#fff"><svg viewBox="0 0 128 128" width="1024" height="1024">${s.traits.map(trait).join('')}</svg></body>`);
  const png = join(sortie, `${s.pose}.png`);
  await page.screenshot({ path: png });
  console.log(`${s.pose} (${s.noms.join(', ') || 'sans position'}) : vue ${s.vue}, ${s.objets} équipement${s.objets > 1 ? 's' : ''}${s.hors.length ? `, au-delà de l’amplitude : ${s.hors.join(', ')}` : ''}\n  → ${png}`);
}
await b.close();
console.log(`\n${d.length} référence${d.length > 1 ? 's' : ''} dans ${sortie}. Pour les reporter dans l’appli : node scripts/appliquer-schemas.mjs <fichier>, puis node scripts/planche-poses.mjs pour relire.`);
