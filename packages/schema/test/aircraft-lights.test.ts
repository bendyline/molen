import { describe, expect, it } from 'vitest';
import {
  AIRCRAFT_LIGHT_ACTUATORS,
  type AircraftData,
  type AircraftLightSituation,
  aircraftLightFlash,
  aircraftLightGroupOn,
  aircraftLightGroups,
  aircraftLightVisibility,
  automaticAircraftLights,
  getComponent,
  resolveAircraftLight,
} from '../src/index';

const unit = (x: number, y: number, z: number): [number, number, number] => {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
};
const bearing = (degrees: number): [number, number, number] => {
  const r = (degrees * Math.PI) / 180;
  return [Math.sin(r), 0, Math.cos(r)];
};

describe('aircraft light sectors', () => {
  const left = resolveAircraftLight({ id: 'l', kind: 'navLeft', position: [6, 1, 0] });
  const right = resolveAircraftLight({ id: 'r', kind: 'navRight', position: [-6, 1, 0] });
  const tail = resolveAircraftLight({ id: 't', kind: 'navTail', position: [0, 1.5, -4] });

  it('shows red from ahead round to 110° left, green the same to the right', () => {
    for (const degrees of [1, 45, 90, 105]) {
      expect(aircraftLightVisibility(left, bearing(degrees))).toBe(1);
      expect(aircraftLightVisibility(right, bearing(-degrees))).toBe(1);
      expect(aircraftLightVisibility(left, bearing(-degrees - 22))).toBe(0);
      expect(aircraftLightVisibility(right, bearing(degrees + 22))).toBe(0);
    }
    expect(aircraftLightVisibility(left, bearing(135))).toBe(0);
    expect(aircraftLightVisibility(right, bearing(-135))).toBe(0);
  });

  it('shows the white tail light 70° either side of astern', () => {
    for (const degrees of [115, 180, -180, -115, 250]) {
      expect(aircraftLightVisibility(tail, bearing(degrees))).toBe(1);
    }
    expect(aircraftLightVisibility(tail, bearing(0))).toBe(0);
    expect(aircraftLightVisibility(tail, bearing(85))).toBe(0);
    expect(aircraftLightVisibility(tail, bearing(-85))).toBe(0);
  });

  it('spills past a sector edge as the rules allow, so both wingtips show from dead ahead', () => {
    // A tenth of its strength for 10° across the nose, a fortieth for 10° more.
    expect(aircraftLightVisibility(left, bearing(-5))).toBeCloseTo(0.12, 5);
    expect(aircraftLightVisibility(left, bearing(-9.5))).toBeCloseTo(0.12, 5);
    expect(aircraftLightVisibility(left, bearing(-14))).toBeCloseTo(0.03, 5);
    expect(aircraftLightVisibility(left, bearing(-21))).toBe(0);
    const edge = aircraftLightVisibility(left, bearing(-0.7));
    expect(edge).toBeGreaterThan(0.12);
    expect(edge).toBeLessThan(1);
  });

  it('shows position lights from straight above', () => {
    expect(aircraftLightVisibility(left, [0, 1, 0])).toBe(1);
    expect(aircraftLightVisibility(right, [0, 1, 0])).toBe(1);
  });

  it('hides a top beacon from well below, and shows it level', () => {
    const top = resolveAircraftLight({ id: 'b', kind: 'beacon', position: [0, 3, -1] });
    expect(aircraftLightVisibility(top, unit(0, 1, 1))).toBe(1);
    expect(aircraftLightVisibility(top, [0, 0, 1])).toBe(1);
    expect(aircraftLightVisibility(top, unit(0, -1, 1))).toBe(0);
    const bottom = resolveAircraftLight({
      id: 'u',
      kind: 'beacon',
      position: [0, 0.5, 0],
      direction: [0, -1, 0],
    });
    expect(aircraftLightVisibility(bottom, unit(0, -1, 1))).toBe(1);
    expect(aircraftLightVisibility(bottom, [0, 1, 0])).toBe(0);
  });

  it('fades a landing light off its axis and keeps its lit lens from the side', () => {
    const landing = resolveAircraftLight({ id: 'x', kind: 'landing', position: [2, 1, 1] });
    const ahead = aircraftLightVisibility(landing, landing.direction);
    const off = aircraftLightVisibility(landing, bearing(8));
    const side = aircraftLightVisibility(landing, bearing(60));
    expect(ahead).toBeCloseTo(1, 5);
    expect(off).toBeLessThan(ahead);
    expect(off).toBeGreaterThan(side);
    expect(side).toBeCloseTo(landing.side, 5);
    expect(aircraftLightVisibility(landing, bearing(180))).toBe(0);
  });

  it('points strobes outward on their own side', () => {
    expect(
      resolveAircraftLight({ id: 's', kind: 'strobe', position: [6, 1, 0] }).direction,
    ).toEqual([1, 0, 0]);
    expect(
      resolveAircraftLight({ id: 's', kind: 'strobe', position: [-6, 1, 0] }).direction,
    ).toEqual([-1, 0, 0]);
    expect(
      resolveAircraftLight({ id: 's', kind: 'strobe', position: [0, 2, -5] }).direction,
    ).toEqual([0, 0, -1]);
  });
});

