import { decadeLabel } from './format';
import { pxPerDecade, toPx, type DecadeWindow, type LogAxis } from './LogAxis';
import { buildBubble, buildFigure, buildGiantEyes, lookAt, node as svgNode, type Bubble, type Figure, type Pupil } from '../ui/figures';

const SVG_NS = 'http://www.w3.org/2000/svg';

export interface AxisItem {
  id: string;
  /** log10 of the quantity – the only coordinate the view knows */
  log: number;
  label: string;
  /** optional colour, defaults to the current colour */
  tone?: string;
}

export interface ViewOptions {
  /** draw the discs whose size is 10^(log − centre) */
  bodies: boolean;
  /** draw event marks on the baseline instead of discs (time app) */
  marks?: boolean;
  /** how a log coordinate is spoken aloud, differs per app */
  format: (log: number) => string;
  /**
   * Optional remapping of coordinates inside the visible window. Identity means
   * pure logarithmic; a linear warp bunches everything towards the left, which is
   * the didactic moment of the log/linear switch. Zooming stays in log space.
   */
  warp?: (log: number) => number;
  /** label for the current position, e.g. "heute" */
  markerLabel?: string;
  /** what the focused figure says, in a speech bubble (space app) */
  bubble?: { id: string; text: string } | null;
}

/**
 * Renders one logarithmic axis as SVG: decade ruler, labels that thin out when
 * zoomed out, and – for the space app – discs whose size is the true relative
 * size of the object at the current zoom.
 *
 * The ruler and the discs share one scale, which is the whole point: an object
 * one decade to the right is drawn ten times as wide and ten pixels-per-decade
 * further away.
 */
export class AxisView {
  private width = 0;
  private height = 0;
  private readonly gRuler: SVGGElement;
  private readonly gBodies: SVGGElement;
  private readonly gFrame: SVGGElement;
  private readonly baselineLine: SVGLineElement;
  private readonly frameRect: SVGRectElement;
  private readonly frameLabel: SVGTextElement;
  private readonly ticks: TickNode[] = [];
  private readonly bodies = new Map<string, BodyNode>();
  private bubble: Bubble | null = null;
  private focusId = '';
  private pointer: { x: number; y: number } | null = null;

  constructor(
    private readonly svg: SVGSVGElement,
    private readonly axis: LogAxis,
  ) {
    svg.innerHTML = '';
    // bodies first, so the ruler stays readable when an object is larger than the screen
    this.gBodies = group(svg, 'bodies');
    this.gRuler = group(svg, 'ruler');
    this.gFrame = group(svg, 'frame');
    // created once, then only moved – a frame must not rebuild the DOM
    this.baselineLine = makeLine(this.gRuler, 'axis-line');
    this.frameRect = makeRect(this.gFrame, 'ref-frame');
    this.frameLabel = makeText(this.gFrame, 'ref-label');
    window.addEventListener('pointermove', (event) => {
      const box = this.svg.getBoundingClientRect();
      this.pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      this.glance();
    });
  }

  /** pupils follow the pointer between full renders, too */
  private glance(): void {
    for (const node of this.bodies.values()) {
      if (node.shownAt && node.figure) lookAt(node.figure.pupils, ...this.gaze(node.shownAt.x, node.shownAt.y));
    }
  }

  private gaze(x: number, y: number): [number, number] {
    const target = this.pointer ?? { x: this.width * 0.7, y: this.height * 0.25 };
    return [target.x - x, target.y - y];
  }

