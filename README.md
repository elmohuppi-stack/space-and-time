# Space & Time

**Zwei Web-Apps über die Dimensionen der Wirklichkeit: wie groß ist die Welt, und wie alt ist sie.**

> Stand: **M0 und Z0 laufen** – Achsenkern ohne WebGL · Konzepte: [konzept-raum.md](konzept-raum.md) · [konzept-zeit.md](konzept-zeit.md)

```bash
npm install
npm run dev        # öffnet index.html mit beiden Apps
npm test           # 63 Unit-Tests für Achsenmathematik, Formatierung, Kosmologie
npm run smoke      # 19 Prüfungen im echten Chrome inkl. Screenshots
npm run build      # rund 13 kB gzip für beide Apps zusammen
```

Nach `npm run dev` im Browser `http://localhost:5173/zeit.html?t=10.14` aufrufen – der Parameter springt zur Position auf der Achse (in der Raum-App entsprechend `?s=7.11` für die Erde).

| App | Frage | Strecke | Konzept |
|---|---|---|---|
| **Maßstab des Universums** | Wie groß ist die Welt? | 1,6·10⁻³⁵ m … 8,8·10²⁶ m → **62 Zehnerpotenzen** | [konzept-raum.md](konzept-raum.md) |
| **150 Dekaden** | Wie alt ist die Welt? | 10⁻⁴³ s … 10¹⁰⁰ Jahre → **150,5 Zehnerpotenzen** | [konzept-zeit.md](konzept-zeit.md) |

Die rohen Entwürfe, auf denen die Konzepte aufbauen, liegen bei: [space.md](space.md) und [time.md](time.md).

## Die gemeinsame Idee

Beide Apps haben dasselbe Problem: Der Bereich ist größer als jede Zahl, die man direkt darstellt. Gelöst wird es nicht durch Skalieren, sondern durch **Subtrahieren** – gespeichert wird ausschließlich `log10`, und die sichtbare Größe ist die Differenz zur Zoomstufe:

```
e = log10(Objekt) − log10(Zoom)      sichtbar = 10^e
```

Ein float32-Anker bei 10²⁷ m kann nichts unterhalb von ~1.900 Parsec trennen – auf absoluten Maßen ist ein Proton auf Universumsskala nicht klein, sondern nicht darstellbar. Mit Log-Koordinaten entfallen Tiefenpuffer-Problem, `near`/`far`-Zerreißen und Floating-Origin, und die Kamera bewegt sich gar nicht mehr: Der ganze Zoomzustand ist eine Zahl.

Daraus folgt: **ein Kern für beide Apps** (`LogAxis`, `ZoomController`, `format`, `validate.mjs`), nur mit anderer Achsenspanne. Nebeneffekte, die direkt aus den Zahlen fallen – bei einer Dekade pro Sekunde ist die ganze Geschichte des Universums in **2,5 Minuten** erzählt, und **40 % dieser Strecke liegen hinter uns, 60 % vor uns**.

## Technik: gemessen, nicht vermutet

Bundle-Größen mit rolldown v1.4.0 (`--minify`, gzip), three 0.187.0:

| Baustein | gzip | Konsequenz |
|---|---|---|
| three.js-Kern (Renderer, Points, ShaderMaterial …) | 128 kB | |
| + Bloom-Kette (`EffectComposer`, `UnrealBloomPass`, `OutputPass`) | 134 kB | Postprocessing kostet nur ~5 kB |
| `ogl` (Renderer, Program, Mesh) | **12,6 kB** | Ausstiegsoption, falls das Bundle zum Problem wird |
| three.js WebGPU-Build | 265 kB | bewusst nicht gewählt |

**Entscheidung:** Die **Raum-App** bekommt three.js (echte 3D-Hero-Objekte, Texturen, Bloom als physikalisches Rückgrat). Die **Zeit-App** bekommt **kein** three.js – dort steht nichts im Raum: HTML + SVG für die Achse, CSS-Gradient für den Himmel nach Temperatur T(t), Canvas2D fürs Sternenfeld.

## Was schon läuft (M0 und Z0)

Beide Achsen sind fahrbar, **ohne ein einziges WebGL-Pixel** – das war der Plan, und er hält:

| | Raum-App | Zeit-App |
|---|---|---|
| Achse | 61,7 Dekaden, 35 Objekte | 150,5 Dekaden, 27 Ereignisse |
| Darstellung | SVG-Lineal + Scheiben, deren Größe wirklich `10^(log − center)` ist | SVG-Lineal + Ereignismarken, Himmel als CSS-Gradient aus T(t) |
| Bedienung | Mausrad (Zoom zum Zeiger), Ziehen mit Trägheit, Pinch, Tastatur, Tour | dito, dazu linear-Umschalter und Szenario-Vorbereitung |
| Belegstatus | `gemessen · abgeleitet · modellhaft · theoretisch` | zusätzlich `extrapoliert · spekulativ`, plus Ära und Vergangenheit/Zukunft |

