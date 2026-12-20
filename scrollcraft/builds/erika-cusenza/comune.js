/* Regia dello scroll, velo di caricamento, campionario e libro delle tavole: serve a tutte le pagine. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, viva = !ScrollCraft.reduce;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const dolce = t => (t = clamp(t), t * t * (3 - 2 * t));
root.classList.add('js');
if (viva) {
  root.classList.add('viva');
  $$('[data-vivo]').forEach(el => { const [act, span] = el.dataset.vivo.split(' '); el.dataset.scAct = act; el.dataset.scSpan = span; });
}
ScrollCraft.mount(document.body);
/* ---- Regia dello scroll
   La pagina va al massimo a VELOCE schermi al secondo e si ferma davanti a ogni animazione finche' non e' finita.
   Chi spinge di piu' non salta niente: fa girare piu' in fretta le animazioni (ritmo). */
const VELOCE = 1.3, LERP = .11;
let spinta = 0;                                        // quanto si sta spingendo, in schermi: cala da sola in mezzo secondo
const ritmo = (max = 3) => 1 + (max - 1) * clamp(spinta / .35);
const soste = [], compiti = [];                        // soste: (y, verso) => [fin dove si sale, fin dove si scende]; compiti: una chiamata per fotogramma
function regola(e) {
  const ev = e.event, tipo = ev.type, alto = innerHeight;
  if (ev.ctrlKey || !e.deltaY) return true;
  if (ev.touches?.length > 1 || visualViewport.scale > 1.02) return false;             // lo zoom con le dita resta del telefono
  if (!$('.libro[open]')) spinta = Math.min(.5, spinta + Math.abs(e.deltaY) / alto);
  if (lenis.isStopped || lenis.isLocked) return true;
  if (ev.cancelable && tipo !== 'touchend') ev.preventDefault();
  const y = lenis.animatedScroll, v = Math.sign(e.deltaY), o = { programmatic: false, lerp: LERP };
  let meta = lenis.targetScroll + e.deltaY, largo = alto * VELOCE / (LERP * 60);       // la distanza dalla meta decide la velocita'
  if (tipo === 'touchmove') { o.lerp = 1; largo = 1 / 0; }                             // il foglio segue il dito
  if (tipo === 'touchend') { o.lerp = .075; largo = 1 / 0; meta = lenis.targetScroll + v * Math.abs(lenis.velocity) ** 1.5; }
  if (tipo === 'keydown' && Math.abs(e.deltaY) > 60) {
    if (Math.abs(e.deltaY) > alto * 1.2) { scorri(meta, { immediate: true }); return false; }      // Inizio e Fine sono salti voluti, come le voci del campionario
    Object.assign(o, { lerp: undefined, duration: .9, easing: t => 1 - (1 - t) ** 2 }); largo = alto * .9;
  }
  let su = y - largo, giu = y + largo;
  for (const s of soste) { const r = s(y, v); if (r) { su = Math.max(su, r[0]); giu = Math.min(giu, r[1]); } }
  lenis.scrollTo(Math.min(giu, Math.max(su, meta)), o);
  return false;
}
const lenis = viva ? new Lenis({ lerp: LERP, wheelMultiplier: .95, autoRaf: true, syncTouch: true, smoothKeyboard: true, virtualScroll: regola }) : null;
const scorri = (y, o) => lenis ? lenis.scrollTo(y, { force: true, ...o }) : scrollTo({ top: y, behavior: 'instant' });
let battuta = 0;
(function battito(t) {
  const dt = Math.min(60, t - battuta || 0); battuta = t; spinta *= Math.exp(-dt / 500);
  if (!root.classList.contains('carica')) compiti.forEach(f => f(dt, t));
  requestAnimationFrame(battito);
})(0);

/* Se la finestra cambia formato (spostata su uno schermo verticale, telefono girato) si resta davanti a quello che si stava guardando */
const blocchi = $$('main > section, #disegno > div'); let segno = null, alta = 0;
addEventListener('scroll', () => {
  const c = innerHeight / 2; segno = null; alta = root.scrollHeight;
  if (scrollY > 1) for (const el of blocchi) { const r = el.getBoundingClientRect(); if (r.top <= c && r.bottom > c) segno = { el, f: (c - r.top) / r.height }; }
}, { passive: true });
addEventListener('resize', () => {
  if (!segno || root.scrollHeight === alta) return;    // sui telefoni la barra degli indirizzi cambia la finestra, non la pagina
  const r = segno.el.getBoundingClientRect(), y = scrollY + r.top + r.height * segno.f - innerHeight / 2;
  lenis?.resize(); scorri(y, { immediate: true });
});

/* Sosta: chi scende non passa oltre el finche' non e' fatta. Salendo non trattiene. */
const sosta = (el, fatta) => soste.push((q, v) => {
  if (v < 0 || fatta()) return; const r = el.getBoundingClientRect(), y = scrollY + r.top + (r.height - innerHeight) / 2;
  return q > y + 2 ? null : [0, y];
});

