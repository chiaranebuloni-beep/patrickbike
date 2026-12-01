import { esc, freccia, bottone, etichetta, card, imgBici } from '../layout.mjs';

export function elenco(base, dati, usato) {
  const lista = usato ? dati.usate : dati.nuove;
  const cats = Object.keys(dati.categorie).filter(c => usato || lista.some(b => b.cat === c));
  const marche = [...new Set(lista.map(b => b.marca))].sort();
  const foto = usato ? 'strada-gruppo' : 'trasmissione-corsa';
  const corpo = `
<section class="apertura">
  <img src="${base}assets/img/foto/${foto}.webp" alt="" fetchpriority="high">
  <div class="griglia-linee" aria-hidden="true"></div>
  ${etichetta(usato ? 'Seconda corsa' : 'Catalogo in negozio')}
  <h1 class="gigante" data-righe><span>${usato ? 'Usato' : 'Bici'}</span><span class="rosso">${usato ? 'in negozio' : 'nuove'}</span></h1>
  <p>${usato ? 'Bici che hanno ancora tanta strada davanti. Vieni a vederle, salici sopra e ritirale a Lavis.' : 'Una selezione dal negozio. Chiedi taglia e disponibilità: la prenoti e la ritiri a Lavis.'}</p>
</section>
<section class="catalogo">
  <div class="filtri" role="group" aria-label="Filtra le bici">
    <div class="pillole">
      <button type="button" data-filtro="" aria-pressed="true">Tutte <sup>${lista.length}</sup></button>
      ${cats.map(c => `<button type="button" data-filtro="${c}" aria-pressed="false">${dati.categorie[c].nome} <sup>${lista.filter(b => b.cat === c).length}</sup></button>`).join('')}
    </div>
    <div class="scelte">
      <label>Marca <select data-select="marca"><option value="">Tutte</option>${marche.map(m => `<option>${esc(m)}</option>`).join('')}</select></label>
      ${usato ? `<label>Taglia <select data-select="taglia"><option value="">Tutte</option>${[...new Set(lista.map(b => b.taglia).filter(Boolean))].sort((a, b) => ordine(a) - ordine(b)).map(t => `<option>${esc(t)}</option>`).join('')}</select></label>` : ''}
    </div>
  </div>
  <p class="solo-lettori" aria-live="polite" id="quante"></p>
  <div class="griglia-card">${lista.map(b => card(base, b, dati)).join('')}</div>
  <div class="vuoto" hidden>
    <h2>Qui non c’è ancora niente</h2>
    <p>Con questi filtri non troviamo bici. Chiamaci: in negozio c’è altro.</p>
    <div class="azioni"><button type="button" class="btn pieno" data-azzera><span>Togli i filtri</span><i>${freccia}</i></button>${bottone(`tel:${dati.negozio.telLink}`, dati.negozio.tel)}</div>
  </div>
</section>
<section class="invito">
  <h2 class="titolo">${usato ? 'Cerchi qualcosa<br>di nuovo?' : 'Preferisci<br>l’usato?'}</h2>
  ${bottone(base + (usato ? 'bici.html' : 'usato.html'), usato ? 'Le bici nuove' : 'Vai all’usato', 'scuro')}
</section>`;
  return {
    titolo: usato ? 'Bici usate a Lavis (TN) · Patrick Bike' : 'Bici nuove: corsa, gravel ed e-bike · Patrick Bike Lavis',
    descrizione: usato ? 'Bici da corsa, MTB, gravel ed e-bike usate in negozio a Lavis, Trento, con allestimento e taglia.' : 'Bici nuove Cannondale, Trek, Haibike e Winora da Patrick Bike a Lavis. Prenota e ritira in negozio.',
    corpo
  };
}

function ordine(t) {
  const lettere = { XS: 1, S: 2, M: 3, 'M/L': 4, L: 5, XL: 6 };
  return lettere[t] ?? 10 + parseInt(t, 10);
}

