/* Patrick Bike: interazioni e animazioni. Senza JavaScript il sito resta leggibile. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animato = !calmo && window.gsap && window.ScrollTrigger;
  if (animato) gsap.registerPlugin(ScrollTrigger);

  /* scorrimento morbido */
  let lenis = null;
  if (animato && window.Lenis && matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* testata e menu */
  const testata = $('.testata');
  const aggiornaTestata = () => testata.classList.toggle('piena', scrollY > 30);
  addEventListener('scroll', aggiornaTestata, { passive: true });
  aggiornaTestata();
  const ham = $('.hamburger');
  const menu = on => {
    root.classList.toggle('menu-aperto', on);
    ham.setAttribute('aria-expanded', on);
    ham.setAttribute('aria-label', on ? 'Chiudi il menu' : 'Apri il menu');
    document.body.style.overflow = on ? 'hidden' : '';
    $('main').inert = on; $('.piede').inert = on;
    lenis && (on ? lenis.stop() : lenis.start());
  };
  ham.addEventListener('click', () => menu(!root.classList.contains('menu-aperto')));
  addEventListener('keydown', e => e.key === 'Escape' && root.classList.contains('menu-aperto') && (menu(false), ham.focus()));
  matchMedia('(min-width: 901px)').addEventListener('change', e => e.matches && menu(false));

  /* titoli che riempiono la larghezza */
  const adatta = () => $$('[data-adatta]').forEach(el => {
    const box = el.closest('.eroe-titolo, .piede-nome');
    const cs = getComputedStyle(box);
    const largo = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    el.style.fontSize = '100px';
    let px = 100 * largo / el.getBoundingClientRect().width;
    if (box.classList.contains('eroe-titolo')) px = Math.min(px, innerHeight * 0.26);
    el.style.fontSize = Math.floor(px * 10) / 10 + 'px';
  });
  document.fonts.ready.then(() => { adatta(); animato && ScrollTrigger.refresh(); });
  let largPrima = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== largPrima) { largPrima = innerWidth; adatta(); } });

  /* cataloghi: filtri */
  const filtri = $('.filtri');
  if (filtri) {
    const card = $$('.catalogo:not(.simili) .card');
    const stato = { cat: '', marca: '', taglia: '' };
    const pill = $$('[data-filtro]', filtri), sel = $$('[data-select]', filtri);
    const q = new URLSearchParams(location.search);
    if (pill.some(p => p.dataset.filtro === q.get('cat'))) stato.cat = q.get('cat');
    sel.forEach(s => { const v = q.get(s.dataset.select); if ([...s.options].some(o => o.value === v)) stato[s.dataset.select] = v; });
    const applica = muovi => {
      let n = 0;
      card.forEach(c => {
        const ok = Object.entries(stato).every(([k, v]) => !v || c.dataset[k] === v);
        c.hidden = !ok; if (ok) n++;
      });
      pill.forEach(p => p.setAttribute('aria-pressed', p.dataset.filtro === stato.cat));
      sel.forEach(s => s.value = stato[s.dataset.select]);
      $('.vuoto').hidden = n > 0;
      $('#quante').textContent = n === 1 ? '1 bici' : n + ' bici';
      const u = new URLSearchParams(Object.entries(stato).filter(([, v]) => v));
      history.replaceState(null, '', location.pathname + (u.size ? '?' + u : ''));
      if (animato && muovi) gsap.fromTo(card.filter(c => !c.hidden), { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, stagger: .05, ease: 'power3.out', overwrite: true, onComplete: () => ScrollTrigger.refresh() });
    };
    pill.forEach(p => p.addEventListener('click', () => { stato.cat = p.dataset.filtro; applica(true); }));
    sel.forEach(s => s.addEventListener('change', () => { stato[s.dataset.select] = s.value; applica(true); }));
    $('[data-azzera]')?.addEventListener('click', () => { stato.cat = stato.marca = stato.taglia = ''; applica(true); });
    applica(false);
  }

  /* scheda: galleria, lente, prenotazione */
  const grande = $('.galleria-grande img');
  $$('[data-foto]').forEach((b, i) => b.addEventListener('click', () => {
    grande.classList.toggle('dettaglio', 'dettaglio' in b.dataset);
    grande.src = b.dataset.foto; grande.alt = grande.alt.replace(/foto \d+/, 'foto ' + (i + 1));
    $$('[data-foto]').forEach(x => x.setAttribute('aria-pressed', x === b));
    animato && gsap.fromTo(grande, { opacity: .2, scale: 1.04 }, { opacity: 1, scale: 1, duration: .5 });
  }));
  const apri = d => { d.showModal(); lenis?.stop(); };
  $$('dialog').forEach(d => {
    d.setAttribute('data-lenis-prevent', '');
    d.addEventListener('close', () => lenis?.start());
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-chiudi]')) d.close(); });
  });
  $('[data-prenota]')?.addEventListener('click', () => apri($('.prenota')));
  $('[data-ingrandisci]')?.addEventListener('click', () => {
    const l = $('.lente'); const i = $('img', l); i.src = grande.src; i.alt = grande.alt; apri(l);
  });

  /* moduli: preparano la mail, il sito non salva nulla */
  $$('form[data-mail]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const dati = new FormData(f);
    const oggetto = f.dataset.oggetto || dati.get('oggetto') || 'Richiesta dal sito';
    const corpo = [...dati].filter(([k, v]) => k !== 'oggetto' && v).map(([k, v]) => `${k}: ${v}`).join('\n');
    location.href = `mailto:${f.dataset.mail}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(corpo)}`;
  }));

  /* trova la tua bici */
  const trova = $('.trova');
  if (trova) {
    const scelta = { terreno: 'corsa', stato: '', altezza: 175 };
    const TAGLIE = ['XS', 'S', 'M', 'L', 'XL'];
    // soglie in cm: sotto la prima è XS, sopra l'ultima è XL
    const soglie = { corsa: [165, 172, 179, 186], gravel: [165, 172, 179, 186], mtb: [160, 170, 180, 190], ebike: [160, 170, 180, 190] };
    const telai = { corsa: ['49–51', '52–53', '54–55', '56–57', '58–61'], gravel: ['49–51', '52–53', '54–55', '56–57', '58–61'] };
    const indice = () => soglie[scelta.terreno].filter(s => scelta.altezza >= s).length;
    // distanza tra la taglia di una bici usata e quella consigliata (0 = giusta, null = non indicata)
    const scarto = (taglia, i) => {
      if (!taglia) return null;
      const num = parseInt(taglia, 10);
      if (!Number.isNaN(num)) {
        const centri = scelta.terreno === 'corsa' || scelta.terreno === 'gravel' ? [50, 52.5, 54.5, 56.5, 59] : [42, 46, 50, 54, 58];
        const vicina = centri.reduce((best, c, k) => Math.abs(c - num) < Math.abs(centri[best] - num) ? k : best, 0);
        return Math.abs(vicina - i);
      }
      return Math.min(...taglia.split('/').map(t => Math.abs(TAGLIE.indexOf(t) - i)));
    };
    const QUANTE = 3;
    const gruppi = $$('.idee-gruppo', trova), idee = $('.trova-idee', trova), attesa = $('.trova-attesa', trova);
    let mostrate = false;
    const applica = muovi => {
      const i = indice(), telaio = telai[scelta.terreno]?.[i];
      $('.altezza-numero span', trova).textContent = scelta.altezza;
      $('.altezza-taglia strong', trova).textContent = TAGLIE[i] + (telaio ? ` · telaio ${telaio}` : '');
      const esito = [], mosse = [];
      gruppi.forEach(g => {
        const stato = g.dataset.gruppo, nome = stato === 'nuova' ? 'nuove' : 'usate';
        g.hidden = !!scelta.stato && scelta.stato !== stato;
        const tutte = $$('.idea', g).filter(a => a.dataset.cat === scelta.terreno);
        // nell'usato si propongono solo la taglia giusta o quella vicina
        const adatte = tutte.map(a => ({ a, d: stato === 'usata' ? scarto(a.dataset.taglia, i) : 0 }))
          .filter(x => x.d === null || x.d <= 1)
          .sort((x, y) => (x.d ?? 1.5) - (y.d ?? 1.5))
          .slice(0, QUANTE);
        $$('.idea', g).forEach(a => a.hidden = true);
        adatte.forEach(({ a, d }, k) => {
          a.hidden = false; a.style.order = k;
          const nota = $('em', a);
          nota.textContent = stato === 'nuova' ? 'Taglie in negozio' : d === 0 ? `La tua taglia: ${a.dataset.taglia}` : d === null ? 'Taglia da verificare' : `Taglia ${a.dataset.taglia}, vicina`;
          nota.dataset.esito = stato === 'usata' && d === 0 ? 'giusta' : '';
        });
        const link = $('.idee-tutte', g);
        link.hidden = !tutte.length;
        link.href = `${g.dataset.pagina}?cat=${scelta.terreno}`;
        link.textContent = tutte.length === 1 ? 'Vedi la scheda in elenco' : `Vedi tutte le ${tutte.length}`;
        const vuoto = $('.idee-vuoto', g);
        vuoto.hidden = adatte.length > 0;
        vuoto.textContent = tutte.length ? `Tra le ${nome} in elenco nessuna è della tua taglia.` : `Nessuna bici ${stato} in elenco per questa scelta: chiedici in negozio.`;
        if (!g.hidden) { esito.push(`${adatte.length} ${nome}`); mosse.push(...adatte.map(x => x.a)); }
      });
      // se tra i gruppi scelti non c'e' nulla, un solo messaggio al centro
      const niente = $('.trova-niente', trova), vuota = !mosse.length;
      niente.hidden = !vuota;
      $('.trova-idee>.et', trova).hidden = vuota;
      $('.idee-aiuto', trova).hidden = vuota;
      if (vuota) {
        gruppi.forEach(g => g.hidden = true);
        const nome = $(`[data-terreno="${scelta.terreno}"] strong`, trova).textContent;
        const altro = scelta.stato === 'nuova' ? 'usata' : scelta.stato === 'usata' ? 'nuova' : '';
        const altre = altro ? $$(`.idee-gruppo[data-gruppo="${altro}"] .idea`, trova).filter(a => a.dataset.cat === scelta.terreno && (altro === 'nuova' || (scarto(a.dataset.taglia, i) ?? 0) <= 1)).length : 0;
        $('h3', niente).textContent = scelta.stato ? `${nome}: nessuna ${scelta.stato} per te` : `${nome}: niente in elenco per te`;
        $('p', niente).textContent = 'Sul sito non c’è una bici che corrisponde. In negozio c’è altro.';
        const passa = $('[data-passa]', niente);
        passa.hidden = !altre;
        if (altre) { passa.dataset.passa = altro; $('span', passa).textContent = altro === 'usata' ? 'Guarda le usate' : 'Guarda le nuove'; }
        mosse.push(niente);
      }
      $$('[data-terreno]', trova).forEach(b => b.setAttribute('aria-pressed', b.dataset.terreno === scelta.terreno));
      $$('button[data-stato]', trova).forEach(b => b.setAttribute('aria-pressed', b.dataset.stato === scelta.stato));
      if (!mostrate) return;
      $('#trova-esito').textContent = 'Idee per te: ' + esito.join(', ');
      if (muovi && animato) gsap.fromTo(mosse, { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .45, stagger: .06, ease: 'power3.out', overwrite: true });
    };
    // le idee compaiono quando si preme il pulsante; poi seguono le risposte
    idee.hidden = true; attesa.hidden = false;
    $('.trova-vai', trova).addEventListener('click', () => {
      mostrate = true; idee.hidden = false; attesa.hidden = true;
      applica(true);
      animato && ScrollTrigger.refresh(); // prima di scorrere: il ricalcolo fermerebbe lo scorrimento
      if (matchMedia('(max-width: 900px)').matches) $('#idee').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth' });
    });
    $$('[data-terreno]', trova).forEach(b => b.addEventListener('click', () => { scelta.terreno = b.dataset.terreno; applica(true); }));
    $$('button[data-stato]', trova).forEach(b => b.addEventListener('click', () => { scelta.stato = b.dataset.stato; applica(true); }));
    $('[data-passa]', trova).addEventListener('click', e => { scelta.stato = e.currentTarget.dataset.passa; applica(true); });
    $('#altezza').addEventListener('input', e => { scelta.altezza = +e.target.value; applica(false); });
    scelta.altezza = +$('#altezza').value;
    applica(false);
  }

  /* officina: la bici sul cavalletto */
  const banco = $('.cavalletto');
  if (banco) {
    const mostra = (id, muovi) => {
      $$('button[data-parte]', banco).forEach(b => b.setAttribute('aria-pressed', b.dataset.parte === id));
      $$('[data-scheda]', banco).forEach(a => {
        a.hidden = a.dataset.scheda !== id;
        if (!a.hidden && muovi && animato) gsap.fromTo($$('h3, li, .btn', a), { x: 24, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .4, stagger: .06, overwrite: true });
      });
    };
    $$('button[data-parte]', banco).forEach(b => b.addEventListener('click', () => mostra(b.dataset.parte, true)));
    const q = new URLSearchParams(location.search).get('parte');
    if (q && $(`[data-scheda="${CSS.escape(q)}"]`, banco)) { mostra(q); addEventListener('load', () => banco.scrollIntoView()); }
    $$('[data-chiedi]', banco).forEach(a => a.addEventListener('click', () => {
      const c = $$('.richiesta input[type=checkbox]').find(x => x.value === a.dataset.chiedi);
      if (c) c.checked = true;
    }));
  }

  /* trascinamento delle file orizzontali */
  $$('[data-trascina]').forEach(el => {
    let da = null, mosso = false;
    el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { da = [e.clientX, el.scrollLeft]; mosso = false; } });
    addEventListener('pointermove', e => {
      if (!da) return;
      const dx = e.clientX - da[0];
      if (Math.abs(dx) > 5) { mosso = true; el.classList.add('trascinando'); }
      if (mosso) el.scrollLeft = da[1] - dx;
    });
    addEventListener('pointerup', () => { da = null; setTimeout(() => el.classList.remove('trascinando'), 0); });
    el.addEventListener('click', e => { if (mosso) { e.preventDefault(); mosso = false; } }, true);
    el.addEventListener('dragstart', e => e.preventDefault());
  });

  if (!animato) return;

  /* cursore */
  const cursore = $('.cursore');
  if (matchMedia('(pointer: fine)').matches) {
    const x = gsap.quickTo(cursore, 'x', { duration: .35, ease: 'power3' }), y = gsap.quickTo(cursore, 'y', { duration: .35, ease: 'power3' });
    addEventListener('pointermove', e => {
      x(e.clientX); y(e.clientY);
      const el = e.target.closest?.('[data-cursore]');
      cursore.classList.toggle('visibile', !!el);
      if (el) cursore.firstElementChild.textContent = el.dataset.cursore;
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursore.classList.remove('visibile'));
  }

  /* passaggio tra le pagine */
  const tendina = $('.tendina');
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/^https?:$/.test(u.protocol) || (u.pathname === location.pathname && u.search === location.search)) return;
    e.preventDefault();
    gsap.fromTo(tendina, { yPercent: 101, y: 0 }, { yPercent: 0, duration: .38, ease: 'power3.in', onComplete: () => { sessionStorageSicuro('tendina', '1'); location.href = u.href; } });
  });
  function sessionStorageSicuro(k, v) {
    try { if (v === undefined) { const x = sessionStorage.getItem(k); sessionStorage.removeItem(k); return x; } sessionStorage.setItem(k, v); } catch { return null; }
  }
  gsap.set(tendina, { transform: 'none', yPercent: 101 });
  const arrivo = sessionStorageSicuro('tendina');
  if (arrivo) gsap.fromTo(tendina, { yPercent: 0 }, { yPercent: -101, duration: .55, ease: 'power3.out' });
  addEventListener('pageshow', e => e.persisted && gsap.set(tendina, { yPercent: 101 }));

  /* eroe */
  if ($('.eroe')) {
    const path = $('.rotta path');
    const tl = gsap.timeline({ delay: arrivo ? .15 : .05, defaults: { ease: 'power4.out' } });
    tl.from('.eroe-foto img', { scale: 1.25, duration: 2.2 }, 0)
      .from('.eroe-titolo .riga>span', { yPercent: 108, duration: 1.1, stagger: .12 }, .15)
      .fromTo('.rotta', { clipPath: 'inset(-5% 100% -5% 0%)' }, { clipPath: 'inset(-5% -2% -5% 0%)', duration: 2, ease: 'power1.inOut' }, .5)
      .from('.punto-a', { scale: 0, duration: .5 }, .5)
      .from('.punto-b', { scale: 0, duration: .6, ease: 'back.out(3)' }, 2.2)
      .from('.eroe-alto span', { y: -14, autoAlpha: 0, stagger: .08, duration: .7 }, .7)
      .from('.eroe-basso>*', { y: 40, autoAlpha: 0, stagger: .08, duration: .8 }, .8);
    path && gsap.utils.toArray('.eroe .griglia-linee i').forEach((c, i) => gsap.to(c, { opacity: .55, duration: .9, repeat: -1, yoyo: true, delay: i * .7, repeatDelay: 1.4 + i * .3 }));
    const via = { trigger: '.eroe', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.eroe-foto', { yPercent: 16, ease: 'none', scrollTrigger: via });
    gsap.to('.eroe-titolo .riga:first-child', { xPercent: -9, ease: 'none', scrollTrigger: via });
    gsap.to('.eroe-titolo .riga:last-child', { xPercent: 6, ease: 'none', scrollTrigger: via });
  }

  /* nastro dei marchi: accelera con lo scorrimento */
  const nastro = $('.nastro-corsa');
  if (nastro) {
    const corsa = gsap.to(nastro, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    corsa.totalTime(28 * 100);
    ScrollTrigger.create({ onUpdate: s => {
      const v = gsap.utils.clamp(-7, 7, s.getVelocity() / 260);
      gsap.to(corsa, { timeScale: s.direction * (1 + Math.abs(v)), duration: .2, overwrite: true, onComplete: () => gsap.to(corsa, { timeScale: s.direction, duration: .8 }) });
    } });
  }

  /* vetrina orizzontale su schermi larghi */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px) and (min-height: 560px)', () => {
    const sez = $('.vetrina'); if (!sez) return;
    sez.classList.add('fissata');
    const pista = $('.vetrina-pista', sez), barra = $('.vetrina-barra i', sez), conta = $('.vetrina-barra .conta', sez);
    const slide = $$('.slide', sez);
    const corsa = () => pista.scrollWidth - sez.clientWidth;
    const orizz = gsap.to(pista, { x: () => -corsa(), ease: 'none', scrollTrigger: {
      trigger: sez, start: 'top top', end: () => '+=' + corsa(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1, // va calcolata prima di tutto ciò che sta sotto
      onUpdate: s => {
        barra.style.transform = `scaleX(${s.progress})`;
        const centro = s.progress * corsa() + innerWidth / 2;
        let n = 0; slide.forEach((el, i) => { if (el.offsetLeft < centro) n = i; });
        conta.textContent = String(n + 1).padStart(2, '0');
      }
    } });
    slide.forEach(el => {
      const st = { trigger: el, containerAnimation: orizz, start: 'left right', end: 'right left', scrub: true };
      gsap.fromTo($('.slide-bici', el), { xPercent: 24, rotate: 2.5 }, { xPercent: -14, rotate: -1.5, ease: 'none', scrollTrigger: st });
      gsap.fromTo($('.slide-marca', el), { xPercent: -16 }, { xPercent: 16, ease: 'none', scrollTrigger: { ...st } });
    });
    /* tastiera: porta in vista la bici che riceve il fuoco */
    const fuoco = e => {
      const el = e.target.closest('.slide'); if (!el || !e.target.matches(':focus-visible')) return;
      sez.scrollLeft = 0;
      const y = orizz.scrollTrigger.start + Math.min(corsa(), el.offsetLeft);
      lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y);
    };
    sez.addEventListener('focusin', fuoco);
    return () => { sez.classList.remove('fissata'); sez.removeEventListener('focusin', fuoco); };
  });
  mm.add('(max-width: 900px)', () => {
    $$('.vetrina .slide').forEach(el => gsap.from($('.slide-bici', el), { xPercent: 30, autoAlpha: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, scroller: undefined, start: 'top 75%' } }));
  });

  /* entrate */
  $$('[data-righe]').forEach(h => gsap.from(h.children, { yPercent: 60, autoAlpha: 0, duration: 1, stagger: .1, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 90%' } }));
  $$('h2.titolo').forEach(h => gsap.from(h, { clipPath: 'inset(0 0 100% 0)', y: 50, duration: .9, ease: 'power3.out', clearProps: 'clipPath', scrollTrigger: { trigger: h, start: 'top 88%' } }));
  const entra = (sel, dentro) => { const el = $$(sel); if (!el.length) return;
    gsap.set(el, { y: 50, autoAlpha: 0 });
    ScrollTrigger.batch(el, { start: 'top 92%', once: true, onEnter: g => gsap.to(g, { y: 0, autoAlpha: 1, duration: .7, stagger: .08, ease: 'power3.out', overwrite: true }) });
  };
  entra('.griglia-card .card');
  entra('.t-cella');
  entra('.marca');
  entra('.specifiche li');
  entra('.visita-griglia>div');
  entra('.valori div');
  entra('.controllo li');
  $$('.mirino-bici').length && gsap.from('.mirino-bici', { scale: 0, duration: .5, stagger: .1, ease: 'back.out(3)', scrollTrigger: { trigger: '.cavalletto-foto', start: 'top 70%' } });
  $$('.ruota').forEach((r, i) => gsap.fromTo(r, { rotation: 0 }, { rotation: i % 2 ? 300 : 360, ease: 'none', scrollTrigger: { trigger: '.valori', start: 'top bottom', end: 'bottom top', scrub: .5 } }));

  /* la mezzeria tra le sezioni scorre insieme alla pagina */
  $$('.stacco i').forEach(i => gsap.fromTo(i, { x: 0 }, { x: -210, ease: 'none', scrollTrigger: { trigger: i.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* testo che si accende parola per parola */
  $$('.rivela').forEach(p => {
    const spezza = nodo => [...nodo.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => { if (!w.trim()) return f.append(w); const s = document.createElement('span'); s.className = 'parola'; s.textContent = w; f.append(s); });
        c.replaceWith(f);
      } else spezza(c);
    });
    spezza(p);
    gsap.fromTo($$('.parola', p), { opacity: .14 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 52%', scrub: true } });
  });

  /* numeri */
  $$('[data-conta]').forEach(el => {
    const fine = +el.dataset.conta, suf = el.dataset.suffisso || '', o = { v: 0 };
    gsap.to(o, { v: fine, duration: 1.4, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(o.v) + suf, scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  /* parallasse */
  $$('.apertura>img').forEach(i => gsap.fromTo(i, { scale: 1.12 }, { yPercent: 14, scale: 1.12, ease: 'none', scrollTrigger: { trigger: i.parentElement, start: 'top top', end: 'bottom top', scrub: true } }));
  $('.palco-bici') && gsap.from('.palco-bici', { xPercent: -45, rotate: -3, autoAlpha: 0, duration: 1.3, delay: .25, ease: 'power4.out' });
  $('.promo>img') && gsap.fromTo('.promo>img', { rotate: -14, y: 60 }, { rotate: 8, y: -30, ease: 'none', scrollTrigger: { trigger: '.promo', start: 'top bottom', end: 'bottom top', scrub: true } });
  $('.piede-nome') && gsap.from('.piede-nome span', { xPercent: 40, ease: 'none', scrollTrigger: { trigger: '.piede', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
