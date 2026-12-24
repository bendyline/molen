/** 2021 Grand Caravan EX, four-blade McCauley propeller, G1000 NXi, commuter cabin.
 * Main axle origin; +Y up, +Z nose, +X pilot left. See the per-aircraft reference review.
 */
import {
  bar,
  contour,
  flapSelectorGeometry,
  lathe,
  leverGeometry,
  loftUp,
  parkingBrakeGeometry,
  partPalette,
  place,
  roundedBox,
  switchGeometry,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { finishCockpit } from './cockpit-surfaces.mjs';
import { g1000Screens, g1000Sources } from './g1000-panel.mjs';
import { frameTrim, placedKit } from './ga-cabin.mjs';
import {
  armrestDepth,
  armrestRows,
  audioPanel,
  breakers,
  coaming,
  consoleBlock,
  glassSurround,
  headliner,
  mapPocket,
  panelScrews,
  panelStations,
  rocker,
  rotaryKnobs,
  smoothstep,
  sunVisor,
  surface,
  toggles,
  trimWheel,
  wallPanel,
  whiskyCompass,
} from './ga-interior.mjs';
import { rowSeat } from './heli-cockpit.mjs';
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
import { ringAt, rounded, skinHalfWidth, skinRoof } from './utility-cabin.mjs';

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

/** Cessna rudder pedal, origin at the pad centre (`out` = +1 when its outboard side is +X): a
 * cast plate widening toward the top, leaning its top forward, with the toe-brake lip rolled
 * forward across its top and a stiffening rib down its face; an arm down to the floor torque tube,
 * the hinge bar at its foot and the brake cylinder running forward from the pedal top. */
function caravanPedal(d, P, out, lean = 0.26) {
  const leaned = (geometry, extra = 0) => place(geometry, [0, 0, 0], [lean + extra, 0, 0]);
  // The plate: a trapezoid with eased corners, one flat face front and back (the console reads
  // a pedal's lean from its broad face, so the plate must hold most of its surface).
  const outline = new T.Shape();
  for (const [i, [x, y]] of [
    [-0.045, -0.05],
    [0.045, -0.05],
    [0.06, 0.034],
    [-0.06, 0.034],
  ].entries())
    i ? outline.lineTo(x, y) : outline.moveTo(x, y);
  const plate = new T.ExtrudeGeometry(outline, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.003,
    bevelSegments: 1,
  }).translate(0, 0, -0.004);
  plate.deleteAttribute('uv');
  d.add(leaned(plate), P.steel);
  // Toe-brake roll across the top and the hinge bar at the foot.
  d.add(leaned(bar([-0.06, 0.04, 0.001], [0.06, 0.04, 0.001], 0.0065, 12)), P.alloy);
  d.add(leaned(bar([-0.045, -0.05, 0.008], [0.045, -0.05, 0.008], 0.006, 12)), P.steel);
  d.add(bar([0, -0.045, 0.0], [0, -0.135, 0.07], 0.006, 10), P.steel);
  d.add(bar([-0.03, -0.135, 0.07], [0.03, -0.135, 0.07], 0.01, 12), P.steel);
  d.add(bar([out * 0.04, 0.025, 0.02], [out * 0.04, -0.08, 0.12], 0.005, 10), P.alloy);
}
/** A horn grip lofted up from its foot. */
const caravanHorn = (h) =>
  loftUp([
    { y: 0, points: contour(0, 0, 0.0135, 0.0165, 14, 2.2) },
    { y: h * 0.35, points: contour(0, 0.001, 0.016, 0.019, 14, 2.2) },
    { y: h * 0.75, points: contour(0, 0.002, 0.0165, 0.0195, 14, 2.2) },
    { y: h * 0.93, points: contour(0, 0.001, 0.0135, 0.016, 14, 2.2) },
    { y: h, points: contour(0, 0, 0.006, 0.007, 14, 2.2) },
  ]);
/** Caravan control wheel in its yoke group (wheel plane at z, hub at the origin): a tall squared
 * hub with the chrome name plate, arms sweeping down and out to ram's-horn grips canted outward,
 * the electric trim and autopilot disconnect on the left horn, push-to-talk on the right, all on
 * a chrome tube running forward into the panel to `column`. */
function caravanYoke(d, P, z, column) {
  d.add(bar([0, -0.008, column], [0, -0.008, z + 0.02], 0.0145, 16), P.alloy);
  d.add(
    place(
      loftUp([
        { y: -0.066, points: contour(0, 0, 0.03, 0.017, 16, 3) },
        { y: -0.058, points: contour(0, 0, 0.04, 0.022, 16, 3) },
        { y: 0.04, points: contour(0, 0, 0.04, 0.022, 16, 3) },
        { y: 0.05, points: contour(0, 0, 0.031, 0.017, 16, 3) },
      ]),
      [0, 0, z],
    ),
    P.grip,
  );
  d.add(place(roundedBox([0.052, 0.03, 0.003], 0.005, 1), [0, 0.012, z - 0.0225]), P.alloy);
  for (const s of [-1, 1]) {
    d.add(
      tube(
        [
          [s * 0.036, -0.03, z],
          [s * 0.09, -0.056, z - 0.002],
          [s * 0.14, -0.047, z - 0.004],
          [s * 0.162, -0.012, z - 0.006],
        ],
        0.0135,
        14,
      ),
      P.grip,
    );
    d.add(place(caravanHorn(0.13), [s * 0.163, -0.02, z - 0.006], [0, 0, -s * 0.12]), P.grip);
  }
  d.add(
    place(roundedBox([0.012, 0.006, 0.018], 0.002, 1), [0.177, 0.111, z - 0.008], [0, 0, -0.12]),
    P.black,
  );
  d.add(
    place(
      new T.CylinderGeometry(0.0048, 0.0048, 0.006, 12),
      [0.158, 0.088, z - 0.006],
      [0, 0, Math.PI / 2],
    ),
    P.red,
  );
  d.add(
    place(roundedBox([0.006, 0.016, 0.011], 0.002, 1), [-0.158, 0.08, z - 0.006], [0, 0, 0.12]),
    P.black,
  );
}
/** Height of the roof shoulder at a station: the windscreen's side edge and the window line. */
const shoulderAt = (rings, z) => ringAt(rings, z)[2][1];
/** The windscreen's side pane, as [z, y] from its front corner along the cowl and up the door
 * post. It meets the front panes along the roof shoulder, with no post between them. */
const sidePane = (rings) => [
  [2.8, shoulderAt(rings, 2.8)],
  [2.8, 2.07],
  [2.7, 2.04],
  ...rounded(
    [
      [2.7, 2.04, 0],
      [1.95, 1.99, 0.05],
      [1.7, 2.49, 0],
    ],
    0,
  ).slice(1),
];
/** A window in side bay i, [z, y]: the crew door's, its front edge raked parallel to the door
 * frame, or a cabin window (rounded rectangles in every photograph). */
function bayWindow(rings, i) {
  const a = rings[i],
    b = rings[i + 1],
    mix = (p, q, t) => p + (q - p) * t,
    point = ([u, v]) => {
      const top = mix(a.points[2][1], b.points[2][1], u),
        bottom = mix(a.points[3][1], b.points[3][1], u);
      return [mix(a.z, b.z, u), top - v * (top - bottom)];
    };
  if (i === 4)
    return rounded(
      [
        [0.36, 0.07],
        [0.94, 0.07],
        [0.94, 0.48],
        [0.035, 0.48],
      ].map(point),
      0.045,
    );
  return [
    [0.81, 0.38, 0],
    [0.2, 0.38, 1],
    [0.2, 0.25, 2],
    [0.81, 0.25, 3],
  ].flatMap(([u, v, k]) =>
    [0, 1, 2, 3].map((n) => {
      const angle = ((k + n / 3) * Math.PI) / 2;
      return point([u + 0.07 * Math.cos(angle), v + 0.07 * Math.sin(angle)]);
    }),
  );
}
/** Trim of the crew station's side bays: the wall round each crew door window and below the
 * windscreen's side pane, 12 mm inside the skin, with the moulded surrounds of all the windows
 * and the padded header over the windscreen. */