  setSize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.svg.setAttribute('width', String(width));
    this.svg.setAttribute('height', String(height));
  }

  /** size of an object that sits exactly in the middle of the view */
  private reference(): number {
    return Math.min(this.width * 0.16, this.height * 0.3);
  }

  private baseline(): number {
    return this.height * 0.82;
  }

  render(window: DecadeWindow, items: AxisItem[], options: ViewOptions): void {
    const { width, height } = this;
    if (width < 2) return;
    const pxd = pxPerDecade(width, window);
    const y = this.baseline();
    const warp = options.warp ?? ((value: number) => value);

    move(this.baselineLine, 0, y, width, y);

    // ---- decade ticks ----
    const step = this.axis.tickStep(pxd, width < 620 ? 58 : 76);
    const from = Math.ceil((window.center - window.half) / step) * step;
    const to = Math.floor((window.center + window.half) / step) * step;
    let used = 0;
    for (let d = from; d <= to + 1e-9; d += step) {
      const x = toPx(warp(d), window, width);
      if (x < -20 || x > width + 20) continue;
      const node = this.tickAt(used++);
      const major = d % (step * 3) === 0 || step >= 5;
      const minor = height < 260 ? 10 : 16;
      const majorLen = height < 260 ? 20 : 30;
      const len = major ? majorLen : minor;
      move(node.line, x, y, x, y - len);
      node.line.setAttribute('class', major ? 'tick major' : 'tick');
      place(node.label, x, y - len - 5, decadeLabel(d), major ? 1 : 0.66);
      // 2 and 5 within the decade, only if there is room for them
      const room = pxd >= 34;
      node.sub2.style.display = major && room ? '' : 'none';
      node.sub5.style.display = major && room ? '' : 'none';
      if (major && room) {
        const x2 = toPx(warp(d + Math.log10(2)), window, width);
        const x5 = toPx(warp(d + Math.log10(5)), window, width);
        move(node.sub2, x2, y, x2, y - len * 0.55);
        move(node.sub5, x5, y, x5, y - len * 0.55);
      }
    }
    hideFrom(this.ticks, used);

    // ---- what is visible right now ----
    const markMode = !options.bodies && options.marks === true;
    const baseRef = this.reference();
    const reach = markMode ? window.half * 0.98 + 0.3 : 2.1;
    const visible = (options.bodies || markMode)
      ? items
          .map((item) => ({ item, delta: item.log - window.center, x: toPx(warp(item.log), window, width) }))
          .filter((entry) => Math.abs(entry.delta) < reach && entry.x > -80 && entry.x < width + 80)
          // discs: farthest first, so the big ones stay behind. marks: nearest first,
          // so the label closest to the centre wins the fight for space.
          .sort((a, b) => (markMode ? Math.abs(a.delta) - Math.abs(b.delta) : Math.abs(b.delta) - Math.abs(a.delta)))
      : [];

    /**
     * True scale, always: the centre object gets the reference size and everything
     * else is 10^(delta) times that. Big objects run past the top edge – which is
     * honest, because they really are larger than the screen. Clamping the radius
     * instead was the bug this line replaces: Jupiter then looked barely bigger
     * than the Earth while the app promises exact ratios.
     */
    const ref = baseRef;

    // ---- reference frame: this box is the current size (only where size means something) ----
    const fy = y - ref - this.height * 0.34;
    this.gFrame.style.display = options.bodies ? '' : 'none';
    this.frameRect.setAttribute('x', (width / 2 - ref).toFixed(1));
    this.frameRect.setAttribute('y', fy.toFixed(1));
    this.frameRect.setAttribute('width', (ref * 2).toFixed(1));
    this.frameRect.setAttribute('height', (ref * 2).toFixed(1));
    place(this.frameLabel, width / 2, fy - 8, options.format(window.center), 1);

    // ---- bodies or event marks ----
    let bubbleShown = false;
    const taken: { x: number; half: number }[] = [];
    if (!markMode && options.bodies) this.ensureBodies(items);
    for (const item of items) if (item.tone) this.tones.set(item.id, item.tone);
    const seen = new Set<string>();
    const centreY = y - ref / 2 - this.height * 0.02;

    // the nearest too-large neighbour that really covers the picture shows its eyes
    let giantId = '';
    let giantDelta = Infinity;
    if (!markMode) {
      const ey = this.height * 0.34;
      for (const entry of visible) {
        const r = ref * Math.pow(10, Math.max(-2.4, entry.delta));
        if (r < this.height * 0.7 || fade(entry.delta) < 0.25) continue;
        const ex = clamp(entry.x, 120, width - 120);
        if (Math.hypot(ex - entry.x, ey - centreY) < r && Math.abs(entry.delta) < giantDelta) {
          giantDelta = Math.abs(entry.delta);
          giantId = entry.item.id;
        }
      }
    }

    for (const entry of visible) {
      const node = markMode ? this.markAt(entry.item.id) : this.bodyFor(entry.item.id);
      seen.add(entry.item.id);
      node.g.style.display = '';
      const alpha = markMode ? 0.35 + 0.65 * fade(entry.delta) : fade(entry.delta);
      const r = markMode ? 2.5 + 4.5 * fade(entry.delta) : ref * Math.pow(10, Math.max(-2.4, entry.delta));
      const cy = markMode ? y : centreY;
      node.circle.setAttribute('cx', entry.x.toFixed(1));
      node.circle.setAttribute('cy', cy.toFixed(1));
      node.circle.setAttribute('r', Math.max(1, r).toFixed(1));
      node.circle.setAttribute('opacity', alpha.toFixed(2));
      node.circle.setAttribute('fill', entry.item.tone ?? 'currentColor');

      // events: the figure stands on the baseline at a fixed size – time has no true size
      const figR = markMode ? 8 + 20 * fade(entry.delta) : r;
      const figCy = markMode ? y - figR - 12 : cy;
      if (node.figure && node.place) {
        node.place.setAttribute('transform', `translate(${entry.x.toFixed(1)} ${figCy.toFixed(1)}) scale(${Math.max(0.5, figR).toFixed(2)})`);
        node.place.setAttribute('opacity', alpha.toFixed(2));
        node.shownAt = { x: entry.x, y: figCy };
        lookAt(node.figure.pupils, ...this.gaze(entry.x, figCy));
      } else {
        node.shownAt = null;
      }

      if (node.giant) {
        const on = entry.item.id === giantId;
        node.giant.el.style.display = on ? '' : 'none';
        if (on) {
          const ex = clamp(entry.x, 120, width - 120);
          const ey = this.height * 0.34;
          node.giantInner?.setAttribute('transform', `translate(${ex.toFixed(1)} ${ey.toFixed(1)})`);
          lookAt(node.giant.pupils, width / 2 - ex, centreY - ey);
        }
      } else if (entry.item.id === giantId) {
        node.giant = buildGiantEyes(node.g);
        node.giantInner = node.giant.el.querySelector('.giant-inner');
      }

      // decluttering: labels need each other's real width, estimated from the
      // glyph count (measuring per frame would force a layout every 16 ms)
      const halfText = (entry.item.label.length * 6.2) / 2;
      const collides = taken.some((slot) => Math.abs(slot.x - entry.x) < slot.half + halfText + 10);
      const showLabel = !collides && entry.x > halfText + 6 && entry.x < width - halfText - 6 && taken.length < 14;
      if (showLabel) taken.push({ x: entry.x, half: halfText });
      node.label.style.display = showLabel ? '' : 'none';
      const labelY = markMode ? y + 18 : Math.min(this.height - 6, cy + r + 14);
      place(node.label, entry.x, labelY, entry.item.label, alpha);

      // speech bubble for the focused figure
      if (options.bubble && options.bubble.id === entry.item.id && node.figure && figR < this.height * 0.5 && alpha > 0.5) {
        const by = Math.max(8, figCy - figR * 1.14 - 58);
        this.bubbleNode().set(clamp(entry.x, 90, width - 90), by, options.bubble.text, entry.x, Math.max(by + 40, figCy - figR * 1.14 - 6));
        bubbleShown = true;
      }
    }

    if (!bubbleShown) this.bubble?.hide();
    this.pop(options.bubble?.id ?? '');
    for (const [id, node] of this.bodies) {
      if (!seen.has(id)) node.g.style.display = 'none';
    }
  }

  private bubbleNode(): Bubble {
    return (this.bubble ??= buildBubble(this.svg));
  }

  /** squash and stretch: a short hop whenever another figure takes the focus */
  private pop(id: string): void {
    if (id === this.focusId) return;
    this.focusId = id;
    const el = this.bodies.get(id)?.figure?.el;
    if (!el) return;
    el.classList.remove('pop');
    void el.getBoundingClientRect();
    el.classList.add('pop');
  }

  /** every object gets its node once, big ones first so small ones are drawn in front */
  private ensureBodies(items: AxisItem[]): void {
    if (this.bodies.size > 0) return;
    for (const item of [...items].sort((a, b) => b.log - a.log)) {
      const g = group(this.gBodies, 'body-group');
      const circle = makeCircle(g);
      const figure = buildFigure(item.id, item.tone ?? '#ffffff');
      let place: SVGGElement | null = null;
      if (figure) {
        place = svgNode(g, 'g', { class: 'figure-place' });
        place.appendChild(figure.el);
        circle.setAttribute('class', 'body ghost');
      }
      this.bodies.set(item.id, { g, circle, label: makeText(g, 'body-label'), figure, place, shownAt: null });
    }
  }

  private tones = new Map<string, string>();

  private toneOf(id: string): string {
    return this.tones.get(id) ?? '#ffd257';
  }

  private bodyFor(id: string): BodyNode {
    return this.bodies.get(id) as BodyNode;
  }

  /** event marks (time app) share the keyed pool but have no figures */
  private markAt(id: string): BodyNode {
    let node = this.bodies.get(id);
    if (!node) {
      const g = group(this.gBodies, 'body-group');
      const circle = makeCircle(g);
      const figure = buildFigure(`zeit-${id}`, this.toneOf(id));
      let place: SVGGElement | null = null;
      if (figure) {
        place = svgNode(g, 'g', { class: 'figure-place' });
        place.appendChild(figure.el);
      }
      node = { g, circle, label: makeText(g, 'body-label'), figure, place, shownAt: null };
      this.bodies.set(id, node);
    }
    return node;
  }

  private tickAt(index: number): TickNode {
    let node = this.ticks[index];
    if (!node) {
      const g = group(this.gRuler, 'tick-group');
      node = this.ticks[index] = {
        g,
        line: makeLine(g, 'tick'),
        label: makeText(g, 'tick-label'),
        sub2: makeLine(g, 'tick sub'),
        sub5: makeLine(g, 'tick sub'),
      };
    }
    node.g.style.display = '';
    return node;
  }
}

