/** Panel-mounted avionics boxes: radios, navigators, keypads. Each is a case with its real
 * outline, keys and knobs, and a lit window from glass-screens.mjs, so its figures are painted
 * live with the rest of the cockpit's screens.
 *
 * `avionicsUnit(parent, name, kind, { at, rotation, ... })` draws one facing local -Z, `at` the
 * middle of its face on the panel. Sizes are the published case sizes of the kind it stands for
 * (light-aircraft units share the 6.25 inch rack). `stack` sets several under one another.
 * A cockpit may declare 16 screens in all; two that show the same lines share one picture.
 */
import { glassScreen } from './glass-screens.mjs';

const INCH = 0.0254,
  RACK = 6.25 * INCH;
const row = (n, from, to, y, w, h) =>
  Array.from({ length: n }, (_, i) => [from + ((to - from) * i) / Math.max(1, n - 1), y, w, h]);

/** kind -> case size, lit window [x, y, w, h] as the pilot sees it, keys and knobs, defaults. */
const UNITS = {
  // GPS navigators with a radio column.
  gns430: {
    size: [RACK, 2.66 * INCH],
    lit: [0.004, 0.006, 0.082, 0.043],
    page: 'nd',
    style: 'garmin',
    buttons: [
      ...row(5, -0.03, 0.038, -0.0262, 0.0105, 0.0055),
      ...row(6, 0, 0, 0, 0, 0).map((_, i) => [0.0545, 0.024 - i * 0.0083, 0.0095, 0.0055]),
      [-0.0505, 0.024, 0.0095, 0.0055],
      [-0.0505, 0.0145, 0.0095, 0.0055],
    ],
    knobs: [
      [-0.068, 0.021, 0.0055],
      [-0.068, 0.004, 0.0055],
      [-0.066, -0.0185, 0.0085],
      [0.069, -0.0185, 0.0085],
    ],
  },
  gns530: {
    size: [RACK, 4.6 * INCH],
    lit: [0, 0.014, 0.096, 0.074],
    page: 'nd',
    style: 'garmin',
    buttons: [
      ...row(5, -0.03, 0.038, -0.049, 0.0105, 0.0058),
      ...row(7, 0, 0, 0, 0, 0).map((_, i) => [0.0605, 0.046 - i * 0.0105, 0.0095, 0.0062]),
      ...row(5, 0, 0, 0, 0, 0).map((_, i) => [-0.0605, 0.018 - i * 0.0105, 0.0095, 0.0062]),
    ],
    knobs: [
      [-0.067, 0.046, 0.0055],
      [-0.067, 0.03, 0.0055],
      [-0.064, -0.043, 0.0095],
      [0.066, -0.043, 0.0095],
    ],
  },
  gtn650: {
    size: [RACK, 2.65 * INCH],
    lit: [0.006, 0, 0.114, 0.054],
    page: 'nd',
    style: 'garmin',
    buttons: [
      [0.071, 0.02, 0.0105, 0.007],
      [0.071, 0.007, 0.0105, 0.007],
    ],
    knobs: [
      [-0.0665, 0.021, 0.0055],
      [0.0695, -0.0195, 0.0085],
    ],
  },
  gtn750: {
    size: [RACK, 6 * INCH],
    lit: [0, 0.006, 0.114, 0.134],
    page: 'nd',
    style: 'garmin',
    buttons: [
      [0.0705, 0.05, 0.0095, 0.008],
      [0.0705, 0.034, 0.0095, 0.008],
    ],
    knobs: [
      [-0.0685, 0.064, 0.0055],
      [0.069, -0.063, 0.0085],
    ],
  },
  // Radios and indicators with lit figures.
  navcom: {
    size: [RACK, 2 * INCH],
    lit: [0, 0.0085, 0.122, 0.021],
    page: 'text',
    style: 'mono',
    lines: ['118.30 121.90  110.50 113.90'],
    buttons: [
      [-0.022, -0.0135, 0.012, 0.006],
      [0.04, -0.0135, 0.012, 0.006],
    ],
    knobs: [
      [-0.066, -0.0125, 0.0052],
      [-0.043, -0.0125, 0.0092],
      [0.0175, -0.0125, 0.0052],
      [0.062, -0.0125, 0.0092],
    ],
  },
  transponder: {
    size: [RACK, 1.65 * INCH],
    lit: [-0.012, 0.0075, 0.084, 0.018],
    page: 'text',
    style: 'mono',
    lines: ['1200  ALT  FL045'],
    buttons: row(10, -0.06, 0.045, -0.0125, 0.0082, 0.0065),
    knobs: [[0.065, 0.002, 0.0075]],
  },
  audio: {
    size: [RACK, 1.3 * INCH],
    buttons: [
      ...row(9, -0.041, 0.046, 0.0065, 0.0082, 0.0062),
      ...row(9, -0.041, 0.046, -0.0065, 0.0082, 0.0062),
    ],
    knobs: [
      [-0.0645, 0, 0.0068],
      [0.0665, 0, 0.0068],
    ],
  },
  autopilot: {
    size: [RACK, 1.6 * INCH],
    lit: [-0.008, 0.0072, 0.098, 0.016],
    page: 'text',
    style: 'mono',
    lines: ['4500FT'],
    buttons: row(8, -0.062, 0.042, -0.0118, 0.0098, 0.0065),
    knobs: [[0.0655, 0, 0.0082]],
  },
  adf: {
    size: [RACK, 1.35 * INCH],
    lit: [-0.022, 0.003, 0.074, 0.017],
    page: 'text',
    style: 'mono',
    lines: ['ADF 362  STBY 245'],
    buttons: row(5, -0.055, 0.012, -0.0112, 0.0085, 0.0048),
    knobs: [
      [0.034, 0, 0.0058],
      [0.0615, 0, 0.0088],
    ],
  },
  // A flight management keypad: 5.75 inch wide pedestal unit.
  cdu: {
    size: [0.146, 0.229],
    lit: [0, 0.0565, 0.094, 0.074],
    page: 'text',
    style: 'boeing',
    buttons: [
      ...[-1, 1].flatMap((s) =>
        row(6, 0, 0, 0, 0, 0).map((_, i) => [s * 0.0605, 0.082 - i * 0.0112, 0.0105, 0.0056]),
      ),
      ...row(6, -0.052, 0.036, 0.0035, 0.0142, 0.0085),
      ...row(6, -0.052, 0.036, -0.0085, 0.0142, 0.0085),
      ...row(4, 0, 0, 0, 0, 0).flatMap((_, r) =>
        row(3, -0.054, -0.029, -0.0265 - r * 0.0165, 0.0092, 0.0092),
      ),
      ...row(6, 0, 0, 0, 0, 0).flatMap((_, r) =>
        row(5, -0.011, 0.053, -0.0235 - r * 0.0142, 0.0108, 0.0092),
      ),
    ],
    knobs: [],
  },
  // A dedicated radio or systems panel of the pedestal's 5.75 inch rail with its own figures.
  tuner: {
    size: [0.146, 0.076],
    lit: [0, 0.0215, 0.108, 0.018],
    page: 'text',
    style: 'boeing',
    lines: ['118.30     121.50'],
    buttons: row(6, -0.05, 0.05, -0.004, 0.0125, 0.0085),
    knobs: [
      [-0.032, -0.0235, 0.0098],
      [0.032, -0.0235, 0.0098],
    ],
  },
};

