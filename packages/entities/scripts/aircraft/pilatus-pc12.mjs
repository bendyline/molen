/** 2020 PC-12/47E NGX, MSN2001+, PT6E-67XP / Honeywell ACE.
 * Main axle datum; +Z nose, +X pilot left. POH 02406 and factory plans/photos.
 * The model-building plan contains legacy four-blade callouts; the NGX POH wins.
 */
import { cockpitBulkhead } from './cockpit-fit.mjs';
import {
  bar,
  contour,
  flapSelectorGeometry,
  lathe,
  leverGate,
  loftUp,
  partPalette,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { controlPanel } from './console-panels.mjs';
import { archOutline, surface, ventOutlet } from './ga-interior.mjs';
import { artLine } from './gauge-atlas.mjs';
import { glassScreen } from './glass-screens.mjs';
import { breakerRows, seatColours } from './heavy-deck.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import {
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
import {
  aperture,
  cabinDivider,
  clubSeat,
  facetsAround,
  lay,
  liningStrip,
  paneLoop,
  panelHood,
  paneTrim,
  ringSkin,
  tiedCurtain,
} from './turboprop-cabin.mjs';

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
  // The windows are cut in the painted skin, on dark seals: two front panes, whose glass lies
  // under a panel cut round each, and one large D beside each pilot (NGX photographs).
  const skin = ringSkin(rings);
  for (const j of [0, 1, 12, 13])
    quad(d, p(2, j), p(3, j), p(3, (j + 1) % 14), p(2, (j + 1) % 14), glass, [0, 1, 1]);
  for (const j of [3, 10])
    quad(d, p(2, j), p(3, j), p(3, j + 1), p(2, j + 1), paint, [j === 3 ? 1 : -1, 0, 0]);
  // Metres along the section per section point, midway up the windscreen.
  const across = 0.4,
    down = 0.285,
    frontPanes = paneLoop(
      [
        [3.39, 0.09],
        [2.46, 0.075],
        [2.46, 1.84],
        [3.39, 1.83],
      ],
      0.055,
      {
        scale: (v) => (v < 1 ? v * across : across + (v - 1) * down),
        back: (m) => (m < across ? m / across : 1 + (m - across) / down),
      },
    );
  // Section points climb toward the header, so an edge straight in space takes extra points.
  const onSkin = (loop) =>
    loop.flatMap(([z0, y0], i) => {
      const [z1, y1] = loop[(i + 1) % loop.length],
        n = Math.ceil(Math.abs(z1 - z0) / 0.1) || 1;
      return Array.from({ length: n }, (_, k) => {
        const z = z0 + ((z1 - z0) * k) / n;
        return [z, skin.toV(z, y0 + ((y1 - y0) * k) / n)];
      });
    });
  const sideWindow = onSkin(
    paneLoop(
      [
        [3.1, 2.25, 0.035],
        [2.42, 2.545, 0.1],
        [2.0, 2.57, 0.17],
        [1.95, 2.1, 0.13],
        [2.45, 2.085, 0.1],
      ],
      0.1,
      { n: 4 },
    ),
  );
  for (const side of [-1, 1]) {
    lay(
      d,
      facetsAround(skin, side, {
        from: rings[2].z,
        to: rings[3].z,
        k0: 0,
        k1: 2,
        openings: [frontPanes],
        inset: -0.003,
      }),
      paint,
      { middle: 1.7 },
    );
    outline(d, aperture(skin, side, frontPanes, -0.003), 0.005, dark);
  }
  // NGX cabin windows: rounded rectangles with large corner radii (AERO 2025 door photo), at the
  // EI-NGX side-photo stations; the starboard over-wing exit frames the second window (HB-FJL).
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
  const cabinWindows = {};
  for (const side of [-1, 1]) {
    const at = (z, y) => [side * (skin.wall(z, y) + 0.001), y, z];
    // Five NGX rectangles on starboard; the port airstair replaces the forwardmost window.
    const windows = (
      side === 1 ? [0.77, 0.175, -0.59, -1.58] : [1.44, 0.77, 0.175, -0.59, -1.58]
    ).map((z) => rounded(z, 2.27, 0.3, 0.39, 0.105));
    const apertures = windows.map((w) => w.map(([z, y]) => [z, skin.toV(z, y)]));
    cabinWindows[side] = apertures;
    lay(
      d,
      facetsAround(skin, side, {
        from: rings[2].z,
        to: rings[9].z,
        k0: 2,
        k1: 3,
        openings: [sideWindow, ...apertures],
      }),
      paint,
      { middle: 1.8 },
    );
    for (const [n, w] of [sideWindow, ...apertures].entries()) {
      const h = aperture(skin, side, w);
      sheet(d, h, n ? tinted : glass, [side, 0, 0]);
      outline(d, h, 0.007, dark);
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
      for (const v of [-0.28, 0.28]) d.box([0.016, 0.023, 0.1], at(z + v, y + h / 2), metal);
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
    metal,
    skin,
    sideWindow,
    frontPanes,
    cabinWindows,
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

/** The flight deck and cabin, after the PC-12 NG cockpit photograph: a charcoal panel with two
 * displays stacked between the pilots' own, a grey electrical panel flush in a cream ceiling, two
 * outlets behind it, and a dark wood partition with a tied-back curtain across the doorway. */
function pc12Cockpit(root, m) {
  const { skin, sideWindow, frontPanes, cabinWindows } = m,
    cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'PC12-cabin'),
    ins = instrumentGeometry(cabin, 'PC12'),
    { bindings, derived, ink, black } = ins,
    P = partPalette(),
    smooth = (name, colour, roughness = 0.85) =>
      mat(name, colour, { roughness, metalness: 0.03, flatShading: false }),
    face = mat('PC12-panel', '#3f4346', { roughness: 0.8 }),
    cream = smooth('PC12-sidewall', '#cdc7b6'),
    headliner = smooth('PC12-headliner', '#d8d3c5'),
    hood = smooth('PC12-hood', '#282b2d', 0.95),
    wood = smooth('PC12-cabinet', '#43372f', 0.55),
    leather = smooth('PC12-leather', '#c6bfae', 0.78),
    carpet = smooth('PC12-carpet', '#4a4a4b', 0.97),
    curtain = smooth('PC12-curtain', '#7b7d7a', 0.95),
    metal = mat('PC12-brightwork', '#b4b6b5', { metalness: 0.6, roughness: 0.4 });
  // Four 10.4-inch 4:3 displays; the factory photo shows them 165 px wide.
  const sw = 0.211328,
    sh = 0.158496,
    k = sw / 165,
    px = (u) => (682 - u) * k,
    py = (v) => 2.28 - (v - 240) * k,
    z = 2.84,
    floor = 1.265,
    base = 1.978,
    half = 0.655,
    foot = 0.728,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  const look = { face: '#2b2e31', ink: '#e6e8e3', line: '#131618', key: '#494e52' };
  const plate = (name, options, parent = cabin) =>
    controlPanel(parent, `PC12-${name}`, {
      rotation: [0, 0, 0],
      ...options,
      look: { ...look, ...options.look },
    });
  const screen = (name, options, parent = cabin) =>
    glassScreen(parent, `PC12-${name}`, {
      style: 'epic',
      ...options,
      bezel: { width: 0.012, depth: 0.01, colour: '#17191b', ...options.bezel },
    });

  // The panel under its hood, which runs on to the windscreen and out to the walls.
  const outlinePoints = archOutline({
    half,
    base,
    top: 2.487,
    corner: 0.2,
    arch: 0.07,
    taper: half - foot,
  });
  sheet(
    d,
    outlinePoints.map(([x, y]) => [x, y, z]),
    face,
    [0, 0, -1],
  );
  panelHood(d, skin, {
    outline: outlinePoints,
    z,
    foot: 3.435,
    wall: skin.wall,
    low: 2.16,
    material: hood,
  });
  // Its lower edge turns forward over the footwell.
  surface(
    d,
    [
      [0, 0],
      [-0.012, 0.004],
      [-0.016, 0.02],
      [-0.016, 0.1],
    ].map(([dy, dz]) => [-foot, 0, foot].map((x) => [x, base + dy, z + dz])),
    face,
    { toward: () => [0, -1, -0.4] },
  );

  // A flight display for each pilot, the map over the systems page between them.
  const keys = { left: 7, right: 7 },
    own = { size: [sw, sh], bezel: { keys } };
  screen('PFD-L', { ...own, at: [0.344, py(274), z - 0.005], page: 'pfd' });
  screen('MFD', { ...own, at: at(682, 240, -0.005), page: 'mfd', engine: 'turboprop' });
  screen('systems', { ...own, at: at(682, 400, -0.005), page: 'systems', engine: 'turboprop' });
  screen('PFD-R', { ...own, at: [-0.344, py(274), z - 0.005], page: 'pfd' });
  screen('standby', {
    at: [0.527, 2.262, z - 0.005],
    size: [0.066, 0.05],
    page: 'standby',
    bezel: { width: 0.009 },
  });
  plate('standby-keys', {
    at: [0.527, 2.183, z],
    size: [0.09, 0.062],
    legend: 3,
    rows: ['k:BARO b:STD', 'b:CAGE b:MENU'],
  });
  plate('audio', {
    at: [-0.527, 2.222, z],
    size: [0.092, 0.142],
    legend: 3,
    rows: ['b:COM1 b:COM2', 'b:NAV1 b:NAV2', 'b:SPKR b:MKR', 'k:VOL k:INT'],
  });
  plate('guidance', {
    at: [0, 2.421, z],
    size: [0.3, 0.052],
    thick: 0.014,
    legend: 2.8,
    rows: ['k:HDG b:NAV b:APPR b:AP b:YD K:VS b:VNAV b:ALT k:SEL', { row: 'x', h: 0.12 }],
  });
  for (const side of [-1, 1]) {
    plate(`display-keys-${side}`, {
      at: [side * 0.262, 2.402, z],
      size: [0.19, 0.04],
      legend: 2.6,
      rows: ['b:RNG- b:RNG_+ b:MAP b:PLAN b:VOR b:FMS k:CRS'],
    });
    // Tuning and format keys down either side of the middle displays.
    plate(`radio-${side}`, {
      at: [side * 0.1715, py(258), z],
      size: [0.076, 0.192],
      legend: 2.8,
      rows: ['k:COM k:NAV', 'b:SWAP b:SWAP', 'b:XPDR b:ADF', 'b:DME b:DIR', 'k:SEL k:BRT'],
    });
    ventOutlet(d, {
      at: [side * 0.638, 2.055, z - 0.002],
      radius: 0.029,
      ring: face,
      ball: black,
      vane: black,
    });
  }

  // Lower row: switches along the bottom of the panel, the gear lever beside the lower display.
  const low = 2.053,
    tall = 0.13;
  plate('lights', {
    at: [0.503, low, z],
    size: [0.146, tall],
    title: 'LIGHTS',
    legend: 3,
    rows: ['k:PANEL k:DISPLAY k:FLOOD', 'b:MIC b:TEST b:CHRONO'],
  });
  plate('ice', {
    at: [0.326, low, z],
    size: [0.2, tall],
    title: 'ICE PROTECTION',
    legend: 3,
    rows: ['T:PROP T:INERT_SEP T:BOOTS T:PROBES', 't:WSHLD_L t:WSHLD_R t:PUSHER'],
  });
  plate('gear', { at: [px(552) + 0.004, 2.034, z], size: [0.094, 0.104], rows: ['x'] });
  plate('fuel', {
    at: [-0.1705, 2.034, z],
    size: [0.094, 0.104],
    title: 'FUEL',
    legend: 3,
    rows: ['T:PUMP_L T:PUMP_R', 'b:RESET b:TEST'],
  });
  plate('environment', {
    at: [-0.326, low, z],
    size: [0.2, tall],
    title: 'CABIN PRESSURE - TEMPERATURE',
    legend: 3,
    rows: ['K:MODE k:LDG_ALT g:DUMP T:SYS', 'k:COCKPIT k:CABIN T:FAN'],
  });
  plate('oxygen', {
    at: [-0.503, low, z],
    size: [0.146, tall],
    title: 'OXYGEN - LIGHTS',
    legend: 3,
    rows: ['g:PASS T:CREW', 'k:PANEL k:FLOOD'],
  });

  const sources = {
    yaw: { component: 'aircraftState', path: ['yaw'] },
    pitchInput: { component: 'aircraftInput', path: ['pitch'] },
    rollInput: { component: 'aircraftInput', path: ['roll'] },
    yawInput: { component: 'aircraftInput', path: ['yaw'] },
    power: { component: 'aircraftInput', path: ['power'] },
    gear: { component: 'aircraftState', path: ['gearPosition'] },
    flapPosition: { component: 'aircraftState', path: ['flapPosition'] },
  };
  Object.assign(derived, {
    northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', Math.PI * 2] },
  });
  // The gear lever: a short alloy arm out of its slot to a white wheel knob standing on edge,
  // hanging a little down at rest (gear down).
  const gear = group(cabin, 'PC12-gear-handle', at(552, 442, -0.004)),
    gd = detailKit(gear, gear.name);
  {
    const handle = placed(gd, [0, 0, 0], [-0.2, 0, 0]);
    handle.add(bar([0, 0, 0.004], [0, 0, -0.05], 0.0045, 12), P.alloy);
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
  leverGate(placed(d, at(552, 442, -0.004)), { size: [0.024, 0.07], marks: 2 });
  for (const [label, dx, dy, height] of [
    ['UP', -0.024, 0.025, 0.0046],
    ['DN', -0.024, -0.025, 0.0046],
    ['LDG GEAR', 0.002, 0.053, 0.0046],
  ])
    d.text(label, [px(552) + dx, py(442) + dy, z - 0.0052], height, Math.PI, ink);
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
    d.add(new T.CylinderGeometry(0.027, 0.031, 0.006, 20).rotateX(Math.PI / 2), face, [
      px(u),
      py(414),
      z - 0.006,
    ]);
    bindings.push(
      { node: g.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.65 },
      { node: g.name, source: 'pitchInput', property: 'position', axis: 'z', scale: -0.06 },
    );
  }

  // Centre pedestal: the touch screen on its stand, the power lever and flaps, then the cursor
  // controller between the seats.
  const pedestal = group(cabin, 'PC12-pedestal', [0, 1.63, 2.2]),
    pd = detailKit(pedestal, pedestal.name),
    onTop = [Math.PI / 2, 0, 0],
    deck = 0.19;
  pd.add(roundedBox([0.29, 0.38, 0.96], 0.02, 1, 2), face, [0, 0, 0.14]);
  pd.add(roundedBox([0.17, 0.2, 0.18], 0.012, 1, 1), face, [0, 0.2, 0.533]);
  screen(
    'touchscreen',
    {
      at: [0, 0.3, 0.442],
      rotation: [0.62, 0, 0],
      size: [0.13, 0.087],
      page: 'text',
      lines: ['COM1   118.30', 'NAV1   113.90', 'XPDR     1200', 'FPL    ACTIVE'],
      bezel: { width: 0.011, depth: 0.012 },
    },
    pedestal,
  );
  const slot = (x, y0, y1, width) => (_, h) =>
    [
      [width + 3, '#5b6064'],
      [width, '#08090a'],
    ]
      .map(([size, colour]) =>
        artLine(
          [-x * 1000, h / 2 - y0 * 1000],
          [-x * 1000, h / 2 - y1 * 1000],
          size,
          colour,
          'round',
        ),
      )
      .join('');
  const slots = [
    slot(0.055, 0.09, 0.27, 9),
    slot(-0.03, 0.12, 0.24, 7),
    slot(-0.095, 0.1, 0.26, 6),
  ];
  plate(
    'quadrant',
    {
      at: [0, deck, 0.09],
      rotation: onTop,
      size: [0.27, 0.34],
      legend: 5,
      rows: [{ row: 'x', h: 9 }, 'x:POWER x:CONDITION x:FLAPS'],
      draw: (w, h) => slots.map((art) => art(w, h)).join(''),
    },
    pedestal,
  );
  const power = group(pedestal, 'PC12-power', [0.055, 0.18, 0.06]),
    powerD = detailKit(power, power.name);
  {
    const tilt = Math.atan2(-0.055, 0.16);
    powerD.add(
      place(
        roundedBox([0.012, Math.hypot(0.16, 0.055), 0.02], 0.003, 1),
        [0, 0.08, -0.0275],
        [tilt, 0, 0],
      ),
      P.alloy,
    );
    for (const [material, geometry] of pc12PowerGrip(P))
      powerD.add(place(geometry, [0, 0.16, -0.055], [tilt, 0, 0]), material);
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
  const flapLever = group(pedestal, 'PC12-flap-handle', [-0.095, 0.22, 0.17]),
    flapD = detailKit(flapLever, flapLever.name);
  // Flap selector: an airfoil knob on a short blade out of its slot.
  flapSelectorGeometry(placed(flapD, [0, -0.04, 0]), { style: 'lever', height: 0.05, scale: 0.85 });
  flapD.finish();
  bindings.push({
    node: flapLever.name,
    source: 'flapPosition',
    property: 'position',
    axis: 'z',
    scale: -0.08,
  });
  plate(
    'trim',
    {
      at: [0, deck, 0.325],
      rotation: onTop,
      size: [0.27, 0.12],
      legend: 4.6,
      rows: ['T:RUDDER g:FUEL_OFF T:AILERON b:DISC'],
    },
    pedestal,
  );
  plate(
    'cursor',
    {
      at: [0, deck, -0.2],
      rotation: onTop,
      size: [0.27, 0.23],
      legend: 4.6,
      rows: [
        'b:FPL b:DIR b:MENU b:CHART',
        { row: 'x x', h: 1.4 },
        'k:RANGE b:PAGE b:ENTER k:SELECT',
      ],
    },
    pedestal,
  );
  // The cursor ball in its ring, a hand rest behind it.
  pd.add(new T.TorusGeometry(0.028, 0.006, 8, 24).rotateX(Math.PI / 2), black, [0, 0.195, -0.196]);
  pd.add(
    new T.SphereGeometry(0.024, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    P.grip,
    [0, 0.19, -0.196],
  );
  pd.finish();

  // Overhead: the electrical power panel, flat in the ceiling behind the windscreen.
  const roofPitch = Math.atan((skin.roof(1.9, 0) - skin.roof(2.38, 0)) / 0.48),
    overhead = group(cabin, 'PC12-overhead', [0, skin.roof(2.235, 0.27, 0.014) - 0.002, 2.235]);
  overhead.rotation.x = -Math.PI / 2 + roofPitch;
  const od = detailKit(overhead, overhead.name),
    grey = { face: '#777b7c', ink: '#f1f1ec', line: '#5b5f61', key: '#23272a' };
  od.add(roundedBox([0.542, 0.233, 0.012], 0.005, 1, 2), black, [0, 0, 0.0055]);
  // Its bus diagram joins batteries and generators to the main and avionics buses.
  const bus = (w, h) =>
    [
      [-0.42, -0.2, 0.42, -0.2],
      [-0.42, 0.14, 0.42, 0.14],
      [-0.21, -0.2, -0.21, 0.14],
      [0.21, -0.2, 0.21, 0.14],
    ]
      .map(([x0, y0, x1, y1]) => artLine([x0 * w, y0 * h], [x1 * w, y1 * h], 1, '#e8e8e2'))
      .join('');
  for (const [name, x, width, title, rows, extra] of [
    [
      'test',
      0.202,
      0.13,
      'SYSTEM TEST',
      ['b:LAMP b:FIRE b:STALL', 'T:PUMP_L T:PUMP_R', 'b:OVSP b:ICE b:CVR'],
    ],
    [
      'electrical',
      0,
      0.27,
      'ELECTRICAL POWER MANAGEMENT',
      [
        'T:BAT_1 T:EXT_PWR T:GEN_1',
        'T:BAT_2 T:BUS_TIE T:GEN_2',
        't:NAV t:BEACON t:STROBE t:TAXI t:LANDING t:WING',
      ],
      { draw: bus },
    ],
    [
      'master',
      -0.202,
      0.13,
      'MASTER POWER',
      ['g:MASTER/red', 'T:AVIONICS T:CABIN', 'T:BELTS T:NO_SMOKE'],
    ],
  ])
    plate(
      `overhead-${name}`,
      { at: [x, 0, -0.0015], size: [width, 0.225], look: grey, legend: 4.4, title, rows, ...extra },
      overhead,
    );
  // The red field round the master switch.
  od.box([0.062, 0.046, 0.0016], [-0.202, 0.05, -0.0042], d.red);
  od.finish();
  const down = [-Math.PI / 2 + roofPitch, 0, 0],
    onRoof = (x, zz, drop = 0.003) => [x, skin.roof(zz, x, 0.014) - drop, zz];
  for (const side of [-1, 1]) {
    ventOutlet(d, {
      at: onRoof(side * 0.075, 2.045),
      rotation: down,
      radius: 0.034,
      ring: metal,
      ball: black,
      vane: black,
    });
    // Reading lights over the seats.
    d.add(new T.CylinderGeometry(0.03, 0.033, 0.005, 20), metal, onRoof(side * 0.3, 1.99));
    d.add(
      new T.CircleGeometry(0.024, 20).rotateX(Math.PI / 2),
      headliner,
      onRoof(side * 0.3, 1.99, 0.0062),
    );
  }
  // The compass hangs on the centre post under a short grey tube.
  d.add(bar([0, 2.79, 2.46], [0, 2.69, 2.55], 0.015, 14), metal);
  d.add(roundedBox([0.055, 0.05, 0.045], 0.012, 1, 2), black, [0, 2.655, 2.572]);
  ins.headingDrum('compass', [0, 2.655, 2.545], 0.024, 'trueHeading');

  // Side walls: a breaker panel by each pilot over a padded armrest with a wood cap.
  const gold = { collar: '#b9b4a6' };
  for (const side of [-1, 1]) {
    const y = 1.79,
      zz = 2.42,
      length = 0.4,
      slope = (skin.wall(zz + 0.15, y) - skin.wall(zz - 0.15, y)) / 0.3,
      x = Math.min(
        ...[-0.5, 0.5].flatMap((u) =>
          [-0.1, 0.1].map((v) => skin.wall(zz + u * length, y + v) - slope * u * length),
        ),
      );
    plate(`breakers-${side}`, {
      at: [side * (x - 0.013), y, zz],
      rotation: [0, Math.atan2(side, -slope), 0],
      thick: 0.012,
      size: [length, 0.2],
      look: { face: '#303336' },
      draw: breakerRows(5, 14, gold),
    });
    const rest = [side * (skin.wall(1.98, 1.93, 0.014) - 0.03), 1.93, 1.94];
    d.add(roundedBox([0.075, 0.06, 0.46], 0.022, 1, 2), leather, rest);
    d.add(roundedBox([0.05, 0.008, 0.4], 0.003, 1, 1), wood, [rest[0], 1.962, 1.94]);
  }

  // Crew seats in cream leather with tan headrests.
  for (const side of [-1, 1])
    crewSeat(d, 'airline', {
      at: [side * 0.378, 1.805, 1.99],
      floor: 1.805 - floor,
      width: 0.44,
      armrests: 'none',
      palette: seatColours('PC12', {
        cushion: '#c6bfae',
        trim: '#aaa18d',
        shell: '#a59c88',
        pad: '#8f7562',
      }),
    });
  // Pedals hang from a housing on the footwell's end wall.
  for (const side of [-1, 1])
    d.add(roundedBox([0.36, 0.07, 0.07], 0.01, 1, 1), hood, [side * 0.35, 1.57, 3.085]);
  for (const side of [-1, 1])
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

  // Lining, a finger's width inside the skin and cut round the same openings.
  const front = 3.44,
    divider = 1.6,
    aft = -3.66,
    inset = 0.014;
  for (const side of [-1, 1]) {
    lay(
      d,
      facetsAround(skin, side, {
        from: front,
        to: 2.4,
        k0: 0,
        k1: 2,
        openings: [frontPanes],
        inset,
      }),
      cream,
      { inward: true },
    );
    paneTrim(d, aperture(skin, side, frontPanes), cream, { width: 0.032 });
    const windows = cabinWindows[side];
    lay(
      d,
      facetsAround(skin, side, {
        from: front,
        to: aft,
        k0: 2,
        k1: 3,
        openings: [sideWindow, ...windows],
        inset,
      }),
      cream,
      { inward: true },
    );
    paneTrim(d, aperture(skin, side, sideWindow), cream, { width: 0.026, inset: 0.017 });
    for (const w of windows) paneTrim(d, aperture(skin, side, w), cream, { width: 0.02 });
  }
  const roof = { across: true, inset };
  liningStrip(d, skin, { ...roof, from: 2.4, to: divider, v1: 2, n: 4 }, headliner);
  liningStrip(d, skin, { ...roof, from: divider, to: aft, v1: 2, n: 2 }, headliner);
  const level =
    (y, off = inset) =>
    (zz) =>
      skin.toV(zz, y, off);
  liningStrip(d, skin, { from: front, to: aft, v0: 3, v1: level(1.46), n: 1 }, cream);
  liningStrip(d, skin, { from: front, to: aft, v0: level(1.46), v1: level(floor), n: 2 }, carpet);
  // Wood along the cabin under its windows.
  liningStrip(
    d,
    skin,
    {
      from: divider - 0.03,
      to: aft,
      v0: level(1.86, 0.03),
      v1: level(1.66, 0.03),
      n: 1,
      inset: 0.03,
    },
    wood,
  );
  fittedFloor(d, skin.rings, carpet, {
    y: floor,
    front: 3.12,
    back: aft,
    width: 1.62,
    thickness: 0.03,
  });
  // The footwell's end wall.
  cockpitBulkhead(d, root, { z: 3.114, yFrom: 1.2, yTo: 2.3, material: hood });
  // The partition behind the crew, its doorway's curtain tied back on the right.
  cabinDivider(d, skin, { z: divider, floor, half: 0.29, top: 2.68, material: wood, trim: metal });
  tiedCurtain(
    d,
    { x: -0.245, z: divider + 0.03, top: 2.7, bottom: floor + 0.12, width: 0.2, tie: 1.75 },
    curtain,
  );
  cabinDivider(d, skin, {
    z: aft + 0.02,
    floor,
    half: 0.24,
    top: 2.3,
    material: wood,
    trim: metal,
  });
  d.box([0.48, 1.04, 0.02], [0, floor + 0.52, aft - 0.004], leather);

  // Six passengers: a pair facing aft behind the door, four facing forward.
  for (const [zz, turned] of [
    [0.25, true],
    [-1.32, false],
    [-2.9, false],
  ])
    for (const side of [-1, 1])
      clubSeat(d, { at: [side * 0.41, floor, zz], turned, leather, trim: wood });
  // The parking brake handle's bracket under the pilot's panel.
  d.add(roundedBox([0.1, 0.055, 0.02], 0.004, 1, 1), face, [0.5, 1.952, 2.85]);
  d.finish();
  root.userData.cabinLining = {
    frame: '#cdc7b6',
    ceiling: '#d8d3c5',
    wall: '#cdc7b6',
    floor: '#4a4a4b',
  };
  // Where the NGX's remaining controls are: the parking brake T-handle under the pilot's panel
  // and the condition lever (cut-off / ground idle / flight idle) right of the power lever,
  // which runs and stops the engine.
  const stations = [
    {
      action: 'brake',
      style: 'tee',
      at: [0.5, 1.955, 2.8395],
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
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
