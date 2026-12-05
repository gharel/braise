// Assemble des captures en une planche : node scripts/planche.mjs <dossier> <sortie> <titre>
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
const [dossier, sortie, titre] = process.argv.slice(2);
const imgs = fs.readdirSync(dossier).filter((f) => f.endsWith('.png')).sort();
const html = `<body style="margin:0;padding:24px;background:#e5e5e5;font:600 16px system-ui;width:${4 * 410 + 24}px"><h1 style="font-size:22px;margin:0 0 16px">${titre}</h1><div style="display:grid;grid-template-columns:repeat(4,390px);gap:20px;align-items:start">${imgs.map((f) => `<figure style="margin:0"><figcaption style="margin-bottom:6px">${f.replace('.png', '').replace(/^\d+-/, '')}</figcaption><img style="width:390px;border-radius:16px;border:1px solid #ccc;max-height:1100px;object-fit:cover;object-position:top" src="data:image/png;base64,${fs.readFileSync(path.join(dossier, f)).toString('base64')}"></figure>`).join('')}</div></body>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 4 * 410 + 72, height: 900 } });
await p.setContent(html);
await p.screenshot({ path: sortie, fullPage: true });
await b.close();
