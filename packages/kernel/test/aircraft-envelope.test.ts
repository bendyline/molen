import { describe, expect, it } from 'vitest';
import {
  aircraftEngineRpm,
  aircraftEngines,
  aircraftEngineThrust,
  IDLE_AIRCRAFT_INPUT,
  initialAircraftState,
  stepAircraft,
} from '../src/aircraft';
import {
  aircraftDragCoefficient,
  engineThrottle,
  freeRotationRates,
  jetIdleThrust,
  propellerWindmillDrag,
} from '../src/flight-aerodynamics';
import { steadyFlightPoint, steadyGlide } from '../src/trials/flight';
import { vehicleRotation } from '../src/vehicles';
import { sampleAtmosphere } from '../src/weather';
import { assistedHelicopter, molenAircraft } from './helpers/entities';

const f14 = molenAircraft('molen.entities.aircraft.f_14d').spec;
const f16 = molenAircraft('molen.entities.aircraft.f_16b').spec;
const cessna = molenAircraft('molen.entities.aircraft.cessna_172s').spec;
const sea = sampleAtmosphere({});

describe('physical flight envelope', () => {
  it('uses transport-scale inertia for the airliner after losing one engine', () => {
    const airliner = molenAircraft('molen.entities.aircraft.airliner').spec;
    const result = stepAircraft(
      { pos: [0, 2000, 0], rot: [0, 0, 0, 1] },
      { ...initialAircraftState(), grounded: false, rpm: 1, velocity: [0, 0, 100] },
      {
        ...IDLE_AIRCRAFT_INPUT,
        engine: true,
        power: 1,
        gear: false,
        engines: { left: { enabled: false } },
      },
      airliner,
      1,
      { groundHeight: () => 0 },
    ).state;
    expect(Math.abs(result.yawRate ?? 0)).toBeGreaterThan(0.01);
    expect(Math.abs(result.yawRate ?? 0)).toBeLessThan(0.2);
  });
  it('governs rotor RPM separately from collective and reduces blade speed margin at altitude', () => {
    const rotor = assistedHelicopter(molenAircraft('molen.entities.aircraft.oh6').spec);
    const sample = (altitude: number) =>
      stepAircraft(
        { pos: [0, altitude, 0], rot: [0, 0, 0, 1] },
        { ...initialAircraftState(), grounded: false, rpm: 1, velocity: [0, 0, 60] },
        { ...IDLE_AIRCRAFT_INPUT, engine: true, power: 0.2 },
        rotor,
        1 / 120,
        { groundHeight: () => -10000 },
      ).state;
    expect(sample(0).rpm).toBe(1);
    expect(sample(0).overspeed).toBe(false);
    expect(sample(5000).overspeed).toBe(true);
  });
  it('limits rotor lift by installed power instead of allowing payload to create free power', () => {
    const rotor = assistedHelicopter(molenAircraft('molen.entities.aircraft.oh6').spec);
    const sample = (mass: number, climb = 0) =>
      stepAircraft(
        { pos: [0, 1000, 0], rot: [0, 0, 0, 1] },
        { ...initialAircraftState(), grounded: false, rpm: 1, velocity: [0, climb, 0] },
        { ...IDLE_AIRCRAFT_INPUT, engine: true, power: 1 },
        { ...rotor, mass },
        1 / 60,
        { groundHeight: () => 0 },
      ).state.velocity[1];
    expect(sample(rotor.mass)).toBeGreaterThan(0);
    expect(sample(rotor.mass * 3)).toBeLessThan(0);
    expect(sample(rotor.mass, 15) - 15).toBeLessThan(sample(rotor.mass));
  });
  it('models rotor vortex-ring onset in powered slow descent and relief with forward airspeed', () => {
    const rotor = assistedHelicopter(molenAircraft('molen.entities.aircraft.oh6').spec);
    const sample = (horizontal: number) =>
      stepAircraft(
        { pos: [0, 1000, 0], rot: [0, 0, 0, 1] },
        { ...initialAircraftState(), grounded: false, rpm: 1, velocity: [0, -9, horizontal] },
        { ...IDLE_AIRCRAFT_INPUT, engine: true, power: 0.7 },
        rotor,
        1 / 120,
        { groundHeight: () => 0 },
      ).state;
    expect(sample(0).vortexRing).toBeGreaterThan(0.1);
    expect(sample(40).vortexRing).toBe(0);
    expect(sample(100).overspeed).toBe(true);
  });
  it('distinguishes dry jet thrust, afterburning thrust, altitude lapse, and shaft power', () => {
    const jet = f16.engines?.[0],
      wing = f16.airplane;
    const prop = cessna.engines?.[0],
      propWing = cessna.airplane;
    if (!jet || !wing || !prop || !propWing) throw Error('Missing fleet fixture');
    expect(aircraftEngineThrust(jet, wing, sea, 0, 0.85)).toBeCloseTo(jet.dryThrust ?? 0, -1);
    expect(aircraftEngineThrust(jet, wing, sea, 0, 1)).toBeCloseTo(jet.afterburnerThrust ?? 0, -1);
    expect(aircraftEngineThrust(jet, wing, sampleAtmosphere({}, 11000), 0)).toBeLessThan(
      aircraftEngineThrust(jet, wing, sea, 0),
    );
    expect(engineThrottle(jet, 0.85).afterburner).toBe(0);
    expect(engineThrottle(jet, 1).afterburner).toBe(1);
    expect(aircraftEngineThrust(prop, propWing, sea, 100) * 100).toBeLessThanOrEqual(prop.power);
    expect(aircraftEngineThrust(prop, propWing, sampleAtmosphere({}, 3000), 60)).toBeLessThan(
      aircraftEngineThrust(prop, propWing, sea, 60),
    );
    expect(
      aircraftEngineThrust(jet, wing, sampleAtmosphere({ atmosphere: { pressurePa: 0 } }), 100),
    ).toBe(0);
  });
  it('idles a jet as a push when slow and a brake when fast, as the F-16 engine tables do', () => {
    const jet = f16.engines?.[0],
      wing = f16.airplane;
    if (!jet || !wing) throw Error('Missing fleet fixture');
    const lbf = 4.4482;
    const idle = (mach: number) => jetIdleThrust(jet, sea, mach * sea.speedOfSound) / lbf;
    // Stevens and Lewis's F100 idle at sea level (from NASA TP-1538), lbf by Mach number.
    for (const [mach, table] of [
      [0, 1060],
      [0.2, 635],
      [0.4, 60],
      [0.6, -1020],
      [0.8, -2700],
    ] as const)
      expect(Math.abs(idle(mach) - table)).toBeLessThan(200);
    // The closed lever is the idle line; the ground idle runs lower.
    expect(aircraftEngineThrust(jet, wing, sea, 50, 0)).toBe(jetIdleThrust(jet, sea, 50));
    expect(jetIdleThrust(jet, sea, 0, true)).toBeCloseTo(jetIdleThrust(jet, sea, 0) / 2, 6);
    // A big fan idles at a smaller share of its thrust and is near neutral in cruise.
    const fan = molenAircraft('molen.entities.aircraft.boeing_737_800').spec.engines?.[0];
    if (!fan) throw Error('Missing fleet fixture');
    const cruise = sampleAtmosphere({}, 10668);
    expect(jetIdleThrust(fan, sea, 0) / (fan.dryThrust ?? 1)).toBeLessThan(0.04);
    expect(
      Math.abs(jetIdleThrust(fan, cruise, 0.78 * cruise.speedOfSound) / (fan.dryThrust ?? 1)),
    ).toBeLessThan(0.01);
  });
  it('brakes on an idling propeller: a disc when slow, what the engine absorbs when governed', () => {
    const mustang = molenAircraft('molen.entities.aircraft.p51d').spec;
    const merlin = aircraftEngines(mustang)[0],
      wing = mustang.airplane;
    const lycoming = aircraftEngines(cessna)[0];
    if (!merlin || !wing || !lycoming) throw Error('Missing fleet fixture');
    const disc = (engine: typeof merlin, speed: number) =>
      (engine.windmillDrag ?? 0) *
      0.5 *
      sea.densityKgM3 *
      speed ** 2 *
      ((Math.PI * (engine.propellerDiameter ?? 0) ** 2) / 4);
    // A fixed-pitch propeller has no governor: its drag grows with dynamic pressure throughout.
    expect(lycoming.windmillPower).toBeUndefined();
    for (const speed of [30, 60, 90])
      expect(propellerWindmillDrag(lycoming, sea, speed)).toBeCloseTo(disc(lycoming, speed), 6);
    // The Mustang's stands on its fine-pitch stop on the approach...
    expect(propellerWindmillDrag(merlin, sea, 50)).toBeCloseTo(disc(merlin, 50), 6);
    // ...and is governed at speed, where the air can put in no more than turns the engine.
    const power = merlin.windmillPower ?? 0;
    expect(power).toBeGreaterThan(0.1 * merlin.power);
    expect(propellerWindmillDrag(merlin, sea, 110)).toBeCloseTo(power / 110, 6);
    expect(propellerWindmillDrag(merlin, sea, 110)).toBeLessThan(0.3 * disc(merlin, 110));
    // The closed throttle is that brake; it is gone by a quarter throttle, and a jet has none.
    expect(aircraftEngineThrust(merlin, wing, sea, 110, 0)).toBeCloseTo(-power / 110, 6);
    expect(aircraftEngineThrust(merlin, wing, sea, 110, 0.25)).toBeGreaterThan(0);
    expect(propellerWindmillDrag(f16.engines?.[0] ?? merlin, sea, 110)).toBe(0);
    // Chopping the throttle with the gear down costs a Mustang over 3 kt a second at 250 mph,
    // and the idling propeller is a good part of it.
    const level = steadyFlightPoint(mustang, 111.8, 300, { power: 0, gear: true });
    if (!level) throw Error('The Mustang cannot fly level at 250 mph');
    expect((-level.excessThrust / mustang.mass) * 1.944).toBeGreaterThan(3);
    expect(-level.thrust / level.drag).toBeGreaterThan(0.25);
    // With the lever back the blades go coarse and nearly all of it is gone: the dead-engine
    // glide of the handbook, against a much steeper one with the lever forward.
    expect(propellerWindmillDrag(merlin, sea, 78, 0)).toBeLessThan(
      0.05 * propellerWindmillDrag(merlin, sea, 78, 1),
    );
    const coarse = steadyGlide(mustang, 0, { propeller: 0 })?.ratio ?? 0;
    const fine = steadyGlide(mustang, 0)?.ratio ?? 0;
    expect(coarse).toBeGreaterThan(14.5);
    expect(fine).toBeGreaterThan(6);
    expect(fine).toBeLessThan(0.65 * coarse);
  });
  it('winds a jet down over about a second when the throttle is closed', () => {
    const jet = f16.engines?.[0];
    if (!jet) throw Error('Missing fleet fixture');
    const military = jet.afterburnerDetent ?? 0.85;
    let pose = {
      transform: {
        pos: [0, 3000, 0] as [number, number, number],
        rot: vehicleRotation(0, -0.03, 0),
      },
      state: {
        ...initialAircraftState(),
        grounded: false,
        rpm: 1,
        velocity: [0, 0, 200] as [number, number, number],
        gearPosition: 0,
        engines: {
          [jet.id]: {
            rpm: aircraftEngineRpm(jet, military),
            rotorAngle: 0,
            failed: false,
            thrust: 0,
          },
        },
      },
    };
    const thrust = (seconds: number) => {
      for (let i = 0; i < seconds * 60; i++)
        pose = stepAircraft(
          pose.transform,
          pose.state,
          { ...IDLE_AIRCRAFT_INPUT, engine: true, brake: false, gear: false, power: 0 },
          f16,
          1 / 60,
          { groundHeight: () => 0 },
        );
      return pose.state.engines?.[jet.id]?.thrust ?? 0;
    };
    const idle = jetIdleThrust(jet, sampleAtmosphere({}, 3000), 200);
    const half = thrust(0.5);
    expect(half).toBeGreaterThan(0.4 * (jet.dryThrust ?? 0));
    expect(half).toBeLessThan(0.9 * (jet.dryThrust ?? 0));
    thrust(2.5);
    expect(pose.state.engines?.[jet.id]?.rpm).toBeCloseTo(jet.idleRpm, 6);
    expect(pose.state.engines?.[jet.id]?.thrust ?? 0).toBeLessThan(0);
    expect(Math.abs((pose.state.engines?.[jet.id]?.thrust ?? 0) - idle)).toBeLessThan(500);
  });
  it('spools reheat and removes augmented thrust on a failed engine', () => {
    let state = {
      ...initialAircraftState(),
      grounded: false,
      rpm: 1,
      velocity: [0, 0, 250] as [number, number, number],
    };
    let transform = {
      pos: [0, 3000, 0] as [number, number, number],
      rot: vehicleRotation(0, 0, 0),
    };
    const input = { ...IDLE_AIRCRAFT_INPUT, power: 1, engine: true, gear: false, brake: false };
    ({ state, transform } = stepAircraft(transform, state, input, f16, 1 / 60, {
      groundHeight: () => 0,
    }));
    const id = f16.engines?.[0]?.id;
    if (!id || !state.engines?.[id]) throw Error('Missing engine state');
    expect(state.engines[id].afterburner).toBeGreaterThan(0);
    expect(state.engines[id].afterburner).toBeLessThan(0.1);
    state.engines[id].failed = true;
    const failed = stepAircraft(transform, state, input, f16, 1 / 60, {
      groundHeight: () => 0,
    }).state;
    expect(failed.engines?.[id]?.thrust).toBe(0);
    expect(failed.engines?.[id]?.afterburner).toBe(0);
  });
  it('adds continuous wave, flap and gear drag and reduces induced drag in ground effect', () => {
    const w = f16.airplane;
    if (!w) throw Error('Missing wing');
    const drag = (mach: number, gear = 0, flaps = 0, height = 100) =>
      aircraftDragCoefficient(w, 0.7, mach, gear, flaps, 0, 0, height);
    expect(drag(1)).toBeGreaterThan(drag(0.6));
    expect(Math.abs(drag(0.85 + 1e-6) - drag(0.85 - 1e-6))).toBeLessThan(1e-8);
    expect(drag(0.6, 1)).toBeGreaterThan(drag(0.6));
    expect(drag(0.6, 0, 0.5)).toBeGreaterThan(drag(0.6));
    expect(drag(0.6, 0, 0, 0.02)).toBeLessThan(drag(0.6));
  });
  it('preserves torque-free angular energy and momentum through sustained rapid rotations', () => {
    const inertia: [number, number, number] = [40000, 100000, 12000];
    let rates: [number, number, number] = [2, 3, 0.1];
    const energy = (r: number[]) => r.reduce((sum, v, i) => sum + (inertia[i] ?? 0) * v * v, 0);
    const momentum = (r: number[]) =>
      r.reduce((sum, v, i) => sum + ((inertia[i] ?? 0) * v) ** 2, 0);
    const initialEnergy = energy(rates),
      initialMomentum = momentum(rates);
    for (let i = 0; i < 120 * 30; i++) rates = freeRotationRates(rates, inertia, 1 / 120);
    expect(energy(rates) / initialEnergy).toBeCloseTo(1, 8);
    expect(momentum(rates) / initialMomentum).toBeCloseTo(1, 8);
  });
  it.each([
    -1, 1,
  ])('sustains a finite flat spin in either direction (%s) without invented yaw', (sign) => {
    let state = {
      ...initialAircraftState(),
      grounded: false,
      velocity: [0, -60, 8] as [number, number, number],
      yawRate: sign,
    };
    let transform = {
      pos: [0, 6000, 0] as [number, number, number],
      rot: vehicleRotation(0, 0, 0),
    };
    for (let i = 0; i < 30 * 30; i++)
      ({ state, transform } = stepAircraft(
        transform,
        state,
        { ...IDLE_AIRCRAFT_INPUT, gear: false, brake: false },
        f14,
        1 / 30,
        { groundHeight: () => -10000 },
      ));
    expect(state.velocity.every(Number.isFinite)).toBe(true);
    expect((state.yawRate ?? 0) * sign).toBeGreaterThan(2);
    expect(Math.abs(state.yawRate ?? 0)).toBeLessThan(4);
    expect(state.angleOfAttack).toBeGreaterThan(1.3);
    expect(Math.abs(state.pitch)).toBeLessThan(0.2);
    expect(state.departure).toBe(1);
    expect(state.velocity[1]).toBeLessThan(-50);
  });
  it('does not force a symmetric stall to spin and preserves pilot recovery before full departure', () => {
    const start = {
      ...initialAircraftState(),
      grounded: false,
      pitch: 0.45,
      velocity: [0, 0, 100] as [number, number, number],
    };
    const transform = {
      pos: [0, 5000, 0] as [number, number, number],
      rot: vehicleRotation(0, -0.45, 0),
    };
    const result = stepAircraft(
      transform,
      start,
      { ...IDLE_AIRCRAFT_INPUT, gear: false, brake: false, pitch: -1 },
      f14,
      0.5,
      { groundHeight: () => 0 },
    );
    expect(result.state.yawRate).toBe(0);
    expect(result.state.angleOfAttack).toBeLessThan(0.45);
  });
  it('flags surface overspeed and supports partial flaps without clamping the airspeed', () => {
    const state = {
      ...initialAircraftState(),
      grounded: false,
      rpm: 1,
      velocity: [0, 0, 220] as [number, number, number],
      flapPosition: 0,
    };
    const result = stepAircraft(
      { pos: [0, 1000, 0], rot: [0, 0, 0, 1] },
      state,
      { ...IDLE_AIRCRAFT_INPUT, flaps: 0.5, gear: true },
      f16,
      0.5,
      { groundHeight: () => 0 },
    ).state;
    expect(result.flapPosition).toBeGreaterThan(0);
    expect(result.flapPosition).toBeLessThan(0.5);
    expect(result.overspeed).toBe(true);
    expect(result.airspeed).toBeGreaterThan(f16.airplane?.flapLimitSpeed ?? 0);
  });
});
