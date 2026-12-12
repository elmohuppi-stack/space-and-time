/**
 * Comic figures for the size axis.
 *
 * Every figure is drawn in a unit disc (radius 1, centre 0,0) and then scaled by the
 * true radius of the object – so the character never claims more room than the
 * measurement allows. Outlines use `vector-effect: non-scaling-stroke`, which keeps the
 * comic line the same thickness whether the figure is a speck or a mountain.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const INK = '#1b1426';

export interface Pupil {
  el: SVGElement;
  cx: number;
  cy: number;
  /** how far the pupil may wander inside the eye, in the unit of its figure */
  reach: number;
}

export interface Figure {
  el: SVGGElement;
  pupils: Pupil[];
}

type Attrs = Record<string, string | number>;

export function node<K extends keyof SVGElementTagNameMap>(
  parent: Element,
  tag: K,
  attrs: Attrs = {},
): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  parent.appendChild(el);
  return el;
}

/** outlined, flat-coloured shape: the whole comic look in one place */
function inked(parent: Element, tag: 'ellipse' | 'path' | 'rect' | 'circle', attrs: Attrs, fill: string, width = 3) {
  return node(parent, tag as 'path', {
    fill,
    stroke: INK,
    'stroke-width': width,
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
    'vector-effect': 'non-scaling-stroke',
    ...attrs,
  });
}

function eye(parent: Element, pupils: Pupil[], cx: number, cy: number, size: number): void {
  const g = node(parent, 'g', { class: 'blink' });
  inked(g, 'ellipse', { cx, cy, rx: size * 0.82, ry: size }, '#ffffff', 2.5);
  const reach = size * 0.36;
  const pupil = inked(g, 'circle', { cx, cy, r: size * 0.46 }, INK, 1);
  // a tiny highlight is what makes a dot look alive
  node(g, 'circle', { cx: cx + size * 0.16, cy: cy - size * 0.18, r: size * 0.14, fill: '#fff' });
  pupils.push({ el: pupil, cx, cy, reach });
}

function brow(parent: Element, x1: number, y1: number, x2: number, y2: number): void {
  node(parent, 'path', {
    d: `M${x1} ${y1} L${x2} ${y2}`,
    fill: 'none',
    stroke: INK,
    'stroke-width': 3,
    'stroke-linecap': 'round',
    'vector-effect': 'non-scaling-stroke',
  });
}

function mouth(parent: Element, d: string): void {
  node(parent, 'path', {
    d,
    fill: 'none',
    stroke: INK,
    'stroke-width': 2.6,
    'stroke-linecap': 'round',
    'vector-effect': 'non-scaling-stroke',
  });
}

function cheeks(parent: Element, x: number, y: number, r: number): void {
  node(parent, 'ellipse', { cx: -x, cy: y, rx: r, ry: r * 0.7, fill: '#ff6b8b', opacity: 0.45 });
  node(parent, 'ellipse', { cx: x, cy: y, rx: r, ry: r * 0.7, fill: '#ff6b8b', opacity: 0.45 });
}

/** halftone dots, the print-comic signature, clipped to the body they decorate */
function halftone(parent: Element, clipId: string, cx: number, cy: number, span: number): void {
  const g = node(parent, 'g', { 'clip-path': `url(#${clipId})`, opacity: 0.22 });
  const step = span / 5;
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 7; col++) {
      const x = cx - span * 0.6 + col * step + (row % 2 ? step / 2 : 0);
      const y = cy + row * step * 0.8 - span * 0.1;
      const falloff = Math.max(0.1, (row + 1) / 7);
      node(g, 'circle', { cx: x, cy: y, r: step * 0.28 * falloff, fill: INK });
    }
  }
}

function clip(parent: Element, id: string, build: (clip: SVGClipPathElement) => void): void {
  const defs = node(parent, 'defs');
  const c = node(defs, 'clipPath', { id });
  build(c);
}

let uid = 0;

