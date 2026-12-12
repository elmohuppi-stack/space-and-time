/**
 * A logarithmic axis. Nothing in this project stores a length in metres or a
 * duration in years as a position: positions are always log10 of the quantity.
 *
 * Why: a float32 position anchored at 1e27 m cannot resolve anything below
 * ~1.900 pc (2^-24 relative step). Carrying log10 instead keeps every number
 * between -51 and +100, so subtraction replaces scaling and nothing overflows.
 *
 * Pure functions only – no DOM here, so the maths is testable in node.
 */

/** A log coordinate: log10(quantity / base unit). */
export type LogCoord = number;

/** What the viewer currently shows: a centre and a half width in decades. */
export interface DecadeWindow {
  /** log coordinate in the middle of the screen */
  center: LogCoord;
  /** decades from the centre to either edge */
  half: number;
}

export interface WindowLimits {
  /** narrowest useful window, in decades (how deep you can zoom in) */
  minHalf: number;
  /** widest useful window, in decades (how far out you can zoom) */
  maxHalf: number;
}

export class LogAxis {
  readonly min: LogCoord;
  readonly max: LogCoord;
  readonly unit: string;

  constructor(min: LogCoord, max: LogCoord, unit = 'm') {
    if (!(max > min)) throw new Error('LogAxis: max must be greater than min');
    this.min = min;
    this.max = max;
    this.unit = unit;
  }

  /** total span in decades, e.g. 61.7 for the size of everything */
  get decades(): number {
    return this.max - this.min;
  }

  clamp(value: LogCoord): LogCoord {
    return value < this.min ? this.min : value > this.max ? this.max : value;
  }

  /** position along the whole axis, 0 = min, 1 = max */
  ratio(value: LogCoord): number {
    return (this.clamp(value) - this.min) / this.decades;
  }

  valueAt(ratio: number): LogCoord {
    return this.min + ratio * this.decades;
  }

  /** all whole decades inside the axis, e.g. -34 … 26 */
  wholeDecades(): number[] {
    const out: number[] = [];
    for (let d = Math.ceil(this.min); d <= Math.floor(this.max); d++) out.push(d);
    return out;
  }

  /**
   * Decade step between labelled ticks, so labels stay readable:
   * a step is chosen as 1, 2, 5 or 10·k and needs at least minPx per label.
   */
  tickStep(pxPerDecade: number, minPx = 72): number {
    if (!(pxPerDecade > 0)) return 1;
    const candidates = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
    for (const c of candidates) if (c * pxPerDecade >= minPx) return c;
    return candidates[candidates.length - 1];
  }
}

/** Pixels per decade for a given window and screen width. */
export function pxPerDecade(width: number, window: DecadeWindow): number {
  return width / (2 * window.half);
}

/** Screen x for a log coordinate. */
export function toPx(value: LogCoord, window: DecadeWindow, width: number): number {
  return width / 2 + (value - window.center) * pxPerDecade(width, window);
}

/** Log coordinate at screen x. */
export function fromPx(px: number, window: DecadeWindow, width: number): LogCoord {
  return window.center + (px - width / 2) / pxPerDecade(width, window);
}

/**
 * Keep the window inside the axis. When the window is wider than the axis it is
 * centred on the axis instead, so the traveller never drifts into empty space.
 */
export function clampWindow(axis: LogAxis, window: DecadeWindow, limits: WindowLimits): DecadeWindow {
  const half = Math.min(Math.max(window.half, limits.minHalf), Math.max(limits.maxHalf, limits.minHalf));
  const maxHalfOfAxis = axis.decades / 2;
  const clampedHalf = Math.min(half, maxHalfOfAxis);
  const mid = (axis.min + axis.max) / 2;
  if (clampedHalf >= maxHalfOfAxis) return { center: mid, half: clampedHalf };
  const low = axis.min + clampedHalf;
  const high = axis.max - clampedHalf;
  const center = window.center < low ? low : window.center > high ? high : window.center;
  return { center, half: clampedHalf };
}

/**
 * Move the centre so the value under the cursor stays under the cursor while the
 * window changes width. This is what makes a logarithmic zoom feel right.
 */
export function anchorForZoom(
  window: DecadeWindow,
  nextHalf: number,
  cursorPx: number,
  width: number,
): DecadeWindow {
  const underCursor = fromPx(cursorPx, window, width);
  const px = pxPerDecade(width, { center: window.center, half: nextHalf });
  return { center: underCursor - (cursorPx - width / 2) / px, half: nextHalf };
}

/** Pan the window by a pixel distance (dragging right moves to smaller values). */
export function panBy(window: DecadeWindow, width: number, deltaPx: number): DecadeWindow {
  const px = pxPerDecade(width, window);
  return { center: window.center - deltaPx / px, half: window.half };
}

/**
 * Linear remapping inside the visible window: both endpoints stay put, but values
 * bunch towards the left. This is what the log/linear switch shows – on a linear
 * scale the whole story of the Solar System is a dot next to "today".
 */
export function linearWarp(window: DecadeWindow): (log: number) => number {
  const lo = Math.pow(10, window.center - window.half);
  const hi = Math.pow(10, window.center + window.half);
  const span = hi - lo;
  if (!Number.isFinite(span) || span <= 0) return (log: number) => log;
  return (log: number) => window.center + ((Math.pow(10, log) - lo) / span - 0.5) * 2 * window.half;
}

/** Index of the current decade counted from the axis start, e.g. "61 of 150". */
export function decadeIndex(axis: LogAxis, value: LogCoord): number {
  return Math.round(value - axis.min);
}
