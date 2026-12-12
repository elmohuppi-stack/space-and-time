# Maßstab des Universums – Konzept und Technik

Stand: 12.12.2026 · Status: Konzept, noch kein Code · Grundlage: `space.md` · Schwesterdokument: `konzept-zeit.md`

## 1. Idee in einem Satz

Eine einzige logarithmische Achse von der Planck-Länge bis zum beobachtbaren Universum, auf der jedes Objekt ein Datensatz mit Wert, Belegstatus und Quelle ist.

**Was die App nicht ist:** kein 3D-Atlas mit Modell für jedes Objekt, keine Bildersammlung mit Zoom, keine Simulation. Der Wert liegt in einem einzigen Gefühl: *62 Zehnerpotenzen sind größer als jede Vorstellung, und man kann sie trotzdem abfahren.*

## 2. Das Kernproblem – und die Mathematik, die es löst

**Die Strecke.** `space.md` spannt 1,6·10⁻³⁵ m bis 8,8·10²⁶ m auf. Das sind **61,7 Dekaden**. Der Mensch (10⁰ m) liegt bei 56 % dieser Strecke, die Erde bei 65 %. (Alle Achsenzahlen in diesem Dokument sind nachgerechnet, nicht geraten.)

**Warum ein normaler 3D-Aufbau scheitert.** GPU-Positionen in three.js sind `float32`: 24 Bit Mantisse, relative Auflösung 2⁻²⁴ ≈ 5,96·10⁻⁸. Wer absolute Meter in einen Positionsbuffer schreibt, verliert alles unterhalb der Ankergröße mal dieser Schranke:

| Positionsananker | kleinster noch trennbarer Abstand | in verständlich |
|---|---|---|
| 10²⁷ m (Universum) | 5,96·10¹⁹ m | ≈ 1.900 Parsec |
| 10²¹ m (Galaxie) | 5,96·10¹³ m | ≈ 400 AE |
| 10¹³ m (Sonnensystem) | 5,96·10⁵ m | ≈ 600 km |
| 10⁷ m (Erde) | 0,6 m | – |

Auf Universumsmaßstab ist ein Proton also nicht „klein“, sondern **nicht darstellbar**. Dazu kämen Depth-Buffer-Precision, `near`/`far`-Zerreißprobe und ein Floating-Origin-Problem (in `lichtjahre/docs/konzept.md:92` als Kostenstelle erkannt).

**Die Lösung: Differenzen statt Quotienten.** Die App speichert *niemals* Längen, sondern `log10(L / 1 m)` – eine Zahl zwischen −35 und +27. Sichtbare Größe ist eine Differenz zweier kleiner Zahlen:

```ts
// src/core/LogAxis.ts – identisch für Raum- und Zeit-App
export const SPACE_MIN = Math.log10(1.616e-35);   // -34.79
export const SPACE_MAX = Math.log10(8.8e26);      // +26.94
export const span = (v: number) => (v - SPACE_MIN) / (SPACE_MAX - SPACE_MIN); // 0..1
```

```glsl
uniform float uZoom;                 // log10(betrachtete Groesse)
attribute float aLog;                // log10(Durchmesser in m), ein float32 reicht locker
varying float vAlpha;
void main() {
  float e = clamp(aLog - uZoom, -3.0, 3.0);              // NIE overflow, NIE precision-verlust
  float px = uBasePx * exp2(e * 3.32192809488736);       // 10^e
  vAlpha = smoothstep(1.5, 0.35, abs(aLog - uZoom));     // erscheint ~1/2 Dekade vorher
  gl_PointSize = px;
  gl_Position  = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
```

Das befreit die App von fast allem, was an Zoom-Apps normalerweise kaputtgeht:

- Die **Kamera bewegt sich nicht.** Der gesamte Zoomzustand ist *eine* Zahl (`uZoom`).
- Kein Depth-Problem: alle Objekte liegen auf einer Ebene, Sortierung über `|aLog − uZoom|`, `depthWrite: false`.
- Kein `near`/`far`-Konflikt, kein Floating-Origin, kein logarithmischer Tiefenpuffer.
- Die Geometrie ist **per Konstruktion maßstabsgetreu** – genau das verspricht `space.md:221`.

## 3. Zoom-Steuerung: hier entscheidet sich, ob die App gut ist

