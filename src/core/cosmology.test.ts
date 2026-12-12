import { describe, expect, it } from 'vitest';
import { cmbKelvin, epochColor, kelvinToRgb, radiationGlow, skyGlow, starLightDensity } from './cosmology';
import { NOW_LOG } from '../data/time';

/** rgb(...) back into numbers */
const parse = (css: string): number[] => css.match(/\d+/g)!.map(Number);

describe('cmb temperature', () => {
  it('is 2,725 K today', () => {
    expect(cmbKelvin(NOW_LOG)).toBeCloseTo(2.725, 3);
  });

  it('hits recombination at about 3000 K', () => {
    expect(cmbKelvin(5.576)).toBeCloseTo(3000, -1);
  });

  it('is hot in the first minutes', () => {
    expect(cmbKelvin(Math.log10(180 / 3.15576e7))).toBeGreaterThan(1e8);
  });

  it('falls monotonically towards the future', () => {
    const samples = [6, 8, 10.14, 11, 13].map(cmbKelvin);
    for (let i = 1; i < samples.length; i++) expect(samples[i]).toBeLessThan(samples[i - 1]);
  });

  it('never goes below the de Sitter floor', () => {
    expect(cmbKelvin(40)).toBeGreaterThanOrEqual(1e-30);
  });
});

describe('star light density', () => {
  it('peaks at z = 2, which is 3,3 billion years after the Big Bang', () => {
    expect(starLightDensity(9.52)).toBeCloseTo(1, 6);
    expect(starLightDensity(9.0)).toBeLessThan(1);
    expect(starLightDensity(10.14)).toBeLessThan(1);
  });

  it('is essentially dark at 10^14 years and later', () => {
    expect(starLightDensity(14)).toBeLessThan(0.01);
    expect(starLightDensity(100)).toBe(0);
  });

  it('is zero before the first stars', () => {
    expect(starLightDensity(5)).toBe(0);
  });
});

describe('light sources', () => {
  it('is bright in the first minutes because the background itself glows', () => {
    expect(radiationGlow(-10)).toBe(1);
    expect(radiationGlow(4.7)).toBe(1);
    expect(skyGlow(Math.log10(180 / 3.15576e7))).toBe(1);
  });

  it('goes dark in the dark ages, before the first stars', () => {
    expect(radiationGlow(7)).toBeLessThanOrEqual(0.1);
    expect(skyGlow(7)).toBeLessThan(0.2);
  });

  it('lets starlight take over and peak at z = 2', () => {
    expect(skyGlow(9.52)).toBeCloseTo(1, 6);
    expect(starLightDensity(9.52)).toBe(1);
  });

  it('ends black at 10^14 years and beyond', () => {
    expect(skyGlow(14)).toBeLessThan(0.01);
    expect(skyGlow(100)).toBe(0);
  });
});

describe('colours', () => {
  it('maps a warm kelvin to a red-ish colour and a hot one to a blue-ish one', () => {
    const [rLow, , bLow] = kelvinToRgb(1500);
    const [rHigh, , bHigh] = kelvinToRgb(12000);
    expect(rLow).toBeGreaterThan(bLow);
    expect(bHigh).toBeGreaterThan(rHigh);
  });

  it('produces a css colour string', () => {
    expect(epochColor(8.5)).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
  });

  it('paints the hot early universe blue-white, not red', () => {
    const [r, , b] = parse(epochColor(-5, 1));
    expect(b).toBeGreaterThan(r);
  });

  it('paints the peak of starlight as warm starlight, not as a 1000 K clamp', () => {
    const [r, g, b] = parse(epochColor(9.52, 1));
    expect(r).toBeGreaterThan(240);
    expect(g).toBeLessThan(r);
    expect(b).toBeLessThan(g);
  });

  it('ends black when nothing shines any more', () => {
    const [r, g, b] = parse(epochColor(100, 0.04));
    expect(Math.max(r, g, b)).toBeLessThan(14);
  });
});
