"""Contenuti delle sei collezioni. Si cambia qui, poi: python sorgenti/genera.py
mood:   tavole che girano nel carosello: la sottocartella moodboard di ogni progetto (Lamu' non ce l'ha, usa progetto)
banco:  tavole che si compongono scorrendo; per i capi poi cadono e diventano passerella.
        Ogni pezzo e' x y larghezza altezza in centesimi della tavola.
cast:   file | tipo (figurino, collage, oggetto) | nome | descrizione
atelier: file del modello e relativa scheda, nell'ordine delle uscite."""
C = {}
# altezza in scena, in metri di passerella: le figure intere sono alte 5.4, gli oggetti stanno in 3.6 x 4.4
ALTEZZE = {'felpa': 4.7, 'blazer': 4.7, 'denim': 4.5}
C['fil-rouge'] = dict(
  nome='Fil Rouge', a='#141113', b='#f1e9df', n='#8f0d12', t='#1c1416', na='#e9dccb', alt='Copertina Fil Rouge, un filo rosso tra due mani su fondo nero',
  breve='Collezione donna primavera estate 2026. Venti look tenuti insieme da un filo: lacci, cuciture a vista, strappi ricuciti.',
  frase='Un filo che lega, ricuce, trasforma.',
  concept='Il nome parla di connessione, di legame emotivo, di un racconto che continua da un capo all\'altro. Il filo tiene insieme i pezzi e diventa relazione, memoria, trasformazione.',
  fatti=[('Stagione', 'primavera estate 2026'), ('Look', 'venti, donna'), ('Stoffe', 'pelle, seta, viscosa, suede sintetico')],
  eroe='look/look16',
  mood=[('fr-aria', 'Moodboard 1, fuoco e acqua'), ('fr-mood', 'Moodboard 2, intrecci di fili rossi'), ('fr-forme', 'Moodboard 3, intrecci e volumi'), ('fr-volumi', 'Studio dei volumi'), ('fr-dettagli', 'Ricerca sui dettagli')],
  banco=[('fr-colori', 'Cartella colori', '#2a1c1a', '0 0 44 100,42 0 37 56,58 55 22 45,44 56 15 44,80.5 1.5 18 9.6,80.5 11.2 18 9.4,80.5 20.9 18 9.4,80.5 30.6 18 9.4,80.5 40.2 18 9.4,80.5 49.8 18 9.4,80.5 59.4 18 9.2,80.5 68.8 18 9.2,80.5 78.2 18 9.2,80.5 87.6 18 10'),
         ('fr-etichette', 'Etichette e cartellini', '#e6dccf', '3 0 16 66,19 0 16 65,36 3 22 24,35 34 16 59,0 66 20 31,66 7 21 24,52 28 26 66,78 33 22 60'),
         ('fr-mood', 'Moodboard', '#efe6d6', '5 0 37 52,0 36 29 64,71 0 29 65,60 63 40 37,33 3 42 46,29 41 31 58,47 45 29 41')],
  cast=['look/look01|figurino|Look 1|Abito aderente e trasparente', 'look/look02|figurino|Look 2|Abito lungo aderente brillantinato', 'look/look03|figurino|Look 3|Tuta corta con scollatura profonda', 'look/look04|figurino|Look 4|Abito corto con nastro al collo e fili', 'look/look05|figurino|Look 5|Giacca in pelle e gonna con corde', 'look/look06|figurino|Look 6|Abito corto monospalla a fili', 'look/look07|figurino|Look 7|Tuta monospalla', 'look/look08|figurino|Look 8|Tuta in due pezzi con zip ed elastico in vita', 'look/look09|figurino|Look 9|Maglietta e gonna con triangoli geometrici',
        'look/look10|figurino|Look 10|Top con tagli e pantaloni regolabili con passanti', 'look/look11|figurino|Look 11|Top con scollo blu e pantaloni drappeggiati', 'look/look12|figurino|Look 12|Abito corto con corsetto e pizzo',
        'look/look13|figurino|Look 13|Abito con strappi e fili, corsetto a nastri', 'look/look14|figurino|Look 14|Giacca asimmetrica con fili', 'look/look15|figurino|Look 15|Tuta a due pezzi con fili', 'look/look16|figurino|Look 16|Abito corto con fili',
        'look/look17|figurino|Look 17|Corsetto con fiocchi e pantaloni con strappi', 'look/look18|figurino|Look 18|Tuta aderente con zip e bottoni', 'look/look19|figurino|Look 19|Abito con catenelle', 'look/look20|figurino|Look 20|Abito a due pezzi con pizzo'],
  tavole=[('fr-cop', 'Copertina Fil Rouge'), ('fr-concept', 'Concept della collezione'), ('fr-aria', 'Moodboard 1, fuoco e acqua'), ('fr-forme', 'Moodboard 3, intrecci'), ('fr-volumi', 'Studio dei volumi'), ('fr-dettagli', 'Ricerca sui dettagli'), ('fr-identita', 'Identità, concept e storytelling'), ('fr-mood', 'Moodboard'), ('fr-colori', 'Cartella colori'), ('fr-posizione', 'Mappa di posizionamento'), ('fr-forza', 'Punti di forza e confronto con altri brand'), ('fr-etichette', 'Etichette e packaging'), ('fr-negozio', 'Concept del negozio')]
         + [(f'fr-l{n}', f'Scheda tecnica, look {int(n[:2])}') for n in '01 02 03 04 05 05b 06 07 08 09 10 10b 11 12 13 14 15 16 17 18 19 20'.split()]
         + [(f'fr-p{i}', f'Illustrazione del look {i+1}' if i < 20 else f'Sfilata di gruppo {i-19}') for i in range(24)])