export function scheda(base, dati, b) {
  const n = dati.negozio, nome = `${b.marca} ${b.modello}`;
  const lista = b.usata ? dati.usate : dati.nuove;
  const simili = [...lista.filter(x => x !== b && x.cat === b.cat), ...lista.filter(x => x !== b && x.cat !== b.cat)].slice(0, 3);

  const galleria = b.usata ? `
  <div class="galleria">
    <button type="button" class="galleria-grande" data-ingrandisci data-cursore="Ingrandisci" aria-label="Ingrandisci la foto">
      <img src="${imgBici(base, b, false)}" alt="${esc(nome)}, foto 1" width="1280" height="960">
    </button>
    <div class="miniature">${b.foto.map((f, i) => `<button type="button" aria-pressed="${!i}"${/8612|8627|9800/.test(f) ? ' data-dettaglio' : ''} data-foto="${base}assets/img/usato/${b.slug}-${i + 1}.webp" aria-label="Foto ${i + 1}"><img src="${base}assets/img/usato/${b.slug}-${i + 1}-s.webp" alt="" loading="lazy"></button>`).join('')}</div>
  </div>` : `
  <div class="palco">
    <img class="sfondo-curve" src="${base}assets/img/curve.svg" alt="">
    <p class="slide-marca" aria-hidden="true">${esc(b.marca)}</p>
    <span class="orbita" aria-hidden="true"></span>
    <img class="palco-bici" src="${imgBici(base, b, false)}" alt="${esc(nome)}" width="${dati.misure[b.slug][0]}" height="${dati.misure[b.slug][1]}">
  </div>`;

  const dettagli = b.usata
    ? `<h2>Allestimento</h2><ol class="specifiche">${b.dettagli.map((d, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b><span>${esc(d)}</span></li>`).join('')}</ol>`
    : `<h2>Come funziona</h2><ol class="specifiche">
        <li><b>01</b><span>Ci chiami o ci scrivi: ti diciamo taglie, allestimento, prezzo e tempi.</span></li>
        <li><b>02</b><span>Passi in negozio a Lavis e scegli la misura con chi in sella c’è stato davvero.</span></li>
        <li><b>03</b><span>Ritiri la bici in negozio e paghi lì.</span></li></ol>`;

  const corpo = `
<article class="scheda">
  <nav class="briciole" aria-label="Percorso"><a href="${base}${b.usata ? 'usato' : 'bici'}.html">← ${b.usata ? 'Tutto l’usato' : 'Tutte le bici'}</a></nav>
  <header class="scheda-testa">
    <p class="et">[ ${b.usata ? 'Usato · ' : ''}${dati.categorie[b.cat].nome} ]</p>
    <h1><small>${esc(b.marca)}</small>${esc(b.modello)}</h1>
  </header>
  ${galleria}
  <div class="scheda-corpo">
    <div class="scheda-dettagli">${dettagli}</div>
    <aside class="scheda-ritiro">
      <dl>
        ${b.usata ? `<div><dt>Tipo</dt><dd>${esc(b.tipo)}</dd></div><div><dt>Taglia</dt><dd>${b.taglia ? esc(b.taglia) : 'Chiedi in negozio'}</dd></div>` : `<div><dt>Marca</dt><dd>${esc(b.marca)}</dd></div><div><dt>Categoria</dt><dd>${dati.categorie[b.cat].nome}</dd></div>`}
        <div><dt>Prezzo</dt><dd>Chiedi in negozio</dd></div>
        <div><dt>Ritiro</dt><dd>${n.via}, ${n.citta}</dd></div>
      </dl>
      <button type="button" class="btn pieno largo" data-prenota><span>Prenota e ritira in negozio</span><i>${freccia}</i></button>
      ${bottone(`tel:${n.telLink}`, `Chiama ${n.tel}`, 'largo')}
    </aside>
  </div>
</article>

<dialog class="prenota" aria-labelledby="t-prenota">
  <form data-mail="${n.email}" data-oggetto="Prenotazione: ${esc(nome)}${b.usata ? ' (usato)' : ''}">
    <button type="button" class="chiudi" data-chiudi aria-label="Chiudi">×</button>
    <p class="et">[ Ritiro in negozio ]</p>
    <h2 id="t-prenota">${esc(nome)}</h2>
    <label>Nome e cognome<input name="Nome" required autocomplete="name"></label>
    <label>Telefono<input name="Telefono" type="tel" required autocomplete="tel"></label>
    <label>${b.usata ? 'Quando vorresti passare?' : 'Taglia o altezza'}<input name="${b.usata ? 'Quando' : 'Taglia o altezza'}"></label>
    <label>Messaggio<textarea name="Messaggio" rows="3"></textarea></label>
    <button class="btn pieno largo" type="submit"><span>Prepara la mail</span><i>${freccia}</i></button>
    <p class="nota">Si apre il tuo programma di posta con la richiesta già scritta: controlla e premi invia. La bici è riservata solo dopo la nostra conferma. <a href="${base}privacy.html">Privacy</a></p>
  </form>
</dialog>
${b.usata ? '<dialog class="lente" aria-label="Foto ingrandita"><button type="button" class="chiudi" data-chiudi aria-label="Chiudi">×</button><img alt=""></dialog>' : ''}

<section class="catalogo simili">
  <h2 class="titolo">Guarda anche</h2>
  <div class="griglia-card">${simili.map(x => card(base, x, dati)).join('')}</div>
</section>`;
  return {
    titolo: `${nome}${b.usata ? ' usata' : ''} · Patrick Bike Lavis`,
    descrizione: b.usata ? `${nome} usata${b.taglia ? `, taglia ${b.taglia}` : ''}: ${b.dettagli.slice(0, 2).join(', ')}. In negozio a Lavis.` : `${nome} da Patrick Bike a Lavis: prenota e ritira in negozio.`,
    corpo
  };
}
