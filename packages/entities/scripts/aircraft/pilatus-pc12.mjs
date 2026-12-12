/** 2020 PC-12/47E NGX, MSN2001+, PT6E-67XP / Honeywell ACE.
 * Main axle datum; +Z nose, +X pilot left. POH 02406 and factory plans/photos.
 * The model-building plan contains legacy four-blade callouts; the NGX POH wins.
 */
import { aircraftPanelTools as panelTools } from '../vehicle-interiors.mjs';
import { cockpitBulkhead, cockpitLiner } from './cockpit-fit.mjs';
import {
  bar,
  contour,
  flapSelectorGeometry,
  lathe,
  loftUp,
  partPalette,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import {
  beveledBox,
  cleanGeometry,
  detailKit,
  ellipsoid,
  fittedFloor,
  group,
  loft,
  mat,
  outline,
  quad,
  sheet,
  T,
  wing,
} from './mesh-kit.mjs';

/** A tyre with rounded shoulders on a dished rim with a domed hub cap, the axle along X through
 * `at`: radius r, width w. It replaces flat cylinder-and-disc wheels. */
function wheel(d, at, r, w, tyre, rim, cap = rim) {
  const lathe = (points, segments) =>
    new T.LatheGeometry(
      points.map(([x, y]) => new T.Vector2(x, y)),
      segments,
    ).rotateZ(Math.PI / 2);
  d.add(
    lathe(
      // Listed from the -Y bead round to the +Y bead so the lathe faces point outward.
      [
        [r * 0.64, -w * 0.5],
        [r * 0.88, -w * 0.5],
        [r * 0.97, -w * 0.4],
        [r, -w * 0.2],
        [r, w * 0.2],
        [r * 0.97, w * 0.4],
        [r * 0.88, w * 0.5],
        [r * 0.64, w * 0.5],
      ],
      20,
    ),
    tyre,
    at,
  );
  for (const side of [-1, 1]) {
    const mirror = (points) => (side > 0 ? points : points.map(([x, y]) => [x, -y]).reverse());
    d.add(
      lathe(
        mirror([
          [r * 0.64, w * 0.5],
          [r * 0.6, w * 0.34],
          [r * 0.3, w * 0.34],
          [r * 0.22, w * 0.44],
        ]),
        16,
      ),
      rim,
      at,
    );
    d.add(
      lathe(
        mirror(
          Array.from({ length: 5 }, (_, k) => {
            const a = (k * Math.PI) / 8;
            return [r * 0.22 * Math.cos(a), w * 0.44 + r * 0.09 * Math.sin(a)];
          }),
        ),
        12,
      ),
      cap,
      at,
    );
  }
}
/** A rounded ogive spinner of base radius r and length l, along +Z from `at`. */
function spinner(d, at, r, l, material) {
  d.add(
    new T.LatheGeometry(
      Array.from({ length: 10 }, (_, k) => {
        const t = k / 9;
        return new T.Vector2(r * Math.pow(1 - t * t, 0.75), t * l);
      }),
      28,
    ).rotateX(Math.PI / 2),
    material,
    at,
  );
}
/** Front and back z of a side-view outline [[z, y], ...] at height y (0 width outside it). */
/** The lofted skin's ring at station z (linear between the authored rings). */
function ringAt(rings, z) {
  let i = rings.findIndex((r, n) => n < rings.length - 1 && z <= r.z && z >= rings[n + 1].z);
  if (i < 0) i = z > rings[0].z ? 0 : rings.length - 2;
  const a = rings[i].points,
    b = rings[i + 1].points,
    u = Math.min(1, Math.max(0, (z - rings[i].z) / (rings[i + 1].z - rings[i].z)));
  return a.map((q, j) => [q[0] + (b[j][0] - q[0]) * u, q[1] + (b[j][1] - q[1]) * u]);
}
/** Skin half width at station z and height y; cabin trim is kept inside it. */
function skinHalfWidth(rings, z, y) {
  const q = ringAt(rings, z);
  let x = 0;
  for (let j = 0; j < q.length; j++) {
    const [ax, ay] = q[j],
      [bx, by] = q[(j + 1) % q.length];
    if ((ay - y) * (by - y) <= 0 && ay !== by)
      x = Math.max(x, Math.abs(ax + ((bx - ax) * (y - ay)) / (by - ay)));
  }
  return x;
}
function chordAt(outline, y) {
  const zs = [];
  for (let n = 0; n < outline.length; n++) {
    const [za, ya] = outline[n],
      [zb, yb] = outline[(n + 1) % outline.length];
    if ((ya - y) * (yb - y) <= 0 && ya !== yb) zs.push(za + ((zb - za) * (y - ya)) / (yb - ya));
  }
  return zs.length ? [Math.max(...zs), Math.min(...zs)] : [0, 0];
}
/** Horizontal ribs [y, front z, back z] of a side-view outline, at every vertex height. */
function outlineRibs(outline) {
  const ys = [...new Set(outline.map(([, y]) => y))].sort((a, b) => a - b),
    low = ys[0] + 0.004,
    high = ys.at(-1) - 0.004;
  return [low, ...ys.filter((y) => y > low && y < high), high].map((y) => [
    y,
    ...chordAt(outline, y),
  ]);
}
/** A symmetric fin or rudder lofted through ribs [y, front z, back z, half thickness at 30 %
 * chord, front-face half width, back-face half width] and closed at both ends: a tapered
 * section instead of a constant-thickness slab. */
function foil(d, ribs, material) {
  const rings = ribs.map(([y, front, back, half, lead, trail]) => {
    const c = front - back,
      right = [
        [lead, front],
        [half, front - c * 0.3],
        [trail + (half - trail) * 0.45, front - c * 0.75],
        [trail, back],
      ];
    return [...right, ...[...right].reverse().map(([x, z]) => [-x, z])].map(([x, z]) => [x, y, z]);
  });
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < 8; j++) {
      const q = [rings[i][j], rings[i + 1][j], rings[i + 1][(j + 1) % 8], rings[i][(j + 1) % 8]],
        mid = (k) => q.reduce((sum, p) => sum + p[k], 0) / 4,
        axis = (ribs[i][1] + ribs[i][2] + ribs[i + 1][1] + ribs[i + 1][2]) / 4;
      quad(d, ...q, material, [mid(0), 0, mid(2) - axis]);
    }
  sheet(d, rings[0], material, [0, -1, 0]);
  sheet(d, rings.at(-1), material, [0, 1, 0]);
}

/** A kit proxy that places a library part at `at` / `rotation` inside an existing kit. */
const placed = (d, at, rotation = [0, 0, 0]) => ({
  add: (geometry, material) => d.add(place(geometry, at, rotation), material),
});
/** The PC-12's control wheel (NG and NGX cockpit photographs): a deep U whose tall horns rise
 * beside a trapezoid checklist plate, the left horn capped by the trim and autopilot switch box,
 * the right by a rounded head. Hub at the origin, horns facing -Z, the column forward (+Z). */
function pc12Yoke(d, P, { plate }) {
  const y0 = -0.09;
  d.add(
    tube(
      [
        [0.14, 0.0, -0.05],
        [0.138, -0.05, -0.052],
        [0.115, -0.083, -0.055],
        [0.06, y0, -0.058],
        [0, y0 + 0.004, -0.06],
        [-0.06, y0, -0.058],
        [-0.115, -0.083, -0.055],
        [-0.138, -0.05, -0.052],
        [-0.14, 0.0, -0.05],
      ],
      0.0165,
      14,
    ),
    P.grip,
  );
  for (const s of [-1, 1]) {
    // Horn: an oval grip, thickest under the hand, curving in a little at the top.
    d.add(
      place(
        loftUp([
          { y: -0.004, points: contour(0, 0, 0.016, 0.0175, 12, 2.2) },
          { y: 0.05, points: contour(-s * 0.002, 0.001, 0.0175, 0.019, 12, 2.2) },
          { y: 0.1, points: contour(-s * 0.006, 0.002, 0.016, 0.018, 12, 2.2) },
          { y: 0.125, points: contour(-s * 0.01, 0, 0.015, 0.017, 12, 2.2) },
        ]),
        [s * 0.14, 0, -0.05],
        [-0.12, 0, 0],
      ),
      P.grip,
    );
  }
  // Left horn head: the switch box (trim rocker, red autopilot disconnect); right: a round cap.
  const head = [0.13, 0.135, -0.068];
  d.add(place(roundedBox([0.05, 0.03, 0.036], 0.009), head, [-0.12, 0, 0]), P.grip);
  d.add(
    place(
      roundedBox([0.012, 0.007, 0.016], 0.002),
      [head[0] + 0.01, head[1] + 0.017, head[2]],
      [-0.12, 0, 0],
    ),
    P.black,
  );
  d.add(
    place(new T.CylinderGeometry(0.0055, 0.0055, 0.006, 14).rotateX(Math.PI / 2), [
      head[0] - 0.012,
      head[1] + 0.002,
      head[2] - 0.019,
    ]),
    P.red,
  );
  d.add(
    place(
      lathe(
        [
          [0, 0],
          [0.019, 0],
          [0.02, 0.008],
          [0.014, 0.018],
          [0, 0.021],
        ],
        14,
      ),
      [-0.134, 0.122, -0.065],
      [-0.12, 0, 0],
    ),
    P.grip,
  );
  // Checklist plate: a trapezoid narrowing downward, its alloy face lettered.
  d.add(
    loftUp([
      { y: -0.075, points: contour(0, 0, 0.028, 0.012, 14, 3.5) },
      { y: 0.03, points: contour(0, 0, 0.042, 0.013, 14, 3.5) },
      { y: 0.07, points: contour(0, 0, 0.046, 0.012, 14, 3.5) },
      { y: 0.078, points: contour(0, 0, 0.04, 0.008, 14, 3) },
    ]).translate(0, 0, -0.072),
    P.grip,
  );
  d.add(
    loftUp([
      { y: -0.064, points: contour(0, 0, 0.022, 0.002, 8, 8) },
      { y: 0.066, points: contour(0, 0, 0.038, 0.002, 8, 8) },
    ]).translate(0, 0, -0.085),
    plate,
  );
  d.add(bar([0, 0, 0.21], [0, 0, -0.06], 0.017, 18), P.black);
}
/** The PC-12's rudder pedal: a tall rubber-faced pad on an alloy back plate, hung on an arm from
 * the pedal shaft at the footwell's forward wall. Origin at the pad centre, facing -Z. */