/* Nastro: le animazioni CSS di un elemento (quelle sotto la classe "va") come una pellicola sola, che va avanti e indietro.
   Senza "si" l'elemento e' come all'inizio, con "si" e' come alla fine: "va" c'e' solo mentre si muove. */
function nastro(el) {
  let a = null, t = 0, fatto = false;
  const n = {
    fermo: si => !a && fatto === si,
    subito(si) { a = null; fatto = si; el.classList.remove('va'); el.classList.toggle('si', si); },
    porta(si, dt) {                                    // risponde vero quando e' arrivato
      if (n.fermo(si)) return true;
      if (!a) {
        el.classList.add('si', 'va'); a = el.getAnimations({ subtree: true }); a.forEach(x => x.pause());
        a.fine = Math.max(0, ...a.map(x => x.effect.getComputedTiming().endTime)); t = fatto ? a.fine : 0;
      }
      t = clamp(t + (si ? dt : -dt), 0, a.fine); a.forEach(x => x.currentTime = t);
      if (t === (si ? a.fine : 0)) n.subito(si);
      return !a;
    }
  };
  return n;
}

/* Tappe: una sezione ferma e' una fila di soste, da 0 a N. Un gesto porta a quella accanto e si riparte solo quando l'animazione e' finita.
   mostra(k, salto, da) dice dove si va (salto: ci si arriva da lontano), finita(k, verso) se si puo' proseguire.
   Con prima = -1 anche l'entrata si riavvolge: uscendo dall'alto la sezione si smonta, poi la pagina riprende a salire. */
function tappe(sez, N, { mostra, finita, prima = 0 }) {
  const passo = () => (sez.offsetHeight - innerHeight) / (N + .35), y = i => sez.offsetTop + Math.max(0, i) * passo();
  let k = prima, vola = null, dentro = false, esce = false;
  function plana(meta) {
    const mio = vola = {}, libera = () => { if (vola === mio) vola = null; };
    lenis.reset();                                     // la meta di prima poteva gia' essere questa: cosi' il volo parte sempre, e blocca
    lenis.scrollTo(meta, { duration: .7, easing: t => 1 - (1 - t) ** 4, lock: true, force: true, onComplete: libera }); setTimeout(libera, 1200);
  }
  const va = (i, salto) => { const da = k; k = i; mostra(i, salto, da); }, vai = i => { va(i, false); plana(y(i)); };
  soste.push((q, v) => {
    const a = y(0), b = y(N);
    if (q < a - 2) return [0, a];
    if (q > b + 2) return [b, 1 / 0];
    if (vola || !finita(k, v)) return [y(k), y(k)];
    return [k > 0 ? y(k - 1) : prima ? a - 40 : 0, k < N ? y(k + 1) : 1 / 0];
  });
  compiti.push(() => {
    if (vola) return;
    const q = scrollY, a = y(0), d = (q - a) / passo();
    if (prima) {
      if (q < a - innerHeight * .4) { dentro = esce = false; if (k !== prima) va(prima, q < a - innerHeight); return; }
      dentro ||= q >= a - 2; esce &&= d < .5;
      if (esce) { if (finita(k, -1)) plana(a - innerHeight * .5); return; }
      if (k === prima) { va(clamp(Math.floor(d + .6), 0, N), d > .5); return; }
      if (!k && dentro && q < a - 2) { esce = true; vai(prima); return; }
    }
    if (Math.abs(d - k) < 1.2 && d > -.7 && d < N + .34) { if (d > k + .09 && k < N) vai(k + 1); else if (d < k - .09 && k > 0) vai(k - 1); }
    else { const i = clamp(Math.floor(d + .6), 0, N); if (i !== k) va(i, true); }       // un salto: si va dritti alla sosta giusta
  });
  addEventListener('resize', () => { if (k > 0 && scrollY < y(N) + 2) scorri(y(k), { immediate: true }); });
  return { vai, get k() { return k; } };
}

/* campionario: segna la voce della sezione che si sta guardando */
const voci = $$('.campionario a[href^="#"]').map(a => ({ a, el: $(a.hash) }));
function segnaVoce(scelta) {
  let ora = null; const y = innerHeight * .5, g = $('#collezioni');
  for (const v of voci) if (v.el && !v.a.dataset.collezione && v.el.getBoundingClientRect().top <= y) ora = v;
  if (g) { const r = g.getBoundingClientRect(); if (r.top <= y && r.bottom > y) ora = voci.find(v => v.a.dataset.collezione === scelta) || ora; }
  voci.forEach(v => v === ora ? v.a.setAttribute('aria-current', 'true') : v.a.removeAttribute('aria-current'));
}
if (viva) $$('a[href^="#"]:not([data-collezione])').forEach(a => a.addEventListener('click', e => {
  const el = $(a.hash); if (!el) return;
  e.preventDefault(); scorri(el.getBoundingClientRect().top + scrollY, { immediate: true }); history.replaceState(null, '', a.hash);
  if (a.classList.contains('salta')) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
}));

