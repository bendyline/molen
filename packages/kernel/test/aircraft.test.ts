import type { AircraftInputData, AircraftSpec, AircraftStateData } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import {
  AircraftInput,
  AircraftState,
  aircraftMounts,
  flyAircraft,
  IDLE_AIRCRAFT_INPUT,
  initialAircraftState,
  installAircraft,
  levelFlightAngleOfAttack,
  stepAircraft,
} from '../src/aircraft';
import { setBoostMode } from '../src/boost';
import { Transform, type TransformData } from '../src/component';
import { quatRotateVec3 } from '../src/math3d';
import { applyKeyframeTo, stateHash, takeKeyframe } from '../src/snapshot';
import { Mounted, mountEntity, unmountEntity, vehicleRotation } from '../src/vehicles';
import { World } from '../src/world';
import { assistedHelicopter, molenAircraft } from './helpers/entities';

const flat = { groundHeight: () => 0 };
const running: AircraftInputData = { ...IDLE_AIRCRAFT_INPUT, engine: true, power: 1, brake: false };
type TestAircraft = 'p51d' | 'oh6';
/** The type as shipped: a helicopter on its rotors. */
const shipped = (kind: TestAircraft): AircraftSpec =>
  molenAircraft(`molen.entities.aircraft.${kind}`).spec;
/**
 * For the solver tests below, a helicopter on the assisted model (no rotor block), which is
 * what they pin; the rotor element has its own tests.
 */