function pc12Pedal(d, P) {
  const lean = [0.28, 0, 0];
  d.add(place(roundedBox([0.09, 0.13, 0.012], 0.012), [0, 0, 0.004], lean), P.alloy);
  d.add(place(roundedBox([0.074, 0.108, 0.005], 0.01), [0, 0, -0.004], lean), P.tread);
  for (const y of [-0.036, -0.012, 0.012, 0.036])
    d.add(place(roundedBox([0.066, 0.004, 0.002], 0.0008), [0, y, -0.0068], lean), P.black);
  d.add(
    tube(
      [
        [0, 0.05, 0.022],
        [0, 0.12, 0.12],
        [0, 0.2, 0.3],
      ],
      0.0075,
      12,
    ),
    P.steel,
  );
  d.add(bar([-0.022, 0.2, 0.3], [0.022, 0.2, 0.3], 0.012, 14), P.black);
}
/** A light bat-handle toggle: a hex bushing and a tapered lever tipped up toward the pilot.
 * Panel face at `at`, facing -Z. */
function panelToggle(d, P, at) {
  d.add(
    place(new T.CylinderGeometry(0.0052, 0.0052, 0.0035, 6, 1, true).rotateX(Math.PI / 2), [
      at[0],
      at[1],
      at[2] - 0.0017,
    ]),
    P.alloy,
  );
  d.add(
    place(new T.CircleGeometry(0.0052, 6).rotateY(Math.PI), [at[0], at[1], at[2] - 0.0035]),
    P.alloy,
  );
  d.add(
    bar([at[0], at[1], at[2] - 0.003], [at[0], at[1] + 0.005, at[2] - 0.017], 0.0013, 8, 0.0021),
    P.alloy,
  );
}
/** The PC-12 power control lever's grip: a broad rounded handle canted toward the pilot, with a
 * thumb switch on its left. Built about +Y from y=0. */
