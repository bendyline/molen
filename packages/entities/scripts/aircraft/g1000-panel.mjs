/** Garmin glass for light aircraft: the physical display units and the pages they show.
 *
 * Coordinates are in the caller's panel frame, facing local -Z (the pilot's right is -X). Use a
 * parent transform for an inclined panel. The pictures are painted live by the client; see
 * glass-screens.mjs. `g1000Sources` declares the flight signals the standby instruments beside
 * the screens read.
 *
 * GDU 104x unit: 11.8 x 7.7 inches with a 10.4-inch display (Garmin G1000 installation data).
 * The Cirrus Perspective unit carries a 12-inch display with its keys down one side only.
 */
import { glassScreen } from './glass-screens.mjs';

/** Lit area and case of each unit, metres. */
export const G1000_UNITS = {
  g1000: { lit: [0.211328, 0.158496], case: [0.29972, 0.19558] },
  perspective: { lit: [0.24384, 0.18288], case: [0.326, 0.222] },
};

/** Signal sources and conversions for the instruments round the screens. Fills `derived`. */
export function g1000Sources(derived, maxRpm) {
  Object.assign(derived, {
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    propRpm: { op: 'multiply', args: ['propNormalized', maxRpm] },
    northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', Math.PI * 2] },
    degreesTrue: { op: 'multiply', args: ['trueHeading', 180 / Math.PI] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
  });
  return {
    trueAirspeed: { component: 'aircraftState', path: ['airspeed'] },
    altitude: { component: 'transform', path: ['pos', 1] },
    roll: { component: 'aircraftState', path: ['roll'] },
    pitch: { component: 'aircraftState', path: ['pitch'] },
    yaw: { component: 'aircraftState', path: ['yaw'] },
    propNormalized: { component: 'aircraftState', path: ['engines', 'engine-1', 'rpm'] },
    verticalSpeed: { component: 'aircraftState', path: ['verticalSpeed'] },
    pitchInput: { component: 'aircraftInput', path: ['pitch'] },
    rollInput: { component: 'aircraftInput', path: ['roll'] },
    yawInput: { component: 'aircraftInput', path: ['yaw'] },
    power: { component: 'aircraftInput', path: ['power'] },
    elevator: { component: 'aircraftState', path: ['elevator'] },
  };
}

// Controls round a GDU 104x, metres from the display's centre as the pilot sees them (x right):
// volume and frequency knobs, heading and altitude on the left, course, range joystick and the
// flight management knob on the right, with their key groups.
const G1000_KNOBS = [
    ...[-1, 1].flatMap((side) => [
      [side * 0.1295, 0.074, 0.0055],
      [side * 0.1295, 0.045, 0.0095],
      [side * 0.1295, -0.074, 0.0105],
    ]),
    [-0.1295, 0.013, 0.0085],
    [0.1295, 0.013, 0.0095],
    [0.1295, -0.014, 0.0062],
  ],
  G1000_BUTTONS = [
    ...Array.from({ length: 12 }, (_, i) => [(i - 5.5) * 0.0172, -0.0885, 0.0125, 0.0058]),
    [-0.123, 0.0595, 0.009, 0.0045],
    [0.123, 0.0595, 0.009, 0.0045],
    // Autopilot keys on the left unit's lower left; menu keys on the right.
    ...[-1, 1].flatMap((side) =>
      Array.from({ length: 6 }, (_, i) => [
        side * (0.1295 + (i % 2 ? 0.0066 : -0.0066)),
        -0.0285 - Math.floor(i / 2) * 0.0096,
        0.0108,
        0.0062,
      ]),
    ),
  ];
const PERSPECTIVE_KNOBS = (side) => [
    [side * 0.144, 0.084, 0.0062],
    [side * 0.144, 0.052, 0.0095],
    [side * 0.144, 0.012, 0.0095],
    [side * 0.144, -0.082, 0.0105],
  ],
  PERSPECTIVE_BUTTONS = (side) => [
    ...Array.from({ length: 12 }, (_, i) => [(i - 5.5) * 0.0196, -0.1025, 0.0135, 0.0062]),
    ...Array.from({ length: 6 }, (_, i) => [
      side * (0.144 + (i % 2 ? 0.0066 : -0.0066)),
      -0.0225 - Math.floor(i / 2) * 0.0105,
      0.0108,
      0.0066,
    ]),
  ];

/** The primary and multifunction units at `pfd` and `mfd`, [x, y] in the panel frame. */
export function g1000Screens(
  cabin,
  prefix,
  { pfd, mfd, z, unit = 'g1000', engine = 'piston', copilot },
) {
  const { lit, case: shell } = G1000_UNITS[unit],
    border = [(shell[0] - lit[0]) / 2, (shell[1] - lit[1]) / 2];
  for (const [name, at, page, side] of [
    ['PFD', pfd, 'pfd', -1],
    ['MFD', mfd, 'mfd', 1],
    ['PFD-2', copilot, 'pfd', 1],
  ])
    if (at)
      glassScreen(cabin, `${prefix}-${name}`, {
        at: [at[0], at[1], z],
        size: lit,
        page,
        style: 'garmin',
        engine,
        bezel: {
          width: border,
          depth: 0.014,
          colour: '#1b1e20',
          keyColour: '#34393d',
          knobs: unit === 'g1000' ? G1000_KNOBS : PERSPECTIVE_KNOBS(-side),
          buttons: unit === 'g1000' ? G1000_BUTTONS : PERSPECTIVE_BUTTONS(-side),
        },
      });
}
