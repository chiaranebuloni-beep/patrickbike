// Genera il sito statico in sito/ a partire da src/. Uso: npm run build
import fs from 'fs';
import path from 'path';
import { negozio, categorie, nuove, usate, marchiBici, altriMarchi } from '../src/dati.mjs';
import home from '../src/pagine/home.mjs';
import { elenco, scheda } from '../src/pagine/bici.mjs';
import { marchi, contatti, offerte, privacy, cookie, crediti, nonTrovata } from '../src/pagine/altre.mjs';
import { officina } from '../src/pagine/officina.mjs';
import { pagina } from '../src/layout.mjs';

const OUT = 'sito';
const leggi = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const dati = {
  negozio, categorie, nuove, usate, marchiBici, altriMarchi,
  crediti: leggi('src/crediti.json'), misure: leggi('src/misure.json')
};

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(`${OUT}/assets/font`, { recursive: true });
fs.cpSync('src/static', `${OUT}/assets`, { recursive: true, filter: f => !/foto[\\/](salto|cresta)(-s)?\.webp$/.test(f) });
fs.copyFileSync('src/stile.css', `${OUT}/assets/stile.css`);
fs.copyFileSync('src/app.js', `${OUT}/assets/app.js`);
for (const f of ['gsap/dist/gsap.min.js', 'gsap/dist/ScrollTrigger.min.js', 'lenis/dist/lenis.min.js'])
  fs.copyFileSync(`node_modules/${f}`, `${OUT}/assets/${path.basename(f)}`);
for (const s of ['latin', 'latin-ext']) {
  fs.copyFileSync(`node_modules/@fontsource-variable/archivo/files/archivo-${s}-standard-italic.woff2`, `${OUT}/assets/font/archivo-${s}.woff2`);
  fs.copyFileSync(`node_modules/@fontsource-variable/inter/files/inter-${s}-wght-normal.woff2`, `${OUT}/assets/font/inter-${s}.woff2`);
}

let n = 0;
const scrivi = (file, def) => {
  const base = '../'.repeat(file.split('/').length - 1);
  fs.mkdirSync(path.dirname(`${OUT}/${file}`), { recursive: true });
  fs.writeFileSync(`${OUT}/${file}`, pagina({ base, ...def(base), file, dati }));
  n++;
};

scrivi('index.html', b => home(b, dati));
scrivi('bici.html', b => elenco(b, dati, false));
scrivi('usato.html', b => elenco(b, dati, true));
for (const bici of [...nuove, ...usate])
  scrivi(`${bici.usata ? 'usato' : 'bici'}/${bici.slug}.html`, b => scheda(b, dati, bici));
for (const [file, fn] of Object.entries({
  'marchi.html': marchi, 'officina.html': officina, 'contatti.html': contatti,
  'offerte.html': offerte, 'privacy.html': privacy, 'cookie.html': cookie, 'crediti.html': crediti, '404.html': nonTrovata
})) scrivi(file, b => fn(b, dati));

console.log(`${n} pagine in ${OUT}/`);
