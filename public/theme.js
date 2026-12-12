// Avant l'affichage : thème commun aux outils de gharel.github.io, puis mode discret de Braise (spec 007).
try {
  var themeChoisi = JSON.parse(localStorage.getItem('skazy-outils:theme'));
  if (themeChoisi === 'light' || themeChoisi === 'dark') document.documentElement.dataset.theme = themeChoisi;
} catch (e) { /* pas de choix : thème du système */ }
(function () {
  var discret = localStorage.getItem('braise:discret') === '1';
  var base = '/braise/';
  var m = document.createElement('link');
  m.rel = 'manifest';
  m.href = base + (discret ? 'manifest-discret.webmanifest' : 'manifest.webmanifest');
  document.head.appendChild(m);
  var a = document.createElement('link');
  a.rel = 'apple-touch-icon';
  a.href = base + (discret ? 'icones/discret-apple.png' : 'apple-touch-icon.png');
  document.head.appendChild(a);
  var f = document.createElement('link');
  f.rel = 'icon';
  f.type = 'image/svg+xml';
  f.href = base + (discret ? 'discret.svg' : 'favicon.svg');
  document.head.appendChild(f);
  if (discret) {
    // Écran de lancement neutre (index.html).
    document.documentElement.dataset.discret = '1';
    document.title = 'Carnet';
    var t = document.createElement('meta');
    t.name = 'apple-mobile-web-app-title';
    t.content = 'Carnet';
    document.head.appendChild(t);
  }
})();
