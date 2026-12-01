import { esc, freccia, bottone, etichetta, stacco } from '../layout.mjs';
import { sezioneVisita } from './home.mjs';

// Punti sulla bici (percentuali sull'immagine della Cannondale Moterra).
// I testi sono consigli generali: da far approvare al negozio.
export const PARTI = [
  { id: 'freni', nome: 'Freni', x: 82.5, y: 62, segnali: ['Fischiano o vibrano in frenata', 'La leva affonda troppo', 'Pastiglie o pattini consumati'] },
  { id: 'trasmissione', nome: 'Trasmissione', x: 17, y: 69, segnali: ['La catena salta o scricchiola', 'Il cambio è impreciso', 'Catena o corone usurate'] },
  { id: 'ruote', nome: 'Ruote e gomme', x: 80, y: 37.5, segnali: ['La ruota gira storta', 'Raggi lenti o rotti', 'Battistrada consumato o tagli sul fianco'] },
  { id: 'sospensioni', nome: 'Sospensioni', x: 45.5, y: 38, segnali: ['Olio sugli steli', 'Corsa dura o che affonda', 'Rumori o giochi nei leveraggi'] },
  { id: 'motore', nome: 'Motore e batteria', x: 41, y: 69, segnali: ['Errori sul display', 'Autonomia calata di netto', 'Assistenza che va a strappi'] },
  { id: 'sterzo', nome: 'Sterzo e comandi', x: 62.5, y: 6.5, segnali: ['Gioco o scatti nello sterzo', 'Cavi e guaine rovinati', 'Manubrio non allineato'] },
  { id: 'sella', nome: 'Sella e posizione', x: 33, y: 6, segnali: ['Fastidi a ginocchia, schiena o mani', 'Reggisella che scende o si blocca', 'Sella consumata o storta'] }
];

const ruota = () => {
  const raggi = Array.from({ length: 24 }, (_, i) => {
    const a = i / 24 * Math.PI * 2, b = a + (i % 2 ? .85 : -.85);
    return `M${(100 + 12 * Math.cos(b)).toFixed(1)} ${(100 + 12 * Math.sin(b)).toFixed(1)}L${(100 + 80 * Math.cos(a)).toFixed(1)} ${(100 + 80 * Math.sin(a)).toFixed(1)}`;
  }).join('');
  return `<svg class="ruota" viewBox="0 0 200 200" aria-hidden="true"><circle class="gomma" cx="100" cy="100" r="91"/><circle class="cerchio" cx="100" cy="100" r="80"/><path class="raggi" d="${raggi}"/><circle class="mozzo" cx="100" cy="100" r="13"/><circle class="perno" cx="100" cy="100" r="4"/><path class="valvola" d="M100 20v13"/></svg>`;
};

