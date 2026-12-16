import { Download, Upload } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { basculerStatut } from '@/app/actions';
import { EcranPlein } from '@/app/Coque';
import { RechercheMaj } from '@/app/MiseAJour';
import { aUnCode, modifier, poserCode, remplacer, useEtat } from '@/app/store';
import { nomDe } from '@/contenu';
import { NOMS_CHALEUR, THEMES, type Chaleur, type Theme } from '@/contenu/types';
import type { Reglages as R, TypeElement } from '@/domaine/etat';
import { POSES } from '@/contenu/poses';
import { fichierSchemas, lireFichierSchemas } from '@/domaine/retouches';
import { exporter, fusionner, importer, toutEffacer } from '@/donnees/stockage';

declare const __VERSION__: string;

function Section({ titre, children }: { titre: string; children: ReactNode }) {
  const id = `r-${titre.replace(/\W/g, '')}`;
  return <section className="carte" aria-labelledby={id} style={{ gap: 12 }}><h2 id={id} className="carte__titre">{titre}</h2>{children}</section>;
}

function Interrupteur({ libelle, aide, valeur, onChange }: { libelle: string; aide?: string; valeur: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="reglage" style={{ borderBottom: 0, padding: 0 }}>
      <div>{libelle}{aide && <><br /><span className="tres-petit attenue">{aide}</span></>}</div>
      <input type="checkbox" role="switch" className="ui-switch" checked={valeur} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export function Reglages() {
  const etat = useEtat();
  const p = etat.profil!;
  const reg = etat.reglages;
  const [msg, setMsg] = useState('');
  const majReglages = (r: Partial<R>) => modifier((e) => ({ ...e, reglages: { ...e.reglages, ...r } }));
  const majProfil = (x: Partial<typeof p>) => modifier((e) => ({ ...e, profil: { ...e.profil!, ...x } }));
  const basculerTheme = (t: Theme) => majProfil({ themesEcartes: p.themesEcartes.includes(t) ? p.themesEcartes.filter((x) => x !== t) : [...p.themesEcartes, t] });
  const masques = Object.entries(etat.statuts).filter(([, s]) => s === 'non').map(([k]) => { const [type, id] = k.split(':'); return { type: type as TypeElement, id }; });

  return (
    <EcranPlein titre="Réglages">
      <h1 className="sr-only">Réglages</h1>
      <Section titre="Vous deux">
        <div className="rangee">
          <label className="champ"><span className="ligne-flex"><span className="initiale initiale--1">A</span>Prénom</span><input className="ui-input" maxLength={20} value={p.a.prenom} onChange={(e) => majProfil({ a: { ...p.a, prenom: e.target.value } })} /></label>
          <label className="champ"><span className="ligne-flex"><span className="initiale initiale--2">B</span>Prénom</span><input className="ui-input" maxLength={20} value={p.b.prenom} onChange={(e) => majProfil({ b: { ...p.b, prenom: e.target.value } })} /></label>
        </div>
        {(['a', 'b'] as const).map((k) => (
          <label key={k} className="champ"><span>Anatomie de {p[k].prenom}</span>
            <select className="ui-select" value={p[k].sexe ?? ''} onChange={(e) => majProfil({ [k]: { ...p[k], sexe: e.target.value || undefined } })}>
              <option value="">Selon le pronom ({p[k].pronom === 'elle' ? 'vulve' : p[k].pronom === 'il' ? 'pénis' : 'non précisée'})</option>
              <option value="vulve">Vulve</option>
              <option value="penis">Pénis</option>
              <option value="autre">Ne pas préciser</option>
            </select>
          </label>
        ))}
        <p className="tres-petit attenue">Sert à placer chacun dans le bon rôle des positions (inversable sur chaque fiche) et à ne proposer que des cartes, dés et défis faisables pour vous deux.</p>
      </Section>

      <Section titre="Chaleur maximale">
        <div className="ui-tabs" role="radiogroup" aria-label="Chaleur maximale">
          {([1, 2, 3, 4] as Chaleur[]).map((n) => <button key={n} type="button" className="ui-tabs__trigger" role="radio" aria-checked={p.chaleurMax === n} onClick={() => majProfil({ chaleurMax: n })}>{NOMS_CHALEUR[n]}</button>)}
        </div>
        <p className="tres-petit attenue">Rien au-dessus n’apparaît : bibliothèque, roue, défis.</p>
      </Section>

      <Section titre="Pas pour nous">
        <p className="petit attenue">Les thèmes cochés disparaissent partout.</p>
        <div className="puces">{THEMES.map((t) => <button key={t.id} type="button" className="puce" aria-pressed={p.themesEcartes.includes(t.id)} onClick={() => basculerTheme(t.id)}>{t.nom}</button>)}</div>
        {masques.length > 0 && (
          <>
            <p className="petit">Éléments masqués un par un ({masques.length}) :</p>
            <div className="puces">{masques.map((m) => <button key={`${m.type}:${m.id}`} type="button" className="puce" onClick={() => basculerStatut(m.type, m.id, 'non')} aria-label={`Rendre ${nomDe(etat, m.type, m.id)}`}>{nomDe(etat, m.type, m.id)} ×</button>)}</div>
          </>
        )}
      </Section>

      {etat.perso.supprimes.length > 0 && (
        <Section titre="Éléments supprimés">
          <p className="petit attenue">{etat.perso.supprimes.length} élément{etat.perso.supprimes.length > 1 ? 's' : ''} de l’appli supprimé{etat.perso.supprimes.length > 1 ? 's' : ''} par vous.</p>
          <button type="button" className="ui-btn ui-btn--outline" onClick={() => modifier((e) => ({ ...e, perso: { ...e.perso, supprimes: [] } }))}>Tout rétablir</button>
        </Section>
      )}

      <Section titre="Roue">
        <Interrupteur libelle="Toujours sans pénétration" aide="La roue, les jeux, les défis et la bibliothèque n’affichent que ce qui se passe sans pénétration." valeur={Boolean(reg.sansPenetration)} onChange={(v) => majReglages({ sansPenetration: v })} />
        <Interrupteur libelle="Seulement les « à essayer »" aide="Sinon, tout sauf « pas pour nous »." valeur={reg.roueEssayerSeul} onChange={(v) => majReglages({ roueEssayerSeul: v })} />
      </Section>

      <Section titre="Discrétion">
        <Code />
        {aUnCode() && (
          <label className="champ"><span>Verrouiller quand Braise passe en arrière-plan</span>
            <select className="ui-select" value={reg.verrouDelai} onChange={(e) => majReglages({ verrouDelai: Number(e.target.value) })}>
              <option value={0}>Tout de suite</option><option value={30}>Après 30 secondes</option><option value={120}>Après 2 minutes</option><option value={600}>Après 10 minutes</option>
            </select>
          </label>
        )}
        <Interrupteur libelle="Écran leurre" aide="Pour cacher Braise d’un coup si quelqu’un arrive : le bouton en forme d’œil barré dans la barre du haut (ou deux appuis sur le nom Braise, ou Échap deux fois) affiche une fausse liste de courses. Deux appuis sur son titre pour revenir." valeur={reg.sortieRapide} onChange={(v) => majReglages({ sortieRapide: v, sortieRapideChoisie: true })} />
        <Interrupteur libelle="Nom et icône neutres" aide="« Carnet » et une icône grise. Prend effet à la prochaine installation sur l’écran d’accueil : supprimez puis réinstallez l’appli." valeur={reg.discret} onChange={(v) => { majReglages({ discret: v }); if (v) localStorage.setItem('braise:discret', '1'); else localStorage.removeItem('braise:discret'); }} />
      </Section>

      <Section titre="Schémas retouchés">
        <SchemasRetouches />
      </Section>

      <Section titre="Vos données">
        <p className="petit attenue">Tout reste sur cet appareil. Une sauvegarde est un fichier chiffré par un mot de passe ; elle sert aussi à passer sur un autre téléphone.</p>
        <Sauvegarde onMessage={setMsg} />
        {msg && <p className="petit" role="status">{msg}</p>}
        <Effacer />
      </Section>

      <Section titre="Version">
        <RechercheMaj />
      </Section>
      <p className="tres-petit attenue" style={{ textAlign: 'center' }}>Braise {__VERSION__} · pour adultes · code source libre (MIT)</p>
    </EcranPlein>
  );
}

function Code() {
  const [ouvert, setOuvert] = useState(false);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const avec = aUnCode();
  const poser = async () => {
    if (!/^\d{4,6}$/.test(code)) { setMsg('Le code compte 4 à 6 chiffres.'); return; }
    await poserCode(code);
    setCode(''); setOuvert(false); setMsg('Code enregistré. Vos données sont chiffrées.');
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="reglage" style={{ borderBottom: 0, padding: 0 }}>
        <div>Code à l’ouverture<br /><span className="tres-petit attenue">{avec ? 'Actif : coches et carnet chiffrés. Code oublié = données perdues.' : 'Aucun code : vos données sont lisibles par qui ouvre l’appli.'}</span></div>
        <button type="button" className="ui-btn ui-btn--outline ui-btn--sm" onClick={() => setOuvert(!ouvert)}>{avec ? 'Changer' : 'Poser'}</button>
      </div>
      {ouvert && (
        <div className="rangee">
          <input className="ui-input" type="password" inputMode="numeric" autoComplete="new-password" maxLength={6} aria-label="Nouveau code de 4 à 6 chiffres" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          <button type="button" className="ui-btn" onClick={() => void poser()}>Enregistrer</button>
          {avec && <button type="button" className="ui-btn ui-btn--ghost" onClick={() => void poserCode(null).then(() => { setOuvert(false); setMsg('Code retiré. Vos données ne sont plus chiffrées.'); })}>Retirer le code</button>}
        </div>
      )}
      {msg && <p className="tres-petit" role="status">{msg}</p>}
    </div>
  );
}

function Sauvegarde({ onMessage }: { onMessage: (m: string) => void }) {
  const etat = useEtat();
  const [mdp, setMdp] = useState('');
  const [mode, setMode] = useState<'fusion' | 'remplacer'>('fusion');
  const fichier = useRef<HTMLInputElement>(null);
  const exp = async () => {
    if (mdp.length < 6) { onMessage('Choisissez un mot de passe de 6 caractères au moins.'); return; }
    const f = await exporter(etat, mdp);
    const url = URL.createObjectURL(new Blob([JSON.stringify(f)], { type: 'application/octet-stream' }));
    const a = document.createElement('a');
    a.href = url; a.download = `carnet-${new Date().toISOString().slice(0, 10)}.braise`;
    a.click();
    URL.revokeObjectURL(url);
    onMessage('Sauvegarde téléchargée. Gardez le mot de passe : sans lui, le fichier est illisible.');
  };
  const imp = async (f: File) => {
    try {
      const venu = await importer(await f.text(), mdp);
      remplacer(mode === 'fusion' ? fusionner(etat, venu) : venu);
      onMessage(mode === 'fusion' ? 'Sauvegarde fusionnée avec vos données.' : 'Sauvegarde restaurée.');
    } catch {
      onMessage('Impossible de lire ce fichier : mot de passe erroné ou fichier d’une autre appli.');
    }
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <label className="champ"><span>Mot de passe de la sauvegarde</span><input className="ui-input" type="password" autoComplete="new-password" value={mdp} onChange={(e) => setMdp(e.target.value)} /></label>
      <div className="ui-tabs" role="radiogroup" aria-label="À l’import">
        <button type="button" className="ui-tabs__trigger" role="radio" aria-checked={mode === 'fusion'} onClick={() => setMode('fusion')}>Fusionner</button>
        <button type="button" className="ui-tabs__trigger" role="radio" aria-checked={mode === 'remplacer'} onClick={() => setMode('remplacer')}>Remplacer</button>
      </div>
      <div className="rangee">
        <button type="button" className="ui-btn ui-btn--outline" onClick={() => void exp()}><Download size={16} aria-hidden />Exporter</button>
        <button type="button" className="ui-btn ui-btn--outline" onClick={() => fichier.current?.click()}><Upload size={16} aria-hidden />Importer</button>
      </div>
      <input ref={fichier} type="file" accept=".braise,application/json,application/octet-stream" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void imp(f); e.target.value = ''; }} />
    </div>
  );
}

