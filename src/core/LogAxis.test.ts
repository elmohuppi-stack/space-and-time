import { describe, expect, it } from 'vitest';
import { LogAxis, anchorForZoom, clampWindow, decadeIndex, fromPx, linearWarp, panBy, pxPerDecade, toPx } from './LogAxis';
import { SPACE_AXIS } from '../data/space';
import { NOW_LOG, TIME_AXIS } from '../data/time';

const space = new LogAxis(SPACE_AXIS.min, SPACE_AXIS.max, 'm');
const time = new LogAxis(TIME_AXIS.min, TIME_AXIS.max, 'Jahre');
const limits = { minHalf: 0.4, maxHalf: space.decades / 2 };

describe('axis spans', () => {
  it('covers 61.7 decades of size', () => {
    expect(space.decades).toBeCloseTo(61.73, 1);
  });

  it('covers 150.5 decades of time, so one decade per second is a 2.5 minute tour', () => {
    expect(time.decades).toBeCloseTo(150.5, 1);
    expect(Math.round(time.decades)).toBe(150);
  });

  it('puts today at 40 % of the time axis, leaving 60 % for the future', () => {
    expect(time.ratio(NOW_LOG)).toBeCloseTo(0.403, 2);
    expect(decadeIndex(time, NOW_LOG)).toBe(61);
  });
});

describe('screen mapping', () => {
  const window = { center: 7, half: 3 };
  const width = 900;

  it('maps the centre to the middle', () => {
    expect(toPx(7, window, width)).toBeCloseTo(450, 6);
  });

  it('is invertible', () => {
    for (const value of [-2, 3.5, 7, 9.4]) {
      expect(fromPx(toPx(value, window, width), window, width)).toBeCloseTo(value, 9);
    }
  });

  it('spreads one decade over width / (2 * half) pixels', () => {
    expect(pxPerDecade(width, window)).toBe(150);
    expect(toPx(8, window, width) - toPx(7, window, width)).toBeCloseTo(150, 6);
  });
});

describe('clamping', () => {
  it('never lets the window leave the axis', () => {
    const result = clampWindow(space, { center: -500, half: 10 }, limits);
    expect(result.center).toBe(space.min + 10);
    const other = clampWindow(space, { center: 500, half: 2 }, limits);
    expect(other.center).toBe(space.max - 2);
  });

  it('centres the axis once the window is wider than the axis', () => {
    const result = clampWindow(space, { center: 0, half: space.decades }, limits);
    expect(result.center).toBeCloseTo((space.min + space.max) / 2, 6);
  });

  it('respects the minimum zoom depth', () => {
    expect(clampWindow(space, { center: 0, half: 0.01 }, limits).half).toBeGreaterThanOrEqual(limits.minHalf);
  });
});

describe('zoom to cursor', () => {
  it('keeps the value under the cursor in place', () => {
    const width = 1000;
    const before = { center: 0, half: 4 };
    const cursor = 730;
    const after = anchorForZoom(before, 1.5, cursor, width);
    expect(toPx(fromPx(cursor, before, width), after, width)).toBeCloseTo(cursor, 6);
  });

  it('shrinks the view when half gets smaller', () => {
    const after = anchorForZoom({ center: 0, half: 4 }, 2, 500, 1000);
    expect(pxPerDecade(1000, after)).toBe(250);
  });
});

describe('panning', () => {
  it('moves by the pixel distance divided by pixels per decade', () => {
    const window = { center: 5, half: 2 };
    // 1000 px wide, half 2 -> 250 px per decade, so 240 px is 0.96 decades
    expect(panBy(window, 1000, -240).center).toBeCloseTo(5.96, 6);
    expect(panBy(window, 1000, 240).center).toBeCloseTo(4.04, 6);
  });

  it('keeps the zoom depth untouched', () => {
    expect(panBy({ center: 0, half: 3 }, 800, 120).half).toBe(3);
  });

  it('pans more decades per pixel when the view is wide open', () => {
    const narrow = panBy({ center: 0, half: 1 }, 1000, 100).center;
    const wide = panBy({ center: 0, half: 20 }, 1000, 100).center;
    expect(Math.abs(wide)).toBeGreaterThan(Math.abs(narrow));
    expect(narrow).toBeCloseTo(-0.2, 6);
    expect(wide).toBeCloseTo(-4, 6);
  });
});

describe('linear warp', () => {
  const window = { center: 10, half: 2 };
  const warp = linearWarp(window);

  it('keeps both ends of the visible window', () => {
    expect(warp(8)).toBeCloseTo(8, 6);
    expect(warp(12)).toBeCloseTo(12, 6);
  });

  it('is monotonic', () => {
    const samples = [8.2, 9, 9.8, 10.5, 11.9].map(warp);
    for (let i = 1; i < samples.length; i++) expect(samples[i]).toBeGreaterThan(samples[i - 1]);
  });

  it('pushes the geometric middle to the left, which is the lesson', () => {
    expect(warp(10)).toBeLessThan(10);
    expect(warp(10)).toBeCloseTo(8.04, 1);
  });

  it('falls back to the identity when the span overflows', () => {
    const huge = linearWarp({ center: 200, half: 120 });
    expect(huge(200)).toBe(200);
  });
});

describe('ticks', () => {
  it('labels every decade when there is room and thins out when there is not', () => {
    expect(space.tickStep(120)).toBe(1);
    expect(space.tickStep(30)).toBe(5);
    expect(space.tickStep(10)).toBe(10);
    expect(space.tickStep(2)).toBeGreaterThan(20);
  });

  it('lists all whole decades inside the size axis', () => {
    const decades = space.wholeDecades();
    expect(decades[0]).toBe(-34);
    expect(decades[decades.length - 1]).toBe(26);
    expect(decades.length).toBe(61);
  });
});
