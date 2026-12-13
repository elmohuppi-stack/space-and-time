import {
  anchorForZoom,
  clampWindow,
  type DecadeWindow,
  type LogAxis,
  panBy,
  type WindowLimits,
} from './LogAxis';

export interface ZoomOptions {
  /** element that receives wheel/pointer input; give it `touch-action: none` */
  el: HTMLElement;
  axis: LogAxis;
  limits: WindowLimits;
  initial: DecadeWindow;
  /** called whenever the window changed, at most once per animation frame */
  onChange: (window: DecadeWindow) => void;
  /** decades per wheel pixel – 0.0015 feels neutral on a trackpad */
  wheelSpeed?: number;
  /** damping per frame for the pan inertia */
  damping?: number;
  /** log values the tour visits, in any order; it glides from one to the next */
  stations?: number[];
  /** seconds the tour rests on each station */
  dwell?: number;
  /** called when a tour ends, whether it ran out or the user took over */
  onTourEnd?: () => void;
}

interface Tour {
  stops: number[];
  index: number;
  phase: 'glide' | 'dwell';
  elapsed: number;
  from: number;
  duration: number;
  half: number;
}

/** sine ease: no kink in the speed curve, unlike a cubic that peaks sharply */
const easeInOutSine = (t: number): number => -(Math.cos(Math.PI * t) - 1) / 2;

/**
 * Input handling for a logarithmic axis: wheel zoom that keeps the value under
 * the cursor in place, drag pan with inertia, pinch zoom, keyboard, and a tour
 * that moves a fixed number of decades per second.
 *
 * There is no camera and no transform – the whole state is `window`.
 */
export class ZoomController {
  window: DecadeWindow;

  private velocity = 0; // decades per second
  private lastFrame = 0;
  private raf = 0;
  private tour: Tour | null = null;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private pinch: { distance: number; mid: number; window: DecadeWindow } | null = null;
  private drag: { x: number; t: number; center: number } | null = null;
  private dirty = true;

  private readonly wheelSpeed: number;
  private readonly damping: number;

  constructor(private readonly opts: ZoomOptions) {
    this.wheelSpeed = opts.wheelSpeed ?? 0.0015;
    this.damping = opts.damping ?? 0.92;
    this.window = clampWindow(opts.axis, opts.initial, opts.limits);

    const el = opts.el;
    el.addEventListener('wheel', this.onWheel, { passive: false });
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointermove', this.onPointerMove);
    el.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('pointercancel', this.onPointerUp);
    el.addEventListener('pointerleave', this.onPointerUp);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('resize', this.onResize);

    this.emit();
    this.raf = requestAnimationFrame(this.frame);
  }

  destroy(): void {
    const el = this.opts.el;
    el.removeEventListener('wheel', this.onWheel);
    el.removeEventListener('pointerdown', this.onPointerDown);
    el.removeEventListener('pointermove', this.onPointerMove);
    el.removeEventListener('pointerup', this.onPointerUp);
    el.removeEventListener('pointercancel', this.onPointerUp);
    el.removeEventListener('pointerleave', this.onPointerUp);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('resize', this.onResize);
    cancelAnimationFrame(this.raf);
  }

  private width(): number {
    return Math.max(1, this.opts.el.clientWidth);
  }

  private set(next: DecadeWindow): void {
    this.window = clampWindow(this.opts.axis, next, this.opts.limits);
    this.dirty = true;
  }

  private emit(): void {
    if (this.dirty) {
      this.dirty = false;
      this.opts.onChange(this.window);
    }
  }

  private frame = (now: number): void => {
    const dt = this.lastFrame ? Math.min(0.05, (now - this.lastFrame) / 1000) : 0;
    this.lastFrame = now;

    if (this.tour) {
      this.stepTour(dt);
    } else if (Math.abs(this.velocity) > 0.002 && !this.drag) {
      this.set({ center: this.window.center + this.velocity * dt, half: this.window.half });
      this.velocity *= Math.pow(this.damping, dt * 60);
    }

    this.emit();
    this.raf = requestAnimationFrame(this.frame);
  };

