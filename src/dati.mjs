// Contenuti del sito. Fonte: www.patrickbike.it (rilevato il 01/12/2026).
export const negozio = {
  nome: 'Patrick Bike', via: 'Via Nazionale, 60', cap: '38015', citta: 'Lavis', prov: 'TN',
  tel: '0461 240200', telLink: '+390461240200', email: 'info@patrickbike.it',
  facebook: 'https://www.facebook.com/patrickbikelavis/', lat: 46.13848, lon: 11.10942,
  mappa: 'https://www.google.com/maps/search/?api=1&query=46.13848%2C11.10942',
  titolare: 'Patrick Dalvit'
};

export const categorie = {
  corsa:  { nome: 'Corsa',  testo: 'Carbonio, aerodinamica e leggerezza per chi guarda il cronometro.' },
  gravel: { nome: 'Gravel', testo: 'Quando l’asfalto finisce e la voglia di pedalare no.' },
  mtb:    { nome: 'MTB',    testo: 'Radici, sassi e discese: il bosco è il tuo campo di gioco.' },
  ebike:  { nome: 'E-bike', testo: 'Più salita, più strada, più giri. Con il motore dalla tua parte.' }
};

// Bici nuove: quelle in evidenza sulla home del sito attuale. file = nome in originali/
export const nuove = [
  { slug:'cannondale-supersix-evo-1', marca:'Cannondale', modello:'SuperSix EVO 1', cat:'corsa', file:'C26_C1117GU_SuperSix_EVO_1_PLT_PD.png' },
  { slug:'trek-madone-slr-9', marca:'Trek', modello:'Madone SLR 9', cat:'corsa', file:'TREK-MADONE-SLR9.png' },
  { slug:'cannondale-topstone-carbon-1-axs', marca:'Cannondale', modello:'Topstone Carbon 1 AXS', cat:'gravel', file:'C25_C15305U_Topstone_Crb_1_AXS_PYW_PD.png' },
  { slug:'cannondale-moterra-lt-1', marca:'Cannondale', modello:'Moterra LT 1', cat:'ebike', file:'C25_C65134U_Moterra_LT_1_EU_TSK_PD.png' },
  { slug:'trek-rail-98', marca:'Trek', modello:'Rail 9.8', cat:'ebike', file:'Trek-Rail-98.png' },
  { slug:'haibike-allmtn-cf-9', marca:'Haibike', modello:'AllMtn CF 9', cat:'ebike', file:'HAIBIKE_MY25_ALLMTN-CF-9.png', ombra:.862 },
  { slug:'haibike-nduro-8', marca:'Haibike', modello:'Nduro 8 Freeride', cat:'ebike', file:'Haibike_MY25_NDURO-8_Mullet_90_HNCT1.png', ombra:.862 },
  { slug:'winora-yucatan-x10', marca:'Winora', modello:'Yucatan X10', cat:'ebike', file:'WINORA_MY26_Yucatan-X10-HIGH_C1_27.5Inch_90_WYAT1.png', ombra:.9 }
];

