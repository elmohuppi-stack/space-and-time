/**
 * The three curves that drive the whole look of the time app – no photographs of
 * the far future exist, so colour and brightness come from physics instead.
 *
 * Temperatures are anchored, not derived from T ∝ t^(-1/2): that approximation is
 * off by a factor of 2–3 in the radiation era, because the number of effective
 * degrees of freedom (g*) changes several times.
 */

import { NOW_LOG } from '../data/time';

/** (log10 years since Big Bang, temperature in Kelvin) */
const TEMPERATURE_ANCHORS: [number, number][] = [
  [-50.5, 1.4e32],
  [-43.5, 1e27],
  [-19.5, 1.5e15],
  [-13.5, 2e12],
  [-7.5, 1e10],
  [-5.24, 1e9],
  [4.7, 9.3e3],
  [5.576, 3e3],
  [NOW_LOG, 2.725],
];

/** e-folding time of the de Sitter phase, in years: 1 / (H0 · sqrt(OmegaLambda)) */
const DE_SITTER_YEARS = 1.75e10;
/** the vacuum itself has a temperature floor */
const DE_SITTER_KELVIN = 1e-30;

/** Cosmic background temperature at a log10(years) position. */
export function cmbKelvin(logYears: number): number {
  const now = TEMPERATURE_ANCHORS[TEMPERATURE_ANCHORS.length - 1];
  if (logYears >= now[0]) {
    const years = Math.pow(10, logYears) - Math.pow(10, now[0]);
    return Math.max(DE_SITTER_KELVIN, now[1] * Math.exp(-years / DE_SITTER_YEARS));
  }
  for (let i = 0; i < TEMPERATURE_ANCHORS.length - 1; i++) {
    const [x0, y0] = TEMPERATURE_ANCHORS[i];
    const [x1, y1] = TEMPERATURE_ANCHORS[i + 1];
    if (logYears <= x1) {
      const t = (logYears - x0) / (x1 - x0);
      // interpolate in log space: straight lines between anchors look wrong
      return Math.pow(10, Math.log10(y0) + t * (Math.log10(y1) - Math.log10(y0)));
    }
  }
  return TEMPERATURE_ANCHORS[0][1];
}

/** (log10 years, relative star-light density 0…1) */
const LIGHT_ANCHORS: [number, number][] = [
  [8.0, 0],
  [8.5, 0.12],
  [9.0, 0.45],
  [9.52, 1],
  [10.0, 0.55],
  [10.14, 0.42],
  [10.5, 0.3],
  [11.0, 0.16],
  [12.5, 0.05],
  [14, 0.005],
  [16, 0],
  [100, 0],
];

/**
 * How much starlight fills the sky. Peaks at z ≈ 2 (3.3 billion years after the
 * Big Bang), so the app is brightest in the middle of the journey and dies to
 * black on the way out – an arc that comes out of the data, not out of art.
 */
export function starLightDensity(logYears: number): number {
  return interpolate(LIGHT_ANCHORS, logYears);
}

function interpolate(anchors: [number, number][], x: number): number {
  if (x <= anchors[0][0]) return anchors[0][1];
  for (let i = 0; i < anchors.length - 1; i++) {
    const [x0, y0] = anchors[i];
    const [x1, y1] = anchors[i + 1];
    if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return anchors[anchors.length - 1][1];
}

/**
 * How much of the sky is the hot background itself. Until matter-radiation
 * equality (log t ≈ 4.7) the universe IS the light source – starlight only takes
 * over much later. Without this the first minutes render black, which is wrong.
 */
const RADIATION_ANCHORS: [number, number][] = [
  [-50.5, 1],
  [4.7, 1],
  [5.576, 0.62],
  [7, 0.1],
  [8.3, 0],
  [100, 0],
];

export function radiationGlow(logYears: number): number {
  return interpolate(RADIATION_ANCHORS, logYears);
}

/** Brightness of the scene: whichever light source dominates at that time. */
export function skyGlow(logYears: number): number {
  return Math.max(radiationGlow(logYears), starLightDensity(logYears));
}

/**
 * Kelvin to sRGB, after Tanner Helland's approximation, clamped to the range the
 * app uses. Only the hue of a black body – brightness is handled separately.
 */
export function kelvinToRgb(kelvin: number): [number, number, number] {
  const t = Math.min(40000, Math.max(1000, kelvin)) / 100;
  let red: number;
  let green: number;
  let blue: number;

  if (t <= 66) {
    red = 255;
    green = 99.4708025861 * Math.log(t) - 161.1195681661;
  } else {
    red = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    green = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  }
  if (t >= 66) blue = 255;
  else if (t <= 19) blue = 0;
  else blue = 138.5177312231 * Math.log(t - 10) - 305.0447927307;

  const clamp = (v: number): number => Math.round(Math.min(255, Math.max(0, v)));
  return [clamp(red), clamp(green), clamp(blue)];
}

/** Average colour of starlight, used once the background itself has cooled away. */
const STARLIGHT_TINT: [number, number, number] = [255, 236, 214];

/**
 * CSS colour of the sky at a cosmic epoch. While the background is still hot
 * (before and around recombination) it is a black body; once the CMB has cooled
 * below what the eye can see, the tint comes from starlight instead – dimmed by
 * how much of it is left. Without this split the peak of star formation would be
 * painted deep red, because kelvinToRgb clamps at 1000 K.
 */
export function epochColor(logYears: number, dim = 1): string {
  const kelvin = cmbKelvin(logYears);
  const [r, g, b] = kelvinToRgb(kelvin);
  const glowShare = Math.min(1, Math.max(0, (kelvin - 300) / 500));
  const mix = (blackbody: number, star: number): number =>
    Math.round((blackbody * glowShare + star * (1 - glowShare)) * dim);
  return `rgb(${mix(r, STARLIGHT_TINT[0])}, ${mix(g, STARLIGHT_TINT[1])}, ${mix(b, STARLIGHT_TINT[2])})`;
}
