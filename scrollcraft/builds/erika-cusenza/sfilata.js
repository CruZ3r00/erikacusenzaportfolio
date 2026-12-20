/* Pagina progetto: una fila di tappe (comune.js). Ogni gesto chiama la successiva e la pagina aspetta che sia finita.
   Le tre tavole si montano un pezzo alla volta, poi c'e' il tavolo di lavoro. I capi: il modello si compone, le tavole cadono a domino
   e diventano la passerella, dove la sfilata va avanti da sola. Gli accessori si fermano all'officina (officina.js).
   Tornando su tutto si riavvolge, tranne gli accessori. Ogni stato e' un orologio che va avanti o indietro: niente resta a meta'. */
(() => {
  const sez = $('#passerella'), ora = $('.ora', sez), dida = $('.dida-tavola', sez), scena = $('.scena', sez), ferma = $('[data-ferma]', sez);
  if (!viva) return;
  const BANCO = 3, GIU = 4;                                                  // le tappe dopo le tre tavole
  const CAMMINA = 5800, POSA = 1900, VIA = 1600, VITA = CAMMINA + POSA + VIA, MONTA = 2400, FINE = MONTA + 340;      // alla fine la tavola intera copre i pezzi
  const tavole = $$('.tavola', sez).map(el => ({ el, pezzi: $$('i', el), intera: $('.intera', el), dep: 0, cad: 0, arr: 0, mon: 0, era: -1 })), U = tavole.length - 1; tavole[0].arr = 1;
  tavole.forEach(t => t.pezzi.forEach((e, i) => {                            // arrivano dal lato a cui sono piu' vicini
    const x = parseFloat(e.style.left) + parseFloat(e.style.width) / 2 - 50, y = parseFloat(e.style.top) + parseFloat(e.style.height) / 2 - 50, d = Math.hypot(x, y) || 1;
    e.style.setProperty('--dx', `${x / d * 46}vw`); e.style.setProperty('--dy', `${y / d * 44 - 8}svh`); e.style.setProperty('--r', `${(i * 47 % 50) - 25}deg`);
  }));
  const figs = $$('.fig', sez).map((el, i) => ({ el, i, lato: i%2 ? 1 : -1, img: $('img', el), ...el.dataset }));
  const ogni = 6600, giro = ogni * figs.length;
  const atelier = $('.atelier'), prove = $$('figure', atelier), libro = $('.libro');
  let m = 1, L = 7, mezza = 8, centro = 0, att = -1, aperta = false, ts = 0, fermo = false, visto = false, chi = null, uChi = 0, partenza = 0, inizio = 0, riavvolge = 0;
  let prova = 0, tempo = 0, alBanco = false, b = 0, pausa = false, costruito = false, pronto = false, attesa = 0;      // b: quanto il tavolo di lavoro copre la scena
  const nastri = ora ? prove.map(nastro) : [], visti = new Set();            // capi: pellicole che si riavvolgono. Accessori: quali si sono gia' visti nascere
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
  function costruzione(dt, vero) {
    const s = prove[prova].scena; if (!s.foto.every(i => i.complete)) { attesa += vero; return; }
    attesa = 0; if (!pausa) tempo += dt;
    s.disegna(Math.min(tempo, s.durata));
    const qui = s.passi.findLastIndex(p => tempo >= p.dataset.da);
    s.passi.forEach((p, i) => { p.classList.toggle('fatto', i < qui); p.classList.toggle('qui', i === qui); });
    if (tempo > s.durata / 2) prepara(prove[(prova + 1) % prove.length]);
    if (tempo >= s.durata) visti.add(prova);
    if (tempo > s.durata + 900 && !pausa && prove.length > 1) mostraProva(prova + 1);
  }

  function mostraProva(i) {
    prova = (i + prove.length) % prove.length; tempo = 0; pronto = true; nastri.forEach(n => n.subito(false));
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
    $$('img', attuale).forEach(i => i.decode().catch(() => { }));             // pronte quando la pellicola parte
  }
  $$('[data-passo]',atelier).forEach(b => b.onclick = () => { visti.add(prova); mostraProva(prova + Number(b.dataset.passo)); });
  pausaBanco.onclick = () => {
    if (prove.length === 1) { mostraProva(0); return; }
    pausa = !pausa;
    pausaBanco.setAttribute('aria-pressed',pausa);
    pausaBanco.textContent = pausa ? 'Riparti' : 'Ferma';
  };
  if (ora) {
    $('[data-sfila]').onclick = () => { partenza = figs.findIndex(g => g.file === prove[prova].dataset.modello); T.vai(GIU); };
    $('[data-costruisci]').onclick = () => { mostraProva(Math.max(0, prove.findIndex(e => e.dataset.modello === chi?.file))); T.vai(BANCO); };
    $$('[data-passo]',ora).forEach(b => b.onclick = () => {
      const i = ((chi?.i || 0) + Number(b.dataset.passo) + figs.length) % figs.length;
      inizio = i*ogni; ts = inizio + CAMMINA + 180; chi = null; sfila();
    });
  }

  const verso = (v, a, passo) => v < a ? Math.min(a, v + passo) : Math.max(a, v - passo);

  // i pezzi di una tavola al momento t.mon
  function componi(t) {
    if (t.era === t.mon) return; t.era = t.mon; t.el.classList.toggle('finita', t.mon === FINE); t.intera.style.opacity = clamp((t.mon - MONTA) / 340);
    t.pezzi.forEach((e, i) => {
      const k = clamp((t.mon - i / t.pezzi.length * .8 * MONTA) / 560), q = (1 - k) ** 3;
      e.style.opacity = clamp(k * 4); e.style.transform = `translate3d(calc(var(--dx) * ${q}), calc(var(--dy) * ${q}), 0) rotate(calc(var(--r) * ${q})) scale(${1 + .5 * q})`;
    });
  }
  function tavolato(dt) {
    const k = T.k, giu = k === GIU && b < .4;
    const n = Math.max(0, tavole.findLastIndex((t, j) => j <= k || t.mon > 0));      // quella davanti
    tavole.forEach((t, j) => {
      if (j <= k) { t.arr = verso(t.arr, 1, dt / 620); if (t.arr === 1) t.mon = Math.min(FINE, t.mon + dt); }
      else if (!b) { t.mon = Math.max(0, t.mon - dt); if (j && !t.mon) t.arr = verso(t.arr, 0, dt / 620); }                // al contrario: prima si smonta, poi risale
      t.dep = verso(t.dep, Math.max(0, n - j), dt / 620);
      if (giu ? j === U || tavole[j + 1].cad > .72 : !aperta && (!j || tavole[j - 1].cad < .28)) t.cad = verso(t.cad, giu ? 1 : 0, dt / 780);
      componi(t);
      const e = 1 - (1 - t.arr) ** 3, z = Math.floor(t.dep) + dolce(t.dep % 1);
      t.el.style.visibility = t.arr ? 'visible' : 'hidden';
      t.el.style.transform = `translate3d(-50%, ${-(1 - e) * 120}svh, ${-z * L * m}px) rotateX(${(90 * t.cad ** 2.2).toFixed(2)}deg)`;
    });
    if (n !== att) { att = n; dida.textContent = tavole[n].el.dataset.nome; }
  }

  function banco(dt, vero) {
    const k = T.k, vuole = k === BANCO && tavole[U].mon === FINE && !aperta && tavole.every(t => !t.cad);      // non copre una tavola a meta'
    if (k > 0 && !pronto) { pronto = true; if (ora) mostraProva(prova); else prepara(prove[prova]); }
    if (vuole && !alBanco) { alBanco = true; if (!ora) mostraProva(prova); }
    if (!vuole && alBanco && (!ora || k > BANCO || nastri[prova].porta(false, dt))) { alBanco = false; if (k < BANCO) costruito = false; }
    const era = b; b = verso(b, alBanco ? 1 : 0, dt / 680);
    if (b !== era) { atelier.classList.toggle('si', alBanco); atelier.style.visibility = b ? 'visible' : 'hidden'; atelier.style.clipPath = `inset(${(1 - dolce(b)) * 100}% 0 0)`; }
    if (!alBanco || !vuole || libro.open) return;
    if (!ora) costruzione(vero * ritmo(5), vero);
    else if (nastri[prova].porta(true, dt)) { costruito = true; tempo += dt; if (tempo >= 1850 && !pausa && prove.length > 1) mostraProva(prova + 1); }
  }

  function apri(si) { aperta = si; riavvolge = 0; scena.classList.toggle('aperta', si); ora.classList.toggle('si', si); if (si) { inizio = partenza * ogni; ts = inizio + (fermo ? CAMMINA : 200); partenza = 0; chi = null; } }
  function passerella(dt) {
    const giu = T.k === GIU;
    if (giu && !aperta && tavole[0].cad === 1) apri(true);
    if (!aperta || libro.open) return;
    if (giu) { riavvolge = 0; if (!fermo) ts += dt; }
    else {                                                                   // chi e' davanti torna in fondo, poi la passerella si chiude
      if (!riavvolge) { const u = uChi > CAMMINA + 640 && uChi < CAMMINA + POSA ? CAMMINA + 640 : Math.max(uChi, 1); ts += u - uChi; inizio = ts - u; riavvolge = u / 1300; }
      ts = Math.max(inizio, ts - dt * riavvolge); if (ts === inizio) apri(false);
    }
    if (!giu || !fermo || !chi) sfila();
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
    if (davanti) uChi = davanti.u;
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
  const quiete = k => !b && !aperta && tavole.every((t, j) => j <= k ? t.mon === FINE && !t.cad && t.dep === k - j : !t.mon && (!j || !t.arr));
  const T = tappe(sez, ora ? GIU : BANCO, {
    prima: -1,
    mostra(i, salto, da) {
      if (!salto) return;
      const giu = i > da, n = Math.min(i, U);
      tavole.forEach((t, j) => { if (!giu || j !== i) { t.mon = j <= n ? FINE : 0; t.arr = j <= n || !j ? 1 : 0; t.dep = Math.max(0, n - j); } if (i < GIU) t.cad = 0; });      // scendendo, quella dove si arriva si monta
      if (i < BANCO) { alBanco = costruito = false; b = .001; nastri.forEach(n => n.subito(false)); }
      if (i < GIU && aperta) { apri(false); sfila(); }
    },
    finita: (k, v) => k < BANCO ? quiete(k) : k === BANCO ? alBanco && b === 1 && (v < 0 || (ora ? costruito : pausa || attesa > 2500 || visti.size === prove.length))
      : aperta && (v < 0 || fermo || ts - inizio >= CAMMINA)                 // almeno la prima uscita arriva davanti
  });
  ferma?.addEventListener('click', () => { fermo = !fermo; ferma.setAttribute('aria-pressed', fermo); ferma.textContent = fermo ? 'Riparti' : 'Ferma'; });
  new IntersectionObserver(([e]) => visto = e.isIntersecting).observe(sez);
  misure(); addEventListener('resize', misure);
  compiti.push(vero => { if (!visto) return; const dt = vero * ritmo(); tavolato(dt); banco(dt, vero); if (ora) passerella(dt); });
  // prepara le prossime uscite prima che servano
  addEventListener('scroll', () => figs.slice(0, 4).forEach(pronta), { once: true, passive: true });
})();