C['vestella'] = dict(
  nome='Vestella', a='#c38248', b='#a0bdd8', n='#4f2708', t='#2b1608', na='#2b1608', alt='Copertina Una vita in vacanza: schiuma di mare e un volto velato',
  breve='Una vita in vacanza. Custodia per occhiali a conchiglia con foulard di seta, da agganciare alla borsa o da indossare.',
  frase='Una vita in vacanza.',
  concept='Una conchiglia che si apre, protegge gli occhiali e si richiude con un fiocco. Leggera e compatta, con un foulard annodato a mano: si aggancia alla borsa o si indossa.',
  fatti=[('Pelle', 'vegana, dagli scarti della mela'), ('Foulard', '100% seta, 120 cm'), ('Misure', '15 × 7 cm aperta')],
  eroe='conchiglia-caramello',
  mood=[('082', 'Moodboard: custodie e catene per occhiali sulla sabbia'), ('069', 'Palette: caramello caldo, beige caldo, azzurro polvere'), ('080', 'Il racconto del progetto, sul bagnasciuga'), ('083', 'Il problema: occhiali sciolti nella borsa')],
  banco=[('069', 'Palette', '#e8cfb2', '0 10 26 88,39 3 24 16,29 19.5 19 23,50 19.5 19 23,71.5 19.5 19 23,29 42.5 19 29,50 42.5 19 29,71.5 42.5 19 29,29 75 19 20,50 75 19 20,71.5 75 19 20'),
         ('082', 'Moodboard', '#d9b48f', '0 0 14 62,13 4 31 53,41.5 3 28 53,72 13 28 49,13 57 32 39,53 57 31 38,84 0 16 14,84 60 16 40'),
         ('083', 'Il problema', '#e9e2d8', '0 0 30 100,32.1 7.6 21.6 40.9,56.9 7.6 24 21.6,56.9 31.6 24 17.1,32.1 51.3 21.6 42.4,56.9 51.5 24 16.9,56.9 71.2 12.7 22.7,71.3 71.2 9.6 22.7,76 36.4 24 63.6')],
  cast=['conchiglia|oggetto|Custodia conchiglia|Beige caldo, con foulard a pois', 'conchiglia-caramello|oggetto|Custodia conchiglia|Caramello caldo, con foulard a pois', 'conchiglia-azzurra|oggetto|Custodia conchiglia|Azzurro polvere, con foulard a pois'],
  tavole=[('081', 'Copertina del progetto'), ('080', 'Il racconto del progetto'), ('083', 'Analisi del problema'), ('082', 'Moodboard di custodie e catene per occhiali'), ('069', 'Palette'), ('066', 'La custodia davanti, dietro, il foulard e le varianti colore'), ('068', 'Scheda tecnica della custodia'), ('070', 'Custodia e foulard, viste e materiali')])
