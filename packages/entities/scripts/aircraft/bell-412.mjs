/** Bell 412EP, low gear and conventional fin, 2006 analog equipment fit.
 * Bell 2012 Product Specifications p8/p10; Cam's N7506M cockpit, 29 Dec 2006.
 * Independent meter landmarks, not the UH-1H shell scaled to another rotor.
 */

import { avionicsUnit } from './avionics-units.mjs';
import {
  partPalette,
  pedalGeometry,
  roundedBox,
  stationMotion,
  switchGeometry,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { whiskyCompass } from './ga-interior.mjs';
import { glassScreen } from './glass-screens.mjs';
import { breakers, centreConsole, rowSeat, switchPanel } from './heli-cockpit.mjs';
import { hueyCollective, hueyCyclic, roundedRegion, skinPatch, waterlines } from './huey.mjs';
import { fuelSignals, instrumentGeometry, POUNDS } from './instrument-geometry.mjs';
import { heliDials, heliSignals, placard } from './light-heli-cabin.mjs';
import {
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
        n = Math.floor(a.distanceTo(b) / 0.13);
      for (let k = 1; k < n; k++)
        d.add(
          new T.OctahedronGeometry(0.0042),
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
    at: [z, w, y, h],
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
    // A flat band 3 mm proud of the skin: as rods these six joints were 2,300 triangles.
    const [, half, middle, high] = q.at;
    const band = q.points.map(([x, y]) => [
      x * (1 + 0.003 / half),
      middle + (y - middle) * (1 + 0.003 / high),
    ]);
    for (let i = 0; i < band.length; i++) {
      const [x0, y0] = band[i],
        [x1, y1] = band[(i + 1) % band.length];
      quad(
        d,
        [x0, y0, z - 0.004],
        [x1, y1, z - 0.004],
        [x1, y1, z + 0.004],
        [x0, y0, z + 0.004],
        seam,
        [x0 + x1, y0 + y1 - 2 * middle, 0],
      );
    }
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
  // On the starboard (-X) side of the fin, as on every 412 (CH-146 photo): the port-side rotor is
  // the UH-1H's.
  const tr = group(root, 'tail-rotor', [-0.2, 3.235, -8.88]),
    td = detailKit(tr, '412-tail-rotor');
  td.rod([0.18, 0, 0], [-0.1, 0, 0], 0.06, metal);
  // The yoke across the hub that both blade roots bolt to: the blades used to start 8 cm clear
  // of the shaft with nothing between.
  td.box([0.046, 0.3, 0.1], [-0.025, 0, 0], metal);
  for (const side of [-1, 1]) {
    td.box([0.035, 1.17, 0.23], [-0.025, side * 0.72, 0], dark);
    td.box([0.037, 0.16, 0.23], [-0.025, side * 1.22, 0], paint);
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
    trim = mat('412-cabin-trim', '#6b706c', { roughness: 0.95 }),
    floor = mat('412-floor', '#5c605c', { roughness: 0.95 }),
    // The AB-412's seats: brown shells and gray-green cushions, blue straps.
    shell = mat('412-seat-shell', '#4d423a', { roughness: 0.8 }),
    cushion = mat('412-seat-cushion', '#555c57', { roughness: 0.95 }),
    belt = mat('412-harness', '#333c4d', { roughness: 0.95 }),
    bindings = [],
    z = 2.91,
    // The rectified photograph has no absolute size. Its 52 px radius flight dials are 3.125 in
    // (79.4 mm) instruments, which also makes the 34 px engine dials 2 in and the face 1.37 m wide.
    // The 2.0 m width used before was a cabin-fit guess: it drew every dial 1.45 times too large
    // and put the hood through the windscreen.
    k = 0.0794 / 104;
  // One gray for the doors, posts and roof: the lining keeps the skin's own triangles, and two
  // shades of it would show them.
  root.userData.cabinLining = {
    frame: '#686e6a',
    ceiling: '#6b716d',
    wall: '#696f6b',
    floor: '#5c605c',
    sill: '#4b514e',
  };
  const d = detailKit(cabin, '412-cockpit');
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
  sheet(d, wall, trim, [0, 0, 1]);

  // The hood top sits 0.32 m below the eye, low in the windscreen as in the side photographs.
  const pk = detailKit(panelRoot, '412-panel'),
    xy = (u, v) => [(900 - u) * k, 1.625 - v * k],
    // Outer top corners stop just under the wrapped windscreen corners above the long nose.
    face = [
      [10, 230],
      [240, 65],
      [570, 5],
      [920, 5],
      [1320, 48],
      [1640, 125],
      [1790, 240],
      [1790, 570],
      [10, 540],
    ].map(([u, v]) => [...xy(u, v), z]);
  // The 0.18 m deep glare shield narrows and falls towards the windscreen, which wraps down
  // round the nose bulb: a full-width forward face stood through the glass.
  const rear = face.map(([x, y]) => [x * 0.76, y - 0.22, z + 0.18]);
  sheet(pk, rear, m.dark, [0, 0, 1]);
  for (let i = 0; i < face.length; i++) {
    const p = face[i],
      q = face[(i + 1) % face.length];
    quad(pk, p, q, rear[(i + 1) % face.length], rear[i], m.dark, [0, 1, 0]);
  }
  outline(pk, face.slice(0, 7), 0.021, m.dark, false);
  sheet(pk, face, panel, [0, 0, -1]);
  pk.finish();
  // N7506M's analog fit, in the rectified photograph's pixels: the pilot on the right (larger u)
  // has the fuller set, and the two engines' gauges stand side by side in the middle.
  const ins = instrumentGeometry(panelRoot, '412', { style: 'modern', flange: true }),
    signals = heliSignals('412', ins.derived),
    rimmed =
      (options) =>
      (...given) =>
        ins.dial(...given.slice(0, 7), { ...given[7], ...options }),
    dials = heliDials({ ...ins, dial: rimmed({ bezel: { segments: 24 } }) }, signals),
    // The two-inch engine gauges are clamped from behind: a round rim and no flange.
    small = heliDials(
      { ...ins, dial: rimmed({ square: false, bezel: { segments: 16 } }) },
      signals,
    ),
    GREEN = '#3d9552',
    RED = '#d74437',
    BROAD = 46,
    SMALL = 30;
  const on = ([u, v], dz = -0.004) => [...xy(u, v), z + dz],
    r = (pixels) => pixels * k;
  for (const [who, speed, ball, height, rpm, torque, compass, climb] of [
    [
      'copilot',
      [155, 215, 44],
      [268, 175, 54],
      [397, 158, BROAD],
      [497, 158, 42],
      [497, 270, 42],
      [265, 352, 56],
      [397, 276, BROAD],
    ],
    [
      'pilot',
      [1184, 135, BROAD],
      [1341, 182, 60],
      [1485, 187, BROAD],
      [1052, 135, BROAD],
      [1184, 298, BROAD],
      [1341, 381, 62],
      [1485, 310, BROAD],
    ],
  ]) {
    dials.airspeed(`${who}-speed`, on(speed), r(speed[2]), { max: 160, vne: 140 });
    ins.attitude(`${who}-attitude`, on(ball), r(ball[2]));
    ins.altimeter(`${who}-altimeter`, on(height), r(height[2]), signals.feet);
    dials.climb(`${who}-climb`, on(climb), r(climb[2]));
    ins.directional(`${who}-hsi`, on(compass), r(compass[2]), signals.trueHeading, {
      cdi: true,
    });
    // Rotor on the broad needle, the Twin Pac's power turbines on the thin one.
    dials.dualTach(`${who}-tachometer`, on(rpm), r(rpm[2]), {
      rotor: [91, 104.5],
      caption: 'ROTOR / ENG %',
    });
    ins.twin(
      `${who}-torque`,
      on(torque),
      r(torque[2]),
      [
        {
          label: 'mast',
          source: 'power',
          reads: [
            [0, 0],
            [0.08, 16],
            [1, 92],
          ],
          kind: 'broad',
        },
        {
          label: 'engines',
          source: 'power',
          reads: [
            [0, 0],
            [0.08, 8],
            [1, 48],
          ],
          kind: 'lance',
        },
      ],
      [
        [0, -2.36],
        [120, 2.36],
      ],
      [0, 20, 40, 60, 80, 100, 120],
      'TORQUE %',
      { minorStep: 5, bands: [[0, 100, GREEN]], marks: [[100, RED]], responseSeconds: 0.4 },
    );
  }
  ins.directional('copilot-radio-compass', on([160, 354]), r(34), signals.trueHeading);
  ins.directional('pilot-radio-compass', on([1052, 318]), r(44), signals.trueHeading);
  ins.turnAndSlip('pilot-turn', on([1184, 482]), r(BROAD), {
    turn: signals.rightYawRate,
    slip: 'sideslip',
    coordinator: false,
  });
  ins.clock('clock', on([1485, 480]), r(BROAD * 0.9), 10.2);
  for (const [engine, u] of [
    [1, 873],
    [2, 948],
  ]) {
    small.gasProducer(`gas-producer-${engine}`, on([u, 153]), r(SMALL), {
      caption: `N1 % ${engine}`,
    });
    small.temperature(`turbine-${engine}`, on([u, 239]), r(SMALL), { caption: 'ITT °C X100' });
    for (const [name, v, caption, max, step, reading, green, limit, off] of [
      ['oil-pressure', 325, 'OIL PSI', 120, 40, 92, [80, 115], 115],
      ['oil-temperature', 410, 'OIL °C', 150, 50, 78, [10, 115], 115, 15],
      ['fuel-pressure', 493, 'FUEL PSI', 50, 10, 18, [4, 35], 35],
    ])
      small.steady(`${name}-${engine}`, on([u, v]), r(SMALL), {
        caption,
        max,
        step,
        reading,
        off,
        green,
        limit,
      });
  }
  for (const [name, u, v, caption, max, step, reading, green, limit, off] of [
    ['hydraulic-1', 718, 160, 'HYD 1 X100', 15, 5, 10, [9, 11], 11],
    ['hydraulic-2', 793, 160, 'HYD 2 X100', 15, 5, 10, [9, 11], 11],
    ['transmission-oil', 718, 243, 'XMSN PSI', 100, 20, 54, [40, 70], 70],
    ['transmission-temperature', 793, 243, 'XMSN °C', 150, 50, 76, [15, 110], 110, 15],
    ['dc-voltage', 645, 326, 'VOLTS DC', 30, 10, 27.5, [26, 28.5]],
    ['ammeter', 719, 326, 'AMPS X10', 30, 10, 9, [0, 20], 20],
  ])
    small.steady(name, on([u, v]), r(SMALL), { caption, max, step, reading, off, green, limit });
  const sources = fuelSignals('412', ins.derived, { fuelHundreds: POUNDS / 100 });
  small.quantity('fuel-quantity', on([793, 326]), r(SMALL), '412.fuelHundreds', {
    caption: 'FUEL LB X100',
    max: 24,
    step: 6,
  });
  // Fire handles and warnings at the top of the face, the caution panel under the center gauges,
  // and the small panels between the dials.
  const caution = (words) => words.map((word) => `A ${word}`);
  for (const [name, u, v, w, h, rows, options] of [
    ['fire-handles', 742, 82, 0.2, 0.036, [['H FIRE 1', 'A !BAGGAGE FIRE', 'H FIRE 2']]],
    ['copilot-warning', 445, 88, 0.07, 0.018, [['A MSTR CAUT', 'A !RPM']]],
    ['pilot-warning', 1118, 66, 0.07, 0.018, [['A !RPM', 'A MSTR CAUT']]],
    [
      'caution-panel',
      680,
      454,
      0.164,
      0.118,
      [
        caution(['OIL PRESS 1', 'CAUT PWR', 'OIL PRESS 2']),
        caution(['FUEL BOOST 1', 'XMSN OIL', 'FUEL BOOST 2']),
        caution(['DC GEN 1', 'C BOX OIL', 'DC GEN 2']),
        caution(['CHIP 1', 'HYDRAULIC', 'CHIP 2']),
        caution(['FUEL LOW', 'DOOR LOCK', 'ROTOR BRAKE']),
        ['B TEST', '-', 'k BRT'],
      ],
    ],
    ['compass-set', 165, 445, 0.07, 0.05, [['K SYNC', 'T SLAVE']]],
    ['rpm-set', 1052, 232, 0.076, 0.03, [['T HYD 1', 'T HYD 2']]],
    [
      'fuel-control',
      1052,
      470,
      0.08,
      0.105,
      [
        ['T BOOST 1', 'T BOOST 2'],
        ['T X-FEED', 'T INTCON'],
        ['B TEST', 'K FUEL QTY'],
      ],
    ],
    ['autopilot-lights', 1184, 391, 0.076, 0.026, [['A *HP 1', 'A *HP 2', 'A SAS']]],
    ['navigation-select', 1341, 515, 0.13, 0.06, [['T ILS/VOR', 'K CRS', 'K HDG', 'T ADF']]],
    [
      'lighting',
      1665,
      430,
      0.1,
      0.12,
      [
        ['K PILOT', 'K ENG'],
        ['K CSL', 'K CPLT'],
      ],
    ],
    ['static-source', 1665, 287, 0.08, 0.05, [['T STATIC', 'T PITOT']]],
  ])
    switchPanel(panelRoot, `412-${name}`, {
      at: on([u, v]),
      size: [w, h],
      rows,
      depth: 0.006,
      detail: 0.5,
      screws: h > 0.045,
      colour: '#262b2d',
      ...options,
    });
  placard(panelRoot, '412-limits', on([568, 288], -0.0015), 0.05, 0.072, {
    face: '#262b2d',
    ink: '#d3d5ca',
    detail: 0.5,
    lines: [
      ['BELL 412EP', 5, -26],
      ['ROTOR 91-104.5', 4, -14],
      ['TORQUE 100', 4, -4],
      ['AIRSPEED', 4, 8],
      ['140 KN MAX', 5, 17],
    ],
  });
  // The weather radar's scope between the copilot's compass and the caution panel.
  glassScreen(panelRoot, '412-radar', {
    at: on([442, 447], -0.003),
    size: [0.1, 0.078],
    page: 'nd',
    style: 'efis',
    bezel: {
      around: { left: 0.012, right: 0.022, top: 0.012, bottom: 0.022 },
      depth: 0.012,
      colour: '#1d2123',
      keyColour: '#444b4e',
      buttons: [-0.036, -0.018, 0, 0.018, 0.036].map((x) => [x, -0.05, 0.012, 0.007]),
      knobs: [
        [0.061, 0.024, 0.006],
        [0.061, -0.002, 0.006],
        [0.061, -0.028, 0.006],
      ],
    },
  });
  whiskyCompass(cabin, '412', ins, {
    at: [0, 1.8, 2.79],
    size: 0.03,
    mount: [0, 1.87, 2.835],
    source: signals.trueHeading,
  });

  // The black pedestal from under the panel back between the seats (AB-412 Griffon photograph):
  // AFCS, hydraulic and fuel switches on its canted head, then the radios in two columns.
  const [[canted, steep], [flat, long]] = centreConsole(
      d,
      cabin,
      '412-console',
      [
        [1.17, 2.86],
        [1.01, 2.42],
        [0.94, 1.36],
      ],
      { half: 0.184, floor: 0.725, front: [1.12, 2.95], material: m.dark },
    ),
    column = 0.0755,
    black = '#262b2d',
    pair = (parent, y, height, left, right) => {
      for (const [side, [name, title, rows, weights]] of [
        [1, left],
        [-1, right],
      ])
        switchPanel(parent, `412-${name}`, {
          at: [side * column, y, -0.004],
          size: [0.146, height - 0.006],
          title,
          rows,
          weights,
          colour: black,
          detail: 0.45,
        });
    };
  pair(
    canted,
    steep / 2 - 0.1,
    0.17,
    [
      'engine-1-panel',
      'ENG 1',
      [
        ['G GOV', 'T PART SEP'],
        ['T FUEL TRANS', 'T BOOST'],
      ],
    ],
    [
      'engine-2-panel',
      'ENG 2',
      [
        ['G GOV', 'T PART SEP'],
        ['T FUEL TRANS', 'T BOOST'],
      ],
    ],
  );
  pair(
    canted,
    steep / 2 - 0.27,
    0.17,
    [
      'afcs-panel',
      'AFCS',
      [
        ['B HP 1', 'B HP 2', 'B SAS/ATT'],
        ['B TEST', 'B F TRIM', 'B CPL'],
        ['A *HP 1', 'A *HP 2', 'A FT OFF'],
      ],
    ],
    [
      'control-panel',
      'HYD / TRIM',
      [
        ['T SYS 1', 'T SYS 2', 'T FORCE TRIM'],
        ['T STEP', 'T RPM WARN', 'B RESET'],
      ],
    ],
  );
  let along = long / 2 - 0.012;
  for (const [i, [left, right]] of [
    [
      ['COM 1', '118.00     121.50'],
      ['COM 2', '126.20     124.85'],
    ],
    [
      ['NAV 1', '108.00     110.50'],
      ['NAV 2', '113.90     109.30'],
    ],
    [
      ['ADF', 'ADF  350.0'],
      ['XPDR', 'ATC  1200  STBY'],
    ],
  ].entries()) {
    for (const [side, [title, text]] of [
      [1, left],
      [-1, right],
    ])
      avionicsUnit(flat, `412-radio-${i}-${side}`, 'tuner', {
        at: [side * column, along - 0.04, -0.006],
        style: 'collins',
        lines: [text],
        title,
        colour: '#22272a',
      });
    along -= 0.082;
  }
  const interphone = [
    ['T COM 1', 'T COM 2', 'T FM', 'T NAV'],
    ['K VOL', 'K TX', 'D HOT MIC'],
  ];
  for (const [height, left, right] of [
    [
      0.125,
      ['copilot-interphone', 'CPLT ICS', interphone],
      ['pilot-interphone', 'PLT ICS', interphone],
    ],
    [
      0.15,
      [
        'fm-radio',
        'FM COMM',
        [
          ['N 151.250', 'K CHAN'],
          ['k VOL', 'k SQL', 'T GUARD'],
        ],
      ],
      [
        'cargo-panel',
        'CARGO / HOIST',
        [
          ['T ARM', 'G RELEASE'],
          ['T HOIST PWR', 'G CABLE CUT'],
        ],
      ],
    ],
    [
      0.15,
      [
        'heater-panel',
        'HEAT / VENT',
        [
          ['K TEMP', 'T AFT OUTLET'],
          ['T VENT', 'T DEFOG'],
        ],
      ],
      [
        'locator-panel',
        'ELT / VOICE REC',
        [
          ['T ELT ARM', 'A *REC'],
          ['B TEST', 'B ERASE'],
        ],
      ],
    ],
  ]) {
    pair(flat, along - height / 2, height, left, right);
    along -= height;
  }
  // The chart bin's lid fills the aft end.
  const bin = detailKit(flat, '412-chart-bin'),
    lid = along + long / 2 - 0.02;
  bin.add(roundedBox([0.3, lid, 0.02], 0.006, 1, 1), trim, [0, along - lid / 2 - 0.004, -0.006]);
  bin.finish();

  // Overhead console between the green roof windows: breakers aft, switches forward, reading with
  // the head tipped back.
  const overhead = group(cabin, '412-overhead', [0, 2.17, 1.83]);
  overhead.rotation.x = -Math.PI / 2;
  const od = detailKit(overhead, 'overhead');
  od.add(roundedBox([0.44, 0.85, 0.045], 0.014, 1), m.dark);
  const circuits = ['ENG', 'FUEL', 'HYD', 'LTS', 'ICS', 'COM', 'NAV', 'ADF', 'HTR', 'GEN', 'AP'];
  for (const [title, side, row, rows] of [
    ['DC BUS 1', 1, 0, breakers(['BUS', 'BUS', 'BUS', 'BUS'], 5, circuits)],
    ['DC BUS 2', -1, 0, breakers(['BUS', 'BUS', 'BUS', 'BUS'], 5, circuits)],
    ['AC BUS 1', 1, 1, breakers(['AC', 'AC'], 5, circuits)],
    ['AC BUS 2', -1, 1, breakers(['AC', 'AC'], 5, circuits)],
    [
      'ELECTRICAL',
      1,
      2,
      [
        ['T GEN 1', 'T GEN 2', 'T INV 1'],
        ['T BATT 1', 'T BATT 2', 'T INV 2'],
      ],
    ],
    [
      'LIGHTS',
      -1,
      2,
      [
        ['T POSN', 'T ANTI COLL', 'T STROBE'],
        ['K DOME', 'K CONSOLE', 'T LDG'],
      ],
    ],
    [
      'START',
      1,
      3,
      [
        ['T START 1', 'T IGN 1'],
        ['T PITOT 1', 'T EMERG LT'],
      ],
    ],
    [
      'WIPERS',
      -1,
      3,
      [
        ['T START 2', 'T IGN 2'],
        ['T PITOT 2', 'K WIPER'],
      ],
    ],
  ])
    switchPanel(overhead, `412-overhead-${title.toLowerCase().replaceAll(' ', '-')}`, {
      at: [side * 0.102, 0.318 - row * 0.188, -0.0245],
      size: [0.192, 0.18],
      title,
      rows,
      colour: black,
      detail: 0.36,
    });
  // Engine fuel switches, guarded, at the front of the overhead console (412EP flight manual):
  // ENG 1 and ENG 2 move together as the engine master.
  for (const side of [-1, 1]) {
    const pivot = group(overhead, `412-engine-fuel-${side}`, [side * 0.07, -0.375, -0.0245]);
    const kit = detailKit(pivot, pivot.name);
    switchGeometry(kit, { style: 'guarded', scale: 1.15, palette: parts });
    kit.finish();
    pivot.userData.aircraftControl = {
      action: 'engine',
      motion: stationMotion('engine', 'guarded'),
    };
  }
  placard(overhead, '412-engine-fuel-legend', [0, -0.375, -0.0235], 0.05, 0.02, {
    face: '#262b2d',
    ink: '#d3d5ca',
    detail: 0.5,
    lines: [
      ['ENG FUEL', 4, -4],
      ['2  -  1', 4, 4],
    ],
  });
  od.finish();

  for (const side of [-1, 1]) {
    const x = side * 0.55;
    // Crew seats with the eye 0.78 m above their reference points.
    crewSeat(d, 'bucket', {
      at: [x, 1.16, 2.02],
      floor: 0.455,
      width: 0.46,
      palette: { cushion, trim: cushion, shell, strap: belt, metal: m.metal },
    });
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
  const row = { floor: 0.38, segments: 2, fabric: cushion, metal: m.metal, belt };
  for (const x of [-0.85, -0.42, 0.42, 0.85])
    rowSeat(d, { at: [x, 1.08, 0.75], width: 0.42, ...row });
  for (const x of [-0.87, -0.435, 0, 0.435, 0.87])
    rowSeat(d, { at: [x, 1.08, -0.25], width: 0.42, ...row });
  for (const side of [-1, 1])
    for (const at of [-1.0, -1.48])
      rowSeat(d, {
        at: [side * 0.55, 1.08, at],
        rotation: [0, (side * Math.PI) / 2, 0],
        width: 0.42,
        ...row,
      });
  d.finish();
  return {
    nodes: ['cockpit'],
    bindings: [...bindings, ...ins.bindings],
    derived: ins.derived,
    sources,
  };
}
