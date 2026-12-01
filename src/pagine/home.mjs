import { esc, freccia, bottone, etichetta, card, urlBici, imgBici } from '../layout.mjs';
import { trovaBici } from './trova.mjs';
import { PARTI } from './officina.mjs';

export function sezioneVisita(base, dati) {
  const n = dati.negozio;
  return `
<section class="visita">
  <img class="sfondo-curve" src="${base}assets/img/curve.svg" alt="" loading="lazy">
  ${etichetta('Dove siamo')}
  <h2 class="gigante" data-righe><span>Vieni a</span><span class="rosso">Lavis</span></h2>
  <div class="visita-griglia">
    <div><h3>Patrick Bike</h3><p>${n.via}<br>${n.cap} ${n.citta} (${n.prov})</p>${bottone(n.mappa, 'Indicazioni', 'pieno', 'target="_blank" rel="noopener"')}</div>
    <div><h3>Da sud</h3><p>A22, uscita Trento Nord, direzione Bolzano per 4 km. A Lavis, 10 metri dopo il semaforo, entra nel piazzale a destra.</p></div>
    <div><h3>Da nord</h3><p>A22, uscita San Michele all’Adige, direzione sud per 8 km. A Lavis, 100 metri prima del semaforo, entra nel piazzale a sinistra.</p></div>
    <div><h3>Parlaci</h3><p><a href="tel:${n.telLink}">${n.tel}</a><br><a href="mailto:${n.email}">${n.email}</a></p>${bottone(base + 'contatti.html', 'Scrivici')}</div>
  </div>
</section>`;
}

