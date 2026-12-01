// Sfondo a curve di livello dei dintorni di Lavis, da altimetria reale (AWS Terrain Tiles, dati pubblici).
import fs from 'fs'; import sharp from 'sharp';
const UA={'User-Agent':'sito-vetrina-build/1.0'};
const tx=(lon,z)=>(lon+180)/360*2**z*256;
const ty=(lat,z)=>(1-Math.log(Math.tan(lat*Math.PI/180)+1/Math.cos(lat*Math.PI/180))/Math.PI)/2*2**z*256;
const cache=new Map();
async function tile(z,x,y){const k=`${z}/${x}/${y}`; if(cache.has(k))return cache.get(k);
  const r=await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${k}.png`,{headers:UA}); if(!r.ok)throw new Error('tile '+r.status);
  const {data,info}=await sharp(Buffer.from(await r.arrayBuffer())).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const e=new Float32Array(65536); for(let i=0;i<65536;i++){const p=i*info.channels; e[i]=data[p]*256+data[p+1]+data[p+2]/256-32768;} cache.set(k,e); return e;}
// griglia di quote nx*ny sul rettangolo dato in pixel mondo, con interpolazione
async function griglia(z,x0,y0,w,h,nx,ny){
  for(let y=Math.floor(y0/256);y<=Math.floor((y0+h+1)/256);y++)for(let x=Math.floor(x0/256);x<=Math.floor((x0+w+1)/256);x++)await tile(z,x,y);
  const px=(X,Y)=>cache.get(`${z}/${Math.floor(X/256)}/${Math.floor(Y/256)}`)[(Y&255)*256+(X&255)];
  const g=new Float32Array(nx*ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const X=x0+w*i/(nx-1),Y=y0+h*j/(ny-1),x=Math.floor(X),y=Math.floor(Y),fx=X-x,fy=Y-y;
    g[j*nx+i]=px(x,y)*(1-fx)*(1-fy)+px(x+1,y)*fx*(1-fy)+px(x,y+1)*(1-fx)*fy+px(x+1,y+1)*fx*fy;}
  return g;
}
function liscia(g,nx,ny,volte){for(let k=0;k<volte;k++){const c=g.slice();for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const p=j*nx+i;g[p]=(c[p]*4+(c[p-1]+c[p+1]+c[p-nx]+c[p+nx])*2+c[p-nx-1]+c[p-nx+1]+c[p+nx-1]+c[p+nx+1])/16;}}return g;}
// curve di livello (marching squares) con angoli arrotondati
function curve(g,nx,ny,intervallo,ox,oy,W,H){
  const sx=W/(nx-1), sy=H/(ny-1); let min=1e9,max=-1e9; for(const v of g){if(v<min)min=v;if(v>max)max=v;}
  const livelli=[];
  for(let L=Math.ceil(min/intervallo)*intervallo; L<max; L+=intervallo){
    const seg=new Map(), punti=new Map();
    const inter=(k,ax,ay,av,bx,by,bv)=>{if(!punti.has(k)){const t=(L-av)/(bv-av); punti.set(k,[ox+(ax+(bx-ax)*t)*sx,oy+(ay+(by-ay)*t)*sy]);} return k;};
    const link=(a,b)=>{(seg.get(a)||seg.set(a,[]).get(a)).push(b);(seg.get(b)||seg.set(b,[]).get(b)).push(a);};
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
      const a=g[j*nx+i],b=g[j*nx+i+1],c=g[(j+1)*nx+i+1],d=g[(j+1)*nx+i];
      const m=(a>L?8:0)|(b>L?4:0)|(c>L?2:0)|(d>L?1:0); if(m===0||m===15)continue;
      const T=()=>inter(`h${i},${j}`,i,j,a,i+1,j,b), R=()=>inter(`v${i+1},${j}`,i+1,j,b,i+1,j+1,c), B=()=>inter(`h${i},${j+1}`,i,j+1,d,i+1,j+1,c), Lf=()=>inter(`v${i},${j}`,i,j,a,i,j+1,d);
      const casi={1:[[Lf,B]],2:[[B,R]],3:[[Lf,R]],4:[[T,R]],5:[[Lf,T],[B,R]],6:[[T,B]],7:[[Lf,T]],8:[[Lf,T]],9:[[T,B]],10:[[T,R],[Lf,B]],11:[[T,R]],12:[[Lf,R]],13:[[B,R]],14:[[Lf,B]]};
      for(const [p,q] of casi[m]) link(p(),q());
    }
    const usato=new Set(), linee=[];
    const cammina=s=>{const l=[s];usato.add(s);let c=s;for(;;){const n=(seg.get(c)||[]).find(v=>!usato.has(v)); if(!n){if(l.length>2&&(seg.get(c)||[]).includes(s))l.push(s);break;} l.push(n);usato.add(n);c=n;} return l;};
    for(const [k,v] of seg) if(v.length===1&&!usato.has(k)) linee.push(cammina(k));
    for(const k of seg.keys()) if(!usato.has(k)) linee.push(cammina(k));
    let d=''; for(const l of linee){ if(l.length<10)continue; const p=l.filter((_,i,a)=>i%3===0||i===a.length-1).map(k=>punti.get(k)); if(p.length<3)continue;
      const f=v=>Math.round(v*10)/10, m=(a,b)=>[f((a[0]+b[0])/2),f((a[1]+b[1])/2)];
      d+=`M${p[0].map(f).join(' ')}`; for(let i=1;i<p.length-1;i++)d+=`Q${p[i].map(f).join(' ')} ${m(p[i],p[i+1]).join(' ')}`; d+=`L${p.at(-1).map(f).join(' ')}`; }
    if(d)livelli.push({q:L,d});
  }
  return livelli;
}
const svg=(livelli,vb,principale,stile)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">${livelli.map(l=>{const p=l.q%principale===0;return `<path d="${l.d}" stroke-width="${p?stile[1]:stile[0]}"${stile[2]?` stroke-opacity="${p?stile[3]:stile[2]}"`:''}/>`}).join('')}</svg>`;
fs.mkdirSync('src/static/img',{recursive:true});

// --- sfondo generale del sito
{ const z=12, w=760, h=475, x0=tx(11.14,z)-w/2, y0=ty(46.15,z)-h/2, nx=381, ny=239;
  const g=liscia(await griglia(z,x0,y0,w,h,nx,ny),nx,ny,5);
  fs.writeFileSync('src/static/img/curve.svg',svg(curve(g,nx,ny,100,0,0,1600,1000),'0 0 1600 1000',500,[.8,1.6])); }

