// The vehicle console: on-screen touch controls drawn as the vehicle's own. A strip along the
// bottom edge shows its stick (or wheel, or handlebars), pedals, throttle, gear and flap handles
// and dials in 3D through one small WebGL context; invisible zones over them work the controls
// through the same navigation actions as keys and gamepads, and the vehicle's control session.
// A host may have it draw a control of the host's own the same way (`setHostControl`): a kit part
// in the host element's rectangle, lit, faded and outlined as the console's own.

import type { InputMap } from '../input';
import type { ModelSignals } from '../model-signals';
import { preventTextSelection } from '../navigation/no-select';
import type { ProgressiveAxis, ProgressiveKeyState } from '../navigation/progressive-keys';
import { createTouchJoystick, type TouchJoystick } from '../navigation/touch-joystick';
import {
  createTouchButtonZone,
  createTouchLeverZone,
  type TouchZone,
} from '../navigation/touch-lever';
import { DOOR_VIEW } from './camera';
import {
  aircraftDeck,
  buttonTip,
  CONSOLE_ICONS,
  type ConsoleButton,
  type ConsoleItem,
  type ConsoleSubject,
  type ConsoleTip,
  consoleJumpLabel,
  consoleOnFootStickTip,
  consoleUseLabel,
  itemTip,
  onFootDeck,
  subjectButtons,
  vehicleDeck,
} from './deck';
import { DOOR_HANDLE_SIGNAL, kitDoorHandle } from './kit';
import { type ConsoleLayout, layoutConsole } from './layout';
import { type ConsolePart, createControlPart } from './parts';
import { type ConsoleRect, createConsoleStrip, type StripPlacement } from './strip';
import { actionKeys, createConsoleTooltips, type TipRect } from './tooltip';

export interface VehicleConsoleOptions {
  /**
   * Where the controls write: a navigation input map (`NavigationInputSource.map`). With
   * `getProfile`, a control's tooltip lists the keys its actions are bound to.
   */
  input: Pick<InputMap, 'setVirtual' | 'clearVirtual'> & Partial<Pick<InputMap, 'getProfile'>>;
  /**
   * Refocused when a control is touched, so keys keep working (usually the canvas). A mouse
   * resting on a dial over it shows the dial's tooltip.
   */
  focusTarget?: HTMLElement;
  /** `left` puts the stick on the right and the throttle on the left. */
  handed?: 'right' | 'left';
  /** Opacity of controls nobody is touching (default 0.42); touched ones show solid. */
  restOpacity?: number;
  /** Highest device pixel ratio the strip draws at (default 2). */
  maxPixelRatio?: number;
  /** Prefix of the console's software devices in the input map (default `'vehicle-console'`). */
  source?: string;
  /**
   * Draw the subject's change-view and leave buttons in the top corner (default true). A host
   * that offers them in its own toolbar passes false, reads `buttons` and presses each with
   * `tap`. The "more controls" button a landscape phone needs stays in the corner either way.
   */
  cornerButtons?: boolean;
  /**
   * `'touch'` (default): controls to work by touch, on show the whole time. `'keys'`, for a device
   * without touch: nothing shows until progressive keys move something (`showKeys`), then only
   * the stick, wheel, pedals or walk stick they move, solid while a key is on it and ghosted while
   * it stays off centre, fading out {@link CONSOLE_KEYS_LINGER_MS} after it is back at centre.
   * It takes no pointer input, has no buttons, and leaves the host's `--molen-console-*` layout
   * variables at zero.
   */
  display?: 'touch' | 'keys';
}

/** How long a `keys` console keeps a control on show once it is back at centre, ms. */
export const CONSOLE_KEYS_LINGER_MS = 2000;

/** The kit parts a host's own control can be drawn as (`VehicleConsole.setHostControl`). */
export type ConsoleHostPart =
  /**
   * A door's lever handle: a round rose of dark trim, a chrome lever from its middle to the right
   * with the `label` lettered along its grip, swinging down about the rose as it is `pressed`.
   */
  'door-handle';

/** A host's own control, drawn by the console as one of its parts. */
export interface ConsoleHostControl {
  part: ConsoleHostPart;
  /** Lettering on the part (a door handle's grip): a word or two, such as "Get out". */
  label?: string;
  /**
   * The host's element for the control, over the console's container: the part is drawn fitted
   * to its rectangle and centred, so give it the shape `setHostControl` returns. The host keeps
   * its touches, focus and accessible name; the console only draws.
   */
  element: HTMLElement;
  /** A thumb is on it: drawn solid, as a touched control is, else at the rest opacity. */
  active?: boolean;
  /** How far it is worked, 0..1 (a door handle pulled down): eased there, as a lever moves. */
  pressed?: number;
}

/** What the console says back about a host's control it draws. */
export interface ConsoleHostControlInfo {
  /**
   * The shape of the part's picture, all its travel included (width / height): an element of
   * this shape holds it with no room to spare.
   */
  aspect: number;
}

