// Braise : maquette. Icônes Lucide (ISC), pictogrammes des positions, roue et dés jouables.
const I = {
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  roue: '<circle cx="12" cy="12" r="10"/><path d="M12 2v20"/><path d="M2 12h20"/><path d="m4.9 4.9 14.2 14.2"/><path d="m19.1 4.9-14.2 14.2"/>',
  dice: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M16 8h.01"/><path d="M8 8h.01"/><path d="M8 16h.01"/><path d="M16 16h.01"/><path d="M12 12h.01"/>',
  feather: '<path d="M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z"/><path d="M16 8 2 22"/><path d="M17.5 15H9"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  reglages: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>', 'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
  'eye-off': '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  sofa: '<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M4 18v2"/><path d="M20 18v2"/><path d="M12 4v9"/>',
  messages: '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
  grid: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/>',
  hourglass: '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  signpost: '<path d="M12 13v8"/><path d="M12 3v3"/><path d="M4 6a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h13a2 2 0 0 0 1.152-.365l3.424-2.317a1 1 0 0 0 0-1.635l-3.424-2.318A2 2 0 0 0 17 6z"/>',
  sunrise: '<path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
  mountain: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
  pause: '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>',
};
const icone = (nom, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[nom] ?? ''}</svg>`;
function poserIcones(racine = document) {
  racine.querySelectorAll('i[data-i]').forEach((el) => {
    el.outerHTML = `<svg class="${['i', ...el.classList].join(' ')}" viewBox="0 0 24 24" aria-hidden="true" style="${el.getAttribute('style') ?? ''}">${I[el.dataset.i] ?? ''}</svg>`;
  });
}

/* ---------- Pictogrammes : deux silhouettes abstraites (tête + corps), A dans la marque, B en bleu ---------- */
const corps = (x1, y1, x2, y2, c, ep = 13) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${ep}" stroke-linecap="round"/>`;
const tete = (x, y, c) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}"/>`;
const A = 'var(--p1)', B = 'var(--p2)';
const sol = (y = 76) => `<line x1="14" y1="${y}" x2="146" y2="${y}" stroke="var(--input)" stroke-width="2" stroke-linecap="round"/>`;
const POSES = {
  cuillere: sol() + tete(30, 52, A) + corps(46, 56, 112, 58, A) + corps(112, 58, 130, 66, A, 11) + tete(40, 40, B) + corps(54, 44, 116, 48, B) + corps(116, 48, 134, 56, B, 11),
  lotus: sol() + corps(52, 70, 104, 70, A, 11) + corps(66, 66, 70, 34, A) + tete(70, 18, A) + corps(88, 62, 90, 32, B) + tete(92, 16, B) + corps(90, 60, 62, 66, B, 11),
  amazone: sol() + tete(30, 62, A) + corps(46, 64, 108, 64, A) + corps(108, 64, 132, 68, A, 11) + corps(92, 56, 90, 28, B) + tete(90, 12, B) + corps(92, 58, 112, 66, B, 11),
  debout: sol() + `<line x1="128" y1="8" x2="128" y2="76" stroke="var(--input)" stroke-width="3"/>` + corps(98, 74, 98, 30, A) + tete(98, 14, A) + corps(112, 74, 114, 32, B) + tete(116, 16, B),
  ciseaux: sol() + tete(24, 60, A) + corps(40, 62, 84, 62, A) + corps(84, 62, 120, 52, A, 11) + tete(136, 60, B) + corps(120, 62, 86, 60, B) + corps(86, 60, 50, 50, B, 11),
  trone: sol() + `<rect x="54" y="48" width="44" height="28" rx="6" fill="var(--input)" opacity=".5"/>` + corps(74, 46, 72, 18, A) + tete(72, 4, A) + corps(74, 48, 100, 50, A, 11) + corps(88, 46, 88, 22, B) + tete(90, 8, B) + corps(90, 48, 112, 70, B, 11),
};
document.querySelectorAll('[data-pose]').forEach((el) => {
  el.innerHTML = `<svg viewBox="0 0 160 84" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Schéma de la position">${POSES[el.dataset.pose] ?? ''}</svg>`;
});
document.querySelectorAll('.flammes').forEach((el) => {
  const n = +el.dataset.n;
  el.setAttribute('aria-label', `Chaleur ${n} sur 3`);
  el.innerHTML = [1, 2, 3].map((k) => `<i data-i="flame" class="${k > n ? 'off' : ''}"></i>`).join('');
});

