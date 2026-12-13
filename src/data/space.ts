/**
 * Objects on the size axis. Only the value in metres is stored – the log
 * coordinate is derived, because hand-typed exponents are how `space.md` ended up
 * giving the Sun 10^11 m in the table and 10^13 m in the UI list.
 */

export type Evidence = 'gemessen' | 'abgeleitet' | 'modellhaft' | 'theoretisch';

export interface SizeObject {
  id: string;
  label: string;
  /** diameter in metres */
  metres: number;
  evidence: Evidence;
  /** short honest note, shown on the card */
  note?: string;
  tone?: string;
}

export interface SizedObject extends SizeObject {
  /** log10(metres) – the only coordinate the renderer uses */
  log: number;
}

const RAW: SizeObject[] = [
  { id: 'plancklaenge', label: 'Planck-Länge', metres: 1.616e-35, evidence: 'theoretisch', note: 'Ab hier versagt die Physik, kein nachgewiesenes kleinstes Teilchen.', tone: '#8a6bd1' },
  { id: 'quark', label: 'Quark', metres: 1e-19, evidence: 'gemessen', note: 'Obergrenze aus Streuexperimenten (Kompositheitsgrenze) – eine Nachweisgrenze, keine Größe.', tone: '#c2a4ff' },
  { id: 'elektron', label: 'Elektron', metres: 1e-22, evidence: 'gemessen', note: 'Punktförmig bis unter 10⁻²² m (modellabhängige Grenze); der klassische Radius ist überholt.', tone: '#9fd0ff' },
  { id: 'proton', label: 'Proton', metres: 1.7e-15, evidence: 'gemessen', note: 'Durchmesser; der Ladungsradius beträgt 0,84 fm.', tone: '#ffd27f' },
  { id: 'atomkern-gold', label: 'Goldkern', metres: 1.4e-14, evidence: 'gemessen', tone: '#ffb36b' },
  { id: 'wasserstoff', label: 'Wasserstoffatom', metres: 1.06e-10, evidence: 'gemessen', note: 'Doppelter Bohr-Radius (0,529 Å); Atome haben keine scharfe Kante.', tone: '#7fd6ff' },
  { id: 'nanoroesrchen', label: 'Kohlenstoffnanoröhrchen', metres: 1e-9, evidence: 'gemessen', note: 'Durchmesser – die Länge erreicht Millimeter.', tone: '#8affc1' },
  { id: 'dna', label: 'DNA (Durchmesser)', metres: 2e-9, evidence: 'gemessen', tone: '#b6ff8a' },
  { id: 'virus', label: 'Virus (Influenza)', metres: 1e-7, evidence: 'gemessen', note: 'Influenza-Viren messen 80–120 nm.', tone: '#ff9ecb' },
  { id: 'bakterium', label: 'E. coli', metres: 1e-6, evidence: 'gemessen', tone: '#a8ff9e' },
  { id: 'zelle', label: 'Menschliche Zelle', metres: 1e-5, evidence: 'gemessen', tone: '#ffe08a' },
  { id: 'haar', label: 'Haar (Durchmesser)', metres: 7e-5, evidence: 'gemessen', tone: '#d9c39a' },
  { id: 'staubkorn', label: 'Staubkorn', metres: 1e-4, evidence: 'gemessen', tone: '#cfcfcf' },
  { id: 'regentropfen', label: 'Regentropfen', metres: 2e-3, evidence: 'gemessen', tone: '#8fd0ff' },
  { id: 'ameise', label: 'Ameise', metres: 2e-3, evidence: 'gemessen', tone: '#c8a06a' },
  { id: 'apfel', label: 'Apfel', metres: 8e-2, evidence: 'gemessen', tone: '#ff8f8f' },
  { id: 'mensch', label: 'Mensch', metres: 1.75, evidence: 'gemessen', tone: '#ffd9a8' },
  { id: 'blauwal', label: 'Blauwal', metres: 3e1, evidence: 'gemessen', tone: '#7fb0ff' },
  { id: 'mount-everest', label: 'Mount Everest', metres: 8849, evidence: 'gemessen', tone: '#b9c9d6' },
  { id: 'grand-canyon', label: 'Grand Canyon (Breite)', metres: 2.9e4, evidence: 'gemessen', note: 'An der breitesten Stelle, sonst deutlich schmaler.', tone: '#d6a97f' },
  { id: 'mond', label: 'Mond', metres: 3.474e6, evidence: 'gemessen', tone: '#cfd6dd' },
  { id: 'erde', label: 'Erde', metres: 1.2742e7, evidence: 'gemessen', note: 'Mittlerer Durchmesser; am Äquator sind es 12.756 km.', tone: '#5fb3ff' },
  { id: 'jupiter', label: 'Jupiter', metres: 1.398e8, evidence: 'gemessen', note: 'Mittlerer Durchmesser; am Äquator sind es 142.984 km.', tone: '#e8b47c' },
  { id: 'sonne', label: 'Sonne', metres: 1.3927e9, evidence: 'gemessen', note: 'Durchmesser 1,39 Mio. km, das sind 109 Erddurchmesser.', tone: '#ffd257' },
  { id: 'beteigeuze', label: 'Beteigeuze', metres: 1.06e12, evidence: 'modellhaft', note: 'Radius 764 (+116/−62) Sonnenradien nach Joyce u. a. 2020; ein veränderlicher Stern ohne scharfe Kante, andere Methoden geben andere Werte.', tone: '#ff7a5c' },
  { id: 'erdorbit', label: 'Erdbahn (Durchmesser)', metres: 3e11, evidence: 'gemessen', note: '2 AE.', tone: '#9fb6ff' },
  { id: 'heliosphaere', label: 'Heliopause (Abstand)', metres: 1.82e13, evidence: 'gemessen', note: 'Voyager 1 hat sie 2012 in 121 AE Entfernung durchquert – der Abstand zur Sonne in dieser Richtung, nicht der Durchmesser.', tone: '#7fe0d0' },
  { id: 'oortsche-wolke', label: 'Oortsche Wolke (Radius)', metres: 1.5e16, evidence: 'modellhaft', note: 'Äußerer Rand bei etwa 100.000 AE (Schätzungen 50.000–200.000); nicht direkt beobachtet, aus Kometenbahnen abgeleitet.', tone: '#6f7fb0' },
  { id: 'lichtjahr', label: '1 Lichtjahr', metres: 9.461e15, evidence: 'abgeleitet', note: 'Definition über Lichtgeschwindigkeit und Julianisches Jahr.', tone: '#ffffff' },
  { id: 'proxima', label: 'Proxima Centauri (Entfernung)', metres: 4.017e16, evidence: 'gemessen', note: '4,25 Lj – der nächste Stern.', tone: '#ffb0a0' },
  { id: 'milchstrasse', label: 'Milchstraße', metres: 9.5e20, evidence: 'abgeleitet', note: 'Sichtbare Scheibe; der Halo ist deutlich größer.', tone: '#cfa8ff' },
  { id: 'lokale-gruppe', label: 'Lokale Gruppe', metres: 9.3e22, evidence: 'abgeleitet', tone: '#a8c6ff' },
  { id: 'virgo', label: 'Virgo-Haufen', metres: 1.1e23, evidence: 'abgeleitet', note: 'Kerngebiet mit rund 3,5 Mpc Durchmesser (Virialradius 1,8–2,2 Mpc), etwa 17 Mpc entfernt.', tone: '#ffd9a0' },
  { id: 'laniakea', label: 'Laniakea', metres: 4.9e24, evidence: 'abgeleitet', note: 'Galaxien-Superhaufen, rund 160 Mpc (520 Mio. Lj) im Durchmesser; erst 2014 über die Strömung der Galaxien abgegrenzt.', tone: '#9affd0' },
  { id: 'beobachtbares-universum', label: 'Beobachtbares Universum', metres: 8.8e26, evidence: 'abgeleitet', note: 'Durchmesser 93 Mrd. Lj; der Radius beträgt 46,5 Mrd. Lj (4,4·10²⁶ m). Das Universum insgesamt ist vermutlich größer.', tone: '#ffe9a8' },
];

export const SPACE_OBJECTS: SizedObject[] = RAW.map((object) => ({
  ...object,
  log: Math.log10(object.metres),
}));

export const SPACE_AXIS = {
  min: Math.log10(1.616e-35),
  max: Math.log10(8.8e26),
};
