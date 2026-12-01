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
for(const b of usate){
  for(let i=0;i<b.foto.length;i++){
    const f=await hd(trova(b.foto[i]));
    const base=await sharp(f).rotate().toColourspace('srgb').removeAlpha().toBuffer();
    const m=await sharp(base).metadata();
    const primo=/8612|8627|9800/.test(b.foto[i]); // dettagli: niente correzione sul muro
    let img=sharp(base);
    if(!primo){ // bilanciamento del bianco misurato sul muro (angoli in alto)
      const {data,info}=await sharp(base).resize(200,200,{fit:'fill'}).raw().toBuffer({resolveWithObject:true});
      const ch=[[],[],[]];
      for(let y=4;y<40;y++)for(let x=4;x<196;x++){const p=(y*200+x)*info.channels; if(x>50&&x<150)continue; if(data[p]+data[p+1]+data[p+2]>330) for(let c=0;c<3;c++)ch[c].push(data[p+c]);}
      if(ch[0].length>200){ const [r,g,bl]=ch.map(mediana); const t=[213,212,209];
        const k=[t[0]/r,t[1]/g,t[2]/bl].map(v=>Math.max(.8,Math.min(1.32,v)));
        img=img.linear(k,[0,0,0]); }
    }
    let buf=await img.png().toBuffer();
    // quadrate -> 4:3, centrate sulla bici
    if(!primo && m.width/m.height<1.25){
      const {data}=await sharp(buf).resize(300,300,{fit:'fill'}).greyscale().raw().toBuffer({resolveWithObject:true});
      let somma=0,peso=0; for(let y=45;y<270;y++){let n=0;for(let x=30;x<270;x++)if(data[y*300+x]<85)n++; somma+=n*y;peso+=n;}
      const h=Math.round(m.width*3/4), cy=(somma/peso)/300*m.height;
      const top=Math.max(0,Math.min(m.height-h,Math.round(cy-h*.5)));
      buf=await sharp(buf).extract({left:0,top,width:m.width,height:h}).png().toBuffer();
    }
    const W=1920,H=primo&&m.height>=m.width?1920:1440;
    const grande=await sharp(buf).resize(W,H,{fit:'cover',kernel:'lanczos3'}).modulate({saturation:1.06}).sharpen({sigma:.5}).png().toBuffer();
    await sharp(grande).webp({quality:86}).toFile(`${out}/usato/${b.slug}-${i+1}.webp`);
    await sharp(grande).resize(1100).webp({quality:84}).toFile(`${out}/usato/${b.slug}-${i+1}-s.webp`);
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
