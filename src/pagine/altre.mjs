import { esc, freccia, bottone, etichetta } from '../layout.mjs';
import { sezioneVisita } from './home.mjs';

const apertura = (base, { foto, et, righe, testo }) => `
<section class="apertura ${foto ? '' : 'senza-foto'}">
  ${foto ? `<img src="${base}assets/img/foto/${foto}.webp" alt="" fetchpriority="high">` : `<img class="sfondo-curve" src="${base}assets/img/curve.svg" alt="">`}
  <div class="griglia-linee" aria-hidden="true"></div>
  ${etichetta(et)}
  <h1 class="gigante" data-righe><span>${righe[0]}</span><span class="rosso">${righe[1]}</span></h1>
  ${testo ? `<p>${testo}</p>` : ''}
</section>`;

export function marchi(base, dati) {
  const conta = (lista, m) => lista.filter(b => b.marca === m).length;
  const corpo = `
${apertura(base, { foto: 'strada-curva', et: 'Marchi trattati', righe: ['I marchi', 'che montiamo'], testo: 'Vasto assortimento dei migliori marchi di bici, componenti originali, accessori e abbigliamento.' })}
<section class="marche">
  ${dati.marchiBici.map((m, i) => {
    const nu = conta(dati.nuove, m), us = conta(dati.usate, m);
    const dest = nu ? `bici.html?marca=${encodeURIComponent(m)}` : us ? `usato.html?marca=${encodeURIComponent(m)}` : 'contatti.html';
    const info = [nu && `${nu} in vetrina`, us && `${us} nell’usato`].filter(Boolean).join(' · ') || 'Chiedi in negozio';
    return `<a class="marca" href="${base}${dest}"><small>${String(i + 1).padStart(2, '0')}</small><h2>${esc(m)}</h2><p>${info}</p><i class="tondo">${freccia}</i></a>`;
  }).join('')}
</section>
<section class="componenti">
  ${etichetta('Componenti · Accessori · Abbigliamento')}
  <h2 class="titolo">E tutto il resto</h2>
  <ul>${dati.altriMarchi.map(m => `<li>${esc(m)}</li>`).join('')}</ul>
</section>`;
  return { titolo: 'Marchi trattati · Patrick Bike Lavis', descrizione: 'Cannondale, Trek, Colnago, Haibike, Winora, BH, Riese & Müller, Sinus e i marchi di componenti e abbigliamento trattati da Patrick Bike.', corpo };
}

export function contatti(base, dati) {
  const n = dati.negozio;
  const corpo = `
${apertura(base, { et: 'Contatti', righe: ['Parliamo', 'di bici'], testo: 'Una taglia, un preventivo, un tagliando: scrivici o chiamaci.' })}
<section class="contatto">
  <div class="contatto-dati">
    <a class="grande" href="tel:${n.telLink}"><small>Telefono</small>${n.tel}</a>
    <a class="grande" href="mailto:${n.email}"><small>Email</small>${n.email}</a>
    <a class="grande" href="${n.mappa}" target="_blank" rel="noopener"><small>Negozio</small>${n.via}<br>${n.cap} ${n.citta} (${n.prov})</a>
    <a class="grande" href="${n.facebook}" target="_blank" rel="noopener"><small>Social</small><span>Facebook ${freccia}</span></a>
  </div>
  <form class="modulo" data-mail="${n.email}">
    <h2>Scrivici</h2>
    <label>Nome<input name="Nome" required autocomplete="name"></label>
    <label>Telefono (facoltativo)<input name="Telefono" type="tel" autocomplete="tel"></label>
    <label>Oggetto<input name="oggetto" required></label>
    <label>Messaggio<textarea name="Messaggio" rows="5" required></textarea></label>
    <button class="btn pieno largo" type="submit"><span>Prepara la mail</span><i>${freccia}</i></button>
    <p class="nota">Si apre il tuo programma di posta con il messaggio già scritto: controlla e premi invia. Il sito non salva i tuoi dati. <a href="${base}privacy.html">Privacy</a></p>
  </form>
</section>
${sezioneVisita(base, dati)}`;
  return { titolo: 'Contatti e dove siamo · Patrick Bike Lavis', descrizione: `Patrick Bike, ${n.via}, ${n.cap} ${n.citta} (${n.prov}). Telefono ${n.tel}, ${n.email}.`, corpo };
}

