/** MV-22B, from the USAF rescue arrangement and cited cockpit photography.
 * Geometry is original; dimensions without an independent drawing remain estimates. */
import { cockpitBulkhead, cockpitLiner, dashboardCover } from './cockpit-fit.mjs';
import {
  bar,
  lathe,
  loftUp,
  partPalette,
  place,
  roundedBox,
  contour as section,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { ventOutlet } from './ga-interior.mjs';
import { artDisc, artLine } from './gauge-atlas.mjs';
import { glassScreen } from './glass-screens.mjs';
import { breakers, centreConsole, slingSeat, switchPanel } from './heli-cockpit.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
import { placard } from './light-heli-cabin.mjs';
import {
  beveledBox,
  cleanGeometry,
  detailKit,
  ellipsoid,
  group,
  loft,
  mat,
  outline,
  quad,
  sheet,
  T,
  wing,
} from './mesh-kit.mjs';

/** The Osprey's centre stick (cockpit photographs): a rubber boot, a straight shaft and a grip
 * leaning forward under a broad switch head (trim hat, force-trim release, the red
 * disconnect), the trigger in front. Pivot at the origin, +Y up, +Z forward. */
function v22Stick(d, P, { height, rake }) {
  d.add(
    lathe(
      [
        [0, 0],
        [0.05, 0],
        [0.047, 0.016],
        [0.036, 0.026],
        [0.034, 0.04],
        [0.024, 0.052],
        [0.022, 0.064],
        [0.016, 0.085],
        [0.015, 0.095],
        [0, 0.095],
      ],
      18,
      28,
    ),
    P.tread,
  );
  const top = [0, height, rake];
  d.add(bar([0, 0.09, 0], top, 0.013, 14, 0.012), P.black);
  const grip = [
    [
      P.grip,
      loftUp([
        { y: 0, points: section(0, 0, 0.019, 0.022, 16, 2.2) },
        { y: 0.05, points: section(0, 0.006, 0.021, 0.025, 16, 2.2) },
        { y: 0.095, points: section(0, 0.014, 0.022, 0.027, 16, 2.3) },
        { y: 0.12, points: section(0, 0.02, 0.03, 0.033, 16, 2.8) },
        { y: 0.142, points: section(0, 0.022, 0.03, 0.032, 16, 2.8) },
        { y: 0.152, points: section(0, 0.022, 0.018, 0.02, 16, 2.4) },
      ]),
    ],
    [P.black, new T.CylinderGeometry(0.007, 0.007, 0.008, 12).translate(0.008, 0.154, 0.016)],
    [P.black, roundedBox([0.01, 0.008, 0.01], 0.002).translate(-0.014, 0.151, 0.03)],
    [
      P.red,
      new T.CylinderGeometry(0.0055, 0.0055, 0.006, 12)
        .rotateZ(Math.PI / 2)
        .translate(0.03, 0.13, 0.02),
    ],
    [P.black, roundedBox([0.009, 0.012, 0.01], 0.002).translate(-0.03, 0.128, 0.014)],
    [
      P.black,
      tube(
        [
          [0, 0.112, 0.045],
          [0, 0.098, 0.056],
          [0, 0.084, 0.05],
        ],
        0.0055,
        10,
      ),
    ],
  ];
  for (const [material, geometry] of grip)
    d.add(place(geometry, top, [Math.atan2(rake, height) + 0.18, 0, 0]), material);
}
/** The thrust control lever (TCL): an arm out of its quadrant to a broad, canted grip whose
 * switches face the pilot; the nacelle thumbwheel is its own node. Pivot at the origin. */
function v22ThrustLever(d, P, side) {
  d.add(
    tube(
      [
        [0, 0, 0],
        [0, 0.16, 0.07],
        [0, 0.27, 0.14],
      ],
      0.014,
      14,
    ),
    P.alloy,
  );
  const head = [0, 0.3, 0.16],
    cant = [-0.35, 0, 0];
  d.add(
    place(
      loftUp([
        { y: -0.04, points: section(0, 0, 0.026, 0.035, 16, 2.6) },
        { y: 0.0, points: section(side * 0.004, -0.004, 0.034, 0.05, 16, 2.6) },
        { y: 0.035, points: section(side * 0.006, -0.008, 0.035, 0.055, 16, 2.8) },
        { y: 0.055, points: section(side * 0.004, -0.01, 0.028, 0.047, 16, 2.6) },
        { y: 0.062, points: section(side * 0.004, -0.01, 0.016, 0.028, 16, 2.4) },
      ]),
      head,
      cant,
    ),
    P.grip,
  );
  for (const [x, y, z] of [
    [-0.02, 0.058, -0.02],
    [0.0, 0.06, 0.012],
    [-0.03, 0.03, -0.045],
  ])
    d.add(
      place(roundedBox([0.012, 0.01, 0.012], 0.003).translate(x * side, y, z), head, cant),
      P.black,
    );
  d.add(
    place(
      new T.CylinderGeometry(0.005, 0.005, 0.006, 12).translate(-side * 0.012, 0.062, -0.03),
      head,
      cant,
    ),
    P.red,
  );
}
export const mv22Frame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 1.27,
  cy: 1.9,
  ry: 1.3,
  cabinZ: 5.85,
  // The crew door is on the right, behind the cockpit.
  boards: -1,
  cabinWidth: 2.1,
  // The aircraft commander's seat is the right one, as in helicopters.
  eye: [-0.62, 2.65, 5.85],
  panelZ: 6.65,
  floor: 1.05,
});
const rect = (x, y, w, h, z) => [
  [x - w / 2, y - h / 2, z],
  [x + w / 2, y - h / 2, z],
  [x + w / 2, y + h / 2, z],
  [x - w / 2, y + h / 2, z],
];
function hingedWing(root, name, stations, material, bindings, source, scale) {
  const a = stations[0],
    b = stations.at(-1),
    mount = group(root, `${name}-mount`, a.slice(0, 3)),
    g = group(mount, name);
  mount.quaternion.setFromUnitVectors(
    new T.Vector3(1, 0, 0),
    new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(),
  );
  const inv = new T.Matrix4()
      .compose(mount.position, mount.quaternion, new T.Vector3(1, 1, 1))
      .invert(),
    temp = new T.Group(),
    d = detailKit(temp, name);
  wing(d, stations, material);
  d.finish();
  for (const n of [...temp.children]) {
    n.traverse((m) => {
      if (m.isMesh) m.geometry.applyMatrix4(inv);
    });
    g.add(n);
  }
  bindings.push({ node: name, source, property: 'rotation', axis: 'x', scale });
}
/** Proprotor blade sections along the span (blade +Y), as loft rings in a z = span frame:
 * broad inboard (0.9 m chord just outside the spinner), tapering to a swept tip, with about
 * 44 degrees of nonlinear twist. The leading edge leads the rotation (-side X) and pitches
 * toward the thrust (+Z). Each station: radius, chord, thickness ratio, pitch-axis chord fraction. */
