/* Abbinare: lo scroll sceglie la coppia, il tempo fa il cambio. Cosi' nessun cambio puo' restare a meta'. */
(() => {
  const sez = $('#metodo'), coppie = $$('.coppia', sez), N = coppie.length;
  const passo = () => (sez.offsetHeight - innerHeight) / (N + .35), cima = () => sez.offsetTop;
  let k = 0, occupato = 0;
  const mostra = i => { k = i; coppie.forEach((c, j) => c.classList.toggle('si', j < i)); };
  function vai(i) {                         // un gesto, un cambio: Lenis porta la pagina al riposo successivo e ignora la rotella finche' non arriva
    mostra(i); const mio = occupato = performance.now(), libera = () => { if (occupato === mio) { occupato = 0; guarda(); } };   // un gesto arrivato nel frattempo non va perso
    lenis.scrollTo(cima() + i * passo(), { duration: 1.15, easing: t => 1 - (1 - t) ** 4, lock: true, force: true, onComplete: libera }); setTimeout(libera, 1500);
  }
  function guarda() {
    if (occupato) return;
    const d = (scrollY - cima()) / passo();
    if (!tocco && Math.abs(d - k) < 1.2 && d > -.5 && d < N + .34) {
      if (d > k + .09 && k < N) vai(k + 1); else if (d < k - .09 && k > 0) vai(k - 1);
    } else { const i = clamp(Math.floor(d + .6), 0, N); if (i !== k) mostra(i); }      // dito o salto: si va dritti alla coppia giusta
  }
  if (viva) { addEventListener('load', () => $$('img', sez).forEach(i => i.decode().catch(() => { }))); lenis.on('scroll', guarda); addEventListener('resize', () => { if (k > 0 && k < N) scorri(cima() + k * passo(), { immediate: true }); }); guarda(); }
})();

/* Copertina: i piani seguono il puntatore. Stivale: i numeri sono quelli della scheda tecnica. */
(() => {
  const misura = $('.misura span'), scarpa = $('.dis__sovrapposti'), stivale = $('.dis__stivale > div');
  if (!viva) return;
  const tempi = new Map();
  const ingresso = new IntersectionObserver(voci => {
    for (const {target, isIntersecting} of voci) if (isIntersecting) {
      tempi.set(target,performance.now());
      ingresso.unobserve(target);
    }
  }, {threshold:.38});
  for (const oggetto of [scarpa,stivale]) {
    ingresso.observe(oggetto);
    const tasto = oggetto === scarpa ? $('[data-ripeti="scarpa"]') : $('[data-ripeti="stivale"]');
    tasto.onclick = () => tempi.set(oggetto,performance.now());
  }
  let px = 0, py = 0, tx = 0, ty = 0;
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  (function giro() {
    for (const [oggetto,inizio] of tempi) {
      const t = dolce((performance.now()-inizio-340)/1550);
      if (oggetto === scarpa) {
        scarpa.style.setProperty('--w', t*100+'%');
        scarpa.style.setProperty('--linea', Math.sin(t*Math.PI));
      }
      else {
        stivale.style.setProperty('--s', t);
        const cm = (34-19.5*t).toFixed(1).replace('.',',');
        if (cm !== misura.textContent) misura.textContent = cm;
      }
      if (t === 1) tempi.delete(oggetto);
    }
    if (scrollY < innerHeight * 1.6 && Math.abs(tx - px) + Math.abs(ty - py) > .002) { px += (tx - px) * .07; py += (ty - py) * .07; root.style.setProperty('--px', px.toFixed(3)); root.style.setProperty('--py', py.toFixed(3)); }
    requestAnimationFrame(giro);
  })();
})();

/* Due accessori si costruiscono da soli quando arrivano sullo schermo; fuori schermo aspettano. */
if (viva) $$('.nasce').forEach(fascia => {
  const palco = $('.palco', fascia); let scena, foto, t = 0, prima = 0, visto = false, partito = false, gira = 0;
  const passo = ora => {
    gira = 0; if (!visto || !partito) return;
    if (scena && foto.every(i => i.complete)) { t += Math.min(60, ora - prima); scena.disegna(Math.min(t, scena.durata)); }
    prima = ora; if (!scena || t < scena.durata) gira = requestAnimationFrame(passo);
  }, via = () => { if (!gira) { prima = performance.now(); gira = requestAnimationFrame(passo); } };
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { scena = officina(palco, palco.dataset.scena); foto = $$('.opera img', palco); o.disconnect(); } }, { rootMargin: '100%' }).observe(fascia);
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; partito ||= e.intersectionRatio >= .5; via(); }, { threshold: [0, .5] }).observe(palco);
  $('.ripeti', fascia).onclick = () => { t = 0; partito = true; via(); };
});

