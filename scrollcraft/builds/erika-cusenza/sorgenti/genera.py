"""Scrive index.html, le sei pagine progetto e la 404.  Uso: python sorgenti/genera.py   (serve Pillow, solo per leggere le misure delle immagini)"""
import json, re, os, sys
from PIL import Image
QUI = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.dirname(QUI); sys.path.insert(0, QUI)
import lettere as L
from dati import C, COPPIE, ALTEZZE, ATELIER, DETTAGLI, OFFICINA
TIT = json.load(open(QUI + '/titoli.json'))
ORDINE = list(C)
VELO = open(QUI + '/velo.html', encoding='utf-8').read()     # il foglio che la forbice taglia mentre la pagina si carica
accessorio = lambda k: ATELIER[k][0][0] in OFFICINA     # si costruisce, non sfila


def img(n, cls='', alt='', extra=''):
    w, h = Image.open(f'{BASE}/assets/{n}.webp').size
    return f'<img{f" class={chr(34)}{cls}{chr(34)}" if cls else ""} src="assets/{n}.webp" width="{w}" height="{h}" alt="{alt}" decoding="async"{" " + extra if extra else ""}>'


# ---- titoli: tracciati ricalcati dalle tavole, una lettera per tracciato
def _box(d):
    v = [tuple(map(float, p.split())) for p in re.findall(r'-?\d+ -?\d+', d)]; x, y = zip(*v); return min(x), min(y), max(x), max(y)

def titolo(k, righe=1, classe=''):
    n, o = C[k]['nome'], []
    p = lambda d, i, t='': o.append(f'<path style="--i:{i}" d="{d}"/>' if not t else f'<g transform="{t}"><path style="--i:{i}" d="{d}"/></g>')
    if k == 'manenti':
        a, b = TIT['manenti'], TIT['capsule']; w, h = a['w'], a['h'] + 150 + b['h'] * .62
        for i, d in enumerate(a['d']): p(d, i)
        for i, d in enumerate(b['d']): p(d, i + 4, f'translate({(a["w"] - b["w"] * .62) / 2:.0f} {a["h"] + 110}) scale(.62)')
    elif k == 'water-mover' and righe:
        g = {c: TIT[k]['d'][i] for i, c in enumerate('WATMOVER')}; g['A'] = TIT[k]['d'][1]; B = {c: _box(d) for c, d in g.items()}
        base, x, w, i = 0, 0, 0, 0
        for parola in ('WATER', 'MOVER'):
            for c in parola:
                b = B[c]; p(g[c], i, f'translate({x - b[0]:.0f} {base - b[1]:.0f})'); x += b[2] - b[0] + 46; i += 1
            w = max(w, x - 46)
            if righe == 2: x, base = 0, base + 330
            else: x += 130
        h = base - 330 + 270 if righe == 2 else 270
    else:
        w, h = TIT[k]['w'], TIT[k]['h']
        for i, d in enumerate(TIT[k]['d']): p(d, i)
    return f'<svg class="titolo titolo--{k} {classe}" viewBox="-4 -4 {w + 8:.0f} {h + 8:.0f}" role="img" aria-label="{n}">{"".join(o)}</svg>'


def stile(k, extra=''):
    c = C[k]; return f'style="--a:{c["a"]};--b:{c["b"]};--n:{c["n"]};--t:{c["t"]};--na:{c["na"]}{extra}"'


def testa(tit, desc, tema, css=(), icona=('%23e2a73b', '%232b0e33')):
    return f'''<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8">
<style>@media (prefers-reduced-motion: no-preference) {{ @view-transition {{ navigation: auto; }} }}</style>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{tit}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="{tema}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 2 2'%3E%3Cpath fill='{icona[0]}' d='M0 0h1v2H0z'/%3E%3Cpath fill='{icona[1]}' d='M1 0h1v2H1z'/%3E%3C/svg%3E">
<link rel="preload" href="fonts/bodoni-moda-latin-standard-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="scrollcraft.css">
<link rel="stylesheet" href="stile.css">
{"".join(f'<link rel="stylesheet" href="{c}">' + chr(10) for c in css)}<noscript><style>[data-sc-in], [data-sc-stagger] > * {{ opacity: 1; transform: none; }}</style></noscript>
</head>
'''

def campionario(voci):
    li = '\n'.join(f'    <li><a href="{h}" style="--a:{a};--b:{b}"{x}><span class="nome-campione">{n}</span><span class="stoffa"></span></a></li>' for h, n, a, b, x in voci)
    return f'<nav class="campionario" aria-label="Campionario, vai a">\n  <ol>\n{li}\n  </ol>\n</nav>\n'

