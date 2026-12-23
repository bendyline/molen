/** Series 400 Twin Otter. Viking 01-18 three-view and Bidini C-GOVN cockpit.
 * Hand-authored contours in metres; photo/reference calibration is in reference-review.json.
 */
import { avionicsUnit } from './avionics-units.mjs';
import { cockpitBulkhead, cockpitLiner } from './cockpit-fit.mjs';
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
import { crewSeat } from './cockpit-seats.mjs';
import { finishCockpit } from './cockpit-surfaces.mjs';
import {
  coaming,
  glassSurround,
  mapPocket,
  rocker,
  surface,
  whiskyCompass,
} from './ga-interior.mjs';
import { glassScreen } from './glass-screens.mjs';
import { breakers, rowSeat, switchPanel } from './heli-cockpit.mjs';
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
import { raisedPlate, ringAt, rounded, seams, skinHalfWidth, skinRoof } from './utility-cabin.mjs';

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
/** A DHC-6 rudder pedal: a broad cast pad under a ribbed toe bar, on an arm from the bulkhead. */
function otterPedal(d, P) {
  const add = (material, geometry) => d.add(place(geometry, [0, 0, 0], [0.42, 0, 0]), material);
  add(P.steel, roundedBox([0.13, 0.17, 0.012], 0.008, 1, 1));
  add(P.black, new T.BoxGeometry(0.1, 0.055, 0.004).translate(0, -0.045, -0.0075));
  for (const y of [0.03, 0.048, 0.066])
    add(P.steel, new T.BoxGeometry(0.13, 0.007, 0.008).translate(0, y, -0.009));
  add(P.steel, bar([0, 0, 0.006], [0, 0.03, 0.16], 0.013, 6));
}
/** DHC-6 control wheel, origin at its mounting point: two pale arms falling from the hub to
 * upright horns in black grips, the outer horn under a bright switch block, the autopilot
 * disconnect on the inner one. `outer` is the side the switch block is on. */
