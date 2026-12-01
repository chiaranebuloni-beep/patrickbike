// "Trova la tua bici": si risponde a tre domande e compaiono poche idee, in piccolo.
import { esc, freccia, etichetta, urlBici, imgBici } from '../layout.mjs';

const ICONE = {
  corsa: '<path d="M4 34C14 34 18 14 32 14s18 20 28 20"/><path d="M4 42h56" stroke-dasharray="6 5"/>',
  gravel: '<path d="M4 38l12-8 10 4 14-14 20 12"/><path d="M8 46h2M22 44h2M36 47h2M50 43h2M15 51h2M43 52h2"/>',
  mtb: '<path d="M4 46L22 16l10 16 8-11 20 25z"/>',
  ebike: '<path d="M36 6L16 36h14l-4 22 22-32H33z"/>'
};
const TERRENI = { corsa: 'Su asfalto', gravel: 'Sterrato e strade bianche', mtb: 'Sentieri e bosco', ebike: 'Con il motore' };

const idea = (base, b) => `
<a class="idea" href="${urlBici(base, b)}" data-cat="${b.cat}" data-taglia="${esc(b.taglia || '')}">
  <span class="idea-foto"><img src="${imgBici(base, b)}" alt="" loading="lazy"></span>
  <span class="idea-testo"><small>${esc(b.marca)}</small><strong>${esc(b.modello)}</strong><em></em></span>
</a>`;

const gruppo = (base, stato, titolo, pagina, lista) => `
    <section class="idee-gruppo" data-gruppo="${stato}" data-pagina="${base}${pagina}" aria-labelledby="t-${stato}">
      <header><h3 id="t-${stato}">${titolo}</h3><a class="idee-tutte" href="${base}${pagina}">Vedi tutte</a></header>
      <div class="idee">${lista.map(b => idea(base, b)).join('')}</div>
      <p class="idee-vuoto" hidden></p>
    </section>`;

export function trovaBici(base, dati, numero) {
  return `
<section class="trova" id="trova" aria-labelledby="t-trova">
  <div class="trova-domande">
    ${etichetta(`${numero} · Trova la tua bici`)}
    <h2 id="t-trova" class="titolo">Qual è la<br>tua bici?</h2>
    <fieldset>
      <legend><b>1</b> Dove pedali?</legend>
      <div class="terreno">
        ${Object.entries(TERRENI).map(([c, t], i) => `<button type="button" data-terreno="${c}" aria-pressed="${!i}"><svg viewBox="0 0 64 64" aria-hidden="true">${ICONE[c]}</svg><strong>${dati.categorie[c].nome}</strong><span>${t}</span></button>`).join('')}
      </div>
    </fieldset>
    <fieldset>
      <legend><b>2</b> Quanto sei alto?</legend>
      <div class="altezza">
        <output class="altezza-numero" for="altezza"><span>175</span> cm</output>
        <p class="altezza-taglia">Taglia indicativa <strong>M</strong></p>
        <input type="range" id="altezza" min="150" max="200" step="1" value="175" aria-label="La tua altezza in centimetri">
      </div>
    </fieldset>
    <fieldset>
      <legend><b>3</b> Nuova o usata?</legend>
      <div class="pillole stato">
        <button type="button" data-stato="" aria-pressed="true">Tutte</button>
        <button type="button" data-stato="nuova" aria-pressed="false">Nuova</button>
        <button type="button" data-stato="usata" aria-pressed="false">Usata</button>
      </div>
    </fieldset>
    <button type="button" class="btn pieno largo trova-vai" aria-controls="idee"><span>Dammi le idee</span><i>${freccia}</i></button>
    <p class="nota">La taglia è un’indicazione di massima: ogni marca misura a modo suo. Quella giusta si sceglie in negozio.</p>
  </div>
  <div class="trova-risultati" id="idee">
    <p class="solo-lettori" aria-live="polite" id="trova-esito"></p>
    <div class="trova-attesa" hidden>
      <span class="orbita" aria-hidden="true"></span>
      <p>Le tue idee<br>compaiono qui</p>
      <small>Rispondi alle tre domande e premi «Dammi le idee».</small>
    </div>
    <div class="trova-idee">
      <p class="et">[ Le nostre idee per te ]</p>
      ${gruppo(base, 'nuova', 'Nuove', 'bici.html', dati.nuove)}
      ${gruppo(base, 'usata', 'Usate', 'usato.html', dati.usate)}
      <div class="trova-niente" hidden>
        <h3></h3>
        <p></p>
        <div class="azioni">
          <button type="button" class="btn pieno" data-passa hidden><span></span><i>${freccia}</i></button>
          <a class="btn scuro" href="tel:${dati.negozio.telLink}"><span>Chiamaci</span><i>${freccia}</i></a>
        </div>
      </div>
      <p class="idee-aiuto">Non ti convince? <a href="tel:${dati.negozio.telLink}">Chiamaci: ${dati.negozio.tel}</a></p>
    </div>
  </div>
</section>`;
}