// Usato: testi del sito attuale, con i soli refusi corretti.
const u = (slug, marca, modello, cat, taglia, tipo, foto, dettagli) => ({ slug, marca, modello, cat, taglia, tipo, foto, dettagli, usata: true });
export const usate = [
  u('trek-fuel-exe-98-axs','Trek','Fuel EXe 9.8 AXS','ebike','M','MTB elettrica',['IMG_9798','IMG_9799','IMG_9800'],
    ['Motore TQ 50 Nm nuovo, batteria da 360 Wh','Gruppo SRAM GX AXS 12v','Freni SRAM Code R, pinze a 4 pistoni','Forcella RockShox Lyrik','Ammortizzatore RockShox Deluxe Select+','Attacco e piega manubrio integrati in full carbon','Sella Giant Fleet SL','Ruote Race Face AR 25']),
  u('trek-top-fuel-98-xt','Trek','Top Fuel 9.8 XT','mtb','M/L','MTB, pari al nuovo',['IMG_0754','IMG_0753'],
    ['Gruppo Shimano XT 1x12, 30 / 11-51','Freni Shimano XT a 4 pistoni','Forcella RockShox Spyke Ultimate','Ammortizzatore Fox Float X2','Reggisella telescopico Bontrager Line Pro','Ruote 29" Line Comp 30','Piega manubrio integrata Syncros','Sella Bontrager Verse Comp','Pedali Crankbrothers Eggbeater 3']),
  u('scott-cross-10','Scott','Cross 10','ebike','XS','E-bike trekking',['IMG_8625','IMG_8626','IMG_8627'],
    ['Motore Bosch Performance CX Gen4, batteria da 625 Wh','Gruppo Shimano Deore 1x, cassetta 11-42','Freni a 2 pistoni','Forcella SR Suntour 80 mm']),
  u('cube-nuroad-pro','Cube','Nuroad Pro','gravel','M','Gravel in alluminio',['IMG_8630','IMG_8631'],
    ['Telaio in alluminio, forcella in carbonio','Shimano GRX, leve Tiagra 2x10, 30-46 / 11-36','Freni a disco meccanici TRP','Coperture Schwalbe G-One 700x40','Componentistica Cube in alluminio']),
  u('giant-tcr-pro-2','Giant','TCR Pro 2','corsa','XS','Bici da corsa',['785eca4e-d7ad-4e9d-8442-0037b37180ff','7aa932b0-4c7a-4cec-bfc4-a72cc923d241'],
    ['Gruppo Shimano 105 2x12, 52/36 e cassetta 11-34','Ruote Giant SLR full carbon, profilo 40 mm','Reggisella Giant full carbon','Attacco e piega manubrio Giant in alluminio','Sella Giant Fleet']),
  u('scott-foil','Scott','Foil','corsa','L','Corsa in carbonio',['IMG_0752','IMG_0751'],
    ['Gruppo SRAM Rival AXS 2x12, 33-46 / 10-30','Reggisella Syncros in carbonio','Piega integrata Syncros in carbonio','Ruote Zipp 303 S','Sella Shimano Pro Stealth']),
  u('trek-emonda-slr-7-axs','Trek','Émonda SLR 7 AXS','corsa','52','Corsa in carbonio',['IMG_0748','IMG_0747'],
    ['Gruppo SRAM Force AXS 2x12, 35-48 / 10-33','Reggisella Trek in carbonio','Piega integrata Aeolus XXX','Ruote Aeolus Pro 37','Pedali Look Keo 2 Max','Sella Bontrager Aeolus Elite']),
  u('trek-emonda-slr-7','Trek','Émonda SLR 7','corsa','54','Corsa in carbonio',['IMG_0750','IMG_0749'],
    ['Gruppo Shimano Ultegra 2x11, 52-36 / 11-34','Reggisella Bontrager in carbonio','Piega manubrio Bontrager XXX in carbonio','Attacco manubrio Bontrager Aeolus Elite','Ruote Bontrager Aeolus Comp 5','Sella Montrose Elite']),
  u('colnago-c64','Colnago','C64','corsa','52s','Telaio full carbon',['IMG_9779','IMG_9780'],
    ['Gruppo Shimano Ultegra 2x11, 34/50 e pacco pignoni 11/32','Reggisella Colnago in carbonio','Attacco e piega manubrio Bontrager RL','Ruote Fulcrum Racing 4','Sella Selle Italia SLR Ti']),
  u('specialized-tarmac-sl5','Specialized','Tarmac SL5','corsa','54','Corsa full carbon',['IMG_8632','IMG_8633'],
    ['Gruppo Shimano Ultegra 2x11, 50-34 e cassetta 11-32','Reggisella in carbonio','Attacco e piega manubrio in carbonio','Ruote Roval Rapide CL 40','Sella Selle San Marco Aspide']),
  u('battaglin-c11','Battaglin','C11','corsa',null,'Bici da corsa',['IMG_9777','IMG_9778'],
    ['Gruppo Campagnolo Veloce 3x10','Ruote DT Swiss RR 1450','Reggisella, attacco e piega manubrio FSA in alluminio','Sella Fizik Tundra','Pedali doppio uso']),
  u('cannondale-topstone-2','Cannondale','Topstone 2','gravel','M','Gravel in alluminio',['IMG_0745','IMG_0744'],
    ['Gruppo Shimano GRX 2x10, 30-46 / 11-34','Freni a disco idraulici','Reggisella e attacco manubrio Cannondale in alluminio','Ruote 28" WTB, coperture 700x37','Sella Fabric','Pedali doppio uso']),
  u('winora-yucatan-8','Winora','Yucatan 8','ebike','50','E-bike trekking',['IMG_8610','IMG_8611','IMG_8612'],
    ['Motore Yamaha PW-ST, batteria da 500 Wh','Gruppo Shimano Acera 1x8, 11-34','Freni a 2 pistoni','Forcella SR Suntour 100 mm','Luci LED, parafanghi, portapacchi posteriore e cavalletto']),
  u('world-dimension-crystal','World Dimension','Crystal','ebike','S','E-bike trekking',['IMG_8628','IMG_8629'],
    ['Motore Bafang, batteria da 400 Wh','Gruppo Shimano Acera 1x7, 14-34','Freni a pattino','Forcella ammortizzata, manubrio alto e rialzato','Sella Selle Royal Feel','Cestello anteriore, portapacchi, parafanghi, copricatena integrale e cavalletto']),
  u('giant-fathom','Giant','Fathom','mtb','S','MTB in alluminio',['IMG_9787','IMG_9789'],
    ['Telaio in alluminio','Gruppo SRAM NX nuovo, corona 32 e pacco pignoni 10/50','Forcella SR Suntour Aion, steli 35, escursione 140 mm','Reggisella, attacco e piega manubrio Giant in alluminio','Freni Shimano MT200 con pinze MT400 nuove']),
  u('bmc-teamelite-te02','BMC','Teamelite TE02','mtb','S','MTB full carbon',['IMG_9790','IMG_9791'],
    ['Gruppo SRAM X0 1x11, corona 32 e pacco pignoni 10/42','Forcella Fox Evolution 100 mm con blocco al manubrio','Reggisella, attacco e piega manubrio in alluminio','Freni Magura MT5 a 4 pistoni','Ruote DT Swiss / Noxon Nitro 29"','Sella Fizik Tundra'])
];
usate.find(b=>b.slug==='bmc-teamelite-te02').dettagli[4]='Ruote Noxon Nitro 29"';

