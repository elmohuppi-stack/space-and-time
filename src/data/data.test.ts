import { describe, expect, it } from 'vitest';
import { SPACE_AXIS, SPACE_OBJECTS } from './space';
import { NOW_LOG, TIME_AXIS, TIME_EVENTS } from './time';

const byId = new Map(SPACE_OBJECTS.map((object) => [object.id, object]));

describe('size data', () => {
  it('derives the log coordinate from the value, never the other way round', () => {
    for (const object of SPACE_OBJECTS) {
      expect(object.log).toBeCloseTo(Math.log10(object.metres), 10);
    }
  });

  it('has the Sun at 10^9,14 m, not 10^11 or 10^13 as space.md claimed', () => {
    expect(byId.get('sonne')!.log).toBeCloseTo(9.14, 1);
  });

  it('lets the number of Earths inside the Sun fall out of the axis', () => {
    const delta = byId.get('sonne')!.log - byId.get('erde')!.log;
    expect(Math.pow(10, 3 * delta)).toBeCloseTo(1.3e6, -5);
  });

  it('labels every object with a unique id', () => {
    expect(new Set(SPACE_OBJECTS.map((object) => object.id)).size).toBe(SPACE_OBJECTS.length);
  });

  it('stays inside the axis', () => {
    for (const object of SPACE_OBJECTS) {
      expect(object.log).toBeGreaterThanOrEqual(SPACE_AXIS.min - 1e-9);
      expect(object.log).toBeLessThanOrEqual(SPACE_AXIS.max + 1e-9);
    }
  });
});

describe('time data', () => {
  it('uses absolute years, also for the future', () => {
    const whiteDwarf = TIME_EVENTS.find((event) => event.id === 'weisser-zwerg')!;
    expect(whiteDwarf.years).toBeGreaterThan(1.38e10);
    // +7,5 to +8 billion years from now, not +10 as time.md said
    expect(whiteDwarf.years / 1e9 - 13.8).toBeCloseTo(8, 0);
  });

  it('observed the first galaxies at about 300 million years, not 400 to 500', () => {
    const galaxies = TIME_EVENTS.find((event) => event.id === 'erste-galaxien')!;
    expect(galaxies.years).toBe(3e8);
    expect(galaxies.evidence).toBe('gemessen');
  });

  it('marks the first stars as modelled, because they were never observed', () => {
    expect(TIME_EVENTS.find((event) => event.id === 'erste-sterne')!.evidence).toBe('modellhaft');
  });

  it('has the peak of star formation, which time.md was missing', () => {
    expect(TIME_EVENTS.some((event) => event.id === 'gipfel-der-sterne')).toBe(true);
  });

  it('cannot separate Sun and Earth on the log axis', () => {
    const sun = TIME_EVENTS.find((event) => event.id === 'sonne')!;
    const earth = TIME_EVENTS.find((event) => event.id === 'erde')!;
    expect(Math.abs(sun.log - earth.log)).toBeLessThan(0.01);
  });

  it('spans from the Planck epoch to the black hole era', () => {
    const logs = TIME_EVENTS.map((event) => event.log);
    expect(Math.min(...logs)).toBeGreaterThanOrEqual(TIME_AXIS.min - 1e-9);
    expect(Math.max(...logs)).toBeLessThanOrEqual(TIME_AXIS.max + 1e-9);
    expect(TIME_AXIS.max - TIME_AXIS.min).toBeCloseTo(150.5, 1);
  });

  it('places today at 40 % of the journey', () => {
    const ratio = (NOW_LOG - TIME_AXIS.min) / (TIME_AXIS.max - TIME_AXIS.min);
    expect(ratio).toBeCloseTo(0.403, 2);
  });
});

// Werte, die beim Abgleich mit den Quellen (quellen.html) korrigiert wurden.
// Die Tests halten fest, was geprüft ist, damit es nicht unbemerkt zurückkippt.
describe('checked against sources', () => {
  const MPC = 3.0857e22;
  const timeById = new Map(TIME_EVENTS.map((event) => [event.id, event]));
  const yearsAgo = (id: string): number => 13.8e9 - timeById.get(id)!.years;

  it('gives the observable universe as a diameter of 93 billion light years', () => {
    const ly = 9.4607e15;
    expect(byId.get('beobachtbares-universum')!.metres / ly / 1e9).toBeCloseTo(93, -1);
  });

  it('gives Laniakea about 160 Mpc across (Tully et al. 2014)', () => {
    expect(byId.get('laniakea')!.metres / MPC).toBeGreaterThan(150);
    expect(byId.get('laniakea')!.metres / MPC).toBeLessThan(170);
  });

  it('keeps the Virgo cluster core at a few Mpc, below Laniakea', () => {
    const mpc = byId.get('virgo')!.metres / MPC;
    expect(mpc).toBeGreaterThan(2);
    expect(mpc).toBeLessThan(5);
  });

  it('dates the Great Oxidation 2.1 to 2.4 billion years ago', () => {
    expect(yearsAgo('sauerstoff')).toBeGreaterThan(2.1e9);
    expect(yearsAgo('sauerstoff')).toBeLessThan(2.4e9);
  });

  it('ends reionisation about one billion years after the Big Bang', () => {
    expect(timeById.get('reionisierung')!.years).toBeGreaterThan(0.9e9);
    expect(timeById.get('reionisierung')!.years).toBeLessThan(1.1e9);
  });

  it('lets the oceans go 1 to 1.5 billion years from now', () => {
    const fromNow = timeById.get('ozeane-verdunsten')!.years - 13.8e9;
    expect(fromNow).toBeGreaterThanOrEqual(1e9);
    expect(fromNow).toBeLessThanOrEqual(1.5e9);
  });

  it('refers to the draft files in no card note', () => {
    const notes = [...SPACE_OBJECTS, ...TIME_EVENTS].map((item) => item.note ?? '');
    for (const note of notes) expect(note).not.toMatch(/\b(space|time)\.md\b/);
  });
});
