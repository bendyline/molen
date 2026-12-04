// The parts of an Earth view's canvas a host's own interface covers (`EarthView.setViewInsets`),
// and the lens shift that centres the view on the rest.
//
// A phone held upright has little canvas to spare: a vehicle console along the bottom, or a map
// sheet over its lower half, covers the car or aircraft a chase view puts at the canvas's centre.
// The view does not move its camera for them: the renderer's lens shift (`Renderer.setLensShift`)
// draws the same picture moved, so what the camera looks at stands in the middle of the part that
// shows. A change of insets eases from the insets on screen to the new ones; the shift is worked
// out from them each frame, so a resize applies at once.

/** Parts of the canvas a host's own interface covers, in CSS pixels from each edge. */
export interface EarthViewInsets {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

/** How a change of insets eases in (`EarthView.setViewInsets`). */
export interface EarthViewInsetsOptions {
  /** Milliseconds from the insets on screen to the new ones (default 250; 0 jumps). */
  transitionMs?: number;
}

type Edges = readonly [top: number, right: number, bottom: number, left: number];

const NONE: Edges = [0, 0, 0, 0];
const DEFAULT_TRANSITION_MS = 250;

function edges(insets: EarthViewInsets | undefined): Edges {
  const edge = (value: number | undefined): number =>
    value !== undefined && Number.isFinite(value) && value > 0 ? value : 0;
  return insets === undefined
    ? NONE
    : [edge(insets.top), edge(insets.right), edge(insets.bottom), edge(insets.left)];
}

/**
 * The lens shift, CSS pixels right and down, that centres a `width` × `height` canvas's view on
 * the part `insets` leave uncovered. Insets that meet or cross are scaled down to leave a pixel
 * between them.
 */
export function viewInsetShift(
  insets: EarthViewInsets | undefined,
  width: number,
  height: number,
): [number, number] {
  const [top, right, bottom, left] = edges(insets);
  const axis = (start: number, end: number, size: number): number => {
    const covered = start + end;
    const room = Math.max(0, size - 1);
    const scale = covered > room && covered > 0 ? room / covered : 1;
    return ((start - end) * scale) / 2;
  };
  return [axis(left, right, width), axis(top, bottom, height)];
}

/** The insets on screen, eased from one `set` to the next on a frame clock in milliseconds. */
export class ViewInsetsTransition {
  private from: Edges = NONE;
  private to: Edges = NONE;
  private start = 0;
  private duration = 0;

  /** The insets to ease to from what is on screen at `now`. */
  set(insets: EarthViewInsets | undefined, now: number, options?: EarthViewInsetsOptions): void {
    const target = edges(insets);
    const ms = options?.transitionMs ?? DEFAULT_TRANSITION_MS;
    const duration = Number.isFinite(ms) && ms > 0 ? ms : 0;
    // The same insets again leave a transition running, unless they ask to jump.
    if (target.every((value, i) => value === this.to[i]) && duration > 0) return;
    this.from = this.edgesAt(now);
    this.to = target;
    this.start = now;
    this.duration = duration;
  }

  /** The insets on screen at `now`. */
  at(now: number): Required<EarthViewInsets> {
    return named(this.edgesAt(now));
  }

  /** The insets last set (where a transition ends). */
  get target(): Required<EarthViewInsets> {
    return named(this.to);
  }

  private edgesAt(now: number): Edges {
    const t = this.duration > 0 ? Math.min(1, Math.max(0, (now - this.start) / this.duration)) : 1;
    // Smoothstep: no jolt as the shift sets off or arrives.
    const k = t * t * (3 - 2 * t);
    const [a0, a1, a2, a3] = this.from;
    const [b0, b1, b2, b3] = this.to;
    return [a0 + (b0 - a0) * k, a1 + (b1 - a1) * k, a2 + (b2 - a2) * k, a3 + (b3 - a3) * k];
  }
}

function named([top, right, bottom, left]: Edges): Required<EarthViewInsets> {
  return { top, right, bottom, left };
}
