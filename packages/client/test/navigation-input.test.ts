import { describe, expect, it } from 'vitest';
import { type InputGamepad, InputMap } from '../src/input';
import {
  NAVIGATION_ACTIONS as A,
  NavigationInputSource,
  navigationInputProfiles,
} from '../src/navigation/input-source';
import { NavigationPointer } from '../src/navigation/pointer';
import { createTouchJoystick, TouchStick } from '../src/navigation/touch-joystick';
import { createTouchButtonZone } from '../src/navigation/touch-lever';

type Listener = (event: never) => void;

/** A minimal element: records listeners and lets a test dispatch events to them. */
class FakeSurface {
  readonly listeners = new Map<string, Set<Listener>>();
  captured = new Set<number>();
  focused = 0;
  ownerDocument: { pointerLockElement?: unknown; exitPointerLock?(): void } = {};
  lockRequests = 0;

  addEventListener(type: string, listener: Listener): void {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)?.add(listener);
  }
  removeEventListener(type: string, listener: Listener): void {
    this.listeners.get(type)?.delete(listener);
  }
  setPointerCapture(id: number): void {
    // Like the DOM, which refuses capture from the moment a lock is requested.
    if (this.lockRequests > 0) throw new Error('InvalidStateError');
    this.captured.add(id);
  }
  releasePointerCapture(id: number): void {
    this.captured.delete(id);
  }
  hasPointerCapture(id: number): boolean {
    return this.captured.has(id);
  }
  getBoundingClientRect() {
    return { left: 10, top: 20, width: 800, height: 600 };
  }
  requestPointerLock(): void {
    this.lockRequests++;
  }
  focus(): void {
    this.focused++;
  }
  emit(type: string, event: Record<string, unknown>): void {
    for (const listener of this.listeners.get(type) ?? [])
      (listener as (e: unknown) => void)(event);
  }
  count(): number {
    return [...this.listeners.values()].reduce((sum, set) => sum + set.size, 0);
  }
}

const pointer = (pointerId: number, clientX: number, clientY: number, extra = {}) => ({
  pointerId,
  clientX,
  clientY,
  button: 0,
  pointerType: 'mouse',
  ...extra,
});

describe('navigation pointer gestures', () => {
  it('keeps presses and drags on its surface from selecting it', () => {
    const surface = Object.assign(new FakeSurface(), { style: { touchAction: 'none' } });
    new NavigationPointer(surface);
    expect(surface.style).toEqual({
      touchAction: 'none',
      webkitUserSelect: 'none',
      userSelect: 'none',
      webkitTouchCallout: 'none',
    });
  });
  it('does not select markers with a secondary click or a two-finger gesture', () => {
    const surface = new FakeSurface();
    const gestures = new NavigationPointer(surface, { now: () => 0 });
    surface.emit('pointerdown', pointer(1, 100, 100, { button: 2 }));
    surface.emit('pointerup', pointer(1, 100, 100, { button: 2 }));
    surface.emit('pointerdown', pointer(1, 100, 100, { pointerType: 'touch' }));
    surface.emit('pointerdown', pointer(2, 150, 100, { pointerType: 'touch' }));
    surface.emit('pointerup', pointer(1, 100, 100));
    surface.emit('pointerup', pointer(2, 150, 100));
    expect(gestures.consume().taps).toEqual([]);
  });

  it('stops dragging after capture loss and releases capture when reset', () => {
    const surface = new FakeSurface();
    const gestures = new NavigationPointer(surface);
    surface.emit('pointerdown', pointer(1, 100, 100));
    surface.emit('lostpointercapture', pointer(1, 100, 100));
    surface.emit('pointermove', pointer(1, 150, 100));
    expect(gestures.consume().look).toEqual([0, 0]);
    surface.emit('pointerdown', pointer(2, 100, 100));
    gestures.reset();
    expect(surface.captured.size).toBe(0);
  });
  it('turns one-button drags into look and secondary drags into pan', () => {
    const surface = new FakeSurface();
    const gestures = new NavigationPointer(surface);
    surface.emit('pointerdown', pointer(1, 100, 100));
    surface.emit('pointermove', pointer(1, 130, 90));
    expect(surface.focused).toBe(1);
    expect(gestures.consume().look).toEqual([30, -10]);
    expect(gestures.consume().look).toEqual([0, 0]);
    surface.emit('pointerup', pointer(1, 130, 90));
    surface.emit('pointerdown', pointer(2, 0, 0, { button: 2 }));
    surface.emit('pointermove', pointer(2, 5, 7));
    const panned = gestures.consume();
    expect(panned.pan).toEqual([5, 7]);
    expect(panned.look).toEqual([0, 0]);
  });

  it('reads a two-finger pinch as zoom, twist and pan', () => {
    const surface = new FakeSurface();
    const gestures = new NavigationPointer(surface);
    surface.emit('pointerdown', pointer(1, 0, 0, { pointerType: 'touch' }));
    surface.emit('pointerdown', pointer(2, 100, 0, { pointerType: 'touch' }));
    surface.emit('pointermove', pointer(2, 0, 200, { pointerType: 'touch' }));
    const pinched = gestures.consume();
    expect(pinched.zoom).toBeCloseTo(Math.log(2), 9);
    expect(pinched.twist).toBeCloseTo(Math.PI / 2, 9);
    expect(pinched.pan).toEqual([-50, 100]);
    expect(pinched.look).toEqual([0, 0]);
  });

  it('zooms with the wheel and reports taps in element coordinates', () => {
    let now = 0;
    const surface = new FakeSurface();
    const gestures = new NavigationPointer(surface, { now: () => now });
    surface.emit('wheel', { deltaY: -400 });
    surface.emit('wheel', { deltaY: 1, deltaMode: 1 });
    surface.emit('pointerdown', pointer(1, 110, 220));
    now = 100;
    surface.emit('pointerup', pointer(1, 112, 221));
    surface.emit('pointerdown', pointer(2, 300, 300));
    now = 1000;
    surface.emit('pointerup', pointer(2, 300, 300));
    const result = gestures.consume();
    expect(result.zoom).toBeCloseTo(1 - 16 / 400, 9);
    // The slow press is a hold, not a tap.
    expect(result.taps).toEqual([{ x: 102, y: 201 }]);
  });

  it('uses pointer-lock movement for mouse look and removes its listeners on dispose', () => {
    const surface = new FakeSurface();
    const gestures = new NavigationPointer(surface);
    gestures.setPointerLock(true);
    surface.emit('pointerdown', pointer(1, 0, 0));
    expect(surface.lockRequests).toBe(1);
    // Captured first, so drag-look still tracks the pointer if the lock is declined.
    expect(surface.captured.has(1)).toBe(true);
    surface.ownerDocument.pointerLockElement = surface;
    surface.emit('pointermove', { ...pointer(1, 0, 0), movementX: 4, movementY: -2 });
    expect(gestures.consume().look).toEqual([4, -2]);
    surface.emit('pointerup', pointer(1, 0, 0));
    // The next click lands with the pointer locked, where the refused capture must not escape.
    surface.emit('pointerdown', pointer(2, 0, 0));
    expect(surface.captured.has(2)).toBe(false);
    gestures.dispose();
    expect(surface.count()).toBe(0);
  });
});