function virus(tone: string): Figure {
  const el = node(document.createElementNS(SVG_NS, 'g'), 'g');
  const pupils: Pupil[] = [];
  const id = `c${uid++}`;
  // spikes with little knobs, all inside the unit disc
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const x1 = Math.cos(a) * 0.74;
    const y1 = Math.sin(a) * 0.74;
    const x2 = Math.cos(a) * 0.92;
    const y2 = Math.sin(a) * 0.92;
    node(el, 'path', {
      d: `M${x1} ${y1} L${x2} ${y2}`,
      stroke: INK,
      'stroke-width': 3,
      'stroke-linecap': 'round',
      'vector-effect': 'non-scaling-stroke',
    });
    inked(el, 'circle', { cx: Math.cos(a) * 0.95, cy: Math.sin(a) * 0.95, r: 0.07 }, '#ffd1e6', 2.5);
  }
  inked(el, 'circle', { cx: 0, cy: 0, r: 0.74 }, tone);
  clip(el, id, (c) => node(c, 'circle', { cx: 0, cy: 0, r: 0.74 }));
  halftone(el, id, -0.2, 0.05, 1.4);
  eye(el, pupils, -0.26, -0.1, 0.22);
  eye(el, pupils, 0.26, -0.1, 0.22);
  // worried brows and a wobbly mouth: this one has just spotted its much bigger neighbour
  brow(el, -0.46, -0.4, -0.12, -0.32);
  brow(el, 0.46, -0.4, 0.12, -0.32);
  mouth(el, 'M-0.2 0.32 Q-0.1 0.24 0 0.32 T0.2 0.32');
  cheeks(el, 0.42, 0.18, 0.1);
  return { el, pupils };
}

function bacterium(tone: string): Figure {
  const el = node(document.createElementNS(SVG_NS, 'g'), 'g');
  const pupils: Pupil[] = [];
  const id = `c${uid++}`;
  // flagella wiggling out of the back, still inside the unit disc
  inked(el, 'path', { d: 'M-0.82 0.1 Q-0.95 -0.2 -0.9 0.15 T-0.98 0.05', fill: 'none' }, 'none', 2.5);
  inked(el, 'path', { d: 'M-0.8 0.25 Q-0.92 0.5 -0.84 0.4', fill: 'none' }, 'none', 2.5);
  inked(el, 'rect', { x: -0.82, y: -0.46, width: 1.64, height: 0.92, rx: 0.46 }, tone);
  clip(el, id, (c) => node(c, 'rect', { x: -0.82, y: -0.46, width: 1.64, height: 0.92, rx: 0.46 }));
  halftone(el, id, -0.5, -0.1, 1.4);
  eye(el, pupils, 0.14, -0.08, 0.2);
  eye(el, pupils, 0.5, -0.08, 0.2);
  brow(el, 0.0, -0.32, 0.28, -0.3);
  brow(el, 0.4, -0.3, 0.64, -0.34);
  mouth(el, 'M0.2 0.18 Q0.34 0.34 0.48 0.18');
  return { el, pupils };
}

function apple(tone: string): Figure {
  const el = node(document.createElementNS(SVG_NS, 'g'), 'g');
  const pupils: Pupil[] = [];
  const id = `c${uid++}`;
  // stem and leaf poke above the body: the measured diameter is the round part only
  node(el, 'path', {
    d: 'M0 -0.78 Q0.04 -0.98 0.12 -1.02',
    fill: 'none',
    stroke: INK,
    'stroke-width': 4,
    'stroke-linecap': 'round',
    'vector-effect': 'non-scaling-stroke',
  });
  inked(el, 'path', { d: 'M0.1 -0.92 Q0.34 -1.14 0.5 -0.96 Q0.3 -0.82 0.1 -0.92 Z' }, '#6fcf5b', 2.5);
  const body = 'M0 -0.78 C0.5 -1.02 1 -0.5 0.94 0.1 C0.88 0.7 0.4 1 0 0.88 C-0.4 1 -0.88 0.7 -0.94 0.1 C-1 -0.5 -0.5 -1.02 0 -0.78 Z';
  inked(el, 'path', { d: body }, tone);
  clip(el, id, (c) => node(c, 'path', { d: body }));
  halftone(el, id, -0.4, -0.2, 1.6);
  node(el, 'path', {
    d: 'M-0.62 -0.4 Q-0.7 -0.2 -0.66 0',
    fill: 'none',
    stroke: '#fff',
    'stroke-width': 4,
    'stroke-linecap': 'round',
    opacity: 0.6,
    'vector-effect': 'non-scaling-stroke',
  });
  eye(el, pupils, -0.28, -0.05, 0.2);
  eye(el, pupils, 0.28, -0.05, 0.2);
  mouth(el, 'M-0.24 0.36 Q0 0.6 0.24 0.36');
  cheeks(el, 0.5, 0.3, 0.12);
  return { el, pupils };
}

