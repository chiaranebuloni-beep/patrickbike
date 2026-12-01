// Prepara le immagini del sito partendo da originali/ (non vengono mai modificati).
import sharp from 'sharp'; import fs from 'fs';
import { execFileSync } from 'child_process';
import { togliBianco } from './chiave.mjs';
import { nuove, usate } from '../src/dati.mjs';
const out='src/static/img'; for(const d of ['nuove','usato','foto']) fs.mkdirSync(`${out}/${d}`,{recursive:true});
const trova=n=>'originali/'+fs.readdirSync('originali').find(f=>f.replace(/\.[^.]+$/,'')===n);
const misure={};

// foto piccole: ingrandite 4x con la super risoluzione di macOS (una volta sola, in originali-hd/)
fs.mkdirSync('originali-hd',{recursive:true});
async function hd(file){
  const m=await sharp(file).metadata();
  if(Math.max(m.width,m.height)>=2000) return file;
  const dest='originali-hd/'+file.split('/').pop().replace(/\.[^.]+$/,'')+'.png';
  if(!fs.existsSync(dest)){
    if(!fs.existsSync('originali-hd/.ingrandisci')) execFileSync('swiftc',['-O','-parse-as-library','-o','originali-hd/.ingrandisci','tools/ingrandisci.swift']);
    execFileSync('originali-hd/.ingrandisci',['originali-hd',file],{stdio:['ignore','ignore','ignore']});
    if(!fs.existsSync(dest)) throw new Error('ingrandimento non riuscito: '+file);
  }
  return dest;
}

for(const b of nuove){
  let png=await togliBianco(await hd('originali/'+b.file));
  if(b.ombra){ // l'ombra chiara a terra diventa un'ombra scura
    const {data,info}=await sharp(png).raw().toBuffer({resolveWithObject:true});
    for(let y=Math.floor(info.height*b.ombra);y<info.height;y++)for(let x=0;x<info.width;x++){const p=(y*info.width+x)*4;const mx=Math.max(data[p],data[p+1],data[p+2]),mn=Math.min(data[p],data[p+1],data[p+2]);
      if(mx-mn<16&&mn>95){data[p+3]=Math.round(data[p+3]*Math.max(0,(215-mn)/200));data[p]=data[p+1]=data[p+2]=0;}}
    png=await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).png().toBuffer();
    png=await sharp(png).trim({threshold:8}).png().toBuffer();
  }
  const m=await sharp(png).metadata();
  for(const [s,w] of [['',2400],['-s',1100]]) await sharp(png).resize({width:Math.min(w,m.width)}).webp({quality:92,alphaQuality:100,effort:5}).toFile(`${out}/nuove/${b.slug}${s}.webp`);
  misure[b.slug]=[m.width,m.height];
}

const mediana=a=>{a.sort((x,y)=>x-y);return a[a.length>>1]};
const dettaglio=n=>/8612|8627|9800/.test(n); // primi piani: restano foto, senza scontorno
// bilanciamento del bianco misurato sul muro (angoli in alto)
async function correggi(f, primo){
  const base=await sharp(f).rotate().toColourspace('srgb').removeAlpha().toBuffer();
  let img=sharp(base);
  if(!primo){
    const {data,info}=await sharp(base).resize(200,200,{fit:'fill'}).raw().toBuffer({resolveWithObject:true});
    const ch=[[],[],[]];
    for(let y=4;y<40;y++)for(let x=4;x<196;x++){const p=(y*200+x)*info.channels; if(x>50&&x<150)continue; if(data[p]+data[p+1]+data[p+2]>330) for(let c=0;c<3;c++)ch[c].push(data[p+c]);}
    if(ch[0].length>200){ const [r,g,bl]=ch.map(mediana); const t=[213,212,209];
      img=img.linear([t[0]/r,t[1]/g,t[2]/bl].map(v=>Math.max(.8,Math.min(1.32,v))),[0,0,0]); }
  }
  return img.modulate({saturation:1.06}).png().toBuffer();
}

// 1) prepara le foto e fa calcolare al modello le maschere che mancano
const cartella='originali-hd/scontorni'; fs.mkdirSync(cartella,{recursive:true});
const daFare=[];
for(const b of usate) for(let i=0;i<b.foto.length;i++){
  if(dettaglio(b.foto[i])) continue;
  const dentro=`${cartella}/${b.foto[i]}.png`, alfa=`${cartella}/${b.foto[i]}-alfa.png`;
  if(!fs.existsSync(dentro)) await sharp(await correggi(await hd(trova(b.foto[i])),false)).resize({width:2048,height:2048,fit:'inside',withoutEnlargement:true}).png().toFile(dentro);
  if(!fs.existsSync(alfa)) daFare.push([dentro,alfa]);
}
if(daFare.length){
  console.log(`scontorno di ${daFare.length} foto (servono alcuni minuti)…`);
  fs.writeFileSync(`${cartella}/lista.json`,JSON.stringify(daFare));
  execFileSync('node',['tools/scontorno/scontorna.mjs',`${cartella}/lista.json`],{stdio:'inherit'});
}