function pc12PowerGrip(P) {
  return [
    [
      P.grip,
      loftUp([
        { y: 0, points: contour(0, 0, 0.014, 0.016, 16, 2.4) },
        { y: 0.018, points: contour(0, -0.004, 0.026, 0.022, 16, 2.6) },
        { y: 0.042, points: contour(0, -0.008, 0.033, 0.026, 16, 2.8) },
        { y: 0.056, points: contour(0, -0.009, 0.03, 0.023, 16, 2.6) },
        { y: 0.062, points: contour(0, -0.009, 0.02, 0.014, 16, 2.4) },
      ]),
    ],
    [P.black, place(roundedBox([0.008, 0.012, 0.01], 0.002), [0.033, 0.04, -0.012])],
  ];
}
export const pc12Frame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.845,
  cy: 1.94,
  ry: 0.915,
  cabinZ: 2.05,
  cabinWidth: 1.52,
  eye: [0.325, 2.585, 2.05],
  panelZ: 2.84,
  floor: 1.25,
});
export function buildPC12(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('PC12-pearl', '#e9ebe7', { side: T.DoubleSide }),
    blue = mat('PC12-blue', '#235b83', { side: T.DoubleSide }),
    metal = mat('PC12-alloy', '#a9b3b8', { metalness: 0.72 }),
    dark = mat('PC12-trim', '#202a30', { side: T.DoubleSide }),
    rubber = mat('PC12-tires', '#1b2022'),
    glass = mat('PC12-glass', '#adced6', {
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.14,
    }),
    // Tinted passenger windows: every NGX photo shows them as dark rounded rectangles.
    tinted = mat('PC12-cabin-glass', '#24313a', {
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: T.DoubleSide,
      metalness: 0.35,
      roughness: 0.1,
    });
  const d = detailKit(root, 'PC12-shell'),
    bindings = [],
    flaps = [],
    ailerons = [];
  // Independently sampled plan widths and side heights; fuselage sections follow factory frames.
  const stations = [
    [5.28, 0.26, 1.38, 2.01],
    [4.4, 0.53, 1.13, 2.23],
    [3.45, 0.72, 1.04, 2.34],
    [2.4, 0.82, 1.02, 2.83],
    [1.85, 0.845, 1.02, 2.85],
    [0.7, 0.845, 1.02, 2.85],
    [-0.5, 0.845, 1.02, 2.85],
    [-1.7, 0.845, 1.02, 2.85],
    [-2.7, 0.82, 1.04, 2.85],
    [-3.75, 0.72, 1.2, 2.79],
    [-4.8, 0.59, 1.43, 2.69],
    [-5.85, 0.43, 1.69, 2.54],
    [-6.9, 0.28, 1.94, 2.4],
    [-7.65, 0.09, 2.14, 2.27],
    [-8.05, 0.012, 2.2, 2.23],
  ];
  // From the windshield header aft the upper section is an egg-shaped arch (NGX front view):
  // the window band (points 2-3) leans in about 16 degrees and the crown rounds over it; the
  // cowl and windshield-base rings keep their measured sections.
  const rings = stations.map(([z, w, b, t], i) => {
    const h = t - b,
      upper =
        i < 3
          ? [
              [w * 0.58, t - h * 0.025],
              [w * 0.9, t - h * 0.115],
              [w, t - h * 0.28],
            ]
          : [
              [w * 0.46, t - h * 0.03],
              [w * 0.76, t - h * 0.13],
              [w * 0.98, b + h * 0.52],
            ];
    return {
      z,
      points: [
        [0, t],
        ...upper,
        [w, b + h * 0.25],
        [w * 0.86, b + h * 0.06],
        [w * 0.5, b],
        [0, b - h * 0.008],
        [-w * 0.5, b],
        [-w * 0.86, b + h * 0.06],
        [-w, b + h * 0.25],
        ...upper.reverse().map(([x, y]) => [-x, y]),
      ],
    };
  });
  const p = (i, j) => [...rings[i].points[j], rings[i].z];
  loft(d, rings, paint, {
    caps: false,
    skip: (i, j) =>
      i < 2 ||
      (i === 2 && [0, 1, 2, 11, 12, 13].includes(j)) ||
      (i >= 3 && i <= 8 && [2, 11].includes(j)) ||
      (i === 2 && [3, 10].includes(j)) ||
      (i >= 1 && i < 11 && [4, 9].includes(j)),
  });
  // Rounded engine cowl: 28-point sections blend from the cabin section at the windshield
  // base (shared exactly with ring 2) towards an ellipse at the spinner bulkhead.
  const noseRings = [0.75, 0.5, 0].map((k, i) => {
    const [z, w, b, t] = stations[i],
      c = (t + b) / 2,
      h = (t - b) / 2;
    return {
      z,
      points: rings[i].points
        .flatMap((q, j, a) => {
          const n = a[(j + 1) % a.length];
          return [q, [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]];
        })
        .map(([x, y]) => {
          const a = Math.atan2((y - c) / h, x / w);
          return [x * (1 - k) + w * Math.cos(a) * k, y * (1 - k) + (c + h * Math.sin(a)) * k];
        }),
    };
  });
  // The lower livery band (cabin faces 4 and 9) continues forward onto the cowl.
  const band = (i, j) => i === 1 && [8, 9, 18, 19].includes(j);
  loft(d, noseRings, paint, { caps: false, skip: band });
  loft(d, noseRings, blue, { caps: false, skip: (i, j) => !band(i, j) });
  sheet(
    d,
    noseRings[0].points.map((q) => [...q, noseRings[0].z]),
    paint,
    [0, 0, 1],
  );
  sheet(
    d,
    rings.at(-1).points.map((q) => [...q, rings.at(-1).z]),
    paint,
    [0, 0, -1],
  );
  const cockpitLining = [];
  for (const j of [0, 1, 12, 13])
    quad(d, p(2, j), p(3, j), p(3, (j + 1) % 14), p(2, (j + 1) % 14), glass, [0, 1, 1]);
  for (const j of [3, 10])
    quad(d, p(2, j), p(3, j), p(3, j + 1), p(2, j + 1), paint, [j === 3 ? 1 : -1, 0, 0]);
  for (const side of [-1, 1]) {
    const upper = side === 1 ? 2 : 12,
      lower = side === 1 ? 3 : 11;
    const at = (t, v) =>
      p(2, upper).map(
        (q, i) =>
          ((1 - t) * q + t * p(3, upper)[i]) * (1 - v) +
          ((1 - t) * p(2, lower)[i] + t * p(3, lower)[i]) * v,
      );
    // Forward part of the one large crew side window (EI-NGX photo): it runs aft to the header
    // ring, where the rest of the pane continues in the window band (a broad post split them).
    const opening = [at(0.35, 0.1), at(0.99, 0.05), at(0.99, 0.84)];
    const forward = [p(2, upper), p(3, upper), p(3, lower), p(2, lower)];
    sheet(d, forward, paint, [side, 0, 0], [opening]);
    // The flight deck lines this sheet from inside (pc12Cockpit), 8 mm inboard.
    const inboard = (q) => [q[0] - side * 0.008, q[1], q[2]];
    cockpitLining.push((kit, material) =>
      sheet(kit, forward.map(inboard), material, [-side, 0, 0], [opening.map(inboard)]),
    );
    sheet(d, opening, glass, [side, 0, 0]);
    outline(d, opening, 0.012, dark);
  }
  for (const i of [2, 3])
    outline(d, [p(i, 12), p(i, 13), p(i, 0), p(i, 1), p(i, 2)], 0.018, dark, false);
  d.rod(p(2, 0), p(3, 0), 0.016, dark);
  // Skin half width at a station and height, so windows, doors and trim follow the curved side.
  const ringAt = (z) => {
    let i = rings.findIndex((r, n) => n < rings.length - 1 && z <= r.z && z >= rings[n + 1].z);
    if (i < 0) i = z > rings[0].z ? 0 : rings.length - 2;
    const a = rings[i].points,
      b = rings[i + 1].points,
      u = (z - rings[i].z) / (rings[i + 1].z - rings[i].z);
    return a.map((q, j) => [q[0] + (b[j][0] - q[0]) * u, q[1] + (b[j][1] - q[1]) * u]);
  };
  // Profile parameter v of height y: right-side point k plus the fraction towards point k + 1.
  const toV = (z, y) => {
    const q = ringAt(z);
    for (let k = 0; k < 7; k++)
      if (y <= q[k][1] && y >= q[k + 1][1]) return k + (y - q[k][1]) / (q[k + 1][1] - q[k][1] || 1);
    return y > q[0][1] ? 0 : 7;
  };
  const onBand = (side, z, v) => {
    const q = ringAt(z),
      k = Math.min(6, Math.floor(v)),
      f = v - k;
    return [
      side * (q[k][0] + (q[k + 1][0] - q[k][0]) * f),
      q[k][1] + (q[k + 1][1] - q[k][1]) * f,
      z,
    ];
  };
  const halfWidth = (z, y) => onBand(1, z, toV(z, y))[0];
  // The leaning window band (points 2-3, header ring to the tail cone) around convex (z, v)
  // apertures, by vertical decomposition: every sub-column between window corners and stations
  // leaves quads bounded by the band edges or window edges, all on the loft's own facet.
  // With `inset` it draws the cockpit's lining of the same band instead (kit, material, rings).
  const windowBand = (side, windows, { kit = d, material = paint, inset = 0, last = 8 } = {}) => {
    const edges = windows.flatMap((w) => w.map((a, n) => [a, w[(n + 1) % w.length]]));
    const at = (z, v) => {
      const q = onBand(side, z, v);
      q[0] -= side * inset;
      return q;
    };
    for (let i = 3; i <= last; i++) {
      const z0 = rings[i + 1].z,
        z1 = rings[i].z,
        cuts = [z0, z1];
      for (const [[sa]] of edges) if (sa > z0 && sa < z1) cuts.push(sa);
      cuts.sort((a, b) => a - b);
      for (let c = 0; c < cuts.length - 1; c++) {
        const sa = cuts[c],
          sb = cuts[c + 1],
          sm = (sa + sb) / 2;
        if (sb - sa < 1e-6) continue;
        const spans = [];
        for (const w of windows) {
          const lines = w
            .map((a, n) => [a, w[(n + 1) % w.length]])
            .filter(([[s0], [s1]]) => (s0 - sm) * (s1 - sm) < 0)
            .map(
              ([[s0, v0], [s1, v1]]) =>
                (s) =>
                  v0 + ((v1 - v0) * (s - s0)) / (s1 - s0),
            );
          if (lines.length === 2)
            spans.push(lines[0](sm) < lines[1](sm) ? lines : [lines[1], lines[0]]);
        }
        spans.sort((a, b) => a[0](sm) - b[0](sm));
        let low = () => 2;
        for (const [f, g] of [...spans, [() => 3, () => 3]]) {
          if (f(sm) > low(sm) + 1e-9)
            quad(kit, at(sa, low(sa)), at(sb, low(sb)), at(sb, f(sb)), at(sa, f(sa)), material, [
              inset ? -side : side,
              0,
              0,
            ]);
          low = g;
        }
      }
    }
  };
  // A (z, v) aperture on the skin, split where it crosses stations.
  const aperture = (side, w) =>
    w.flatMap(([s0, v0], n) => {
      const [s1, v1] = w[(n + 1) % w.length],
        ts = [0];
      for (const r of rings) if ((s0 - r.z) * (s1 - r.z) < 0) ts.push((r.z - s0) / (s1 - s0));
      return ts
        .sort((a, b) => a - b)
        .map((t) => onBand(side, s0 + (s1 - s0) * t, v0 + (v1 - v0) * t));
    });
  // NGX cabin windows: rounded rectangles with large corner radii (AERO 2025 door photo), at the
  // EI-NGX side-photo stations; the starboard over-wing exit frames the second window (HB-FJL).
  // The pilot window stays under the crown bend.
  const rounded = (z, y, w, h, r) =>
    [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].flatMap(([sz, sy], c) =>
      [0, 1, 2, 3].map((k) => {
        const a = ((c + k / 3) * Math.PI) / 2;
        return [z + sz * (w / 2 - r) + r * Math.cos(a), y + sy * (h / 2 - r) + r * Math.sin(a)];
      }),
    );
  for (const side of [-1, 1]) {
    const at = (z, y) => [side * (halfWidth(z, y) + 0.001), y, z];
    // Five NGX rectangles on starboard; the port airstair replaces the forwardmost window.
    const windows = (
      side === 1 ? [0.77, 0.175, -0.59, -1.58] : [1.44, 0.77, 0.175, -0.59, -1.58]
    ).map((z) => rounded(z, 2.27, 0.3, 0.39, 0.105));
    windows.unshift([
      [2.39, 2.56],
      [2.28, 2.6],
      [2.04, 2.58],
      [1.97, 2.48],
      [1.97, 2.2],
      [2.05, 2.12],
      [2.39, 2.07],
    ]);
    const apertures = windows.map((w) => w.map(([z, y]) => [z, toV(z, y)]));
    windowBand(side, apertures);
    cockpitLining.push((kit, material) =>
      windowBand(side, apertures, { kit, material, inset: 0.008, last: 4 }),
    );
    for (const [n, w] of apertures.entries()) {
      const h = aperture(side, w);
      sheet(d, h, n ? tinted : glass, [side, 0, 0]);
      outline(d, h, 0.012, dark);
      outline(
        d,
        w.map(([z, v]) => onBand(side, z, v)).map((q) => [q[0] + side * 0.004, q[1], q[2]]),
        0.006,
        metal,
      );
    }
    // Door seams, hinges and handles are geometry, without an opaque sheet behind the windows.
    const doors =
      side === 1
        ? [
            [1.33, 1.65, 0.61, 1.35],
            [-1.96, 1.94, 1.35, 1.32],
          ]
        : [[0.77, 2.2, 0.49, 0.68]];
    for (const [z, y, w, h] of doors) {
      // A door's lower seam stops on the belly's corner facet, 4 cm over the keel line (the
      // airstair's ran 5 cm under the belly, where the skin sampler put it on the centreline).
      const low = Math.max(y - h / 2, 1.06),
        corners = [
          [z - w / 2, low],
          [z + w / 2, low],
          [z + w / 2, y + h / 2],
          [z - w / 2, y + h / 2],
        ];
      // Seams are subdivided so they stay on the curved upper skin.
      const edge = corners.flatMap(([za, ya], n) => {
        const [zb, yb] = corners[(n + 1) % 4],
          steps = Math.max(1, Math.ceil(Math.abs(yb - ya) / 0.06));
        return Array.from({ length: steps }, (_, k) =>
          at(za + ((zb - za) * k) / steps, ya + ((yb - ya) * k) / steps),
        );
      });
      outline(d, edge, 0.0025, dark);
      d.rod(at(z - 0.08, y - 0.2), at(z + 0.08, y - 0.2), 0.012, metal);
      for (const v of [-0.28, 0.28]) d.box([0.025, 0.023, 0.1], at(z + v, y + h / 2), metal);
    }
    // Restrained longitudinal skin joints and fasteners, based on the maintenance photographs.
    for (const y of [1.38, 1.96]) {
      const line = [3.25, 2.4, 1.85, 0.7, -0.5, -1.7, -2.7, -3.75].map((z) => at(z, y));
      outline(d, line, 0.0015, metal, false);
      for (let z = -3.6; z < 3.2; z += 0.14)
        d.add(new T.SphereGeometry(0.0023, 5, 3), metal, at(z, y));
    }
    // Lower blue livery, terminating below the glazed aperture band.
    for (let i = 2; i < 11; i++)
      quad(
        d,
        p(i, side === 1 ? 4 : 10),
        p(i + 1, side === 1 ? 4 : 10),
        p(i + 1, side === 1 ? 5 : 9),
        p(i, side === 1 ? 5 : 9),
        blue,
        [side, 0, 0],
      );
    // Twin exhaust outlets behind the spinner, with open dark mouths.
    d.rod([side * 0.36, 1.74, 4.92], [side * 0.56, 1.73, 4.69], 0.09, metal);
    d.add(new T.CircleGeometry(0.073, 16).rotateY(side * 0.8), dark, [side * 0.565, 1.73, 4.68]);
    // Registrations and titles are livery markings (scripts/liveries/aircraft/pilatus-pc12.mjs).
  }
  for (const i of [1, 2, 4, 8, 9, 10, 11])
    outline(
      d,
      (i < 2 ? noseRings : rings)[i].points.map((q) => [...q, rings[i].z]),
      0.0017,
      metal,
    );
  // Chin intake under the spinner: a white scoop fairing with a dark crescent mouth and a rolled
  // lip (EJ-VAIS head-on and N49GX front 3/4 photos); it was a dark egg.
  ellipsoid(d, [0, 1.36, 5.1], [0.25, 0.11, 0.17], paint, 20);
  const mouth = Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return [Math.cos(a) * 0.2, 1.37 + Math.sin(a) * (a < Math.PI ? 0.05 : 0.07), 5.29];
  });
  sheet(d, mouth, dark, [0, 0, 1]);
  outline(d, mouth, 0.016, metal);
  // Low wing: forward edge nearly unswept, tapered trailing edge, upturned swept tips.
  for (const side of [-1, 1]) {
    // Root about 17 % thick (it was 12 %), deep enough to house the stowed main wheels.
    // Stations are [x, y, leading edge, back, half thickness]. The fixed wing ends 12 mm inside
    // the nose of what hangs behind it: the flap, whose leading edge runs straight from the
    // root to its end rib at 5.7 m, then the aileron from 5.78 to 7.55 m, and outboard of that
    // it runs to the trailing edge. It used to stop a flap or aileron chord ahead of each
    // station's trailing edge, which left daylight along the whole flap (up to 3 cm), a wedge up
    // to 19 cm wide ahead of the inboard aileron and a notch outboard of the aileron.
    const flapLead = (x) => -0.86 + ((x - 0.86) * 0.55) / 4.84,
      aileronLead = (x) => -0.48 + ((x - 5.78) * 0.17) / 1.77,
      full = [
        [0.7, 1.11, 0.91, flapLead(0.7) - 0.012, 0.23],
        [2.265, 1.25, 0.83, flapLead(2.265) - 0.012, 0.19],
        [5.71, 1.5466, 0.6521, flapLead(5.71) - 0.012, 0.106],
        [5.77, 1.5518, 0.6491, aileronLead(5.77) - 0.012, 0.1046],
        [7.55, 1.71, 0.57, aileronLead(7.55) - 0.012, 0.07],
        [7.57, 1.7124, 0.568, -0.5487, 0.068],
        [7.7, 1.728, 0.555, -0.54, 0.055],
      ];
    wing(
      d,
      full.map(([x, y, le, back, h]) => [side * x, y, le, back, h]),
      paint,
    );
    wing(
      d,
      full.map(([x, y, le, , h]) => [side * x, y + 0.005, le + 0.005, le - 0.105, h * 0.31]),
      dark,
    );
    // Fixed trailing edge between the body and the flap's end rib, in the flap's section: the
    // flap starts 16 cm out from the body side and nothing stood behind the wing root there.
    wing(
      d,
      [0.55, 0.85].map((x) => [
        side * x,
        1.125 + ((x - 0.86) * 0.415) / 4.84,
        flapLead(x),
        flapLead(x) - 0.43,
        0.035,
      ]),
      paint,
    );
    const fg = group(root, `PC12-flap-${side}`, [side * 0.86, 1.125, -0.86]),
      fd = detailKit(fg, fg.name);
    wing(
      fd,
      [
        [0, 0, 0, -0.43, 0.035],
        [side * 4.84, 0.415, 0.55, 0.12, 0.025],
      ],
      paint,
    );
    fd.finish();
    // Fowler travel includes aft translation as well as the downward rotation.
    bindings.push(
      {
        node: fg.name,
        source: 'flapPosition',
        property: 'rotation',
        axis: 'x',
        scale: (-40 * Math.PI) / 180,
      },
      { node: fg.name, source: 'flapPosition', property: 'position', axis: 'z', scale: -0.22 },
      { node: fg.name, source: 'flapPosition', property: 'position', axis: 'y', scale: -0.06 },
    );
    const ag = group(root, `PC12-aileron-${side}`, [side * 5.78, 1.55, -0.48]),
      ad = detailKit(ag, ag.name);
    wing(
      ad,
      [
        [0, 0, 0, -0.24, 0.02],
        [side * 1.77, 0.16, 0.17, -0.07, 0.015],
      ],
      paint,
    );
    // Static wicks trail from the aileron's trailing edge and move with it (they hung at one
    // height beside it: 4 cm over the edge inboard, 6 cm under and 7 cm behind it outboard).
    for (const x of [0.42, 1.52]) {
      const t = x / 1.77;
      ad.rod(
        [side * x, 0.16 * t, -0.21 + 0.17 * t],
        [side * x, 0.16 * t, -0.4 + 0.17 * t],
        0.002,
        dark,
      );
    }
    ad.finish();
    ailerons.push({ node: ag.name, axis: 'x', multiplier: -side * 0.35 });
    wing(
      d,
      [
        [side * 7.7, 1.728, 0.555, -0.54, 0.055],
        [side * 7.94, 1.83, 0.4, -0.62, 0.034],
        [side * 8.155, 1.99, 0.0, -0.76, 0.016],
      ],
      paint,
    );
    // Canted NGX winglet (front photo: 0.45 m out, 0.26 m up) springing from a round fairing.
    ellipsoid(d, [side * 7.7, 1.732, 0.12], [0.07, 0.07, 0.48], paint, 14);
    for (const x of [1.5, 3.5, 5.3]) {
      ellipsoid(d, [side * x, 1.06 + (x - 0.7) * 0.088, -0.7], [0.065, 0.11, 0.35], paint, 12);
      d.rod(
        [side * x, 1.02 + (x - 0.7) * 0.088, -0.3],
        [side * x, 0.99 + (x - 0.7) * 0.088, -0.93],
        0.018,
        metal,
      );
    }
    for (let x = 1.1; x < 7.7; x += 0.3) {
      const y = 1.11 + (x - 0.7) * 0.088,
        te = -1.29 + (x - 0.7) * 0.106;
      d.add(new T.SphereGeometry(0.0025, 5, 3), metal, [side * x, y + 0.045, te + 0.5]);
    }
    // Fuel filler rings lie in the upper skin, tilted to its facet (at a fixed height over the
    // dihedral line the inboard one was buried 4 cm inside the thickened root and the outboard
    // one hung 4 cm over the wing). The facet is one of the two triangles wing() builds between
    // the 25 % and 75 % ridges of neighbouring stations.
    for (const x of [2.4, 6.1]) {
      const z = 0.2,
        i = full.findIndex((s) => s[0] > x),
        ridge = ([sx, sy, le, back, h], aft) => {
          const quarter = (le - back) * 0.25;
          return new T.Vector3(sx, sy + h * (aft ? 0.52 : 1), aft ? back + quarter : le - quarter);
        },
        a = ridge(full[i - 1], false),
        c = ridge(full[i], true),
        third =
          z > a.z + ((c.z - a.z) * (x - a.x)) / (c.x - a.x)
            ? ridge(full[i], false)
            : ridge(full[i - 1], true),
        normal = c.clone().sub(a).cross(third.sub(a)).normalize();
      if (normal.y < 0) normal.negate();
      const y = a.y - (normal.x * (x - a.x) + normal.z * (z - a.z)) / normal.y;
      normal.x *= side;
      d.ring(0.065, 0.002, [side * x, y + 0.001, z], metal).quaternion.setFromUnitVectors(
        new T.Vector3(0, 0, 1),
        normal,
      );
    }
    ellipsoid(d, [side * 7.7, 1.732, 0.58], [0.04, 0.04, 0.05], side === 1 ? d.red : d.green, 10);
    ellipsoid(d, [side * 1.54, 1.02, -0.45], [0.09, 0.045, 0.035], d.light, 12);
    // Swept T-tail with real elevator separation.
    wing(
      d,
      [
        [side * 0.12, 4.19, -6.73, -7.97, 0.09],
        [side * 2.27, 4.19, -7.12, -7.95, 0.045],
        [side * 2.6, 4.19, -7.51, -8.34, 0.02],
      ],
      paint,
    );
    wing(
      d,
      [
        [side * 0.16, 4.195, -6.72, -6.83, 0.035],
        [side * 2.25, 4.195, -7.12, -7.23, 0.02],
      ],
      dark,
    );
    const eg = group(root, `PC12-elevator-${side}`, [side * 0.15, 4.19, -7.97]),
      ed = detailKit(eg, eg.name);
    wing(
      ed,
      [
        [0, 0, 0, -0.33, 0.025],
        [side * 2.12, 0, 0.02, -0.25, 0.017],
      ],
      paint,
    );
    ed.finish();
    bindings.push({
      node: eg.name,
      source: 'pitchInput',
      property: 'rotation',
      axis: 'x',
      scale: 0.3,
    });
    // Ventral strake: its whole root edge lies inside the tail cone (the aft end of the root sat
    // at y 1.81, 11 cm under the rising belly, so the strake's aft half hung clear of the cone).
    sheet(
      d,
      [
        [side * 0.22, 1.55, -4.25],
        [side * 0.13, 1.93, -6.8],
        [side * 0.32, 1.43, -6.5],
      ],
      blue,
      [side, 0, 0],
    );
  }
  // Fin and rudder are tapered sections (10 % of the combined chord, at most 0.2 m thick at the
  // dorsal root), not open double sheets; the fixed fin ends at the rudder hinge.
  const fin = [
      [-3.5, 2.64],
      [-6.12, 3.34],
      [-7.05, 4.21],
      [-8.0, 4.21],
      [-7.3, 2.1],
      [-7.28, 2.05],
    ],
    rudderOutline = [
      [0, 0],
      [-0.7, 2.11],
      [-0.95, 2.11],
      [-0.22, 0.05],
    ],
    chordOf = (outline, y) => {
      const [front, back] = chordAt(outline, y);
      return front - back;
    },
    finHalf = (y) =>
      Math.min(0.1, Math.max(0.03, 0.05 * (chordOf(fin, y) + chordOf(rudderOutline, y - 2.1))));
  foil(
    d,
    outlineRibs(fin).map(([y, f, b]) => [
      y,
      f,
      b,
      finHalf(y),
      finHalf(y) * 0.35,
      finHalf(y) * 0.55,
    ]),
    paint,
  );
  const rudder = group(root, 'PC12-rudder', [0, 2.1, -7.3]),
    rd = detailKit(rudder, rudder.name);
  foil(
    rd,
    outlineRibs(rudderOutline).map(([y, f, b]) => {
      const h = finHalf(y + 2.1);
      return [y, f, b, h * 0.5, h * 0.55, 0.003];
    }),
    paint,
  );
  rd.finish();
  bindings.push({
    node: rudder.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.42,
  });
  ellipsoid(d, [0, 4.19, -7.7], [0.14, 0.07, 1.02], paint, 20);
  // Antennas and dorsal fairing, kept separate from the primary silhouette.
  for (const [z, y] of [
    [-0.5, 2.85],
    [-4.1, 2.78],
  ])
    sheet(
      d,
      [
        [0, y, z],
        [0, y + 0.22, z - 0.17],
        [0, y, z - 0.35],
      ],
      paint,
      [1, 0, 0],
    );
  for (const z of [-0.8, -2.4]) ellipsoid(d, [0, 1.02, z], [0.1, 0.045, 0.2], paint, 12);
  // 105-inch five-blade scimitar Hartzell, unlike the older four-blade drawing.
  const prop = group(root, 'PC12-propeller', [0, 1.69, 5.29]),
    pd = detailKit(prop, prop.name);
  spinner(pd, [0, 0, 0], 0.26, 0.56, metal);
  for (let i = 0; i < 5; i++) {
    const g = group(prop, `PC12-blade-${i}`);
    g.rotation.z = (i * Math.PI * 2) / 5;
    const dd = detailKit(g, g.name),
      pts = [
        [0.18, -0.06, 0],
        [0.65, -0.09, 0.02],
        [1.1, -0.13, 0.025],
        [1.29, -0.19, 0.02],
        [1.334, -0.14, 0.01],
        [1.3, -0.06, 0],
        [0.85, 0.085, -0.02],
        [0.3, 0.085, 0],
      ];
    sheet(dd, pts, dark, [0, 0, 1]);
    sheet(
      dd,
      pts.map((q) => [q[0], q[1], q[2] - 0.02]),
      dark,
      [0, 0, -1],
    );
    outline(dd, pts.slice(1, 6), 0.008, metal, false);
    dd.finish();
  }
  pd.finish();
  // Single wheels, main legs fold inward; nose leg folds aft (POH 7-4-1). Stowed, every tyre lies
  // inside the skin: the main pivots sit on the thickened root's mid-plane, and the nose wheel
  // turns flat on its leg as it folds so it fits under the cockpit floor (it hung below the belly).
  for (const [i, x, z, top, r] of [
    [0, 0, 3.48, 1.14, 0.27],
    [1, 2.265, 0, 1.19, 0.31],
    [2, -2.265, 0, 1.19, 0.31],
  ]) {
    const g = group(root, `PC12-gear-${i}`, [x, top, z]),
      dd = detailKit(g, g.name),
      h = top - r;
    dd.rod([0, 0, 0], [0, -h + 0.18, 0.1], 0.043, metal);
    dd.rod([0, -h + 0.18, 0.1], [0, -h, 0], 0.035, metal);
    dd.rod([0, -0.1, i ? 0.2 : 0.05], [0, -h + 0.13, -0.12], 0.018, dark);
    if (i) {
      wheel(dd, [0, -h, 0], r, 0.18, rubber, paint, metal);
      dd.box([0.018, 0.53, 0.22], [Math.sign(x) * 0.07, -0.22, 0.015], paint);
    } else {
      const turn = group(g, 'PC12-gear-0-wheel', [0, -h, 0]),
        wd = detailKit(turn, turn.name);
      // Alloy hub: this turning node has no livery slot, so it carries no painted material.
      wheel(wd, [0, 0, 0], r, 0.19, rubber, metal, metal);
      wd.finish();
      bindings.push({
        node: turn.name,
        source: 'gear',
        property: 'rotation',
        axis: 'y',
        offset: Math.PI / 2,
        scale: -Math.PI / 2,
      });
      dd.box([0.16, 0.36, 0.018], [0, -0.24, 0.13], paint);
    }
    dd.finish();
    bindings.push({
      node: g.name,
      source: 'gear',
      property: 'rotation',
      axis: i ? 'z' : 'x',
      offset: i ? (-Math.sign(x) * Math.PI) / 2 : Math.PI / 2,
      scale: i ? (Math.sign(x) * Math.PI) / 2 : -Math.PI / 2,
    });
  }
  d.finish();
  const { stations: controlStations, ...interior } = pc12Cockpit(root, {
    paint,
    blue,
    metal,
    dark,
    rings,
    cockpitLining,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...pc12Frame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: [0, 1.69, 5.29] }],
    visual: {
      rotors: [{ node: prop.name, axis: 'z', multiplier: 1, engine: 'engine-1' }],
      gearNodes: [],
      flaps,
      ailerons,
      animation: { bindings },
      interior,
    },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