PIEDE = '''<footer class="piede">
  <p><b>Erika Cusenza</b>, fashion designer. Milano.</p>
  <nav aria-label="Pagine">{voci}</nav>
  <p class="piede__note">Figure, capi, scarpe e accessori sono ritagliati dalle tavole di Erika. Marchi e nomi citati nei progetti appartengono ai rispettivi titolari e sono soggetti di studio.</p>
</footer>
'''
def piede(): return PIEDE.format(voci=''.join(f'<a href="{k}.html">{C[k]["nome"]}</a>' for k in ORDINE))


# ---- home: abbinamenti
def coppia(i, c):
    u = f'k{i}'
    def scritta(lato):
        n, v = c[lato]
        if c['f'] == 'colori':
            s = ''.join(f'<span style="--i:{j};--r:{len(n) - 1 - j}">{x}</span>' for j, x in enumerate(n)); return f'<p class="parola" style="color:{v}" aria-label="{n}"><span aria-hidden="true">{s}</span></p>'
        s = {'cerchio': L.cerchio, 'triangolo': L.triangolo, 'curva': L.curva}[v](n) if v in ('cerchio', 'triangolo', 'curva') else L.cilindro(n, u) if v == 'cilindro' else L.cucita(n, u + lato, *v)
        return f'<p class="parola parola--segno">{s}</p>'
    def meta(l, dentro):
        m = c.get('m' + l); st = img('materia-' + m, 'stoffa-vera') if m else ''
        return f'<div class="meta meta--{l}" style="background-color:{c[l]};color:{c["t" + l]}">{st}{img(c["img"], "oggetto", c["alt"] if l == "a" else "")}{dentro}</div>'
    cuci = '<i class="cucitura"></i><i class="cucitura cucitura--giu"></i>' if c['f'] == 'materiali' else ''
    return (f'    <div class="coppia {"coppia--piede " if c.get("piede") else ""}coppia--{c["f"]}" style="--o:{c["o"]}svh">\n      '
            + meta('a', f'<p class="frase">{c["frase"]}</p>{scritta("A")}') + '\n      ' + meta('b', f'<p class="dida">{c["dida"]}</p>{scritta("B")}') + f'{cuci}\n    </div>')


# ---- home: carosello
def vista(i, k):
    c = C[k]
    q = ''.join(img('tavole/' + f, '', a, 'loading="lazy"') for f, a in c['mood'])
    return f'''      <article class="vista" id="c-{k}" {stile(k)}>
        <div class="quadro">{q}</div>
        <div class="punti-tempo" aria-hidden="true">{"<i></i>" * len(c["mood"])}</div>
        <div class="vista__testo">
          <h3>{titolo(k, 2)}</h3>
          <p>{c["breve"]}</p>
          <a class="tasto" href="{k}.html">{"Guarda come nasce" if accessorio(k) else "Guarda la sfilata"}<span class="nascosto"> {c["nome"]}</span></a>
        </div>
      </article>'''

