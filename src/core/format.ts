/**
 * Number formatting for cosmological ranges. The rule of the project: store the
 * exponent, generate the word. Intl is not usable here – measured on node 22:
 *
 *   compact, de, 1e10  -> "10 Mrd."          (fine)
 *   compact, de, 1e34  -> "10.000.000.000.000 Bio."  (saturated suffix, wrong)
 *   compact, de, 1e100 -> 31 digits + " Bio."        (unreadable)
 *   scientific, de     -> "1E100"                    (not German, no superscript)
 *
 * German uses the long scale (Milliarde = 1e9, Billion = 1e12, Billiarde = 1e15),
 * English the short scale – another reason never to store a word.
 */

export type Locale = 'de' | 'en';

const SUPERS: Record<string, string> = {
  '-': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

/** "10^-35" -> "10⁻³⁵" */
export function superscript(n: number): string {
  return String(Math.trunc(n))
    .split('')
    .map((c) => SUPERS[c] ?? c)
    .join('');
}

/** Long scale (de) and short scale (en) names for 10^(3n). */
const NAMES: Record<Locale, Record<number, string>> = {
  de: {
    6: 'Million',
    9: 'Milliarde',
    12: 'Billion',
    15: 'Billiarde',
    18: 'Trillion',
    21: 'Trilliarde',
    24: 'Quadrillion',
    27: 'Quadrillarde',
    30: 'Quintillion',
    33: 'Quintillarde',
  },
  en: {
    6: 'million',
    9: 'billion',
    12: 'trillion',
    15: 'quadrillion',
    18: 'quintillion',
    21: 'sextillion',
    24: 'septillion',
    27: 'octillion',
    30: 'nonillion',
    33: 'decillion',
  },
};

/** SI prefixes that are actually used in everyday science. */
const SI: Record<string, string> = {
  '24': 'Y', '21': 'Z', '18': 'E', '15': 'P', '12': 'T', '9': 'G', '6': 'M', '3': 'k',
  '0': '', '-3': 'm', '-6': 'µ', '-9': 'n', '-12': 'p', '-15': 'f', '-18': 'a', '-21': 'z', '-24': 'y',
};

const nf = (locale: Locale, digits: number) =>
  new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-US', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  });

/** Split a log value into mantissa (1 … 10) and integer exponent. */
export function mantissaExponent(logValue: number): { mantissa: number; exponent: number } {
  const exponent = Math.floor(logValue + 1e-9);
  const mantissa = Math.pow(10, logValue - exponent);
  return { mantissa, exponent };
}

/** "1,38 · 10¹⁰" style. */
export function scientific(logValue: number, locale: Locale = 'de', digits = 2): string {
  const { mantissa, exponent } = mantissaExponent(logValue);
  const m = nf(locale, digits).format(mantissa);
  return m === '1' ? `10${superscript(exponent)}` : `${m} · 10${superscript(exponent)}`;
}

/**
 * Human length from log10(metres). Prefers a familiar unit, falls back to a power
 * of ten outside the readable range.
 */
export function formatLogLength(logMetres: number, locale: Locale = 'de'): string {
  const exp = Math.floor(logMetres + 1e-9);
  const n = nf(locale, exp >= 4 ? 0 : exp >= 1 ? 1 : 2);

  // km for 1 km … 10^8 m keeps planets and stars readable
  if (exp >= 3 && exp < 9) return `${n.format(Math.pow(10, logMetres - 3))} km`;
  if (exp >= 9 && exp < 13) return `${n.format(Math.pow(10, logMetres - 9))} Gm`;
  if (exp >= 13 && exp < 16) return `${n.format(Math.pow(10, logMetres - 12))} Tm`;
  if (exp >= 16) return `${scientific(logMetres, locale)} m`;

  if (exp >= -2 && exp < 3) {
    const prefix = SI[3 * Math.floor(exp / 3)] ?? '';
    return `${n.format(Math.pow(10, logMetres - 3 * Math.floor(exp / 3)))} ${prefix}m`;
  }
  for (const e of [0, -3, -6, -9, -12, -15, -18, -21, -24]) {
    if (exp <= e) {
      const value = Math.pow(10, logMetres - e);
      if (value >= 1) return `${nf(locale, value >= 100 ? 0 : 1).format(value)} ${SI[e]}m`;
    }
  }
  return `${scientific(logMetres, locale)} m`;
}

/**
 * Human duration from log10(years). Below one year it switches to seconds, so the
 * early universe reads "3 min" and "10⁻⁴³ s" instead of "0,00 Jahre". Above ~10^33
 * it uses powers of ten, because the scale names run out and Intl saturates.
 */
const YEAR_SECONDS = 3.15576e7;

export function formatLogSeconds(logSeconds: number, locale: Locale = 'de'): string {
  const ladder = [
    { e: 0, u: 's' },
    { e: Math.log10(60), u: 'min' },
    { e: Math.log10(3600), u: 'h' },
    { e: Math.log10(86400), u: 'd' },
  ];
  let pick = ladder[0];
  for (const candidate of ladder) if (logSeconds >= candidate.e - 1e-9) pick = candidate;
  const value = Math.pow(10, logSeconds - pick.e);
  if (value < 1e-3) return `${scientific(logSeconds, locale)} s`;
  const digits = value >= 100 ? 0 : value >= 10 ? 1 : value >= 2 ? 1 : 2;
  return `${nf(locale, digits).format(value)} ${pick.u}`;
}

/** German plural: Million → Millionen, Milliarde → Milliarden. */
function pluralDe(name: string, value: number): string {
  if (Math.abs(value - 1) <= 0.02) return name;
  return name.endsWith('ion') ? `${name}en` : `${name}n`;
}

export function formatLogYears(logYears: number, locale: Locale = 'de'): string {
  if (logYears < 0) return formatLogSeconds(logYears + Math.log10(YEAR_SECONDS), locale);
  const unit = locale === 'de' ? 'Jahre' : 'years';
  const { exponent } = mantissaExponent(logYears);
  const words = NAMES[locale];
  // largest word step (multiple of 3) that leaves the mantissa in [1, 1000)
  const step = Math.floor(exponent / 3) * 3;
  if (step >= 6 && step <= 33 && words[step]) {
    const value = Math.pow(10, logYears - step);
    const digits = value >= 100 ? 0 : value >= 10 ? 1 : 2;
    const name = locale === 'de' ? pluralDe(words[step], value) : words[step];
    return `${nf(locale, digits).format(value)} ${name} ${unit}`;
  }
  if (exponent <= 5) {
    const value = Math.pow(10, logYears);
    const digits = value >= 100 ? 0 : value >= 10 ? 1 : 2;
    const singular = locale === 'de' ? 'Jahr' : 'year';
    return `${nf(locale, digits).format(value)} ${value === 1 ? singular : unit}`;
  }
  return `${scientific(logYears, locale)} ${unit}`;
}

/** "10^7 m" as superscript label, for the axis itself. */
export function decadeLabel(exponent: number, locale: Locale = 'de'): string {
  void locale;
  return `10${superscript(exponent)}`;
}

/** Progress in percent, formatted per locale, always with one digit. */
export function percent(fraction: number, locale: Locale = 'de'): string {
  return `${new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 1 }).format(fraction * 100)} %`;
}