describe('navigation input source', () => {
  it('clears held input when the window blurs or pointer lock exits, and removes listeners', () => {
    const windowTarget = new FakeSurface();
    const documentTarget = new FakeSurface();
    const surface = Object.assign(new FakeSurface(), {
      ownerDocument: {
        defaultView: windowTarget,
        addEventListener: documentTarget.addEventListener.bind(documentTarget),
        removeEventListener: documentTarget.removeEventListener.bind(documentTarget),
      },
    });
    const source = new NavigationInputSource({
      element: surface,
      profile: 'walk',
      progressiveKeys: false,
    });
    surface.emit('keydown', { code: 'KeyW' });
    expect(source.read(0).move.forward).toBe(1);
    windowTarget.emit('blur', {});
    expect(source.read(0).move.forward).toBe(0);
    surface.emit('keyup', { code: 'KeyW' });
    surface.emit('keydown', { code: 'KeyW' });
    documentTarget.emit('pointerlockchange', {});
    expect(source.read(0).move.forward).toBe(0);
    source.dispose();
    expect(windowTarget.count() + documentTarget.count()).toBe(0);
  });
  it('holds the horn on H while driving, and nowhere else', () => {
    const surface = new FakeSurface();
    const source = new NavigationInputSource({ element: surface, profile: 'drive' });
    expect(source.read(0).horn).toBeUndefined();
    surface.emit('keydown', { code: 'KeyH' });
    expect(source.read(0).horn).toBe(true);
    expect(source.read(0).horn).toBe(true);
    surface.emit('keyup', { code: 'KeyH' });
    expect(source.read(0).horn).toBeUndefined();
    source.setProfile('walk');
    surface.emit('keydown', { code: 'KeyH' });
    expect(source.read(0).horn).toBeUndefined();
    source.dispose();
  });
  it('starts mouse look when constructed in walk mode', () => {
    const surface = new FakeSurface();
    const source = new NavigationInputSource({ element: surface, profile: 'walk' });
    surface.emit('pointerdown', pointer(1, 0, 0));
    expect(surface.lockRequests).toBe(1);
    source.dispose();
  });

  it('discards queued actions on blur, suspension and profile changes', () => {
    const surface = new FakeSurface();
    const source = new NavigationInputSource({ element: surface, profile: 'walk' });
    surface.emit('keydown', { code: 'KeyR' });
    source.setProfile('drive');
    expect(source.read(0).interact).toBe(0);
    surface.emit('keydown', { code: 'KeyV' });
    surface.emit('blur', {});
    expect(source.read(0).view).toBe(0);
    surface.emit('focus', {});
    source.setProfile('pilot');
    surface.emit('keydown', { code: 'KeyG' });
    const resume = source.map.suspend();
    resume();
    expect(source.read(0).pilot?.gear).toBe(0);
    source.dispose();
  });
  it.each([
    'walk',
    'drive',
    'pilot',
  ] as const)('toggles travel boost once per T press in %s', (profile) => {
    const surface = new FakeSurface();
    const source = new NavigationInputSource({ element: surface, profile });
    surface.emit('keydown', { code: 'KeyT' });
    surface.emit('keydown', { code: 'KeyT', repeat: true });
    expect(source.read(0).boost).toBe(1);
    expect(source.read(0).boost ?? 0).toBe(0);
    surface.emit('keyup', { code: 'KeyT' });
    surface.emit('keydown', { code: 'KeyT' });
    surface.emit('blur', {});
    expect(source.read(0).boost ?? 0).toBe(0);
    source.dispose();
  });
  it.each(['walk', 'pilot'] as const)('toggles the autopilot once per X press in %s', (profile) => {
    const surface = new FakeSurface();
    const source = new NavigationInputSource({ element: surface, profile });
    surface.emit('keydown', { code: 'KeyX' });
    surface.emit('keydown', { code: 'KeyX', repeat: true });
    expect(source.read(0).autopilot).toBe(1);
    expect(source.read(0).autopilot ?? 0).toBe(0);
    surface.emit('keyup', { code: 'KeyX' });
    surface.emit('keydown', { code: 'KeyX' });
    surface.emit('blur', {});
    expect(source.read(0).autopilot ?? 0).toBe(0);
    source.dispose();
  });
  it('has no autopilot key in a car, in orbit or in the free camera', () => {
    for (const profile of ['drive', 'orbit', 'fly'] as const) {
      const surface = new FakeSurface();
      const source = new NavigationInputSource({ element: surface, profile });
      surface.emit('keydown', { code: 'KeyX' });
      expect(source.read(0).autopilot ?? 0).toBe(0);
      source.dispose();
    }
  });
  it('combines keys, gamepad sticks and gestures, and counts interact presses', () => {
    const surface = new FakeSurface();
    const pad = {
      id: 'pad',
      index: 0,
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 1, 0],
      buttons: [],
    };
    const source = new NavigationInputSource({
      element: surface,
      progressiveKeys: false,
      profile: 'walk',
      getGamepads: () => [pad],
      gamepadLookSpeed: 100,
    });
    surface.emit('keydown', { code: 'KeyW' });
    surface.emit('keydown', { code: 'KeyR' });
    surface.emit('keyup', { code: 'KeyR' });
    surface.emit('keydown', { code: 'KeyR' });
    surface.emit('pointerdown', pointer(1, 0, 0));
    surface.emit('pointermove', pointer(1, 10, 0));
    const frame = source.read(0.5);
    expect(frame.move.forward).toBe(1);
    expect(frame.interact).toBe(2);
    // Right stick fully right adds 100 px/s * 0.5 s to the 10 px drag.
    expect(frame.look[0]).toBeCloseTo(60, 6);
    expect(source.read(0.5).interact).toBe(0);
    source.dispose();
    expect(surface.count()).toBe(0);
  });

  it('looks with axes 2 and 3 only on a standard gamepad, not with a flight stick throttle', () => {
    const surface = new FakeSurface();
    // A flight stick (no standard mapping) with its throttle on axis 3 at the forward stop, and the
    // stick itself pushed forward: on first load the view turned straight up.
    const stick = {
      id: 'Flight stick',
      index: 0,
      connected: true,
      mapping: '',
      axes: [0, -1, 0.8, -1],
      buttons: [],
    };
    const pads = [stick];
    const source = new NavigationInputSource({
      element: surface,
      profile: 'fly',
      getGamepads: () => pads,
      gamepadLookSpeed: 100,
    });
    const flying = source.read(0.5);
    expect(flying.look).toEqual([0, 0]);
    expect(flying.move.forward).toBe(1);
    pads.push({
      ...stick,
      id: 'Xbox controller',
      index: 1,
      mapping: 'standard',
      axes: [0, 0, 0, -1],
    });
    // The standard gamepad's right stick held up looks up at 100 px/s.
    expect(source.read(0.5).look[1]).toBeCloseTo(-50, 6);
    source.dispose();
  });

  it('switches bindings per mode: E climbs in the free camera and sidesteps on foot, where R interacts', () => {
    const surface = new FakeSurface();
    const source = new NavigationInputSource({
      element: surface,
      profile: 'fly',
      progressiveKeys: false,
    });
    surface.emit('keydown', { code: 'KeyE' });
    expect(source.read(0).move.up).toBe(1);
    surface.emit('keyup', { code: 'KeyE' });
    source.setProfile('walk');
    surface.emit('keydown', { code: 'KeyE' });
    surface.emit('keydown', { code: 'KeyR' });
    const walking = source.read(0);
    expect(walking.move.up).toBe(0);
    expect(walking.move.right).toBe(1);
    expect(walking.interact).toBe(1);
    surface.emit('keyup', { code: 'KeyE' });
    surface.emit('keyup', { code: 'KeyR' });
    surface.emit('keydown', { code: 'KeyQ' });
    expect(source.read(0).move.right).toBe(-1);
    expect(Object.keys(navigationInputProfiles())).toEqual([
      'orbit',
      'fly',
      'walk',
      'drive',
      'pilot',
    ]);
    source.dispose();
  });

  it('ascends and descends with C/Z and the triggers in the camera profiles, not when flying', () => {
    const surface = new FakeSurface();
    const pads: InputGamepad[] = [];
    const source = new NavigationInputSource({
      element: surface,
      profile: 'orbit',
      getGamepads: () => pads,
    });
    expect(source.read(0).ascend).toBeUndefined();
    surface.emit('keydown', { code: 'KeyC' });
    const rising = source.read(0);
    expect(rising.ascend).toBe(1);
    // Q/E stay Orbit's zoom along the view.
    expect(rising.move.up).toBe(0);
    surface.emit('keyup', { code: 'KeyC' });
    surface.emit('keydown', { code: 'KeyZ' });
    expect(source.read(0).ascend).toBe(-1);
    surface.emit('keyup', { code: 'KeyZ' });
    // A profile change releases held keys.
    source.setProfile('fly');
    surface.emit('keydown', { code: 'KeyZ' });
    expect(source.read(0).ascend).toBe(-1);
    surface.emit('keyup', { code: 'KeyZ' });
    expect(source.read(0).ascend).toBeUndefined();
    // Flying an aircraft, C is more power.
    source.setProfile('pilot');
    surface.emit('keydown', { code: 'KeyC' });
    const flying = source.read(0);
    expect(flying.ascend).toBeUndefined();
    expect(flying.pilot?.throttle).toBe(1);
    surface.emit('keyup', { code: 'KeyC' });
    source.setProfile('orbit');
    const buttons = Array.from({ length: 12 }, () => ({ pressed: false, value: 0 }));
    pads.push({
      id: 'Xbox controller',
      index: 0,
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons,
    });
    expect(source.read(0).ascend).toBeUndefined();
    // The right trigger climbs, the left sinks.
    buttons[7] = { pressed: true, value: 1 };
    expect(source.read(0).ascend).toBe(1);
    buttons[7] = { pressed: false, value: 0 };
    buttons[6] = { pressed: true, value: 1 };
    expect(source.read(0).ascend).toBe(-1);
    source.dispose();
  });

  it('leans a rider with Q/E in a vehicle only, apart from the steering', () => {
    const surface = new FakeSurface();
    const source = new NavigationInputSource({
      element: surface,
      profile: 'drive',
      progressiveKeys: false,
    });
    expect(source.read(0).lean).toBeUndefined();
    surface.emit('keydown', { code: 'KeyE' });
    const riding = source.read(0);
    expect(riding.lean).toBe(1);
    expect(riding.move.right).toBe(0);
    surface.emit('keyup', { code: 'KeyE' });
    surface.emit('keydown', { code: 'KeyQ' });
    expect(source.read(0).lean).toBe(-1);
    surface.emit('keyup', { code: 'KeyQ' });
    source.setProfile('walk');
    surface.emit('keydown', { code: 'KeyQ' });
    expect(source.read(0).lean).toBeUndefined();
    source.dispose();
  });

  it('digs in with C and skids with Z in a vehicle only, C still uncoupling a train', () => {
    const surface = new FakeSurface();
    const source = new NavigationInputSource({
      element: surface,
      profile: 'drive',
      progressiveKeys: false,
    });
    const idle = source.read(0);
    expect(idle.dig).toBeUndefined();
    expect(idle.skid).toBeUndefined();
    surface.emit('keydown', { code: 'KeyC' });
    const pushing = source.read(0);
    expect(pushing.dig).toBe(true);
    expect(pushing.uncouple).toBe(1);
    // Held it goes on digging, but uncouples once.
    const held = source.read(0);
    expect(held.dig).toBe(true);
    expect(held.uncouple ?? 0).toBe(0);
    surface.emit('keyup', { code: 'KeyC' });
    expect(source.read(0).dig).toBeUndefined();
    surface.emit('keydown', { code: 'KeyZ' });
    const skidding = source.read(0);
    expect(skidding.skid).toBe(1);
    expect(skidding.move).toEqual(idle.move);
    surface.emit('keyup', { code: 'KeyZ' });
    expect(source.read(0).skid).toBeUndefined();
    // Actions of their own, for a pad button or a host's touch button.
    source.map.setVirtual('pad', A.digIn, 1);
    source.map.setVirtual('pad', A.skid, 0.5);
    const mapped = source.read(0);
    expect(mapped.dig).toBe(true);
    expect(mapped.uncouple ?? 0).toBe(0);
    expect(mapped.skid).toBeCloseTo(0.5);
    source.map.setVirtual('pad', A.digIn, 0);
    source.map.setVirtual('pad', A.skid, 0);
    source.setProfile('pilot');
    for (const code of ['KeyC', 'KeyZ']) surface.emit('keydown', { code });
    const flying = source.read(0);
    expect(flying.dig).toBeUndefined();
    expect(flying.skid).toBeUndefined();
    source.dispose();
  });

  it('reads flight controls only in the pilot profile, with edge-triggered switches', () => {
    const surface = new FakeSurface();
    const source = new NavigationInputSource({
      element: surface,
      profile: 'drive',
      progressiveKeys: false,
    });
    surface.emit('keydown', { code: 'Backspace' });
    expect(source.read(0).recover).toBe(1);
    expect(source.read(0).recover).toBeUndefined();
    surface.emit('keyup', { code: 'Backspace' });
    // C uncouples a train's cars, once a press; it climbs only in the free cameras.
    surface.emit('keydown', { code: 'KeyC' });
    const uncoupling = source.read(0);
    expect(uncoupling.uncouple).toBe(1);
    expect(uncoupling.ascend).toBeUndefined();
    expect(source.read(0).uncouple).toBeUndefined();
    surface.emit('keyup', { code: 'KeyC' });
    // R leaves the vehicle; it repaired one before the exit key moved to it.
    surface.emit('keydown', { code: 'KeyR' });
    const leaving = source.read(0);
    expect(leaving.interact).toBe(1);
    expect(leaving.recover).toBeUndefined();
    surface.emit('keyup', { code: 'KeyR' });
    // G switches a car's handling, once a press; it is the landing gear only in an aircraft.
    surface.emit('keydown', { code: 'KeyG' });
    const switching = source.read(0);
    expect(switching.handling).toBe(1);
    expect(switching.pilot).toBeUndefined();
    expect(source.read(0).handling).toBeUndefined();
    surface.emit('keyup', { code: 'KeyG' });
    source.setProfile('pilot');
    for (const code of ['KeyS', 'KeyD', 'KeyQ', 'KeyC']) surface.emit('keydown', { code });
    surface.emit('keydown', { code: 'KeyG' });
    surface.emit('keyup', { code: 'KeyG' });
    surface.emit('keydown', { code: 'KeyI' });
    surface.emit('keydown', { code: 'KeyJ' });
    surface.emit('keydown', { code: 'KeyM' });
    const frame = source.read(0);
    expect(frame.handling).toBeUndefined();
    // S pulls the nose up (pitch = -forward), D banks right, Q is left rudder, C adds power.
    expect(frame.move.forward).toBe(-1);
    expect(frame.move.right).toBe(1);
    expect(frame.pilot).toEqual({
      throttle: 1,
      yaw: -1,
      engine: 1,
      gear: 1,
      flaps: 0,
      vector: 1,
      cyclic: 1,
      recover: 0,
    });
    // Switches are presses, not holds; held axes persist.
    const next = source.read(0);
    expect(next.pilot?.gear).toBe(0);
    expect(next.pilot?.engine).toBe(0);
    expect(next.pilot?.vector).toBe(0);
    expect(next.pilot?.cyclic).toBe(0);
    expect(next.pilot?.throttle).toBe(1);
    source.dispose();
  });
  it('emits mechanism toggles once per press only in vehicle profiles', () => {
    const surface = new FakeSurface();
    const source = new NavigationInputSource({ element: surface, profile: 'walk' });
    surface.emit('keydown', { code: 'KeyL' });
    expect(source.read(0).actuators).toBeUndefined();
    source.setProfile('drive');
    surface.emit('keydown', { code: 'KeyK' });
    surface.emit('keydown', { code: 'KeyK', repeat: true });
    surface.emit('keydown', { code: 'Digit1' });
    expect(source.read(0).actuators).toEqual({ wipers: 1, doorFrontLeft: 1 });
    expect(source.read(0).actuators).toBeUndefined();
    source.setProfile('pilot');
    surface.emit('keydown', { code: 'KeyB' });
    expect(source.read(0).actuators).toEqual({ speedBrake: 1 });
    surface.emit('keydown', { code: 'KeyO' });
    source.map.reset();
    expect(source.read(0).actuators).toBeUndefined();
    source.dispose();
  });
  it('distinguishes an idle throttle lever from a disconnected or suspended one', () => {
    const surface = new FakeSurface();
    const pad = { id: 'stick', index: 2, connected: true, mapping: '', axes: [1], buttons: [] };
    const source = new NavigationInputSource({
      element: surface,
      profile: 'pilot',
      getGamepads: () => (pad.connected ? [pad] : []),
    });
    source.map.defineProfile('pilot', {
      bindings: {},
      axes: [{ axis: 0, action: A.power, mode: 'unit', invert: true }],
    });
    expect(source.read(0).pilot?.power).toBe(0);
    pad.axes[0] = -1;
    expect(source.read(0).pilot?.power).toBe(1);
    const resume = source.map.suspend();
    expect(source.read(0).pilot?.power).toBeUndefined();
    resume();
    expect(source.read(0).pilot?.power).toBe(1);
    pad.connected = false;
    expect(source.read(0).pilot?.power).toBeUndefined();
    source.dispose();
  });

  it('reads levers, per-engine levers, trim and switch positions while they are mapped', () => {
    const surface = new FakeSurface();
    const quadrant = {
      id: 'quadrant',
      index: 0,
      connected: true,
      mapping: '',
      axes: [-1, 1, 0, 0.5],
      buttons: [
        { pressed: true, value: 1 },
        { pressed: false, value: 0 },
      ],
    };
    const source = new NavigationInputSource({
      element: surface,
      profile: 'pilot',
      getGamepads: () => [quadrant],
    });
    source.map.defineProfile('pilot', {
      bindings: { Home: A.trimUp },
      axes: [
        { axis: 0, action: A.propeller, mode: 'unit' },
        { axis: 1, action: A.mixture, mode: 'unit' },
        { axis: 2, action: 'nav-power-2', mode: 'unit', deadZone: 0 },
        { axis: 3, action: A.trim, mode: 'signed', deadZone: 0 },
      ],
      buttons: [
        { button: 0, action: A.gearDown, release: A.gearUp },
        { button: 1, action: A.flapsExtend },
      ],
    });
    const first = source.read(0).pilot;
    expect(first).toMatchObject({ propeller: 0, mixture: 1, trim: 0.5 });
    expect(first?.engines).toEqual([undefined, { power: 0.5 }]);
    // The gear lever was down when the profile started: no command until it moves.
    expect(first?.gearCommand).toBeUndefined();
    quadrant.buttons = [
      { pressed: false, value: 0 },
      { pressed: true, value: 1 },
    ];
    surface.emit('keydown', { code: 'Home' });
    const second = source.read(0).pilot;
    expect(second).toMatchObject({ gearCommand: 'up', flapSteps: 1, trimRate: 1 });
    expect(source.read(0).pilot?.gearCommand).toBeUndefined();
    source.dispose();
  });

  it('sets pilot power with Z/C and leaves Ctrl chords to the browser and the host', () => {
    const surface = new FakeSurface();
    const source = new NavigationInputSource({
      element: surface,
      profile: 'pilot',
      progressiveKeys: false,
    });
    for (const [code, throttle] of [
      ['KeyC', 1],
      ['KeyZ', -1],
      ['NumpadAdd', 1],
      ['NumpadSubtract', -1],
      ['PageUp', 1],
      ['PageDown', -1],
      // − and = zoom the view instead.
      ['Equal', 0],
      ['Minus', 0],
    ] as const) {
      surface.emit('keydown', { code });
      expect(source.read(0).pilot?.throttle).toBe(throttle);
      surface.emit('keyup', { code });
    }
    // Rudder is on Q/E, not on the power keys.
    surface.emit('keydown', { code: 'KeyE' });
    expect(source.read(0).pilot).toMatchObject({ yaw: 1, throttle: 0 });
    surface.emit('keyup', { code: 'KeyE' });
    surface.emit('keydown', { code: 'ControlLeft', ctrlKey: true });
    expect(source.read(0).pilot?.throttle).toBe(0);
    // Ctrl+W closes the tab, so it must not also read as nose-down.
    surface.emit('keydown', { code: 'KeyW', ctrlKey: true });
    expect(source.read(0).move.forward).toBe(0);
    // Ctrl+J is a host's to use (the Earth view and the World Explorer eject on it): it does not
    // work the nozzles.
    surface.emit('keydown', { code: 'KeyJ', ctrlKey: true });
    expect(source.read(0).pilot?.vector ?? 0).toBe(0);
    surface.emit('keyup', { code: 'KeyJ' });
    // Ctrl+R is the browser's reload: it is not the exit key.
    surface.emit('keydown', { code: 'KeyR', ctrlKey: true });
    expect(source.read(0).interact).toBe(0);
    surface.emit('keyup', { code: 'KeyR' });
    surface.emit('keyup', { code: 'ControlLeft' });
    surface.emit('keydown', { code: 'KeyR' });
    expect(source.read(0).interact).toBe(1);
    source.dispose();
  });
});

