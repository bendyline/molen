/** Original DHC-2 Mk.I landplane, PSM 1-2-1 Fig 1-3/1-4/1-10.
 * Dimensions/contours are reference-authored; no photograph textures.
 */
import { smoothSurface } from '../surface-normals.mjs';
import { avionicsStack } from './avionics-units.mjs';
import { cockpitBulkhead, cockpitLiner } from './cockpit-fit.mjs';
import {
  bar,
  contour,
  lathe,
  loftUp,
  partPalette,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { finishCockpit } from './cockpit-surfaces.mjs';
import {
  breakers,
  coaming,
  glassSurround,
  mapPocket,
  panelScrews,
  rotaryKnobs,
  surface,
  toggles,
  whiskyCompass,
} from './ga-interior.mjs';
import { glassScreen } from './glass-screens.mjs';
import { rowSeat } from './heli-cockpit.mjs';
import { AVGAS_KG, fuelSignals, instrumentGeometry } from './instrument-geometry.mjs';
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
  quilting,
  raisedPlate,
  ringAt,
  rounded,
  skinHalfWidth,
  skinRoof,
} from './utility-cabin.mjs';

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
/** A side profile [[z, y], ...] extruded across X (centred, `width` wide), its edges rounded by
 * `bevel`: the quadrant housing and its curved placards. */
function extrudeAcross(profile, width, bevel = 0.004, curve = 12) {
  const shape = new T.Shape(profile.map(([z, y]) => new T.Vector2(z, y)));
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: Math.max(1e-5, width - 2 * bevel),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: curve,
    steps: 1,
  });
  geometry.deleteAttribute('uv');
  // Shape x becomes model z; the extrusion runs along -x, re-centred.
  geometry.rotateY(-Math.PI / 2).translate(width / 2 - bevel, 0, 0);
  const result = smoothSurface(geometry, 40);
  geometry.dispose();
  return result;
}
/** One Beaver rudder pedal at its pivot (the pad's middle): a cast pad leaned forward with a
 * rubber insert, a rounded toe bar and a heel cup, the toe-brake cylinder on its outboard edge,
 * and the arm running down through the toe board. `side` +1 is the pair's outboard (+X) pedal. */
