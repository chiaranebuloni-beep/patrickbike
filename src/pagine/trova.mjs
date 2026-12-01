// "Trova la tua bici": terreno, altezza, nuova o usata -> le bici del negozio che fanno al caso.
import { esc, freccia, etichetta, card } from '../layout.mjs';

const ICONE = {
  corsa: '<path d="M4 34C14 34 18 14 32 14s18 20 28 20"/><path d="M4 42h56" stroke-dasharray="6 5"/>',
  gravel: '<path d="M4 38l12-8 10 4 14-14 20 12"/><path d="M8 46h2M22 44h2M36 47h2M50 43h2M15 51h2M43 52h2"/>',
  mtb: '<path d="M4 46L22 16l10 16 8-11 20 25z"/>',
  ebike: '<path d="M36 6L16 36h14l-4 22 22-32H33z"/>'
};
const TERRENI = { corsa: 'Su asfalto', gravel: 'Sterrato e strade bianche', mtb: 'Sentieri e bosco', ebike: 'Con il motore' };

const gruppo = (base, dati, stato, titolo, lista) => `
    <section class="trova-gruppo" data-gruppo="${stato}" aria-labelledby="t-${stato}">
      <h3 id="t-${stato}"><b>${lista.length}</b> <span>${titolo}</span></h3>
      <div class="trova-lista">
        ${lista.map(b => `<div class="trovata" data-cat="${b.cat}" data-stato="${stato}" data-taglia="${esc(b.taglia || '')}">${card(base, b, dati)}<p class="misura"></p></div>`).join('')}
      </div>
      <p class="trova-vuoto" hidden>Nessuna bici ${stato === 'nuova' ? 'nuova' : 'usata'} in elenco con queste scelte. In negozio c’è altro: chiamaci.</p>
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
    <p class="nota">La taglia è un’indicazione di massima: ogni marca misura a modo suo. Quella giusta si sceglie in negozio.</p>
  </div>
  <div class="trova-risultati">
    <p class="solo-lettori" aria-live="polite" id="trova-esito"></p>
    ${gruppo(base, dati, 'nuova', 'Nuove', dati.nuove)}
    ${gruppo(base, dati, 'usata', 'Usate', dati.usate)}
    <div class="trova-piede">
      <a class="btn scuro" href="tel:${dati.negozio.telLink}"><span>Chiedi in negozio</span><i>${freccia}</i></a>
    </div>
  </div>
</section>`;
}
