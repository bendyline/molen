/** F-14D, clean airframe. Main-axle datum, +Z forward, +X pilot left.
 * Navy SAC exterior drawing and separate D-model front/RIO panel references.
 */

import { cockpitBulkhead, windscreenHood } from './cockpit-fit.mjs';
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
import { artBox, artLine, artText, consolePanels, controlPanel, hood } from './console-panels.mjs';
import { glassScreen } from './glass-screens.mjs';
import { hudSpec } from './hud-combiner.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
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
import { ruledSkin } from './ruled-skin.mjs';
import {
  breakers,
  CONSOLE,
  fighterCell,
  GULL,
  octagonScreen,
  rivets,
  sillLug,
  tapeIndicator,
  tapeScale,
  throttleSlots,
  wallPanel,
} from './us-fighter-kit.mjs';

/** Tomcat rudder pedal, drawn at its pad center: a tall plate with five raised tread ribs, a
 * heel shelf and an outboard toe guard, hung forward on a bent arm. The top leans forward. */
function tomcatPedal(kit, side) {
  const P = partPalette(),
    out = side >= 0 ? 1 : -1,
    lean = 0.36;
  const parts = [
    [P.steel, roundedBox([0.088, 0.168, 0.012], 0.008, 1)],
    [P.tread, place(roundedBox([0.07, 0.13, 0.003], 0.006, 1), [0, 0.008, -0.007])],
    [P.steel, place(new T.BoxGeometry(0.094, 0.01, 0.042), [0, -0.082, -0.018])],
    [P.steel, place(new T.BoxGeometry(0.006, 0.12, 0.036), [out * 0.046, 0.0, -0.015])],
    [
      P.alloy,
      tube(
        [
          [0, -0.02, 0.008],
          [0, -0.07, 0.03],
          [0, -0.1, 0.075],
        ],
        0.008,
        10,
      ),
    ],
  ];
  for (let i = 0; i < 5; i++)
    parts.push([
      P.black,
      bar([-0.03, -0.045 + i * 0.024, -0.009], [0.03, -0.045 + i * 0.024, -0.009], 0.0022, 6),
    ]);
  for (const [material, geometry] of parts)
    kit.add(place(geometry, [0, 0, 0], [lean, 0, 0]), material);
}
/** Tomcat throttle grip on its arm: tall and slim, the head hooked forward over the fingers.
 * The outboard (left engine) grip carries the speed-brake, mic and cage switches on its face. */
function tomcatThrottle(kit, outboard) {
  const P = partPalette();
  kit.add(place(roundedBox([0.012, 0.085, 0.022], 0.003, 1), [0, 0.0425, 0]), P.alloy);
  kit.add(
    loftUp([
      { y: 0.075, points: contour(0, 0, 0.017, 0.024, 16, 2.8) },
      { y: 0.11, points: contour(0.003, 0.002, 0.021, 0.03, 16, 2.6) },
      { y: 0.15, points: contour(0.004, 0.008, 0.022, 0.034, 16, 2.6) },
      { y: 0.18, points: contour(0.004, 0.018, 0.022, 0.04, 16, 2.8) },
      { y: 0.195, points: contour(0.003, 0.02, 0.016, 0.034, 16, 2.6) },
      { y: 0.2, points: contour(0.002, 0.02, 0.008, 0.02, 16, 2.4) },
    ]),
    P.grip,
  );
  if (outboard) {
    kit.add(place(roundedBox([0.01, 0.02, 0.024], 0.003), [0.026, 0.16, 0.006]), P.black);
    kit.add(
      place(
        new T.CylinderGeometry(0.005, 0.005, 0.008, 10),
        [0.025, 0.13, -0.014],
        [0, 0, Math.PI / 2],
      ),
      P.black,
    );
    kit.add(place(new T.CylinderGeometry(0.0045, 0.0045, 0.006, 10), [0.004, 0.2, 0.028]), P.red);
  } else kit.add(place(roundedBox([0.008, 0.032, 0.008], 0.002), [-0.02, 0.15, 0.012]), P.black);
}
export const f14Frame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.72,
  cy: 2.1,
  ry: 0.72,
  cabinZ: 7.6,
  cabinWidth: 0.88,
  eye: [0, 3.3, 7.6],
  rearEye: [0, 3.42, 5.9],
  panelZ: 8.28,
  floor: 1.88,
});
// Tables below are traced from the July 1985 SAC three-view, leveled to its own ground line (2.1
// degrees) and scaled 54.1 px/m from the 276.35in wheelbase; the 192in fin height agrees to 0.4%.
// The plan and front views are 54.6 px/m along and across the body, but their drawn wing span is
// 2.5% short, so outer wing and stabilator stations are scaled up to the annotated spans. The front
// view is drawn level to the fuselage, not at ground attitude: use it for widths, never heights. A
// parked 164341 photograph confirms the side view: canopy 0.83 m above the nose-to-fin-tip line.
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
const column = (rows, k) => rows.map((row) => [row[0], row[k]]);
const clamp = (v) => Math.max(0, Math.min(1, v));
/** Nose to windscreen: z, half-breadth, keel, crown. */
const forebody = [
  [12.07, 0.012, 2.065, 2.085],
  [11.7, 0.143, 1.971, 2.239],
  [11.3, 0.275, 1.833, 2.414],
  [10.9, 0.392, 1.752, 2.571],
  [10.5, 0.484, 1.689, 2.689],
  [10, 0.577, 1.662, 2.805],
  [9.7, 0.611, 1.658, 2.877],
  [9.3, 0.655, 1.64, 2.95],
];
/** Canopy: z, half-width at the rail, rail height, crown. The rail is the frame's lower edge. */
const canopy = [
  [9.13, 0.02, 2.965, 2.975],
  [8.9, 0.2, 2.945, 3.146],
  [8.5, 0.34, 2.965, 3.364],
  [8.15, 0.42, 3.02, 3.53],
  [7.7, 0.46, 3.04, 3.646],
  [7.3, 0.475, 3.083, 3.708],
  [6.9, 0.48, 3.108, 3.733],
  [6.5, 0.48, 3.127, 3.727],
  [6.1, 0.48, 3.133, 3.702],
  [5.7, 0.48, 3.146, 3.652],
  [5.3, 0.47, 3.133, 3.583],
  [4.9, 0.45, 3.121, 3.496],
  [4.65, 0.43, 3.1, 3.43],
];
/** The canopy's arch runs on aft as an opaque turtledeck, sinking into the glove deck. */
const turtledeck = [
  [4.65, 0.43, 3.1, 3.43],
  [4.1, 0.41, 3.04, 3.3],
  [3.3, 0.37, 2.95, 3.127],
  [2.5, 0.32, 2.85, 2.964],
  [1.7, 0.26, 2.77, 2.84],
  [0.9, 0.18, 2.7, 2.714],
];
const breadth = [
  [9.3, 0.655],
  [9, 0.684],
  [8.5, 0.712],
  [8, 0.741],
  [7.5, 0.755],
  [7, 0.769],
  [6, 0.769],
  [5.5, 0.755],
  [5, 0.741],
  [4.5, 0.727],
  [4, 0.705],
  [3.4, 0.669],
  [3, 0.641],
  [2.6, 0.612],
  [2.2, 0.569],
  [1.8, 0.527],
  [1.4, 0.469],
  [1, 0.412],
  [0.6, 0.341],
  [0.2, 0.25],
  [-0.7, 0.16],
  [-1.9, 0.06],
];
const keel = [
  [9.3, 1.64],
  [7.3, 1.627],
  [3.7, 1.627],
  [2.2, 1.68],
  [0.9, 1.74],
  [-1.9, 1.78],
];
/** Spine aft of the turtledeck, tapering out between the fins: z, crown. */
const spine = [
  [0.5, 2.633],
  [0.1, 2.577],
  [-0.7, 2.489],
  [-1.9, 2.421],
];
const SHOULDER = 0.56,
  RING = 40,
  CAP = 3,
  QUARTER = RING / 4;
const station = (z, w, b, sw, sy, f) => ({
  z,
  w,
  b,
  sw,
  sy,
  m: b + f * (sy - b),
});
const railStation = ([z, sw, sy]) =>
  station(z, lookup(breadth, z), lookup(keel, z), sw, sy, SHOULDER);