/* ---------- Roue ---------- */
const SEGMENTS = ['Le lotus', 'La cuillère', 'L’amazone', 'Le trône', 'Les ciseaux', 'Contre le mur', 'Le pont', 'L’étreinte'];
(() => {
  const svg = document.getElementById('roue');
  const n = SEGMENTS.length, r = 104;
  let h = '';
  SEGMENTS.forEach((nom, k) => {
    const a0 = (k / n) * 2 * Math.PI - Math.PI / 2, a1 = ((k + 1) / n) * 2 * Math.PI - Math.PI / 2;
    const p = (a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    const fond = k % 2 ? 'var(--muted)' : 'var(--primary-soft)';
    h += `<path d="M0 0L${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}Z" fill="${fond}" stroke="var(--card)" stroke-width="2"/>`;
    const am = (a0 + a1) / 2, deg = (am * 180) / Math.PI;
    const inv = Math.cos(am) < 0 ? ' rotate(180)' : '';
    h += `<text transform="rotate(${deg.toFixed(1)}) translate(60 0)${inv}" text-anchor="middle" dominant-baseline="central" fill="var(--foreground)">${nom}</text>`;
  });
  h += `<circle r="16" fill="var(--primary)"/><path d="M0 6c-4.5-3.3-6.8-5.5-6.8-8a3.4 3.4 0 0 1 6.8-1.1a3.4 3.4 0 0 1 6.8 1.1c0 2.5-2.3 4.7-6.8 8z" fill="var(--primary-foreground)"/>`;
  svg.innerHTML = h;
  let angle = 0;
  document.getElementById('lancer-roue').addEventListener('click', () => {
    const k = Math.floor(Math.random() * n);
    const centre = (k + 0.5) * (360 / n);
    angle += 1440 + ((360 - centre - (angle % 360)) % 360 + 360) % 360;
    svg.style.transform = `rotate(${angle}deg)`;
    setTimeout(() => { document.getElementById('tirage-pos').textContent = SEGMENTS[k]; }, 3200);
  });
})();

/* ---------- Dés ---------- */
(() => {
  const GESTES = ['Embrasser', 'Caresser', 'Effleurer', 'Masser', 'Souffler sur', 'Mordiller'];
  const ZONES = ['la nuque', 'le dos', 'les épaules', 'l’intérieur des poignets', 'le ventre', 'les lèvres'];
  const DUREES = ['30 s', '1 min', '2 min', '3 min'];
  const pick = (t) => t[Math.floor(Math.random() * t.length)];
  const des = [...document.querySelectorAll('#des .de')];
  document.getElementById('lancer-des').addEventListener('click', () => {
    des.forEach((d) => d.classList.add('roule'));
    setTimeout(() => {
      const v = [pick(GESTES), pick(ZONES), pick(DUREES)];
      des.forEach((d, k) => { d.querySelector('.de__val').textContent = v[k]; d.classList.remove('roule'); });
      const m = v[2].includes('s') && !v[2].includes('min') ? '0:30' : `${parseInt(v[2])}:00`;
      document.getElementById('minuteur').textContent = m;
    }, 400);
  });
  document.querySelectorAll('.chaleur button').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.chaleur button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
})();

poserIcones();

/* ---------- Thème de la galerie ---------- */
document.getElementById('bascule-theme').addEventListener('click', (e) => {
  const html = document.documentElement;
  const sombre = html.dataset.theme === 'dark';
  html.dataset.theme = sombre ? 'light' : 'dark';
  e.currentTarget.innerHTML = sombre ? `${icone('moon')}Voir en sombre` : `${icone('sun')}Voir en clair`;
});