C['water-mover'] = dict(
  nome='Water Mover', a='#bd95b4', b='#1433c4', n='#c3d4f4', t='#f3effa', na='#2b0e33', alt='Copertina Water Mover: un grappolo d\'uva fatto di cerchi e quadrati',
  breve='Porta borraccia modulare per Vestella. Due fasce di cerchi che si avvolgono da sole, nate da un grappolo d\'uva.',
  frase='Un grappolo d\'uva che impara ad avvolgersi.',
  concept='Due fasce di cerchi si chiudono da sole attorno alla borraccia, come i bracciali a scatto. La forma viene da un grappolo d\'uva, e dall\'uva viene anche il materiale.',
  fatti=[('Materia', 'biomateriale derivato dall\'uva'), ('Chiusura', 'ganci magnetici nascosti'), ('Misure', '12 cm, cerchi da 3 cm')],
  eroe='portaborraccia',
  mood=[('075', 'Moodboard: quattro donne sportive e la trasformazione dell\'oggetto'), ('067', 'Studio di forme: cerchi che si staccano dal grappolo'), ('079', 'Concept: il nastro che si avvolge come un bracciale'), ('078', 'La pelle ricavata dall\'uva: finiture, colori, struttura'), ('073', 'Collage con occhiali giganti e tre donne'), ('077', 'Il marchio Vestella: sei borse e la sua storia')],
  banco=[('067', 'Studio di forme', '#f3e7da', '0 0 15 50,0 50 15 50,14 0 19 36,5 30 28 42,12 66 23 34,33 28 18 34,51 34 20 40,71 38 18 48,85 84 15 16'),
         ('075', 'Moodboard', '#f0dfd6', '2 7 21 66,20 0 18 32,0 76 23 18,40 12 18 27,56 4 22 60,81 3 18 70,23 40 25 60,54 44 23 56,76 70 24 30'),
         ('079', 'Concept', '#f3e7da', '0 10 24 50,0 56 26 44,24 27 52 62,38 2 26 25,74 2 25 24,66 26 34 34,73 62 26 38')],
  cast=['portaborraccia|oggetto|Water Mover|Blu cobalto, due fasce di cerchi'],
  tavole=[('071', 'Copertina'), ('067', 'Studio di forme'), ('079', 'Concept'), ('075', 'Moodboard'), ('072', 'Il porta borraccia: indossato, aperto e nei dettagli'), ('078', 'La pelle ricavata dall\'uva'), ('074', 'Scheda tecnica'), ('073', 'Collage con occhiali giganti'), ('077', 'Il marchio Vestella e la sua storia'), ('076', 'Il marchio Vestella e le sue borse')])
C['lamu'] = dict(
  nome='Lamù', a='#c98f3c', b='#2c1810', n='#f1e7d8', t='#f4e9d9', na='#24130c', alt='Copertina Lamù Sunglasses: tre volti in tartarugato con gli occhiali da sole',
  breve='Occhiali da sole: marchio, montatura, lente e campagna. Lenti calde e trasparenti che lasciano vedere gli occhi.',
  frase='Lo sguardo non va nascosto, va reso visibile.',
  concept='Lenti calde e trasparenti, montatura tartarugata e il nome ripetuto dentro l\'asta fino a sparire. Una firma che resta, anche quando non si legge più.',
  fatti=[('Montatura', 'bio-acetato di cellulosa'), ('Custodia', 'sughero naturale'), ('Misure', 'calibro 49, ponte 21, asta 140 mm')],
  eroe='ritratto',
  mood=[('095', 'Presentazione della collezione con cinque montature'), ('089', 'Palette e materiale: marrone, miele, sughero'), ('086', 'Le viste del prodotto'), ('093', 'La lente Late Sunrise')],
  banco=[('089', 'Palette e materiale', '#f0ece8', '1 3 31 38,0 44 32 48,44 17 29 20,44 38 29 20,44 59 29 20,77 14 22 28,76 43 23 52,32 8 14 70'),
         ('095', 'La collezione', '#f3e6d4', '4 4 43 82,0 66 26 34,46 4 25 26,46 32 26 62,72 0 28 14,78 17 20 13,78 31 20 13,78 45 20 13,78 59 20 13,78 73 20 13'),
         ('092', 'Copertina', '#1b0f08', '0 4 36 96,58 4 42 96,31 42 30 58,38 19 24 20')],
  cast=['occhiale-miele|oggetto|Lamù tartarugato|Lenti miele', 'occhiale-nero|oggetto|Lamù nero|Lenti sfumate', 'occhiale-verde|oggetto|Lamù tartarugato|Lenti verdi'],
  tavole=[('091', 'Logo'), ('092', 'Copertina'), ('102', 'Why Lamù: insight, problema, opportunità'), ('087', 'Vision e mission'), ('085', 'Mappa di posizionamento'), ('100', 'Signature e mark'), ('090', 'Campagna'), ('095', 'La collezione'), ('086', 'Viste del prodotto'), ('088', 'Disegni tecnici della montatura'), ('093', 'La lente Late Sunrise'), ('089', 'Palette e materiale'), ('101', 'Scheda tecnica della custodia in sughero'), ('098', 'The Lamù Experience'), ('094', 'Prova virtuale degli occhiali'), ('099', 'Buyer persona')])