/* libro delle tavole */
$$('[data-libro]').forEach(b => b.addEventListener('click', () => {
  const d = $('#libro-' + b.dataset.libro), ul = $('ul', d);
  lenis?.stop(); d.showModal(); const pagina = Number(b.dataset.pagina || 0);
  ul.scrollTo({ left: ul.children[pagina].offsetLeft - ul.children[0].offsetLeft, behavior: 'instant' });
  ul.dispatchEvent(new Event('scroll')); ul.focus({ preventScroll: true });
}));
$$('.libro').forEach(d => {
  const ul = $('ul', d), out = $('output', d), [prima, dopo] = $$('footer button', d), n = ul.children.length;
  d.setAttribute('data-lenis-prevent', '');
  const passo = () => ul.children[1].offsetLeft - ul.children[0].offsetLeft, qui = () => Math.round(ul.scrollLeft / passo());
  const segna = () => { const i = clamp(qui(), 0, n - 1); out.value = `${i + 1} di ${n}`; prima.disabled = i === 0; dopo.disabled = i === n - 1; };
  const vai = k => ul.scrollTo({ left: clamp(qui() + k, 0, n - 1) * passo(), behavior: viva ? 'smooth' : 'instant' });
  prima.onclick = () => vai(-1); dopo.onclick = () => vai(1);
  ul.addEventListener('scroll', segna, { passive: true });
  ul.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); vai(k); } });
  $('header button', d).onclick = () => d.close();
  d.addEventListener('close', () => lenis?.start());
});

/* Velo: il foglio sopra la pagina. La forbice lo taglia tanto quanto e' gia' caricato, poi le due meta' se ne vanno. */
if (root.classList.contains('carica')) (() => {
  const velo = $('.velo'), [su, giu] = $$('.velo__meta', velo), forbici = $('.velo__forbici', velo), [sotto, sopra] = $$('.lama', velo), coperta = $('#sotto rect', velo);
  const attese = [...document.images].filter(i => i.loading !== 'lazy').map(i => i.decode()); attese.push(document.fonts.ready);
  let pronte = 0, f = 0, via = 0, ora = 0, totale = 0; attese.forEach(a => a.catch(() => { }).finally(() => pronte++));
  lenis.stop();
  (function taglia(t) {
    const dt = Math.min(50, t - ora || 0), W = innerWidth, H = innerHeight, N = clamp(Math.round(W / 200), 4, 8), lama = W / (.75 * N); ora = t; totale += dt;
    f = Math.min(f + dt * ritmo() / 340, N * (totale > 8000 ? 1 : pronte / attese.length));       // una sforbiciata ogni 340 ms; dopo 8 secondi si apre comunque
    const i = Math.min(N - 1, Math.floor(f)), g = f - i, apre = dolce(g / .45), chiude = dolce((g - .45) / .55);   // prima la forbice avanza aprendosi, poi chiude e taglia
    const corpo = (i - 1 + apre) * .75 * lama - .25 * lama, fronte = f >= N ? W * 1.02 : (i + chiude) * .75 * lama, angolo = 3 + 17 * apre * (1 - chiude);
    if (f >= N) { if (!via) { root.classList.remove('carica'); velo.classList.add('via'); lenis.start(); } via = Math.min(1, via + dt / 950); }
    const lembo = x => H * .075 * Math.max(0, (fronte - x) / W) ** 1.35, punti = [...Array(15)].map((_, j) => { const x = j < 14 ? fronte * j / 13 : W + 2; return [x, lembo(x)]; });
    su.style.clipPath = `polygon(0 0,100% 0,${punti.toReversed().map(([x, y]) => `${x}px ${H / 2 - y}px`)})`;
    giu.style.clipPath = `polygon(0 100%,100% 100%,${punti.toReversed().map(([x, y]) => `${x}px ${H / 2 + y - .5}px`)})`;
    const e = via * via * (3 - 2 * via); su.style.transform = `translateY(${-62 * e}%) rotate(${-5 * e}deg)`; giu.style.transform = `translateY(${62 * e}%) rotate(${4 * e}deg)`;
    velo.style.setProperty('--fronte', fronte + 'px');
    forbici.style.transform = `translate(${corpo + e * W * .5}px, ${H / 2}px) scale(${lama / 100})`; sopra.style.transform = `rotate(${-angolo}deg)`; sotto.style.transform = `rotate(${angolo}deg)`;
    coperta.setAttribute('width', 200 + (fronte - corpo) / lama * 100);
    if (via < 1) requestAnimationFrame(taglia); else velo.remove();
  })(0);
})();