/* Collezioni: gira da solo finche' e' sullo schermo, che si scorra o no. */
(() => {
  const sez = $('#collezioni'), buste = $$('.busta', sez), viste = $$('.vista', sez), fondi = $$('.giro__fondi i', sez), bFerma = $('[data-ferma]', sez), com = $('.giro__comandi', sez);
  const TEMPO = 2300, N = viste.length;               // ogni moodboard resta 2,3 secondi
  let p = 0, m = 0, t = 0, prima = 0, visto = false, fermo = !viva;
  const foto = i => $$('.quadro img', viste[i]), punti = i => $$('.punti-tempo i', viste[i]), nome = i => $('.titolo', viste[i]).getAttribute('aria-label');
  const carica = i => foto(i).forEach(f => { f.loading = 'eager'; f.decode().catch(() => { }); });   // pronte prima di entrare, cosi' il cambio non scatta
  const tinta = i => com.style.setProperty('--t', viste[i].style.getPropertyValue('--t'));
  function pila() { buste.forEach((b, i) => { const k = (i - p + N) % N; b.dataset.pos = k; b.style.setProperty('--pos', k); b.setAttribute('aria-label', k ? `Porta davanti ${nome(i)}` : `${nome(i)}, passa alla prossima`); b.tabIndex = k === N - 1 ? -1 : 0; }); }
  function segna() { punti(p).forEach((i, j) => i.style.setProperty('--f', j < m ? 1 : j === m ? (fermo ? 1 : clamp(t / TEMPO)).toFixed(3) : 0)); }
  function mood(j) {                                   // stesso progetto: la tavola nuova entra di lato, solo nel riquadro
    const f = foto(p), v = f[m]; f.forEach(x => x.className = '');
    if (viva) { v.className = 'esce'; f[j].className = 'entra'; } else f[j].className = 'sta';
    m = j; t = 0; segna();
  }
  function progetto(i) {                               // progetto nuovo: la copertina si ribalta, cambiano fondi, titolo e riquadro
    if (i === p) return; const v = p; p = i; m = 0; t = 0;
    [viste, fondi].forEach(g => g.forEach((e, j) => { e.classList.remove('qui', 'prima', 'primo'); if (j === v) e.classList.add('prima'); if (j === i) e.classList.add('qui'); }));
    viste.forEach((e, j) => e.inert = j !== i);
    foto(i).forEach((x, j) => x.className = j ? '' : 'sta'); segna();
    if (viva && (i - v + N) % N === 1) { const b = buste[v]; b.classList.remove('via'); void b.offsetWidth; b.classList.add('via'); b.onanimationend = () => b.classList.remove('via'); }
    pila(); carica(i); carica((i + 1) % N); tinta(i); segnaVoce(viste[i].id.slice(2));
  }
  // chi sta per premere il tasto non si vede cambiare il progetto sotto il dito: i moodboard continuano, il progetto aspetta
  const aspetta = () => $('.tasto:hover, .tasto:focus-visible', viste[p]);
  const avanti = () => { const n = foto(p).length; if (m < n - 1) mood(m + 1); else if (aspetta()) mood(0); else progetto((p + 1) % N); };

  viste[0].classList.add('qui', 'primo'); fondi[0].classList.add('qui', 'primo'); viste.forEach((e, j) => e.inert = j > 0); foto(0)[0].className = 'sta'; tinta(0); pila();
  buste.forEach((b, i) => b.addEventListener('click', () => progetto(i === p ? (p + 1) % N : i)));
  $$('[data-va]', sez).forEach(b => b.addEventListener('click', () => progetto((p + +b.dataset.va + N) % N)));
  const stato = () => { bFerma.setAttribute('aria-pressed', fermo); bFerma.setAttribute('aria-label', fermo ? 'Fai ripartire' : 'Ferma'); segna(); };
  bFerma.addEventListener('click', () => { fermo = !fermo; stato(); }); stato();
  const apri = k => { const i = viste.findIndex(v => v.id === 'c-' + k); if (i < 0) return; scorri(sez.getBoundingClientRect().top + scrollY, { immediate: true }); progetto(i); segnaVoce(k); };
  $$('[data-collezione]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); apri(a.dataset.collezione); history.replaceState(null, '', a.hash); }));
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; if (visto) { carica(p); carica((p + 1) % N); } }).observe(sez);
  (function giro(ora) {
    const dt = Math.min(100, ora - prima || 0); prima = ora;
    if (visto && !fermo && !document.hidden) { t += dt; if (t >= TEMPO) avanti(); else segna(); }
    requestAnimationFrame(giro);
  })(0);
  addEventListener('scroll', () => segnaVoce(viste[p].id.slice(2)), { passive: true });
  if (location.hash.startsWith('#c-')) { const k = location.hash.slice(3); requestAnimationFrame(() => apri(k)); addEventListener('load', () => requestAnimationFrame(() => Math.abs(sez.getBoundingClientRect().top) < innerHeight * 1.5 && apri(k))); }   // di nuovo a caricamento finito: i caratteri e l'ancora del browser spostano la pagina
  segnaVoce(viste[p].id.slice(2));
})();
