/* Pagina progetto. Lo scroll chiama la tavola, poi i pezzi si appoggiano da soli, a tempo, fino all'ultimo.
   I capi: le tre tavole cadono a domino, diventano la passerella, e la sfilata va avanti da sola a tempo.
   Gli accessori: niente passerella, si arriva all'officina e ogni modello si costruisce (officina.js). */
(() => {
  const sez = $('#passerella'), ora = $('.ora', sez), dida = $('.dida-tavola', sez), scena = $('.scena', sez), ferma = $('[data-ferma]', sez);
  if (!viva) return;
  const [PASSO, BANCO, GIU] = ora ? [.20, .60, .81] : [.24, .72, 2];         // senza sfilata le tavole non cadono
  const CAMMINA = 5800, POSA = 1900, VIA = 1600, VITA = CAMMINA + POSA + VIA, MONTA = 2400;
  const tavole = $$('.tavola', sez).map(el => ({ el, pezzi: $$('i', el), dep: 0, cad: 0, arr: 0, mon: 0 })), U = tavole.length - 1; tavole[0].arr = 1;
  tavole.forEach(t => t.pezzi.forEach((e, i) => {                            // arrivano dal lato a cui sono piu' vicini
    const x = parseFloat(e.style.left) + parseFloat(e.style.width) / 2 - 50, y = parseFloat(e.style.top) + parseFloat(e.style.height) / 2 - 50, d = Math.hypot(x, y) || 1;
    e.style.setProperty('--dx', `${x / d * 46}vw`); e.style.setProperty('--dy', `${y / d * 44 - 8}svh`); e.style.setProperty('--r', `${(i * 47 % 50) - 25}deg`);
  }));
  const figs = $$('.fig', sez).map((el, i) => ({ el, i, lato: i%2 ? 1 : -1, img: $('img', el), ...el.dataset }));
  const ogni = 6600, giro = ogni * figs.length;
  const atelier = $('.atelier'), prove = $$('figure', atelier), libro = $('.libro');
  let m = 1, L = 7, mezza = 8, centro = 0, att = -1, giu = false, aperta = false, ts = 0, prima = 0, fermo = false, visto = false, chi = null;
  let prova = 0, tempo = 0, alBanco = false, pausa = false, vistoBanco = false, partenza = 0, inizio = 0;
  const pausaBanco = $('[data-pausa]');
  if (prove.length === 1) {
    $$('[data-passo], .numero',atelier).forEach(b => b.hidden = true);
    pausaBanco.textContent = 'Rivedi';
  }
  const conta = (i,n) => [i+1,n].map(x => String(x).padStart(2,'0')).join(' / ');

  // Del figurino si vede sempre il ritaglio intero: per camminare serve lo stesso disegno senza bordo, che figurino.js rifa' attorno a ogni gesto.
  function pronta(g) {
    g.img.loading = 'eager';
    if (g.tipo === 'figurino' && !g.nuda) { g.nuda = new Image(); g.nuda.src = g.img.getAttribute('src').replace('look/look', 'look/uscita'); }
    const i = g.nuda || g.img; return i.complete && i.naturalWidth && g.img.naturalWidth;
  }
  function monta(g) {
    const ombra = document.createElement('div');
    ombra.className = 'ombra-terra'; g.el.prepend(ombra);
    if (g.tipo === 'figurino') {
      const dati = JSON.parse(g.el.dataset.anima);
      g.passo = figurino(g.nuda, dati, g.i); g.el.append(g.passo.tela);
    } else {
      const corpo = document.createElement('div'); corpo.className = 'corpo';
      g.el.append(corpo); g.corpo = corpo;
      const linea = g.img.cloneNode(); linea.className = 'traccia';
      const colore = g.img.cloneNode(); colore.className = 'vera';
      corpo.append(linea,colore);
    }
  }

  // una scena per accessorio, montata poco prima che serva
  function prepara(f) {
    const palco = $('.palco', f); $('img', f).loading = 'eager';
    return f.scena ??= { ...officina(palco, f.dataset.modello), foto: $$('.opera img', palco), passi: $$('.passi li', f) };
  }
  function costruzione(dt) {
    const s = prove[prova].scena; if (!s.foto.every(i => i.complete)) return;
    if (!pausa) tempo += dt;
    s.disegna(Math.min(tempo, s.durata));
    const qui = s.passi.findLastIndex(p => tempo >= p.dataset.da);
    s.passi.forEach((p, i) => { p.classList.toggle('fatto', i < qui); p.classList.toggle('qui', i === qui); });
    if (tempo > s.durata / 2) prepara(prove[(prova + 1) % prove.length]);
    if (tempo > s.durata + 900 && !pausa && prove.length > 1) mostraProva(prova + 1);
  }

  function mostraProva(i) {
    prova = (i + prove.length) % prove.length; tempo = 0;
    const attuale = prove[prova];
    prove.forEach(e => e.hidden = e !== attuale);
    $('[data-libro]', atelier).dataset.pagina = attuale.dataset.pagina;
    $('.numero', atelier).textContent = conta(prova,prove.length);
    if (!ora) { const s = prepara(attuale); if (pausa) tempo = s.durata; return; }
    const file = attuale.dataset.modello, g = figs.find(f => f.file === file);
    $('img', attuale).loading = 'eager';
    if (!$('.pezzi',attuale)) {
      const gruppo = document.createElement('div'); gruppo.className = 'pezzi';
      const linea = g.img.cloneNode(); linea.loading = 'eager';
      linea.className = 'traccia'; gruppo.append(linea);
      for (let j=0; j<3; j++) {
        const parte = g.img.cloneNode(); parte.loading = 'eager'; gruppo.append(parte);
      }
      const area = document.createElement('div'); area.className = 'prova-area';
      gruppo.style.setProperty('--ratio', g.img.getAttribute('width')/g.img.getAttribute('height'));
      area.append(gruppo);
      if (attuale.dataset.dettaglio) {
        const [x,y,w,h] = attuale.dataset.dettaglio.split(' ').map(Number);
        const zoom = document.createElement('div'), disegno = $('.tecnico',attuale).cloneNode();
        zoom.className = 'dettaglio';
        zoom.style.setProperty('--ratio', w*disegno.getAttribute('width')/h/disegno.getAttribute('height'));
        disegno.alt = ''; disegno.className = '';
        disegno.style.cssText = `width:${10000/w}%;height:${10000/h}%;left:${-100*x/w}%;top:${-100*y/h}%`;
        zoom.append(disegno); area.append(zoom);
      }
      attuale.append(area);
    }
    // Ripete anche il modello unico.
    attuale.getAnimations({subtree:true}).forEach(a => a.currentTime = 0);
  }
  $$('[data-passo]',atelier).forEach(b => b.onclick = () => mostraProva(prova + Number(b.dataset.passo)));
  pausaBanco.onclick = () => {
    if (prove.length === 1) { mostraProva(0); return; }
    pausa = !pausa;
    pausaBanco.setAttribute('aria-pressed',pausa);
    pausaBanco.textContent = pausa ? 'Riparti' : 'Ferma';
  };
  if (ora) {
    $('[data-sfila]').onclick = () => {
      vistoBanco = true;
      partenza = figs.findIndex(g => g.file === prove[prova].dataset.modello);
      scorri(cima()+corsa()*.9, {duration:.85});
    };
    $('[data-costruisci]').onclick = () => {
      mostraProva(Math.max(0,prove.findIndex(e => e.dataset.modello === chi?.file)));
      scorri(cima()+corsa()*.70, {duration:.8});
    };
    $$('[data-passo]',ora).forEach(b => b.onclick = () => {
      const i = ((chi?.i || 0) + Number(b.dataset.passo) + figs.length) % figs.length;
      inizio = i*ogni; ts = inizio + CAMMINA + 180; chi = null; sfila();
    });
  }

  function costruisci(p) {
    const n = clamp(Math.floor(p / PASSO + .0001), 0, U);
    giu = p >= GIU && vistoBanco;
    const banco = p >= BANCO && !giu && tavole[U].mon === 1;   // il tavolo di lavoro non copre una tavola a meta'
    if (banco !== alBanco) {
      alBanco = banco; atelier.classList.toggle('si',banco);
      if (banco) mostraProva(prova);
    }
    if (!ora && p > .3) prepara(prove[prova]);
    tavole.forEach((t, j) => t.qui = j <= n);
    if (n !== att) { att = n; dida.textContent = tavole[n].el.dataset.nome; }
  }

  function muovi(dt) {
    const verso = (v, a, passo) => v < a ? Math.min(a, v + passo) : Math.max(a, v - passo);
    tavole.forEach((t, j) => {
      const k = Math.max(0, att - j);
      t.arr = verso(t.arr, t.qui ? 1 : 0, dt / 620); t.dep = verso(t.dep, k, dt / 620);
      t.cad = verso(t.cad, giu && (j === U || tavole[j + 1].cad > .72) ? 1 : 0, dt / (giu ? 780 : 620));
      const posata = t.arr === 1 && (j || scrollY > cima() - innerHeight * .4), mon = !t.arr ? 0 : posata ? Math.min(1, t.mon + dt / MONTA) : t.mon;
      if (mon !== t.mon) {
        t.mon = mon; t.el.classList.toggle('finita', mon === 1); if (mon === 1) pr = -1;
        t.pezzi.forEach((e, i) => e.classList.toggle('su', mon > i / t.pezzi.length * .8));
      }
      const e = 1 - (1 - t.arr) ** 3, z = Math.floor(t.dep) + dolce(t.dep % 1);
      t.el.style.visibility = t.arr ? 'visible' : 'hidden';
      t.el.style.transform = `translate3d(-50%, ${-(1 - e) * 120}svh, ${-z * L * m}px) rotateX(${(90 * t.cad ** 2.2).toFixed(2)}deg)`;
    });
    const ap = giu && tavole[0].cad === 1;
    if (ap !== aperta) { aperta = ap; scena.classList.toggle('aperta', ap); ora.classList.toggle('si', ap); if (ap) { inizio = partenza*ogni; ts = inizio + (fermo ? CAMMINA : 200); partenza = 0; chi = null; } }
  }

  function sfila() {
    let davanti = null;
    figs.forEach(g => {
      const u = ((ts - g.i * ogni) % giro + giro) % giro;
      if (u > VITA || u > ts-inizio+1 || !aperta) { g.el.style.visibility = 'hidden'; return; }
      if (!g.corpo && !g.passo) {
        if (!pronta(g)) return;
        monta(g);
      }
      const f = clamp(u/CAMMINA), via = clamp((u-CAMMINA-POSA)/VIA);
      const amp = 1-dolce((f-.88)/.12)+dolce(via*3);
      const posa = dolce((u-CAMMINA)/640)*(1-dolce((u-CAMMINA-POSA+500)/500));
      const v = via*via*(2-via), entra = 1-f;
      const distanza = .55 + Math.min(3*L,16)*entra*(1-.12*f) - v*.35;
      const x = centro*f + g.lato*(Math.min(1,mezza*.19)*entra + v*(mezza+3));
      g.el.style.visibility = 'visible'; g.el.style.opacity = clamp(u/500);
      g.el.style.transform = `translate3d(${x*m}px,0,${-distanza*m}px) translateX(-50%) rotateY(${g.lato*dolce(via*3)*38}deg)`;
      if (g.passo) g.passo(u,amp,posa);
      else {
        const onda = Math.sin(u*.0017)*amp;
        g.el.style.setProperty('--c', 104*dolce((f-.16)/.68)+'%');
        g.corpo.style.transform = `translateY(${-2*onda-3}%) rotate(${onda*1.6}deg)`;
      }
      if (via < .23 && (!davanti || u > davanti.u)) davanti = {g,u};
    });
    if (davanti && davanti.g !== chi) {
      chi = davanti.g;
      $('.ora__look b', ora).textContent = $('figcaption b', chi.el).textContent;
      $('.ora__look span', ora).textContent = $('figcaption span', chi.el).textContent;
      $('.numero', ora).textContent = conta(chi.i,figs.length);
      ora.style.setProperty('--indice',(chi.i+1)/figs.length);
      $('.ora__look',ora).animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0'}],{duration:350});
      pronta(figs[(chi.i+1)%figs.length]);
    }
  }

  function misure() {
    m = $('.metro', sez).offsetWidth / 10; mezza = innerWidth / 2 / m; centro = innerWidth > 860 ? .7 : 0; L = tavole[U].el.offsetHeight / m;
  }
  const cima = () => sez.offsetTop, corsa = () => sez.offsetHeight - innerHeight;
  const posto = () => clamp((scrollY - cima()) / corsa());
  let eraGiu = false, pr = -1;
  function legge() {
    const p = posto(); if (p === pr) return; const salto = Math.abs(p - pr) > .12; pr = p; costruisci(p);
    const soglia = p >= GIU;
    if (soglia !== eraGiu) { eraGiu = soglia; if (!tocco && !salto) lenis.scrollTo(cima() + corsa() * (soglia ? .90 : .70), { duration: soglia ? 1.6 : .9, lock: true, force: true }); }   // la caduta si vede tutta: la rotella aspetta
  }
  ferma?.addEventListener('click', () => { fermo = !fermo; ferma.setAttribute('aria-pressed', fermo); ferma.textContent = fermo ? 'Riparti' : 'Ferma'; });
  new IntersectionObserver(([e]) => visto = e.isIntersecting).observe(sez);
  misure(); addEventListener('resize', misure); legge();
  (function ciclo(t) {
    const dt = Math.min(60, t - prima || 0); prima = t;
    if (visto) {
      legge(); muovi(dt);
      if (!document.hidden && !libro.open) {
        if (alBanco && !ora) costruzione(dt);
        else if (alBanco) {
          tempo += dt;
          if (!vistoBanco && tempo >= 3650) { vistoBanco = true; pr = -1; }
          if (tempo >= 5600 && !pausa && prove.length > 1) mostraProva(prova+1);
        }
        if (aperta && !fermo) ts += dt;
      }
      if (aperta && !libro.open && (!fermo || !chi)) sfila(); }
    requestAnimationFrame(ciclo);
  })(0);
  // prepara le prossime uscite prima che servano
  addEventListener('scroll', () => figs.slice(0, 4).forEach(pronta), { once: true, passive: true });
})();