C['manenti'] = dict(
  nome='Manenti', a='#561a26', b='#e5d6c6', n='#67451c', t='#2e1410', na='#f0dfcc', alt='Copertina Manenti capsule, firmata Erika Cusenza',
  breve='Capsule di calzature, dieci modelli da donna e da uomo. Il burgundy viene dal vino, i materiali da quello che il vino lascia.',
  frase='Ogni festa è tradizione.',
  concept='Il vino, la tavola, i tappi di sughero. Da lì vengono il burgundy e anche i materiali: scarti dell\'uva, sughero, schiuma di alghe. Dieci scarpe, dalla ballerina alla scarpa da golf.',
  fatti=[('Tomaie', 'scarti dell\'uva, denim, cotone'), ('Suole', 'sughero, gomma, schiuma di alghe'), ('Modelli', 'dieci, da donna e da uomo')],
  eroe='stivale',
  mood=[('127', 'Ogni festa è tradizione: il vino, la tavola, i tappi di sughero'), ('103', 'Moodboard: stormo di uccelli e una donna con un corvo in mano'), ('120', 'Moodboard sportivo: tennis e golf'), ('123', 'Il motivo decorativo della scarpa da golf'), ('128', 'Materiali: schiuma di alghe e tessuto tinto')],
  banco=[('127', 'Ogni festa è tradizione', '#fdfdfc', '28 2 40 9,12 11 33 28,51 11 33 28,0 49.6 25 50.4,26 49.6 25 50.4,51.7 49.6 25.5 50.4,78 49.6 22 50.4'),
         ('123', 'Il motivo', '#eef0f1', '2 3 36 46,37 6 29 48,67 8 15 21,82.5 8 13 21,67 29 15 19,82.5 29 13 19,67 48 29 27,2 61 34 21,0 81 24 19,35 52 32 46,71 79 27 20'),
         ('120', 'Moodboard sportivo', '#fbfbfa', '4 6 29 26,1 76 64 7,4.5 31 27 47,32.5 19 31 59,65 19 21 59,79 42 21 58,33 16 56 5')],
  cast=['ballerina|oggetto|Scarpa estiva donna|Ballerina drappeggiata burgundy', 'estiva-uomo|oggetto|Scarpa estiva uomo|Bianca, profili burgundy', 'classica|oggetto|Scarpa classica uomo|Pelle burgundy', 'green|oggetto|Sneakers green|Burgundy e crema, suola in sughero', 'globale|oggetto|Sneakers globale|Tela nera', 'stivale|oggetto|Stivale invernale|Il gambale si stacca: 34 o 14,5 cm', 'retro|oggetto|Stivale retrò visitato|Pelle marrone e toppa in denim', 'alga|oggetto|Materiali innovativi|Denim e schiuma di alghe', 'golf-green|oggetto|Scarpa da golf green|Bianca con ricami azzurri', 'golf-italy|oggetto|Golf made in Italy|Verde e bianca'],
  tavole=[('106', 'Copertina, firmata Erika Cusenza'), ('127', 'Ogni festa è tradizione'), ('104', 'Scarpa estiva da donna'), ('126', 'Scheda tecnica, estiva da donna'), ('105', 'Scarpa estiva da uomo'), ('109', 'Scheda tecnica, estiva da uomo'), ('110', 'Scarpa classica da uomo'), ('115', 'Scheda tecnica, classica'), ('111', 'Sneakers green'), ('125', 'Scheda tecnica, sneakers green'), ('103', 'Moodboard'), ('107', 'Sneakers globale'), ('124', 'Scheda tecnica, sneakers globale'), ('114', 'Stivale invernale trasformabile'), ('112', 'Scheda tecnica, stivale trasformabile'), ('113', 'Stivale retrò visitato'), ('118', 'Scheda tecnica, stivale retrò'), ('128', 'Materiali'), ('108', 'Scarpa con materiali innovativi'), ('119', 'Scheda tecnica, denim e alga'), ('120', 'Moodboard sportivo'), ('123', 'Il motivo decorativo'), ('121', 'Scarpa da golf green'), ('116', 'Scheda tecnica, golf green'), ('122', 'Scarpa da golf made in Italy'), ('117', 'Scheda tecnica, golf made in Italy')])