/** Objects fade in about half a decade before they reach the centre. */
export function fade(delta: number): number {
  const a = Math.abs(delta);
  if (a < 0.45) return 1;
  if (a > 1.9) return 0;
  const t = (1.9 - a) / (1.9 - 0.45);
  return t * t * (3 - 2 * t);
}

interface TickNode {
  g: SVGGElement;
  line: SVGLineElement;
  label: SVGTextElement;
  sub2: SVGLineElement;
  sub5: SVGLineElement;
}

interface BodyNode {
  g: SVGGElement;
  circle: SVGCircleElement;
  label: SVGTextElement;
  figure: Figure | null;
  place: SVGGElement | null;
  shownAt: { x: number; y: number } | null;
  giant?: { el: SVGGElement; pupils: Pupil[] };
  giantInner?: Element | null;
}

function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

type Pooled = { g: SVGGElement };

function hideFrom(pool: Pooled[], used: number): void {
  for (let i = used; i < pool.length; i++) if (pool[i]) pool[i].g.style.display = 'none';
}

function group(parent: Element, name: string): SVGGElement {
  const g = document.createElementNS(SVG_NS, 'g');
  g.setAttribute('class', name);
  parent.appendChild(g);
  return g;
}

function makeLine(parent: Element, cls: string): SVGLineElement {
  const el = document.createElementNS(SVG_NS, 'line');
  el.setAttribute('class', cls);
  parent.appendChild(el);
  return el;
}

