// On-screen movement stick for touch devices. `TouchStick` is the pure geometry (a press becomes
// the stick center; the drag offset becomes forward/right in -1..1 with a dead zone); the DOM
// binding draws it and writes the result into an InputMap as a software device, so a phone
// drives exactly the same named actions as a keyboard or gamepad. A walker's stick also runs:
// pushed most of the way up the screen, it holds sprint as Shift does.

import type { InputMap } from '../input';
import { NAVIGATION_ACTIONS } from './input-source';
import { preventTextSelection } from './no-select';
import { holdPointer } from './pointer-hold';

export interface TouchStickOptions {
  /** Knob travel radius in CSS pixels (default 56). */
  radius?: number;
  /** Fraction of the radius ignored around the center (default 0.12). */
  deadZone?: number;
  /**
   * How far up the screen the knob goes before a walker runs, as a fraction of the radius
   * (default 0.7). See `running` and `axes({ run: true })`.
   */
  runThreshold?: number;
}

/**
 * How far below `runThreshold` (a fraction of the radius, about 3 px on the default stick) a
 * running thumb has to drop to walk again, so a thumb wavering on the line does not flicker
 * between the two gaits.
 */
const RUN_HYSTERESIS = 0.06;

/** Stick geometry without a DOM: feed it pointer positions, read axes. */
export class TouchStick {
  private center: { x: number; y: number } | undefined;
  private offset: { x: number; y: number } = { x: 0, y: 0 };
  private run = false;
  readonly radius: number;
  readonly runThreshold: number;
  private readonly deadZone: number;

  constructor(options: TouchStickOptions = {}) {
    this.radius = options.radius ?? 56;
    this.deadZone = options.deadZone ?? 0.12;
    this.runThreshold = options.runThreshold ?? 0.7;
  }

  get active(): boolean {
    return this.center !== undefined;
  }

  /** Knob displacement from the center in CSS pixels, clamped to the radius. */
  get knob(): { x: number; y: number } {
    return { ...this.offset };
  }

  /**
   * Whether the knob is far enough up the screen to run: `runThreshold` of the radius, measured
   * straight up, so a push ahead and to the side runs too, up to about 45° off ahead at the rim.
   * Once running it stays so until the knob drops a little below the line.
   */
  get running(): boolean {
    return this.run;
  }

  press(x: number, y: number): void {
    this.center = { x, y };
    this.offset = { x: 0, y: 0 };
    this.run = false;
  }

  drag(x: number, y: number): void {
    if (this.center === undefined) return;
    let dx = x - this.center.x;
    let dy = y - this.center.y;
    const length = Math.hypot(dx, dy);
    if (length > this.radius) {
      dx *= this.radius / length;
      dy *= this.radius / length;
    }
    this.offset = { x: dx, y: dy };
    const up = -dy / this.radius;
    this.run = up >= this.runThreshold - (this.run ? RUN_HYSTERESIS : 0);
  }

  release(): void {
    this.center = undefined;
    this.offset = { x: 0, y: 0 };
    this.run = false;
  }

  /**
   * Movement intent: forward is up the screen, both in -1..1 after the dead zone. With `run` (a
   * walker's stick) the axes reach full scale at `runThreshold` of the radius, in any direction:
   * a walker keeps its full walking speed below the line, and the rim beyond it is for running
   * (`running`) rather than walking a little faster.
   */
  axes(options: { run?: boolean } = {}): { forward: number; right: number } {
    const length = Math.hypot(this.offset.x, this.offset.y) / this.radius;
    if (length <= this.deadZone) return { forward: 0, right: 0 };
    const span = (options.run === true ? Math.min(1, this.runThreshold) : 1) - this.deadZone;
    const magnitude = span > 0 ? Math.min(1, (length - this.deadZone) / span) : 1;
    const scale = magnitude / length;
    const right = (this.offset.x / this.radius) * scale;
    const forward = (-this.offset.y / this.radius) * scale;
    return { forward: Math.abs(forward) < 1e-9 ? 0 : forward, right };
  }
}

export interface TouchJoystickOptions extends TouchStickOptions {
  /** Refocus the keyboard surface before moving (e.g. after using a HUD button). */
  focusTarget?: Pick<HTMLElement, 'focus'>;
  /** Software-device name in the InputMap (default `'touch-joystick'`). */
  source?: string;
  /** Extra class names for styling the root element. */
  className?: string;
  /**
   * `'circles'` (default) draws the base ring and knob; `'none'` leaves the zone invisible, for a
   * host that draws the stick itself (the vehicle console draws the vehicle's own stick).
   */
  appearance?: 'circles' | 'none';
  /**
   * A walker's stick (default false): pushed up past `runThreshold` it also holds `nav-sprint`,
   * and the walk reaches full speed at that line (`TouchStick.axes({ run: true })`). Leave it off
   * wherever sprint means something else, such as a car's handbrake or a boat's anchor.
   */
  run?: boolean;
}