C['raf-iuter'] = dict(
  nome='Raf × Iuter', a='#c8141a', b='#e4e0da', n='#161417', t='#161417', na='#fff4f0', alt='Le edicole nere del pop-up Raf per Iuter, con insegna rossa',
  breve='The Rewind Theory. Rebranding e capsule streetwear in edizione limitata. Lavoro di gruppo: Erika è Research Analyst in un team di sette.',
  frase='The Rewind Theory.',
  concept='La nostalgia delle cassette incontra lo streetwear di oggi. Rebranding, capsule in edizione limitata e un\'edicola che diventa negozio. È un lavoro di gruppo: Erika ha curato la ricerca.',
  fatti=[('Ruolo', 'Research Analyst, team di sette'), ('Capi', 'felpa, blazer, denim jacket, t-shirt, cap'), ('Oggetto', 'cassetta da collezione')],
  eroe='felpa',
  mood=[('raf-87', 'Evento di lancio della capsule, di notte'), ('raf-48', 'Ricerca: spettacolo dal vivo e cultura del vinile'), ('raf-53', 'Ricerca: il pubblico ricama e personalizza i capi'), ('raf-50', 'Ricerca: archive remix e massimalismo personale'), ('raf-62', 'La capsule: denim jacket, cappellino e cassetta')],
  banco=[('raf-48', 'Ricerca', '#e3dfd8', '9.5 13 33 33,49 11 46 24,4 62 48 24,57.5 53 34 35'), ('raf-53', 'Il pubblico lascia un segno', '#e3dfd8', '52 8 43 10,4 22 26 26,4 51 26 23,33 23 30 50,64 23 31 50,55 74 41 6'), ('raf-87', 'L\'evento', '#e3dfd8', '12 2 74 20,5 25 25 59,36 25 25 59,66.5 25 26 59')],
  cast=['felpa|oggetto|Zip hoodie acid wash|Fodera del cappuccio rossa', 'blazer|oggetto|Blazer in denim|Taglio decostruito, oversize', 'cassetta|oggetto|Cassetta da collezione|Same Soul, Timeless', 'denim|oggetto|Denim jacket dark wash|Dettagli rosso corsa'],
  tavole=[('raf-01', 'Copertina del rebranding'), ('raf-37', 'Cultura: le sale giochi'), ('raf-47', 'Tendenze emergenti'), ('raf-48', 'Cinema, musica, cultura pop'), ('raf-50', 'Archive remix e massimalismo personale'), ('raf-51', 'Process over polish'), ('raf-53', 'Il pubblico vuole lasciare un segno'), ('raf-56', 'Still Raf: Same Soul, Timeless'), ('raf-61', 'La capsule: felpa, blazer, t-shirt'), ('raf-62', 'La capsule: denim jacket, cappellino, cassetta'), ('raf-66', 'Strategia editoriale per i social'), ('raf-78', 'Restyling del merchandising online'), ('raf-86', 'Pop-up: tre edicole nere'), ('raf-87', 'Evento di lancio')])

# Nelle capsule il disegno può servire per più varianti dello stesso modello.
ATELIER = {
    'fil-rouge': [(f'look/look{n:02}', f'fr-p{n-1}') for n in range(1, 21)],
    'vestella': [('conchiglia', '066'), ('conchiglia-caramello', '066'), ('conchiglia-azzurra', '066')],
    'water-mover': [('portaborraccia', '072')],
    'lamu': [('occhiale-miele', '086'), ('occhiale-nero', '086'), ('occhiale-verde', '086')],
    'manenti': [('ballerina','104'), ('estiva-uomo','105'), ('classica','110'), ('green','111'),
                ('globale','107'), ('stivale','114'), ('retro','113'), ('alga','108'),
                ('golf-green','121'), ('golf-italy','122')],
    'raf-iuter': [('felpa','raf-61'), ('blazer','raf-61'), ('denim','raf-62'), ('cassetta','raf-62')]
}

