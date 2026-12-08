// Reporte dans l’appli les schémas retouchés exportés depuis les Réglages (spec 022) : ils vont dans
// src/contenu/schemas-retouches.json et prennent le pas sur le dessin construit par src/contenu/poses.ts.
// node scripts/appliquer-schemas.mjs <braise-schemas-AAAA-MM-JJ.json> [pose1,pose2,…]
// node scripts/appliquer-schemas.mjs --retirer pose1,pose2   → le dessin de poses.ts revient
import { execSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const racine = resolve(import.meta.dirname, '..');
const cible = join(racine, 'src', 'contenu', 'schemas-retouches.json');
const [a, b] = process.argv.slice(2);
if (!a || (a === '--retirer' && !b)) {
  console.error('Usage : node scripts/appliquer-schemas.mjs <fichier exporté> [pose1,pose2,…]\n        node scripts/appliquer-schemas.mjs --retirer pose1,pose2');
  process.exit(1);
}
const liste = (x) => (x ? x.split(',').map((p) => p.trim()).filter(Boolean) : undefined);
const retrait = a === '--retirer';

// Même code que l’appli (src/domaine/report.ts), regroupé par esbuild puis lancé par node.
const entree = join(racine, 'src', '_report.ts');
writeFileSync(entree, `import { readFileSync } from 'node:fs';
import { reporter, retirer } from './domaine/report';
const actuels = JSON.parse(readFileSync(${JSON.stringify(cible)}, 'utf8'));
${retrait
  ? `console.log(JSON.stringify(retirer(actuels, ${JSON.stringify(liste(b))})));`
  : `console.log(JSON.stringify(reporter(readFileSync(${JSON.stringify(resolve(a))}, 'utf8'), actuels, ${JSON.stringify(liste(b) ?? null)} ?? undefined)));`}
`);
let r;
try {
  r = JSON.parse(execSync(`npx --yes esbuild "${entree}" --bundle --platform=node --log-level=error | node`, { cwd: racine, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] }));
} catch (e) {
  console.error(String(e.stderr || e.message).includes('fichier') ? 'Ce fichier n’est pas un export de schémas retouchés de Braise.' : String(e.stderr || e.message));
  process.exit(1);
} finally {
  rmSync(entree, { force: true });
}

const avant = readFileSync(cible, 'utf8');
// Une pose par ligne : un report se lit d’un coup d’œil dans le diff.
const lignes = Object.entries(r.reportes).map(([p, v]) => `  ${JSON.stringify(p)}: ${JSON.stringify(v)}`);
const apres = lignes.length ? `{\n${lignes.join(',\n')}\n}\n` : '{}\n';
if (apres !== avant) writeFileSync(cible, apres);

if (retrait) {
  console.log(r.retirees.length ? `Retirées : ${r.retirees.join(', ')} (dessin de poses.ts rétabli).` : 'Aucune de ces poses n’était reportée.');
} else {
  if (!r.lignes.length) console.log('Aucun schéma lisible à reporter dans ce fichier.');
  const mot = { nouvelle: 'reporté', remplacee: 'remplace le schéma reporté', identique: 'identique au dessin de l’appli, rien à faire' };
  for (const l of r.lignes) {
    console.log(`${l.pose} : ${mot[l.etat]}`);
    // Le cadre et les amplitudes sont vérifiés par npm test (report.test.ts) : à corriger avant de publier.
    for (const s of l.signalements) console.log(`  à vérifier : ${s}${/^(hors du cadre|amplitude)/.test(s) ? ' (npm test échouera)' : ''}`);
  }
}
const n = Object.keys(r.reportes).length;
console.log(`\n${n} schéma${n > 1 ? 's' : ''} reporté${n > 1 ? 's' : ''} dans src/contenu/schemas-retouches.json.`);
if (apres !== avant) console.log('Contrôles : npm test, puis node scripts/planche-poses.mjs pour relire.');