export interface VehicleConsole {
  /** The console's layer: it fills the container and passes touches through between controls. */
  readonly element: HTMLElement;
  /** The touch stick, under the drawn stick (or drawn as its two circles on foot). */
  readonly joystick: TouchJoystick;
  /** How it shows (`VehicleConsoleOptions.display`). */
  readonly display: 'touch' | 'keys';
  /**
   * The ids of the items on show (`'stick'`, `'pedals'`, ...): every laid-out item of a touch
   * console; on a keys console those the keys moved lately, while they fade in or out.
   */
  readonly showing: readonly string[];
  readonly subject: ConsoleSubject | undefined;
  /** Where everything went, after the latest layout. */
  readonly layout: ConsoleLayout | undefined;
  /**
   * False while WebGL is unavailable: the controls still work, drawn as plain outlines. A lost
   * context makes it false until the context is restored; a host that drew a control of its own
   * meanwhile (`setHostControl` answered undefined) may hand it back once this is true again.
   */
  readonly drawing: boolean;
  /**
   * The subject's top buttons (change the view, leave the vehicle), drawn in the corner unless
   * `cornerButtons` is false; empty while there is no subject or the console is hidden.
   */
  readonly buttons: readonly ConsoleButton[];
  /**
   * Press and release a navigation action as a tap on a console button does (a host's own
   * button for one of `buttons`). It refocuses `focusTarget` first: the input map takes actions
   * only while that element has focus, and a click on the host's button moved it away.
   */
  tap(action: string): void;
  /**
   * Draw a host's own control as one of the console's parts (a door handle to leave by, say):
   * lit and outlined like the console's controls, faded with them, solid while `active`, in the
   * same pass. The host keeps the element and its touches. Call it again with the same `id` to
   * update it (the part is kept while its `part` and `label` stay) and with `undefined` to take
   * it away. It draws while the console is on show. Returns undefined, drawing nothing, while the
   * console cannot draw (`drawing` false: no WebGL), so the host draws the control itself.
   */
  setHostControl(
    id: string,
    control: ConsoleHostControl | undefined,
  ): ConsoleHostControlInfo | undefined;
  /**
   * What the viewer is in: an aircraft, a vehicle, on foot, or `undefined` for nothing (the
   * console hides). Call it whenever that may change; the same vehicle keeps its parts.
   */
  setSubject(subject: ConsoleSubject | undefined): void;
  setVisible(visible: boolean): void;
  /**
   * Where progressive keys hold their axes this frame (`NavigationInput.progressive`; undefined
   * when nothing is off centre); call before `update`. A `keys` console shows what they move;
   * either kind shows a walk the keys hold on the walking stick's knob.
   */
  showKeys(state: ProgressiveKeyState | undefined): void;
  /**
   * Pose and draw. Call once per frame after the frame renders (dials copy the cockpit's world
   * matrices). It draws only when something moved, faded or changed size.
   */
  update(nowMs: number): void;
  dispose(): void;
}

interface Slot {
  item: ConsoleItem;
  part?: ConsolePart;
  zone?: TouchZone;
  button?: HTMLButtonElement;
  rect?: ConsoleRect;
  aspect?: number;
  opacity: number;
  active: boolean;
  preview?: number;
  /** A `keys` console: the progressive axes this item shows, and until when it stays on show. */
  keyAxes?: readonly ProgressiveAxis[];
  keysUntil?: number;
}

/** A host's control the console draws. */
interface HostSlot {
  control: ConsoleHostControl;
  /** What the part was built from: a new part when it changes. */
  build: string;
  part: ConsolePart;
  ready: boolean;
  rect?: ConsoleRect;
  aspect?: number;
  opacity: number;
  pressed: number;
}

/** A kit part for a host's control (`setHostControl`). */
function hostPart(id: string, control: ConsoleHostControl): ConsolePart {
  const kit = kitDoorHandle(control.label);
  return createControlPart({
    id,
    root: kit.root,
    pose: kit.pose,
    moving: kit.moving,
    view: DOOR_VIEW,
    samples: [{}, { [DOOR_HANDLE_SIGNAL]: 1 }],
    dispose: kit.dispose,
  });
}

/** The readings a host's part is posed with: it moves by `pressed` alone. */
const NO_SIGNALS: ModelSignals = {};

/** Whether two rectangles are the same to the pixel's hundredth (or both absent). */
function sameRect(a: ConsoleRect | undefined, b: ConsoleRect | undefined): boolean {
  if (a === undefined || b === undefined) return a === b;
  const near = (x: number, y: number): boolean => Math.abs(x - y) < 0.01;
  return (
    near(a.left, b.left) && near(a.top, b.top) && near(a.width, b.width) && near(a.height, b.height)
  );
}

/**
 * What a `keys` console shows for each axis: an aircraft's stick (pitch and roll) and rudder
 * pedals (yaw); a vehicle's wheel or handlebars (steering and a rider's lean) and its pedals (gas
 * and brake), or the wheel where it has no pedals; on foot the walking stick.
 */