def home():
    voci = [('#metodo', 'Abbinare', '#c38248', '#a0bdd8', ''), ('#disegno', 'Forma', '#f4f3ee', '#2b0e33', '')] + [(f'#c-{k}', C[k]['nome'], C[k]['a'], C[k]['b'], f' data-collezione="{k}"') for k in ORDINE] + [('#contatti', 'Contatti', '#e2a73b', '#bd95b4', '')]
    F = [('look/look16', 27, 5.4, -70), ('golf-uomo', 50, 5.4, 70), ('trama', 75, 4.7, 80), ('look/look15', 39, 5.6, 60), ('viola', 62.5, 5.2, -60), ('look/look18', 13, 5.3, -90), ('look/look13', 88, 5.5, 90), ('conchiglia-azzurra', 33, 2, -80), ('look/look12', 20, 5.2, -90), ('bolle', 69, 3.9, 90), ('portaborraccia', 95.5, 2.6, 60), ('felpa', 4.5, 2.7, -50), ('grigio', 56.5, 5, 95), ('look/look17', 45, 5.5, -95), ('look/look20', 81.5, 5.4, 90), ('occhiale-miele', 57, 1.1, -95)]
    Z = [6, 5, 4, 4, 5, 3, 5, 8, 2, 3, 8, 8, 2, 2, 3, 9]
    cast = '\n'.join('      ' + img(n, '', '', f'loading="lazy" style="--x:{x}%;--h:{h};--da:{d};z-index:{z}"') for (n, x, h, d), z in zip(F, Z))
    t = open(QUI + '/home.html', encoding='utf-8').read()
    R = {'testa': testa('Erika Cusenza, fashion designer', 'Il portfolio di Erika Cusenza, fashion designer, laureanda all\'Accademia IUAD di Milano: sei collezioni da sfogliare, guardare in passerella e veder nascere pezzo per pezzo.', '#e2a73b').replace('<link rel="stylesheet" href="scrollcraft.css">', '<link rel="preload" href="assets/viola.webp" as="image" fetchpriority="high">\n<link rel="stylesheet" href="scrollcraft.css">'),
         'campionario': campionario(voci), 'coppie': '\n'.join(coppia(i, c) for i, c in enumerate(COPPIE)),
         'velo': VELO, 'fondi': ''.join(f'<i {stile(k)}></i>' for k in ORDINE),
         'buste': '\n'.join(f'        <button class="busta" type="button" data-i="{i}" {stile(k)}>{img("copertine/" + k, "", C[k]["alt"])}<span>{C[k]["nome"]}</span></button>' for i, k in enumerate(ORDINE)),
         'viste': '\n'.join(vista(i, k) for i, k in enumerate(ORDINE)), 'cast': cast, 'piede': piede()}
    t = re.sub(r'\[\[(\w+)\]\]', lambda m: R[m[1]], t)
    t = re.sub(r'\{\{palco (\S+)\}\}', lambda m: palco(m[1]), t)
    return re.sub(r'\{\{([\w/-]+)\|(.*?)\|(.*?)\|(.*?)\}\}', lambda m: img(*m.groups()), t)


# ---- pagine progetto
def palco(f):
    return f'<div class="palco" data-scena="{f}" style="--f:{OFFICINA[f][0]}" aria-hidden="true">' + img(f, 'fermo', '', 'loading="lazy"') + '</div>'

def tavola(j, f, nome, carta, pezzi):
    o = []
    for i, r in enumerate(pezzi.split(',')):
        x, y, w, h = map(float, r.split())
        px, py = (x / (100 - w) * 100 if w < 100 else 0), (y / (100 - h) * 100 if h < 100 else 0)
        o.append(f'<i style="left:{x:g}%;top:{y:g}%;width:{w:g}%;height:{h:g}%;background-size:{10000 / w:.1f}% {10000 / h:.1f}%;background-position:{px:.2f}% {py:.2f}%"></i>')
    w, h = Image.open(f'{BASE}/assets/tavole/{f}.webp').size
    return f'<div class="tavola" data-nome="{nome}" style="--l:{83 * w / h:.0f}svh;--carta:{carta};--foto:url(assets/tavole/{f}.webp);aspect-ratio:{w}/{h}">{img("tavole/" + f, "intera", nome)}{"".join(o)}</div>'

PASSI = json.load(open(QUI + '/passi.json'))
anima = lambda f: json.dumps(PASSI[f], separators=(',', ':')).replace('[[', '[ [')      # [[ qui vuol dire segnaposto
def figura(s):
    f, tipo, n, d = s.split('|')
    w, h = Image.open(f'{BASE}/assets/{f}.webp').size
    H = ALTEZZE.get(f) or (min(3.6, 4.4 * h / w) if tipo == 'oggetto' else 5.4)
    return f'<figure class="fig" style="--h:{H:.2f}" data-tipo="{tipo}" data-file="{f}"{f" data-anima='{anima(f)}'" if f in PASSI else ""}>{img(f, "", "", 'loading="lazy"')}<figcaption><b>{n}</b><span>{d}</span></figcaption></figure>'

def atelier(k):
    cast = {s.split('|')[0]: s.split('|')[2:] for s in C[k]['cast']}
    tavole = dict(C[k]['tavole'])
    pezzi = []
    for i, (f, scheda) in enumerate(ATELIER[k]):
        nome, descrizione = cast[f]
        assert scheda in tavole and f not in dict(ATELIER[k][:i])
        attributi = f'data-modello="{f}" data-pagina="{list(tavole).index(scheda)}"'
        tecnico = img('tavole/' + scheda, 'tecnico', tavole[scheda], 'loading="lazy"')
        if accessorio(k):
            passi = ''.join(f'<li data-da="{t}">{x}</li>' for t, x in OFFICINA[f][1])
            pezzi.append(f'<figure {attributi}>{tecnico}<figcaption><b>{nome}</b><span>{descrizione}</span><ol class="passi">{passi}</ol></figcaption>{palco(f)}</figure>')
        else:
            ritaglio = ' '.join(map(str, DETTAGLI.get(scheda, ())))
            pezzi.append(f'<figure data-dettaglio="{ritaglio}" {attributi}{" hidden" if i else ""}>{tecnico}<figcaption><b>{nome}</b><span>{descrizione}</span></figcaption></figure>')
    return ''.join(pezzi)

