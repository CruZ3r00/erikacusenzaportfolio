/* La camminata. Il bozzetto e' uno solo, ritagliato intero: qui si piega a strisce attorno ai giunti, come un foglio.
   Misure in millesimi dell'altezza. d viene da sorgenti/passi.json: volto, braccio libero, contorno e giunti delle due gambe (davanti, dietro). */
function figurino(img, d, n) {
  const Q = 1.4, w = img.naturalWidth * 1000 / img.naturalHeight, M = 60, SU = 52, ALTA = 1080, BORDO = 4.4;
  const tela = document.createElement('canvas'), ctx = tela.getContext('2d');
  tela.width = Math.round((w + 2 * M) * Q); tela.height = ALTA * Q;
  tela.style.cssText = `width:${100 + 200 * M / w}%;left:${-100 * M / w}%`;
  const spalla = d.occhi + 136, vita = 335, stacco = d.gambe?.[0].n[0][0], ciclo = 1060 + n % 4 * 26;

  // Le parti sono zone dello stesso disegno. Ognuna ha sotto la sua sagoma bianca piu' larga: il bordino segue il movimento.
  function parte(x, y, l, h, zone, togli) {
    const r = BORDO + 2, c = [0, 1].map(() => { const t = document.createElement('canvas'); t.width = Math.ceil((l + 2 * r) * Q); t.height = Math.ceil((h + 2 * r) * Q); return t; });
    const [a, b] = c.map(t => t.getContext('2d'));
    a.setTransform(Q, 0, 0, Q, (r - x) * Q, (r - y) * Q); for (const z of zone) { a.save(); a.clip(z); a.beginPath(); a.rect(x - r, y, l + 2 * r, h); a.clip(); a.drawImage(img, 0, 0, w, 1000); a.restore(); }
    if (togli) { a.globalCompositeOperation = 'destination-out'; a.fill(togli); }
    for (let k = 0; k < 24; k++) b.drawImage(c[0], Math.cos(k * Math.PI / 12) * BORDO * Q, Math.sin(k * Math.PI / 12) * BORDO * Q);
    b.globalCompositeOperation = 'source-in'; b.fillStyle = '#fff'; b.fillRect(0, 0, c[1].width, c[1].height);
    return { c, x: x - r, y: y - r, h: h + 2 * r, l: l + 2 * r };
  }
  const avambraccio = y => new Path2D(`M${d.gomito} ${y}L${d.polso} 400V${d.mano}H${w + 9}V${y}Z`), braccio = avambraccio(300);
  const fino = y => { const p = new Path2D(); p.rect(-9, -9, w + 18, y + 9); return p; };
  const mano = parte(d.gomito, 296, w - d.gomito, d.mano - 296, [avambraccio(296)]);         // sale un poco sul gomito: niente fessura
  let corpo, gambe;
  if (d.gambe) {
    corpo = parte(0, 0, w, stacco + 100, [fino(stacco), ...(d.resto || []).map(v => new Path2D(v))], braccio);
    gambe = d.gambe.map(g => parte(0, stacco - 10, w, 1010 - stacco, [new Path2D(g.v)], braccio));
  } else corpo = parte(0, 0, w, 1000, [fino(1000)], braccio);

  // Curva morbida per i giunti [y, dx, dy, larghezza, centro]: passa da tutti, non va mai oltre.
  function curva(nodi, y, k) {
    let i = 1; while (i < nodi.length - 1 && y > nodi[i][0]) i++;
    const a = nodi[i - 1], b = nodi[i], h = b[0] - a[0], t = clamp((y - a[0]) / h), s = (b[k] - a[k]) / h;
    const pend = (p, q) => { if (!p || !q) return 0; const r = (q[k] - p[k]) / (q[0] - p[0]); return r * s > 0 ? 2 * r * s / (r + s) : 0; };
    const u = pend(nodi[i - 2], a), v = pend(b, nodi[i + 1]), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * h * u + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * h * v;
  }
  function strisce(p, nodi) {
    const o = [], passo = 14, e = y => [curva(nodi, y, 1), y + curva(nodi, y, 2), curva(nodi, y, 3), curva(nodi, y, 4)];
    for (let y = p.y, a = e(y); y < p.y + p.h; y += passo) {
      const h = Math.min(passo, p.y + p.h - y), b = e(y + h), s = (a[2] + b[2]) / 2, x1 = a[0] + a[3] * (1 - s), x2 = b[0] + b[3] * (1 - s);
      o.push([y, h, s, (x2 - x1) / h, (b[1] - a[1]) / h, M + x1, SU + a[1]]); a = b;
    }
    return { p, o };
  }
  function stendi({ p, o }, strato) {
    for (const [y, h, s, k, v, x0, y0] of o) {
      ctx.setTransform(s * Q, 0, k * Q, v * Q, x0 * Q, y0 * Q);
      const sy = (y - p.y) * Q, sh = Math.min(h * Q + 1, p.c[strato].height - sy);
      ctx.drawImage(p.c[strato], 0, sy, p.c[strato].width, sh, p.x, 0, p.l, sh / Q);
    }
  }

  // Un giro di passo: il piede poggia e va indietro a velocita' costante (z da 1 a -1), poi si stacca e torna avanti.
  const passo = f => { f -= Math.floor(f); if (f < .6) return { z: 1 - f / .3, su: 0 }; const q = (f - .6) / .4; return { z: 2 * dolce(q) - 1, su: Math.sin(Math.PI * q) }; };
  function giunti(t, amp, posa) {
    const f = t / ciclo, oscilla = Math.cos(2 * Math.PI * (f - .3)) * amp;                // peso sulla gamba a sinistra: 1
    const bacino = (amp - oscilla) * 9 + posa * 4, su = -Math.cos(4 * Math.PI * (f - .3)) * 3.5 * amp;
    const petto = oscilla * 3 - posa * 4, respiro = su + Math.sin(t * .003) * 1.6, testa = petto * .5 + posa * (n % 2 ? -6 : 6);
    const collo = d.bocca + 26, o = { bacino, petto, testa, respiro, su, oscilla, f };
    o.corpo = [[0, testa, respiro, 1, 0], [collo, testa, respiro, 1, 0], [spalla, petto, respiro, 1, 0], [vita, bacino, su, 1, 0]];
    if (!d.gambe) {                                                              // abiti lunghi: il ginocchio spinge la stoffa, l'orlo arriva dopo
      const spinge = Math.sin(2 * Math.PI * (f - .3)) * amp, orlo = Math.sin(2 * Math.PI * (f - .42)) * amp;
      o.corpo.push([520, bacino + spinge * 5, su, 1, 0], [700, spinge * 13, su * .6, 1, 0], [890, orlo * 10, -2.5 * Math.abs(orlo), 1, 0], [1000, orlo * 5, -5 * Math.max(0, oscilla), 1, 0]);
      return o;
    }
    const c = d.viso;                                                           // i piedi stanno sotto la testa, ognuno dalla sua parte: non si scambiano mai
    o.corpo.push([stacco, bacino, su, 1, 0], [1000, bacino, su, 1, 0]);
    o.gambe = d.gambe.map((g, i) => {
      const { z: zg, su: ag } = passo(f + i / 2), gin = g.n[1], mia = g.n;
      if (g.legata) { g = d.gambe[0]; i = 0; }                                  // piede mezzo nascosto: si sposta come quello che lo copre
      const lato = i ? 1 : -1, { z, su: alza } = passo(f + i / 2), [, , cav, pun] = g.n, corta = g.corta;
      const larga = corta ? 46 : 15, piede = (pun[0] - cav[0]) * (i ? 1.16 + .06 * z : .95 + .05 * z), suolo = corta ? pun[0] + 34 + 26 * z : 944 + 34 * z;
      const misto = (fermo, cammina) => fermo + (cammina - fermo) * amp;
      const xc = misto(i ? Math.max(0, c + 12 - cav[1]) : Math.min(0, c - 6 - cav[1]), c + lato * (larga + 11 * alza) - cav[1]);
      const xp = misto(i ? Math.max(0, c + 12 - pun[1]) : Math.min(0, c - 4 - pun[1]), c + lato * (larga + 11 * alza) + (pun[1] - cav[1]) * .3 - pun[1]);
      const punta = misto(0, suolo - 20 * alza - pun[0]), caviglia = misto(0, suolo - 26 * alza - piede - cav[0]);
      const grande = misto(1, (1 + .05 * z) / (i ? .95 : 1.05));
      return [[stacco - 20, bacino, su, 1, g.n[0][1]], [stacco, bacino, su, 1, g.n[0][1]], [gin[0], bacino * .45 + xc * .4, misto(0, (578 - gin[0]) * .6 + 5 * z - 9 * alza + su * .5), 1, gin[1]],
        [cav[0], xc, caviglia, grande, cav[1]], [pun[0], xp, punta, grande, pun[1]], [pun[0] + 20, xp, punta, grande, pun[1]]];
    });
    o.davanti = amp < .5 || passo(f).z >= passo(f + .5).z ? 0 : 1; if (d.gambe[1].corta) o.davanti = 0;
    return o;
  }

  function espressione(t, x, y, posa) {
    const giro = (t + n * 387) % 3100, chiudi = Math.max(0, 1 - Math.abs(giro - 1530) / 106, 1 - Math.abs(t - 6430) / 100), r = 14, { viso, occhi, bocca } = d, c = corpo.c[0];
    ctx.setTransform(Q, 0, 0, Q, (M + x) * Q, (SU + y) * Q);
    const copia = (x, y, l, h, X, Y, L, H) => ctx.drawImage(c, (x - corpo.x) * Q, (y - corpo.y) * Q, l * Q, h * Q, X, Y, L, H);
    for (const lato of [-1, 1]) {
      const a = viso + lato * r - r * .61, l = r * 1.22;
      if (chiudi) { const h = 5 * chiudi; copia(a, occhi + 5, l, 2, a, occhi - 5, l, 10); copia(a, occhi - 5, l, 10, a, occhi - 5 + h * .95, l, Math.max(1, 10 - h * 1.88)); }
      if (posa) {                                                                // un sopracciglio si alza e gli angoli della bocca seguono la posa
        const solleva = posa * (lato === 1 ? 2.7 : 1), sx = viso + (lato === 1 ? 0 : -13);
        copia(a, occhi - 18, l, 12, a, occhi - 18 - solleva, l, 12 + solleva);
        ctx.save(); ctx.translate(viso, bocca); ctx.transform(1, -lato * posa * .18, 0, 1, 0, 0); copia(sx, bocca - 7, 13, 15, sx - viso, -7, 13, 15); ctx.restore();
      }
    }
  }
  function disegna(t, amp, posa) {
    const g = giunti(t, amp, posa), avanti = Math.sin(2 * Math.PI * (g.f - .3)) * amp;   // il braccio va al contrario della gamba dallo stesso lato
    const gomito = curva(g.corpo, 300, 1), gesto = -avanti * 9 + g.bacino * .4 + posa * 6, giu = avanti * 7;
    const pezzi = [strisce(corpo, g.corpo), strisce(mano, [[290, gomito, g.su, 1, 0], [300, gomito, g.su, 1, 0], [400, gomito + gesto * .6, g.su + giu * .4, 1, 0], [d.mano, gomito + gesto * 1.5, g.su + giu, 1, 0]])];
    if (gambe) pezzi.unshift(...[1 - g.davanti, g.davanti].map(i => strisce(gambe[i], g.gambe[i])));
    ctx.resetTransform(); ctx.clearRect(0, 0, tela.width, tela.height);
    for (const strato of [1, 0]) for (const p of pezzi) stendi(p, strato);
    espressione(t, g.testa, g.respiro, posa);
  }
  return Object.assign(disegna, { tela, giunti });
}
