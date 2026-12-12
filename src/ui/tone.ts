/** Blend the tones of the objects currently near the view centre. */
export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const value = parseInt(full, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export interface Weighted {
  tone?: string;
  weight: number;
}

/**
 * Weighted average of colours in linear-ish space, returned as a css rgb().
 * Used to tint the background from the data instead of from a stylesheet.
 */
export function mixTones(items: Weighted[], fallback: [number, number, number], dim = 1): string {
  let r = 0;
  let g = 0;
  let b = 0;
  let total = 0;
  for (const item of items) {
    if (!item.tone || item.weight <= 0) continue;
    const [cr, cg, cb] = hexToRgb(item.tone);
    r += cr * item.weight;
    g += cg * item.weight;
    b += cb * item.weight;
    total += item.weight;
  }
  if (total <= 0) return `rgb(${fallback.map((c) => Math.round(c * dim)).join(', ')})`;
  const scale = dim / total;
  return `rgb(${Math.round(r * scale)}, ${Math.round(g * scale)}, ${Math.round(b * scale)})`;
}

/** A vertical gradient that reads as "depth" rather than as a flat colour. */
export function skyGradient(color: string, bright: number): string {
  const edgeAlpha = 1 - Math.min(0.7, bright * 0.45);
  const edge = `rgba(3, 4, 10, ${edgeAlpha.toFixed(2)})`;
  return `radial-gradient(125% 90% at 50% 26%, ${color} 0%, ${edge} 82%)`;
}