function pc12Cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'PC12-cabin'),
    pt = panelTools(d),
    ins = instrumentGeometry(cabin, 'PC12');
  const { bindings, derived, ink, black, amber } = ins,
    face = mat('PC12-panel', '#4b5054'),
    leather = mat('PC12-leather', '#bfbcb0'),
    liner = mat('PC12-liner', '#dad9cc'),
    wood = mat('PC12-cabinet', '#514039');
  // Four 10.4-inch 4:3 display apertures; factory photo has a 165px active width.
  const sw = 0.211328,
    sh = 0.158496,
    k = sw / 165,
    px = (u) => (682 - u) * k,
    py = (v) => 2.28 - (v - 240) * k,
    z = 2.84,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  const rect = (x, y, w, h, zz = z) => [
    [x - w / 2, y - h / 2, zz],
    [x + w / 2, y - h / 2, zz],
    [x + w / 2, y + h / 2, zz],
    [x - w / 2, y + h / 2, zz],
  ];
  const screens = [
      [414, 274],
      [952, 274],
      [682, 240],
      [682, 400],
    ],
    edge = [
      [194, 476],
      [190, 263],
      [219, 185],
      [279, 143],
      [410, 105],
      [560, 86],
      [682, 78],
      [825, 90],
      [968, 111],
      [1090, 151],
      [1170, 210],
      [1199, 268],
      [1204, 476],
    ].map((q) => at(...q));
  sheet(
    d,
    edge,
    face,
    [0, 0, -1],
    [...screens.map(([u, v]) => rect(px(u), py(v), sw, sh)), rect(px(285), py(289), 0.06, 0.045)],
  );
  sheet(
    d,
    edge.map((q) => [q[0], q[1], q[2] + 0.09]),
    m.dark,
    [0, 0, 1],
  );
  const brow = edge.slice(1, -1).map((q) => new T.Vector3(q[0], q[1], q[2] - 0.025));
  d.add(new T.TubeGeometry(new T.CatmullRomCurve3(brow), 80, 0.018, 8, false), black);
  for (let i = 1; i < edge.length - 2; i++) {
    const a = edge[i],
      b = edge[i + 1];
    quad(
      d,
      a,
      b,
      [b[0] * 0.93, b[1] - 0.13, 3.12],
      [a[0] * 0.93, a[1] - 0.13, 3.12],
      black,
      [0, 1, 0],
    );
  }
  const sources = {
    trueAirspeed: { component: 'aircraftState', path: ['airspeed'] },
    altitude: { component: 'transform', path: ['pos', 1] },
    roll: { component: 'aircraftState', path: ['roll'] },
    pitch: { component: 'aircraftState', path: ['pitch'] },
    yaw: { component: 'aircraftState', path: ['yaw'] },
    verticalSpeed: { component: 'aircraftState', path: ['verticalSpeed'] },
    propNormalized: { component: 'aircraftState', path: ['engines', 'engine-1', 'rpm'] },
    pitchInput: { component: 'aircraftInput', path: ['pitch'] },
    rollInput: { component: 'aircraftInput', path: ['roll'] },
    yawInput: { component: 'aircraftInput', path: ['yaw'] },
    power: { component: 'aircraftInput', path: ['power'] },
    gear: { component: 'aircraftState', path: ['gearPosition'] },
    flapPosition: { component: 'aircraftState', path: ['flapPosition'] },
  };
  Object.assign(derived, {
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', Math.PI * 2] },
    degreesTrue: { op: 'multiply', args: ['trueHeading', 180 / Math.PI] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    propRpm: { op: 'multiply', args: ['propNormalized', 1700] },
    flapDegrees: { op: 'multiply', args: ['flapPosition', 40] },
    gearDown: { op: 'greater', args: ['gear', 0.995] },
    gearUp: { op: 'less', args: ['gear', 0.005] },
    gearAbove: { op: 'greater', args: ['gear', 0.005] },
    gearBelow: { op: 'less', args: ['gear', 0.995] },
    gearTransit: { op: 'and', args: ['gearAbove', 'gearBelow'] },
  });
  for (const [i, [u, v]] of screens.entries()) {
    const x = px(u),
      y = py(v);
    sheet(
      d,
      rect(x, y, sw + 0.026, sh + 0.026, z - 0.003),
      black,
      [0, 0, -1],
      [rect(x, y, sw, sh, z - 0.003)],
    );
    for (const side of [-1, 1])
      for (let n = 0; n < 7; n++) {
        d.box(
          [0.005, 0.007, 0.005],
          [x + side * (sw / 2 + 0.008), y + 0.06 - n * 0.019, z - 0.008],
          face,
        );
      }
    if (i > 1) {
      sheet(d, rect(x, y, sw, sh, z + 0.006), black, [0, 0, -1]);
      continue;
    }
    const label = i ? 'PFD-R' : 'PFD-L',
      hx = x + (i ? -0.029 : 0.029),
      hy = y + 0.027,
      ex = x + (i ? 0.077 : -0.077);
    ins.horizon(`${label}-horizon`, [hx, hy, z + 0.022], 0.113, 0.08);
    sheet(
      d,
      rect(x, y, sw, sh, z + 0.006),
      black,
      [0, 0, -1],
      [rect(hx, hy, 0.113, 0.08, z + 0.006)],
    );
    // Live air-data readouts occupy the real tape locations; TAS/GEO disclose sensor approximations.
    ins.readout(`${label}-speed`, [hx + 0.055, hy, z + 0.001], 'knots', 3, 0.008, ink, false, true);
    ins.readout(
      `${label}-altitude`,
      [hx - 0.054, hy, z + 0.001],
      'feet',
      5,
      0.005,
      ink,
      true,
      true,
    );
    d.text('TAS', [hx + 0.049, hy + 0.044, z], 0.004, Math.PI, ink, 'display');
    d.text('GEO FT', [hx - 0.047, hy + 0.044, z], 0.0037, Math.PI, ink, 'display');
    const rose = group(cabin, `PC12-${label}-rose`, [hx, y - 0.047, z + 0.002]),
      dd = detailKit(rose, rose.name);
    for (let deg = 0; deg < 360; deg += 10) {
      const a = (deg * Math.PI) / 180,
        p = (r) => [-Math.sin(a) * r, Math.cos(a) * r, 0];
      dd.rod(p(deg % 30 ? 0.023 : 0.02), p(0.026), 0.0004, ink);
      if (deg % 30 === 0)
        dd.text(
          deg % 90 ? String(deg / 10) : ['N', 'E', 'S', 'W'][deg / 90],
          p(0.016),
          0.0036,
          Math.PI,
          ink,
        );
    }
    dd.finish();
    bindings.push({
      node: rose.name,
      source: 'trueHeading',
      property: 'rotation',
      axis: 'z',
      scale: -1,
      period: Math.PI * 2,
    });
    ins.available(`${label}-heading`, 'trueHeading', rose.name);
    ins.readout(`${label}-heading`, [hx, y - 0.048, z], 'degreesTrue', 3, 0.005, ink, false, true);
    d.text('TRUE', [hx, y - 0.076, z], 0.0035, Math.PI, ink, 'display');
    const vsi = group(cabin, `PC12-${label}-VSI`, [hx - 0.069, hy, z]),
      vd = detailKit(vsi, vsi.name);
    vd.rod([-0.002, 0, 0], [0.002, 0.002, 0], 0.0007, ink);
    vd.finish();
    bindings.push({
      node: vsi.name,
      source: 'verticalFpm',
      property: 'position',
      axis: 'y',
      scale: 0.00001,
      min: -0.032,
      max: 0.032,
      responseSeconds: 0.6,
    });
    ins.available(`${label}-VSI`, 'verticalFpm', vsi.name);
    for (const value of [-2000, 0, 2000])
      d.rod(
        [hx - 0.069, hy + value * 0.00001, z],
        [hx - 0.065, hy + value * 0.00001, z],
        0.0004,
        ink,
      );
    // NG is the turbine core, not the normalized propeller shaft telemetry.
    for (const [label, dy] of [
      ['TRQ', 0.054],
      ['ITT', 0.026],
      ['NG', -0.003],
      ['NP RPM', -0.031],
    ]) {
      d.text(label, [ex, y + dy, z], 0.0035, Math.PI, ink);
      if (label !== 'NP RPM') d.text('X', [ex, y + dy - 0.012, z], 0.007, Math.PI, amber);
    }
    ins.readout(`${label}-prop-rpm`, [ex, y - 0.046, z], 'propRpm', 4, 0.006, ink, false, true);
    d.text('OIL / FUEL', [ex, y - 0.065, z], 0.0031, Math.PI, ink);
    d.text('--', [ex, y - 0.076, z], 0.005, Math.PI, amber);
  }
  d.text('MAP / NAV INOP', at(682, 240, -0.001), 0.009, Math.PI, amber);
  // Systems MFD: actual gear and flap positions. Trim/environment fields have no invented values.
  const mx = px(682),
    my = py(400);
  for (const [u, v] of [
    [669, 356],
    [661, 368],
    [677, 368],
  ]) {
    const g = group(cabin, `PC12-gear-icon-${u}`, at(u, v, -0.001)),
      dd = detailKit(g, g.name);
    dd.box([0.007, 0.012, 0.001], [0, 0, 0], d.green);
    dd.finish();
    bindings.push({
      node: g.name,
      source: 'gearDown',
      property: 'visible',
      scale: 1,
      missing: 'hide',
    });
  }
  const transit = group(cabin, 'PC12-gear-transit', at(669, 383, -0.001)),
    td = detailKit(transit, transit.name);
  td.text('TRANSIT', [0, 0, 0], 0.0045, Math.PI, amber);
  td.finish();
  bindings.push({
    node: transit.name,
    source: 'gearTransit',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  d.text('GEAR', at(669, 344), 0.0045, Math.PI, ink);
  d.text('FLAP', at(713, 344), 0.0045, Math.PI, ink);
  for (const value of [0, 15, 30, 40]) {
    const y = my + 0.06 - value * 0.0012;
    d.text(String(value), [mx - 0.043, y, z], 0.004, Math.PI, ink);
    d.rod([mx - 0.032, y, z], [mx - 0.026, y, z], 0.0005, ink);
  }
  const flap = group(cabin, 'PC12-flap-pointer', [mx - 0.019, my + 0.06, z - 0.002]),
    fd = detailKit(flap, flap.name);
  fd.rod([0, 0, 0], [-0.007, 0, 0], 0.001, ink);
  fd.finish();
  bindings.push({
    node: flap.name,
    source: 'flapDegrees',
    property: 'position',
    axis: 'y',
    scale: -0.0012,
  });
  ins.available('flap-pointer', 'flapPosition', flap.name);
  d.text('TRIM / ELEC / CABIN', at(682, 423), 0.005, Math.PI, ink);
  d.text('INOP', at(682, 445), 0.007, Math.PI, amber);
  // Standby display to pilot's left; independent attitude nodes share the same measured signals.
  const sx = px(285),
    sy = py(289);
  ins.horizon('ESIS', [sx, sy, z + 0.009], 0.06, 0.045);
  // A backing plane isolates the standby aperture from the neighboring moving PFD card.
  sheet(d, rect(sx, sy, 0.06, 0.045, z + 0.011), black, [0, 0, -1]);
  sheet(
    d,
    rect(sx, sy, 0.077, 0.067, z - 0.004),
    black,
    [0, 0, -1],
    [rect(sx, sy, 0.06, 0.045, z - 0.004)],
  );
  pt.knob(sx + 0.017, sy - 0.041, z - 0.015, 0.005);
  ins.readout('ESIS-speed', [sx + 0.024, sy, z - 0.006], 'knots', 3, 0.0045, ink, false, true);
  ins.readout('ESIS-altitude', [sx - 0.021, sy, z - 0.006], 'feet', 5, 0.0034, ink, true, true);
  // Brow guidance controller, audio panels and side PFD controllers.
  for (const [u, v, w, h] of [
    [682, 128, 0.27, 0.056],
    [471, 149, 0.17, 0.049],
    [899, 149, 0.17, 0.049],
    [540, 276, 0.053, 0.18],
    [826, 276, 0.053, 0.18],
  ]) {
    beveledBox(d, [w, h, 0.018], at(u, v, -0.012), black, 0.005);
    for (let n = 0; n < 5; n++) {
      const x = px(u) + w * 0.4 - n * w * 0.2;
      pt.knob(x, py(v) - h * 0.23, z - 0.028, 0.004);
      d.box([0.012, 0.006, 0.003], [x, py(v) + h * 0.22, z - 0.024], face);
    }
    if (h > 0.1)
      for (let n = 0; n < 7; n++) {
        pt.knob(px(u), py(v) + 0.07 - n * 0.022, z - 0.025, 0.005);
      }
  }
  for (const [u, label] of [
    [609, 'SPD'],
    [650, 'HDG'],
    [692, 'NAV'],
    [735, 'ALT'],
  ])
    d.text(label, at(u, 113, -0.025), 0.004, Math.PI, ink);
  for (const side of [-1, 1]) {
    const x = px(side === 1 ? 184 : 1182);
    pt.vent(x, py(348), z - 0.04, 'round', 0.028);
    for (let row = 0; row < 2; row++)
      for (let n = 0; n < 5; n++)
        pt.knob(side * 0.24 + (n - 2) * 0.022, 2.11 - row * 0.028, z - 0.02, 0.004);
  }
  // The gear lever: a short alloy arm out of its slot to a white wheel knob standing on edge,
  // hanging a little down at rest (gear down).
  const P = partPalette();
  const gear = group(cabin, 'PC12-gear-handle', at(552, 442, -0.04)),
    gd = detailKit(gear, gear.name);
  {
    const handle = placed(gd, [0, 0, 0.038], [-0.2, 0, 0]);
    handle.add(bar([0, 0, 0], [0, 0, -0.05], 0.0045, 12), P.alloy);
    handle.add(
      lathe(
        [
          [0, -0.009],
          [0.014, -0.0092],
          [0.0195, -0.007],
          [0.0205, 0],
          [0.0195, 0.007],
          [0.014, 0.0092],
          [0, 0.009],
        ],
        22,
      )
        .rotateZ(Math.PI / 2)
        .translate(0, 0, -0.064),
      P.white,
    );
  }
  gd.finish();
  d.box([0.012, 0.07, 0.003], [px(552), py(442), z - 0.0015], black);
  d.text('LDG GEAR', at(552, 402, -0.002), 0.0042, Math.PI, ink);
  bindings.push({
    node: gear.name,
    source: 'gear',
    property: 'rotation',
    axis: 'x',
    offset: -0.7,
    scale: 0.7,
  });
  // The PC-12's U yokes (pc12Yoke) with the silver checklist plate. Positive roll is right-bank,
  // toward local -X. The hub stands 8 cm out of the panel, about 14 cm of column showing ahead of
  // the plate, and the column runs 13 cm on into the panel, past the wheel's 6 cm of aft travel.
  for (const u of [375, 997]) {
    const g = group(cabin, `PC12-yoke-${u}`, at(u, 414, -0.08)),
      dd = detailKit(g, g.name);
    pc12Yoke(dd, P, { plate: m.metal });
    dd.text('PILATUS', [0, 0.045, -0.0875], 0.0065, Math.PI, black);
    dd.finish();
    bindings.push(
      { node: g.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.65 },
      { node: g.name, source: 'pitchInput', property: 'position', axis: 'z', scale: -0.06 },
    );
  }
  const pedestal = group(cabin, 'PC12-pedestal', [0, 1.63, 2.2]),
    pd = detailKit(pedestal, pedestal.name);
  beveledBox(pd, [0.29, 0.38, 1.25], [0, 0, 0], face, 0.025);
  // Touchscreen above the single power lever, followed by the cursor controller.
  d.box([0.085, 0.115, 0.075], [0, 1.867, 2.68], black);
  const touch = group(cabin, 'PC12-touchscreen', [0, 1.93, 2.65]);
  touch.rotation.x = -0.35;
  const dd = detailKit(touch, touch.name);
  beveledBox(dd, [0.147, 0.12, 0.02], [0, 0, 0], black, 0.008);
  dd.text('AVIONICS', [0, 0.03, -0.014], 0.007, Math.PI, ink);
  dd.text('INOP', [0, 0, -0.014], 0.009, Math.PI, amber);
  for (const x of [-0.04, 0, 0.04])
    dd.add(new T.CylinderGeometry(0.005, 0.005, 0.009, 12).rotateX(Math.PI / 2), m.metal, [
      x,
      -0.047,
      -0.02,
    ]);
  dd.finish();
  const power = group(pedestal, 'PC12-power', [0.055, 0.2, 0.06]),
    powerD = detailKit(power, power.name);
  {
    const tilt = Math.atan2(-0.055, 0.14);
    powerD.add(
      place(
        roundedBox([0.012, Math.hypot(0.14, 0.055), 0.02], 0.003, 1),
        [0, 0.07, -0.0275],
        [tilt, 0, 0],
      ),
      P.alloy,
    );
    for (const [material, geometry] of pc12PowerGrip(P))
      powerD.add(place(geometry, [0, 0.14, -0.055], [tilt, 0, 0]), material);
  }
  powerD.finish();
  bindings.push({
    node: power.name,
    source: 'power',
    property: 'rotation',
    axis: 'x',
    offset: -0.3,
    scale: 0.65,
  });
  const flapLever = group(pedestal, 'PC12-flap-handle', [-0.09, 0.22, 0.2]),
    flapD = detailKit(flapLever, flapLever.name);
  // Flap selector: an airfoil knob on a short blade out of its slot.
  flapSelectorGeometry(placed(flapD, [0, -0.04, 0]), { style: 'lever', height: 0.05, scale: 0.85 });
  flapD.finish();
  pd.box([0.01, 0.002, 0.16], [-0.09, 0.1905, 0.13], black);
  pd.box([0.014, 0.002, 0.2], [0.055, 0.1905, 0.03], black);
  bindings.push({
    node: flapLever.name,
    source: 'flapPosition',
    property: 'position',
    axis: 'z',
    scale: -0.08,
  });
  pd.ring(0.035, 0.008, [0, 0.205, -0.37], black, 'y');
  pd.box([0.105, 0.012, 0.09], [0, 0.21, -0.51], black);
  for (const x of [-0.1, 0.1]) pd.box([0.022, 0.01, 0.025], [x, 0.205, -0.36], m.metal);
  pd.finish();
  // Actual cockpit side panels, footwell and overhead equipment.
  for (const side of [-1, 1]) {
    const g = group(cabin, `PC12-side-panel-${side}`, [side * 0.68, 1.73, 2.18]);
    g.rotation.y = -side * 0.95;
    const sd = detailKit(g, g.name);
    beveledBox(sd, [0.28, 0.42, 0.025], [0, 0, 0], face, 0.01);
    for (let row = 0; row < 8; row++)
      for (let col = 0; col < 5; col++) {
        const x = -0.11 + col * 0.055,
          y = -0.16 + row * 0.046;
        sd.box([0.029, 0.016, 0.005], [x, y, -0.018], black);
        sd.add(new T.CylinderGeometry(0.0035, 0.0035, 0.005, 8).rotateX(Math.PI / 2), m.metal, [
          x,
          y,
          -0.025,
        ]);
      }
    sd.finish();
    d.box([0.06, 0.4, 1.38], [side * 0.68, 1.48, 2.4], face);
    d.ring(0.05, 0.006, [side * 0.64, 1.7, 1.87], m.metal, 'y');
    for (const j of [-1, 1]) {
      const g = group(cabin, `PC12-pedal-${side}-${j}`, [side * 0.35 + j * 0.09, 1.37, 2.76]),
        dd = detailKit(g, g.name);
      pc12Pedal(dd, P);
      dd.finish();
      bindings.push({
        node: g.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -j * 0.045,
      });
    }
  }
  // Cabin floor trimmed to the skin (the flat slab stood out of the tapering aft cabin).
  fittedFloor(d, m.rings, m.dark, {
    y: 1.265,
    front: 3.05,
    back: -3.65,
    width: 1.3,
    thickness: 0.03,
  });
  d.box([1.3, 0.78, 0.025], [0, 1.64, 3.1], face);
  for (const side of [-1, 1]) {
    beveledBox(d, [0.45, 0.68, 0.03], [side * 0.37, 1.61, 3.075], black, 0.025);
    for (const zz of [2.4, 2.65])
      d.rod([side * 0.52, 1.27, zz], [side * 0.22, 1.27, zz], 0.009, m.metal);
    const x = side * 0.25;
    for (let row = 0; row < 2; row++) {
      const y = 2.11 - row * 0.028;
      d.box([0.14, 0.023, 0.006], [x, y, z - 0.008], black);
      for (let n = 0; n < 5; n++)
        d.text(
          ['BAT', 'GEN', 'ICE', 'LTS', 'TEST'][n],
          [x + 0.052 - n * 0.026, y + 0.012, z - 0.014],
          0.003,
          Math.PI,
          ink,
        );
    }
  }
  const oh = group(cabin, 'PC12-overhead', [0, 2.72, 2.25]);
  oh.rotation.x = -1.1;
  d.box([0.235, 0.115, 0.138], [0, 2.769, 2.215], liner);
  const od = detailKit(oh, oh.name);
  // A medium grey panel in the cream headliner (Apex photograph a.jpg), not the dark main-panel
  // paint.
  beveledBox(od, [0.26, 0.3, 0.02], [0, 0, 0], mat('PC12-overhead', '#73777a'), 0.01);
  // Electrical power management panel (NG/NGX photographs): rows of bat-handle toggles on a
  // bus diagram, and the red-guarded MASTER POWER switch in its red field at the top right as
  // the pilot looks up (local +y is aft, -x is the right side).
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 5; col++) {
      if (row === 0 && col === 4) continue;
      panelToggle(od, P, [0.1 - col * 0.05, 0.1 - row * 0.075, -0.0105]);
    }
  od.box([0.22, 0.0015, 0.001], [0, 0.07, -0.0105], ink);
  od.box([0.0015, 0.15, 0.001], [-0.01, 0.0, -0.0105], ink);
  od.box([0.05, 0.045, 0.002], [-0.095, 0.1, -0.011], d.red);
  panelToggle(od, P, [-0.095, 0.1, -0.012]);
  od.box([0.022, 0.004, 0.028], [-0.095, 0.115, -0.026], d.red);
  od.text('MASTER POWER', [-0.095, 0.128, -0.0125], 0.004, Math.PI, ink);
  od.finish();
  // Two crew and six executive seats, with broad tapered backs and a center aisle.
  for (const [row, zz, facing] of [
    [0, 1.85, 0],
    [1, 0.25, Math.PI],
    [2, -1.32, 0],
    [3, -2.9, 0],
  ])
    for (const side of [-1, 1]) {
      const crew = row === 0 ? 0.17 : 0,
        g = group(cabin, `PC12-seat-${row}-${side}`, [side * 0.39, 1.56 + crew, zz]);
      g.rotation.y = facing;
      const dd = detailKit(g, g.name);
      beveledBox(dd, [0.47, 0.15, 0.5], [0, 0, 0], leather, 0.04);
      const backShape = new T.Shape();
      const backContour = [
        [-0.17, 0.04],
        [-0.215, 0.16],
        [-0.205, 0.45],
        [-0.14, 0.64],
        [0.14, 0.64],
        [0.205, 0.45],
        [0.215, 0.16],
        [0.17, 0.04],
      ];
      backContour.forEach(([x, y], i) => {
        if (i) backShape.lineTo(x, y);
        else backShape.moveTo(x, y);
      });
      backShape.closePath();
      const back = dd.add(
        new T.ExtrudeGeometry(backShape, {
          depth: 0.07,
          bevelEnabled: true,
          bevelSize: 0.018,
          bevelThickness: 0.018,
          bevelSegments: 2,
          steps: 1,
        }),
        leather,
        [0, 0, -0.245],
      );
      back.rotation.x = -0.08;
      outline(
        dd,
        backContour.map(([x, y]) => [x * 0.89, y * 0.91 + 0.025, -0.142 - y * 0.08]),
        0.0015,
        wood,
      );
      beveledBox(dd, [0.26, 0.16, 0.11], [0, 0.73, -0.24], leather, 0.035);
      beveledBox(dd, [0.285, 0.35, 0.035], [0, 0.32, -0.15], liner, 0.011);
      for (const yy of [0.19, 0.42]) dd.rod([-0.13, yy, -0.13], [0.13, yy, -0.13], 0.0015, wood);
      for (const x of [-0.21, 0.21]) {
        dd.rod([x, 0.06, -0.09], [x, 0.2, -0.09], 0.014, m.metal);
        dd.rod([x, 0.2, -0.13], [x, 0.2, 0.17], 0.026, leather);
        dd.rod([x, -0.22 - crew, -0.1], [x, -0.05, -0.1], 0.015, m.metal);
      }
      dd.rod([-0.17, 0.087, -0.12], [0.17, 0.087, 0.1], 0.013, black);
      dd.box([0.035, 0.018, 0.035], [0, 0.092, 0], m.metal);
      dd.finish();
    }
  for (const side of [-1, 1]) {
    // Sidewall liner follows the skin as the cabin narrows aft (it cut through the last frame).
    const inside = (zz) =>
      Math.min(
        0.7,
        skinHalfWidth(m.rings, zz, 1.355) - 0.025,
        skinHalfWidth(m.rings, zz, 1.785) - 0.025,
      );
    for (let zz = 1.25; zz > -3.5; zz -= 0.4) {
      const za = zz,
        zb = Math.max(-3.55, zz - 0.4),
        xa = side * inside(za),
        xb = side * inside(zb);
      quad(d, [xa, 1.355, za], [xb, 1.355, zb], [xb, 1.785, zb], [xa, 1.785, za], liner, [
        -side,
        0,
        0,
      ]);
      quad(
        d,
        [xa, 1.785, za],
        [xb, 1.785, zb],
        [xb + side * 0.015, 1.785, zb],
        [xa + side * 0.015, 1.785, za],
        liner,
        [0, 1, 0],
      );
    }
    d.box([0.09, 0.025, 4.8], [side * 0.685, 1.8, -1.15], wood);
    for (const zz of [-0.5, -2.4]) {
      beveledBox(d, [0.018, 0.36, 0.7], [side * 0.68, 1.57, zz], wood, 0.006);
      for (const delta of [-0.35, 0.35])
        d.ring(0.037, 0.005, [side * 0.7, 1.82, zz + delta], m.metal, 'y');
    }
    for (const zz of [0.25, -1.32, -2.9]) {
      d.ring(0.025, 0.005, [side * 0.37, 2.69, zz], m.metal, 'y');
      ellipsoid(d, [side * 0.37, 2.68, zz], [0.015, 0.01, 0.015], black, 10);
    }
  }
  sheet(
    d,
    [
      [-0.5, 2.7, 1.5],
      [0.5, 2.7, 1.5],
      [0.5, 2.7, -2.7],
      [0.37, 2.66, -3.72],
      [-0.37, 2.66, -3.72],
      [-0.5, 2.7, -2.7],
    ],
    liner,
    [0, -1, 0],
  );
  d.box([0.38, 1.15, 0.4], [-0.37, 1.85, -3.45], wood);
  sheet(
    d,
    [
      [-0.61, 1.27, -3.72],
      [-0.61, 2.2, -3.72],
      [-0.5, 2.53, -3.72],
      [-0.37, 2.66, -3.72],
      [0.37, 2.66, -3.72],
      [0.5, 2.53, -3.72],
      [0.61, 2.2, -3.72],
      [0.61, 1.27, -3.72],
    ].map(([x, y, zz]) => [
      Math.sign(x) * Math.min(Math.abs(x), skinHalfWidth(m.rings, zz, y) - 0.02),
      y,
      zz,
    ]),
    liner,
    [0, 0, 1],
  );
  beveledBox(d, [0.4, 1.2, 0.025], [0.22, 1.9, -3.7], wood, 0.01);
  d.rod([0.08, 1.85, -3.68], [0.08, 1.94, -3.68], 0.009, m.metal);
  d.box([0.025, 1.38, 0.62], [0.55, 1.94, 0.95], liner);
  // Fit the flight deck to the airframe, so no painted skin shows from the seats: a bulkhead
  // beside and behind the panel out to the walls, the panel's blue-grey down the sidewalls to
  // the window band and cream trim over the band (its own apertures) and the crown, from the
  // cabin partition to the footwell wall.
  cockpitBulkhead(d, root, { z: 2.936, yFrom: 1.97, yTo: 2.34, material: face });
  // Behind the footwell wall, out to the skin beside it and down past the floor's front edge.
  cockpitBulkhead(d, root, { z: 3.114, yFrom: 1.2, yTo: 2.06, material: face });
  // Carpet strip closing the floor's front edge against the footwell wall.
  d.box([1.3, 0.03, 0.075], [0, 1.25, 3.075], m.dark);
  const trim = mat('PC12-trim', '#cbc7b8', { roughness: 0.8 });
  const lining = (yFrom, yTo, ySteps, material) =>
    cockpitLiner(d, root, { zFrom: 1.25, zTo: 3.11, yFrom, yTo, material, zSteps: 20, ySteps });
  lining(1.268, 1.965, 8, face);
  lining(2.6, 2.8, 4, trim);
  lining(1.15, 1.268, 1, m.dark);
  // The window band and the forward side sheet, windows and all, lined in cream.
  for (const line of m.cockpitLining) line(d, trim);
  // The parking brake handle's bracket under the pilot's panel.
  beveledBox(d, [0.1, 0.05, 0.02], [0.5, 1.955, 2.85], face, 0.004);
  d.finish();
  // Where the NGX's remaining controls are: the parking brake T-handle under the pilot's panel
  // and the condition lever (cut-off / ground idle / flight idle) right of the power lever,
  // which runs and stops the engine.
  const stations = [
    {
      action: 'brake',
      style: 'tee',
      at: [0.5, 1.958, 2.8395],
      label: 'PARK BRAKE',
      labelAt: [0, -0.018, -0.001],
      labelHeight: 0.004,
    },
    {
      action: 'engine',
      style: 'condition',
      at: [-0.03, 1.821, 2.25],
      height: 0.1,
      rake: -0.03,
      shaft: 'round',
    },
  ];
  // Identical crew displays share calculations, while retaining independent physical nodes.
  for (const [name, value] of Object.entries(derived)) {
    if (!name.includes('PFD-R')) continue;
    const shared = name.replaceAll('PFD-R', 'PFD-L');
    const normalized =
      typeof value === 'object'
        ? {
            ...value,
            args: value.args.map((v) =>
              typeof v === 'string' ? v.replaceAll('PFD-R', 'PFD-L') : v,
            ),
          }
        : value;
    if (JSON.stringify(normalized) !== JSON.stringify(derived[shared])) continue;
    for (const binding of bindings) if (binding.source === name) binding.source = shared;
    for (const expression of Object.values(derived))
      if (typeof expression === 'object')
        expression.args = expression.args.map((v) => (v === name ? shared : v));
    delete derived[name];
  }
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