export const marchiBici = ['Cannondale','Trek','Colnago','Haibike','Winora','BH','Riese & Müller','Sinus'];
export const altriMarchi = "5th Element, 661, Alpina, Atomlab, Avid, Axo, Azonic, Bell, Briko, CamelBak, Campagnolo, Cane Creek, Castelli, Cateye, Chris King, Cinelli, Continental, Crankbrothers, Diadora, DMR, DT Swiss, e*thirteen, Easton, Elite, fi'zi:k, Finish Line, Foes, Formula, Fox, FSA, Funn, Fusion, Giant, Grimeca, Hayes, Hope, Intense, Kore, Lazer, Lizard Skins, Look, Magura, Manitou, Marzocchi, Mavic, Maxxis, Miche, Michelin, Morewood, MRP, Nicolai, Nokian, Nokon, Northwave, Park Tool, PDC Racing, Pedro's, Polar, Progressive Suspension, Progrip, Race Face, Ridley, Ritchey, RockShox, Rohloff, RooX, RST, Rudy Project, San Marco, Schwalbe, SDG, Selle Italia, Selle Royal, Shift, Shimano, Sidi, Sigma, Spank, Sportful, SRAM, Sunn, Thomson, Tioga, Topeak, Truvativ, Tune, VDO, Vuelta, WTB, X-Fusion, Yeti".split(', ');
