"""Ritaglio a tracciato: i punti si segnano a mano lungo il contorno, poi ogni tratto si aggancia al bordo vero del disegno.
La sagoma e' sempre piena: nessuna soglia di colore, quindi niente buchi nei bianchi e niente sbavature del fondo."""
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

def punti(testo, k=1, dx=0, dy=0):
    v = [float(x) for x in testo.replace(',', ' ').split()]
    return np.array([((x - dx) * k, (y - dy) * k) for x, y in zip(v[::2], v[1::2])])

def infittisci(p, passo=2.5, chiuso=True):
    q = np.vstack([p, p[:1]]) if chiuso else p
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; n = max(8, int(d[-1] / passo)); t = np.linspace(0, d[-1], n, endpoint=not chiuso)
    return np.c_[np.interp(t, d, q[:, 0]), np.interp(t, d, q[:, 1])]

def _media(x, r):
    k = np.ones(2 * r + 1) / (2 * r + 1); return np.convolve(np.r_[x[-r:], x, x[:r]], k, 'valid')

def aggancia(im, p, raggio=7, dentro=.5, passo=2.5):
    """Srotola la fascia attorno al contorno e cerca il percorso che segue lo stacco piu' netto. dentro: quanto pesa spostarsi verso l'interno."""
    q = infittisci(p, passo); n = len(q); t = np.roll(q, -3, 0) - np.roll(q, 3, 0); t /= np.maximum(np.hypot(*t.T), 1e-6)[:, None]
    area = np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1]); nor = np.c_[t[:, 1], -t[:, 0]] * (1 if area > 0 else -1)      # verso fuori
    R = np.arange(-raggio - 1, raggio + 1.5, .5); a = np.asarray(im.convert('RGB')).astype(np.float32); H, W = a.shape[:2]
    x = np.clip(q[:, :1] + nor[:, :1] * R, 0, W - 1.001); y = np.clip(q[:, 1:] + nor[:, 1:] * R, 0, H - 1.001); i, j = x.astype(int), y.astype(int); u, v = (x - i)[..., None], (y - j)[..., None]
    s = (a[j, i] * (1 - u) + a[j, i + 1] * u) * (1 - v) + (a[j + 1, i] * (1 - u) + a[j + 1, i + 1] * u) * v
    g = np.abs(s[:, 4:] - s[:, :-4]).max(2); R = R[2:-2]; g = (g + np.roll(g, 1, 0) + np.roll(g, -1, 0)) / 3
    c = -np.minimum(g, 90) / 45 + np.abs(R) * .045 + np.maximum(-R, 0) * .045 * dentro
    m = len(R); salto = .35 * np.abs(np.arange(m)[:, None] - np.arange(m)); D = c[0].copy(); da = np.zeros((2 * n, m), int)
    for k in range(1, 2 * n):                                                    # due giri, cosi' l'inizio e la fine combaciano
        T = D[None] + salto; da[k] = T.argmin(1); D = T.min(1) + c[k % n]
    r = np.zeros(2 * n, int); r[-1] = D.argmin()
    for k in range(2 * n - 1, 0, -1): r[k - 1] = da[k, r[k]]
    o = _media(R[np.r_[r[n:n + n // 2], r[n // 2:n]]], 2); z = q + nor * o[:, None]
    return np.c_[_media(z[:, 0], 1), _media(z[:, 1], 1)]

def maschera(dim, *pieni, vuoti=(), k=3):
    """Maschera del tracciato, disegnata k volte piu' grande perche' il bordo venga liscio."""
    m = Image.new('L', (dim[0] * k, dim[1] * k)); d = ImageDraw.Draw(m)
    for gruppo, v in ((pieni, 255), (vuoti, 0)):
        for p in gruppo: d.polygon([tuple(x) for x in p * k], fill=v)
    return m.resize(dim, Image.Resampling.LANCZOS)

def ritaglia(im, m, bordo=0):
    """La figura intera, in un pezzo solo. Con bordo resta il margine bianco, come una figura ritagliata con le forbici. Restituisce immagine e angolo in alto a sinistra."""
    b = bordo + 2; dim = (im.width + 2 * b, im.height + 2 * b); r = Image.new('RGBA', dim, '#fff'); r.paste(im.convert('RGB'), (b, b)); a = Image.new('L', dim); a.paste(m, (b, b)); r.putalpha(a)
    if bordo:
        largo = a
        for w in np.linspace(0, 2 * np.pi, 33)[:-1]: largo = ImageChops.lighter(largo, ImageChops.offset(a, round(bordo * np.cos(w)), round(bordo * np.sin(w))))
        s = Image.new('RGBA', dim, '#fff'); s.putalpha(largo.filter(ImageFilter.GaussianBlur(.6))); s.alpha_composite(r); r = s
    q = r.getchannel('A').getbbox(); return r.crop(q), (q[0] - b, q[1] - b)

if __name__ == '__main__':                                                        # prova: un cerchio segnato male torna sul bordo
    t = Image.new('RGB', (200, 200), '#eee'); ImageDraw.Draw(t).ellipse((50, 50, 150, 150), '#a33'); w = np.linspace(0, 2 * np.pi, 13)[:-1]
    e = np.abs(np.hypot(*(aggancia(t, np.c_[100 + 47 * np.cos(w), 100 + 53 * np.sin(w)], 9) - 100).T) - 50); assert e.max() < 2.2, e.max(); print('a posto', e.max().round(2))