  private onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    this.stopTour();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? this.width() : 1;
    const delta = event.deltaY * unit;

    if (event.shiftKey && !event.ctrlKey) {
      // shift + wheel pans instead of zooming
      this.velocity = 0;
      this.set({ center: this.window.center + delta * 0.004 * this.window.half, half: this.window.half });
      return;
    }
    const factor = Math.exp(delta * this.wheelSpeed);
    this.set(anchorForZoom(this.window, this.window.half * factor, event.offsetX, this.width()));
  };
  private onPointerDown = (event: PointerEvent): void => {
    // Capturing the pointer on the stage would swallow click events of buttons,
    // links and list entries: pointer capture makes the stage the click target.
    // So interactive children are left to their own handlers.
    const target = event.target as Element | null;
    if (target?.closest('button, a, summary, input, select, .listwrap')) return;

    this.opts.el.setPointerCapture?.(event.pointerId);
    this.pointers.set(event.pointerId, { x: event.offsetX, y: event.offsetY });
    this.velocity = 0;
    this.stopTour();
    if (this.pointers.size === 2) this.pinch = this.makePinch();
    else if (this.pointers.size === 1) {
      this.drag = { x: event.offsetX, t: performance.now(), center: this.window.center };
    }
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.pointers.has(event.pointerId)) return;
    this.pointers.set(event.pointerId, { x: event.offsetX, y: event.offsetY });

    if (this.pointers.size >= 2 && this.pinch) {
      const now = this.makePinch();
      if (now && now.distance > 8) {
        const ratio = this.pinch.distance / now.distance;
        this.set(anchorForZoom(this.pinch.window, this.pinch.window.half * ratio, now.mid, this.width()));
      }
      return;
    }

    if (!this.drag) return;
    const center = panBy({ center: this.drag.center, half: this.window.half }, this.width(), event.offsetX - this.drag.x).center;
    const now = performance.now();
    const dt = (now - this.drag.t) / 1000;
    if (dt > 0.008) {
      const instant = (center - this.window.center) / dt;
      this.velocity = 0.7 * this.velocity + 0.3 * instant;
      // carry the new centre along, otherwise every move measures from the old
      // base and the axis snaps back to where the drag started
      this.drag = { x: event.offsetX, t: now, center };
    }
    this.set({ center, half: this.window.half });
  };

  private onPointerUp = (event: PointerEvent): void => {
    this.opts.el.releasePointerCapture?.(event.pointerId);
    this.pointers.delete(event.pointerId);
    if (this.pointers.size < 2) this.pinch = null;
    if (this.pointers.size === 0) this.drag = null;
  };

  private makePinch(): { distance: number; mid: number; window: DecadeWindow } | null {
    const points = [...this.pointers.values()];
    if (points.length < 2) return null;
    const [a, b] = points;
    return {
      distance: Math.hypot(a.x - b.x, a.y - b.y),
      mid: (a.x + b.x) / 2,
      window: { center: this.window.center, half: this.window.half },
    };
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

    const step = event.shiftKey ? 1 : 0.1;
    switch (event.key) {
      case 'ArrowRight':
        this.stopTour();
        this.set({ center: this.window.center + step, half: this.window.half });
        break;
      case 'ArrowLeft':
        this.stopTour();
        this.set({ center: this.window.center - step, half: this.window.half });
        break;
      case '+':
      case '=':
        this.set({ center: this.window.center, half: this.window.half / 1.4 });
        break;
      case '-':
      case '_':
        this.set({ center: this.window.center, half: this.window.half * 1.4 });
        break;
      case 'Home':
        this.jumpTo(this.opts.axis.min);
        break;
      case 'End':
        this.jumpTo(this.opts.axis.max);
        break;
      case ' ':
        if (this.tour) this.stopTour();
        else this.startTour();
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  private onResize = (): void => {
    this.dirty = true;
  };

  private jumpTo(logValue: number): void {
    this.stopTour();
    this.set({ center: logValue, half: Math.min(this.window.half, this.opts.axis.decades / 6) });
  }

  /**
   * Fly from station to station instead of crawling along the axis: ease out of one,
   * ease into the next, rest there. On a 150-decade axis most of the way is empty, so
   * the time is spent on the stations and the gaps are crossed quickly and softly.
   */
  startTour(): void {
    const stops = this.stops();
    const next = stops.findIndex((log) => log > this.window.center + 0.05);
    if (next < 0) return;
    this.beginTour(stops, next, this.window.half);
  }

  /** start at the first station with a readable window, then travel */
  runTour(half = 2.4): void {
    const stops = this.stops();
    if (stops.length === 0) return;
    this.set({ center: stops[0], half });
    this.beginTour(stops, 0, half, 'dwell');
    // the opening pose only needs a beat, nobody wants to stare at the first station
    if (this.tour) this.tour.elapsed = Math.max(0, (this.opts.dwell ?? 2) - 0.7);
  }

  private stops(): number[] {
    const sorted = [...(this.opts.stations ?? [])].sort((a, b) => a - b);
    // stations closer than a few hundredths of a decade are one stop on screen
    return sorted.filter((log, i) => i === 0 || log - sorted[i - 1] > 0.05);
  }

  private beginTour(stops: number[], index: number, half: number, phase: 'glide' | 'dwell' = 'glide'): void {
    this.velocity = 0;
    this.tour = { stops, index, phase, elapsed: 0, from: this.window.center, duration: 0, half };
    if (phase === 'glide') this.aimTour(this.tour);
    this.dirty = true;
  }

  private aimTour(tour: Tour): void {
    const distance = Math.abs(tour.stops[tour.index] - tour.from);
    tour.phase = 'glide';
    tour.elapsed = 0;
    // longer flights get more time, but the time grows slowly: the view zooms out
    // with the distance (see stepTour), so the speed on screen stays calm
    tour.duration = Math.min(3.4, 1.2 + 0.9 * Math.log10(1 + distance));
  }

  private stepTour(dt: number): void {
    const tour = this.tour;
    if (!tour) return;
    tour.elapsed += dt;
    const target = tour.stops[tour.index];
    if (tour.phase === 'glide') {
      const t = Math.min(1, tour.elapsed / tour.duration);
      const distance = Math.abs(target - tour.from);
      // mid-flight the window widens to about 1.2× the distance, so a long jump is
      // seen as travel and the stations glide past at a steady pace on screen.
      // The lift is sin(πt): zero at both ends, so the hand-over to a dwell is seamless.
      const peak = Math.min(this.opts.limits.maxHalf, Math.max(tour.half, 0.6 * distance));
      const lift = Math.sin(Math.PI * t);
      this.set({
        center: tour.from + (target - tour.from) * easeInOutSine(t),
        half: tour.half + (peak - tour.half) * lift,
      });
      if (t >= 1) {
        tour.phase = 'dwell';
        tour.elapsed = 0;
      }
    } else if (tour.elapsed >= (this.opts.dwell ?? 2)) {
      tour.from = target;
      tour.index += 1;
      if (tour.index >= tour.stops.length) this.stopTour();
      else this.aimTour(tour);
    }
  }

  stopTour(): void {
    if (!this.tour) return;
    this.tour = null;
    this.opts.onTourEnd?.();
  }

  get touring(): boolean {
    return this.tour !== null;
  }

  /** jump so that a given log value sits in the middle, used by the station list */
  focus(logValue: number, half = 1.6): void {
    this.stopTour();
    this.velocity = 0;
    this.set({ center: logValue, half });
  }
}
