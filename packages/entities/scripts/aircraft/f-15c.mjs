/** F-15C MSIP, clean airframe, 1992 F100-PW-220 configuration.
 * Main-axle datum, +Z forward, +X pilot left. Separate measured SAC and MSIP panels.
 */

import { cockpitBulkhead } from './cockpit-fit.mjs';
import {
  bar,
  contour,
  lathe,
  loftUp,
  partPalette,
  place,
  roundedBox,
  stickGeometry,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { consolePanels, controlPanel, hood } from './console-panels.mjs';
import { glassScreen } from './glass-screens.mjs';
import { hudSpec } from './hud-combiner.mjs';
import { fuelSignals, instrumentGeometry, POUNDS } from './instrument-geometry.mjs';
import {
  beveledBox,
  cleanGeometry,
  detailKit,
  group,
  loft,
  mat,
  outline,
  quad,
  sheet,
  T,
  wing,
} from './mesh-kit.mjs';
import { petalNozzle } from './petal-nozzle.mjs';
import { ruledSkin } from './ruled-skin.mjs';
import {
  between,
  CONSOLE,
  fighterCell,
  GULL,
  rivets,
  sillLug,
  throttleSlots,
  wallPanel,
  warningScope,
} from './us-fighter-kit.mjs';

/** Eagle rudder pedal, drawn at its pad center: a broad plate under a raised rubber pad, a toe
 * lip curled over its top and twin arms running forward to the pedal bar. The top leans
 * forward. */
function eaglePedal(kit) {
  const P = partPalette(),
    lean = 0.24;
  const parts = [
    [P.steel, roundedBox([0.104, 0.142, 0.012], 0.01, 1)],
    [P.tread, place(roundedBox([0.084, 0.096, 0.004], 0.008, 1), [0, -0.008, -0.007])],
    [
      P.steel,
      tube(
        [
          [-0.05, 0.068, -0.004],
          [-0.04, 0.078, -0.022],
          [0.04, 0.078, -0.022],
          [0.05, 0.068, -0.004],
        ],
        0.0045,
        8,
      ),
    ],
    [P.steel, place(new T.BoxGeometry(0.1, 0.01, 0.03), [0, -0.072, -0.012])],
  ];
  for (const x of [-0.035, 0.035])
    parts.push([
      P.alloy,
      tube(
        [
          [x, -0.04, 0.008],
          [x, -0.11, 0.04],
          [x, -0.16, 0.06],
        ],
        0.0065,
        10,
      ),
    ]);
  parts.push([P.alloy, bar([-0.05, -0.16, 0.06], [0.05, -0.16, 0.06], 0.009, 12)]);
  for (const [material, geometry] of parts)
    kit.add(place(geometry, [0, 0, 0], [lean, 0, 0]), material);
}
/** Eagle throttle grip on its arm: a squared block flared outboard, a finger lift on its
 * forward face. The outboard (left engine) grip carries the speed brake, mic and
 * countermeasures switches; the inboard one the radar and weapon switches. */
function eagleThrottle(kit, outboard) {
  const P = partPalette(),
    s = outboard ? 1 : -1;
  kit.add(place(roundedBox([0.014, 0.08, 0.026], 0.003, 1), [0, 0.04, 0]), P.alloy);
  kit.add(
    loftUp([
      { y: 0.07, points: contour(0, 0, 0.02, 0.03, 16, 3.2) },
      { y: 0.1, points: contour(s * 0.004, -0.006, 0.027, 0.042, 16, 3.4) },
      { y: 0.145, points: contour(s * 0.006, -0.012, 0.029, 0.048, 16, 3.4) },
      { y: 0.168, points: contour(s * 0.005, -0.018, 0.025, 0.042, 16, 3) },
      { y: 0.176, points: contour(s * 0.004, -0.018, 0.016, 0.03, 16, 2.6) },
    ]),
    P.grip,
  );
  kit.add(
    tube(
      [
        [0, 0.085, 0.026],
        [0, 0.083, 0.046],
        [0, 0.112, 0.05],
      ],
      0.0045,
      8,
    ),
    P.alloy,
  );
  for (const [x, y, z] of [
    [0.033, 0.15, -0.02],
    [0.034, 0.125, -0.045],
    [0.012, 0.176, -0.036],
  ])
    kit.add(place(roundedBox([0.009, 0.011, 0.009], 0.002), [s * x, y, z]), P.black);
  if (!outboard)
    kit.add(
      place(new T.CylinderGeometry(0.0055, 0.0055, 0.007, 10), [-0.018, 0.176, -0.004]),
      P.black,
    );
}
export const f15Frame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.62,
  cy: 2.3,
  ry: 0.65,
  cabinZ: 6.77,
  cabinWidth: 0.88,
  eye: [0, 3.42, 6.77],
  panelZ: 7.64,
  floor: 1.98,
});
// The tables below are in a body datum. The finished airframe sits this far forward of the gear:
// the matched photograph and the drawing both place the nose 6.4 m ahead of the nose gear.
const NOSE_Z = 11.6,
  BODY_SHIFT = 0.22;
// Piecewise-linear lookup in a table sorted by descending z.
const lookup = (rows, z) => {
  if (z >= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++)
    if (z >= rows[i][0]) {
      const [z0, v0] = rows[i - 1],
        [z1, v1] = rows[i];
      return v1 + ((v0 - v1) * (z - z1)) / (z0 - z1);
    }
  return rows.at(-1)[1];
};
/** SAC 1992 clean three-view, traced at 46.98 px/m along the body and 51.1 px/m up from the static
 * ground line (the drawing's vertical scale, calibrated by its own 12.00 ft canopy bar), then
 * corrected against a calibrated taxi photograph. The drawing is schematic at the radome, so depth
 * there follows the photograph. Each row: distance aft of the tip, half-breadth, keel, crown. Crown
 * slope only ever falls going aft and the tip is rounded: the radome is a full convex ogive, and a
 * single concave station reads as a needle. */
const forebody = [
  [0, 0.006, 1.933, 1.947],
  [0.02, 0.03, 1.912, 1.972],
  [0.06, 0.052, 1.894, 1.998],
  [0.12, 0.074, 1.876, 2.028],
  [0.2, 0.1, 1.856, 2.064],
  [0.36, 0.15, 1.818, 2.134],
  [0.52, 0.205, 1.78, 2.204],
  [0.7, 0.265, 1.734, 2.278],
  [1.04, 0.365, 1.665, 2.405],
  [1.38, 0.45, 1.61, 2.52],
  [1.72, 0.515, 1.575, 2.615],
  [2.06, 0.56, 1.56, 2.7],
  [2.41, 0.595, 1.555, 2.775],
  [2.75, 0.63, 1.55, 2.85],
  [3.15, 0.66, 1.555, 2.935],
].map(([d, w, b, t]) => [Number((NOSE_Z - d).toFixed(3)), w, b, t]);
/** Canopy stations: z, half-width at the rail, rail height, crown. The 12.00 ft crown sits over
 * the seat; the long aft taper runs into the dorsal spine rather than ending as a bubble. */
const canopy = [
  [8.4, 0.01, 2.945, 2.955],
  [8.17, 0.2, 2.935, 3.1],
  [7.91, 0.396, 2.935, 3.26],
  [7.55, 0.44, 2.95, 3.44],
  [7.32, 0.462, 2.96, 3.52],
  [7.2, 0.47, 2.975, 3.56],
  [6.84, 0.505, 3, 3.625],
  [6.49, 0.52, 3.02, 3.65],
  [6.14, 0.52, 3.05, 3.6576],
  [5.78, 0.52, 3.08, 3.64],
  [5.43, 0.52, 3.11, 3.605],
  [5.07, 0.5, 3.15, 3.555],
  [4.72, 0.45, 3.18, 3.49],
  [4.37, 0.33, 3.225, 3.42],
  [4.15, 0.16, 3.25, 3.34],
  [4.02, 0.01, 3.265, 3.275],
];
const breadth = [
  [8.45, 0.66],
  [7.91, 0.68],
  [5.43, 0.69],
  [5.07, 0.7],
  [4.02, 0.7],
];
const keel = [
  [8.45, 1.555],
  [7.91, 1.55],
  [4.72, 1.55],
  [4.37, 1.57],
  [4.02, 1.6],
];
// Dorsal spine aft of the canopy: z, half-breadth, keel, crown.
const aftbody = [
  [3.75, 0.66, 1.62, 3.26],
  [3.41, 0.64, 1.64, 3.22],
  [2.72, 0.62, 1.64, 3.12],
  [2.04, 0.6, 1.64, 3.02],
  [1.36, 0.58, 1.64, 2.93],
  [0, 0.55, 1.62, 2.86],
  [-2, 0.5, 1.65, 2.84],
  [-3.5, 0.42, 1.7, 2.84],
  [-4.6, 0.24, 1.8, 2.72],
  // The body ends in the notch between the nozzles, not in a spike behind them.
  [-5.2, 0.06, 1.95, 2.55],
];
const SHOULDER = 0.58;
const station = (z, w, b, sw, sy, f) => ({ z, w, b, sw, sy, m: b + f * (sy - b) });
const cockpitStation = ([z, sw, sy]) =>
  station(z, lookup(breadth, z), lookup(keel, z), sw, sy, SHOULDER);