function caravanLiner(d, m, { shell, side, floor, wall }) {
  const { rings } = m,
    r4 = rings[4],
    r5 = rings[5],
    pane = sidePane(rings),
    door = bayWindow(rings, 4);
  for (const s of [-1, 1]) {
    const inner = ([z, y]) => [s * (wall(z, y) - 0.012), y, z],
      skin = ([z, y]) => [s * wall(z, y), y, z],
      normal = [-s, 0, 0];
    sheet(
      d,
      [
        [r4.z, floor],
        [r5.z, floor],
        [r5.z, 2.56],
        [r4.z, 2.555],
      ].map(inner),
      shell,
      normal,
      [door.map(inner)],
    );
    // Below the side pane, back to the firewall.
    const low = [[2.66, 2.037], ...pane.slice(3)];
    sheet(d, [...low, [r4.z, floor], [2.66, floor]].map(inner), shell, normal);
    const trim = { normal, inset: 0.026, lap: 0.004, width: 0.036 };
    glassSurround(d, [...low, [r4.z, 2.556]].map(skin), shell, { ...trim, open: true });
    glassSurround(d, door.map(skin), shell, trim);
    for (let i = 5; i <= 11; i++)
      glassSurround(d, bayWindow(rings, i).map(skin), side, {
        normal,
        inset: 0.018,
        lap: 0.004,
        width: 0.032,
      });
  }
  // The header rolls from the windscreen's top edge back to the headliner.
  const edge = [8, 9, 0, 1, 2].map((j) => r4.points[j]);
  surface(
    d,
    [
      [1.722, 0.016],
      [1.722, 0.034],
      [1.705, 0.046],
      [1.66, 0.05],
      [1.625, 0.04],
      [1.61, 0.014],
    ].map(([z, down]) => edge.map(([x, y]) => [x * (1 - down / 0.7), y - down, z])),
    shell,
    { toward: [0, 2, 1.66], crease: 60 },
  );
  // The slim centre post is dark inside.
  frameTrim(
    d,
    [3, 4].map((i) => [...rings[i].points[0], rings[i].z]),
    m.dark,
    {
      center: 1.6,
      inset: 0.005,
      radius: 0.0145,
    },
  );
}
export const caravanFrame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.875,
  cy: 1.9,
  ry: 0.85,
  cabinZ: 1.65,
  cabinWidth: 1.63,
  eye: [0.39, 2.48, 1.65],
  panelZ: 2.45,
  floor: 1.32,
});