/** Spec 017 : les schémas retouchés, en clair (des dessins seulement), pour les reporter dans le dépôt et en tirer des vues par IA. */
function SchemasRetouches() {
  const etat = useEtat();
  const [msg, setMsg] = useState('');
  const [confirmer, setConfirmer] = useState(false);
  const fichier = useRef<HTMLInputElement>(null);
  const n = Object.keys(etat.perso.schemas).length;
  const exp = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(fichierSchemas(etat), null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = `braise-schemas-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg(`${n} schéma${n > 1 ? 's' : ''} exporté${n > 1 ? 's' : ''}.`);
  };
  const imp = async (f: File) => {
    try {
      const venus = lireFichierSchemas(await f.text(), Object.keys(POSES));
      const k = Object.keys(venus).length;
      modifier((e) => ({ ...e, perso: { ...e.perso, schemas: { ...e.perso.schemas, ...venus } } }));
      setMsg(k ? `${k} schéma${k > 1 ? 's' : ''} importé${k > 1 ? 's' : ''}.` : 'Aucun schéma lisible dans ce fichier.');
    } catch {
      setMsg('Impossible de lire ce fichier : ce n’est pas un export de schémas de Braise.');
    }
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <p className="petit">{n === 0 ? 'Aucun schéma retouché. Sur la fiche d’une position, « Retoucher le schéma » ouvre l’éditeur.' : `${n} schéma${n > 1 ? 's' : ''} retouché${n > 1 ? 's' : ''}.`}</p>
      <p className="tres-petit attenue">Le fichier est en clair : il ne contient que les dessins, ni prénom ni moment. Il sert à reporter les retouches dans l’appli et à en tirer des vues.</p>
      <div className="rangee">
        <button type="button" className="ui-btn ui-btn--outline" disabled={n === 0} onClick={exp}><Download size={16} aria-hidden />Exporter</button>
        <button type="button" className="ui-btn ui-btn--outline" onClick={() => fichier.current?.click()}><Upload size={16} aria-hidden />Importer</button>
        {n > 0 && !confirmer && <button type="button" className="ui-btn ui-btn--ghost" style={{ color: 'var(--destructive)' }} onClick={() => setConfirmer(true)}>Tout effacer</button>}
      </div>
      {confirmer && (
        <div className="ui-alert ui-alert--destructive" role="alert">
          <p className="ui-alert__title">Effacer les {n} schémas retouchés ?</p>
          <p className="ui-alert__description">Chaque position retrouve son dessin d’origine.</p>
          <div className="rangee" style={{ marginTop: 8 }}>
            <button type="button" className="ui-btn ui-btn--ghost" onClick={() => setConfirmer(false)}>Annuler</button>
            <button type="button" className="ui-btn ui-btn--destructive" onClick={() => { modifier((e) => ({ ...e, perso: { ...e.perso, schemas: {} } })); setConfirmer(false); setMsg('Schémas effacés.'); }}>Tout effacer</button>
          </div>
        </div>
      )}
      <input ref={fichier} type="file" accept=".json,application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void imp(f); e.target.value = ''; }} />
      {msg && <p className="tres-petit" role="status">{msg}</p>}
    </div>
  );
}

function Effacer() {
  const [confirmer, setConfirmer] = useState(false);
  if (!confirmer) return <button type="button" className="ui-btn ui-btn--ghost" style={{ color: 'var(--destructive)' }} onClick={() => setConfirmer(true)}>Tout effacer</button>;
  return (
    <div className="ui-alert ui-alert--destructive" role="alert">
      <p className="ui-alert__title">Tout effacer ?</p>
      <p className="ui-alert__description">Prénoms, coches, carnet et code disparaissent de cet appareil. Sans sauvegarde, impossible de revenir en arrière.</p>
      <div className="rangee" style={{ marginTop: 8 }}>
        <button type="button" className="ui-btn ui-btn--ghost" onClick={() => setConfirmer(false)}>Annuler</button>
        <button type="button" className="ui-btn ui-btn--destructive" onClick={() => void toutEffacer().then(() => { location.hash = ''; location.reload(); })}>Tout effacer</button>
      </div>
    </div>
  );
}
