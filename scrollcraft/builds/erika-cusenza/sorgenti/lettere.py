"""Scritte di forme e materiali. Ogni lettera e' disegnata qui, a coordinate: nessun font, nessuna licenza."""
import math

# scheletri tondi, riquadro 100x100, si tracciano con un filo solo
TONDE = {
 'C': 'M80 21A42 42 0 1 0 80 79', 'E': 'M80 21A42 42 0 1 0 80 79M10 50H68', 'O': 'M50 9A41 41 0 1 0 50 91A41 41 0 1 0 50 9Z',
 'R': 'M27 92V10H50A22.5 22.5 0 0 1 50 55H27M49 55L75 92', 'H': 'M21 8V92M21 63A29 29 0 0 1 79 63V92', 'I': 'M50 9V91',
 'L': 'M30 8V70A21 21 0 0 0 51 91H76', 'N': 'M21 92V9M21 45A29 29 0 0 1 79 45V92', 'D': 'M26 10V90H42A40 40 0 0 0 42 10Z'}
# scheletri a spigolo, per i triangoli
SPIGOLI = {
 'T': 'M8 14H92M50 14V94', 'R': 'M24 94V10L80 33L24 56L80 94', 'I': 'M50 8V94', 'A': 'M6 94L50 8L94 94M27 64H73', 'N': 'M16 94V10L84 92V8',
 'G': 'M86 14L12 52L86 92V58H56', 'O': 'M50 4L96 50L50 96L4 50Z', 'L': 'M24 8V90H86'}
# sagome tagliate con le forbici, alte 130: (larghezza, contorno, foro)
FORBICI = {
 'D': (98, '6 4 58 2 93 31 94 98 61 128 4 126', '37 35 53 35 61 46 61 85 52 95 37 95'), 'E': (94, '6 3 89 5 87 35 39 34 38 50 79 51 77 80 38 79 39 96 91 95 89 127 5 126', ''),
 'N': (100, '5 3 37 2 64 61 63 4 95 3 94 127 64 126 35 69 37 126 6 127', ''), 'I': (48, '8 4 42 3 41 126 7 127', ''),
 'M': (119, '5 4 38 3 59 53 80 3 113 4 115 127 83 126 82 63 66 101 52 100 36 63 37 127 4 126', ''), 'A': (106, '34 3 71 4 105 126 71 127 65 104 40 104 34 127 1 126', '52 43 60 76 45 76'),
 'L': (90, '6 3 39 4 38 95 85 94 86 127 5 126', ''), 'G': (99, '93 40 64 42 56 33 43 34 36 46 37 86 45 97 59 97 64 85 50 84 51 59 95 58 94 104 68 128 30 127 5 102 4 28 30 3 72 4 92 24', ''),
 'F': (88, '6 4 84 3 82 34 38 36 37 52 74 51 73 81 38 82 39 126 5 127', ''), 'T': (94, '3 4 90 3 91 35 63 36 64 126 31 127 32 37 4 36', ''), 'O': (104, '32 3 74 4 99 30 100 98 72 128 30 127 4 100 5 28', '43 34 60 34 67 46 66 86 58 97 44 96 37 85 37 45'),
 'P': (94, '6 4 64 3 92 26 91 66 66 89 38 88 39 126 5 127', '38 33 53 33 59 42 59 52 52 60 38 60'), 'U': (100, '5 3 38 4 38 87 46 97 56 97 63 87 62 3 95 4 94 100 70 127 30 128 6 102', ''),
 'S': (98, '91 37 62 41 54 31 42 32 38 41 44 49 76 58 94 78 92 106 68 128 28 127 4 104 5 89 34 87 42 99 56 99 62 90 56 80 24 70 6 50 8 24 32 3 68 4 90 24', ''),
 '4': (104, '56 3 85 4 84 72 102 73 101 101 84 102 83 127 52 126 52 102 4 101 3 78', '53 50 53 74 36 73'), '0': (104, '32 3 74 4 99 30 100 98 72 128 30 127 4 100 5 28', '43 34 60 34 67 46 66 86 58 97 44 96 37 85 37 45')}


def _svg(nome, w, h, dentro, classe, extra=''):
    return f'<svg class="scritta {classe}" viewBox="0 0 {w:g} {h:g}" role="img" aria-label="{nome}"{extra}>{dentro}</svg>'


def cerchio(nome):
    """Una fila di dischi che si toccano, come la fascia del porta borraccia."""
    r, p, o = 58, 108, []
    for i, c in enumerate(nome.upper()):
        x = 60 + i * p
        o.append(f'<g class="pezzo" style="--i:{i}"><circle cx="{x}" cy="60" r="{r}"/><circle class="cuci" cx="{x}" cy="60" r="50"/><path transform="translate({x-31} 29) scale(.62)" d="{TONDE[c]}"/></g>')
    return _svg(nome, 120 + p * (len(nome) - 1), 120, ''.join(o), 'cerchi')