function keyAxesOf(item: ConsoleItem, subject: ConsoleSubject, items: readonly ConsoleItem[]) {
  const pedals = items.some((other) => other.id === 'pedals');
  if (subject.kind === 'aircraft') {
    if (item.id === 'stick') return ['forward', 'right'] as const;
    if (item.id === 'pedals') return ['yaw'] as const;
    return undefined;
  }
  if (subject.kind === 'vehicle') {
    if (item.id === 'stick')
      return pedals ? (['right', 'lean'] as const) : (['forward', 'right', 'lean'] as const);
    if (item.id === 'pedals') return ['forward'] as const;
    return undefined;
  }
  return item.id === 'stick' ? (['forward', 'right'] as const) : undefined;
}

/** What makes two subjects the same: the same vehicle model, or both on foot. */
function subjectKey(subject: ConsoleSubject | undefined): unknown {
  if (subject === undefined) return undefined;
  if (subject.kind === 'aircraft' || subject.kind === 'vehicle') return subject.visual;
  return subject.kind;
}

/** Whether a subject shows its dials (an aircraft's in a chase view, a vehicle's speedometer). */
function showsGauges(subject: ConsoleSubject | undefined): boolean {
  return (subject?.kind === 'aircraft' || subject?.kind === 'vehicle') && subject.gauges === true;
}

/** The units a vehicle's speedometer reads in: a change needs a new face. */
function speedUnitOf(subject: ConsoleSubject | undefined): string | undefined {
  return subject?.kind === 'vehicle' ? subject.speedUnit : undefined;
}

/**
 * Add a vehicle console to `container` (which should be positioned, e.g. the stage around the
 * canvas). It shows nothing until `setSubject`.
 */
