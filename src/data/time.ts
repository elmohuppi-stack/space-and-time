/**
 * Events on the time axis. Values are absolute: years since the Big Bang, also
 * for the future – `time.md` mixed "seit Urknall" with "+X Jahre" in one column,
 * which breaks the axis at "heute". The log coordinate is derived, not typed.
 */

export type TimeEvidence =
  | 'gemessen'
  | 'abgeleitet'
  | 'modellhaft'
  | 'extrapoliert'
  | 'spekulativ'
  | 'theoretisch';

export type Era = 'geburt' | 'struktur' | 'sterne' | 'heimat' | 'ende' | 'dunkelheit';

export interface TimeEvent {
  id: string;
  label: string;
  /** years since the Big Bang */
  years: number;
  era: Era;
  evidence: TimeEvidence;
  /** short honest note, shown on the card */
  note?: string;
  tone?: string;
}

export interface DatedEvent extends TimeEvent {
  /** log10(years) – the only coordinate the renderer uses */
  log: number;
}

const SECOND_IN_YEARS = 1 / 3.15576e7;
const s = (seconds: number): number => seconds * SECOND_IN_YEARS;

const RAW: TimeEvent[] = [
  { id: 'planck-aera', label: 'Planck-Ära', years: s(1e-43), era: 'geburt', evidence: 'theoretisch', note: 'Grenze der Physik. t = 0 liegt auf einer Log-Achse bei −∞ und ist hier nicht darstellbar.', tone: '#ffffff' },
  { id: 'inflation', label: 'Inflation', years: s(1e-36), era: 'geburt', evidence: 'spekulativ', note: 'Löscht Horizont- und Flachheitsproblem, aber nicht beobachtet.', tone: '#d8c8ff' },
  { id: 'elektroschwach', label: 'Elektroschwacher Übergang', years: s(1e-12), era: 'geburt', evidence: 'abgeleitet', note: 'Das Higgs-Feld verleiht Teilchen Masse.', tone: '#b8a8ff' },
  { id: 'hadronen', label: 'Erste Protonen und Neutronen', years: s(1e-6), era: 'geburt', evidence: 'modellhaft', tone: '#9fd0ff' },
  { id: 'neutrinos', label: 'Neutrinos entkoppeln', years: s(1), era: 'geburt', evidence: 'abgeleitet', note: 'Ein kosmischer Neutrino-Hintergrund ist vorhergesagt, aber noch nicht gemessen.', tone: '#8fd0ff' },
  { id: 'nukleosynthese', label: 'Leichte Atomkerne (BBN)', years: s(180), era: 'geburt', evidence: 'gemessen', note: 'Vorhergesagte Häufigkeiten von H, He und Li stimmen – der stärkste Beleg des Urknalls.', tone: '#ffd27f' },
  { id: 'gleichheit', label: 'Materie übernimmt', years: 5e4, era: 'struktur', evidence: 'abgeleitet', note: 'Materie-Strahlung-Gleichheit bei z ≈ 3400.', tone: '#c8d6ff' },
  { id: 'erste-atome', label: 'Erste Atome, Universum durchsichtig', years: 3.77e5, era: 'struktur', evidence: 'gemessen', note: 'Rekombination bei z = 1090 – das ist der CMB, den wir sehen.', tone: '#ff9d6b' },
  { id: 'dunkles-zeitalter', label: 'Dunkles Zeitalter', years: 1e7, era: 'struktur', evidence: 'abgeleitet', note: 'Keine Sterne, nur neutraler Wasserstoff; 21-cm-Signale werden gesucht.', tone: '#3a3f6b' },
  { id: 'erste-sterne', label: 'Erste Sterne (Population III)', years: 2e8, era: 'sterne', evidence: 'modellhaft', note: 'Nie direkt beobachtet – Simulationen und umstrittene JWST-Kandidaten.', tone: '#c2f0ff' },
  { id: 'erste-galaxien', label: 'Erste Galaxien', years: 3e8, era: 'sterne', evidence: 'gemessen', note: 'Die frühesten bestätigten Galaxien liegen bei z ≈ 14,3–14,4, rund 280–300 Mio. Jahre nach dem Urknall (JADES-GS-z14-0, MoM-z14). Der Rekord fällt vermutlich weiter.', tone: '#a8e0ff' },
  { id: 'reionisierung', label: 'Reionierung abgeschlossen', years: 1e9, era: 'sterne', evidence: 'gemessen', note: 'Abgeschlossen bei z ≈ 5,5–6, rund 1 Mrd. Jahre nach dem Urknall; die Mitte lag nach Planck bei z ≈ 7,7.', tone: '#8ab8ff' },
  { id: 'gipfel-der-sterne', label: 'Gipfel der Sternentstehung', years: 3.3e9, era: 'sterne', evidence: 'gemessen', note: 'z ≈ 2: hier ist das Universum am hellsten – der Höhepunkt der Reise.', tone: '#fff0b8' },
  { id: 'sonne', label: 'Die Sonne zündet', years: 9.23e9, era: 'heimat', evidence: 'gemessen', note: 'Vor 4,57 Mrd. Jahren, datiert aus Meteoriten.', tone: '#ffd257' },
  { id: 'erde', label: 'Die Erde entsteht', years: 9.26e9, era: 'heimat', evidence: 'gemessen', note: 'Auf der Log-Achse von der Sonne nicht zu trennen: 0,002 Dekaden.', tone: '#5fb3ff' },
  { id: 'erstes-leben', label: 'Erstes Leben', years: 9.9e9, era: 'heimat', evidence: 'abgeleitet', note: 'Spanne 9,3–10,3 Mrd. J.; sicher erst mit Stromatolithen vor 3,5 Mrd. J.', tone: '#8affc1' },
  { id: 'sauerstoff', label: 'Sauerstoff im Himmel', years: 1.15e10, era: 'heimat', evidence: 'gemessen', note: 'Große Oxidation vor etwa 2,4–2,1 Mrd. Jahren.', tone: '#b6ff8a' },
  { id: 'kambrische-explosion', label: 'Kambrische Explosion', years: 1.326e10, era: 'heimat', evidence: 'gemessen', tone: '#9affd0' },
  { id: 'heute', label: 'Heute', years: 1.38e10, era: 'heimat', evidence: 'gemessen', note: '13,8 Mrd. J. nach Planck – bei 40,3 % der Achse. Der Rest liegt vor uns.', tone: '#ffffff' },
];