62 Dekaden verzeihen keine ruckelige Bedienung. Der `ZoomController` ist so wichtig wie alles andere zusammen:

| Anforderung | Umsetzung |
|---|---|
| Mausrad / Trackpad | `deltaY` → `uZoom += k·delta`, mit `deltaMode`-Normalisierung (Zeilen vs. Pixel) |
| Zoom-zur-Zeiger | Verschiebe `uZoom` um `Δpx/(pxProDekade)` – ohne dieses Feature fühlt sich jeder Log-Zoom falsch an |
| Pinch auf dem Handy | 2-Finger-Abstand → `uZoom = lerp(log10(d0), log10(d1), ratio)` |
| Trägheit | `velocity` mit exponentieller Dämpfung (~0,92/frame), Ziel SNAP auf 0,1-Dekade beim Loslassen |
| Tastatur | `←`/`→` fein, `,`/`.` Dekadensprung, `Pos1`/`Ende` Skalenenden, `Enter` öffnet Karte |
| Sperren | Klemmung bei `SPACE_MIN`/`SPACE_MAX` mit sanftem Widerstand statt harter Wand |
| Reduced Motion | keine Eigenbewegung, nur direkte Reaktion (`prefers-reduced-motion`) |

**Abnahmekriterium für M0, bevor ein einziges Objekt modelliert wird:** lässt sich diese Achse 90 Sekunden lang fahren, ohne dass es irgendwo hakelt? Wenn nein, rettet kein Inhalt der Welt die App.

## 4. Betriebsarten (aus `space.md` §6, durchdacht gemacht)

1. **Entdecken** – der flüssige Zoom. Das emotionale Haupterlebnis, ohne Menü.
2. **Vergleichen** – zwei Objekte gegeneinander. Alles folgt aus `Δ = aLog₁ − aLog₂`:
   - Längenverhältnis `10^Δ`, Fläche `10^2Δ`, Volumen `10^3Δ`.
   - Beispiel Erde → Sonne: Δ = 2,038 → **1,30·10⁶** Erden passen in die Sonne. Die Zahl steht in keiner Datenbank; sie fällt aus der Achse.
   - Damit ist das Größenquiz aus `space.md:244` ein Nebenprodukt, kein Features.
