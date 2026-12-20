/* Abbinare: lo scroll sceglie la coppia, il tempo fa il cambio, in avanti e all'indietro. Cosi' nessun cambio puo' restare a meta'. */
if (viva) (() => {
  const sez = $('#metodo'), coppie = $$('.coppia', sez).map(nastro);
  const T = tappe(sez, coppie.length, {
    mostra: (i, salto, da) => { if (salto) coppie.forEach((c, j) => { if (j !== i - 1 || da > i) c.subito(j < i); }); },
    finita: k => coppie.every((c, j) => c.fermo(j < k))
  });
  compiti.push(dt => coppie.forEach((c, j) => c.porta(j < T.k, dt * ritmo())));
  addEventListener('load', () => $$('img', sez).forEach(i => i.decode().catch(() => { })));
})();

/* Copertina: i piani seguono il puntatore. Stivale: i numeri sono quelli della scheda tecnica. */
(() => {
  const misura = $('.misura span'), scarpa = $('.dis__sovrapposti'), stivale = $('.dis__stivale > div');
  if (!viva) return;
  const cose = [[scarpa, 'scarpa'], [stivale, 'stivale']].map(([el, nome]) => {
    const c = { el, t: null, vista: false }; $(`[data-ripeti="${nome}"]`).onclick = () => c.t = 0; sosta(el, () => c.vista); return c;
  });
  const ingresso = new IntersectionObserver(voci => voci.forEach(({ target, isIntersecting }) => { if (isIntersecting) { cose.find(c => c.el === target).t = 0; ingresso.unobserve(target); } }), { threshold: .38 });
  cose.forEach(c => ingresso.observe(c.el));
  let px = 0, py = 0, tx = 0, ty = 0;
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  compiti.push(dt => {
    for (const c of cose) if (c.t !== null) {
      c.t += dt * ritmo(); const t = dolce((c.t - 340) / 1550);
      if (c.el === scarpa) { scarpa.style.setProperty('--w', t * 100 + '%'); scarpa.style.setProperty('--linea', Math.sin(t * Math.PI)); }
      else {
        stivale.style.setProperty('--s', t);
        const cm = (34 - 19.5 * t).toFixed(1).replace('.', ','); if (cm !== misura.textContent) misura.textContent = cm;
      }
      if (t === 1) { c.t = null; c.vista = true; }
    }
    if (scrollY < innerHeight * 1.6 && Math.abs(tx - px) + Math.abs(ty - py) > .002) { px += (tx - px) * .07; py += (ty - py) * .07; root.style.setProperty('--px', px.toFixed(3)); root.style.setProperty('--py', py.toFixed(3)); }
  });
})();

/* Due accessori si costruiscono da soli quando arrivano sullo schermo; fuori schermo aspettano. */
if (viva) $$('.nasce').forEach(fascia => {
  const palco = $('.palco', fascia); let scena, foto, t = 0, attesa = 0, visto = false, partito = false, vista = false;
  compiti.push(dt => {
    if (!visto || !partito || !scena || t >= scena.durata) return;
    if (!foto.every(i => i.complete)) { attesa += dt; return; }
    t = Math.min(scena.durata, t + dt * ritmo(5)); scena.disegna(t); vista ||= t === scena.durata;
  });
  sosta(palco, () => vista || attesa > 2500);          // se la rete non porta le immagini, non si resta bloccati qui
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { scena = officina(palco, palco.dataset.scena); foto = $$('.opera img', palco); o.disconnect(); } }, { rootMargin: '300%' }).observe(fascia);
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; partito ||= e.intersectionRatio >= .5; }, { threshold: [0, .5] }).observe(palco);
  $('.ripeti', fascia).onclick = () => { t = 0; partito = true; };
});

/* Collezioni: gira da solo finche' e' sullo schermo, che si scorra o no. */
(() => {
  const sez = $('#collezioni'), buste = $$('.busta', sez), viste = $$('.vista', sez), fondi = $$('.giro__fondi i', sez), bFerma = $('[data-ferma]', sez), com = $('.giro__comandi', sez);
  const TEMPO = 2300, N = viste.length;               // ogni moodboard resta 2,3 secondi
  let p = 0, m = 0, t = 0, arrivo = 0, visto = false, fermo = !viva;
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
  compiti.push(dt => { if (visto && !fermo) { t += dt; if (t >= TEMPO) avanti(); else segna(); } if (arrivo < 900 && Math.abs(sez.getBoundingClientRect().top) < 3) arrivo += dt * ritmo(); });
  sosta(sez, () => arrivo >= 900);                     // anche chi corre si ferma un attimo davanti alle collezioni
  addEventListener('scroll', () => segnaVoce(viste[p].id.slice(2)), { passive: true });
  if (location.hash.startsWith('#c-')) { const k = location.hash.slice(3); requestAnimationFrame(() => apri(k)); addEventListener('load', () => requestAnimationFrame(() => Math.abs(sez.getBoundingClientRect().top) < innerHeight * 1.5 && apri(k))); }   // di nuovo a caricamento finito: i caratteri e l'ancora del browser spostano la pagina
  segnaVoce(viste[p].id.slice(2));
})();