const stations = [
  ...forebody.map(([z, w, b, t], i) =>
    station(z, w, b, 0, t, 0.5 + (0.05 * i) / (forebody.length - 1)),
  ),
  ...canopy.map(railStation),
  ...turtledeck.slice(1).map(railStation),
  ...spine.map(([z, t]) => station(z, lookup(breadth, z), lookup(keel, z), 0, t, SHOULDER)),
];
// A flat cap to the rail, a shoulder to maximum breadth, then a full lower lobe.
const ringPoint = (s, k) => {
  if (k <= CAP) return [(s.sw * k) / CAP, s.sy];
  if (k <= QUARTER) {
    const a = ((k - CAP) / (QUARTER - CAP)) * (Math.PI / 2);
    return [s.sw + (s.w - s.sw) * Math.sin(a), s.m + (s.sy - s.m) * Math.cos(a)];
  }
  const a = ((k - QUARTER) / QUARTER) * (Math.PI / 2);
  return [
    s.w * Math.pow(Math.max(0, Math.cos(a)), 0.8),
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
// Half-breadth of the cockpit shoulder at a height, so skin lines stay on the surface.
const shoulderX = (z, y) => {
  const s = railStation([z, lookup(column(canopy, 1), z), lookup(column(canopy, 2), z)]);
  return s.sw + (s.w - s.sw) * Math.sqrt(Math.max(0, 1 - ((y - s.m) / (s.sy - s.m)) ** 2));
};
/** Nacelle: z, inboard edge, outboard edge, bottom, top. The engines sit 2.8 m apart, not 3.36. */
const ENGINE_X = 1.4,
  ENGINE_Y = 1.69;
const nacelle = [
  [6.1, 0.9, 1.7, 1.46, 2.55],
  [3.4, 0.9, 1.76, 1.46, 2.62],
  [2.9, 0.9, 1.82, 1.37, 2.62],
  [2.1, 0.89, 1.97, 1.26, 2.62],
  [1.3, 0.87, 2.06, 1.17, 2.6],
  [0.5, 0.86, 2.1, 1.09, 2.4],
  [-0.3, 0.84, 2.13, 1.02, 2.28],
  [-1.2, 0.82, 2.16, 0.955, 2.28],
  [-1.9, 0.8, 2.18, 0.99, 2.33],
  [-2.8, 0.79, 2.21, 1.06, 2.47],
  [-3.4, 0.78, 2.227, 1.07, 2.6],
  [-4.2, 0.78, 2.19, 1.06, 2.56],
  [-5, 0.76, 2.112, 1.045, 2.39],
  [-5.4, 0.75, 2.055, 1.075, 2.335],
  [-5.8, 0.82, 1.99, 1.12, 2.28],
  [-6, 0.86, 1.94, 1.16, 2.2],
];
const NACELLE_STATIONS = [
  6.1, 5.6, 5, 4.4, 3.9, 3.4, 2.9, 2.1, 1.3, 0.5, -0.3, -1.2, -1.9, -2.8, -3.4, -4.2, -5, -5.4,
  -5.8, -6,
];
// Unit sections, inboard top first. The mouth is nearly square; the bodies have a rounded belly.
const SECTION_INLET = [
  [0.1, 1],
  [0.4, 1],
  [0.7, 1],
  [0.92, 0.99],
  [0.985, 0.95],
  [1, 0.88],
  [1, 0.55],
  [1, 0.2],
  [0.985, 0.06],
  [0.92, 0.01],
  [0.66, 0],
  [0.4, 0],
  [0.12, 0],
  [0.03, 0.06],
  [0, 0.2],
  [0, 0.55],
  [0, 0.88],
  [0.03, 0.97],
];
const SECTION_BODY = [
  [0.1, 1],
  [0.4, 1],
  [0.7, 1],
  [0.9, 0.985],
  [0.975, 0.93],
  [1, 0.8],
  [0.99, 0.58],
  [0.93, 0.36],
  [0.82, 0.13],
  [0.66, 0.03],
  [0.5, 0],
  [0.34, 0.03],
  [0.18, 0.13],
  [0.07, 0.36],
  [0.01, 0.58],
  [0, 0.8],
  [0.015, 0.93],
  [0.04, 0.98],
];
const SECTION_ROUND = SECTION_BODY.map((_, k) => {
  const a = ((k * 20 - 37) * Math.PI) / 180;
  return [0.5 + 0.5 * Math.sin(a), 0.5 + 0.5 * Math.cos(a)];
});
// The mouth rakes 2.6 m from the upper lip to the lower, and is tilted: its outboard edge rides
// higher and its lower edge lies further outboard, the parallelogram of the SAC front view.
const lipZ = (y) => 3.4 + (y - 1.46) * 2.413;
const nacelleRing = (zs, side) => {
  const at = (k) => lookup(column(nacelle, k), zs),
    i = at(1),
    o = at(2),
    b = at(3),
    t = at(4),
    body = clamp((3.4 - zs) / 2),
    round = clamp((-2 - zs) / 2.6),
    skew = clamp(zs / 3.4);
  return SECTION_INLET.map((p, k) => {
    const bx = p[0] + (SECTION_BODY[k][0] - p[0]) * body,
      by = p[1] + (SECTION_BODY[k][1] - p[1]) * body,
      fx = bx + (SECTION_ROUND[k][0] - bx) * round,
      fy = by + (SECTION_ROUND[k][1] - by) * round,
      y = b + fy * (t - b) + skew * 0.11 * (fx - 0.5);
    return [side * (i + fx * (o - i) + skew * 0.19 * (1 - fy)), y, Math.min(zs, lipZ(y))];
  });
};
/** Center body and beavertail between the nacelles: z, half-breadth, deck, tunnel roof. */
const centerBody = [
  [4.8, 1, 2.62, 1.72],
  [0.9, 1, 2.62, 1.74],
  [0.8, 1, 2.45, 1.74],
  [-0.3, 1, 2.42, 1.74],
  [-1.9, 1, 2.4, 1.75],
  [-3.5, 1, 2.36, 1.75],
  [-4.4, 1, 2.3, 1.74],
  // The deck runs level under the upper speed brake (z -4.8 to -6.05), so the closed panel lies
  // flush; on the old 0.3 m slope it stood 10 cm proud aft and overhung the tapering paddle.
  [-4.75, 0.94, 2.15, 1.73],
  [-5.9, 0.81, 2.15, 1.72],
  [-6.2, 0.56, 2.1, 1.72],
  [-6.56, 0.31, 1.96, 1.72],
];
/** Height of a nacelle ring's upper skin at a half-breadth, clamped to the crown's ends. */
const crownY = (ring, x) => {
  // The section's crown, inboard to outboard: its last three points, then its first six.
  const top = [15, 16, 17, 0, 1, 2, 3, 4, 5].map((k) => [Math.abs(ring[k][0]), ring[k][1]]);
  if (x <= top[0][0]) return top[0][1];
  for (let i = 1; i < top.length; i++)
    if (x <= top[i][0]) {
      const [x0, y0] = top[i - 1],
        [x1, y1] = top[i];
      return x1 - x0 < 1e-9 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  return top.at(-1)[1];
};
/** Half-breadth of the fuselage's upper body at a height, between stations. */
const fuselageX = (z, y) => {
  const i = Math.max(
      1,
      stations.findIndex((s) => s.z <= z),
    ),
    at = (s) => {
      for (let k = 1; k <= QUARTER; k++) {
        const [x0, y0] = ringPoint(s, k - 1),
          [x1, y1] = ringPoint(s, k);
        if (y >= y1)
          return y0 - y1 < 1e-9 ? x1 : x1 + (x0 - x1) * Math.min(1, (y - y1) / (y0 - y1));
      }
      return s.w;
    },
    [a, b] = [stations[i - 1], stations[i]];
  return at(b) + ((at(a) - at(b)) * (z - b.z)) / (a.z - b.z);
};
// The glove and, aft of its hinge seam at z 0.82, the overwing fairing: one skin over the nacelle,
// the deck and the wing's root (SAC plan view; VF-84 and VF-124 photographs). Columns: z, inner
// edge, its height, crown half-breadth, its height, outer edge, its height. A null inner edge runs
// into the fuselage side. The skin clears the nacelle crown by 1 to 4 cm and the wing at every
// sweep; the fairing then comes down onto the nacelle at z -1.86.
const GLOVE_SEAM = 0.82,
  FAIRING_END = -1.86,
  gloveSkin = [
    [5.6, 0.95, 2.52, 1.6, 2.622, 1.774, 2.6],
    [5.5, null, 2.565, 1.62, 2.628, 1.787, 2.605],
    [5, null, 2.605, 1.68, 2.65, 1.85, 2.618],
    [4.8, null, 2.632, 1.7, 2.656, 1.924, 2.618],
    [4.4, null, 2.634, 1.72, 2.668, 2.071, 2.616],
    [3.9, null, 2.636, 1.74, 2.68, 2.256, 2.613],
    [3.4, null, 2.638, 1.78, 2.69, 2.44, 2.61],
    [2.9, null, 2.638, 1.85, 2.69, 2.646, 2.598],
    [2.1, null, 2.638, 1.95, 2.685, 2.976, 2.571],
    [1.8, null, 2.638, 2, 2.68, 3.1, 2.56],
    [1.4, null, 2.636, 2.05, 2.67, 3.19, 2.552],
    [GLOVE_SEAM, null, 2.63, 2.05, 2.652, 3.19, 2.545],
    [0.4, null, 2.57, 1.95, 2.61, 2.908, 2.53],
    // Behind the spine the inner edge crosses the deck, sunk into it, then runs aft just inside the
    // deck's side (half-breadth 1 m) while the skin comes down onto the nacelle.
    [-0.15, 0.16, 2.416, 1.75, 2.555, 2.54, 2.5],
    [-0.4, 0.43, 2.412, 1.68, 2.532, 2.37, 2.48],
    [-0.64, 0.554, 2.405, 1.6, 2.51, 2.21, 2.46],
    [-1.25, 0.857, 2.4, 1.5, 2.45, 2.18, 2.38],
    [-1.54, 0.985, 2.385, 1.5, 2.4, 2.14, 2.325],
  ];
/** Plan position to skin height: rows of [x, y, z], fuselage to outer edge, nose to tail. */
const gloveRows = (side) => {
  const lip = nacelleRing(99, side),
    tail = nacelleRing(FAIRING_END, side),
    across = (z, xi, xc, xo, height) =>
      [0, 1 / 3, 2 / 3, 1, 1.3, 1.55, 1.78, 2].map((s) => {
        const x = s <= 1 ? xi + (xc - xi) * s : xc + (xo - xc) * (s - 1);
        return [x, height(x), z];
      });
  return [
    // The intake's upper lip is the glove's front edge, so the skin starts sunk into its rim.
    across(0, 0.98, 1.6, 1.715, (x) => crownY(lip, x) - 0.002).map(([x, y]) => [
      x,
      y,
      lipZ(y) - 0.02,
    ]),
    ...gloveSkin.map(([z, inner, yi, xc, yc, xo, yo]) => {
      const xi = inner ?? fuselageX(z, yi) - 0.03;
      return across(z, xi, xc, xo, (x) =>
        x < xc
          ? yc - (yc - yi) * ((xc - x) / (xc - xi)) ** 2
          : yc - (yc - yo) * ((x - xc) / (xo - xc)) ** 2,
      );
    }),
    across(FAIRING_END, 0.985, 1.5, 2.1, (x) => crownY(tail, x) - 0.006),
  ];
};
export function buildF14D(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('F14-gray', '#929b9f', { side: T.DoubleSide }),
    upper = mat('F14-upper', '#7b858e', { side: T.DoubleSide }),
    nose = mat('F14-radome', '#a0a4a2', { side: T.DoubleSide }),
    dark = mat('F14-seals', '#24292c'),
    intake = mat('F14-intake', '#b3b8b7', { side: T.DoubleSide }),
    metal = mat('F14-alloy', '#b4bcc0', { metalness: 0.7 }),
    exhaust = mat('F14-exhaust', '#666866', { metalness: 0.72, side: T.DoubleSide }),
    liner = mat('F14-nozzle-liner', '#2c2b28', {
      metalness: 0.3,
      roughness: 0.8,
      side: T.DoubleSide,
    }),
    glass = mat('F14-glass', '#6f878c', {
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.18,
    });
  const d = detailKit(root, 'F14-airframe'),
    bindings = [];
  const rings = stations.map(ring3d),
    index = (z) => stations.findIndex((q) => q.z === z),
    radome = index(10),
    open = [index(8.5), index(4.65)],
    outer = (i) => distinct(rings[i].filter((_, j) => j >= CAP && j <= RING - CAP));
  // Cockpit aperture from just ahead of the panel to the bulkhead behind the RIO.
  const aperture = (i, j) => i >= open[0] && i < open[1] && (j < CAP || j >= RING - CAP);
  ruledSkin(d, rings, (i, j) => (aperture(i, j) ? null : i < radome ? nose : paint));
  sheet(d, distinct(rings[0]), nose, [0, 0, 1]);
  sheet(d, distinct(rings.at(-1)), paint, [0, 0, -1]);
  d.rod([0, 2.075, 12.07], [0, 2.075, 12.3235], 0.009, metal);
  for (const z of [10, 9.3, 3.3])
    outline(
      d,
      outer(index(z)).map(([x, y, q]) => [x * 1.003, y, q]),
      0.004,
      dark,
    );
  // Anti-glare deck under the windscreen, ahead of the aperture.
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
  // Windscreen and tandem canopy, then the same arch carried aft in paint.
  const arch = ([z, w, b, t]) => ({
    z,
    points: Array.from({ length: 17 }, (_, j) => [
      Math.cos((j * Math.PI) / 16) * w,
      b + Math.sin((j * Math.PI) / 16) * (t - b),
    ]),
  });
  const cr = canopy.map(arch),
    bow = canopy.findIndex(([z]) => z === 8.15),
    mid = canopy.findIndex(([z]) => z === 6.5);
  loft(d, cr, glass, { caps: false, skip: (_, j) => j === 16 });
  loft(d, turtledeck.map(arch), paint, {
    caps: false,
    skip: (_, j) => j === 16,
  });
  sheet(
    d,
    arch(turtledeck[0]).points.map((q) => [...q, turtledeck[0][0]]),
    paint,
    [0, 0, 1],
  );
  for (const i of [bow, mid, cr.length - 1])
    outline(
      d,
      cr[i].points.map((q) => [...q, cr[i].z]),
      i === bow ? 0.03 : 0.02,
      paint,
      false,
    );
  for (const j of [0, 16])
    outline(
      d,
      cr.map((r) => [...r.points[j], r.z]),
      0.024,
      paint,
      false,
    );
  // Three-pane windscreen posts stop at the bow, leaving the canopy itself unobstructed. They
  // stand near-parallel 0.22 m either side of the centreline, framing the flat centre pane from
  // the sill to the bow (US Navy head-on photograph; the VF-33 seat view shows an upright
  // aperture). Following ring points instead ran them into the windscreen tip, an X from the seat.
  const glassAt = (z) => {
    const i = canopy.findIndex(([q]) => q <= z),
      [z0, w0, b0, t0] = canopy[i - 1],
      [z1, w1, b1, t1] = canopy[i],
      f = (z - z1) / (z0 - z1);
    return { w: w1 + (w0 - w1) * f, b: b1 + (b0 - b1) * f, t: t1 + (t0 - t1) * f };
  };
  const POST_X = 0.218,
    postFoot = 8.84;
  for (const side of [-1, 1])
    outline(
      d,
      Array.from({ length: 9 }, (_, i) => {
        const z = canopy[bow][0] + ((postFoot - canopy[bow][0]) * i) / 8,
          { w, b, t } = glassAt(z);
        return [side * POST_X, b + (t - b) * Math.sqrt(Math.max(0, 1 - (POST_X / w) ** 2)), z];
      }),
      0.014,
      paint,
      false,
    );
  for (const side of [-1, 1]) {
    // The canopy sill sits below the frame, stepping down onto the shoulder.
    outline(
      d,
      [
        [8.9, 2.808],
        [8.1, 2.908],
        [7.3, 2.933],
        [6.5, 2.958],
        [5.7, 2.996],
        [4.9, 3.014],
      ].map(([z, y]) => [side * shoulderX(z, y) * 1.003, y, z]),
      0.006,
      dark,
      false,
    );
    const lip = nacelleRing(99, side),
      flank = NACELLE_STATIONS.map((z) => nacelleRing(z, side)),
      ng = group(root, `F14-nacelle-${side}`, [side * ENGINE_X, 0, 0]),
      nd = detailKit(ng, ng.name),
      local = ([x, y, z]) => [x - side * ENGINE_X, y, z];
    ruledSkin(
      nd,
      flank.map((ring) => ring.map(local)),
      paint,
    );
    // Duct behind the raked lip; the round engine stays out of sight. The front of the duct is
    // painted light like the real intakes and the deep part falls dark. An all-black duct behind
    // the tilted, raked mouth left the lit outboard wall crossing a black parallelogram, which
    // read as a hole through the aircraft from low ahead (owner report 11-26).
    const cx = side * 1.33,
      cy = 2.05,
      back = lip.map(([x, y]) => [cx + (x - cx) * 0.8, cy + (y - cy) * 0.8, 2.4]),
      mid = lip.map((p, j) => p.map((v, n) => v + (back[j][n] - v) * 0.4)),
      lipLocal = lip.map(local),
      midLocal = mid.map(local),
      backLocal = back.map(local);
    for (let j = 0; j < lip.length; j++) {
      const k = (j + 1) % lip.length,
        inward = [cx - lip[j][0], cy - lip[j][1], 0];
      quad(nd, lipLocal[j], lipLocal[k], midLocal[k], midLocal[j], intake, inward);
      quad(nd, midLocal[j], midLocal[k], backLocal[k], backLocal[j], dark, inward);
    }
    sheet(nd, backLocal, dark, [0, 0, 1]);
    outline(nd, lipLocal, 0.024, paint);
    // Hinged ramps show under the upper lip of the mouth, in the duct's interior paint.
    quad(
      nd,
      local([side * 0.98, 2.42, 5.65]),
      local([side * 1.74, 2.52, 5.65]),
      local([side * 1.7, 2.3, 3.7]),
      local([side * 1.02, 2.2, 3.7]),
      intake,
      [0, -1, 0],
    );
    for (const z of [2.1, -1.9, -5.4])
      outline(
        nd,
        nacelleRing(z, side)
          .map(local)
          .map(([x, y, q]) => [x * 1.003, ENGINE_Y + (y - ENGINE_Y) * 1.003, q]),
        0.004,
        dark,
      );
    const circle = (r, z) => ({
      z,
      points: Array.from({ length: 24 }, (_, j) => [
        Math.sin((j * Math.PI) / 12) * r,
        ENGINE_Y + Math.cos((j * Math.PI) / 12) * r,
      ]),
    });
    // F110 nozzle closing to the SAC's 0.34 m exit at z -6.54.
    loft(nd, [circle(0.54, -6), circle(0.48, -6.25), circle(0.37, -6.54)], exhaust, {
      caps: false,
    });
    // Seen from behind the liner shows its inner face, so it is double-sided. It leaves from the
    // petals' own trailing edge: as a straight 0.34 m pipe it stood 3 cm inside the exit all
    // round, a dark ring of daylight between petals and liner.
    loft(nd, [circle(0.37, -6.54), circle(0.34, -6.1)], liner, { caps: false });
    nd.add(new T.CircleGeometry(0.35, 24).rotateY(Math.PI), dark, [0, ENGINE_Y, -6.1]);
    for (let j = 0; j < 24; j += 2) {
      const a = (j * Math.PI) / 12;
      nd.rod(
        [Math.sin(a) * 0.5, ENGINE_Y + Math.cos(a) * 0.5, -6.16],
        [Math.sin(a) * 0.375, ENGINE_Y + Math.cos(a) * 0.375, -6.53],
        0.006,
        metal,
      );
    }
    nd.finish();
    // Fixed glove and overwing fairing in the body's own paint: one skin from the intake lip to the
    // nacelle behind the wing. The glove used to be a closed airfoil slab lying on the deck, with a
    // step along the fuselage and across its trailing edge, in a second gray that no livery
    // painted (owner report 12-22). D-model glove vanes are omitted.
    const glove = gloveRows(side),
      OUT = glove[0].length - 1,
      // Where the underside meets the nacelle (ahead of the lip) or the lip's leading edge. The
      // real glove is closed: its lower skin sweeps from the sharp leading edge down into the
      // nacelle side, then onto the lip. Without it the glove overhung an open pocket that showed
      // the sky through it from low ahead (owner report 11-26).
      gloveFoot = (z) => {
        if (z <= 3.2) {
          const f = (3.2 - z) / (3.2 - 1.4);
          return [2.05 + (3.19 - 2.05) * f, 2.3 + (2.34 - 2.3) * f, z];
        }
        const f = (z - 3.2) / (6.03 - 3.2),
          y = 2.24 + 0.3 * f;
        return [lookup(column(nacelle, 2), z) + 0.02, y, z];
      },
      // Aft of the lip's corner the wing's slot is open; the skin's edge just returns under itself.
      slot = glove.findIndex((row) => row[0][2] < 1.4);
    ruledSkin(
      d,
      glove.map((row, i) => {
        const [x, y, z] = row[OUT],
          thick = i < slot ? 0.012 : 0.022,
          [fx, fy] = row[OUT - 2],
          foot = i < slot ? gloveFoot(z) : [fx, fy - 0.03, z];
        return [...row, [x, y - thick, z], foot].map(([px, py, pz]) => [side * px, py, pz]);
      }),
      (i, j) => (j === OUT + 2 || (j === OUT + 1 && i === slot - 1) ? null : paint),
    );
    // Hinge seam between the glove and the fairing.
    outline(
      d,
      glove[glove.findIndex((row) => row[0][2] === GLOVE_SEAM)].map(([x, y, z]) => [
        side * x,
        y + 0.001,
        z,
      ]),
      0.004,
      dark,
      false,
    );
    // Lower glove lip: the wing slides between the two.
    wing(
      d,
      [
        [side * 2.05, 2.27, 3.2, -1.82, 0.05],
        [side * 3.19, 2.33, 1.4, 0.85, 0.02],
      ],
      paint,
    );
    // Wing plane sits at the fuselage side, well below the glove top; the panel droops outboard.
    const pivot = [side * 2.8, 2.4, 1.25],
      wg = group(root, `F14-wing-${side}`, pivot),
      wd = detailKit(wg, wg.name);
    const toLocal = (x, y, z) => [side * x - pivot[0], y - pivot[1], z - pivot[2]];
    const edge = (x) => {
      const t = (x - 3.69) / (9.22 - 3.69),
        le = 1.445 - 2.143 * t,
        te = -1.612 - 0.306 * t;
      return { le, te, y: 2.38 - 0.095 * t, h: te + (le - te) * 0.26 };
    };
    const ws = [
      [2.65, 2.4, 1.848, -1.555, 0.12],
      [3.45, 2.39, 1.538, -1.6, 0.1],
      [7.7, 2.31, -0.109, -1.834, 0.055],
      [9.22, 2.285, -0.698, -1.918, 0.03],
      [9.55, 2.28, -1.05, -1.93, 0.02],
      [9.77315, 2.28, -1.62, -1.95, 0.01],
    ];
    // Main wing ends at the hinge line; separately animated trailing-edge flaps.
    wing(
      wd,
      ws.map(([x, y, le, te, h]) => {
        const p = toLocal(x, y, le);
        return [p[0], p[1], p[2], te + (le - te) * 0.26 - pivot[2], h];
      }),
      paint,
    );
    // Inboard of the flaps the trailing edge runs on to the fairing's side (SAC plan view). The
    // wing used to stop at the hinge line here, open to the ground beside the nacelle. Its front
    // corner stays under the glove when the wing sweeps.
    wing(
      wd,
      [
        [2.08, 2.335, 0.3, -1.55, 0.035],
        [2.64, 2.4, 0.2, -1.555, 0.035],
        [2.67, 2.4, -0.58, -1.555, 0.02],
        [3.45, 2.39, -0.7, -1.6, 0.018],
      ].map(([x, y, le, te, h]) => {
        const p = toLocal(x, y, le);
        return [p[0], p[1], p[2], te - pivot[2], h];
      }),
      paint,
    );
    // The fixed wing's own upper skin at a plan position, ahead of the flap hinge line.
    const skinY = (x, z) => {
      let k = 0;
      while (k < ws.length - 2 && x > ws[k + 1][0]) k++;
      const p = ws[k],
        q = ws[k + 1],
        f = Math.max(0, Math.min(1, (x - p[0]) / (q[0] - p[0]))),
        [y, le, te, hh] = [1, 2, 3, 4].map((n) => p[n] + (q[n] - p[n]) * f),
        back = te + (le - te) * 0.26,
        z75 = back + (le - back) * 0.25,
        z25 = le - (le - back) * 0.25;
      if (z >= z25) return y + (hh * (le - z)) / (le - z25);
      return z <= z75
        ? y + (0.52 * hh * (z - back)) / (z75 - back)
        : y + hh * (0.52 + (0.48 * (z - z75)) / (z25 - z75));
    };
    for (let j = 0; j < 3; j++) {
      const lo = [3.45, 5.6, 7.7][j],
        hi = [5.6, 7.7, 9.4][j];
      const a = edge(lo),
        b = edge(hi),
        fg = group(
          wg,
          `F14-flap-${side}-${j}`,
          toLocal((lo + hi) / 2, (a.y + b.y) / 2, (a.h + b.h) / 2),
        ),
        fd = detailKit(fg, fg.name);
      wing(
        fd,
        [
          [
            side * (lo - (lo + hi) / 2),
            a.y - (a.y + b.y) / 2,
            a.h - (a.h + b.h) / 2,
            a.te - (a.h + b.h) / 2,
            0.018,
          ],
          [
            side * (hi - (lo + hi) / 2),
            b.y - (a.y + b.y) / 2,
            b.h - (a.h + b.h) / 2,
            b.te - (a.h + b.h) / 2,
            0.012,
          ],
        ],
        paint,
      );
      fd.finish();
      bindings.push({
        node: fg.name,
        source: 'flapPosition',
        property: 'rotation',
        axis: 'x',
        scale: -0.45,
      });
      // Spoilers lie flush on the upper skin just ahead of the flaps until roll input raises
      // them. They were level slabs 4-7 cm above the drooping wing, stepped from panel to panel,
      // and read as deployed at rest (owner report 11-26).
      const corner = (x, aft) => {
          const z = edge(x).h + (aft ? 0.04 : 0.35);
          return [x, skinY(x, z) + 0.004, z];
        },
        x0 = lo + 0.02,
        x1 = hi - 0.02,
        hingeAt = [
          (x0 + x1) / 2,
          (corner(x0)[1] + corner(x1)[1]) / 2,
          (corner(x0)[2] + corner(x1)[2]) / 2,
        ],
        sp = group(wg, `F14-spoiler-${side}-${j}`, toLocal(...hingeAt)),
        sd = detailKit(sp, sp.name),
        rel = ([x, y, z]) => {
          const p = toLocal(x, y, z),
            o = toLocal(...hingeAt);
          return [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
        };
      quad(
        sd,
        rel(corner(x0)),
        rel(corner(x1)),
        rel(corner(x1, true)),
        rel(corner(x0, true)),
        upper,
        [0, 1, 0],
      );
      sd.finish();
      bindings.push({
        node: sp.name,
        source: side === 1 ? 'leftSpoiler' : 'rightSpoiler',
        property: 'rotation',
        axis: 'x',
        scale: 0.55,
      });
    }
    // Chord seams, the leading-edge seam and the fastener row lie on the wing's own skin. At
    // fixed heights over the section they stood up to 7 cm above the thin outer panel (and the
    // chord seams ran on over the flaps), with sky under them from ahead and behind.
    const onSkin = (x, z) => toLocal(x, skinY(x, z) + 0.003, z);
    for (const [x, , le, te] of ws.slice(1, 3)) {
      const back = te + (le - te) * 0.26,
        quarter = (le - back) / 4;
      outline(
        wd,
        [le - 0.15, le - quarter, back + quarter, back + 0.01].map((z) => onSkin(x, z)),
        0.004,
        dark,
        false,
      );
    }
    outline(
      wd,
      ws.slice(0, 4).map(([x, , le]) => onSkin(x, le - 0.01)),
      0.005,
      dark,
      false,
    );
    // The spoilers wear the wing's paint, so the gap around each one is what shows them.
    for (const [lo, hi] of [
      [3.47, 5.58],
      [5.62, 7.68],
      [7.72, 9.38],
    ])
      outline(
        wd,
        [
          [lo, 0.35],
          [hi, 0.35],
          [hi, 0.04],
          [lo, 0.04],
        ].map(([x, ahead]) => onSkin(x, edge(x).h + ahead)),
        0.004,
        dark,
      );
    for (let j = 0; j < 25; j++) {
      const x = 3.5 + j * 0.24;
      wd.add(new T.SphereGeometry(0.006, 4, 3), metal, onSkin(x, edge(x).le - 0.2));
    }
    wd.finish();
    bindings.push({
      node: wg.name,
      source: 'sweepAngle',
      property: 'rotation',
      axis: 'y',
      scale: side,
      responseSeconds: 1,
    });
    // All-moving stabilators low on the nacelle, 32 ft 8.5 in overall span.
    const tg = group(root, `F14-stabilator-${side}`, [side * 2.2, 1.78, -4.9]),
      td = detailKit(tg, tg.name);
    wing(
      td,
      [
        [0, 0, 2.33, -1.45, 0.085],
        [side * 2.21, -0.02, -0.28, -1.88, 0.04],
        [side * 2.52, -0.02, -0.7, -1.76, 0.03],
        [side * 2.785, -0.02, -1.15, -1.25, 0.01],
      ],
      upper,
    );
    td.finish();
    bindings.push({
      node: tg.name,
      source: side === 1 ? 'tailLeft' : 'tailRight',
      property: 'rotation',
      axis: 'x',
      scale: 1,
    });
    // Stabilator root fairing on the nacelle's flank, 1.5 cm inboard of the root rib, back to the
    // nozzle. The nacelle tapers in from z -4 while the root rib runs straight, which left a
    // slot widening to 0.2 m between them ahead of the nozzle.
    loft(
      d,
      [
        [-3.9, 2.185, 1.87, 1.69],
        [-6, 2.185, 1.87, 1.69],
        [-6.3, 1.9, 1.8, 1.76],
      ].map(([z, outer, top, bottom]) => ({
        z,
        points: [
          [side * 1.8, top],
          [side * outer, top],
          [side * outer, bottom],
          [side * 1.8, bottom],
        ],
      })),
      paint,
    );
    // Twin fins canted five degrees. Root spacing and the annotated 128in tip spacing both fix the
    // plane: 1.39 m out at the nacelle, 1.60 m at the tip.
    const FIN_BASE = 2.38,
      FIN_Z = -4.4,
      HINGE_Y = 2.45,
      HINGE_Z = -4.76,
      HINGE_DY = 2.17,
      HINGE_DZ = -1.56,
      fin = group(root, `F14-fin-${side}`, [side * 1.37, FIN_BASE, FIN_Z]);
    fin.rotation.z = -side * 0.0873;
    const f = detailKit(fin, fin.name);
    const contour = [
      [2.25, -1.9],
      [2.45, -2.2],
      [2.63, -3.1],
      [2.76, -3.23],
      [4.87, -5.72],
      [4.895, -5.85],
      [4.895, -6.79],
      [4.84, -6.79],
      [4.62, -6.76],
      [4.62, -6.32],
      [HINGE_Y, HINGE_Z],
      // The fin's fixed foot runs on aft under the rudder, down into the nacelle and nozzle
      // crown. The fin used to end at the hinge, leaving the rudder's lower edge 3 to 20 cm
      // above the nacelle with sky under it from the side.
      [2.4, -6.06],
      [2.12, -6.06],
      [2.25, HINGE_Z],
    ].map(([y, z]) => [0, y - FIN_BASE, z - FIN_Z]);
    for (const x of [-0.045, 0.045])
      sheet(
        f,
        contour.map(([a, b, c]) => [a + x, b, c]),
        upper,
        [Math.sign(x), 0, 0],
      );
    for (let j = 0; j < contour.length; j++)
      quad(
        f,
        contour[j].map((v, i) => v + (i === 0 ? -0.045 : 0)),
        contour[(j + 1) % contour.length].map((v, i) => v + (i === 0 ? -0.045 : 0)),
        contour[(j + 1) % contour.length].map((v, i) => v + (i === 0 ? 0.045 : 0)),
        contour[j].map((v, i) => v + (i === 0 ? 0.045 : 0)),
        upper,
        [0, 1, 0],
      );
    // The rudder hinge runs up the fin's sweep, so the group is tilted to put local y on it.
    const hg = group(fin, `F14-rudder-hinge-${side}`, [0, HINGE_Y - FIN_BASE, HINGE_Z - FIN_Z]),
      tilt = Math.atan2(HINGE_DZ, HINGE_DY);
    hg.rotation.x = tilt;
    const rg = group(hg, `F14-rudder-${side}`),
      rd = detailKit(rg, rg.name),
      hingeLocal = ([y, z]) => {
        const dy = y - HINGE_Y,
          dz = z - HINGE_Z;
        return [
          0,
          dy * Math.cos(tilt) + dz * Math.sin(tilt),
          -dy * Math.sin(tilt) + dz * Math.cos(tilt),
        ];
      };
    sheet(
      rd,
      [
        [2.45, -4.76],
        [4.6, -6.3],
        [4.6, -6.73],
        [2.42, -6.06],
      ].map(hingeLocal),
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
    f.finish();
    // Ventral fins hang under the engines, not outboard of them.
    sheet(
      d,
      [
        [side * 1.45, 1.2, -1.5],
        [side * 1.45, 0.43, -1.87],
        [side * 1.45, 0.86, -4.35],
        [side * 1.45, 1.2, -4.6],
      ],
      upper,
      [side, 0, 0],
    );
    // D-model dual chin optics beneath the forward fuselage.
    const cg = group(root, `F14-chin-${side}`, [side * 0.15, 1.5, 9.66]),
      cd = detailKit(cg, cg.name);
    cd.add(new T.CylinderGeometry(0.135, 0.125, 1.18, 12).rotateX(Math.PI / 2), upper, [0, 0, 0]);
    cd.add(new T.CircleGeometry(0.11, 20), dark, [0, 0, 0.595]);
    cd.box([0.1, 0.12, 0.9], [0, 0.13, -0.04], upper);
    cd.finish();
    // The long nose-gear bay door hangs below the keel when the gear is down.
    const dg = group(root, `F14-nose-door-${side}`, [side * 0.27, 1.66, 8.19]),
      dd = detailKit(dg, dg.name);
    dd.box([0.03, 0.37, 1.76], [0, -0.185, 0], paint);
    dd.finish();
    bindings.push({
      node: dg.name,
      source: 'gear',
      property: 'rotation',
      axis: 'z',
      scale: (side * Math.PI) / 2,
      offset: (-side * Math.PI) / 2,
    });
  }
  // Pancake deck, tunnel roof and beavertail between the nacelles.
  ruledSkin(
    d,
    centerBody.map(([z, h, t, b]) => [
      [h, t, z],
      [h, b, z],
      [-h, b, z],
      [-h, t, z],
    ]),
    paint,
  );
  d.rod([0, 1.86, -6.56], [0, 1.86, -6.79], 0.05, dark);
  // Sturdy naval undercarriage: twin nose wheels, single large main wheels and braces.
  for (const [name, x, z, r, w] of [
    ['nose', 0, 7.01929, 0.23, 0.13],
    ['left', 2.5019, 0, 0.48, 0.27],
    ['right', -2.5019, 0, 0.48, 0.27],
  ]) {
    const noseGear = name === 'nose',
      gy = noseGear ? 1.76 : 2.3,
      g = group(root, `F14-gear-${name}`, [x, gy, z]),
      gd = detailKit(g, g.name);
    const wheel = (xx) => {
      gd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), dark, [xx, r - gy, 0]);
      for (const side of [-1, 1]) {
        gd.add(new T.CylinderGeometry(r * 0.56, r * 0.56, 0.018, 20).rotateZ(Math.PI / 2), metal, [
          xx + side * (w / 2 + 0.008),
          r - gy,
          0,
        ]);
        for (let j = 0; j < 8; j++) {
          const a = (j * Math.PI) / 4;
          gd.add(new T.SphereGeometry(0.02, 6, 4), dark, [
            xx + side * (w / 2 + 0.02),
            r - gy + Math.sin(a) * r * 0.38,
            Math.cos(a) * r * 0.38,
          ]);
        }
      }
    };
    if (noseGear) {
      wheel(-0.23);
      wheel(0.23);
      gd.rod([-0.23, r - gy, 0], [0.23, r - gy, 0], 0.03, metal);
    } else wheel(0);
    // Main legs lean up and inboard into the nacelle; the nose leg stands upright.
    // The nose leg runs down to its axle (it stopped 5 cm above it, leaving the wheel pair free).
    const top = noseGear ? [0, 0, 0] : [-Math.sign(x) * 0.62, -0.72, 0],
      foot = [0, r - gy + (noseGear ? 0 : 0.08), 0],
      // A point on the leg's axis at a height, set back by `aft`.
      onLeg = (y, aft = 0) => [(top[0] * (foot[1] - y)) / (foot[1] - top[1]), y, -aft];
    gd.rod(top, foot, noseGear ? 0.055 : 0.075, metal);
    gd.rod([noseGear ? 0 : -Math.sign(x) * 0.7, -0.5, -0.6], [0, r - gy + 0.2, 0], 0.045, paint);
    // Torque link behind the leg with both ends on it. It was hung from fixed points under the
    // pivot: the nose link's upper end stood 6 cm behind its strut, and on the leaning main legs
    // the whole link floated above the wheel, 0.4 m outboard of the leg. The main link sits on
    // the stretch of leg between the door and the tyre.
    const [linkTop, linkKnee, linkFoot, linkAft] = noseGear
      ? [-0.45, -0.85, -1.08, 0.35]
      : [-1.1, -1.21, -1.32, 0.24];
    gd.rod(onLeg(linkTop, 0.06), onLeg(linkKnee, linkAft), 0.033, metal);
    gd.rod(onLeg(linkKnee, linkAft), onLeg(linkFoot, 0.06), 0.033, metal);
    // Main legs carry a forward drag brace from the lower strut up to the lower glove. Its foot
    // is on the leg; it used to start in the air above the wheel, beside the link.
    if (!noseGear) gd.rod(onLeg(r - gy + 0.62, -0.02), [0, -0.02, 0.95], 0.05, metal);
    if (!noseGear) gd.box([0.035, 0.6, 0.9], [-Math.sign(x) * 0.42, -0.95, -0.1], paint);
    if (noseGear) {
      const bar = group(g, 'F14-launch-bar', [0, r - gy + 0.2, 0]);
      const bd = detailKit(bar, bar.name);
      bd.rod([0, 0, 0], [0, -0.08, 0.85], 0.045, metal);
      bd.finish();
      bindings.push({
        node: bar.name,
        source: 'gear',
        property: 'rotation',
        axis: 'x',
        scale: Math.PI / 2,
        offset: -Math.PI / 2,
      });
    }
    gd.finish();
    // Stowed, the legs and wheels fit no bay in this shell (main wheels hung below the tunnel
    // and through the lower glove, nose wheels and braces below the keel): like the MiG-29's,
    // they are hidden once up, behind the closed bay doors, and swing in transit only.
    bindings.push(
      {
        node: g.name,
        source: 'gear',
        property: 'rotation',
        axis: noseGear ? 'x' : 'z',
        scale: noseGear ? Math.PI / 2 : Math.sign(x) * 1.35,
        offset: noseGear ? -Math.PI / 2 : Math.sign(x) * -1.35,
      },
      { node: g.name, source: 'gearExposed', property: 'visible', scale: 1 },
    );
  }
  const hook = group(root, 'arresting-hook', [0, 1.9, -4.8]);
  const hd = detailKit(hook, 'hook-skin');
  hd.rod([0, 0, 0], [0, -0.25, -1.7], 0.04, metal);
  hd.rod([0, -0.25, -1.7], [0, -0.15, -1.82], 0.055, metal);
  hd.finish();
  for (const side of [-1, 1]) {
    // Access seams and selected fastener rows are geometry, never photographic textures.
    for (const [z, y, w, h] of [
      [8.9, 2.3, 0.42, 0.25],
      [6.8, 2.1, 0.72, 0.28],
    ]) {
      const x = side * shoulderX(z, 2.55) * 1.004;
      outline(
        d,
        [
          [x, y - h / 2, z - w / 2],
          [x, y + h / 2, z - w / 2],
          [x, y + h / 2, z + w / 2],
          [x, y - h / 2, z + w / 2],
        ],
        0.004,
        dark,
      );
    }
    for (let j = 0; j < 20; j++) {
      const z = 4.9 + j * 0.2;
      d.add(new T.SphereGeometry(0.006, 4, 3), metal, [side * shoulderX(z, 2.8) * 1.002, 2.8, z]);
    }
    // Stencils lie on the flank at its greatest breadth; at a fixed 0.785 m they hung 3.5 cm off
    // the skin and cast their own shadow on it.
    const decal = group(root, `F14-stencil-${side}`, [
      side * (lookup(breadth, 7.75) + 0.006),
      2.44,
      7.75,
    ]);
    decal.rotation.y = (side * Math.PI) / 2;
    const dd = detailKit(decal, decal.name);
    dd.text('RESCUE', [0, 0, 0], 0.045, 0, d.yellow);
    dd.text('DANGER', [0, -0.13, 0], 0.04, 0, d.red);
    dd.finish();
  }
  d.finish();
  const {
    stations: controlStations,
    hud,
    ...interior
  } = f14Cockpits(root, {
    paint,
    dark,
    metal,
    glass,
  });
  Object.assign(interior.derived, {
    sweepSpeed: { op: 'subtract', args: ['trueAirspeed', 140] },
    sweepFractionRaw: { op: 'divide', args: ['sweepSpeed', 160] },
    sweepFraction: { op: 'clamp', args: ['sweepFractionRaw', 0, 1] },
    sweepAngle: {
      op: 'multiply',
      args: ['sweepFraction', (48 * Math.PI) / 180],
    },
    sweepDeltaDegrees: { op: 'multiply', args: ['sweepFraction', 48] },
    sweepDegrees: { op: 'add', args: [20, 'sweepDeltaDegrees'] },
    negativeRoll: { op: 'multiply', args: ['rollInput', -1] },
    leftSpoiler: { op: 'max', args: ['negativeRoll', 0] },
    rightSpoiler: { op: 'max', args: ['rollInput', 0] },
    pitchDeflection: { op: 'multiply', args: ['pitchInput', 0.3] },
    rollDeflection: { op: 'multiply', args: ['rollInput', 0.12] },
    tailLeft: { op: 'subtract', args: ['pitchDeflection', 'rollDeflection'] },
    tailRight: { op: 'add', args: ['pitchDeflection', 'rollDeflection'] },
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...f14Frame(), controlStations },
    enginePoints: [
      { id: 'engine-1', position: [ENGINE_X, ENGINE_Y, -5.5] },
      { id: 'engine-2', position: [-ENGINE_X, ENGINE_Y, -5.5] },
    ],
    visual: {
      rotors: [],
      gearNodes: [],
      flaps: [],
      ailerons: [],
      animation: { bindings },
      interior,
      hud,
    },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

function f14Cockpits(root, m) {
  let hudOutline;
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'F14-cabin'),
    ins = instrumentGeometry(cabin, 'F14', { style: 'military' });
  // Dark gull grey plates and walls round black instruments, consoles and padded coamings
  // (the VF-2 F-14D photograph in the reference sheet).
  const { bindings, derived } = ins,
    panel = mat('F14-panel', '#596165', { side: T.DoubleSide }),
    wall = mat('F14-wall', '#565d61', { roughness: 0.85, side: T.DoubleSide }),
    deckBlack = mat('F14-console', '#1f2325', { roughness: 0.85, side: T.DoubleSide }),
    floorGrey = mat('F14-floor', '#383e42', { roughness: 0.9, side: T.DoubleSide }),
    sill = mat('F14-sill', '#3a4043', { roughness: 0.8, side: T.DoubleSide }),
    cowl = mat('F14-cowl', '#25282a', { roughness: 0.95, side: T.DoubleSide }),
    black = mat('F14-case', '#1b1f21', { roughness: 0.7 }),
    P = partPalette();
  root.userData.cabinLining = {
    frame: '#4a5155',
    ceiling: '#4a5155',
    wall: '#565d61',
    floor: '#383e42',
  };
  const sources = Object.fromEntries(
    [
      'airspeed',
      'pitch',
      'roll',
      'yaw',
      'verticalSpeed',
      'altitudeAGL',
      'angleOfAttack',
      'gearPosition',
      'flapPosition',
    ].map((k) => [
      { airspeed: 'trueAirspeed', gearPosition: 'gear' }[k] ?? k,
      { component: 'aircraftState', path: [k] },
    ]),
  );
  sources.altitude = { component: 'transform', path: ['pos', 1] };
  for (const i of [1, 2])
    sources[`engine${i}`] = { component: 'aircraftState', path: ['engines', `engine-${i}`, 'rpm'] };
  for (const [key, property] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[key] = { component: 'aircraftInput', path: [property] };
  Object.assign(derived, {
    knots: { op: 'multiply', args: ['trueAirspeed', 1.9438444924406] },
    feet: { op: 'multiply', args: ['altitude', 3.2808398950131] },
    altitudeHundreds: { op: 'modulo', args: ['feet', 1000] },
    // Radar height in thousands of feet; the needle stops at the top of its scale above 5,000 ft.
    radarThousands: { op: 'multiply', args: ['altitudeAGL', 0.0032808398950131] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 196.85039370079] },
    headingRaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['headingRaw', Math.PI * 2] },
    headingDegrees: { op: 'multiply', args: ['trueHeading', 180 / Math.PI] },
    aoaDegrees: { op: 'multiply', args: ['angleOfAttack', 180 / Math.PI] },
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
  });
  // A quantity the simulation lacks: what the gauge reads with the engine stopped and running.
  const steady = (value) => [
    [0, value],
    [1, value],
  ];
  const round = (label, spot, r, top, ticks, caption, scale, labels) =>
    ins.dial(
      label,
      spot,
      r,
      'engine1',
      [
        [0, -2.4],
        [top, 2.4],
      ],
      ticks,
      caption,
      { reads: scale, tickLabels: labels, numeralHeight: 0.26 },
    );
  // Coordinates are measured from the two different normalized foldouts (FO-3 / FO-4).
  for (const rear of [false, true]) {
    const prefix = rear ? 'RIO' : 'pilot',
      k = rear ? 0.002 : 0.0018,
      cx = rear ? 862 : 754,
      cy = rear ? 420 : 400,
      y0 = rear ? 2.78 : 2.94,
      z = rear ? 6.5 : 8.28;
    const at = (u, v, dz = 0) => [(cx - u) * k, y0 - (v - cy) * k, z + dz];
    const edge = rear
      ? [
          [635, 430],
          [650, 325],
          [737, 325],
          [737, 232],
          [986, 232],
          [986, 325],
          [1031, 322],
          [1078, 360],
          [1088, 428],
          [946, 440],
          [946, 485],
          [921, 499],
          [800, 499],
          [776, 480],
          [776, 431],
        ]
      : [
          [535, 450],
          [540, 369],
          [579, 326],
          [634, 304],
          [686, 330],
          [806, 330],
          [863, 304],
          [908, 326],
          [962, 389],
          [977, 448],
          [904, 459],
          [699, 459],
          [688, 451],
        ];
    const box = (u, v, w, h, material = black, depth = 0.015) =>
      d.box([w * k, h * k, depth], at(u, v, -0.03 + depth / 2), material);
    /** A unit on the panel's face, given in foldout pixels. */
    const unit = (name, u, v, w, h, options, dz = -0.001) =>
      controlPanel(cabin, `F14-${prefix}-${name}`, {
        at: at(u, v, dz),
        rotation: [0, 0, 0],
        size: [w * k, h * k],
        look: CONSOLE,
        ...options,
      });
    const display = (label, u, v, w, h, page) =>
      octagonScreen(cabin, `F14-${prefix}-${label}`, {
        at: at(u, v, -0.012),
        size: [w * k, h * k],
        lit: 0.134,
        options: { page, style: 'mono', engine: 'fighter' },
      });
    sheet(
      d,
      edge.map((p) => at(...p)),
      panel,
      [0, 0, -1],
    );
    rivets(
      d,
      edge.filter((_, i) => i % 2 === 0).map((p) => at(...p, -0.001)),
      m.metal,
      0.0045,
    );
    // Black glareshield hood over the windscreen floor (cockpit-fit windscreenHood). The VF-33
    // seat view shows the outside straight down to the HUD unit; here the sill rails met in a
    // shallow V at the windscreen tip above the HUD body. Edges sit inside the 24 mm sill rail.
    if (!rear) {
      windscreenHood(
        d,
        canopy,
        [
          [8.28, 3.13],
          [8.37, 3.15],
          [8.45, 3.162],
          [8.6, 3.125],
          [8.75, 3.095],
          [8.9, 3.055],
          [9, 2.995],
        ],
        cowl,
        {
          brow: edge.slice(1, 9).map((p) => at(...p)),
          deck: canopy[1][2] + 0.006,
          inset: 0.006,
          lift: 0.0235,
        },
      );
      // Its padded lip, the thick edge the pilot sees over the instruments.
      const lip = Array.from({ length: 13 }, (_, i) => {
        const a = (i / 12) * Math.PI,
          c = Math.cos(a),
          s = Math.sin(a);
        return [
          0.394 * Math.sign(c) * Math.pow(Math.abs(c), 0.5),
          3.02 + 0.112 * Math.pow(Math.max(0, s), 0.5),
        ];
      });
      hood(d, {
        edge: lip,
        z,
        over: 0.045,
        thick: 0.022,
        front: lip.map(([x, y]) => [x * 0.99, y + 0.012, z + 0.03]),
        material: cowl,
      });
    } else {
      // The deep padded coaming over the RIO's panel, closed forward behind the pilot's seat.
      const lip = [
          [0.452, 2.79],
          [0.44, 2.97],
          [0.29, 3.02],
          [0.262, 3.156],
          [-0.262, 3.156],
          [-0.29, 3.02],
          [-0.42, 2.98],
          [-0.452, 2.79],
        ],
        ahead = lip.map(([x, y]) => [x, Math.min(y, 3.1) - 0.05, z + 0.24]);
      hood(d, { edge: lip, z, over: 0.075, thick: 0.03, front: ahead, material: cowl });
      sheet(d, [...ahead, [-0.47, 2.0, z + 0.24], [0.47, 2.0, z + 0.24]], deckBlack, [0, 0, 1]);
    }
    ins.attitude(
      `${prefix}-standby`,
      rear ? at(708, 356, -0.004) : at(668, 356, -0.004),
      rear ? 0.038 : 0.041,
    );
    const speed = rear ? [667, 405, 18] : [581, 379, 18],
      alt = rear ? [710, 405, 18] : [581, 418, 18],
      vsi = rear ? [667, 365, 17] : [621, 379, 18];
    ins.dial(
      `${prefix}-airspeed`,
      at(speed[0], speed[1], -0.004),
      speed[2] * k,
      'knots',
      [
        [0, 0],
        [100, 0.65],
        [200, 1.7],
        [400, 3.4],
        [600, 4.6],
        [800, 5.5],
      ],
      [0, 100, 200, 400, 600, 800],
      'TAS',
      {
        tickLabels: { 0: 0, 100: 1, 200: 2, 400: 4, 600: 6, 800: 8 },
        minorStep: 20,
      },
    );
    ins.dial(
      `${prefix}-altimeter`,
      at(alt[0], alt[1], -0.004),
      alt[2] * k,
      'altitudeHundreds',
      [
        [0, 0],
        [1000, Math.PI * 2],
      ],
      [0, 100, 200, 300, 400, 500, 600, 700, 800, 900],
      'FEET',
      {
        period: Math.PI * 2,
        tickLabels: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i * 100, i])),
      },
    );
    ins.dial(
      `${prefix}-vertical-speed`,
      at(vsi[0], vsi[1], -0.004),
      vsi[2] * k,
      'verticalFpm',
      [
        [-6000, -Math.PI / 2],
        [0, Math.PI / 2],
        [6000, 1.5 * Math.PI],
      ],
      [-6000, -4000, -2000, 0, 2000, 4000, 6000],
      'FPM',
      {
        tickLabels: {
          '-6000': -6,
          '-4000': -4,
          '-2000': -2,
          0: 0,
          2000: 2,
          4000: 4,
          6000: 6,
        },
      },
    );
    const hdg = rear ? [673, 454, 21] : [667, 415, 24];
    ins.directional(`${prefix}-HSI`, at(hdg[0], hdg[1], -0.004), hdg[2] * k, 'trueHeading', {
      cdi: true,
    });
    if (!rear) {
      // The pilot's two multiple display indicators: attitude under the HUD, navigation beside it.
      // The navigation page carries his moving map, so it is declared first.
      display('NAV', 866, 390, 111, 111, 'hsd');
      display('FLIGHT', 754, 393, 108, 115, 'pfd');
      // The HUD is physical glass; the client draws its collimated symbology (visual.hud).
      const hp = [
        [693, 294],
        [693, 179],
        [717, 166],
        [791, 166],
        [815, 179],
        [815, 294],
      ].map((p) => at(...p, -0.12));
      sheet(d, hp, m.glass, [0, 0, -1]);
      hudOutline = [d.root, hp];
      // A thin dark rim (a dual combiner from the D's Hornet-derived HUD), black side brackets
      // and the rear plate's top edge just below the front one's.
      outline(d, hp, 0.003, black);
      // The brackets run back from the glass to the HUD body's face, which stands 10 cm aft of it.
      for (const side of [-1, 1]) {
        const foot = at(754 + side * 63, 294, -0.12);
        d.rod(at(754 + side * 50, 300, -0.025), foot, 0.005, black);
        d.rod(foot, at(754 + side * 63, 184, -0.12), 0.004, black);
      }
      d.path(
        [
          [696, 202],
          [720, 189],
          [788, 189],
          [812, 202],
        ].map((p) => at(...p, -0.118)),
        0.0008,
        black,
      );
      box(754, 309, 103, 35, black, 0.12);
      unit('HUD-face', 754, 309, 98, 31, { rows: ['k:BRT t:MODE t:TEST k:TRIM'] }, -0.0305);
      // Angle of attack and wing sweep on vertical tapes either side of the HUD, in housings that
      // stand out past the padded lip, which would otherwise cut across the scales.
      for (const x of [656, 834]) d.box([21 * k, 59 * k, 0.075], at(x, 295, -0.042), black);
      const share = (v, low, high) => (v - low) / (high - low);
      tapeIndicator(ins, cabin, 'F14-AOA-scale', {
        at: at(656, 295, -0.085),
        size: [22 * k, 60 * k],
        face:
          artText('AOA', 0, 47, 5.6) +
          tapeScale(-10, -37, 45, [-10, 0, 10, 20, 30, 40], { size: 6 }),
        tapes: [
          {
            name: 'F14-AOA',
            x: -0.0135,
            from: -0.037,
            to: 0.045,
            source: 'aoaDegrees',
            width: 0.011,
            keys: [
              [-10, 0],
              [40, 1],
            ],
          },
        ],
      });
      tapeIndicator(ins, cabin, 'F14-sweep-scale', {
        at: at(834, 295, -0.085),
        size: [22 * k, 60 * k],
        face:
          artText('SWEEP', 0, 47, 5.6) +
          tapeScale(-10, 45, -37, [20, 30, 40, 50, 60, 70], { size: 6 }),
        tapes: [
          {
            name: 'F14-sweep-pointer',
            x: -0.0135,
            from: 0.045,
            to: -0.037,
            source: 'sweepDegrees',
            width: 0.011,
            keys: [
              [20, 0],
              [68, share(68, 20, 70)],
            ],
          },
        ],
      });
      ins.dial(
        'radar-altimeter',
        at(621, 418, -0.004),
        18 * k,
        'radarThousands',
        [
          [0, -2.4],
          [5, 2.4],
        ],
        [0, 1, 2, 3, 4, 5],
        'RADAR X1000',
        { numeralHeight: 0.26 },
      );
      ins.directional('compass', at(848, 250, -0.02), 16 * k, 'trueHeading');
      d.rod(at(848, 262, -0.012), at(846, 292, 0.02), 0.005, black);
      // Sloped knee panels continue below the main display edge.
      for (const [u, v, w, h] of [
        [610, 513, 158, 110],
        [755, 513, 122, 110],
        [895, 513, 138, 110],
      ])
        sheet(
          d,
          [
            [u - w / 2, v - h / 2],
            [u + w / 2, v - h / 2],
            [u + w / 2, v + h / 2],
            [u - w / 2, v + h / 2],
          ].map((p) => at(...p, 0.025)),
          panel,
          [0, 0, -1],
        );
      // Engine instrument group: speed, turbine temperature and fuel flow for each engine on
      // vertical tapes, the left engine's index left of each scale and the right one's right.
      const scales = [
        [
          -44,
          'RPM',
          ['', 20, 40, 60, 80, 100],
          [
            [0, 0],
            [1.1, 1],
          ],
        ],
        [
          0,
          'EGT',
          [0, 2, 4, 6, 8, 10],
          [
            [0, 0.03],
            [0.65, 0.42],
            [0.9, 0.66],
            [1, 0.86],
          ],
        ],
        [
          44,
          'FF',
          [0, 2, 4, 6, 8, 10],
          [
            [0, 0],
            [0.65, 0.1],
            [0.9, 0.42],
            [1, 0.84],
          ],
        ],
      ];
      tapeIndicator(ins, cabin, 'F14-engine-tapes', {
        at: at(641, 513, 0.006),
        size: [80 * k, 104 * k],
        face: scales
          .map(
            ([x, word, labels]) =>
              artText(word, x, -80, 6.4) +
              tapeScale(x - 13, -68, 66, labels, { side: 1, size: 6 }) +
              artLine([x + 9, 68], [x + 9, -66], 0.7, '#eceadf') +
              artText('L', x - 18, 80, 5) +
              artText('R', x + 14, 80, 5),
          )
          .join(''),
        tapes: scales.flatMap(([x, word, , keys]) =>
          [1, 2].map((engine) => ({
            name: `F14-${word}-${engine}`,
            x: (x + (engine === 1 ? -17 : 13.5)) / 1000,
            from: -0.068,
            to: 0.066,
            source: `engine${engine}`,
            keys,
          })),
        ),
      });
      const small = (label, u, v, top, scale, caption = label) =>
        round(label, at(u, v, 0.021), 10.5 * k, top, [0, top / 2, top], caption, scale, {
          0: 0,
          [top / 2]: '',
          [top]: top,
        });
      small('HYD', 562, 487, 5, [
        [0, 0],
        [0.3, 3],
        [1, 3],
      ]);
      small('OIL', 585, 487, 100, [
        [0, 0],
        [0.65, 38],
        [1, 56],
      ]);
      small('CABIN', 562, 514, 50, steady(8));
      small('NOZ', 585, 514, 100, [
        [0, 100],
        [0.65, 88],
        [0.9, 12],
        [1, 74],
      ]);
      // Under the displays: their control panel, the clock, fuel tapes and liquid oxygen.
      unit(
        'display-control',
        742,
        500,
        68,
        68,
        {
          title: 'DISPLAY CONTROL',
          rows: ['k:HUD k:VDI k:HSI', 'b:TO b:CRUISE b:A-A b:A-G b:LDG', 'K:STEER t:ILS t:TAPE'],
        },
        0.024,
      );
      ins.clock('clock', at(794, 487, 0.021), 14 * k, 9.7);
      const tank = (x, share_) =>
        artBox(x, 66 - share_ * 67, 6, share_ * 134, '#eceadf') +
        tapeScale(x + 6, -66, 68, [0, 2, 4, 6, 8, 10], { size: 6 });
      tapeIndicator(ins, cabin, 'F14-fuel-tapes', {
        at: at(870, 513, 0.006),
        size: [66 * k, 100 * k],
        face:
          artText('FUEL QTY', 0, -80, 6.4) +
          tank(-34, 0.62) +
          tank(12, 0.6) +
          artText('L', -34, 78, 5) +
          artText('R', 12, 78, 5),
        tapes: [],
      });
      unit('totalizer', 932, 474, 44, 26, { rows: ['w:TOTAL_12.4', 'w:BINGO_4.0'] }, 0.024);
      round('LOX', at(932, 515, 0.021), 14 * k, 20, [0, 5, 10, 15, 20], 'OXY LITERS', steady(14));
      unit('gear-lights', 585, 340, 38, 14, { rows: [], screws: false });
    } else {
      // Digital display on top with its key banks, the 8 in tactical display under it, and the
      // third multiple display indicator to the right (the VF-2 photograph shows all three).
      d.box([244 * k, 100 * k, 0.09], at(862, 283, 0.02), black);
      display('FLIGHT', 1017, 393, 96, 96, 'pfd');
      glassScreen(cabin, 'F14-RIO-PTID', {
        at: at(862, 420, -0.02),
        size: [0.2032, 0.2032],
        page: 'hsd',
        style: 'mono',
        engine: 'fighter',
        bezel: {
          around: { left: 0.058, right: 0.058, top: 0.05, bottom: 0.05 },
          depth: 0.03,
          colour: '#1d2123',
          keyColour: '#737b7e',
          keys: { left: 6, right: 6, top: 5, bottom: 5 },
          knobs: [
            [-0.138, 0.13, 0.009],
            [0.138, 0.13, 0.009],
            [-0.138, -0.13, 0.009],
            [0.138, -0.13, 0.009],
          ],
        },
      });
      glassScreen(cabin, 'F14-RIO-DD', {
        at: at(862, 283, -0.032),
        size: [0.128, 0.128],
        page: 'radar',
        style: 'mono',
        engine: 'fighter',
        bezel: {
          width: [0.018, 0.026],
          depth: 0.016,
          colour: '#24292b',
          keyColour: '#737b7e',
          keys: { top: 5, bottom: 5, left: 5, right: 5 },
        },
      });
      for (const side of [-1, 1])
        unit(
          `DD-keys-${side}`,
          862 - side * 82,
          283,
          76,
          94,
          {
            rows:
              side > 0
                ? ['k:VIDEO k:GAIN k:ERASE', 't:MLC t:AGC t:PRF', 'b*4', 'b*4', 'b*4']
                : ['k:BRT k:CONT k:EL', 't:AZ t:BARS t:STT', 'b*4', 'b*4', 'b*4'],
          },
          -0.0255,
        );
      glassScreen(cabin, 'F14-RIO-status', {
        at: at(862, 208, -0.04),
        size: [0.115, 0.046],
        page: 'text',
        style: 'mono',
        lines: ['IRST RDY  TCS RDY', 'DL 1  INS ALN'],
        bezel: { width: 0.012, depth: 0.05, colour: '#1d2123' },
      });
      d.rod(at(803, 222, -0.1), at(918, 222, -0.1), 0.011, black);
      for (const u of [803, 918]) d.rod(at(u, 222, -0.1), at(u, 236, 0), 0.009, black);
      unit('sensor', 738, 486, 74, 82, {
        title: 'SENSOR SLAVE',
        rows: ['K:RADAR K:IRST K:TCS', 't:SLAVE t:MAN t:AUTO'],
      });
      unit('cautions', 981, 486, 64, 86, {
        legend: 3,
        rows: [
          'c:OXY_LOW c:L_FUEL',
          'c:CABIN c:R_FUEL',
          'c:CANOPY/#79602a c:NAV_COMP',
          'c:COOL_AIR c:FUZE',
          'c:SENS_COND c:IFF',
        ],
      });
      // The pedestal between the RIO's knees: the data entry unit over the sensor hand control, a
      // display hand-controller, not a second pilot's flight stick: a short palm grip with a thumb
      // castle on a shelf under the PTID.
      beveledBox(d, [0.17, 0.2, 0.12], at(862, 560, 0.045), deckBlack, 0.006);
      unit('entry', 862, 534, 80, 58, { rows: ['w:069/12.4', 'b*6', 'b*6'] }, -0.017);
      const hc = at(862, 578, -0.09);
      d.add(place(roundedBox([0.12, 0.016, 0.13], 0.006), hc), black);
      const hcu = group(cabin, 'F14-RIO-hand-control', [hc[0], hc[1] + 0.008, hc[2] - 0.01]),
        hcd = detailKit(hcu, hcu.name);
      hcd.add(
        lathe(
          [
            [0, 0],
            [0.03, 0],
            [0.028, 0.012],
            [0.016, 0.022],
            [0, 0.024],
          ],
          12,
        ),
        P.grip,
      );
      hcd.add(
        lathe(
          [
            [0.012, 0.02],
            [0.016, 0.045],
            [0.017, 0.07],
            [0.019, 0.085],
            [0.012, 0.096],
            [0, 0.098],
          ],
          12,
        ),
        P.grip,
      );
      hcd.add(
        place(new T.CylinderGeometry(0.0045, 0.0045, 0.006, 10), [0.006, 0.097, 0.004]),
        P.red,
      );
      hcd.finish();
    }
  }
  // The tub: grey walls with flush covers, the grey sill rail with its square lock lugs, black
  // consoles. The RIO sits higher, his deck and floor a step above the pilot's.
  const rails = canopy
      .filter(([z]) => z <= 8.5 && z >= 4.65)
      .map(([z, w, y]) => [z, w - 0.012, y])
      .reverse(),
    paint = { wall, sill, deck: deckBlack, floor: floorGrey, bulkhead: wall },
    decks = [2.35, 2.42],
    floors = [1.94, 2.01];
  const front = fighterCell(cabin, d, {
    rails,
    floor: floors[0],
    deck: decks[0],
    outer: 0.52,
    inner: 0.3,
    z: { aft: 6.74, seat: 6.98, console: 8.27, front: 8.5 },
    ends: [false, false],
    ledge: {
      wide: (zz) => 0.06 - 0.03 * Math.max(0, Math.min(1, (zz - 7.8) / 0.4)),
      drop: 0.03,
      lip: 0.035,
    },
    paint,
  });
  const back = fighterCell(cabin, d, {
    rails,
    floor: floors[1],
    deck: decks[1],
    outer: 0.52,
    inner: 0.3,
    z: { aft: 4.66, seat: 5.2, console: 6.48, front: 6.74 },
    ends: [true, false],
    trim: front.trim,
    ledge: { wide: 0.06, drop: 0.03, lip: 0.035 },
    paint,
  });
  for (const side of [-1, 1])
    for (let i = 0; i < 10; i++) {
      const zz = 5.0 + i * 0.345,
        cell = zz < 6.74 ? back : front;
      sillLug(front.trim, cell.ledgeAt(side, zz, 0.034), m.metal, black, 0.9);
    }
  front.trim.finish();
  const bank = (rear, side, start, list) =>
    consolePanels(
      cabin,
      `F14-${rear ? 'RIO' : 'pilot'}-console-${side > 0 ? 'left' : 'right'}`,
      { x: side * 0.402, y: decks[rear ? 1 : 0], front: start, width: 0.172, look: CONSOLE },
      list,
    );
  bank(false, 1, 8.2, [
    [0.3, { rows: ['x'], draw: throttleSlots([-23, 42], 190, 0) }],
    [0.13, { title: 'FUEL MGMT', rows: ['t:WING t:DUMP g:FEED t:TANK'] }],
    [0.15, { title: 'AFCS', rows: ['t:PITCH t:ROLL t:YAW', 'K:ALT t:ENGAGE K:VEC'] }],
    [0.11, { title: 'INLET RAMPS', rows: ['t:L t:R k:TEMP'] }],
    [0.16, { title: 'V/UHF', rows: ['w:251.600 k:CHAN', 'k:VOL K:MODE t:SQL'] }],
    [0.13, { title: 'TACAN', rows: ['w:37_X k:CHAN k:VOL'] }],
    [0.12, { title: 'ICS', rows: ['k:VOL K:AMPL t:MIC'] }],
    [0.12, { rows: ['x b:G_VALVE x'] }],
  ]);
  bank(false, -1, 8.25, [
    [
      0.19,
      {
        legend: 3,
        rows: [
          'c:L_GEN c:R_GEN c:HYD_PRESS',
          'c:L_OIL_HOT c:R_OIL_HOT c:RUDDER',
          'c:L_FUEL c:R_FUEL c:YAW_STAB',
          'c:WING_SWP c:FLAP c:LADDER/#79602a',
          'c:BLEED c:INLET c:AUTOPLT',
        ],
      },
    ],
    [0.11, { title: 'MASTER GEN', rows: ['t:L t:EMERG t:R'] }],
    [0.09, { title: 'COMPASS', rows: ['k:LAT K:MODE'] }],
    [0.14, { rows: ['x'] }],
    [0.15, { title: 'AIR CONDITION', rows: ['k:TEMP t:AUTO', 'b:RAM b:L b:R b:BOTH'] }],
    [0.16, { title: 'MASTER LIGHT', rows: ['k:INSTR k:CONS k:FORM', 't:POS t:TAIL t:A-COL'] }],
    [0.13, { title: 'MASTER TEST', rows: ['K:TEST g:HYD_XFER'] }],
    [0.13, { title: 'OXYGEN', rows: ['d:FLOW t:ON/green'] }],
    [0.12, { title: 'ARA-63', rows: ['k:CHAN t:PWR b:BIT'] }],
  ]);
  bank(true, 1, 6.46, [
    [0.2, { title: 'SENSOR CONTROL', rows: ['K:TCS K:IRST k:FOCUS', 't:AUTO t:WIDE t:NARR'] }],
    [0.12, { title: 'LIQUID COOLING', rows: ['t:RDR t:AWG k:TEMP'] }],
    [0.16, { title: 'V/UHF', rows: ['w:251.600 k:CHAN', 'k:VOL K:MODE t:SQL'] }],
    [0.13, { title: 'TACAN', rows: ['w:37_X k:CHAN k:VOL'] }],
    [0.13, { title: 'ICS', rows: ['k:VOL K:AMPL t:MIC'] }],
    [0.13, { title: 'KY-58', rows: ['K:FILL k:VOL t:DELAY'] }],
    [0.12, { title: 'EJECT CMD', rows: ['T:MCO/yellow t:OXY'] }],
  ]);
  bank(true, -1, 6.46, [
    [0.16, { title: 'DATA LINK', rows: ['K:MODE k:ADDR', 't:PWR t:ANT t:TEST'] }],
    [0.16, { title: 'IFF', rows: ['w:1200 w:4', 't:M1 t:M2 t:M3 t:MC'] }],
    [0.13, { title: 'DECM', rows: ['K:MODE k:VOL c:STBY/#79602a'] }],
    [0.16, { title: 'AN/ALE-47', rows: ['w:30 w:60', 't:PWR K:PRGM t:BYP'] }],
    [0.16, { title: 'INTERIOR LTS', rows: ['k:INSTR k:CONS k:FLOOD', 't:TEST k:MAP'] }],
    [0.12, { title: 'MULTI STATUS', rows: ['K:SEL t:REC b:TEST'] }],
    [0.12, { title: 'POWER', rows: ['t:RDR t:TCS t:IRST'] }],
  ]);
  // On the walls: flush covers beside the pilot, circuit breakers beside the RIO.
  for (const side of [-1, 1]) {
    for (const [i, zz] of [7.12, 7.52].entries())
      wallPanel(cabin, `F14-cover-${side}-${i}`, side, front.wallAt(side, zz, 2.72), {
        size: [0.36, 0.34],
        look: GULL,
        rows: [],
      });
    wallPanel(cabin, `F14-breakers-${side}`, side, back.wallAt(side, 5.62, 2.73), {
      size: [0.3, 0.26],
      look: CONSOLE,
      title: side > 0 ? 'CIRCUIT BREAKERS' : 'CIRCUIT BREAKERS',
      draw: breakers(12, 9, 22),
      rows: [],
    });
    wallPanel(cabin, `F14-aft-cover-${side}`, side, back.wallAt(side, 6.0, 2.73), {
      size: [0.34, 0.3],
      look: GULL,
      rows: [],
    });
  }
  // The step between the two floors, and the deck behind the RIO.
  d.box([1.0, 0.07, 0.02], [0, 1.975, 6.75], wall);
  d.box([0.94, 0.62, 0.03], [0, 2.6, 5.16], wall);
  quad(
    d,
    [0.46, 2.93, 4.67],
    [0.46, 2.93, 5.17],
    [-0.46, 2.93, 5.17],
    [-0.46, 2.93, 4.67],
    floorGrey,
    [0, 1, 0],
  );
  // Martin-Baker SJU-17 NACES seats: black cushions and headbox, the yellow-and-black loop between
  // the thighs.
  const seatPaint = {
    cushion: mat('F14-cushion', '#3c423d', { roughness: 0.94 }),
    shell: mat('F14-seat-shell', '#272b2d', { roughness: 0.75 }),
    strap: mat('F14-harness', '#6e7264', { roughness: 0.95 }),
  };
  for (const [name, y, zz, floor] of [
    ['pilot', 2.52, 7.52, floors[0]],
    ['RIO', 2.64, 5.82, floors[1]],
  ]) {
    const sg = group(cabin, `F14-${name}-seat`, [0, y, zz]),
      sd = detailKit(sg, sg.name);
    crewSeat(sd, 'martin', { floor: y - floor, recline: 0.3, palette: seatPaint });
    sd.finish();
    d.box([0.36, y - floor - 0.18, 0.36], [0, (y - 0.18 + floor) / 2, zz + 0.2], black);
  }
  // Tomcat stick: a long column raked toward the pilot out of a square boot plate, the
  // B-8-family grip on top (trim hat, weapon release, trigger, nosewheel-steering button).
  const base = floors[0],
    sz = 7.6;
  const st = group(cabin, 'F14-control-stick', [0, base + 0.12, sz + 0.65]),
    dd = detailKit(st, st.name);
  d.box([0.17, 0.12, 0.17], [0, base + 0.055, sz + 0.65], black);
  dd.add(place(roundedBox([0.15, 0.012, 0.15], 0.01), [0, -0.004, 0]), black);
  stickGeometry(dd, { style: 'b8', height: 0.5, rake: -0.1, shaft: 0.0135, scale: 1.08 });
  dd.finish();
  bindings.push(
    { node: st.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.18 },
    { node: st.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.25 },
  );
  for (const side of [-1, 1]) {
    const p = group(cabin, `F14-pedal-${side}`, [side * 0.15, base + 0.1, sz + 1.01]),
      pd = detailKit(p, p.name);
    tomcatPedal(pd, side);
    pd.finish();
    bindings.push({
      node: p.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -side * 0.07,
    });
  }
  for (let j = 0; j < 2; j++) {
    // Twin throttles: the outboard (left engine) grip carries the speed brake, cage and
    // mic switches; the inboard one is a plain hand rest with the finger lift.
    const t = group(cabin, `F14-throttle-${j}`, [0.36 + j * 0.065, base + 0.4, sz + 0.45]),
      td = detailKit(t, t.name);
    tomcatThrottle(td, j === 1);
    td.finish();
    bindings.push({
      node: t.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.65,
      offset: -0.3,
    });
  }
  for (let j = 0; j < 3; j++) {
    const l = group(cabin, `F14-gear-lamp-${j}`, [
        (754 - 575 - j * 10) * 0.0018,
        2.94 + 60 * 0.0018,
        8.28 - 0.007,
      ]),
      ld = detailKit(l, l.name);
    ld.box([0.012, 0.012, 0.003], [0, 0, 0], d.green);
    ld.finish();
    bindings.push({ node: l.name, source: 'gearDown', property: 'visible', scale: 1 });
  }
  // Pilot's vertical panels either side of the knee panels, from the console tops to the main
  // panel edge: the gear and parking-brake handles on the left, the hook handle on the right. The
  // walls lean in over them towards the narrow sill, so the handles stand low and inboard.
  for (const side of [-1, 1]) {
    const plate = [
      [0.4, 2.35],
      [0.512, 2.35],
      [0.482, 2.48],
      [0.4, 2.765],
    ].map(([x, y]) => [side * x, y, 8.292]);
    sheet(d, plate, deckBlack, [0, 0, -1]);
    rivets(
      d,
      [
        [0.41, 2.37],
        [0.49, 2.37],
        [0.41, 2.7],
      ].map(([x, y]) => [side * x, y, 8.2905]),
      m.metal,
    );
    // The footwell under the knee panels runs forward to the pedals: closed walls, a floor and a
    // forward bulkhead, so the nose skin never shows past the stick.
    sheet(
      d,
      [
        [side * 0.4, 1.94, 8.29],
        [side * 0.4, 1.94, 8.96],
        [side * 0.4, 2.65, 8.96],
        [side * 0.4, 2.65, 8.29],
      ],
      wall,
      [-side, 0, 0],
    );
  }
  wallPanel(cabin, 'F14-emergency-stores', 1, front.wallAt(1, 8.12, 2.66), {
    size: [0.085, 0.062],
    look: CONSOLE,
    screws: false,
    rows: ['h:EMER_JETT/yellow'],
  });
  sheet(
    d,
    [
      [0.4, 1.94, 8.96],
      [-0.4, 1.94, 8.96],
      [-0.4, 2.65, 8.96],
      [0.4, 2.65, 8.96],
    ],
    wall,
    [0, 0, -1],
  );
  sheet(
    d,
    [
      [0.4, 1.958, 8.49],
      [0.4, 1.958, 8.96],
      [-0.4, 1.958, 8.96],
      [-0.4, 1.958, 8.49],
    ],
    floorGrey,
    [0, 1, 0],
  );
  // Close the fuselage behind the panel, its glare-shield sides and the vertical panels up to the
  // canopy sill, so no painted skin shows past the panel edge.
  cockpitBulkhead(d, root, { z: 8.37, yFrom: 2.62, yTo: 2.98, material: wall });
  d.finish();
  // Where the controls are on the pilot's side (NATOPS cockpit foldouts): landing gear and
  // parking brake handles on the left vertical panel, flap handle forward of the throttles,
  // speed brake on the outboard throttle grip, hook handle on the right vertical panel, canopy
  // control on the right wall under the sill, engine crank and fuel-control switches on the
  // right console's engine panel.
  const top = [Math.PI / 2, 0, 0],
    canopySpot = front.wallAt(-1, 7.86, 2.72);
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      at: [0.432, 2.52, 8.288],
      label: 'LDG GEAR',
      labelAt: [0, 0.036, -0.002],
      labelHeight: 0.007,
    },
    {
      action: 'brake',
      style: 'tee',
      at: [0.444, 2.42, 8.288],
      label: 'PARK BRK',
      labelAt: [0, 0.03, -0.002],
      labelHeight: 0.007,
    },
    {
      action: 'flaps',
      style: 'lever',
      height: 0.06,
      scale: 0.75,
      at: [0.452, 2.355, 8.235],
      gate: { size: [0.028, 0.07], marks: 3, upright: true },
    },
    {
      action: 'speedBrake',
      style: 'slider',
      parent: 'F14-throttle-1',
      at: [0.428, 2.541, 8.062],
      rotation: [Math.PI / 2 - 0.2, 0, 0],
    },
    {
      action: 'tailHook',
      style: 'hook',
      at: [-0.432, 2.52, 8.288],
      label: 'HOOK',
      labelAt: [0, 0.035, -0.002],
      labelHeight: 0.007,
    },
    {
      action: 'canopy',
      style: 'canopy',
      at: [canopySpot.at[0] + 0.004, canopySpot.at[1], canopySpot.at[2]],
      rotation: [0, -Math.PI / 2, 0],
      label: 'CANOPY',
      labelAt: [0, -0.03, -0.002],
      labelHeight: 0.007,
    },
    {
      action: 'engine',
      style: 'toggle',
      at: [-0.352, 2.3545, 7.79],
      rotation: top,
      label: 'CRANK',
      labelAt: [0, 0.04, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'engine',
      engine: 0,
      style: 'guarded',
      at: [-0.402, 2.3545, 7.79],
      rotation: top,
      label: 'L ENG',
      labelAt: [0, 0.04, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'engine',
      engine: 1,
      style: 'guarded',
      at: [-0.452, 2.3545, 7.79],
      rotation: top,
      label: 'R ENG',
      labelAt: [0, 0.04, -0.002],
      labelHeight: 0.0065,
    },
  ];
  return {
    nodes: ['cockpit'],
    sources,
    derived,
    bindings,
    stations,
    hud: hudSpec(...hudOutline, { profile: 'us-gen4', field: [20, 18], center: -4.9 }),
  };
}