export interface TouchJoystick {
  readonly element: HTMLElement;
  readonly stick: TouchStick;
  setVisible(visible: boolean): void;
  /** Draw the base ring and knob (`'circles'`) or nothing (`'none'`). */
  setAppearance(appearance: 'circles' | 'none'): void;
  /** Turn running on or off (`run`), as the stick passes between a walker and a vehicle. */
  setRun(run: boolean): void;
  /**
   * Show the knob at a position no thumb holds, each -1..1 (forward up the screen): where
   * progressive keys hold the walk. A thumb on the stick shows its own; undefined centres it.
   */
  setIndicator(position: { forward: number; right: number } | undefined): void;
  dispose(): void;
}

const ACTIONS = NAVIGATION_ACTIONS;

/**
 * Add a movement stick to `container` (bottom-left by default styling). The stick captures its
 * own pointer, so the rest of the canvas keeps handling look/zoom gestures. It lets go when the
 * page is hidden or loses focus, or when touch events show its thumb has left the screen, since a
 * lift then may never reach the page. A new press always takes it over.
 */
export function createTouchJoystick(
  container: HTMLElement,
  input: Pick<InputMap, 'setVirtual' | 'clearVirtual'>,
  options: TouchJoystickOptions = {},
): TouchJoystick {
  const stick = new TouchStick(options);
  const source = options.source ?? 'touch-joystick';
  const document = container.ownerDocument;
  const root = document.createElement('div');
  root.className = ['molen-touch-joystick', options.className].filter(Boolean).join(' ');
  root.setAttribute('aria-hidden', 'true');
  const size = stick.radius * 2 + 32;
  Object.assign(root.style, {
    position: 'absolute',
    left: '24px',
    bottom: '24px',
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.16)',
    border: '2px solid rgba(255, 255, 255, 0.45)',
    touchAction: 'none',
    zIndex: '2',
  });
  preventTextSelection(root);
  const knob = document.createElement('div');
  Object.assign(knob.style, {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: '56px',
    height: '56px',
    margin: '-28px 0 0 -28px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.75)',
    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.3)',
    pointerEvents: 'none',
  });
  root.append(knob);
  container.append(root);
  const setAppearance = (appearance: 'circles' | 'none'): void => {
    const circles = appearance === 'circles';
    root.style.background = circles ? 'rgba(255, 255, 255, 0.16)' : 'transparent';
    root.style.border = circles ? '2px solid rgba(255, 255, 255, 0.45)' : '2px solid transparent';
    knob.style.display = circles ? '' : 'none';
  };
  setAppearance(options.appearance ?? 'circles');

  let run = options.run === true;
  let indicator: { forward: number; right: number } | undefined;
  const showIndicator = (): void => {
    if (stick.active) return;
    if (indicator === undefined) {
      knob.style.transform = '';
      return;
    }
    // Inside the ring, as a thumb's knob is clamped to it.
    const length = Math.hypot(indicator.right, indicator.forward);
    const scale = length > 1 ? 1 / length : 1;
    const x = indicator.right * scale * stick.radius;
    const y = -indicator.forward * scale * stick.radius;
    knob.style.transform = `translate(${x}px, ${y}px)`;
  };
  const publish = (): void => {
    const { forward, right } = stick.axes({ run });
    input.setVirtual(source, ACTIONS.forward, Math.max(0, forward));
    input.setVirtual(source, ACTIONS.back, Math.max(0, -forward));
    input.setVirtual(source, ACTIONS.right, Math.max(0, right));
    input.setVirtual(source, ACTIONS.left, Math.max(0, -right));
    input.setVirtual(source, ACTIONS.sprint, run && stick.running ? 1 : 0);
    const { x, y } = stick.knob;
    knob.style.transform = `translate(${x}px, ${y}px)`;
  };
  const center = (): { x: number; y: number } => {
    const rect = root.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  };
  // One thumb at a time, let go on any end of it, including the page being hidden under it.
  const hold = holdPointer(root, {
    focusTarget: options.focusTarget,
    down(event) {
      const { x, y } = center();
      stick.press(x, y);
      stick.drag(event.clientX, event.clientY);
      publish();
    },
    move(event) {
      stick.drag(event.clientX, event.clientY);
      publish();
    },
    up() {
      stick.release();
      input.clearVirtual(source);
      knob.style.transform = '';
      showIndicator();
    },
  });

  return {
    element: root,
    stick,
    setVisible(visible: boolean): void {
      root.style.display = visible ? '' : 'none';
      if (!visible) hold.end();
    },
    setAppearance,
    setRun(next: boolean): void {
      if (next === run) return;
      run = next;
      // A thumb already on the stick: re-scale its walk, and let go of sprint off foot.
      if (stick.active) publish();
    },
    setIndicator(position) {
      indicator = position;
      showIndicator();
    },
    dispose(): void {
      hold.dispose();
      root.remove();
    },
  };
}
