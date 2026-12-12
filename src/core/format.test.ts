import { describe, expect, it } from 'vitest';
import { decadeLabel, formatLogLength, formatLogSeconds, formatLogYears, mantissaExponent, superscript } from './format';
import { TIME_AXIS } from '../data/time';

const log = (value: number): number => Math.log10(value);

describe('superscripts', () => {
  it('renders negative exponents', () => {
    expect(superscript(-43)).toBe('⁻⁴³');
    expect(decadeLabel(7)).toBe('10⁷');
  });
});

describe('lengths', () => {
  it('uses kilometres for planets', () => {
    expect(formatLogLength(log(1.2742e7))).toBe('12.742 km');
  });

  it('uses femtometres for a proton', () => {
    expect(formatLogLength(log(1.7e-15))).toBe('1,7 fm');
  });

  it('uses nanometres for DNA', () => {
    expect(formatLogLength(log(2e-9))).toBe('2 nm');
  });

  it('falls back to powers of ten below the SI ladder', () => {
    expect(formatLogLength(log(1.616e-35))).toBe('1,62 · 10⁻³⁵ m');
  });

  it('does not use metres with five digits', () => {
    expect(formatLogLength(log(1.3927e9))).toContain('Gm');
  });
});

describe('durations in the german long scale', () => {
  it('names billions of years correctly', () => {
    expect(formatLogYears(log(1.38e10))).toBe('13,8 Milliarden Jahre');
  });

  it('knows that a german Billion is 10^12', () => {
    expect(formatLogYears(14)).toBe('100 Billionen Jahre');
    expect(formatLogYears(14, 'en')).toBe('100 trillion years');
  });

  it('switches to powers of ten beyond the scale names', () => {
    expect(formatLogYears(100)).toBe('10¹⁰⁰ Jahre');
  });

  it('keeps millions readable', () => {
    expect(formatLogYears(log(3e8))).toBe('300 Millionen Jahre');
  });

  it('speaks of one year in singular', () => {
    expect(formatLogYears(0)).toBe('1 Jahr');
  });

  it('leaves the early universe in seconds instead of printing 0,00 Jahre', () => {
    expect(formatLogYears(log(180 / 3.15576e7))).toBe('3 min');
    expect(formatLogYears(log(5.7e-6))).toBe('3 min');
    expect(formatLogYears(TIME_AXIS.min)).toBe('10⁻⁴³ s');
  });
});

describe('seconds ladder', () => {
  it('prefers minutes, hours and days when they fit', () => {
    expect(formatLogSeconds(log(180))).toBe('3 min');
    expect(formatLogSeconds(log(7200))).toBe('2 h');
    expect(formatLogSeconds(log(172800))).toBe('2 d');
    expect(formatLogSeconds(log(9))).toBe('9 s');
  });
});

describe('mantissa split', () => {
  it('splits a log value into 1…10 and an integer exponent', () => {
    const split = mantissaExponent(log(1.38e10));
    expect(split.exponent).toBe(10);
    expect(split.mantissa).toBeCloseTo(1.38, 6);
  });
});