function beaverPedal(d, side, metal) {
  const P = partPalette(),
    lean = 0.38,
    leaned = (geometry, at = [0, 0, 0], rotation = [0, 0, 0]) =>
      place(place(geometry, at, rotation), [0, 0, 0], [lean, 0, 0]);
  d.add(leaned(roundedBox([0.096, 0.125, 0.012], 0.012, 1)), metal);
  d.add(leaned(roundedBox([0.074, 0.074, 0.005], 0.008, 1, 1), [0, -0.008, -0.007]), P.tread);
  d.add(leaned(bar([-0.042, 0.047, -0.01], [0.042, 0.047, -0.01], 0.0055, 7)), metal);
  d.add(leaned(roundedBox([0.1, 0.012, 0.034], 0.004, 1, 1), [0, -0.064, -0.015]), metal);
  for (const s of [-1, 1])
    d.add(leaned(roundedBox([0.008, 0.03, 0.03], 0.003, 1, 1), [s * 0.046, -0.05, -0.014]), metal);
  d.add(leaned(bar([side * 0.03, -0.02, 0.012], [side * 0.03, -0.1, 0.07], 0.0095, 7)), P.steel);
  d.add(leaned(bar([0, -0.04, 0.01], [0, -0.16, 0.06], 0.0085, 7)), P.alloy);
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

const angle = Math.atan2(54, 325),
  ppm = 444 / 9.2456,
  zz = (u) => 4.6228 - (u - 461) / ppm,
  yy = (v) => (1306 - v) / ppm,
  groundOffset = -Math.sin(angle) * zz(543);
const pose = (p) =>
  new T.Vector3(...p)
    .applyAxisAngle(new T.Vector3(1, 0, 0), -angle)
    .add(new T.Vector3(0, groundOffset, 0))
    .toArray();
export const beaverFrame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.75,
  cy: 1.7,
  ry: 0.9,
  cabinZ: pose([0, 2.585, 2.33])[2],
  cabinWidth: 1.4,
  // The front seats sit high behind the radial: the eye clears the cowl/windscreen-frame
  // sightline straight ahead and sits at the top of the crew-door window (N72355 photo), not
  // against the roof above all the glazing.
  eye: pose([0.34, 2.585, 2.33]),
  panelZ: pose([0, 2.1, 3.14])[2],
  floor: 1.04,
});
export function buildBeaver(s) {
  const root = new T.Group();
  root.name = s.slug;
  const airframe = group(root, 'Beaver-airframe', [0, groundOffset, 0]);
  airframe.rotation.x = -angle;
  root.userData.cabinLining = {
    frame: '#8e9596',
    ceiling: '#80847d',
    wall: '#8e9596',
    floor: '#676d6e',
  };
  const paint = mat('Beaver-ivory', '#dfdfd5', { side: T.DoubleSide }),
    accent = mat('Beaver-burgundy', '#8b322b', { side: T.DoubleSide }),
    metal = mat('Beaver-alloy', '#a6aeae', { metalness: 0.75 }),
    dark = mat('Beaver-trim', '#252c2e', { side: T.DoubleSide }),
    rubber = mat('Beaver-tyre', '#1b2021'),
    glass = mat('Beaver-glazing', '#a8c6ce', {
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.14,
    });
  const d = detailKit(airframe, 'Beaver-shell'),
    bindings = [];
  const stations = [
    [521, 0.68, 1258, 1195],
    [531, 0.71, 1258, 1190],
    [555, 0.735, 1258, 1170],
    [576, 0.75, 1258, 1169],
    [632, 0.68, 1258, 1180],
    [660, 0.6, 1255, 1183],
    [692, 0.5, 1251, 1186],
    [753, 0.32, 1246, 1192],
    [813, 0.18, 1238, 1191],
    [866, 0.1, 1231, 1210],
    [905, 0.012, 1222, 1219],
  ]
    .map(([u, w, b, t]) => [zz(u), w, yy(b), yy(t)])
    .flatMap((s, i, list) => {
      // Midway stations along the tail cone (Catmull-Rom through the traced ones), so its
      // taper reads as a smooth curve rather than a few facets. Stations 0-7 are unchanged.
      if (i < 7 || i >= list.length - 1) return [s];
      const a = list[i - 1],
        c = list[i + 1],
        e = list[i + 2] ?? c;
      return [s, s.map((v, k) => (-a[k] + 9 * v + 9 * c[k] - e[k]) / 16)];
    });
  const rings = stations.map(([z, w, b, t]) => {
      const h = t - b;
      return {
        z,
        points: [
          [0, t],
          [w * 0.65, t - 0.015 * h],
          [w * 0.94, t - 0.11 * h],
          [w, t - 0.26 * h],
          [w, b + 0.21 * h],
          [w * 0.8, b + 0.05 * h],
          [w * 0.4, b],
          [0, b],
          [-w * 0.4, b],
          [-w * 0.8, b + 0.05 * h],
          [-w, b + 0.21 * h],
          [-w, t - 0.26 * h],
          [-w * 0.94, t - 0.11 * h],
          [-w * 0.65, t - 0.015 * h],
        ],
      };
    }),
    p = (i, j) => [...rings[i].points[j], rings[i].z];
  loft(d, rings, paint, {
    skip: (i, j) =>
      (i === 1 && [0, 1, 12, 13].includes(j)) ||
      (i === 2 && (j === 0 || j === 13)) ||
      (i >= 1 && i <= 5 && [2, 3, 10, 11].includes(j)),
  });
  // The two windows in the cabin roof over the crew (360-degree cockpit photograph), at the
  // height of the skin.
  const skylights = {};
  for (const side of [-1, 1]) {
    skylights[side] = rounded(
      [
        [0.125, 2.6],
        [0.43, 2.57],
        [0.44, 2.3],
        [0.125, 2.3],
      ],
      0.07,
    ).map(([x, z]) => [side * x, skinRoof(rings, z, x), z]);
    const j = side > 0 ? 1 : 13;
    sheet(d, [p(2, 0), p(2, j), p(3, j), p(3, 0)], paint, [0, 1, 0], [skylights[side]]);
    sheet(d, skylights[side], glass, [0, 1, 0]);
    outline(d, skylights[side], 0.005, dark);
  }
  for (const j of [0, 1, 12, 13])
    quad(d, p(1, j), p(2, j), p(2, (j + 1) % 14), p(1, (j + 1) % 14), glass, [0, 1, 1]);
  for (const j of [0, 2, 12]) d.rod(p(1, j), p(2, j), 0.012, dark);
  for (const i of [1, 2])
    outline(d, [p(i, 12), p(i, 13), p(i, 0), p(i, 1), p(i, 2)], 0.013, paint, false);
  const sample = (z, k) => {
    for (let i = 0; i < stations.length - 1; i++)
      if (z <= stations[i][0] && z >= stations[i + 1][0]) {
        const t = (stations[i][0] - z) / (stations[i][0] - stations[i + 1][0]);
        return stations[i][k] * (1 - t) + stations[i + 1][k] * t;
      }
    return stations.at(-1)[k];
  };
  // Below ring point 4 (the foot of the flat side, 0.21 of the body's height above the belly
  // line) the body leans in to point 5 and the belly. `lowerSkin` gives one side's loft triangles
  // there, corners [x, y, z, height above the station's belly line]: `flat` above the foot (where
  // the flat side is lofted, not the window wall of bays 1-5) and `leaning` below it; and `lean`,
  // the skin's half width on the lean-in at a station and height with the triangle it is on
  // (undefined above the foot). The cheat line, door seams, frame lines, rivets, step, gear legs
  // and lift struts were all set against the widest half width, 4 to 26 cm outboard of the skin
  // down here.
  const lowerSkin = (side) => {
    const flat = [],
      leaning = [];
    for (let i = 0; i < rings.length - 1; i++)
      for (const j of side > 0 ? [3, 4, 5] : [8, 9, 10]) {
        const upright = j === 3 || j === 10;
        if (upright && i >= 1 && i <= 5) continue;
        const corner = (n, k) => [...p(n, k), rings[n].points[k][1] - stations[n][2]],
          [a, b, c, e] = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)];
        (upright ? flat : leaning).push([a, b, c], [a, c, e]);
      }
    const lean = (z, y) => {
      for (const [n, triangle] of leaning.entries()) {
        const cut = [];
        for (let k = 0; k < 3; k++) {
          const a = triangle[k],
            b = triangle[(k + 1) % 3];
          if ((a[2] - z) * (b[2] - z) <= 0 && a[2] !== b[2]) {
            const f = (z - a[2]) / (b[2] - a[2]);
            cut.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
          }
        }
        for (let k = 1; k < cut.length; k++) {
          const [x0, y0] = cut[k - 1],
            [x1, y1] = cut[k];
          if ((y - y0) * (y - y1) <= 0 && y0 !== y1)
            return [Math.abs(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)), n];
        }
      }
      return undefined;
    };
    return { flat, leaning, lean };
  };
  const skin = new Map([-1, 1].map((side) => [side, lowerSkin(side)]));
  // Height of the foot of the flat side at a station.
  const footY = (z) => sample(z, 2) + 0.21 * (sample(z, 3) - sample(z, 2));
  const sideWindows = [];
  for (const side of [-1, 1]) {
    const { flat, leaning, lean } = skin.get(side);
    const pt = (z, y, off = 0) => [side * (sample(z, 1) + off), y, z],
      // Crew-door window: from the roof rail down to the belt line, its front edge raked behind
      // the windscreen frame and reaching aft past the pilot's head (Kenmore Air N72355 photo).
      // It was a low quadrilateral wholly ahead of the pilot, who saw only the door post.
      // Its corners are rounded.
      h1 = rounded(
        [
          [540, 1212],
          [557.5, 1180],
          [575.4, 1180],
          [575.4, 1211.5],
        ].map(([u, v]) => [zz(u), yy(v)]),
        0.065,
      ).map(([z, y]) => pt(z, y)),
      // Cabin-door window: vertical front edge, level top, raked rear edge and rounded
      // corners (U-6A 41707 photo); it sits in the upper side like the crew window.
      h2 = [
        [588, 1211],
        [588, 1192],
        [590, 1188],
        [595, 1187],
        [612, 1187],
        [616, 1189],
        [626, 1209],
        [625, 1213],
        [621, 1214],
        [591, 1214],
      ].map(([u, v]) => pt(zz(u), yy(v))),
      h3 = Array.from({ length: 20 }, (_, j) =>
        pt(
          zz(644) + Math.sin((j * Math.PI) / 10) * 0.135,
          yy(1197) + Math.cos((j * Math.PI) / 10) * 0.135,
        ),
      );
    const upper = side > 0 ? 2 : 12,
      lower = side > 0 ? 4 : 10;
    const wall = [
      ...[1, 2, 3, 4, 5, 6].map((i) => p(i, upper)),
      ...[6, 5, 4, 3, 2, 1].map((i) => p(i, lower)),
    ];
    sheet(d, wall, paint, [side, 0, 0], [h1, h2, h3]);
    // The cabin lines this side inside (beaverCockpit), with the same window openings.
    sideWindows.push({ side, holes: [h1, h2, h3] });
    for (const h of [h1, h2, h3]) {
      sheet(d, h, glass, [side, 0, 0]);
      outline(d, h, 0.005, dark);
    }
    // A detail `off` proud of the skin: on the lean-in, which faces 30 degrees down, that is
    // 1.15 times as far outboard, and a millimetre more keeps a straight run clear of the crease
    // between a facet's two triangles.
    const trim = (z, y, off = 0) => {
      const on = lean(z, y);
      return on ? [side * (on[0] + off * 1.15 + 0.001), y, z] : pt(z, y, off);
    };
    for (const a of [
      [
        [534, 1200],
        [552, 1182],
        [579, 1182],
        [579, 1253],
        [538, 1255],
      ],
      [
        [582, 1187],
        [633, 1189],
        [633, 1252],
        [588, 1254],
      ],
    ]) {
      // A seam is straight across each triangle of the lean-in: it is walked in 3 cm steps and
      // keeps its corners, the steps either side of every change of triangle, and a point on the
      // foot of the flat side where an edge crosses it.
      const corners = a.map(([u, v]) => [zz(u), yy(v)]),
        seam = corners.flatMap((from, n) => {
          const to = corners[(n + 1) % corners.length],
            steps = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.03)),
            run = Array.from({ length: steps + 1 }, (_, k) =>
              from.map((v, m) => v + ((to[m] - v) * k) / steps),
            ),
            on = run.map(([z, y]) => lean(z, y)?.[1]),
            kept = [];
          for (let k = 0; k < steps; k++) {
            if (k === 0 || (on[k] !== undefined && (on[k] !== on[k - 1] || on[k] !== on[k + 1])))
              kept.push(run[k]);
            if ((on[k] === undefined) === (on[k + 1] === undefined)) continue;
            const g0 = run[k][1] - footY(run[k][0]),
              g1 = run[k + 1][1] - footY(run[k + 1][0]);
            if (g0 * g1 < 0)
              kept.push(run[k].map((v, m) => v + ((run[k + 1][m] - v) * g0) / (g0 - g1)));
          }
          return kept;
        });
      outline(
        d,
        seam.map(([z, y]) => trim(z, y, 0.003)),
        0.0025,
        dark,
      );
    }
    d.rod(pt(zz(568), yy(1239), 0.02), pt(zz(560), yy(1239), 0.02), 0.012, metal);
    // Cheat line: the loft's own triangles between 0.12 and 0.28 m above the belly line, a hair
    // proud of the skin. It was a flat ribbon at the widest half width, clear of the skin all
    // along and standing on past the tail cone's tip.
    for (const triangle of [...flat, ...leaning]) {
      const strip = clipBand(triangle, 0.12, 0.28);
      if (strip.length > 2)
        sheet(
          d,
          strip.map(([x, y, z]) => [x + side * 0.004, y, z]),
          accent,
          [side, 0, 0],
        );
    }
    for (const z of [1.9, 1.1, 0.3, -0.5, -1.4, -2.3, -3.2]) {
      const b = sample(z, 2),
        t = sample(z, 3),
        foot = footY(z);
      // Frame line: up the lean-in to the foot of the flat side, then straight up it.
      outline(
        d,
        [
          trim(z, b + 0.08, 0.003),
          trim(z, (b + 0.08 + foot) / 2, 0.003),
          pt(z, foot, 0.003),
          pt(z, t - 0.2, 0.003),
        ],
        0.0014,
        metal,
        false,
      );
      for (let y = b + 0.13; y < t - 0.2; y += 0.095)
        d.add(new T.SphereGeometry(0.0028, 4, 2), metal, trim(z + 0.018, y, 0.005));
    }
    // Registrations, titles and serials are livery markings (scripts/liveries/aircraft/dhc-2.mjs),
    // not lettering baked into the skin.
    // Boarding step hoop, both legs rooted in the lean-in under the cabin door.
    const stepTop = (z) => [side * (lean(z, 1.2)[0] - 0.005), 1.2, z];
    d.rod(stepTop(1.03), [side * 0.97, 0.76, 1.1], 0.02, metal);
    d.rod([side * 0.97, 0.76, 1.1], [side * 0.97, 0.76, 0.7], 0.02, metal);
    d.rod([side * 0.97, 0.76, 0.7], stepTop(0.7), 0.02, metal);
  }
  // Open radial cowling, recessed nine-cylinder Wasp Junior, visible cooling fins and pushrods.
  const engine = group(airframe, 'engine-1', [0, 1.65, 3.96]),
    nd = detailKit(engine, 'Beaver-engine');
  const ns = [
    [0.26, 0.575],
    [0.18, 0.66],
    [-0.1, 0.68],
    [-0.64, 0.68],
    [-0.74, 0.65],
  ].map(([z, r]) => ({
    z,
    points: Array.from({ length: 32 }, (_, j) => [
      Math.sin((j * Math.PI) / 16) * r,
      Math.cos((j * Math.PI) / 16) * r,
    ]),
  }));
  loft(nd, ns, paint, { caps: false });
  const outer = ns[0].points.map((q) => [...q, 0.26]),
    inner = ns[0].points.map((q) => [q[0] * 0.83, q[1] * 0.83, 0.26]);
  sheet(nd, outer, metal, [0, 0, 1], [inner]);
  for (let j = 0; j < 32; j++)
    quad(
      nd,
      inner[j],
      inner[(j + 1) % 32],
      [inner[(j + 1) % 32][0], inner[(j + 1) % 32][1], -0.08],
      [inner[j][0], inner[j][1], -0.08],
      dark,
      [0, 0, 1],
    );
  // The baffle behind the cylinders fills the cowl to its skin (the same 32 sides): it was a
  // smaller disc hanging in the cowl 12 cm clear all round.
  nd.add(new T.CircleGeometry(0.68, 32), dark, [0, 0, -0.18]);
  ellipsoid(nd, [0, 0, 0.13], [0.21, 0.21, 0.18], metal, 20);
  for (let j = 0; j < 9; j++) {
    const g = group(engine, `Beaver-cylinder-${j}`);
    g.rotation.z = (j * 2 * Math.PI) / 9;
    const dd = detailKit(g, g.name);
    dd.add(new T.CylinderGeometry(0.09, 0.085, 0.25, 12), dark, [0, 0.36, 0]);
    for (let y = 0.26; y < 0.49; y += 0.031)
      dd.add(new T.CylinderGeometry(0.105, 0.105, 0.008, 12), metal, [0, y, 0]);
    dd.rod([-0.07, 0.16, 0.17], [-0.05, 0.45, 0.1], 0.012, metal);
    dd.rod([0.07, 0.16, 0.17], [0.05, 0.45, 0.1], 0.012, metal);
    dd.finish();
  }
  for (const r of ns.slice(1, -1))
    outline(
      nd,
      r.points.map((q) => [...q, r.z]),
      0.0018,
      metal,
    );
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    nd.add(new T.SphereGeometry(0.003, 4, 2), metal, [
      Math.sin(a) * 0.684,
      Math.cos(a) * 0.684,
      -0.61,
    ]);
  }
  ellipsoid(nd, [0, -0.69, -0.5], [0.23, 0.12, 0.35], accent, 14);
  nd.rod([0.29, -0.46, -0.7], [0.42, -0.69, -0.95], 0.065, metal);
  nd.add(new T.CircleGeometry(0.055, 16).rotateY(0.6), dark, [0.42, -0.69, -0.96]);
  nd.finish();
  const prop = group(engine, 'Beaver-propeller', [0, 0, 0.44]),
    pd = detailKit(prop, prop.name);
  ellipsoid(pd, [0, 0, 0.11], [0.15, 0.15, 0.24], metal, 20);
  for (const side of [-1, 1]) {
    const bg = group(prop, `Beaver-prop-blade-${side}`);
    bg.rotation.z = side === 1 ? 0.72 : 0.72 + Math.PI;
    const bd = detailKit(bg, bg.name),
      pts = [
        [0.12, -0.06, 0],
        [0.42, -0.1, 0.02],
        [1.19, -0.065, 0],
        [1.295, -0.025, 0],
        [1.295, 0.025, 0],
        [1.19, 0.065, 0],
        [0.5, 0.09, -0.02],
        [0.12, 0.06, 0],
      ];
    sheet(bd, pts, metal, [0, 0, 1]);
    sheet(
      bd,
      pts.map((q) => [q[0], q[1], q[2] - 0.018]),
      dark,
      [0, 0, -1],
    );
    bd.box([0.075, 0.1, 0.02], [1.24, 0, 0], paint);
    bd.finish();
  }
  pd.finish();
  const wy = (x) => 2.74 + Math.tan((2 * Math.PI) / 180) * Math.max(0, x - 0.73);
  for (const side of [-1, 1]) {
    wing(
      d,
      [
        [side * 0.7, wy(0.7), 2.7, 1.47, 0.14],
        [side * 6.94, wy(6.94), 2.7, 1.47, 0.13],
        [side * 7.18, wy(7.18), 2.59, 1.43, 0.11],
        [side * 7.315, wy(7.315), 2.35, 1.33, 0.06],
      ],
      paint,
    );
    // Root fairing: a wall from the root rib's lower edge down to the top of the cabin wall (ring
    // point 2), split at the body's rings, and run out aft of the trailing edge onto the body's
    // shoulder inboard of the flap. The cabin top falls away under the wing, so the root stood up
    // to 22 cm above it with sky between them from ahead and behind.
    const lead = 2.7,
      trail = 1.47,
      quarter = (lead - trail) * 0.25,
      under = (z) => {
        const g = (lead - z) / (lead - trail);
        return (
          wy(0.7) +
          0.14 *
            (g < 0.25
              ? (-0.65 * g) / 0.25
              : g < 0.75
                ? -0.65 + (0.29 * (g - 0.25)) / 0.5
                : (-0.36 * (1 - g)) / 0.25)
        );
      },
      cuts = [
        lead,
        lead - quarter,
        trail + quarter,
        trail,
        ...rings.map((r) => r.z).filter((z) => z < lead && z > trail),
      ].sort((m, n) => n - m),
      wallFoot = (z) => [...ringAt(rings, z)[side > 0 ? 2 : 12], z];
    for (let k = 0; k < cuts.length - 1; k++)
      quad(
        d,
        [side * 0.7, under(cuts[k]), cuts[k]],
        [side * 0.7, under(cuts[k + 1]), cuts[k + 1]],
        wallFoot(cuts[k + 1]),
        wallFoot(cuts[k]),
        paint,
        [side, 0, 0],
      );
    sheet(d, [[side * 0.7, under(trail), trail], wallFoot(trail), wallFoot(trail - 0.3)], paint, [
      side,
      0,
      0,
    ]);
    // The flap runs in to a finger outboard of that fairing and out to a finger short of the
    // aileron. It began 8 cm out from the body and ended 4 cm short of the aileron, both open
    // slots through the wing.
    for (const [kind, a, b] of [
      ['flap', 0.71, 4.23],
      ['aileron', 4.24, 6.94],
    ]) {
      const g = group(airframe, `Beaver-${kind}-${side}`, [side * a, wy(a), 1.47]),
        dd = detailKit(g, g.name);
      wing(
        dd,
        [
          [0, 0, 0, -0.42, 0.027],
          [side * (b - a), wy(b) - wy(a), 0, -0.42, 0.024],
        ],
        accent,
      );
      // Stiffener beads lie on the surface's own upper skin, as `wing` draws it: full height a
      // quarter of the way back, 0.52 of it at three quarters, lifted with the dihedral and
      // thinning toward the outer end. They were straight rods at one height in the hinge frame,
      // which cut through the section and hung up to 8 cm below it further out.
      for (let x = a + 0.12; x < b; x += 0.13) {
        const t = (x - a) / (b - a),
          lift = (wy(b) - wy(a)) * t + 0.001,
          half = 0.027 - 0.003 * t;
        outline(
          dd,
          [
            [(half * 0.03) / 0.105, -0.03],
            [half, -0.105],
            [half * 0.52, -0.315],
            [(half * 0.52 * 0.04) / 0.105, -0.38],
          ].map(([y, z]) => [side * (x - a), lift + y, z]),
          0.002,
          metal,
          false,
        );
      }
      dd.finish();
      bindings.push({
        node: g.name,
        source: kind === 'flap' ? 'flapPosition' : `aileron${side > 0 ? 'L' : 'R'}`,
        property: 'rotation',
        axis: 'x',
        scale: kind === 'flap' ? -0.55 : 1,
      });
    }
    for (let x = 0.95; x < 6.9; x += 0.42)
      for (let u = 0.12; u < 0.8; u += 0.13) {
        const h = 0.135 * (u < 0.25 ? u / 0.25 : 1 - (u - 0.25) * 0.96);
        d.add(new T.SphereGeometry(0.003, 4, 2), metal, [
          side * x,
          wy(x) + h + 0.003,
          2.7 - u * 1.23,
        ]);
      }
    // The strut's foot is in the lean-in over the body's lower corner, a centimetre inside the
    // skin. It hung 19 cm outboard of and below that corner.
    const a = new T.Vector3(side * (skin.get(side).lean(0.92, 1.16)[0] - 0.01), 1.16, 0.92),
      b = new T.Vector3(side * 3.0, wy(3) - 0.06, 1.98);
    // Streamlined lift strut (elliptical section, chord fore and aft), not a square box.
    fairedLeg(d, a.toArray(), b.toArray(), 0.035, 0.11, 1, accent);
    d.rod([side * 1.95, 2.1, 1.6], [side * 1.95, wy(1.95) - 0.03, 1.6], 0.015, metal);
    ellipsoid(d, [side * 7.28, wy(7.28), 1.75], [0.04, 0.04, 0.07], side > 0 ? d.red : d.green, 8);
    // The tailplane runs on along its own leading edge to the centreline, through the tail cone.
    // Its root ribs stood 2 to 6 cm out from the cone, open from above and below.
    wing(
      d,
      [
        [0, 1.89, -3.7995, -4.23, 0.0754],
        [side * 0.12, 1.89, -3.78, -4.23, 0.075],
        [side * 2.27, 1.89, -3.43, -4.05, 0.067],
        [side * 2.413, 1.89, -3.6, -4.05, 0.045],
      ],
      paint,
    );
    const eg = group(airframe, `Beaver-elevator-${side}`, [side * 0.12, 1.89, -4.23]),
      ed = detailKit(eg, eg.name);
    wing(
      ed,
      [
        [0, 0, 0, -0.35, 0.022],
        [side * 2.15, 0, 0.18, -0.16, 0.019],
      ],
      accent,
    );
    for (let x = 0.15; x < 2.15; x += 0.13)
      ed.rod([side * x, 0.018, 0.08 * x - 0.025], [side * x, 0.005, 0.08 * x - 0.3], 0.002, metal);
    ed.finish();
    bindings.push({
      node: eg.name,
      source: 'pitchInput',
      property: 'rotation',
      axis: 'x',
      scale: 0.35,
    });
  }
  // Full de Havilland dorsal fillet and a fin that reaches the horn-balanced rudder; traced
  // from the USAF L-20A three-view in flight datum (the old fin top sat 0.16 m low). The
  // rounded top carries its chord further forward, as in the N130WA and 41707 side photos.
  const fin = [
      [-0.8, 2.38],
      [-1.5, 2.4],
      [-1.95, 2.53],
      [-2.39, 2.7],
      [-2.68, 2.86],
      [-2.95, 3.09],
      [-3.15, 3.36],
      [-3.29, 3.6],
      [-3.56, 3.6],
      [-3.56, 2.1],
    ],
    rudderOutline = [
      [0, 0],
      [0, 1.5],
      [0.26, 1.5],
      [0.21, 1.61],
      [0.05, 1.735],
      [-0.12, 1.79],
      [-0.29, 1.76],
      [-0.44, 1.61],
      [-0.58, 1.36],
      [-0.69, 1.0],
      [-0.75, 0.41],
      [-0.745, 0.17],
      [-0.73, 0.04],
    ],
    span = (outline, y) => {
      const [front, back] = chordAt(outline, y);
      return front - back;
    },
    // Tapered sections (12 % of the combined chord, at most 0.12 m thick), not slabs; the horn
    // balance above the fin is a rounded section of its own.
    finHalf = (y) =>
      Math.min(0.06, Math.max(0.012, 0.06 * (span(fin, y) + span(rudderOutline, y - 2.1)))),
    rudderRib = (y) => {
      const h = finHalf(y + 2.1),
        [front, back] = chordAt(rudderOutline, y);
      return y > 1.5
        ? [y, front, back, h * 0.7, h * 0.25, 0.003]
        : [y, front, back, h * 0.5, h * 0.55, 0.003];
    };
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
  const rud = group(airframe, 'Beaver-rudder', [0, 2.1, -3.56]),
    g = group(rud, 'Beaver-rudder-moving'),
    rd = detailKit(g, g.name);
  foil(
    rd,
    [...outlineRibs(rudderOutline).map(([y]) => y), 1.499, 1.501]
      .sort((a, b) => a - b)
      .map(rudderRib),
    accent,
  );
  for (let y = 0.13; y < 1.45; y += 0.12) {
    const rib = rudderRib(y),
      end = -(0.71 - 0.39 * y);
    outline(
      rd,
      [-0.03, end * 0.3, end * 0.75, end].map((z) => [foilX(rib, z) + 0.002, y, z]),
      0.002,
      metal,
      false,
    );
  }
  rd.finish();
  bindings.push({ node: g.name, source: 'yawInput', property: 'rotation', axis: 'y', scale: 0.42 });
  // Fixed wheel geometry is authored in flight datum, then rigidly posed against the
  // manual's sloping ground line. All three tyres meet the local ground in that stance.
  for (const side of [-1, 1]) {
    const x = side * 1.5494,
      z = zz(543),
      r = 0.292;
    const gd = detailKit(group(airframe, `Beaver-main-gear-${side}`), 'Beaver-main-gear');
    // Faired oleo leg (streamlined, deeper fore and aft than across), not a round tube.
    // The leg runs on 5 cm up its own line to sit on the body's lower corner, and the brace
    // starts on the lean-in. Both began in the air under it, 6 and 8 cm from the skin.
    const hub = new T.Vector3(x, r + 0.1, z),
      top = new T.Vector3(side * 0.64, 1.07, z - 0.08);
    top.addScaledVector(top.clone().sub(hub).normalize(), 0.052);
    fairedLeg(gd, top.toArray(), hub.toArray(), 0.065, 0.17, 0.7, accent);
    gd.rod(
      [side * skin.get(side).lean(z - 0.9, 1.15)[0], 1.15, z - 0.9],
      [x, r + 0.05, z],
      0.045,
      metal,
    );
    wheel(gd, [x, r, z], r, 0.2, rubber, metal, dark);
    gd.finish();
  }
  const tailZ = zz(869),
    tailY = (0.16 - groundOffset - Math.sin(angle) * tailZ) / Math.cos(angle),
    td = detailKit(group(airframe, 'Beaver-tailwheel'), 'Beaver-tailwheel');
  // The leg runs up and forward into the tail cone's belly, and a crown joins the fork arms
  // through its foot. Its upper end stopped 2 cm under the belly, so the tailwheel hung free.
  td.rod([0, sample(tailZ + 0.24, 2) + 0.03, tailZ + 0.24], [0, tailY + 0.18, tailZ], 0.038, metal);
  td.rod([-0.075, tailY + 0.2, tailZ + 0.05], [0.075, tailY + 0.2, tailZ + 0.05], 0.019, metal);
  for (const side of [-1, 1])
    td.rod([side * 0.075, tailY + 0.2, tailZ + 0.05], [side * 0.075, tailY, tailZ], 0.019, metal);
  wheel(td, [0, tailY, tailZ], 0.16, 0.12, rubber, metal);
  td.finish();
  d.rod([0, 2.93, 2.05], [0, 3.15, 2.02], 0.014, dark);
  d.rod([0, 3.15, 2.02], [0, 3.58, -3.5], 0.002, dark);
  d.finish();
  const { stations: controlStations, ...interior } = beaverCockpit(
    airframe,
    { paint, accent, metal, dark },
    rings,
    sideWindows,
    skylights,
  );
  Object.assign(interior.derived, {
    aileronDroop: { op: 'multiply', args: ['flapPosition', -0.18] },
    rollLeft: { op: 'multiply', args: ['rollInput', -0.32] },
    rollRight: { op: 'multiply', args: ['rollInput', 0.32] },
    aileronL: { op: 'add', args: ['aileronDroop', 'rollLeft'] },
    aileronR: { op: 'add', args: ['aileronDroop', 'rollRight'] },
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...beaverFrame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: pose([0, 1.65, 3.96]) }],
    visual: {
      rotors: [{ node: prop.name, engine: 'engine-1', axis: 'z', multiplier: 1 }],
      gearNodes: [],
      flaps: [],
      ailerons: [],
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
function beaverCockpit(root, m, sections, windows, skylights) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Beaver-cockpit'),
    sideTrim = detailKit(cabin, 'cockpit-side-trim'),
    ins = instrumentGeometry(cabin, 'Beaver'),
    { bindings, derived, ink, black, red } = ins;
  // From the C-FTUR panel photograph and the 360-degree cockpit photograph: a pressed panel, doors
  // and footwell in pale grey paint, quilted grey lining over the cabin, grey cloth seats.
  const face = mat('Beaver-panel', '#a3aaab'),
    metalwork = mat('Beaver-liner', '#8e9596', { roughness: 0.7 }),
    decking = mat('Beaver-floor', '#676d6e', { roughness: 0.8 }),
    quilt = mat('Beaver-quilt', '#80847d', { roughness: 0.95 }),
    stitch = mat('Beaver-quilt-seams', '#777b74', { roughness: 1 }),
    fabric = mat('Beaver-upholstery', '#575c5f', { roughness: 0.95 }),
    welt = mat('Beaver-seat-trim', '#33383a', { roughness: 0.9 }),
    belt = mat('Beaver-belts', '#2a2e30', { roughness: 0.95 });
  // The photographed panel in that picture's pixels, a 3 1/8 inch dial being about 50 across.
  const k = 0.00164,
    z = 3.14,
    px = (u) => (480 - u) * k,
    py = (v) => 2.39 - (v - 628) * k,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz],
    flat = (list) => list.map(([u, v, r]) => [px(u), py(v), ...(r === undefined ? [] : [r])]),
    wall = (zz, y) => skinHalfWidth(sections, zz, y),
    roof = (zz, x) => skinRoof(sections, zz, x);
  const fit = ([x, y, zz], margin = 0.012) => {
    const limit = wall(zz, y) - margin;
    return [Math.abs(x) > limit ? Math.sign(x) * limit : x, y, zz];
  };
  // Its outline: a domed top falling to round shoulders, the sides drawn in toward the foot.
  const crown = flat([
      [74, 838],
      [64, 780],
      [70, 745],
      [94, 716],
      [138, 692],
      [205, 670],
      [295, 649],
      [392, 634],
      [480, 628],
      [568, 634],
      [665, 649],
      [755, 670],
      [822, 692],
      [866, 716],
      [890, 745],
      [896, 780],
      [886, 838],
    ]),
    foot = flat([
      [868, 930],
      [852, 1008],
      [108, 1008],
      [92, 930],
    ]);
  sheet(
    d,
    [...crown, ...foot].map(([x, y]) => fit([x, y, z])),
    face,
    [0, 0, -1],
  );
  // The pressed edge rolls forward to the foot of the windscreen; its lower edge turns under.
  coaming(d, {
    outline: crown,
    z,
    overhang: () => 0.004,
    thickness: 0.017,
    fit,
    material: face,
    middle: [0, 2.1],
    sill: (x, y) =>
      fit([x, Math.min(y - 0.012, roof(3.175, Math.min(Math.abs(x), 0.68)) - 0.008), 3.175], 0.014),
  });
  surface(
    d,
    [
      [0, 0],
      [-0.006, 0.003],
      [-0.008, 0.01],
      [-0.004, 0.034],
    ].map(([dy, dz]) => [852, 108].map((u) => fit([px(u), py(1008) + dy, z + dz]))),
    face,
    { toward: () => [0, -1, -0.4] },
  );
  const plate = (corners, out = 0.007, radius = 0.018) =>
    raisedPlate(d, flat(corners), z, { out, radius, material: face, joint: m.dark });
  const flight = plate([
      [82, 762, 0.02],
      [118, 733, 0.02],
      [196, 708, 0.03],
      [372, 700],
      [386, 712],
      [386, 890],
      [124, 890],
      [106, 868],
    ]),
    radios = plate([
      [574, 728],
      [864, 734],
      [884, 760],
      [866, 902],
      [574, 902],
    ]),
    strip = plate(
      [
        [562, 914],
        [848, 914],
        [838, 1000],
        [562, 1000],
      ],
      0.005,
    ),
    // The engine instruments stand on a deeper box, which runs on down as the pedestal.
    engine = plate(
      [
        [399, 826],
        [561, 826],
        [561, 1048],
        [399, 1048],
      ],
      0.016,
      0.01,
    );
  const sources = {};
  for (const [name, component, path] of [
    ['trueAirspeed', 'aircraftState', ['airspeed']],
    ['altitude', 'transform', ['pos', 1]],
    ['yaw', 'aircraftState', ['yaw']],
    ['pitch', 'aircraftState', ['pitch']],
    ['roll', 'aircraftState', ['roll']],
    ['verticalSpeed', 'aircraftState', ['verticalSpeed']],
    ['yawRate', 'aircraftState', ['yawRate']],
    ['sideslip', 'aircraftState', ['sideslip']],
    ['flapPosition', 'aircraftState', ['flapPosition']],
    ['engine1', 'aircraftState', ['engines', 'engine-1', 'rpm']],
    ['pitchInput', 'aircraftInput', ['pitch']],
    ['rollInput', 'aircraftInput', ['roll']],
    ['yawInput', 'aircraftInput', ['yaw']],
    ['power', 'aircraftInput', ['power']],
  ])
    sources[name] = { component, path };
  // Belly tanks of 35, 35 and 25 US gallons, front to rear, run down together; the panel has the
  // front and center gauges.
  Object.assign(sources, fuelSignals('Beaver', derived, { tankGallons: 35 / 95 / AVGAS_KG }));
  Object.assign(derived, {
    mph: { op: 'multiply', args: ['trueAirspeed', 3600 / 1609.344] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', Math.PI * 2] },
    engineRpm: { op: 'multiply', args: ['engine1', 2300] },
    // Positive turning right, so the needle leans into the turn (yawRate is positive left).
    rightYawRate: { op: 'multiply', args: ['yawRate', -1] },
  });
  // Flight instruments on the pilot's plate, in the photographed order.
  const dial = 0.0425,
    on = (front, u, v) => [px(u), py(v), front - 0.004],
    green = '#3d9552',
    redLine = '#d74437';
  ins.dial(
    'speed',
    on(flight, 182, 768),
    dial,
    'mph',
    [
      [0, 0],
      [40, 0.5],
      [60, 1.05],
      [80, 1.65],
      [100, 2.3],
      [120, 2.95],
      [140, 3.6],
      [160, 4.25],
      [180, 4.9],
      [200, 5.5],
    ],
    [40, 60, 80, 100, 120, 140, 160, 180, 200],
    'TAS MPH',
    { minorStep: 10, responseSeconds: 0.2, bands: [[60, 145, green]], marks: [[180, redLine]] },
  );
  ins.attitude('attitude', on(flight, 254, 764), dial);
  ins.turnAndSlip('turn', on(flight, 330, 770), dial, {
    turn: 'rightYawRate',
    slip: 'sideslip',
    coordinator: false,
  });
  ins.altimeter('altimeter', on(flight, 190, 842), dial, 'feet');
  ins.directional('heading', on(flight, 264, 842), dial, 'trueHeading');
  ins.dial(
    'vsi',
    on(flight, 338, 842),
    dial,
    'verticalFpm',
    [
      [-2000, -4.2],
      [0, -Math.PI / 2],
      [2000, 1.05],
    ],
    [-2000, -1000, 0, 1000, 2000],
    'FT/MIN X1000',
    {
      minorStep: 500,
      responseSeconds: 0.5,
      tickLabels: { '-2000': '2', '-1000': '1', 0: '0', 1000: '1', 2000: '2' },
    },
  );
  // Small gauges and switches in the row under it.
  const running = (idle, cruise, full, still = 0) => [
      [0, still],
      [0.25, idle],
      [0.85, cruise],
      [1, full],
    ],
    small = 0.0275,
    sweep = (low, high) => [
      [low, -2.2],
      [high, 2.2],
    ],
    minor = (name, spot, r, range, ticks, caption, reads, more = {}) =>
      ins.dial(name, spot, r, 'engine1', sweep(...range), ticks, caption, { reads, ...more });
  const amps = running(2, 14, 14);
  minor('ammeter', on(z, 212, 932), small, [-60, 60], [-60, -30, 0, 30, 60], 'AMPS', amps);
  minor(
    'suction',
    on(z, 300, 932),
    small,
    [0, 10],
    [0, 2, 4, 6, 8, 10],
    'SUCTION',
    running(3.4, 4.6, 4.8),
    { bands: [[4, 5, green]] },
  );
  ins.clock('clock', on(z, 354, 932), small);
  // Engine instruments down the middle: manifold pressure and tachometer, oil and fuel, then the
  // carburetor air and cylinder temperatures.
  minor(
    'manifold',
    on(engine, 444, 868),
    dial,
    [10, 50],
    [10, 20, 30, 40, 50],
    'MAN PRESS',
    running(14, 29, 35, 29.9),
    { minorStep: 2, bands: [[15, 30, green]], marks: [[36.5, redLine]] },
  );
  ins.dial(
    'rpm',
    on(engine, 517, 868),
    dial,
    'engineRpm',
    sweep(0, 3000),
    [0, 500, 1000, 1500, 2000, 2500, 3000],
    'RPM X100',
    {
      minorStep: 100,
      responseSeconds: 0.2,
      tickLabels: Object.fromEntries([0, 5, 10, 15, 20, 25, 30].map((n) => [n * 100, String(n)])),
      bands: [[1600, 2000, green]],
      marks: [[2300, redLine]],
    },
  );
  minor(
    'oil-pressure',
    on(engine, 444, 936),
    dial,
    [0, 200],
    [0, 50, 100, 150, 200],
    'OIL PSI',
    running(45, 82, 86),
    { bands: [[70, 90, green]], marks: [[50, redLine]] },
  );
  minor(
    'fuel-pressure',
    on(engine, 517, 936),
    dial,
    [0, 10],
    [0, 2, 4, 6, 8, 10],
    'FUEL PSI',
    running(4, 5, 5.2),
    { bands: [[4, 6, green]] },
  );
  minor(
    'carburetor',
    on(engine, 444, 1000),
    0.031,
    [-50, 50],
    [-50, -25, 0, 25, 50],
    'CARB C',
    running(10, 6, 5, 15),
    { bands: [[5, 38, green]] },
  );
  minor(
    'cylinder',
    on(engine, 517, 1002),
    dial * 0.94,
    [0, 350],
    [0, 100, 200, 300],
    'CYL C',
    running(130, 205, 230, 15),
    { minorStep: 50, bands: [[100, 230, green]], marks: [[260, redLine]] },
  );
  // Fuel contents on the right.
  for (const [name, spot, caption] of [
    ['fuel-front', on(strip, 608, 966), 'FUEL FRONT'],
    ['fuel-center', on(strip, 794, 948), 'FUEL CENTER'],
  ])
    ins.dial(name, spot, small, 'Beaver.tankGallons', sweep(0, 35), [0, 10, 20, 30], caption);
  const legend = (text, u, v, front, height = 0.0048, material = m.dark) =>
      d.text(text, [px(u), py(v), front - 0.001], height, Math.PI, material),
    // A capsule-ended part standing out of the panel, turned about its own axis.
    turned = (profile, spot, material, sides = 10) =>
      d.add(place(lathe(profile, sides), spot, [-Math.PI / 2, 0, 0]), material);
  d.add(
    place(roundedBox([0.15, 0.0125, 0.0016], 0.0006, 1, 1), [px(254), py(880), flight - 0.0008]),
    black,
  );
  d.text('DHC-2 BEAVER', [px(254), py(880), flight - 0.002], 0.0066, Math.PI, ink);
  // Big flap position dial at the top of the panel, over the quadrant.
  raisedPlate(
    d,
    [
      [0.052, 2.293],
      [0.052, 2.386],
      [-0.052, 2.386],
      [-0.052, 2.293],
    ],
    z,
    { out: 0.004, radius: 0.02, material: face, joint: m.dark },
  );
  ins.dial(
    'flap-indicator',
    [0, 2.339, z - 0.008],
    0.038,
    'flapPosition',
    [
      [0, -1.6],
      [1, 1.6],
    ],
    [0, 0.25, 0.6, 1],
    'FLAPS',
    { tickLabels: { 0: 'UP', 0.25: 'CLIMB', 0.6: 'T/O', 1: 'LAND' } },
  );

  // The quadrant under it: a bright drum the three levers ride over, the maker's name across its
  // foot, and three friction knobs.
  const P = partPalette(),
    q = group(cabin, 'Beaver-quadrant', [0, 2.215, 3.095]),
    qd = detailKit(q, q.name),
    arc = (r, from, to, count = 10) =>
      Array.from({ length: count + 1 }, (_, i) => {
        const a = from + ((to - from) * i) / count;
        return [-r * Math.sin(a), r * Math.cos(a)];
      });
  qd.add(
    extrudeAcross(
      [[0.09, -0.08], [0.09, 0.07], ...arc(0.07, 0, Math.PI / 2), [-0.07, -0.08]],
      0.262,
      0.005,
    ),
    face,
  );
  const travel = 1.35,
    ribbon = (r, from, to, x, w, material, n = 7) =>
      surface(
        qd,
        arc(r, from, to, n).map(([zz, yy]) => [-w / 2, w / 2].map((dx) => [x + dx, yy, zz])),
        material,
        { toward: (_, yy, zz) => [0, yy, zz] },
      );
  for (const [i, xx, label, source] of [
    [0, 0.086, 'THROTTLE', 'power'],
    [1, 0, 'PROPELLER', null],
    [2, -0.086, 'MIXTURE', null],
  ]) {
    // Polished drum band with the lever's slot and an index line along it.
    ribbon(0.0768, 0, travel, xx, 0.081, m.metal, 10);
    ribbon(0.0776, 0, travel - 0.1, xx, 0.011, black);
    ribbon(0.0776, 0.2, travel - 0.25, xx + 0.019, 0.0016, black);
    qd.add(
      place(
        lathe(
          [
            [0.012, 0],
            [0.0145, 0.004],
            [0.0138, 0.012],
            [0.009, 0.0155],
            [0, 0.0162],
          ],
          10,
        ).rotateX(-Math.PI / 2),
        [xx, -0.059, -0.075],
      ),
      black,
    );
    qd.text(label, [xx, -0.0165, -0.0757], 0.0052, Math.PI, m.dark);
    const g = group(q, `Beaver-quadrant-${i}`, [xx, 0.05, 0]),
      dd = detailKit(g, g.name);
    // Flat alloy lever raked toward the pilot, out of the slot.
    const top = [0, 0.092, -0.034],
      tilt = Math.atan2(top[2], top[1]),
      length = Math.hypot(top[1], top[2]);
    dd.add(
      place(
        roundedBox([0.0075, length, 0.013], 0.002, 1),
        [0, top[1] / 2, top[2] / 2],
        [tilt, 0, 0],
      ),
      m.metal,
    );
    if (i === 0) {
      // The throttle arm is thrown out to the pilot's side under a black knob.
      dd.add(bar(top, [0.044, top[1] + 0.006, top[2] - 0.006], 0.0048, 10), m.metal);
      dd.add(new T.SphereGeometry(0.0185, 10, 7), P.black, [0.056, top[1] + 0.008, top[2] - 0.008]);
    } else if (i === 1)
      dd.add(
        place(
          roundedBox([0.046, 0.022, 0.014], 0.005, 1, 2),
          [0, top[1] + 0.01, top[2]],
          [tilt, 0, 0],
        ),
        P.black,
      );
    else
      dd.add(
        place(
          lathe(
            [
              [0.004, 0],
              [0.011, 0.002],
              [0.0155, 0.008],
              [0.0158, 0.019],
              [0.012, 0.025],
              [0, 0.026],
            ],
            10,
          ),
          top,
          [tilt, 0, 0],
        ),
        P.black,
      );
    dd.finish();
    if (source)
      bindings.push({ node: g.name, source, property: 'rotation', axis: 'x', scale: 0.65 });
  }
  qd.add(place(roundedBox([0.27, 0.0135, 0.006], 0.0018, 1, 1), [0, -0.034, -0.0765]), black);
  qd.text('DE HAVILLAND', [0, -0.034, -0.0802], 0.0085, Math.PI, ink);
  qd.finish();

  // Radios on the right under a dark cover, and a portable GPS on its mount on the crown.
  const radioTop = py(772);
  d.add(
    place(roundedBox([0.174, 0.056, 0.007], 0.004, 1, 1), [
      px(668),
      radioTop + 0.034,
      radios - 0.003,
    ]),
    black,
  );
  avionicsStack(cabin, 'Beaver-radio', ['audio', 'navcom', 'transponder'], {
    at: [px(668), radioTop, radios - 0.002],
  });
  const gps = [px(690), py(664), z - 0.05];
  glassScreen(cabin, 'Beaver-gps', {
    at: gps,
    rotation: [0.06, 0.18, 0],
    centre: [-0.0175, 0],
    size: [0.081, 0.061],
    page: 'nd',
    style: 'garmin',
    bezel: {
      around: { left: 0.012, right: 0.047, top: 0.011, bottom: 0.011 },
      depth: 0.03,
      colour: '#25292b',
      keyColour: '#4a5155',
      buttons: [0.02, 0.006, -0.008, -0.022].flatMap((y) => [
        [0.056, y, 0.0095, 0.0065],
        [0.0715, y, 0.0095, 0.0065],
      ]),
      knobs: [],
    },
  });
  d.add(bar([gps[0], gps[1] - 0.02, gps[2] + 0.02], [gps[0], gps[1] - 0.05, z], 0.009, 8), black);
  // Bat-handle switches in rows, each under its legend.
  const switches = (names, u, v, du, front) => {
    toggles(
      d,
      names.map((_, i) => [px(u + i * du), py(v)]),
      front,
      { metal: m.metal, length: 0.018 },
    );
    names.forEach((name, i) => {
      legend(name, u + i * du, v - 13, front, 0.0046);
    });
  };
  switches(['NAV', 'BEACON', 'LAND', 'PITOT', 'CABIN'], 672, 984, 22, strip);
  switches(['WARN', 'START', 'PRIME'], 262, 984, 24, z);
  rotaryKnobs(d, [[px(836), py(776)]], radios, { knob: black, ink, radius: 0.0145 });
  legend('PANEL LIGHTS', 828, 758, radios, 0.0046);
  breakers(
    d,
    Array.from({ length: 8 }, (_, i) => [px(806 + (i % 4) * 15), py(822 + Math.floor(i / 4) * 32)]),
    radios,
    { collar: m.metal, button: black, ink },
  );
  // The master switch under its red guard.
  d.add(place(roundedBox([0.024, 0.05, 0.012], 0.003, 1, 1), [px(256), py(930), z - 0.004]), red);
  legend('MASTER', 256, 908, z, 0.0046);
  // The tank selector at the left end: a red pointer on a black disc.
  turned(
    [
      [0.0345, 0],
      [0.0325, 0.008],
      [0, 0.008],
    ],
    at(150, 932),
    black,
    18,
  );
  d.add(
    place(roundedBox([0.013, 0.052, 0.014], 0.004, 1, 1), at(150, 932, -0.014), [0, 0, 0.6]),
    red,
  );
  legend('FUEL SELECTOR', 150, 905, z, 0.0046);
  panelScrews(
    d,
    flat([
      [132, 742],
      [220, 716],
      [374, 712],
      [116, 850],
      [374, 880],
      [142, 880],
      [590, 742],
      [745, 742],
      [872, 762],
      [590, 890],
      [850, 890],
    ]),
    flight,
    m.metal,
  );
  panelScrews(
    d,
    flat([
      [408, 836],
      [552, 836],
      [481, 902],
      [408, 970],
      [552, 970],
      [408, 1038],
      [552, 1038],
    ]),
    engine,
    m.metal,
  );
  whiskyCompass(cabin, 'Beaver', ins, { at: [0, 2.51, 2.965], mount: [0, 2.555, 2.985] });

  // The pedestal runs from the engine instruments down to the toe board, with the primer and the
  // red emergency fuel shutoff on its face.
  d.add(place(roundedBox([0.225, 0.62, 0.15], 0.012, 1, 2), [0, 1.42, 3.105]), face);
  for (const [x, colour] of [
    [0.055, black],
    [-0.055, red],
  ]) {
    d.add(bar([x, 1.66, 3.04], [x, 1.66, 3.004], 0.005, 8), m.metal);
    turned(
      [
        [0.006, 0],
        [0.015, 0.004],
        [0.015, 0.014],
        [0, 0.017],
      ],
      [x, 1.66, 3.006],
      colour,
    );
  }
  // The oil filler stands beside it under a red cap, its neck coming up through the toe board.
  d.add(bar([-0.185, 1.2, 3.0], [-0.185, 1.5, 3.0], 0.036, 10), metalwork);
  d.add(
    lathe(
      [
        [0.045, 0],
        [0.047, 0.006],
        [0.047, 0.03],
        [0.04, 0.038],
        [0, 0.04],
      ],
      12,
    ),
    red,
    [-0.185, 1.5, 3.0],
  );

  // Throw-over column: a post out of its boot, a leather gaiter round the elbow and the square
  // cast arm reaching up and across to the wheel.
  const col = group(cabin, 'Beaver-column', [0, 1.41, 2.62]),
    cd = detailKit(col, col.name);
  cd.add(
    lathe(
      [
        [0.066, -0.275],
        [0.06, -0.255],
        [0.045, -0.245],
        [0.043, -0.23],
        [0.034, -0.22],
        [0.033, -0.205],
        [0.03, -0.195],
      ],
      12,
      28,
    ),
    P.tread,
  );
  cd.add(bar([0, -0.21, 0], [0, 0.4, 0], 0.029, 10), metalwork);
  cd.add(
    lathe(
      [
        [0.034, 0.32],
        [0.058, 0.345],
        [0.066, 0.4],
        [0.062, 0.455],
        [0.04, 0.485],
        [0, 0.492],
      ],
      12,
    ),
    P.black,
  );
  const from = [0.02, 0.425],
    to = [0.345, 0.648],
    reach = Math.hypot(to[0] - from[0], to[1] - from[1]);
  cd.add(
    place(
      loftUp(
        [
          [0, 0.036, 0.03],
          [reach * 0.5, 0.032, 0.026],
          [reach - 0.012, 0.027, 0.022],
          [reach, 0.021, 0.017],
        ].map(([y, rx, rz]) => ({ y, points: contour(0, 0, rx, rz, 12, 5) })),
      ),
      [from[0], from[1], 0.01],
      [0, 0, -Math.atan2(to[0] - from[0], to[1] - from[1])],
    ),
    metalwork,
  );
  cd.add(bar([0.345, 0.655, 0.045], [0.378, 0.669, 0.03], 0.024, 10), metalwork);
  cd.finish();
  bindings.push({
    node: col.name,
    source: 'pitchInput',
    property: 'rotation',
    axis: 'x',
    scale: -0.14,
  });
  // The DHC wheel: a boss, two spokes to a dished lower bar, and two horns in black foam.
  const wheel = group(col, 'Beaver-wheel', [0.38, 0.67, 0.02]),
    wd = detailKit(wheel, wheel.name);
  wd.add(
    lathe(
      [
        [0, 0],
        [0.031, 0],
        [0.033, 0.012],
        [0.03, 0.03],
        [0.022, 0.038],
        [0, 0.04],
      ],
      18,
    )
      .rotateX(-Math.PI / 2)
      .translate(0, 0, 0.016),
    metalwork,
  );
  wd.add(
    tube(
      [
        [-0.168, 0.004, -0.012],
        [-0.15, -0.05, -0.012],
        [-0.075, -0.072, -0.01],
        [0.075, -0.072, -0.01],
        [0.15, -0.05, -0.012],
        [0.168, 0.004, -0.012],
      ],
      0.0135,
      8,
    ),
    m.dark,
  );
  for (const s of [-1, 1]) {
    wd.add(
      tube(
        [
          [0, 0, -0.008],
          [s * 0.04, -0.035, -0.009],
          [s * 0.075, -0.07, -0.01],
        ],
        0.0105,
        7,
      ),
      metalwork,
    );
    const grip = [
      [0, 0.0145],
      [0.012, 0.0185],
      [0.05, 0.0195],
      [0.09, 0.019],
      [0.108, 0.016],
      [0.116, 0.008],
    ];
    wd.add(
      place(
        loftUp(grip.map(([yy, r]) => ({ y: yy, points: contour(0, 0, r, r * 1.1, 10, 2.1) }))),
        [s * 0.168, -0.004, -0.012],
        [0, 0, -s * 0.14],
      ),
      welt,
    );
  }
  wd.finish();
  bindings.push({
    node: wheel.name,
    source: 'rollInput',
    property: 'rotation',
    axis: 'z',
    scale: 0.65,
  });

  // Overhead between the roof windows: the trim handwheels under a pressed cover.
  d.add(place(roundedBox([0.2, 0.03, 0.56], 0.013, 1, 2), [0, 2.815, 2.2]), metalwork);
  for (const [x, zz, r] of [
    [-0.045, 2.28, 0.058],
    [0.045, 2.28, 0.058],
    [0, 2.05, 0.048],
  ]) {
    d.add(new T.TorusGeometry(r, 0.0085, 6, 18).rotateY(Math.PI / 2), black, [x, 2.73, zz]);
    d.add(new T.CylinderGeometry(0.012, 0.012, 0.02, 10).rotateZ(Math.PI / 2), m.metal, [
      x,
      2.73,
      zz,
    ]);
    for (const turn of [0, 1, 2])
      d.add(
        place(
          new T.BoxGeometry(0.006, r, 0.011).translate(0, r / 2, 0),
          [x, 2.73, zz],
          [0.5 + (turn * Math.PI * 2) / 3, 0, 0],
        ),
        black,
      );
  }
  // A map lamp on each windscreen post.
  for (const s of [-1, 1]) {
    d.add(
      place(new T.CylinderGeometry(0.026, 0.017, 0.055, 14), [s * 0.6, 2.6, 2.62], [1, 0, 0]),
      m.metal,
    );
    d.add(bar([s * 0.6, 2.61, 2.62], [s * 0.652, 2.645, 2.62], 0.007, 8), m.metal);
  }

  // Hydraulic hand pump between the seats: the barrel lies on the floor, the long handle rises
  // inboard of the right seat to a rubber grip.
  d.add(bar([-0.14, 1.118, 2.34], [-0.14, 1.118, 2.04], 0.027, 8), m.metal);
  d.add(roundedBox([0.07, 0.03, 0.05], 0.006, 1, 1), m.metal, [-0.14, 1.1, 2.2]);
  const pump = group(cabin, 'Beaver-flap-pump', [-0.14, 1.11, 2.2]),
    fd = detailKit(pump, pump.name);
  fd.add(
    tube(
      [
        [0, 0, 0],
        [0.012, 0.2, -0.065],
        [0.066, 0.47, -0.135],
      ],
      0.0105,
      7,
    ),
    m.metal,
  );
  const gripAxis = new T.Vector3(0.054, 0.27, -0.07).normalize();
  fd.add(
    lathe(
      [
        [0.015, 0],
        [0.0175, 0.008],
        [0.0178, 0.07],
        [0.015, 0.082],
        [0, 0.084],
      ],
      9,
    ).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), gripAxis)),
    black,
    [0.064, 0.46, -0.133],
  );
  fd.finish();
  bindings.push({
    node: pump.name,
    source: 'flapPosition',
    property: 'rotation',
    axis: 'x',
    scale: 0.45,
  });

  // Bare metal floor and toe board with pressed stiffeners and the seat rails.
  const floor = 1.09,
    toe = [
      [floor, 2.5],
      [1.34, 3.1],
      [1.38, 3.17],
    ];
  fittedFloor(d, sections, decking, { y: floor, front: 3.2, back: 0.025, width: 1.4 });
  surface(
    d,
    toe.map(([y, zz]) => [-0.72, 0.72].map((x) => fit([x, y, zz], 0.016))),
    decking,
    { toward: () => [0, 1, -0.4], crease: 20 },
  );
  for (const x of [-0.58, -0.47, -0.31, -0.23, 0.23, 0.31, 0.47, 0.58])
    d.add(bar([x, floor + 0.001, 2.5], [x, 1.341, 3.1], 0.0085, 6), metalwork);
  for (const x of [-0.29, 0.29])
    d.add(new T.BoxGeometry(0.03, 0.012, 1.9), m.metal, [x, floor + 0.004, 1.5]);
  for (const side of [-1, 1])
    for (const sign of [-1, 1]) {
      const pedal = group(cabin, `Beaver-pedal-${side}-${sign}`, [
          side * 0.33 + sign * 0.09,
          1.4,
          3.02,
        ]),
        dd = detailKit(pedal, pedal.name);
      beaverPedal(dd, sign, m.metal);
      dd.finish();
      bindings.push({
        node: pedal.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        // Right rudder pushes the right pedal (-X) forward.
        scale: -sign * 0.04,
      });
    }

  // Cloth seats: two high ones for the crew, then the middle pair and the rear bench, where the
  // cabin narrows.
  for (const x of [-0.34, 0.34])
    crewSeat(d, 'light', {
      at: [x, 1.8, 2.17],
      width: 0.45,
      back: 0.6,
      headrest: false,
      floor: 1.8 - floor,
      palette: { cushion: fabric, trim: welt, metal: m.metal, strap: belt, buckle: m.metal },
    });
  for (const [x, y, zz, width] of [
    [0.34, 1.5, 1.05, 0.46],
    [-0.34, 1.5, 1.05, 0.46],
    [0.225, 1.52, 0.27, 0.4],
    [-0.225, 1.52, 0.27, 0.4],
  ])
    rowSeat(d, {
      at: [x, y, zz],
      floor: y - floor,
      width,
      back: 0.54,
      fabric,
      metal: m.metal,
      belt,
    });

  // Grey bulkheads close the fuselage just ahead of the panel and behind the rear bench.
  cockpitBulkhead(d, root, { z: 3.18, yFrom: 1.08, yTo: 2.3, material: decking });
  const aft = 0.035;
  cockpitBulkhead(d, root, {
    z: aft,
    yFrom: 1.1,
    yTo: 2.5,
    material: quilt,
    inset: 0.01,
    normal: [0, 0, 1],
  });
  // The lean-in under the flat sides.
  cockpitLiner(d, root, {
    zFrom: aft,
    zTo: 3.17,
    yFrom: 1.1,
    yTo: 1.315,
    material: metalwork,
    zSteps: 12,
    ySteps: 3,
  });
  // The flat sides: painted doors as far back as the crew's seat, quilted lining behind them.
  const lined = (i, j, drop = 0) => {
    const [x, y] = sections[i].points[j];
    return [x - Math.sign(x) * 0.012, y - drop, sections[i].z];
  };
  for (const { side, holes } of windows) {
    const upper = side > 0 ? 2 : 12,
      lower = side > 0 ? 4 : 10,
      normal = [-side, 0, 0],
      inboard = ([x, y, zz]) => [x - side * 0.012, y, zz],
      stretch = (stations) => [
        ...stations.map((i) => lined(i, upper)),
        ...stations.toReversed().map((i) => lined(i, lower)),
      ],
      [door, ...cabinWindows] = holes;
    sheet(d, stretch([1, 2, 3]), metalwork, normal, [door.map(inboard)]);
    const panel = sheet(
      d,
      stretch([3, 4, 5, 6]),
      quilt,
      normal,
      cabinWindows.map((h) => h.map(inboard)),
    );
    quilting(d, panel, stitch, { across: 1, toward: normal, pitch: 0.15, width: 0.003 });
    for (const h of holes)
      glassSurround(d, h, h === door ? metalwork : welt, {
        normal,
        inset: 0.022,
        lap: 0.003,
        width: h === door ? 0.026 : 0.018,
      });
    // The door's pressed stiffeners, its latch and the pocket by the crew's knees.
    const inside = (zz, y, out) => [side * (wall(zz, y) - 0.012 - out), y, zz];
    for (const zz of [3.02, 2.74, 2.31])
      d.add(
        place(roundedBox([0.016, 0.52, 0.036], 0.005, 1, 1), inside(zz, 1.63, 0.006)),
        metalwork,
      );
    sideTrim.add(
      place(roundedBox([0.022, 0.03, 0.78], 0.008, 1, 1), inside(2.62, 1.9, 0.009)),
      metalwork,
    );
    sideTrim.add(
      place(roundedBox([0.01, 0.055, 0.15], 0.003, 1, 1), inside(2.43, 1.845, 0.005)),
      welt,
    );
    sideTrim.add(
      place(
        roundedBox([0.012, 0.02, 0.12], 0.005, 1, 2),
        inside(2.445, 1.845, 0.024),
        [0.12, 0, 0],
      ),
      m.metal,
    );
    mapPocket(sideTrim, {
      side,
      wall,
      front: 2.71,
      back: 2.37,
      bottom: 1.42,
      top: 1.68,
      inset: 0.014,
      material: welt,
      dark: black,
    });
  }
  // Quilted headliner, with the two roof windows over the crew cut through it.
  for (let i = 2; i < 6; i++)
    for (const [a, b] of [
      [2, 1],
      [1, 0],
      [0, 13],
      [13, 12],
    ]) {
      const corners = [
          lined(i, a, 0.012),
          lined(i + 1, a, 0.012),
          lined(i + 1, b, 0.012),
          lined(i, b, 0.012),
        ],
        middle = (corners[0][0] + corners[2][0]) / 2,
        toward = [-middle, -0.6, 0],
        window = i === 2 && (a === 0 || b === 0) ? skylights[middle > 0 ? 1 : -1] : undefined;
      const panel = window
        ? sheet(d, corners, quilt, [0, -1, 0], [window.map(([x, y, zz]) => [x, y - 0.012, zz])])
        : quad(d, ...corners, quilt, toward);
      quilting(d, panel, stitch, { across: 0, toward, pitch: 0.15, width: 0.003 });
      if (window)
        glassSurround(d, window, welt, {
          normal: [0, -1, 0],
          inset: 0.022,
          lap: 0.003,
          width: 0.02,
        });
    }
  // The windscreen's two frames, lined in dark rubber: the front one is seen from behind and
  // above, the aft one from below.
  for (const [i, dy, dz] of [
    [1, -0.004, -0.016],
    [2, -0.015, -0.004],
  ])
    outline(
      d,
      [12, 13, 0, 1, 2].map((j) => {
        // Kept inside the skin and under the glass: 0.015 inboard of the sides.
        const [x, y] = sections[i].points[j];
        return [x - Math.sign(x) * 0.015, y + dy, sections[i].z + dz];
      }),
      0.012,
      m.dark,
      false,
    );
  d.finish();
  sideTrim.finish();
  finishCockpit(cabin, (mesh) => {
    if ([quilt, fabric, welt].some((x) => x.name === mesh.material.name)) return 'vinyl';
  });
  // The ignition switch is beside the clock and the parking brake's pull handle at the panel's
  // lower left corner. Stations are in the model frame, so they follow the airframe's tail-down
  // pose.
  const mount = (point) => ({ at: pose(point), rotation: [-angle, 0, 0] });
  const stations = [
    {
      action: 'engine',
      style: 'rotary',
      ...mount(at(356, 984, -0.001)),
      label: 'IGNITION',
      labelAt: [0, 0.022, -0.002],
      labelHeight: 0.0048,
    },
    {
      action: 'brake',
      style: 'tee',
      ...mount(at(182, 988, -0.001)),
      label: 'PARK BRAKE',
      labelAt: [0.0, 0.021, -0.002],
      labelHeight: 0.0048,
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
