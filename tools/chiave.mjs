// Toglie il fondo bianco dei render ufficiali (anche tra i raggi) con bordi morbidi e rifila.
// Va usato su immagini grandi (almeno ~2000 px di lato).
import sharp from 'sharp';
export async function togliBianco(file, {puro=249, minArea=90, raggio=4}={}) {
  const {data, info} = await sharp(file).flatten({background:'#fff'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const W=info.width, H=info.height, N=W*H;
  const mn=new Uint8Array(N); for(let i=0;i<N;i++) mn[i]=Math.min(data[3*i],data[3*i+1],data[3*i+2]);
  const vicini=p=>{const x=p%W; return [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W<N?p+W:-1];};
  // fondo: zone di bianco pieno abbastanza grandi o che toccano il bordo
  const fondo=new Uint8Array(N), visto=new Uint8Array(N), pila=new Int32Array(N);
  for(let s=0;s<N;s++){ if(visto[s]||mn[s]<puro) continue; let t=0; const comp=[]; pila[t++]=s; visto[s]=1; let bordo=false;
    while(t){ const p=pila[--t]; comp.push(p); const x=p%W,y=(p/W)|0; if(!x||!y||x===W-1||y===H-1) bordo=true;
      for(const q of vicini(p)) if(q>=0&&!visto[q]&&mn[q]>=puro){visto[q]=1;pila[t++]=q;} }
    if(bordo||comp.length>=minArea) for(const p of comp) fondo[p]=1; }
  // ombra chiarissima collegata al fondo
  const coda=[]; for(let p=0;p<N;p++) if(fondo[p]) coda.push(p);
  for(let i=0;i<coda.length;i++) for(const q of vicini(coda[i])) if(q>=0&&!fondo[q]&&mn[q]>=243){fondo[q]=1;coda.push(q);}
  // fascia di bordo attorno al fondo
  const dist=new Uint8Array(N); let fronte=coda;
  for(let k=1;k<=raggio;k++){ const nx=[]; for(const p of fronte) for(const q of vicini(p)) if(q>=0&&!fondo[q]&&!dist[q]){dist[q]=k;nx.push(q);} fronte=nx; }
  const out=Buffer.alloc(N*4);
  for(let p=0;p<N;p++){ let a=1;
    if(fondo[p]) a=Math.max(0,Math.min(1,(puro-mn[p])/60));
    else if(dist[p]){ // quanto il pixel è "coperto": confronto con il più scuro lì vicino
      const x=p%W,y=(p/W)|0; let f=mn[p];
      for(let dy=-raggio;dy<=raggio;dy++){const yy=y+dy; if(yy<0||yy>=H)continue; for(let dx=-raggio;dx<=raggio;dx++){const xx=x+dx; if(xx<0||xx>=W)continue; const v=mn[yy*W+xx]; if(v<f)f=v;}}
      a=Math.max(0,Math.min(1,(255-mn[p])/Math.max(14,255-f))); if(a>.9)a=1; }
    for(let c=0;c<3;c++){ let v=data[3*p+c]; if(a>0&&a<1) v=Math.max(0,Math.min(255,(v-(1-a)*255)/a)); out[4*p+c]=v; }
    out[4*p+3]=Math.round(a*255); }
  return sharp(out,{raw:{width:W,height:H,channels:4}}).png().toBuffer().then(b=>sharp(b).trim({threshold:8}).png().toBuffer());
}