// toglie i frammenti staccati dalla bici (foglie, sassi)
function soloBici(a,W,H){
  const visto=new Uint8Array(W*H), pezzi=[];
  for(let s=0;s<W*H;s++){ if(visto[s]||a[s]<40)continue; const comp=[s]; visto[s]=1;
    for(let k=0;k<comp.length;k++){const p=comp[k],x=p%W; for(const q of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]) if(q>=0&&q<W*H&&!visto[q]&&a[q]>=40){visto[q]=1;comp.push(q);}}
    pezzi.push(comp); }
  const max=Math.max(...pezzi.map(c=>c.length)), tieni=new Uint8Array(W*H);
  for(const c of pezzi) if(c.length>max*.01) for(const p of c) tieni[p]=1;
  // un filo di margine attorno ai pezzi tenuti, per non perdere i bordi morbidi
  for(let k=0;k<2;k++){const t=tieni.slice(); for(let p=0;p<W*H;p++) if(!t[p]&&(t[p-1]||t[p+1]||t[p-W]||t[p+W])) tieni[p]=1;}
  for(let p=0;p<W*H;p++) if(!tieni[p]) a[p]=0;
  return a;
}

// 2) compone le immagini del sito
for(const b of usate){
  for(let i=0;i<b.foto.length;i++){
    const nome=`${out}/usato/${b.slug}-${i+1}`;
    let png, w=1920, ws=1100;
    if(dettaglio(b.foto[i])){
      const buf=await correggi(await hd(trova(b.foto[i])),true); const m=await sharp(buf).metadata();
      png=await sharp(buf).resize(1920,m.height>=m.width?1920:1440,{fit:'cover'}).png().toBuffer();
    } else {
      const dentro=`${cartella}/${b.foto[i]}.png`;
      const {data,info}=await sharp(dentro).removeAlpha().raw().toBuffer({resolveWithObject:true});
      const W=info.width,H=info.height;
      const a=soloBici(await sharp(`${cartella}/${b.foto[i]}-alfa.png`).extractChannel(0).raw().toBuffer(),W,H);
      const rgba=Buffer.alloc(W*H*4);
      for(let p=0;p<W*H;p++){rgba[p*4]=data[p*3];rgba[p*4+1]=data[p*3+1];rgba[p*4+2]=data[p*3+2];rgba[p*4+3]=a[p]<10?0:a[p];}
      png=await sharp(await sharp(rgba,{raw:{width:W,height:H,channels:4}}).png().toBuffer()).trim({threshold:8}).png().toBuffer();
      misure[`${b.slug}-${i+1}`]=await sharp(png).metadata().then(m=>[m.width,m.height]);
    }
    await sharp(png).resize({width:w,withoutEnlargement:true}).webp({quality:88,alphaQuality:100}).toFile(`${nome}.webp`);
    await sharp(png).resize({width:ws,withoutEnlargement:true}).webp({quality:86,alphaQuality:100}).toFile(`${nome}-s.webp`);
  }
}

for(const f of fs.readdirSync('originali/stock').filter(f=>f!=='attrezzi.jpg')){
  const n=f.replace('.jpg','');
  await sharp('originali/stock/'+f).resize({width:2880,withoutEnlargement:true}).webp({quality:82}).toFile(`${out}/foto/${n}.webp`);
  await sharp('originali/stock/'+f).resize({width:1400}).webp({quality:82}).toFile(`${out}/foto/${n}-s.webp`);
}
// attrezzi: via la parte alta della foto originale (cartello di un'altra officina)
{ const m=await sharp('originali/stock/attrezzi.jpg').metadata(); const top=Math.round(m.height*.23);
  const b=await sharp('originali/stock/attrezzi.jpg').extract({left:0,top,width:m.width,height:m.height-top}).toBuffer();
  await sharp(b).resize({width:2400}).webp({quality:84}).toFile(`${out}/foto/attrezzi.webp`);
  await sharp(b).resize({width:1400}).webp({quality:82}).toFile(`${out}/foto/attrezzi-s.webp`); }
// casco in offerta: solo il casco (il testo lo scrive la pagina), scontornato con Vision di macOS
{ const grande=await hd('originali/offerta-caschi-kask-vertigo.png');
  if(!fs.existsSync('originali-hd/.soggetto')) execFileSync('swiftc',['-O','-o','originali-hd/.soggetto','tools/soggetto.swift']);
  await sharp(grande).extract({left:2160,top:160,width:1816,height:1360}).png().toFile('originali-hd/casco-ritaglio.png');
  execFileSync('originali-hd/.soggetto',['originali-hd/casco-ritaglio.png','originali-hd/casco-scontornato.png'],{stdio:'ignore'});
  const {data,info}=await sharp('originali-hd/casco-scontornato.png').raw().toBuffer({resolveWithObject:true});
  // bordo stretto di un paio di pixel: via l'alone chiaro
  const alfa=await sharp('originali-hd/casco-scontornato.png').extractChannel(3).blur(2).linear(2.2,-200).raw().toBuffer();
  const passo=alfa.length/(info.width*info.height);
  for(let p=0;p<info.width*info.height;p++) data[p*4+3]=Math.min(data[p*4+3],alfa[p*passo]);
  await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).webp({quality:92,alphaQuality:100}).toFile(`${out}/foto/casco.webp`); }
fs.writeFileSync('src/misure.json',JSON.stringify(misure));
console.log('immagini pronte');