/** Case size [width, height] of a kind, metres. */
export const avionicsSize = (kind) => [...UNITS[kind].size];

/** Draw one unit; returns its node. `lines`, `page`, `style`, `engine`, `colour` and `keyColour`
 * replace the kind's own; `size` rescales the whole face to another case. */
export function avionicsUnit(
  parent,
  name,
  kind,
  { at, rotation, size, depth = 0.009, colour = '#1a1d1f', keyColour = '#43494d', ...given },
) {
  const unit = UNITS[kind];
  if (!unit) throw Error(`Unknown avionics unit: ${kind}`);
  const kx = size ? size[0] / unit.size[0] : 1,
    ky = size ? size[1] / unit.size[1] : 1,
    k = Math.min(kx, ky),
    [w, h] = [unit.size[0] * kx, unit.size[1] * ky];
  // A unit with no window is a plate with keys: a screen of no page.
  const [lx, ly, lw, lh] = unit.lit ?? [0, 0, 0, 0],
    around = {
      left: w / 2 + (lx - lw / 2) * kx,
      right: w / 2 - (lx + lw / 2) * kx,
      top: h / 2 - (ly + lh / 2) * ky,
      bottom: h / 2 + (ly - lh / 2) * ky,
    };
  return glassScreen(parent, name, {
    at,
    rotation,
    centre: [lx * kx, ly * ky],
    size: [lw * kx, lh * ky],
    page: given.page ?? unit.page,
    style: given.style ?? unit.style,
    engine: given.engine,
    title: given.title,
    lines: given.lines ?? unit.lines,
    bezel: {
      around,
      depth,
      colour,
      keyColour,
      buttons: unit.buttons.map(([x, y, bw, bh]) => [
        (x - lx) * kx,
        (y - ly) * ky,
        bw * kx,
        bh * ky,
      ]),
      knobs: unit.knobs.map(([x, y, r]) => [(x - lx) * kx, (y - ly) * ky, r * k]),
    },
  });
}

/** Units set one under another from `top` down, `gap` apart: a light aircraft's radio stack.
 * `units` are kinds or [kind, options]; `at` is the middle of the stack's top edge. Returns the
 * stack's height. */
export function avionicsStack(parent, prefix, units, { at, rotation, gap = 0.0015, ...common }) {
  let y = 0;
  for (const [i, entry] of units.entries()) {
    const [kind, options = {}] = Array.isArray(entry) ? entry : [entry],
      height = (options.size ?? UNITS[kind].size)[1];
    avionicsUnit(parent, `${prefix}-${i + 1}-${kind}`, kind, {
      ...common,
      ...options,
      at: [at[0], at[1] + y - height / 2, at[2]],
      rotation,
    });
    y -= height + gap;
  }
  return -y - gap;
}
