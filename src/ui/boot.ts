import { AxisView, type AxisItem } from '../core/axis-view';
import { clampWindow, decadeIndex, linearWarp, type DecadeWindow, type LogAxis, type WindowLimits } from '../core/LogAxis';
import { ZoomController } from '../core/zoom';
import { percent } from '../core/format';

export interface Detail {
  tag: string;
  text: string;
}

export interface AppSpec {
  axis: LogAxis;
  items: AxisItem[];
  initial: DecadeWindow;
  limits: WindowLimits;
  /** how a log coordinate is spoken */
  format: (log: number) => string;
  bodies: boolean;
  marks?: boolean;
  /** seconds the tour rests on each item */
  dwell?: number;
  /** query parameter that stores the centre, for shareable links */
  queryKey: string;
  /** optional per-frame extra painting (background, star field) */
  decorate?: (window: DecadeWindow, nearest: AxisItem | null) => void;
  /** optional caption for the nearest item */
  describe?: (item: AxisItem | null) => Detail | null;
  /** label of the current position, e.g. "heute" */
  markerLabel?: string;
  /** what the nearest figure says, computed from the data */
  speak?: (item: AxisItem) => string | null;
}

function id<T extends Element>(name: string): T | null {
  return document.getElementById(name) as T | null;
}

/**
 * Shared wiring for both apps: one axis, one zoom controller, one SVG view, one
 * readout, one list. Only the spec differs – which is the whole argument for
 * building them together.
 */
export function boot(spec: AppSpec): void {
  const svg = id<SVGSVGElement>('axis');
  const stage = document.querySelector<HTMLElement>('.stage');
  if (!svg || !stage) return;

  const valueEl = id('value');
  const positionEl = id('position');
  const detailEl = id('detail');
  const listEl = id('list');
  const tourButton = id<HTMLButtonElement>('tour');
  const scaleButton = id<HTMLButtonElement>('scale');

  const tourLabel = tourButton?.textContent ?? 'Einmal durch';
  const view = new AxisView(svg, spec.axis);
  let linear = false;

  const measure = (): void => {
    view.setSize(svg.clientWidth || stage.clientWidth, svg.clientHeight || 220);
    draw(zoom.window);
  };

  /** linear warp inside the visible window: everything piles up to the left */
  const warpFor = (window: DecadeWindow): ((log: number) => number) | undefined =>
    linear ? linearWarp(window) : undefined;

  const nearestOf = (window: DecadeWindow): AxisItem | null => {
    let best: AxisItem | null = null;
    let bestDelta = Infinity;
    for (const item of spec.items) {
      const delta = Math.abs(item.log - window.center);
      if (delta < bestDelta) {
        bestDelta = delta;
        best = item;
      }
    }
    return bestDelta < 0.7 ? best : null;
  };

  function speech(window: DecadeWindow): { id: string; text: string } | null {
    if (!spec.speak) return null;
    const near = nearestOf(window);
    const text = near ? spec.speak(near) : null;
    return near && text ? { id: near.id, text } : null;
  }

  function draw(window: DecadeWindow): void {
    view.render(window, spec.items, {
      bodies: spec.bodies,
      marks: spec.marks,
      format: spec.format,
      warp: warpFor(window),
      markerLabel: spec.markerLabel,
      bubble: speech(window),
    });

    const nearest = nearestOf(window);
    if (valueEl) valueEl.textContent = spec.format(window.center);
    if (positionEl) {
      positionEl.textContent = `Dekade ${decadeIndex(spec.axis, window.center)} von ${Math.round(
        spec.axis.decades,
      )} · ${percent(spec.axis.ratio(window.center))} der Strecke`;
    }
    if (detailEl) {
      const detail = spec.describe ? spec.describe(nearest) : null;
      detailEl.innerHTML = detail
        ? `<span class="tag">${escapeHtml(detail.tag)}</span>${escapeHtml(detail.text)}`
        : '';
    }
    if (svg) {
      svg.setAttribute('aria-valuetext', `${spec.format(window.center)} – ${nearest ? nearest.label : 'kein Objekt in der Mitte'}`);
    }
    spec.decorate?.(window, nearest);
  }

  const startValue = new URLSearchParams(location.search).get(spec.queryKey);
  const startCenter = startValue !== null && Number.isFinite(Number(startValue)) ? Number(startValue) : spec.initial.center;

  const zoom = new ZoomController({
    el: stage,
    axis: spec.axis,
    limits: spec.limits,
    stations: spec.items.map((item) => item.log),
    dwell: spec.dwell,
    onTourEnd: () => {
      if (tourButton) tourButton.textContent = tourLabel;
    },
    initial: clampWindow(spec.axis, { center: startCenter, half: spec.initial.half }, spec.limits),
    onChange: draw,
  });

  // ---- controls ----
  tourButton?.addEventListener('click', () => {
    if (zoom.touring) {
      zoom.stopTour();
      return;
    }
    zoom.runTour(Math.max(spec.limits.minHalf, Math.min(2.4, spec.initial.half)));
    tourButton.textContent = 'Stopp';
  });

  id('back')?.addEventListener('click', () => zoom.focus(zoom.window.center - 1, zoom.window.half));
  id('forth')?.addEventListener('click', () => zoom.focus(zoom.window.center + 1, zoom.window.half));

  scaleButton?.addEventListener('click', () => {
    linear = !linear;
    scaleButton.setAttribute('aria-pressed', String(linear));
    scaleButton.textContent = linear ? 'logarithmisch' : 'linear';
    draw(zoom.window);
  });

  // ---- list: the accessible, indexable version of the same data ----
  if (listEl) {
    listEl.innerHTML = '';
    const sorted = [...spec.items].sort((a, b) => a.log - b.log);
    for (const item of sorted) {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = `${escapeHtml(item.label)} <span class="num">${escapeHtml(spec.format(item.log))}</span>`;
      button.addEventListener('click', () => zoom.focus(item.log, Math.max(spec.limits.minHalf, 0.9)));
      li.appendChild(button);
      listEl.appendChild(li);
    }
  }

  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  measure();
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
}