const stations = [
  ...forebody.map(([z, w, b, t], i) =>
    station(z, w, b, 0, t, 0.5 + (0.05 * i) / (forebody.length - 1)),
  ),
  ...canopy.map(cockpitStation),
  ...aftbody.map(([z, w, b, t]) => station(z, w, b, 0, t, SHOULDER)),
];
const RING = 40,
  CAP = 3,
  QUARTER = RING / 4;
// Each ring is a flat cap to the canopy rail, a shoulder to maximum breadth, then a full lower
// lobe. With no rail the cap collapses and the shoulder is the plain upper half of the section.
const ringPoint = (s, k) => {
  if (k <= CAP) return [(s.sw * k) / CAP, s.sy];
  if (k <= QUARTER) {
    const a = ((k - CAP) / (QUARTER - CAP)) * (Math.PI / 2);
    return [s.sw + (s.w - s.sw) * Math.sin(a), s.m + (s.sy - s.m) * Math.cos(a)];
  }
  const a = ((k - QUARTER) / QUARTER) * (Math.PI / 2);
  return [
    s.w * Math.pow(Math.max(0, Math.cos(a)), 0.85),
    s.m - (s.m - s.b) * Math.pow(Math.sin(a), 0.9),
  ];
};
const ring3d = (s) =>
  Array.from({ length: RING }, (_, i) => {
    const k = i <= RING / 2 ? i : RING - i,
      [x, y] = ringPoint(s, k);
    return [i <= RING / 2 ? x : -x, y, s.z];
  });
const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-7;
const distinct = (points) =>
  points.filter((p, i) => !same(p, points[(i + points.length - 1) % points.length]));
/** Inlet and flank plan, one side: fixed cowl edge, then the flare out to the wing root. */
const inboard = [
  [6, 0.8],
  [4.25, 0.8],
  [3.5, 0.74],
  [0, 0.62],
  [-2, 0.6],
  [-3.64, 0.75],
  [-4.3, 1],
  [-4.9, 1.25],
  [-5.6, 1.52],
  [-6.4, 1.63],
  [-7.75, 1.72],
];
const outboard = [
  [5.9, 1.4],
  [5.43, 1.41],
  [5.07, 1.44],
  [4.72, 1.51],
  [4.37, 1.55],
  [4.02, 1.63],
  [3.67, 1.776],
  [3.31, 1.84],
  [2.96, 1.906],
  [2.6, 1.945],
  [2.24, 1.99],
  [0, 2.04],
  [-2, 2.06],
  [-3.64, 2.08],
  [-4.9, 2.08],
  [-5.2, 2],
  [-5.6, 1.93],
  [-6.4, 1.85],
  [-7.75, 1.76],
];
const deck = [
  [6, 2.7],
  [4.25, 2.7],
  [3.7, 2.74],
  [2, 2.76],
  [0, 2.78],
  [-3.64, 2.76],
  [-4.9, 2.74],
  [-5.6, 2.66],
  [-6.4, 2.52],
  [-7.75, 2.13],
];
const belly = [
  [6, 1.64],
  [4.25, 1.64],
  [3.7, 1.52],
  [2.2, 1.42],
  [0, 1.36],
  [-2, 1.31],
  [-3.64, 1.33],
  [-4.3, 1.55],
  [-4.9, 1.82],
  [-5.6, 1.92],
  [-6.4, 2],
  [-7.75, 2.09],
];
// Unit section of the flank, inboard edge first; the tail booms are the same skin tapered out.
// Nearly square around the inlet, then a long curved fairing from the wing root down to the keel.
const FLANK_INLET = [
  [0.1, 1],
  [0.4, 1],
  [0.7, 1],
  [0.9, 0.985],
  [0.975, 0.93],
  [1, 0.84],
  [1, 0.55],
  [0.995, 0.38],
  [0.95, 0.22],
  [0.84, 0.09],
  [0.66, 0.01],
  [0.4, 0],
  [0.22, 0.03],
  [0.08, 0.12],
  [0.015, 0.28],
  [0, 0.55],
  [0, 0.84],
  [0.03, 0.97],
];
const FLANK_BODY = [
  [0.1, 1],
  [0.4, 1],
  [0.7, 1],
  [0.9, 0.985],
  [0.975, 0.93],
  [1, 0.84],
  [1, 0.68],
  [0.97, 0.53],
  [0.89, 0.38],
  [0.76, 0.23],
  [0.6, 0.1],
  [0.42, 0.015],
  [0.24, 0],
  [0.09, 0.04],
  [0.015, 0.16],
  [0, 0.45],
  [0, 0.8],
  [0.03, 0.97],
];
// The cowl edge rakes 1.65 m aft from the upper corner to the lower lip, so the nose gear sits
// ahead of the lip and the forebody shows below the diagonal.
const lipZ = (y) => 4.25 + (y - 1.62) * 1.528;
// On the ground the cowl rests drooped about 8 degrees from a hinge near the wing: the upper edge
// falls to the apex while the lower lip stays put, which gives the inlet its chevron in side view.
const COWL_HINGE = 3.2,
  COWL_DROOP = 0.137;
const cowl = (y, z) =>
  y - Math.max(0, z - COWL_HINGE) * COWL_DROOP * Math.max(0, Math.min(1, (y - 1.64) / 1.06));