function otterWheel(d, P, casting, outer) {
  for (const s of [-1, 1]) {
    d.add(
      tube(
        [
          [s * 0.012, -0.004, -0.012],
          [s * 0.09, -0.05, -0.012],
          [s * 0.145, -0.078, -0.012],
          [s * 0.166, -0.074, -0.012],
          [s * 0.172, -0.05, -0.012],
        ],
        0.0145,
        8,
      ),
      casting,
    );
    d.add(
      place(
        loftUp(
          [
            [0, 0.0165],
            [0.05, 0.0195],
            [0.12, 0.019],
            [0.142, 0.015],
          ].map(([y, r]) => ({ y, points: contour(0, 0, r, r * 1.12, 10, 2.2) })),
        ),
        [s * 0.172, -0.058, -0.012],
        [0, 0, -s * 0.07],
      ),
      P.black,
    );
  }
  d.add(
    place(roundedBox([0.036, 0.028, 0.034], 0.005, 1, 1), [outer * 0.185, 0.094, -0.014]),
    P.alloy,
  );
  d.add(
    place(
      new T.CylinderGeometry(0.0055, 0.0055, 0.008, 8),
      [-outer * 0.163, 0.05, -0.024],
      [Math.PI / 2, 0, 0],
    ),
    P.red,
  );
  // The hub's cap over the arm's boss, and its shaft.
  d.add(
    place(
      lathe(
        [
          [0, -0.03],
          [0.029, -0.03],
          [0.031, 0.012],
          [0.026, 0.02],
          [0, 0.022],
        ],
        14,
      ),
      [0, 0, 0],
      [-Math.PI / 2, 0, 0],
    ),
    casting,
  );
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
export function buildTwinOtter(s) {
  const root = new T.Group();
  root.name = s.slug;
  root.userData.cabinLining = {
    frame: '#8d918f',
    ceiling: '#838a8a',
    wall: '#838a8a',
    floor: '#58636f',
  };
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
  // The cabin lines the sides with the same window openings (twinOtterCockpit).
  const sideWindows = [];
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
    // The crew door's window has a level sill, a raked front edge and round corners (photograph
    // of RA-67284).
    holes.push(
      rounded(
        [
          [5.21, 2.02],
          [5.0, 2.655],
          [4.62, 2.655],
          [4.62, 2.02],
        ],
        0.065,
      ).map(([zz, yy]) => pt(zz, yy)),
    );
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
    sideWindows.push({ side, holes });
    for (const [n, hole] of holes.entries()) {
      sheet(d, hole, n ? tinted : glass, [side, 0, 0]);
      outline(d, hole, 0.005, dark);
    }
    // Cockpit door, asymmetric cargo/service doors, original stencil labels and seams.
    for (const points of [
      [
        [373, 1241],
        [409.5, 1231],
        [409.5, 1304],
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
        gd.add(
          new T.CylinderGeometry(0.011, 0.013, 0.012, 6).rotateZ(-side * Math.PI * 0.5),
          dark,
          [
            x + side * 0.074,
            r + Math.cos((j * Math.PI) / 4) * r * 0.35,
            zz + Math.sin((j * Math.PI) / 4) * r * 0.35,
          ],
        );
    }
    gd.finish();
  }
  // Both antenna masts stand 1 cm in the roof skin, clear of the headliner, the aerial wire still on the aft mast's tip.
  // They were drawn 9 and 12 cm above the roof, on nothing.
  const mastFront = sample(3.1, 3) - 0.011,
    mastAft = sample(-2.6, 3) - 0.011;
  d.rod([0, mastFront, 3.1], [0, mastFront + 0.35, 2.98], 0.02, dark);
  d.rod([0, mastAft, -2.6], [0, mastAft + 0.3, -2.8], 0.016, dark);
  d.rod([0, mastAft + 0.3, -2.8], [0, 5.77, -6.37], 0.003, dark);
  d.finish();
  const { stations: controlStations, ...interior } = twinOtterCockpit(
    root,
    { paint, accent, dark, metal },
    rings,
    sideWindows,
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

function twinOtterCockpit(root, m, sections, windows) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'TwinOtter-cabin'),
    sideTrim = detailKit(cabin, 'cockpit-side-trim'),
    ins = instrumentGeometry(cabin, 'TwinOtter', { style: 'modern' }),
    { bindings, derived, ink, black } = ins;
  // From the photograph of the Series 400 C-GOVN: slate panel under a dark brow, a lighter switch
  // panel along its foot, pale grey columns, plain grey walls, grey leather seats.
  const LOWER = '#546879',
    face = mat('TwinOtter-panel', '#556476'),
    lower = mat('TwinOtter-lower-panel', LOWER),
    column = mat('TwinOtter-column', '#8d918f', { roughness: 0.6 }),
    lining = mat('TwinOtter-lining', '#9a9f9d', { roughness: 0.95 }),
    joint = mat('TwinOtter-lining-seams', '#828785', { roughness: 1 }),
    decking = mat('TwinOtter-floor', '#58636f', { roughness: 0.9 }),
    leather = mat('TwinOtter-seat', '#6b7271', { roughness: 0.8 }),
    dark = mat('TwinOtter-brow', '#2b2f33', { roughness: 0.95 }),
    belt = mat('TwinOtter-belts', '#33383b', { roughness: 0.95 });
  const P = partPalette({ grip: black, steel: m.metal, alloy: m.metal });
  // The panel in the pixels of that photograph at twice its size: the 10.4 inch displays, 211 mm
  // across, set the scale.
  const k = 0.000842,
    z = 5.28,
    px = (u) => (904 - u) * k,
    py = (v) => 2.098 - (v - 263) * k,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz],
    wall = (zz, y) => skinHalfWidth(sections, zz, y),
    roof = (zz, x) => skinRoof(sections, zz, x);
  const fit = ([x, y, zz], margin = 0.012) => {
    const limit = wall(zz, y) - margin;
    return [Math.abs(x) > limit ? Math.sign(x) * limit : x, y, zz];
  };
  // The arched panel, its foot on the switch panel.
  const half = [
    [72, 512],
    [69, 420],
    [82, 335],
    [118, 262],
    [190, 196],
    [290, 148],
    [420, 109],
    [620, 77],
  ];
  sheet(
    d,
    [
      ...half.map(([u, v]) => at(u, v)),
      at(904, 64),
      ...half.toReversed().map(([u, v]) => at(1808 - u, v)),
    ],
    face,
    [0, 0, -1],
  );
  // The brow reaches from wall to wall over it and rolls forward to the foot of the windscreen;
  // the panel is set in its dark backing.
  const sill = sections[3].z - 0.009,
    side = [
      [0.842, 2.06],
      [0.822, 2.14],
      [0.765, 2.2],
      [0.62, 2.245],
      [0.42, 2.277],
      [0.2, 2.295],
    ],
    brow = [...side, [0, 2.3], ...side.toReversed().map(([x, y]) => [-x, y])];
  sheet(
    d,
    [...brow, [-0.866, 1.75], [0.866, 1.75]].map(([x, y]) => fit([x, y, z + 0.004])),
    dark,
    [0, 0, -1],
  );
  coaming(d, {
    outline: brow,
    z,
    overhang: (x) => 0.055 - 0.02 * Math.abs(x),
    thickness: 0.024,
    fit,
    material: dark,
    middle: [0, 1.9],
    sill: (x) => {
      const reach = Math.min(Math.abs(x), 0.744);
      return [Math.sign(x) * reach, roof(sill, reach) - 0.008, sill];
    },
  });
  const sources = {};
  for (const [name, component, path] of [
    ['yaw', 'aircraftState', ['yaw']],
    ['flapPosition', 'aircraftState', ['flapPosition']],
    ['power', 'aircraftInput', ['power']],
    ['pitchInput', 'aircraftInput', ['pitch']],
    ['rollInput', 'aircraftInput', ['roll']],
    ['yawInput', 'aircraftInput', ['yaw']],
  ])
    sources[name] = { component, path };
  Object.assign(derived, {
    northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', 2 * Math.PI] },
  });
  // Honeywell Apex: a flight display before each pilot with its controller down the inboard
  // side, and the map over the systems page between them.
  const keyed = (x, n, span) =>
    Array.from({ length: n }, (_, i) => [x, span * (0.5 - (i + 0.5) / n), 0.013, 0.0085]);
  for (const [name, x, inboard] of [
    ['pilot', 0.4404, 1],
    ['copilot', -0.472, -1],
  ])
    glassScreen(cabin, `TwinOtter-${name}-PFD`, {
      at: [x, py(362), z - 0.009],
      size: [0.211, 0.158],
      page: 'pfd',
      style: 'epic',
      engine: 'turboprop',
      bezel: {
        around: {
          left: inboard > 0 ? 0.021 : 0.062,
          right: inboard > 0 ? 0.062 : 0.021,
          top: 0.017,
          bottom: 0.017,
        },
        depth: 0.016,
        colour: '#25292c',
        keys: { left: inboard > 0 ? 9 : 0, right: inboard > 0 ? 0 : 9 },
        buttons: keyed(inboard * 0.139, 7, 0.15),
      },
    });
  for (const [name, v, page] of [
    ['map', 263, 'mfd'],
    ['systems', 487, 'systems'],
  ])
    glassScreen(cabin, `TwinOtter-${name}`, {
      at: [0, py(v), z - 0.012],
      size: [0.211, 0.158],
      page,
      style: 'epic',
      engine: 'turboprop',
      bezel: {
        around: { left: 0.022, right: 0.022, top: 0.0155, bottom: 0.0145 },
        depth: 0.024,
        colour: '#25292c',
        keys: { left: 9, right: 9 },
      },
    });
  glassScreen(cabin, 'TwinOtter-standby', {
    at: at(665, 218, -0.01),
    size: [0.05, 0.053],
    page: 'standby',
    style: 'epic',
    bezel: { width: [0.016, 0.0145], depth: 0.018, keys: { bottom: 3 } },
  });
  ins.clock('clock', at(1143, 220, -0.004), 0.027);
  // Autopilot panel under the brow, an engine fire panel at each end of it.
  switchPanel(cabin, 'TwinOtter-autopilot', {
    at: at(904, 104, -0.012),
    size: [0.296, 0.052],
    rows: [
      ['B HDG', 'B NAV', 'B APR', 'B BC', 'B ALT', 'B VS', 'B FLC', 'B SPD'],
      ['k CRS 1', 'B FD', 'B YD', 'B AP', 'B CWS', 'k ALT', 'B BANK', 'k CRS 2'],
    ],
    screws: false,
    detail: 0.5,
  });
  for (const s of [-1, 1]) {
    const x = s * 0.196;
    switchPanel(cabin, `TwinOtter-fire-${s > 0 ? 1 : 2}`, {
      at: [x, py(108), z - 0.012],
      size: [0.092, 0.05],
      rows: [s > 0 ? ['k EMER', '-'] : ['-', 'k EMER']],
      detail: 0.5,
    });
    const lamp = [x - s * 0.018, py(108), z - 0.0165];
    d.add(place(roundedBox([0.033, 0.033, 0.009], 0.002, 1, 1), lamp), P.red);
    d.text('FIRE', [lamp[0], lamp[1], lamp[2] - 0.0055], 0.0085, Math.PI, ink);
    // Outboard of it: the audio panel, two caption lights and an air outlet by the wall.
    const out = s > 0 ? [487, 338] : [1330, 1484];
    avionicsUnit(cabin, `TwinOtter-audio-${s > 0 ? 1 : 2}`, 'audio', {
      at: at(out[0], 196, -0.004),
      size: [0.154, 0.047],
    });
    switchPanel(cabin, `TwinOtter-captions-${s > 0 ? 1 : 2}`, {
      at: at(out[1], 208, -0.004),
      size: [0.068, 0.026],
      rows: [['A !WARN', 'A CAUT']],
      screws: false,
      detail: 0.5,
    });
    const vent = [s * 0.633, py(374), z];
    d.add(
      place(
        lathe(
          [
            [0.0305, 0],
            [0.0295, 0.007],
            [0.024, 0.009],
            [0.019, 0.004],
            [0.012, 0.009],
            [0, 0.012],
          ],
          16,
        ),
        vent,
        [-Math.PI / 2, 0, 0],
      ),
      black,
    );
  }
  // Fuel selection between the pilot's screen and the map, a small unit under the clock.
  switchPanel(cabin, 'TwinOtter-fuel', {
    at: at(662, 385, -0.004),
    size: [0.126, 0.168],
    title: 'FUEL SELECTION',
    colour: '#465364',
    rows: [
      ['-', 'B', '-'],
      ['T AFT PUMP 2', '-', 'T FWD PUMP 2'],
      ['T AFT PUMP 1', 'K NORMAL', 'T FWD PUMP 1'],
    ],
  });
  switchPanel(cabin, 'TwinOtter-small-unit', {
    at: at(1143, 322, -0.006),
    size: [0.062, 0.066],
    rows: [['A '], ['B', 'k']],
    screws: false,
    detail: 0.4,
  });
  // The switch panel along the foot, broken by the middle displays.
  const foot = [
    [40, 1],
    [1066, -1],
  ].map(([u]) =>
    raisedPlate(
      d,
      [
        [px(u), py(520)],
        [px(u + 702), py(520)],
        [px(u + 702), py(670)],
        [px(u), py(670)],
      ],
      z,
      { out: 0.007, radius: 0.006, material: lower, joint: dark },
    ),
  )[0];
  switchPanel(cabin, 'TwinOtter-lighting', {
    at: [px(556), py(595), foot - 0.003],
    size: [0.3, 0.114],
    colour: LOWER,
    rows: [
      ['P ICE / RAIN', 'T WSHLD', 'T PITOT', 'T STALL', 'T PROP', 'T BOOTS'],
      ['P EXT LIGHTS', 'T WING INSP', 'T LANDING', 'T TAXI', 'T BEACON', 'T STROBE'],
      ['P INT LIGHTS', 'T CABIN', 'T READING', 'T CAUTION', 'T FLOOD', 'T PANEL'],
    ],
  });
  switchPanel(cabin, 'TwinOtter-environment', {
    at: [px(1270), py(595), foot - 0.003],
    size: [0.31, 0.114],
    colour: LOWER,
    rows: [
      ['T FAN', 'T BLEED 1', 'T BLEED 2', 'T HEAT', 'P ENVIRONMENTAL'],
      ['T BUS TIE', 'T AURAL 1', 'T AURAL 2', 'T CAUT LTS', 'P CONFIGURATION'],
    ],
  });
  rocker(d, { at: [px(1752), py(600), foot], colour: P.red, frame: black });
  // Three switches stand at the pilot's end of that panel. Here they are the working battery
  // master and engine starters: each pivot carries its toggle (the starters under red guards) and
  // the control metadata, as the toggles turn about their bushing.
  for (const [u, name, label, engine] of [
    [84, 'battery-master', 'BATT'],
    [122, 'start-1', 'START 1', 'engine-1'],
    [160, 'start-2', 'START 2', 'engine-2'],
  ]) {
    const pivot = group(cabin, `TwinOtter-${name}`, [px(u), py(600), foot - 0.001]),
      sd = detailKit(pivot, `${pivot.name}-moving`);
    switchGeometry(sd, { style: engine ? 'guarded' : 'toggle', palette: P, scale: 1.1 });
    sd.finish();
    pivot.userData.aircraftControl = {
      action: 'engine',
      ...(engine ? { engine } : {}),
      motion: { property: 'rotation', axis: 'x', scale: 0.7, offset: -0.7 },
    };
    d.text(label, [px(u), py(560), foot - 0.001], 0.0048, Math.PI, ink);
  }

  // The console between the pilots' feet slopes from the panel to the floor, breakers on it
  // either side of the column.
  const floor = 1.09,
    head = [1.8, 5.16],
    toe = [floor, 4.66],
    slope = Math.atan2(head[1] - toe[1], head[0] - toe[0]),
    onSlope = (x, t, out = 0) => [
      x,
      toe[0] + (head[0] - toe[0]) * t + Math.sin(slope) * out,
      toe[1] + (head[1] - toe[1]) * t - Math.cos(slope) * out,
    ];
  const ped = group(cabin, 'TwinOtter-pedestal', [0, 0, 0]),
    pd = detailKit(ped, ped.name);
  surface(
    pd,
    [
      [z, 1.8],
      [head[1], head[0]],
      [toe[1], toe[0]],
    ].map(([zz, y]) => [-0.112, 0.112].map((x) => [x, y, zz])),
    lower,
    { toward: () => [0, 1, -1], crease: 20 },
  );
  for (const s of [-1, 1])
    sheet(
      pd,
      [
        [s * 0.112, 1.8, z],
        [s * 0.112, head[0], head[1]],
        [s * 0.112, toe[0], toe[1]],
        [s * 0.112, toe[0], z],
      ],
      lower,
      [s, 0, 0],
    );
  for (const s of [-1, 1])
    switchPanel(ped, `TwinOtter-breakers-${s > 0 ? 1 : 2}`, {
      at: onSlope(s * 0.077, 0.43, 0.004),
      rotation: [slope, 0, 0],
      size: [0.062, 0.52],
      rows: [['L '], ...breakers(['', '', '', '', '', '', '', '', '', ''], 2)],
      weights: [2.4, ...Array(10).fill(1)],
      screws: false,
      detail: 0.35,
    });
  // The multifunction controller stands on its head: a keyboard with four knobs along the top.
  pd.add(place(roundedBox([0.17, 0.13, 0.08], 0.006, 1, 1), [0, 1.815, 5.145], [0.72, 0, 0]), dark);
  glassScreen(ped, 'TwinOtter-controller', {
    at: [0, 1.872, 5.09],
    rotation: [0.72, 0, 0],
    size: [0.176, 0.112],
    bezel: {
      width: 0.01,
      depth: 0.05,
      colour: '#1d2123',
      keyColour: '#2f363a',
      buttons: Array.from({ length: 35 }, (_, i) => [
        -0.0765 + (i % 7) * 0.0255,
        0.02 - Math.floor(i / 7) * 0.0165,
        0.018,
        0.0105,
      ]),
      knobs: [-0.072, -0.024, 0.024, 0.072].map((x) => [x, 0.047, 0.0085]),
    },
  });
  pd.finish();

  // One column serves both pilots: it rises out of the console and flares to a head with a
  // document drawer, and an arm runs up from it to each wheel.
  const col = group(cabin, 'TwinOtter-column', [0, 1.42, 4.84]),
    cd = detailKit(col, col.name);
  cd.add(
    loftUp(
      [
        [-0.3, 0.04, 0.026],
        [0.12, 0.04, 0.026],
        [0.225, 0.094, 0.044],
        [0.36, 0.098, 0.05],
        [0.385, 0.092, 0.044],
      ].map(([y, rx, rz]) => ({ y, points: contour(0, 0, rx, rz, 12, 6) })),
      30,
    ),
    column,
  );
  cd.add(place(roundedBox([0.13, 0.044, 0.006], 0.004, 1, 2), [0, 0.292, -0.049]), P.alloy);
  cd.add(place(roundedBox([0.112, 0.014, 0.012], 0.004, 1, 1), [0, 0.302, -0.054]), black);
  for (const s of [-1, 1]) {
    const from = [s * 0.055, 0.305],
      to = [s * 0.47, 0.592],
      reach = Math.hypot(to[0] - from[0], to[1] - from[1]);
    cd.add(
      place(
        loftUp(
          [
            [0, 0.047, 0.03],
            [reach * 0.55, 0.043, 0.028],
            [reach, 0.036, 0.026],
          ].map(([y, rx, rz]) => ({ y, points: contour(0, 0, rx, rz, 12, 6) })),
          30,
        ),
        [from[0], from[1], 0.006],
        [0, 0, -Math.atan2(to[0] - from[0], to[1] - from[1])],
      ),
      column,
    );
    cd.add(
      place(
        lathe(
          [
            [0, -0.034],
            [0.036, -0.034],
            [0.041, -0.026],
            [0.041, 0.03],
            [0, 0.034],
          ],
          16,
        ),
        [s * 0.47, 0.6, 0.006],
        [-Math.PI / 2, 0, 0],
      ),
      column,
    );
    const g = group(col, `TwinOtter-yoke-${s}`, [s * 0.47, 0.6, -0.042]),
      gd = detailKit(g, g.name);
    otterWheel(gd, P, column, s);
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
    node: col.name,
    source: 'pitchInput',
    property: 'rotation',
    axis: 'x',
    scale: -0.12,
  });

  // Power, propeller and fuel levers hang from the console in the roof between the crew, over
  // the top of the windscreen. The pilot sits below and left of them and sees them almost end on:
  // the propeller levers hang 1 cm lower, and their knobs are separate parts, so at full RPM they
  // show under the power knobs instead of behind them. Each part hangs from its pivot: a child
  // group turns the library's upright lever (+Y) down out of the console (local -Z).
  const oh = group(cabin, 'TwinOtter-overhead', [0, 2.865, 4.8]);
  oh.rotation.x = -Math.PI / 2;
  const od = detailKit(oh, oh.name),
    under = 2.8375;
  surface(
    d,
    [
      [4.44, 0],
      [4.47, 1],
      [5.1, 1],
      [5.2, 0],
    ].map(([zz, f]) => {
      const up = (x) => roof(zz, x) - 0.012,
        low = (x) => (f ? under : up(x) - 0.004);
      return [
        [-0.205, up(0.205), zz],
        [-0.195, low(0.195) + 0.008 * f, zz],
        [-0.186, low(0.186), zz],
        [0.186, low(0.186), zz],
        [0.195, low(0.195) + 0.008 * f, zz],
        [0.205, up(0.205), zz],
      ];
    }),
    column,
    { toward: (x) => [x * 2, -1, 0], crease: 30 },
  );
  for (const [i, x, style, palette, source, reach] of [
    [0, 0.12, 'throttle-t', { black }, 'power', 0.11],
    [1, 0.07, 'throttle-t', { black }, 'power', 0.11],
    [2, 0.025, 'prop', {}, null, 0.12],
    [3, -0.025, 'prop', {}, null, 0.12],
    [4, -0.07, 'throttle', { black: P.red }, null, 0.11],
    [5, -0.12, 'throttle', { black: P.red }, null, 0.11],
  ]) {
    od.box([0.012, 0.29, 0.006], [x, 0, -0.0275], black);
    const g = group(oh, `TwinOtter-overhead-lever-${i}`, [x, 0, -0.0275]),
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
  od.text('POWER   PROP   FUEL', [0, 0.19, -0.0285], 0.011, Math.PI, black);
  // Flap selector at the right of the levers: a flap-shaped knob in its own gated slot beside the
  // position scale (UP 10 20 37.5).
  od.box([0.014, 0.085, 0.006], [-0.152, 0.002, -0.0275], black);
  for (const [j, label] of ['UP', '10', '20', 'FULL'].entries()) {
    const y = 0.083 * Math.sin(-0.35 + j * 0.25);
    od.text(label, [-0.171, y, -0.0285], 0.0055, Math.PI, black);
  }
  const flapLever = group(oh, 'TwinOtter-flap-lever', [-0.152, 0.0, -0.0275]),
    flapArm = group(flapLever, 'TwinOtter-flap-lever-arm');
  flapArm.rotation.x = -Math.PI / 2;
  const fd = detailKit(flapArm, flapLever.name);
  fd.add(place(roundedBox([0.008, 0.075, 0.014], 0.002, 1, 1), [0, 0.0375, 0]), m.metal);
  fd.add(
    place(
      loftUp(
        [
          [0, 0.004, 0.006, 0.022],
          [0.008, 0.002, 0.009, 0.03],
          [0.032, 0.002, 0.009, 0.03],
          [0.04, 0.004, 0.006, 0.022],
        ].map(([y, cz, rx, rz]) => ({ y, points: contour(0, cz, rx, rz, 10, 2.4) })),
      ),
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
  od.text('FLAP', [-0.152, -0.11, -0.0285], 0.009, Math.PI, black);
  od.finish();

  // Windscreen: a boxed centre post with the compass on it, and lined frames.
  const inside = (i, j, by = 0.012, drop = by) => {
    const [x, y] = sections[i].points[j];
    return [x - Math.sign(x) * by, y - drop, sections[i].z];
  };
  const post = [
    [roof(sill, 0) - 0.03, sill - 0.03],
    [roof(sections[4].z, 0) - 0.03, sections[4].z - 0.01],
  ];
  d.add(
    place(
      roundedBox(
        [0.045, Math.hypot(post[1][0] - post[0][0], post[1][1] - post[0][1]), 0.026],
        0.005,
        1,
        1,
      ),
      [0, (post[0][0] + post[1][0]) / 2, (post[0][1] + post[1][1]) / 2],
      [Math.atan2(post[1][1] - post[0][1], post[1][0] - post[0][0]), 0, 0],
    ),
    column,
  );
  whiskyCompass(cabin, 'TwinOtter', ins, { at: [0, 2.555, 5.5], mount: [0, 2.655, 5.54] });
  outline(
    d,
    [11, 12, 13, 0, 1, 2, 3].map((j) => {
      const [x, y, zz] = inside(4, j, 0.018);
      return [x, y, zz - 0.004];
    }),
    0.016,
    column,
    false,
  );
  for (const s of [-1, 1]) {
    const j = s > 0 ? 3 : 11;
    // The wall beside the brow, up to the raked foot of the side pane.
    sheet(
      d,
      [inside(3, j), inside(4, j), inside(4, s > 0 ? 4 : 10), inside(3, s > 0 ? 4 : 10)],
      lining,
      [-s, 0, 0],
    );
    d.add(bar(inside(3, j, 0.014), inside(4, j, 0.014), 0.013, 6), column);
  }

  // Footwell: the floor runs on under the panel to a dark bulkhead, a pedal box before each pilot.
  const front = 5.62;
  fittedFloor(d, sections, decking, { y: floor, front, back: -1.575, width: 1.76 });
  cockpitBulkhead(d, root, { z: front, yFrom: 1.02, yTo: 1.78, material: dark });
  quad(
    d,
    [-0.8, 1.757, z],
    [0.8, 1.757, z],
    [0.76, 1.77, front],
    [-0.76, 1.77, front],
    dark,
    [0, -1, 0],
  );
  for (const s of [-1, 1]) {
    d.add(place(roundedBox([0.062, 0.42, 0.075], 0.008, 1, 1), [s * 0.43, 1.3, 5.46]), lower);
    for (const off of [-0.115, 0.115]) {
      const pedal = group(cabin, `TwinOtter-pedal-${s}-${off < 0 ? 'a' : 'b'}`, [
          s * 0.43 + off,
          1.25,
          5.4,
        ]),
        dd = detailKit(pedal, pedal.name);
      otterPedal(dd, P);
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

  // Grey leather crew seats with folding armrests.
  for (const x of [-0.43, 0.43])
    crewSeat(d, 'airline', {
      at: [x, 1.77, 4.29],
      width: 0.47,
      back: 0.6,
      floor: 1.77 - floor,
      palette: {
        cushion: leather,
        trim: leather,
        shell: leather,
        metal: m.metal,
        strap: belt,
        buckle: m.metal,
        pad: dark,
      },
    });

  // Flat sides, lean-in and roof, 12 mm inside the skin. The panels round the crew meet in
  // straight seams: across at the frames fore and aft of the doors, along at the stringers.
  const bulkhead = 3.95,
    aft = -1.9,
    ring = (zz, j, by = 0.012) => {
      const [x, y] = ringAt(sections, zz)[j];
      return [x - Math.sign(x) * by, y - by, zz];
    },
    stops = [sections[4].z, sections[5].z, bulkhead],
    frames = [5.27, 4.53].map((at) => [[0, 0, 1], at]),
    aftward = [bulkhead, ...[6, 7, 8, 9].map((i) => sections[i].z), aft];
  for (const { side: s, holes } of windows) {
    const upper = s > 0 ? 2 : 12,
      foot4 = s > 0 ? 4 : 10,
      normal = [-s, 0, 0],
      inboard = ([x, y, zz]) => [x - s * 0.012, y, zz],
      band = (zs, cut) =>
        sheet(
          d,
          [
            ...zs.map((zz) => ring(zz, upper)),
            ...zs.toReversed().map((zz) => ring(zz, foot4, 0.012)),
          ],
          lining,
          normal,
          cut.map((h) => h.map(inboard)),
        ),
      [door, ...panes] = holes;
    seams(d, band(stops, [door]), joint, [...frames, [[0, 1, 0], 1.965]], { toward: normal });
    glassSurround(d, door, column, { normal, inset: 0.026, lap: 0.003, width: 0.024 });
    // The band is cut at the rings the windows fall between, as the skin is.
    for (const [a, b] of [
      [0, 3],
      [3, 4],
      [4, 5],
    ]) {
      const zs = aftward.slice(a, b + 1);
      band(
        zs,
        panes.filter(
          (h) =>
            Math.max(...h.map((q) => q[2])) <= zs[0] &&
            Math.min(...h.map((q) => q[2])) >= zs.at(-1),
        ),
      );
    }
    // Door furniture: a padded rest, the handle over it and a pocket by the pilot's shin.
    const on = (zz, y, out) => [s * (wall(zz, y) - 0.012 - out), y, zz];
    sideTrim.add(
      place(roundedBox([0.045, 0.05, 0.42], 0.014, 1, 2), on(4.62, 1.8, 0.018)),
      leather,
    );
    sideTrim.add(place(roundedBox([0.012, 0.05, 0.13], 0.004, 1, 1), on(4.62, 1.92, 0.004)), dark);
    sideTrim.add(
      place(roundedBox([0.014, 0.018, 0.12], 0.005, 1, 1), on(4.61, 1.92, 0.022), [0.1, 0, 0]),
      m.metal,
    );
    mapPocket(sideTrim, {
      side: s,
      wall,
      front: 5.12,
      back: 4.74,
      bottom: 1.32,
      top: 1.6,
      inset: 0.014,
      material: leather,
      dark: black,
    });
  }
  // The body leans in under the flat sides.
  cockpitLiner(d, root, {
    zFrom: aft,
    zTo: front,
    yFrom: floor + 0.004,
    yTo: 1.34,
    material: lining,
    zSteps: 14,
    ySteps: 2,
  });
  const roofed = [...stops, ...aftward.slice(1)];
  for (let i = 0; i < roofed.length - 1; i++)
    for (const [a, b] of [
      [2, 1],
      [1, 0],
      [0, 13],
      [13, 12],
    ]) {
      const [za, zb] = [roofed[i], roofed[i + 1]],
        // Under the wing the roof carries its root, which sinks 2 cm into the skin.
        by = i < 2 ? 0.012 : 0.027,
        corners = [ring(za, a, by), ring(zb, a, by), ring(zb, b, by), ring(za, b, by)],
        toward = [-(corners[0][0] + corners[2][0]) / 2, -0.6, 0];
      const panel = quad(d, ...corners, lining, toward);
      if (i < 2)
        seams(d, panel, joint, [...frames, [[1, 0, 0], 0.42], [[1, 0, 0], -0.42]], { toward });
    }

  // The bulkhead behind the crew, with its doorway into the cabin.
  const section = [4, 3, 2, 1, 0].map((j) => ring(bulkhead, j)),
    doorway = rounded(
      [
        [0.29, floor, 0],
        [0.29, 2.74],
        [-0.29, 2.74],
        [-0.29, floor, 0],
      ],
      0.09,
    ).map(([x, y]) => [x, y, bulkhead]);
  sheet(
    d,
    [
      ...doorway.toReversed(),
      [0.86, floor, bulkhead],
      ...section,
      ...section
        .slice(0, -1)
        .toReversed()
        .map(([x, y, zz]) => [-x, y, zz]),
      [-0.86, floor, bulkhead],
    ],
    lining,
    [0, 0, 1],
  );
  outline(d, doorway, 0.013, column, false);
  cockpitBulkhead(d, root, {
    z: aft,
    yFrom: 1.2,
    yTo: 2.76,
    material: lining,
    inset: 0.01,
    normal: [0, 0, 1],
  });
  quad(
    d,
    [-0.8, floor, -1.57],
    [0.8, floor, -1.57],
    [0.7, 1.21, aft],
    [-0.7, 1.21, aft],
    decking,
    [0, 1, 0],
  );

  // Nineteen seats, three abreast. Those seen through the doorway are upholstered.
  const seats = Array.from({ length: 6 }, (_, row) =>
    [0.58, -0.22, -0.66].map((x) => [x, 3.15 - row * 0.79]),
  ).flat();
  seats.push([0.58, -1.6]);
  seats.forEach(([seatX, zz], i) => {
    const w = 0.39,
      // Where the belly rises aft the outboard seats move in so legs and cushions stay inside.
      x =
        Math.sign(seatX) *
        Math.min(Math.abs(seatX), wall(zz, 1.14) - w * 0.38 - 0.03, wall(zz, 1.33) - w / 2 - 0.02);
    if (i % 3 && i < 12) {
      rowSeat(d, {
        at: [x, 1.45, zz - 0.13],
        floor: 1.45 - floor,
        width: w,
        back: 0.56,
        fabric: leather,
        metal: m.metal,
        belt,
      });
      return;
    }
    beveledBox(d, [w, 0.1, 0.42], [x, 1.4, zz + 0.05], leather, 0.03);
    beveledBox(d, [w, 0.68, 0.11], [x, 1.76, zz - 0.18], leather, 0.035);
    d.box([w * 0.76, 0.3, 0.03], [x, 1.23, zz], m.metal);
  });
  d.finish();
  sideTrim.finish();
  finishCockpit(cabin, (mesh) => {
    if (mesh.material.name === leather.name) return 'vinyl';
    if (mesh.material.name === dark.name) return { finish: 'rubber', role: 'padding' };
  });
  // The parking brake's T-handle between the starters and the lighting switches.
  const stations = [
    {
      action: 'brake',
      style: 'tee',
      at: [px(255), py(606), foot],
      label: 'PARK BRAKE',
      labelAt: [0, 0.026, -0.002],
      labelHeight: 0.0045,
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