describe('view zoom keys', () => {
  it('zooms in on = and out on − while held, in a vehicle and an aircraft, on top of the wheel', () => {
    for (const profile of ['drive', 'pilot'] as const) {
      const surface = new FakeSurface();
      const source = new NavigationInputSource({ element: surface, profile });
      surface.emit('keydown', { code: 'Equal' });
      // Three times as large each second held.
      expect(source.read(0.5).zoom).toBeCloseTo(Math.log(3) / 2, 6);
      surface.emit('keyup', { code: 'Equal' });
      surface.emit('keydown', { code: 'Minus' });
      expect(source.read(0.25).zoom).toBeCloseTo(-Math.log(3) / 4, 6);
      surface.emit('keyup', { code: 'Minus' });
      expect(source.read(0.25).zoom).toBe(0);
      // A wheel notch toward the screen zooms in as well.
      surface.emit('wheel', { deltaY: -100 });
      expect(source.read(0.1).zoom).toBeCloseTo(0.25, 6);
      source.dispose();
    }
    // On foot − and = are free.
    const surface = new FakeSurface();
    const walk = new NavigationInputSource({ element: surface, profile: 'walk' });
    surface.emit('keydown', { code: 'Equal' });
    expect(walk.read(0.5).zoom).toBe(0);
    walk.dispose();
  });
});

