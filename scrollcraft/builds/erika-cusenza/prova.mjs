// Prova del sito. Serve la cartella su una porta, poi: npm i playwright-core && node prova.mjs [http://localhost:4500/]
import { chromium } from 'playwright-core'; import assert from 'node:assert';
const URL = (process.argv[2] || 'http://localhost:4500/').replace(/\/?$/, '/'), b = await chromium.launch({ channel: 'chrome' }), err = [];
const ID = ['fil-rouge', 'vestella', 'water-mover', 'lamu', 'manenti', 'raf-iuter'], ACCESSORI = { vestella: 3, 'water-mover': 1, lamu: 3, manenti: 10 };
async function apri(pag, o = {}) {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, ...o }), p = await c.newPage(); p.setDefaultTimeout(25000);
  p.on('console', m => m.type() === 'error' && err.push(pag + ' ' + m.text())); p.on('pageerror', e => err.push(pag + ' ' + e.message)); p.on('response', r => r.status() >= 400 && err.push(r.url())); p.on('request', r => r.url().startsWith('http') && !r.url().startsWith(URL) && err.push('esterno: ' + r.url()));
  await p.goto(URL + pag, { waitUntil: 'load', referer: URL }); return p;      // come da un'altra pagina del sito: senza il foglio da tagliare
}
const salta = (p, s, k = 0) => p.evaluate(([s, k]) => { const e = document.querySelector(s); lenis.scrollTo(e.offsetTop + (e.offsetHeight - innerHeight) * k, { immediate: true, force: true }); }, [s, k]);
const fermo = p => p.evaluate(() => new Promise(r => { let y = scrollY, n = 0; const f = () => { n = scrollY === y && !lenis.isLocked && !lenis.isScrolling ? n + 1 : 0; y = scrollY; n > 20 ? r() : requestAnimationFrame(f); }; f(); }));

