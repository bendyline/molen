/** Bell 412EP, low gear and conventional fin, 2006 analog equipment fit.
 * Bell 2012 Product Specifications p8/p10; Cam's N7506M cockpit, 29 Dec 2006.
 * Independent meter landmarks, not the UH-1H shell scaled to another rotor.
 */

import { aircraftPanelTools as panelTools } from '../vehicle-interiors.mjs';
import { partPalette, pedalGeometry, stationMotion, switchGeometry } from './cockpit-parts.mjs';
import {
  hueyCollective,
  hueyCyclic,
  roundedRegion,
  skinBacking,
  skinPatch,
  waterlines,
} from './huey.mjs';
import {
  beveledBox,
  cleanGeometry,
  detailKit,
  fittedFloor,
  glazing,
  group,
  loft,
  mat,
  outline,
  quad,
  sheet,
  T,
  wing,
} from './mesh-kit.mjs';

/** Cabin aft wall station, behind the side-facing seats at z -1.48. */
const AFT_WALL = -1.72;
export const bell412Frame = () => ({
  heli: true,
  fighter: false,
  large: false,
  radius: 1.2,
  cy: 1.25,
  ry: 0.95,
  cabinZ: 2.12,
  cabinWidth: 2.25,
  eye: [-0.55, 1.94, 2.12],
  panelZ: 2.91,
  floor: 0.68,
  mainRotorPosition: [0, 3.52, 0],
});
export function buildBell412(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('412-ivory', '#e0dfcf', { side: T.DoubleSide }),
    red = mat('412-red', '#9e3435', { side: T.DoubleSide }),
    seam = mat('412-joints', '#414844'),
    metal = mat('412-metal', '#87928f', { metalness: 0.7 }),
    dark = mat('412-black', '#252c2a'),
    glass = mat('412-glass', '#b0ced1', {
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.17,
    }),
    green = mat('412-roof-glass', '#65836d', {
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      side: T.DoubleSide,
    });
  const d = detailKit(root, '412-exterior');
  const rivets = (points) => {
    for (let i = 0; i < points.length; i++) {
      const a = new T.Vector3(...points[i]),
        b = new T.Vector3(...points[(i + 1) % points.length]),
        n = Math.floor(a.distanceTo(b) / 0.105);
      for (let k = 1; k < n; k++)
        d.add(
          new T.SphereGeometry(0.0038, 5, 3),
          metal,
          a
            .clone()
            .lerp(b, k / n)
            .toArray(),
        );
    }
  };
  // Flat cabin sides between rounded roof and belly corners (Le Bourget front and side photos).
  const ring = (w, b, t, rx = w * 0.16, rt = 0.13, rb = 0.2) => {
    const corner = (cx, cy, ax, ay, from) =>
      [0, 1, 2, 3].map((k) => {
        const c = Math.cos(from - (k * Math.PI) / 6),
          s = Math.sin(from - (k * Math.PI) / 6);
        return [
          cx + ax * Math.sign(c) * Math.pow(Math.abs(c), 0.8),
          cy + ay * Math.sign(s) * Math.pow(Math.abs(s), 0.8),
        ];
      });
    const half = [
      ...corner(w - rx, t - 0.02 - rt, rx, rt, Math.PI / 2),
      ...corner(w - rx, b + 0.04 + rb, rx, rb, 0),
    ];
    return [[0, t], ...half, [0, b], ...half.toReversed().map(([x, y]) => [-x, y])];
  };
  // Half-width of the forward cabin at height y: flat side, then the rounded belly corner.
  const cabinHalf = (y) => {
    const q = Math.min(1, Math.max(0, (0.76 - y) / 0.2));
    return 1.008 + 0.192 * Math.pow(Math.sqrt(1 - Math.pow(q, 2.5)), 0.8);
  };
  const sections = [
    { z: 1.68, points: ring(1.2, 0.52, 2.26) },
    { z: -1.5, points: ring(1.2, 0.49, 2.25) },
    { z: -2.65, points: ring(0.58, 0.91, 2.2, 0.24, 0.3, 0.3) },
  ];
  // The flat sides (ring points 4-5 and 13-14) are the window walls below.
  loft(d, sections, paint, { caps: false, skip: (i, j) => i === 0 && [4, 13].includes(j) });
  // Aft bulkhead around the boom root.
  sheet(
    d,
    sections.at(-1).points.map(([x, y]) => [x, y, -2.65]),
    paint,
    [0, 0, -1],
  );
  for (const side of [-1, 1]) {
    const x = side * 1.2,
      wall = [
        [x, 0.76, 1.68],
        [x, 2.11, 1.68],
        [x, 2.1, -1.5],
        [x, 0.73, -1.5],
      ];
    // Cabin windows with rounded corners (Le Bourget side photo): z front/back, y bottom/top.
    const holes = [
      [1.19, 1.52, 1.34, 1.935],
      [0.27, 0.93, 1.295, 1.9],
      [-0.72, -0.04, 1.27, 1.87],
    ].map(([z0, z1, y0, y1]) =>
      roundedRegion(z0, z1, y0, y1, 0.09, 0.09, 3).map(([z, y]) => [x, y, z]),
    );
    sheet(d, wall, paint, [side, 0, 0], holes);
    for (const h of holes) {
      glazing(d, h, glass, seam, 0.014, [side, 0, 0]);
      rivets(h);
    }
    for (const [front, back] of [
      [1.65, 1.04],
      [1.04, -1.12],
    ]) {
      const q = [
        [x + side * 0.006, 0.68, front],
        [x + side * 0.006, 2.13, front],
        [x + side * 0.006, 2.13, back],
        [x + side * 0.006, 0.65, back],
      ];
      outline(d, q, 0.006, seam);
      rivets(q);
    }
    d.rod([x, 2.2, 1.1], [x, 2.2, -1.85], 0.018, metal);
    d.rod([x + side * 0.025, 1.06, 0.98], [x + side * 0.025, 1.06, 0.82], 0.013, dark);
    for (const z of [1.62, 1.07])
      for (const y of [0.83, 1.84]) d.box([0.034, 0.075, 0.035], [x + side * 0.018, y, z], metal);
    // Cheatlines, fin colors and titles are painted by the liveries, not built as geometry.
    // Panel seams on the tapering flank, kept to its flat part between the rounded corners.
    for (const z of [-1.75, -2.12]) {
      const u = (-1.5 - z) / 1.15;
      outline(
        d,
        [
          [side * (1.2 + (z + 1.5) * 0.539), 0.75 + u * 0.52, z],
          [side * (1.2 + (z + 1.5) * 0.539), 2.08 - u * 0.22, z],
        ],
        0.004,
        seam,
        false,
      );
    }
  }
  // Long rounded nose bulb (Commons line drawing profile, Le Bourget front and 3/4 photos): the
  // painted top runs back to the windscreen base at 1.54 m about 0.25 m ahead of the doors, the
  // underside rises to about 0.7 m under the tip, and the skin is smooth through the rows, with chin
  // windows on its lower flanks either side of a painted keel. Rows: height, half-width, reach.
  // Head-on it is a ball (Le Bourget and XUH-2 front photos): widest at the tip, narrowing
  // toward the keel and domed across the top, where the windscreen wraps down its sides.
  const rows = [
    [0.56, 0.81, 3.28],
    [0.71, 0.98, 3.75],
    [0.9, 1.08, 3.98],
    [1.04, 1.12, 4.03],
    [1.22, 1.07, 3.88],
    [1.37, 0.99, 3.62],
    [1.47, 0.94, 3.33],
    [1.54, 0.93, 3.04],
  ];
  // Rows fall away toward the sides; the top row's side point stays where the corner pane
  // meets it (1.3 m), the rows below dome more strongly.
  const drop = (h) => 0.72 - Math.min(1, Math.max(0, (h - 1.37) / 0.17)) * 0.17,
    np = (r, a) => [
      r[1] * Math.sin(a),
      r[0] - Math.max(0, r[0] - 1.1) * drop(r[0]) * Math.sin(a) * Math.sin(a),
      2.92 + (r[2] - 2.92) * Math.cos(a),
    ],
    rowAt = waterlines(rows),
    skin = (t, a) => np(rowAt(t), a);
  const rowSteps = Array.from({ length: 29 }, (_, i) => (i * (rows.length - 1)) / 28),
    angleSteps = Array.from({ length: 25 }, (_, i) => ((i - 12) * Math.PI) / 24);
  // The chin panes are lightly tinted, as on the Huey: through clear glass the bright ground under
  // the nose read from the seat as bare white skin round the pedals.
  const chinGlass = mat('412-chin-glazing', '#405754', {
    transparent: true,
    opacity: 0.66,
    depthWrite: false,
    side: T.DoubleSide,
    roughness: 0.12,
    metalness: 0.15,
  });
  const chin = [-1, 1].map((side) => {
    const poly = roundedRegion(0.15, 3.3, 0.27, 1.52, 0.55, 0.16);
    return side > 0 ? poly : poly.map(([t, a]) => [t, -a]).reverse();
  });
  const skinNormal = skinPatch(
    d,
    skin,
    rowSteps,
    angleSteps,
    paint,
    chin.map((poly) => ({ poly, material: chinGlass })),
    [0, 1.0, 3.0],
  );
  // Footwell lining 3.5 cm inside the lower nose, open behind the chin windows so they read as
  // clear glass onto the pedals and the far side of the footwell rather than dark panels.
  skinPatch(
    d,
    (t, a) => {
      const p = skin(t, a),
        n = skinNormal(t, a);
      return p.map((c, k) => c - n[k] * 0.035);
    },
    rowSteps,
    angleSteps,
    seam,
    chin.map((poly) => ({ poly, material: null })),
    [0, 1.0, 3.0],
    true,
  );
  for (const poly of chin)
    outline(
      d,
      poly.map(([t, a]) => {
        const p = skin(t, a),
          n = skinNormal(t, a);
        return p.map((c, k) => c + n[k] * 0.006);
      }),
      0.016,
      paint,
    );
  // Behind the bulb the cockpit keeps the cabin's flat side and rounded belly corner; the doors
  // cover the flat side above 0.76 m.
  const sideEnds = rowSteps.toReversed().map((t) => [rowAt(t)[1], skin(t, Math.PI / 2)[1]]),
    low = sideEnds.at(-1),
    keel = [0.95, 0.75, 0.5, 0.25],
    contour = (half) => [
      [0, rows.at(-1)[0]],
      ...half,
      [0, 0.52],
      ...half.toReversed().map(([x, y]) => [-x, y]),
    ];
  const noseBase = contour([
      ...sideEnds,
      ...keel.map((f) => [low[0] * f, 0.52 + (low[1] - 0.52) * f]),
    ]),
    cockpitRing = contour([
      ...sideEnds.map(([, y]) => [cabinHalf(y), y]),
      ...keel.map((f) => [1.008 * f, 0.52 + 0.04 * f]),
    ]);
  loft(
    d,
    [
      { z: 2.92, points: noseBase },
      { z: 2.8, points: cockpitRing },
      { z: 1.68, points: cockpitRing },
    ],
    paint,
    {
      caps: false,
      skip: (i, j) =>
        j === 0 ||
        j === cockpitRing.length - 1 ||
        (i === 1 && Math.min(cockpitRing[j][1], cockpitRing[j + 1][1]) >= 0.76),
    },
  );
  sheet(d, [...angleSteps.map((a) => skin(0, a)), [0, 0.52, 2.92]], paint, [0, -1, 0]);
  const top = rows.at(-1),
    topSide = skin(rows.length - 1, Math.PI / 2);
  for (const side of [-1, 1]) {
    // Blown windscreen: each half bulges up to 5 cm out between its frames (Le Bourget front
    // photo); column u runs from the centre post to the corner, f from base to header.
    // The outer column ends on the corner pane's front edge at the nose side, leaving no slot.
    const screen = (u, f) => {
      const a = np(top, side * Math.asin(Math.min(1, (0.035 + (top[1] - 0.035) * u) / top[1]))),
        b = [side * (0.035 + 0.96 * u), 2.25 - 0.045 * u * u, 2.56 - 0.26 * u * u],
        bow = 0.05 * Math.sin(Math.PI * u) * Math.sin(Math.PI * f);
      return a.map((c, k) => c + (b[k] - c) * f + [side * u * 0.45, 0.55, 0.75][k] * bow);
    };
    // Columns sit on the nose skin's own angle steps, so the pane's foot and the skin's top edge
    // are one polyline; five even columns left a chord up to 4 cm inside the curved nose.
    const inner = Math.asin(0.035 / top[1]),
      columns = [inner, ...angleSteps.filter((a) => a > inner)].map(
        (a) => (top[1] * Math.sin(a) - 0.035) / (top[1] - 0.035),
      ),
      lo = columns.map((u) => screen(u, 0)),
      hi = columns.map((u) => screen(u, 1));
    for (let i = 0; i < columns.length - 1; i++)
      for (let k = 0; k < 3; k++)
        quad(
          d,
          screen(columns[i], k / 3),
          screen(columns[i + 1], k / 3),
          screen(columns[i + 1], (k + 1) / 3),
          screen(columns[i], (k + 1) / 3),
          glass,
          [side * 0.2, 0.4, 1],
        );
    outline(d, [...lo, ...hi.toReversed()], 0.027, paint);
    const corner = [
      [side * topSide[0], topSide[1], 2.92],
      [side * 1.18, 1.3, 2.8],
      [side * 1.18, 2.11, 2.25],
      [side * 0.995, 2.205, 2.3],
    ];
    glazing(d, corner, glass, paint, 0.025, [side, 0, 0]);
    // Door skin on the flat side; its seam runs on down round the belly corner.
    const door = [
        [side * 1.2, 0.76, 2.8],
        [side * 1.18, 1.3, 2.8],
        [side * 1.18, 2.11, 2.25],
        [side * 1.2, 2.11, 1.68],
        [side * 1.2, 0.76, 1.68],
      ],
      belly = (z) => [0.58, 0.64, 0.7, 0.76].map((y) => [side * (cabinHalf(y) + 0.004), y, z]),
      doorEdge = [...belly(2.8), ...door.slice(1, 4), ...belly(1.68).toReversed()],
      win = [
        [side * 1.195, 1.2, 2.57],
        [side * 1.192, 1.5, 2.57],
        [side * 1.192, 1.98, 2.23],
        [side * 1.205, 1.98, 1.82],
        [side * 1.205, 1.2, 1.82],
      ];
    sheet(d, door, paint, [side, 0, 0], [win]);
    glazing(d, win, glass, seam, 0.014, [side, 0, 0]);
    outline(d, doorEdge, 0.006, seam);
    rivets(doorEdge);
    d.rod([side * 1.22, 1.04, 1.94], [side * 1.22, 1.04, 2.09], 0.015, dark);
    // The roof quarter meets the cabin's rounded roof corner at z 1.68. Its front edge is the
    // windscreen's curved header itself: the chord between the header's ends left a crescent
    // slot up to 6 cm deep that showed the rotor from the seat.
    const roof = [
        ...hi,
        [side * 1.18, 2.11, 2.25],
        ...sections[0].points
          .slice(1, 5)
          .toReversed()
          .map(([x, y]) => [side * x, y, 1.68]),
        [side * 0.035, 2.26, 1.68],
      ],
      sky = [
        [side * 0.16, 2.25, 2.42],
        [side * 0.78, 2.225, 2.24],
        [side * 0.92, 2.24, 1.85],
        [side * 0.16, 2.26, 1.85],
      ];
    sheet(d, roof, paint, [0, 1, 0], [sky]);
    glazing(d, sky, green, paint, 0.02, [0, 1, 0]);
    // Wiper parked low on the windscreen: (column, fraction from base to header), just outside.
    const onScreen = (u, f) => screen(u, f).map((c, k) => c + [side * 0.005, 0.01, 0.022][k]);
    outline(
      d,
      [onScreen(0.92, 0.04), onScreen(0.74, 0.3), onScreen(0.32, 0.22)],
      0.009,
      dark,
      false,
    );
    // Pitot tube on a short strut from the upper nose flank.
    const pitot = skin(4.6, side),
      strut = skinNormal(4.6, side).map((c, k) => pitot[k] + c * 0.07);
    d.rod(pitot, strut, 0.01, metal);
    d.rod(strut, [strut[0], strut[1], strut[2] + 0.45], 0.012, metal);
  }
  // Structural centre mullion and roof seam between the two windscreen halves.
  // The two round edge seals alone leave a narrow open slot down the centre.
  quad(
    d,
    np(top, -Math.asin(0.035 / top[1])).map((v, i) => (i === 1 ? v - 0.003 : v)),
    np(top, Math.asin(0.035 / top[1])).map((v, i) => (i === 1 ? v - 0.003 : v)),
    [0.035, 2.25, 2.56],
    [-0.035, 2.25, 2.56],
    paint,
    [0, 0.4, 1],
  );
  quad(
    d,
    [-0.035, 2.25, 2.56],
    [0.035, 2.25, 2.56],
    [0.035, 2.26, 1.68],
    [-0.035, 2.26, 1.68],
    paint,
    [0, 1, 0],
  );
  // Transmission fairing and engine cowling: upright sides under a rounded superelliptic crown.
  const engine = (z, w, b, t) => {
    const y = Math.max(b + (t - b) * 0.35, t - 0.2);
    return {
      z,
      points: [
        [-w, b],
        ...Array.from({ length: 11 }, (_, k) => {
          const a = ((k - 5) * Math.PI) / 10,
            s = Math.sin(a);
          return [
            w * Math.sign(s) * Math.pow(Math.abs(s), 2 / 3),
            y + (t - y) * Math.pow(Math.cos(a), 2 / 3),
          ];
        }),
        [w, b],
      ],
    };
  };
  // The engine deck rises to about 2.85 m over the PT6T (Le Bourget side photo and line drawing).
  loft(
    d,
    [
      engine(1.85, 0.3, 2.25, 2.44),
      engine(0.72, 0.69, 2.25, 2.76),
      engine(-1.55, 0.73, 2.25, 2.86),
      engine(-2.55, 0.55, 2.2, 2.72),
    ],
    paint,
  );
  // Transmission fairing: a broad rounded hump rising out of the forward fairing to about 3.2 m,
  // leaving only the swashplate exposed under the hub (Le Bourget side and front photos).
  const hump = (z, w, b, t) => ({
    z,
    points: Array.from({ length: 11 }, (_, k) => {
      const a = ((k - 5) * Math.PI) / 10,
        s = Math.sin(a);
      return [
        w * Math.sign(s) * Math.pow(Math.abs(s), 2 / 3),
        b + (t - b) * Math.pow(Math.cos(a), 2 / 3),
      ];
    }),
  });
  loft(
    d,
    [
      hump(1.02, 0.26, 2.62, 2.7),
      hump(0.8, 0.44, 2.66, 2.98),
      hump(0.45, 0.53, 2.7, 3.16),
      hump(-0.1, 0.56, 2.72, 3.21),
      hump(-0.75, 0.54, 2.74, 3.18),
      hump(-1.1, 0.45, 2.76, 3.05),
      hump(-1.32, 0.3, 2.78, 2.9),
    ],
    paint,
  );
  for (const side of [-1, 1]) {
    const inlet = [
      [side * 0.7, 2.29, -1.6],
      [side * 0.7, 2.63, -1.6],
      [side * 0.55, 2.62, -2.44],
      [side * 0.55, 2.37, -2.44],
    ];
    sheet(d, inlet, dark, [side, 0, 0]);
    outline(d, inlet, 0.025, paint);
    for (let i = 0; i < 6; i++)
      d.rod(
        [side * (0.7 - i * 0.024), 2.32, -1.65 - i * 0.13],
        [side * (0.7 - i * 0.024), 2.59, -1.65 - i * 0.13],
        0.006,
        metal,
      );
    for (const z of [-0.1, -0.65, -1.3]) {
      const q = [
        [side * 0.733, 2.31, z],
        [side * 0.733, 2.61, z],
        [side * 0.733, 2.61, z - 0.35],
        [side * 0.733, 2.31, z - 0.35],
      ];
      outline(d, q, 0.005, seam);
      rivets(q);
    }
    // PT6T twin-pac exhausts: two large oval stacks side by side out of the aft engine deck,
    // turned up and aft, each about 0.42 by 0.26 m (XUH-2 and Hokkaido Police rear photos).
    const axis = new T.Vector3(side * 0.05, 0.5, -1).normalize(),
      across = new T.Vector3(1, 0, 0).addScaledVector(axis, -axis.x).normalize(),
      upward = new T.Vector3().crossVectors(across, axis).normalize(),
      base = new T.Vector3(side * 0.225, 2.6, -2.0),
      outlet = base.clone().addScaledVector(axis, 0.66),
      oval = (center, scale) =>
        Array.from({ length: 16 }, (_, k) => {
          const c = Math.cos((k * Math.PI) / 8),
            s = Math.sin((k * Math.PI) / 8);
          return center
            .clone()
            .addScaledVector(across, 0.21 * scale * Math.sign(c) * Math.pow(Math.abs(c), 0.7))
            .addScaledVector(upward, 0.13 * scale * Math.sign(s) * Math.pow(Math.abs(s), 0.7));
        }),
      rings = [
        oval(base, 1),
        oval(outlet, 1),
        oval(outlet, 0.8),
        oval(outlet.clone().addScaledVector(axis, -0.14), 0.8),
      ];
    for (let r = 0; r < 3; r++)
      for (let k = 0; k < 16; k++) {
        const a = rings[r][k],
          b = rings[r][(k + 1) % 16],
          c = rings[r + 1][(k + 1) % 16],
          e = rings[r + 1][k],
          middle = a.clone().add(b).multiplyScalar(0.5),
          radial = middle.sub(r ? outlet : base).projectOnPlane(axis);
        quad(
          d,
          a.toArray(),
          b.toArray(),
          c.toArray(),
          e.toArray(),
          r === 2 ? dark : paint,
          (r === 1 ? axis : r === 2 ? radial.negate() : radial).toArray(),
        );
      }
    sheet(
      d,
      rings[3].map((p) => p.toArray()),
      dark,
      axis.toArray(),
    );
  }
  const boom = (z, w, y, h) => ({
    z,
    points: Array.from({ length: 12 }, (_, i) => [
      w * Math.sin((i * Math.PI) / 6),
      y + h * Math.cos((i * Math.PI) / 6),
    ]),
  });
  // EC-KMU profile photo, read at z -2.6, -5.35 and -7.9: the boom (with its driveshaft cover)
  // is about 1.0 m deep at the root and 0.55 m at z -6.9; its top and keel run as nearly straight
  // lines to the fin (top 2.05 -> 2.15 m, keel 1.03 -> 1.82 m) rather than arching upward.
  const boomStations = [
    [-2.65, 0.58, 1.5375, 0.5075],
    [-4.5, 0.36, 1.671, 0.414],
    [-6.9, 0.2, 1.86, 0.28],
    [-8.6, 0.12, 1.985, 0.165],
    [-8.88, 0.07, 1.98, 0.1],
  ];
  loft(
    d,
    boomStations.map((q) => boom(...q)),
    paint,
  );
  for (const z of [-2.8, -3.7, -4.7, -5.7, -6.7, -7.6]) {
    const k = boomStations.findIndex((q, i) => z <= q[0] && z >= boomStations[i + 1][0]),
      a = boomStations[k],
      b = boomStations[k + 1],
      u = (a[0] - z) / (a[0] - b[0]),
      q = boom(z, ...[1, 2, 3].map((n) => a[n] * (1 - u) + b[n] * u));
    outline(
      d,
      q.points.map((a) => [...a, z]),
      0.004,
      seam,
    );
  }
  // The fin keeps a broad chord up to the tail-rotor gearbox (in-flight side photos).
  const fin = [
    [-0.07, 1.89, -7.45],
    [-0.07, 3.25, -8.62],
    [-0.07, 3.27, -9.04],
    [-0.07, 1.73, -8.61],
    [-0.07, 1.6, -8.4],
  ];
  sheet(d, fin, paint, [-1, 0, 0]);
  sheet(
    d,
    fin.map((a) => [-a[0], a[1], a[2]]),
    paint,
    [1, 0, 0],
  );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(d, a, b, [-b[0], b[1], b[2]], [-a[0], a[1], a[2]], paint, [0, 1, 0]);
  }
  d.rod([0, 1.68, -8.4], [0, 1.48, -8.88], 0.024, metal);
  for (const side of [-1, 1]) {
    wing(
      d,
      [
        [side * 0.18, 1.66, -5.49, -6.23],
        [side * 1.43, 1.66, -5.54, -6.28],
      ],
      paint,
      0.05,
    );
    d.box([0.045, 0.04, 0.065], [side * 1.43, 1.67, -5.55], side < 0 ? d.green : d.red);
    outline(
      d,
      [
        [side * 1.39, 0.18, 2.65],
        [side * 1.39, 0.06, 2.34],
        [side * 1.39, 0.055, -0.86],
        [side * 1.39, 0.15, -1.04],
      ],
      0.055,
      metal,
      false,
    );
    for (const z of [1.8, -0.9])
      outline(
        d,
        [
          [0, 0.51, z],
          [side * 0.96, 0.46, z],
          [side * 1.25, 0.25, z],
          [side * 1.39, 0.06, z],
        ],
        0.044,
        metal,
        false,
      );
    d.box([0.27, 0.045, 0.56], [side * 1.38, 0.32, 1.5], dark);
    d.box([0.22, 0.035, 0.65], [side * 1.35, 0.22, 0.02], dark);
    // The cabin step stands on two saddle brackets clamped to the skid tube; it used to hang
    // 9 cm above the tube with nothing under it.
    for (const z of [-0.2, 0.24]) d.box([0.06, 0.12, 0.05], [side * 1.39, 0.15, z], metal);
  }
  const mast = group(root, '412-mast', [0, 3.52, 0]),
    md = detailKit(mast, 'mast');
  md.rod([0, -0.45, 0], [0, 0.02, 0], 0.065, metal);
  md.ring(0.25, 0.035, [0, -0.24, 0], metal, 'y');
  // The swashplate is a plate on the mast with that ring as its rim; the bare ring hung round
  // the mast without touching it.
  md.add(new T.CylinderGeometry(0.235, 0.235, 0.04, 20), metal, [0, -0.24, 0]);
  md.finish();
  const rotor = group(mast, 'main-rotor'),
    rd = detailKit(rotor, '412-head');
  rd.box([0.35, 0.14, 0.35], [0, 0, 0], metal);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2,
      c = Math.cos(a),
      sn = Math.sin(a);
    rd.rod([0, 0, 0], [c * 0.65, 0, sn * 0.65], 0.052, metal);
    rd.rod([c * 0.18, -0.25, sn * 0.18], [c * 0.5, 0.02, sn * 0.5], 0.018, metal);
    const blade = group(rotor, `412-blade-${i}`),
      bd = detailKit(blade, 'blade');
    blade.rotation.y = -a;
    wing(
      bd,
      [
        [0.65, 0, 0.2, -0.25],
        [1.1, 0.015, 0.2, -0.25],
        [7.01, 0.12, 0.17, -0.23],
      ],
      dark,
      0.035,
    );
    bd.box([0.2, 0.012, 0.4], [6.88, 0.12, -0.03], paint);
    bd.finish();
  }
  rd.finish();
  const tr = group(root, 'tail-rotor', [0.2, 3.235, -8.88]),
    td = detailKit(tr, '412-tail-rotor');
  td.rod([-0.18, 0, 0], [0.1, 0, 0], 0.06, metal);
  // The yoke across the hub that both blade roots bolt to: the blades used to start 8 cm clear
  // of the shaft with nothing between.
  td.box([0.046, 0.3, 0.1], [0.025, 0, 0], metal);
  for (const side of [-1, 1]) {
    td.box([0.035, 1.17, 0.23], [0.025, side * 0.72, 0], dark);
    td.box([0.037, 0.16, 0.23], [0.025, side * 1.22, 0], paint);
  }
  td.finish();
  d.finish();
  const interior = cockpit412(root, { paint, red, seam, metal, dark }, [
    { z: 2.8, points: ring(1.2, 0.58, 2.11) },
    ...sections,
  ]);
  cleanGeometry(root);
  return {
    root,
    frame: bell412Frame(),
    enginePoints: [],
    visual: {
      rotors: [
        { node: 'main-rotor', axis: 'y', multiplier: 1 },
        { node: 'tail-rotor', axis: 'x', multiplier: 4.5 },
      ],
      gearNodes: [],
      flaps: [],
      ailerons: [],
      animation: { bindings: [] },
      interior,
    },
  };
}

