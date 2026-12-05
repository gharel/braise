// Construit les icônes PNG (installables, Apple) à partir des SVG de public/ : node scripts/icones.mjs
import { chromium } from '@playwright/test';
import fs from 'node:fs';
const sorties = [
  ['public/favicon.svg', 'public/icones/braise-192.png', 192, false],
  ['public/favicon.svg', 'public/icones/braise-512.png', 512, false],
  ['public/favicon.svg', 'public/icones/braise-maskable-512.png', 512, true],
  ['public/favicon.svg', 'public/apple-touch-icon.png', 180, true],
  ['public/discret.svg', 'public/icones/discret-192.png', 192, false],
  ['public/discret.svg', 'public/icones/discret-512.png', 512, false],
  ['public/discret.svg', 'public/icones/discret-apple.png', 180, true],
];
const b = await chromium.launch();
for (const [src, out, t, plein] of sorties) {
  let svg = fs.readFileSync(src, 'utf8');
  // Plein cadre (maskable, Apple) : tuile sans coins arrondis, dessin réduit à 80 %.
  if (plein) svg = svg.replace(/<rect width="64" height="64" rx="14"/, '<rect width="64" height="64"').replace(/(<rect width="64" height="64"[^>]*\/>)/, '$1<g transform="translate(6.4 6.4) scale(.8)">').replace('</svg>', '</g></svg>');
  const p = await b.newPage({ viewport: { width: t, height: t } });
  await p.setContent(`<style>body{margin:0}svg{width:${t}px;height:${t}px;display:block}</style>${svg}`);
  await p.screenshot({ path: out, omitBackground: true });
  await p.close();
}
await b.close();