export function buildCaravan(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('Caravan-white', '#e3e7e4', { side: T.DoubleSide }),
    blue = mat('Caravan-blue', '#22546f', { side: T.DoubleSide }),
    metal = mat('Caravan-alloy', '#989f9d', { metalness: 0.65 }),
    dark = mat('Caravan-trim', '#252e30'),
    rubber = mat('Caravan-tires', '#252929'),
    glass = mat('Caravan-glazing', '#a7c4cd', {
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.16,
    }),
    // Tinted passenger windows: every EX photo shows them as dark rounded rectangles.
    tinted = mat('Caravan-cabin-glass', '#26313a', {
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: T.DoubleSide,
      metalness: 0.35,
      roughness: 0.1,
    });
  const d = detailKit(root, 'Caravan-shell'),
    bindings = [],
    flaps = [],
    ailerons = [];
  // Individually measured contour stations, with the tall box cabin and long turbine cowling.
  const stations = [
    // Rounded intake lip, a chin rising toward it and a cowl top climbing to the windscreen;
    // the roof stays level instead of peaking over the windscreen (N673EX side profile).
    [4.65, 0.33, 1.46, 2.07],
    [4.4, 0.42, 1.38, 2.13],
    [3.65, 0.53, 1.25, 2.2],
    [2.85, 0.69, 1.11, 2.25],
    [1.7, 0.78, 1.08, 2.74],
    [1.18, 0.84, 1.06, 2.77],
    [0.63, 0.875, 1.04, 2.77],
    [0, 0.875, 1.02, 2.74],
    [-0.9, 0.87, 1.01, 2.7],
    [-1.75, 0.855, 1.02, 2.66],
    [-2.38, 0.84, 1.04, 2.65],
    [-2.99, 0.8, 1.1, 2.64],
    [-3.6, 0.72, 1.2, 2.63],
    [-5.8, 0.36, 1.48, 2.61],
    [-6.8, 0.2, 1.69, 2.52],
    [-7.5, 0.055, 2.02, 2.27],
  ];
  // The cowl rings blend from the cabin's boxy section toward a round superellipse (the cowl
  // is a rounded nose bowl in every photo); the cabin rings stay as measured.
  const roundness = [1, 1, 0.6];
  const rings = stations.map(([z, w, b, t], i) => {
    const box = [
        [0, t],
        [w * 0.74, t - 0.035],
        [w, t - 0.17],
        [w, b + 0.22],
        [w * 0.7, b],
        [0, b - 0.035],
      ],
      k = roundness[i] ?? 0,
      cy = (t + b - 0.035) / 2,
      h = (t - b + 0.035) / 2,
      right = box.map(([x, y], j) => {
        const a = ([0, 38, 75, 110, 145, 180][j] * Math.PI) / 180,
          s = Math.sin(a),
          c = Math.cos(a),
          rx = w * Math.pow(Math.abs(s), 2 / 2.4),
          ry = cy + Math.sign(c) * h * Math.pow(Math.abs(c), 2 / 2.4);
        return [x + (rx - x) * k, y + (ry - y) * k];
      });
    return {
      z,
      points: [
        ...right,
        ...right
          .slice(1, 5)
          .reverse()
          .map(([x, y]) => [-x, y]),
      ],
    };
  });
  const p = (i, j) => [...rings[i].points[j], rings[i].z];
  // Skin half width at height y on ring i (stripes and rivets follow the rounded cowl).
  const halfAt = (i, y) => {
    const q = rings[i].points;
    for (let j = 0; j < 5; j++)
      if ((q[j][1] - y) * (q[j + 1][1] - y) <= 0 && q[j][1] !== q[j + 1][1])
        return q[j][0] + ((q[j + 1][0] - q[j][0]) * (y - q[j][1])) / (q[j + 1][1] - q[j][1]);
    return stations[i][1];
  };
  loft(d, rings, paint, {
    skip: (i, j) =>
      i < 3 || (i === 3 && [0, 1, 8, 9].includes(j)) || (i >= 3 && i <= 11 && [2, 7].includes(j)),
  });
  loft(d, rings.slice(0, 4), paint, { caps: false, smooth: true });
  for (const j of [0, 1, 8, 9])
    quad(d, p(3, j), p(4, j), p(4, (j + 1) % 10), p(3, (j + 1) % 10), glass, [0, 1, 1]);
  // The frame along the cowl and over the top: the panes wrap round to the crew doors, with only
  // the slim centre post between them (N727EX, PS-CNC and the SANSA cockpit photograph).
  for (const i of [3, 4])
    outline(
      d,
      [8, 9, 0, 1, 2].map((j) => p(i, j)),
      0.018,
      paint,
      false,
    );
  d.rod(p(3, 0), p(4, 0), 0.0125, paint);
  for (const side of [-1, 1]) {
    const j = side > 0 ? 2 : 7;
    // Windscreen side pane, pilot door plus seven passenger window bays. The roof shoulder is
    // separate from glazing.
    for (let i = 3; i <= 11; i++) {
      const a = p(i, j),
        b = p(i + 1, j),
        c = p(i + 1, j + 1),
        e = p(i, j + 1);
      const q = (u, v) => {
        const t = side > 0 ? v : 1 - v;
        return a.map(
          (_, n) => (a[n] * (1 - u) + b[n] * u) * (1 - t) + (e[n] * (1 - u) + c[n] * u) * t,
        );
      };
      // Bay fractions (u aft along the bay, v down from the roof shoulder) of a side-view point.
      const uv = ([z, y]) => {
        const u = (rings[i].z - z) / (rings[i].z - rings[i + 1].z),
          top = p(i, 2)[1] * (1 - u) + p(i + 1, 2)[1] * u,
          bottom = p(i, 3)[1] * (1 - u) + p(i + 1, 3)[1] * u;
        return [u, (top - y) / (top - bottom)];
      };
      if (i === 3) {
        // The windscreen wraps down the side to the cowl line ahead of the crew door
        // (N727EX and PS-CNC photos).
        const pane = sidePane(rings).map((point) => q(...uv(point)));
        sheet(d, [q(0, 0), ...pane, q(1, 1), q(0, 1)], paint, [side, 0, 0]);
        sheet(d, [...pane, q(1, 0)], glass, [side, 0, 0]);
        outline(d, pane, 0.005, dark, false);
        continue;
      }
      const h = bayWindow(rings, i).map((point) => q(...uv(point)));
      sheet(d, [a, b, c, e], paint, [side, 0, 0], [h]);
      sheet(d, h, i === 4 ? glass : tinted, [side, 0, 0]);
      outline(d, h, 0.005, dark);
    }
    for (let i = 0; i < stations.length - 1; i++) {
      const a = stations[i],
        b = stations[i + 1],
        yy = (q) => q[2] + 0.29,
        x = (k, q, dy = 0) => halfAt(k, yy(q) + dy) + 0.002;
      quad(
        d,
        [side * x(i, a), yy(a), a[0]],
        [side * x(i + 1, b), yy(b), b[0]],
        [side * x(i + 1, b, 0.11), yy(b) + 0.11, b[0]],
        [side * x(i, a, 0.11), yy(a) + 0.11, a[0]],
        blue,
        [side, 0, 0],
      );
      for (let t = 0; t < 1; t += 0.18 / Math.abs(b[0] - a[0]))
        d.add(new T.SphereGeometry(0.003, 4, 2), metal, [
          side * (x(i, a, -0.04) + (x(i + 1, b, -0.04) - x(i, a, -0.04)) * t + 0.001),
          yy(a) + (yy(b) - yy(a)) * t - 0.04,
          a[0] + (b[0] - a[0]) * t,
        ]);
    }
    for (const i of [1, 3, 5, 7, 9, 12, 13, 14])
      outline(
        d,
        // Proud of the skin: their inner half used to show on the cabin wall.
        rings[i].points.map(([x, y]) => [x + Math.sign(x) * 0.0014, y, rings[i].z]),
        0.0018,
        metal,
      );
    outline(
      d,
      [
        [side * 0.78, 2.56, 1.7],
        [side * 0.84, 2.59, 1.18],
        [side * 0.84, 1.33, 1.18],
        [side * 0.73, 1.3, 2.3],
      ],
      0.0035,
      dark,
    );
    // Door handles lie on the skin, turned to its taper (they stood up to 4 cm off it; the crew
    // door's hung in front of the window glass and now sits under the sill). The crew door's is
    // sunk 3 mm, behind the cockpit lining; the aft doors' rest on the skin, since the cabin
    // wall behind them is bare and anything through it shows inside.
    const handle = (z, yy, length, sink) => {
      const mesh = d.box(
        [0.022, 0.025, length],
        [side * (skinHalfWidth(rings, z, yy) + 0.011 - sink), yy, z],
        metal,
      );
      mesh.rotation.y =
        side *
        Math.atan(
          (skinHalfWidth(rings, z + length / 2, yy) - skinHalfWidth(rings, z - length / 2, yy)) /
            length,
        );
    };
    handle(1.48, 1.9, 0.19, 0.003);
    d.box([0.31, 0.045, 0.27], [side * 0.94, 0.92, 1.42], metal);
    // The crew step hangs from the door sill on two rails, as the folding crew ladder does (it
    // floated beside the cargo pod with nothing holding it).
    for (const z of [1.31, 1.53])
      d.rod(
        [side * (skinHalfWidth(rings, z, 1.3) - 0.008), 1.3, z],
        [side * 0.94, 0.93, z],
        0.014,
        metal,
      );
    // The aft right airstair and left wide cargo door have different seams. Each lies on the
    // flat cabin side, 2 cm inside the roof shoulder and the lower corner, with a point at every
    // station it crosses so it follows the taper. It was a rectangle at two fixed widths whose
    // top stood 17 cm over the shoulder and whose bottom hung under the corner, clear of the skin.
    const end = side > 0 ? -3.95 : -3.8,
      begin = side > 0 ? -2.6 : -3.0,
      seamAt = (z, top) => {
        const q = ringAt(rings, z);
        return [side * (q[2][0] + 0.0045), top ? q[2][1] - 0.02 : q[3][1] + 0.02, z];
      },
      seamCuts = [begin, ...stations.map(([z]) => z).filter((z) => z < begin && z > end), end];
    outline(
      d,
      [
        ...seamCuts.map((z) => seamAt(z, true)),
        ...seamCuts.toReversed().map((z) => seamAt(z, false)),
      ],
      0.004,
      dark,
    );
    handle(end + 0.25, 1.89, 0.15, -0.0015);
    // The 2021 wing is tapered continuously; lift strut and jury braces meet the two spars.
    const y = (x) => 2.65 + (Math.abs(x) - 0.86) * Math.tan(Math.PI / 60);
    const le = (x) => 0.895 - (Math.abs(x) - 0.86) * 0.06,
      te = (x) => -1.096 + (Math.abs(x) - 0.86) * 0.048;
    const hinge = (x) => te(x) + (x < 5.75 ? 0.42 : 0.32);
    wing(
      d,
      [
        [side * 0.76, y(0.86), le(0.86), hinge(0.86), 0.17],
        [side * 5.72, y(5.72), le(5.72), hinge(5.72), 0.13],
        [side * 5.74, y(5.74), le(5.74), hinge(5.74), 0.13],
        [side * 7.78, y(7.78), le(7.78), hinge(7.78), 0.095],
        [side * 7.91, y(7.91), le(7.91) - 0.04, te(7.91) + 0.03, 0.065],
      ],
      paint,
    );
    // Fixed trailing edge between the roof shoulder and the flap's end rib, in the flap's
    // section: the flap starts 0.2 m out from the shoulder at its height, and sky showed between
    // the two behind the wing root. The shoulder slants away aft, so a flat plate carries the
    // panel's inboard rib on to the skin line and stops on it (the cabin roof is bare inside).
    wing(
      d,
      [0.71, 0.87].map((x) => [side * x, y(x), hinge(x), te(x), 0.023]),
      paint,
    );
    sheet(
      d,
      [
        [side * 0.71, hinge(0.71)],
        [side * 0.71, te(0.71)],
        ...[te(0.71), -0.9, hinge(0.71)].map((z) => [
          side * (skinHalfWidth(rings, z, y(0.71)) + 0.004),
          z,
        ]),
      ].map(([x, z]) => [x, y(0.71), z]),
      paint,
      [0, 1, 0],
    );
    for (const [kind, start, end] of [
      ['flap', 0.88, 5.72],
      ['aileron', 5.74, 7.78],
    ]) {
      const g = group(root, `Caravan-${kind}-${side}`, [side * start, y(start), hinge(start)]),
        dd = detailKit(g, g.name);
      wing(
        dd,
        [
          [0, 0, 0, te(start) - hinge(start), 0.023],
          [
            side * (end - start),
            y(end) - y(start),
            hinge(end) - hinge(start),
            te(end) - hinge(start),
            0.018,
          ],
        ],
        paint,
      );
      for (let x = start + 0.06; x < end; x += 0.17)
        dd.rod(
          [side * (x - start), y(x) - y(start) + 0.013, -0.035],
          [side * (x - start), y(x) - y(start) + 0.008, te(x) - hinge(start) + 0.02],
          0.0022,
          metal,
        );
      dd.finish();
      (kind === 'flap' ? flaps : ailerons).push({
        node: g.name,
        axis: 'x',
        multiplier: kind === 'flap' ? -Math.PI / 6 : -side * 0.4,
      });
    }
    for (let x = 1.15; x < 7.7; x += 0.45) {
      const h = 0.17 - (x - 0.86) * 0.011;
      for (let u = 0.12; u < 0.9; u += 0.13) {
        const upper =
          u < 0.25
            ? (h * u) / 0.25
            : u < 0.75
              ? h * (1 - (u - 0.25) * 0.96)
              : (h * 0.52 * (1 - u)) / 0.25;
        d.add(new T.SphereGeometry(0.0028, 4, 2), metal, [
          side * x,
          y(x) + upper + 0.003,
          le(x) - u * (le(x) - hinge(x)),
        ]);
      }
    }
    const a = new T.Vector3(side * 0.85, 1.19, 0.64),
      b = new T.Vector3(side * 3.15, y(3.15) - 0.04, 0.69),
      v = b.clone().sub(a);
    const strut = d.box(
      [0.075, v.length(), 0.23],
      a.clone().addScaledVector(v, 0.5).toArray(),
      paint,
    );
    strut.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    for (const z of [0.85, -0.1])
      d.rod([side * 2.2, 2.27, 0.68], [side * 2.2, y(2.2), z], 0.018, metal);
    // A single radome fairing on the right wing; symmetric pitot tubes remain separate.
    if (side < 0) ellipsoid(d, [side * 4.2, y(4.2) + 0.01, le(4.2)], [0.15, 0.12, 0.32], paint, 12);
    // Navigation light set into the tip's leading-edge corner (it hung 6 cm ahead of the tip).
    d.add(new T.SphereGeometry(0.028, 10, 6), side > 0 ? d.red : d.green, [
      side * 7.9,
      y(7.91),
      le(7.91) - 0.03,
    ]);
    // Pitot tube: the same line carried back up into the wing behind the leading edge (it began
    // 4 cm under the leading edge, touching nothing).
    d.rod(
      [side * 4.73, y(4.73) - 0.011, le(4.73) - 0.117],
      [side * 4.73, y(4.73) - 0.18, le(4.73) + 0.39],
      0.013,
      metal,
    );
    // Stabilizer, separate elevator and hinge line.
    wing(
      d,
      [
        [side * 0.16, 2.28, -5.98, -6.92, 0.105],
        [side * 3.1242, 2.28, -6.34, -7.02, 0.065],
      ],
      paint,
    );
    const eg = group(root, `Caravan-elevator-${side}`, [side * 0.16, 2.28, -6.92]),
      ed = detailKit(eg, eg.name);
    wing(
      ed,
      [
        [0, 0, 0, -0.43, 0.021],
        [side * 2.9642, 0, -0.1, -0.36, 0.018],
      ],
      paint,
    );
    ed.finish();
    bindings.push({ node: eg.name, source: 'elevator', property: 'rotation', axis: 'x', scale: 1 });
    for (let x = 0.32; x < 3.05; x += 0.25)
      d.rod([side * x, 2.3, -6.99], [side * x, 2.3, -7.23], 0.002, metal);
  }
  const fin = [
    [-3.75, 2.65],
    [-5.96, 3.03],
    [-6.9, 4.58],
    [-7.36, 4.55],
    [-7.14, 2.18],
  ];
  // Fin and rudder are tapered sections (12 % of the combined chord, at most 0.17 m thick over
  // the dorsal fillet), not constant-thickness slabs.
  const rudderOutline = [
      [0, 0],
      [-0.21, 2.33],
      [-0.47, 2.31],
      [-0.43, 0.02],
    ],
    span = (outline, y) => {
      const [front, back] = chordAt(outline, y);
      return front - back;
    },
    finHalf = (y) =>
      Math.min(0.085, Math.max(0.014, 0.06 * (span(fin, y) + span(rudderOutline, y - 2.22))));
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
  const rud = group(root, 'Caravan-rudder', [0, 2.22, -7.15]),
    rd = detailKit(rud, rud.name);
  foil(
    rd,
    outlineRibs(rudderOutline).map(([y, f, b]) => {
      const h = finHalf(y + 2.22);
      return [y, f, b, h * 0.5, h * 0.55, 0.003];
    }),
    blue,
  );
  rd.finish();
  bindings.push({
    node: rud.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.4,
  });
  d.add(new T.SphereGeometry(0.035, 10, 6), d.red, [0, 4.6, -6.92]);
  // Roof antennas stand in a base on the crown (their raked ends hung 1 cm over the roof). The
  // base is a cup resting on the skin, open underneath, and the mast ends inside it: the cabin
  // roof is bare, so anything through the skin, or a face lying on it, would show inside.
  const antennaBase = new T.LatheGeometry(
    [new T.Vector2(0.026, 0), new T.Vector2(0.02, 0.016), new T.Vector2(0, 0.016)],
    12,
  );
  for (const [z, y] of [
    [0.55, 2.78],
    [-3.65, 2.64],
  ]) {
    const foot = skinRoof(rings, z, 0) + 0.0015;
    d.add(antennaBase.clone(), metal, [0, foot, z]);
    d.rod([0, foot + 0.008, z], [0, y + 0.28, z - 0.22], 0.01, metal);
  }
  // Belly cargo pod, fitted to most 208Bs in service (Lacoste three-view, PRF PR-FYC and FAH 889
  // side photos): a blunt rounded nose behind the nose leg, a flat floor 0.58 m up to 1.5 m
  // behind the main axle, a long curved ramp up to the tail cone and four side doors. The top
  // edge is buried in the fuselage floor.
  const keel = (z) => {
    const i = Math.max(
        1,
        stations.findIndex(([sz]) => sz <= z),
      ),
      [za, , ba] = stations[i - 1],
      [zb, , bb] = stations[i];
    return ba + ((bb - ba) * (z - za)) / (zb - za);
  };
  const podStations = [
    [3.0, 0.3, 0.9],
    [2.95, 0.44, 0.72],
    [2.86, 0.53, 0.625],
    [2.72, 0.58, 0.588],
    [2.52, 0.6, 0.58],
    [-1.5, 0.6, 0.58],
    [-1.75, 0.595, 0.605],
    [-2.0, 0.58, 0.65],
    [-2.25, 0.56, 0.71],
    [-2.5, 0.53, 0.79],
    [-2.73, 0.49, 0.875],
    [-2.95, 0.44, 0.96],
    [-3.1, 0.39, 1.025],
    [-3.25, 0.33, 1.08],
    [-3.37, 0.26, 1.125],
    [-3.48, 0.18, 1.16],
  ];
  const pod = podStations.map(([z, w, y0]) => {
    const y1 = keel(z) + 0.04,
      r = Math.min(0.15, w * 0.4, (y1 - y0) * 0.45),
      right = [
        [w, y1],
        [w, (y1 + y0 + r) / 2],
        [w, y0 + r],
        [w - r + r * Math.cos(Math.PI / 6), y0 + r - r * Math.sin(Math.PI / 6)],
        [w - r + r * Math.cos(Math.PI / 3), y0 + r - r * Math.sin(Math.PI / 3)],
        [w - r, y0],
        [w * 0.45, y0 - 0.008],
      ];
    return {
      z,
      points: [[0, y1], ...right, [0, y0 - 0.012], ...right.reverse().map(([x, y]) => [-x, y])],
    };
  });
  loft(d, pod, paint);
  // Pod half width and floor height along its length.
  const podAt = (z, k) => {
    const i = Math.max(
        1,
        podStations.findIndex(([sz]) => sz <= z),
      ),
      a = podStations[i - 1],
      b = podStations[i];
    return a[k] + ((b[k] - a[k]) * (z - a[0])) / (b[0] - a[0]);
  };
  for (const side of [-1, 1])
    for (const [front, back] of [
      [2.45, 1.71],
      [1.45, 0.71],
      [-0.3, -1.04],
      [-1.26, -2.04],
    ])
      outline(
        d,
        [
          [front, 1.06],
          [back, 1.06],
          [back, Math.max(0.68, podAt(back, 2) + 0.1)],
          [front, Math.max(0.68, podAt(front, 2) + 0.1)],
        ].map(([z, y]) => [side * (podAt(z, 1) + 0.003), y, z]),
        0.004,
        dark,
      );
  // EX single right-side exhaust: hollow angled outlet, not a black box.
  const exhaust = group(root, 'Caravan-exhaust', [-0.49, 1.4, 3.64]);
  exhaust.rotation.z = -0.52;
  const xd = detailKit(exhaust, exhaust.name);
  xd.add(new T.CylinderGeometry(0.12, 0.14, 0.46, 18, 1, true), metal, [0, -0.1, 0]);
  // The dark bore disc spans the pipe, corner to corner with its 18 sides (a 0.116 m disc left a
  // 2 cm ring of open, back-face-culled wall round it).
  xd.add(new T.CircleGeometry(0.139, 18, Math.PI / 18).rotateX(Math.PI / 2), dark, [0, -0.321, 0]);
  xd.finish();
  // Elliptical lower intake with a rolled lip and screen bars, under the spinner (it was a flat
  // dark box).
  d.add(new T.CircleGeometry(1, 24).scale(0.16, 0.048, 1), dark, [0, 1.512, 4.668]);
  outline(
    d,
    Array.from({ length: 24 }, (_, i) => [
      Math.cos((i * Math.PI) / 12) * 0.165,
      1.512 + Math.sin((i * Math.PI) / 12) * 0.053,
      4.672,
    ]),
    0.011,
    paint,
  );
  for (let i = 0; i < 5; i++) d.box([0.006, 0.06, 0.012], [-0.08 + i * 0.04, 1.512, 4.672], metal);
  const eng = group(root, 'engine-1', [0, 1.77, 4.68]),
    pg = group(eng, 'Caravan-propeller'),
    pd = detailKit(pg, pg.name);
  pd.add(new T.ConeGeometry(0.24, 0.377, 24).rotateX(Math.PI / 2), metal, [0, 0, 0.1885]);
  for (let n = 0; n < 4; n++) {
    const blade = group(pg, `Caravan-blade-${n}`);
    blade.rotation.z = (n * Math.PI) / 2 + 0.38;
    const bd = detailKit(blade, blade.name),
      pts = [
        [0.15, -0.05, 0.02],
        [0.48, -0.1, 0.01],
        [1.13, -0.055, -0.035],
        [1.2954, 0.015, -0.045],
        [1.27, 0.095, -0.045],
        [0.87, 0.15, -0.01],
        [0.28, 0.1, 0.02],
      ];
    sheet(bd, pts, dark, [0, 0, 1]);
    sheet(
      bd,
      pts.map((p) => [p[0], p[1], p[2] - 0.018]),
      dark,
      [0, 0, -1],
    );
    bd.box([0.07, 0.09, 0.018], [1.21, 0.035, -0.04], paint);
    bd.finish();
  }
  pd.finish();
  for (const [x, z, r] of [
    [0, 4.0513, 0.2794],
    [1.778, 0, 0.36],
    [-1.778, 0, 0.36],
  ]) {
    if (x === 0) {
      d.rod([0, 1.35, z - 0.24], [0, r, z], 0.045, metal);
      d.rod([0, 1.05, z - 0.35], [0, 0.55, z], 0.025, metal);
    } else {
      const a = new T.Vector3(Math.sign(x) * 0.82, 1.2, 0.2),
        b = new T.Vector3(x, r, 0),
        v = b.clone().sub(a);
      const leg = d.box(
        [0.09, v.length(), 0.24],
        a.clone().addScaledVector(v, 0.5).toArray(),
        paint,
      );
      leg.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    }
    d.add(new T.CylinderGeometry(r, r, x === 0 ? 0.2 : 0.23, 28).rotateZ(Math.PI / 2), rubber, [
      x,
      r,
      z,
    ]);
    for (const sign of [-1, 1])
      d.add(new T.CircleGeometry(r * 0.53, 20).rotateY((sign * Math.PI) / 2), metal, [
        x + sign * (x === 0 ? 0.102 : 0.117),
        r,
        z,
      ]);
  }
  d.finish();
  const interior = cockpit(root, { paint, metal, dark, rings });
  cleanGeometry(root);
  return {
    root,
    frame: caravanFrame(),
    enginePoints: [{ id: 'engine-1', position: [0, 1.77, 4.68] }],
    visual: {
      rotors: [{ node: pg.name, axis: 'z', multiplier: 1, engine: 'engine-1' }],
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
    d = detailKit(cabin, 'Caravan-cabin'),
    sideTrim = detailKit(cabin, 'cockpit-side-trim'),
    instruments = instrumentGeometry(cabin, 'Caravan');
  const { bindings, derived, ink, black, red } = instruments;
  // From the two cockpit photographs: an olive-grey panel under a deep black glareshield that
  // rolls right round it, cream mouldings, black leather seats and a black control quadrant.
  const face = mat('Caravan-panel', '#89887d'),
    matt = mat('Caravan-glareshield', '#2b2e30', { roughness: 0.95 }),
    quadrant = mat('Caravan-pedestal', '#3a3e40', { roughness: 0.85 }),
    shell = mat('Caravan-liner', '#cbc4b3'),
    side = mat('Caravan-sidewall', '#b8b1a0'),
    leather = mat('Caravan-seats', '#34373a'),
    fabric = mat('Caravan-cabin-seats', '#50565a'),
    welt = mat('Caravan-seat-trim', '#26292b', { roughness: 0.9 }),
    belt = mat('Caravan-belts', '#5d5c55'),
    carpet = mat('Caravan-carpet', '#4c4d4b', { roughness: 1 }),
    propBlue = mat('Caravan-prop-blue', '#3e7bb2');
  root.userData.cabinLining = {
    frame: '#cbc4b3',
    ceiling: '#cbc4b3',
    wall: '#cbc4b3',
    floor: '#4c4d4b',
  };
  const P = partPalette({ grip: m.dark, alloy: m.metal });
  // The G1000 panel drawing, in its own pixels: a display unit is 320 across.
  const k = 0.29972 / 320,
    px = (u) => (875 - u) * k,
    py = (v) => 2.23 - (v - 215) * k,
    z = 2.45,
    floor = 1.32,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz],
    wall = (zz, y) => skinHalfWidth(m.rings, zz, y),
    roof = (zz, x) => skinRoof(m.rings, zz, x);
  // Panel, glareshield and deck stop short of the windscreen and the cowl skin.
  const fit = ([x, y, zz], margin = 0.012) => {
    const limit = wall(zz, y) - margin;
    return [Math.abs(x) > limit ? Math.sign(x) * limit : x, y, zz];
  };
  const base = 1.905,
    half = [
      [0.662, 2.01],
      [0.662, 2.1],
      [0.656, 2.185],
      [0.634, 2.258],
      [0.594, 2.312],
      [0.534, 2.348],
      [0.45, 2.368],
      [0.3, 2.38],
      [0.15, 2.385],
    ],
    crown = [...half, [0, 2.386], ...half.toReversed().map(([x, y]) => [-x, y])];
  sheet(
    d,
    [[0.662, base], ...crown, [-0.662, base]].map(([x, y]) => fit([x, y, z])),
    face,
    [0, 0, -1],
  );
  coaming(d, {
    outline: crown,
    z,
    overhang: (_, y) => 0.014 + 0.05 * smoothstep(2.12, 2.33, y),
    thickness: 0.02,
    fit,
    material: matt,
    middle: [0, 2.15],
    // The deck runs down to the foot of the windscreen.
    sill: (x, y) =>
      fit([x, Math.min(y - 0.004, roof(2.838, Math.min(Math.abs(x), 0.66)) - 0.005), 2.838], 0.016),
  });
  // The panel's lower edge is a padded roll, as in the freighter's photograph.
  surface(
    d,
    [
      [0.012, -0.001],
      [0.008, -0.013],
      [-0.004, -0.019],
      [-0.018, -0.013],
      [-0.022, 0.002],
      [-0.014, 0.1],
    ].map(([dy, dz]) => [-0.662, 0.662].map((x) => fit([x, base + dy, z + dz]))),
    matt,
    { toward: () => [0, -0.3, -1], crease: 60 },
  );

  const sources = g1000Sources(derived, 1900);
  sources.flapPosition = { component: 'aircraftState', path: ['flapPosition'] };
  // Three display units with an audio panel in each gap, and the autopilot controller over them.
  g1000Screens(cabin, 'Caravan', {
    pfd: [px(480), py(213)],
    mfd: [px(865), py(213)],
    copilot: [px(1230), py(213)],
    z: z - 0.004,
    engine: 'turboprop',
  });
  for (const u of [672, 1047])
    audioPanel(d, { at: at(u, 213, -0.002), colour: black, key: m.dark, ink, warn: red });
  const afcs = at(865, 78, 0);
  d.add(place(roundedBox([0.266, 0.04, 0.012], 0.002, 1, 1), [afcs[0], afcs[1], z - 0.005]), black);
  rotaryKnobs(
    d,
    [0.116, 0.052, -0.034, -0.116].map((x) => [afcs[0] + x, afcs[1] - 0.004]),
    z - 0.011,
    { knob: m.dark, ink, radius: 0.0082 },
  );
  for (const [i, x] of [0.094, 0.078, 0.03, 0.014, -0.002, -0.058, -0.074, -0.09].entries())
    for (const row of [-1, 1]) {
      if (row < 0 && i === 7) continue;
      d.add(new T.BoxGeometry(0.0125, 0.0085, 0.003), m.dark, [
        afcs[0] + x,
        afcs[1] + row * 0.0085,
        z - 0.0125,
      ]);
      d.add(new T.PlaneGeometry(0.0072, 0.0014).rotateY(Math.PI), ink, [
        afcs[0] + x,
        afcs[1] + row * 0.0085,
        z - 0.0142,
      ]);
    }
  // Standby airspeed, horizon and altimeter under the center display, with the torque gauge.
  const row = 2.072,
    gauge = z - 0.005;
  instruments.dial(
    'standby-speed',
    [0.07, row, gauge],
    0.038,
    'knots',
    [
      [0, 0],
      [40, 0.52],
      [60, 1.05],
      [80, 1.65],
      [100, 2.2],
      [120, 2.9],
      [140, 3.65],
      [160, 4.35],
      [180, 4.9],
      [200, 5.4],
    ],
    [40, 60, 80, 100, 120, 140, 160, 180, 200],
    'TAS',
    {
      responseSeconds: 0.2,
      minorStep: 10,
      // Published limits: flaps 50 to 125 knots, normal 63 to 175.
      bands: [
        [50, 125, '#e9e9dc', 0.93],
        [63, 175, '#3d9552', 0.86],
      ],
      marks: [[175, '#d74437']],
    },
  );
  instruments.attitude('standby-attitude', [-0.014, row, gauge], 0.036);
  instruments.altimeter('standby-altimeter', [-0.098, row, gauge], 0.038, 'feet');
  instruments.dial(
    'standby-torque',
    [-0.171, row, gauge],
    0.027,
    'propNormalized',
    [
      [0, -2.3],
      [25, 2.3],
    ],
    [0, 5, 10, 15, 20, 25],
    'TRQ X100',
    {
      reads: [
        [0, 0],
        [0.6, 4],
        [0.9, 14],
        [1, 18.5],
      ],
      bands: [[0, 20.2, '#3d9552']],
      marks: [[24, '#d74437']],
    },
  );
  whiskyCompass(cabin, 'Caravan', instruments, {
    at: [0, 2.447, 2.3],
    mount: [0, 2.475, 2.33],
  });

  // Switches left of and below the pilot's display, each row under its legend.
  const legend = (text, x, y, h = 0.0045, material = ink) =>
      d.text(text, [x, y, z - 0.001], h, Math.PI, material),
    bank = (title, names, x0, y, dx) => {
      toggles(
        d,
        names.map((_, i) => [x0 - i * dx, y]),
        z,
        { metal: m.metal, length: 0.021 },
      );
      names.forEach((name, i) => {
        legend(name, x0 - i * dx, y + 0.0195, 0.0048);
      });
      if (!title) return;
      const middle = x0 - ((names.length - 1) * dx) / 2;
      legend(title, middle, y + 0.033, 0.0055);
      d.add(new T.PlaneGeometry(names.length * dx - 0.004, 0.0008).rotateY(Math.PI), ink, [
        middle,
        y + 0.0275,
        z - 0.0007,
      ]);
    };
  bank('POWER', ['BATT', 'EXT', 'GEN'], 0.622, 2.222, 0.032);
  bank(undefined, ['', 'IGN', 'BOOST'], 0.622, 2.162, 0.032);
  bank('LIGHTS', ['L LDG', 'R LDG', 'TAXI', 'STROBE', 'BCN', 'NAV'], 0.624, 2.07, 0.0335);
  bank('ANTI-ICE', ['PITOT', 'STALL', 'PROP', 'BOOT', 'W SHLD'], 0.624, 2.0, 0.0335);
  // The engine starter is the guarded switch at the outboard end of the second row.
  const starter = group(cabin, 'Caravan-starter', [0.622, 2.162, z - 0.004]),
    starterKit = detailKit(starter, starter.name);
  switchGeometry(starterKit, { style: 'toggle', palette: P });
  d.add(place(roundedBox([0.027, 0.036, 0.004], 0.002, 1, 1), [0.622, 2.162, z - 0.001]), black);
  legend('START', 0.622, 2.186, 0.004);
  starter.userData.aircraftControl = {
    action: 'engine',
    motion: { property: 'rotation', axis: 'x', scale: -0.5 },
  };
  starterKit.finish();
  const parkingBrake = group(cabin, 'Caravan-parking-brake', [0.602, 1.936, z - 0.003]),
    bd = detailKit(parkingBrake, parkingBrake.name);
  parkingBrakeGeometry(bd, { style: 'tee', palette: { ...P, red: black }, scale: 1.1 });
  parkingBrake.userData.aircraftControl = {
    action: 'brake',
    motion: { property: 'position', axis: 'z', scale: -0.022 },
  };
  bd.finish();
  legend('PARK BRAKE', 0.602, 1.962, 0.0045);
  // Lighting dimmers right of the wheel, and the two pull handles beside the quadrant.
  rotaryKnobs(
    d,
    [0.3, 0.262, 0.224].map((x) => [x, 2.012]),
    z,
    { knob: m.dark, ink, radius: 0.0105 },
  );
  for (const [text, x] of [
    ['PANEL', 0.3],
    ['FLOOD', 0.262],
    ['SW/CB', 0.224],
  ])
    legend(text, x, 2.032, 0.004);
  const pull = (x, y, colour, text) => {
    d.add(bar([x, y, z], [x, y, z - 0.026], 0.0045, 8), m.metal);
    d.add(place(roundedBox([0.044, 0.015, 0.014], 0.005, 1, 2), [x, y, z - 0.03]), colour);
    legend(text, x, y + 0.02, 0.004);
  };
  pull(0.262, 1.944, black, 'INERTIAL SEP');
  pull(0.178, 1.944, red, 'FUEL SHUTOFF');
  // Cabin heat, the map box and the hour meter on the right side.
  bank('CABIN HEAT', ['BLEED', 'MIX', 'FAN'], -0.205, 1.995, 0.032);
  rotaryKnobs(d, [[-0.312, 1.996]], z, { knob: m.dark, ink, radius: 0.0125 });
  legend('TEMP', -0.312, 2.018, 0.004);
  d.add(place(roundedBox([0.21, 0.098, 0.005], 0.004, 1, 1), [-0.523, 1.977, z - 0.001]), face);
  d.add(place(roundedBox([0.026, 0.01, 0.009], 0.003, 1, 1), [-0.523, 2.012, z - 0.006]), m.metal);
  d.text('GRAND CARAVAN EX', [-0.523, 1.968, z - 0.0042], 0.0095, Math.PI, black);
  d.add(place(roundedBox([0.046, 0.026, 0.006], 0.003, 1, 1), [-0.59, 2.2, z - 0.002]), black);
  d.text('3127 4', [-0.59, 2.2, z - 0.0058], 0.009, Math.PI, ink);
  legend('FLIGHT HOURS', -0.59, 2.22, 0.004);
  rocker(d, { at: [-0.59, 2.15, z], size: [0.013, 0.024], colour: red, frame: black });
  legend('ELT', -0.59, 2.173, 0.004);
  panelScrews(
    d,
    [
      [0.61, 2.28],
      [0.54, 2.33],
      [0.36, 2.36],
      [0.16, 2.366],
      [-0.16, 2.366],
      [-0.36, 2.36],
      [-0.54, 2.33],
      [-0.61, 2.28],
      [0.645, 2.125],
      [0.38, 2.12],
      [0.645, 1.925],
      [0.43, 1.925],
      [0.135, 2.012],
      [-0.2, 2.125],
      [-0.4, 2.06],
      [-0.645, 2.06],
      [-0.4, 1.925],
      [-0.2, 1.925],
    ],
    z,
    m.metal,
  );

  // The control quadrant: a drum the levers ride over, on a pedestal down to the floor.
  const axis = [1.79, 2.4],
    drum = 0.155,
    onDrum = (angle, r = drum) => [axis[0] + Math.cos(angle) * r, axis[1] - Math.sin(angle) * r];
  consoleBlock(d, {
    width: 0.236,
    profile: [
      [2.655, 1.9],
      [2.46, 1.93],
      ...[0.3, 0.55, 0.8, 1.05, 1.3, 1.55, 1.8].map((a) => onDrum(a).toReversed()),
      [2.215, 1.65],
      [2.165, 1.5],
      [2.15, 1.42],
      [2.14, floor - 0.01],
      [2.655, floor - 0.01],
    ],
    material: quadrant,
  });
  // Bolted end rings, as on the photographed drum.
  for (const x of [-0.119, 0.119])
    d.add(
      place(
        lathe(
          [
            [drum - 0.03, 0],
            [drum - 0.028, 0.004],
            [drum + 0.002, 0.004],
            [drum + 0.004, 0],
          ],
          40,
        ),
        [x, ...axis],
        [0, 0, x > 0 ? -Math.PI / 2 : Math.PI / 2],
      ),
      m.dark,
    );
  for (const [x, name, action, reach] of [
    [0.078, 'POWER', 'power', 0.115],
    [0.022, 'PROP', 'prop', 0.1],
    [-0.032, 'FUEL COND', 'condition', 0.1],
    [-0.085, 'FLAPS', 'flap', 0.085],
  ]) {
    // A dark slot over the drum, then the lever pivoted on its axle.
    surface(
      d,
      Array.from({ length: 9 }, (_, i) => {
        const [y, zz] = onDrum(0.42 + i * 0.14, drum + 0.0012);
        return [-0.006, 0.006].map((dx) => [x + dx, y, zz]);
      }),
      black,
      { toward: (_, y, zz) => [0, y - axis[0], zz - axis[1]] },
    );
    const g = group(cabin, `Caravan-lever-${action}`, [x, ...axis]),
      // The library levers stand on +Y; the arm leans them back over the drum.
      arm = group(g, `${g.name}-arm`);
    arm.rotation.x = action === 'flap' ? -0.62 : action === 'power' ? -1.42 : -0.72;
    const dd = detailKit(arm, g.name),
      rim = placedKit(dd, [0, drum - 0.012, 0]);
    if (action === 'flap')
      flapSelectorGeometry(rim, { style: 'lever', height: reach, scale: 0.72, palette: P });
    else if (action === 'condition') {
      // The fuel condition lever's round red knob, banded white.
      rim.add(place(new T.BoxGeometry(0.008, reach, 0.016), [0, reach / 2, 0]), m.metal);
      const knob = [
        [0.008, 0],
        [0.019, 0.006],
        [0.021, 0.02],
        [0.017, 0.034],
        [0, 0.038],
      ].map(([r, y]) => [r, reach - 0.012 + y]);
      rim.add(lathe(knob, 16), dd.red);
      for (const y of [0.004, 0.012])
        rim.add(
          place(new T.CylinderGeometry(0.0213, 0.0211, 0.0022, 16, 1, true), [0, reach + y, 0]),
          ink,
        );
    } else
      leverGeometry(rim, {
        style: action === 'power' ? 'power-turboprop' : 'prop',
        height: reach,
        palette: { ...P, blue: propBlue },
      });
    dd.finish();
    if (action === 'power' || action === 'flap')
      bindings.push({
        node: g.name,
        source: action === 'power' ? 'power' : 'flapPosition',
        property: 'rotation',
        axis: 'x',
        scale: action === 'power' ? 0.8 : -0.75,
      });
    const [ly, lz] = onDrum(1.68, drum + 0.0025);
    d.text(name, [x, ly, lz], 0.006, Math.PI, ink);
  }
  // The elevator trim wheel, the big black disc at the quadrant's left end.
  trimWheel(d, { at: [0.143, 1.79, 2.36], radius: 0.128, width: 0.03, material: black, mark: ink });
  d.add(
    place(new T.CylinderGeometry(0.02, 0.02, 0.05, 14).rotateZ(Math.PI / 2), [0.14, 1.79, 2.36]),
    m.metal,
  );
  // Rudder trim across the pedestal under the levers, and its legend.
  d.add(new T.CylinderGeometry(0.036, 0.036, 0.016, 24), black, [0, 1.6, 2.212]);
  d.text('RUDDER TRIM', [0, 1.632, 2.2055], 0.0065, Math.PI, ink);

  // The wheels ride about 19 cm aft of their rubber boots (FedEx 208B cockpit photograph: 10 to
  // 20 cm of tube between boot and hub). The tube runs 14 cm on into the panel so full back
  // stick never draws it out.
  for (const u of [480, 1230]) {
    const x = px(u),
      // Pivoted at the wheel, not at the panel: the moving map skips a screen that a turning part
      // pivoted within 4 cm of its glass could sweep, and from there the wheels reach the MFD.
      g = group(cabin, `Caravan-yoke-${u}`, [x, 2.11, 2.19]),
      dd = detailKit(g, g.name);
    caravanYoke(dd, { ...P, red: dd.red }, 0, 0.4);
    // The rubber boot where the control tube leaves the panel.
    d.add(
      place(
        lathe(
          [
            [0.036, 0],
            [0.031, 0.007],
            [0.033, 0.013],
            [0.026, 0.021],
            [0.028, 0.027],
            [0.02, 0.035],
            [0.017, 0.04],
          ],
          16,
        ),
        [x, 2.102, z - 0.002],
        [-Math.PI / 2, 0, 0],
      ),
      P.tread,
    );
    dd.text('CESSNA', [0, 0.012, -0.0245], 0.0065, Math.PI, m.dark);
    dd.finish();
    bindings.push(
      { node: g.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.65 },
      { node: g.name, source: 'pitchInput', property: 'position', axis: 'z', scale: -0.05 },
    );
  }

  // Firewall kick panel behind the pedals, the floor trimmed to the skin, and the bulkhead behind
  // the last row.
  const firewall = [floor, 1.45, 1.6, 1.75, 1.93].map((y) => [wall(2.66, y) - 0.015, y]);
  sheet(
    d,
    [
      ...firewall.map(([x, y]) => [x, y, 2.66]),
      ...firewall.toReversed().map(([x, y]) => [-x, y, 2.66]),
    ],
    quadrant,
    [0, 0, -1],
  );
  fittedFloor(d, m.rings, carpet, { y: floor, front: 2.675, back: -3.675, width: 1.6 });
  sheet(
    d,
    ringAt(m.rings, -3.69).map(([x, y]) => [x * 0.982, 1.96 + (y - 1.96) * 0.982, -3.69]),
    side,
    [0, 0, 1],
  );

  // Black leather crew seats on their tracks; simpler ones for the ten passengers.
  const hide = {
    cushion: leather,
    trim: welt,
    shell: welt,
    pad: welt,
    metal: m.metal,
    strap: belt,
    buckle: m.metal,
  };
  for (const x of [-0.4, 0.4]) {
    crewSeat(d, 'airline', {
      at: [x, 1.7, 1.5],
      width: 0.46,
      floor: 1.7 - floor,
      armrests: x > 0 ? 'right' : 'left',
      palette: hide,
    });
    // The gathered pocket on the seat's back.
    d.add(
      place(roundedBox([0.36, 0.24, 0.026], 0.012, 1, 2), [x, 1.93, 1.31], [-0.16, 0, 0]),
      leather,
    );
    d.add(
      place(roundedBox([0.365, 0.02, 0.034], 0.008, 1, 2), [x, 2.045, 1.289], [-0.16, 0, 0]),
      welt,
    );
  }
  for (const zz of [0.18, -0.77, -1.72, -2.67, -3.45])
    for (const x of [-1, 1]) {
      rowSeat(d, {
        at: [x * Math.min(0.46, wall(zz - 0.1, 1.8) - 0.3), 1.73, zz],
        floor: 1.73 - floor,
        width: 0.46,
        back: 0.58,
        fabric,
        metal: m.metal,
        belt: zz > -1 ? belt : undefined,
      });
    }

  caravanLiner(d, m, { shell, side, floor, wall });
  // Side panels: a moulded card with an armrest from the firewall past each crew door, then a
  // ledge the length of the cabin.
  const doorSill = (zz) => (zz > 1.95 ? 1.978 + (zz - 1.95) * 0.066 : 1.978) - 0.03,
    arm = 1.885,
    rows = armrestRows(arm);
  for (const s of [-1, 1]) {
    wallPanel(sideTrim, {
      side: s,
      wall,
      inset: 0.014,
      material: side,
      split: [11, shell],
      zs: panelStations(2.43, 1.175, [1.72, 1.68, 1.64, 1.26, 1.22]),
      ys: (zz) => rows(floor + 0.004, doorSill(zz)),
      depth: armrestDepth({
        front: 2.43,
        back: 1.175,
        bottom: floor,
        top: doorSill,
        armrest: { y: arm, from: 1.2, to: 1.74, reach: 0.06 },
      }),
    });
    mapPocket(sideTrim, {
      side: s,
      wall,
      front: 1.64,
      back: 1.27,
      bottom: 1.44,
      top: 1.63,
      inset: 0.028,
      material: side,
      dark: matt,
    });
    // Door lever ahead of the armrest.
    const x = s * (wall(1.88, 1.9) - 0.03);
    sideTrim.add(place(roundedBox([0.008, 0.05, 0.15], 0.003, 1, 2), [x, 1.895, 1.86]), matt);
    sideTrim.add(
      place(roundedBox([0.012, 0.019, 0.12], 0.005, 1, 2), [x - s * 0.016, 1.895, 1.85]),
      m.metal,
    );
    const stations = [1.17, 0.63, 0, -0.9, -1.75, -2.38, -2.99, -3.68];
    surface(
      d,
      stations.map((zz) =>
        [
          [floor, 0.012],
          [1.62, 0.02],
          [1.8, 0.03],
          [1.86, 0.062],
          [1.88, 0.062],
          [1.892, 0.05],
          [1.9, 0.022],
          [1.985, 0.014],
        ].map(([y, out]) => [s * (wall(zz, y) - out), y, zz]),
      ),
      side,
      { toward: (x) => [-x, 0.02, 0], crease: 40 },
    );
  }
  // The circuit breaker panel stands in the pilot's side wall, ahead of the door.
  const breakerWall = {
    add: (geometry, material, [x, y, dz] = [0, 0, 0]) =>
      d.add(
        place(
          geometry.translate(x, y, dz),
          [wall(2.17, 1.7) - 0.037, 1.71, 2.17],
          // Turned with the wall, which closes in toward the cowl.
          [0, Math.PI / 2 - 0.078, 0],
        ),
        material,
      ),
  };
  breakerWall.add(roundedBox([0.36, 0.3, 0.012], 0.004, 1, 1), face);
  breakers(
    breakerWall,
    Array.from({ length: 36 }, (_, i) => [
      0.152 - (i % 9) * 0.038,
      0.105 - Math.floor(i / 9) * 0.052,
    ]),
    -0.006,
    { collar: m.metal, button: black, ink, radius: 0.0056 },
  );
  for (let i = 0; i < 5; i++)
    breakerWall.add(new T.PlaneGeometry(0.33, 0.001).rotateY(Math.PI), ink, [
      0,
      0.121 - i * 0.052,
      -0.0068,
    ]);

  // The headliner drops in a soffit over the side windows, clear of the wing's root.
  headliner(
    d,
    [1.7, 1.45, 1.18, 0.9, 0.63, 0, -0.9, -1.75, -2.38, -2.99, -3.68].map((zz) => {
      const w = wall(zz, 2.4) - 0.013,
        low = zz > 1.1 ? 2.52 : 2.385,
        top = (x) => roof(zz, x) - 0.02;
      return {
        z: zz,
        half: [
          [0, top(0)],
          [w * 0.4, top(w * 0.4)],
          [w * 0.68, top(w * 0.68) - 0.006],
          [w * 0.8, top(w * 0.8) - 0.03],
          [Math.min(w * 0.875, 0.748), Math.min(top(w * 0.875) - 0.03, 2.6)],
          [Math.min(w * 0.93, 0.752), 2.545],
          [w, Math.min(2.49, low + 0.06)],
          [w, low],
        ],
      };
    }),
    shell,
  );
  // A swivelling air outlet in the ceiling.
  const outlet = (at, r) => {
    d.add(
      place(
        lathe(
          [
            [r * 1.08, 0],
            [r * 0.96, r * 0.22],
            [r * 0.8, r * 0.04],
            [0, r * 0.04],
          ],
          14,
        ),
        at,
        [Math.PI, 0, 0],
      ),
      matt,
    );
    d.add(new T.BoxGeometry(r * 1.5, r * 0.2, r * 0.18), m.metal, [at[0], at[1] - r * 0.1, at[2]]);
  };
  // Overhead console: two fuel tank selectors between two outlets.
  const plate = roof(1.5, 0) - 0.034;
  d.add(place(roundedBox([0.46, 0.034, 0.27], 0.014, 1, 3), [0, plate, 1.5]), side);
  for (const s of [-1, 1]) {
    d.add(new T.CylinderGeometry(0.036, 0.04, 0.012, 24), matt, [s * 0.075, plate - 0.022, 1.52]);
    d.add(
      place(roundedBox([0.017, 0.024, 0.078], 0.006, 1, 2), [s * 0.075, plate - 0.036, 1.515]),
      red,
    );
    outlet([s * 0.175, plate - 0.016, 1.5], 0.028);
    // Air outlets in raised oval mouldings behind each crew seat.
    const y = roof(1.0, 0.42) - 0.026;
    d.add(place(roundedBox([0.24, 0.022, 0.13], 0.01, 1, 3), [s * 0.42, y, 1.0]), side);
    for (const dx of [-0.055, 0.055]) outlet([s * 0.42 + dx, y - 0.011, 1.0], 0.03);
    sunVisor(d, {
      at: [s * 0.38, 2.655, 1.63],
      size: [0.36, 0.15],
      rotation: [-0.06, 0, 0],
      material: matt,
      metal: m.metal,
    });
    // Reading lamp and air outlet over each passenger row.
    for (const zz of [0.25, -0.7, -1.65, -2.6]) {
      const yy = roof(zz, 0.5) - 0.03;
      d.add(place(roundedBox([0.13, 0.02, 0.2], 0.009, 1, 2), [s * 0.5, yy, zz]), side);
      d.add(new T.CylinderGeometry(0.026, 0.03, 0.012, 12), matt, [s * 0.5, yy - 0.014, zz]);
    }
  }
  const legends = group(cabin, 'Caravan-overhead-legends', [0, plate - 0.0176, 1.5]);
  legends.rotation.x = -Math.PI / 2;
  const ld = detailKit(legends, legends.name);
  for (const [text, x, y] of [
    ['FUEL TANK SELECTORS', 0, 0.082],
    ['LEFT', 0.075, -0.034],
    ['RIGHT', -0.075, -0.034],
  ])
    ld.text(text, [x, y, -0.0005], 0.008, Math.PI, black);
  ld.finish();

  // Rudder pedals with toe brakes for both seats. Right rudder pushes the right pedal (-X) of
  // each pair forward.
  for (const s of [-1, 1])
    for (const off of [-0.1, 0.1]) {
      const pedal = group(cabin, `Caravan-pedal-${s}-${off < 0 ? 'a' : 'b'}`, [
          s * 0.4 + off,
          1.455,
          2.43,
        ]),
        pk = detailKit(pedal, pedal.name);
      caravanPedal(pk, P, Math.sign(off));
      pk.finish();
      bindings.push({
        node: pedal.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        scale: off < 0 ? 0.035 : -0.035,
      });
    }
  d.finish();
  sideTrim.finish();
  finishCockpit(cabin, (mesh) => {
    if (
      [shell, side, leather, welt, fabric, matt, carpet].some((x) => x.name === mesh.material.name)
    )
      return 'vinyl';
  });
  return { nodes: ['cockpit'], sources, derived, bindings };
}