function cockpit412(root, m, sections) {
  const parts = partPalette();
  const cabin = group(root, 'cockpit'),
    panelRoot = group(cabin, '412-instrument-panel'),
    // Charcoal, as in the cited INAER EC-IPM and AB-412 Griffon photographs (Commons).
    panel = mat('412-panel-gray', '#2d3234'),
    cloth = mat('412-gray-fabric', '#69716d', { roughness: 0.95 }),
    floor = mat('412-floor', '#514d43'),
    bindings = [],
    z = 2.91,
    // The rectified photograph has no absolute size. Its 52 px radius flight dials are 3.125 in
    // (79.4 mm) instruments, which also makes the 34 px engine dials 2 in and the face 1.37 m wide.
    // The 2.0 m width used before was a cabin-fit guess: it drew every dial 1.45 times too large
    // and put the hood through the windscreen.
    k = 0.0794 / 104;
  // Line the painted skin round the cockpit (the walls under and between the door windows, the
  // posts and the roof between the green roof windows) in dark gray trim: the double-sided ivory
  // paint showed beside and below the panel and on the inside of the doors. The nose bulb has its
  // own footwell lining.
  // Aft of the cockpit the cabin walls and roof take the cabin's gray-beige trim.
  {
    const lining = mat('412-cockpit-lining', '#3d4341', { roughness: 0.92 }),
      trim = mat('412-cabin-trim', '#8e8a7e', { roughness: 0.95 }),
      ld = detailKit(cabin, '412-lining');
    skinBacking(ld, root, {
      materials: [m.paint, m.red],
      inside: ([x, y, z]) =>
        z > AFT_WALL + 0.01 &&
        // The bulb's top rows and flanks too, where the footwell lining's edges stand 3.5 cm off
        // the skin under the windscreen base and beside the panel ends.
        (z < 2.93 || (z < 3.3 && (y > 1.33 || Math.abs(x) > 0.86))) &&
        y > 0.72 &&
        y < 2.3 &&
        Math.abs(x) < 1.26,
      lining: ([, , z]) => (z > 1.55 ? lining : trim),
      toward: ([, , z]) => [0, 1.45, Math.min(z, 2.6)],
    });
    ld.finish();
  }
  let d = detailKit(cabin, '412-cockpit-floor');
  // Clear of the belly and of the skin's lower chamfer, level with the door sills.
  fittedFloor(d, sections, floor, { y: 0.7, front: 2.65, back: AFT_WALL, width: 2.2 });
  // Aft cabin wall just behind the side-facing seats: the skin's own section there, drawn a
  // little inside it. A 1.3 m block stood here before; the belly rising to the boom cut through
  // it, so its bottom showed below the aft fuselage, and the cabin ran on as a tunnel round it.
  const [a, b] = [sections.at(-2), sections.at(-1)],
    f = (a.z - AFT_WALL) / (a.z - b.z),
    wall = a.points.map(([x, y], i) => {
      const [bx, by] = b.points[i];
      return [(x + (bx - x) * f) * 0.99, 1.5 + (y + (by - y) * f - 1.5) * 0.99, AFT_WALL];
    });
  sheet(d, wall, m.paint, [0, 0, 1]);
  d.finish();
  d = detailKit(panelRoot, '412-panel');
  // The hood top sits 0.32 m below the eye, low in the windscreen as in the side photographs.
  const tools = panelTools(d),
    xy = (u, v) => [(900 - u) * k, 1.625 - v * k];
  // Outer top corners stop just under the wrapped windscreen corners above the long nose.
  const outlinePixels = [
      [10, 230],
      [240, 65],
      [570, 5],
      [920, 5],
      [1320, 48],
      [1640, 125],
      [1790, 240],
      [1790, 570],
      [10, 540],
    ],
    face = outlinePixels.map(([u, v]) => [...xy(u, v), z]);
  const gaugeOpenings = [];
  // The 0.18 m deep glare shield narrows and falls towards the windscreen, which wraps down
  // round the nose bulb: a full-width forward face stood through the glass.
  const rear = face.map(([x, y]) => [x * 0.76, y - 0.22, z + 0.18]);
  sheet(d, rear, m.dark, [0, 0, 1]);
  for (let i = 0; i < face.length; i++) {
    const a = face[i],
      b = face[(i + 1) % face.length];
    quad(d, a, b, rear[(i + 1) % face.length], rear[i], m.dark, [0, 1, 0]);
  }
  outline(d, face.slice(0, 7), 0.028, m.dark, false);
  const gauge = (u, v, r, label, source, att = false) => {
    const [x, y] = xy(u, v),
      radius = r * k;
    gaugeOpenings.push(
      Array.from({ length: 32 }, (_, i) => [
        x + Math.cos((i * Math.PI) / 16) * radius,
        y + Math.sin((i * Math.PI) / 16) * radius,
        z,
      ]),
    );
    tools.gauge(x, y, z - 0.001, radius, undefined, false);
    d.text(label, [x, y - radius * 0.35, z - 0.005], radius * 0.17, Math.PI, d.ivory);
    if (att) {
      const h = group(panelRoot, `412-horizon-${u}`, [x, y, z - 0.006]),
        hd = detailKit(h, 'attitude');
      const sky = mat('412-attitude-sky', '#628da3'),
        earth = mat('412-attitude-earth', '#81714e');
      hd.add(new T.CircleGeometry(radius * 0.8, 24, 0, Math.PI).rotateY(Math.PI), sky);
      hd.add(new T.CircleGeometry(radius * 0.8, 24, Math.PI, Math.PI).rotateY(Math.PI), earth);
      for (let i = -2; i <= 2; i++)
        hd.rod([-0.035, i * 0.014, -0.003], [0.035, i * 0.014, -0.003], 0.0015, hd.ivory);
      hd.finish();
      bindings.push({ node: h.name, source: 'roll', property: 'rotation', axis: 'z', scale: -1 });
      d.rod([x - radius * 0.7, y, z - 0.012], [x + radius * 0.7, y, z - 0.012], 0.0025, d.amber);
    } else {
      const n = group(panelRoot, `412-needle-${u}-${v}`, [x, y, z - 0.008]),
        nd = detailKit(n, 'needle');
      nd.rod([0, -radius * 0.2, 0], [0, radius * 0.77, 0], 0.002, nd.ivory);
      nd.finish();
      if (source)
        bindings.push({
          node: n.name,
          source,
          property: 'rotation',
          axis: 'z',
          scale:
            source === 'airspeed'
              ? 0.035
              : source === 'altitude'
                ? 0.0206
                : source === 'heading'
                  ? -1
                  : 2.9,
          offset: source === 'heading' ? 0 : -1.65,
        });
    }
  };
  // Read directly from the rectified N7506M panel, retaining its asymmetric equipment fit.
  for (const [u, v, r, label, source, att] of [
    [163, 184, 47, 'KTS', 'airspeed'],
    [265, 175, 62, 'ATT', null, true],
    [397, 153, 47, 'ALT', 'altitude'],
    [489, 153, 45, 'RPM', 'rotorSpeed'],
    [402, 275, 46, 'VSI'],
    [494, 276, 42, 'TQ', 'power'],
    [265, 352, 64, 'HSI', 'heading'],
    [167, 354, 44, 'NAV'],
    [718, 160, 34, 'HYD'],
    [792, 157, 34, 'HYD'],
    [796, 246, 37, 'FUEL'],
    [653, 326, 32, 'VOLT'],
    [722, 327, 34, 'AMP'],
    [795, 327, 34, 'FUEL'],
    [1048, 125, 52, 'RPM', 'rotorSpeed'],
    [1047, 320, 47, 'NAV'],
    [1184, 130, 52, 'KTS', 'airspeed'],
    [1341, 180, 68, 'ATT', null, true],
    [1485, 181, 52, 'ALT', 'altitude'],
    [1184, 298, 49, 'TQ', 'power'],
    [1341, 381, 70, 'HSI', 'heading'],
    [1483, 308, 49, 'VSI'],
    [1185, 480, 51, 'TURN'],
    [1490, 497, 52, 'RAD ALT', 'altitude'],
  ])
    gauge(u, v, r, label, source, att);
  for (const u of [873, 948])
    for (const [v, label] of [
      [153, 'N1'],
      [239, 'ITT'],
      [325, 'OIL'],
      [410, 'PRESS'],
      [493, 'TEMP'],
    ])
      gauge(u, v, 34, label, 'power');
  sheet(d, face, panel, [0, 0, -1], gaugeOpenings);
  const box = (u, v, w, h, material = m.dark) => {
    const [x, y] = xy(u, v);
    return d.box([w * k, h * k, 0.013], [x, y, z - 0.021], material);
  };
  box(680, 454, 215, 155);
  for (let row = 0; row < 7; row++)
    for (let col = 0; col < 5; col++) {
      const [x, y] = xy(594 + col * 42, 393 + row * 20);
      d.box([0.029, 0.012, 0.006], [x, y, z - 0.032], row === 0 ? d.amber : m.seam);
    }
  box(440, 445, 190, 160);
  box(440, 435, 159, 115, mat('412-radar', '#1c383b'));
  const [rx, ry] = xy(440, 435);
  for (const r of [0.018, 0.036, 0.054]) d.ring(r, 0.0013, [rx, ry, z - 0.034], d.green);
  for (const [u, v, w, h] of [
    [165, 444, 86, 60],
    [1053, 218, 110, 52],
    [1050, 493, 100, 95],
    [1185, 383, 95, 35],
    [1340, 531, 170, 66],
    [1655, 397, 99, 111],
    [1645, 513, 99, 100],
  ])
    box(u, v, w, h);
  for (const u of [1648, 1655]) {
    const [x, y] = xy(u, u === 1648 ? 510 : 397);
    tools.knob(x, y, z - 0.05, 0.027);
  }
  for (const [u, v] of [
    [1340, 531],
    [165, 445],
    [1050, 494],
  ]) {
    const [x, y] = xy(u, v);
    tools.buttons(x, y, z - 0.04, 4, 0.023);
  }
  for (const u of [625, 859]) {
    box(u, 71, 160, 22, m.red);
    const [x, y] = xy(u, 71);
    d.text('FIRE', [x, y, z - 0.04], 0.013, Math.PI, d.ivory);
  }
  // Switch placards are geometry labels, not copied photographic textures.
  for (const [u, v, label] of [
    [600, 289, 'HYDRAULIC'],
    [1038, 261, 'ROTOR RPM'],
    [1350, 580, 'BELL 412EP'],
    [626, 120, 'MASTER CAUTION'],
  ]) {
    const [x, y] = xy(u, v);
    d.box([0.115, 0.016, 0.028], [x, y, z - 0.016], d.ivory);
    d.text(label, [x, y, z - 0.032], 0.01, Math.PI, m.seam);
  }
  d.finish();
  d = detailKit(cabin, '412-cockpit');
  const console = group(cabin, '412-console', [0, 0.97, 1.9]);
  console.rotation.x = Math.PI / 2 - 0.18;
  const pd = detailKit(console, 'pedestal'),
    pt = panelTools(pd);
  // A narrow pedestal from under the panel back between the seats, filled with a stack of
  // radio and nav control heads (AB-412 Griffon photograph): each a screwed plate with knobs,
  // small amber windows and button rows, red switch guards at the top. Local -Z faces up.
  pd.box([0.36, 1.85, 0.12], [0, 0, 0.05], m.dark);
  const front = -0.022;
  for (const [y, h, kind, label] of [
    [0.83, 0.16, 'guards'],
    [0.64, 0.19, 'radio', '118.00'],
    [0.435, 0.19, 'radio', '121.50'],
    [0.235, 0.17, 'keys', '7000'],
    [0.04, 0.19, 'radio', '108.00'],
    [-0.16, 0.17, 'knobs'],
    [-0.36, 0.19, 'radio', '0350'],
    [-0.56, 0.17, 'switches'],
    [-0.77, 0.2, 'keys'],
  ]) {
    pd.box([0.33, h, 0.012], [0, y, front + 0.006], m.seam);
    for (const side of [-1, 1])
      for (const yy of [-h * 0.42, h * 0.42])
        pd.add(new T.SphereGeometry(0.004, 5, 3), m.metal, [side * 0.152, y + yy, front]);
    if (label) {
      const wy = kind === 'radio' ? y + h * 0.18 : y + h * 0.26;
      pd.box([0.13, 0.03, 0.004], [0, wy, front - 0.002], pd.dark);
      pd.text(label, [0, wy, front - 0.0045], 0.013, Math.PI, pd.amber);
    }
    if (kind === 'radio') {
      for (const x of [-0.115, 0.115]) pt.knob(x, y + h * 0.12, front - 0.0065, 0.017);
      for (const x of [-0.05, 0, 0.05]) pt.knob(x, y - h * 0.06, front - 0.0065, 0.008);
      pt.buttons(0, y - h * 0.27, front - 0.0045, 5, 0.05);
    } else if (kind === 'keys') {
      const rows = label ? [y - h * 0.08, y - h * 0.32] : [y + h * 0.2, y - h * 0.05, y - h * 0.3];
      for (const yy of rows) pt.buttons(0, yy, front - 0.0045, label ? 5 : 6, label ? 0.05 : 0.046);
    } else if (kind === 'knobs') {
      for (const yy of [y + h * 0.18, y - h * 0.2])
        for (let i = 0; i < 4; i++) pt.knob((i - 1.5) * 0.075, yy, front - 0.0065, 0.011);
    } else {
      // Toggle rows; the top head carries two red guards over the outboard switches.
      const count = kind === 'guards' ? 4 : 6;
      for (let i = 0; i < count; i++) {
        const x = (i - (count - 1) / 2) * (kind === 'guards' ? 0.07 : 0.05);
        pd.rod([x, y - 0.01, front], [x, y + 0.01, front - 0.026], 0.0045, m.metal);
        pd.text('ON', [x, y + h * 0.33, front - 0.0005], 0.0065, Math.PI, pd.ivory);
        if (kind === 'guards' && Math.abs(x) > 0.07)
          pd.box([0.03, 0.055, 0.03], [x, y, front - 0.015], m.red);
      }
    }
  }
  pd.finish();
  const overhead = group(cabin, '412-overhead', [0, 2.17, 1.83]);
  overhead.rotation.x = -Math.PI / 2;
  const od = detailKit(overhead, 'overhead');
  od.box([0.56, 0.85, 0.045], [0, 0, 0], m.dark);
  for (let row = 0; row < 7; row++)
    for (let col = 0; col < 6; col++) {
      const x = (col - 2.5) * 0.075,
        y = (row - 3) * 0.1;
      od.rod([x, y, -0.03], [x, y + 0.015, -0.065], 0.005, m.metal);
      if (row % 2 === 0) od.text('ON', [x, y - 0.026, -0.032], 0.008, Math.PI, od.ivory);
    }
  // Engine fuel switches, guarded, at the front of the overhead console (412EP flight manual):
  // ENG 1 and ENG 2 move together as the engine master.
  for (const [k, label] of [
    [-1, 'ENG 1 FUEL'],
    [1, 'ENG 2 FUEL'],
  ]) {
    const pivot = group(overhead, `412-engine-fuel-${k}`, [k * 0.07, -0.37, -0.0225]);
    const pk = detailKit(pivot, pivot.name);
    switchGeometry(pk, { style: 'guarded', scale: 1.15, palette: parts });
    pk.finish();
    pivot.userData.aircraftControl = {
      action: 'engine',
      motion: stationMotion('engine', 'guarded'),
    };
    od.text(label, [k * 0.07, -0.33, -0.0235], 0.0085, Math.PI, od.ivory);
  }
  od.finish();
  const seat = (x, z, yaw = 0, crew = false) => {
    // The eye is fixed by the side view and the floor by the skin; crew cushions sit 0.8 m under it.
    const y = crew ? 1.09 : 0.99,
      g = group(cabin, `412-seat-${x}-${z}`, [x, y, z]);
    g.rotation.y = yaw;
    const sd = detailKit(g, 'seat'),
      w = crew ? 0.48 : 0.42,
      leg = 0.7 - y;
    beveledBox(sd, [w, 0.11, 0.46], [0, 0, 0], cloth);
    const b = beveledBox(sd, [w, 0.63, 0.1], [0, 0.31, -0.24], cloth);
    b.rotation.x = -0.1;
    for (const side of [-1, 1]) {
      sd.rod([side * w * 0.39, leg, -0.18], [side * w * 0.39, 0, -0.18], 0.018, m.metal);
      sd.rod([side * w * 0.39, leg, 0.18], [side * w * 0.39, 0, 0.18], 0.018, m.metal);
      sheet(
        sd,
        [
          [side * 0.16, 0.6, -0.18],
          [side * 0.12, 0.6, -0.18],
          [side * 0.01, 0.09, 0.14],
          [side * 0.05, 0.09, 0.14],
        ],
        m.dark,
        [0, 0, 1],
      );
    }
    sd.box([0.06, 0.04, 0.02], [0, 0.08, 0.15], m.metal);
    sd.finish();
  };
  for (const side of [-1, 1]) {
    const x = side * 0.55;
    seat(x, 2.05, 0, true);
    // UH-1N-style bent cyclic from its floor gaiter, the 412 grip with its coolie-hat trim switch.
    const stick = group(cabin, `412-cyclic-${side}`, [x, 0.7, 2.38]),
      sd = detailKit(stick, 'cyclic');
    hueyCyclic(sd, {
      path: [
        [0, 0, 0],
        [0, 0.36, 0.004],
        [0, 0.52, -0.06],
        [0, 0.64, -0.115],
        [0, 0.74, -0.125],
      ],
      tubeMaterial: m.dark,
      palette: parts,
      grip: '412',
    });
    sd.finish();
    bindings.push(
      { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.16 },
      { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.16 },
    );
    const collective = group(cabin, `412-collective-${side}`, [x + 0.26, 0.89, 1.86]),
      cd = detailKit(collective, 'collective');
    // Twin Pac: two twist-grip throttles in a row behind the pilot's switch box.
    hueyCollective(cd, { end: [0, 0.15, 0.46], tubeMaterial: m.dark, palette: parts, twin: true });
    cd.finish();
    bindings.push({
      node: collective.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: -0.4,
    });
    for (const j of [-1, 1]) {
      const pedal = group(cabin, `412-pedal-${side}-${j}`, [x + j * 0.13, 0.8, 3.1]),
        p = detailKit(pedal, 'pedal');
      pedalGeometry(p, {
        style: 'heli',
        side: j,
        scale: 1.15,
        drop: 0.07,
        lean: 0.4,
        palette: parts,
      });
      p.finish();
      bindings.push({
        node: pedal.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -j * 0.045,
      });
    }
  }
  for (const x of [-0.85, -0.42, 0.42, 0.85]) seat(x, 0.95);
  for (const x of [-0.87, -0.435, 0, 0.435, 0.87]) seat(x, -0.05);
  for (const side of [-1, 1])
    for (const z of [-1.0, -1.48]) seat(side * 0.75, z, (side * Math.PI) / 2);
  d.finish();
  return { nodes: ['cockpit'], bindings };
}