function bladeSections(side) {
  const foil = [
    [0, 0],
    [0.05, 0.42],
    [0.2, 0.62],
    [0.45, 0.5],
    [0.8, 0.2],
    [1, 0],
    [0.8, -0.1],
    [0.45, -0.25],
    [0.2, -0.32],
    [0.05, -0.25],
  ];
  return [
    [0.35, 0.34, 0.5, 0.4],
    [0.62, 0.62, 0.28, 0.38],
    [0.95, 0.84, 0.19, 0.36],
    [1.1, 0.86, 0.175, 0.355],
    [1.4, 0.88, 0.15, 0.35],
    [2.2, 0.82, 0.12, 0.35],
    [3.2, 0.74, 0.105, 0.35],
    [4.2, 0.66, 0.095, 0.35],
    [5.0, 0.6, 0.09, 0.35],
    [5.5, 0.55, 0.085, 0.35],
    [5.72, 0.46, 0.08, 0.22],
    [5.8, 0.24, 0.08, 0.05],
  ].map(([r, c, tc, axis]) => {
    const pitch = ((3 + 44 * Math.pow((5.8 - r) / 5.45, 1.6)) * Math.PI) / 180,
      cos = Math.cos(pitch),
      sin = Math.sin(pitch);
    return {
      z: r,
      // Blade frame (x, r, z) is authored as loft (x, -z) at z = r, then turned upright.
      points: foil.map(([u, v]) => {
        const lead = (axis - u) * c,
          n = (v * tc * c) / 0.94;
        return [-side * lead * cos + side * n * sin, -(lead * sin + n * cos)];
      }),
    };
  });
}
export function buildMV22(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('MV22-airframe', '#89989a', { side: T.DoubleSide }),
    dark = mat('MV22-trim', '#253238', { side: T.DoubleSide }),
    metal = mat('MV22-alloy', '#a9b1b3', { metalness: 0.7 }),
    seam = mat('MV22-seams', '#58696c'),
    rubber = mat('MV22-tires', '#171b1e'),
    // Tinted like the photos' dark cockpit panes, still clear enough to fly through.
    glass = mat('MV22-glass', '#4b636c', {
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    });
  const d = detailKit(root, 'MV22-exterior'),
    bindings = [],
    rotors = [],
    enginePoints = [];
  // Side-profile coordinates in the 1780px-wide rescue-manual raster. The illustrated
  // section widths are reconstructed from the independent frontal photo and plan view.
  const ppm = 1222 / 17.48,
    sz = (u) => 8.74 - (u - 318) / ppm,
    sy = (v) => (1162 - v) / ppm;
  const sections = [
    [318, 0.04, 1071, 1057],
    [352, 0.39, 1116, 1048],
    [400, 0.99, 1127, 1032],
    [450, 1.15, 1130, 966],
    [525, 1.25, 1130, 952],
    [660, 1.27, 1127, 947],
    [850, 1.27, 1123, 936],
    [1100, 1.25, 1116, 943],
    [1250, 1.15, 1090, 938],
    [1380, 0.95, 991, 920],
    [1480, 0.8, 947, 918],
    [1540, 0.03, 929, 924],
  ];
  const rings = sections.map(([u, w, b, t]) => {
    const top = sy(t),
      bottom = sy(b),
      h = top - bottom;
    return {
      z: sz(u),
      points: [
        [0, top],
        [w * 0.55, top - h * 0.025],
        [w * 0.88, top - h * 0.12],
        [w, top - h * 0.3],
        [w, bottom + h * 0.3],
        [w * 0.87, bottom + h * 0.1],
        [w * 0.5, bottom + h * 0.025],
        [0, bottom],
        [-w * 0.5, bottom + h * 0.025],
        [-w * 0.87, bottom + h * 0.1],
        [-w, bottom + h * 0.3],
        [-w, top - h * 0.3],
        [-w * 0.88, top - h * 0.12],
        [-w * 0.55, top - h * 0.025],
      ],
    };
  });
  // Broad rounded radome (Commons line drawing plan: half width 0.6 m at 0.45 m and 0.9 m at
  // 0.95 m behind the tip) blending from the cockpit section into a round, slightly low tip.
  // Rows: metres behind the tip, half width, keel, crown, roundness (0 = cockpit section).
  const cockpitRing = rings[2],
    [cw, cb, ct] = [0.99, sy(1127), sy(1032)],
    radome = [
      [0, 0, 1.33, 1.33, 1],
      [0.04, 0.15, 1.12, 1.46, 1],
      [0.12, 0.27, 0.95, 1.51, 0.9],
      [0.25, 0.43, 0.8, 1.56, 0.8],
      [0.45, 0.61, 0.68, 1.625, 0.65],
      [0.7, 0.78, 0.59, 1.7, 0.45],
      [0.95, 0.91, 0.535, 1.78, 0.25],
    ].map(([s, w, b, t, k]) => ({
      z: sz(318) - s,
      points: cockpitRing.points.map(([x, y]) => {
        const u = x / cw,
          v = (2 * (y - cb)) / (ct - cb) - 1,
          a = Math.atan2(u, v),
          q = [u + (Math.sin(a) - u) * k, v + (Math.cos(a) - v) * k];
        return [q[0] * w, b + ((q[1] + 1) / 2) * (t - b)];
      }),
    })),
    hull = [...radome, ...rings.slice(2)];
  loft(d, hull, paint, { skip: (i, j) => i >= 7 && i < 10 && (j < 3 || j >= 11) });
  const p = (i, j) => [...rings[i].points[(j + 14) % 14], rings[i].z];
  const bot = [
      [0, 2.13, 7.22],
      [0.81, 2.13, 7.1],
      [1.17, 2.14, 6.22],
      [1.25, 2.13, 5.45],
    ],
    top = [
      [0, 3.01, 6.42],
      [0.77, 3.0, 6.34],
      [1.11, 3.05, 5.94],
      [1.22, 3.02, 5.45],
    ];
  for (const side of [-1, 1]) {
    const b = bot.map((q) => [side * q[0], q[1], q[2]]),
      t = top.map((q) => [side * q[0], q[1], q[2]]);
    // Deck from the nose and side skin up to the windscreen base, as an explicit strip between
    // the two chains: a free triangulation of this warped outline cut through the cockpit.
    const o = [
      p(2, 0),
      p(2, side),
      p(2, 2 * side),
      p(2, 3 * side),
      p(3, 3 * side),
      p(4, 3 * side),
      p(5, 3 * side),
    ];
    for (const tri of [
      [o[0], o[1], b[0]],
      [o[1], b[1], b[0]],
      [o[1], o[2], b[1]],
      [o[2], o[3], b[1]],
      [o[3], o[4], b[1]],
      [o[4], b[2], b[1]],
      [o[4], o[5], b[2]],
      [o[5], b[3], b[2]],
      [o[5], o[6], b[3]],
    ])
      sheet(d, tri, paint, [side * 0.4, 0.7, 0.5]);
    sheet(d, [...t, p(5, 2 * side), p(5, side), p(5, 0)], paint, [side * 0.3, 1, 0]);
    quad(d, b[3], t[3], p(5, 2 * side), p(5, 3 * side), paint, [side, 0, 0]);
    for (let j = 0; j < 3; j++) {
      quad(d, b[j], b[j + 1], t[j + 1], t[j], glass, [side * 0.4, 0.4, 1]);
      outline(d, [b[j], b[j + 1], t[j + 1], t[j]], 0.022, dark);
    }
    d.rod([side * 0.35, 2.17, 7.2], [side * 0.65, 2.58, 6.8], 0.012, dark);
    d.rod([side * 0.65, 2.58, 6.8], [side * 0.81, 2.86, 6.49], 0.01, dark);
    // Tinted chin window low on the nose side, below the side windscreen (Balikatan photo),
    // laid on the flat skin panel between the radome joint and the cockpit section.
    const wall = (z, y) => {
      const a = p(2, 3 * side),
        c = p(3, 3 * side),
        u = (a[2] - z) / (a[2] - c[2]);
      return [a[0] + (c[0] - a[0]) * u + side * 0.004, y, z];
    };
    sheet(
      d,
      [
        [7.45, 1.34],
        [7.4, 1.52],
        [7.02, 1.8],
        [7.07, 1.56],
      ].map(([z, y]) => wall(z, y)),
      dark,
      [side, 0, 0],
    );
  }
  // Main-gear/fuel sponsons, tapering toward both ends. Head-on (line drawing, Balikatan photo)
  // their top slopes down and outboard from the fuselage side to a rounded outer edge above a
  // flat bottom, rather than a round pontoon: unit section, inboard (-1) to outboard (+1).
  const sponson = [
    [-1, 1],
    [-0.5, 0.8],
    [0, 0.58],
    [0.4, 0.38],
    [0.7, 0.2],
    [0.89, 0.04],
    [0.98, -0.16],
    [1, -0.4],
    [0.95, -0.66],
    [0.82, -0.86],
    [0.58, -0.97],
    [0.25, -1],
    [-0.2, -1],
    [-0.6, -0.97],
    [-0.9, -0.86],
    [-1, -0.5],
  ];
  for (const side of [-1, 1]) {
    const rr = [
      [5.9, 0.04, 1.3, 0.05],
      [4.9, 0.56, 1.27, 0.5],
      [2.9, 0.93, 1.23, 0.58],
      [-0.7, 0.94, 1.23, 0.6],
      [-2.5, 0.69, 1.3, 0.48],
      [-4.35, 0.035, 1.65, 0.05],
    ].map(([z, rx, y, ry]) => ({
      z,
      points: sponson.map(([u, v]) => [side * (1.38 + u * rx), y + v * ry]),
    }));
    loft(d, rr, paint, { smooth: true });
  }
  // Wing/turntable fairing (Balikatan and ILA photos): flat, slightly inclined sides with tight
  // top edges, ramping up from the cockpit roof to wrap the wing root, then down to the crown.
  const crown = (z) => {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const a = rings[i],
      b = rings[i + 1],
      t = Math.min(1, Math.max(0, (a.z - z) / (a.z - b.z)));
    return a.points[0][1] + (b.points[0][1] - a.points[0][1]) * t;
  };
  loft(
    d,
    [
      [5.35, 0.01, 0.5],
      [4.7, 3.3, 0.66],
      [3.9, 3.6, 0.78],
      [3.1, 3.82, 0.84],
      [2.5, 3.84, 0.85],
      [1.6, 3.7, 0.85],
      [0.9, 3.6, 0.84],
      [0, 3.42, 0.78],
      [-0.8, 3.24, 0.66],
      [-1.5, 0.01, 0.5],
    ].map(([z, top, w]) => {
      const c = crown(z),
        y = Math.max(top, c + 0.01),
        foot = c - 0.32,
        r = Math.min(0.1, (y - foot) * 0.3),
        arc = [0.25, 0.5, 0.75].map((k) => {
          const a = (k * Math.PI) / 2;
          return [w - r + Math.sin(a) * r, y - r + Math.cos(a) * r];
        });
      return {
        z,
        points: [
          [-0.98, foot],
          [-w, y - r],
          ...arc.map(([x, q]) => [-x, q]).reverse(),
          [-w + r, y],
          [0, y],
          [w - r, y],
          ...arc,
          [w, y - r],
          [0.98, foot],
        ],
      };
    }),
    paint,
    { smooth: true },
  );
  // Forward-swept wing, with substantial downward flaperons in hover. The V-22's stiff wing
  // is about 23 % thick, so the torque box stands 0.45-0.55 m deep (Balikatan close-up).
  const ws = [
    [0, 3.55, 2.8, 0.18, 0.34],
    [1.3, 3.57, 2.88, 0.31, 0.33],
    [4, 3.76, 3.24, 0.94, 0.3],
    [7.09, 3.97, 3.66, 1.6, 0.27],
  ];
  const wsAt = (x) => {
    let i = ws.findIndex((a) => a[0] >= x);
    i = Math.max(i, 1);
    const a = ws[i - 1],
      b = ws[i],
      t = (x - a[0]) / (b[0] - a[0]);
    return a.map((v, k) => v + (b[k] - v) * t);
  };
  for (const side of [-1, 1]) {
    wing(
      d,
      ws.map(([x, y, le, te, h]) => [x * side, y, le, le + (te - le) * 0.69, h]),
      paint,
    );
    for (const [j, lo, hi] of [
      [0, 1.3, 3.98],
      [1, 4.02, 7.05],
    ]) {
      const at = (x) => {
        const r = wsAt(x);
        return [x * side, r[1], r[2] + (r[3] - r[2]) * 0.69, r[3], 0.035];
      };
      hingedWing(
        root,
        `MV22-flaperon-${side}-${j}`,
        [at(lo), at(hi)],
        paint,
        bindings,
        side > 0 ? 'leftFlaperon' : 'rightFlaperon',
        -side,
      );
    }
    // Chordwise panel seams on the upper skin facet, and the dark leading-edge band.
    for (const x of [1.7, 2.8, 4, 5.4, 6.7]) {
      const [, y, le, te, h] = wsAt(x),
        box = (te - le) * 0.69;
      d.rod(
        [side * x, y + h + 0.004, le + box * 0.25],
        [side * x, y + h * 0.626 + 0.004, le + box * 0.64],
        0.006,
        seam,
      );
    }
    // The band wraps the nose of each wing panel between the fairing and the spindle: just
    // ahead of the leading edge, back to 10 % of the box chord on both facets.
    for (const [a, b] of [
      [1.3, 4],
      [4, 6.75],
    ])
      for (const f of [-1, 1]) {
        const edge = (x) => {
          const [, y, le, te, h] = wsAt(x);
          return [
            [side * x, y, le + 0.012],
            [side * x, y + f * 0.004 + (f > 0 ? h : -0.65 * h) * 0.4, le + (te - le) * 0.069],
          ];
        };
        const [fa, ba] = edge(a),
          [fb, bb] = edge(b);
        quad(d, fa, fb, bb, ba, dark, [0, f, 0.6]);
      }
    const tip = group(root, `MV22-wingtip-${side}`, [side * 6.88, 4, 2.5]),
      td = detailKit(tip, tip.name);
    td.add(new T.CylinderGeometry(0.44, 0.44, 0.28, 24).rotateZ(Math.PI / 2), metal);
    td.finish();
  }
  // Tailplane and two tall fins with short ventral extensions (Commons line drawing).
  // Their finite thickness survives close edge-on views.
  for (const side of [-1, 1]) {
    const hs = [
      [0, 3.0, -6.32, -8.55, 0.08],
      [2.77, 3.0, -6.12, -8.5, 0.06],
    ];
    wing(
      d,
      hs.map(([x, y, le, _te, h]) => [side * x, y, le, -7.85, h]),
      paint,
    );
    hingedWing(
      root,
      `MV22-elevator-${side}`,
      hs.map(([x, y, _le, te]) => [side * x, y, -7.85, te, 0.025]),
      paint,
      bindings,
      'pitchInput',
      side * 0.35,
    );
    const contour = [
      [2.77, 1.98, -6.6],
      [2.77, 2.46, -6.5],
      [2.77, 5.42, -7.3],
      [2.77, 5.4, -8.05],
      [2.77, 1.98, -8.05],
    ].map(([x, y, z]) => [side * x, y, z]);
    for (const off of [-0.075, 0.075])
      sheet(
        d,
        contour.map(([x, y, z]) => [x + off, y, z]),
        paint,
        [Math.sign(off), 0, 0],
      );
    for (let j = 0; j < contour.length; j++) {
      const a = contour[j],
        b = contour[(j + 1) % contour.length];
      quad(
        d,
        [a[0] - 0.075, a[1], a[2]],
        [b[0] - 0.075, b[1], b[2]],
        [b[0] + 0.075, b[1], b[2]],
        [a[0] + 0.075, a[1], a[2]],
        paint,
        [0, 1, 1],
      );
    }
    const g = group(root, `MV22-rudder-${side}`, [side * 2.77, 2.0, -8.05]),
      dd = detailKit(g, g.name);
    beveledBox(dd, [0.12, 3.38, 0.64], [0, 1.69, -0.32], paint, 0.025);
    dd.finish();
    bindings.push({
      node: g.name,
      source: 'yawInput',
      property: 'rotation',
      axis: 'y',
      // Right rudder swings the trailing edge right (-X).
      scale: 0.35,
    });
    ellipsoid(d, [side * 2.77, 5.43, -7.8], [0.055, 0.055, 0.1], d.red, 8);
  }
  // Nacelles are authored in airplane coordinates, then rotated as complete assemblies.
  // Each propeller retains a separate local Z rotation inside the moving nacelle.
  for (const [i, side] of [1, -1].entries()) {
    const id = `engine-${i + 1}`,
      g = group(root, `MV22-nacelle-${i + 1}`, [side * 7.09, 3.97, 2.1]),
      nd = detailKit(g, g.name);
    g.rotation.x = -Math.PI / 2;
    // Flat-faced rounded-box engine body (Patuxent River and Balikatan close-ups): near-parallel
    // faces with tight corners, a narrower exhaust box and a round neck as wide as the spinner.
    const section = (rx, ry, y, n = 3.8) =>
      Array.from({ length: 24 }, (_, j) => {
        const s = Math.sin((j * Math.PI) / 12),
          c = Math.cos((j * Math.PI) / 12);
        return [
          Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * rx,
          y + Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * ry,
        ];
      });
    // Line drawing (helicopter mode): a neck as wide as the spinner, a shoulder stepping 0.7 m
    // forward of it, a 3 m engine box tapering slightly toward a narrower exhaust box.
    const nr = [
      [-2.45, 0.44, 0.5, -0.47, 3.4],
      [-1.65, 0.47, 0.55, -0.47, 3.4],
      [-1.45, 0.55, 0.68, -0.43, 3.4],
      [-0.7, 0.68, 0.88, -0.35],
      [0.4, 0.72, 0.95, -0.31],
      [1.45, 0.72, 0.95, -0.31],
      [1.72, 0.66, 0.86, -0.25, 3.2],
      [1.95, 0.57, 0.6, 0.04, 2.4],
      [2.3, 0.5, 0.55, 0.05, 2],
    ].map(([z, rx, ry, y, n]) => ({ z, points: section(rx, ry, y, n) }));
    loft(nd, nr, paint);
    nd.box([0.7, 0.82, 0.18], [0, -0.47, -2.46], dark);
    outline(nd, rect(0, -0.47, 0.74, 0.86, -2.57), 0.022, metal);
    // Engine inlet: a deep scoop standing proud of the face that leads in hover, its rounded
    // lip open toward the proprotor just below the gearbox shoulder (Patuxent River close-up).
    const face = -0.31 - 0.95,
      lipArc = (w, p) =>
        Array.from({ length: 11 }, (_, k) => {
          const a = ((k - 5) * Math.PI) / 10,
            s = Math.sin(a);
          return [
            w * Math.sign(s) * Math.pow(Math.abs(s), 2 / 3),
            face + 0.02 - p * Math.pow(Math.cos(a), 2 / 3),
          ];
        });
    loft(
      nd,
      [
        [0.55, 0.02, 0.35],
        [0.9, 0.17, 0.58],
        [1.3, 0.29, 0.64],
        [1.6, 0.32, 0.64],
      ].map(([z, p, w]) => ({
        z,
        points: [[-w * 0.84, face + 0.35], ...lipArc(w, p), [w * 0.84, face + 0.35]],
      })),
      paint,
      { smooth: true },
    );
    sheet(
      nd,
      [...lipArc(0.55, 0.25), [0.46, face + 0.3], [-0.46, face + 0.3]].map(([x, y]) => [
        x,
        y,
        1.606,
      ]),
      dark,
      [0, 0, 1],
    );
    outline(
      nd,
      lipArc(0.6, 0.29).map(([x, y]) => [x, y, 1.61]),
      0.06,
      paint,
      false,
    );
    // Rotor axis rides near the top of the nacelle; the engine body hangs below it (airplane mode).
    for (const [z, rx, ry, cy] of [
      [-0.7, 0.686, 0.886, -0.35],
      [0.4, 0.726, 0.956, -0.31],
      [1.45, 0.726, 0.956, -0.31],
    ])
      outline(
        nd,
        section(rx, ry, cy).map(([x, y]) => [x, y, z]),
        0.007,
        seam,
      );
    // Side access panels and louvres on the parallel part of the engine box.
    const flank = (y) => 0.726 * Math.pow(1 - Math.pow(Math.abs(y + 0.31) / 0.956, 3.8), 1 / 3.8);
    for (const sideN of [-1, 1]) {
      const edge = (z, up) =>
        Array.from({ length: 7 }, (_, k) => {
          const y = up ? -0.9 + k * 0.2 : 0.3 - k * 0.2;
          return [sideN * flank(y), y, z];
        });
      outline(nd, [...edge(0.45, true), ...edge(1.4, false)], 0.007, seam);
      nd.add(new T.CircleGeometry(0.075, 12).rotateY((sideN * Math.PI) / 2), dark, [
        sideN * 0.729,
        -0.3,
        0.9,
      ]);
    }
    for (let j = 0; j < 12; j++) {
      const y = -0.75 + j * 0.06;
      nd.add(new T.SphereGeometry(0.009, 5, 3), metal, [flank(y), y, 0.2]);
    }
    nd.finish();
    bindings.push({
      node: g.name,
      source: 'thrustVector',
      property: 'rotation',
      axis: 'x',
      scale: -Math.PI / 2,
      offset: Math.PI / 2,
    });
    const rotor = group(g, `MV22-proprotor-${i + 1}`, [0, 0, 2.43]),
      rd = detailKit(rotor, rotor.name);
    // Large domed spinner, about 1.1 m across (line drawing); its crown stays near the
    // published 6.73 m hover height.
    rd.add(
      new T.LatheGeometry(
        [
          [0.5, -0.27],
          [0.54, -0.1],
          [0.52, 0.05],
          [0.45, 0.18],
          [0.34, 0.3],
          [0.2, 0.38],
          [0.07, 0.42],
          [0, 0.43],
        ].map(([r, z]) => new T.Vector2(r, z)),
        20,
      ).rotateX(Math.PI / 2),
      dark,
    );
    rd.ring(0.5, 0.03, [0, 0, -0.26], metal);
    const sections = bladeSections(side),
      upright = (bd) => ({
        add: (geometry, material) => bd.add(geometry.rotateX(-Math.PI / 2), material),
      });
    for (let b = 0; b < 3; b++) {
      const blade = group(rotor, `MV22-blade-${i + 1}-${b}`);
      blade.rotation.z = side * ((b * 2 * Math.PI) / 3 - Math.PI / 2);
      const bd = detailKit(blade, blade.name);
      // Grey root cuff out to about a fifth of the radius, then the dark grey composite blade.
      loft(upright(bd), sections.slice(0, 4), paint, { smooth: true });
      loft(upright(bd), sections.slice(3), seam, { smooth: true });
      // Painted tip stripe across the upper surface, following the local twist.
      const tip = sections[9].points;
      bd.rod(
        [tip[1][0], 5.35, -tip[1][1] + 0.006],
        [tip[4][0], 5.35, -tip[4][1] + 0.006],
        0.016,
        metal,
      );
      bd.rod([0, 0.3, 0], [0, 0.9, 0], 0.075, metal);
      bd.finish();
    }
    rd.finish();
    rotors.push({ node: rotor.name, axis: 'z', multiplier: side, engine: id });
    enginePoints.push({ id, position: [side * 7.09, 3.97, 2.1] });
  }
  const wheel = (dd, x, y, z, r, w) => {
    dd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), rubber, [x, y, z]);
    for (const side of [-1, 1]) {
      dd.add(new T.CylinderGeometry(r * 0.48, r * 0.48, 0.025, 16).rotateZ(Math.PI / 2), metal, [
        x + (side * w) / 2,
        y,
        z,
      ]);
      dd.ring(r * 0.8, 0.01, [x + (side * w) / 2, y, z], seam, 'x');
    }
  };
  for (const [name, x, z, r] of [
    ['nose', 0, 7.3, 0.3],
    ['left', 2.1, -0.6, 0.37],
    ['right', -2.1, -0.6, 0.37],
  ]) {
    const g = group(root, `MV22-gear-${name}`),
      dd = detailKit(g, g.name);
    // The leg tops out under the cockpit floor.
    dd.rod([x, name === 'nose' ? 1.15 : 1.4, z + 0.15], [x, r, z], 0.06, metal);
    dd.rod([x, 0.65, z], [x, 0.9, z - 0.4], 0.03, dark);
    for (const dx of [-0.2, 0.2]) wheel(dd, x + dx, r, z, r, 0.23);
    dd.finish();
    bindings.push(
      { node: g.name, source: 'gear', property: 'position', axis: 'y', scale: -0.9, offset: 0.9 },
      { node: g.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
    );
  }
  // Side hatches and circular cabin windows sit on the actual local skin.
  const skin = (side, y, z) => {
    let i = 0;
    while (i < hull.length - 2 && z < hull[i + 1].z) i++;
    const a = hull[i],
      b = hull[i + 1],
      t = (a.z - z) / (a.z - b.z),
      pts = a.points.map((p, j) => p.map((v, k) => v + (b.points[j][k] - v) * t));
    for (let j = 0; j < 7; j++) {
      const a = pts[j],
        b = pts[j + 1];
      if (y <= a[1] && y >= b[1])
        return [side * (a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + 0.009), y, z];
    }
    return [side * 0.02, y, z];
  };
  for (const side of [-1, 1]) {
    for (const z of [3.6, 0.1, -2.5]) {
      const c = skin(side, 2.35, z);
      d.add(new T.CircleGeometry(0.18, 24).rotateY((side * Math.PI) / 2), dark, c);
      d.ring(0.19, 0.016, c, metal, 'x');
      outline(
        d,
        [
          [1.95, z - 0.32],
          [2.8, z - 0.32],
          [2.8, z + 0.32],
          [1.95, z + 0.32],
        ].map(([y, z]) => skin(side, y, z)),
        0.008,
        seam,
      );
    }
    outline(
      d,
      [
        [0.8, 4.2],
        [2.1, 4.2],
        [2.1, 5.2],
        [0.8, 5.2],
      ].map(([y, z]) => skin(side, y, z)),
      0.009,
      seam,
    );
    outline(
      d,
      [
        [0.67, -2.5],
        [1.0, -4.3],
        [2.48, -6.6],
      ].map(([y, z]) => skin(side, y, z)),
      0.009,
      seam,
      false,
    );
    // Type and serial lettering is operator paint and lives in the liveries.
    d.text('RESCUE', [side * 1.285, 1.85, 3.6], 0.075, (side * Math.PI) / 2, d.amber);
  }
  for (const i of [5, 6, 7, 8, 9]) {
    const r = rings[i];
    outline(
      d,
      r.points.map(([x, y]) => [x * 1.004, y + 0.003, r.z]),
      0.005,
      seam,
    );
    for (let j = 0; j < 14; j++)
      for (let k = 0; k < 3; k++) {
        const a = r.points[j],
          b = r.points[(j + 1) % 14],
          t = k / 3;
        d.add(new T.SphereGeometry(0.006, 5, 3), metal, [
          (a[0] + (b[0] - a[0]) * t) * 1.005,
          a[1] + (b[1] - a[1]) * t + 0.003,
          r.z + 0.025,
        ]);
      }
  }
  for (const z of [-2, -4])
    sheet(
      d,
      [
        [0, 3.12, z + 0.25],
        [0, 3.6, z],
        [0, 3.12, z - 0.25],
      ],
      dark,
      [1, 0, 0],
    );
  // FLIR turret under the chin, and the retracted starboard refuelling probe: a faired tube
  // low on the nose side whose nozzle stops just short of the radome tip (Balikatan photo).
  ellipsoid(d, [0, 0.48, 8.2], [0.16, 0.16, 0.16], dark, 12);
  const probe = [
    [6.15, 0.02],
    [6.45, 0.1],
    [6.9, 0.125],
    [7.7, 0.12],
    [8.2, 0.1],
    [8.4, 0.07],
  ].map(([z, r]) => {
    const [x] = skin(-1, 1.02, z);
    return {
      z,
      points: Array.from({ length: 12 }, (_, j) => [
        x - r * 0.45 + Math.sin((j * Math.PI) / 6) * r,
        1.02 + Math.cos((j * Math.PI) / 6) * r,
      ]),
    };
  });
  loft(d, probe, paint);
  const nozzle = probe.at(-1).points[0][0] + 0.03;
  d.add(new T.CylinderGeometry(0.05, 0.055, 0.26, 12).rotateX(Math.PI / 2), metal, [
    nozzle,
    1.02,
    8.5,
  ]);
  ellipsoid(d, [nozzle, 1.02, 8.64], [0.065, 0.065, 0.05], dark, 12);
  ellipsoid(d, [0, 3.37, 2], [0.055, 0.065, 0.08], d.red, 8);
  d.finish();
  const { stations: controlStations, ...interior } = cockpit(root, { paint, dark, metal, glass });
  cleanGeometry(root);
  return {
    root,
    frame: { ...mv22Frame(), controlStations },
    enginePoints,
    visual: { rotors, gearNodes: [], flaps: [], ailerons: [], animation: { bindings }, interior },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}
function cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'MV22-cabin'),
    ins = instrumentGeometry(cabin, 'MV22', { style: 'modern', flange: true }),
    { bindings, derived, ink, black } = ins;
  const P = partPalette();
  const face = mat('MV22-panel', '#2d3335', { side: T.DoubleSide }),
    liner = mat('MV22-liner', '#666d6b', { side: T.DoubleSide }),
    deck = mat('MV22-deck', '#565c5a', { roughness: 0.95 }),
    cushion = mat('MV22-seat', '#3b413e', { roughness: 0.95 }),
    shell = mat('MV22-seat-shell', '#2f3537', { roughness: 0.8 }),
    belt = mat('MV22-belts', '#4a4d42', { roughness: 0.95 });
  // One gray for posts, roof and walls, so the lining does not show the skin's own triangles.
  root.userData.cabinLining = {
    frame: '#626967',
    ceiling: '#656c6a',
    wall: '#646b69',
    floor: '#565c5a',
    sill: '#474d4c',
  };
  const sources = Object.fromEntries(
    [
      'airspeed',
      'pitch',
      'roll',
      'yaw',
      'verticalSpeed',
      'gearPosition',
      'flapPosition',
      'thrustVectorPosition',
    ].map((k) => [
      { airspeed: 'trueAirspeed', gearPosition: 'gear', thrustVectorPosition: 'thrustVector' }[k] ??
        k,
      { component: 'aircraftState', path: [k] },
    ]),
  );
  sources.altitude = { component: 'transform', path: ['pos', 1] };
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  Object.assign(derived, {
    unavailable: { op: 'divide', args: [1, 0] },
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    headingRaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['headingRaw', 2 * Math.PI] },
    headingDegrees: { op: 'multiply', args: ['trueHeading', 180 / Math.PI] },
    nacelleDegrees: { op: 'multiply', args: ['thrustVector', 90] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
    hoverFlap: { op: 'multiply', args: ['thrustVector', 1.05] },
    manualFlap: { op: 'multiply', args: ['flapPosition', 0.6] },
    flapBase: { op: 'max', args: ['hoverFlap', 'manualFlap'] },
    rollFlap: { op: 'multiply', args: ['rollInput', 0.23] },
    leftFlaperon: { op: 'add', args: ['flapBase', 'rollFlap'] },
    rightFlaperon: { op: 'subtract', args: ['flapBase', 'rollFlap'] },
  });
  const px = (u) => ((705 - u) * 2.1) / 1310,
    py = (v) => 2.06 + ((630 - v) * 2.1) / 1310,
    z = 6.65,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  // Upper outer corners chamfered so they stay inside the window sills of the broader nose.
  const contour = [
    [70, 730],
    [100, 575],
    [150, 505],
    [1260, 505],
    [1310, 575],
    [1340, 730],
    [915, 730],
    [915, 805],
    [505, 805],
    [505, 730],
  ].map(([u, v]) => at(u, v));
  // Six-inch multifunction displays, a pair before each pilot, keys on all four sides of the
  // bezel (cockpit photographs): attitude outboard; inboard the right pilot's map and the left
  // pilot's engine page.
  sheet(d, contour, face, [0, 0, -1]);
  outline(d, contour, 0.011, m.dark);
  for (const [name, x, page] of [
    ['right-map', -0.4, 'nd'],
    ['right-flight', -0.68, 'pfd'],
    ['left-flight', 0.68, 'pfd'],
    ['left-engine', 0.4, 'engine'],
  ])
    glassScreen(cabin, `MV22-${name}`, {
      at: [x, py(630), z - 0.003],
      size: [0.166, 0.166],
      page,
      style: 'efis',
      engine: 'turboshaft',
      bezel: {
        width: 0.038,
        depth: 0.016,
        colour: '#1d2224',
        keyColour: '#454c4e',
        keys: { top: 5, bottom: 4, left: 6, right: 6 },
        knobs: [
          [-0.104, -0.104, 0.007],
          [0.104, -0.104, 0.007],
        ],
      },
    });
  // The small display at the head of the center column (cockpit photographs) and, right of it,
  // the standby attitude, airspeed and altitude. What the photographed display showed is not
  // legible: here it carries the nacelle angle and both proprotors' speed.
  const small = [px(650), 2.083];
  switchPanel(cabin, 'MV22-center-display', {
    at: [...small, z - 0.003],
    size: [0.2, 0.135],
    depth: 0.012,
    colour: '#1d2224',
    detail: 0.5,
  });
  d.box([0.152, 0.094, 0.002], [small[0] + 0.014, small[1], z - 0.0045], black);
  for (const y of [0.032, -0.032])
    d.add(new T.CylinderGeometry(0.0075, 0.009, 0.014, 14).rotateX(Math.PI / 2), P.black, [
      small[0] - 0.081,
      small[1] + y,
      z - 0.01,
    ]);
  const flat = { square: false, bezel: { lip: 0.0008, back: 0.0006, outer: 1.03, segments: 24 } };
  ins.dial(
    'nacelle',
    [small[0] + 0.05, small[1], z - 0.0078],
    0.035,
    'nacelleDegrees',
    [
      [0, -Math.PI / 2],
      [90, 0],
    ],
    [0, 30, 60, 90],
    'NACELLE DEG',
    { minorStep: 10, ...flat },
  );
  for (let j = 1; j <= 2; j++) {
    sources[`engine${j}`] = {
      component: 'aircraftState',
      path: ['engines', `engine-${j}`, 'rpm'],
    };
    derived[`enginePercent${j}`] = { op: 'multiply', args: [`engine${j}`, 100] };
  }
  ins.twin(
    'rpm',
    [small[0] - 0.024, small[1], z - 0.0078],
    0.035,
    [
      { label: '1', source: 'enginePercent1', kind: 'broad' },
      { label: '2', source: 'enginePercent2', kind: 'lance', material: '#efbe45' },
    ],
    [
      [0, -2.36],
      [120, 2.36],
    ],
    [0, 20, 40, 60, 80, 100, 120],
    'NR % 1 / 2',
    { minorStep: 10, ...flat },
  );
  ins.attitude('standby', at(783, 612, -0.004), 0.037);
  ins.dial(
    'standby-speed',
    at(856, 578, -0.004),
    0.031,
    'knots',
    [
      [0, -2.4],
      [100, -0.7],
      [200, 0.8],
      [350, 2.4],
    ],
    [0, 100, 200, 300],
    'KNOTS',
    { minorStep: 20 },
  );
  ins.altimeter('standby-altitude', at(856, 643, -0.004), 0.031, 'feet');
  // The round green scope low on the right of the column, dark with nothing to show, and the
  // radio call plate under it.
  placard(cabin, 'MV22-scope', at(853, 712, -0.004), 0.082, 0.082, {
    face: '#1d2224',
    ink: '#0d1112',
    detail: 0.6,
    art: [
      artDisc(36, '#4a5153'),
      artDisc(34, '#0b1a12'),
      artDisc(23, '#2c6a45'),
      artDisc(22.4, '#0b1a12'),
      artDisc(10, '#2c6a45'),
      artDisc(9.4, '#0b1a12'),
      ...Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6,
          p = (r) => [Math.sin(a) * r, Math.cos(a) * r];
        return artLine(p(28), p(32), 0.8, '#3c8f5c');
      }),
    ].join(''),
  });
  placard(cabin, 'MV22-radio-call', at(853, 748, -0.002), 0.07, 0.02, {
    face: '#1d2224',
    ink: '#d8dace',
    lines: [
      ['RADIO CALL', 4, -4],
      ['168241', 5, 4],
    ],
  });
  // Autoflight controller proud of the glareshield's middle, a radio head either side of it.
  d.add(roundedBox([0.56, 0.135, 0.14], 0.012, 1), face, [0, 2.273, 6.665]);
  switchPanel(cabin, 'MV22-flight-director', {
    at: [0, 2.273, 6.5945],
    size: [0.54, 0.118],
    rows: [
      ['B CPLD', 'B HOVER', 'N 180', 'N 3000', 'N 200', 'N 110', 'B APPR', 'B NAV'],
      ['B BRG', 'B WPT', 'K HDG', 'K ALT', 'K RAD ALT', 'K AIRSPD', 'B VERT', 'B TEST'],
    ],
    weights: [1, 1.2],
    depth: 0.004,
    colour: '#1f2527',
    detail: 0.5,
  });
  for (const side of [-1, 1]) {
    d.add(roundedBox([0.52, 0.078, 0.09], 0.01, 1), face, [side * 0.56, 2.291, 6.685]);
    switchPanel(cabin, `MV22-radio-head-${side}`, {
      at: [side * 0.565, 2.291, 6.6395],
      size: [0.46, 0.062],
      rows: [['B MASTER CAUT', 'k VOL', 'N 251.000', 'N 126.200', 'k CHAN', 'A !FIRE']],
      depth: 0.004,
      colour: '#1f2527',
      detail: 0.42,
    });
  }
  // The glareshield's deck, from the panel's top edge to the foot of the windscreen.
  dashboardCover(
    d,
    [
      [-0.978, 2.148, z],
      [-0.89, 2.26, z],
      [0.89, 2.26, z],
      [0.978, 2.148, z],
    ],
    [
      [-0.955, 2.13, 6.7],
      [-0.79, 2.13, 7.08],
      [0, 2.13, 7.2],
      [0.79, 2.13, 7.08],
      [0.955, 2.13, 6.7],
    ],
    m.dark,
  );
  // One black column runs from under the standby instruments down between the seats (cockpit
  // photographs): the large display at its head, two keypads side by side on the slope below and,
  // on the level foot, the gear handle, flap lever and parking brake (control stations, below).
  const console = group(cabin, 'MV22-console', [0.045, 0, 0]),
    cd = detailKit(console, console.name),
    [[head], [slope, reach], [shelf, long]] = centreConsole(
      cd,
      console,
      'MV22-console-face',
      [
        [1.965, 6.625],
        [1.735, 6.475],
        [1.6, 6.17],
        [1.565, 5.79],
      ],
      { half: 0.2, floor: 1.38, front: [1.9, 6.7], material: face },
    );
  glassScreen(head, 'MV22-control-display', {
    at: [0, 0, -0.004],
    size: [0.17, 0.176],
    page: 'text',
    style: 'efis',
    lines: [
      'FLT PLAN     1/3',
      '',
      '01 KNKX',
      '02 WPT  047  8.4',
      '03 WPT  051 12.6',
      '',
      'GS 240  ETE 6:24',
    ],
    bezel: {
      width: [0.036, 0.034],
      depth: 0.014,
      colour: '#1d2224',
      keyColour: '#454c4e',
      keys: { bottom: 6, left: 7, right: 7 },
      knobs: [
        [-0.104, -0.106, 0.007],
        [0.104, -0.106, 0.007],
      ],
    },
  });
  const keys = [
    ['B COM', 'B NAV', 'B IFF', 'B MSN', 'B TST'],
    ['B 1', 'B 2', 'B 3', 'B A', 'B B'],
    ['B 4', 'B 5', 'B 6', 'B C', 'B D'],
    ['B 7', 'B 8', 'B 9', 'B E', 'B F'],
    ['B .', 'B 0', 'B -', 'B N', 'B S'],
    ['B DIR', 'B FPL', 'B MARK', 'B CLR', 'B ENT'],
  ];
  for (const side of [-1, 1])
    switchPanel(slope, `MV22-keypad-${side}`, {
      at: [side * 0.097, 0, -0.004],
      size: [0.188, reach - 0.03],
      rows: keys,
      colour: '#1f2527',
      detail: 0.42,
    });
  // Straight below the keypads, clear of the seats' armoured sides as each pilot looks down.
  const footAt = long / 2 - 0.1;
  switchPanel(shelf, 'MV22-foot-plate', {
    at: [0, footAt - 0.01, -0.002],
    size: [0.382, 0.165],
    depth: 0.006,
    colour: '#1f2527',
    detail: 0.3,
  });
  for (const side of [-1, 1])
    switchPanel(shelf, `MV22-interphone-${side}`, {
      at: [side * 0.097, -long / 2 + 0.09, -0.004],
      size: [0.188, 0.155],
      title: side > 0 ? 'LEFT ICS' : 'RIGHT ICS',
      rows: [
        ['T 1', 'T 2', 'T 3', 'T 4', 'T NAV'],
        ['K VOL', 'K TX', 'D HOT MIC'],
      ],
      colour: '#1f2527',
      detail: 0.42,
    });
  cd.finish();
  for (const side of [-1, 1]) {
    const x = side * 0.62;
    // Dark armoured buckets on the raised deck, their reference points 0.78 m under the eye.
    crewSeat(d, 'armoured', {
      at: [x, 1.87, 5.75],
      floor: 0.49,
      width: 0.45,
      palette: { cushion, trim: cushion, shell, strap: belt },
    });
    const stick = group(cabin, `MV22-cyclic-${side}`, [x, 1.4, 6.25]),
      sd = detailKit(stick, stick.name);
    v22Stick(sd, P, { height: 0.56, rake: -0.08 });
    sd.finish();
    bindings.push(
      { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.22 },
      { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.22 },
    );
    // Each pilot's left-hand thrust lever has the nacelle control thumbwheel.
    const lever = group(cabin, `MV22-thrust-${side}`, [x + 0.28, 1.66, 5.95]),
      ld = detailKit(lever, lever.name);
    v22ThrustLever(ld, P, side);
    ld.finish();
    // The TCL's quadrant: a housing from the deck to the lever's pivot, its slot on top.
    beveledBox(d, [0.11, 0.3, 0.42], [x + 0.28, 1.515, 5.98], face, 0.015);
    d.box([0.022, 0.003, 0.3], [x + 0.28, 1.666, 5.98], black);
    bindings.push({
      node: lever.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.6,
    });
    const thumb = group(lever, `MV22-nacelle-thumb-${side}`, [0.055, 0.34, 0.16]),
      td = detailKit(thumb, thumb.name);
    // Nacelle thumbwheel: a knurled wheel in the grip's forward shoulder.
    td.add(new T.CylinderGeometry(0.017, 0.017, 0.012, 18).rotateZ(Math.PI / 2), P.steel);
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      td.add(
        new T.BoxGeometry(0.013, 0.004, 0.004).translate(
          0,
          Math.cos(a) * 0.017,
          Math.sin(a) * 0.017,
        ),
        P.black,
      );
    }
    td.finish();
    bindings.push({
      node: thumb.name,
      source: 'thrustVector',
      property: 'rotation',
      axis: 'x',
      scale: -Math.PI / 2,
    });
    for (const dx of [-0.16, 0.16]) {
      const pg = group(cabin, `MV22-pedal-${side}-${Math.sign(dx)}`, [x + dx, 1.52, 6.61]),
        pd = detailKit(pg, pg.name);
      // A broad rubber-faced pedal with its toe-brake hinge, on an arm to the floor pivot.
      const lean = [0.26, 0, 0];
      pd.add(place(roundedBox([0.13, 0.17, 0.016], 0.016, 1), [0, 0, 0], lean), P.steel);
      pd.add(place(roundedBox([0.108, 0.13, 0.005], 0.012, 1), [0, 0.01, -0.0095], lean), P.tread);
      pd.add(bar([-0.06, -0.09, 0.02], [0.06, -0.09, 0.02], 0.009, 12), P.steel);
      pd.add(
        tube(
          [
            [0, -0.08, 0.02],
            [0, -0.11, 0.06],
            [0, -0.13, 0.12],
          ],
          0.011,
          12,
        ),
        P.steel,
      );
      pd.finish();
      bindings.push({
        node: pg.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        // Right rudder pushes the right pedal (-X) forward.
        scale: -Math.sign(dx) * 0.05,
      });
    }
    // Wall panels under the side window, reaching back to the skin.
    const sideboard = group(cabin, `MV22-sideboard-${side}`, [side * 1.05, 1.99, 5.72]);
    sideboard.rotation.y = (side * Math.PI) / 2;
    d.add(roundedBox([0.18, 0.2, 0.96], 0.014, 1), face, [side * 1.11, 1.99, 5.72]);
    for (const [i, [title, rows]] of [
      [
        'OXYGEN / HEAT',
        [
          ['T SUPPLY', 'K FLOW', 'T HEAT'],
          ['T VENT', 'K TEMP', 'T DEFOG'],
        ],
      ],
      [
        'LIGHTS',
        [
          ['K FLOOD', 'K PANEL', 'K DISPLAY'],
          ['T NVG', 'T CHART', 'k DIM'],
        ],
      ],
      [
        'HELMET',
        [
          ['T HUD', 'K BRT', 'T L/R'],
          ['T ICS', 'K VOL', 'T MIC'],
        ],
      ],
    ].entries())
      switchPanel(sideboard, `MV22-wall-${side}-${i}`, {
        at: [(1 - i) * side * -0.3, 0, -0.034],
        size: [0.28, 0.16],
        title,
        rows,
        colour: '#262c2e',
        detail: 0.32,
      });
  }
  d.box([2.1, 0.05, 3.15], [0, 1.04, 5.1], deck);
  // The crew stand on a raised deck over the cabin floor, with a riser at its aft edge.
  d.box([2, 0.05, 1.9], [0, 1.355, 5.72], deck);
  d.box([2, 0.33, 0.05], [0, 1.215, 4.77], deck);
  // Footwell under the panel: the deck runs on to a toe board, closed by a forward bulkhead, so
  // the view past the panel's lower edge no longer drops into the nose bay and its gear leg.
  d.box([1.9, 0.05, 0.5], [0, 1.355, 6.91], deck);
  sheet(
    d,
    [
      [-0.98, 1.33],
      [0.98, 1.33],
      [1.02, 1.6],
      [0.88, 1.93],
      [-0.88, 1.93],
      [-1.02, 1.6],
    ].map(([x, y]) => [x, y, 7.15]),
    liner,
    [0, 0, -1],
  );
  // The bulkhead behind the seats, at the step down to the cabin, with its companionway. The
  // photographs only look forward: the equipment racks either side of it are an estimate.
  cockpitBulkhead(d, root, {
    z: 4.745,
    yFrom: 1.05,
    yTo: 2.98,
    material: liner,
    normal: [0, 0, 1],
    holes: [
      [
        [-0.32, 1.4],
        [0.32, 1.4],
        [0.32, 2.62],
        [0.24, 2.7],
        [-0.24, 2.7],
        [-0.32, 2.62],
      ],
    ],
  });
  outline(
    d,
    [
      [-0.32, 1.385, 4.75],
      [-0.32, 2.62, 4.75],
      [-0.24, 2.7, 4.75],
      [0.24, 2.7, 4.75],
      [0.32, 2.62, 4.75],
      [0.32, 1.385, 4.75],
    ],
    0.014,
    m.dark,
    false,
  );
  for (const side of [-1, 1]) {
    d.add(roundedBox([0.56, 1.1, 0.2], 0.012, 1), shell, [side * 0.68, 1.93, 4.85]);
    for (const [i, rows] of [
      [
        ['A PWR', 'k -', 'T TEST'],
        ['C -', 'C -', 'C -', 'C -'],
      ],
      [['N 28.0', 'A FAULT', 'B RESET']],
      [
        ['C -', 'C -', 'C -', 'C -', 'C -'],
        ['A PWR', 'T BIT'],
      ],
    ].entries())
      switchPanel(cabin, `MV22-rack-${side}-${i}`, {
        at: [side * 0.68, 2.27 - i * 0.34, 4.953],
        rotation: [0, Math.PI, 0],
        size: [0.5, 0.32],
        rows,
        colour: '#343b3d',
        detail: 0.2,
      });
    for (const zz of [4.42, 3.92])
      slingSeat(d, {
        at: [side * 0.98, 1.485, zz],
        rotation: [0, (-side * Math.PI) / 2, 0],
        canvas: belt,
        tube: m.metal,
        plain: true,
      });
  }
  // The forward cabin's far end, following the cabin section inside the skin.
  sheet(
    d,
    [
      [-1.17, 1.005],
      [1.17, 1.005],
      [1.22, 1.3],
      [1.22, 2.3],
      [1.08, 2.75],
      [0.68, 2.98],
      [0, 3.02],
      [-0.68, 2.98],
      [-1.08, 2.75],
      [-1.22, 2.3],
      [-1.22, 1.3],
    ].map(([x, y]) => [x, y, 3.55]),
    liner,
    [0, 0, 1],
  );
  // Fit the flight deck to the airframe, so no painted skin shows from the seats: liners down
  // the sidewalls from the deck to the window sills, aft bulkhead to toe board.
  cockpitLiner(d, root, {
    zFrom: 4.8,
    zTo: 7.14,
    yFrom: 1.33,
    yTo: 2.2,
    material: liner,
    zSteps: 16,
    ySteps: 6,
  });
  // The roof dips to 2.92 m beside the centreline over the pilots' heads. That dip is the
  // overhead console's black underside (cockpit photograph looking forward): switch panels flank
  // the centre fire / engine-lever column.
  const overheadBlack = mat('MV22-overhead', '#181c1e', { roughness: 0.8 }),
    overhead = group(cabin, 'MV22-overhead', [0, 2.859, 6.0]);
  overhead.rotation.x = -Math.PI / 2;
  d.box([1.1, 0.02, 0.85], [0, 2.9, 5.995], overheadBlack);
  for (const side of [-1, 1]) {
    d.add(roundedBox([0.35, 0.03, 0.64], 0.008, 1), overheadBlack, [side * 0.37, 2.876, 6.0]);
    for (const [col, row, title, rows] of [
      [0, 0, 'BREAKERS', breakers(['ESS', 'MAIN', 'AUX', 'BATT', 'AC'], 4)],
      [1, 0, 'BREAKERS', breakers(['ESS', 'MAIN', 'AUX', 'BATT', 'AC'], 4)],
      ...(side > 0
        ? [
            [
              0,
              1,
              'ELECTRICAL',
              [
                ['T GEN 1', 'T GEN 2'],
                ['T CONV 1', 'T CONV 2'],
                ['K VOLTS', 'T EXT PWR'],
              ],
            ],
            [
              1,
              1,
              'FUEL',
              [
                ['T BOOST 1', 'T BOOST 2'],
                ['K X-FEED', 'T DUMP'],
                ['T FEED', 'T SPONSON'],
              ],
            ],
          ]
        : [
            [
              0,
              1,
              'APU / ECS',
              [
                ['T APU', 'B START'],
                ['K TEMP', 'T BLEED'],
                ['T ECS', 'K FLOW'],
              ],
            ],
            [
              1,
              1,
              'LIGHTS / ICE',
              [
                ['T POSN', 'T ANTI COLL'],
                ['T FORM', 'K DOME'],
                ['T PITOT', 'T BLADE'],
              ],
            ],
          ]),
    ])
      switchPanel(overhead, `MV22-overhead-${side}-${col}-${row}`, {
        at: [side * (0.288 + col * 0.166), 0.157 - row * 0.31, 0],
        size: [0.16, 0.3],
        title,
        rows,
        colour: '#1f2527',
        detail: 0.36,
      });
    // Fresh-air outlets in the header over the windscreen, two to each pilot.
    d.add(roundedBox([0.52, 0.075, 0.07], 0.014, 1), overheadBlack, [side * 0.5, 2.95, 6.37]);
    for (const x of [0.34, 0.66])
      ventOutlet(d, {
        at: [side * x, 2.945, 6.334],
        radius: 0.026,
        ring: P.black,
        ball: black,
      });
  }
  // Forward overhead console between the pilots' heads (cockpit photographs looking up): at its
  // forward end the fire-suppression panel, two T-handles on yellow-and-black placards either side
  // of the discharge button; just aft of it the two engine control levers (OFF / IDLE / FLY)
  // hanging in fore-and-aft slots 0.15 m apart; then the engine start switches and the battery
  // switch.
  beveledBox(d, [0.34, 0.05, 0.62], [0, 2.865, 6.0], overheadBlack, 0.012);
  const ecl = [0.075, -0.075];
  for (const x of ecl) d.box([0.018, 0.003, 0.2], [x, 2.8385, 6.08], black);
  d.box([0.3, 0.004, 0.085], [0, 2.838, 6.255], m.dark);
  for (const x of ecl) {
    d.box([0.07, 0.002, 0.05], [x, 2.8355, 6.255], P.yellow);
    for (const dx of [-0.02, 0, 0.02])
      d.box([0.009, 0.0015, 0.04], [x + dx, 2.8343, 6.255], P.black).rotation.y = 0.7;
    d.rod([x, 2.834, 6.255], [x, 2.806, 6.255], 0.004, m.metal);
    d.rod([x - 0.024, 2.803, 6.255], [x + 0.024, 2.803, 6.255], 0.0065, m.metal);
  }
  d.add(new T.CylinderGeometry(0.014, 0.014, 0.012, 16), black, [0, 2.831, 6.255]);
  // Legends on the console's underside, read from the seats with the nose up the page.
  const legend = (text, x, zz, size = 0.009) =>
    d.text(text, [x, 2.8365, zz], size, 0, ink).rotation.set(Math.PI / 2, 0, 0);
  legend('FIRE', 0, 6.222, 0.008);
  for (const [i, x] of ecl.entries()) legend(`ECL ${i + 1}`, x, 5.962);
  d.finish();
  // The engine control levers, modeled here as a fore-and-aft paddle grip (a black spool, wide at
  // both ends, as the photographs show it from below) on a short blade. Each hangs from its
  // slot: the holder is turned about Z, so the pivot's local +Y points down and +X to the right,
  // and +rotation.x still swings the grip forward, to FLY.
  for (const [i, x] of ecl.entries()) {
    const holder = group(cabin, `MV22-ecl-${i + 1}-mount`, [x, 2.838, 6.08]);
    holder.rotation.z = Math.PI;
    const lever = group(holder, `MV22-ecl-${i + 1}`),
      ld = detailKit(lever, lever.name);
    ld.add(place(roundedBox([0.008, 0.062, 0.018], 0.003), [0, 0.031, 0]), P.alloy);
    ld.add(place(roundedBox([0.019, 0.026, 0.07], 0.008), [0, 0.072, 0]), P.grip);
    for (const zz of [-0.034, 0.034])
      ld.add(place(roundedBox([0.028, 0.034, 0.018], 0.008), [0, 0.072, zz]), P.grip);
    ld.finish();
    lever.userData.aircraftControl = {
      action: 'power',
      engine: `engine-${i + 1}`,
      motion: { property: 'rotation', axis: 'x', scale: 0.6, offset: -0.3 },
    };
  }
  const down = [-Math.PI / 2, 0, 0],
    foot = [shelf.rotation.x, 0, 0];
  root.updateMatrixWorld(true);
  const onConsole = (x, y) => shelf.localToWorld(new T.Vector3(x, y, -0.008)).toArray();
  const stations = [
    // On the console's level foot, left to right from the seats: the wheel-shaped gear handle, the
    // flap lever and the parking brake T-handle.
    {
      action: 'gear',
      style: 'jet',
      scale: 0.75,
      at: onConsole(0.125, footAt),
      rotation: foot,
      label: 'LDG GEAR',
      labelAt: [0, -0.05, -0.001],
      labelHeight: 0.0075,
    },
    {
      action: 'flaps',
      style: 'toggle',
      scale: 1.4,
      at: onConsole(0, footAt),
      rotation: foot,
      label: 'FLAP',
      labelAt: [0, -0.04, -0.001],
      labelHeight: 0.0075,
    },
    {
      action: 'brake',
      style: 'tee',
      at: onConsole(-0.125, footAt),
      rotation: foot,
      label: 'PARK BRK',
      labelAt: [0, -0.04, -0.001],
      labelHeight: 0.0075,
    },
    ...[0, 1].map((engine) => ({
      action: 'engine',
      engine,
      style: 'guarded',
      at: [ecl[engine], 2.839, 5.9],
      rotation: down,
      label: `ENG ${engine + 1} START`,
      labelAt: [0, 0.042, -0.001],
      labelHeight: 0.009,
    })),
    {
      action: 'engine',
      style: 'toggle',
      scale: 1.2,
      at: [0, 2.839, 5.76],
      rotation: down,
      label: 'BATT',
      labelAt: [0, 0.032, -0.001],
      labelHeight: 0.009,
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