function move(el: SVGLineElement, x1: number, y1: number, x2: number, y2: number): void {
  el.setAttribute('x1', x1.toFixed(1));
  el.setAttribute('y1', y1.toFixed(1));
  el.setAttribute('x2', x2.toFixed(1));
  el.setAttribute('y2', y2.toFixed(1));
}

function makeText(parent: Element, cls: string): SVGTextElement {
  const el = document.createElementNS(SVG_NS, 'text');
  el.setAttribute('class', cls);
  el.setAttribute('text-anchor', 'middle');
  parent.appendChild(el);
  return el;
}

function place(el: SVGTextElement, x: number, y: number, content: string, opacity: number): void {
  el.setAttribute('x', x.toFixed(1));
  el.setAttribute('y', y.toFixed(1));
  el.setAttribute('opacity', opacity.toFixed(2));
  if (el.textContent !== content) el.textContent = content;
}

function makeRect(parent: Element, cls: string): SVGRectElement {
  const el = document.createElementNS(SVG_NS, 'rect');
  el.setAttribute('class', cls);
  parent.appendChild(el);
  return el;
}

function makeCircle(parent: Element): SVGCircleElement {
  const el = document.createElementNS(SVG_NS, 'circle');
  el.setAttribute('class', 'body');
  parent.appendChild(el);
  return el;
}