describe('aircraft light flashes', () => {
  const strobe = resolveAircraftLight({ id: 's', kind: 'strobe', position: [6, 1, 0] }).pattern;

  it('is steady without a pattern', () => {
    expect(aircraftLightFlash(undefined, 0, 1)).toBe(1);
  });

  it('samples an instant without a previous frame', () => {
    expect(aircraftLightFlash(strobe, undefined, 0.02)).toBe(1);
    expect(aircraftLightFlash(strobe, undefined, 0.07)).toBe(0);
    // The second flash of the double flash: 0.05 + 0.1 seconds in.
    expect(aircraftLightFlash(strobe, undefined, 0.16)).toBe(1);
    expect(aircraftLightFlash(strobe, undefined, 0.5)).toBe(0);
    expect(aircraftLightFlash(strobe, undefined, 1.06)).toBe(1);
  });

  it('never skips a flash at a low frame rate', () => {
    if (!strobe) throw new Error('strobes flash');
    // 14 frames a second over ten seconds: every period must show at least one lit frame, and
    // the frames lit must not run on past the flashes.
    const dt = 1 / 14;
    let lit = 0;
    const periods = new Set<number>();
    for (let t = dt; t < 10; t += dt) {
      if (aircraftLightFlash(strobe, t - dt, t) === 1) {
        lit++;
        periods.add(Math.floor(t / strobe.period));
      }
    }
    expect(periods.size).toBeGreaterThanOrEqual(Math.floor(10 / strobe.period) - 1);
    // Each of the two flashes touches at most two frames.
    expect(lit).toBeLessThanOrEqual(Math.ceil(10 / strobe.period) * strobe.flashes * 2);
  });

  it('samples the instant after a long pause instead of lighting', () => {
    // 10.6 s is 0.1 s into a period: between the two flashes.
    expect(aircraftLightFlash(strobe, 0.2, 10.6)).toBe(0);
  });

  it('rises and falls through a sweep', () => {
    const sweep = resolveAircraftLight({
      id: 'b',
      kind: 'beacon',
      position: [0, 3, 0],
      pattern: { period: 1.5, on: 0.6, sweep: true },
    }).pattern;
    expect(aircraftLightFlash(sweep, undefined, 0.3)).toBeCloseTo(1, 5);
    const rising = aircraftLightFlash(sweep, undefined, 0.1);
    expect(rising).toBeGreaterThan(0);
    expect(rising).toBeLessThan(0.5);
    expect(aircraftLightFlash(sweep, undefined, 1)).toBe(0);
    // A frame spanning the peak shows the peak.
    expect(aircraftLightFlash(sweep, 0.2, 0.4)).toBe(1);
  });

  it('can be made steady', () => {
    expect(
      resolveAircraftLight({ id: 'b', kind: 'beacon', position: [0, 3, 0], pattern: false })
        .pattern,
    ).toBeUndefined();
  });
});

