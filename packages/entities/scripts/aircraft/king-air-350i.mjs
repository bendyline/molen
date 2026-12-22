/** 2015 FL-1031+ King Air 350i / Pro Line Fusion. Main axle origin, +Z nose.
 * Factory three-view and cockpit photograph calibrated in reference-review.json.
 */
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { smoothSurface } from '../surface-normals.mjs';
import { cockpitBulkhead, cockpitLiner } from './cockpit-fit.mjs';
import {
  bar,
  contour,
  flapSelectorGeometry,
  lathe,
  leverGate,
  leverGeometry,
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

/** A kit proxy that places a library part at `at` / `rotation` inside an existing kit, so small
 * panel parts batch with the panel instead of each taking a node. */
const placed = (d, at, rotation = [0, 0, 0]) => ({
  add: (geometry, material) => d.add(place(geometry, at, rotation), material),
});
/** The 350's control wheel (factory cockpit photographs): a broad hub plate tipped back toward
 * the pilot with the digital clock in it, arms dipping out of its lower corners and tall
 * swept horns rising to switch heads, the "M" seen from the seat. Hub at the origin, horns
 * facing -Z; the column runs forward (+Z) from `column`. */
function kingAirYoke(d, P, { lcd, column }) {
  const hubAt = [0, 0, -0.065],
    hubTilt = [-0.38, 0, 0];
  d.add(
    place(
      loftUp([
        { y: -0.034, points: contour(0, 0.002, 0.04, 0.015, 14, 3) },
        { y: 0.0, points: contour(0, 0, 0.058, 0.017, 14, 3.2) },
        { y: 0.026, points: contour(0, 0, 0.066, 0.017, 14, 3.4) },
        { y: 0.036, points: contour(0, 0.002, 0.06, 0.012, 14, 3) },
      ]),
      hubAt,
      hubTilt,
    ),
    P.grip,
  );
  // Clock window and its two buttons on the hub face.
  d.add(
    place(roundedBox([0.046, 0.017, 0.004], 0.003).translate(0, 0.012, -0.017), hubAt, hubTilt),
    P.black,
  );
  d.add(
    place(roundedBox([0.036, 0.01, 0.002], 0.001).translate(0, 0.012, -0.0195), hubAt, hubTilt),
    lcd,
  );
  for (const x of [-0.011, 0.011])
    d.add(
      place(
        roundedBox([0.012, 0.006, 0.004], 0.0015).translate(x, -0.008, -0.0175),
        hubAt,
        hubTilt,
      ),
      P.alloy,
    );
  for (const s of [-1, 1]) {
    d.add(
      tube(
        [
          [s * 0.042, -0.022, -0.062],
          [s * 0.085, -0.043, -0.07],
          [s * 0.118, -0.04, -0.078],
          [s * 0.134, -0.018, -0.084],
        ],
        0.0125,
        14,
      ),
      P.grip,
    );
    // Horn: an oval grip, swept back and canted outboard, swelling into the switch head.
    const horn = [
      loftUp([
        { y: 0, points: contour(0, 0, 0.0135, 0.016, 12, 2.2) },
        { y: 0.05, points: contour(0, 0.001, 0.0145, 0.018, 12, 2.2) },
        { y: 0.09, points: contour(0, 0.002, 0.0145, 0.018, 12, 2.2) },
        { y: 0.108, points: contour(0, -0.002, 0.018, 0.025, 12, 2.6) },
        { y: 0.128, points: contour(0, -0.004, 0.019, 0.027, 12, 2.6) },
        { y: 0.137, points: contour(0, -0.004, 0.012, 0.018, 12, 2.4) },
      ]),
    ];
    const head = [
      // Trim rocker on top, autopilot disconnect on the outboard face, push-to-talk inboard.
      [P.black, roundedBox([0.012, 0.006, 0.016], 0.002).translate(0, 0.138, -0.006)],
      [
        P.red,
        new T.CylinderGeometry(0.0048, 0.0048, 0.006, 14)
          .rotateZ(Math.PI / 2)
          .translate(s * 0.018, 0.122, -0.012),
      ],
      [P.black, roundedBox([0.006, 0.01, 0.008], 0.002).translate(-s * 0.016, 0.115, -0.012)],
    ];
    const at = [s * 0.136, -0.02, -0.085],
      rotation = [-0.28, 0, -s * 0.1];
    d.add(place(horn[0], at, rotation), P.grip);
    for (const [material, geometry] of head) d.add(place(geometry, at, rotation), material);
  }
  d.add(bar(column, [0, 0.003, -0.055], 0.019, 18), P.grip);
}
/** The 350's pedal (cockpit photographs): a curved, ribbed aluminium pad on an arm rising from
 * its hinge at the floor. Origin at the pad centre; the pad faces the pilot (-Z). */
function kingAirPedal(d, P, side) {
  const rows = [-0.052, -0.035, -0.017, 0, 0.017, 0.035, 0.052];
  const bow = (y) => -0.01 + 0.01 * (y / 0.052) ** 2;
  const pad = loftUp(
    rows.map((y) => ({ y, points: contour(0, bow(y) + 0.003, 0.05, 0.005, 12, 5) })),
    40,
  );
  const lean = [0.3, 0, 0];
  d.add(place(pad, [0, 0, 0], lean), P.alloy);
  for (const y of rows.slice(1, -1))
    d.add(
      place(
        bar([-0.044, y, bow(y) - 0.002], [0.044, y, bow(y) - 0.002], 0.0024, 8),
        [0, 0, 0],
        lean,
      ),
      P.alloy,
    );
  // Toe-brake hinge along the bottom, the arm down to the floor hinge, and the brake cylinder.
  d.add(bar([-0.04, -0.058, 0.012], [0.04, -0.058, 0.012], 0.006, 12), P.steel);
  d.add(
    tube(
      [
        [side * 0.03, -0.05, 0.02],
        [side * 0.03, -0.075, 0.045],
        [side * 0.03, -0.09, 0.06],
      ],
      0.007,
      12,
    ),
    P.steel,
  );
  d.add(bar([-side * 0.022, -0.04, 0.03], [-side * 0.022, -0.085, 0.085], 0.008, 12), P.alloy);
  d.add(bar([side * 0.045, -0.09, 0.06], [-side * 0.04, -0.09, 0.06], 0.009, 12), P.steel);
}
/** Condition lever knob: a red barrel with two white bands turned into it. About +Y from y=0. */
function conditionKnob(P, red) {
  const r = 0.0145;
  return [
    [
      red,
      lathe(
        [
          [0.005, 0],
          [r * 0.85, 0.004],
          [r, 0.012],
          [r, 0.022],
          [r * 0.93, 0.03],
          [r, 0.036],
          [r * 0.8, 0.044],
          [0, 0.046],
        ],
        14,
      ),
    ],
    [
      P.white,
      lathe(
        [
          [r * 1.01, 0.022],
          [r * 1.02, 0.025],
          [r * 0.95, 0.028],
          [r * 0.94, 0.03],
        ],
        14,
      ),
    ],
  ];
}
/** One of a pair of power lever knobs: the two halves form a broad T when side by side, each
 * offset outboard (`side`) of its own lever. Built about +Y from y=0. */
function kingAirPowerKnob(side) {
  return [
    place(roundedBox([0.036, 0.022, 0.03], 0.008), [side * 0.007, 0.012, 0]),
    place(roundedBox([0.016, 0.012, 0.018], 0.004), [0, 0.0, 0]),
  ];
}
export const kingAirFrame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.8,
  cy: 1.78,
  ry: 0.88,
  cabinZ: 1.9,
  cabinWidth: 1.3716,
  eye: [0.34, 2.43, 1.9],
  panelZ: 2.55,
  floor: 1.2,
});
export function buildKingAir(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('KingAir-ivory', '#e9e9e3', { side: T.DoubleSide }),
    accent = mat('KingAir-navy', '#263b61', { side: T.DoubleSide }),
    metal = mat('KingAir-alloy', '#aeb4b7', { metalness: 0.75 }),
    dark = mat('KingAir-trim', '#252b30', { side: T.DoubleSide }),
    rubber = mat('KingAir-rubber', '#181e20'),
    glass = mat('KingAir-glass', '#b5d0d5', {
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.12,
    }),
    // Tinted passenger windows: the 350 photos show them as dark round windows.
    tinted = mat('KingAir-cabin-glass', '#26313a', {
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: T.DoubleSide,
      metalness: 0.35,
      roughness: 0.1,
    });
  const d = detailKit(root, 'KingAir-shell'),
    bindings = [],
    flaps = [],
    ailerons = [];
  // Side roof/belly and plan half-widths are independently sampled, not a stretched generic tube.
  const stations = [
    [5.137, 0.025, 1.45, 1.57],
    [4.98, 0.19, 1.3, 1.71],
    [4.62, 0.36, 1.18, 1.89],
    [4.05, 0.53, 1.09, 2.08],
    [3.25, 0.65, 1.0, 2.23],
    [2.5, 0.77, 0.95, 2.67],
    [1.73, 0.8, 0.95, 2.7],
    [0.65, 0.8, 0.95, 2.7],
    [-0.65, 0.79, 0.95, 2.68],
    [-2.12, 0.76, 0.98, 2.62],
    [-3.55, 0.67, 1.05, 2.51],
    [-4.75, 0.55, 1.18, 2.4],
    [-6.1, 0.36, 1.4, 2.28],
    [-7.65, 0.17, 1.7, 2.13],
    [-7.95, 0.018, 1.96, 2.02],
  ];
  // Aft of the cockpit the upper section is an arch (B200 front view, 350 photos): the window
  // band (points 1-3) leans in over a continuous crown instead of a flat roof on vertical walls.
  const rings = stations.map(([z, w, b, t], i) => {
    const h = t - b,
      upper =
        i < 6
          ? [
              [w * 0.6, t - Math.min(0.025, h * 0.04)],
              [w * 0.91, t - Math.min(0.16, h * 0.14)],
              [w, t - Math.min(0.37, h * 0.28)],
            ]
          : [
              [w * 0.6, t - h * 0.025],
              [w * 0.88, t - h * 0.12],
              [w * 0.985, b + h * 0.55],
            ];
    return {
      z,
      points: [
        [0, t],
        ...upper,
        [w, b + Math.min(0.28, h * 0.25)],
        [w * 0.83, b + Math.min(0.06, h * 0.08)],
        [w * 0.48, b],
        [0, b - Math.min(0.015, h * 0.04)],
        [-w * 0.48, b],
        [-w * 0.83, b + Math.min(0.06, h * 0.08)],
        [-w, b + Math.min(0.28, h * 0.25)],
        ...upper.reverse().map(([x, y]) => [-x, y]),
      ],
    };
  });
  const p = (i, j) => [...rings[i].points[j], rings[i].z];
  loft(d, rings, paint, {
    skip: (i, j) =>
      i < 4 ||
      (i === 4 && [0, 1, 2, 11, 12, 13].includes(j)) ||
      ((i === 4 || i === 5) && [3, 10].includes(j)) ||
      (i === 5 && [2, 11].includes(j)) ||
      (i >= 6 && i <= 10 && [1, 2, 11, 12].includes(j)),
  });
  // Rounded radome/avionics nose: 28-point sections blend from the cabin section at the
  // windshield base (shared exactly with ring 4) towards an ellipse at the tip.
  const noseRings = [1, 0.95, 0.8, 0.5, 0].map((k, i) => {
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
  loft(d, noseRings, paint, { caps: false });
  const noseX = (z, y) => {
    const i = Math.max(0, noseRings.findIndex((r, n) => n > 0 && z >= r.z) - 1),
      a = noseRings[i],
      b = noseRings[i + 1],
      f = (a.z - z) / (a.z - b.z),
      ring = a.points.map((q, n) => [
        q[0] * (1 - f) + b.points[n][0] * f,
        q[1] * (1 - f) + b.points[n][1] * f,
      ]);
    for (let n = 0; n < 14; n++) {
      const [x0, y0] = ring[n],
        [x1, y1] = ring[n + 1];
      if ((y - y0) * (y - y1) <= 0 && y0 !== y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
    }
    return a.points[7][0];
  };
  // The flight deck's sides are flat at ring 5, straight from point 2 to point 4: they ease from
  // the nose's full shoulder ahead of it to the arched cabin behind.
  const skin = ringSkin(
    rings.map((ring, i) => {
      if (i !== 5) return ring;
      const [, , [x2, y2], [, y3], [x4, y4]] = ring.points,
        x = x2 + ((x4 - x2) * (y3 - y2)) / (y4 - y2);
      return {
        ...ring,
        points: ring.points.map((q, j) => (j === 3 ? [x, y3] : j === 11 ? [-x, y3] : q)),
      };
    }),
  );
  // Two front panes in a broad painted frame: the glass facets lie under a skin panel cut round
  // each pane, which leaves the centre post, the header and the side posts at their real widths.
  for (const j of [0, 1, 12, 13])
    quad(d, p(4, j), p(5, j), p(5, (j + 1) % 14), p(4, (j + 1) % 14), glass, [0, 1, 1]);
  // Metres along the section per section point, midway up the windscreen.
  const across = 0.425,
    down = 0.26,
    frontPanes = paneLoop(
      [
        [3.195, 0.115],
        [2.55, 0.1],
        [2.55, 1.79],
        [3.195, 1.77],
      ],
      0.05,
      {
        scale: (v) => (v < 1 ? v * across : across + (v - 1) * down),
        back: (m) => (m < across ? m / across : 1 + (m - across) / down),
      },
    );
  for (const side of [-1, 1]) {
    lay(
      d,
      facetsAround(skin, side, {
        from: stations[4][0],
        to: stations[5][0],
        k0: 0,
        k1: 2,
        openings: [frontPanes],
        inset: -0.003,
      }),
      paint,
      { middle: 1.6 },
    );
    outline(d, aperture(skin, side, frontPanes, -0.003), 0.005, dark);
  }
  const sample = (z, n) => {
    for (let i = 0; i < stations.length - 1; i++)
      if (z <= stations[i][0] && z >= stations[i + 1][0]) {
        const t = (stations[i][0] - z) / (stations[i][0] - stations[i + 1][0]);
        return stations[i][n] * (1 - t) + stations[i + 1][n] * t;
      }
    return stations.at(-1)[n];
  };
  // Openings are loops of [station, section point], alike on both sides.
  // The section points climb toward the header here, so a sill level in space takes extra points.
  const onSkin = (loop) =>
      loop.flatMap(([z0, y0], i) => {
        const [z1, y1] = loop[(i + 1) % loop.length],
          n = Math.ceil(Math.abs(z1 - z0) / 0.09) || 1;
        return Array.from({ length: n }, (_, k) => {
          const z = z0 + ((z1 - z0) * k) / n;
          return [z, skin.toV(z, y0 + ((y1 - y0) * k) / n)];
        });
      }),
    sideWindows = [
      // The small triangular window and the pilot's large one, both with well-rounded corners.
      paneLoop(
        [
          [3.09, 2.085, 0.03],
          [2.5, 2.43, 0.05],
          [2.35, 2.44, 0.05],
          [2.35, 2.1, 0.05],
        ],
        0.05,
      ),
      paneLoop(
        [
          [2.25, 2.48],
          [1.82, 2.462],
          [1.82, 2.06],
          [2.25, 2.075],
        ],
        0.13,
        { n: 5 },
      ),
    ].map(onSkin),
    cabinWindows = [];
  for (const side of [-1, 1]) {
    const pt = (z, y, lift = 0) => {
      // Details on the curved (ruled, triangulated) nose sit a little proud of the skin.
      if (z > stations[4][0]) return [side * (noseX(z, y) + 0.012), y, z];
      return [side * (skin.wall(z, y) + lift), y, z];
    };
    lay(
      d,
      facetsAround(skin, side, {
        from: rings[4].z,
        to: rings[6].z,
        k0: 2,
        k1: 4,
        openings: sideWindows,
      }),
      paint,
      { middle: 1.8 },
    );
    for (const w of sideWindows) {
      const h = aperture(skin, side, w);
      sheet(d, h, glass, [side, 0, 0]);
      outline(d, h, 0.007, dark);
    }
    // Circular pressure windows, true apertures in the arched skin. Seven passenger windows
    // per side plus the aft lavatory window.
    const windows = [1.17, 0.62, 0.09, -0.44, -0.96, -1.47, -1.98, -3.68].map((z) => {
      // Window tops about 0.22 m under the crown (N1SC side photo).
      const cy = z < -3 ? 2.2 : 2.3;
      return Array.from({ length: 24 }, (_, a) => {
        const zz = z + Math.cos((a * Math.PI) / 12) * 0.175,
          y = cy + Math.sin((a * Math.PI) / 12) * 0.182;
        return [zz, skin.toV(zz, y)];
      });
    });
    // The whole side is one sheet round the openings, so the skin keeps the arch's facets up to
    // each frame.
    lay(
      d,
      facetsAround(skin, side, {
        from: rings[6].z,
        to: rings[11].z,
        k0: 1,
        k1: 3,
        openings: windows,
      }),
      paint,
      { middle: 1.8 },
    );
    if (side > 0) cabinWindows.push(...windows);
    for (const w of windows) {
      const h = aperture(skin, side, w);
      sheet(d, h, tinted, [side, 0, 0]);
      outline(d, h, 0.006, dark);
    }
    for (let i = 1; i < 13; i++) {
      // The skin joints go right round, once. The one at ring 5 would cross the small window.
      if (side > 0 && i !== 5)
        outline(
          d,
          (i < 4 ? noseRings : rings)[i].points.map((q) => [...q, rings[i].z]),
          0.0014,
          metal,
        );
      if (i > 4)
        for (let zz = stations[i][0] - 0.06; zz > stations[i + 1][0]; zz -= 0.13)
          d.add(new T.SphereGeometry(0.0025, 5, 3), metal, pt(zz, sample(zz, 2) + 0.35));
      if (i < 12)
        for (const [off, h] of [
          [0.36, 0.075],
          [0.48, 0.021],
        ])
          quad(
            d,
            pt(stations[i][0], stations[i][2] + off, 0.003),
            pt(stations[i + 1][0], stations[i + 1][2] + off, 0.003),
            pt(stations[i + 1][0], stations[i + 1][2] + off + h, 0.003),
            pt(stations[i][0], stations[i][2] + off + h, 0.003),
            accent,
            [side, 0, 0],
          );
    }
    // Port aft airstair and forward avionics hatches; no invented registration number.
    if (side > 0) {
      const corners = [
          [-3.34, 2.43],
          [-4.02, 2.39],
          [-4.02, 1.13],
          [-3.34, 1.12],
        ],
        // Subdivided so the seam stays on the arched upper skin.
        door = corners.flatMap(([za, ya], n) => {
          const [zb, yb] = corners[(n + 1) % 4],
            steps = Math.max(1, Math.ceil(Math.abs(yb - ya) / 0.06));
          return Array.from({ length: steps }, (_, k) =>
            pt(za + ((zb - za) * k) / steps, ya + ((yb - ya) * k) / steps, 0.003),
          );
        });
      outline(d, door, 0.0035, metal);
      d.rod(pt(-3.43, 1.9), pt(-3.57, 1.9), 0.012, dark);
    }
    const hatch = [
      [4.44, 1.85],
      [3.72, 2.02],
      [3.65, 1.38],
      [4.4, 1.3],
    ].map(([z, y]) => pt(z, y));
    outline(d, hatch, 0.003, metal);
    for (let n = 0; n < 6; n++)
      d.rod(pt(3.65 + n * 0.05, 1.56), pt(3.65 + n * 0.05, 1.85), 0.006, dark);
    // Registrations and titles are livery markings (scripts/liveries/aircraft/king-air-350i.mjs).
    // Wiper at wiper scale (1.2 cm); at 1.8 cm it read as a frame bar across the screen.
    d.rod([side * 0.13, 2.25, 3.18], [side * 0.56, 2.33, 2.98], 0.006, dark);
  }
  // Planform: unswept quarter chord, 6-degree dihedral and short upturned winglets.
  const wy = (x) => 1.03 + Math.max(0, x - 0.8) * Math.tan(Math.PI / 30),
    le = (x) => 1.18 - (x - 0.8) * 0.092,
    te = (x) => -1.13 + (x - 0.8) * 0.105,
    hinge = (x) => te(x) + (le(x) - te(x)) * 0.27;
  for (const side of [-1, 1]) {
    wing(
      d,
      [
        [side * 0.68, wy(0.68), le(0.68), hinge(0.68), 0.19],
        [side * 2.65, wy(2.65), le(2.65), hinge(2.65), 0.16],
        [side * 8.25, wy(8.25), le(8.25), hinge(8.25), 0.06],
        [side * 8.7, wy(8.7), le(8.7) - 0.1, te(8.7) + 0.06, 0.035],
      ],
      paint,
    );
    for (const [a, b] of [
      [0.68, 0.86],
      [2.23, 2.95],
      [8.08, 8.7],
    ])
      wing(
        d,
        [
          [side * a, wy(a), hinge(a), te(a), 0.025],
          [side * b, wy(b), hinge(b), te(b), 0.02],
        ],
        paint,
      );
    for (const [kind, a, b] of [
      ['flap', 0.86, 2.23],
      ['flap', 2.95, 4.82],
      ['aileron', 4.84, 8.08],
    ]) {
      const g = group(root, `KingAir-${kind}-${side}-${a}`.replaceAll('.', '_'), [
          side * a,
          wy(a),
          hinge(a),
        ]),
        dd = detailKit(g, g.name);
      wing(
        dd,
        [
          [0, 0, 0, te(a) - hinge(a), 0.025],
          [side * (b - a), wy(b) - wy(a), hinge(b) - hinge(a), te(b) - hinge(a), 0.015],
        ],
        paint,
      );
      for (let x = a + 0.1; x < b; x += 0.19)
        dd.rod(
          [side * (x - a), wy(x) - wy(a) + 0.018, hinge(x) - hinge(a) - 0.01],
          [side * (x - a), wy(x) - wy(a) + 0.005, te(x) - hinge(a) + 0.02],
          0.0015,
          metal,
        );
      dd.finish();
      (kind === 'flap' ? flaps : ailerons).push({
        node: g.name,
        axis: 'x',
        multiplier: kind === 'flap' ? -Math.PI / 6 : -side * 0.3,
      });
    }
    wing(
      d,
      [
        [side * 8.62, wy(8.62), 0.4, -0.21, 0.04],
        [side * 8.8, 2.05, 0.39, -0.2, 0.03],
        [side * 8.8265, 2.47, 0.23, -0.13, 0.012],
      ],
      paint,
    );
    const boot = [0.8, 2.25, 2.97, 5, 8.5].map((x) => [side * x, wy(x) + 0.015, le(x) + 0.003]);
    outline(d, boot, 0.031, dark, false);
    for (let x = 1; x < 8.4; x += 0.48) {
      const h = 0.19 - (x - 0.68) * 0.019;
      for (const u of [0.08, 0.25, 0.45, 0.7])
        d.add(new T.SphereGeometry(0.0026, 5, 3), metal, [
          side * x,
          wy(x) + h * (u < 0.25 ? u / 0.25 : 1 - (u - 0.25) * 0.96),
          le(x) - u * (le(x) - hinge(x)),
        ]);
    }
    // Navigation light half sunk in the winglet's outboard skin, which lies at x 8.70 at this
    // height (it hung 6 cm outboard of the canted winglet).
    ellipsoid(d, [side * 8.712, 1.92, 0.18], [0.025, 0.035, 0.09], side > 0 ? d.red : d.green, 12);
    d.add(new T.CylinderGeometry(0.05, 0.05, 0.012, 16), metal, [side * 3.6, wy(3.6) + 0.12, 0.33]);
    // T-tail area and span come from the specification, not the earlier Baron geometry.
    const tl = (x) => -7.1 - x * 0.36,
      tt = (x) => -8.6379 - x * 0.16,
      th = (x) => tt(x) + 0.34;
    wing(
      d,
      [
        [0, 4.28, tl(0), th(0), 0.075],
        [side * 2.65, 4.28, tl(2.65), th(2.65), 0.034],
        [side * 2.8067, 4.28, tl(2.8067) - 0.07, tt(2.8067), 0.02],
      ],
      paint,
    );
    const g = group(root, `KingAir-elevator-${side}`, [0, 4.28, th(0)]),
      dd = detailKit(g, g.name);
    // Each elevator's root rib stands a finger off the fin cap that passes between the two (it
    // began 12 cm out, with 7 cm of daylight either side of the fin).
    wing(
      dd,
      [
        [side * 0.065, 0, th(0.065) - th(0), tt(0.065) - th(0), 0.022],
        [side * 2.65, 0, th(2.65) - th(0), tt(2.65) - th(0), 0.012],
      ],
      paint,
    );
    dd.finish();
    bindings.push({
      node: g.name,
      source: 'elevator',
      property: 'rotation',
      axis: 'x',
      scale: 0.35,
    });
    outline(
      d,
      [
        [0, 4.3, tl(0)],
        [side * 2.65, 4.3, tl(2.65)],
      ],
      0.018,
      dark,
      false,
    );
  }
  const fin = [
    [-4.8, 2.35],
    [-5.85, 2.39],
    [-7.24, 4.24],
    [-7.55, 4.32],
    [-8.85, 4.28],
    [-7.7, 2.13],
  ];
  // Fin and rudder are tapered sections (10 % of the combined chord, at most 0.15 m thick), not
  // constant-thickness slabs.
  const rudderOutline = [
      [0, 0],
      [-1.15, 2.15],
      [-1.36, 2.13],
      [-0.47, -0.08],
    ],
    chordOf = (outline, y) => {
      const [front, back] = chordAt(outline, y);
      return front - back;
    },
    finHalf = (y) =>
      Math.min(0.075, Math.max(0.015, 0.05 * (chordOf(fin, y) + chordOf(rudderOutline, y - 2.13))));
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
  const rudder = group(root, 'KingAir-rudder', [0, 2.13, -7.7]),
    rd = detailKit(rudder, rudder.name);
  foil(
    rd,
    outlineRibs(rudderOutline).map(([y, f, b]) => {
      const h = finHalf(y + 2.13);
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
    scale: 0.35,
  });
  d.add(new T.CylinderGeometry(0.025, 0.025, 0.0276, 12), d.ivory, [0, 4.355, -7.63]);
  // Blade antennas stand on the crown line, which falls aft (at one fixed height the forward
  // one hung 3 cm over the roof and the aft one 14 cm).
  for (const z of [-2.3, -3.7]) {
    const foot = sample(z, 3) - 0.001;
    sheet(
      d,
      [
        [0, foot, z],
        [0, foot + 0.32, z - 0.2],
        [0, foot + 0.32, z - 0.38],
        [0, sample(z - 0.28, 3) - 0.001, z - 0.28],
      ],
      paint,
      [1, 0, 0],
    );
  }
  // Twin ventral strakes of the 300/350: swept plates canted 35 degrees below the horizontal
  // from the lower tail cone, reading as a shallow V from behind.
  for (const side of [-1, 1]) {
    const root = [
        [side * 0.43, 1.29, -4.95],
        [side * 0.24, 1.58, -6.65],
      ],
      out = [side * 0.25, -0.175, 0],
      strake = [
        root[0],
        [root[0][0] + out[0], root[0][1] + out[1], -5.6],
        [root[1][0] + out[0], root[1][1] + out[1], -6.55],
        root[1],
      ];
    sheet(d, strake, paint, [side, -1.4, 0]);
    outline(d, strake.slice(1, 3), 0.012, paint, false);
  }
  const enginePoints = [],
    rotors = [];
  for (const [index, side] of [
    [1, 1],
    [2, -1],
  ]) {
    const x = side * 2.6162,
      y = 1.68,
      z = 3.42,
      eg = group(root, `engine-${index}`, [x, y, z]),
      n = group(root, `KingAir-nacelle-${index}`, [x, y, 0]),
      nd = detailKit(n, n.name);
    const ns = [
      [3.42, 0.23, -0.22, 0.18],
      [3.12, 0.32, -0.4, 0.27],
      // The lower nacelle hangs well below the wing over the forward-folding main gear well
      // (350 side photos); it used to stop level with the wing's underside.
      [2.6, 0.36, -0.5, 0.31],
      [0.75, 0.37, -0.7, 0.24],
      [-0.4, 0.36, -0.66, 0.15],
      [-1.22, 0.29, -0.42, 0.03],
      [-1.52, 0.1, -0.14, -0.02],
    ].map(([zz, w, b, t]) => {
      // Rounded superellipse cowl sections (350 front photos), smooth shaded.
      const c = (t + b) / 2,
        h = (t - b) / 2;
      return {
        z: zz,
        c,
        points: Array.from({ length: 10 }, (_, j) => {
          const a = (j * Math.PI) / 5,
            s = Math.sin(a),
            q = Math.cos(a);
          return [
            Math.sign(s) * w * Math.pow(Math.abs(s), 0.8),
            c + Math.sign(q) * h * Math.pow(Math.abs(q), 0.8),
          ];
        }),
      };
    });
    loft(nd, ns, paint, { smooth: true });
    // The navy cowl top sits 4 mm proud of the skin (it z-fought with the cowl).
    const proud = (r, k) => {
      const [x, y] = r.points[k % 10],
        l = Math.hypot(x, y - r.c) || 1;
      return [x + (x / l) * 0.004, y + ((y - r.c) / l) * 0.004, r.z];
    };
    const cap = [],
      capKit = { add: (geometry) => cap.push(geometry) };
    for (let j = 0; j < 3; j++)
      for (const sideIndex of [0, 1, 8, 9])
        quad(
          capKit,
          proud(ns[j], sideIndex),
          proud(ns[j + 1], sideIndex),
          proud(ns[j + 1], sideIndex + 1),
          proud(ns[j], sideIndex + 1),
          accent,
          [0, 1, 0],
        );
    const capGeometry = mergeGeometries(cap);
    nd.add(smoothSurface(capGeometry), accent);
    capGeometry.dispose();
    for (const geometry of cap) geometry.dispose();
    for (const i of [1, 2, 3, 4, 5])
      outline(
        nd,
        ns[i].points.map((p) => [...p, ns[i].z]),
        0.002,
        metal,
      );
    // Lower intake: a scoop fairing under the spinner with a dark mouth and a polished lip (350
    // front 3/4 photos); it was a flat dark lens.
    ellipsoid(nd, [0, -0.27, 3.25], [0.19, 0.09, 0.15], paint, 20);
    const mouth = Array.from({ length: 20 }, (_, i) => {
      const a = (i * Math.PI) / 10;
      return [Math.cos(a) * 0.15, -0.26 + Math.sin(a) * (a < Math.PI ? 0.035 : 0.055), 3.405];
    });
    sheet(nd, mouth, dark, [0, 0, 1]);
    outline(nd, mouth, 0.012, metal);
    for (const sign of [-1, 1]) {
      nd.rod([sign * 0.27, -0.03, 2.75], [sign * 0.51, -0.04, 2.48], 0.093, metal);
      nd.add(new T.CircleGeometry(0.079, 16).rotateY(sign * 0.7), dark, [
        sign * 0.51,
        -0.04,
        2.475,
      ]);
    }
    for (let zz = 0.85; zz < 2.6; zz += 0.15)
      for (const sign of [-1, 1])
        nd.add(new T.SphereGeometry(0.003, 5, 3), metal, [sign * 0.353, 0, zz]);
    nd.finish();
    const prop = group(eg, `KingAir-propeller-${index}`),
      pd = detailKit(prop, prop.name);
    spinner(pd, [0, 0, 0], 0.19, 0.43, metal);
    for (let b = 0; b < 4; b++) {
      const bg = group(prop, `KingAir-prop-${index}-blade-${b}`);
      bg.rotation.z = (b * Math.PI) / 2;
      const bd = detailKit(bg, bg.name),
        pts = [
          [0.15, -0.06, 0],
          [0.46, -0.09, 0.013],
          [1.2, -0.075, 0],
          [1.32, -0.04, 0],
          [1.3335, 0, 0],
          [1.32, 0.05, 0],
          [0.7, 0.085, 0.008],
          [0.15, 0.06, 0],
        ];
      sheet(bd, pts, dark, [0, 0, 1]);
      sheet(
        bd,
        pts.map((p) => [p[0], p[1], p[2] - 0.018]),
        dark,
        [0, 0, -1],
      );
      // The edges between the two faces: without them a blade seen edge on was open.
      for (const [i, p] of pts.entries()) {
        const q = pts[(i + 1) % pts.length],
          back = ([x, y, z]) => [x, y, z - 0.018];
        quad(bd, p, q, back(q), back(p), dark, [q[1] - p[1], p[0] - q[0], 0]);
      }
      bd.box([0.045, 0.083, 0.02], [1.29, 0, -0.005], paint);
      bd.finish();
    }
    pd.finish();
    enginePoints.push({ id: eg.name, position: [x, y, z] });
    rotors.push({ node: prop.name, axis: 'z', multiplier: 1, engine: eg.name });
  }
  // Dual mains fold forward; the single nose leg folds aft (factory specification p.8). Each
  // trunnion sits up inside the nacelle or nose, so retracted legs also rise `lift`: the stowed
  // wheels then sit inside the deep lower nacelle and the nose, not hanging below them.
  for (const [i, x, z, top, r, lift] of [
    [0, 0, 4.62, 1.04, 0.275, 0.31],
    [1, 2.6162, 0, 1.12, 0.285, 0.22],
    [2, -2.6162, 0, 1.12, 0.285, 0.22],
  ]) {
    const g = group(root, `KingAir-gear-${i}`, [x, top, z]),
      dd = detailKit(g, g.name),
      h = top - r;
    // The nose leg and its drag brace run on up their own lines through the belly into the nose
    // (both stopped 13 cm under it, the whole gear hanging clear of the aircraft); stowed, the
    // ends lie inside the nose. The main legs already end in their nacelles.
    dd.rod([0, i ? 0 : 0.17, 0], [0, -h, 0], 0.04, metal);
    dd.rod(i ? [0, -0.05, -0.27] : [0, 0.1, -0.346], [0, -h + 0.18, 0], 0.023, metal);
    dd.rod([0, -0.2, 0.08], [0, -h + 0.08, 0.08], 0.02, dark);
    for (const xx of i ? [-0.115, 0.115] : [0]) {
      wheel(dd, [xx, -h, 0], r, 0.16, rubber, metal);
    }
    if (i) for (const side of [-1, 1]) dd.box([0.017, 0.42, 0.48], [side * 0.24, -0.15, 0], paint);
    // The nose door's top edge runs up into the belly (it hung 6 cm under it).
    else dd.box([0.19, 0.53, 0.018], [0, -0.13, -0.1], paint);
    dd.finish();
    bindings.push({
      node: g.name,
      source: 'gear',
      property: 'rotation',
      axis: 'x',
      offset: ((i ? -1 : 1) * Math.PI) / 2,
      scale: ((i ? 1 : -1) * Math.PI) / 2,
    });
    bindings.push({
      node: g.name,
      source: 'gear',
      property: 'position',
      axis: 'y',
      keys: [
        [0, lift],
        [0.5, 0],
        [1, 0],
      ],
    });
  }
  d.finish();
  const { stations: controlStations, ...interior } = kingAirCockpit(root, {
    skin,
    sideWindows,
    frontPanes,
    cabinWindows,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...kingAirFrame(), controlStations },
    enginePoints,
    visual: { rotors, gearNodes: [], flaps, ailerons, animation: { bindings }, interior },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

/** The flight deck and cabin, after the 350 cockpit and cabin photographs: a cream shell to the
 * windscreen, a charcoal panel under a matt hood, a black overhead plate with a strip of round
 * gauges, circuit breakers on both walls, and a walnut divider with the club seats beyond. The
 * three wide displays are the Fusion ones of the drawing this airframe follows. */
function kingAirCockpit(root, m) {
  const { skin, sideWindows, frontPanes, cabinWindows } = m,
    cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'KingAir-cabin'),
    ins = instrumentGeometry(cabin, 'KingAir'),
    { bindings, derived, ink, black, red } = ins,
    P = partPalette(),
    smooth = (name, colour, roughness = 0.85) =>
      mat(name, colour, { roughness, metalness: 0.03, flatShading: false }),
    face = mat('KingAir-panel', '#46494c', { roughness: 0.8 }),
    cream = smooth('KingAir-sidewall', '#cdc3aa'),
    headliner = smooth('KingAir-headliner', '#d6cdb8'),
    hood = smooth('KingAir-hood', '#25282a', 0.95),
    wood = smooth('KingAir-cabinet', '#46352a', 0.55),
    leather = smooth('KingAir-leather', '#cabfa7', 0.78),
    carpet = smooth('KingAir-carpet', '#5b5346', 0.97),
    grille = smooth('KingAir-grille', '#8d8474', 0.95),
    metal = mat('KingAir-brightwork', '#b3b1a8', { metalness: 0.6, roughness: 0.4 });
  // Factory photo at 1376px width: 174px active screen width. 14in diagonal, ~1.6 aspect.
  const sw = 0.3556 / Math.hypot(1, 1 / 1.6),
    sh = sw / 1.6,
    z = 2.55,
    Y = 1.955,
    floor = 1.2175,
    [ex, ey, ez] = kingAirFrame().eye;
  const look = { face: '#383b3e', ink: '#e8e9e2', line: '#15181a', key: '#4a4f52' };
  const plate = (name, options, parent = cabin) =>
    controlPanel(parent, `KingAir-${name}`, {
      rotation: [0, 0, 0],
      ...options,
      look: { ...look, ...options.look },
    });
  const screen = (name, options) =>
    glassScreen(cabin, `KingAir-${name}`, {
      style: 'collins',
      ...options,
      bezel: { width: 0.011, depth: 0.01, colour: '#1c1f22', ...options.bezel },
    });

  // The panel fills the width between the walls, under a hood that runs on to the windscreen.
  const outlinePoints = archOutline({
    half: 0.686,
    base: 1.655,
    top: 2.262,
    corner: 0.15,
    arch: 0.05,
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
    foot: 3.235,
    wall: skin.wall,
    low: 2.05,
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
    ].map(([dy, dz]) => [-0.686, 0, 0.686].map((x) => [x, 1.655 + dy, z + dz])),
    face,
    { toward: () => [0, -1, -0.4] },
  );

  // Three wide displays, the guidance panel over the middle one and the standby above that.
  const keys = { bottom: 6 };
  screen('PFD-L', { at: [0.331, Y, z - 0.005], size: [sw, sh], page: 'pfd', bezel: { keys } });
  screen('MFD', {
    at: [0, Y, z - 0.005],
    size: [sw, sh],
    page: 'mfd',
    engine: 'turboprop',
    bezel: { keys },
  });
  screen('PFD-R', { at: [-0.331, Y, z - 0.005], size: [sw, sh], page: 'pfd', bezel: { keys } });
  screen('standby', {
    at: [0, 2.189, z - 0.005],
    size: [0.072, 0.058],
    page: 'standby',
    bezel: { width: 0.008 },
  });
  plate('guidance', {
    at: [0, 2.111, z],
    size: [0.43, 0.062],
    thick: 0.014,
    legend: 2.8,
    rows: [
      { row: 'b:FD b:HDG b:NAV b:APPR b:AP b:YD b:VS b:VNAV b:FLC b:FD', h: 0.85 },
      'k:CRS1 k:HDG k:SPD k:ALT K:VS k:CRS2',
    ],
  });
  for (const side of [-1, 1]) {
    plate(`audio-${side}`, {
      at: [side * 0.585, Y, z],
      size: [0.13, 0.196],
      legend: 3,
      rows: ['k:COM1 k:COM2', 'k:NAV1 k:NAV2', 'k:MKR k:ADF', 'b:SPKR b:INPH b:PA'],
    });
    plate(`warning-${side}`, {
      at: [side * 0.115, 2.189, z],
      size: [0.09, 0.05],
      rows: ['c:WARN c:CAUT', 'b:ACK b:TEST'],
      legend: 2.6,
    });
    plate(`lighting-${side}`, {
      at: [side * 0.35, 2.127, z],
      size: [0.2, 0.05],
      rows: ['k:PNL k:DSPL k:FLOOD b:CHRONO'],
      legend: 2.8,
    });
    ventOutlet(d, {
      at: [side * 0.565, 2.125, z - 0.002],
      radius: 0.03,
      ring: face,
      ball: black,
      vane: black,
    });
  }

  // Subpanels: the switch rows either side of the gear handle and the pressurisation gauges.
  const low = 1.755,
    tall = 0.172;
  plate('subpanel-start', {
    at: [0.597, low, z],
    size: [0.162, tall],
    title: 'ENGINE START',
    legend: 3,
    rows: [
      'x T:GEN1 T:GEN2 T:AVION',
      't:IGN_L t:IGN_R T:AUTO_L T:AUTO_R',
      'k:SIDE k:SUBPNL k:PEDEST',
    ],
  });
  plate('subpanel-ice', {
    at: [0.402, low, z],
    size: [0.215, tall],
    title: 'ICE PROTECTION - LIGHTS',
    legend: 3,
    rows: [
      't:WSHLD_L t:WSHLD_R t:PROP t:BOOTS t:BRAKE',
      't:ENG_L t:ENG_R t:PITOT_L t:PITOT_R t:STALL',
      'T:LDG_L T:LDG_R t:TAXI T:NAV T:BCN T:STRB',
    ],
  });
  plate('subpanel-gear', {
    at: [0.232, low, z],
    size: [0.112, tall],
    legend: 3,
    rows: [{ row: 'x', h: 3 }, 'x b:HORN'],
  });
  plate('subpanel-cabin', { at: [0.014, low, z], size: [0.31, tall], rows: ['x'] });
  plate('subpanel-pressure', {
    at: [-0.233, low, z],
    size: [0.168, tall],
    title: 'PRESSURISATION',
    legend: 3,
    rows: ['k:CABIN_ALT k:RATE', 'T:PRESS g:DUMP T:TEST', 'b:HYD b:FLAP b:STALL'],
  });
  plate('subpanel-environment', {
    at: [-0.424, low, z],
    size: [0.2, tall],
    title: 'ENVIRONMENTAL',
    legend: 3,
    rows: ['K:MODE k:TEMP K:BLOWER', 'T:BLEED_L T:BLEED_R t:VENT t:HEAT', 'k:CKPT k:CABIN k:DEFOG'],
  });
  plate('subpanel-oxygen', {
    at: [-0.6045, low, z],
    size: [0.147, tall],
    title: 'OXYGEN - AUDIO',
    legend: 3,
    rows: ['g:OXY b:ARMED b:PASS', 'k:PHONE k:SPKR', 'o o'],
  });
  const gaugeAt = (x) => [x, low - 0.004, z - 0.006];
  ins.dial(
    'flap-position',
    gaugeAt(0.112),
    0.04,
    'flapPosition',
    [
      [0, -1.9],
      [0.4, 0],
      [1, 1.9],
    ],
    [0, 0.4, 1],
    'FLAPS',
    { tickLabels: { 0: 'UP', 0.4: 'APP', 1: 'DN' }, minorStep: 0 },
  );
  ins.dial(
    'cabin-altitude',
    gaugeAt(0.014),
    0.043,
    'feet',
    [
      [0, -2.4],
      [35, 2.4],
    ],
    [0, 5, 10, 15, 20, 25, 30, 35],
    'CABIN ALT',
    {
      // The 6.5 psi cabin stays near the ground's pressure to about 15,000 ft.
      reads: [
        [0, 0],
        [15000, 1.5],
        [35000, 10.4],
      ],
      marks: [[12.5, '#d74437']],
    },
  );
  ins.dial(
    'cabin-climb',
    gaugeAt(-0.088),
    0.04,
    'verticalFpm',
    [
      [-2, -4.2],
      [0, -Math.PI / 2],
      [2, 1.05],
    ],
    [-2, -1, 0, 1, 2],
    'CABIN CLIMB',
    {
      tickLabels: { [-2]: 2, [-1]: 1 },
      reads: [
        [-3000, -0.6],
        [0, 0],
        [3000, 0.8],
      ],
    },
  );

  const sources = {
    altitude: { component: 'transform', path: ['pos', 1] },
    yaw: { component: 'aircraftState', path: ['yaw'] },
    verticalSpeed: { component: 'aircraftState', path: ['verticalSpeed'] },
    propNormalized: { component: 'aircraftState', path: ['engines', 'engine-1', 'rpm'] },
    propNormalized2: { component: 'aircraftState', path: ['engines', 'engine-2', 'rpm'] },
    pitchInput: { component: 'aircraftInput', path: ['pitch'] },
    rollInput: { component: 'aircraftInput', path: ['roll'] },
    yawInput: { component: 'aircraftInput', path: ['yaw'] },
    power: { component: 'aircraftInput', path: ['power'] },
    elevator: { component: 'aircraftState', path: ['elevator'] },
    gear: { component: 'aircraftState', path: ['gearPosition'] },
    flapPosition: { component: 'aircraftState', path: ['flapPosition'] },
  };
  Object.assign(derived, {
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', Math.PI * 2] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    gearLocked: { op: 'greater', args: ['gear', 0.999] },
    gearOffStop: { op: 'greater', args: ['gear', 0.001] },
    gearNotLocked: { op: 'less', args: ['gear', 0.999] },
    gearTransit: { op: 'and', args: ['gearOffStop', 'gearNotLocked'] },
  });

  // Landing gear: three green lamps, a red one in transit, and the wheel-knobbed handle.
  const lampFace = z - 0.0046,
    lamp = (name, at, material, source) => {
      d.add(new T.CircleGeometry(0.0068, 14).rotateY(Math.PI), black, [at[0], at[1], lampFace]);
      const g = group(cabin, name, [at[0], at[1], lampFace - 0.0006]),
        dd = detailKit(g, g.name);
      dd.add(new T.CircleGeometry(0.0054, 14).rotateY(Math.PI), material);
      dd.finish();
      bindings.push({ node: g.name, source, property: 'visible', scale: 1, missing: 'hide' });
    };
  for (const [n, x, y] of [
    [0, 0.258, 1.806],
    [1, 0.272, 1.784],
    [2, 0.244, 1.784],
  ])
    lamp(`KingAir-gear-lamp-${n}`, [x, y], d.green, 'gearLocked');
  lamp('KingAir-gear-transit', [0.258, 1.758], red, 'gearTransit');
  const gearAt = [0.207, 1.762, z - 0.004],
    gear = group(cabin, 'KingAir-gear-handle', gearAt),
    gd = detailKit(gear, gear.name);
  {
    // A lever hanging a little down at rest, with a tyre-shaped knob round its red lamp.
    const handle = placed(gd, [0, 0, 0], [-0.2, 0, 0]);
    handle.add(bar([0, 0, 0], [0, 0, -0.054], 0.0042, 12), P.alloy);
    handle.add(
      lathe(
        [
          [0, -0.007],
          [0.012, -0.0072],
          [0.0168, -0.0055],
          [0.0175, 0],
          [0.0168, 0.0055],
          [0.012, 0.0072],
          [0, 0.007],
        ],
        20,
      )
        .rotateX(Math.PI / 2)
        .translate(0, 0, -0.062),
      P.white,
    );
    handle.add(
      new T.CylinderGeometry(0.0065, 0.0065, 0.0152, 14)
        .rotateX(Math.PI / 2)
        .translate(0, 0, -0.062),
      P.lamp,
    );
  }
  gd.finish();
  leverGate(placed(d, gearAt), { size: [0.026, 0.07], marks: 2 });
  for (const [label, dx, dy, height] of [
    ['UP', -0.021, 0.026, 0.0045],
    ['DN', -0.021, -0.026, 0.0045],
    ['LDG GEAR', 0.02, 0.068, 0.0052],
  ])
    d.text(label, [gearAt[0] + dx, gearAt[1] + dy, z - 0.0052], height, Math.PI, ink);
  bindings.push({
    node: gear.name,
    source: 'gear',
    property: 'rotation',
    axis: 'x',
    offset: -0.7,
    scale: 0.7,
  });

  // The 350's control wheels: an M of swept horns off a broad clock hub (kingAirYoke), on a black
  // column that runs into the subpanel through a fixed escutcheon. Pitch and bank travel.
  const clock = mat('KingAir-clock', '#6f8f64', { emissive: '#1f3a1c', emissiveIntensity: 0.5 });
  for (const [seat, x] of [ex, -ex].entries()) {
    const g = group(cabin, `KingAir-yoke-${seat}`, [x, 1.79, z - 0.18]),
      dd = detailKit(g, g.name);
    kingAirYoke(dd, P, { lcd: clock, column: [0, -0.1022, 0.27] });
    dd.finish();
    // Column line: through the hub and (0, -0.055, 0.13) from the pivot, so it meets the
    // subpanel face 7 cm under the pivot.
    d.add(new T.CylinderGeometry(0.028, 0.032, 0.006, 20).rotateX(Math.PI / 2), face, [
      x,
      1.72,
      z - 0.006,
    ]);
    bindings.push(
      { node: g.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.65 },
      { node: g.name, source: 'pitchInput', property: 'position', axis: 'z', scale: -0.06 },
    );
  }

  // Centre pedestal: the six-lever quadrant, then trims and flaps, keypad and cursor panel.
  const pedestal = group(cabin, 'KingAir-pedestal', [0, 1.51, 2.06]),
    pd = detailKit(pedestal, pedestal.name),
    onTop = [Math.PI / 2, 0, 0],
    deck = 0.17;
  pd.add(roundedBox([0.3, 0.34, 1.1], 0.02, 1, 2), face, [0, 0, 0]);
  const slots = (list, y0, y1) => (_, h) =>
    list
      .map(
        ([x, width = 6]) =>
          artLine(
            [-x * 1000, h / 2 - y0 * 1000],
            [-x * 1000, h / 2 - y1 * 1000],
            width + 3,
            '#5b6064',
            'round',
          ) +
          artLine(
            [-x * 1000, h / 2 - y0 * 1000],
            [-x * 1000, h / 2 - y1 * 1000],
            width,
            '#08090a',
            'round',
          ),
      )
      .join('');
  const levers = [
    [0, 0.095, 'power', 'POWER'],
    [1, 0, 'prop-lever', 'PROP'],
    [2, -0.095, 'condition', 'CONDITION'],
  ];
  plate(
    'quadrant',
    {
      at: [0, deck, 0.27],
      rotation: onTop,
      size: [0.282, 0.24],
      rows: [{ row: 'x', h: 5 }, 'x:POWER x:PROP x:CONDITION'],
      legend: 5,
      draw: slots(
        levers.flatMap(([, x]) => [[x + 0.019], [x - 0.019]]),
        0.07,
        0.2,
      ),
    },
    pedestal,
  );
  pd.ring(0.08, 0.012, [0.158, 0.14, 0.3], black, 'x');
  for (const [pair, x, label] of levers)
    for (let i = 0; i < 2; i++) {
      const g = group(pedestal, `KingAir-${label}-${i + 1}`, [
          x + (i ? -0.019 : 0.019),
          0.16,
          0.3 - pair * 0.035,
        ]),
        dd = detailKit(g, g.name),
        h = pair === 2 ? 0.08 : 0.18,
        outboard = i ? -1 : 1;
      // Quadrant knobs after the 350: broad T power levers whose halves meet as a pair, ribbed
      // blue propeller knobs and red-banded condition levers.
      if (pair === 0) {
        const tilt = Math.atan2(-0.07, h);
        dd.add(
          place(
            roundedBox([0.01, Math.hypot(h, 0.07), 0.018], 0.002, 1),
            [0, h / 2, -0.035],
            [tilt, 0, 0],
          ),
          P.alloy,
        );
        for (const knob of kingAirPowerKnob(outboard))
          dd.add(place(knob, [0, h, -0.07], [tilt, 0, 0]), P.black);
      } else if (pair === 1)
        leverGeometry(dd, { style: 'prop', height: h, rake: -0.07, shaft: 'round' });
      else {
        dd.add(bar([0, 0, 0], [0, h, -0.07], 0.0045, 12), P.alloy);
        for (const [material, knob] of conditionKnob(P, red))
          dd.add(place(knob, [0, h, -0.07], [Math.atan2(-0.07, h), 0, 0]), material);
      }
      dd.finish();
      if (pair === 2) {
        // The condition levers are the engines' run/cut-off controls (LOW IDLE forward).
        g.userData.aircraftControl = {
          action: 'engine',
          engine: `engine-${i + 1}`,
          motion: { property: 'rotation', axis: 'x', scale: 0.55, offset: -0.55 },
        };
      }
      if (pair === 0)
        bindings.push({
          node: g.name,
          source: 'power',
          property: 'rotation',
          axis: 'x',
          offset: -0.35,
          scale: 0.7,
        });
    }
  plate(
    'trims',
    {
      at: [0, deck, 0.035],
      rotation: onTop,
      size: [0.282, 0.21],
      legend: 4.6,
      rows: [{ row: 'x x x:FLAPS', h: 0.3 }, 'K:RUD_TRIM K:AIL_TRIM x', 'b:AP_TRIM g:DISC x'],
      draw: slots([[-0.09]], 0.06, 0.16),
    },
    pedestal,
  );
  const flap = group(pedestal, 'KingAir-flap-handle', [-0.09, 0.2, 0.03]),
    fd = detailKit(flap, flap.name);
  // Airfoil-knobbed flap lever in its slot on the pedestal's right side (UP / APPROACH / DOWN).
  flapSelectorGeometry(placed(fd, [0, -0.03, 0]), { style: 'lever', height: 0.03, scale: 0.72 });
  fd.finish();
  bindings.push({
    node: flap.name,
    source: 'flapPosition',
    property: 'position',
    axis: 'z',
    scale: -0.07,
  });
  plate(
    'keyboard',
    {
      at: [0, deck, -0.155],
      rotation: onTop,
      size: [0.282, 0.15],
      rows: [
        'b:1 b:2 b:3 b:4 b:5 b:6 b:7 b:8 b:9 b:0',
        'b:Q b:W b:E b:R b:T b:Y b:U b:I b:O b:P',
        'b:A b:S b:D b:F b:G b:H b:J b:K b:L b:DEL',
        'b:Z b:X b:C b:V b:B b:N b:M b:. b:SP b:ENT',
      ],
      legend: 4,
      density: 0.6,
    },
    pedestal,
  );
  plate(
    'cursor',
    {
      at: [0, deck, -0.34],
      rotation: onTop,
      size: [0.282, 0.19],
      legend: 4.6,
      rows: ['b:MENU b:MAP b:CHART b:FMS', 'k:DATA k:CURSOR k:ZOOM', 'b:PA b:CALL b:VOX b:STBY'],
    },
    pedestal,
  );
  pd.finish();

  // Overhead: the black lighting plate and the strip of electrical gauges, flat in the headliner.
  const roofPitch = Math.atan((skin.roof(2, 0) - skin.roof(2.45, 0)) / 0.45),
    overhead = group(cabin, 'KingAir-overhead', [0, skin.roof(2.23, 0.2, 0.014) - 0.004, 2.23]);
  overhead.rotation.x = -Math.PI / 2 + roofPitch;
  const od = detailKit(overhead, overhead.name),
    oi = instrumentGeometry(overhead, 'KingAir-overhead');
  od.add(roundedBox([0.45, 0.36, 0.012], 0.005, 1, 2), headliner, [0, 0.02, 0.0055]);
  const dark = { face: '#1f2224', ink: '#e8e9e2', line: '#0c0e0f' };
  plate(
    'overhead-lights',
    {
      at: [0, 0.062, -0.0015],
      size: [0.4, 0.235],
      look: dark,
      legend: 5,
      density: 0.4,
      rows: [
        'K:WIPERS k:OVHD k:INDIRECT k:ENG_INST x',
        'g:MASTER/white k:PILOT k:DISPLAY k:AVIONICS k:COPILOT',
        'b:NO_SMOKE b:BELTS b:EMER_LT b:CABIN',
      ],
    },
    overhead,
  );
  plate(
    'overhead-gauges',
    { at: [0, -0.108, -0.0015], size: [0.4, 0.082], look: dark, rows: ['x'] },
    overhead,
  );
  for (const [n, caption, first, last, ticks, running] of [
    [0, 'LOAD L', 0, 1.2, [0, 0.4, 0.8, 1.2], 0.38],
    [1, 'LOAD R', 0, 1.2, [0, 0.4, 0.8, 1.2], 0.36],
    [2, 'DC VOLTS', 0, 35, [0, 10, 20, 30], 28],
    [3, 'PROP AMPS', 0, 40, [0, 10, 20, 30, 40], 22],
    [4, 'AC VOLTS', 90, 130, [90, 110, 130], 115],
  ])
    oi.dial(
      `gauge-${n}`,
      [0.148 - n * 0.074, -0.108, -0.0075],
      0.03,
      n === 1 ? 'propNormalized2' : 'propNormalized',
      [
        [first, -1.9],
        [last, 1.9],
      ],
      ticks,
      caption,
      {
        reads: [
          [0, n === 2 ? 24 : first],
          [0.5, running],
          [1, running],
        ],
      },
    );
  od.finish();
  bindings.push(...oi.bindings);
  Object.assign(derived, oi.derived);
  for (const side of [-1, 1]) {
    const down = [-Math.PI / 2 + roofPitch, 0, 0],
      onRoof = (x, zz) => [side * x, skin.roof(zz, x, 0.014) - 0.003, zz];
    ventOutlet(d, {
      at: onRoof(0.29, 2.33),
      rotation: down,
      radius: 0.026,
      ring: metal,
      ball: black,
      vane: black,
    });
    // Loudspeaker grilles behind the plate.
    d.add(new T.CylinderGeometry(0.036, 0.039, 0.004, 24), cream, onRoof(0.28, 1.98));
    d.add(new T.CircleGeometry(0.03, 24).rotateX(Math.PI / 2), grille, [
      side * 0.28,
      skin.roof(1.98, 0.28, 0.014) - 0.0056,
      1.98,
    ]);
  }
  d.box([0.03, 0.03, 0.04], [0, 2.523, 2.705], cream);
  ins.headingDrum('compass', [0, 2.49, 2.703], 0.025, 'trueHeading');

  // Side walls: the fuel panel and a breaker panel by the pilot, the big breaker panel opposite.
  // Each stands on the lining, turned with the wall as it closes in toward the nose.
  const wallPlate = (name, side, [y, zz], options) => {
      const [length, height] = options.size,
        slope = (skin.wall(zz + 0.12, y) - skin.wall(zz - 0.12, y)) / 0.24,
        x = Math.min(
          ...[-0.5, 0, 0.5].flatMap((u) =>
            [-0.5, 0, 0.5].map(
              (v) => skin.wall(zz + u * length, y + v * height) - slope * u * length,
            ),
          ),
        );
      return plate(name, {
        at: [side * (x - 0.011), y, zz],
        rotation: [0, Math.atan2(side, -slope), 0],
        thick: 0.012,
        look: { face: '#2c2f32' },
        ...options,
      });
    },
    gold = { collar: '#c3a052' };
  wallPlate('fuel', 1, [1.895, 2.33], {
    size: [0.36, 0.13],
    title: 'FUEL SYSTEM',
    legend: 4.4,
    rows: [
      { row: 'd:QTY_L T:PUMP_L K:XFEED T:PUMP_R d:QTY_R', h: 1.5 },
      'b:TEST T:AUX_L T:AUX_R b:XFR',
    ],
  });
  wallPlate('breakers-1', 1, [1.735, 2.33], {
    size: [0.36, 0.16],
    draw: breakerRows(4, 13, gold),
  });
  wallPlate('breakers--1', -1, [1.81, 2.33], {
    size: [0.4, 0.31],
    draw: breakerRows(8, 14, gold),
  });

  // Crew seats in cream leather on their floor tracks.
  for (const x of [ex, -ex])
    crewSeat(d, 'airline', {
      at: [x, ey - 0.78, ez - 0.06],
      floor: ey - 0.78 - floor,
      width: 0.45,
      armrests: x > 0 ? 'left' : 'right',
      palette: seatColours('KingAir', {
        cushion: '#cabfa7',
        trim: '#b5a98f',
        shell: '#a79b83',
        pad: '#b5a98f',
      }),
    });
  for (const side of [-1, 1])
    for (const j of [-1, 1]) {
      // j = +1 is the left pedal of each pair (outboard +X).
      const g = group(cabin, `KingAir-pedal-${side}-${j}`, [side * ex + j * 0.09, 1.3, 2.66]),
        dd = detailKit(g, g.name);
      kingAirPedal(dd, P, j);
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
  const divider = 1.36,
    aft = -3.12;
  for (const side of [-1, 1]) {
    lay(
      d,
      facetsAround(skin, side, {
        from: 3.25,
        to: 1.73,
        k0: 2,
        k1: 4,
        openings: sideWindows,
        inset: 0.014,
      }),
      cream,
      { inward: true },
    );
    // Kept close to the wall, so the small window's trim runs out under the panel's hood.
    for (const w of sideWindows)
      paneTrim(d, aperture(skin, side, w), cream, { width: 0.024, inset: 0.015 });
    lay(
      d,
      facetsAround(skin, side, {
        from: 3.25,
        to: 2.5,
        k0: 0,
        k1: 2,
        openings: [frontPanes],
        inset: 0.014,
      }),
      cream,
      { inward: true },
    );
    paneTrim(d, aperture(skin, side, frontPanes), cream, { width: 0.032 });
    lay(
      d,
      facetsAround(skin, side, {
        from: 1.73,
        to: aft,
        k0: 1,
        k1: 3,
        openings: cabinWindows.slice(0, 7),
        inset: 0.014,
      }),
      cream,
      { inward: true },
    );
    for (const w of cabinWindows.slice(0, 7))
      paneTrim(
        d,
        aperture(
          skin,
          side,
          w.filter((_, i) => i % 2 === 0),
        ),
        cream,
        { width: 0.02 },
      );
  }
  const roof = { across: true, inset: 0.014, n: 4 };
  liningStrip(d, skin, { ...roof, from: 2.5, to: 1.73, v1: 2 }, headliner);
  liningStrip(d, skin, { ...roof, from: 1.73, to: aft, v1: 1, n: 2 }, headliner);
  const onFloor = (zz) => skin.toV(zz, floor, 0.014);
  liningStrip(d, skin, { from: 1.73, to: aft, v0: 3, v1: onFloor, n: 3 }, cream);
  // Walnut ledge along the cabin windows.
  const ledge = (y) => (zz) => skin.toV(zz, y, 0.03);
  liningStrip(
    d,
    skin,
    { from: divider - 0.03, to: aft, v0: ledge(1.86), v1: ledge(1.62), n: 1, inset: 0.03 },
    wood,
  );
  fittedFloor(d, skin.rings, carpet, {
    y: floor,
    front: 2.8,
    back: aft,
    width: 1.56,
    thickness: 0.03,
  });
  // The footwell's end, and dark strips where the floor meets the walls.
  cockpitBulkhead(d, root, { z: 2.795, yFrom: 1.2, yTo: 1.95, material: hood });
  cockpitLiner(d, root, {
    zFrom: divider,
    zTo: 2.795,
    yFrom: 1.07,
    yTo: 1.24,
    zSteps: 8,
    ySteps: 2,
    material: carpet,
  });
  cabinDivider(d, skin, {
    z: divider,
    floor,
    half: 0.27,
    top: 2.4,
    material: wood,
    trim: metal,
  });
  cabinDivider(d, skin, {
    z: aft + 0.02,
    floor,
    half: 0.25,
    top: 2.3,
    material: wood,
    trim: metal,
  });
  d.box([0.5, 1.09, 0.02], [0, floor + 0.545, aft - 0.004], leather);

  // Eight passengers in two club groups, with a clear centre aisle.
  for (const [zz, turned] of [
    [0.7, true],
    [-0.7, false],
    [-1.54, true],
    [-2.72, false],
  ])
    for (const side of [-1, 1])
      clubSeat(d, { at: [side * 0.42, floor, zz], turned, leather, trim: wood });
  // Knee panel under the pilot's subpanel carrying the parking brake handle.
  d.add(roundedBox([0.12, 0.055, 0.02], 0.004, 1, 1), face, [0.52, 1.6475, 2.5575]);
  d.finish();
  root.userData.cabinLining = {
    frame: '#cdc3aa',
    ceiling: '#d6cdb8',
    wall: '#cdc3aa',
    floor: '#5b5346',
  };
  // Where the 350's remaining controls are: the parking brake T-handle under the pilot's
  // subpanel, the battery switch at the head of the generator row. Each engine's run/cut-off is
  // its condition lever on the pedestal (set above).
  const stations = [
    {
      action: 'brake',
      style: 'tee',
      at: [0.52, 1.648, 2.5455],
      label: 'PARKING BRAKE',
      labelAt: [0, -0.019, -0.001],
      labelHeight: 0.0042,
    },
    {
      action: 'engine',
      style: 'toggle',
      scale: 0.8,
      at: [0.6575, 1.798, z - 0.0042],
      label: 'BAT',
      labelAt: [0, 0.018, -0.0006],
      labelHeight: 0.0038,
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
