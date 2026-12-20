/* Officina: ogni accessorio si costruisce da solo, un pezzo alla volta, dalle tavole di progetto.
   officina(palco, nome) monta la scena e restituisce { durata, disegna(t) }. Tutto dipende solo da t (millisecondi):
   si puo' fermare, riprendere e rivedere. I pezzi vengono dalle tavole di Erika: sorgenti/accessori.py. */
const officina = (() => {
  const fra = (t, a, d) => clamp((t - a) / d), frena = k => 1 - (1 - k) ** 3, scatta = k => k >= 1 ? 1 : 1 + 2.1 * (k - 1) ** 3 + 1.1 * (k - 1) ** 2;
  const NS = 'http://www.w3.org/2000/svg'; let serie = 0;
  const poligono = s => `polygon(${s.trim().split(/\s+/).map((v, i) => v + '%' + (i % 2 ? ',' : ' ')).join('').slice(0, -1)})`;

  /* ---- attrezzi: la scena e i modi in cui un pezzo entra */
  function attrezzi(palco, rapporto) {
    const fondo = document.createElement('div'), opera = document.createElement('div'); fondo.className = 'opera'; fondo.style.setProperty('--ratio', rapporto); opera.className = 'gruppo sagoma'; fondo.append(opera); palco.append(fondo);
    const p = {
      opera, fondo,
      div(cls, dove = opera) { const e = document.createElement('div'); e.className = cls; dove.append(e); return e; },
      // riquadro in centesimi della scena: x y larghezza altezza
      pezzo(nome, { riquadro, ritaglio, cls = '', dove = opera, perno } = {}) {
        const e = new Image(); e.alt = ''; e.decoding = 'async'; e.src = `assets/${nome.includes('/') ? nome : 'pezzi/' + nome}.webp`; e.className = 'pezzo-opera ' + cls;
        if (riquadro) { const [x, y, w, h] = riquadro; e.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h ? h + '%' : 'auto'}`; }
        if (ritaglio) e.style.clipPath = poligono(ritaglio);
        if (perno) e.style.transformOrigin = perno;
        dove.append(e); return e;
      },
      // la foto della tavola, intera: chiude la costruzione
      finita(nome) { const e = p.pezzo(nome); return k => e.style.opacity = dolce(k); },
      // un'immagine che compare lungo un tracciato: bordini, ricami, lacci
      filo(nome, tracciati, spessore) {
        const id = 'filo' + ++serie, s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('class', 'pezzo-opera');
        s.innerHTML = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-5" y="-5" width="110" height="110">${tracciati.map(d => `<path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="${spessore}" stroke-linecap="butt" stroke-dasharray="1 2"/>`).join('')}</mask><image href="assets/pezzi/${nome}.webp" width="100" height="100" preserveAspectRatio="none" mask="url(#${id})"/>`;
        opera.append(s); const vie = [...s.querySelectorAll('path')];
        return (...k) => vie.forEach((v, i) => { const q = k[i] ?? k[0]; v.style.strokeDashoffset = 1.001 - q * 1.001; v.style.visibility = q ? 'visible' : 'hidden'; });
      },
      ombra(riquadro) { const e = p.div('ombra-opera', fondo); const [x, y, w, h] = riquadro; e.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; return k => e.style.opacity = k; }
    };
    return p;
  }
  // arriva da (x, y in % di se', r gradi, s scala) e si posa
  const arriva = (e, k, { x = 0, y = 0, r = 0, s = 1 } = {}, posa = frena) => { const q = 1 - posa(k); e.style.opacity = clamp(k * 3.5); e.style.transform = `translate(${x * q}%,${y * q}%) rotate(${r * q}deg) scale(${1 + (s - 1) * q})`; };
  const tinge = (e, k, verso = 'dx') => { const q = 106 * dolce(k) - 6; e.style.maskImage = k < 1 ? `linear-gradient(${verso === 'su' ? 0 : 90}deg,#000 ${q}%,#0000 ${q + 6}%)` : 'none'; };
  const gira = (e, gradi, asse = '0,1,0') => e.style.transform = `rotate3d(${asse},${gradi}deg)`;

  /* ---- la ballerina: un foglio di pelle che sale attorno alla soletta.
     Coppie di punti sulla vista dall'alto, in centesimi: bordo della suola x y, orlo della pelle x y. */
  const ALTO = '7 30 7.6 31.5,10 25.5 11.5 36.5,14 20.5 15.5 41,18 16.8 18.5 48,22 14.8 21.5 48,26 14.3 24.5 48,30 14.6 27.2 48,35 16.2 30 42.8,40 19 36 40,46 23 43 36.8,52 27.5 50 34,57 31 56 34.8,61 31.8 61 35.4,66 28.5 67 34,71 24.2 72 35.6,77 22.5 77 39.6,83 24.3 81.5 44,88 29.5 85 47.8,92 38 88 48,94.2 47.5 94.2 48';
  const BASSO = '8 65 8.6 63,11 70 12 58.5,14.5 75.5 16 54,18.5 80.5 18.5 48,23 84 21.5 48,28 85.6 24.5 48,33 85.6 27.2 48,38 84.2 30.5 53.2,43 81.8 37 59.2,48 79.2 44 65.6,53 77 51 70.6,58 76.2 57 72.6,63 76.1 62 72.6,68 76.4 68 69.6,73 76.8 73 65.4,79 75.8 78 58.4,84 72.3 82 52.4,88.5 66.3 85 48.2,92 57.3 88 48,94.2 48.5 94.2 48';
  const VERTICE = 'attribute vec2 p,q,u;attribute vec3 m;uniform vec4 vista;uniform vec4 posa;uniform float alto;varying vec2 vq,vu;varying vec3 vm;void main(){vec2 s=(p-posa.xy)*posa.z+posa.xy+vec2(alto*.3,alto*.5);vq=q;vu=u;vm=m;vec2 c=(s-vista.xy)/vista.zw*2.-1.;gl_Position=vec4(c.x,-c.y,0,1);}';
  const FRAMMENTO = `precision highp float;varying vec2 vq,vu;varying vec3 vm;uniform sampler2D pelle,foto;uniform float alfa,ombra,rullo;
void main(){float orlo=smoothstep(.975,.99,vm.z);vec3 k=texture2D(pelle,vq/vec2(700.,350.)).rgb*vec3(.88,.64,.69);
k*=.95+.09*sin(vq.x*.008+1.)*sin(vq.y*.012+vq.x*.004);vec4 f=texture2D(foto,vu);vec4 c=vm.x>.5?f:vec4(k,1.);
if(ombra<=0.){c.rgb=c.rgb*vm.y+orlo*.07*(1.-step(.5,vm.x));}
if(rullo<9000.&&vm.x<.5){float d=rullo-vq.x;if(d<0.)discard;if(d<120.){float a=d/120.;c.rgb*=.45+1.15*sin(3.14159*pow(a,.7));}}
float a=c.a*alfa;gl_FragColor=ombra>0.?vec4(0.,0.,0.,a*ombra):vec4(c.rgb*a,a);}`;

  function maglia(tela, pronta) {
    const gl = tela.getContext('webgl2', { premultipliedAlpha: true, antialias: true }); if (!gl) return null;
    const W = 1590, H = 705, N = 76, M = 10, VISTA = [-190, -300, 1970, 1310], centro = [780, 338];
    const pr = gl.createProgram(); for (const [tipo, src] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAMMENTO]]) { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
    const U = n => gl.getUniformLocation(pr, n), u = Object.fromEntries(['vista', 'posa', 'alto', 'alfa', 'ombra', 'rullo', 'pelle', 'foto'].map(n => [n, U(n)]));
    let mancano = 3; const tex = ['pelle-uva', 'ballerina-alto', 'ballerina-soletta'].map((n, i) => {
      const x = gl.createTexture(), im = new Image(); im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const g = i ? gl.CLAMP_TO_EDGE : gl.REPEAT; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, g); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, g); if (!--mancano) pronta(); };
      im.src = `assets/pezzi/${n}.webp`; return x;
    });
    // punti del contorno, resi curvi e infittiti
    const curva = s => { const c = s.split(',').map(r => r.split(' ').map((v, i) => v / 100 * (i % 2 ? H : W))), n = c.length - 1; return Array.from({ length: N + 1 }, (_, i) => { const x = i / N * n, j = Math.min(n - 1, Math.floor(x)), f = x - j, a = c[Math.max(0, j - 1)], b = c[j], d = c[j + 1], e = c[Math.min(n, j + 2)]; return b.map((v, k) => .5 * (2 * v + (d[k] - a[k]) * f + (2 * a[k] - 5 * v + 4 * d[k] - e[k]) * f * f + (3 * v - a[k] - 3 * d[k] + e[k]) * f ** 3)); }); };
    const lembo = (punti, segno) => punti.map(([ox, oy, ix, iy], i) => {
      const a = punti[Math.max(0, i - 4)], b = punti[Math.min(N, i + 4)]; let nx = (b[1] - a[1]) * segno, ny = -(b[0] - a[0]) * segno; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (i > N - 5) { const q = (i - N + 5) / 5; nx = nx * (1 - q) + q; ny *= 1 - q; }
      const bordo = 1 + .05 * Math.sin(i * .9 + segno) + .04 * Math.sin(i * .37);                       // la pelle non e' tagliata dritta
      return { ox, oy, ix, iy, nx, ny, L: (118 + .62 * Math.hypot(ix - ox, iy - oy)) * bordo, dopo: Math.abs(i / N - .24) ** .8 };
    });
    const su = curva(ALTO), giu = curva(BASSO), alto = lembo(su, 1), basso = lembo(giu, -1);
    const punta = Array.from({ length: N + 1 }, (_, i) => { const q = i / N, a = alto[0], b = basso[0], ox = a.ox + (b.ox - a.ox) * q - 26 * Math.sin(Math.PI * q), oy = a.oy + (b.oy - a.oy) * q, nx = a.nx + (b.nx - a.nx) * q - .5 * Math.sin(Math.PI * q), ny = a.ny + (b.ny - a.ny) * q, l = Math.hypot(nx, ny) || 1; return { ox, oy, ix: ox + 14, iy: oy, nx: nx / l, ny: ny / l, L: a.L + (b.L - a.L) * q, dopo: a.dopo }; });
    const V = 10, riga = N + 1, lembi = [punta, alto, basso], dati = new Float32Array((lembi.length * riga * (M + 1) + riga * 2 + 4 + riga * 2) * V), idx = []; let o = 0;
    const metti = (...v) => { dati.set(v, o); o += V; };
    const rete = (da, r, c) => { for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) { const a = da + j * (c + 1) + i; idx.push(a, a + 1, a + c + 1, a + 1, a + c + 2, a + c + 1); } };
    lembi.forEach((_, k) => rete(k * riga * (M + 1), M, N)); const nLembi = idx.length, fondo = lembi.length * riga * (M + 1);
    rete(fondo, 1, N); const nFondo = idx.length - nLembi, iSoletta = idx.length, vs = fondo + riga * 2; idx.push(vs, vs + 1, vs + 2, vs + 1, vs + 3, vs + 2);
    const iPunta = idx.length, vp = vs + 4; rete(vp, 1, N); const nPunta = idx.length - iPunta;
    o = fondo * V; for (const c of [su, giu]) c.forEach(([x, y]) => metti(x, y, x, y, x / W, y / H, 0, 1, 0, 0));
    for (const [x, y] of [[0, 0], [W, 0], [0, H], [W, H]]) metti(x, y, x, y, x / W, y / H, 1, 1, 0, 0);
    punta.forEach(({ ox, oy }) => metti(ox, oy, ox, oy, 0, 0, 0, 1, 0, 0)); punta.forEach((_, i) => { const x = alto[0].ox + (basso[0].ox - alto[0].ox) * i / N + 6, y = alto[0].oy + (basso[0].oy - alto[0].oy) * i / N; metti(x, y, x, y, 0, 0, 0, 1, 0, 0); });
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, dati, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    [['p', 2, 0], ['q', 2, 2], ['u', 2, 4], ['m', 3, 6]].forEach(([n, d, off]) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, d, gl.FLOAT, false, V * 4, off * 4); });
    gl.uniform4f(u.vista, ...VISTA); gl.uniform1i(u.pelle, 0); gl.uniform1i(u.foto, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return ({ pelle, rullo, soletta, piega }) => {
      const w = Math.round(tela.clientWidth * Math.min(2, devicePixelRatio)), h = Math.round(tela.clientHeight * Math.min(2, devicePixelRatio)); if (!w) return; if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (mancano || !pelle) return;
      o = 0; let mosso = 0;
      for (const l of lembi) for (let j = 0; j <= M; j++) for (const { ox, oy, ix, iy, nx, ny, L, dopo } of l) {
        const v = j / M, a = Math.PI * dolce(piega * 2.15 - dopo * 1.5 + (v - 1) * .12), c = Math.cos(a), s = Math.sin(a), z = L * v * s, fuori = c > 0; if (a > 0 && a < Math.PI) mosso = 1;
        const fx = ox + nx * L * v, fy = oy + ny * L * v; let x = fuori ? ox + nx * L * v * c : ox - (ix - ox) * v * c, y = fuori ? oy + ny * L * v * c : oy - (iy - oy) * v * c; x += (x - centro[0]) * z / 1500; y += (y - centro[1]) * z / 1500 - z * .16;
        const lustro = Math.exp(-((a - .95) ** 2) / .06) * .42 * v; metti(x, y, fx, fy, (fuori ? ox : ox - (ix - ox) * v * c) / W, (fuori ? oy : oy - (iy - oy) * v * c) / H, fuori ? 0 : 1, fuori ? .56 + .44 * c + lustro : .5 - .5 * c, v, z);
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dati.subarray(0, fondo * V)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[0]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1]);
      const passa = (da, n, { al = 1, om = 0, q = 0, sc = 1 } = {}) => { gl.uniform1f(u.alfa, al); gl.uniform1f(u.ombra, om); gl.uniform1f(u.alto, q); gl.uniform4f(u.posa, centro[0], centro[1], sc, 0); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, da * 2); };
      gl.uniform1f(u.rullo, rullo);
      const foglio = extra => { passa(nLembi, nFondo, extra); passa(iPunta, nPunta, extra); passa(0, nLembi, extra); };
      for (let i = 1; i < 7; i++) foglio({ om: .055 * pelle, q: i * 6 });                                // ombra sul tavolo
      if (piega < 1 || !soletta) { passa(nLembi, nFondo, { al: pelle }); passa(iPunta, nPunta, { al: pelle }); }
      if (soletta) { gl.bindTexture(gl.TEXTURE_2D, tex[2]); const sc = 1 + .16 * (1 - soletta), al = clamp(soletta * 2); for (let i = 1; i < 6; i++) passa(iSoletta, 6, { om: .07 * al, q: 3 + i * (2 + 16 * (1 - soletta)), sc }); passa(iSoletta, 6, { al, sc }); gl.bindTexture(gl.TEXTURE_2D, tex[1]); }
      if (mosso && soletta) for (let i = 1; i < 5; i++) passa(0, nLembi, { om: .05, q: i * 7 });
      passa(0, nLembi, { al: pelle });
    };
  }

  /* ---- le scene */
  const SCENE = {
    ballerina(palco) {
      const p = attrezzi(palco, 1970 / 1310), gruppo = p.div('gruppo'), tela = document.createElement('canvas'); tela.className = 'pezzo-opera';
      const B = [190 / 19.7, 300 / 13.1, 1590 / 19.7, 705 / 13.1];                                        // la vista dall'alto dentro la scena
      gruppo.append(tela);
      let ultimo = 0; const disegna = maglia(tela, () => scena(ultimo)), foto = p.pezzo('ballerina-finita', { riquadro: B, dove: gruppo });
      const fibbia = p.pezzo('ballerina-fibbia', { riquadro: [B[0] + B[2] * .1723, B[1] + B[3] * .4496, B[2] * .1, B[3] * .0695], dove: gruppo }), lampo = p.div('lampo', gruppo); lampo.style.cssText = `left:${B[0] + B[2] * .224}%;top:${B[1] + B[3] * .47}%`;
      const ombra = p.ombra([17, 92, 70, 8]), lato = p.pezzo('ballerina', { riquadro: [15, 67.5, 72] });
      function scena(t) {
        ultimo = t; 
        disegna?.({ pelle: clamp(fra(t, 1500, 150)), rullo: t < 3000 ? -420 + 2360 * dolce(fra(t, 1500, 1500)) : 9999, soletta: frena(fra(t, 3500, 800)), piega: fra(t, 4700, 2900) });
        foto.style.opacity = disegna ? dolce(fra(t, 7500, 300)) : dolce(fra(t, 1500, 700)); arriva(fibbia, fra(t, 7300, 420), { y: -320, s: 1.5 }, scatta);
        const l = fra(t, 7620, 520); lampo.style.opacity = Math.sin(l * Math.PI); lampo.style.transform = `translate(-50%,-50%) rotate(${l * 60}deg) scale(${.3 + l})`;
        const k = dolce(fra(t, 8500, 1000)); gruppo.style.transform = `translateY(${-17 * k}%) scale(${1 - .12 * k})`; arriva(lato, fra(t, 9000, 900), { x: 24 }); ombra(dolce(fra(t, 9200, 700)) * .8);
      }
      return { durata: 12200, scena };
    },
    'estiva-uomo'(palco) {
      const p = attrezzi(palco, 1106 / 543), ombra = p.ombra([4, 92, 92, 14]);
      const calza = p.pezzo('estiva-uomo-base', { ritaglio: '53.5 12 63.6 -5 69.4 -5 97 12 102.8 35.6 98.7 41 97.4 47.5 95.4 54 93.1 58.7 89.8 61.6 85.4 61.9 81.5 59.6 77.5 54.2 74.2 48 71.4 41.3 68.9 35 66.7 30.3 64.1 28.3 60.7 29.1 57.7 28.6' }), suola = p.pezzo('estiva-uomo-base', { ritaglio: '0 70.5 6.7 72.6 15.8 75.8 27.4 78.8 39 79.9 56.4 77.9 73.8 77 85.4 75.8 92.6 73.7 101 68 101 101 0 101' });
      const tomaia = p.pezzo('estiva-uomo-base', { ritaglio: '0 71 0 44.5 15.8 44.5 33.2 32.7 53.5 12 58.3 28.3 60.8 26.5 64.1 25.3 66.7 27.4 68.9 31.8 71.4 38.3 74.2 45.1 77.5 51.3 81.5 56.6 85.4 59.3 89.8 59 93.1 56 95.4 51.3 97.4 45.1 101 38 101 68 92.6 73.9 85.4 76 73.8 77.2 56.4 78.1 39 80.1 27.4 79 15.8 76 6.7 72.8' }), filo = p.filo('estiva-uomo-bordo', ['M-1 66L6.7 71.2L15.8 74.4L27.4 77.5L39 78.7L56.4 76.5L73.8 75.6L85.4 74.5L92.6 72.3L101 66', 'M38.2 78L38.2 60.9L38.8 52.9L40.1 46.1L42.4 41.5L45.2 38.4L50.8 34.2L56.9 30.2L60.8 27.5L64.1 26.5L66.7 28.5L68.9 33L71.4 39.5L74.2 46.1L77.5 52.4L81.5 57.7L85.4 60.3L89.8 60L93.1 57.1L95.4 52.4L97.4 46.1L99.5 37', 'M54.4 14L58.3 28'], 7.5), bottoni = p.pezzo('estiva-uomo-bordo', { ritaglio: '52 44 66 44 66 61 52 61', perno: '58.1% 52.2%' }), finita = p.finita('estiva-uomo');
      return { durata: 8800, scena(t) { arriva(suola, fra(t, 1400, 800), { y: 34 }); arriva(tomaia, fra(t, 1900, 900), { y: -30 }); arriva(calza, fra(t, 2800, 900), { y: 42 }); filo(dolce(fra(t, 3900, 1300)), dolce(fra(t, 4700, 1500)), dolce(fra(t, 6000, 350))); arriva(bottoni, fra(t, 6200, 420), { s: .2 }, scatta); finita(fra(t, 6700, 500)); ombra(dolce(fra(t, 1700, 700)) * .7); } };
    },
    classica(palco) {
      const p = attrezzi(palco, 1.32), alto = p.div('gruppo tre-d'); alto.style.cssText = 'left:31%;width:38.56%;height:100%'; const q = o => ({ dove: alto, ...o });
      const aperta = p.pezzo('classica-aperta', q()), chiusa = p.pezzo('classica-chiusa', q({ riquadro: [-.2, -.6, 69.6, 101.6] }));
      const patta = p.pezzo('classica-chiusa', q({ riquadro: [-.2, -.6, 69.6, 101.6], ritaglio: '39 39.4 54 37.6 72 34 86 31.5 91 37 96 59 80 62.4 64 62.6 63 64.8 39.6 65 38 57', perno: '90.6% 50%' })), lembo = p.pezzo('classica-lembo', q({ perno: '63% 50%' })), lampo = p.div('lampo', alto); lampo.style.cssText = 'left:29%;top:63%';
      const ombra = p.ombra([45, 90, 52, 8]), lato = p.pezzo('classica', { riquadro: [41, 62, 58] });
      return { durata: 9800, scena(t) {
        tinge(aperta, fra(t, 1400, 1300)); const a = 180 * dolce(fra(t, 4300, 1100)); lembo.style.opacity = a < 90 ? clamp(fra(t, 2500, 400)) : 0; gira(lembo, -a); patta.style.opacity = a >= 90 ? 1 : 0; gira(patta, 180 - a); patta.style.filter = `brightness(${.55 + .45 * Math.abs(Math.cos(a * Math.PI / 180))})`; lembo.style.filter = patta.style.filter;
        chiusa.style.opacity = dolce(fra(t, 5450, 350)); const l = fra(t, 5400, 520); lampo.style.opacity = Math.sin(l * Math.PI); lampo.style.transform = `translate(-50%,-50%) rotate(${l * 60}deg) scale(${.3 + l})`;
        alto.style.transform = `translateX(${-78 * dolce(fra(t, 6500, 1000))}%) scale(${1 - .06 * dolce(fra(t, 6500, 1000))})`; arriva(lato, fra(t, 6900, 900), { x: 26 }); ombra(dolce(fra(t, 7100, 700)) * .8);
      } };
    },
    green(palco) {
      const p = attrezzi(palco, 1105 / 467), ombra = p.ombra([2, 92, 95, 14]), tela = p.pezzo('green-base', { ritaglio: '0 0 101 0 101 70.6 94.3 76.3 85.9 80.5 77.4 82.9 66.2 84.3 57.2 83.4 52.6 82.5 38.1 79.9 26.9 78.5 15.7 77.6 2.2 75.3 0 72' });
      const tallone = p.pezzo('green-pelle', { ritaglio: '0 0 31 0 31 85 0 85' }), fianco = p.pezzo('green-pelle', { ritaglio: '31 0 100 0 100 90 31 90' }), suola = p.pezzo('green', { ritaglio: '0 71 2.2 74.8 15.7 77.1 26.9 78 38.1 79.4 52.6 82 57.2 82.9 66.2 83.8 77.4 82.4 85.9 80 94.3 75.8 101 69 101 101 0 101' }), lacci = p.filo('green-lacci', ['M82 56L55 30'], 34), finita = p.finita('green');
      return { durata: 8600, scena(t) { tinge(tela, fra(t, 1400, 1200)); arriva(suola, fra(t, 2500, 800), { y: 46 }, scatta); arriva(tallone, fra(t, 3500, 850), { x: -22, r: -7 }); arriva(fianco, fra(t, 4100, 950), { x: 24, y: -8, r: 6 }); lacci(fra(t, 5600, 1100)); finita(fra(t, 6700, 400)); ombra(dolce(fra(t, 2700, 600)) * .8); } };
    },
    globale(palco) {
      const p = attrezzi(palco, 1107 / 496), ombra = p.ombra([2, 93, 95, 14]), suola = p.pezzo('globale-base', { ritaglio: '0 70.9 2.6 71.6 30.9 72.7 55.7 73.5 73 73.3 85.4 70.8 96.8 65.8 101 63.6 101 101 0 101' }), tomaia = p.pezzo('globale-base', { ritaglio: '0 0 101 0 101 64.2 96.8 66.4 85.4 71.4 73 73.9 55.7 74.1 30.9 73.3 2.6 72.2 0 71.5' }), lingua = p.pezzo('globale-linguetta', { perno: '37.8% 9.6%' }), finita = p.finita('globale');
      p.opera.classList.add('tre-d');
      return { durata: 8200, scena(t) { arriva(suola, fra(t, 1400, 800), { y: 34 }); arriva(tomaia, fra(t, 1900, 900), { y: -32 }, scatta); const a = 176 * (1 - dolce(fra(t, 4300, 1250))); lingua.style.opacity = clamp(fra(t, 2500, 500)); gira(lingua, -a, '.745,-.667,0'); lingua.style.filter = `brightness(${1 + .9 * Math.sin(a * Math.PI / 180)})`; finita(fra(t, 5550, 300)); ombra(dolce(fra(t, 1700, 700)) * .8); } };
    },
    stivale(palco) {
      const p = attrezzi(palco, 1.02), g = p.div('gruppo'); g.style.cssText = 'left:4%;width:65.6%;height:100%'; const ombra = p.ombra([4, 97, 64, 5]), o = r => ({ dove: g, ritaglio: r });
      const sotto = p.pezzo('stivale-base', o('0 31.8 100 31.8 100 101 0 101')), gambale = p.pezzo('stivale-base', o('0 -1 100 -1 100 32 0 32')), denti = p.pezzo('stivale-base', o('0 31.2 60 31.2 60 35.2 0 35.2')), cursore = p.pezzo('stivale-cursore', { riquadro: [22.82, 31.77, 12.42, 6.49], dove: g }), quota = p.div('quota', p.fondo); g.style.zIndex = 1;
      return { durata: 11200, scena(t) {
        tinge(sotto, fra(t, 1400, 1200), 'su'); if (t >= 2600) sotto.style.clipPath = poligono('0 31.8 100 31.8 100 101 0 101');
        const su = dolce(fra(t, 6700, 1000)) * (1 - dolce(fra(t, 8900, 1000))), giu = frena(fra(t, 3100, 1000)), chiude = dolce(fra(t, 4100, 1100)) - dolce(fra(t, 5900, 800)) + dolce(fra(t, 9900, 700));
        gambale.style.opacity = clamp(fra(t, 3100, 300)); gambale.style.transform = `translate(${34 * su}%,${-30 * (1 - giu) - 4 * su}%) rotate(${12 * su}deg)`; const x = 57 - 35.1 * chiude;
        denti.style.clipPath = poligono(`${Math.max(0, x)} 31.2 60 31.2 60 35.2 ${Math.max(0, x)} 35.2`); denti.style.opacity = cursore.style.opacity = clamp(fra(t, 3900, 300)); cursore.style.transform = `translateX(${(x - 21.87) / 12.42 * 88}%)`;
        const lungo = giu * (1 - su); quota.textContent = (14.5 + 19.5 * lungo).toFixed(lungo % 1 ? 1 : lungo ? 0 : 1).replace('.', ',') + ' cm'; quota.style.opacity = clamp(fra(t, 2400, 500)); ombra(dolce(fra(t, 1800, 700)) * .8);
      } };
    },
    retro(palco) {
      const p = attrezzi(palco, 1107 / 643), ombra = p.ombra([3, 94, 94, 10]), base = p.pezzo('retro-base');
      const X = [65.4, 73, 79, 85, 92], Y = [[43, 54.5, 66, 79], [34, 47, 56, 66, 79], [23, 37, 47, 55, 66], [23, 35, 45, 54, 66]], toppe = Y.flatMap((r, c) => r.slice(1).map((y, i) => ({ c, i, e: p.pezzo('retro', { ritaglio: `${X[c]} ${r[i]} ${X[c + 1]} ${r[i]} ${X[c + 1]} ${y} ${X[c]} ${y}`, perno: `${(X[c] + X[c + 1]) / 2}% ${(r[i] + y) / 2}%` }) }))), finita = p.finita('retro');
      return { durata: 9000, scena(t) { tinge(base, fra(t, 1400, 1500)); toppe.forEach(({ e, c, i }, j) => arriva(e, fra(t, 3400 + j * 170, 620), { x: -34 + (j * 37 % 26), y: -40 + (j * 53 % 34), r: (j * 71 % 90) - 45, s: 1.5 }, frena)); finita(fra(t, 6900, 500)); ombra(dolce(fra(t, 1900, 900)) * .8); } };
    },
    alga(palco) {
      const p = attrezzi(palco, 1107 / 733), ombra = p.ombra([2, 94, 95, 9]), tomaia = p.pezzo('alga-tomaia'), suola = p.pezzo('alga-suola', { perno: '50% 100%' }), lacci = p.filo('alga-lacci', ['M36.1 61.1L34.9 56.7L37.2 54.7L39.4 52.7L42 57.4L40 52L43.4 48.7L46.5 48.7L48.2 53L46 48L48.7 43.7L51.6 42.7L54.4 47.7L51.1 42L52.7 37.3L56 36.6L59.5 40.7L54.4 36.3L56 31.3L59.8 30.6L63.1 33L57.5 30.3L58.9 24.6L61.5 23.3L66.8 25.6'], 6), finita = p.finita('alga');
      return { durata: 8600, scena(t) {
        const su = fra(t, 1400, 900), k = fra(t, 3250, 1000), m = Math.sin(k * Math.PI * 3) * (1 - k) ** 2 * .1;   // la tomaia cade, la schiuma cede e torna su
        suola.style.opacity = clamp(su * 4); suola.style.transform = `translateY(${36 * (1 - frena(su))}%) scale(${1 + m},${1 - m * 1.6})`;
        tomaia.style.opacity = clamp(fra(t, 2500, 250)); tomaia.style.transform = `translateY(${-52 * (1 - fra(t, 2500, 750) ** 2) + 55 * m}%)`;
        lacci(dolce(fra(t, 4500, 1900))); finita(fra(t, 6500, 400)); ombra(dolce(fra(t, 1700, 600)) * .8);
      } };
    },
    'golf-green'(palco) {
      const p = attrezzi(palco, 1109 / 560), ombra = p.ombra([2, 92, 95, 12]), taglio = '0 73 6.9 81.3 14.6 85.2 22.8 88.3 29.9 89.8 36.9 90.7 43.9 90.1 51 87.4 58 84 64 81.6 69.9 80.4 78.8 79.5 87.4 78.3 94.6 76.2 101 72.5', suola = p.pezzo('golf-green-base', { ritaglio: taglio + ' 101 101 0 101' }), tomaia = p.pezzo('golf-green-base', { ritaglio: '0 0 101 0 101 73.1 94.6 76.8 87.4 78.9 78.8 80.1 69.9 81 64 82.2 58 84.6 51 88 43.9 90.7 36.9 91.3 29.9 90.4 22.8 88.9 14.6 85.8 6.9 81.9 0 73.6' });
      const ricamo = p.filo('golf-green-ricamo', ['M4 58.6L8.7 62.2L13.4 65.7L18.7 68.6L24.6 71.5L31 73.2L36.9 74.9L43.4 76.2L49.3 75.5L55.2 72.6L61 70.3L66.9 68L73.4 65.1L80.5 62.7L87.5 61.6L97 60.2', 'M40.5 63.3L45.7 63.3L45.5 60.4L45.5 54.6L44.8 51.1L45.1 46.4L48.1 44.1L50.4 42.3L54 39.4L58.1 34.8L61.6 31.9L67 28', 'M0 73L6.9 78.5L14.6 82.5L22.8 85.4L29.9 86.9L36.9 87.8L44 87.2L51 84.6L58.1 81.4L64 79.1L69.9 77.8L78.7 76.9L87.5 75.8L94.6 73.8L100 70'], 8), finita = p.finita('golf-green');
      return { durata: 9200, scena(t) { tinge(tomaia, fra(t, 1400, 1300)); arriva(suola, fra(t, 2600, 800), { y: 34 }, scatta); ricamo(dolce(fra(t, 4600, 2300)), dolce(fra(t, 6100, 1100)), dolce(fra(t, 3500, 1000))); finita(fra(t, 7300, 400)); ombra(dolce(fra(t, 2800, 600)) * .75); } };
    },
    'golf-italy'(palco) {
      const p = attrezzi(palco, 1104 / 528), ombra = p.ombra([1, 93, 97, 13]), tela = p.pezzo('golf-italy-base', { ritaglio: '0 41 14 28 22 34 30 30 38 0 100 40 100 100 0 100' }), g = (n, perno) => p.pezzo('golf-italy-' + n, { perno });
      const suola = g('suola'), quarto = g('quarto'), tallone = g('tallone'), guardia = g('guardia'), patta = g('patta'), fiocco = g('fiocco', '8% 27%'), finita = p.finita('golf-italy');
      return { durata: 8800, scena(t) { tinge(tela, fra(t, 1400, 1000)); arriva(quarto, fra(t, 2500, 800), { x: -26, r: -8 }); arriva(guardia, fra(t, 3000, 800), { x: 18, y: 26, r: 6 }); arriva(tallone, fra(t, 3600, 700), { x: -22, y: -22, r: -12 }); arriva(patta, fra(t, 4100, 800), { x: 10, y: -42, r: 10 }); arriva(fiocco, fra(t, 4900, 600), { y: -20, s: .2 }, scatta); arriva(suola, fra(t, 5500, 800), { y: 34 }, scatta); finita(fra(t, 6400, 500)); ombra(dolce(fra(t, 5700, 600)) * .85); } };
    },
    conchiglia: palco => guscio(palco, 'conchiglia'), 'conchiglia-caramello': palco => guscio(palco, 'conchiglia-caramello'), 'conchiglia-azzurra': palco => guscio(palco, 'conchiglia-azzurra'),
    portaborraccia(palco) {
      const p = attrezzi(palco, 1.12); p.opera.classList.add('tre-d'); const mondo = p.div('mondo-3d'), D = 11.5, P = 10.9, RIGA = 8.25, PASSO = 360 / 7, R = P / 2 / Math.tan(PASSO * Math.PI / 360);
      const G = [[-1.5, 0], [-.5, 0], [.5, 0], [1.5, 0], [-1, 1], [0, 1], [1, 1], [-1.6, .95], [-.5, 2], [.5, 2], [1.45, 1.95], [-1, 2.9], [0, 3], [.95, 2.95], [0, 4], [.25, 5]];  // il grappolo
      const borraccia = p.pezzo('wm-borraccia', { dove: mondo, cls: 'borraccia' }), tessuto = p.pezzo('wm-tessuto', { dove: mondo, cls: 'tessuto' });
      const dischi = G.map(([x, y], n) => { const d = p.div('disco', mondo), riga = n < 8 ? 0 : 1, i = n % 8; p.pezzo(riga === 0 && i === 7 ? 'wm-inciso' : 'wm-liscio', { dove: d }); if (!riga && (i === 3 || i === 7)) p.pezzo('wm-cinturino', { dove: d, cls: 'cinturino' }); return { d, riga, i, n, gx: x * 10.4, gy: y * 8.9 - 25 }; });
      return { durata: 12600, scena(t) {
        const k = dolce(fra(t, 5600, 1900)), th = PASSO * k, giro = 180 * dolce(fra(t, 7700, 1700)) + (t > 9400 ? 16 * Math.sin((t - 9400) / 1000) : 0), z = 1 + .4 * k;
        mondo.style.transform = `scale(${z}) translateY(${5 * k}em) rotateX(${-9 * k}deg) translateZ(${-R}em) rotateY(${giro}deg) translateZ(${R}em)`;
        const b = frena(fra(t, 4600, 900)); borraccia.style.opacity = b; borraccia.style.transform = `translate3d(-50%,calc(-50% + ${-11.5 + 26 * (1 - b)}em),${-R}em) rotateY(${-giro}deg)`;
        tessuto.style.opacity = dolce(fra(t, 3500, 500)); tessuto.style.transform = `translate3d(-50%,-50%,${-.25 - 2.6 * k}em)`; tessuto.style.filter = `brightness(${.55 + .45 * Math.max(0, Math.cos(giro * Math.PI / 180))})`;
        for (const { d, riga, i, n, gx, gy } of dischi) {
          const v = i < 4 ? -1 : 1, m = i < 4 ? 3 - i : i - 4; let x = 0, prof = 0; for (let j = 0; j <= m; j++) { const a = (j + .5) * th * Math.PI / 180, f = j === m ? .5 : 1; x += P * f * Math.cos(a); prof -= P * f * Math.sin(a); }
          const gr = v * (m + .5) * th, fuori = i === 7 ? .7 * k : 0, acino = frena(fra(t, 120 + (15 - n) * 70, 620)), s = dolce(fra(t, 2200 + n * 55, 1000)), X = gx + (v * x - gx) * s, Y0 = gy - 22 * (1 - acino) + ((riga ? RIGA : -RIGA) - gy) * s, arco = Math.sin(s * Math.PI) * 7;
          d.style.opacity = clamp(acino * 2); d.style.transform = `translate3d(${X}em,${Y0}em,${prof * s + arco}em) rotateY(${gr}deg) translateZ(${fuori}em)`;
          const faccia = Math.cos((gr + giro) * Math.PI / 180), uva = 1 - dolce(s * 1.3 - .3); d.style.filter = `hue-rotate(${74 * uva}deg) saturate(${1 - .55 * uva}) brightness(${(faccia > 0 ? .62 + .38 * faccia : .5) * (1 - .28 * uva + .12 * uva * Math.sin(n * 2.4))})`; d.style.setProperty('--gancio', s);
        }
      } };
    },
    'occhiale-miele'(palco) {
      const p = attrezzi(palco, 1.36), F = [10, 5, 80, 39.1], L = [6, 47, 80, 32.9], I = [38, 78, 58, 21.2], lente = (a, b) => p.pezzo('lamu-lenti', { riquadro: F, ritaglio: `${a} 0 ${b} 0 ${b} 100 ${a} 100`, perno: `${(a + b) / 2}% 50%` });
      const sx = lente(0, 50), dx = lente(50, 100), fronte = p.pezzo('lamu-fronte', { riquadro: F }), perni = p.pezzo('lamu-perni', { riquadro: L }), asta = p.pezzo('lamu-asta', { riquadro: L }), interna = p.pezzo('lamu-interna', { riquadro: I }), firme = [8, 23, 36.6, 50, 63].map((x, i) => p.pezzo('lamu-firma', { riquadro: I, ritaglio: `${x} 0 ${x + 13} 0 ${x + 13} 100 ${x} 100` }));
      return { durata: 10800, scena(t) {
        tinge(fronte, fra(t, 1400, 1300)); arriva(sx, fra(t, 3000, 950), { x: -14, y: -46, r: -24, s: 1.35 }); arriva(dx, fra(t, 3250, 950), { x: 14, y: -46, r: 24, s: 1.35 });
        arriva(perni, fra(t, 4600, 600), { x: -10 }); const k = fra(t, 5000, 1300); asta.style.opacity = clamp(k * 4); asta.style.transform = `translateX(${26 - 30.6 * dolce(k)}%)`;
        arriva(interna, fra(t, 6800, 800), { x: 26 }); firme.forEach((f, i) => f.style.opacity = dolce(fra(t, 7500 + i * 300, 420)));
      } };
    },
    'occhiale-nero': palco => montatura(palco, 'occhiale-nero', 898 / 358), 'occhiale-verde': palco => montatura(palco, 'occhiale-verde', 926 / 388)
  };

  /* la custodia Vestella: due valve in cerniera, poi il fiocco */
  function guscio(palco, nome) {
    const beige = nome === 'conchiglia', blu = nome === 'conchiglia-azzurra', p = attrezzi(palco, 813 / 902), META = { sx: '0 0 50 0 50 44 0 44', dx: '50 0 100 0 100 44 50 44' }; p.opera.classList.add('tre-d');
    const valva = p.div('gruppo tre-d'), sotto = beige ? [] : ['sx', 'dx'].map(m => p.pezzo('conchiglia-gusci', { ritaglio: META[m] })), sx = p.pezzo(nome + '-gusci', { ritaglio: META.sx });
    const dx = p.pezzo(nome + '-gusci', { ritaglio: META.dx, dove: valva }), retro = p.pezzo('conchiglia-dietro', { riquadro: [-1.1, 2.2, 103, 92.4], ritaglio: '0 0 48.6 0 48.6 50 0 50', dove: valva, cls: 'retro-valva' }); p.opera.append(valva);
    if (blu) retro.style.filter = 'hue-rotate(178deg) saturate(.75) brightness(.94)'; if (nome.endsWith('caramello')) retro.remove();
    const foulard = beige && p.pezzo('foulard', { riquadro: [10, 46, 92] }), f = (r, perno) => p.pezzo(nome + '-fiocco', { ritaglio: r, perno }), NODO = '50% 42%';
    const codaS = f('44 45 50.2 46 50.2 72 43 101 20 82 32 57 39.5 49', NODO), codaD = f('56 45 49.8 46 49.8 72 57 101 80 82 68 57 60.5 49', NODO), ansaS = f('15 32 47.4 35 47.6 47 40.6 50 34.4 57.4 24 63 15 50', NODO), ansaD = f('85 32 52.6 35 52.4 47 59.4 50 65.6 57.4 76 63 85 50', NODO), nodo = f('45.6 34 54.4 34 54.6 48.4 45.4 48.4', NODO);
    const V = beige ? 5900 : 4300;
    return { durata: V + (blu ? 6600 : 4300), scena(t) {
      const apre = beige ? dolce(fra(t, 3000, 1300)) : blu ? 1 - dolce(fra(t, V + 2700, 1000)) + dolce(fra(t, V + 4300, 1100)) : 1; gira(valva, -180 * (1 - apre)); valva.style.zIndex = apre < .5 ? 9 : 0;
      if (beige) { tinge(sx, fra(t, 1400, 1000)); valva.style.opacity = dolce(fra(t, 1700, 700)); }
      else { sotto.forEach(e => e.style.opacity = dolce(fra(t, 1400, 900)) * (1 - dolce(fra(t, 3600, 500)))); const c = dolce(fra(t, 2900, 1200)) * 78; sx.style.clipPath = `polygon(${50 - c}% 0,50% 0,50% 44%,${50 - c}% 44%)`; dx.style.clipPath = `polygon(50% 0,${50 + c}% 0,${50 + c}% 44%,50% 44%)`; }
      if (foulard) { const k = dolce(fra(t, 4500, 1500)); foulard.style.opacity = clamp(fra(t, 4300, 400)) * (1 - dolce(fra(t, 5650, 300))); foulard.style.transform = `translate(${34 * (1 - k) - 6}%,${22 * (1 - k) - 34 * k}%) rotate(${14 - 14 * k}deg) scale(${.95 - .76 * k},${.95 - .8 * k})`; }
      const piega = blu ? dolce(fra(t, V + 2300, 500)) - dolce(fra(t, V + 5200, 700)) : 0, n = scatta(fra(t, V, 450)), a = scatta(fra(t, V + 150, 750)) * (1 - piega), c = frena(fra(t, V + 450, 900)), o = Math.sin(clamp(fra(t, V + 450, 2200)) * 9) * (1 - fra(t, V + 450, 2200)) * 7;
      nodo.style.transform = `scale(${Math.max(0, n)})`; nodo.style.opacity = n > 0 ? 1 - piega : 0; for (const [e, v] of [[ansaS, 1], [ansaD, -1]]) { e.style.transform = `rotate(${v * 24 * (1 - a)}deg) scale(${Math.max(.001, a)},${Math.max(.001, .35 + .65 * a)})`; e.style.opacity = a > .02 ? 1 - piega : 0; }
      for (const [e, v] of [[codaS, 1], [codaD, -1]]) { e.style.transform = `rotate(${v * (o + 10 * (1 - c))}deg) scaleY(${Math.max(.001, c)})`; e.style.opacity = c > .02 ? 1 - piega : 0; }
    } };
  }

  /* gli altri Lamù: montatura, lenti, sfumatura */
  function montatura(palco, nome, rapporto) {
    const p = attrezzi(palco, rapporto), lente = (a, b) => p.pezzo(nome + '-lenti', { ritaglio: `${a} 0 ${b} 0 ${b} 100 ${a} 100`, perno: `${(a + b) / 2}% 50%` }), sx = lente(0, 50), dx = lente(50, 100), fronte = p.pezzo(nome + '-montatura');
    return { durata: 8200, scena(t) { tinge(fronte, fra(t, 1400, 1400)); [[sx, 3100, -1], [dx, 3500, 1]].forEach(([e, q, v]) => { const k = fra(t, q, 1000), s = dolce(fra(t, 4900, 1500)); arriva(e, k, { x: 16 * v, y: -64, r: 26 * v, s: 1.5 }); e.style.opacity = clamp(k * 3) * (.3 + .7 * s); }); } };
  }

  return (palco, nome) => { const { durata, scena } = SCENE[nome](palco); const via = nome === 'portaborraccia' ? 0 : 1300; scena(via); return { durata: durata - via, disegna: t => scena(t + via) }; };   // i tempi delle scene partono da 1300
})();