describe('automatic aircraft lights', () => {
  const parked: AircraftLightSituation = {
    engine: false,
    grounded: true,
    groundSpeed: 0,
    altitudeAGL: 0,
    gearDown: true,
    occupied: false,
    night: 0,
  };

  it('leaves a parked, shut-down aircraft dark, day and night', () => {
    for (const night of [0, 1])
      expect(Object.values(automaticAircraftLights({ ...parked, night })).some(Boolean)).toBe(
        false,
      );
  });

  it('lights the cabin and position lights at night with someone aboard', () => {
    const lights = automaticAircraftLights({ ...parked, night: 1, occupied: true });
    expect(lights.nav).toBe(true);
    expect(lights.cabin).toBe(true);
    expect(lights.beacon).toBe(false);
  });

  it('runs the beacon with the engine, and taxi lights moving on the ground', () => {
    const started = automaticAircraftLights({ ...parked, engine: true, occupied: true });
    expect(started.beacon).toBe(true);
    expect(started.nav).toBe(true);
    expect(started.taxi).toBe(false);
    expect(started.strobe).toBe(false);
    const taxiing = automaticAircraftLights({ ...parked, engine: true, groundSpeed: 6 });
    expect(taxiing.taxi).toBe(true);
    expect(taxiing.landing).toBe(false);
  });

  it('adds strobes and landing lights for the takeoff roll and the climb', () => {
    const roll = automaticAircraftLights({ ...parked, engine: true, groundSpeed: 30 });
    expect(roll.strobe).toBe(true);
    expect(roll.landing).toBe(true);
    const climb = automaticAircraftLights({
      ...parked,
      engine: true,
      grounded: false,
      groundSpeed: 70,
      altitudeAGL: 900,
      gearDown: false,
    });
    expect(climb.landing).toBe(true);
    expect(climb.taxi).toBe(false);
    const cruise = automaticAircraftLights({
      ...parked,
      engine: true,
      grounded: false,
      groundSpeed: 200,
      altitudeAGL: 9000,
      gearDown: false,
    });
    expect(cruise.landing).toBe(false);
    expect(cruise.strobe).toBe(true);
    const final = automaticAircraftLights({
      ...parked,
      engine: true,
      grounded: false,
      groundSpeed: 70,
      altitudeAGL: 120,
      gearDown: true,
    });
    expect(final.taxi).toBe(true);
  });

  it('turns everything off in a wreck', () => {
    expect(
      Object.values(
        automaticAircraftLights({
          ...parked,
          engine: true,
          night: 1,
          occupied: true,
          crashed: true,
        }),
      ).some(Boolean),
    ).toBe(false);
  });

  it('reads a group from the actuator position, then the input switch', () => {
    expect(aircraftLightGroupOn('nav', { navLights: 1 }, undefined)).toBe(true);
    expect(aircraftLightGroupOn('nav', { navLights: 0 }, { navLights: true })).toBe(false);
    expect(aircraftLightGroupOn('nav', undefined, { navLights: true })).toBe(true);
    expect(aircraftLightGroupOn('nav', undefined, undefined)).toBe(false);
  });
});

describe('aircraft light authoring', () => {
  const component = getComponent('aircraft');
  const sample = component?.meta.examples[0] as AircraftData | undefined;
  if (!component || !sample) throw new Error('Missing aircraft example');
  const valid = (spec: unknown) => component.zod.safeParse({ kind: 'test.lights', spec });
  const lights = [
    { id: 'left', kind: 'navLeft', position: [5, 1, 0] },
    { id: 'right', kind: 'navRight', position: [-5, 1, 0] },
    { id: 'beacon', kind: 'beacon', position: [0, 2, -3] },
  ];
  const actuators = {
    [AIRCRAFT_LIGHT_ACTUATORS.nav]: { seconds: 0 },
    [AIRCRAFT_LIGHT_ACTUATORS.beacon]: { seconds: 0 },
  };

  it('accepts lamps whose switch groups are declared', () => {
    const result = valid({ ...sample.spec, actuators, visual: { ...sample.spec.visual, lights } });
    expect(result.error?.issues ?? []).toEqual([]);
  });

  it('lists the groups a type uses, in panel order', () => {
    expect(
      aircraftLightGroups({
        visual: {
          lights: [
            { id: 'b', kind: 'beacon', position: [0, 1, 0] },
            { id: 'l', kind: 'navLeft', position: [1, 1, 0] },
            { id: 'f', kind: 'cockpit', position: [0, 1, 1] },
          ],
        },
      }),
    ).toEqual(['nav', 'beacon', 'cabin']);
  });

  it('rejects an undeclared switch, a repeated id and an unknown part', () => {
    const missing = valid({
      ...sample.spec,
      actuators: { navLights: { seconds: 0 } },
      visual: { ...sample.spec.visual, lights },
    });
    expect(missing.success).toBe(false);
    expect(JSON.stringify(missing.error?.issues)).toContain('beaconLights');
    const repeated = valid({
      ...sample.spec,
      actuators,
      visual: { ...sample.spec.visual, lights: [...lights, lights[0]] },
    });
    expect(JSON.stringify(repeated.error?.issues)).toContain('unique');
    const part = valid({
      ...sample.spec,
      actuators,
      visual: { ...sample.spec.visual, lights: [{ ...lights[0], part: 'nowhere' }] },
    });
    expect(JSON.stringify(part.error?.issues)).toContain('nowhere');
  });

  it('rejects flashes that do not fit their period, and a bad colour', () => {
    const crowded = valid({
      ...sample.spec,
      actuators,
      visual: {
        ...sample.spec.visual,
        lights: [{ ...lights[2], pattern: { period: 0.2, on: 0.1, flashes: 2, gap: 0.1 } }],
      },
    });
    expect(crowded.success).toBe(false);
    const colour = valid({
      ...sample.spec,
      actuators,
      visual: { ...sample.spec.visual, lights: [{ ...lights[0], color: 'red' }] },
    });
    expect(colour.success).toBe(false);
  });
});