// 1. abbinamenti: ovunque ci si fermi, le meta' finiscono chiuse o aperte, mai in mezzo
async function coppie() {
  const p = await apri('index.html'); await salta(p, '#metodo', .02); await p.mouse.move(700, 450);
  const stato = () => p.evaluate(() => { const s = document.querySelector('#metodo'), passo = (s.offsetHeight - innerHeight) / 6.35; return { d: (scrollY - s.offsetTop) / passo, k: document.querySelectorAll('.coppia.si').length, x: [...document.querySelectorAll('.coppia')].map(c => c.classList.contains('si') ? !c.matches('.va') && [...c.querySelectorAll('.meta')].every(m => getComputedStyle(m).transform === 'none') : getComputedStyle(c).visibility === 'hidden') }; });
  const quieto = () => p.waitForFunction(() => !document.querySelector('.coppia.va')), integro = s => s.x.every(Boolean);
  for (let i = 1; i <= 6; i++) { await p.mouse.wheel(0, 100); await p.waitForFunction(i => document.querySelectorAll('.coppia.si').length === i, i); await fermo(p); await quieto(); const s = await stato(); assert.ok(integro(s), `coppia ${i}`); assert.ok(Math.abs(s.d - i) < .03, `riposo ${i}: ${s.d}`); }
  for (let i = 5; i >= 3; i--) { await p.mouse.wheel(0, -100); await p.waitForFunction(i => document.querySelectorAll('.coppia.si').length === i, i); await fermo(p); await quieto(); assert.ok(integro(await stato()), `indietro ${i}`); }
  for (const g of [[240, 2, 35], [-90, 5, 60], [130, 4, 15], [-400, 1, 0], [60, 7, 90], [33, 3, 20], [-50, 9, 40]]) { for (let j = 0; j < g[1]; j++) { await p.mouse.wheel(0, g[0]); if (g[2]) await p.waitForTimeout(g[2]); } await fermo(p); await quieto(); const s = await stato(); assert.ok(integro(s), 'gesto ' + g); assert.ok(s.d < 0 || s.d > 6 || Math.abs(s.d - s.k) < .1, `fermo tra due coppie: ${s.d} ${s.k}`); }
  await p.context().close(); return 'abbinamenti';
}
async function disegno() {
  const p = await apri('index.html', {viewport:{width:390,height:844}});
  for (const nome of ['scarpa','stivale']) {
    const tasto = p.locator('[data-ripeti="'+nome+'"]');
    await p.locator('.dis__'+nome).evaluate(el=>lenis.scrollTo(el,{immediate:true,force:true}));
    const attesa = (fine) => p.waitForFunction(([nome,fine]) => {
      const t = nome === 'scarpa' ? parseFloat(document.querySelector('.dis__sovrapposti').style.getPropertyValue('--w')) / 100
        : parseFloat(document.querySelector('.dis__stivale > div').style.getPropertyValue('--s'));
      return fine ? t === 1 : t < 1;
    },[nome,fine]);
    await attesa(true); await tasto.click(); await attesa(false); await attesa(true);
  }
  assert.equal(await p.textContent('.misura span'), '14,5');
  for (const s of ['.nasce:not(.nasce--destra)', '.nasce--destra']) {                                                     // ballerina e Water Mover: partono da sole, arrivano in fondo, si rivedono
    await p.locator(s + ' .palco').evaluate(el => lenis.scrollTo(el, { immediate: true, force: true, offset: -60 })); const forma = () => p.locator(s + ' .opera').evaluate(e => e.querySelector('.sagoma .gruppo, .mondo-3d').style.transform);
    const prima = await forma(); await p.waitForFunction(([s, v]) => document.querySelector(s + ' .opera')?.querySelector('.sagoma .gruppo, .mondo-3d').style.transform !== v, [s, prima]);
    await p.locator(s + ' .ripeti').click();
  }
  await p.context().close(); return 'disegno';
}
// 2. carosello: va da solo, anche mentre si scorre; fuori schermo e in pausa si ferma; il progetto aspetta chi e' sul tasto
async function carosello() {
  const p = await apri('index.html'); await salta(p, '#collezioni'); await p.mouse.move(5, 5);
  const ora = () => p.evaluate(() => { const v = document.querySelector('.vista.qui'); return v.id + ' ' + [...v.querySelectorAll('.quadro img')].findIndex(i => /sta|entra/.test(i.className)); }), cambia = async v => { await p.waitForFunction(v => { const q = document.querySelector('.vista.qui'); return q.id + ' ' + [...q.querySelectorAll('.quadro img')].findIndex(i => /sta|entra/.test(i.className)) !== v; }, v); return ora(); };
  const giri = [await ora()]; while (giri.length < 7) giri.push(await cambia(giri.at(-1)));
  assert.deepEqual(giri, ['c-fil-rouge 0', 'c-fil-rouge 1', 'c-fil-rouge 2', 'c-fil-rouge 3', 'c-fil-rouge 4', 'c-vestella 0', 'c-vestella 1']);
  let v = await ora(); const gira = setInterval(() => p.mouse.wheel(0, Math.random() > .5 ? 60 : -60).catch(() => { }), 120); v = await cambia(v); clearInterval(gira); await fermo(p);                                  // continua mentre si scorre
  await p.click('#collezioni [data-ferma]'); v = await ora(); await p.waitForTimeout(3000); assert.equal(await ora(), v, 'pausa'); await p.click('#collezioni [data-ferma]'); await cambia(v);
  await salta(p, '#copertina'); await p.waitForTimeout(300); v = await ora(); await p.waitForTimeout(3000); assert.equal(await ora(), v, 'fuori schermo'); await salta(p, '#collezioni'); await cambia(v);
  await p.click('.busta[data-pos="2"]', { position: { x: 60, y: 8 } }); assert.ok((await ora()).startsWith('c-manenti') || (await ora()).startsWith('c-lamu') || (await ora()).startsWith('c-raf'));
  await p.hover('.vista.qui .tasto'); const chi = (await ora()).split(' ')[0]; for (let i = 0, w = await ora(); i < 6; i++) { w = await cambia(w); assert.ok(w.startsWith(chi), 'il progetto cambia sotto il puntatore'); }
  for (const id of ID) { await p.click(`.campionario [data-collezione="${id}"]`); assert.equal((await ora()).split(' ')[0], 'c-' + id); assert.equal(await p.getAttribute(`.campionario [data-collezione="${id}"]`, 'aria-current'), 'true'); }
  await p.waitForTimeout(1200); await p.click('.vista.qui .tasto'); await p.waitForURL('**/raf-iuter.html');
  await p.evaluate(() => document.activeViewTransition?.finished);
  await p.goto(URL + 'index.html#c-lamu'); await p.waitForFunction(() => document.querySelector('.vista.qui').id === 'c-lamu' && Math.abs(document.querySelector('#collezioni').getBoundingClientRect().top) < 3);
  await p.context().close(); return 'carosello';
}
// 3. sfilate: i moodboard si compongono, cadono fino in fondo, i modelli escono a tempo, la galleria si apre e si chiude
async function sfilata(id) {
  const p = await apri(id + '.html'); assert.ok(await p.getAttribute('h1 svg', 'aria-label')); await p.mouse.move(700, 450);
  for (const [i, k] of [[0, 0], [1, .25]]) { await salta(p, '#passerella', k); await p.waitForFunction(i => document.querySelectorAll('.tavola')[i].matches('.finita'), i, { timeout: 8000 }); }   // ferma li', la tavola si monta da sola
  assert.ok(await p.evaluate(() => [...document.querySelectorAll('.tavola.finita i')].every(i => i.style.opacity === '1' && / rotate\(calc\(var\(--r\) \* 0\)\) scale\(1\)$/.test(i.style.transform))), 'pezzi al loro posto');
  await salta(p, '#passerella', .69); await p.waitForFunction(() => document.querySelector('.tavola:last-child').classList.contains('finita'));
  await p.waitForSelector('.atelier.si .pezzi');
  const banco = p.locator('.atelier');
  const prove = banco.locator('figure');
  if (id === 'fil-rouge') {
    assert.equal(await prove.count(), 20);
    assert.deepEqual(await p.locator('.fig b').allTextContents(), Array.from({length:20},(_,i) => 'Look '+(i+1)));
    // ginocchio, caviglia e punta: la gamba destra del foglio resta sempre a destra dell'altra, a ogni istante e a ogni ampiezza del passo
    const vicini = await p.evaluate(async () => Promise.all([...document.querySelectorAll('[data-anima]')].map(async i => {
      const d = JSON.parse(i.dataset.anima), img = new Image(); if (!d.gambe) return 99; img.src = (i.querySelector('img') ?? i).getAttribute('src').replace('look/look', 'look/uscita'); await img.decode(); const f = figurino(img, d, 0); let min = 99;
      for (let a = 0; a <= 1; a += .2) for (let t = 0; t < 2400; t += 12) { const g = f.giunti(t, a, 0).gambe; for (const j of [2, 3, 4]) min = Math.min(min, g[1][j][1] + d.gambe[1].n[j - 1][1] - g[0][j][1] - d.gambe[0].n[j - 1][1]); }
      return min;
    }))); assert.equal(vicini.length, 20); assert.ok(Math.min(...vicini) > 8, 'gambe incrociate: ' + vicini);
  }
  await p.waitForTimeout(800);
  if (await prove.count() > 1) {
    await banco.locator('[data-pausa]').click();
    await banco.locator('[data-passo="1"]').click();
    await prove.nth(1).waitFor();
  }
  const indice = Number(await banco.locator('figure:visible').getAttribute('data-pagina'));
  await banco.locator('[data-libro]').click();
  await p.waitForFunction(i => document.querySelector('.libro output').value.startsWith(i+' di '),indice+1);
  await p.keyboard.press('Escape');
  while (!await p.locator('.scena.aperta').count()) { await p.mouse.wheel(0, 120); await p.waitForTimeout(80); } await fermo(p);      // prima il modello finisce di comporsi
  assert.ok(await p.evaluate(() => [...document.querySelectorAll('.tavola')].every(t => /rotateX\(90/.test(t.style.transform))), 'tavole a terra');
  const look = () => p.textContent('.ora__look b'), y = await p.evaluate(() => scrollY); await p.waitForFunction(() => document.querySelector('.ora__look b').textContent); const primo = await look();
  await p.waitForFunction(v => document.querySelector('.ora__look b').textContent + document.querySelector('.ora__look span').textContent !== v, primo + await p.textContent('.ora__look span')); assert.equal(await p.evaluate(() => scrollY), y, 'la sfilata va da sola');
  const pose = () => p.evaluate(() => [...document.querySelectorAll('.fig')].map(f => f.style.transform).join()); await p.click('.ora [data-ferma]'); const q = await pose(); await p.waitForTimeout(500); assert.equal(await pose(), q, 'ferma'); await p.click('.ora [data-passo="-1"]');
  await p.waitForFunction(v => document.querySelector('.ora__look b').textContent === v,primo);
  if (id === 'fil-rouge') assert.ok(await p.locator('.fig canvas:visible').count());
  await p.click('.ora [data-ferma]');
  await p.click('.ora [data-libro]'); const d = p.locator('.libro'), o = d.locator('output'), n = await d.locator('li').count(); assert.ok(await d.evaluate(e => e.open)); assert.equal(await o.innerText(), `1 di ${n}`);
  const conta = k => p.waitForFunction(t => document.querySelector('.libro output').value === t, `${k} di ${n}`); await p.keyboard.press('ArrowRight'); await conta(2); await fermo(p); await p.waitForTimeout(500); await d.getByText('Avanti').click(); await conta(3);
  await d.locator('ul').evaluate(u => u.scrollTo({ left: 1e6, behavior: 'instant' })); await conta(n); assert.ok(await d.getByText('Avanti').isDisabled());
  await d.locator('li img').evaluateAll(async l => { for (const i of l) { i.loading = 'eager'; await i.decode(); } });
  await p.keyboard.press('Escape'); assert.ok(!await d.evaluate(e => e.open)); assert.ok(await p.evaluate(() => document.activeElement.hasAttribute('data-libro')));
  assert.equal((await p.request.get(URL + await p.getAttribute('.prossima > a', 'href'))).status(), 200); await p.context().close(); return id;
}
// 4. accessori: niente sfilata, ogni modello si costruisce a tempo fino in fondo
async function costruzione(id) {
  const p = await apri(id + '.html'); await p.mouse.move(700, 450); for (const [i, k] of [[0, 0], [1, .25]]) { await salta(p, '#passerella', k); await p.waitForFunction(i => document.querySelectorAll('.tavola')[i].matches('.finita'), i, { timeout: 8000 }); }   // ferma li', la tavola si monta da sola
  await salta(p, '#passerella', .9); await p.waitForSelector('.atelier.si .opera'); assert.equal(await p.locator('.scena, .ora, [data-sfila], .fig').count(), 0);
  const banco = p.locator('.atelier'), prove = banco.locator('figure'); assert.equal(await prove.count(), ACCESSORI[id]);
  const passo = () => p.textContent('.atelier figure:not([hidden]) .qui'); await p.waitForSelector('.atelier .qui'); const primo = await passo(), y = await p.evaluate(() => scrollY);
  await p.waitForFunction(v => document.querySelector('.atelier figure:not([hidden]) .qui').textContent !== v, primo); assert.equal(await p.evaluate(() => scrollY), y, 'si costruisce da solo');
  const guasti = await p.evaluate(() => [...document.querySelectorAll('.atelier figure')].flatMap(f => {
    const s = officina(document.createElement('div'), f.dataset.modello), passi = [...f.querySelectorAll('.passi li')].map(l => +l.dataset.da); for (let t = 0; t <= s.durata; t += 50) s.disegna(t);
    return passi[0] === 0 && passi.every((v, i) => !i || v > passi[i - 1]) && passi.at(-1) < s.durata - 900 ? [] : [f.dataset.modello];
  })); assert.deepEqual(guasti, [], 'didascalie fuori tempo');
  if (ACCESSORI[id] > 1) {
    await banco.locator('[data-pausa]').click(); await banco.locator('[data-passo="1"]').click(); assert.ok(await prove.nth(1).locator('.palco').isVisible()); await p.waitForTimeout(300);
    const come = () => prove.nth(1).locator('.opera').evaluate(e => e.outerHTML), q = await come(); await p.waitForTimeout(400); assert.equal(await come(), q, 'ferma');
  } else { await banco.locator('[data-pausa]').click(); await p.waitForFunction(v => document.querySelector('.atelier .qui').textContent === v, primo); }
  const indice = Number(await banco.locator('figure:not([hidden])').getAttribute('data-pagina')); await banco.locator('[data-libro]').click(); await p.waitForFunction(i => document.querySelector('.libro output').value.startsWith(i + ' di '), indice + 1);
  await p.locator('.libro li img').evaluateAll(async l => { for (const i of l) { i.loading = 'eager'; await i.decode(); } }); await p.keyboard.press('Escape');
  await salta(p, '#passerella', 1); await p.waitForTimeout(500); assert.ok(await p.evaluate(() => [...document.querySelectorAll('.tavola')].every(t => /rotateX\(0/.test(t.style.transform))), 'le tavole restano in piedi');
  assert.equal((await p.request.get(URL + await p.getAttribute('.prossima > a', 'href'))).status(), 200); await p.context().close(); return id;
}
// 5. a tutta velocita', giu' e poi su: non si salta niente, la pagina non supera il limite, le animazioni tornano indietro (tranne gli accessori)
async function corsa(pag, tasto) {
  const p = await apri(pag); await p.mouse.move(700, 450);
  await p.evaluate(() => {
    const D = document, tutti = s => [...D.querySelectorAll(s)], palchi = tutti('.nasce .palco'); window.visto = []; window.strada = window.tempo = 0; window.fermi = palchi.map(() => 0); let era = '', prima = 0, y = 0, libera = false;
    (function f(t) {
      const corre = lenis.isSmooth && !lenis.isLocked; if (corre && libera) { strada += Math.abs(scrollY - y) / innerHeight; tempo += (t - prima) / 1000; } libera = corre; y = scrollY;      // solo quando la muove la rotella
      palchi.forEach((e, i) => { const r = e.getBoundingClientRect(); if (Math.abs(r.top + r.height / 2 - innerHeight / 2) < 4) fermi[i] += t - prima; }); prima = t;
      const s = palchi.length ? 'coppie ' + tutti('.coppia.si').length + (D.querySelector('.coppia.va') ? ' gira' : '') + ['.dis__sovrapposti', '.dis__stivale > div'].map((q, i) => parseFloat(D.querySelector(q).style.getPropertyValue(i ? '--s' : '--w')) === (i ? 1 : 100) ? [' scarpa', ' stivale'][i] : '').join('')
        : tutti('.tavola').map(e => e.style.visibility !== 'visible' || +e.querySelector('i').style.opacity === 0 && !e.matches('.finita') ? '-' : e.matches('.finita') ? 'F' : '~').join('') + (D.querySelector('.atelier').style.visibility === 'visible' ? ' banco' : '') + (D.querySelector('.atelier figure.va') ? ' compone' : '') + (D.querySelector('.scena.aperta') ? ' passerella' : '');
      if (s !== era) visto.push(era = s); requestAnimationFrame(f);
    })(0);
  });
  const corri = async v => { for (let y = -1, q; ; y = q) { for (let i = 0; i < 4; i++) tasto ? await p.keyboard.press(v > 0 ? 'PageDown' : 'PageUp') : await p.mouse.wheel(0, v * 900); q = await p.evaluate(() => scrollY); if (v > 0 ? await p.evaluate(() => scrollY >= document.documentElement.scrollHeight - innerHeight - 2) : q <= 1) break; } return p.evaluate(() => visto.splice(0)); };
  const giu = await corri(1), su = await corri(-1), media = await p.evaluate(() => strada / tempo);
  if (pag === 'index.html') {
    const n = [1, 2, 3, 4, 5, 6];
    assert.deepEqual(giu.filter(x => !/scarpa/.test(x)), ['coppie 0', ...n.flatMap(i => [`coppie ${i} gira`, `coppie ${i}`])]); assert.deepEqual(giu.slice(-2), ['coppie 6 scarpa', 'coppie 6 scarpa stivale']);
    assert.deepEqual(su, n.toReversed().flatMap(i => [`coppie ${i} gira scarpa stivale`, `coppie ${i - 1} scarpa stivale`])); const f = await p.evaluate(() => window.fermi); assert.ok(f.every(x => x > 700), 'ballerina e Water Mover si aspettano: ' + f);
  } else {
    const monta = ['~--', 'F--', 'F~-', 'FF-', 'FF~', 'FFF'], capi = pag !== 'lamu.html', ordine = l => l.filter((x, i) => x !== '---' && x !== l[i - 1]);
    assert.deepEqual(ordine(giu).slice(0, 6), monta); assert.deepEqual(ordine(su).slice(-6), monta.toReversed()); assert.ok(giu.some(x => /banco/.test(x)));
    if (capi) { assert.ok(giu.indexOf('FFF banco compone') < giu.findIndex(x => /passerella/.test(x))); assert.ok(su.includes('FFF banco compone'), 'il modello si scompone'); }
  }
  if (!tasto) assert.ok(media < 1.45, `${pag} troppo veloce: ${media}`); await p.context().close(); return `corsa ${pag}${tasto ? ' tastiera' : ''}`;
}
// 6. il foglio da tagliare: c'e' entrando e ricaricando, non da una pagina all'altra; intanto la pagina sta ferma
async function velo() {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage(), c = () => p.evaluate(() => document.documentElement.classList.contains('carica')), via = () => p.waitForFunction(() => !document.querySelector('.velo'));
  await p.goto(URL + 'lamu.html', { waitUntil: 'load' }); assert.ok(await c()); await p.mouse.move(700, 450); await p.mouse.wheel(0, 600); await p.keyboard.press('PageDown'); await p.waitForTimeout(200); assert.ok(await c()); assert.equal(await p.evaluate(() => scrollY), 0); await via();
  await p.reload({ waitUntil: 'load' }); assert.ok(await c(), 'ricaricando'); await via(); await p.click('.campionario a[href="manenti.html"]'); await p.waitForURL('**/manenti.html'); assert.ok(!await c(), 'passando da una pagina all\'altra'); await p.context().close(); return 'velo';
}
// 7. la finestra passa su uno schermo verticale e torna: si resta davanti alla stessa scena, alta quanto lo schermo
async function formato(pag, luoghi) {
  const p = await apri(pag), qui = () => p.evaluate(() => { const el = document.elementsFromPoint(innerWidth * .4, innerHeight / 2).map(e => e.closest('.dis, .nasce, main > section')).find(Boolean), s = el.querySelector('.sc-stage')?.getBoundingClientRect(); return { dove: (el.id || el.className) + [...el.parentNode.children].indexOf(el), y: scrollY, fondo: scrollY > document.documentElement.scrollHeight - innerHeight - 2, pieno: !s || Math.abs(s.height - innerHeight) < 2 }; });
  const schermo = async (width, height) => { await p.setViewportSize({ width, height }); await p.waitForFunction(w => innerWidth === w, width); await fermo(p); return qui(); };
  for (const [s, k] of luoghi) {
    await p.evaluate(([s, k]) => { const e = document.querySelector(s); lenis.scrollTo(scrollY + e.getBoundingClientRect().top + (e.offsetHeight - innerHeight) * k, { immediate: true, force: true }); }, [s, k]); await fermo(p); const prima = await qui();
    const alto = await schermo(1080, 1785); assert.equal(alto.dove, prima.dove, `${pag} ${s} ${k}`); assert.ok(alto.pieno, `${s} non riempie lo schermo`);
    const dopo = await schermo(1440, 900); assert.equal(dopo.dove, prima.dove); assert.ok(alto.fondo || Math.abs(dopo.y - prima.y) < 5, `${s} ${k}: ${prima.y} -> ${dopo.y}`);
  }
  await p.context().close(); return 'formato ' + pag;
}
// 8. tastiera, animazioni ridotte, senza JavaScript, nessuna pagina piu' larga dello schermo
async function base() {
  for (const pag of ['index.html', 'lamu.html']) for (const reducedMotion of ['no-preference', 'reduce']) {
    const p = await apri(pag, { reducedMotion }), seq = []; for (let i = 0; i < 26; i++) { await p.keyboard.press('Tab'); await p.waitForTimeout(60); seq.push(await p.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return e === document.body ? '(fine giro)' : (e.getAttribute('aria-label') || e.innerText || e.tagName).trim().split('\n')[0].slice(0, 20) + (s.visibility === 'hidden' ? ' NASCOSTO' : '') + (s.outlineStyle === 'none' ? ' SENZA-ANELLO' : ''); })); }
    console.log(pag, reducedMotion, seq.join(' > ')); assert.ok(!/NASCOSTO|SENZA-ANELLO/.test(seq)); if (reducedMotion === 'reduce' && pag === 'index.html') { await p.locator('#collezioni').scrollIntoViewIfNeeded(); const v = await p.getAttribute('.vista.qui', 'id'); await p.waitForTimeout(2800); assert.equal(await p.getAttribute('.vista.qui', 'id'), v); await p.click('[data-va="1"]'); assert.notEqual(await p.getAttribute('.vista.qui', 'id'), v); }
    await p.context().close();
  }
  for (const width of [360, 390, 820, 1024, 1920]) for (const pag of ['index.html', '404.html', ...ID.map(i => i + '.html')]) { const p = await apri(pag, { viewport: { width, height: 800 } }); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${pag} ${width}`); await p.context().close(); }
  const n = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(), rotti = []; n.on('response', r => r.status() >= 400 && rotti.push(r.url()));      // la 404 a un indirizzo profondo: tutto parte dalla radice
  const html = await (await n.request.get(URL + '404.html')).text(); await n.route('**/vecchia/pagina', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: html })); await n.goto(URL + 'vecchia/pagina', { waitUntil: 'load' });
  assert.deepEqual(rotti, []); assert.ok(await n.evaluate(() => document.querySelector('.persa img').naturalWidth && document.fonts.check('16px "Bodoni Moda"') && document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('a')].every(a => /^\/[^/]*$/.test(a.getAttribute('href'))))); await n.context().close();
  const p = await apri('index.html', { javaScriptEnabled: false }); assert.equal(await p.locator('.vista .tasto:visible').count(), 6); await p.context().close();
  const r = await apri('manenti.html', { reducedMotion: 'reduce' }); assert.equal(await r.locator('.officina .fermo:visible').count(), 10, 'animazioni ridotte: ogni modello finito'); await r.context().close(); return 'base';
}
try {
  console.log(await Promise.all([coppie(), carosello(), base(), disegno()])); console.log(await Promise.all(['fil-rouge', 'raf-iuter'].map(sfilata))); console.log(await Promise.all(Object.keys(ACCESSORI).map(costruzione)));
  console.log(await Promise.all([velo(), corsa('index.html'), corsa('index.html', true), corsa('raf-iuter.html'), corsa('lamu.html')]));
  console.log(await Promise.all([formato('index.html', [['#metodo', 0], ['#metodo', 3 / 6.35], ['.dis', .5], ['.nasce--destra', .5], ['#collezioni', 0], ['#contatti', 1]]), formato('fil-rouge.html', [['#passerella', 0], ['#passerella', 3 / 4.35], ['.prossima', 0]])]));
  assert.deepEqual(err, []); console.log('tutto a posto');
} finally { await b.close(); }
