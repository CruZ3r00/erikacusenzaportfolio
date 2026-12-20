# Fingerprints

Every site you build with **scroll-craft** gets one row here, appended after it
ships. The registry exists so your next build can prove it is a different page
rather than a re-skin of one you already made.

This file is **yours**. It starts empty on purpose: the gate is about not
repeating *yourself*, so it has nothing to say until you have built something.

The rules and the gate live in the skill's
`references/uniqueness.md`. Short version:

**A new build must differ from EVERY row below on at least 4 of the 6
dimensions.** Four against each row individually, not four on average across the
table. If a planned build fails, change the plan. Never edit a row to make room
for it.

The six dimensions are: **grammar**, **nav treatment**, **hero device**,
**act-sequence shape**, **close pattern**, **signature move**.

Dimension 6 is free, because a signature move is unique by definition. So the
gate really asks for three more out of the remaining five, and a build that
changes only grammar and world will fail it.

---

## The registry

| Build | Grammar | Nav treatment | Hero device | Act-sequence shape | Close pattern | Signature move | World | Port |
|---|---|---|---|---|---|---|---|---|
| erika-cusenza | Sfilata (nuova: l'unità è l'uscita) | Campionario: 8 campioni di stoffa a due colori appuntati al bordo destro, in alto su telefono | Copertina di rivista a 5 piani, modella ritagliata davanti al nome | pin 1.4, pin 2.5, flow 1.9, scena 3D 7.6, flow 0.9, pin 1.25: 6 atti, 15.5vh | Tutte le figure rientrano in fila sui teli colorati, contatto e crediti sotto | La tavola che cade: una tavola reale ruota e diventa passerella, le figure restano in piedi | Collage delle tavole di Erika, campiture piene a coppie, nessuna immagine generata | 4500 |
| erika-cusenza (v2, stesso sito) | Sfilata, un progetto per pagina | Campionario: 9 campioni in home, 7 nelle pagine sfilata | Copertina a 5 piani con presentazione ed etichetta cucita | home: pin 1.4, pin 4.8, flow 1.9, carosello a tempo 1, pin 1.25; pagina sfilata: flow 1, pin 5.6 | Cartellino dei contatti davanti alle uscite in fila, poi footer | Tre tavole si compongono, cadono a domino e diventano passerella; i disegni a matita prendono colore camminando | Collage delle tavole di Erika, scritte disegnate in proprio e titoli ricalcati | 4500 |
| erika-cusenza (v4, stesso sito) | Sfilata per i capi, Officina per gli accessori | Invariato | Invariata | pagina accessorio: flow 1, pin 6.3; home: due fasce intere prima del carosello | Invariato | L'accessorio si costruisce a tempo: un foglio di pelle si piega in ballerina, un grappolo d'uva si avvolge sulla borraccia | Pezzi ritagliati dalle tavole tecniche e di progetto | 4500 |

---

## What is taken

Add a bullet here whenever a build claims something a later build should avoid
reusing: a grammar, a nav treatment, a close pattern, a signature move, an
act-count-and-length band. The shared columns are what the next build inherits
as a constraint, so writing them down is the whole point.

- **erika-cusenza**: grammatica Sfilata, navigazione a campionario, finale di gruppo con tutte le figure, tavola che cade e diventa pavimento, coppie di colori che si chiudono al centro, 6 atti a 15.5vh.
- **erika-cusenza v2**: coppie a scatto che si completano da sole, scritte fatte della cosa che nominano (colore, forma, stoffa cucita), copertine impilate che si ribaltano in avanti, tavole a domino, figure da matita a colore.
- **erika-cusenza v4**: officina, cioè palco a colore pieno accanto alla scheda tecnica, con i passi segnati da un punto di filo; pelle che si piega attorno alla soletta; dischi in fila che si avvolgono in 3D.

---

## Appending a row

After shipping, add one line to the table and one bullet to **What is taken** if
the build claimed something new. Fill every column. Say what the build shares
with existing rows.

Rows are append-only. A build that has been superseded stays in the table,
because the space it occupies is still occupied.

---

## Worked example

The skill's author kept a registry of twelve builds across eight page grammars.
If you want to see what a filled-in table looks like, and which shapes tend to
collide, read `EXAMPLES.md` in the scroll-craft repository. Treat it as
illustration only: those rows are somebody else's builds and they do **not**
constrain yours.