function human(tone: string): Figure {
  const el = node(document.createElementNS(SVG_NS, 'g'), 'g');
  const pupils: Pupil[] = [];
  // height 2 (the measured 1.75 m), standing in the unit disc
  inked(el, 'rect', { x: -0.34, y: 0.35, width: 0.2, height: 0.62, rx: 0.08 }, '#3d5a9c');
  inked(el, 'rect', { x: 0.14, y: 0.35, width: 0.2, height: 0.62, rx: 0.08 }, '#3d5a9c');
  inked(el, 'rect', { x: -0.5, y: -0.34, width: 1, height: 0.84, rx: 0.3 }, '#ff8a5c');
  inked(el, 'rect', { x: -0.72, y: -0.28, width: 0.2, height: 0.6, rx: 0.1 }, tone);
  inked(el, 'rect', { x: 0.52, y: -0.28, width: 0.2, height: 0.6, rx: 0.1 }, tone);
  inked(el, 'circle', { cx: 0, cy: -0.66, r: 0.34 }, tone);
  // a tuft of hair, because even a measuring stick deserves a hairstyle
  inked(el, 'path', { d: 'M-0.3 -0.8 Q-0.1 -1.08 0.3 -0.88 Q0.1 -0.86 -0.3 -0.8 Z' }, '#5a3b2e', 2.5);
  eye(el, pupils, -0.13, -0.66, 0.1);
  eye(el, pupils, 0.13, -0.66, 0.1);
  mouth(el, 'M-0.1 -0.5 Q0 -0.42 0.1 -0.5');
  return { el, pupils };
}

const BUILDERS: Record<string, (tone: string) => Figure> = {
  virus,
  bakterium: bacterium,
  apfel: apple,
  mensch: human,
};

export function hasFigure(id: string): boolean {
  return id in BUILDERS;
}

export function buildFigure(id: string, tone: string): Figure | null {
  const build = BUILDERS[id];
  if (!build) return null;
  const figure = build(tone);
  figure.el.setAttribute('class', 'figure');
  return figure;
}

/** two big eyes in screen pixels: what a too-large neighbour shows of itself */
export function buildGiantEyes(parent: Element): { el: SVGGElement; pupils: Pupil[] } {
  const el = node(parent, 'g', { class: 'giant-eyes' });
  const pupils: Pupil[] = [];
  const inner = node(el, 'g', { class: 'giant-inner' });
  eye(inner, pupils, -26, 0, 24);
  eye(inner, pupils, 26, 0, 24);
  brow(inner, -52, -28, -8, -38);
  brow(inner, 52, -28, 8, -38);
  return { el, pupils };
}

/** move pupils so that they look at a point, given in the figure's own units */
export function lookAt(pupils: Pupil[], dx: number, dy: number): void {
  const len = Math.hypot(dx, dy) || 1;
  const nx = dx / len;
  const ny = dy / len;
  for (const p of pupils) {
    p.el.setAttribute('cx', (p.cx + nx * p.reach).toFixed(3));
    p.el.setAttribute('cy', (p.cy + ny * p.reach).toFixed(3));
  }
}

/** comic speech bubble, drawn in screen pixels */
export interface Bubble {
  el: SVGGElement;
  set(x: number, y: number, text: string, tailX: number, tailY: number): void;
  hide(): void;
}

export function buildBubble(parent: Element): Bubble {
  const el = node(parent, 'g', { class: 'bubble' });
  const tail = node(el, 'path', {
    fill: '#fff',
    stroke: INK,
    'stroke-width': 3,
    'stroke-linejoin': 'round',
  });
  const box = node(el, 'rect', { rx: 16, fill: '#fff', stroke: INK, 'stroke-width': 3 });
  // cover the tail's top seam so box and tail read as one outline
  const seam = node(el, 'path', { fill: '#fff' });
  const label = node(el, 'text', { class: 'bubble-text', 'text-anchor': 'middle' });
  let last = '';
  return {
    el,
    set(x, y, text, tailX, tailY) {
      el.style.display = '';
      const width = Math.max(120, text.length * 7.4 + 32);
      const height = 38;
      if (text !== last) {
        label.textContent = text;
        last = text;
      }
      const bx = x - width / 2;
      box.setAttribute('x', bx.toFixed(1));
      box.setAttribute('y', y.toFixed(1));
      box.setAttribute('width', width.toFixed(1));
      box.setAttribute('height', String(height));
      label.setAttribute('x', x.toFixed(1));
      label.setAttribute('y', (y + 24).toFixed(1));
      const bottom = y + height;
      const base = Math.min(Math.max(tailX, bx + 28), bx + width - 28);
      tail.setAttribute('d', `M${base - 12} ${bottom - 2} L${tailX} ${tailY} L${base + 10} ${bottom - 2}`);
      seam.setAttribute('d', `M${base - 10} ${bottom - 1.5} L${base + 8} ${bottom - 1.5} L${base + 8} ${bottom + 3} L${base - 10} ${bottom + 3} Z`);
    },
    hide() {
      el.style.display = 'none';
    },
  };
}