def voci_progetti(qui=''):
    return [('index.html#collezioni', 'Tutte le collezioni', '#e2a73b', '#2b0e33', '')] + [(f'{j}.html', C[j]['nome'], C[j]['a'], C[j]['b'], ' aria-current="page"' if j == qui else '') for j in ORDINE]

def persa():
    t = open(QUI + '/404.html', encoding='utf-8').read()
    R = {'testa': testa('Pagina non trovata | Erika Cusenza', 'Questa pagina non esiste o ha cambiato indirizzo.', '#7a1512', icona=('%237a1512', '%23f4e3c8')), 'campionario': campionario(voci_progetti()),
         'numero': L.cucita('404', 'n', 'panno', 420, 420, '#f4e3c8'), 'figura': img('look/primo-15', '', 'Look 15 di Fil Rouge: tuta grigia in due pezzi, con maniche e vita fatte di fili rossi'), 'piede': piede()}
    t = re.sub(r'\[\[(\w+)\]\]', lambda m: R[m[1]], t)
    return re.sub(r'((?:href|src)=")(?![a-z]+:|[/#])', r'\1/', t)     # nginx la mostra a qualunque indirizzo: i percorsi partono dalla radice

def sfilata(k):
    c = C[k]; dopo = ORDINE[(ORDINE.index(k) + 1) % len(ORDINE)]; d = C[dopo]; n = len(c['tavole'])
    li = '\n'.join(f'    <li>{img("tavole/" + f, "", a, "loading=" + chr(34) + "lazy" + chr(34))}</li>' for f, a in c['tavole'])
    t = open(QUI + '/sfilata.html', encoding='utf-8').read(); tieni, togli = ('officina', 'sfilata') if accessorio(k) else ('sfilata', 'officina')
    t = re.sub(rf'[ \t]*<!--{togli}-->.*?<!--/-->\n?', '', t, flags=re.S); t = re.sub(rf'[ \t]*<!--(?:{tieni}|/)-->\n?', '', t)
    R = {'testa': testa(f'{c["nome"]}, {"come nasce" if accessorio(k) else "la sfilata"} | Erika Cusenza', c['breve'].replace('"', ''), c['b'], ['sfilata.css'], (c['a'].replace('#', '%23'), c['b'].replace('#', '%23'))),
         'stile': stile(k), 'velo': VELO, 'campionario': campionario(voci_progetti(k)), 'titolo': titolo(k, 0 if k == 'water-mover' else 1), 'titolo_fondale': titolo(k, 1), 'nome': c['nome'], 'k': k,
         'frase': c['frase'], 'concept': c['concept'], 'fatti': ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in c['fatti']),
         'copertina': img('copertine/' + k, '', c['alt']), 'eroe': img(c['eroe'], 'con__eroe', '', 'fetchpriority="high"'),
          'atelier': atelier(k), 'fonte': 'Tavola di collezione' if k == 'raf-iuter' else 'Tavola di progetto' if accessorio(k) else 'Tavola del look',
         'tavole': ''.join(tavola(j, *b) for j, b in enumerate(c['banco'])), 'cast': '' if accessorio(k) else '\n        '.join(figura(s) for s in c['cast']),
         'n': str(n), 'li': li, 'dopo': dopo, 'dopo_stile': stile(dopo), 'dopo_titolo': titolo(dopo, 1), 'dopo_img': img('copertine/' + dopo, '', d['alt'], 'loading="lazy"'), 'piede': piede()}
    return re.sub(r'\[\[(\w+)\]\]', lambda m: R[m[1]], t)


def scrivi(f, t):
    r = re.findall(r'\[\[|\{\{|\u2014', t); assert not r, (f, r)     # segnaposto rimasti o lineetta lunga
    open(f'{BASE}/{f}', 'w', encoding='utf-8', newline='\n').write(t); print(f, len(t) // 1024, 'KB')

if __name__ == '__main__':
    scrivi('index.html', home()); scrivi('404.html', persa())
    for k in ORDINE: scrivi(k + '.html', sfilata(k))
