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
}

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
  private tourRate = 0;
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

    if (this.tourRate !== 0) {
      this.set({ center: this.window.center + this.tourRate * dt, half: this.window.half });
      if (this.window.center >= this.opts.axis.max - this.window.half * 0.01) this.stopTour();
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
        if (this.tourRate === 0) this.startTour(1);
        else this.stopTour();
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

  /** move along the axis at a constant number of decades per second */
  startTour(decadesPerSecond = 1): void {
    this.velocity = 0;
    this.tourRate = decadesPerSecond;
    this.dirty = true;
  }

  /** start at the beginning of the axis with a readable window, then travel */
  runTour(decadesPerSecond = 1, half = 3): void {
    this.set({ center: this.opts.axis.min + half, half });
    this.startTour(decadesPerSecond);
  }

  stopTour(): void {
    this.tourRate = 0;
  }

  get touring(): boolean {
    return this.tourRate !== 0;
  }

  /** jump so that a given log value sits in the middle, used by the station list */
  focus(logValue: number, half = 1.6): void {
    this.stopTour();
    this.velocity = 0;
    this.set({ center: logValue, half });
  }
}