# Finestra sulla figura grande della stessa tavola, in percentuale (x, y, larghezza, altezza).
DETTAGLI = {
    'fr-p0': (20,30,30,50), 'fr-p1': (22,25,32,45), 'fr-p2': (24,28,34,52), 'fr-p3': (18,28,32,48), 'fr-p4': (14,26,31,42), 'fr-p5': (20,28,30,50), 'fr-p6': (18,22,28,50), 'fr-p7': (20,22,32,46), 'fr-p8': (19,28,31,48),
    'fr-p9': (13,60,32,40), 'fr-p10': (17,25,32,42), 'fr-p11': (21,33,28,53), 'fr-p12': (18,29,28,42), 'fr-p13': (21,38,25,46), 'fr-p14': (19,27,30,54),
    'fr-p15': (14,37,27,62), 'fr-p16': (17,40,29,44), 'fr-p17': (22,22,28,62), 'fr-p18': (19,27,27,52), 'fr-p19': (16,28,31,60)
}

# Gli accessori non sfilano: officina.js li costruisce, un pezzo alla volta.
# Colore del palco, poi le didascalie: da che millisecondo, testo.
OFFICINA = {
    'ballerina': ('#dcc3ad', [(0, 'Un foglio di pelle fatta con gli scarti dell\'uva'), (2200, 'Sopra ci va la soletta'), (3400, 'La pelle sale e si chiude, piega dopo piega'), (6000, 'Una fibbia la tiene insieme')]),
    'estiva-uomo': ('#6b1f2e', [(0, 'Suola e tomaia, tutto bianco'), (1500, 'Il calzino è già dentro: si infila e basta'), (2600, 'Un solo bordino burgundy la disegna')]),
    'classica': ('#c9b48f', [(0, 'Sotto, i lacci elastici'), (1200, 'Di lato, la patella'), (3000, 'Si gira e li copre'), (4100, 'La L di metallo trova la calamita')]),
    'green': ('#c9d0b0', [(0, 'Tomaia in cotone riciclato'), (1200, 'Suola in sughero'), (2200, 'Pelle d\'uva dove serve resistenza'), (4300, 'I lacci')]),
    'globale': ('#e2a73b', [(0, 'Una sneaker di tela nera'), (1200, 'La linguetta è più lunga del solito'), (3000, 'Si ripiega e copre i lacci')]),
    'stivale': ('#d9a58a', [(0, 'Lo stivaletto: 14,5 centimetri'), (1800, 'Si aggiunge il gambale'), (2800, 'La zip corre tutta intorno: 34 centimetri'), (4600, 'Si apre, e si cammina comodi'), (7600, 'Si richiude, ed è di nuovo sera')]),
    'retro': ('#9db4c8', [(0, 'Pelle marrone, forma di sempre'), (2100, 'Ritagli di denim, cuciti uno a uno')]),
    'alga': ('#b7b184', [(0, 'La suola, in schiuma di alghe'), (1200, 'La tomaia in denim ci affonda'), (3200, 'Si allaccia')]),
    'golf-green': ('#8fae7a', [(0, 'Bianca, con la paletta azzurra'), (2200, 'Un profilo blu segue la suola'), (3300, 'Il ricamo ripete la M di Manenti')]),
    'golf-italy': ('#e6c9b8', [(0, 'La base è bianca'), (1200, 'I pezzi si montano uno alla volta'), (3600, 'Il passante rosso'), (4200, 'La suola da golf')]),
    'conchiglia': ('#5b3214', [(0, 'Chiusa è larga 7,5 centimetri'), (1700, 'Aperta, 15'), (3000, 'Un foulard di seta di 120 centimetri'), (4600, 'Si annoda a mano')]),
    'conchiglia-caramello': ('#a0bdd8', [(0, 'La stessa conchiglia'), (1600, 'In caramello caldo'), (3000, 'Con il fiocco a pois')]),
    'conchiglia-azzurra': ('#c38248', [(0, 'La stessa conchiglia'), (1600, 'In azzurro polvere'), (3000, 'Il fiocco si annoda'), (5300, 'Si scioglie, e la custodia si chiude'), (7300, 'Si riapre')]),
    'portaborraccia': ('#bd95b4', [(0, 'Un grappolo d\'uva'), (2200, 'Ogni acino è un cerchio, i cerchi diventano due fasce'), (3500, 'Un tessuto le unisce, dentro c\'è acciaio riciclato'), (4600, 'Arriva la borraccia'), (5600, 'Le fasce si avvolgono da sole'), (7700, 'I ganci magnetici tengono chiuso')]),
    'occhiale-miele': ('#ead7b7', [(0, 'Montatura in bio-acetato tartarugato'), (1700, 'Lenti Late Sunrise, calde e trasparenti'), (3300, 'L\'asta entra sui perni'), (5500, 'Dentro, il nome si ripete fino a sparire')]),
    'occhiale-nero': ('#d9a441', [(0, 'La montatura, nera'), (1800, 'Entrano le lenti'), (3600, 'La sfumatura scende dall\'alto')]),
    'occhiale-verde': ('#c9d0b0', [(0, 'La montatura, tartarugata'), (1800, 'Entrano le lenti'), (3600, 'Il verde sfuma verso il basso')]),
}

