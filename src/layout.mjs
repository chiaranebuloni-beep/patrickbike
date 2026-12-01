export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const freccia = '<svg class="fr" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';

export const bottone = (href, testo, tipo = '', extra = '') =>
  `<a class="btn ${tipo}" href="${href}" ${extra}><span>${testo}</span><i>${freccia}</i></a>`;

export const stacco = '<div class="stacco" aria-hidden="true"><i></i></div>';

export const etichetta = t => `<p class="et">[ ${t} ]</p>`;

export const urlBici = (base, b) => `${base}${b.usata ? 'usato' : 'bici'}/${b.slug}.html`;
export const imgBici = (base, b, piccola = true) => b.usata
  ? `${base}assets/img/usato/${b.slug}-1${piccola ? '-s' : ''}.webp`
  : `${base}assets/img/nuove/${b.slug}${piccola ? '-s' : ''}.webp`;

export const card = (base, b, dati) => `
<article class="card ${b.usata ? 'card-usata' : 'card-nuova'}" data-cat="${b.cat}" data-marca="${esc(b.marca)}" data-taglia="${esc(b.taglia || '')}">
  <a href="${urlBici(base, b)}" data-cursore="Scheda">
    <div class="card-foto">
      <img src="${imgBici(base, b)}" alt="${esc(`${b.marca} ${b.modello}`)}" loading="lazy" ${b.usata ? 'width="800" height="600"' : `width="800" height="${Math.round(800 * dati.misure[b.slug][1] / dati.misure[b.slug][0])}"`}>
      <span class="chip">${b.usata ? 'Usato' : dati.categorie[b.cat].nome}</span>
    </div>
    <div class="card-testo">
      <p>${esc(b.marca)}</p>
      <h3>${esc(b.modello)}</h3>
      <p class="card-meta">${b.usata ? `${esc(b.tipo)}${b.taglia ? ` · taglia ${esc(b.taglia)}` : ''}` : 'Chiedi taglie e disponibilità'}</p>
      <i class="tondo">${freccia}</i>
    </div>
  </a>
</article>`;

const voci = [['bici.html', 'Bici'], ['usato.html', 'Usato'], ['marchi.html', 'Marchi'], ['officina.html', 'Officina'], ['contatti.html', 'Contatti']];

export function pagina({ titolo, descrizione, corpo, classe = '', base, file, dati }) {
  const n = dati.negozio;
  const attiva = f => file === f || (f === 'bici.html' && file.startsWith('bici/')) || (f === 'usato.html' && file.startsWith('usato/'));
  const nav = voci.map(([f, t]) => `<a href="${base}${f}"${attiva(f) ? ' aria-current="page"' : ''}><span data-t="${t}">${t}</span></a>`).join('');
  const jsonld = file === 'index.html' ? `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BikeStore', name: n.nome, telephone: n.telLink, email: n.email, url: 'https://www.patrickbike.it/',
    address: { '@type': 'PostalAddress', streetAddress: n.via, postalCode: n.cap, addressLocality: n.citta, addressRegion: n.prov, addressCountry: 'IT' },
    geo: { '@type': 'GeoCoordinates', latitude: n.lat, longitude: n.lon }, sameAs: [n.facebook] })}</script>` : '';
  return `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(titolo)}</title>
<meta name="description" content="${esc(descrizione)}">
<meta name="theme-color" content="#0d0d0e">
<meta property="og:title" content="${esc(titolo)}">
<meta property="og:description" content="${esc(descrizione)}">
<meta property="og:type" content="website">
<link rel="icon" href="${base}assets/img/icona.png">
<link rel="stylesheet" href="${base}assets/stile.css">
<script>document.documentElement.classList.add('js')</script>
${jsonld}
</head>
<body class="${classe}">
<a class="salta" href="#contenuto">Vai al contenuto</a>
<header class="testata">
  <a class="marchio" href="${base}index.html" aria-label="Patrick Bike, pagina iniziale"><img src="${base}assets/img/patrick-bike-negativo.svg" alt="Patrick Bike" width="97" height="48"></a>
  <nav class="menu" id="menu" aria-label="Principale">${nav}
    <div class="menu-piede"><a href="tel:${n.telLink}">${n.tel}</a><a href="mailto:${n.email}">${n.email}</a><span>${n.via}, ${n.citta}</span></div>
  </nav>
  <a class="chiama" href="tel:${n.telLink}"><b>Chiama</b><span>${n.tel}</span></a>
  <button class="hamburger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Apri il menu"><i></i><i></i></button>
</header>
<main id="contenuto">
${corpo}
</main>
<footer class="piede">
  <div class="piede-griglia">
    <div>${etichetta('Negozio')}<p>${n.via}<br>${n.cap} ${n.citta} (${n.prov})</p><a class="lk" href="${n.mappa}" target="_blank" rel="noopener">Indicazioni ${freccia}</a></div>
    <div>${etichetta('Contatti')}<p><a href="tel:${n.telLink}">${n.tel}</a><br><a href="mailto:${n.email}">${n.email}</a></p><a class="lk" href="${n.facebook}" target="_blank" rel="noopener">Facebook ${freccia}</a></div>
    <div>${etichetta('Sito')}<ul>${voci.map(([f, t]) => `<li><a href="${base}${f}">${t}</a></li>`).join('')}<li><a href="${base}offerte.html">Offerte</a></li></ul></div>
    <div>${etichetta('Note')}<ul><li><a href="${base}privacy.html">Privacy</a></li><li><a href="${base}cookie.html">Cookie</a></li><li><a href="${base}crediti.html">Crediti</a></li></ul></div>
  </div>
  <div class="piede-nome" aria-hidden="true"><span data-adatta>Patrick Bike</span></div>
  <p class="piede-riga"><span>© ${new Date().getFullYear()} ${n.nome}</span><span>${n.lat.toFixed(3)}° N  ${n.lon.toFixed(3)}° E</span><a href="#contenuto">Torna su ↑</a></p>
</footer>
<div class="cursore" aria-hidden="true"><span></span></div>
<div class="tendina" aria-hidden="true"></div>
<script src="${base}assets/gsap.min.js" defer></script>
<script src="${base}assets/ScrollTrigger.min.js" defer></script>
<script src="${base}assets/lenis.min.js" defer></script>
<script src="${base}assets/app.js" defer></script>
</body>
</html>
`;
}
