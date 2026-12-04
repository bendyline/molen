/** Series 400 Twin Otter. Viking 01-18 three-view and Bidini C-GOVN cockpit.
 * Hand-authored contours in metres; photo/reference calibration is in reference-review.json.
 */
import { aircraftPanelTools as panelTools } from '../vehicle-interiors.mjs';
import { cockpitBulkhead } from './cockpit-fit.mjs';
import {
  bar,
  contour,
  lathe,
  leverGeometry,
  loftUp,
  partPalette,
  place,
  roundedBox,
  switchGeometry,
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
/** A faired leg from a to b: an elliptical section `thick` across and `chord` fore and aft,
 * tapering to `taper` of its size at b. */
function fairedLeg(d, a, b, thick, chord, taper, material) {
  const from = new T.Vector3(...a),
    v = new T.Vector3(...b).sub(from),
    geometry = new T.CylinderGeometry(taper, 1, v.length(), 16, 1).scale(thick, 1, chord),
    mesh = d.add(geometry, material, from.clone().addScaledVector(v, 0.5).toArray());
  // Keep the chord fore and aft: yaw the leg into the plane of the segment, then tilt it.
  const sideways = new T.Vector3(v.x, v.y, 0).normalize(),
    roll = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), sideways),
    pitch = new T.Quaternion().setFromUnitVectors(sideways, v.clone().normalize());
  mesh.quaternion.copy(pitch.multiply(roll));
  return mesh;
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
/** Half width of a foil rib at z, for details laid on its surface. */
function foilX([, front, back, half, lead, trail], z) {
  const u = (front - z) / (front - back),
    xs = [
      [0, lead],
      [0.3, half],
      [0.75, trail + (half - trail) * 0.45],
      [1, trail],
    ];
  for (let k = 0; k < 3; k++)
    if (u <= xs[k + 1][0])
      return xs[k][1] + ((xs[k + 1][1] - xs[k][1]) * (u - xs[k][0])) / (xs[k + 1][0] - xs[k][0]);
  return trail;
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
/** Twin Otter rudder pedal, origin at the pad centre (+X is `out`, outboard): a broad plate with
 * a rubber face, the toe-brake bar hinged across its top, a heel stop, and the arm down to the
 * floor rocker shaft with the brake cylinder outboard. The whole pedal leans its top forward. */
function otterPedal(d, P, out, lean = 0.3) {
  const add = (material, geometry) => d.add(place(geometry, [0, 0, 0], [lean, 0, 0]), material);
  add(P.steel, roundedBox([0.096, 0.112, 0.012], 0.012, 1));
  add(P.tread, new T.BoxGeometry(0.078, 0.07, 0.004).translate(0, -0.012, -0.0075));
  add(P.alloy, place(roundedBox([0.1, 0.028, 0.016], 0.008, 1), [0, 0.066, -0.004]));
  add(P.steel, bar([-0.044, 0.052, 0.007], [0.044, 0.052, 0.007], 0.0045, 12));
  add(P.steel, bar([-0.045, -0.058, -0.012], [0.045, -0.058, -0.012], 0.006, 12));
  add(
    P.alloy,
    tube(
      [
        [0, -0.03, 0.008],
        [0, -0.06, 0.028],
        [0, -0.088, 0.06],
      ],
      0.0085,
      12,
    ),
  );
  add(P.steel, bar([-0.026, -0.088, 0.062], [0.026, -0.088, 0.062], 0.012, 10));
  add(P.alloy, bar([out * 0.036, 0.05, 0.012], [out * 0.036, -0.07, 0.07], 0.0065, 12));
}
/** A grip horn lofted up from its foot, oval in section with a swell under the palm. */
const otterHorn = (h) =>
  loftUp([
    { y: 0, points: contour(0, 0, 0.0125, 0.0155, 14, 2.2) },
    { y: h * 0.3, points: contour(0, 0.001, 0.0152, 0.0182, 14, 2.2) },
    { y: h * 0.72, points: contour(0, 0.002, 0.0158, 0.0188, 14, 2.2) },
    { y: h * 0.92, points: contour(0, 0.001, 0.0135, 0.016, 14, 2.2) },
    { y: h, points: contour(0, 0, 0.006, 0.007, 14, 2.2) },
  ]);
/** DHC-6 control wheel, origin at its mounting point: the W-shaped wheel of the photographs, its
 * swept arms dipping below a raised hub, two upright horn grips, the trim switch, autopilot
 * disconnect and push-to-talk on the horns, and a short shaft forward into the column arm. */
function otterWheel(d, P) {
  const hub = [0, 0.045, -0.012];
  for (const s of [-1, 1]) {
    d.add(
      tube(
        [
          [s * 0.02, 0.038, -0.012],
          [s * 0.075, -0.012, -0.012],
          [s * 0.125, -0.05, -0.012],
          [s * 0.162, -0.04, -0.012],
          [s * 0.176, -0.008, -0.012],
        ],
        0.0125,
        14,
      ),
      P.grip,
    );
    d.add(place(otterHorn(0.135), [s * 0.177, -0.012, -0.012], [0, 0, -s * 0.05]), P.grip);
  }
  // Hub: a turned boss with the type placard, on a shaft forward into the column arm.
  d.add(
    place(
      lathe(
        [
          [0, 0],
          [0.03, 0],
          [0.033, 0.008],
          [0.03, 0.02],
          [0.022, 0.026],
          [0, 0.027],
        ],
        16,
      ),
      [hub[0], hub[1], hub[2] + 0.012],
      [-Math.PI / 2, 0, 0],
    ),
    P.grip,
  );
  d.add(place(roundedBox([0.036, 0.018, 0.003], 0.004, 1), [0, hub[1], hub[2] - 0.017]), P.alloy);
  d.add(bar([0, hub[1], hub[2]], [0, 0.01, 0.034], 0.011, 14), P.alloy);
  // Left horn (+X): trim rocker on top, red autopilot disconnect on its inboard face; right horn
  // carries the push-to-talk.
  d.add(place(roundedBox([0.011, 0.007, 0.016], 0.002, 1), [0.171, 0.125, -0.016]), P.black);
  d.add(
    place(
      new T.CylinderGeometry(0.0045, 0.0045, 0.006, 12),
      [0.16, 0.098, -0.014],
      [0, 0, Math.PI / 2],
    ),
    P.red,
  );
  d.add(place(roundedBox([0.006, 0.014, 0.01], 0.002, 1), [-0.164, 0.09, -0.012]), P.black);
}
/** Cockpit trim from the seat backs to the panel: sidewall panels on the planar side band of the
 * skin (outer loft point 4 up to point 2), the roof corner and headliner, 12 mm inside the skin.
 * The cockpit side window is cut through the sidewall with a dark reveal back to the glass, so
 * no painted skin shows around it. `sections` are the fuselage loft rings. */
function otterLiner(d, sections, material, reveal) {
  const inset = 0.012,
    ppm = 655 / 15.77,
    zu = (u) => 7.885 - (u - 270) / ppm,
    yv = (v) => (1348 - v) / ppm;
  const ringAt = (z) => {
    const i = sections.findIndex(
        (r, n) => n < sections.length - 1 && z <= r.z && z >= sections[n + 1].z,
      ),
      a = sections[i],
      b = sections[i + 1],
      f = (a.z - z) / (a.z - b.z);
    return a.points.map((q, j) => [
      q[0] + (b.points[j][0] - q[0]) * f,
      q[1] + (b.points[j][1] - q[1]) * f,
    ]);
  };
  // Side band: a straight line from point 4 (lower) to point 2 (upper) at each station.
  const side = (z, y, s) => {
    const q = ringAt(z),
      [x4, y4] = q[4],
      [x2, y2] = q[2],
      f = (y - y4) / (y2 - y4);
    return [s * (x4 + (x2 - x4) * f - inset), y, z];
  };
  const stations = [3.98, sections[5].z, sections[4].z - 0.004];
  const floor = 1.09;
  for (const s of [-1, 1]) {
    const top = (z) => ringAt(z)[2][1] - inset;
    // Aft bay, then the forward bay with the window cut out of it.
    quad(
      d,
      side(stations[0], floor, s),
      side(stations[1], floor, s),
      side(stations[1], top(stations[1]), s),
      side(stations[0], top(stations[0]), s),
      material,
      [-s, 0, 0],
    );
    const window = [
      [380, 1248],
      [384, 1238],
      [401, 1239],
      [393, 1269],
      [380, 1273],
    ].map(([u, v]) => [zu(u), yv(v)]);
    sheet(
      d,
      [
        side(stations[1], floor, s),
        side(stations[2], floor, s),
        side(stations[2], top(stations[2]), s),
        side(stations[1], top(stations[1]), s),
      ],
      material,
      [-s, 0, 0],
      [window.map(([z, y]) => side(z, y, s))],
    );
    for (let i = 0; i < window.length; i++) {
      const [za, ya] = window[i],
        [zb, yb] = window[(i + 1) % window.length],
        a = side(za, ya, s),
        b = side(zb, yb, s),
        // Out to the glass, which sits on the outer skin line (point 3), outboard of the band.
        out = (p) => [s * (ringAt(p[2])[3][0] + 0.004), p[1], p[2]],
        mz = (za + zb) / 2,
        my = (ya + yb) / 2,
        // The reveal faces the window's centre.
        normal = [0, 2.2 - my, 5.0 - mz];
      quad(d, a, b, out(b), out(a), reveal, normal);
    }
    // A floor-coloured sill along the wall foot hides the slot between the floor and the lining.
    for (let i = 0; i < stations.length - 1; i++) {
      const sill = (z, inward) => {
        const [x] = side(z, floor, s);
        return [x - s * inward, floor + 0.0025, z];
      };
      quad(
        d,
        sill(stations[i], 0),
        sill(stations[i + 1], 0),
        sill(stations[i + 1], 0.07),
        sill(stations[i], 0.07),
        reveal,
        [0, 1, 0],
      );
    }
    // Roof corner (point 2 to point 1) and the headliner to the centreline (point 1 to 0).
    for (let i = 0; i < stations.length - 1; i++) {
      const za = stations[i],
        zb = stations[i + 1],
        p = (z, j) => {
          const [x, y] = ringAt(z)[j];
          return [s * Math.max(0, Math.abs(x) - inset * (j ? 1 : 0)), y - inset, z];
        };
      quad(d, p(za, 2), p(zb, 2), p(zb, 1), p(za, 1), material, [-s, -1, 0]);
      quad(d, p(za, 1), p(zb, 1), p(zb, 0), p(za, 0), material, [-s * 0.2, -1, 0]);
    }
  }
}
/** The part of a triangle (three corners [x, y, z, g]) where lo <= g <= hi, as a polygon. */
function clipBand(triangle, lo, hi) {
  let polygon = triangle;
  for (const [bound, sign] of [
    [lo, 1],
    [hi, -1],
  ]) {
    const kept = [];
    for (let k = 0; k < polygon.length; k++) {
      const a = polygon[k],
        b = polygon[(k + 1) % polygon.length],
        da = sign * (a[3] - bound),
        db = sign * (b[3] - bound);
      if (da >= 0) kept.push(a);
      if (da * db < 0) kept.push(a.map((v, n) => v + ((b[n] - v) * da) / (da - db)));
    }
    polygon = kept;
  }
  return polygon;
}
export const twinOtterFrame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.915,
  cy: 1.92,
  ry: 1.04,
  cabinZ: 4.45,
  cabinWidth: 1.75,
  // Over the seat and behind the yoke; low enough that the panel stays in the level view.
  eye: [0.43, 2.55, 4.45],
  panelZ: 5.28,
  floor: 1.04,
});
const rect = (x, y, w, h, z) => [
  [x - w / 2, y - h / 2, z],
  [x + w / 2, y - h / 2, z],
  [x + w / 2, y + h / 2, z],
  [x - w / 2, y + h / 2, z],
];
export function buildTwinOtter(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('TwinOtter-ivory', '#e9e6db', { side: T.DoubleSide }),
    accent = mat('TwinOtter-red', '#a93426', { side: T.DoubleSide }),
    dark = mat('TwinOtter-trim', '#263039', { side: T.DoubleSide }),
    metal = mat('TwinOtter-alloy', '#aeb5b6', { metalness: 0.7 }),
    rubber = mat('TwinOtter-tyres', '#1a2023'),
    glass = mat('TwinOtter-glazing', '#a5c4ce', {
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.12,
    }),
    // Tinted passenger windows: the photos show them as dark panes with thin seals.
    tinted = mat('TwinOtter-cabin-glass', '#28333a', {
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: T.DoubleSide,
      metalness: 0.35,
      roughness: 0.1,
    });
  const d = detailKit(root, 'TwinOtter-shell'),
    bindings = [],
    rotors = [],
    enginePoints = [];
  const ppm = 655 / 15.77,
    z = (u) => 7.885 - (u - 270) / ppm,
    y = (v) => (1348 - v) / ppm;
  // Side roof/belly samples and independent plan widths; the large rectangular cabin
  // is not an ellipse. The forward roof panels are replaced by real window apertures.
  const samples = [
    // Series 400 nose: the tip sits 0.12 m further forward and 0.08 m higher than the UV-18A
    // drawing trace (Hevilift P2-KSY side photo; restores the published 15.77 m length).
    [265, 0.015, 1287, 1274],
    [281, 0.34, 1297, 1265],
    [318, 0.61, 1305, 1254],
    [355, 0.76, 1310, 1246],
    [378, 0.88, 1313, 1228],
    [410, 0.915, 1314, 1223],
    [450, 0.915, 1314, 1225],
    [490, 0.915, 1314, 1227],
    [575, 0.915, 1312, 1227],
    [643, 0.87, 1306, 1230],
    [722, 0.62, 1294, 1234],
    [783, 0.42, 1284, 1239],
    [898, 0.12, 1267, 1250],
    // Tail cone ends under the rudder; the rudder trailing edge sets the overall length.
    [906, 0.02, 1262, 1258],
  ];
  const stations = samples.map(([u, w, b, t]) => [z(u), w, y(b), y(t)]);
  const rings = stations.map(([zz, w, b, t]) => ({
    z: zz,
    points: [
      [0, t],
      [w * 0.67, t - 0.025],
      [w * 0.94, t - 0.17],
      [w, t - 0.39],
      [w, b + 0.29],
      [w * 0.82, b + 0.07],
      [w * 0.45, b],
      [0, b - 0.01],
      [-w * 0.45, b],
      [-w * 0.82, b + 0.07],
      [-w, b + 0.29],
      [-w, t - 0.39],
      [-w * 0.94, t - 0.17],
      [-w * 0.67, t - 0.025],
    ],
  }));
  // Scale corner radii down at the thin nose/tail tips.
  rings.forEach((r, i) => {
    const [_zz, _w, b, t] = stations[i];
    if (t - b < 0.6) r.points = r.points.map(([x, yy]) => [x, Math.max(b, Math.min(t, yy))]);
  });
  const p = (i, j) => [...rings[i].points[j], rings[i].z];
  loft(d, rings, paint, {
    skip: (i, j) =>
      i < 3 ||
      (i === 3 && [0, 1, 2, 11, 12, 13].includes(j)) ||
      (i >= 4 && i <= 9 && [2, 3, 10, 11].includes(j)),
  });
  // Rounded bullet nose: 28-point sections blend from the cabin's corner-radiused box at the
  // windshield base (shared exactly with ring 3) towards an ellipse at the tip.
  const noseRings = [1, 0.9, 0.6, 0].map((k, i) => {
    const [zz, w, b, t] = stations[i],
      c = (t + b) / 2,
      h = (t - b) / 2;
    return {
      z: zz,
      points: rings[i].points
        .flatMap((q, j, a) => {
          const n = a[(j + 1) % a.length];
          return [q, [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2]];
        })
        .map(([x, yy]) => {
          const a = Math.atan2((yy - c) / h, x / w);
          return [x * (1 - k) + w * Math.cos(a) * k, yy * (1 - k) + (c + h * Math.sin(a)) * k];
        }),
    };
  });
  loft(d, noseRings, paint, { caps: false });
  const noseX = (zz, yy) => {
    const i = Math.max(0, noseRings.findIndex((r, n) => n > 0 && zz >= r.z) - 1),
      a = noseRings[i],
      b = noseRings[i + 1],
      f = (a.z - zz) / (a.z - b.z),
      ring = a.points.map((q, j) => [
        q[0] * (1 - f) + b.points[j][0] * f,
        q[1] * (1 - f) + b.points[j][1] * f,
      ]);
    for (let j = 0; j < 14; j++) {
      const [x0, y0] = ring[j],
        [x1, y1] = ring[j + 1];
      if ((yy - y0) * (yy - y1) <= 0 && y0 !== y1) return x0 + ((x1 - x0) * (yy - y0)) / (y1 - y0);
    }
    return sample(zz, 1);
  };
  for (const j of [0, 1, 2, 11, 12, 13])
    quad(d, p(3, j), p(4, j), p(4, (j + 1) % 14), p(3, (j + 1) % 14), glass, [0, 1, 1]);
  for (const j of [0, 3, 11]) d.rod(p(3, j), p(4, j), 0.012, dark);
  outline(
    d,
    [p(3, 3), p(3, 2), p(3, 1), p(3, 0), p(3, 13), p(3, 12), p(3, 11)],
    0.013,
    paint,
    false,
  );
  outline(
    d,
    [p(4, 3), p(4, 2), p(4, 1), p(4, 0), p(4, 13), p(4, 12), p(4, 11)],
    0.013,
    paint,
    false,
  );
  const sample = (zz, k) => {
    for (let i = 0; i < stations.length - 1; i++)
      if (zz <= stations[i][0] && zz >= stations[i + 1][0]) {
        const t = (stations[i][0] - zz) / (stations[i][0] - stations[i + 1][0]);
        return stations[i][k] * (1 - t) + stations[i + 1][k] * t;
      }
    return stations.at(-1)[k];
  };
  for (const side of [-1, 1]) {
    const pt = (zz, yy, off = 0) => [
      // Details on the curved (ruled, triangulated) nose sit a little proud of the skin.
      side * ((zz > stations[3][0] ? noseX(zz, yy) + 0.012 : sample(zz, 1)) + off),
      yy,
      zz,
    ];
    // Below the foot of the flat side (ring point 4, 0.29 m above the belly line) the body leans
    // in to point 5 and the belly. `facets` are the loft's own triangles there, corners
    // [x, y, z, height above the station's belly line]; `lean` is the skin's half width on them
    // at a station and height, with the triangle it is on (undefined on the flat side and the
    // nose), and `trim` sets a detail on them, `off` proud. The cheat line, door seams, frame
    // lines and rivets used to be set at the widest half width all the way down, up to 12 cm
    // outboard of the skin.
    const facets = [];
    for (let i = 3; i < rings.length - 1; i++)
      for (const j of side > 0 ? [4, 5] : [8, 9]) {
        const corner = (n, k) => [...p(n, k), rings[n].points[k][1] - stations[n][2]],
          [a, b, c, e] = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)];
        facets.push([a, b, c], [a, c, e]);
      }
    const lean = (zz, yy) => {
      for (const [n, triangle] of facets.entries()) {
        const cut = [];
        for (let k = 0; k < 3; k++) {
          const a = triangle[k],
            b = triangle[(k + 1) % 3];
          if ((a[2] - zz) * (b[2] - zz) <= 0 && a[2] !== b[2]) {
            const f = (zz - a[2]) / (b[2] - a[2]);
            cut.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
          }
        }
        for (let k = 1; k < cut.length; k++) {
          const [x0, y0] = cut[k - 1],
            [x1, y1] = cut[k];
          if ((yy - y0) * (yy - y1) <= 0 && y0 !== y1)
            return [Math.abs(x0 + ((x1 - x0) * (yy - y0)) / (y1 - y0)), n];
        }
      }
      return undefined;
    };
    // The lean-in faces 40 degrees down, so a detail `off` proud of it is 1.3 times that outboard;
    // a millimetre more keeps a straight run clear of the crease between a facet's two triangles.
    const trim = (zz, yy, off = 0) => {
      const on = lean(zz, yy);
      return on ? [side * (on[0] + off * 1.3 + 0.001), yy, zz] : pt(zz, yy, off);
    };
    const holes = [];
    const cockpit = [
      [380, 1248],
      [384, 1238],
      [401, 1239],
      [393, 1269],
      [380, 1273],
    ].map(([u, v]) => pt(z(u), y(v)));
    holes.push(cockpit);
    // Seven port and eight starboard windows; rear door has its own single aperture.
    const windows =
      side > 0 ? [441, 471, 501, 531, 561, 594, 673] : [441, 471, 501, 531, 561, 594, 624, 673];
    for (const u of windows) {
      const zz = z(u),
        yy = y(u > 650 ? 1266 : 1255),
        w = 0.39,
        h = 0.43,
        r = 0.065;
      const hole = [
        [-w / 2 + r, -h / 2],
        [w / 2 - r, -h / 2],
        [w / 2, -h / 2 + r],
        [w / 2, h / 2 - r],
        [w / 2 - r, h / 2],
        [-w / 2 + r, h / 2],
        [-w / 2, h / 2 - r],
        [-w / 2, -h / 2 + r],
      ].map(([dz, dy]) => pt(zz + dz, yy + dy));
      holes.push(hole);
    }
    const upper = side > 0 ? 2 : 12,
      lower = side > 0 ? 4 : 10;
    // The side band is triangulated in three runs (constant-width cabin, then each tapering bay)
    // with the apertures that fall in each run. One sheet over all seven rings made long
    // triangles across the aft taper that cut inside the loft and left gaps, so the aft seats
    // and belts showed through the skin.
    for (const [first, last] of [
      [4, 8],
      [8, 9],
      [9, 10],
    ])
      sheet(
        d,
        [
          ...Array.from({ length: last - first + 1 }, (_, n) => p(first + n, upper)),
          ...Array.from({ length: last - first + 1 }, (_, n) => p(last - n, lower)),
        ],
        paint,
        [side, 0, 0],
        holes.filter((hole) => {
          const zs = hole.map((q) => q[2]);
          return Math.max(...zs) <= rings[first].z && Math.min(...zs) >= rings[last].z;
        }),
      );
    for (const [n, hole] of holes.entries()) {
      sheet(d, hole, n ? tinted : glass, [side, 0, 0]);
      outline(d, hole, 0.005, dark);
    }
    // Cockpit door, asymmetric cargo/service doors, original stencil labels and seams.
    for (const points of [
      [
        [373, 1241],
        [408, 1231],
        [399, 1304],
        [372, 1304],
      ],
      side > 0
        ? [
            [581, 1241],
            [641, 1242],
            [641, 1303],
            [581, 1306],
          ]
        : [
            [654, 1246],
            [687, 1248],
            [687, 1297],
            [654, 1300],
          ],
      [
        [294, 1270],
        [344, 1256],
        [345, 1297],
        [294, 1291],
      ],
    ]) {
      // A seam is straight across each triangle of the lean-in: it is walked in 3 cm steps and
      // keeps its corners, the steps either side of every change of triangle, and a point on the
      // foot of the flat side where an edge crosses it. On the curved nose it keeps every fourth
      // step: drawn corner to corner there, it sank under the skin between them.
      const corners = points.map(([u, v]) => [z(u), y(v)]),
        seam = corners.flatMap((from, n) => {
          const to = corners[(n + 1) % corners.length],
            steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.03)),
            run = Array.from({ length: steps + 1 }, (_, k) =>
              from.map((v, m) => v + ((to[m] - v) * k) / steps),
            ),
            on = run.map(([zz, yy]) => lean(zz, yy)?.[1]),
            kept = [];
          for (let k = 0; k < steps; k++) {
            if (
              k === 0 ||
              (on[k] !== undefined && (on[k] !== on[k - 1] || on[k] !== on[k + 1])) ||
              (run[k][0] > stations[3][0] && k % 4 === 0)
            )
              kept.push(run[k]);
            if ((on[k] === undefined) === (on[k + 1] === undefined)) continue;
            const g0 = run[k][1] - sample(run[k][0], 2) - 0.29,
              g1 = run[k + 1][1] - sample(run[k + 1][0], 2) - 0.29;
            if (g0 * g1 < 0)
              kept.push(run[k].map((v, m) => v + ((run[k + 1][m] - v) * g0) / (g0 - g1)));
          }
          return kept;
        });
      outline(
        d,
        seam.map(([zz, yy]) => trim(zz, yy, 0.003)),
        0.0023,
        dark,
      );
    }
    d.rod(pt(z(399), y(1270), 0.025), pt(z(399), y(1277), 0.025), 0.013, metal);
    for (const zz of [2.7, 1.9, 0.9, -0.1, -1.15, -2.25, -3.4, -4.7]) {
      const b = sample(zz, 2),
        t = sample(zz, 3);
      outline(
        d,
        [
          trim(zz, b + 0.16, 0.002),
          trim(zz, b + 0.225, 0.002),
          pt(zz, b + 0.29, 0.002),
          pt(zz, t - 0.2, 0.002),
        ],
        0.0015,
        metal,
        false,
      );
      // Rivet heads are 8-triangle domes: at 6 mm across a rounder one reads no differently, and
      // the airframe's 450 rivets cost 9000 triangles as 5x3 spheres.
      for (let yy = b + 0.18; yy < t - 0.24; yy += 0.11)
        d.add(new T.SphereGeometry(0.0028, 4, 2), metal, trim(zz + 0.025, yy, 0.004));
    }
    // Cheat line: a strip on the flat side, and below its foot the loft's own lean-in triangles
    // cut to the line's lower edge. The nose bay curves both ways, so there the line is laid on
    // the skin in short steps down to the first cabin ring (as one flat panel the nose bulged
    // through it).
    for (let i = 2; i < stations.length - 2; i++) {
      const a = stations[i],
        b = stations[i + 1];
      if (i > 2) {
        quad(
          d,
          pt(a[0], a[2] + 0.29, 0.002),
          pt(b[0], b[2] + 0.29, 0.002),
          pt(b[0], b[2] + 0.38, 0.002),
          pt(a[0], a[2] + 0.38, 0.002),
          accent,
          [side, 0, 0],
        );
        continue;
      }
      const rows = [0.13, 0.21, 0.29, 0.38],
        cuts = Array.from({ length: 7 }, (_, n) => (n < 6 ? a[0] + ((b[0] - a[0]) * n) / 6 : b[0])),
        on = (zz, rise) => trim(zz, sample(zz, 2) + rise, 0.002);
      for (let n = 0; n < 6; n++)
        for (let r = 0; r < 3; r++)
          quad(
            d,
            on(cuts[n], rows[r]),
            on(cuts[n + 1], rows[r]),
            on(cuts[n + 1], rows[r + 1]),
            on(cuts[n], rows[r + 1]),
            accent,
            [side, 0, 0],
          );
    }
    for (const triangle of facets) {
      if (triangle.some((q) => q[2] < stations.at(-2)[0])) continue;
      const strip = clipBand(triangle, 0.13, 0.29);
      if (strip.length > 2)
        sheet(
          d,
          strip.map(([x, yy, zz]) => [x + side * 0.0026, yy, zz]),
          accent,
          [side, 0, 0],
        );
    }
    // Registrations and titles are livery markings (scripts/liveries/aircraft/dhc-6.mjs).
    // The crew step's strut is rooted 3 cm inside the lower side skin, which leans in below the
    // flat side (ring point 4 down to point 5). It began 5 cm outboard of the widest section,
    // clear of the skin.
    const stepZ = z(397),
      stepY = y(1306),
      stepX = sample(stepZ, 1) * (0.82 + (0.18 * (stepY - sample(stepZ, 2) - 0.07)) / 0.22) - 0.03;
    d.rod([side * stepX, stepY, stepZ], [side * 1.15, 0.71, stepZ], 0.024, metal);
    d.box([0.22, 0.04, 0.28], [side * 1.15, 0.69, z(397)], dark);
  }
  // Wing, double-slot flaps, ailerons and 3-degree dihedral. Black de-icing leading edges.
  const wy = (x) => 2.82 + Math.tan((3 * Math.PI) / 180) * Math.max(0, x - 0.915),
    le = (_x) => 2.62,
    te = (_x) => 0.63;
  // Half width at which the roof skin (the crown line and ring points 1 and 2) is at height yy
  // at station zz: 0 above the crown.
  const roofX = (zz, yy) => {
    const w = sample(zz, 1),
      t = sample(zz, 3),
      roof = [
        [0, t],
        [w * 0.67, t - 0.025],
        [w * 0.94, t - 0.17],
      ];
    if (yy >= t) return 0;
    for (let k = 0; k < 2; k++)
      if (yy >= roof[k + 1][1])
        return (
          roof[k][0] +
          ((roof[k + 1][0] - roof[k][0]) * (roof[k][1] - yy)) / (roof[k][1] - roof[k + 1][1])
        );
    return roof[2][0];
  };
  // The upper skin of a `wing` section (front, back, half height, at wy(0)) run on inboard from
  // its root rib at `rootX` over the cabin roof: each facet stays in its own plane and stops
  // 2 cm inside the roof skin, where it sinks into it.
  const overRoof = (side, rootX, front, back, half) => {
    const quarter = (front - back) * 0.25,
      crest = [
        [front, 0],
        [front - quarter, half],
        [back + quarter, half * 0.52],
        [back, 0],
      ];
    for (let k = 0; k < crest.length - 1; k++) {
      const [za, ha] = crest[k],
        [zb, hb] = crest[k + 1],
        edge = Array.from({ length: 9 }, (_, n) => {
          const zz = za + ((zb - za) * n) / 8,
            yy = wy(0) + ha + ((hb - ha) * n) / 8;
          return [side * roofX(zz, yy + 0.02), yy, zz];
        });
      sheet(
        d,
        [[side * rootX, wy(0) + ha, za], ...edge, [side * rootX, wy(0) + hb, zb]],
        paint,
        [0, 1, 0],
      );
    }
  };
  for (const side of [-1, 1]) {
    wing(
      d,
      [
        [side * 0.86, wy(0.86), le(0.86), 1.15, 0.16],
        [side * 9.55, wy(9.55), le(9.55), 1.15, 0.14],
        [side * 9.905, wy(9.905), 2.34, 0.86, 0.09],
      ],
      paint,
    );
    // The wing carries over the cabin roof as its upper skin. The root ribs stood up to 0.24 m
    // proud on the roof corners with the bare roof between them.
    overRoof(side, 0.86, le(0), 1.15, 0.16);
    // Fixed trailing edge between the roof and the flap, a finger short of the flap's end rib
    // and faired into the roof the same way. The flap's inner end hung 12 cm clear of the roof
    // corner, with sky between them from below and behind.
    wing(
      d,
      [
        [side * 0.72, wy(0.72), 1.15, te(0.72), 0.035],
        [side * 0.97, wy(0.97), 1.15, te(0.97), 0.035],
      ],
      paint,
    );
    overRoof(side, 0.72, 1.15, te(0), 0.035);
    wing(
      d,
      [
        [side * 0.94, wy(0.94) + 0.004, 2.628, 2.36, 0.042],
        [side * 9.5, wy(9.5) + 0.004, 2.628, 2.36, 0.039],
      ],
      dark,
    );
    // The flap ends a finger short of the aileron's inner rib (it stopped 5 cm short, an open
    // slot through the wing).
    for (const [kind, a, b] of [
      ['flap', 0.98, 6.31],
      ['aileron', 6.32, 9.5],
    ]) {
      const g = group(root, `TwinOtter-${kind}-${side}`, [side * a, wy(a), 1.15]);
      const dd = detailKit(g, g.name);
      wing(
        dd,
        [
          [0, 0, 0, te(a) - 1.15, 0.035],
          [side * (b - a), wy(b) - wy(a), 0, te(b) - 1.15, 0.031],
        ],
        paint,
      );
      if (kind === 'flap')
        for (let x = a + 0.3; x < b; x += 1.08) {
          // Hinge arms hang from the flap's own lower skin: lifted with the dihedral along the
          // span and rooted inside the section. They sat at one height in the hinge frame, 3 to
          // 26 cm under the flap.
          const lift = ((wy(b) - wy(a)) * (x - a)) / (b - a);
          dd.rod(
            [side * (x - a), lift - 0.01, -0.07],
            [side * (x - a), lift - 0.16, -0.38],
            0.02,
            metal,
          );
          dd.rod(
            [side * (x - a), lift - 0.16, -0.38],
            [side * (x - a), lift - 0.09, -0.48],
            0.025,
            dark,
          );
        }
      dd.finish();
      bindings.push({
        node: g.name,
        source: kind === 'flap' ? 'flapPosition' : 'rollInput',
        property: 'rotation',
        axis: 'x',
        scale: kind === 'flap' ? -0.65 : -side * 0.32,
      });
    }
    for (let x = 1.1; x < 9.5; x += 0.55)
      for (let u = 0.14; u < 0.8; u += 0.13) {
        const h = 0.15 * (u < 0.25 ? u / 0.25 : 1 - (u - 0.25) * 0.96);
        d.add(new T.SphereGeometry(0.003, 4, 2), metal, [
          side * x,
          wy(x) + h + 0.003,
          2.62 - u * 1.47,
        ]);
      }
    const a = new T.Vector3(side * 0.88, 1.1, 1.1),
      b = new T.Vector3(side * 4.1, wy(4.1) - 0.08, 1.52);
    // Streamlined lift strut (elliptical section, chord fore and aft), not a square box.
    fairedLeg(d, a.toArray(), b.toArray(), 0.045, 0.135, 1, paint);
    d.rod([side * 3, 2.1, 1.38], [side * 3, wy(3) - 0.05, 1.38], 0.019, metal);
    ellipsoid(
      d,
      [side * 9.87, wy(9.87), 1.45],
      [0.05, 0.045, 0.09],
      side > 0 ? d.red : d.green,
      10,
    );
    // The boom runs back along its own line into the wing's lower skin; it stopped 3 cm under it.
    d.rod([side * 7.9, wy(7.9) - 0.049, 2.25], [side * 7.9, wy(7.9) - 0.12, 3.1], 0.013, metal);
    // The tailplane's root rib is inside the fin. It ended 0.19 m out, 11 cm clear of the fin
    // skin on each side.
    wing(
      d,
      [
        [side * 0.02, 3.04, -5.2, -6.25, 0.095],
        [side * 3.06, 3.04, -5.2, -6.25, 0.09],
        [side * 3.145, 3.04, -5.36, -6.23, 0.065],
      ],
      paint,
    );
    const e = group(root, `TwinOtter-elevator-${side}`, [side * 0.2, 3.04, -6.25]),
      ed = detailKit(e, e.name);
    wing(
      ed,
      [
        [0, 0, 0, -0.43, 0.025],
        [side * 2.87, 0, 0, -0.4, 0.022],
      ],
      accent,
    );
    ed.finish();
    bindings.push({
      node: e.name,
      source: 'pitchInput',
      property: 'rotation',
      axis: 'x',
      scale: 0.35,
    });
  }
  const fin = [
    [-4.4, 2.66],
    [-4.72, 2.9],
    [-6.24, 5.84],
    [-6.43, 5.94],
    [-7.7, 5.82],
    [-7.15, 2.02],
  ];
  // Fin and rudder are tapered sections (10 % of the combined chord, at most 0.15 m thick), not
  // constant-thickness slabs; the rudder hinge leans back with the fin.
  const fixedFin = fin.map(([zz, yy], i) =>
      i === 4 ? [zz + 0.37, yy] : i === 5 ? [zz + 0.47, yy] : [zz, yy],
    ),
    rudderOutline = [
      [0, 0],
      [0, 3.86],
      [-0.39, 3.86],
      [-0.47, 0],
    ],
    span = (outline, yy) => {
      const [front, back] = chordAt(outline, yy);
      return front - back;
    },
    lean = Math.atan2(0.65, 3.8),
    finHalf = (yy) =>
      Math.min(
        0.075,
        Math.max(
          0.014,
          0.05 * (span(fixedFin, yy) + span(rudderOutline, (yy - 2.02) / Math.cos(lean))),
        ),
      ),
    rudderRib = (yy) => {
      const h = finHalf(2.02 + yy * Math.cos(lean));
      return [yy, ...chordAt(rudderOutline, yy), h * 0.5, h * 0.55, 0.003];
    };
  foil(
    d,
    outlineRibs(fixedFin).map(([yy, f, b]) => [
      yy,
      f,
      b,
      finHalf(yy),
      finHalf(yy) * 0.35,
      finHalf(yy) * 0.55,
    ]),
    paint,
  );
  const rud = group(root, 'TwinOtter-rudder', [0, 2.02, -6.68]);
  rud.rotation.x = -lean;
  const moving = group(rud, 'TwinOtter-rudder-moving'),
    rd = detailKit(moving, moving.name);
  foil(
    rd,
    outlineRibs(rudderOutline).map(([yy]) => rudderRib(yy)),
    accent,
  );
  // Rib stitching on the rudder surface (it was fixed to the fin, floating beside the rudder).
  for (const side of [-1, 1])
    for (let yy = 0.3; yy < 3.7; yy += 0.21) {
      const rib = rudderRib(yy);
      outline(
        rd,
        [-0.05, -0.12, -0.3, -0.34].map((zz) => [side * (foilX(rib, zz) + 0.002), yy, zz]),
        0.002,
        metal,
        false,
      );
    }
  rd.finish();
  bindings.push({
    node: moving.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.4,
  });
  // Nacelles are low-slung PT6 cowls, three blades, 2.59 m diameter, 1.52 m clearance.
  for (const [i, side] of [1, -1].entries()) {
    const x = side * 2.815,
      ey = 2.815,
      ez = 4.1,
      eg = group(root, `engine-${i + 1}`, [x, ey, ez]),
      nd = detailKit(eg, `TwinOtter-nacelle-${i}`);
    const ns = [
      [0.03, 0.29, -0.43, 0.24],
      [-0.38, 0.35, -0.52, 0.29],
      [-0.95, 0.36, -0.55, 0.3],
      [-1.65, 0.34, -0.4, 0.3],
      [-2.55, 0.24, -0.13, 0.24],
      [-2.9, 0.025, 0, 0.07],
    ].map(([zz, w, b, t]) => ({
      z: zz,
      points: Array.from({ length: 16 }, (_, j) => {
        const a = (j * Math.PI) / 8;
        return [Math.sin(a) * w, (b + t) / 2 + (Math.cos(a) * (t - b)) / 2];
      }),
    }));
    loft(nd, ns, paint);
    // PT6 inlet under the spinner: a lipped round mouth set into the nacelle nose, not a dark
    // lens on its face.
    const mouth = Array.from({ length: 20 }, (_, j) => {
      const a = (j * Math.PI) / 10;
      return [Math.cos(a) * 0.16, -0.33 + Math.sin(a) * 0.12, 0.1];
    });
    sheet(
      nd,
      mouth.map(([mx, my, mz]) => [mx * 0.85, -0.33 + (my + 0.33) * 0.85, mz - 0.05]),
      dark,
      [0, 0, 1],
    );
    for (let j = 0; j < 20; j++) {
      const a = mouth[j],
        b = mouth[(j + 1) % 20],
        inner = (q) => [q[0] * 0.85, -0.33 + (q[1] + 0.33) * 0.85, q[2] - 0.05];
      quad(nd, a, b, inner(b), inner(a), dark, [-a[0], -a[1] - 0.33, 0]);
    }
    outline(nd, mouth, 0.02, paint);
    // The inlet duct fairs back into the nacelle's lower lip.
    loft(
      nd,
      [
        [0.1, 1.08, 1.1],
        [-0.15, 1.2, 1.35],
        [-0.45, 1.3, 1.6],
      ].map(([z, sx, sy]) => ({
        z,
        points: Array.from({ length: 20 }, (_, j) => {
          const a = (j * Math.PI) / 10;
          return [Math.cos(a) * 0.16 * sx, -0.33 + Math.sin(a) * 0.12 * sy];
        }),
      })),
      paint,
      { caps: false },
    );
    for (const r of ns.slice(1, -1))
      outline(
        nd,
        r.points.map((q) => [...q, r.z]),
        0.002,
        metal,
      );
    for (const sign of [-1, 1]) {
      nd.rod([sign * 0.25, -0.04, -0.53], [sign * 0.45, -0.08, -0.7], 0.085, metal);
      nd.add(new T.CircleGeometry(0.075, 14).rotateY(sign * 0.8), dark, [
        sign * 0.45,
        -0.08,
        -0.715,
      ]);
    }
    nd.finish();
    const prop = group(eg, `TwinOtter-propeller-${i}`, [0, 0, 0.05]),
      pd = detailKit(prop, prop.name);
    spinner(pd, [0, 0, 0], 0.22, 0.48, metal);
    for (let j = 0; j < 3; j++) {
      const blade = group(prop, `TwinOtter-blade-${i}-${j}`);
      blade.rotation.z = (j * Math.PI * 2) / 3;
      const bd = detailKit(blade, blade.name),
        pts = [
          [0.14, -0.055, 0],
          [0.55, -0.1, 0.02],
          [1.24, -0.065, 0],
          [1.295, -0.035, 0],
          [1.295, 0.035, 0],
          [0.68, 0.09, -0.015],
          [0.14, 0.055, 0],
        ];
      sheet(bd, pts, dark, [0, 0, 1]);
      sheet(
        bd,
        pts.map((q) => [q[0], q[1], q[2] - 0.018]),
        dark,
        [0, 0, -1],
      );
      bd.box([0.055, 0.09, 0.02], [1.26, 0, -0.003], paint);
      bd.finish();
    }
    pd.finish();
    enginePoints.push({ id: eg.name, position: [x, ey, ez] });
    rotors.push({ node: prop.name, axis: 'z', multiplier: 1, engine: eg.name });
  }
  // Fixed single tyres. 4.53 m wheelbase and 3.70 m track, no false retraction animation.
  for (const [i, x, zz, r, top] of [
    [0, 0, 5.98, 0.34, 1.04],
    [1, 1.85, 1.45, 0.38, 1.15],
    [2, -1.85, 1.45, 0.38, 1.15],
  ]) {
    const g = group(root, `TwinOtter-gear-${i}`),
      gd = detailKit(g, g.name);
    gd.rod([i ? Math.sign(x) * 0.85 : 0, top, zz + 0.08], [x, r, zz], i ? 0.085 : 0.045, metal);
    if (i) gd.rod([Math.sign(x) * 0.84, 1.08, zz - 0.68], [x, r + 0.07, zz], 0.055, dark);
    else {
      gd.rod([0.14, 0.94, zz - 0.12], [0.14, r, zz], 0.027, metal);
      gd.rod([-0.14, 0.94, zz - 0.12], [-0.14, r, zz], 0.027, metal);
    }
    wheel(gd, [x, r, zz], r, 0.21, rubber, metal);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 8; j++)
        ellipsoid(
          gd,
          [
            x + side * 0.074,
            r + Math.cos((j * Math.PI) / 4) * r * 0.35,
            zz + Math.sin((j * Math.PI) / 4) * r * 0.35,
          ],
          [0.006, 0.013, 0.013],
          dark,
          6,
        );
    }
    gd.finish();
  }
  // Both antenna masts stand 3 cm in the roof skin, the aerial wire still on the aft mast's tip.
  // They were drawn 9 and 12 cm above the roof, on nothing.
  const mastFront = sample(3.1, 3) - 0.03,
    mastAft = sample(-2.6, 3) - 0.03;
  d.rod([0, mastFront, 3.1], [0, mastFront + 0.35, 2.98], 0.02, dark);
  d.rod([0, mastAft, -2.6], [0, mastAft + 0.3, -2.8], 0.016, dark);
  d.rod([0, mastAft + 0.3, -2.8], [0, 5.77, -6.37], 0.003, dark);
  d.finish();
  const { stations: controlStations, ...interior } = twinOtterCockpit(
    root,
    { paint, accent, dark, metal },
    rings,
  );
  cleanGeometry(root);
  return {
    root,
    frame: { ...twinOtterFrame(), controlStations },
    enginePoints,
    visual: { rotors, gearNodes: [], flaps: [], ailerons: [], animation: { bindings }, interior },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

function twinOtterCockpit(root, m, sections) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'TwinOtter-cabin'),
    ins = instrumentGeometry(cabin, 'TwinOtter'),
    pt = panelTools(d),
    { bindings, derived, ink, black } = ins;
  // Near-black panel face, as in the Twin Otter cockpit photographs (was slate blue).
  const face = mat('TwinOtter-panel', '#30363a'),
    liner = mat('TwinOtter-liner', '#d2d3c8'),
    seat = mat('TwinOtter-seat', '#59646a');
  const P = partPalette({ grip: black, steel: m.dark, alloy: m.metal });
  const k = 0.00162,
    px = (u) => (650 - u) * k,
    py = (v) => 2.03 + (370 - v) * k,
    z = 5.28,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  const edge = [
    [218, 446],
    [210, 352],
    [235, 306],
    [310, 275],
    [485, 235],
    [545, 218],
    [757, 218],
    [872, 244],
    [1062, 280],
    [1114, 326],
    [1126, 449],
  ].map((q) => at(...q));
  const screens = [
    [393, 370, 160, 111],
    [654, 328, 135, 103],
    [654, 436, 135, 92],
    [953, 373, 158, 110],
  ];
  const holes = screens.map(([u, v, w, h]) => rect(px(u), py(v), w * k, h * k, z));
  holes.push(rect(px(534), py(300), 0.065, 0.053, z));
  sheet(d, edge, face, [0, 0, -1], holes);
  sheet(
    d,
    edge.map((q) => [q[0], q[1], q[2] + 0.14]),
    black,
    [0, 0, 1],
  );
  outline(d, edge.slice(1, 11), 0.026, m.dark, false);
  // The deep coaming joins the panel arch to the forward windshield sill, concealing
  // the inside of the nose without blocking the pilot's horizontal sightline.
  for (const side of [-1, 1])
    quad(
      d,
      [0, 2.284, 5.28],
      [side * 0.7, 2.18, 5.28],
      [side * 0.7, 2.3, 5.84],
      [0, 2.456, 5.84],
      m.dark,
      [0, 1, 0],
    );
  d.box([1.46, 0.14, 0.026], [0, 1.81, z - 0.006], face);
  for (const side of [-1, 1]) d.box([0.59, 0.07, 0.026], [side * 0.44, 1.9, z - 0.006], face);
  const sources = {};
  for (const [name, component, path] of [
    ['trueAirspeed', 'aircraftState', ['airspeed']],
    ['altitude', 'transform', ['pos', 1]],
    ['yaw', 'aircraftState', ['yaw']],
    ['roll', 'aircraftState', ['roll']],
    ['pitch', 'aircraftState', ['pitch']],
    ['verticalSpeed', 'aircraftState', ['verticalSpeed']],
    ['flapPosition', 'aircraftState', ['flapPosition']],
    ['power', 'aircraftInput', ['power']],
    ['pitchInput', 'aircraftInput', ['pitch']],
    ['rollInput', 'aircraftInput', ['roll']],
    ['yawInput', 'aircraftInput', ['yaw']],
    ['engine1', 'aircraftState', ['engines', 'engine-1', 'rpm']],
    ['engine2', 'aircraftState', ['engines', 'engine-2', 'rpm']],
  ])
    sources[name] = { component, path };
  Object.assign(derived, {
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', 2 * Math.PI] },
    degreesTrue: { op: 'multiply', args: ['trueHeading', 180 / Math.PI] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    rpm1: { op: 'multiply', args: ['engine1', 100] },
    rpm2: { op: 'multiply', args: ['engine2', 100] },
  });
  for (const [i, [u, v, w, h]] of screens.entries()) {
    const x = px(u),
      y = py(v),
      sw = w * k,
      sh = h * k;
    sheet(
      d,
      rect(x, y, sw + 0.025, sh + 0.025, z - 0.004),
      m.dark,
      [0, 0, -1],
      [rect(x, y, sw, sh, z - 0.004)],
    );
    for (const side of [-1, 1]) {
      pt.knob(x + side * (sw / 2 + 0.008), y - sh / 2 - 0.006, z - 0.017, 0.008);
      for (let j = 0; j < 7; j++)
        d.box(
          [0.006, 0.004, 0.004],
          [x + side * (sw / 2 + 0.008), y + sh * 0.38 - j * sh * 0.11, z - 0.015],
          ink,
        );
    }
    if (i === 0 || i === 3) {
      const hx = x - 0.012,
        hy = y + 0.018;
      sheet(
        d,
        rect(x, y, sw, sh, z + 0.006),
        black,
        [0, 0, -1],
        [rect(hx, hy, 0.12, 0.085, z + 0.006)],
      );
      ins.horizon(`PFD-${i}-attitude`, [hx, hy, z + 0.011], 0.12, 0.085, { blankBackdrop: true });
      ins.readout(`PFD-${i}-speed`, [x + 0.098, hy, z - 0.009], 'knots', 3, 0.01, ink, false, true);
      ins.readout(
        `PFD-${i}-altitude`,
        [x - 0.091, hy, z - 0.009],
        'feet',
        5,
        0.007,
        ink,
        true,
        true,
      );
      d.text('TAS', [x + 0.097, y + 0.067, z - 0.012], 0.0045, Math.PI, ink, 'display');
      d.text('GEO FT', [x - 0.09, y + 0.067, z - 0.012], 0.004, Math.PI, ink, 'display');
      ins.dial(
        `PFD-${i}-VSI`,
        [x + 0.096, y - 0.048, z - 0.015],
        0.02,
        'verticalFpm',
        [
          [-3000, -2.2],
          [0, 0],
          [3000, 2.2],
        ],
        [-3000, 0, 3000],
        'VSI',
      );
      d.text('SIM ATT', [hx, y + 0.074, z - 0.012], 0.004, Math.PI, ink, 'display');
      const rose = group(cabin, `TwinOtter-PFD-${i}-rose`, [hx, y - 0.047, z - 0.015]),
        rd = detailKit(rose, rose.name);
      for (let deg = 0; deg < 360; deg += 30) {
        const a = (deg * Math.PI) / 180,
          p = (r) => [-Math.sin(a) * r, Math.cos(a) * r, 0];
        rd.rod(p(0.019), p(0.025), 0.0007, ink);
        if (deg % 90 === 0) rd.text(['N', 'E', 'S', 'W'][deg / 90], p(0.014), 0.004, Math.PI, ink);
      }
      rd.finish();
      bindings.push({
        node: rose.name,
        source: 'trueHeading',
        property: 'rotation',
        axis: 'z',
        scale: -1,
        period: 2 * Math.PI,
        responseSeconds: 0.15,
      });
      ins.available(`PFD-${i}-heading`, 'trueHeading', rose.name);
      d.text('TRUE', [hx, y - 0.08, z - 0.016], 0.004, Math.PI, ink, 'display');
    } else {
      sheet(d, rect(x, y, sw, sh, z + 0.005), black, [0, 0, -1]);
      if (i === 1) {
        d.text('NAV DATA', [x, y + 0.03, z - 0.01], 0.013, Math.PI, ink);
        d.text('UNAVAILABLE', [x, y, z - 0.01], 0.011, Math.PI, ink, 'display');
        d.text('COM --  NAV --', [x, y - 0.045, z - 0.01], 0.008, Math.PI, ink, 'display');
      } else {
        for (const [j, dx] of [0.046, -0.046].entries())
          ins.dial(
            `engine-${j}-indicator`,
            [x + dx, y + 0.015, z - 0.012],
            0.029,
            `rpm${j + 1}`,
            [
              [0, -2.3],
              [100, 2.3],
            ],
            [0, 50, 100],
            'RPM %',
          );
        d.text('TRQ -- ITT -- NG --', [x, y - 0.036, z - 0.014], 0.006, Math.PI, ink);
        d.text('FUEL -- OIL --', [x, y - 0.052, z - 0.014], 0.006, Math.PI, ink);
      }
    }
  }
  ins.horizon('standby-attitude', at(534, 300, 0.012), 0.065, 0.053, { blankBackdrop: true });
  ins.dial(
    'standby-heading',
    at(782, 301, -0.014),
    0.027,
    'degreesTrue',
    [
      [0, 0],
      [360, Math.PI * 2],
    ],
    [0, 90, 180, 270],
    'TRUE',
    { period: 2 * Math.PI },
  );
  // Upper AFCS/fire controls, dual audio controllers, two electrical sub-panels.
  for (const [u, v, w, h, label] of [
    [650, 245, 148, 31, 'AFCS'],
    [440, 290, 95, 29, 'AUDIO'],
    [877, 290, 96, 29, 'AUDIO'],
  ]) {
    d.box([w * k, h * k, 0.014], at(u, v, -0.014), black);
    for (let j = 0; j < 8; j++) {
      pt.knob(px(u - w * 0.39 + j * w * 0.11), py(v), z - 0.029, 0.0035);
      d.box([0.008, 0.003, 0.004], at(u - w * 0.39 + j * w * 0.11, v - 7, -0.027), ink);
    }
    d.text(label, at(u, v + 10, -0.029), 0.0045, Math.PI, ink);
  }
  for (const u of [549, 768]) {
    d.box([0.034, 0.031, 0.012], at(u, 244, -0.015), m.accent);
    d.text('FIRE', at(u, 244, -0.022), 0.007, Math.PI, ink);
  }
  // Series 400 lower switch panels. On the pilot's ELECTRICAL panel the battery master and the two
  // engine start switches are working control stations (see the end of this function).
  const stationSwitches = {
    0: 'TwinOtter-battery-master',
    3: 'TwinOtter-start-1',
    4: 'TwinOtter-start-2',
  };
  for (const [u0, label, legends] of [
    [
      428,
      'ELECTRICAL',
      ['BATT', 'GEN 1', 'GEN 2', 'START 1', 'START 2', 'IGN 1', 'IGN 2', 'INV', 'AVION', 'EXT PWR'],
    ],
    [
      880,
      'ENVIRONMENT',
      ['PITOT', 'STALL', 'WSHLD', 'PROP', 'BOOT', 'FAN', 'HEAT', 'NAV', 'STROBE', 'LDG'],
    ],
  ]) {
    d.text(label, at(u0, 470, -0.027), 0.008, Math.PI, ink);
    for (let j = 0; j < 10; j++) {
      const u = u0 - 85 + j * 19;
      d.text(legends[j], at(u, 484, -0.021), 0.0034, Math.PI, ink);
      if (u0 === 428 && stationSwitches[j]) {
        // A working switch: its own pivot carries the toggle (the start switches under red
        // guards) and the control metadata, as the toggles rotate about their bushing.
        const pivot = group(cabin, stationSwitches[j], at(u, 500, -0.019)),
          sd = detailKit(pivot, `${pivot.name}-moving`);
        switchGeometry(sd, { style: j ? 'guarded' : 'toggle', palette: P, scale: j ? 1 : 1.15 });
        sd.finish();
        pivot.userData.aircraftControl = {
          action: 'engine',
          ...(j ? { engine: j === 3 ? 'engine-1' : 'engine-2' } : {}),
          motion: { property: 'rotation', axis: 'x', scale: 0.7, offset: -0.7 },
        };
        continue;
      }
      d.add(bar(at(u, 500, -0.022), at(u, 493, -0.038), 0.0016, 8, 0.0026), m.metal);
    }
  }
  for (const u of [507, 561, 782]) {
    d.box([0.034, 0.037, 0.012], at(u, 354, -0.012), black);
    pt.knob(px(u), py(351), z - 0.028, 0.006);
  }
  // Common pitch column with split ram-horn wheels, photographed geometry rather than two sticks.
  // The single centre column rises out of a floor boot to a Y-shaped head; each painted arm ends
  // in a boss carrying its pilot's wheel on a short shaft.
  const column = group(cabin, 'TwinOtter-column', [0, 1.47, 4.71]),
    cd = detailKit(column, column.name);
  cd.add(
    lathe(
      [
        [0.075, -0.38],
        [0.068, -0.35],
        [0.056, -0.33],
        [0.05, -0.3],
        [0.04, -0.28],
        [0.033, -0.26],
      ],
      16,
      28,
    ),
    P.tread,
  );
  cd.add(bar([0, -0.3, 0], [0, 0.3, 0], 0.031, 18, 0.029), face);
  cd.add(
    lathe(
      [
        [0, 0.27],
        [0.036, 0.27],
        [0.04, 0.3],
        [0.036, 0.35],
        [0, 0.36],
      ],
      14,
    ),
    face,
  );
  for (const side of [-1, 1]) {
    cd.add(
      tube(
        [
          [0, 0.33, 0],
          [side * 0.12, 0.4, 0.02],
          [side * 0.3, 0.5, 0.036],
          [side * 0.44, 0.555, 0.04],
        ],
        0.021,
        16,
      ),
      face,
    );
    cd.add(bar([side * 0.425, 0.56, 0.04], [side * 0.485, 0.56, 0.04], 0.029, 14), face);
    const g = group(column, `TwinOtter-yoke-${side}`, [side * 0.47, 0.55, 0.01]),
      gd = detailKit(g, g.name);
    otterWheel(gd, P);
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'rollInput',
      property: 'rotation',
      axis: 'z',
      scale: 0.65,
    });
  }
  cd.finish();
  bindings.push({
    node: column.name,
    source: 'pitchInput',
    property: 'rotation',
    axis: 'x',
    scale: -0.12,
  });
  const ped = group(cabin, 'TwinOtter-pedestal', [0, 1.65, 4.9]);
  ped.rotation.x = 0.5;
  const pd = detailKit(ped, ped.name);
  beveledBox(pd, [0.22, 0.32, 0.16], [0, 0, 0], face);
  pd.box([0.19, 0.18, 0.012], [0, 0.05, -0.09], black);
  for (let r = 0; r < 5; r++)
    for (let c = 0; c < 8; c++)
      pd.box([0.014, 0.012, 0.004], [-0.078 + c * 0.022, 0.12 - r * 0.03, -0.099], m.dark);
  for (const side of [-1, 1]) {
    pd.box([0.07, 0.5, 0.035], [side * 0.08, -0.39, 0.025], black);
    // Circuit-breaker heads: small studs (they were 110-triangle spheres, 6600 in all).
    for (let r = 0; r < 10; r++)
      for (let c = 0; c < 3; c++)
        pd.add(new T.CylinderGeometry(0.004, 0.004, 0.006, 6).rotateX(Math.PI / 2), ink, [
          side * 0.08 - 0.02 + c * 0.02,
          -0.18 - r * 0.045,
          0.005,
        ]);
  }
  pd.finish();
  // Paired power/propeller/condition levers remain overhead. Series 400 switches
  // moved to lower panel; the old crowded overhead switchboard is deliberately absent.
  const oh = group(cabin, 'TwinOtter-overhead', [0, 2.88, 4.55]);
  oh.rotation.x = -Math.PI / 2;
  const od = detailKit(oh, oh.name);
  beveledBox(od, [0.34, 0.46, 0.055], [0, 0, 0], liner);
  // The pilot sits below and left of the quadrant and sees the levers almost end-on. The
  // propeller levers hang 1 cm lower, and their alloy knobs are separate parts rather than merged
  // into the shafts, so at full RPM the knobs show under the power knobs instead of behind them.
  // Power levers carry broad black grips, the propeller levers ribbed blue knobs and the fuel
  // levers red ones (Viking -400 overhead). Each part hangs from its pivot: a child group turns
  // the library's upright lever (+Y) down out of the console (local -Z).
  for (const [i, x, style, palette, source, reach] of [
    [0, 0.12, 'throttle-t', { black }, 'power', 0.11],
    [1, 0.07, 'throttle-t', { black }, 'power', 0.11],
    [2, 0.025, 'prop', {}, null, 0.12],
    [3, -0.025, 'prop', {}, null, 0.12],
    [4, -0.07, 'throttle', { black: m.accent }, null, 0.11],
    [5, -0.12, 'throttle', { black: m.accent }, null, 0.11],
  ]) {
    od.box([0.012, 0.29, 0.006], [x, 0, -0.031], black);
    const g = group(oh, `TwinOtter-overhead-lever-${i}`, [x, 0, -0.035]),
      hang = group(g, `${g.name}-arm`);
    hang.rotation.x = -Math.PI / 2;
    const dd = detailKit(hang, g.name);
    leverGeometry(dd, {
      style,
      height: reach,
      rake: 0.03,
      scale: style === 'throttle-t' ? 0.82 : 1,
      palette: { ...partPalette({ alloy: m.metal }), ...palette },
    });
    dd.finish();
    if (source)
      bindings.push({ node: g.name, source, property: 'rotation', axis: 'x', scale: 0.65 });
  }
  od.text('POWER PROP FUEL', [0, 0.18, -0.04], 0.012, Math.PI, black);
  // Flap selector at the aft right of the console: a lever with a flap-shaped knob hanging in its
  // own gated slot, beside the position scale (UP 10 20 37.5).
  od.box([0.014, 0.085, 0.006], [-0.152, 0.002, -0.031], black);
  for (const [j, label] of ['UP', '10', '20', 'FULL'].entries()) {
    const y = 0.083 * Math.sin(-0.35 + j * 0.25);
    od.box([0.01, 0.0018, 0.002], [-0.137, y, -0.0285], ink);
    od.text(label, [-0.118, y, -0.029], 0.0065, Math.PI, ink);
  }
  const flapLever = group(oh, 'TwinOtter-flap-lever', [-0.152, 0.0, -0.035]),
    flapArm = group(flapLever, 'TwinOtter-flap-lever-arm');
  flapArm.rotation.x = -Math.PI / 2;
  const fd = detailKit(flapArm, flapLever.name);
  fd.add(place(roundedBox([0.008, 0.075, 0.014], 0.002, 1), [0, 0.0375, 0]), m.metal);
  fd.add(
    place(
      loftUp([
        { y: 0, points: contour(0, 0.004, 0.006, 0.022, 12, 2.4) },
        { y: 0.008, points: contour(0, 0.002, 0.009, 0.03, 12, 2.4) },
        { y: 0.032, points: contour(0, 0.002, 0.009, 0.03, 12, 2.4) },
        { y: 0.04, points: contour(0, 0.004, 0.006, 0.022, 12, 2.4) },
      ]),
      [0.02, 0.083, 0.0],
      [0, 0, Math.PI / 2],
    ),
    P.white,
  );
  fd.finish();
  // UP at rest is forward in the slot; full flap swings the knob aft, toward the crew.
  flapLever.userData.aircraftControl = {
    action: 'flaps',
    motion: { property: 'rotation', axis: 'x', scale: 0.75, offset: -0.35 },
  };
  od.text('FLAP', [-0.152, -0.11, -0.04], 0.01, Math.PI, ink);
  od.finish();
  // Floor, two pilot seats, belts, pedals, side door trim and 19-seat utility cabin.
  fittedFloor(d, sections, m.dark, { y: 1.09, front: 5.3, back: -1.575, width: 1.68 });
  for (const side of [-1, 1]) {
    // Armrest rail along the lined sidewall.
    d.add(bar([side * 0.855, 1.66, 4.75], [side * 0.855, 1.66, 4.23], 0.015, 12), m.dark);
    for (const off of [-0.105, 0.105]) {
      const pedal = group(cabin, `TwinOtter-pedal-${side}-${off < 0 ? 'a' : 'b'}`, [
          side * 0.43 + off,
          1.18,
          5.18,
        ]),
        dd = detailKit(pedal, pedal.name);
      otterPedal(dd, P, Math.sign(off));
      dd.finish();
      bindings.push({
        node: pedal.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        // Right rudder pushes the right pedal (-X) forward.
        scale: off < 0 ? 0.04 : -0.04,
      });
    }
  }
  const seats = [
    [0.43, 4.3],
    [-0.43, 4.3],
  ];
  for (let row = 0; row < 6; row++) {
    seats.push([0.58, 3.15 - row * 0.79], [-0.22, 3.15 - row * 0.79], [-0.66, 3.15 - row * 0.79]);
  }
  seats.push([0.58, -1.6]);
  // Cabin half width at a station and height, from the loft sections.
  const rings = [...sections].sort((a, b) => b.z - a.z),
    skinX = (zz, yy) => {
      const n = Math.max(
          0,
          rings.findIndex((r, j) => j < rings.length - 1 && zz <= r.z && zz >= rings[j + 1].z),
        ),
        a = rings[n],
        b = rings[n + 1],
        f = (a.z - zz) / (a.z - b.z),
        q = a.points.map(([x0, y0], j) => [
          x0 + (b.points[j][0] - x0) * f,
          y0 + (b.points[j][1] - y0) * f,
        ]);
      for (let j = 0; j < q.length / 2; j++) {
        const [x0, y0] = q[j],
          [x1, y1] = q[j + 1];
        if ((yy - y0) * (yy - y1) <= 0 && y0 !== y1)
          return x0 + ((x1 - x0) * (yy - y0)) / (y1 - y0);
      }
      return q[3][0];
    };
  seats.forEach(([seatX, zz], i) => {
    const pilot = i < 2,
      w = pilot ? 0.44 : 0.39,
      lift = pilot ? 0.3 : 0,
      // Where the belly rises aft the outboard seats move in so legs and cushions stay inside.
      x =
        Math.sign(seatX) *
        Math.min(
          Math.abs(seatX),
          skinX(zz, 1.12) - w * 0.38 - 0.03,
          skinX(zz, 1.33) - w / 2 - 0.02,
        );
    beveledBox(d, [w, 0.11, 0.42], [x, 1.38 + lift, zz], seat, 0.035);
    beveledBox(d, [w, 0.54, 0.12], [x, 1.7 + lift, zz - 0.19], seat, 0.04);
    beveledBox(d, [w * 0.7, 0.17, 0.13], [x, 2.02 + lift, zz - 0.19], seat, 0.035);
    for (const sign of [-1, 1])
      d.rod(
        [x + sign * w * 0.38, 1.07, zz],
        [x + sign * w * 0.38, 1.34 + lift, zz],
        0.017,
        m.metal,
      );
    d.rod(
      [x - w * 0.38, 1.45 + lift, zz - 0.14],
      [x + w * 0.36, 1.45 + lift, zz + 0.13],
      0.012,
      liner,
    );
    d.box([0.04, 0.013, 0.03], [x + 0.04, 1.465 + lift, zz + 0.04], m.metal);
  });
  // Close the nose behind and beside the panel down to the floor, so no painted skin shows around
  // the panel or forward of the pedals.
  cockpitBulkhead(d, root, { z: 5.3, yFrom: 1.06, yTo: 2.26, material: face });
  otterLiner(d, sections, mat('TwinOtter-sidewall', '#8d9597'), m.dark);
  d.text('PARK BRAKE', at(268, 490, -0.02), 0.0045, Math.PI, ink);
  d.finish();
  // The parking brake T-handle under the left end of the panel (the battery master and start
  // switches are modeled on the ELECTRICAL panel above).
  const stations = [{ action: 'brake', style: 'tee', at: at(268, 505, -0.019) }];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
