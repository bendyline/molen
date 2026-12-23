/** 2020 SR22T G6, optional 12-inch Perspective+ and MD302; stock 78-inch three-blade.
 * Main wheel axle datum, +Z nose, +X pilot left. Composite shell and true window apertures.
 * POH 13772-007 three-view/cabin plan and 2020 factory cockpit photograph.
 */
import { cockpitBulkhead } from './cockpit-fit.mjs';
import {
  bar,
  contour,
  flapSelectorGeometry,
  lathe,
  leverGeometry,
  loftUp,
  partPalette,
  place,
  roundedBox,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { finishCockpit } from './cockpit-surfaces.mjs';
import { g1000Screens, g1000Sources } from './g1000-panel.mjs';
import { cabinLiner, gaPedal } from './ga-cabin.mjs';
import {
  armrestDepth,
  armrestRows,
  coaming,
  consoleBlock,
  glassSurround,
  graph,
  headliner,
  mapPocket,
  panelStations,
  roofStation,
  rotaryKnobs,
  smoothstep,
  sunVisor,
  surface,
  ventOutlet,
  wallPanel,
  whiskyCompass,
} from './ga-interior.mjs';
import { glassScreen } from './glass-screens.mjs';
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

export const cirrusFrame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.68,
  cy: 1.35,
  ry: 0.72,
  cabinZ: 0.45,
  cabinWidth: 1.25222,
  eye: [0.31, 1.82, 0.45],
  panelZ: 1.16,
  floor: 0.72,
});
export function buildCirrus(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('Cirrus-pearl', '#e7e8e4', { side: T.DoubleSide }),
    accent = mat('Cirrus-graphite', '#3e4c59', { side: T.DoubleSide }),
    metal = mat('Cirrus-alloy', '#a7b1b5', { metalness: 0.7 }),
    dark = mat('Cirrus-trim', '#242c30'),
    rubber = mat('Cirrus-tire', '#192023'),
    glass = mat('Cirrus-glazing', '#aecbd3', {
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'Cirrus-shell'),
    bindings = [],
    flaps = [],
    ailerons = [];
  // [z, half width, belly, crown, belt, shoulder, shoulder half width]. The cabin is an oval
  // bubble: full lower sides up to the belt (widest), side glass leaning in above it under a
  // round crown (G6/G7 front and 3/4 photos). The cowl and tail cone are rounded ovals.
  const stations = [
    // Long tapered cowl: round lip behind a long spinner, chin sweeping up to the lip and the
    // windscreen sill well aft of the nose (EC-ONS telephoto profile).
    // The lip is broad in plan: the two round inlets sit at its outer corners (front photo).
    [2.76, 0.46, 1.04, 1.42, 1.22, 1.35, 0.36],
    [2.45, 0.56, 0.82, 1.5, 1.17, 1.41, 0.46],
    [1.6, 0.62, 0.7, 1.57, 1.18, 1.45, 0.52],
    [1.3, 0.65, 0.65, 1.81, 1.3, 1.65, 0.62],
    [0.65, 0.68, 0.63, 2.05, 1.45, 1.94, 0.54],
    [-0.2, 0.68, 0.65, 2.04, 1.45, 1.93, 0.54],
    [-1, 0.63, 0.68, 1.92, 1.43, 1.76, 0.49],
    [-1.8, 0.43, 0.77, 1.75, 1.3, 1.58, 0.32],
    [-2.7, 0.2, 0.92, 1.62],
    [-3.6, 0.065, 1.04, 1.55],
    [-4.1, 0.04, 1.12, 1.35],
    [-4.38, 0.012, 1.22, 1.27],
  ];
  // Points: 0 crown, 1-3 roof arc, 4 shoulder, 5 belt, 6-9 lower side, 10 keel, then mirrored.
  const rings = stations.map(
    ([z, w, b, t, belt = b + (t - b) * 0.5, shoulder = b + (t - b) * 0.8, ws = w * 0.74]) => {
      const right = [
        ...[1, 2, 3].map((k) => [
          ws * Math.pow(Math.sin((k * Math.PI) / 8), 2 / 2.4),
          shoulder + (t - shoulder) * Math.pow(Math.cos((k * Math.PI) / 8), 2 / 2.4),
        ]),
        [ws, shoulder],
        [w, belt],
        [w * 0.99, b + (belt - b) * 0.5],
        [w * 0.94, b + (belt - b) * 0.12],
        [w * 0.76, b + (belt - b) * 0.015],
        [w * 0.4, b - 0.018],
      ];
      return {
        z,
        points: [[0, t], ...right, [0, b - 0.025], ...right.reverse().map(([x, y]) => [-x, y])],
      };
    },
  );
  const p = (i, j) => [...rings[i].points[j], rings[i].z];
  const roof = [16, 17, 18, 19, 0, 1, 2, 3];
  loft(d, rings, paint, {
    skip: (i, j) =>
      ([2, 3].includes(i) && roof.includes(j)) || ([3, 4, 5].includes(i) && [4, 15].includes(j)),
  });
  for (const i of [2, 3])
    for (const j of roof)
      quad(d, p(i, j), p(i + 1, j), p(i + 1, (j + 1) % 20), p(i, (j + 1) % 20), glass, [0, 1, 1]);
  const windscreen = [
      p(2, 16),
      p(3, 16),
      ...[...roof, 4].map((j) => p(4, j)),
      p(3, 4),
      ...[...roof.slice(1), 4].reverse().map((j) => p(2, j)),
    ],
    windows = [];
  outline(d, windscreen.slice(0, 13), 0.012, paint, false);
  // The foot of the windscreen beds in black sealant; painted, it showed over the hood.
  outline(d, [...windscreen.slice(12), windscreen[0]], 0.012, dark, false);
  // Skin half width at a station and height, so windows, doors and trim follow the curved side.
  const ringAt = (z) => {
    let i = rings.findIndex((r, n) => n < rings.length - 1 && z <= r.z && z >= rings[n + 1].z);
    if (i < 0) i = z > rings[0].z ? 0 : rings.length - 2;
    const a = rings[i].points,
      b = rings[i + 1].points,
      u = (z - rings[i].z) / (rings[i + 1].z - rings[i].z);
    return a.map((q, j) => [q[0] + (b[j][0] - q[0]) * u, q[1] + (b[j][1] - q[1]) * u]);
  };
  const halfWidth = (z, y) => {
    const q = ringAt(z);
    for (let j = 0; j < 10; j++)
      if (y <= q[j][1] && y >= q[j + 1][1])
        return q[j][0] + ((q[j + 1][0] - q[j][0]) * (y - q[j][1])) / (q[j + 1][1] - q[j][1] || 1);
    return q[5][0];
  };
  const crownAt = (z, x) => {
    const q = ringAt(z);
    for (let j = 0; j < 4; j++)
      if (x >= q[j][0] && x <= q[j + 1][0])
        return q[j][1] + ((q[j + 1][1] - q[j][1]) * (x - q[j][0])) / (q[j + 1][0] - q[j][0] || 1);
    return q[4][1];
  };
  for (const side of [-1, 1]) {
    const j = side > 0 ? 4 : 15,
      point = (z, y) => [side * halfWidth(z, y), y, z];
    for (const [start, end, coords] of [
      [
        3,
        5,
        [
          [1.22, 1.57],
          [0.69, 1.9],
          [0.58, 1.92],
          [0.02, 1.91],
          [-0.08, 1.84],
          [-0.08, 1.53],
          [0.03, 1.49],
          [1.04, 1.51],
        ],
      ],
      [
        5,
        6,
        [
          [-0.29, 1.85],
          [-0.46, 1.83],
          [-0.74, 1.76],
          [-0.94, 1.68],
          [-0.94, 1.6],
          [-0.84, 1.55],
          [-0.38, 1.52],
          [-0.28, 1.58],
        ],
      ],
    ]) {
      const edge = [];
      for (let i = start; i <= end; i++) edge.push(p(i, j));
      for (let i = end; i >= start; i--) edge.push(p(i, j + 1));
      const hole = coords.map((q) => point(...q));
      sheet(d, edge, paint, [side, 0, 0], [hole]);
      sheet(d, hole, glass, [side, 0, 0]);
      outline(d, hole, 0.007, dark);
      windows.push({ side, loop: hole });
    }
    // Seams are subdivided in side view and lifted off the skin so they follow the curved side.
    const trace = (points) =>
      points.flatMap((a, n) => {
        const b = points[(n + 1) % points.length];
        return [0, 0.25, 0.5, 0.75].map((t) => {
          const z = a[0] + (b[0] - a[0]) * t,
            y = a[1] + (b[1] - a[1]) * t;
          return [side * (halfWidth(z, y) + 0.003), y, z];
        });
      });
    // Doors, service hatches and cowling fasteners; no fictitious metal skin rivet grid.
    outline(
      d,
      trace([
        [0.61, 1.985],
        [-0.16, 1.97],
        [-0.27, 1.12],
        [-0.15, 1.05],
        [0.88, 1.05],
        [1.04, 1.12],
        [1.27, 1.56],
        // Up the post between the windscreen and the door's glass.
        [1.26, 1.62],
        [0.66, 1.918],
      ]),
      0.0023,
      metal,
    );
    d.box([0.018, 0.03, 0.12], point(-0.05, 1.16), metal);
    for (const z of [0.55, 0.29])
      d.box([0.035, 0.015, 0.055], [side * (halfWidth(z, 1.99) + 0.004), 1.99, z], metal);
    if (side > 0) {
      const bag = trace(
        [
          [-1.52, 1.4],
          [-1.52, 0.94],
          [-1.62, 0.91],
          [-1.98, 0.94],
          [-2.03, 1.35],
          [-1.93, 1.42],
        ].map(([z, y]) => [z + 0.5, y]),
      );
      outline(d, bag, 0.002, metal);
      d.box([0.02, 0.022, 0.08], point(-1.18, 1.35), dark);
    }
    for (let i = 0; i < stations.length - 2; i++) {
      const a = stations[i],
        b = stations[i + 1],
        ya = a[2] + Math.min(0.27, (a[3] - a[2]) * 0.45),
        yb = b[2] + Math.min(0.27, (b[3] - b[2]) * 0.45),
        ta = ya + Math.min(0.045, (a[3] - a[2]) * 0.1),
        tb = yb + Math.min(0.045, (b[3] - b[2]) * 0.1);
      quad(
        d,
        [side * (halfWidth(a[0], ya) + 0.002), ya, a[0]],
        [side * (halfWidth(b[0], yb) + 0.002), yb, b[0]],
        [side * (halfWidth(b[0], tb) + 0.002), tb, b[0]],
        [side * (halfWidth(a[0], ta) + 0.002), ta, a[0]],
        accent,
        [side, 0, 0],
      );
    }
    for (const i of [1, 2])
      outline(
        d,
        rings[i].points.map((q) => [...q, rings[i].z]),
        0.0015,
        metal,
      );
    for (let z = 2; z < 2.8; z += 0.12)
      d.add(new T.OctahedronGeometry(0.003), metal, [side * halfWidth(z, 1.14), 1.14, z]);
    // Round induction inlets either side of the spinner, with a rolled lip.
    d.ring(0.088, 0.022, [side * 0.29, 1.215, 2.775], paint);
    d.add(new T.CircleGeometry(0.085, 20), dark, [side * 0.29, 1.215, 2.768]);
    d.rod([side * 0.3, 0.7, 1.76], [side * 0.34, 0.57, 1.62], 0.024, metal);
    d.box([0.16, 0.012, 0.29], [side * 0.35, 0.69, 1.55], accent);
    // The G6 retains the characteristic outboard cuff in its discontinuous leading edge.
    const y = (x) => 0.72 + x * 0.052,
      le = (x) => (x < 3.3 ? 0.87 - x * 0.018 : 0.9 - (x - 3.3) * 0.05),
      te = (x) => -0.65 + x * 0.097,
      hinge = (x) => te(x) + 0.24 * (le(x) - te(x));
    wing(
      d,
      [
        [side * 0.63, y(0.63), le(0.63), hinge(0.63), 0.1],
        [side * 3.28, y(3.28), le(3.28), hinge(3.28), 0.075],
        [side * 3.3, y(3.3), le(3.3), hinge(3.3), 0.075],
        [side * 5.49, y(5.49), le(5.49), hinge(5.49), 0.046],
        [side * 5.72, y(5.72), le(5.72) - 0.025, te(5.72), 0.033],
        [side * 5.83692, y(5.83692), le(5.83692) - 0.25, te(5.83692) + 0.025, 0.009],
      ],
      paint,
    );
    for (const [kind, a, b] of [
      ['flap', 0.64, 3.58],
      ['aileron', 3.61, 5.06],
    ]) {
      const g = group(root, `Cirrus-${kind}-${side}`, [side * a, y(a), hinge(a)]),
        dd = detailKit(g, g.name);
      wing(
        dd,
        [
          [0, 0, 0, te(a) - hinge(a), 0.018],
          [side * (b - a), y(b) - y(a), hinge(b) - hinge(a), te(b) - hinge(a), 0.012],
        ],
        paint,
      );
      for (let x = a + 0.2; x < b; x += 0.28)
        dd.rod(
          [side * (x - a), y(x) - y(a) + 0.012, hinge(x) - hinge(a) - 0.025],
          [side * (x - a), y(x) - y(a) + 0.007, te(x) - hinge(a) + 0.02],
          0.0013,
          metal,
        );
      dd.finish();
      (kind === 'flap' ? flaps : ailerons).push({
        node: g.name,
        axis: 'x',
        multiplier: kind === 'flap' ? (-35.5 * Math.PI) / 180 : -side * 0.28,
      });
    }
    wing(
      d,
      [
        [side * 5.07, y(5.07), hinge(5.07), te(5.07), 0.015],
        [side * 5.49, y(5.49), hinge(5.49), te(5.49), 0.012],
      ],
      paint,
    );
    // Flap hinge brackets: each arm runs on up its own line into the wing, 0.1 m ahead of the
    // hinge (they began 4 cm under the trailing edge, joined to nothing).
    for (const x of [1.01, 2.15, 3.31]) {
      const rise = (0.1 * 0.1) / (hinge(x) - te(x) - 0.05);
      d.rod(
        [side * x, y(x) - 0.04 + rise, hinge(x) + 0.1],
        [side * x, y(x) - 0.14, te(x) + 0.05],
        0.01,
        metal,
      );
    }
    // The wing's upper skin at chord fraction u (leading edge to flap hinge): its ridges lie at
    // 25 % and 75 %.
    const skinTop = (x, u) => {
      const h = 0.1 - ((x - 0.52) * 0.025) / (3.28 - 0.52);
      return (
        y(x) +
        (u < 0.25
          ? (h * u) / 0.25
          : u < 0.75
            ? h * (1 - (u - 0.25) * 0.96)
            : (h * 0.52 * (1 - u)) / 0.25)
      );
    };
    // Fuel filler cap let into the upper skin (it stood 1 cm over it).
    d.add(new T.CylinderGeometry(0.045, 0.045, 0.008, 16), metal, [
      side * 2.65,
      skinTop(2.65, (le(2.65) - 0.28) / (le(2.65) - hinge(2.65))) + 0.003,
      0.28,
    ]);
    // Wing walk laid on the upper skin's two aft facets, from 63 % of the chord to just short of
    // the flap hinge (it was a flat plank that hung up to 5 cm over the falling skin and on over
    // the flap).
    const walk = (x, u) => [side * x, skinTop(x, u) + 0.005, le(x) - u * (le(x) - hinge(x))];
    for (const [u0, u1] of [
      [0.63, 0.75],
      [0.75, 0.96],
    ])
      quad(d, walk(0.69, u0), walk(0.91, u0), walk(0.91, u1), walk(0.69, u1), dark, [0, 1, 0]);
    const lamp = [side * 5.67, y(5.67), le(5.67) - 0.01];
    d.box([0.17, 0.04, 0.02], lamp, dark);
    for (const dx of [-0.05, 0, 0.05])
      d.add(new T.CircleGeometry(0.016, 12), d.ivory, [lamp[0] + dx, lamp[1], lamp[2] + 0.014]);
    ellipsoid(
      d,
      [side * 5.81, y(5.81), 0.32],
      [0.023, 0.024, 0.065],
      side > 0 ? d.red : d.green,
      10,
    );
    for (const x of [4.3, 4.8, 5.3])
      d.rod([side * x, y(x), te(x)], [side * x, y(x), te(x) - 0.13], 0.002, dark);
    const ty = 1.31,
      tl = (x) => -3.23 - x * 0.11,
      tt = (x) => -4.04 + x * 0.05;
    wing(
      d,
      [
        [0, ty, tl(0), -3.77, 0.055],
        [side * 1.82, ty, tl(1.82), -3.77, 0.025],
        [side * 1.965, ty, tl(1.965) - 0.08, tt(1.965) + 0.025, 0.007],
      ],
      paint,
    );
    const eg = group(root, `Cirrus-elevator-${side}`, [0, ty, -3.78]),
      ed = detailKit(eg, eg.name);
    wing(
      ed,
      [
        [side * 0.1, 0, 0, tt(0.1) + 3.78, 0.012],
        [side * 1.82, 0, 0, tt(1.82) + 3.78, 0.007],
      ],
      paint,
    );
    ed.finish();
    bindings.push({
      node: eg.name,
      source: 'elevator',
      property: 'rotation',
      axis: 'x',
      scale: 0.35,
    });
    d.rod([side * 0.56, 0.74, -0.67], [side * 0.8, 0.38, -0.86], 0.017, metal);
    d.box([0.25, 0.025, 0.13], [side * 0.87, 0.38, -0.86], accent);
  }
  // Swept fin with a broad curved dorsal fairing, separate tapered rudder.
  const fin = [
    [-1.7, 1.77],
    [-2.7, 1.62],
    [-3.2, 1.63],
    [-3.52, 1.75],
    [-3.75, 2.04],
    [-4.05, 2.59],
    [-4.19, 2.71272],
    [-4.52, 2.71272],
    [-4.04, 1.22],
  ];
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map(([z, y]) => [side * 0.031, y, z]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-0.031, a[1], a[0]],
      [-0.031, b[1], b[0]],
      [0.031, b[1], b[0]],
      [0.031, a[1], a[0]],
      paint,
      [0, 1, 0],
    );
  }
  const rg = group(root, 'Cirrus-rudder', [0, 1.22, -4.04]),
    rd = detailKit(rg, rg.name);
  for (const side of [-1, 1])
    sheet(
      rd,
      [
        [side * 0.032, 0, 0],
        [side * 0.032, 1.49272, -0.48],
        [side * 0.032, 1.49272, -0.6448],
        [side * 0.032, 0.12, -0.36],
        [side * 0.032, 0, -0.22],
      ],
      accent,
      [side, 0, 0],
    );
  rd.finish();
  bindings.push({
    node: rg.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.35,
  });
  // CAPS cover, GPS, communication antenna, static ports and pitot; all original geometry.
  outline(
    d,
    [
      ...[-0.2, -0.1, 0, 0.1, 0.2].map((x) => [x, crownAt(-1.42, Math.abs(x)) + 0.004, -1.42]),
      ...[0.18, 0.09, 0, -0.09, -0.18].map((x) => [x, crownAt(-1.72, Math.abs(x)) + 0.004, -1.72]),
    ],
    0.0025,
    metal,
  );
  beveledBox(d, [0.13, 0.03, 0.19], [0, 2.06, -0.04], paint, 0.01);
  d.rod([0, 1.83, -1.45], [0, 2.03, -1.58], 0.007, paint);
  d.rod([1.56, 0.76, 0.6], [1.56, 0.43, 0.6], 0.009, metal);
  d.rod([1.56, 0.43, 0.6], [1.56, 0.43, 0.8], 0.009, metal);
  const engine = group(root, 'engine-1', [0, 1.2, 2.8]),
    prop = group(engine, 'Cirrus-propeller'),
    pd = detailKit(prop, prop.name);
  pd.add(new T.ConeGeometry(0.165, 0.44, 24).rotateX(Math.PI / 2), metal, [0, 0, 0.22]);
  for (let i = 0; i < 3; i++) {
    const g = group(prop, `Cirrus-prop-blade-${i}`);
    g.rotation.z = Math.PI / 2 + (i * 2 * Math.PI) / 3;
    const dd = detailKit(g, g.name),
      pts = [
        [0.13, -0.04, 0],
        [0.36, -0.08, 0.012],
        [0.74, -0.064, 0],
        [0.96, -0.018, -0.024],
        [0.9906, 0.025, -0.026],
        [0.92, 0.055, -0.014],
        [0.61, 0.09, 0.004],
        [0.15, 0.045, 0],
      ];
    sheet(dd, pts, dark, [0, 0, 1]);
    sheet(
      dd,
      pts.map((q) => [q[0], q[1], q[2] - 0.012]),
      dark,
      [0, 0, -1],
    );
    dd.box([0.04, 0.045, 0.016], [0.958, 0.018, -0.023], paint);
    dd.finish();
  }
  pd.finish();
  // Fixed spring struts and tapered wheel fairings leave the tires visible below.
  for (const [n, x, z, r] of [
    [0, 0, 2.12, 0.17],
    [1, 1.38684, 0, 0.19],
    [2, -1.38684, 0, 0.19],
  ]) {
    d.add(new T.CylinderGeometry(r, r, 0.115, 24).rotateZ(Math.PI / 2), rubber, [x, r, z]);
    for (const side of [-1, 1])
      d.add(new T.CircleGeometry(r * 0.53, 16).rotateY((side * Math.PI) / 2), metal, [
        x + side * 0.059,
        r,
        z,
      ]);
    const fair = [
      [z + 0.34, 0.018, r * 0.9, r * 1.15],
      [z + 0.26, 0.1, r * 0.62, r * 1.72],
      [z + 0.12, 0.145, r * 0.4, r * 2.22],
      [z - 0.1, 0.15, r * 0.4, r * 2.22],
      [z - 0.33, 0.085, r * 0.65, r * 1.55],
      [z - 0.53, 0.012, r * 0.9, r * 1.1],
    ].map(([zz, w, b, t]) => ({
      z: zz,
      points: Array.from({ length: 12 }, (_, i) => [
        x + w * Math.cos((i * Math.PI) / 6),
        (b + t) / 2 + ((t - b) / 2) * Math.sin((i * Math.PI) / 6),
      ]),
    }));
    loft(d, fair, paint);
    if (n) {
      sheet(
        d,
        [
          [Math.sign(x) * 0.64, 0.74, -0.03],
          [Math.sign(x) * 0.75, 0.74, -0.18],
          [x, 0.27, -0.14],
          [x, 0.27, 0.02],
        ],
        paint,
        [0, 0, 1],
      );
      sheet(
        d,
        [
          [Math.sign(x) * 0.64, 0.74, -0.065],
          [Math.sign(x) * 0.75, 0.74, -0.215],
          [x, 0.27, -0.175],
          [x, 0.27, -0.015],
        ],
        paint,
        [0, 0, -1],
      );
    } else {
      d.rod([0, 0.77, 1.57], [0, 0.32, 2.15], 0.032, metal);
      for (const side of [-1, 1])
        d.rod([side * 0.065, 0.34, 2.15], [side * 0.065, 0.17, 2.12], 0.017, metal);
    }
    outline(
      d,
      [
        [x - 0.14, r * 0.8, z + 0.17],
        [x - 0.15, r * 0.8, z - 0.12],
        [x - 0.025, r * 0.9, z - 0.53],
      ],
      0.002,
      metal,
      false,
    );
  }
  d.finish();
  const { stations: controlStations, ...interior } = cockpit(root, {
    paint,
    accent,
    metal,
    dark,
    halfWidth,
    crownAt,
    rings,
    windows,
    windscreen,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...cirrusFrame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: [0, 1.2, 2.8] }],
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

function cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Cirrus-cabin'),
    inst = instrumentGeometry(cabin, 'CirrusStandby'),
    { bindings, derived, ink, black, red } = inst;
  // Cirrus's own photograph of the Perspective cockpit: one black leather bolster from door to
  // door under the displays, brushed side pods, a deep stitched hood, and the keypads on a
  // centre stack that runs back between the seats.
  const pod = mat('Cirrus-panel', '#8f9293'),
    hide = mat('Cirrus-bolster', '#33373a', { roughness: 0.75 }),
    stack = mat('Cirrus-console', '#3a3e41', { roughness: 0.7 }),
    stitch = mat('Cirrus-stitching', '#9a9b98', { roughness: 0.9 }),
    bronze = mat('Cirrus-vent-rings', '#9a8a74', { metalness: 0.6, roughness: 0.35 }),
    leather = mat('Cirrus-upholstery', '#b8a48a'),
    piping = mat('Cirrus-seat-inserts', '#4a4540', { metalness: 0, roughness: 0.9 }),
    sidewall = mat('Cirrus-sidewall', '#c8c4ba'),
    band = mat('Cirrus-door-leather', '#a8967c'),
    ceiling = mat('Cirrus-headliner', '#d4d1c8'),
    carpet = mat('Cirrus-carpet', '#55524d', { roughness: 1 }),
    belt = mat('Cirrus-belts', '#3b3d3e');
  root.userData.cabinLining = {
    frame: '#c8c4ba',
    ceiling: '#d4d1c8',
    wall: '#c8c4ba',
    floor: '#55524d',
  };
  // Places read off that photograph: its 12-inch displays are 201 pixels wide, and the centre
  // stack stands on the aircraft's centreline.
  const k = 0.24384 / 201,
    z = 1.16,
    spot = (u, v) => [(481 - u) * k, 1.54 - (v - 149) * k],
    photo = (u, v, at = z) => [...spot(u, v), at],
    fit = ([x, y, zz], margin = 0.01) => {
      const limit = m.halfWidth(zz, y) - margin;
      return [Math.abs(x) > limit ? Math.sign(x) * limit : x, y, zz];
    };
  // The panel under the hood, symmetrical about the displays' middle.
  const middle = spot(427, 0)[0],
    half = [
      [74, 250],
      [72, 185],
      [80, 130],
      [102, 92],
      [150, 66],
      [250, 50],
    ].map(([u, v]) => spot(u, v)),
    arch = [...half, spot(427, 43), ...half.toReversed().map(([x, y]) => [2 * middle - x, y])];
  sheet(
    d,
    arch.map(([x, y]) => [x, y, z]),
    pod,
    [0, 0, -1],
  );
  // Black surround of the displays between the pods.
  const inner = [
    [150, 252],
    [150, 68],
    [250, 52],
    [427, 45],
    [604, 52],
    [704, 68],
    [704, 252],
  ].map(([u, v]) => photo(u, v, z - 0.003));
  sheet(d, inner, black, [0, 0, -1]);
  const overhang = (_, y) => 0.03 + 0.045 * smoothstep(1.5, 1.64, y);
  coaming(d, {
    outline: arch,
    z,
    overhang,
    thickness: 0.04,
    fit,
    material: hide,
    middle: [middle, 1.5],
    // The deck falls away to the foot of the windscreen, far ahead on the cowl.
    sill: (x, y) => {
      const reach = Math.sign(x) * Math.min(Math.abs(x), 0.5);
      return [reach, Math.min(y, m.crownAt(1.575, Math.abs(reach)) - 0.006), 1.575];
    },
  });
  // The stitch line round the hood's face.
  outline(
    d,
    arch
      .slice(2, -2)
      .map(([x, y]) => [middle + (x - middle) * 1.062, y + 0.021 * smoothstep(1.5, 1.6, y), 0])
      .map(([x, y]) => [x, y, z - overhang(x, y) - 0.0165]),
    0.0009,
    stitch,
    false,
  );
  const centers = [277.5, 558.5].map((u) => [spot(u, 0)[0], 1.54]);
  g1000Screens(cabin, 'Cirrus', {
    pfd: centers[0],
    mfd: centers[1],
    z: z - 0.004,
    unit: 'perspective',
  });
  const sources = g1000Sources(derived, 2500);
  Object.assign(sources, { flapPosition: { component: 'aircraftState', path: ['flapPosition'] } });
  // Display backup button between the units.
  d.add(
    new T.CylinderGeometry(0.0062, 0.0068, 0.007, 14).rotateX(-Math.PI / 2),
    red,
    photo(418, 68, z - 0.008),
  );
  // Pods: fresh-air outlets, placards, the ignition key (a control station) and cabin air knobs.
  for (const u of [118, 730])
    ventOutlet(d, {
      at: photo(u, 122, z - 0.002),
      radius: 0.022,
      ring: bronze,
      ball: black,
      vane: m.dark,
    });
  for (const [text, u, v, h] of [
    ['EMERGENCY EXIT: HAMMER IN ARMREST', 111, 84, 0.0026],
    ['NORMAL CATEGORY AIRPLANE', 111, 152, 0.0032],
    ['NO AEROBATIC MANEUVERS', 111, 158, 0.0032],
    ['INCLUDING SPINS', 111, 164, 0.0032],
    ['VO 140 KIAS', 111, 174, 0.0032],
    ['IGNITION', 111, 186, 0.0038],
    ['FASTEN SEATBELTS', 735, 152, 0.0032],
    ['NO SMOKING', 735, 158, 0.0032],
  ])
    d.text(text, photo(u, v, z - 0.001), h, Math.PI, black);
  d.add(place(roundedBox([0.062, 0.094, 0.006], 0.004, 1, 2), photo(735, 209, z - 0.002)), black);
  rotaryKnobs(d, [spot(735, 190), spot(735, 228)], z - 0.005, {
    knob: m.dark,
    ink,
    radius: 0.0145,
    height: 0.016,
  });
  for (const [from, colour] of [
    [0.35, inst.amber],
    [1.7, mat('Cirrus-cold-arc', '#3d8fc0')],
  ])
    d.add(
      new T.RingGeometry(0.0175, 0.02, 10, 1, from, 1.1).rotateY(Math.PI),
      colour === inst.amber ? red : colour,
      photo(735, 228, z - 0.0056),
    );

  // One leather bolster from door to door: level under the displays, rising outside the hood's
  // feet to the window sills and reaching aft round the side yokes.
  const outside = (x) => smoothstep(0.425, 0.475, Math.abs(x - middle)),
    rise = (x) => 1.4135 + 0.078 * outside(x),
    front = (x) => 1.102 - 0.085 * smoothstep(0.38, 0.62, Math.abs(x)),
    foot = 1.252;
  surface(
    d,
    [
      0.66, 0.62, 0.57, 0.53, 0.5, 0.45, 0.38, 0.28, 0.12, -0.04, -0.2, -0.32, -0.38, -0.42, -0.5,
      -0.57, -0.62, -0.66,
    ].map((x) => {
      const y = rise(x),
        zf = front(x);
      return [
        [y, 1.5],
        [y, zf + 0.05],
        [y - 0.009, zf + 0.018],
        [y - 0.034, zf + 0.002],
        [(y + foot) / 2, zf - 0.004],
        [foot + 0.034, zf + 0.004],
        [foot + 0.01, zf + 0.022],
        [foot, zf + 0.05],
        [foot + 0.008, 1.36],
      ].map(([yy, zz]) => fit([x, yy, zz], 0.006));
    }),
    hide,
    { toward: (_, y, zz) => [0, y - 1.33, zz > 1.3 ? 0 : -0.3], crease: 60 },
  );
  // Switch row on the ledge under the pilot's display, three dimmers at its inboard end.
  d.add(
    place(roundedBox([0.244, 0.021, 0.02], 0.004, 1, 2), photo(251, 257, front(0.28) + 0.004)),
    black,
  );
  const keys = ['BAT1', 'BAT2', 'ALT1', 'ALT2', 'AVN', 'PUMP', 'NAV', 'STRB', 'LAND', 'PITOT'];
  keys.forEach((text, i) => {
    const [x, y] = spot(163 + i * 14.4, 258);
    d.add(
      place(roundedBox([0.0125, 0.0095, 0.006], 0.0015, 1, 1), [
        x,
        y - 0.0015,
        front(0.28) - 0.008,
      ]),
      stack,
    );
    d.text(text, [x, y + 0.0062, front(0.28) - 0.0066], 0.0028, Math.PI, ink);
  });
  rotaryKnobs(
    d,
    [316, 329, 342].map((u) => spot(u, 256)),
    front(0.28) - 0.006,
    { knob: m.dark, ink, radius: 0.0062, height: 0.011 },
  );
  // MD302 standby suite in its plate, and the two large outlets either side of the stack.
  const suite = spot(241, 326),
    face = (x) => front(x) - 0.004;
  d.add(
    place(roundedBox([0.172, 0.088, 0.008], 0.006, 1, 2), [...suite, face(0.29) - 0.001]),
    black,
  );
  glassScreen(cabin, 'Cirrus-MD302', {
    at: [suite[0], suite[1], face(0.29) - 0.006],
    size: [0.128, 0.043],
    page: 'standby',
    style: 'garmin',
    bezel: { width: [0.01, 0.0195], depth: 0.01, colour: '#17191b' },
  });
  rotaryKnobs(d, [[suite[0] + 0.005, suite[1] - 0.031]], face(0.29) - 0.014, {
    knob: m.dark,
    ink,
    radius: 0.0062,
    height: 0.01,
  });
  for (const u of [375, 587])
    ventOutlet(d, {
      at: photo(u, 324, face(0.1) - 0.002),
      radius: 0.029,
      ring: bronze,
      ball: black,
      vane: m.dark,
    });

  // Centre stack and console: flight management keypad, autopilot and audio units, the maker's
  // plate, then the engine controls, flap switch and fuel selector on the slope to the armrest.
  const stackZ = 1.084,
    top = graph([
      [0.26, 1.048],
      [0.62, 1.062],
      [1.0, 1.1],
      [1.05, 1.122],
    ]);
  consoleBlock(d, {
    width: 0.178,
    bevel: 0.007,
    profile: [
      [1.4, 1.415],
      [stackZ, 1.415],
      [stackZ, 1.172],
      [1.05, 1.122],
      [1.0, 1.1],
      [0.62, 1.062],
      [0.26, 1.048],
      [0.25, 0.725],
      [1.4, 0.725],
    ],
    material: stack,
  });
  const unit = (name, v, [w, h], buttons, knobs) =>
    glassScreen(cabin, `Cirrus-${name}`, {
      at: photo(481, v, stackZ - 0.001),
      size: [0, 0],
      bezel: {
        around: { left: w / 2, right: w / 2, top: h / 2, bottom: h / 2 },
        depth: 0.008,
        colour: '#1d2022',
        keyColour: '#4b5256',
        buttons,
        knobs,
      },
    });
  const grid = (cols, rows, [x0, y0], [dx, dy], [w, h]) =>
    Array.from({ length: cols * rows }, (_, i) => [
      x0 + (i % cols) * dx,
      y0 - Math.floor(i / cols) * dy,
      w,
      h,
    ]);
  unit(
    'keypad',
    304,
    [0.166, 0.112],
    [
      ...grid(3, 2, [-0.044, 0.041], [0.0135, 0.0105], [0.0105, 0.006]),
      ...grid(3, 2, [0.018, 0.041], [0.0135, 0.0105], [0.0105, 0.006]),
      ...grid(7, 4, [-0.04, 0.008], [0.0113, 0.0128], [0.0088, 0.0088]),
      ...grid(3, 4, [0.046, 0.008], [0.0118, 0.0128], [0.0096, 0.0096]),
    ],
    [
      [-0.064, 0.036, 0.0085],
      [-0.064, 0.002, 0.0085],
      [-0.064, -0.03, 0.0085],
      [0.001, 0.036, 0.0095],
      [0.066, 0.036, 0.0085],
    ],
  );
  unit(
    'autopilot',
    370,
    [0.166, 0.044],
    [
      ...grid(5, 2, [-0.066, 0.008], [0.0165, 0.017], [0.0125, 0.0075]),
      ...grid(4, 2, [0.026, 0.008], [0.0135, 0.017], [0.0105, 0.0075]),
    ],
    [],
  );
  unit(
    'audio',
    402,
    [0.166, 0.029],
    grid(9, 2, [-0.05, 0.0055], [0.0125, 0.011], [0.0098, 0.0062]),
    [
      [-0.07, 0, 0.006],
      [0.07, 0, 0.0075],
    ],
  );
  // The blue LEVEL key and the autopilot's pitch wheel.
  d.add(
    place(roundedBox([0.012, 0.008, 0.004], 0.0015, 1, 1), [
      0.0005 + 0.0165 / 2,
      spot(0, 363)[1],
      stackZ - 0.012,
    ]),
    mat('Cirrus-level-button', '#398dba'),
  );
  d.add(
    place(
      new T.CylinderGeometry(0.012, 0.012, 0.006, 16),
      [-0.016, spot(0, 370)[1], stackZ - 0.006],
      [0, 0, Math.PI / 2],
    ),
    black,
  );
  const plate = photo(481, 431, stackZ - 0.002);
  d.add(place(roundedBox([0.17, 0.033, 0.005], 0.002, 1, 1), plate), pod);
  d.text('CIRRUS', [0, plate[1] + 0.004, plate[2] - 0.0032], 0.0135, Math.PI, black);
  d.text('AIRCRAFT', [0, plate[1] - 0.0085, plate[2] - 0.0032], 0.0062, Math.PI, black);

  // Console top, a face lying on the slope: local +Y runs forward, -Z up at the pilot.
  const consoleFace = group(cabin, 'Cirrus-inclined-console', [0, top(0.84) + 0.0015, 0.84]),
    consoleDetail = detailKit(consoleFace, consoleFace.name);
  consoleFace.rotation.x = Math.PI / 2 - 0.1;
  // Flap selector: an airfoil-knob lever in a slotted gate (UP, 50%, 100%).
  const flapX = -0.058,
    flap = group(consoleFace, 'Cirrus-flap-selector', [flapX, 0.095, -0.004]),
    fd = detailKit(flap, flap.name);
  flapSelectorGeometry(fd, { style: 'airfoil', scale: 1.1 });
  fd.finish();
  consoleDetail.add(place(roundedBox([0.05, 0.12, 0.002], 0.003), [-0.052, 0.062, 0]), black);
  consoleDetail.add(place(roundedBox([0.012, 0.09, 0.002], 0.002), [flapX, 0.06, -0.0012]), m.dark);
  bindings.push({
    node: flap.name,
    source: 'flapPosition',
    property: 'position',
    axis: 'y',
    scale: -0.07,
  });
  // Live flap annunciators are based on measured travel, with a dark interval between detents.
  for (const [i, label, target] of [
    [0, 'UP', 0],
    [1, '50', 0.5],
    [2, '100', 1],
  ]) {
    const delta = `flap${i}Delta`,
      abs = `flap${i}Absolute`,
      on = `flap${i}On`;
    derived[delta] = { op: 'subtract', args: ['flapPosition', target] };
    derived[abs] = { op: 'abs', args: [delta] };
    derived[on] = { op: 'less', args: [abs, 0.012] };
    const pos = [-0.034, 0.095 - i * 0.035, -0.0025],
      lamp = group(consoleFace, `Cirrus-flap-lamp-${i}`, pos),
      ld = detailKit(lamp, lamp.name);
    ld.add(new T.CircleGeometry(0.0045, 12).rotateY(Math.PI), i ? inst.amber : d.green);
    ld.finish();
    bindings.push({ node: lamp.name, source: on, property: 'visible', scale: 1, missing: 'hide' });
    consoleDetail.text(label, [pos[0], pos[1] - 0.012, -0.0025], 0.006, Math.PI, ink);
  }
  consoleDetail.text('FLAPS', [-0.052, 0.114, -0.0025], 0.0055, Math.PI, ink);
  for (const [text, x, y] of [
    ['POWER', 0.028, -0.04],
    ['MIXTURE', -0.036, -0.04],
    ['LEFT', 0.05, -0.26],
    ['RIGHT', -0.05, -0.26],
  ])
    consoleDetail.text(text, [x, y, -0.0005], 0.0055, Math.PI, ink);
  consoleDetail.finish();
  for (const [x, label] of [
    [0.028, 'power'],
    [-0.036, 'mixture'],
  ]) {
    const at = [x, top(0.72) + 0.001, 0.72];
    d.add(place(roundedBox([0.014, 0.11, 0.003], 0.003), at, [Math.PI / 2 - 0.1, 0, 0]), black);
    // Single power lever with the broad Cirrus grip; the red mixture lever beside it.
    const g = group(cabin, `Cirrus-${label}`, [x, at[1] - 0.03, 0.72]),
      ld = detailKit(g, g.name);
    if (label === 'power') {
      leverGeometry(ld, { style: 'throttle-t', height: 0.1, rake: 0.02, scale: 1.2 });
      ld.add(place(roundedBox([0.062, 0.006, 0.026], 0.003), [0, 0.133, 0.02]), m.metal);
    } else leverGeometry(ld, { style: 'mixture', height: 0.095, rake: 0.02, scale: 0.9 });
    ld.finish();
    if (label === 'power')
      bindings.push({
        node: g.name,
        source: 'power',
        property: 'rotation',
        axis: 'x',
        offset: -0.35,
        scale: 0.7,
      });
  }
  // Fuel selector, then the leather armrest over the storage box between the seats.
  d.add(new T.CylinderGeometry(0.036, 0.038, 0.006, 24), black, [0, top(0.53) + 0.002, 0.53]);
  d.add(place(roundedBox([0.016, 0.018, 0.072], 0.006, 1, 2), [0, top(0.53) + 0.013, 0.535]), red);
  d.add(place(roundedBox([0.15, 0.05, 0.38], 0.018, 2, 3), [0, 1.068, 0.06]), leather);
  beveledBox(d, [0.14, 0.32, 0.37], [0, 0.885, 0.06], stack, 0.012);

  for (const side of [-1, 1]) {
    // Cirrus side yoke: a short leather handle out of the bolster that slides for pitch and
    // turns about its shaft for roll, leaning inboard to a switch head.
    const root = [side * 0.478, 1.337, front(0.478)],
      g = group(cabin, `Cirrus-side-yoke-${side}`, [root[0], root[1], root[2] - 0.085]),
      yd = detailKit(g, g.name),
      Y = partPalette(),
      lean = [0, 0, side * 0.76],
      grip = (y, rx, rz) => ({ y, points: contour(0, 0, rx, rz, 16, 2.6) });
    yd.add(bar([0, 0, 0.12], [0, 0, 0.004], 0.0145, 14), m.metal);
    yd.add(
      place(
        loftUp([
          grip(-0.088, 0.013, 0.015),
          grip(-0.08, 0.019, 0.022),
          grip(-0.03, 0.02, 0.024),
          grip(0.03, 0.021, 0.024),
          grip(0.066, 0.023, 0.026),
          grip(0.08, 0.022, 0.024),
          grip(0.086, 0.017, 0.018),
        ]),
        [0, 0, 0],
        lean,
      ),
      hide,
    );
    for (const s of [-1, 1])
      yd.add(
        place(
          bar([s * 0.0185, -0.076, -0.0145], [s * 0.0215, 0.07, -0.0165], 0.0008, 3),
          [0, 0, 0],
          lean,
        ),
        stitch,
      );
    const head = (geometry, at) => place(place(geometry, at), [0, 0, 0], lean);
    yd.add(head(roundedBox([0.026, 0.004, 0.026], 0.004, 1, 2), [0, 0.087, 0]), Y.black);
    yd.add(head(new T.CylinderGeometry(0.0058, 0.0062, 0.006, 12), [-0.004, 0.091, -0.006]), red);
    yd.add(head(new T.CylinderGeometry(0.0045, 0.0055, 0.009, 10), [0.006, 0.092, 0.006]), Y.grip);
    yd.finish();
    d.add(
      place(
        lathe(
          [
            [0.0155, -0.004],
            [0.036, -0.004],
            [0.034, 0.006],
            [0.025, 0.014],
            [0.0155, 0.018],
          ],
          18,
        ),
        root,
        [-Math.PI / 2, 0, 0],
      ),
      m.dark,
    );
    bindings.push(
      { node: g.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.65 },
      { node: g.name, source: 'pitchInput', property: 'position', axis: 'z', scale: -0.06 },
    );
    for (const j of [-1, 1]) {
      // Toe-brake pedals with black pads on alloy arms.
      const pg = group(cabin, `Cirrus-pedal-${side}-${j}`, [side * 0.3 + j * 0.085, 0.84, 1.23]),
        pd = detailKit(pg, pg.name);
      gaPedal(pd, { side: j, drop: 0.06, width: 0.11, tread: partPalette().tread });
      pd.finish();
      bindings.push({
        node: pg.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: -j * 0.04,
      });
    }
  }

  // Cabin floor trimmed to the rounded belly; a flat box cut through the skin fore and aft.
  const floor = 0.7375;
  fittedFloor(d, m.rings, carpet, { y: floor, front: 1.46, back: -1.12, width: 1.26 });
  const upholstery = {
    cushion: leather,
    trim: piping,
    metal: m.metal,
    strap: belt,
    buckle: m.metal,
  };
  for (const x of [-0.32, 0.32])
    crewSeat(d, 'light', {
      at: [x, 1.045, 0.35],
      width: 0.46,
      floor: 1.045 - floor,
      recline: 0.24,
      armrests: 'none',
      palette: upholstery,
    });
  // Rear bench for three.
  crewSeat(d, 'bench', {
    at: [0, 1.04, -0.68],
    places: 3,
    width: 0.375,
    floor: 1.04 - floor,
    palette: upholstery,
  });
  // Baggage floor follows the tapering tail cone, up a step behind the bench.
  fittedFloor(d, m.rings, carpet, {
    y: 0.845,
    front: -1.1,
    back: -1.76,
    width: 0.98,
    thickness: 0.03,
  });
  cockpitBulkhead(d, root, {
    z: -1.11,
    yFrom: 0.72,
    yTo: 0.85,
    material: carpet,
    steps: 3,
    inset: 0.01,
    normal: [0, 0, 1],
  });
  cockpitBulkhead(d, root, {
    z: -1.75,
    yFrom: 0.82,
    yTo: 1.735,
    material: band,
    steps: 14,
    inset: 0.01,
    normal: [0, 0, 1],
  });

  // Side panels: a leather band under the sill, an armrest with the door lever ahead of it and
  // a stitched pocket below.
  const sill = 1.476,
    base = floor - 0.004,
    arm = 1.235,
    rows = armrestRows(arm);
  for (const side of [-1, 1]) {
    const card = {
      side,
      wall: m.halfWidth,
      inset: 0.008,
      material: sidewall,
      split: [11, band],
    };
    for (const [from, to, armrest, marks] of [
      [1.09, -0.175, { y: arm, from: -0.05, to: 0.62, reach: 0.05 }, [0.6, 0.55, 0.05, 0]],
      [-0.185, -1.09, { y: arm, from: -0.86, to: -0.3, reach: 0.036 }, [-0.34, -0.8]],
    ])
      wallPanel(d, {
        ...card,
        zs: panelStations(from, to, marks, 0.22),
        ys: rows(base, sill),
        depth: armrestDepth({ front: from, back: to, bottom: base, top: sill, armrest }),
      });
    mapPocket(d, {
      side,
      wall: m.halfWidth,
      front: 0.8,
      back: 0.36,
      bottom: 0.84,
      top: 1.05,
      inset: 0.024,
      material: band,
      dark: m.dark,
    });
    const x = side * (m.halfWidth(0.72, 1.34) - 0.028);
    d.add(place(roundedBox([0.008, 0.05, 0.15], 0.003, 1, 2), [x, 1.335, 0.74]), m.dark);
    d.add(
      place(roundedBox([0.013, 0.02, 0.115], 0.005, 1, 2), [x - side * 0.012, 1.335, 0.727]),
      m.metal,
    );
  }
  // A firewall closes the footwell, which ran on into the white inside of the lower cowl.
  cockpitBulkhead(d, root, { z: 1.47, yFrom: 0.68, yTo: 1.4, material: m.dark });
  cabinLiner(d, root, {
    zFrom: 1.48,
    zTo: 1.07,
    yFrom: 0.7,
    yTo: 1.5,
    material: sidewall,
    zSteps: 2,
    rows: 3,
    reach: 0.74,
  });
  // Behind the foot of the door post, where the lining of the posts below leaves a hairline.
  cabinLiner(d, root, {
    zFrom: 1.27,
    zTo: 1.17,
    yFrom: 1.56,
    yTo: 1.68,
    from: 0.46,
    material: sidewall,
    zSteps: 1,
    rows: 1,
    depth: 2,
    reach: 0.74,
    inset: 0.011,
  });
  // The baggage bay's walls, and the posts between the windows; the headliner takes over above.
  cabinLiner(d, root, {
    zFrom: -1.07,
    zTo: -1.755,
    yFrom: 0.8,
    yTo: 1.55,
    material: sidewall,
    zSteps: 4,
    rows: 3,
    from: 0.2,
    reach: 0.74,
  });
  cabinLiner(d, root, {
    zFrom: 1.5,
    zTo: -1.09,
    yFrom: 1.38,
    yTo: 1.93,
    from: 0.46,
    material: sidewall,
    zSteps: 11,
    rows: 2,
    depth: 4,
    reach: 0.74,
    // Behind the edges of the side panels and the headliner.
    inset: 0.01,
  });
  const eaves = graph([
    [-1.75, 1.52],
    [-1.2, 1.62],
    [-0.94, 1.705],
    [-0.74, 1.785],
    [-0.46, 1.856],
    [-0.28, 1.885],
    [-0.16, 1.93],
    [0.7, 1.932],
  ]);
  headliner(
    d,
    [
      0.612, 0.607, 0.56, 0.45, 0.2, -0.05, -0.2, -0.32, -0.46, -0.6, -0.74, -0.86, -1, -1.2, -1.45,
      -1.745,
    ].map((zz) => {
      // Its front edge laps over the windscreen's trim, whose corners it covers.
      const lap = zz > 0.61 ? 0 : 0.018 * smoothstep(0.4, 0.58, zz);
      return roofStation(zz, {
        top: (x) => m.crownAt(zz, x) - 0.02 - lap,
        wall: (y) => m.halfWidth(zz, y) - 0.022 - lap,
        low: eaves(zz),
      });
    }),
    ceiling,
  );
  // Moulded trim round every pane, over the seals and the liner's cut edges.
  for (const { side, loop } of m.windows)
    glassSurround(d, loop, sidewall, {
      normal: [-side, 0, 0],
      inset: 0.02,
      lap: 0.004,
      width: 0.034,
    });
  glassSurround(d, m.windscreen, sidewall, {
    toward: [0, 1.4, 0.45],
    inset: 0.03,
    lap: 0.01,
    width: 0.055,
    // The foot of the windscreen is the hood's.
    skip: (i) => m.windscreen[i][2] > 1.5 && m.windscreen[(i + 1) % m.windscreen.length][2] > 1.5,
  });
  for (const side of [-1, 1])
    sunVisor(d, {
      at: [side * 0.27, 1.955, 0.615],
      size: [0.3, 0.14],
      rotation: [-0.1, 0, side * -0.14],
      material: band,
      metal: m.metal,
    });
  // Overhead: map lights and the airframe parachute's red handle in its recess between the seats.
  d.add(place(roundedBox([0.13, 0.014, 0.3], 0.006, 1, 2), [0, 2.024, 0.36]), sidewall);
  d.add(place(roundedBox([0.092, 0.004, 0.13], 0.004, 1, 2), [0, 2.016, 0.32]), black);
  d.add(place(roundedBox([0.07, 0.018, 0.022], 0.006, 1, 2), [0, 2.006, 0.33]), red);
  d.add(new T.CylinderGeometry(0.007, 0.007, 0.02, 10), red, [0, 2.014, 0.33]);
  for (const x of [-0.035, 0.035])
    d.add(new T.CylinderGeometry(0.012, 0.014, 0.006, 14), ink, [x, 2.015, 0.47]);
  const overhead = group(cabin, 'Cirrus-overhead-legends', [0, 2.0135, 0.28]);
  overhead.rotation.x = -Math.PI / 2;
  const od = detailKit(overhead, overhead.name);
  od.text('CAPS', [0, 0, -0.0005], 0.013, Math.PI, ink);
  od.finish();
  whiskyCompass(cabin, 'CirrusStandby', inst, {
    at: [0, 1.925, 0.86],
    size: 0.023,
    mount: [0, m.crownAt(0.84, 0) - 0.012, 0.885],
  });
  d.finish();
  finishCockpit(cabin, (mesh) => {
    // Surface preparation may clone materials; names remain stable through batching.
    const name = mesh.material.name;
    if ([hide, stack, leather, piping, band, ceiling, carpet].some((each) => each.name === name))
      return 'vinyl';
    if (name === pod.name) return 'brushed';
  });
  // Ignition key in the left pod, under its legend; the parking brake T-handle hangs under the
  // bolster outboard of the pilot's knees.
  const stations = [
    { action: 'engine', style: 'key', at: photo(104, 211, z - 0.001) },
    {
      action: 'brake',
      style: 'tee',
      at: [0.33, foot + 0.018, front(0.33) + 0.002],
      label: 'PARK BRAKE',
      labelAt: [0, 0.018, -0.001],
      labelHeight: 0.0045,
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
