/* Lenis, campionario e libro delle tavole: serve a tutte le pagine. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, viva = !ScrollCraft.reduce, tocco = matchMedia('(pointer: coarse)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const dolce = t => (t = clamp(t), t * t * (3 - 2 * t));
root.classList.add('js');
if (viva) {
  root.classList.add('viva');
  $$('[data-vivo]').forEach(el => { const [act, span] = el.dataset.vivo.split(' '); el.dataset.scAct = act; el.dataset.scSpan = span; });
}
ScrollCraft.mount(document.body);
const lenis = viva ? new Lenis({ lerp: .11, wheelMultiplier: .95, autoRaf: true }) : null;
const scorri = (y, o) => lenis ? lenis.scrollTo(y, { force: true, ...o }) : scrollTo({ top: y, behavior: 'instant' });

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
