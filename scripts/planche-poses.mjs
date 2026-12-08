// Planche de relecture des schémas (specs 010 et 014) : chaque dessin, en grand puis à la taille d'une vignette (clair et sombre),
// avec la position qui l'utilise et le début de son texte « Comment faire ».
// node scripts/planche-poses.mjs [dossier]  → planche-poses-1.png, -2.png… (par défaut dans captures/poses)
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const racine = resolve(import.meta.dirname, '..');
const sortie = resolve(process.argv[2] ?? join(racine, 'captures', 'poses'));
mkdirSync(sortie, { recursive: true });
for (const f of readdirSync(sortie)) if (/^planche-poses-\d+\.png$/.test(f)) rmSync(join(sortie, f));

const entree = join(racine, 'src', '_planche.ts');
writeFileSync(entree, `import { POSITIONS } from './contenu/positions';
import { POSES, cheminNez } from './contenu/poses';
import { traitsPose } from './domaine/schema';
// Dessin de base de chaque pose : schéma reporté (spec 022) ou dessin construit.
const poses = Object.fromEntries(Object.keys(POSES).map((k) => [k, traitsPose(k as keyof typeof POSES)]).map(([k, v]) => [k, v.map((t) => (t.k === 'nez' ? { ...t, d: cheminNez(t) } : t))]));
console.log(JSON.stringify({ positions: POSITIONS.map((p) => ({ nom: p.nom, pose: p.pose, femme: p.femme, comment: p.comment })), poses }));
`);
let d;
try {
  d = JSON.parse(execSync(`npx --yes esbuild "${entree}" --bundle --platform=node --log-level=error | node`, { cwd: racine, encoding: 'utf8', maxBuffer: 1 << 26 }));
} finally { rmSync(entree, { force: true }); }

// Même rendu que src/app/Pictogramme.tsx (repère carré 128 × 128, sol à y = 120), couleurs par variables CSS (définies plus bas, clair et sombre).
const SOL = 120;
const DECOR = 'var(--input)';
const col = { A: 'var(--p1)', B: 'var(--p2)' };
// Membres du côté éloigné (spec 015) : même mélange que Pictogramme.tsx.
const loin = { A: 'color-mix(in oklab, var(--p1) 55%, var(--muted))', B: 'color-mix(in oklab, var(--p2) 55%, var(--muted))' };
const c = (t) => (t.loin ? loin : col)[t.qui];
const marches = (t) => { let p = `M${t.x} ${SOL}`; for (let i = 1; i <= t.n; i++) p += `V${SOL - i * t.h}H${t.x + i * t.l}`; return `${p}V${SOL}Z`; };
const svg = (pose, w) => `<svg viewBox="0 0 128 128" width="${w}" height="${w}">` + d.poses[pose].map((t) => {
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
    case 'miroir': return `<g stroke="${DECOR}"><rect x="${t.x}" y="${t.y}" width="${t.l}" height="${t.h}" rx="2" fill="${DECOR}" fill-opacity=".15" stroke-width="2.5"/><path d="M${t.x + 3} ${t.y + 30}L${t.x + t.l - 3} ${t.y + 20}M${t.x + 3} ${t.y + 42}L${t.x + t.l - 3} ${t.y + 32}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    case 'trace': return `<line x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" stroke="${col[t.qui]}" stroke-width="2.6" stroke-dasharray="0.1 5" stroke-linecap="round"/>`;
    case 'habit': return `<line x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" stroke="${DECOR}" stroke-opacity=".7" stroke-width="${t.ep ?? 8}" stroke-linecap="round"/>`;
    case 'tete': return `<circle cx="${t.x}" cy="${t.y}" r="7" fill="${col[t.qui]}"/>`;
    case 'nez': return `<path d="${t.d}" fill="${col[t.qui]}" stroke="${col[t.qui]}" stroke-width="1.2" stroke-linejoin="round"/>`;
    case 'corps': return `<line x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" stroke="${c(t)}" stroke-width="${t.ep ?? 12}" stroke-linecap="round"/>`;
    case 'main': return `<circle cx="${t.x}" cy="${t.y}" r="4.2" fill="${c(t)}"/>`;
    case 'pied': return `<line x1="${t.x1}" y1="${t.y1}" x2="${t.x2}" y2="${t.y2}" stroke="${c(t)}" stroke-width="5.5" stroke-linecap="round"/>`;
    default: return '';
  }
}).join('') + '</svg>';

const parPose = {};
d.positions.forEach((p) => (parPose[p.pose] ??= []).push(p));
const partages = Object.values(parPose).filter((v) => v.length > 1).length;
const orphelins = Object.keys(d.poses).filter((k) => !parPose[k]);
let h = `<html><head><meta charset="utf-8"><style>
body { font: 12px/1.35 sans-serif; margin: 8px; background: #fff; color: #222; }
.clair { --p1: oklch(0.5 0.14 22); --p2: oklch(0.5 0.1 230); --input: oklch(0.64 0 0); --background: oklch(1 0 0); --muted: oklch(0.97 0 0); background: var(--muted); }
.sombre { --p1: oklch(0.8 0.1 22); --p2: oklch(0.78 0.1 230); --input: oklch(0.52 0 0); --background: oklch(0.145 0 0); --muted: oklch(0.269 0 0); background: var(--muted); }
.grille { display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; }
.case { display: flex; gap: 10px; border-bottom: 1px solid #ddd; padding: 6px 0; }
.dessins { flex: none; display: flex; flex-direction: column; gap: 4px; }
.dessins svg { display: block; border-radius: 6px; }
.petits { display: flex; gap: 6px; }
</style></head><body><p>A orange, B bleu, membres éloignés plus clairs. ${Object.keys(d.poses).length} dessins, ${d.positions.length} positions. Partagés : ${partages}. Sans position : ${orphelins.join(', ') || 'aucun'}.</p><div class="grille">`;
for (const [k, v] of Object.entries(parPose)) {
  h += `<div class="case"><div class="dessins"><div class="clair" style="border-radius:6px">${svg(k, 230)}</div><div class="petits"><div class="clair" style="border-radius:6px">${svg(k, 118)}</div><div class="sombre" style="border-radius:6px">${svg(k, 118)}</div></div></div>`
    + `<div><b>${k}</b><br>${v.map((p) => `<b>${p.nom}</b> (femme ${p.femme ?? '-'}) : ${p.comment.slice(0, 420)}`).join('<br>')}</div></div>`;
}
const fichier = join(sortie, 'planche.html');
writeFileSync(fichier, h + '</div></body></html>');

const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1400, height: 900 } });
await page.goto('file:///' + fichier.replaceAll('\\', '/'));
const H = await page.evaluate(() => document.body.scrollHeight);
// Coupe les pages entre deux rangées de cases, jamais au milieu d'un dessin.
const hauts = await page.evaluate(() => [...new Set([...document.querySelectorAll('.case')].map((e) => Math.floor(e.getBoundingClientRect().top + scrollY)))]);
for (let debut = 0, i = 1; debut < H; i++) {
  let fin = Math.min(H, debut + 1800);
  const coupes = hauts.filter((y) => y > debut + 100 && y <= fin);
  if (fin < H && coupes.length) fin = Math.max(...coupes);
  await page.screenshot({ path: join(sortie, `planche-poses-${i}.png`), clip: { x: 0, y: debut, width: 1400, height: fin - debut }, fullPage: true });
  debut = fin;
}
await b.close();
console.log(`${Object.keys(parPose).length} dessins pour ${d.positions.length} positions → ${sortie}`);