const flankRing = (zs, side) => {
  const b = lookup(belly, zs),
    t = lookup(deck, zs);
  const blend = Math.max(0, Math.min(1, 4.4 - zs));
  return FLANK_INLET.map((p, k) => {
    const fx = p[0] + (FLANK_BODY[k][0] - p[0]) * blend,
      fy = p[1] + (FLANK_BODY[k][1] - p[1]) * blend,
      y = b + fy * (t - b),
      z = Math.min(zs, lipZ(y)),
      i = lookup(inboard, z),
      o = lookup(outboard, z);
    return [side * (i + fx * (o - i)), cowl(y, z), z];
  });
};
const FLANK_STATIONS = [
  5.9, 5.43, 5.07, 4.72, 4.37, 4.02, 3.67, 3.31, 2.96, 2.6, 2.24, 1, -1, -2.5, -3.64, -4.3, -4.9,
  -5.6, -6.4, -7.1, -7.75,
];
// Half-breadth of the cockpit shoulder at a height, so skin lines stay on the surface.
const shoulderX = (z, y) => {
  const s = cockpitStation([
    z,
    lookup(
      canopy.map(([q, w]) => [q, w]),
      z,
    ),
    lookup(
      canopy.map(([q, , h]) => [q, h]),
      z,
    ),
  ]);
  return s.sw + (s.w - s.sw) * Math.sqrt(Math.max(0, 1 - ((y - s.m) / (s.sy - s.m)) ** 2));
};
// Half-breadth of the forebody at any height: the shoulder above its greatest breadth, the lower
// lobe below it.
const forebodyX = (z, y) => {
  const s = cockpitStation([
    z,
    0,
    lookup(
      canopy.map(([q, , h]) => [q, h]),
      z,
    ),
  ]);
  if (y >= s.m) return shoulderX(z, y);
  const sine = Math.pow(Math.min(1, (s.m - y) / (s.m - s.b)), 1 / 0.9);
  return s.w * Math.pow(Math.sqrt(1 - sine * sine), 0.85);
};
export function buildF15C(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('F15-gray', '#929ca5', { side: T.DoubleSide }),
    upper = mat('F15-upper', '#737f8a', { side: T.DoubleSide }),
    dark = mat('F15-seals', '#24292d'),
    metal = mat('F15-alloy', '#b1b8bb', { metalness: 0.74 }),
    nozzle = mat('F15-nozzle', '#7a7870', { metalness: 0.5, side: T.DoubleSide }),
    lining = mat('F15-exhaust-lining', '#272726', { side: T.DoubleSide }),
    nose = mat('F15-radome', '#858e95', { side: T.DoubleSide }),
    glass = mat('F15-glazing', '#6d878f', {
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'F15-airframe'),
    bindings = [],
    nozzleBindings = [],
    nozzles = [];
  const rings = stations.map(ring3d),
    index = (z) => stations.findIndex((q) => q.z === z),
    radome = index(9.19),
    open = [index(7.91), index(4.72)],
    outer = (i) => distinct(rings[i].filter((_, j) => j >= CAP && j <= RING - CAP));
  // Cockpit aperture between the windscreen deck and the bulkhead behind the seat.
  const aperture = (i, j) => i >= open[0] && i < open[1] && (j < CAP || j >= RING - CAP);
  ruledSkin(d, rings, (i, j) => (aperture(i, j) ? null : i < radome ? nose : paint));
  sheet(d, distinct(rings[0]), nose, [0, 0, 1]);
  sheet(d, distinct(rings.at(-1)), paint, [0, 0, -1]);
  for (const z of [9.19, 8.45, 3.41, 0, -3.5])
    outline(
      d,
      outer(index(z)).map(([x, y, q]) => [x * 1.003, y, q]),
      0.003,
      dark,
    );
  // Anti-glare deck ahead of the instrument panel, under the windscreen.
  sheet(
    d,
    [
      ...canopy.slice(0, 3).map(([z, w, y]) => [w, y + 0.006, z]),
      ...canopy
        .slice(0, 3)
        .reverse()
        .map(([z, w, y]) => [-w, y + 0.006, z]),
    ],
    dark,
    [0, 1, 0],
  );
  // One-piece canopy on a fixed windscreen; no fuselage roof inside its aperture.
  const cr = canopy.map(([z, w, b, t]) => ({
    z,
    points: Array.from({ length: 17 }, (_, j) => [
      Math.cos((j * Math.PI) / 16) * w,
      b + Math.sin((j * Math.PI) / 16) * (t - b),
    ]),
  }));
  loft(d, cr, glass, { caps: false, skip: (_, j) => j === 16 });
  const arch = canopy.findIndex(([z]) => z === 7.32);
  for (const i of [0, arch, cr.length - 1])
    outline(
      d,
      cr[i].points.map((q) => [...q, cr[i].z]),
      i === arch ? 0.03 : 0.018,
      paint,
      false,
    );
  for (const side of [0, 16])
    outline(
      d,
      cr.map((r) => [...r.points[side], r.z]),
      0.024,
      paint,
      false,
    );
  // The windscreen is one piece: photographs show no frame forward of the arch.
  for (let j = 0; j < 17; j++) {
    const p = cr[arch].points[j];
    d.add(new T.SphereGeometry(0.004, 5, 3), metal, [p[0], p[1] + 0.02, cr[arch].z]);
  }
  const oval = (r, z, cy = 2.18) => ({
    z,
    points: Array.from({ length: 24 }, (_, i) => [
      Math.sin((i * Math.PI) / 12) * r,
      cy + Math.cos((i * Math.PI) / 12) * r,
    ]),
  });
  for (const side of [-1, 1]) {
    const flank = FLANK_STATIONS.map((z) => flankRing(z, side)),
      lip = flankRing(99, side);
    ruledSkin(d, flank, paint);
    // Rectangular ramp inlet: a dark duct behind a raked cowl, separate from the round engine.
    const cx = side * 1.14,
      back = lip.map(([x, y]) => [cx + (x - cx) * 0.8, 2.16 + (y - 2.16) * 0.8, 3.3]);
    for (let j = 0; j < lip.length; j++) {
      const k = (j + 1) % lip.length;
      quad(d, lip[j], lip[k], back[k], back[j], dark, [cx - lip[j][0], 2.16 - lip[j][1], 0]);
    }
    sheet(d, back, dark, [0, 0, 1]);
    outline(d, lip, 0.022, paint);
    quad(
      d,
      [side * 0.86, cowl(2.685, 5.8), 5.8],
      [side * 1.38, cowl(2.685, 5.8), 5.8],
      [side * 1.3, cowl(2.5, 4.2), 4.2],
      [side * 0.92, cowl(2.5, 4.2), 4.2],
      upper,
      [0, -1, 0],
    );
    // Diverter gap between the forebody and the inner cowl wall, closed by the splitter deck.
    sheet(
      d,
      [
        [side * 0.76, cowl(2.7, 5.8), 5.8],
        [side * 0.76, 1.9, 4.7],
        [side * 0.76, 1.75, 3.4],
        [side * 0.76, 2.7, 3.4],
      ],
      dark,
      [side, 0, 0],
    );
    // Raked back wall of the diverter gap, 0.3 m behind the cowl's leading edge, from just
    // inside the forebody's skin to the cowl's inboard wall and round its lower corner. The gap
    // was open top to bottom from the lip to the splitter deck 1.5 m aft: a slot of sky between
    // forebody and intake from above and below. Built in both windings, as it shows both ways.
    const gapWall = [12, 13, 14, 15, 16, 17].map((k) => {
      const zs = lipZ(1.64 + FLANK_INLET[k][1] * 1.06) - 0.3,
        [x, y] = flankRing(zs, side)[k];
      return [
        [side * (forebodyX(zs, y) - 0.015), y, zs],
        [x - side * 0.005, y, zs],
      ];
    });
    for (let k = 0; k < gapWall.length - 1; k++)
      for (const normal of [
        [0, 1, 1.5],
        [0, -1, -1.5],
      ])
        quad(d, gapWall[k][0], gapWall[k][1], gapWall[k + 1][1], gapWall[k + 1][0], dark, normal);
    quad(
      d,
      [side * shoulderX(4.4, 2.76), 2.76, 4.4],
      [side * 0.86, cowl(2.704, 4.4), 4.4],
      [side * 0.8, 2.742, 3.6],
      [side * 0.62, 2.8, 3.6],
      paint,
      [0, 1, 0],
    );
    // Closed deck and tunnel roof between the dorsal spine and the flank, aft to the engines.
    quad(
      d,
      [side * 0.3, 2.82, 3.6],
      [side * 0.86, 2.742, 3.6],
      [side * 0.7, 2.778, -1.2],
      [side * 0.3, 2.82, -1.2],
      paint,
      [0, 1, 0],
    );
    quad(
      d,
      [side * 0.4, 1.66, 4.1],
      [side * 0.86, 1.66, 4.1],
      [side * 0.7, 1.62, -1.2],
      [side * 0.4, 1.62, -1.2],
      paint,
      [0, -1, 0],
    );
    // Round engines sit close together between the booms, with a notch between the nozzles.
    const ng = group(root, `F15-engine-${side}`, [side * 0.7, 0, 0]),
      nd = detailKit(ng, ng.name);
    loft(nd, [oval(0.62, -1), oval(0.62, -3.6), oval(0.61, -5), oval(0.6, -5.4)], paint, {
      caps: false,
    });
    loft(nd, [oval(0.6, -5.4), oval(0.62, -5.75)], nozzle, { caps: false });
    // Sixteen flat petals (double-sided) hinged where the shroud ends, each ending in a shallow
    // point so the exit rim reads serrated, with the exposed actuator rods of the featherless
    // Eagle exhaust riding on them. They close toward military power and open at idle and in
    // reheat (petal-nozzle.mjs): open, nearly as wide as the shroud, as a parked Eagle stands;
    // closed, the exit narrows to about 0.84 m across.
    const ring = petalNozzle(ng, {
      name: `F15-nozzle-${side > 0 ? 1 : 2}`,
      engine: side > 0 ? 'engine-1' : 'engine-2',
      hinge: [0, 2.18, -5.75],
      exit: [0, 2.18, -6.57],
      hingeRadius: 0.61,
      openRadius: 0.57,
      closedRadius: 0.42,
      petals: 16,
      material: nozzle,
      overlap: 1.03,
      point: 0.08,
      rods: [
        { from: 0, to: 1.04, lift: 0.002, radius: 0.01 },
        { from: 0.04, to: 0.6, lift: 0.01, radius: 0.018 },
      ],
    });
    // Exterior only: the renderer computes the nozzle signal, which model.signals cannot read.
    nozzleBindings.push(...ring.bindings);
    nozzles.push(ring);
    // Sooted liner narrowing to just inside the closed exit, so the petals never cut it, and the
    // end plate the turbine sits on.
    nd.add(
      new T.CylinderGeometry(0.45, 0.4, 0.66, 32, 1, true).rotateX(Math.PI / 2),
      lining,
      [0, 2.18, -6.17],
    );
    nd.add(new T.CircleGeometry(0.45, 32).rotateY(Math.PI), dark, [0, 2.18, -5.84]);
    // The liner's mouth is closed onto the end of the shroud, inside the petal hinges. Liner and
    // end plate used to hang in the middle of the nozzle with an open ring 0.16 m wide around
    // them, through which the inside of the engine bay showed.
    loft(nd, [oval(0.62, -5.75), oval(0.45, -5.84)], lining, { caps: false });
    nd.finish();
    // Fixed cropped-delta wing, with actual separate inboard flap and outboard aileron. The
    // aileron stops short of the raked tip, which stays fixed.
    const ws = [
      [1.8, 2.66, 2.39, -3.64, 0.16],
      [2.2, 2.643, 1.99, -3.64, 0.15],
      [4.04, 2.564, 0.15, -3.64, 0.09],
      [5.66, 2.494, -1.47, -3.99, 0.045],
      [5.68, 2.493, -1.49, -4, 0.045],
      [6.1, 2.475, -1.91, -3.64, 0.032],
      [6.35, 2.465, -2.16, -3.3, 0.024],
      [6.5, 2.458, -2.4, -3, 0.016],
      [6.524244, 2.457, -2.7, -2.85, 0.01],
    ];
    const hinge = (q, j) => q[3] + (j <= 3 ? Math.min(0.85, (q[2] - q[3]) * 0.4) : 0);
    wing(
      d,
      ws.map(([x, y, le, , h], j) => [side * x, y, le, hinge(ws[j], j), h]),
      upper,
    );
    for (let j = 0; j < 3; j++) {
      const a = ws[j],
        b = ws[j + 1],
        px = (side * (a[0] + b[0])) / 2,
        py = (a[1] + b[1]) / 2,
        pz = (hinge(a, j) + hinge(b, j + 1)) / 2;
      const g = group(root, `F15-${j < 2 ? 'flap' : 'aileron'}-${side}-${j}`, [px, py, pz]),
        wd = detailKit(g, g.name);
      wing(
        wd,
        [
          [a, j],
          [b, j + 1],
        ].map(([q, n]) => [side * q[0] - px, q[1] - py, hinge(q, n) - pz, q[3] - pz, q[4] * 0.23]),
        paint,
      );
      wd.finish();
      bindings.push({
        node: g.name,
        source: j < 2 ? 'flapPosition' : 'rollInput',
        property: 'rotation',
        axis: 'x',
        scale: j < 2 ? -0.5 : -side * 0.32,
      });
    }
    for (const [x, y, le, te, h] of ws.slice(1, 4))
      d.rod(
        [side * x, y + h + 0.004, le - 0.2],
        [side * x, y + h * 0.52 + 0.004, te + (le - te) * 0.26],
        0.003,
        dark,
      );
    for (let j = 0; j < 55; j++) {
      const x = 2.25 + j * 0.0625,
        t = (x - 2.2) / 3.46;
      d.add(new T.SphereGeometry(0.004, 4, 3), metal, [
        side * x,
        2.643 - 0.149 * t + (0.15 - 0.105 * t) * 0.72,
        1.76 - 3.46 * t,
      ]);
    }
    // Fixed fairing from the engine bay to the boom; its trailing edge curves aft to the boom tip.
    wing(
      d,
      [
        [side * 1.22, 2.32, -4.4, -6.45, 0.2],
        [side * 1.5, 2.3, -4.5, -6.75, 0.17],
        [side * 1.72, 2.28, -4.6, -7.4, 0.12],
      ],
      paint,
    );
    // Low-mounted all-moving tail on the boom, 28.25 ft overall span. The outer panel's leading
    // edge stands forward of the inner one at the dogtooth.
    const tg = group(root, `F15-stabilator-${side}`, [side * 1.73, 2.18, -6.1]),
      td = detailKit(tg, tg.name);
    wing(
      td,
      [
        [1.86, 0, -4.62, -7.54, 0.07],
        [2.54, -0.01, -5.5, -7.62, 0.055],
        [2.56, -0.01, -5.03, -7.62, 0.055],
        [4.24, -0.04, -7.05, -7.83, 0.03],
        [4.3053, -0.04, -7.35, -7.62, 0.015],
      ].map(([l, y, le, te, h]) => [side * (l - 1.73), y, le + 6.1, te + 6.1, h]),
      paint,
    );
    td.finish();
    bindings.push({
      node: tg.name,
      source: side === 1 ? 'tailLeft' : 'tailRight',
      property: 'rotation',
      axis: 'x',
      scale: 1,
    });
    const fg = group(root, `F15-fin-${side}`, [side * 1.73, 2.75, -4.3]),
      fd = detailKit(fg, fg.name);
    // The fin's upper trailing edge overhangs a rudder confined to the lower half.
    const edge = [
      [0, -0.3, 0.5],
      [0, 0, 0.47],
      [0, 2.83, -1.32],
      [0, 2.83, -2.62],
      [0, 1.38, -2.55],
      [0, 1.38, -1.98],
      [0, 0.1, -1.62],
      [0, -0.3, -1.62],
    ];
    for (const x of [-0.055, 0.055])
      sheet(
        fd,
        edge.map(([a, b, c]) => [a + x, b, c]),
        upper,
        [Math.sign(x), 0, 0],
      );
    for (let j = 0; j < edge.length; j++)
      quad(
        fd,
        edge[j].map((v, k) => v + (k === 0 ? -0.055 : 0)),
        edge[(j + 1) % edge.length].map((v, k) => v + (k === 0 ? -0.055 : 0)),
        edge[(j + 1) % edge.length].map((v, k) => v + (k === 0 ? 0.055 : 0)),
        edge[j].map((v, k) => v + (k === 0 ? 0.055 : 0)),
        upper,
        [0, 1, 0],
      );
    const rg = group(fg, `F15-rudder-${side}`, [0, 0, -1.62]),
      rd = detailKit(rg, rg.name);
    sheet(
      rd,
      [
        [0, 0.1, 0],
        [0, 1.38, -0.36],
        [0, 1.38, -0.7],
        [0, 0.1, -0.42],
      ],
      paint,
      [side, 0, 0],
    );
    rd.finish();
    bindings.push({
      node: rg.name,
      source: 'yawInput',
      property: 'rotation',
      axis: 'y',
      scale: 0.4,
    });
    // Exterior operator identifiers are supplied by the selected livery.
    fd.rod([0, 2.83, -1.3], [0, 2.83, -2.77], side === 1 ? 0.08 : 0.045, dark);
    fd.finish();
    // Lateral skin access lines follow the local fuselage section, not a floating cage.
    for (const [a, b] of [
      [7.2, 6.14],
      [6.14, 5.07],
    ])
      d.rod(
        [side * shoulderX(a, 2.5) * 1.004, 2.5, a],
        [side * shoulderX(b, 2.5) * 1.004, 2.5, b],
        0.003,
        dark,
      );
    for (let j = 0; j < 29; j++) {
      const z = 5.05 + j * 0.09;
      d.add(new T.SphereGeometry(0.004, 4, 3), metal, [side * shoulderX(z, 2.78) * 1.002, 2.78, z]);
    }
    const label = group(root, `F15-stencils-${side}`, [side * 0.692, 2.42, 6.9]);
    label.rotation.y = (side * Math.PI) / 2;
    const ld = detailKit(label, label.name);
    ld.text('RESCUE', [0, 0, 0], 0.045, 0, d.yellow);
    ld.text('DANGER', [0, -0.13, 0], 0.035, 0, d.red);
    ld.finish();
  }
  // Speed-brake outline on the spine, closed for this model; it follows the dorsal crown.
  const spine = (z) =>
    lookup(
      aftbody.map(([q, , , t]) => [q, t]),
      z,
    );
  outline(
    d,
    [
      [-0.36, spine(3.4) - 0.1, 3.4],
      [0.36, spine(3.4) - 0.1, 3.4],
      [0.44, spine(1.2) - 0.18, 1.2],
      [-0.44, spine(1.2) - 0.18, 1.2],
    ],
    0.006,
    dark,
  );
  // Dorsal blade antennas that break the spine line in side view.
  for (const [z, h, chord] of [
    [3.05, 0.2, 0.2],
    [0.5, 0.16, 0.18],
  ])
    sheet(
      d,
      [
        [0, spine(z), z],
        [0, spine(z - chord), z - chord],
        [0, spine(z) + h, z - chord * 1.05],
      ],
      dark,
      [1, 0, 0],
    );
  for (const [name, x, z, r, w, gy, skin] of [
    ['nose', 0, 5.419344, 0.27, 0.17, 1.86, 0.31],
    ['left', 1.376172, 0, 0.44, 0.25, 1.9, 0.54],
    ['right', -1.376172, 0, 0.44, 0.25, 1.9, 0.54],
  ]) {
    const g = group(root, `F15-gear-${name}`, [x, gy, z]),
      gd = detailKit(g, g.name),
      axle = r - gy;
    gd.add(new T.CylinderGeometry(r, r, w, 28).rotateZ(Math.PI / 2), dark, [0, axle, 0]);
    for (const side of [-1, 1]) {
      gd.add(new T.CylinderGeometry(r * 0.57, r * 0.57, 0.025, 24).rotateZ(Math.PI / 2), metal, [
        side * (w / 2 + 0.01),
        axle,
        0,
      ]);
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        gd.add(new T.SphereGeometry(0.018, 6, 4), dark, [
          side * (w / 2 + 0.025),
          axle + Math.sin(a) * r * 0.35,
          Math.cos(a) * r * 0.35,
        ]);
      }
    }
    gd.rod([0, 0, 0], [0, axle + 0.09, 0], 0.053, metal);
    gd.rod([0, -0.1, -0.65], [0, axle + 0.2, 0], 0.036, paint);
    gd.rod([0, axle + 0.45, -0.08], [0, axle + 0.62, -0.25], 0.025, metal);
    gd.rod([0, axle + 0.62, -0.25], [0, axle + 0.8, -0.06], 0.025, metal);
    // The nose door hangs from the edge of its bay, its top 5 cm inside the belly (it stopped
    // 2 cm under it). The main doors ride on their legs on two links: under the rising nacelle
    // corner they hung 0.24 m below the skin, beside the leg, held by nothing.
    const doorX = name === 'nose' ? 0.2 : Math.sign(x) * 0.22,
      lift = name === 'nose' ? 0.05 : 0;
    gd.box([0.03, 0.5 + lift, 0.42], [doorX, -skin - 0.25 + lift / 2, -0.12], paint);
    if (name !== 'nose')
      for (const y of [-skin - 0.1, -skin - 0.4]) gd.rod([0, y, 0], [doorX, y, 0], 0.016, metal);
    gd.finish();
    // Folded forward, the upright legs and wheels fit no bay in this shell (wheels and drag
    // braces stood out below the intakes and nose): hidden once up, as the MiG-29's are.
    bindings.push(
      {
        node: g.name,
        source: 'gear',
        property: 'rotation',
        axis: 'x',
        scale: Math.PI / 2,
        offset: -Math.PI / 2,
      },
      { node: g.name, source: 'gearExposed', property: 'visible', scale: 1 },
    );
  }
  d.rod([0, 1.76, -4.6], [0, 1.64, -6.3], 0.03, metal);
  d.finish();
  const {
    stations: controlStations,
    hudOutline,
    ...interior
  } = f15Cockpit(root, {
    paint,
    upper,
    dark,
    metal,
    glass,
  });
  Object.assign(interior.derived, {
    pitchDeflection: { op: 'multiply', args: ['pitchInput', 0.3] },
    rollDeflection: { op: 'multiply', args: ['rollInput', 0.12] },
    tailLeft: { op: 'subtract', args: ['pitchDeflection', 'rollDeflection'] },
    tailRight: { op: 'add', args: ['pitchDeflection', 'rollDeflection'] },
  });
  for (const child of root.children)
    if (!child.name.startsWith('F15-gear-')) child.position.z += BODY_SHIFT;
  cleanGeometry(root);
  return {
    root,
    frame: { ...f15Frame(), controlStations },
    enginePoints: [
      { id: 'engine-1', position: [0.7, 2.18, -5.5 + BODY_SHIFT] },
      { id: 'engine-2', position: [-0.7, 2.18, -5.5 + BODY_SHIFT] },
    ],
    visual: {
      rotors: [],
      exhausts: nozzles
        .map((ring) => ring.exhaust(root))
        .sort((a, b) => (a.engine < b.engine ? -1 : 1)),
      gearNodes: [],
      flaps: [],
      ailerons: [],
      animation: { bindings: [...bindings, ...nozzleBindings] },
      interior,
      // Resolve the glass only after the complete cockpit has moved into the gear datum.
      hud: hudSpec(...hudOutline, { profile: 'us-gen4', field: [20, 19], center: -5 }),
    },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

function f15Cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'F15-cabin'),
    ins = instrumentGeometry(cabin, 'F15', { style: 'military' }),
    { bindings, derived, ink } = ins;
  // Dark gull grey panel and walls round black instrument cases, consoles and sills.
  const panel = mat('F15-panel', '#5d646a', { side: T.DoubleSide }),
    wall = mat('F15-wall', '#5b6267', { roughness: 0.85, side: T.DoubleSide }),
    deckBlack = mat('F15-console', '#1f2325', { roughness: 0.85, side: T.DoubleSide }),
    floorGrey = mat('F15-floor', '#3b4145', { roughness: 0.9, side: T.DoubleSide }),
    sill = mat('F15-sill', '#23272a', { roughness: 0.95, side: T.DoubleSide }),
    cowl = mat('F15-cowl', '#26292b', { roughness: 0.95, side: T.DoubleSide }),
    black = mat('F15-case', '#1b1f21', { roughness: 0.7 }),
    P = partPalette();
  root.userData.cabinLining = {
    frame: '#2a2e31',
    ceiling: '#2a2e31',
    wall: '#5b6267',
    floor: '#3b4145',
  };
  const sources = Object.fromEntries(
    [
      'airspeed',
      'pitch',
      'roll',
      'yaw',
      'verticalSpeed',
      'angleOfAttack',
      'gearPosition',
      'flapPosition',
      'loadFactor',
    ].map((k) => [
      { airspeed: 'trueAirspeed', gearPosition: 'gear' }[k] ?? k,
      { component: 'aircraftState', path: [k] },
    ]),
  );
  sources.altitude = { component: 'transform', path: ['pos', 1] };
  Object.assign(sources, fuelSignals('F15', derived, { fuelThousands: POUNDS / 1000 }));
  for (const i of [1, 2])
    sources[`engine${i}`] = { component: 'aircraftState', path: ['engines', `engine-${i}`, 'rpm'] };
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  Object.assign(derived, {
    knots: { op: 'multiply', args: ['trueAirspeed', 1.9438444924406] },
    feet: { op: 'multiply', args: ['altitude', 3.2808398950131] },
    altitudeHundreds: { op: 'modulo', args: ['feet', 1000] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 196.85039370079] },
    headingRaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['headingRaw', Math.PI * 2] },
    aoaDegrees: { op: 'multiply', args: ['angleOfAttack', 180 / Math.PI] },
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
  });
  // Pixel coordinates from normalized 2048px MSIP foldout FO-3. Scale from a nominal 3.125in instrument.
  const k = 0.00225,
    z = 7.42,
    at = (u, v, dz = 0) => [(1071 - u) * k, 2.86 - (v - 365) * k, z + dz];
  const box = (u, v, w, h, material = black, depth = 0.012) =>
      d.box([w * k, h * k, depth], at(u, v, -0.025 + depth / 2), material),
    /** A unit bolted to the panel's face, given like everything here in foldout pixels. */
    unit = (name, u, v, w, h, options, dz = -0.001) =>
      controlPanel(cabin, `F15-${name}`, {
        at: at(u, v, dz),
        rotation: [0, 0, 0],
        size: [w * k, h * k],
        look: CONSOLE,
        ...options,
      });
  const edge = [
    [888, 327],
    [889, 290],
    [920, 262],
    [981, 230],
    [1040, 210],
    [1100, 210],
    [1163, 238],
    [1225, 272],
    [1260, 302],
    [1258, 440],
    [1121, 440],
    [1121, 559],
    [1021, 559],
    [1021, 440],
    [886, 440],
  ];
  sheet(
    d,
    edge.map((p) => at(...p)),
    panel,
    [0, 0, -1],
  );
  // The anti-glare cowl: a matt black hood over the panel's top, falling to the windscreen's foot.
  const rim = edge.slice(1, 9).map((p) => at(...p).slice(0, 2));
  hood(d, {
    edge: rim,
    z,
    over: 0.06,
    thick: 0.024,
    front: rim.map(([x, y]) => [x * 0.62, 2.95 + (y - 2.95) * 0.3, 7.86]),
    material: cowl,
  });
  ins.attitude('ADI', at(1071, 357, -0.004), 0.0525);
  ins.attitude('standby', at(1071, 464, -0.004), 0.0275);
  ins.dial(
    'airspeed',
    at(998, 351, -0.004),
    20 * k,
    'knots',
    [
      [0, 0],
      [100, 0.6],
      [200, 1.45],
      [300, 2.6],
      [400, 3.6],
      [600, 4.7],
      [800, 5.6],
    ],
    [0, 100, 200, 300, 400, 600, 800],
    'TAS',
    { minorStep: 20, tickLabels: { 0: 0, 100: 1, 200: 2, 300: 3, 400: 4, 600: 6, 800: 8 } },
  );
  ins.dial(
    'altimeter',
    at(1140, 351, -0.004),
    20 * k,
    'altitudeHundreds',
    [
      [0, 0],
      [1000, Math.PI * 2],
    ],
    [0, 100, 200, 300, 400, 500, 600, 700, 800, 900],
    'FEET',
    {
      period: Math.PI * 2,
      captionAt: -0.42,
      tickLabels: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i * 100, i])),
    },
  );
  ins.readout('altitude', at(1140, 360, -0.0065), 'feet', 5, 0.008, ink, true, true);
  ins.dial(
    'vertical-speed',
    at(1140, 390, -0.004),
    15 * k,
    'verticalFpm',
    [
      [-6000, -Math.PI / 2],
      [0, Math.PI / 2],
      [6000, 1.5 * Math.PI],
    ],
    [-6000, -4000, -2000, 0, 2000, 4000, 6000],
    'FPM',
    { tickLabels: { '-6000': -6, '-4000': -4, '-2000': -2, 0: 0, 2000: 2, 4000: 4, 6000: 6 } },
  );
  ins.dial(
    'AOA',
    at(1002, 389, -0.004),
    14 * k,
    'aoaDegrees',
    [
      [-10, -1],
      [0, 0],
      [40, 4.8],
    ],
    [-10, 0, 10, 20, 30, 40],
    'AOA',
  );
  ins.dial(
    'G',
    at(1002, 424, -0.004),
    14 * k,
    'loadFactor',
    [
      [-5, -2],
      [0, 0],
      [10, 4],
    ],
    [-5, 0, 5, 10],
    'G',
  );
  ins.directional('HSI', at(1071, 416, -0.004), 27.5 * k, 'trueHeading', { cdi: true });
  // The two cathode-ray displays in their black cases: the color MPCD on its situation page (the
  // pilot's own moving map, so it is declared first) and the green vertical situation display.
  const display = (name, u, v, w, h, lit, page, style) => {
    const side = (w * k - lit) / 2,
      up = (h * k - lit) / 2;
    d.box([w * k, h * k, 0.07], at(u, v, 0.005), black);
    glassScreen(cabin, `F15-${name}`, {
      at: at(u, v, -0.036),
      size: [lit, lit],
      page,
      style,
      engine: 'fighter',
      bezel: {
        around: { left: side, right: side, top: up, bottom: up },
        depth: 0.014,
        colour: '#24292b',
        keyColour: '#6d7579',
        keys: { left: 5, right: 5, top: 5, bottom: 5 },
      },
    });
  };
  display('MPCD', 932, 372, 84, 96, 0.128, 'hsd', 'fighter');
  display('VSD', 983, 280, 74, 86, 0.118, 'radar', 'mono');
  unit('VSD-control', 921, 297, 45, 44, {
    title: 'VSD CONT',
    rows: ['k:BRT k:CONT', 'k:VID k:SYM'],
  });
  // Left of the ADI: the yellow EMERG JETT button in its striped surround, the STEER MODE knob,
  // and the striped EMERG BK STEER pull handle beside the HSI. Seated on the panel face.
  const flush = { ...GULL, face: '#53595f', edge: '#53595f', line: '#454b50' };
  unit('emergency', 1031, 384, 20.6, 104, {
    look: flush,
    screws: false,
    legend: 3,
    rows: [
      { row: 'h:EMERG_JETT/yellow', h: 1.1 },
      'k:STEER_MODE',
      { row: 'h:EMERG_BK/yellow', h: 1.1 },
    ],
  });
  // Right of it, the marker light and the three master-mode buttons.
  unit('master-mode', 1108, 371, 17, 66, {
    look: flush,
    screws: false,
    legend: 3,
    rows: ['b:A-G', 'b:ADI', 'b:VI'],
  });
  warningScope(cabin, 'F15-TEWS', at(1171, 289, -0.012), 32 * k);
  d.add(
    new T.CylinderGeometry(33 * k, 35 * k, 0.014, 32).rotateX(Math.PI / 2),
    black,
    at(1171, 289, -0.005),
  );
  // The engine cluster, left engine and right. The simulation carries core speed; the rest show
  // what these gauges read at that speed.
  const reads = (...pairs) => pairs;
  for (const i of [1, 2]) {
    const u = i === 1 ? 1181 : 1208,
      engine = `engine${i}`,
      put = (label, v, top, ticks, scale, caption, labels) =>
        ins.dial(
          `${label}-${i}`,
          at(u, v, -0.004),
          12 * k,
          engine,
          [
            [0, -2.4],
            [top, 2.4],
          ],
          ticks,
          caption,
          { reads: scale, tickLabels: labels, numeralHeight: 0.26 },
        );
    put('RPM', 341, 110, [0, 50, 100], reads([0, 0], [1.1, 110]), 'RPM');
    put('FTIT', 369, 12, [0, 4, 8, 12], reads([0, 0.3], [0.65, 4.4], [0.9, 7], [1, 9.2]), 'TEMP');
    put(
      'nozzle-gauge',
      398,
      100,
      [0, 50, 100],
      reads([0, 5], [0.65, 84], [0.9, 18], [1, 62]),
      'NOZ',
    );
    put('flow', 425, 12, [0, 4, 8, 12], reads([0, 0], [0.65, 1.1], [0.9, 5], [1, 10]), 'FLOW');
    // Oil and hydraulic pressure, half the size, outboard of the engines.
    for (const [label, v, top, scale] of [
      ['OIL', 341, 100, reads([0, 0], [0.65, 42], [1, 64])],
      ['HYD', 365, 5, reads([0, 0], [0.3, 3], [1, 3])],
    ])
      ins.dial(
        `${label}-${i}`,
        at(i === 1 ? 1231 : 1249.5, v, -0.004),
        8.4 * k,
        engine,
        [
          [0, -2.4],
          [top, 2.4],
        ],
        [0, top / 2, top],
        label,
        { reads: scale, numeralHeight: 0.3, tickLabels: { 0: 0, [top / 2]: '', [top]: top } },
      );
  }
  ins.dial(
    'quantity',
    at(1239, 404, -0.004),
    16.5 * k,
    'F15.fuelThousands',
    [
      [0, -2.5],
      [14, 2.5],
    ],
    [0, 2, 4, 6, 8, 10, 12, 14],
    'LB X1000',
  );
  ins.clock('clock', at(1140, 422, -0.004), 14 * k, 9.7);
  ins.dial(
    'standby-speed',
    at(1037, 464, -0.004),
    13.5 * k,
    'knots',
    [
      [0, 0],
      [100, 0.6],
      [200, 1.45],
      [400, 3.6],
      [800, 5.6],
    ],
    [0, 200, 400, 800],
    'TAS',
    { tickLabels: { 0: 0, 200: 2, 400: 4, 800: 8 } },
  );
  ins.altimeter('standby-altitude', at(1105, 464, -0.004), 13.5 * k, 'feet');
  // The up-front stack under the HUD: radio, HUD controls and steering on one black case.
  d.box([78 * k, 104 * k, 0.09], at(1071, 268, 0.005), black);
  unit('radio', 1071, 231, 74, 23, { rows: ['k:VOL w:251.600 k:CHAN w:14 k:VOL'] }, -0.041);
  unit(
    'HUD-control',
    1071,
    267,
    74,
    47,
    { title: 'HEAD UP DISPLAY', rows: ['t:REJ t:DECL k:BAL t:DAY', 'k:SYM k:TV k:CONT b:TEST'] },
    -0.041,
  );
  unit('steering', 1071, 303, 74, 23, { rows: ['K:STEER t:TCN t:ILS k:CRS b:VTR'] }, -0.041);
  // The combiner keeps its height above the lowered panel: only its solid mount sits below the
  // over-the-nose line. Clear glass is fine in the sightline.
  // Bare-edged plates, the rear lip a step below the front one. The lens projects back over
  // the centre stack. At 0.62 m from the eye the plate spans 23° and clears the windscreen bow.
  const glassZ = -0.25;
  const hud = [
    [1015, 190],
    [1019, 107],
    [1042, 97],
    [1100, 97],
    [1123, 107],
    [1127, 190],
  ].map((p) => at(...p, glassZ));
  sheet(d, hud, m.glass, [0, 0, -1]);
  outline(d, hud, 0.0012, m.metal);
  const hudOutline = [d.root, hud];
  d.path(
    [
      [1018, 146],
      [1031, 133],
      [1111, 133],
      [1124, 146],
    ].map((p) => at(...p, glassZ + 0.002)),
    0.0008,
    black,
  );
  for (const side of [-1, 1]) {
    const foot = at(1071 + side * 57, 194, glassZ);
    d.rod(foot, at(1071 + side * 54, 107, glassZ), 0.004, black);
    d.rod(foot, at(1071 + side * 37, 210, -0.035), 0.006, black);
  }
  d.box([0.26, 0.024, 0.04], at(1071, 195, glassZ + 0.01), black);
  beveledBox(d, [0.18, 0.044, 0.23], at(1071, 201, -0.14), black, 0.008);
  d.box(
    [0.13, 0.002, 0.12],
    at(1071, 190.6, -0.15),
    mat('F15-lens', '#46352a', { roughness: 0.2 }),
  );
  box(1071, 210, 81, 17, black, 0.13);
  // The centre pedestal under the standby instruments: cooling-air louvers.
  beveledBox(d, [80 * k, 72 * k, 0.05], at(1071, 517, 0.0), black, 0.006);
  for (let j = 0; j < 6; j++)
    d.add(
      place(new T.BoxGeometry(0.13, 0.004, 0.018), at(1071, 494 + j * 9, -0.028), [0.6, 0, 0]),
      P.steel,
    );
  // The tub: grey walls, a broad black non-slip sill with its latch fittings, black consoles.
  const rails = canopy
    .filter(([zz]) => zz <= 7.91 && zz >= 4.72)
    .map(([zz, w, y]) => [zz, w - 0.012, y])
    .reverse();
  const deck = 2.54,
    floor = 1.98,
    { trim, ledgeAt, wallAt } = fighterCell(cabin, d, {
      rails,
      floor,
      deck,
      outer: 0.482,
      inner: 0.3,
      z: { aft: 4.72, seat: 5.9, console: 7.14, front: 7.5 },
      ledge: {
        wide: (zz) => 0.085 - 0.055 * Math.max(0, Math.min(1, (zz - 6.75) / 0.5)),
        drop: 0.035,
        lip: 0.03,
      },
      paint: { wall, sill, deck: deckBlack, floor: floorGrey, bulkhead: wall },
    });
  for (const side of [-1, 1]) {
    for (const zz of [5.62, 6.28, 6.94]) sillLug(trim, ledgeAt(side, zz, 0.05), m.metal, black);
    rivets(
      trim,
      Array.from({ length: 12 }, (_, i) => ledgeAt(side, 5.95 + i * 0.115, 0.018)),
      m.metal,
      0.004,
      [0, 1, 0],
    );
  }
  trim.finish();
  // The bay behind the seat, open under the canopy: its floor, the seat bulkhead and two boxes.
  const aft = (zz) => between(rails, zz)[1] - 0.08;
  quad(
    d,
    [aft(4.73), 2.95, 4.73],
    [aft(5.88), 2.95, 5.88],
    [-aft(5.88), 2.95, 5.88],
    [-aft(4.73), 2.95, 4.73],
    floorGrey,
    [0, 1, 0],
  );
  d.box([0.94, 0.98, 0.03], [0, 2.47, 5.885], wall);
  beveledBox(d, [0.42, 0.13, 0.36], [0, 3.015, 5.36], black, 0.01);
  beveledBox(d, [0.2, 0.1, 0.24], [0.19, 3.0, 5.0], P.steel, 0.008);
  // Side consoles. Left, from the front: rudder trim and flaps, throttles, then the fuel, control
  // augmentation, radar, lighting, radio and IFF panels. Right: engines, air, oxygen, navigation,
  // warning, lighting and compass.
  const bank = (side, front, list) =>
    consolePanels(
      cabin,
      `F15-console-${side > 0 ? 'left' : 'right'}`,
      { x: side * 0.391, y: deck, front, width: 0.172, look: CONSOLE },
      list,
    );
  bank(1, 7.13, [
    [0.12, { rows: ['k:RUD_TRIM x x'] }],
    [0.35, { rows: ['x'], draw: throttleSlots([-49, 21], 226, 20) }],
    [0.12, { title: 'FUEL', rows: ['t:WING t:CTR t:CONF b:DUMP'] }],
    [0.12, { title: 'CAS', rows: ['t:YAW t:ROLL t:PITCH b:TO_TRIM'] }],
    [0.13, { title: 'RADAR', rows: ['K:POWER k:RANGE k:EL', 'k:AZ t:SPL K:MODE'] }],
    [0.12, { title: 'EXT LIGHTS', rows: ['k:FORM k:POS t:A-COL t:VERT'] }],
    [0.15, { title: 'INTEGRATED COMM', rows: ['k:CRYP k:MSL k:LAUNCH', 'k:ICS k:TCN k:ILS'] }],
    [0.12, { title: 'IFF', rows: ['w:1200 t:M4 t:RAD'] }],
  ]);
  bank(-1, 7.0, [
    [
      0.17,
      { title: 'ENGINE CONTROL', rows: [{ row: 'x', h: 1.2 }, 't:L_GEN t:EMER t:R_GEN t:EEC'] },
    ],
    [0.12, { title: 'AIR CONDITION', rows: ['k:TEMP K:SOURCE t:CABIN'] }],
    [0.16, { title: 'OXYGEN', rows: ['d:PSI d:LITERS', 't:EMER/red t:100%/white t:SUPPLY/green'] }],
    [0.16, { title: 'NAV CONTROL', rows: ['w:N_35.40.1 w:E_139.21.0', 'b*6', 'K:SELECT K:MODE'] }],
    [0.12, { title: 'TEWS', rows: ['t:RWR t:ICS t:ICMS k:AUD'] }],
    [0.15, { title: 'INTERIOR LTS', rows: ['k:FLT k:ENG k:CONS', 'k:STORM t:WARN k:STBY'] }],
    [0.12, { title: 'COMPASS', rows: ['K:MODE k:LAT b:SYNC'] }],
    [0.09, {}],
  ]);
  // The caution lights slope up from the front of the right console, under the panel.
  controlPanel(cabin, 'F15-cautions', {
    at: [-0.391, 2.592, 7.075],
    rotation: [0.95, 0, 0],
    size: [0.166, 0.15],
    look: CONSOLE,
    legend: 3,
    rows: [
      'c:PROGRAM c:ENG_CONTR c:L_GEN',
      'c:FUEL_LOW c:INLET c:R_GEN',
      'c:CAS_YAW c:CAS_ROLL c:HYD',
      'c:ANTI_SKID c:OXY_LOW c:AV_BIT',
      'c:MASTER_ARM/#79602a c:HOOK c:JFS_LOW',
    ],
  });
  for (const side of [-1, 1])
    sheet(
      d,
      [
        [side * 0.474, deck, 7.03],
        [side * 0.474, 2.64, 7.14],
        [side * 0.474, deck, 7.14],
      ],
      deckBlack,
      [-side, 0, 0],
    );
  quad(
    d,
    [-0.305, deck, 7.14],
    [-0.478, deck, 7.14],
    [-0.478, 2.64, 7.14],
    [-0.305, 2.64, 7.14],
    deckBlack,
    [0, 0, 1],
  );
  // On the walls: access covers and the canopy jettison handle left, utility lamps both sides.
  wallPanel(cabin, 'F15-jettison', 1, wallAt(1, 7.02, 2.78), {
    size: [0.1, 0.075],
    look: GULL,
    legend: 4,
    rows: ['h:CANOPY_JETT/yellow'],
  });
  for (const side of [-1, 1]) {
    wallPanel(cabin, `F15-cover-${side}`, side, wallAt(side, 6.2, 2.75), {
      size: [0.4, 0.2],
      look: GULL,
      rows: [],
    });
    wallPanel(cabin, `F15-cover-fwd-${side}`, side, wallAt(side, 6.63, 2.75), {
      size: [0.34, 0.2],
      look: GULL,
      rows: side > 0 ? ['x', 'x x o'] : [],
    });
    const [lx, ly, lz] = wallAt(side, 6.86, 2.83).at;
    d.path(
      [
        [lx, ly - 0.12, lz - 0.02],
        [lx - side * 0.02, ly - 0.05, lz],
        [lx - side * 0.024, ly, lz + 0.01],
      ],
      0.0035,
      black,
    );
    d.rod(
      [lx - side * 0.024, ly - 0.008, lz - 0.012],
      [lx - side * 0.03, ly + 0.012, lz + 0.05],
      0.013,
      black,
    );
  }
  // ACES II: grey-green cushions in a dark frame, with the yellow firing handles beside the thighs.
  const seatGroup = group(cabin, 'F15-ACES-II', [0, 2.64, 6.47]),
    sd = detailKit(seatGroup, seatGroup.name);
  crewSeat(sd, 'aces', {
    floor: 2.64 - floor,
    palette: {
      cushion: mat('F15-seat', '#4b5047', { roughness: 0.94 }),
      shell: mat('F15-seat-shell', '#34393c', { roughness: 0.75 }),
      strap: mat('F15-harness', '#7b8072', { roughness: 0.95 }),
    },
  });
  sd.finish();
  d.box([0.4, 0.42, 0.46], [0, floor + 0.21, 6.64], black);
  // The Eagle's tall center stick rises out of a deep accordion boot to the B-8-family grip
  // (trim button, weapon release, castle switch, trigger, paddle switch).
  const stick = group(cabin, 'F15-stick', [0, 2.04, 6.98]),
    st = detailKit(stick, stick.name);
  const bellows = [
    [0, 0],
    [0.085, 0],
  ];
  for (let i = 0; i < 7; i++) {
    const y = 0.02 + i * 0.026,
      r = 0.08 - i * 0.008;
    bellows.push([r, y], [r - 0.012, y + 0.013]);
  }
  bellows.push([0.018, 0.2], [0.016, 0.21], [0, 0.21]);
  st.add(lathe(bellows, 14, 30), P.tread);
  stickGeometry(st, {
    style: 'b8',
    height: 0.66,
    rake: -0.07,
    shaft: 0.0145,
    boot: false,
    scale: 1.1,
  });
  st.finish();
  bindings.push(
    { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.23 },
    { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.24 },
  );
  for (const side of [-1, 1]) {
    const g = group(cabin, `F15-pedal-${side}`, [side * 0.14, 2.2, 7.22]),
      gd = detailKit(g, g.name);
    eaglePedal(gd);
    gd.finish();
    d.box([0.066, 0.06, 0.128], [side * 0.14, floor + 0.03, 7.194], black);
    bindings.push({
      node: g.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -side * 0.06,
    });
  }
  for (let i = 0; i < 2; i++) {
    // Twin throttles; the outboard (left engine) grip carries the speed brake, mic and
    // countermeasure switches.
    const g = group(cabin, `F15-throttle-${i}`, [0.37 + i * 0.07, 2.55, 6.81]),
      gd = detailKit(g, g.name);
    eagleThrottle(gd, i === 1);
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.6,
      offset: -0.3,
    });
  }
  // Lower vertical panels either side of the knee well: the gear lamps, gear handle and parking
  // brake on the left, the JFS handle and cabin altimeter on the right.
  const low = 7.414;
  for (const side of [-1, 1])
    controlPanel(cabin, side > 0 ? 'F15-gear-panel' : 'F15-start-panel', {
      at: [side * 0.3, 2.56, low],
      rotation: [0, 0, 0],
      size: [0.35, 0.25],
      look: CONSOLE,
      rows:
        side > 0
          ? [
              { row: 'x x x', h: 1.3 },
              { row: 'x x h:EMERG_GEAR/yellow', h: 1 },
            ]
          : [
              { row: 'x', h: 1.4 },
              { row: 't:TEMP t:DEFOG x x x', h: 0.9 },
            ],
    });
  ins.dial(
    'cabin-altitude',
    [-0.402, 2.605, low - 0.008],
    0.031,
    'engine1',
    [
      [0, -2.5],
      [50, 2.5],
    ],
    [0, 10, 20, 30, 40, 50],
    'CABIN',
    {
      reads: [
        [0, 8],
        [1, 8],
      ],
    },
  );
  for (let j = 0; j < 3; j++) {
    // Nose above, the mains below it, as the three lights are laid out.
    const g = group(cabin, `F15-gear-lamp-${j}`, [
        0.405 + [0, 0.026, -0.026][j],
        2.632 - (j ? 0.026 : 0),
        low - 0.007,
      ]),
      gd = detailKit(g, g.name);
    gd.box([0.017, 0.017, 0.004], [0, 0, 0], d.green);
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'gearDown',
      property: 'visible',
      scale: 1,
      missing: 'hide',
    });
  }
  // Close the nose behind the panel down to the floor, so no painted skin shows around the panel,
  // under it or past the knee well.
  cockpitBulkhead(d, root, { z: 7.46, yFrom: 1.99, yTo: 2.93, material: wall });
  d.finish();
  // Where the controls are (MSIP F-15C): gear handle and emergency/parking brake on the lower
  // left panel, JFS handle on the lower right panel, engine master switches on the engine control
  // panel at the front of the right console, the flap switch beside the throttles, speed brake on
  // the outboard throttle grip, canopy control on the right wall under the sill. The airframe sits
  // BODY_SHIFT forward of the cockpit's build frame.
  const top = [Math.PI / 2, 0, 0],
    shift = (v) => v + BODY_SHIFT,
    canopySpot = wallAt(-1, 6.93, 2.76);
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      at: [0.27, 2.635, shift(low - 0.004)],
      label: 'LDG GEAR',
      labelAt: [0, 0.018, -0.002],
      labelHeight: 0.007,
    },
    {
      action: 'brake',
      style: 'tee',
      at: [0.4, 2.498, shift(low - 0.004)],
      label: 'PARK BRK',
      labelAt: [0, 0.028, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'engine',
      style: 'fuel-valve',
      at: [-0.24, 2.6, shift(low - 0.004)],
      label: 'JFS',
      labelAt: [0, 0.045, -0.002],
      labelHeight: 0.008,
    },
    ...[0, 1].map((engine) => ({
      action: 'engine',
      engine,
      style: 'guarded',
      at: [-0.36 - engine * 0.062, deck + 0.0045, shift(6.942)],
      rotation: top,
      label: engine ? 'R ENG' : 'L ENG',
      labelAt: [0, -0.03, -0.0015],
      labelHeight: 0.0055,
    })),
    {
      action: 'flaps',
      style: 'toggle',
      scale: 1.3,
      at: [0.366, deck + 0.0045, shift(7.068)],
      rotation: top,
      label: 'FLAP',
      labelAt: [0, 0.035, -0.002],
      labelHeight: 0.0055,
    },
    {
      action: 'speedBrake',
      style: 'slider',
      parent: 'F15-throttle-1',
      at: [0.444, 2.727, shift(6.792)],
      rotation: [Math.PI / 2 - 0.2, 0, 0],
    },
    {
      action: 'canopy',
      style: 'canopy',
      at: [canopySpot.at[0] + 0.004, canopySpot.at[1], shift(canopySpot.at[2])],
      rotation: [0, -Math.PI / 2, 0],
      label: 'CANOPY',
      labelAt: [0, -0.03, -0.002],
      labelHeight: 0.007,
    },
  ];
  return {
    nodes: ['cockpit'],
    sources,
    derived,
    bindings,
    stations,
    hudOutline,
  };
}