const FUTURE: TimeEvent[] = [
  { id: 'ozeane-verdunsten', label: 'Ozeane verdunsten', years: 1.5e10, era: 'ende', evidence: 'modellhaft', note: '+1 bis +1,5 Mrd. J., je nach Modell: Die Sonne wird heller, die Atmosphäre kippt in ein „feuchtes Treibhaus“.', tone: '#ff8f5c' },
  { id: 'andromeda', label: 'Milchstraße trifft Andromeda (vielleicht)', years: 1.8e10, era: 'ende', evidence: 'modellhaft', note: 'Lange galt die Kollision in 4–5 Mrd. Jahren als sicher; nach Sawala u. a. 2025 liegt die Wahrscheinlichkeit binnen 10 Mrd. Jahren nur bei etwa 50 %. Die Sonne ist dann noch kein Roter Riese.', tone: '#d8b8ff' },
  { id: 'roter-riese', label: 'Sonne als Roter Riese', years: 1.92e10, era: 'ende', evidence: 'modellhaft', note: '+5,4 Mrd. J.', tone: '#ff6b4a' },
  { id: 'weisser-zwerg', label: 'Weißer Zwerg', years: 2.18e10, era: 'ende', evidence: 'modellhaft', note: '+7,5 bis +8 Mrd. J.: Die Hülle ist als planetarischer Nebel abgestoßen, der Kern bleibt.', tone: '#cfe6ff' },
  { id: 'sternentstehung-endet', label: 'Sternentstehung endet', years: 1e14, era: 'ende', evidence: 'extrapoliert', note: 'Nach etwa 10¹⁴ Jahren (100 Billionen) ist das Gas aufgebraucht; danach leuchten nur noch Reste.', tone: '#6f7fb0' },
  { id: 'protonenzerfall', label: 'Protonenzerfall, falls er existiert', years: 1e35, era: 'dunkelheit', evidence: 'spekulativ', note: 'Gemessen ist nur die Untergrenze τ > 2,4·10³⁴ J.; GUT-Modelle sagen 10³¹–10³⁶ J.', tone: '#ff9ecb' },
  { id: 'loecher-aera', label: 'Ära der Schwarzen Löcher', years: 1e40, era: 'dunkelheit', evidence: 'spekulativ', note: 'Nur noch entartete Reste und Schwarze Löcher – falls Protonen stabil sind, viel später.', tone: '#3a3f6b' },
  { id: 'verdampfung', label: 'Letzte Schwarze Löcher verdampfen', years: 1e100, era: 'dunkelheit', evidence: 'spekulativ', note: 't ≈ 2,1·10⁶⁷ J · (M/M☉)³; bei 4·10¹⁰ M☉ sind das ~10⁹⁹ J.', tone: '#2b2f52' },
];

export const TIME_EVENTS: DatedEvent[] = [...RAW, ...FUTURE].map((event) => ({
  ...event,
  log: Math.log10(event.years),
}));

/** log10(years): -50.5 (Planck time) … +100 = 150.5 decades */
export const TIME_AXIS = {
  min: Math.log10(s(1e-43)),
  max: 100,
};

export const NOW_LOG = Math.log10(1.38e10);

export const ERAS: { id: Era; label: string }[] = [
  { id: 'geburt', label: 'Geburt' },
  { id: 'struktur', label: 'Struktur' },
  { id: 'sterne', label: 'Sternenlicht' },
  { id: 'heimat', label: 'Heimat' },
  { id: 'ende', label: 'Das Ende' },
  { id: 'dunkelheit', label: 'Dunkelheit' },
];
