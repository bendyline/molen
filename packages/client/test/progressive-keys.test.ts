import { describe, expect, it } from 'vitest';
import { type InputGamepad, InputMap } from '../src/input';
import {
  NAVIGATION_ACTIONS as A,
  NavigationInputSource,
  type NavigationProfileName,
} from '../src/navigation/input-source';
import {
  PROGRESSIVE_KEY_RATE,
  PROGRESSIVE_RECENTER_RATE,
  ProgressiveKeys,
} from '../src/navigation/progressive-keys';

type Listener = (event: unknown) => void;

/** A key target and pointer surface that records listeners and dispatches to them. */
class FakeSurface {
  readonly listeners = new Map<string, Set<Listener>>();
  ownerDocument = {};
  addEventListener(type: string, listener: Listener): void {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)?.add(listener);
  }
  removeEventListener(type: string, listener: Listener): void {
    this.listeners.get(type)?.delete(listener);
  }
  setPointerCapture(): void {}
  releasePointerCapture(): void {}
  hasPointerCapture(): boolean {
    return false;
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 800, height: 600 };
  }
  requestPointerLock(): void {}
  focus(): void {}
  emit(type: string, event: Record<string, unknown>): void {
    for (const listener of this.listeners.get(type) ?? []) listener(event);
  }
}

/** A navigation source with a clock: `down`/`up` stamp key events, `frame` advances time. */
function rig(profile: NavigationProfileName, pads: InputGamepad[] = []) {
  const surface = new FakeSurface();
  const source = new NavigationInputSource({
    element: surface,
    profile,
    getGamepads: () => pads,
  });
  let now = 1000;
  let caps = false;
  const event = (code: string) => ({
    code,
    timeStamp: now,
    getModifierState: (key: string) => key === 'CapsLock' && caps,
  });
  return {
    surface,
    source,
    down: (code: string) => surface.emit('keydown', event(code)),
    up: (code: string) => surface.emit('keyup', event(code)),
    /** Advance `seconds` in frames of `step` and return the last frame's input. */
    frame(seconds: number, step = 1 / 60) {
      let input = source.read(0);
      for (let t = 0; t < seconds - 1e-9; t += step) {
        const dt = Math.min(step, seconds - t);
        now += dt * 1000;
        input = source.read(dt);
      }
      return input;
    },
    capsLock(on: boolean) {
      caps = on;
    },
    /** Bind Shift to nothing in `name`, which makes it the progressive modifier there. */
    freeShift(name: NavigationProfileName) {
      const current = source.map.getProfile(name);
      const { ShiftLeft: _left, ShiftRight: _right, ...bindings } = current.bindings;
      source.map.defineProfile(name, { ...current, bindings });
    },
  };
}