export function officina(base, dati) {
  const n = dati.negozio;
  const m = dati.misure['cannondale-moterra-lt-1'];
  const corpo = `
<section class="apertura">
  <img src="${base}assets/img/foto/attrezzi.webp" alt="" fetchpriority="high">
  <div class="griglia-linee" aria-hidden="true"></div>
  ${etichetta('Assistenza a Lavis')}
  <h1 class="gigante" data-righe><span>Officina</span><span class="rosso">Patrick Bike</span></h1>
  <p>Perché la tua bici sia sempre sicura e pronta per essere usata.</p>
  <div class="azioni">${bottone(`tel:${n.telLink}`, 'Chiama l’officina', 'pieno')}${bottone('#richiesta', 'Descrivi il problema')}</div>
</section>

${stacco}

<section class="cavalletto" aria-labelledby="t-cavalletto">
  <header>
    ${etichetta('La bici sul cavalletto')}
    <h2 id="t-cavalletto" class="titolo">Cosa non va?</h2>
    <p>Tocca un punto della bici e guarda i segnali da non ignorare.</p>
  </header>
  <div class="cavalletto-corpo">
    <div class="cavalletto-bici">
      <div class="cavalletto-foto">
        <img src="${base}assets/img/nuove/cannondale-moterra-lt-1.webp" alt="Mountain bike elettrica con i punti di controllo" width="${m[0]}" height="${m[1]}" loading="lazy">
        ${PARTI.map((p, i) => `<button type="button" class="mirino-bici" style="left:${p.x}%;top:${p.y}%" data-parte="${p.id}" aria-pressed="${!i}" aria-label="${p.nome}"><span>${i + 1}</span></button>`).join('')}
      </div>
    </div>
    <div class="cavalletto-pannello">
      <div class="cavalletto-voci" role="group" aria-label="Parti della bici">
        ${PARTI.map((p, i) => `<button type="button" data-parte="${p.id}" aria-pressed="${!i}"><i>${i + 1}</i>${p.nome}</button>`).join('')}
      </div>
      ${PARTI.map((p, i) => `<article class="scheda-parte" data-scheda="${p.id}"${i ? ' hidden' : ''}>
        <h3>${p.nome}</h3>
        <ul>${p.segnali.map(s => `<li>${s}</li>`).join('')}</ul>
        <a class="btn pieno" href="#richiesta" data-chiedi="${p.nome}"><span>Chiedi in officina</span><i>${freccia}</i></a>
      </article>`).join('')}
    </div>
  </div>
</section>

${stacco}

<section class="controllo" aria-labelledby="t-controllo">
  <header>
    ${etichetta('Fai da te')}
    <h2 id="t-controllo" class="titolo">Prima di uscire,<br>un minuto</h2>
    <p>Quattro controlli veloci prima di ogni giro. Se qualcosa non torna, passa in officina.</p>
  </header>
  <ol>
    ${[
      ['Aria', 'Controlla la pressione e resta nell’intervallo scritto sul fianco della gomma.'],
      ['Freni', 'Tira le leve: la frenata deve essere decisa, senza che arrivino al manubrio.'],
      ['Catena', 'Deve essere pulita e lubrificata. Se è nera e rumorosa, è ora di occuparsene.'],
      ['Serraggi', 'Ruote, manubrio e sella ben chiusi: nessun gioco e nessun rumore.']
    ].map(([t, d], i) => `<li><b>${String(i + 1).padStart(2, '0')}</b><h3>${t}</h3><p>${d}</p></li>`).join('')}
  </ol>
</section>

${stacco}

<section class="banco">
  <div class="banco-foto"><img src="${base}assets/img/foto/trasmissione.webp" alt="Primo piano di pignoni, catena e cambio di una bici da corsa" loading="lazy"><div class="griglia-linee" aria-hidden="true"></div></div>
  <div class="banco-testo">
    ${etichetta('Al banco')}
    <h2 class="titolo">Patrick<br>e Ugo</h2>
    <p>Mettono a tua completa disposizione la passione, la competenza professionale, la pazienza e la cortesia.</p>
    <ol class="passi">
      <li><b>1</b><span><strong>Chiama o scrivi.</strong> Racconta cosa succede alla tua bici.</span></li>
      <li><b>2</b><span><strong>Portala a Lavis.</strong> ${n.via}.</span></li>
      <li><b>3</b><span><strong>Torna in sella.</strong> La ritiri in negozio.</span></li>
    </ol>
  </div>
</section>

${stacco}

<section class="valori" aria-label="Come lavoriamo">
  ${['Passione', 'Competenza', 'Pazienza', 'Cortesia'].map(v => `<div>${ruota()}<h2>${v}</h2></div>`).join('')}
</section>

${stacco}

<section class="richiesta" id="richiesta" aria-labelledby="t-richiesta">
  <div>
    ${etichetta('Richiesta di intervento')}
    <h2 id="t-richiesta" class="titolo">Descrivi<br>il problema</h2>
    <p>Prepariamo la mail per te: controllala e inviala. Ti ricontattiamo noi.</p>
    <a class="telefono" href="tel:${n.telLink}"><small>Preferisci parlare?</small>${n.tel}</a>
  </div>
  <form data-mail="${n.email}" data-oggetto="Officina: richiesta di intervento">
    <label>Che bici è?<select name="Bici" required><option value="">Scegli</option><option>Da corsa</option><option>Gravel</option><option>MTB</option><option>E-bike</option><option>Città o trekking</option></select></label>
    <fieldset><legend>Cosa ti preoccupa?</legend>
      <div>${PARTI.map(p => `<label class="spunta"><input type="checkbox" name="Parte" value="${esc(p.nome)}"><span>${p.nome}</span></label>`).join('')}</div>
    </fieldset>
    <label>Cosa succede?<textarea name="Descrizione" rows="4" required></textarea></label>
    <div class="due">
      <label>Nome<input name="Nome" required autocomplete="name"></label>
      <label>Telefono<input name="Telefono" type="tel" required autocomplete="tel"></label>
    </div>
    <button class="btn pieno largo" type="submit"><span>Prepara la mail</span><i>${freccia}</i></button>
    <p class="nota">Il sito non salva i tuoi dati. <a href="${base}privacy.html">Privacy</a></p>
  </form>
</section>
${stacco}

${sezioneVisita(base, dati)}`;
  return { titolo: 'Officina e assistenza bici a Lavis · Patrick Bike', descrizione: 'Assistenza biciclette a Lavis, Trento: freni, trasmissione, ruote, e-bike. In officina ci sono Patrick e Ugo.', corpo };
}
