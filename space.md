Das wäre eine sehr gute Idee für eine interaktive Wissenschafts-Web-App. Ich würde daraus sogar eine Art **Reise durch die Dimensionen des Universums** machen: vom Inneren eines Protons bis zur Ausdehnung des beobachtbaren Universums.

Das Faszinierende daran ist, dass man nicht einfach nur Größen vergleicht, sondern ein Gefühl dafür bekommt, wie unvorstellbar groß die Unterschiede zwischen den Dimensionen sind.

Die wichtigste Designentscheidung wäre für mich: **Ein logarithmischer Zoom, kombiniert mit einer visuellen Reise durch die Größenordnungen.**

## **1. Das Grundkonzept: Eine Reise durch alle Größen**

[Powers of Ten – Infographics for the People](https://images.openai.com/static-rsc-4/v1hwRhaFLPfYuCjNGqy3TjcPBkpScHIWTkyKQxO7iZfQcPQYnD4IksPemRai12_nbiL9lEdKzSG35Sc_tUWIdUUlm1c4HwhcLb6lF_gkA4QB25LexCi1_sJHtKPg3fKGHrdOkrHlrr3BIMu02bRw5T4bXHrI8lt5pmb75i-zVks?purpose=inline)

[Lecture 2: Tools of the Trade – ASTR 201: Astronomy for Science Majors (Spring 2026)](https://images.openai.com/static-rsc-4/JR_YkDsqOyn5YJUJylPANtdjhEzwEK3j_R2S07SjYA0D_LqRLau8b0cLSvGRiQW11gDXIfAUJRLA0u2YAArDId-XL1BnCUS2Q5xwiVD1O7rRX09ChaDM5H_oRQKEHhgcA9opykNo-rUsyx4b9y1GyKhPQoWWfCJJ1HaEhwzVe9k?purpose=inline)

[Czy Wszechświat organizuje się niczym sieć neuronowa? | Urania - Postępy Astronomii](https://images.openai.com/static-rsc-4/9MDu0uGYt6EplV3ETMKb84gU_lv3V2YdPWaP8F7iR7CuwJYDjZ81zdniagTePQetQBll4SXST1FmvCnp4o8ZWufn2KMZJqGgH9gosWg2FcPmeBQzd0SKHGsroO4RcmJQgr6VbVzeefAd6x1DvnW1Lfo7fFNaJF1ijluHsp_mFq0?purpose=inline)

12

Die Reise könnte ungefähr so aussehen:

| Größenordnung    | Objekt                   | Größe ungefähr            |
| ---------------- | ------------------------ | ------------------------- |
| \\(10^{-35}\\) m | Planck-Länge             | \\(1,6 × 10^{-35}\\) m    |
| \\(10^{-18}\\) m | Elementarteilchen-Skalen | \\(10^{-18}\\) m          |
| \\(10^{-15}\\) m | Proton                   | \\(10^{-15}\\) m          |
| \\(10^{-10}\\) m | Atom                     | \\(10^{-10}\\) m          |
| \\(10^{-9}\\) m  | DNA-Durchmesser          | \\(2 × 10^{-9}\\) m       |
| \\(10^{-6}\\) m  | Bakterium                | \\(10^{-6}\\) m           |
| \\(10^{-5}\\) m  | Menschliche Zelle        | \\(10^{-5}\\) m           |
| \\(10^{-3}\\) m  | Ameise                   | \\(10^{-3}\\) m           |
| \\(10^0\\) m     | Mensch                   | 1 m                       |
| \\(10^3\\) m     | Berg                     | 1.000 m                   |
| \\(10^7\\) m     | Erde                     | \\(1,3 × 10^7\\) m        |
| \\(10^{11}\\) m  | Sonne                    | \\(1,4 × 10^9\\) m        |
| \\(10^{13}\\) m  | Sonnensystem             | mehrere Billionen Meter   |
| \\(10^{16}\\) m  | Lichtjahr                | \\(9,46 × 10^{15}\\) m    |
| \\(10^{21}\\) m  | Milchstraße              | ca. \\(10^{21}\\) m       |
| \\(10^{23}\\) m  | Galaxienhaufen           | Größenordnung             |
| \\(10^{26}\\) m  | Beobachtbares Universum  | ca. \\(8,8 × 10^{26}\\) m |

Wichtig: Die Planck-Länge ist eine theoretisch bedeutsame Skala, kein nachgewiesenes kleinstes Teilchen. Auch das Universum könnte größer sein als der beobachtbare Teil.

## **2. Wie würde ich den Zoom darstellen?**

Ich würde drei miteinander verbundene Darstellungsformen verwenden.

### **A. Der logarithmische Zoom – das Herzstück**

[Powers of Ten – Infographics for the People](https://images.openai.com/static-rsc-4/v1hwRhaFLPfYuCjNGqy3TjcPBkpScHIWTkyKQxO7iZfQcPQYnD4IksPemRai12_nbiL9lEdKzSG35Sc_tUWIdUUlm1c4HwhcLb6lF_gkA4QB25LexCi1_sJHtKPg3fKGHrdOkrHlrr3BIMu02bRw5T4bXHrI8lt5pmb75i-zVks?purpose=inline)

[johngrimwade.com](https://www.johngrimwade.com/blog/2018/01/29/powers-of-ten/?utm_source=chatgpt.com)

Eine horizontale oder vertikale Skala mit Zehnerpotenzen.

Das Besondere: Jeder Schritt entspricht einer Verzehnfachung oder einer Verkleinerung um den Faktor zehn.

- 1 m
- 10 m
- 100 m
- 1.000 m
- 10.000 m

So kann man die gesamte Skala von \\(10^{-35}\\) bis \\(10^{27}\\) auf einer einzigen Achse darstellen.

Ich würde einen Schieberegler einbauen, mit dem man stufenlos durch die Dimensionen navigiert.

[Lecture 2: Tools of the Trade – ASTR 201: Astronomy for Science Majors (Spring 2026)](https://images.openai.com/static-rsc-4/JR_YkDsqOyn5YJUJylPANtdjhEzwEK3j_R2S07SjYA0D_LqRLau8b0cLSvGRiQW11gDXIfAUJRLA0u2YAArDId-XL1BnCUS2Q5xwiVD1O7rRX09ChaDM5H_oRQKEHhgcA9opykNo-rUsyx4b9y1GyKhPQoWWfCJJ1HaEhwzVe9k?purpose=inline)

[astrobytes-edu.github.io](https://astrobytes-edu.github.io/astr201-sp26/modules/module-01/slides/lecture-02-foundations.html?utm_source=chatgpt.com)

Dazu eine bewegliche Markierung, die immer zeigt:

- Aktuelle Größenordnung
- Aktuell betrachtetes Objekt
- Größe in Metern
- Verhältnis zum vorherigen und nächsten Objekt

### **B. Der visuelle Zoom – eine Reise durch die Welten**

Hier würde ich nicht nur eine Skala zeigen, sondern tatsächlich die Perspektive wechseln.

[Les énigmes de l’antimatière | CNRS Le journal](https://images.openai.com/static-rsc-4/5J4ws77Fy83__ssWFs-lwKvQ65ldyi4x6jlxxIDWw-nKiLGxGdBCVIGlKih9AyD8g1a43G5kKfih51brl2fJQxlA9OEbEvPChUaUL0VG4e3uLNI5dJQ20Ik0qEFvkLfPVe8_2fRP_ax4ePZ-jYMN5t4BO16sspKZeX68h89tbsQ?purpose=inline)

**1. Subatomare Welt**

Protonen, Atomkerne, Elektronen, Elementarteilchen. Wissenschaftliche Illustrationen statt vorgetäuschter Fotografien.

[The Science Of Possibility & Energy | by Sam Lowe | Medium](https://images.openai.com/static-rsc-4/8ApG6Uo7hsjnYG_oDuH2pgtFFv0U9-36888R28vWBIL-kKwUSfLwgbTngblJ-XAf3rzycc_d7LrmnQMvlWmnJvYI7wZ3hc6hXard2cjRd6ZRaPzTT7Yer_7jkc2FhAyJCMDXxIXy_AypdkxJ-peaXbKlAfyfgQdt2nHE0Ze15lc?purpose=inline)

**2. Atome und Moleküle**

Atommodelle, Molekülstrukturen, DNA und Proteine.

["Türen" der Zelle entschlüsselt](https://images.openai.com/static-rsc-4/fZpQcPMWxwkbD4gVDpb6i3szfqbUlNvg8nUHn1ZI0wOxJEsEE7EYys1aOHQxmJRh1AKyOIBQX4rUJa7jsbw1r7UChnYAd6l9hCT5H0A4XDpRxGfEewnauUPmwdDnrcffENJ-op5ZXjwcqDNEJ-5Z5iimXpArTz6EPdenDPYx2y8?purpose=inline)

**3. Mikroskopische Welt**

Zellen, Bakterien, Viren, Haare und Gewebe.

[Study claims being tall can make you more prone to heart disease, endometriosis | Health and Me](https://images.openai.com/static-rsc-4/B1iw6d47vhQQZF2HQYxgOO31aUVhwo20kmhhoj9QUvbbnOHoRce0q6k60qKbegtPsdKbbR7ngJD-iULE9VPhAu5UsHkZFuUJ61DiHD4PeASU3jF53jjY_B02XqOY94Cxf-rkZfwZhvpRdcRKDw4Mvu125NTJ7PravFa_N676uWU?purpose=inline)

**4. Unsere Alltagswelt**

Menschen, Tiere, Häuser, Fahrzeuge, Berge und Landschaften.

[Earth Day: When is it and why do we celebrate it? | Live Science](https://images.openai.com/static-rsc-4/1QdFdBz2YxiXIhhFzg9JoH7_NMjQWibDG4ddwFJTb4Pwc6AojuLwg1YIYAO2ekouQQ9eByyGZcgbA4kXjiMvXtmrKIw1a668MrYfVzAubbZsr29EZE_kg4nDIvTtXz8_Pz7Z-Rk_E4Ln5fh7YeGtuA9dON0OMz7OUe5gSXQITfQ?purpose=inline)

**5. Planetare Dimensionen**

Erde, Mond, Planeten und Sterne.

[Milky Way - AstroBin](https://images.openai.com/static-rsc-4/FpFa3Wd3OZ_y_QmCZXN-UJjuhE8HDSfPcszKU5sUQy6oKISZHPf-xgPQ8YQGQnIhyFJdH2VneTAGp67EtOMmmANagnQ7E5HaOzqYeczYMO5CSC4d_tZUY2fU_bir8Vb2D0gvbPRpdbwQG8zmQOWztRD_MPZdF8JXaC9L-nUl-L4?purpose=inline)

**6. Kosmische Dimensionen**

Sonnensysteme, Nebel, Galaxien, Galaxienhaufen und das beobachtbare Universum.

### **C. Der Größenvergleich – das Aha-Erlebnis**

Das halte ich pädagogisch für besonders wichtig.

Man sollte jederzeit mehrere Objekte miteinander vergleichen können.

Beispielsweise:

- Wie groß wäre ein Atom, wenn ein Mensch so groß wie die Erde wäre?
- Wie groß wäre die Erde im Vergleich zur Sonne?
- Wie viele Erden passen nebeneinander in die Sonne?
- Wie groß wäre die Milchstraße, wenn unser Sonnensystem nur ein Sandkorn wäre?

Solche Vergleiche machen abstrakte Größenverhältnisse verständlich.

## **3. Meine Vorstellung für die Benutzeroberfläche**

Ich würde die App möglichst bildschirmfüllend und ohne klassische Menüstruktur aufbauen.

DIMENSIONEN DES UNIVERSUMS

INTERAKTIVE REISE

# **Wie groß ist die Welt?**

Von den kleinsten bekannten Skalen bis zum beobachtbaren Universum.

[Putting Kajaani on the map of world-leading climate research: Destination Earth launch event at the LUMI data centre on 10 June - CSC](https://images.openai.com/static-rsc-4/jNuGds2lUG7PJ2ymDUVdwFhdmX-NtUD-JxelxdoSqQ7DBl4hSdhWiafR2uBCB05u8Q-2q0ljy6SLs3DtmrDIczkm4lA8BS4h8gyePod9iUkpKz4Ek8Z61ydhBSL14ej0aeQeKYQsAnIxTyDUFetHfW795p-3jq2Or9lt8qnAggY?purpose=inline)

[csc.fi](https://csc.fi/en/blog/destination-earth-launch-event-at-the-lumi-data-center/?utm_source=chatgpt.com)

# **Die Erde**

# **12.742 km**

Durchmesser · Größenordnung 10⁷ Meter

Kleinste Skala

Größte Skala

◀ Herauszoomen · Hineinzoomen ▶

−

10⁷ Meter

\+

Größenordnungen entdecken

**10⁻¹⁵**

Proton

**10⁻¹⁰**

Atom

**10⁻⁶**

Zelle

**10⁰**

Mensch

**10⁷**

Erde

**10¹³**

Sonne

**10²¹**

Galaxie

**10²⁷**

Universum

Schematische UI-Konzeptdarstellung, keine maßstabsgetreue Bildsimulation.

Das ist nur eine erste Vorstellung. Die eigentliche Anwendung sollte deutlich mehr Möglichkeiten bieten.

## **4. Welche technischen Möglichkeiten gibt es?**

Da du mit Three.js arbeitest, würde ich tatsächlich eine Kombination aus WebGL und normalen HTML-Elementen einsetzen.

| Technik  | Einsatz                                       |
| -------- | --------------------------------------------- |
| Three.js | Räumliche Objekte und visuelle Zoom-Übergänge |
| SVG      | Logarithmische Maßstäbe und Diagramme         |
| CSS      | Animationen, Beschriftungen, Übergänge        |
| HTML     | Informationskarten, Texte, Navigation         |

Ich würde nicht versuchen, alle Objekte in einem einzigen riesigen 3D-Modell unterzubringen. Das wäre unnötig kompliziert.

Besser wäre eine hybride Lösung:

- Die Größenachse ist ein SVG-Element.
- Das Hauptmotiv wird als Bild oder 3D-Modell dargestellt.
- Beim Zoomen wird das Motiv animiert gewechselt.
- Die Größenverhältnisse bleiben mathematisch korrekt.
- Objekte können angeklickt werden und öffnen eine Informationsansicht.

Ein wichtiger Punkt: Es gibt keine durchgehende fotografische Darstellung von der Planck-Skala bis zum Universum. Gerade bei Quantenobjekten sind viele Darstellungen wissenschaftliche Modelle oder Visualisierungen. Das sollte die App auch kenntlich machen.

## **5. Was ich zusätzlich einbauen würde**

Hier sehe ich einige interessante Möglichkeiten, die aus einer einfachen Größenvergleichs-App ein richtiges Lernwerkzeug machen.

[PalDat](https://images.openai.com/static-rsc-4/L40y6jRyS5LhxF8V_FOgGvPgZutJvf4uf0xqxIaQY9Fzvgnh4D--olb0VmXPzKej4MfAG4csalWt0QCi5St9hBV-E10AruV51g_yLPhgLL1Nn0sn2N9L3Kycac6jJ7nWExqvx7jx2mwHOE3dDHG1fksoioI06oZ18iEG_Fi6pLg?purpose=inline)

**Mikroskop und Teleskop**

Ein Umschalter: Wir schauen immer weiter hinein oder immer weiter hinaus. Mit Erklärungen, welche Instrumente diese Größenordnungen tatsächlich sichtbar machen.

[Guide to California Redwoods: Giant Trees and Old Growth Hikes — Lucas Cometto | Wilderness Landscape Photography](https://images.openai.com/static-rsc-4/PxHDYFJawYOU5s5zlXW03qYPG1J4HYxexVC_EswfwGYPBu_hz7HzxZ7dPl1gKKXKnV5HyxZtVmvBr4CygdPkuUwk_LbaH7FETTl2Ugx0XvjidLeC5b44UiLs6_qoCxnr9MxJEz7iQFRMzDoGe_9rvKDMOV0p8nAOWBz75eTpDoQ?purpose=inline)

**Was passt dazwischen?**

Zu jeder Größenordnung werden passende Objekte angezeigt. So entstehen keine riesigen Wissenslücken zwischen Atom und Mensch oder zwischen Erde und Galaxie.

[Sterile Filtration](https://images.openai.com/static-rsc-4/1lDnI8nFj2xj9cQhiJHhsi3xLQNsW5G9QauhlQ5cROUD_NBVQC-wsOfmHnGdexrwRXf3JGAPf03_ZiyzqodtLb6mwe8oHDC5W_1-HpXcc5O1Fo7VtuVfdX5bdQOiCf1t0RkWULtH76HPVnWNYOPQ7eVg8Mkxpr2PhWIVMLxfRY8?purpose=inline)

**Größenquiz**

Zwei Objekte werden gezeigt. Der Besucher muss schätzen, wie oft das größere Objekt in das kleinere hineinpasst.

[Hubble Telescope Shows the Most Colorful View of the Universe | TIME](https://images.openai.com/static-rsc-4/Jm8rnvWlsmtCLx3EImf2Qo3yoCRlg4iKWHAdzK5S1RxDdrEEbjoWuWiSt4M0ZrFk1FT1bR7kviZRGbEuuD7UNVr2OnTx1EVuL04mcaQUNNq52dUMZUP4WZofdAHsfXeumrfigHNVwxK2yAzRf2tKj8cQRujNeq9rM56VqVirmLc?purpose=inline)

**Wissenschaftliche Grenzen**

Was können wir sehen? Was können wir messen? Was ist theoretisch? Wo enden unsere heutigen Kenntnisse?

## **6. Meine Empfehlung: Drei verschiedene Navigationsmöglichkeiten**

Ich würde die App nicht auf einen einzelnen Zoom-Effekt reduzieren.

1. **Entdecken:** Ein flüssiger Zoom von der kleinsten bis zur größten Dimension. Das ist das emotionale Haupterlebnis.
2. **Vergleichen:** Eine logarithmische Größenskala, auf der beliebige Objekte gegenübergestellt werden können.
3. **Lernen:** Eine Sammlung von Größenordnungen mit Bildern, Erklärungen, Fakten und kleinen Experimenten.

Damit hätte man sowohl ein beeindruckendes visuelles Erlebnis als auch einen echten wissenschaftlichen Nutzen.

**Eine zusätzliche Idee:** Man könnte die Anwendung „Scale of Everything“ oder „Dimensions of Reality“ nennen. Sie würde gut zu einer übergeordneten Wissenschaftsseite passen, auf der du auch dein Periodensystem, die Sonnensystemsimulation und später Geologie, Kristalle und Physik unterbringen möchtest.

Ich würde als ersten Entwicklungsschritt einen funktionierenden logarithmischen Zoom-Prototyp bauen: vom Proton über Atom, Zelle, Mensch, Erde und Sonnensystem bis zur Milchstraße. Wenn sich dieser Zoom überzeugend anfühlt, lässt sich die komplette Skala anschließend erweitern.