export function offerte(base, dati) {
  const n = dati.negozio;
  const corpo = `
${apertura(base, { foto: 'strada-curva', et: 'In negozio', righe: ['Le offerte', 'di Patrick'] })}
<section class="promo">
  <p class="promo-numero" aria-hidden="true">−28%</p>
  <img src="${base}assets/img/foto/casco.webp" alt="Casco da bici Kask Vertigo bianco">
  <div>${etichetta('Abbigliamento')}<h2 class="titolo">Kask Vertigo<br><span class="rosso">sconto 28%</span></h2><p>Chiedi in negozio taglie e colori disponibili.</p>${bottone(`tel:${n.telLink}`, `Chiama ${n.tel}`, 'scuro')}</div>
</section>
<section class="invito"><h2 class="titolo">Altre offerte<br>in arrivo</h2>${bottone(n.facebook, 'Seguici su Facebook', 'scuro', 'target="_blank" rel="noopener"')}</section>`;
  return { titolo: 'Offerte · Patrick Bike Lavis', descrizione: 'Le offerte in negozio da Patrick Bike a Lavis.', corpo };
}

const testo = (base, titolo, html) => `${apertura(base, { et: 'Note legali', righe: titolo })}<section class="prosa">${html}</section>`;

export function privacy(base, dati) {
  const n = dati.negozio;
  return { titolo: 'Informativa privacy · Patrick Bike', descrizione: 'Informativa sul trattamento dei dati personali di Patrick Bike.', corpo: testo(base, ['Informativa', 'privacy'], `
<p>Informazioni sul trattamento dei dati personali ai sensi del Regolamento (UE) 2016/679.</p>
<h2>Titolare del trattamento</h2><p>${n.titolare}, ${n.nome}, ${n.via}, ${n.cap} ${n.citta} (${n.prov}). Telefono ${n.tel}, email <a href="mailto:${n.email}">${n.email}</a>.</p>
<h2>Quali dati trattiamo</h2><p>Il sito non raccoglie né archivia dati tramite i suoi moduli: i moduli preparano un messaggio nel tuo programma di posta. Riceviamo i tuoi dati soltanto se invii quel messaggio, se ci scrivi o se ci chiami. Il fornitore che ospita il sito può registrare dati tecnici di accesso (per esempio l’indirizzo IP) necessari al funzionamento e alla sicurezza.</p>
<h2>Perché e per quanto tempo</h2><p>Usiamo i dati per rispondere alla tua richiesta e per gestire la prenotazione o l’assistenza, per il tempo necessario a questo scopo e agli eventuali obblighi di legge.</p>
<h2>Chi può vederli</h2><p>Il titolare, i suoi collaboratori e i fornitori nominati responsabili del trattamento (per esempio per posta elettronica e manutenzione del sito).</p>
<h2>I tuoi diritti</h2><p>Puoi chiedere accesso, rettifica, cancellazione o limitazione dei dati e opporti al trattamento (artt. 15 e seguenti del Regolamento) scrivendo al titolare. Puoi inoltre presentare reclamo al Garante per la protezione dei dati personali.</p>
<h2>Collegamenti esterni</h2><p>Indicazioni stradali e Facebook aprono siti di terzi, che applicano le proprie informative.</p>`) };
}

export function cookie(base) {
  return { titolo: 'Cookie · Patrick Bike', descrizione: 'Informativa sui cookie del sito Patrick Bike.', corpo: testo(base, ['Informativa', 'cookie'], `
<p>Questo sito non usa cookie di profilazione, strumenti di statistica né contenuti incorporati da terze parti. Per questo non mostra alcun banner.</p>
<p>Font, immagini e mappe sono caricati dal sito stesso. Se segui un collegamento verso un sito esterno (mappe, Facebook), valgono le regole di quel sito.</p>`) };
}

export function crediti(base, dati) {
  return { titolo: 'Crediti · Patrick Bike', descrizione: 'Autori e licenze delle fotografie d’ambiente e fonti delle curve di livello.', corpo: testo(base, ['Crediti', 'e fonti'], `
<p>Le foto d’ambiente provengono da Wikimedia Commons. Sul sito sono ridimensionate, ritagliate e in alcuni punti mostrate in bianco e nero.</p>
<ul>${dati.crediti.map(c => `<li><a href="${esc(c.pagina)}" target="_blank" rel="noopener">${esc(c.titolo)}</a>, di ${esc(c.autore)}, licenza ${esc(c.licenza)}</li>`).join('')}</ul>
<h2>Curve di livello</h2><p>Altimetria dei dintorni di Lavis: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain Tiles</a> (Mapzen, dati SRTM e altre fonti pubbliche).</p>
<h2>Foto delle bici</h2><p>Immagini dei produttori e fotografie del negozio, ritoccate e dove necessario ingrandite con elaborazione automatica.</p>`) };
}

export function nonTrovata(base) {
  // la 404 viene servita da qualsiasi indirizzo: i percorsi partono dalla radice
  const corpo = `${apertura('/', { et: 'Errore 404', righe: ['Strada', 'chiusa'], testo: 'La pagina che cerchi non c’è più.' })}<section class="invito"><h2 class="titolo">Torna in pista</h2>${bottone('/index.html', 'Pagina iniziale', 'scuro')}</section>`;
  return { titolo: 'Pagina non trovata · Patrick Bike', descrizione: 'Pagina non trovata.', corpo, base: '/' };
}