export function createVehicleConsole(
  container: HTMLElement,
  options: VehicleConsoleOptions,
): VehicleConsole {
  const document = container.ownerDocument;
  const view = document.defaultView;
  const source = options.source ?? 'vehicle-console';
  const keysMode = options.display === 'keys';
  const mirror = options.handed === 'left';
  const restOpacity = options.restOpacity ?? 0.42;
  const reducedMotion = view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

  const root = document.createElement('div');
  root.className = 'molen-console';
  Object.assign(root.style, {
    position: 'absolute',
    inset: '0',
    pointerEvents: 'none',
    overflow: 'hidden',
    zIndex: '2',
  });
  // Its wheel, pedals, sticks and buttons take long holds and drags, which must not select.
  preventTextSelection(root);
  container.append(root);
  const canvas = document.createElement('canvas');
  canvas.className = 'molen-console-strip';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'absolute',
    left: '0',
    bottom: '0',
    width: '100%',
    height: '0',
    pointerEvents: 'none',
    // A thin dark rim keeps the ghosted parts readable over bright sky and snow.
    filter: 'drop-shadow(0 0 1px rgb(0 0 0 / 70%)) drop-shadow(0 1px 2.5px rgb(0 0 0 / 35%))',
  });
  root.append(canvas);
  // Measures the host's safe-area insets (`--molen-console-inset-left` and so on).
  const probe = document.createElement('div');
  Object.assign(probe.style, {
    position: 'absolute',
    visibility: 'hidden',
    pointerEvents: 'none',
    paddingLeft: 'var(--molen-console-inset-left, 0px)',
    paddingRight: 'var(--molen-console-inset-right, 0px)',
    paddingTop: 'var(--molen-console-inset-top, 0px)',
    paddingBottom: 'var(--molen-console-inset-bottom, 0px)',
  });
  root.append(probe);
  const joystick = createTouchJoystick(root, options.input, {
    ...(options.focusTarget ? { focusTarget: options.focusTarget } : {}),
    appearance: 'circles',
  });
  // A keys console shows the stick and takes no touch; it starts out of sight.
  joystick.element.style.pointerEvents = keysMode ? 'none' : 'auto';
  if (keysMode) joystick.element.style.opacity = '0';
  const top = document.createElement('div');
  top.className = 'molen-console-buttons';
  Object.assign(top.style, {
    position: 'absolute',
    display: 'flex',
    gap: '8px',
    pointerEvents: 'none',
  });
  root.append(top);

  // --- Tooltips, for a mouse or pen resting on a control. ---
  const tooltips = createConsoleTooltips(root, (actions) => {
    try {
      const bindings = options.input.getProfile?.().bindings;
      return bindings ? actionKeys(bindings, actions) : [];
    } catch {
      return [];
    }
  });
  const hovering = (event: PointerEvent): boolean =>
    (event.pointerType === 'mouse' || event.pointerType === 'pen') && event.buttons === 0;
  /** An element's rectangle in the console's layer. */
  const rectOf = (element: HTMLElement): TipRect => {
    const layer = root.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    return {
      left: box.left - layer.left,
      top: box.top - layer.top,
      width: box.width,
      height: box.height,
    };
  };
  /** Show `tip()` while a mouse rests on `element`, placed against `rect()` (default its own). */
  const hoverable = (
    element: HTMLElement,
    key: object,
    tip: () => ConsoleTip | undefined,
    rect: () => TipRect = () => rectOf(element),
  ): void => {
    element.addEventListener('pointerenter', (event) => {
      const shown = hovering(event) ? tip() : undefined;
      if (shown) tooltips.enter(key, shown, rect);
    });
    element.addEventListener('pointerleave', () => tooltips.leave(key));
    element.addEventListener('pointerdown', () => tooltips.press(key));
  };

  let drawing = true;
  const strip = createConsoleStrip(
    canvas,
    () => {
      drawing = false;
      canvas.style.display = 'none';
      joystick.setAppearance('circles');
      for (const slot of slots) if (slot.zone) outline(slot.zone, slot.item);
    },
    () => {
      // The context is back: the controls as parts again, built afresh as for a new subject
      // (their zones were outlined), and the hosts' parts compiled again before they show.
      drawing = true;
      canvas.style.display = '';
      clearSlots();
      if (subject) build(subject);
      for (const [id, host] of hosts) {
        host.ready = false;
        void strip.prepare([host.part]).then(() => {
          if (hosts.get(id) !== host) return;
          host.ready = true;
          dirty = true;
        });
      }
      show();
    },
  );

  // --- Navigation actions: each held by a software device of its own. ---
  const held = new Set<string>();
  const setAction = (action: string, value: number): void => {
    held.add(action);
    options.input.setVirtual(`${source}:${action}`, action, value);
  };
  const releaseActions = (): void => {
    for (const action of held) options.input.clearVirtual(`${source}:${action}`);
    held.clear();
  };
  // One short press: a keyboard or assistive click on a button, or the host's `tap`. The input
  // map takes actions only while its element has focus, which a click on a host's button took
  // away, so focus comes back first.
  const tapAction = (action: string): void => {
    options.focusTarget?.focus({ preventScroll: true });
    setAction(action, 1);
    view?.setTimeout(() => setAction(action, 0), 120);
  };

  // --- Buttons. ---
  const makeButton = (spec: ConsoleButton, size: number): HTMLButtonElement => {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = 'molen-console-button';
    element.setAttribute('aria-label', spec.label);
    // The console's own tooltip, not `title`: the browser's would show over it a moment later.
    hoverable(element, element, () => buttonTip(spec));
    element.innerHTML = `<svg viewBox="0 0 24 24" width="${Math.round(size * 0.45)}" height="${Math.round(size * 0.45)}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${spec.icon}</svg>`;
    Object.assign(element.style, {
      width: `${size}px`,
      height: `${size}px`,
      display: 'grid',
      placeItems: 'center',
      padding: '0',
      borderRadius: '50%',
      border: '1px solid rgb(255 255 255 / 38%)',
      background: 'rgb(14 20 26 / 30%)',
      color: '#fff',
      backdropFilter: 'blur(6px)',
      pointerEvents: 'auto',
      touchAction: 'none',
      userSelect: 'none',
      cursor: 'pointer',
    });
    let pointer: number | undefined;
    const up = (): void => {
      if (pointer === undefined) return;
      if (element.hasPointerCapture(pointer)) element.releasePointerCapture(pointer);
      pointer = undefined;
      element.style.background = 'rgb(14 20 26 / 30%)';
      if (spec.action) setAction(spec.action, 0);
    };
    element.addEventListener('pointerdown', (event) => {
      if (pointer !== undefined) return;
      event.preventDefault();
      event.stopPropagation();
      options.focusTarget?.focus({ preventScroll: true });
      pointer = event.pointerId;
      element.setPointerCapture(event.pointerId);
      element.style.background = 'rgb(14 20 26 / 62%)';
      if (spec.action) setAction(spec.action, 1);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
      element.addEventListener(type, (event) => {
        if (event.pointerId === pointer) up();
      });
    // A keyboard or assistive click: one short press.
    element.addEventListener('click', (event) => {
      if (event.detail !== 0 || !spec.action) return;
      tapAction(spec.action);
    });
    return element;
  };

  // --- The subject's slots. ---
  let subject: ConsoleSubject | undefined;
  let key: unknown;
  let slots: Slot[] = [];
  let ready = false;
  let visible = true;
  let layout: ConsoleLayout | undefined;
  let drawerOpen = false;
  let dirty = true;
  let last: number | undefined;
  let lastGauges = Number.NEGATIVE_INFINITY;
  let size = { width: -1, height: -1 };
  let buttons: readonly ConsoleButton[] = [];
  let topButtons: HTMLButtonElement[] = [];
  let drawerButton: HTMLButtonElement | undefined;
  let generation = 0;
  /** The dial a mouse rests on: dials have no element over them, so the console finds it. */
  let hoveredGauge: Slot | undefined;
  /** What progressive keys hold, from `showKeys`. */
  let keyState: ProgressiveKeyState | undefined;
  /** Host controls drawn as parts (`setHostControl`), by id. */
  const hosts = new Map<string, HostSlot>();
  /** The strip canvas's height: the console's, or taller to reach a host control above it. */
  let canvasHeight = -1;

  // The stick's zone is the touch stick's own element, kept for every subject.
  const stickSlot = (): Slot | undefined => slots.find((slot) => slot.item.zone?.kind === 'stick');
  hoverable(
    joystick.element,
    joystick,
    () => {
      const slot = stickSlot();
      return slot ? itemTip(slot.item) : undefined;
    },
    () => stickSlot()?.rect ?? rectOf(joystick.element),
  );
  // A dial lets touches through to the world, so a mouse over one is over the canvas.
  const gaugeAt = (event: PointerEvent): Slot | undefined => {
    if (!hovering(event) || options.focusTarget === undefined) return undefined;
    if (event.target !== options.focusTarget) return undefined;
    const layer = root.getBoundingClientRect();
    const x = event.clientX - layer.left;
    const y = event.clientY - layer.top;
    return slots.find((slot) => {
      const rect = slot.item.gauge ? slot.rect : undefined;
      return (
        rect !== undefined &&
        x >= rect.left &&
        x < rect.left + rect.width &&
        y >= rect.top &&
        y < rect.top + rect.height
      );
    });
  };
  const hoverGauge = (slot: Slot | undefined): void => {
    if (slot === hoveredGauge) return;
    if (hoveredGauge) tooltips.leave(hoveredGauge);
    hoveredGauge = slot;
    const tip = slot ? itemTip(slot.item) : undefined;
    // A relayout hides the tooltip, so the dial's rectangle holds while it shows.
    const rect = slot?.rect;
    if (slot && tip && rect) tooltips.enter(slot, tip, () => rect);
  };
  const hideTips = (): void => {
    tooltips.hide();
    hoveredGauge = undefined;
  };
  const onGaugeMove = (event: PointerEvent): void => {
    if (visible && subject !== undefined && !keysMode) hoverGauge(gaugeAt(event));
  };
  const onGaugeLeave = (): void => hoverGauge(undefined);
  container.addEventListener('pointermove', onGaugeMove, { capture: true, passive: true });
  container.addEventListener('pointerdown', onGaugeLeave, { capture: true, passive: true });
  container.addEventListener('pointerleave', onGaugeLeave);

  const outline = (zone: TouchZone, item: ConsoleItem): void => {
    Object.assign(zone.element.style, {
      border: '1px solid rgb(255 255 255 / 45%)',
      borderRadius: '12px',
      background: 'rgb(255 255 255 / 8%)',
      color: '#fff',
      font: '11px system-ui, sans-serif',
      display: 'grid',
      placeItems: 'center',
    });
    zone.element.textContent = item.id;
  };

  const clearSlots = (): void => {
    hideTips();
    for (const slot of slots) {
      slot.zone?.dispose();
      slot.button?.remove();
      slot.part?.dispose();
    }
    slots = [];
    buttons = [];
    for (const element of topButtons) element.remove();
    topButtons = [];
    drawerButton?.remove();
    drawerButton = undefined;
    releaseActions();
    strip.clear();
  };

  const build = (next: ConsoleSubject): void => {
    const context = { setAction, mirror };
    const items =
      next.kind === 'aircraft'
        ? aircraftDeck(next, context)
        : next.kind === 'vehicle'
          ? vehicleDeck(next, context)
          : onFootDeck(next);
    for (const item of items) {
      const keyAxes = keyAxesOf(item, next, items);
      // A keys console shows only what the keys move, and nothing to press.
      if (keysMode && keyAxes === undefined) continue;
      const slot: Slot = {
        item,
        opacity: keysMode ? 0 : restOpacity,
        active: false,
        ...(keyAxes !== undefined ? { keyAxes } : {}),
      };
      if (item.part) {
        try {
          slot.part = item.part();
        } catch (error) {
          console.warn(`Vehicle console: no ${item.id} part:`, error);
        }
      }
      const zone = keysMode ? undefined : item.zone;
      if (zone?.kind === 'lever') {
        const invert = zone.invert === true;
        slot.zone = createTouchLeverZone(root, {
          ...(options.focusTarget ? { focusTarget: options.focusTarget } : {}),
          axis: zone.axis ?? 'y',
          // A share of the control's own rectangle, measured when a thumb lands.
          travel: () =>
            Math.max(
              24,
              (zone.axis === 'x' ? (slot.rect?.width ?? 100) : (slot.rect?.height ?? 100)) *
                zone.travel,
            ),
          min: zone.min ?? 0,
          max: zone.max ?? 1,
          ...(zone.spring !== undefined ? { spring: invert ? 1 - zone.spring : zone.spring } : {}),
          ...(zone.detents !== undefined
            ? { detents: invert ? zone.detents.map((d) => 1 - d) : zone.detents }
            : {}),
          read: () => (invert ? 1 - zone.read() : zone.read()),
          change: (raw) => {
            const value = invert ? 1 - raw : raw;
            if (zone.preview) slot.preview = value;
            zone.change?.(value);
            dirty = true;
          },
          release: (raw) => {
            const value = invert ? 1 - raw : raw;
            slot.preview = undefined;
            zone.release?.(value);
            dirty = true;
          },
          active: (active) => {
            slot.active = active;
            if (active && zone.preview) slot.preview = zone.read();
          },
        });
      } else if (zone?.kind === 'hold') {
        slot.zone = createTouchButtonZone(root, {
          ...(options.focusTarget ? { focusTarget: options.focusTarget } : {}),
          press: () => {
            slot.active = true;
            slot.preview = 1;
            setAction(zone.action, 1);
          },
          release: () => {
            slot.active = false;
            slot.preview = undefined;
            setAction(zone.action, 0);
          },
        });
      } else if (zone?.kind === 'tap') {
        slot.zone = createTouchButtonZone(root, {
          ...(options.focusTarget ? { focusTarget: options.focusTarget } : {}),
          press: () => {
            slot.active = true;
            zone.press();
            dirty = true;
          },
          release: () => {
            slot.active = false;
          },
        });
      }
      if (slot.zone) {
        const element = slot.zone.element;
        hoverable(
          element,
          slot,
          () => itemTip(item),
          () => slot.rect ?? rectOf(element),
        );
        if (!drawing) outline(slot.zone, item);
      }
      if (item.button && !keysMode) {
        slot.button = makeButton(item.button, Math.round(item.size[0]));
        slot.button.style.position = 'absolute';
        root.append(slot.button);
      }
      slots.push(slot);
    }
    buttons = keysMode ? [] : subjectButtons(next);
    topButtons =
      options.cornerButtons === false || keysMode
        ? []
        : buttons.map((spec) => makeButton(spec, 44));
    top.replaceChildren(...topButtons);
    joystick.setAppearance(stickSlot()?.part && drawing ? 'none' : 'circles');
    ready = false;
    const built = ++generation;
    const parts = slots.flatMap((slot) => (slot.part ? [slot.part] : []));
    void strip.prepare(parts).then(() => {
      if (built !== generation) return;
      ready = true;
      dirty = true;
    });
  };

  const readInsets = (): { left: number; right: number; top: number; bottom: number } => {
    const style = view?.getComputedStyle(probe);
    const px = (value: string | undefined): number => Number.parseFloat(value ?? '') || 0;
    return {
      left: px(style?.paddingLeft),
      right: px(style?.paddingRight),
      top: px(style?.paddingTop),
      bottom: px(style?.paddingBottom),
    };
  };

  const relayout = (): void => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    size = { width, height };
    if (subject === undefined) return;
    // Controls may move under a tooltip.
    hideTips();
    const insets = readInsets();
    const gauges = showsGauges(subject);
    const items = slots
      .map((slot) => slot.item)
      .filter((item) => !item.gauge || gauges)
      .filter((item) => item.part === undefined || slots.find((s) => s.item === item)?.part);
    layout = layoutConsole({ width, height, items, insets, mirror, drawerOpen });
    for (const slot of slots) {
      const rect = layout.rects.get(slot.item.id);
      slot.rect = rect;
      slot.zone?.setVisible(rect !== undefined && slot.item.zone?.kind !== 'stick');
      if (rect) slot.zone?.place(rect);
      if (slot.button) {
        slot.button.style.display = rect ? 'grid' : 'none';
        if (rect)
          Object.assign(slot.button.style, {
            left: `${rect.left}px`,
            top: `${rect.top}px`,
            width: `${rect.width}px`,
            height: `${rect.height}px`,
          });
      }
      if (rect && slot.part) {
        const aspect = rect.width / rect.height;
        if (aspect !== slot.aspect) {
          slot.part.fit(aspect);
          slot.aspect = aspect;
        }
      }
    }
    const stick = joystick.element.style;
    stick.left = mirror ? '' : `${layout.stick.side}px`;
    stick.right = mirror ? `${layout.stick.side}px` : '';
    stick.bottom = `${layout.stick.bottom}px`;
    Object.assign(top.style, {
      top: `${insets.top + 12}px`,
      left: mirror ? `${insets.left + 12}px` : '',
      right: mirror ? '' : `${insets.right + 12}px`,
    });
    if (layout.drawer && drawerButton === undefined && !keysMode) {
      drawerButton = makeButton(
        {
          label: 'More controls',
          hint: 'Show or hide the other levers',
          icon: CONSOLE_ICONS.more,
          action: '',
          mode: 'tap',
        },
        44,
      );
      drawerButton.addEventListener('pointerup', () => {
        drawerOpen = !drawerOpen;
        drawerButton?.setAttribute('aria-pressed', String(drawerOpen));
        relayout();
      });
      top.prepend(drawerButton);
    } else if (!layout.drawer && drawerButton) {
      drawerButton.remove();
      drawerButton = undefined;
    }
    // A keys console comes and goes over the view: the host keeps its layout.
    if (!keysMode) {
      container.style.setProperty('--molen-console-height', `${layout.height}px`);
      container.style.setProperty('--molen-console-left', `${layout.left}px`);
      container.style.setProperty('--molen-console-right', `${layout.right}px`);
      const buttonsWidth = top.childElementCount > 0 ? top.offsetWidth + 12 + insets.right : 0;
      container.style.setProperty('--molen-console-buttons', `${buttonsWidth}px`);
    }
    dirty = true;
  };

  const show = (): void => {
    const on = visible && subject !== undefined;
    root.style.display = on ? '' : 'none';
    joystick.setVisible(on);
    if (!on) {
      hideTips();
      for (const slot of slots) {
        slot.zone?.setVisible(false);
        slot.active = false;
        slot.preview = undefined;
      }
      releaseActions();
      for (const name of ['height', 'left', 'right', 'buttons'])
        container.style.setProperty(`--molen-console-${name}`, '0px');
    } else relayout();
  };

  /** A keys console: each slot's opacity from what the keys hold, and the walking stick's. */
  const fadeForKeys = (nowMs: number, dt: number): boolean => {
    let changed = false;
    const held = new Set(keyState?.held ?? []);
    for (const slot of slots) {
      const axes = slot.keyAxes ?? [];
      const on = axes.some((axis) => held.has(axis) || (keyState?.axes[axis] ?? 0) !== 0);
      if (on) slot.keysUntil = nowMs + CONSOLE_KEYS_LINGER_MS;
      const target = axes.some((axis) => held.has(axis))
        ? 1
        : nowMs < (slot.keysUntil ?? Number.NEGATIVE_INFINITY)
          ? restOpacity
          : 0;
      if (slot.opacity === target) continue;
      // About 150 ms to show, 600 ms to fade, as under a thumb.
      const tau = reducedMotion ? 0 : target > slot.opacity ? 0.05 : 0.2;
      slot.opacity =
        tau === 0 ? target : slot.opacity + (target - slot.opacity) * (1 - Math.exp(-dt / tau));
      if (Math.abs(slot.opacity - target) < 0.004) slot.opacity = target;
      changed = true;
    }
    const stick = stickSlot();
    // The walking stick (no part: the two circles) fades as a whole.
    joystick.element.style.opacity = stick && !stick.part ? String(stick.opacity) : '0';
    return changed;
  };

  const api: VehicleConsole = {
    element: root,
    joystick,
    display: keysMode ? 'keys' : 'touch',
    get showing() {
      if (!visible || subject === undefined) return [];
      return slots
        .filter((slot) => slot.rect !== undefined && (!keysMode || slot.opacity > 0))
        .map((slot) => slot.item.id);
    },
    get subject() {
      return subject;
    },
    get layout() {
      return layout;
    },
    get drawing() {
      return drawing;
    },
    get buttons() {
      return visible ? buttons : [];
    },
    tap(action) {
      if (subject === undefined || !visible) return;
      tapAction(action);
    },
    setHostControl(id, control) {
      const existing = hosts.get(id);
      if (control === undefined || !drawing) {
        if (existing) {
          existing.part.dispose();
          hosts.delete(id);
          dirty = true;
        }
        return undefined;
      }
      const build = `${control.part}\u0000${control.label ?? ''}`;
      let host = existing;
      if (host === undefined || host.build !== build) {
        host?.part.dispose();
        hosts.delete(id);
        let part: ConsolePart;
        try {
          part = hostPart(`host:${id}`, control);
        } catch (error) {
          console.warn(`Vehicle console: no ${control.part} for ${id}:`, error);
          dirty = true;
          return undefined;
        }
        const made: HostSlot = {
          control,
          build,
          part,
          ready: false,
          opacity: restOpacity,
          pressed: Math.min(1, Math.max(0, control.pressed ?? 0)),
        };
        hosts.set(id, made);
        host = made;
        void strip.prepare([part]).then(() => {
          if (hosts.get(id) !== made) return;
          made.ready = true;
          dirty = true;
        });
      } else host.control = control;
      dirty = true;
      return { aspect: host.part.aspect ?? 1 };
    },
    setSubject(next) {
      // On foot the stick runs when pushed most of the way up; mounted, sprint is a handbrake or
      // an anchor, and a free camera flies.
      joystick.setRun(next?.kind === 'walk');
      const nextKey = subjectKey(next);
      const gaugesBefore = showsGauges(subject);
      if (nextKey !== key || speedUnitOf(next) !== speedUnitOf(subject)) {
        clearSlots();
        key = nextKey;
        subject = next;
        drawerOpen = false;
        if (next) build(next);
        show();
        return;
      }
      const useBefore = subject?.kind === 'walk' ? consoleUseLabel(subject) : undefined;
      const swimmingBefore = subject?.kind === 'walk' && subject.water === 'swimming';
      subject = next;
      if (showsGauges(next) !== gaugesBefore) relayout();
      // On foot, the Use button names what the interact key would do: relabel it in place.
      const use = next?.kind === 'walk' ? consoleUseLabel(next) : undefined;
      if (use !== undefined && use !== useBefore)
        for (const slot of slots) {
          if (slot.item.id !== 'use' || slot.item.button === undefined) continue;
          slot.item.button.label = use;
          slot.button?.setAttribute('aria-label', use);
        }
      // Afloat, the stick swims and Jump climbs out: relabel them in place too.
      if (next?.kind === 'walk' && (next.water === 'swimming') !== swimmingBefore) {
        const jump = consoleJumpLabel(next);
        for (const slot of slots) {
          if (slot.item.id === 'stick') slot.item.tip = consoleOnFootStickTip(next);
          if (slot.item.id !== 'jump' || slot.item.button === undefined) continue;
          slot.item.button.label = jump.label;
          if (jump.hint !== undefined) slot.item.button.hint = jump.hint;
          else delete slot.item.button.hint;
          slot.button?.setAttribute('aria-label', jump.label);
        }
      }
    },
    setVisible(next) {
      if (next === visible) return;
      visible = next;
      show();
    },
    showKeys(state) {
      if (state === keyState) return;
      keyState = state;
      const forward = state?.axes.forward ?? 0;
      const right = state?.axes.right ?? 0;
      // On foot the knob sits where the keys hold the walk.
      joystick.setIndicator(
        subject?.kind === 'walk' && (forward !== 0 || right !== 0) ? { forward, right } : undefined,
      );
    },
    update(nowMs) {
      const dt = last === undefined ? 0 : Math.max(0, Math.min(0.1, (nowMs - last) / 1000));
      last = nowMs;
      if (!visible || subject === undefined) return;
      if (container.clientWidth !== size.width || container.clientHeight !== size.height)
        relayout();
      const faded = keysMode && fadeForKeys(nowMs, dt);
      if (!layout || !drawing) return;
      const signals: ModelSignals =
        subject.kind === 'aircraft' || subject.kind === 'vehicle' ? subject.visual.signals : {};
      const gaugeTime = nowMs - lastGauges >= 50;
      if (gaugeTime) lastGauges = nowMs;
      let changed = dirty || faded;
      const placements: StripPlacement[] = [];
      // Host controls: where their elements stand now, and the strip tall enough to reach them.
      let reach = layout.height;
      if (hosts.size > 0) {
        const layer = root.getBoundingClientRect();
        for (const host of hosts.values()) {
          const element = host.control.element;
          const box = element.isConnected ? element.getBoundingClientRect() : undefined;
          const rect =
            box && box.width > 0 && box.height > 0
              ? {
                  left: box.left - layer.left,
                  top: box.top - layer.top,
                  width: box.width,
                  height: box.height,
                }
              : undefined;
          if (!sameRect(rect, host.rect)) {
            host.rect = rect;
            changed = true;
          }
          if (!rect) continue;
          reach = Math.max(reach, Math.min(size.height, Math.ceil(size.height - rect.top)));
          const aspect = rect.width / rect.height;
          if (aspect !== host.aspect) {
            host.part.fit(aspect);
            host.aspect = aspect;
          }
        }
      }
      if (reach !== canvasHeight) {
        canvasHeight = reach;
        canvas.style.height = `${reach}px`;
        changed = true;
      }
      const stripTop = size.height - canvasHeight;
      for (const slot of slots) {
        const { part, rect } = slot;
        if (!part || !rect) continue;
        // Nothing on show: no need to pose it.
        if (keysMode && slot.opacity === 0) continue;
        const active = slot.item.zone?.kind === 'stick' ? joystick.stick.active : slot.active;
        const target = active ? 1 : restOpacity;
        if (!keysMode && slot.opacity !== target) {
          // About 150 ms to show under a thumb, 600 ms to settle back.
          const tau = reducedMotion ? 0 : target > slot.opacity ? 0.05 : 0.2;
          slot.opacity =
            tau === 0 ? target : slot.opacity + (target - slot.opacity) * (1 - Math.exp(-dt / tau));
          if (Math.abs(slot.opacity - target) < 0.004) slot.opacity = target;
          changed = true;
        }
        if (!slot.item.gauge || gaugeTime) {
          const overrides = slot.item.overrides?.(nowMs);
          if (part.pose(overrides ? { ...signals, ...overrides } : signals, slot.preview))
            changed = true;
        }
        placements.push({
          part,
          rect: { ...rect, top: rect.top - stripTop },
          opacity: slot.opacity,
        });
      }
      for (const host of hosts.values()) {
        const { rect } = host;
        if (!rect || !host.ready) continue;
        // Faded and shown as a touched control is; worked as a lever moves, in about 0.1 s.
        const target = host.control.active ? 1 : restOpacity;
        const goal = Math.min(1, Math.max(0, host.control.pressed ?? 0));
        if (host.opacity !== target) {
          const tau = reducedMotion ? 0 : target > host.opacity ? 0.05 : 0.2;
          host.opacity =
            tau === 0 ? target : host.opacity + (target - host.opacity) * (1 - Math.exp(-dt / tau));
          if (Math.abs(host.opacity - target) < 0.004) host.opacity = target;
          changed = true;
        }
        if (host.pressed !== goal) {
          const tau = reducedMotion ? 0 : 0.035;
          host.pressed =
            tau === 0 ? goal : host.pressed + (goal - host.pressed) * (1 - Math.exp(-dt / tau));
          if (Math.abs(host.pressed - goal) < 0.004) host.pressed = goal;
        }
        if (host.part.pose(NO_SIGNALS, host.pressed)) changed = true;
        placements.push({
          part: host.part,
          rect: { ...rect, top: rect.top - stripTop },
          opacity: host.opacity,
        });
      }
      if (!changed || !ready) return;
      dirty = false;
      strip.draw(placements, options.maxPixelRatio ?? 2);
    },
    dispose() {
      generation++;
      clearSlots();
      for (const host of hosts.values()) host.part.dispose();
      hosts.clear();
      container.removeEventListener('pointermove', onGaugeMove, { capture: true });
      container.removeEventListener('pointerdown', onGaugeLeave, { capture: true });
      container.removeEventListener('pointerleave', onGaugeLeave);
      tooltips.dispose();
      strip.dispose();
      joystick.dispose();
      root.remove();
      for (const name of ['height', 'left', 'right', 'buttons'])
        container.style.removeProperty(`--molen-console-${name}`);
    },
  };
  show();
  return api;
}