describe('virtual inputs and the touch stick', () => {
  it('lets software controls drive actions until released or reset', () => {
    const map = new InputMap({ bindings: { KeyW: A.forward } });
    map.setVirtual('stick', A.forward, 0.4);
    map.setVirtual('button', A.forward, 0.9);
    expect(map.value(A.forward)).toBe(0.9);
    map.clearVirtual('button');
    expect(map.value(A.forward)).toBe(0.4);
    map.press('KeyW');
    expect(map.value(A.forward)).toBe(1);
    map.release('KeyW');
    map.setVirtual('stick', A.forward, 0);
    expect(map.value(A.forward)).toBe(0);
    map.setVirtual('stick', A.left, 0.5);
    map.reset();
    expect(map.value(A.left)).toBe(0);
    map.setEnabled(false);
    map.setVirtual('stick', A.left, 0.5);
    expect(map.value(A.left)).toBe(0);
  });

  it('maps stick displacement to forward/right with a dead zone and clamped travel', () => {
    const stick = new TouchStick({ radius: 50, deadZone: 0.2 });
    stick.press(100, 100);
    stick.drag(105, 100);
    expect(stick.axes()).toEqual({ forward: 0, right: 0 });
    stick.drag(100, 0);
    expect(stick.knob).toEqual({ x: 0, y: -50 });
    expect(stick.axes().forward).toBeCloseTo(1, 9);
    stick.drag(125, 100);
    expect(stick.axes().right).toBeCloseTo((0.5 - 0.2) / 0.8, 9);
    stick.release();
    expect(stick.active).toBe(false);
    expect(stick.axes()).toEqual({ forward: 0, right: 0 });
  });

  it('runs past 70% of the way up, holds a wavering thumb, and walks at full speed below', () => {
    const stick = new TouchStick({ radius: 100 });
    stick.press(0, 0);
    stick.drag(0, -69);
    expect(stick.running).toBe(false);
    // With run, the walk is full at the line; without, it would still have a third to go.
    expect(stick.axes({ run: true }).forward).toBeCloseTo((0.69 - 0.12) / (0.7 - 0.12), 9);
    expect(stick.axes().forward).toBeCloseTo((0.69 - 0.12) / 0.88, 9);
    stick.drag(0, -70);
    expect(stick.running).toBe(true);
    expect(stick.axes({ run: true }).forward).toBeCloseTo(1, 9);
    // Hysteresis: a thumb slipping a few pixels back keeps running, a real pull back walks.
    stick.drag(0, -66);
    expect(stick.running).toBe(true);
    stick.drag(0, -63);
    expect(stick.running).toBe(false);
    stick.drag(0, -66);
    expect(stick.running).toBe(false);
    // Measured straight up: sideways or back at the rim walks, ahead and a little aside runs.
    stick.drag(100, 0);
    expect(stick.running).toBe(false);
    expect(stick.axes({ run: true })).toEqual({ forward: 0, right: 1 });
    stick.drag(0, 100);
    expect(stick.running).toBe(false);
    stick.drag(60, -80);
    expect(stick.running).toBe(true);
    const diagonal = stick.axes({ run: true });
    expect(Math.hypot(diagonal.forward, diagonal.right)).toBeCloseTo(1, 9);
    stick.release();
    expect(stick.running).toBe(false);
    // A fresh press starts walking, even where the last one ran.
    stick.press(0, 0);
    expect(stick.running).toBe(false);
  });

  it('holds sprint from the stick only while running is on, and lets go when it turns off', () => {
    const root = joystickHarness();
    const map = new InputMap({ bindings: {} });
    const joystick = createTouchJoystick(root.container as never, map);
    const element = root.created[0] as FakeElement;
    expect(element.style).toMatchObject({ webkitUserSelect: 'none', webkitTouchCallout: 'none' });
    const thumb = (type: string, up: number): void =>
      element.emit(
        type,
        // The stick's center is the middle of its 144 px box (radius 56 + 16 px each side).
        pointer(1, 72, 72 - up, {
          pointerType: 'touch',
          preventDefault: () => {},
          stopPropagation: () => {},
        }),
      );
    thumb('pointerdown', 0);
    thumb('pointermove', 50);
    expect(map.value(A.forward)).toBeCloseTo((50 / 56 - 0.12) / 0.88, 9);
    expect(map.value(A.sprint)).toBe(0);
    joystick.setRun(true);
    expect(map.value(A.sprint)).toBe(1);
    expect(map.value(A.forward)).toBeCloseTo(1, 9);
    thumb('pointermove', 30);
    expect(map.value(A.sprint)).toBe(0);
    thumb('pointermove', 56);
    expect(map.value(A.sprint)).toBe(1);
    // Into a car with the thumb still down: sprint would be the handbrake.
    joystick.setRun(false);
    expect(map.value(A.sprint)).toBe(0);
    joystick.setRun(true);
    expect(map.value(A.sprint)).toBe(1);
    thumb('pointerup', 56);
    expect(map.value(A.sprint)).toBe(0);
    expect(map.value(A.forward)).toBe(0);
    joystick.dispose();
  });

  it('lets go of a thumb whose lift the page never hears, and never refuses a new press', () => {
    const { container, created, document } = joystickHarness();
    const map = new InputMap({ bindings: {} });
    const joystick = createTouchJoystick(container as never, map);
    const [element, knob] = created as [FakeElement, FakeElement];
    const thumb = (type: string, id: number, up: number, pointerType = 'touch'): void =>
      element.emit(
        type,
        pointer(id, 72, 72 - up, {
          pointerType,
          preventDefault: () => {},
          stopPropagation: () => {},
        }),
      );
    const walking = (): boolean => map.value(A.forward) > 0;
    const elsewhere = new FakeElement();

    // The thumb came up while the page was not listening: pressing again takes the stick.
    thumb('pointerdown', 1, 0);
    thumb('pointermove', 1, 40);
    expect(walking()).toBe(true);
    thumb('pointerdown', 2, 0);
    expect(walking()).toBe(false);
    expect(joystick.stick.active).toBe(true);
    thumb('pointermove', 2, 40);
    expect(walking()).toBe(true);
    // The old thumb's events no longer count.
    thumb('pointerup', 1, 0);
    thumb('pointermove', 1, 0);
    expect(walking()).toBe(true);

    // Another finger looking around: the thumb on the stick is still on the screen.
    document.emit('touchstart', onScreen(element, elsewhere));
    document.emit('touchend', onScreen(element));
    expect(walking()).toBe(true);
    // A touch event without it: it lifted unheard, and any touch anywhere frees the stick.
    document.emit('touchstart', onScreen(elsewhere));
    expect(walking()).toBe(false);
    expect(joystick.stick.active).toBe(false);
    expect(knob.style.transform).toBe('');

    // The page hidden under a held thumb (an app taking its web view off screen for a moment).
    thumb('pointerdown', 3, 0);
    thumb('pointermove', 3, 40);
    expect(knob.style.transform).not.toBe('');
    document.visibilityState = 'hidden';
    document.emit('visibilitychange', {});
    expect(walking()).toBe(false);
    expect(knob.style.transform).toBe('');
    document.visibilityState = 'visible';
    document.emit('visibilitychange', {});

    // The window losing focus under a held thumb.
    thumb('pointerdown', 4, 0);
    thumb('pointermove', 4, 40);
    document.defaultView.emit('blur', {});
    expect(walking()).toBe(false);

    // A mouse is not in touch events' lists, so they never end its drag.
    thumb('pointerdown', 5, 0, 'mouse');
    thumb('pointermove', 5, 40, 'mouse');
    document.emit('touchstart', onScreen(elsewhere));
    expect(walking()).toBe(true);
    thumb('pointerup', 5, 40, 'mouse');
    expect(walking()).toBe(false);

    // The page and window are watched only while a thumb is down.
    expect(document.count()).toBe(0);
    expect(document.defaultView.count()).toBe(0);
    joystick.dispose();
    expect(element.count()).toBe(0);
  });

  it('frees a console pedal held when the page was hidden, and takes a new press over', () => {
    const { container, created, document } = joystickHarness();
    const events: string[] = [];
    const zone = createTouchButtonZone(container as never, {
      press: () => events.push('press'),
      release: () => events.push('release'),
    });
    const element = created[0] as FakeElement;
    const thumb = (type: string, id: number): void =>
      element.emit(
        type,
        pointer(id, 10, 10, {
          pointerType: 'touch',
          preventDefault: () => {},
          stopPropagation: () => {},
        }),
      );
    thumb('pointerdown', 1);
    document.visibilityState = 'hidden';
    document.emit('visibilitychange', {});
    expect(events).toEqual(['press', 'release']);
    document.visibilityState = 'visible';
    thumb('pointerdown', 2);
    thumb('pointerdown', 3);
    expect(events).toEqual(['press', 'release', 'press', 'release', 'press']);
    thumb('pointerup', 2);
    expect(events.at(-1)).toBe('press');
    thumb('pointerup', 3);
    expect(events.at(-1)).toBe('release');
    zone.dispose();
    expect(element.count()).toBe(0);
    expect(document.count()).toBe(0);
  });
});

