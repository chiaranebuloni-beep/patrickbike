// Controlla che ogni collegamento e immagine del sito generato esista.
import fs from 'fs'; import path from 'path';
const R='sito'; let errori=0, n=0;
const file=fs.readdirSync(R,{recursive:true}).filter(f=>f.endsWith('.html'));
for(const f of file){
  const h=fs.readFileSync(path.join(R,f),'utf8').replace(/<script type="application\/(ld\+)?json"[\s\S]*?<\/script>/g,'');
  const urls=[...h.matchAll(/(?:href|src|data-foto)="([^"]+)"/g)].map(m=>m[1]);
  for(const m of h.matchAll(/srcset="([^"]+)"/g)) urls.push(...m[1].split(',').map(x=>x.trim().split(' ')[0]));
  for(const u of urls){ if(/^(https?:|mailto:|tel:|#|data:)/.test(u))continue; n++;
    const t=u.split(/[?#]/)[0]; const p=t.startsWith('/')?path.join(R,t):path.join(R,path.dirname(f),t);
    if(!fs.existsSync(p)){console.log(f,'->',u);errori++;} }
  const h1=(h.match(/<h1/g)||[]).length; if(h1!==1)console.log(f,'h1:',h1);
}
console.log(`${file.length} pagine, ${n} riferimenti, ${errori} mancanti`);
