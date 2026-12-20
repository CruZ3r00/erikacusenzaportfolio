"""Pezzi delle animazioni degli accessori, ricavati dalle tavole di progetto di Lavori svolti.
Uso: python sorgenti/accessori.py   (Pillow e numpy). Scrive assets/*.webp (sagoma intera col bordo bianco) e assets/pezzi/.
Ogni pezzo segue un contorno segnato a mano (tracce.py) e agganciato al bordo vero: nessuna selezione per colore."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
from tracce import PEZZI, SAGOME
from tracciato import aggancia, maschera as piena, punti, ritaglia

base = Path(__file__).resolve().parents[1]
SRC = base.parents[2] / 'Lavori svolti/accessori'
A, OUT = base / 'assets', base / 'assets/pezzi'
F, BORDO = ImageFilter, 8
NITIDO = F.UnsharpMask(1.6, 60, 2)

def tavola(n):
    return Image.open(next(SRC.glob(f'*/*/photo_5850542345844101{n}_y*.jpg'))).convert('RGB')

def salva(im, nome, q=90):
    im.save(OUT / (nome + '.webp'), quality=q); print(nome, im.size)

def ingrandisci(im, k):
    return im.resize((round(im.width * k), round(im.height * k)), Image.Resampling.LANCZOS)

def maschera(dim, *poligoni, sfuma=0):
    m = Image.new('L', dim); d = ImageDraw.Draw(m)
    for p in poligoni: d.polygon(p, 255)
    return m.filter(F.GaussianBlur(sfuma)) if sfuma else m

def pct(dim, testo):
    v = [float(x) for x in testo.split()]
    return [(v[i] * dim[0] / 100, v[i + 1] * dim[1] / 100) for i in range(0, len(v), 2)]

def tracciata(n, box, k, *pieni, vuoti=()):
    """Una zona della tavola ingrandita k volte, ritagliata lungo i contorni segnati."""
    im = ingrandisci(tavola(n).crop(box), k); q = lambda s: aggancia(im, punti(s, k, *box[:2]), round(1.6 * k))
    m = piena(im.size, *map(q, pieni), vuoti=[q(s) for s in vuoti]); im = im.filter(NITIDO); im.putalpha(m); return im

DOVE = {}                                                                        # modello -> passaggio da tavola a ritaglio
def intera(nome):
    """Il modello intero, in un pezzo solo: col bordo bianco in assets/, senza in assets/pezzi/ (li' il bordo lo mette stile.css, attorno ai pezzi)."""
    n, largo, s = SAGOME[nome]; p = punti(s); x0, y0 = (p.min(0) - 8).clip(0).astype(int); x1, y1 = (p.max(0) + 9).astype(int); k = (largo - 2 * BORDO) / np.ptp(p[:, 0])
    im = tracciata(n, (x0, y0, x1, y1), k, s); m = im.getchannel('A'); col, (ox, oy) = ritaglia(im, m, BORDO); col.save(A / (nome + '.webp'), quality=90)
    nuda = Image.new('RGBA', col.size); nuda.paste(im, (-ox, -oy)); DOVE[nome] = (k, x0 + ox / k, y0 + oy / k); salva(nuda, nome); return nuda

def su(nome, s):
    """Punti della tavola -> pixel del ritaglio."""
    return punti(s, *DOVE[nome])

def zona(im, nome, *pezzi, aderisci=3):
    """Maschera di uno o piu' pezzi del modello, agganciati alle cuciture."""
    return piena(im.size, *[aggancia(im, su(nome, s), aderisci) if aderisci else su(nome, s) for s in pezzi])

def tratti(im, nome, *vie):
    """Maschera di nastri, bordini, lacci: (linea di mezzo, larghezza sulla tavola)."""
    m = Image.new('L', (im.width * 2, im.height * 2)); d = ImageDraw.Draw(m)
    for s, largo in vie:
        p = [tuple(v) for v in su(nome, s) * 2]; r = largo * DOVE[nome][0]; d.line(p, 255, round(2 * r), 'curve')
        for x, y in (p[0], p[-1]): d.ellipse((x - r, y - r, x + r, y + r), 255)
    return m.resize(im.size, Image.Resampling.LANCZOS)

def solo(im, m, stringi=0):
    """Resta di im solo la zona m; stringi la tiene lontana dai bordi, perche' riempi() prenda colori puliti."""
    r = im.copy(); r.putalpha(ImageChops.multiply(im.getchannel('A'), m.filter(F.MinFilter(2 * stringi + 1)) if stringi else m)); return r

def media(x, r, asse):
    """Media mobile di raggio r, i bordi si ripetono."""
    c = np.cumsum(np.pad(x, [(r + 1, r) if i == asse else (0, 0) for i in (0, 1)], mode='edge'), asse); n = 2 * r + 1
    return (np.take(c, range(n, c.shape[asse]), asse) - np.take(c, range(c.shape[asse] - n), asse)) / n

def riempi(im, m, morbido=2):
    """Chiude la zona m con i colori che le stanno attorno."""
    a = np.asarray(im.convert('RGB')).astype(float); w = (np.asarray(m) < 12) & (np.asarray(im.getchannel('A')) > 200); out = a.copy(); fatto = w.copy()
    for r in (3, 8, 20, 50, 120, 320, 800):
        f = lambda x: media(media(media(media(x, r, 0), r, 1), r, 0), r, 1)
        p = f(w * 1.); buono = ~fatto & (p > (.02 if r < 800 else 1e-9))
        for c in range(3): out[..., c][buono] = (f(a[..., c] * w) / np.maximum(p, 1e-6))[buono]
        fatto |= buono
    r = Image.fromarray(out.clip(0, 255).astype('uint8')); r = Image.composite(r.filter(F.GaussianBlur(morbido)), im.convert('RGB'), m.filter(F.GaussianBlur(1))); r.putalpha(im.getchannel('A')); return r

def strato(im, m, nome):
    s = im.copy(); s.putalpha(ImageChops.multiply(im.getchannel('A'), m)); salva(s, nome)

def ballerina():
    im = tracciata('104', (115, 150, 645, 385), 3, PEZZI['ballerina']); w, h = dim = im.size; qui = lambda s, r=5: aggancia(im, punti(s, 3, 115, 150), r)
    dentro = piena(dim, qui(PEZZI['punta']), qui(PEZZI['soletta'])); f = punti(PEZZI['fibbia'], 3, 115, 150); fibbia = piena(dim, f)
    chiaro = piena(dim, qui(PEZZI['punta']), punti(PEZZI['soletta_chiara'], 3, 115, 150)).filter(F.MinFilter(13)); liscia = riempi(solo(im, chiaro), ImageChops.invert(chiaro), 8)
    liscia = Image.composite(liscia.filter(F.GaussianBlur(48)), liscia, maschera(dim, pct(dim, '8 0 42 0 42 100 8 100')).filter(F.GaussianBlur(30)))      # sotto il drappeggio la soletta non si vede: tono continuo
    liscia.putalpha(maschera(dim, pct(dim, '6.2 34 8 28 15 22 20 18 27 17 33 18 40 21.5 47 26 54 31 60 33.5 65 32 70 27.5 77 25.5 84 28 89 35 92.5 47 91 56 87 65 81 71.5 75 74 66 73.5 58 73.5 52 74.5 46 77.5 38 81 31 83 24 82 18 77 13 70 8.5 63 6.2 50'), sfuma=1.5)); salva(liscia, 'ballerina-soletta')
    senza = im.copy(); sotto = fibbia.filter(F.MaxFilter(9)); senza.paste(riempi(solo(im, ImageChops.invert(dentro.filter(F.MaxFilter(7)))), sotto).convert('RGB'), (0, 0), sotto)
    salva(senza, 'ballerina-alto'); salva(im, 'ballerina-finita'); g = im.copy(); g.putalpha(fibbia); salva(g.crop(fibbia.getbbox()), 'ballerina-fibbia'); print('  fibbia', [round(v / d * 100, 2) for v, d in zip(fibbia.getbbox(), (w, h, w, h))])
    # pelle d'uva, dalla tavola dei materiali: la finitura liscia, specchiata per ripetersi senza giunte
    g = ingrandisci(tavola('078').crop((916, 224, 1116, 338)), 2.56); s = Image.new('RGB', (1024, 584))
    for x in (0, 1):
        for y in (0, 1):
            q = g.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if x else g
            s.paste((q.transpose(Image.Transpose.FLIP_TOP_BOTTOM) if y else q).resize((512, 292)), (x * 512, y * 292))
    salva(s.resize((1024, 512)), 'pelle-uva', 84)

def classica():
    salva(tracciata('110', (98, 178, 214, 512), 4, PEZZI['chiusa']), 'classica-chiusa'); im = tracciata('110', (296, 186, 464, 516), 4, PEZZI['aperta']); dim = im.size
    strato(im, maschera(dim, pct(dim, '62.5 28 68 26.5 80 24 91 23.5 93 28 95.5 57 96.5 65.5 80 66.3 63 64.5'), sfuma=1), 'classica-lembo')
    strato(im, ImageChops.invert(maschera(dim, pct(dim, '63.2 20 100 20 100 80 66 72 64.6 66 63.4 45'), sfuma=1)), 'classica-aperta')

def portaborraccia():
    im = tracciata('072', (464, 56, 766, 588), 3, SAGOME['portaborraccia'][2]); w, h = im.size
    for nome, (x0, y0, x1, y1) in {'wm-inciso': (19.8, 32.7, 67.3, 64), 'wm-liscio': (19.4, 67.8, 64.2, 97.8)}.items():
        d = im.crop([round(v / 100 * (w, h)[i % 2]) for i, v in enumerate((x0, y0, x1, y1))]).resize((420, 420), Image.Resampling.LANCZOS)
        m = Image.new('L', (840, 840)); ImageDraw.Draw(m).ellipse((10, 10, 830, 830), 255); d.putalpha(m.resize((420, 420), Image.Resampling.LANCZOS)); salva(d, nome)
    c = im.crop([round(v) for v in (.42 * w, .012 * h, .665 * w, .36 * h)]); strato(c, maschera(c.size, pct(c.size, '0 0 100 0 100 20 73 93 6 93 4 60')), 'wm-cinturino')
    t = im.crop([round(v) for v in (.70 * w, .645 * h, .87 * w, .685 * h)]).convert('RGB'); salva(t.resize((190, 130)), 'wm-tessuto')
    # borraccia: il vetro coperto dalle fasce torna dalla striscia libera, il tappo da sinistra e da destra del cinturino
    b = ingrandisci(tavola('072').crop((146, 86, 304, 478)), 4); w, h = b.size; a = np.asarray(b).astype(float).copy()
    x0, x1 = int(.365 * w), int(.665 * w); q = np.linspace(0, 1, x1 - x0)[None, :, None]
    s = slice(0, int(.365 * h)); a[s, x0:x1] = a[s, x0 - 6:x0 - 1].mean(1)[:, None] * (1 - q) + a[s, x1 + 1:x1 + 6].mean(1)[:, None] * q
    y0, y1 = int(.36 * h), int(.9 * h); striscia = a[int(.6 * h):int(.645 * h)].mean(0); a[y0:y1] = striscia
    scuro = 255 - a.min(2); forma = maschera((w, h), pct((w, h), '22 15.4 79 15.4 79.5 23 78 24.5 74.5 25.5 74 27.5 82 30.5 87 34 88 38 88 89 89 92 88 96 80 98 50 98.6 20 98 11.5 96 10.5 92 12 89 12 38 13 34 18 30.5 26.5 27.5 26 25.5 22.5 24.5 21.5 23'), sfuma=1.5)
    alfa = np.clip(scuro * 1.25 + 46, 0, 255) * np.asarray(forma) / 255; col = np.clip(a - (255 - a) * .1, 0, 255); salva(Image.fromarray(np.dstack([col, alfa]).astype('uint8')), 'wm-borraccia')

def lamu():
    im = tracciata('086', (72, 124, 428, 252), 3, PEZZI['fronte'], vuoti=(PEZZI['lente_sx'], PEZZI['lente_dx'])); salva(im, 'lamu-fronte')
    lenti = tracciata('086', (72, 124, 428, 252), 3, PEZZI['lente_sx'], PEZZI['lente_dx']); lenti.putalpha(lenti.getchannel('A').filter(F.MaxFilter(7))); salva(lenti, 'lamu-lenti')
    box = (264, 294, 714, 430); salva(tracciata('086', box, 3, PEZZI['taglio'], PEZZI['perno_su'], PEZZI['perno_giu']), 'lamu-perni'); salva(tracciata('086', box, 3, PEZZI['asta']), 'lamu-asta')
    box = (132, 470, 548, 582); im = tracciata('086', box, 3, PEZZI['interna']); firme = maschera(im.size, *[[tuple(v) for v in punti(s, 3, *box[:2])] for s in PEZZI['firme']], sfuma=4); salva(riempi(im, firme.filter(F.MaxFilter(9)), 12), 'lamu-interna'); strato(im, firme, 'lamu-firma')

def occhiale(im, nome, sx):
    dim = im.size; v = [float(x) for x in sx.split()]; dx = ' '.join(f'{100 - x if i % 2 == 0 else x}' for i, x in enumerate(v))
    m = maschera(dim, pct(dim, sx), pct(dim, dx)).filter(F.MaxFilter(7)).filter(F.GaussianBlur(14)).point(lambda v: max(0, min(255, (v - 122) * 24))).filter(F.GaussianBlur(1)); strato(im, m, nome + '-lenti'); strato(im, ImageChops.invert(m), nome + '-montatura')

def conchiglie(intere):
    for nome, (fascia0, fascia1, fiocco) in {'conchiglia': (37.6, 43.6, 36), 'conchiglia-caramello': (32.8, 41.6, 32.6), 'conchiglia-azzurra': (35.4, 43, 35)}.items():
        im = intere[nome]; w, h = im.size; g = im.copy(); y0, y1 = round(fascia0 * h / 100), round(fascia1 * h / 100)
        sx = im.crop((round(.085 * w), y0, round(.185 * w), y1)); dx = im.crop((round(.815 * w), y0, round(.915 * w), y1))
        g.paste(sx.resize((round(.295 * w), y1 - y0)), (round(.185 * w), y0)); g.paste(dx.resize((round(.295 * w), y1 - y0)), (round(.52 * w), y0))
        a = g.getchannel('A'); a.paste(0, (0, y1, w, h)); a.paste(0, (round(.478 * w), round(.315 * h), round(.522 * w), h)); g.putalpha(a); salva(g, nome + '-gusci')
        strato(im, maschera((w, h), pct((w, h), f'17 {fiocco} 50 {fiocco + 3} 83 {fiocco} 83 100 17 100')), nome + '-fiocco')
    im = tracciata('066', (456, 174, 762, 478), 3, PEZZI['dietro']); salva(im, 'conchiglia-dietro')

def scarpe(intere):
    P = PEZZI; im = intere['estiva-uomo']
    m = tratti(im, 'estiva-uomo', (P['bordo_suola'], 8.6), (P['bordo_collo'], 9.6), (P['bordo_linguetta'], 9), ('937.4 653.6 937.5 653.7', 21), ('962.9 651.3 963 651.4', 12)); salva(riempi(im, m.filter(F.MaxFilter(13)), 4), 'estiva-uomo-base'); strato(im, m, 'estiva-uomo-bordo')
    im = intere['golf-green']; m = tratti(im, 'golf-green', (P['ricamo'], 10.4), (P['greca'], 11.6), (P['profilo'], 8)); salva(riempi(im, m.filter(F.MaxFilter(9))), 'golf-green-base'); strato(im, m, 'golf-green-ricamo')
    im = intere['green']; pelle = zona(im, 'green', P['tallone'], P['fianco']); lacci = tratti(im, 'green', *[(s, 9.6) for s in P['nodi']], (P['catena'], 5)); suola = zona(im, 'green', P['sughero'], aderisci=0)
    cuoio = riempi(solo(im, ImageChops.subtract(pelle, lacci.filter(F.MaxFilter(9))), 3), lacci.filter(F.MaxFilter(13)), 3); cuoio.putalpha(im.getchannel('A')); strato(cuoio, ImageChops.lighter(pelle, lacci), 'green-pelle'); strato(im, lacci, 'green-lacci')
    via = ImageChops.lighter(pelle, lacci).filter(F.MaxFilter(15)); tela = riempi(solo(im, ImageChops.invert(ImageChops.lighter(via, suola)), 3), via, 4); tela.putalpha(im.getchannel('A')); tela.paste(im, (0, 0), suola); salva(tela, 'green-base')
    im = intere['golf-italy']; bianco = zona(im, 'golf-italy', P['bianco'], P['lingua'], aderisci=0).filter(F.MinFilter(9)); tela = riempi(solo(im, bianco), ImageChops.invert(bianco), 6); tela.putalpha(ImageChops.subtract(im.getchannel('A'), zona(im, 'golf-italy', P['g_suola'], aderisci=0))); salva(tela, 'golf-italy-base')
    for p in ('quarto', 'tallone', 'guardia', 'patta', 'fiocco', 'suola'): strato(im, zona(im, 'golf-italy', P['g_' + p], aderisci=0), 'golf-italy-' + p)
    im = intere['retro']; salva(riempi(im, maschera(im.size, pct(im.size, '65 43 71 34 78 34 78 24 92 24 92 65 81 65 81 79 65 79'))), 'retro-base')
    im = intere['alga']; w, h = im.size; s = P['scollo']; suola = zona(im, 'alga', s + ' 890 560 890 790 400 790 400 640'); strato(im, suola, 'alga-suola')
    lacci = tratti(im, 'alga', *[(v, 12.5) for v in P['lacci_alga']], *[(f'{x} {y} {x + .1} {y}', 19) for x, y in P['occhielli_alga']]); strato(im, lacci, 'alga-lacci')
    sopra = solo(im, ImageChops.invert(ImageChops.lighter(suola, lacci).filter(F.MaxFilter(9)))); via = ImageChops.lighter(suola.filter(F.MaxFilter(9)), lacci.filter(F.MaxFilter(9))); punta = zona(im, 'alga', '400 440 542 640 570 701 580 790 400 790', aderisci=0)
    larga = Image.composite(riempi(solo(sopra, punta, 4), via), riempi(solo(sopra, ImageChops.invert(punta), 4), via), punta); larga.putalpha(ImageChops.multiply(im.getchannel('A'), zona(im, 'alga', '400 440 890 440 890 500 841 531 834 590 846 625 850 650 846 690 800 703 720 712 640 716 560 712 500 700 470 686 452 662 400 655', aderisci=0))); salva(larga, 'alga-tomaia')
    im = intere['globale']; dim = w, h = im.size; piega = zona(im, 'globale', P['linguetta']); strato(im, piega, 'globale-linguetta'); largo = piega.filter(F.MaxFilter(13))
    g = im.copy(); g.paste(Image.new('RGB', dim, (19, 19, 20)), (0, 0), largo); a = ImageChops.lighter(ImageChops.subtract(im.getchannel('A'), largo), maschera(dim, pct(dim, '36 28 36.5 20 41 15.5 45 16 58 31 72.5 49 66 52 37 32'), sfuma=1))
    lm = zona(im, 'globale', *P['lacci_globale'], aderisci=2); b = lm.getbbox()
    for i in range(1, 5): g.paste(im.crop(b), (round(b[0] - .049 * i * w), round(b[1] - .066 * i * h)), lm.crop(b))
    g.putalpha(ImageChops.darker(a, a.filter(F.MinFilter(9)).filter(F.MaxFilter(13)))); salva(g, 'globale-base')
    im = intere['stivale']; w, h = dim = im.size; cursore = zona(im, 'stivale', P['cursore'], aderisci=2); c = im.copy(); c.putalpha(cursore); salva(c.crop(cursore.getbbox()), 'stivale-cursore'); print('  cursore', [round(v / d * 100, 2) for v, d in zip(cursore.getbbox(), (w, h, w, h))])
    zip_ = (0, round(.313 * h), w, round(.352 * h)); cuoio = im.copy(); cuoio.paste((0, 0, 0, 0), zip_); cuoio = riempi(cuoio, maschera(dim, pct(dim, '20 31 36 31 36 39.5 20 39.5'))); b = im.copy(); giu = (round(.2 * w), zip_[3], round(.36 * w), round(.395 * h)); b.paste(cuoio.crop(giu), giu[:2]); z = im.crop((round(.36 * w), round(.316 * h), round(.49 * w), round(.351 * h))); b.paste(z, (round(.215 * w), round(.316 * h))); salva(b, 'stivale-base')
    occhiale(intere['occhiale-nero'], 'occhiale-nero', '9.6 45 11 34 14 25 19 18.6 26 16.8 33 19 39 28 41.4 40 41.8 48 40.4 62 38 75 33 84 27 89 22 87 16 80 12 68 10 56')
    v = intere['occhiale-verde']; v = riempi(v, maschera(v.size, pct(v.size, '16.6 20 28.5 20 28 24 24 29 20 29')))
    occhiale(v, 'occhiale-verde', '9.6 45 11 34 15 24.5 20 21.4 28 21.2 36 25 40 33 42 45 41.4 57 39 72 35 82 30 88 26 90 21 88.4 16 82 12 70 10 56')

if __name__ == '__main__':
    OUT.mkdir(exist_ok=True); intere = {n: intera(n) for n in SAGOME}
    ballerina(); classica(); portaborraccia(); lamu(); conchiglie(intere); scarpe(intere)