/** A DOM element just big enough for `createTouchJoystick`. */
class FakeElement extends FakeSurface {
  className = '';
  style: Record<string, string> = {};
  readonly children: FakeElement[] = [];
  setAttribute(): void {}
  append(...children: FakeElement[]): void {
    this.children.push(...children);
  }
  contains(node: unknown): boolean {
    return node === this || this.children.some((child) => child.contains(node));
  }
  remove(): void {}
  override getBoundingClientRect() {
    return { left: 0, top: 0, width: 144, height: 144 };
  }
}

/** A document that makes `FakeElement`s (listed in `created`), can be hidden, and has a window. */
class FakeDocument extends FakeSurface {
  visibilityState: 'visible' | 'hidden' = 'visible';
  readonly defaultView = new FakeSurface();
  readonly created: FakeElement[] = [];
  createElement(): FakeElement {
    const element = new FakeElement();
    element.ownerDocument = this as never;
    this.created.push(element);
    return element;
  }
}

/** A container in a `FakeDocument`, whose elements are listed in `created`. */
function joystickHarness(): {
  container: FakeElement;
  created: FakeElement[];
  document: FakeDocument;
} {
  const document = new FakeDocument();
  const container = new FakeElement();
  container.ownerDocument = document as never;
  return { container, created: document.created, document };
}

/** A touch event's list of the touches on the screen, by the element each landed on. */
const onScreen = (...targets: unknown[]) => ({ touches: targets.map((target) => ({ target })) });
