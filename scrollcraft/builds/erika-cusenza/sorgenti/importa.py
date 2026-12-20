"""Esporta le texture del sito da Lavori svolti, senza modificare le tavole originali."""
from pathlib import Path
from PIL import Image, ImageFilter
from figurini import esporta, foglio, mezze

base = Path(__file__).resolve().parents[1]
src = base.parents[2] / 'Lavori svolti'
fr = src / 'collezioni/Fil rouge'
assets = base / 'assets'

def tavola(file, nome):
    with Image.open(file) as im:
        im.thumbnail((1920, 1440), Image.Resampling.LANCZOS)
        im.save(assets / 'tavole' / (nome + '.webp'), quality=91)

esporta(fr / 'sfilata', assets / 'look')
mezze(fr / 'sfilata', assets / 'look')
with Image.open(fr / 'sfilata/collezione_ss_2 14.png') as im:                     # le due materie del look 15, dalla sua tavola
    for nome, r, w in (('filo', (340, 476, 432, 558), 1140), ('panno', (236, 752, 330, 846), 900)):
        i = im.convert('RGB').crop([round(v * 4961 / 1200) for v in r]); i.filter(ImageFilter.GaussianBlur(2)).resize((w, round(w * i.height / i.width)), Image.Resampling.BICUBIC).save(assets / f'materia-{nome}.webp', quality=88)
for i in range(24):
    tavola(fr / 'sfilata' / foglio(i + 1), f'fr-p{i}')
for nome, file in zip(['fr-cop', 'fr-concept', 'fr-aria', 'fr-forme', 'fr-volumi', 'fr-dettagli', 'fr-mood'],
                       ['copertina/copertina', 'concept/concept', 'moodboard/moodboard 1',
                        'moodboard/mood_board_3', 'moodboard/volumi', 'moodboard/dettagli', 'moodboard/moodboard 2']):
    tavola(fr / (file + '.png'), nome)

# I nomi di esportazione non coincidono con i numeri scritti nei cartigli.
for i, numero in enumerate('01 02 03 04 05 05b 06 07 10b 10 11 12 13 15 16 19 20'.split()):
    tavola(fr / 'tecnici' / ('correct' + (f' {i}' if i else '') + '.png'), 'fr-l' + numero)
for i, numero in enumerate(['08', '09', '17', '18'], 24):
    tavola(fr / f'tecnici/collezione_ss_2 {i}.png', 'fr-l' + numero)
tavola(fr / 'tecnici/_correct.png', 'fr-l14')
for file in (src / 'accessori').glob('*/tecnici/*.jpg'):
    tavola(file, file.stem[-5:-2])
for file in [*(src / 'accessori').glob('*/progetto/*.jpg'), *(src / 'accessori').glob('*/moodboard/*.jpg')]:
    tavola(file, file.stem[-5:-2])
with Image.open(fr / 'copertina/copertina.png') as im:
    im.convert('RGB').resize((1000, 707), Image.Resampling.LANCZOS).save(assets / 'copertine/fil-rouge.webp', quality=92)