export default function home(base, dati) {
  const { nuove, usate, categorie, marchiBici, negozio } = dati;
  const quante = (lista, c) => lista.filter(b => b.cat === c).length;
  const parola = (n, una, tante) => n && `${n} ${n === 1 ? una : tante}`;
  const conta = c => [parola(quante(nuove, c), 'nuova', 'nuove'), parola(quante(usate, c), 'usata', 'usate')].filter(Boolean).join(' · ');
  const vai = c => `${base}${quante(nuove, c) ? 'bici' : 'usato'}.html?cat=${c}`;
  const img = f => `${base}assets/img/foto/${f}.webp`;
  const nastro = marchiBici.map(m => `<span>${esc(m)}</span><i>${freccia}</i>`).join('');

  const corpo = `
<section class="eroe">
  <div class="eroe-foto"><img src="${img('discesa-strada')}" srcset="${img('discesa-strada-s')} 1400w, ${img('discesa-strada')} 2880w" sizes="(max-width:700px) 200vw, 100vw" alt="Ciclisti su strada in curva durante una gara" fetchpriority="high"></div>
  <div class="griglia-linee" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
  <svg class="rotta" viewBox="0 0 1440 800" preserveAspectRatio="none" aria-hidden="true">
    <path d="M70 610 L130 588 L176 560 L214 566 L262 548 L300 566 L352 560 L420 572 L470 566 L508 530 L540 486 L556 430 L600 412 L650 398 L706 380 L728 332 L742 268 L776 232 L792 196 L816 170 L870 152 L884 122 L920 112 L950 134 L1006 142 L1052 168 L1076 210 L1120 188 L1168 206 L1214 196"/>
  </svg>
  <span class="punto punto-a" aria-hidden="true"></span><span class="punto punto-b" aria-hidden="true"></span>
  <div class="eroe-alto"><span>[ Lavis · Trentino ]</span><span>[ Corsa · Gravel · MTB · E-bike ]</span><span>[ ${negozio.lat.toFixed(3)}° N ${negozio.lon.toFixed(3)}° E ]</span></div>
  <h1 class="eroe-titolo"><span class="riga"><span data-adatta>La strada</span></span><span class="riga"><span data-adatta>ti chiama</span></span></h1>
  <div class="eroe-basso">
    <p>Negozio e officina a Lavis.<br>Bici nuove e usate, scelte con chi ha corso davvero.</p>
    <a class="cella" href="${base}bici.html"><b>Bici nuove</b><i class="tondo">${freccia}</i></a>
    <a class="cella cella-rossa" href="${base}usato.html"><b>L’usato</b><i class="tondo">${freccia}</i></a>
  </div>
</section>

<div class="nastro" aria-label="Marchi: ${esc(marchiBici.join(', '))}"><div class="nastro-corsa" aria-hidden="true">${nastro}${nastro}</div></div>

<section class="vetrina" aria-labelledby="t-vetrina">
  <div class="vetrina-pista">
    <div class="vetrina-intro">
      ${etichetta('01 · In vetrina')}
      <h2 id="t-vetrina" class="titolo">Le bici<br>nuove</h2>
      <p>Scegli qui, provala in negozio, ritirala a Lavis.</p>
      ${bottone(base + 'bici.html', 'Vedile tutte', 'pieno')}
      <p class="scorri" aria-hidden="true">Scorri →</p>
    </div>
    ${nuove.map((b, i) => `
    <article class="slide ${i % 3 === 1 ? 'chiara' : i % 3 === 2 ? 'rossa' : ''}">
      <p class="slide-marca" aria-hidden="true">${esc(b.marca)}</p>
      <div class="slide-bici">
        <img src="${imgBici(base, b, false)}" srcset="${imgBici(base, b)} 1100w, ${imgBici(base, b, false)} 2400w" sizes="(max-width:900px) 85vw, 62vw" alt="${esc(`${b.marca} ${b.modello}`)}" loading="lazy" width="${dati.misure[b.slug][0]}" height="${dati.misure[b.slug][1]}">
      </div>
      <div class="slide-piede">
        <div><p class="et">[ ${categorie[b.cat].nome} ]</p><h3><small>${esc(b.marca)}</small>${esc(b.modello)}</h3></div>
        ${bottone(urlBici(base, b), 'Scheda', '', `aria-label="Scheda di ${esc(`${b.marca} ${b.modello}`)}"`)}
      </div>
    </article>`).join('')}
  </div>
  <div class="vetrina-barra" aria-hidden="true"><b class="conta">01</b><div><i></i></div><b>${String(nuove.length).padStart(2, '0')}</b></div>
</section>

<section class="terreni" aria-labelledby="t-terreni">
  <div class="t-intro">
    ${etichetta('02 · Categorie')}
    <h2 id="t-terreni" class="titolo">Scegli il<br>tuo terreno</h2>
    <a class="lk" href="${base}bici.html">Esplora ${freccia}</a>
  </div>
  <a class="t-cella t-corsa" href="${vai('corsa')}" data-cursore="Corsa">
    <img src="${img('strada-curva')}" alt="Gruppo di ciclisti su strada in curva" loading="lazy">
    <span class="chip">${conta('corsa')}</span><h3>Corsa</h3><p>${categorie.corsa.testo}</p>
  </a>
  <a class="t-cella t-gravel" href="${vai('gravel')}" data-cursore="Gravel">
    <span class="orbita" aria-hidden="true"></span>
    <img src="${base}assets/img/nuove/cannondale-topstone-carbon-1-axs-s.webp" alt="" loading="lazy">
    <span class="chip">${conta('gravel')}</span><h3>Gravel</h3><p>${categorie.gravel.testo}</p>
  </a>
  <a class="t-cella t-mtb" href="${vai('mtb')}" data-cursore="MTB">
    <img src="${img('cresta')}" alt="Salto in mountain bike su una cresta" loading="lazy">
    <span class="chip">${conta('mtb')}</span><h3>MTB</h3><p>${categorie.mtb.testo}</p>
  </a>
  <a class="t-cella t-ebike" href="${vai('ebike')}" data-cursore="E-bike">
    <img src="${base}assets/img/nuove/cannondale-moterra-lt-1-s.webp" alt="" loading="lazy">
    <span class="chip">${conta('ebike')}</span><h3>E-bike</h3><p>${categorie.ebike.testo}</p>
  </a>
</section>

${trovaBici(base, dati, '03')}

<section class="storia" aria-labelledby="t-storia">
  ${etichetta('04 · Chi siamo')}
  <h2 id="t-storia" class="solo-lettori">La nostra storia</h2>
  <p class="rivela">Per venticinque anni Mosca-Cicli è stato il punto di riferimento dei ciclisti del Trentino-Alto Adige. Patrick Bike nasce per continuare quella tradizione, con gente che non solo parla di bici: <em>vive per la bici.</em></p>
  <div class="storia-numeri">
    <div><b data-conta="25">25</b><span>anni di Mosca-Cicli alle spalle</span></div>
    <div><b data-conta="8">8</b><span>anni di agonismo su strada per Patrick</span></div>
    <div><b data-conta="4" data-suffisso="°">4°</b><span>anno da dilettante, poi la scelta del negozio</span></div>
  </div>
</section>

<section class="occasioni" aria-labelledby="t-usato">
  <div class="occasioni-testa">
    <div>${etichetta('05 · Seconda corsa')}<h2 id="t-usato" class="titolo">Usato in negozio</h2></div>
    ${bottone(base + 'usato.html', `Tutto l’usato (${usate.length})`, 'pieno')}
  </div>
  <div class="carrello-orizzontale" data-trascina>
    ${usate.slice(0, 8).map(b => card(base, b, dati)).join('')}
  </div>
</section>

<section class="banco">
  <div class="banco-foto"><img src="${img('attrezzi')}" alt="Attrezzi per la manutenzione della bici appesi a parete" loading="lazy"><div class="griglia-linee" aria-hidden="true"></div></div>
  <div class="banco-testo">
    ${etichetta('06 · Officina')}
    <h2 class="titolo">Mani sulla<br>tua bici</h2>
    <p>Patrick e Ugo mettono a disposizione passione, competenza, pazienza e cortesia, perché la tua bici sia sempre sicura e pronta a partire.</p>
    <ul class="parti" aria-label="Cosa controllare">${PARTI.map(p => `<li><a href="${base}officina.html?parte=${p.id}">${p.nome}</a></li>`).join('')}</ul>
    <div class="azioni">${bottone(`tel:${negozio.telLink}`, 'Chiama l’officina', 'pieno')}${bottone(base + 'officina.html', 'Entra in officina')}</div>
  </div>
</section>

<section class="promo">
  <p class="promo-numero" aria-hidden="true">−28%</p>
  <img src="${img('casco')}" alt="Casco da bici Kask Vertigo bianco" loading="lazy">
  <div>${etichetta('Offerta')}<h2 class="titolo">Kask Vertigo<br><span class="rosso">sconto 28%</span></h2>${bottone(base + 'offerte.html', 'Vai all’offerta', 'scuro')}</div>
</section>

${sezioneVisita(base, dati)}
`;
  return {
    titolo: 'Patrick Bike · Bici da corsa, MTB, gravel ed e-bike a Lavis (TN)',
    descrizione: 'Negozio e officina di biciclette a Lavis, Trento: bici nuove e usate da corsa, gravel, MTB ed e-bike. Cannondale, Trek, Colnago, Haibike, Winora.',
    classe: 'home', corpo
  };
}
