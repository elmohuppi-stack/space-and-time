# Zeitreise durch das Universum – Konzept und Technik

Stand: 12.12.2026 · Status: Konzept, noch kein Code · Grundlage: `time.md` · Schwesterdokument: `konzept-raum.md` (dort stehen Achsenmathematik, `LogAxis`, `ZoomController`, Datenmodell-Grundlagen – hier wird nur drauf aufgebaut)

## 1. Idee in einem Satz

Die Geschichte des Universums als **eine** logarithmische Zeitachse von 10⁻⁴³ Sekunden bis 10¹⁰⁰ Jahre, in der jede Karte ihren Belegstatus und ihr Zukunftsmodell dabeihat.

**Was die App nicht ist:** keine kosmologische Simulation (time.md:233 sagt das selbst – daran halte ich mich), keine Bildergalerie mit Zeitleiste, keine Chronik der Menschheitsgeschichte. Der Unterschied zur Raum-App ist nicht die Technik, sondern die Erzählform: dort bewegt man sich durch Größen, hier durch eine **Geschichte mit einem Anfang, einem Gipfel und einem offenen Ausgang**.

## 2. Die Achse – die Zahlen, die alles bestimmen

Alle Werte hier sind nachgerechnet, nicht geschätzt:

| Größe | Wert | Bedeutung für die App |
|---|---|---|
| Planck-Zeit | 10⁻⁴³ s = 3,169·10⁻⁵¹ Jahre → log₁₀ = **−50,50** | Achsenanfang (nach unten geklemmt) |
| Endpunkt | 10¹⁰⁰ Jahre → log₁₀ = **+100** | Achsenende |
| **Gesamtspanne** | **150,5 Dekaden** | die eine Zahl, die die App definiert |
| Heute | 13,8·10⁹ J. → log₁₀ = **10,14** | liegt bei **40,3 %** der Strecke |
| Vergangenheit : Zukunft | 60,6 : 89,9 Dekaden | **fast 60 % der Reise liegen noch vor uns** |
| Fahrzeit | 1 Dekade pro Sekunde → **150 s = 2,5 Minuten** | das Zeitmaß der App |

Daraus folgen drei Entscheidungen, die den Rest der App bestimmen:

1. **Die Geschwindigkeitswahl aus `time.md:215` („1× / 1 Mio.× / 1 Mrd.× / 1 Bio.×") fliegt raus.** Ein fester Multiplikator pro Sekunde ist über 150 Potenzen unbenutzbar: bei 10⁶× braucht die ferne Zukunft Ewigkeiten, bei 10¹²× ist die Frühzeit unbefahrbar. Richtig ist **„Sekunden pro Dekade"** – eine einzige Einstellung, die überall gleich schnell wirkt. Nebenprodukt: die komplette Geschichte des Universums passt in exakt 2,5 Minuten, und das ist zugleich Timing der geführten Tour und das teilbare Video, das sich Leute selbst bauen.
2. **t = 0 ist auf einer Log-Achse unerreichbar** (log → −∞). Die Achse endet bei der Planck-Zeit, und die erste Karte sagt offen: *Der Urknall ist kein Zeitpunkt auf dieser Achse, sondern ihre Grenze.* Das ist exakt der Geist von `time.md:37` („Grenze unserer heutigen Physik") – hier wird er zur Geometrie statt zur Fußnote.
3. **Die Nähe der Zukunft wird zerstört.** Bei 100 px pro Dekade liegen „+1 Million Jahre" und „+5 Milliarden Jahre" **13 Pixel** auseinander, die gesamte Schriftgeschichte sind 0,00002 px. Auf einer *linearen* Achse von 1200 px über 13,8 Mrd. Jahre ist 1 px = 11,5 Mio. Jahre – dort wären es 0,0004 px. **Beide Skalen verstecken den Menschen, nur auf verschiedene Weise.** Genau daraus macht §3 ein Feature.

## 3. Vier Achsenprobleme und ihre Antworten

| Problem | Antwort in der App |
|---|---|
| 150 Dekaden passen auf keinen Bildschirm | **Drei Stufen statt Endlosscroll:** Ära (6 Abschnitte aus `time.md:22`) → Dekade → Ereignis. Die Ära-Ebene ist ein Streifen aus sechs ungleich breiten Karten; der freie Zoom beginnt erst innerhalb einer Ära. |
| Log skaliert die Nahe Zukunft und die Menschheitsgeschichte weg | **Achsen-Umschalter `log ↔ linear`** als eigenes Feature. Ein Knopfdruck, und die letzten 13 Mrd. Jahre quellen auf, während die Menschheit zu einem Strich verkommt. Das ist der Moment, in dem Nutzer *Skalenverständnis* lernen – und es ist billiger zu bauen als jede 3D-Szene. Dritte Ansicht als Kontrast: **Sagans Kosmischer Kalender** (13,8 Mrd. J. = 1 Jahr, Menschheit = letzte Sekunden) – dieselbe Information in linearer Form, kein Zoom nötig. |
| `time.md` mischt zwei Bezugsrahmen („seit Urknall" und „+X Jahre") in einer Spalte → bei „heute" entsteht ein Bruch | Intern **nur** `t` seit Urknall. Display-Umschalter „seit Urknall / vor heute"; der Nutzer liest „vor 4,54 Mrd. Jahren", die Datenbank kennt 9,26. |
| Die ferne Zukunft ist modellabhängig, nicht beobachtbar | **Szenario-Schalter** (§6) – das ist gleichzeitig die wissenschaftliche Redlichkeit aus `time.md:29` und das Feature, das es so noch nicht gibt. |

## 4. Technik: three.js wird hier ausdrücklich *nicht* gesetzt

`time.md:299` empfiehlt Three.js für beide Apps. Für die Zeit-App ist das die falsche Werkzeuggröße: Es gibt **nichts im Raum zu drehen.** Die Visualisierung besteht aus einer Achse (1D), zwei Kurven, Farbe und Punktdichte.

Gemessen auf diesem Rechner (rolldown v1.4.0, `--minify`, gzip, three 0.187.0): three-Kern mit Renderer/Points/ShaderMaterial = **128 kB gzip**, inklusive Bloom-Kette **134 kB**; `ogl` mit Renderer/Program/Mesh/Triangle = **12,6 kB gzip**. Für eine App, deren Kernfarbe ein CSS-Gradient sein kann, ist das kein Bagatellunterschied.

### Entscheidung

| Ebene | Wahl | Warum |
|---|---|---|
| Zeitachse, Ticks, Meilenstein-Marken, Karten, Quellen | **HTML + SVG** | float64-Rechnung im eigenen Code, gestochen scharfe Beschriftung, DOM = barrierefrei, indexierbar, übersetzbar. 150 Dekaden sind ~300 SVG-Knoten – ein Witz für den Renderer. |
| Farbverlauf des Himmels (T(t)) | **CSS-Gradient** mit per JS gesetzten Farbstops | Die stärkste Wirkung pro Zeile Code. Kein Shader, keine Library, kein Precision-Thema. |
| Kurven T(t), ρ\*(t), a(t) | **SVG-Pfade**, optional `d3-scale` 4.0.3 (`scaleLog`) | Ticks und Inversion muss niemand selbst schreiben. |
| Sternenfeld / Lichtdichte | **Canvas2D**, 2–4k Punkte | Bei 60 fps problemlos; mit der Zeit wird das Feld ausgedünnt, es wachsen also keine Anforderungen. |
| Vollbild-Shader *nur wenn* nötig | **ogl** (12,6 kB gzip) oder ~120 Zeilen rohes WebGL2 | Falls Körnung, Nebelstrukturen oder >20k Punkte gewünscht sind. |
| three.js | **nein** | 134 kB gzip für eine App ohne Raum. |

**Regel für den Grenzfall:** Wenn die Zeit-App später echtes 3D will (Galaxienflug, Kollision von Milchstraße und Andromeda), dann **importiert sie den WebGL-Layer der Raum-App nachrüstbar dazu** – nicht umgekehrt wird die Zeit-App zur 3D-App umgebaut. Und: Der gemeinsame Teil (`LogAxis`, `ZoomController`, `format`, `validate.mjs`, Quellen-Schema) ist derselbe wie in `konzept-raum.md` §9 – nur mit anderer Achsenspanne (−50,5 … +100 statt −34,8 … +26,9).

## 5. Datenmodell

Ein Ereignis ist ein Punkt auf der Achse, kein Absatz in einer Datei:

```json
{
  "id": "erste-galaxien",
  "title": { "de": "Die ersten Galaxien" },
  "t": { "log10yr": 8.5, "from": 8.3, "to": 8.7 },
  "era": "struktur",
  "kind": "Vergangenheit",
  "evidence": "gemessen",
  "z": "abgeleitet",
  "objects": ["milchstrasse", "wasserstoff"],
  "requires": { "fate": ["waermetod", "big-rip"], "protonDecay": null },
  "text": { "de": "…", "simple": { "de": "… kurz und ohne Fachwörter …" } },
  "media": [{ "kind": "visual", "src": "procedural:starfield", "label": "Modell, keine Aufnahme" }],
  "sources": ["maimon-2025-z14", "brammer-2025-cliff"],
  "status": "draft"
}
```

Vier Punkte, die sich technisch bereits bezahlt gemacht haben:

- **`t` ist eine Log-Angabe mit Spanne.** `from`/`to` in denselben Einheiten wie der Hauptwert: „100–200 Mio. Jahre" wird zu `8.0 … 8.3`, nicht zu einem String, mit dem niemand rechnen kann. Analog zu `history-explorer`'s `yearRange` mit `fuzzy`-Flag – hier ist *alles* fuzzy.
- **`evidence` braucht für dieses Fach fünf Stufen:** `gemessen` (CMB-Temperatur), `abgeleitet` (Alter aus Planck-Daten), `modellhaft` (erste Sterne, Simulation), `extrapoliert` (Sternenära endet bei 10¹⁴ J.), `spekulativ` (Protonenzerfall, Vakuumzerfall). Ohne dieses Feld wird die Unterscheidung aus `time.md:29` zur Absichtserklärung; mit ihr kann der Validator sie erzwingen – und die UI kann aus `spekulativ` automatisch eine andere Kartenform machen (gestrichelte Achse, „Szenario"-Binde).
- **`z` wird abgeleitet, nicht getippt.** Für t < heute gilt im flachen ΛCDM die geschlossene Form
  `t(z) = 2/(3·H₀·√ΩΛ) · asinh( √(ΩΛ/Ωm) · (1+z)^(−3/2) )`;
  nachgerechnet: z = 14,32 → 2,9·10⁸ J. ✓ (passt zu den ~300 Mio. J. von JADES-GS-z14-0), z = 0 → 1,38·10¹⁰ J. ✓. **Achtung:** für z ≳ 1000 fehlt der Strahlungsanteil, die Formel irrt dann deutlich. Also `Ωr ≈ 9,2·10⁻⁵` in `H(a) = H₀·√(Ωr·a⁻⁴ + Ωm·a⁻³ + ΩΛ)` aufnehmen und numerisch integrieren (~15 Zeilen, Simpson reicht), getestet gegen drei Anker: z = 1090 → 3,77·10⁵ J., z = 14,32 → ~2,9·10⁸ J., z = 0 → 1,38·10¹⁰ J. Ein Modul statt 40 von Hand gepflegter Redshifts.
- **Turm-Potenzen können nicht als Zahl leben** (gemessen: `Number.MAX_VALUE` = 1,798·10³⁰⁸, und `10**(10**56)` ergibt `Infinity`; die Fernzukunftsliteratur arbeitet aber genau mit solchen Werten wie 10^(10^(10⁵⁶))). Datenmodell deshalb: `log10yr` (number, Sortierung) **plus** `display` (String, z. B. `10^10^56`), und für Werte jenseits von 10³⁰⁸ ein `tower`-Typ ohne Zahl. Niemals der Wert selbst.

### Zahlformatierung: `Intl` reicht nachweislich nicht

Getestet in Node 22 (derselbe Stand wie im Browser):

| Eingabe | `notation:'compact'`, `de` | Ergebnis |
|---|---|---|
| 1·10¹⁰ | „10 Mrd." | ✓ korrekt, deutsche Langskala |
| 1·10³⁴ | „10.000.000.000.000 Bio." | ✗ Suffix gesättigt, Mantissa unsinnig |
| 1·10¹⁰⁰ | 31-stellige Ziffernfolge + „ Bio." | ✗ unlesbar |
| `notation:'scientific'` | „1E100" | ✗ kein deutsches Format, kein <sup> |

→ Eigener Formatter in `src/core/format.ts`: Exponent → erst SI-Präfixe (yocto…yotta), dann Langskala-Tabelle bis 10³³ (Milliarde 10⁹, Billion 10¹², Billiarde 10¹⁵, Trillion 10¹⁸, Trilliarde 10²¹, Quadrillion 10²⁴), ab 10³⁶ nur noch `10ⁿ` als Hochsatz. **Die Langskala ist der Grund, warum `time.md` „+100 Billionen Jahre" = 10¹⁴ schreibt und das für eine englische Übersetzung falsch wäre** (100 billion = 10¹¹). Deshalb gilt im ganzen Projekt: **Potenz speichern, Wort generieren.** Aus 1·10¹⁰⁰ wird der Exponent 100 gespeichert – das Wort kommt aus der Locale.

## 6. Die Zukunft ist kein Verlauf, sondern ein Ast

`time.md` listet die ferne Zukunft als Kette von Ereignissen – dabei ist sie **modellabhängig**, wie die Datei selbst anmerkt (`time.md:33`, `time.md:57`). Das gehört nicht in einen Disclaimer, sondern in die Navigation:

**Ein Segment-Schalter „Zukunftsmodell"** oberhalb der Achse. Er filtert Ereignisse über `requires` und **reskaliert das Achsenende**:

| Szenario | Bedingung | was auf der Achse passiert |
|---|---|---|
| **Wärmetod** (Λ kalt und stabil) | Standard-ΛCDM, ΩΛ > 0 const. | volle Strecke bis 10¹⁰⁰ J.: Sternenära endet ~10¹⁴, Schwarze-Löcher-Ära bis ~10¹⁰⁰ (2,1·10⁶⁷ J · (M/M☉)³ → 10⁹⁹ J. für 4·10¹⁰ M☉), dann Dunkle Ära |
| **Proton stabil** | τ_p > 2,4·10³⁴ J. (Super-K, *gemessene Untergrenze*) | der Abschnitt „Materie löst sich auf" entfällt; es bleiben Weiße Zwerge, Neutronensterne, Schwarze Löcher – die Degenerationsära endet ganz anders |
| **Big Rip** | Phantom-Energie w < −1 | die Achse bekommt ein **Ende**: Strukturen werden von groß nach klein zerrissen, zuletzt Atomkerne. Die App könnte diesen Rand als „Wand" zeigen |
| **Big Crunch** | ΩΛ negativ werdend | die Zeitachse knickt um und läuft zurück – die Visualisierung der Symmetrie wäre das eindrucksvollste Bild der ganzen App |
| **Vakuumzerfall** | falsches Vacuum | **nicht auf der Achse platzierbar** („jederzeit, auch übermorgen") → eigene Annotation-Karte, kein Meilenstein |

Das ist wissenschaftlich redlich, didaktisch stark (Protonenzerfall wird als das sichtbar, was er ist: eine **offene Frage**, keine Tatsache) und es ist der Punkt, an dem sich die App von allem vorhandenen abgrenzt. **Wichtig für die Umsetzung:** die Extremwerte jenseits 10⁴⁰ J. stammen aus Modellketten (Adams/Laughlin, Adams/Frebel/Haugan/Finazzi) und müssen vor Veröffentlichung einzeln am Original belegt werden – im Datensatz so lange `evidence: "spekulativ"` plus `status: "draft"`.

## 7. Was der Besucher sieht: drei Kurven statt 20 Bilder

Für die ferne Zukunft existieren keine Fotografien und keine Illustrationen, die jemand lizenzfrei bekäme. Also wird **alles aus drei Funktionen von t gezeichnet** – dasselbe Prinzip wie der Vollbild-Shader in `konzept-raum.md` §8, hier mit physischem Träger:

1. **Temperatur T(t)** → Hintergrundfarbe über eine Blackbody-Rampe. Anker: 10¹⁵ K (10⁻¹² s), 10¹⁰ K (1 s), 10⁹ K (180 s), 9.300 K (5·10⁴ J., Materie-Strahlung-Gleichheit), 3.000 K (3,77·10⁵ J., Rekombination), 2,725 K (heute). Danach exakt `T = 2,725 K · (1+z)`. **Rechenwarnung:** die oft zitierte Näherung T ∝ t^(−1/2) irrt in der Strahlungsära um Faktor 2–3, weil sich die Zahl der effektiven Freiheitsgrade (g\*) mehrmals ändert – deshalb Anker + Interpolation, keine Formel für alles.
2. **Lichtdichte ρ\*(t)** → Anzahl und Helligkeit der Sterne im Bild, und damit die Bloom-/Glow-Stärke. Gipfel der Sternentstehung bei **z ≈ 2 → 3,3 Mrd. Jahre nach Urknall** (log₁₀ t = 9,5), danach exponentieller Auslauf bis ~10¹⁴ J. Die App wird also **mitten in der Reise am hellsten und stirbt dann ins Schwarze** – ein Bogen, der sich aus Daten ergibt, nicht aus Art Direction.
3. **Dominante Objektklasse** → was gezeichnet wird: gleichförmiges Plasma → Klumpen → Filamente → Scheiben und Spiralarme → einsame Weiße Zwerge → Schwarze Löcher → nichts.

**Grenze ehrlich zeigen:** ab ~10⁴⁰ J. ist der CMB weiter abgekühlt als die de-Sitter-Temperatur des Vakuums (~10⁻³⁰ K) – es gibt dann kein „Hintergrundlicht" mehr, nur noch Hawking-Strahlung T ∝ 1/M, dann nichts. Diese Kante im UI sichtbar zu machen ist besser als ein Kunstnebel, der Licht vorgaukelt, wo keins mehr ist.

Optionale vierte Kurve: **Entropie S(t)** – heute zu ~99 % in supermassereichen Schwarzen Löchern steckend, nicht in Strahlung. Das ist die stärkste Zahl der ganzen App („Ordnung ist eine lokale Episode"), aber die Größenordnungen (10⁸⁸…10¹⁰⁴ k_B) brauchen vor der Nutzung eine eigene Quellenprüfung.

## 8. Die vier Momente, die hängen bleiben

1. **2,5 Minuten für 150,5 Dekaden.** Eine Taste „Einmal alles", die Tour im gemessenen Takt von einer Dekade pro Sekunde. Das ist der Kern, den Leute teilen – und die einzige Zeitskala, bei der „das ganze Universum" ein Erlebnis statt einer Zahl ist.
2. **„40 % liegen hinter uns, 60 % vor uns."** Direkt aus der Achse ablesbar (10,14 von −50,5 bis 100). Der Merksatz der App.
3. **Der Szenario-Umschalter.** Die Zukunft biegt sichtbar ab – aus einer Liste von Prognosen wird eine Entscheidung, die man treffen kann.
4. **log ↔ linear.** Ein Knopf, und die Menschheit ist entweder ein Strich oder eine Armlänge. Wer das einmal gesehen hat, versteht Skalen für immer. (Und ja: Das ist *dasselbe* Drama wie die Maßstabs-Achse der Raum-App, hier nur mit der Zeit als Variable.)

Dazu aus `time.md:164` die Objekt-Linsen: Sonne, Erde, Mond, Milchstraße, Proton als **eigene Spur auf derselben Achse**. Technisch ist das kein zweites System, sondern ein Filter: `events.filter(e => e.objects.includes("erde"))`. Damit wird auch `time.md:275` (Größe × Zeit) ein Daten-Join zwischen den beiden Apps – nicht eine dritte Anwendung.

## 9. Ereignistabelle nach Faktencheck

`time.md:35` ist inhaltlich brauchbar, braucht aber Korrekturen – und vor allem Log-Werte mit Evidenzstufe. **Alle log₁₀(t/Jahre) sind nachgerechnet**, und „seit Urknall" gilt jetzt auch für die Zukunft (kein gemischtes „+X Jahre"):

| log₁₀ t | Ereignis | Evidenz | Korrektur / Hinweis zu `time.md` |
|---|---|---|---|
| −50,50 | Planck-Ära, Grenze der Physik | theoretisch | ✓ Zeile 37; t = 0 ist nicht darstellbar |
| −43,5 … −39,5 | mögliche Inflation | spekulativ | ✓ Zeile 38, aber als Hypothese kennzeichnen |
| −19,5 | elektroschwacher Übergang (10⁻¹² s) | modellhaft | fehlt – gute Karte (Masse entsteht) |
| −13,5 | Hadronenbildung (10⁻⁶ s) | modellhaft | ✓ „Erste Sekunden" |
| −0,50 | Neutrino-Entkopplung, T ≈ 10¹⁰ K (1 s) | abgeleitet | fehlt |
| −5,24 | **Big-Bang-Nukleosynthese** (3–20 min) | **gemessen** | ✓ Zeile 40 – die vorhergesagten Häufigkeiten von H/He/Li stimmen: der stärkste Beleg der Urknalltheorie |
| 4,70 | Materie-Strahlung-Gleichheit (5·10⁴ J., z ≈ 3400) | abgeleitet | fehlt, strukturell wichtig |
| 5,58 | Rekombination, Universum durchsichtig (3,77·10⁵ J., z = 1090) | **gemessen** | ✓ Zeile 41 (Planck, ±0,1 %) |
| 8,30 | erste Sterne (Population III) | **modellhaft** | ✓ Zeile 42, aber **nie direkt beobachtet** → Stufe ändern |
| 8,48 | erste Galaxien (≈ 3·10⁸ J.) | gemessen | ⚠ `time.md:43` sagt 400–500 Mio.: JADES-GS-z14-0, z = 14,32, ≈ 300 Mio. J. = 2 % des Alters |
| 8,70 | Reionierung weitgehend abgeschlossen | gemessen | fehlt; Beginn möglicherweise schon z ≈ 16 (2,5·10⁸ J.) |
| **9,52** | **Gipfel der Sternentstehung (z ≈ 2)** | gemessen | **fehlt völlig** – der hellste Moment der App |
| 9,965 | Entstehung der Sonne | gemessen (Meteoriten) | ✓ 9,23 Mrd. J. |
| 9,967 | Entstehung der Erde | gemessen | ✓ – auf der Log-Achse **von der Sonne nicht zu trennen** (0,002 Dekaden) |
| 9,99 … 10,01 | erstes Leben | umstritten | ⚠ `time.md:47` nennt 9,8 Mrd.; **gesichert** erst 10,3 (Stromatolithen, 3,5 Mrd. J.), spekulativ bis 9,3 |
| 10,12 | kambrische Explosion (541 Mio. J. her) | gemessen | fehlt, für die Erd-Linse nötig |
| 10,140 | **heute** (13,8 Mrd. J.) | gemessen | ✓ Zeile 48 |
| 10,16 … 10,17 | CO₂-Knappheit, Ozeanverlust (+0,6 … +1 Mrd. J.) | modellhaft | ✓ Zeile 49, als Spanne |
| 10,283 | Rote-Riese-Phase beginnt (+5,4 Mrd. J.) | modellhaft | ✓ Zeile 50 |
| 10,338 | planetarischer Nebel, **Weißer Zwerg** (+7,5 … +8 Mrd. J.) | modellhaft | ⚠ `time.md:51` sagt +10 Mrd. – gängige Rechnung: ~+8 |
| 14 | gewöhnliche Sternentstehung endet | extrapoliert | ✓ Zeile 52; `time.md:223` „+100 Billionen Jahre" = 10¹⁴ ✓ (deutsche Langskala) |
| 34 … 36 | Protonenzerfall, **falls** er existiert | spekulativ | ⚠ `time.md:53` nennt 10³⁴–10⁴⁰: gemessen ist nur die **Untergrenze τ > 2,4·10³⁴ J.** (Super-K); GUT-Modelle sagen 10³¹–10³⁶ J. |
| 40 … 100 | Ära der Schwarzen Löcher | spekulativ | ✓ Zeile 54; Verdampfung 10⁶⁷ J. (Sternmasse) bis ~10⁹⁹ J. (4·10¹⁰ M☉) |
| > 100 | Dunkle Ära, Wärmetod | spekulativ | ✓ Zeile 55; ab hier keine platzierbaren Ereignisse mehr, nur Kurven |

**Die Zahl, die das Design erklärt:** die ganze Geschichte unseres Sonnensystems von „+600 Mio. J." bis „Weißer Zwerg" spannt **0,18 Dekaden** – 18 px bei 100 px/Dekade. Von heute bis 10¹⁰⁰ J. sind es **89,9**. Diese beiden Zahlen nebeneinander zu legen ist die gesamte Didaktik der App: Daher die Ära-Stufe, der Dekaden-Zähler und der log↔linear-Umschalter – nicht mehr, nicht weniger.

## 10. Navigationsmodell und UI

Drei Stufen statt eines endlosen Scrollbands (die drei gestapelten Ebenen aus `time.md:269` funktionieren auf dem Handy nicht):

```
Ebene 1  ÄRA       6 Karten, breitenproportional zur Dekadenzahl:
                   Geburt · Struktur · Sterne · Heimat · Ende · Dunkelheit
Ebene 2  DEKADE    die Achse: Ticks bei 10^n, Meilensteine als Marken,
                   Hintergrundfarbe = T(t), Füllung = Lichtdichte ρ*(t)
Ebene 3  EREIGNIS  Karte: Titel, Text (+ simple), Spanne, z, Evidenzband,
                   Quellen, Links zu den Objekt-Linsen
```

- **Desktop:** Achse horizontal, Karte als rechtes Panel, Visualisierung als durchgehender Hintergrund.
- **Mobil:** Visualisierung vollflächig, Achse als schmaler Streifen **unten** (Daumenzone), Text als Bottomsheet, das die Achse verdrängt – nie drei Ebenen gleichzeitig.
- Fortschritt immer sichtbar: **„Dekade 61 von 150 · t = 10¹⁰·¹⁴ J · z = 0 · T = 2,7 K"** – dieser Ticker macht aus einer Zeitleiste eine Reise.
- Deep-Links `?t=10.14`, `?t=8.48&szenario=waermetod` (teilbar, indexierbar).

## 11. Meilensteine

| | Inhalt | Aufwand | Abnahme |
|---|---|---|---|
| **Z0** | LogAxis mit Spanne −50,5 … 100 + SVG-Achse + CSS-Gradient + die 8 Stationen aus `time.md:301`; **kein three.js, kein WebGL** | 1 Abend | Die 2,5-Minuten-Tour existiert und läuft mit 60 fps. Beweis, dass die App ohne 3D trägt. |
| **Z1** | `cosmology.ts` (t ↔ z, T(t), ρ\*(t)), ~40 Events als JSON, `schema/`, `validate.mjs`, Formatter (Langskala, 10ⁿ, Turm-Potenzen) | 2 Abende | Friedmann-Anker bestanden; 1·10¹⁰⁰ erscheint als 10¹⁰⁰, `10^10^56` als String statt `Infinity`. |
| **Z2** | Szenario-Schalter mit `requires`-Filter und reskalierter Achse | 1–2 Abende | Im Pfad „Proton stabil" verschwinden sichtbar alle 10³⁴…10³⁶-Karten. |
| **Z3** | Canvas2D-Sternenfeld nach ρ\*(t), log↔linear-Umschalter, Kosmischer Kalender als Drittansicht | 2 Abende | Der Linear-Umschalter zündet ohne Erklärungstext. |
| **Z4** | Objekt-Linsen (Erde, Sonne, Proton), Crossover zur Raum-App, PWA, DE/EN | danach | Dieselbe Objekt-ID trägt `diameter_m` **und** `logSpanT`. |

## 12. Zugänglichkeit

Zeitleiste als **semantische Liste** (`<ol>` der Ereignisse, achsensynchron mitgescrollt): vorlesbar, indexierbar, ohne JavaScript benutzbar. Ticker `aria-live="off"`, Achse `role="slider"` mit `aria-valuetext="Dekade 61 von 150"`. Tastatur: `←/→` Dekaden, `Shift` für 0,1-Schritte, `l` log/linear, `s` Szenario, `1–6` Ärasprünge. `prefers-reduced-motion` → Tour nur schrittweise. Kontrast mitdenken: Die heiße Frühphase ist hellorange – Kartenfarben folgen automatisch aus T(t) inklusive Textumschlag.

## 13. Risiken

1. **Dürre der Zukunftshälfte.** Ab 10¹⁴ J. gibt es fast nur Modelle. Gegenmittel: Pflicht-`evidence` im Schema, Szenario-Navigation, und die Visualisierung trägt dort, wo der Text dünn ist.
2. **Quellenlage ist nicht zitierfähig.** Alle Links in `time.md` sind `images.openai.com/static-rsc-4/…`-Proxy-URLs aus einem ChatGPT-Export. Vor dem ersten Inhaltsschritt durch Originalbelege ersetzen (Planck, Super-Kamiokande, JWST-Paper, NASA/ESA) und `verified: false` lassen, bis nachgeprüft ist.
3. **Duplikatsgefahr.** *ChronoZoom* (seit 2010, Apache-2.0, UC Berkeley / Microsoft Research / Moscow State, HTML5-Neufassung 2012, visualisiert „Big Bang to present" aus dem Big-History-Umfeld) deckt die Vergangenheit schon ab. Abgrenzung = **Zukunftshälfte + Szenarien + prozedurale Visualisierung + Raum-Zeit-Join**.
4. **Mobile-Scroll gegen den Browser.** Ein eigenes Drag-Modell braucht `touchmove` mit `passive: false`; sonst überlagert iOS-Rubber-Banding die Trägheit und die Achse fühlt sich glibbrig an.
5. **Verführung zu 3D.** Ein Galaxienflug ist schöner als eine Achse – und macht langsamer, schwerer und unbedienbar. Z0 ohne WebGL ist die Schutzimpfung dagegen.

## 14. Offene Entscheidungen

1. **Name.** `time.md:295` sagt „Timeline of Everything"; deutsch ist **150 Dekaden** der merkfähigste Kandidat, alternierend **Zeitalter** oder **Reise durch die Zeit**.
2. **Umfang der Vergangenheit:** nur Kosmologie, oder auch Erd- und Lebensgeschichte? Letzteres schneidet sich mit `history-explorer` – besser verlinken als duplizieren.
3. **Szenario-Zahl für v1:** Wärmetod + „Proton stabil" reichen; Big Rip und Big Crunch später.
4. **Kosmischer Kalender** als eigene Ansicht oder als einzelne Karte? (Kosten gering, Nutzen hoch.)
5. **Tour-Kommentar:** Textanimation, Sprachausgabe oder stumm?

## 15. Ein-Satz-Fazit

Die Zeit-App braucht **kein three.js**: Ihre Wucht kommt aus einer Log-Achse, zwei Kurven und dem Mut, die Zukunft als Modellast zu zeigen – und weil sie dieselbe `LogAxis` wie die Raum-App benutzt, ist sie nach M0 fast ein Geschenk statt ein zweites Projekt.