3. **Lernen** – Katalog aller Dekaden, Instrumenten-Karten („Was macht diese Größe sichtbar?": Auge 10⁻⁴ m, Lichtmikroskop 10⁻⁷, Rasterelektronenmikroskop 10⁻⁹, Röntgenstrreuung 10⁻¹¹, Teilchenbeschleuniger 10⁻¹⁸ – *Nachweisgrenze, nicht Größe*) und Grenzen-des-Messbaren-Karten.

## 5. Die drei Momente, an denen sich alles entscheidet

1. **Das Referenzobjekt bleibt gleich groß.** Während `uZoom` läuft, wird das aktuelle Hero-Objekt bei fester Pixelgröße gehalten (`e := 0`); die Welt fließt daran vorbei. Das ist der Powers-of-Ten-Trick und der einzige Weg, 62 Dekaden verständlich zu machen.
2. **Der Maßstabsbalken.** Ein SVG-Balken fester Pixelbreite, dessen Beschriftung mit dem Zoom umschaltet: 100 m → 1 m → 1 cm → 10 µm → 1 nm → 1 AE → 1 Lj. Der Nutzer sieht *eine* Zahl, die sich nicht bewegt, und lernt so die Achse als echtes Instrument kennen.
3. **„Was passt dazwischen?"** An jeder Dekade erscheinen 3–5 Alltagsanker. Die Lücken in `space.md` (zwischen 10⁻¹⁰ und 10⁻⁶, zwischen 10¹³ und 10²¹) sind genau die Stellen, an denen Menschen aussteigen.

## 6. Technik: three.js ist hier eine Entscheidung, kein Zwang

`space.md:205` setzt three.js voraus. Das muss geprüft werden, denn der Kern braucht **keinen Scene-Graph, keine Lichter, keine Materialschlacht** – sondern Punktewolken, einen Vollbild-Shader und sauberes Text-Rendering.

Gemessen auf diesem Rechner (rolldown v1.4.0, `--minify`, `--platform browser`, three 0.187.0 = Stand aktuell, `gzip -9`):

| Baustein | min | gzip | Bemerkung |
|---|---|---|---|
| three-Kern: `WebGLRenderer, Scene, PerspectiveCamera, Points, ShaderMaterial, BufferGeometry, Float32BufferAttribute, AdditiveBlending, Color` | 530 kB | **128 kB** | so klein wird three.js auch mit Tree-Shaking nicht |
| dazu `EffectComposer + UnrealBloomPass + OutputPass + InstancedMesh + SphereGeometry` | 554 kB | **134 kB** | **die Bloom-Pipeline kostet nur ~5 kB gzip** |
| three-Builds einzeln | – | 129 kB (`three.module.js`), 290 kB (`three.core.js`), **265 kB (`three.webgpu.js`)**, 470 kB (WebGPU+TSL) | WebGPU-Weg verdoppelt bis vervierfacht das Bundle |
| **ogl** (`Renderer, Program, Mesh, Triangle`) | 44 kB | **12,6 kB** | Unlicense (public domain), 0 Deps, ~10× kleiner |
| Canvas2D | 0 | 0 | float64 im JS-Code, keine Shader, keine Precision-Falle |
| pixi.js 8.23.0 | – | – | starker 2D-Sprite-Bundler (WebGPU+WebGL), aber kein 3D, keine Bloom-Kette |
| d3-scale 4.0.3 | – | klein | `scaleLog()` liefert Ticks und Inversion gratis |

**Bewusste Nein:** deck.gl/Luma (Größenordnung MB, für Geodaten gebaut), Babylon (Game-Tooling-Schwerpunkt), ein Vorab-Render-Video wie Powers of Ten (nicht interaktiv), WebGPU als Primärpfad (Firefox erst ab 141/2025 und Windows zuerst, Safari 26/2025 – auf älteren Android-Geräten Lücken; WebGL2 bleibt die sichere Basis).

### Entscheidung

| Ebene | Wahl | Warum |
|---|---|---|
| Achse, Ticks, Maßstabsbalken, Karten, Quellen | **HTML + SVG**, kein Framework | Text in WebGL ist eine Falle (Schärfe, Skalierung, Screenreader, Übersetzung). DOM ist zudem indexierbar und barrierefrei. |
| Stimmungshintergrund je Dekade | CSS-Gradient, WebGL nur wenn nötig | Ein `linear-gradient` mit per JS gesetzten Farbstops deckt den größten Teil der Wirkung bei 0 kB ab. |
| Partikelfelder (Plasma, Hülle, Staub, Sterne) | **WebGL2 – hier die Wahl** | siehe Regel unten |
| Hero-Objekte in echtem 3D (Erde, DNA, Milchstraße) | three.js | Scene-Graph, UV-Texturen, Beleuchtung, GLTF-Loader – nicht nachbauen |

**three.js oder ogl?** Regel statt Glaubensfrage:

- Bleibt alles bei Punktewolke + Vollbild-Shader (kein Modell, keine Textur, kein Licht) → **ogl**: 12,6 kB gzip, und den Shader aus §2 hast du in 40 Zeilen.
- Kommen echte Modelle, Texturen oder Bloom-Szenen dazu → **three.js**: 115 kB Unterschied kaufen dir die Bloom-Kette (5 kB!), Loader, `InstancedMesh` – und vor allem **geteiltes Wissen**, denn `lichtjahre` und `elmos-sky` stehen bereits darauf und der gemeinsame Kern (§9) soll nur einmal gepflegt werden.
- **Empfehlung: three.js.** Bloom ist hier kein Schmuck, sondern das physikalische Rückgrat (Glut des frühen Universums, Lichtdichte der Sternenära). ogl als Ausstieg vermerken: Der Wechsel ist klein, weil die Shader ohnehin selbst geschrieben werden und dieselbe GLSL-Logik ohne Scene-Graph läuft.
- **Sparen wo es nichts kostet:** WebGL-Layer per `import()` verzögert laden, sobald die Startseite verlassen wird. Anfangsgewicht: HTML + SVG + ein Bild.

## 7. Inhaltsmodell

Muster 1:1 aus `history-explorer` übernommen (dort existieren `content/**/*.json`, `schema/*.schema.json` und `scripts/validate.mjs` mit ajv bereits und funktionieren):

```json
{
  "id": "proton",
  "label": { "de": "Proton", "en": "proton" },
  "diameter_m": 1.7e-15,
  "kind": "teilchen",
  "evidence": "gemessen",
  "note": { "de": "Ladungsradius 0,84 fm; die Ausdehnung hängt von der Definition ab." },
  "compareWith": ["atom", "human"],
  "instrument": "streuung",
  "worlds": ["subatomar"],
  "sources": ["pdg-2024-charge-radius"],
  "status": "draft"
}
```

**`logSize` ist kein Feld.** Der Validator berechnet ihn aus `diameter_m` und verwirft Handeingaben – sonst wiederholt sich der Fehler aus `space.md`, wo die Tabelle der Sonne `10¹¹ m` zuweist (Zeile 32), die UI-Liste `10¹³` (Zeile 189), der eigene Wert der Tabelle aber `1,4·10⁹ m` lautet.

**`evidence` für dieses Fach:** `gemessen` · `abgeleitet` · `modellhaft` · `theoretisch`. Das ist die Übersetzung der `history-explorer`-Logik (`archaeological/written/reconstruction/artistic`) in die Naturwissenschaft, und es löst die Forderung aus `space.md:224` (Quantendarstellungen sind Modelle, keine Fotos) direkt im Datensatz statt im Fließtext.

### Objekttabelle nach Korrektur (alle Δ-Werte nachgerechnet)

| log₁₀(m) | Objekt | Durchmesser | Evidenz | Notiz zu `space.md` |
|---|---|---|---|---|
| −34,79 | Planck-Länge | 1,6·10⁻³⁵ m | theoretisch | ✓ Zeile 21 – und **kein** kleinstes Teilchen |
| −18,0 | Quark / Elektron | < 10⁻¹⁸ m | gemessen (Obergrenze) | Nachweisgrenze, nicht Größe – so beschriften |
| −14,77 | Proton | 1,7·10⁻¹⁵ m | gemessen | ✓ |
| −9,97 | Wasserstoffatom | 1,06·10⁻¹⁰ m | gemessen | ✓ |
| −8,70 | DNA-Durchmesser | 2·10⁻⁹ m | gemessen | ✓ |
| −7,3 | Virus (Influenza) | 2·10⁻⁷ m | gemessen | **fehlt** – Lücke Atom→Zelle |
| −6,0 | Bakterium (E. coli) | 1·10⁻⁶ m | gemessen | ✓ |
| −5,0 | menschliche Zelle | 1·10⁻⁵ m | gemessen | ✓ |
| −4,0 | Staubkorn | 10⁻⁴ m | gemessen | Lückenfüller |
| −2,7 | Ameise | 2·10⁻³ m | gemessen | ✓ |
| 0,00 | Mensch | 1,7 m | gemessen | ✓ |
| 3,0 | Berg (Everest) | 8,8·10³ m | gemessen | ✓ |
| 6,54 | Mond | 3.474 km | gemessen | fehlt als eigener Anker |
| 7,11 | Erde | 12.742 km | gemessen | ✓ konsistent mit Zeile 149 |
| 8,15 | Jupiter | 1,40·10⁸ m | gemessen | fehlt |
| **9,14** | Sonne | 1,39·10⁹ m | gemessen | **Tabellenwert 10¹¹ und UI-Wert 10¹³ sind beide falsch** |
| 11,2 | Roter Überriese (Betelgeuse) | ~10¹¹ m | modellhaft | Radius 580–1.200 R☉ → als Spanne zeigen |
| 13,26 | Heliosphäre (Voyager 1) | 1,8·10¹³ m | gemessen | ✓ „mehrere Billionen Meter" stimmt |
| 15,98 | 1 Lichtjahr | 9,46·10¹⁵ m | Definition | ✓ |
| 16,18 | Oortsche Wolke (außen) | ~1,5·10¹⁶ m | modellhaft | fehlt |
| 21,0 | Milchstraße | ~9·10²⁰ m | abgeleitet | ✓ |
| 22,9 | Lokale Gruppe | ~9·10²² m | abgeleitet | `space.md` „Galaxienhaufen 10²³" ✓ |
| 25,2 | Laniakea | ~1,5·10²⁵ m | abgeleitet | fehlt, gute Geschichte |
| 26,94 | beobachtbares Universum | 8,8·10²⁶ m | abgeleitet | **Radius!** Durchmesser = 1,75·10²⁷ → 27,2. Immer mitschreiben |

## 8. Rendering-Schichten

```
┌ DOM/SVG  Kopf: 10⁷ m · Erde · 12.742 km · [Quelle]      ← immer, auch ohne WebGL
├ DOM/SVG  Maßstabsbalken + Dekaden-Lineal (Achse)        ← d3.scaleLog, < 2.000 Knoten
├ WebGL2   Ebene 3: Hero-Objekt (Mesh, Textur, Licht)     ← nur wenn die Welt es braucht
├ WebGL2   Ebene 2: Punktefeld (THREE.Points + aLog)      ← 20k–150k, additive blending
├ WebGL2   Ebene 1: Vollbild-Shader (Hintergrundfarbe)    ← ein Triangle, kostet nichts
└ DOM/SVG  unten: Objektkarte, Quiz, Navigation
```

Der Vollbild-Shader ist der billigste Wow-Faktor der App: eine Farbe pro Dekade aus einer Blackbody-Rampe (Glut → dunkles Wasserstoffgrau → Sternlicht → kaltes Galaxienblau) plus weiches Rauschen. Damit wirken alle 62 Dekaden verschieden, **ohne ein einziges Bild-Asset** – und das ist die Antwort auf das Grundproblem aus `space.md` §2B: Es gibt keine durchgehende Fotografie, also darf die App auch keine verlangen.

**Overdraw-Budget.** Additive Blending × 150k Punkte × Mobile-GPU ist der übliche Geschwindigkeitseinbruch. Gegenmittel: `DPR = min(devicePixelRatio, 2)`, Partikelzahl nach `matchMedia` und gemessener Framerate staffeln, im Ruhezustand nicht neu zeichnen (nur bei Eingabe rendern), `powerPreference: 'high-performance'`.

**Nicht raten, messen.** Ein `bench.html` mit 10k/50k/150k Punkten in Canvas2D und WebGL, mit FPS-Anzeige, gemessen auch auf dem Handy. Diese Zahlen entscheiden über `ogl` vs. three.js und über die Partikel-Obergrenze – nicht mein Bauch, nicht deiner.

## 9. Gemeinsamer Kern mit der Zeit-App (und mit lichtjahre)

Beide Konzepte beruhen auf **derselben einen Idee**: eine Achse in Log-Koordinaten. Also:

```
src/core/LogAxis.ts        # span()/value(), Dekaden, Ticks – raum- und zeitneutral
src/core/ZoomController.ts # wheel/drag/pinch, Trägheit, Snap, Zoom-zum-Zeiger
src/core/format.ts         # SI-Präfixe, Langskala, locale, 10^n als <sup>
src/core/evidence.ts       # die vier Stufen mit Labels und Farben
src/render/                # background / field / body / post
src/data/                  # content/*.json laden, validieren, Index über log-Werte
raum.html   zeit.html      # zwei Vite-Seiten, ein Kern (Muster aus elmos-sky)
```

`base: './'` wie in `elmos-sky/vite.config.ts`, damit der Build in einer Spielsammlung läuft. `lichtjahre` hat noch **kein `src/`** – es gibt nichts umzubauen, der Kern kann hier entstehen ohne Bruch. Umgekehrt wird `lichtjahre` später Verbraucher von `LogAxis` + `format`, und sein in `konzept.md:92` geplantes Floating-Origin-Problem stellt sich dann erst gar nicht.

## 10. Zugänglichkeit und Reichweite (nicht als Anhängsel)

- **Vollständige Listenansicht** aller Dekaden und Objekte als normales HTML: funktioniert ohne WebGL, ist barrierefrei, wird gefunden, und ist der Notbetrieb auf alten Geräten. Die GPU-Ebene ist ein Bonus, nie die einzige Quelle.
- Tastatur durchgängig (§3), Fokus sichtbar, Zielgrößen ≥ 44 px.
- Zahlenticker beim Zoomen: `aria-live="off"` – sonst beschallt der Vorleser den Nutzer mit 62 Zehnerpotenzen.
- `prefers-reduced-motion`: kein Eigenzoom, nur Sprung von Dekade zu Dekade.
- Evidenz-Level nie nur farbig kodieren, immer zusätzlich Symbol und Wort.
- Deep-Link `?s=7.11` → Erde; jede Dekade bekommt eine statische URL (teilbar, indexierbar).

## 11. Meilensteine

| | Inhalt | Aufwand | Abnahme |
|---|---|---|---|
| **M0** | `LogAxis` + `ZoomController` + SVG-Lineal + 8 Platzhalterkreise, **komplett ohne WebGL** | 1 Abend | 90 s Zoomfahrt über 62 Dekaden fühlen sich flüssig an. Wenn nein, hier nachjustieren – nicht später. |
| **M1** | WebGL-Ebenen, 6 Welten, Crossfade, Bloom, Maßstabsbalken, `bench.html` | 2–3 Abende | Ohne ein Bild-Asset erkennt man Atom, Zelle, Galaxie als verschiedene Zustände. |
| **M2** | 40+ `content/objects`, `schema`, `validate.mjs`, Vergleichsmodus, „wie viele passen hinein?", Quiz | 2 Abende | Jede Quizfrage entsteht aus Δ; keine ist von Hand geschrieben. |
| **M3** | Lern-Modus: Instrumente, Messgrenzen, Lückenfüller; Quellen-Popover | 1–2 Abende | Jedes Objekt hat ≥ 1 Quelle mit `url`, `accessed`, `verified`. |
| **M4** | PWA, DE/EN, Objektlinsen Richtung Zeit-App, `?s=`-Deep-Links | danach | Ein Handy-Besuch läuft ruckelfrei und ohne WebGL-Ladeverzug. |

## 12. Risiken

1. **Der Zoom ist die App.** Fühlt sich M0 schlecht an, rettet kein Inhalt. Deshalb ist M0 bewusst WebGL-frei: erst das Gefühl, dann die Pracht.
2. **Assets-Problem.** 62 Dekaden × Illustrationen sind für eine Person unmöglich → prozedural starten, Kunst nur für 6–8 Schaufenster-Dekaden.
3. **Genauigkeit vor Schönheit.** Jede gerundete Angabe braucht `evidence` und Quelle. Bei Spannen (Betelgeuse, Oortsche Wolke, Planck-Skala) Spanne zeigen statt Punktwert – dieselbe Lehre, die `lichtjahre/docs/konzept.md:79` für Parallaxen-Distanzen zieht.
4. **Quellenverfall.** Alle Links in `space.md` sind `images.openai.com/static-rsc-4/…`-Proxy-URLs aus einem ChatGPT-Export: nicht zitierfähig, mit hoher Wahrscheinlichkeit temporär. Vor dem Befüllen der Datenbank durch kanonische Belege ersetzen (Originalartikel, PDG, NASA/ESA-Fachseiten) und `verified: false` lassen, bis nachgeprüft ist.
5. **Lizenzen.** NASA-/ESA-Material ist meist frei, ESO steht unter CC BY, und die für `lichtjahre` geplante HYG-Datenbank ist CC BY-SA 4.0 – das kann die Datenlizenz der ganzen App festlegen. Klären, bevor Inhalte öffentlich sind.

## 13. Offene Entscheidungen

1. **Name.** `space.md:264` schlägt „Scale of Everything" / „Dimensions of Reality" vor; Deutsch passender: **Maßstab** oder **Dimensionen**.
2. **three.js oder ogl** – Regel steht in §6, die Messung aus §8 entscheidet in M1.
3. **Repo-Strategie** – eigenes Projekt, Monorepo mit `lichtjahre`, oder ein Modus von `lichtjahre`. Vorschlag: Kern in diesem Ordner, `lichtjahre` wird Verbraucher.
4. **Sprache** – nur Deutsch, oder von Anfang an `localizedString`? Im Schema kostet es fast nichts, nachträglich sehr viel (siehe `history-explorer/schema/common.schema.json`).
5. **Umfang der ersten Version** – 62 Dekaden dünn, oder 12 Schaufenster-Dekaden tief? Tendenz: 12 tief, aber die Achse über die volle Spanne fahren lassen.

## 14. Ein-Satz-Fazit

Die Raum-App ist nicht ein 3D-Problem mit 62 Maßstäben, sondern ein **1D-Problem mit einer guten Zahl**: Wer `log10` als einzige Koordinate zulässt, bekommt Präzision, Performance und Wahrheit geschenkt – und derselbe Kern trägt danach die Zeit-App praktisch kostenlos.