def cilindro(nome, uid):
    """Ogni lettera sta su un cilindro che gira e si ferma di fronte."""
    L, H, e, p, o = 88, 112, 13, 92, []
    d = f'<defs><linearGradient id="{uid}g"><stop stop-color="#0b1f80"/><stop offset=".38" stop-color="#1b43dc"/><stop offset=".62" stop-color="#1433c4"/><stop offset="1" stop-color="#091a6e"/></linearGradient></defs>'
    for i, c in enumerate(nome.upper()):
        x = 2 + i * p
        o.append(f'<g class="pezzo" style="--i:{i}"><path fill="url(#{uid}g)" d="M{x} {e+2}V{H}A{L/2} {e} 0 0 0 {x+L} {H}V{e+2}Z"/><ellipse class="tappo" cx="{x+L/2}" cy="{e+2}" rx="{L/2}" ry="{e}"/>'
                 f'<g class="gira"><path transform="translate({x+14} 41) scale(.6)" d="{TONDE[c]}"/></g></g>')
    return _svg(nome, 4 + p * len(nome) - (p - L), H + e + 3, d + ''.join(o), 'cilindri')


def triangolo(nome):
    """Triangoli alternati, punta in su e punta in giu', come l'orlo del Look 9."""
    b, h, p, o = 128, 111, 68, []
    for i, c in enumerate(nome.upper()):
        x, su = 2 + i * p, i % 2 == 0
        t = f'M{x} {h}L{x+b/2} 0L{x+b} {h}Z' if su else f'M{x} 0L{x+b/2} {h}L{x+b} 0Z'
        o.append(f'<g class="pezzo {"su" if su else "giu"}" style="--i:{i}"><path class="pieno" d="{t}"/><path transform="translate({x+b/2-20} {h-52 if su else 12}) scale(.4)" d="{SPIGOLI[c]}"/></g>')
    return _svg(nome, 4 + p * (len(nome) - 1) + b, h, ''.join(o), 'triangoli')


CURVA = ('M96 66C74 34 20 46 18 100C16 154 84 160 116 112C126 96 132 78 136 54C128 92 118 148 152 150C188 152 204 96 210 54C202 96 194 148 226 150C254 151 262 98 266 60C268 46 258 36 256 48C256 70 286 70 304 60'
         'C298 98 290 148 320 150C346 151 352 92 356 54C356 100 360 150 384 150C412 150 422 92 414 54C424 78 444 78 462 70C486 46 528 40 538 72C512 38 458 62 458 108C458 156 518 160 538 92L544 54C538 96 530 148 560 150C580 151 592 136 602 118')


def curva(nome):
    """Un solo tratto, senza mai staccare la matita."""
    return _svg(nome, 620, 178, f'<path class="tratto" pathLength="1" d="{CURVA}"/>', 'curve')


def _poli(s):
    v = list(map(float, s.split())); return list(zip(v[::2], v[1::2]))


def _dentro(p, k):
    """Contorno rientrato di k: sposta ogni lato verso l'interno e incrocia i vicini."""
    n, a = len(p), sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))
    s, r = (1 if a > 0 else -1), []
    for i in range(n):
        (x0, y0), (x1, y1), (x2, y2) = p[i - 1], p[i], p[(i + 1) % n]
        u = math.hypot(x1 - x0, y1 - y0); v = math.hypot(x2 - x1, y2 - y1)
        n1, n2 = (-(y1 - y0) / u * s, (x1 - x0) / u * s), (-(y2 - y1) / v * s, (x2 - x1) / v * s)
        m = (n1[0] + n2[0], n1[1] + n2[1]); q = max(.5, 1 + n1[0] * n2[0] + n1[1] * n2[1])
        r.append((x1 + m[0] / q * k, y1 + m[1] / q * k))
    return r


def cucita(nome, uid, stoffa, tw, th, filo):
    """Lettere ritagliate nel tessuto e cucite: ombra, stoffa, spessore del bordo, punti."""
    x, o, d = 4, [], f'<defs><pattern id="{uid}s" width="{tw}" height="{th}" patternUnits="userSpaceOnUse"><image href="assets/materia-{stoffa}.webp" width="{tw}" height="{th}" preserveAspectRatio="xMidYMid slice"/></pattern></defs>'
    P = lambda q: 'M' + 'L'.join(f'{a+x:.1f} {b+3:.1f}' for a, b in q) + 'Z'
    for i, c in enumerate(nome.upper()):
        w, f, b = FORBICI[c]; f = _poli(f); b = _poli(b) if b else None
        t = P(f) + (P(b) if b else ''); pt = P(_dentro(f, 7)) + (P(_dentro(b, -6)) if b else '')
        o.append(f'<g class="pezzo" style="--i:{i}"><path class="ombra" d="{t}"/><path class="stoffa-l" fill="url(#{uid}s)" d="{t}"/><path class="bordo" d="{t}"/>'
                 f'<mask id="{uid}{i}" maskUnits="userSpaceOnUse" x="{x-9}" y="-9" width="{w+18}" height="160"><path class="ago" pathLength="1" d="{pt}"/></mask><path class="punti" mask="url(#{uid}{i})" style="stroke:{filo}" d="{pt}"/></g>')
        x += w + 5
    return _svg(nome, x + 2, 142, d + ''.join(o), 'cucite')