Der Browser-Test hat drei echte Fehler gefunden, die der Unit-Test nicht sah: `setPointerCapture` auf der Bühne schluckte jedes `click` auf Knöpfen und Links, die Drag-Rechnung setzte die Mitte bei jedem Frame fast zurück, und die erste Minute des Universums wurde schwarz statt weißblau gezeichnet, weil die Helligkeit nur an der Sternlicht-Dichte hing.

## Nächster Schritt

**M1 und Z1**: die WebGL-Ebene für die Raum-App (Punktfelder, Bloom, `bench.html` mit gemessener Framerate auf dem Handy) und für die Zeit-App das `cosmology`-Modul mit t ↔ z aus der Friedmann-Gleichung, ~40 Ereignisse als `content/*.json` mit `schema/` und `validate.mjs` nach dem Muster von `history-explorer`.

Offen bleibt die Entscheidung three.js gegen `ogl` – sie fällt anhand der Messung, nicht nach Gefühl.

## Verwandte Projekte

- **[lichtjahre](https://github.com/elmohuppi-stack/lichtjahre)** – Himmelskuppel mit echten Sternabständen. Hat noch keinen Code; wird später Verbraucher von `LogAxis`, sein geplantes Floating-Origin-Problem stellt sich dann nicht.
- **[history-explorer](https://github.com/elmohuppi-stack/history-explorer)** – Quelle des Datenmodell-Musters: `content/**/*.json` + `schema/*.schema.json` + `scripts/validate.mjs` mit ajv, plus `localizedString` und ein Belegstatus pro Aussage. Denselben Ansatz tragen beide Konzepte weiter.
- **[elmos-sky](https://github.com/elmohuppi-stack/elmos-sky)** – Multi-Page-Vite-Vorbild (`base: './'`, eine HTML-Seite pro Modus).

## Zwei offene Baustellen vor dem ersten Code

1. **Quellen** (Stand 13.12.2026 für die Daten in `src/data/` abgeglichen, nicht fachlich begutachtet). Alle Links in `space.md` und `time.md` sind `images.openai.com/static-rsc-4/…`-Proxy-URLs aus einem ChatGPT-Export: nicht zitierfähig und vermutlich temporär. Diese Rohentwürfe gelten nicht als Beleg. Maßgeblich ist [quellen.html](quellen.html), die in der App unter „Quellen“ erreichbar ist. Der Abgleich hat weitere Fehler gefunden und behoben: Laniakea (160 Mpc statt 480 Mpc), Virgo-Haufen (rund 3,5 Mpc statt 20 Mpc), beobachtbares Universum (93 Mrd. Lj ist der Durchmesser, nicht der Radius), Große Oxidation (vor 2,4–2,1 Mrd. Jahren, nicht 1,4), Ende der Reionisierung (rund 1 Mrd. Jahre statt 0,5), Ozeane (+1 bis +1,5 Mrd. Jahre) und die Andromeda-Kollision (nach Sawala u. a. 2025 nur noch etwa 50 % Wahrscheinlichkeit). Dazu mehrere Größen, bei denen Radius und Durchmesser vermischt waren, und Notizen, die auf `space.md` und `time.md` verwiesen. Neue Werte brauchen einen Eintrag in `quellen.html`.
2. **Lizenz.** Noch unentschieden. Das Muster aus `history-explorer` bietet sich an: Code MIT (`LICENSE`), Inhalte separat (`LICENSE-CONTENT.md`, z. B. CC BY-SA 4.0 – was auch zu den für `lichtjahre` geplanten HYG-Daten passt).

## In Science & Fun

Ausgeliefert werden die beiden Apps auf Science & Fun unter
[science.elmarhepp.de/apps/space-and-time/](https://science.elmarhepp.de/apps/space-and-time/).
Dort liegt nur der fertige Build, mit relativen Pfaden und ohne Zugriff auf fremde Server.
Aktualisieren:

```bash
npm run to-science   # Typen, Tests, Build, dann ../science-and-fun/apps/space-and-time/ komplett ersetzen
cd ../science-and-fun
git add apps/space-and-time && git commit -m "Raum & Zeit: … (space-and-time <commit>)"
git push && ./deploy.sh main elmarhepp
```

Das Repo `science-and-fun` muss dazu neben diesem liegen. Im Commit dort den Commit von hier nennen.
Die Links „← Science & Fun“ und „Datenschutz“ zeigen relativ auf `../../index.html` und `../../datenschutz.html`;
außerhalb von Science & Fun führen sie ins Leere.