describe('progressive keys', () => {
  it('moves the stick gradually under Shift and leaves it where the key lets go', () => {
    const { source, down, up, frame } = rig('pilot');
    down('ShiftLeft');
    down('KeyD');
    expect(frame(0.5).move.right).toBeCloseTo(0.5 * PROGRESSIVE_KEY_RATE, 6);
    const held = frame(0.25);
    expect(held.move.right).toBeCloseTo(0.75 * PROGRESSIVE_KEY_RATE, 6);
    expect(held.progressive).toEqual({
      axes: { forward: 0, right: held.move.right, yaw: 0 },
      held: ['right'],
    });
    up('KeyD');
    const latched = frame(2);
    expect(latched.move.right).toBeCloseTo(0.6, 6);
    expect(latched.progressive?.held).toEqual([]);
    // Held long enough, it stops at full deflection.
    down('KeyD');
    expect(frame(1).move.right).toBe(1);
    up('KeyD');
    // The other key brings it back through centre.
    down('KeyA');
    expect(frame(1.25).move.right).toBeCloseTo(0, 6);
    up('KeyA');
    source.dispose();
  });

  it('works pitch on W/S and the pedals on Q/E in an aircraft', () => {
    const { down, up, frame } = rig('pilot');
    down('ShiftRight');
    down('KeyS');
    down('KeyE');
    const input = frame(0.5);
    expect(input.move.forward).toBeCloseTo(-0.4, 6);
    expect(input.pilot?.yaw).toBeCloseTo(0.4, 6);
    up('KeyS');
    up('KeyE');
    expect(frame(1).pilot?.yaw).toBeCloseTo(0.4, 6);
  });

  it('keeps plain keys at the stop and decides each press when it goes down', () => {
    const { down, up, frame } = rig('pilot');
    down('KeyD');
    const plain = frame(1 / 60);
    expect(plain.move.right).toBe(1);
    expect(plain.progressive).toBeUndefined();
    up('KeyD');
    expect(frame(1 / 60).move.right).toBe(0);
    // Shift let go before the key: the press stays progressive and the stick stays put.
    down('ShiftLeft');
    down('KeyD');
    frame(0.25);
    up('ShiftLeft');
    expect(frame(0.25).move.right).toBeCloseTo(0.4, 6);
    up('KeyD');
    expect(frame(1).move.right).toBeCloseTo(0.4, 6);
    // A plain press pushes to the stop and lets go to centre: the latched bank is gone too.
    down('KeyA');
    expect(frame(1 / 60).move.right).toBe(-1);
    up('KeyA');
    const centred = frame(1 / 60);
    expect(centred.move.right).toBe(0);
    expect(centred.progressive).toBeUndefined();
    // Shift pressed after the key changes nothing until the next press.
    down('KeyW');
    down('ShiftLeft');
    expect(frame(0.5).move.forward).toBe(1);
    up('KeyW');
    up('ShiftLeft');
    expect(frame(1 / 60).move.forward).toBe(0);
  });

  it.each(['walk', 'drive', 'pilot'] as const)('ignores Caps Lock in %s', (profile) => {
    const { source, down, up, frame, capsLock } = rig(profile);
    capsLock(true);
    down('CapsLock');
    down('KeyW');
    const pushed = frame(0.5);
    expect(pushed.move.forward).toBe(1);
    expect(pushed.progressive).toBeUndefined();
    up('KeyW');
    expect(frame(1 / 60).move.forward).toBe(0);
    source.dispose();
  });

  it('leaves Shift to run and to the handbrake on foot and in a vehicle', () => {
    const { source, down, up, frame, freeShift } = rig('walk');
    down('ShiftLeft');
    down('KeyW');
    const running = frame(0.5);
    expect(running.move.forward).toBe(1);
    expect(running.sprint).toBe(true);
    expect(running.progressive).toBeUndefined();
    up('KeyW');
    up('ShiftLeft');
    expect(frame(1 / 60).move.forward).toBe(0);
    source.setProfile('drive');
    down('ShiftLeft');
    down('KeyD');
    const sliding = frame(0.5);
    expect(sliding.move.right).toBe(1);
    expect(sliding.sprint).toBe(true);
    up('KeyD');
    up('ShiftLeft');
    // Bind Shift to nothing in either and it makes presses progressive there too.
    freeShift('drive');
    down('ShiftLeft');
    down('KeyD');
    expect(frame(0.5).move.right).toBeCloseTo(0.4, 6);
    up('KeyD');
    up('ShiftLeft');
    source.setProfile('walk');
    freeShift('walk');
    down('ShiftLeft');
    down('KeyW');
    expect(frame(0.5).move.forward).toBeCloseTo(0.4, 6);
  });

  it('eases a tapped axis back to centre, whichever of its keys is tapped', () => {
    const { down, up, frame } = rig('pilot');
    down('ShiftLeft');
    down('KeyD');
    frame(1);
    up('KeyD');
    expect(frame(0.1).move.right).toBeCloseTo(0.8, 6);
    // A tap of the same key: the brief press nudges it on, then it eases home.
    down('KeyD');
    frame(0.1);
    up('KeyD');
    const easing = frame(0.4);
    expect(easing.move.right).toBeCloseTo(0.88 - 0.4 * PROGRESSIVE_RECENTER_RATE, 6);
    expect(frame(1).move.right).toBe(0);
    // A tap of the opposite key centres too.
    down('KeyA');
    frame(1);
    up('KeyA');
    down('KeyD');
    frame(0.05);
    up('KeyD');
    expect(frame(1).move.right).toBe(0);
  });

  it('counts a tap that comes and goes between two frames', () => {
    const { down, up, frame, freeShift } = rig('drive');
    freeShift('drive');
    down('ShiftLeft');
    down('KeyW');
    frame(1);
    up('KeyW');
    down('KeyS');
    up('KeyS');
    expect(frame(0.25).move.forward).toBeCloseTo(0.8 - 0.25, 6);
    expect(frame(1).move.forward).toBe(0);
  });

  it('does not take a long press for a tap, nor a tap during the other key for centre', () => {
    const { down, up, frame } = rig('pilot');
    down('ShiftLeft');
    down('KeyD');
    frame(0.5);
    up('KeyD');
    expect(frame(1).move.right).toBeCloseTo(0.4, 6);
    down('KeyA');
    down('KeyD');
    frame(0.05);
    up('KeyD');
    // Both held, the stick held still; A still held, it keeps moving the stick left.
    expect(frame(0.25).move.right).toBeCloseTo(0.4 - 0.25 * PROGRESSIVE_KEY_RATE, 6);
    up('KeyA');
    expect(frame(1).move.right).toBeCloseTo(0.4 - 0.25 * PROGRESSIVE_KEY_RATE, 6);
  });

  it('lets a gamepad or a touch control take an axis over from the keys', () => {
    const pad: InputGamepad = {
      id: 'Xbox controller',
      index: 0,
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: [],
    };
    const { source, down, up, frame } = rig('pilot', [pad]);
    down('ShiftLeft');
    down('KeyD');
    frame(0.5);
    up('KeyD');
    expect(frame(0.1).move.right).toBeCloseTo(0.4, 6);
    pad.axes = [-1, 0, 0, 0];
    expect(frame(0.1).move.right).toBe(-1);
    pad.axes = [0, 0, 0, 0];
    // Let go, the stick is centred: the keys' bank went with the takeover.
    const after = frame(0.1);
    expect(after.move.right).toBe(0);
    expect(after.progressive).toBeUndefined();
    // A software control (the touch console's pedals) takes the pedals.
    down('KeyE');
    frame(0.5);
    up('KeyE');
    source.map.setVirtual('console', A.yawLeft, 0.25);
    expect(frame(0.1).pilot?.yaw).toBe(-0.25);
    source.map.clearVirtual('console');
    expect(frame(0.1).pilot?.yaw).toBe(0);
  });

  it('centres everything on focus loss and profile changes, and keeps the cameras direct', () => {
    const { surface, source, down, up, frame, freeShift } = rig('walk');
    freeShift('walk');
    freeShift('drive');
    down('ShiftLeft');
    down('KeyW');
    frame(0.5);
    up('KeyW');
    // A walker keeps walking until a tap or the other key stops them.
    expect(frame(2).move.forward).toBeCloseTo(0.4, 6);
    surface.emit('blur', {});
    surface.emit('focus', {});
    expect(frame(0.1).move.forward).toBe(0);
    down('ShiftLeft');
    down('KeyQ');
    frame(0.5);
    up('KeyQ');
    expect(frame(0.1).move.right).toBeCloseTo(-0.4, 6);
    source.setProfile('drive');
    expect(frame(0.1).move.right).toBe(0);
    up('ShiftLeft');
    down('ShiftLeft');
    down('KeyE');
    const leaning = frame(0.5);
    expect(leaning.lean).toBeCloseTo(0.4, 6);
    expect(leaning.move.right).toBe(0);
    up('KeyE');
    source.setProfile('fly');
    down('KeyW');
    const flying = frame(1 / 60);
    expect(flying.move.forward).toBe(1);
    expect(flying.progressive).toBeUndefined();
    up('KeyW');
    expect(frame(1 / 60).move.forward).toBe(0);
  });

  it('lets go of the stick when the autopilot takes it or the aircraft is recovered', () => {
    const { source, down, up, frame } = rig('pilot');
    down('ShiftLeft');
    down('KeyD');
    down('KeyW');
    frame(0.5);
    up('KeyD');
    up('KeyW');
    expect(frame(0.1).move.right).toBeCloseTo(0.4, 6);
    down('KeyX');
    up('KeyX');
    const handed = source.read(1 / 60);
    expect(handed.autopilot).toBe(1);
    expect(handed.move).toMatchObject({ forward: 0, right: 0 });
    down('KeyE');
    frame(0.5);
    up('KeyE');
    down('Backspace');
    up('Backspace');
    expect(frame(1 / 60).pilot?.yaw).toBe(0);
    // A host can do the same.
    down('KeyA');
    frame(0.5);
    up('KeyA');
    source.centreKeys();
    expect(frame(1 / 60).move.right).toBe(0);
  });

  it('turns off and on, centring what the keys held', () => {
    const { source, down, up, frame } = rig('pilot');
    expect(source.progressiveKeys).toBe(true);
    down('ShiftLeft');
    down('KeyD');
    frame(0.5);
    up('KeyD');
    source.setProgressiveKeys(false);
    expect(frame(0.1).move.right).toBe(0);
    // Off, Shift changes nothing.
    down('KeyD');
    expect(frame(1 / 60).move.right).toBe(1);
    up('KeyD');
    expect(frame(1 / 60).move.right).toBe(0);
    source.setProgressiveKeys(true);
    down('KeyD');
    expect(frame(0.5).move.right).toBeCloseTo(0.4, 6);
    up('KeyD');
    const off = new NavigationInputSource({
      element: new FakeSurface(),
      profile: 'pilot',
      progressiveKeys: false,
    });
    expect(off.progressiveKeys).toBe(false);
    off.dispose();
  });

  it('applies its tuning, with plain presses as keys always were', () => {
    const keys = new ProgressiveKeys({ rate: 2, recenterRate: 4, tapMs: 50 });
    keys.configure({ right: { negative: 'left', positive: 'right' } });
    const step = (dt: number) => keys.step(dt, { device: () => 0 }).right;
    keys.key({ code: 'KeyD', action: 'right', down: true, time: 0 }, true);
    expect(step(0.25)).toBeCloseTo(0.5, 6);
    // 60 ms is past this tap length: a short hold, which stays.
    keys.key({ code: 'KeyD', action: 'right', down: false, time: 60 });
    expect(step(0.1)).toBeCloseTo(0.5, 6);
    keys.key({ code: 'KeyA', action: 'left', down: true, time: 100 }, true);
    keys.key({ code: 'KeyA', action: 'left', down: false, time: 120 });
    expect(step(0.1)).toBeCloseTo(0.1, 6);
    expect(step(0.1)).toBe(0);
    expect(keys.active).toBe(false);
    // A press is plain unless said otherwise.
    keys.key({ code: 'KeyD', action: 'right', down: true, time: 200 });
    expect(step(0.1)).toBe(1);
    expect(keys.active).toBe(false);
    keys.key({ code: 'KeyD', action: 'right', down: false, time: 210 });
    expect(step(0.1)).toBe(0);
  });
});

describe('input map key sources', () => {
  it('reports key changes and splits key values from other devices', () => {
    const map = new InputMap({ bindings: { KeyW: 'move' } });
    const events: Array<[string, string | undefined, boolean]> = [];
    const off = map.onKey((event) => events.push([event.code, event.action, event.down]));
    map.press('KeyW');
    map.press('KeyW');
    map.press('ShiftLeft');
    map.setVirtual('touch', 'move', 0.5);
    expect(map.keyValue('move')).toBe(1);
    expect(map.deviceValue('move')).toBe(0.5);
    expect(map.value('move')).toBe(1);
    expect(map.isKeyDown('ShiftLeft')).toBe(true);
    map.release('KeyW');
    expect(map.keyValue('move')).toBe(0);
    expect(map.value('move')).toBe(0.5);
    expect(events).toEqual([
      ['KeyW', 'move', true],
      ['ShiftLeft', undefined, true],
      ['KeyW', 'move', false],
    ]);
    // A reset releases without a report.
    map.reset();
    expect(map.isKeyDown('ShiftLeft')).toBe(false);
    expect(map.deviceValue('move')).toBe(0);
    expect(events).toHaveLength(3);
    off();
    map.dispose();
  });
});