const specFor = (kind: TestAircraft): AircraftSpec => assistedHelicopter(shipped(kind));
function setup(kind: TestAircraft) {
  const spec = shipped(kind);
  const w = new World({ tickRate: 60, seed: 'flight' });
  installAircraft(w, flat);
  w.spawnRaw(
    {
      transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
      aircraft: { kind: `molen.entities.aircraft.${kind}`, spec },
      aircraftState: initialAircraftState(),
      aircraftInput: { ...IDLE_AIRCRAFT_INPUT },
      mountable: aircraftMounts(spec),
    },
    'craft',
  );
  w.spawnRaw({ transform: { pos: [1.6, 1.7, 0], rot: [0, 0, 0, 1] } }, 'pilot');
  return w;
}
describe('aircraft flight and mounting', () => {
  it.each([
    'p51d',
    'oh6',
    'f_16b',
  ] as const)('keeps %s flyable with four times travel speed and normal control response', (kind) => {
    const spec = molenAircraft(`molen.entities.aircraft.${kind}`).spec;
    const speed = kind === 'p51d' ? 250 * 0.514444 : kind === 'f_16b' ? 200 : 25;
    const pitch =
      spec.model === 'airplane'
        ? levelFlightAngleOfAttack(spec, speed, 1.225 * Math.exp(-1000 / 8500))
        : 0;
    const start = {
      transform: { pos: [0, 1000, 0], rot: vehicleRotation(0, -pitch, 0) } as TransformData,
      state: {
        ...initialAircraftState(),
        velocity: [0, 0, speed] as [number, number, number],
        airspeed: speed,
        pitch,
        pitchTrim: pitch,
        rpm: 1,
        grounded: false,
      },
    };
    const controls = {
      ...running,
      gear: false,
      power: spec.model === 'airplane' ? 0.7 : 0.56,
      roll: 0.2,
    };
    const normal = stepAircraft(start.transform, start.state, controls, spec, 1 / 1200, flat);
    let boosted = stepAircraft(start.transform, start.state, controls, spec, 1 / 1200, {
      ...flat,
      boostMode: true,
    });
    expect(boosted.state.airspeed).toBeCloseTo(normal.state.airspeed * 4, 6);
    expect(boosted.state.rollRate).toBeCloseTo(normal.state.rollRate, 6);
    expect(boosted.state.overspeed).toBe(normal.state.overspeed);
    expect(boosted.state.stalled).toBe(normal.state.stalled);
    const off = stepAircraft(boosted.transform, boosted.state, controls, spec, 1 / 1200, flat);
    expect(off.state.airspeed).toBeCloseTo(normal.state.airspeed, 0);
    expect(off.state.boosted).toBeUndefined();
    // Sustained powered flight, including banking, rolling level and releasing the controls.
    for (let tick = 0; tick < 1800; tick++) {
      boosted = stepAircraft(
        boosted.transform,
        boosted.state,
        { ...controls, roll: tick < 30 ? 0.1 : tick < 60 ? -0.1 : 0, pitch: 0 },
        spec,
        1 / 60,
        { ...flat, boostMode: true },
      );
      expect(boosted.state.crashed).toBe(false);
      expect(boosted.transform.pos.every(Number.isFinite)).toBe(true);
      expect(Math.abs(boosted.state.rollRate)).toBeLessThan(3);
    }
    expect(boosted.transform.pos[1]).toBeGreaterThan(0);
    expect(boosted.transform.pos[2]).toBeGreaterThan(500);
  });

  it('checks boosted flight obstacles at one-meter intervals and preserves state at unloaded terrain', () => {
    const t: TransformData = { pos: [0, 1000, 0], rot: [0, 0, 0, 1] };
    const state = {
      ...initialAircraftState(),
      velocity: [0, 0, 130] as [number, number, number],
      grounded: false,
    };
    let last = t.pos;
    const result = stepAircraft(t, state, running, specFor('p51d'), 0.1, {
      boostMode: true,
      groundHeight: (_x, z) => (z > 10 ? undefined : 0),
      canOccupy: (candidate) => {
        expect(Math.hypot(...candidate.pos.map((v, i) => v - (last[i] ?? 0)))).toBeLessThan(1.02);
        last = candidate.pos;
        return true;
      },
    });
    expect(result.transform.pos[2]).toBeLessThanOrEqual(10);
    expect(result.state.waitingForTerrain).toBe(true);
    expect(result.state.velocity[2]).toBeGreaterThan(500);
  });
  it('uses shared weather wind and pressure for airspeed and aerodynamic forces', () => {
    const transform: TransformData = { pos: [0, 1000, 0], rot: [0, 0, 0, 1] };
    const state = {
      ...initialAircraftState(),
      grounded: false,
      velocity: [0, 0, 60] as [number, number, number],
      rpm: 1,
    };
    const spec = specFor('p51d');
    const calm = stepAircraft(transform, state, running, spec, 1 / 60, { ...flat, weather: {} });
    const tailwind = stepAircraft(transform, state, running, spec, 1 / 60, {
      ...flat,
      weather: { atmosphere: { windVelocity: [0, 0, 20] } },
    });
    const thin = stepAircraft(transform, state, running, spec, 1 / 60, {
      ...flat,
      weather: { atmosphere: { pressurePa: 20000 } },
    });
    expect(tailwind.state.airspeed).toBeLessThan(calm.state.airspeed - 15);
    expect(thin.state.velocity).not.toEqual(calm.state.velocity);
  });
  it('requires a takeoff roll, then climbs with rotation and flaps', () => {
    const w = setup('p51d');
    expect(mountEntity(w, 'pilot', 'craft')).toBe(true);
    flyAircraft(w, 'pilot', running);
    w.stepN(300);
    expect(w.get('craft', AircraftState)?.grounded).toBe(true);
    expect(w.get('craft', Transform)?.pos[2]).toBeGreaterThan(5);
    let lifted = false;
    for (let i = 0; i < 2400; i++) {
      const s = w.get('craft', AircraftState);
      if (!s) throw new Error('Aircraft state disappeared');
      flyAircraft(w, 'pilot', {
        ...running,
        flaps: true,
        pitch: s.airspeed > 42 && s.pitch < 0.16 ? 0.4 : 0,
      });
      w.step();
      if ((w.get('craft', Transform)?.pos[1] ?? 0) > 4) {
        lifted = true;
        break;
      }
    }
    expect(lifted).toBe(true);
    expect(w.get('craft', AircraftState)?.crashed).toBe(false);
  });
  it('spools the helicopter before lifting and cyclic produces horizontal flight', () => {
    const w = setup('oh6');
    mountEntity(w, 'pilot', 'craft');
    flyAircraft(w, 'pilot', { ...running, power: 0.56 });
    w.stepN(120);
    expect(w.get('craft', AircraftState)?.grounded).toBe(true);
    w.stepN(600);
    expect(w.get('craft', Transform)?.pos[1]).toBeGreaterThan(5);
    expect(unmountEntity(w, 'pilot', flat)).toBe(false);
    flyAircraft(w, 'pilot', { ...running, power: 0.56, pitch: -0.3 });
    w.stepN(180);
    expect(w.get('craft', Transform)?.pos[2]).toBeGreaterThan(2);
    expect(w.get('craft', AircraftState)?.crashed).toBe(false);
  });
  it('stalls at high incidence and loses lift without engine power', () => {
    const t: TransformData = { pos: [0, 200, 0], rot: vehicleRotation(0, -0.5, 0) };
    const s = {
      ...initialAircraftState(),
      grounded: false,
      pitch: 0.5,
      velocity: [0, 0, 38] as [number, number, number],
    };
    const spec = specFor('p51d');
    expect(stepAircraft(t, s, IDLE_AIRCRAFT_INPUT, spec, 1 / 60, flat).state.stalled).toBe(true);
    // With the stick released the nose drops and the wing unstalls, still sinking.
    const result = stepAircraft(t, s, IDLE_AIRCRAFT_INPUT, spec, 1, flat);
    expect(result.state.velocity[1]).toBeLessThan(0);
    expect(s.velocity).toEqual([0, 0, 38]);
    expect(t.pos[1]).toBe(200);
  });
  it('can hold a near-stationary helicopter hover with trimmed collective', () => {
    let result = {
      transform: { pos: [0, 20, 0], rot: [0, 0, 0, 1] } as TransformData,
      state: { ...initialAircraftState(), grounded: false, rpm: 1 },
    };
    for (let i = 0; i < 600; i++)
      result = stepAircraft(
        result.transform,
        result.state,
        { ...running, power: 0.49 },
        specFor('oh6'),
        1 / 60,
        flat,
      );
    expect(result.state.crashed).toBe(false);
    expect(result.state.grounded).toBe(false);
    expect(Math.abs(result.state.verticalSpeed)).toBeLessThan(0.5);
    expect(Math.abs(result.transform.pos[1] - 20)).toBeLessThan(2);
    expect(result.transform.pos[0]).toBe(0);
    expect(result.transform.pos[2]).toBe(0);
  });
  it('turns a banked helicopter nose with its track in forward flight', () => {
    const base = specFor('oh6');
    const rotor = base.helicopter;
    if (!rotor) throw new Error('Missing helicopter physics');
    const bank = (speed: number, directionalStability?: number, ticks = 180) => {
      const spec: AircraftSpec = { ...base, helicopter: { ...rotor, directionalStability } };
      let result = {
        transform: { pos: [0, 300, 0], rot: [0, 0, 0, 1] } as TransformData,
        state: {
          ...initialAircraftState(),
          grounded: false,
          rpm: 1,
          velocity: [0, 0, speed] as [number, number, number],
        },
      };
      // Three seconds of full right cyclic by default, no pedal. Heading and track are +left.
      for (let i = 0; i < ticks; i++)
        result = stepAircraft(
          result.transform,
          result.state,
          { ...running, power: 0.56, roll: 1 },
          spec,
          1 / 60,
          flat,
        );
      const [vx, , vz] = result.state.velocity;
      return { heading: result.state.yaw, track: Math.atan2(vx, vz) };
    };
    const cruise = bank(25);
    expect(cruise.track).toBeLessThan(-0.4);
    expect(cruise.heading).toBeLessThan(-0.4);
    expect(Math.abs(cruise.heading - cruise.track)).toBeLessThan(0.15);
    // Without the fin the old model crabbed: the track turned and the nose did not.
    const crab = bank(25, 0);
    expect(crab.track).toBeLessThan(-0.4);
    expect(crab.heading).toBe(0);
    // In a hover the tail sits in the rotor wake: a brief bank drifts without turning the nose.
    const drift = bank(0, undefined, 90);
    expect(drift.track).toBeCloseTo(-Math.PI / 2, 2);
    expect(Math.abs(drift.heading)).toBeLessThan(0.01);
  });
  it.each([
    'assisted',
    'direct',
  ] as const)('pedal-turns a hovering helicopter all the way around in a 25 kt wind (%s cyclic)', (cyclicMode) => {
    // Before the fin stalled, its pull outgrew the pedals above about 18 kt, and full pedal
    // stopped 28° off this wind. Heading is +left and unwrapped; right pedal turns it negative.
    let result = {
      transform: { pos: [0, 300, 0], rot: [0, 0, 0, 1] } as TransformData,
      state: { ...initialAircraftState(), grounded: false, rpm: 1 },
    };
    const env = { ...flat, wind: [0, 0, -12.9] as [number, number, number] };
    const heading = (rot: TransformData['rot']) => {
      const nose = quatRotateVec3(rot, [0, 0, 1]);
      return Math.atan2(nose[0], nose[2]);
    };
    let turned = 0;
    for (let i = 0; i < 20 * 60 && turned > -2 * Math.PI; i++) {
      const before = heading(result.transform.rot);
      result = stepAircraft(
        result.transform,
        result.state,
        { ...running, power: 0.49, yaw: 1, cyclicMode },
        specFor('oh6'),
        1 / 60,
        env,
      );
      // A pilot holds the cyclic into the wind; the test just keeps the helicopter on its spot.
      result = { ...result, state: { ...result.state, velocity: [0, 0, 0] } };
      const step = heading(result.transform.rot) - before;
      turned += step - 2 * Math.PI * Math.round(step / (2 * Math.PI));
    }
    expect(result.state.crashed).toBe(false);
    expect(turned).toBeLessThan(-2 * Math.PI);
  });
  it('holds a limited sideslip under full pedal at cruise and weathervanes back on release', () => {
    let result = {
      transform: { pos: [0, 300, 0], rot: [0, 0, 0, 1] } as TransformData,
      state: {
        ...initialAircraftState(),
        grounded: false,
        rpm: 1,
        velocity: [0, 0, 60] as [number, number, number],
      },
    };
    const fly = (seconds: number, yaw: number) => {
      for (let i = 0; i < seconds * 60; i++)
        result = stepAircraft(
          result.transform,
          result.state,
          { ...running, power: 0.56, yaw },
          specFor('oh6'),
          1 / 60,
          flat,
        );
      const [vx, , vz] = result.state.velocity;
      return result.state.yaw - Math.atan2(vx, vz);
    };
    // At 117 kt full right pedal holds about 17° of nose-right sideslip (it held 6° when the
    // pedals had their hover rate at any speed), steady rather than still swinging.
    const held = fly(2.5, 1);
    expect(held).toBeLessThan(-0.25);
    expect(held).toBeGreaterThan(-0.35);
    expect(Math.abs(fly(0.5, 1) - held)).toBeLessThan(0.01);
    expect(Math.abs(fly(2, 0))).toBeLessThan(0.01);
  });
  describe('direct cyclic', () => {
    type Flight = { transform: TransformData; state: AircraftStateData };
    const start = (speed: number): Flight => ({
      transform: { pos: [0, 1000, 0], rot: [0, 0, 0, 1] },
      state: {
        ...initialAircraftState(),
        grounded: false,
        rpm: 1,
        velocity: [0, 0, speed],
      },
    });
    const fly = (
      flight: Flight,
      seconds: number,
      input: Partial<AircraftInputData>,
      each?: (flight: Flight) => void,
    ): Flight => {
      let result = flight;
      for (let i = 0; i < seconds * 60; i++) {
        result = stepAircraft(
          result.transform,
          result.state,
          { ...running, power: 0.49, cyclicMode: 'direct', ...input },
          specFor('oh6'),
          1 / 60,
          flat,
        );
        each?.(result);
      }
      return result;
    };
    const nose = (f: Flight) => quatRotateVec3(f.transform.rot, [0, 0, 1]);
    const top = (f: Flight) => quatRotateVec3(f.transform.rot, [0, 1, 0]);

    it('loops through vertical, inverted and straight down', () => {
      let climb = 0;
      let inverted = 1;
      let dive = 0;
      const loop = fly(start(45), 5, { pitch: 1, power: 0.75 }, (f) => {
        climb = Math.max(climb, nose(f)[1]);
        inverted = Math.min(inverted, top(f)[1]);
        dive = Math.min(dive, nose(f)[1]);
        expect(f.state.crashed).toBe(false);
      });
      expect(climb).toBeGreaterThan(0.99);
      expect(inverted).toBeLessThan(-0.95);
      expect(dive).toBeLessThan(-0.99);
      // Telemetry follows the quaternion: an assisted model could not leave its 0.65 rad limit.
      expect(Math.abs(loop.state.pitch)).toBeGreaterThan(0.65);
    });

    it('holds its attitude with the stick released', () => {
      const hover = fly(start(0), 3, {});
      expect(hover.transform.rot).toEqual([0, 0, 0, 1]);
      // Push the nose down, release, and let the rotor damp the pitch rate out.
      const pushed = fly(fly(start(30), 1, { pitch: -1, power: 0.5 }), 1.5, { power: 0.5 });
      const held = fly(pushed, 2, { power: 0.5 });
      expect(nose(pushed)[1]).toBeLessThan(-0.6);
      expect(nose(pushed)[1]).toBeGreaterThan(-0.95);
      expect(nose(held)[1]).toBeCloseTo(nose(pushed)[1], 2);
    });

    it('loses cyclic authority as the rotor unloads', () => {
      const unloaded = fly(start(30), 0.5, { pitch: -1, power: 0 });
      const loaded = fly(start(30), 0.5, { pitch: -1, power: 0.5 });
      expect(Math.abs(unloaded.state.pitchRate)).toBeLessThan(
        0.4 * Math.abs(loaded.state.pitchRate),
      );
    });

    it('rolls an inverted helicopter upright when assisted cyclic is selected', () => {
      const inverted = fly(start(40), 2.8, { roll: 1, power: 0.6 });
      expect(top(inverted)[1]).toBeLessThan(-0.9);
      let roll = inverted.state.roll;
      const recovered = fly(inverted, 3, { power: 0.6, cyclicMode: 'assisted' }, (f) => {
        // Recovery is flown, not snapped: no step turns the airframe more than a few degrees.
        expect(Math.abs(f.state.roll - roll)).toBeLessThan(0.08);
        roll = f.state.roll;
      });
      expect(top(recovered)[1]).toBeGreaterThan(0.9);
      expect(recovered.state.crashed).toBe(false);
    });
  });
  it('flaps add lift without spuriously reducing the stall angle during rotation', () => {
    const t: TransformData = { pos: [0, 100, 0], rot: vehicleRotation(0, -0.2, 0) };
    const s = {
      ...initialAircraftState(),
      grounded: false,
      pitch: 0.2,
      velocity: [0, 0, 50] as [number, number, number],
    };
    const clean = stepAircraft(t, s, running, specFor('p51d'), 1 / 120, flat);
    const flaps = stepAircraft(t, s, { ...running, flaps: true }, specFor('p51d'), 1 / 120, flat);
    expect(clean.state.stalled).toBe(false);
    expect(flaps.state.stalled).toBe(false);
    expect(flaps.state.velocity[1]).toBeGreaterThan(clean.state.velocity[1]);
  });
  it('pauses at terrain gaps, catches impacts, and rejects dangerous exits', () => {
    const t: TransformData = { pos: [0, 30, 0], rot: [0, 0, 0, 1] };
    const s = {
      ...initialAircraftState(),
      grounded: false,
      velocity: [0, -7, 50] as [number, number, number],
    };
    const gap = stepAircraft(t, s, running, specFor('p51d'), 1 / 60, {
      groundHeight: () => undefined,
    });
    expect(gap.transform).toEqual(t);
    expect(gap.state.velocity).toEqual(s.velocity);
    expect(gap.state.waitingForTerrain).toBe(true);
    const hit = stepAircraft(t, s, running, specFor('p51d'), 1 / 60, {
      ...flat,
      canOccupy: () => false,
    });
    expect(hit.state.crashed).toBe(true);
    // A legacy boolean obstacle has no surface normal: recoil instead of freezing in midair.
    expect(Math.abs(hit.state.velocity[2])).toBeLessThan(5);
    expect(Math.hypot(...hit.state.velocity)).toBeGreaterThan(0);
    // Struts take a hard landing; well past half again the hard-landing speed they give way.
    const landing = stepAircraft(
      { ...t, pos: [0, 0.02, 0] },
      { ...s, velocity: [0, -9, 50] },
      running,
      specFor('p51d'),
      1 / 60,
      flat,
    );
    expect(landing.state.crashed).toBe(true);
    const w = setup('oh6');
    mountEntity(w, 'pilot', 'craft');
    w.patch('craft', AircraftState, { rpm: 0.8 });
    expect(unmountEntity(w, 'pilot', flat)).toBe(false);
    w.patch('craft', AircraftState, { rpm: 0 });
    expect(unmountEntity(w, 'pilot', { ...flat, canExit: () => false })).toBe(false);
    expect(unmountEntity(w, 'pilot', flat)).toBe(true);
    expect(w.has('pilot', Mounted)).toBe(false);
  });
  it.each([
    { kind: 'p51d', boosted: false },
    { kind: 'oh6', boosted: false },
    { kind: 'p51d', boosted: true },
    { kind: 'oh6', boosted: true },
  ] as const)('restores $kind flight and boost=$boosted exactly', ({ kind, boosted }) => {
    const a = setup(kind);
    setBoostMode(a, 'pilot', boosted);
    mountEntity(a, 'pilot', 'craft');
    a.patch('craft', Transform, { pos: [0, 1000, 0] });
    a.patch('craft', AircraftState, { grounded: false, velocity: [0, 0, 60], rpm: 1 });
    flyAircraft(a, 'pilot', { ...running, power: 0.58 });
    a.stepN(450);
    expect(a.get('craft', AircraftState)?.boosted ?? false).toBe(boosted);
    const b = setup(kind);
    applyKeyframeTo(b, takeKeyframe(a));
    a.stepN(120);
    b.stepN(120);
    expect(stateHash(a)).toBe(stateHash(b));
    expect(flyAircraft(a, 'nobody', running)).toBe(false);
    expect(flyAircraft(a, 'pilot', { ...running, power: Number.NaN })).toBe(false);
    expect(a.get('craft', AircraftInput)?.power).toBe(0.58);
  });
  it('lands gently without damage and brakes the Mustang to a stop', () => {
    let result = {
      transform: { pos: [0, 0.01, 0], rot: [0, 0, 0, 1] } as TransformData,
      state: {
        ...initialAircraftState(),
        grounded: false,
        velocity: [0, -0.8, 35] as [number, number, number],
      },
    };
    // A taildragger is braked only as hard as keeps its tail down: twenty seconds to stop.
    for (let i = 0; i < 1200; i++)
      result = stepAircraft(
        result.transform,
        result.state,
        IDLE_AIRCRAFT_INPUT,
        specFor('p51d'),
        1 / 60,
        flat,
      );
    expect(result.state.grounded).toBe(true);
    expect(result.state.crashed).toBe(false);
    expect(result.state.velocity).toEqual([0, 0, 0]);
    // Standing on its struts where it stood before it flew.
    expect(result.transform.pos[1]).toBeCloseTo(0, 2);
    expect(result.state.pitch).toBeCloseTo(0, 2);
    expect(result.state.roll).toBeCloseTo(0, 3);
  });
});
describe('landing gear and flap travel', () => {
  const p51 = specFor('p51d');
  const level: TransformData = { pos: [0, 800, 0], rot: [0, 0, 0, 1] };
  const cruising = (fields: Partial<AircraftStateData> = {}): AircraftStateData => ({
    ...initialAircraftState(),
    grounded: false,
    velocity: [0, 0, 70],
    airspeed: 70,
    rpm: 1,
    ...fields,
  });
  function fly(
    seconds: number,
    input: AircraftInputData,
    transform: TransformData,
    state: AircraftStateData,
  ) {
    let result = { transform, state };
    for (let i = 0; i < seconds * 60; i++)
      result = stepAircraft(result.transform, result.state, input, p51, 1 / 60, flat);
    return result;
  }

  it('moves the gear over gearTransitTime and the flaps over flapTransitTime', () => {
    const gearTime = p51.airplane?.gearTransitTime ?? 0;
    const flapTime = p51.airplane?.flapTransitTime ?? 0;
    expect(gearTime).toBeGreaterThan(0);
    const input = { ...running, power: 0.7, gear: false, flaps: true };
    const start = cruising({ gearPosition: 1, flapPosition: 0 });
    const second = fly(1, input, level, start);
    expect(second.state.gearPosition).toBeCloseTo(1 - 1 / gearTime, 9);
    expect(second.state.flapPosition).toBeCloseTo(1 / flapTime, 9);
    const done = fly(Math.max(gearTime, flapTime), input, second.transform, second.state);
    expect(done.state.gearPosition).toBe(0);
    expect(done.state.flapPosition).toBe(1);
  });

  it('starts a state without positions at the selection, as the instant gear did', () => {
    const result = stepAircraft(
      level,
      cruising(),
      { ...running, gear: false, flaps: true },
      p51,
      1 / 60,
      flat,
    );
    expect(result.state.gearPosition).toBe(0);
    expect(result.state.flapPosition).toBe(1);
  });

  it('scales gear drag with the gear position', () => {
    const speedWith = (gearPosition: number) =>
      stepAircraft(level, cruising({ gearPosition }), { ...running, power: 0 }, p51, 1 / 60, flat)
        .state.velocity[2];
    const up = speedWith(0),
      half = speedWith(0.5),
      down = speedWith(1);
    expect(up).toBeGreaterThan(half);
    expect(half).toBeGreaterThan(down);
    expect(half - down).toBeCloseTo(up - half, 3);
  });

  it('holds the gear down while the wheels carry weight, then raises it after liftoff', () => {
    const parked = { ...initialAircraftState(), gearPosition: 1 };
    const onGround = fly(
      1,
      { ...running, brake: true, gear: false },
      { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
      parked,
    );
    expect(onGround.state.grounded).toBe(true);
    expect(onGround.state.crashed).toBe(false);
    expect(onGround.state.gearPosition).toBe(1);
    const airborne = fly(
      1,
      { ...running, power: 0.7, gear: false },
      level,
      cruising({ gearPosition: 1 }),
    );
    expect(airborne.state.gearPosition).toBeLessThan(1);
  });

  it('belly-lands when the wheels touch before the gear locks down', () => {
    const touchdown = (gearPosition: number) =>
      fly(
        0.5,
        { ...running, power: 0.3, gear: true },
        { pos: [0, 0.2, 0], rot: [0, 0, 0, 1] },
        cruising({ gearPosition, velocity: [0, -1, 40], airspeed: 40 }),
      ).state;
    expect(touchdown(1).crashed).toBe(false);
    expect(touchdown(0.5).crashed).toBe(true);
  });

  it('keeps stepping a parked airplane until its flaps reach the selection', () => {
    const w = setup('p51d');
    w.stepN(2);
    expect(w.get('craft', AircraftState)?.gearPosition).toBe(1);
    expect(w.get('craft', AircraftState)?.flapPosition).toBe(0);
    w.patch('craft', AircraftInput, { flaps: true });
    w.stepN(60);
    const flapTime = p51.airplane?.flapTransitTime ?? 0;
    expect(w.get('craft', AircraftState)?.flapPosition).toBeCloseTo(1 / flapTime, 9);
    w.stepN(60 * flapTime);
    const settled = w.get('craft', AircraftState);
    expect(settled?.flapPosition).toBe(1);
    w.stepN(10);
    // Engine off, stopped and settled: the solver no longer touches the state.
    expect(w.get('craft', AircraftState)).toBe(settled);
  });
});
