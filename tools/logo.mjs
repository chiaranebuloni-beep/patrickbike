// Logo Patrick Bike ridisegnato in vettoriale sulle proporzioni dell'originale.
import fs from 'fs'; import sharp from 'sharp';
const rosse = [
 // P
 'M104 16H300Q332 16 332 48V282Q332 314 300 314H176V484H104Z M176 78V252H264V78Z',
 // a
 'M408 182H536Q566 182 566 212V484H405Q375 484 375 454V330Q375 300 405 300H498V244H440V278H378V212Q378 182 408 182Z M438 366V438H498V366Z',
 // t
 'M626 96H690V182H740V240H690V432H744V484H656Q626 484 626 454V240H598V182H626Z',
 // r
 'M770 182H932Q962 182 962 212V306H892V240H840V484H770Z',
 // i
 'M992 68H1062V138H992Z M992 182H1062V484H992Z',
 // c
 'M1128 182H1272Q1302 182 1302 212V292H1236V242H1168V420H1236V372H1302V454Q1302 484 1272 484H1128Q1098 484 1098 454V212Q1098 182 1128 182Z',
 // k
 'M1340 16H1410V270L1464 182H1536L1470 322L1536 484H1462L1410 374V484H1340Z'
].join(' ');
const bike = [
 // b
 'M84 488H210V576H450Q486 576 486 610V704Q486 724 466 738H84Z M210 606V702H318Q342 702 342 680V628Q342 606 318 606Z',
 // i
 'M520 516H654V552H520Z M520 576H654V738H520Z',
 // k
 'M696 488H840V640L938 576H1096L956 657L1096 738H938L840 674V738H696Z',
 // e
 'M1140 576H1470Q1506 576 1506 612V636H1370V603H1246V636H1506V666H1246V705H1506V712Q1496 738 1466 738H1140Q1104 738 1104 702V612Q1104 576 1140 576Z'
].join(' ');
const blocco = 'M30 14H84V488H1536V762H30Z';
const svg = ({fondo, scuro, rosso='#CC0000'}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fondo?'0 0 1566 776':'30 14 1506 748'}" role="img" aria-label="Patrick Bike">
${fondo?'<rect width="1566" height="776" fill="#fff"/>':''}<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="1566" height="776"><rect width="1566" height="776" fill="#fff"/><path d="${bike}" fill="#000" fill-rule="evenodd"/></mask>
<path d="${blocco}" fill="${scuro?'#fff':'#0b0b0c'}" mask="url(#m)"/>
<path d="${rosse}" fill="${rosso}" fill-rule="evenodd"/></svg>\n`;
fs.mkdirSync('src/static/img',{recursive:true}); fs.mkdirSync('logo',{recursive:true});
const v = {'patrick-bike.svg':{fondo:false,scuro:false},'patrick-bike-negativo.svg':{fondo:false,scuro:true},'patrick-bike-fondo-bianco.svg':{fondo:true,scuro:false}};
for(const [n,o] of Object.entries(v)){ fs.writeFileSync('logo/'+n,svg(o)); fs.writeFileSync('src/static/img/'+n,svg(o)); }
await sharp(Buffer.from(svg({fondo:true})),{density:220}).resize(3132).png().toFile('logo/patrick-bike-3000.png');
await sharp(Buffer.from(svg({fondo:false,scuro:true})),{density:220}).resize(3000).png().toFile('logo/patrick-bike-negativo-3000.png');
await sharp({create:{width:512,height:512,channels:4,background:'#0f0f10'}}).composite([{input:await sharp(Buffer.from(svg({scuro:true})),{density:150}).resize(440).png().toBuffer()}]).png().toFile('src/static/img/icona.png');