# coppie di Abbinare. A e B sono le scritte che stanno sulla meta' a e sulla meta' b:
# nei colori e nei materiali ogni nome sta sulla meta' dell'altro, nelle forme sulla propria.
COPPIE = [
 dict(f='colori', frase='Erika non cerca il colore giusto: cerca quello che gli sta accanto.', img='conchiglia', alt='Custodia a conchiglia, metà su caramello e metà su azzurro', o=56, a='#ad6a32', b='#a0bdd8', ta='#fff6ea', tb='#2b1608', dida='Vestella, custodia conchiglia', A=('Azzurro', '#dcebf7'), B=('Caramello', '#8a4a14')),
 dict(f='colori', frase='Uno accende l\'altro.', img='look/primo-11', alt='Look 11 di Fil Rouge: top bianco con scollo blu e pantaloni blu elettrico', o=88, piede=1, a='#1700fe', b='#ffffff', ta='#ffffff', tb='#1700fe', dida='Fil Rouge, look 11', A=('Bianco', '#ffffff'), B=('Blu', '#1700fe')),
 dict(f='forme', frase='Vale per le forme.', img='portaborraccia', alt='Porta borraccia blu cobalto fatto di cerchi avvolti attorno a un cilindro', o=64, a='#bd95b4', b='#e2a73b', ta='#2b0e33', tb='#2b0e33', dida='Water Mover, porta borraccia', A=('Cerchio', 'cerchio'), B=('Cilindro', 'cilindro')),
 dict(f='forme', frase='Lo spigolo segue il fianco.', img='look/primo-9', alt='Look 9 di Fil Rouge: maglietta e gonna nere a triangoli, con una fascia gialla', o=88, piede=1, a='#eace53', b='#131113', ta='#131113', tb='#eace53', dida='Fil Rouge, look 9', A=('Triangolo', 'triangolo'), B=('Curva', 'curva')),
 dict(f='materiali', frase='E per i materiali.', img='alga-fronte', alt='Sneaker vista di fronte: tomaia in denim scuro e suola in schiuma di alghe', o=60, a='#16202c', b='#b7b184', ma='denim', mb='alga', ta='#f7f6f1', tb='#191a0c', dida='Manenti, scarpa con materiali innovativi', A=('Alga', ('alga', 360, 520, '#16202c')), B=('Denim', ('denim', 560, 460, '#e2a73b'))),
 dict(f='materiali', frase='Il filo tiene insieme la stoffa.', img='look/primo-15', alt='Look 15 di Fil Rouge: tuta grigia in due pezzi, con maniche e vita fatte di fili rossi', o=88, piede=1, a='#7c7a7a', b='#7a1512', ma='panno', mb='filo', ta='#ffffff', tb='#ffffff', dida='Fil Rouge, look 15', A=('Filo', ('filo', 300, 268, '#f4e3c8')), B=('Stoffa', ('panno', 420, 420, '#8f0d12')))]