/** PC-6/B2-H4, analog panel. Pilatus drawing 190.000.1711 and Luigi Rosa cockpit photo.
 * Original meter-scale geometry; reference pixels are never embedded in the GLB. */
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
  glassSurround,
  mapPocket,
  panelScrews,
  surface,
  toggles,
  whiskyCompass,
} from './ga-interior.mjs';
import { glassScreen } from './glass-screens.mjs';
import { breakers, rowSeat, switchPanel } from './heli-cockpit.mjs';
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
import { raisedPlate, ringAt, skinHalfWidth } from './utility-cabin.mjs';

/** One Porter rudder pedal at its pivot (the pad's middle): a tall alloy pad leaned forward whose
 * upper third is the black toe-brake plate on its own hinge, side cheeks, the brake cylinder
 * running down behind the outboard edge and the arm into the floor. `side` +1 is outboard (+X). */
function porterPedal(d, side, metal) {
  const P = partPalette(),
    lean = 0.34,
    leaned = (geometry, at = [0, 0, 0], rotation = [0, 0, 0]) =>
      place(place(geometry, at, rotation), [0, 0, 0], [lean, 0, 0]);
  d.add(leaned(roundedBox([0.078, 0.1, 0.01], 0.01, 1), [0, -0.022, 0]), metal);
  d.add(
    leaned(roundedBox([0.082, 0.05, 0.014], 0.008, 1), [0, 0.054, -0.004], [0.12, 0, 0]),
    P.tread,
  );
  d.add(leaned(bar([-0.038, 0.03, 0.006], [0.038, 0.03, 0.006], 0.0055, 12)), P.steel);
  for (const s of [-1, 1])
    d.add(leaned(roundedBox([0.006, 0.07, 0.03], 0.0025, 1), [s * 0.041, -0.03, 0.006]), metal);
  d.add(leaned(bar([side * 0.03, 0.04, 0.018], [side * 0.03, -0.11, 0.06], 0.0085, 12)), P.steel);
  d.add(leaned(bar([0, -0.06, 0.008], [0, -0.13, 0.04], 0.009, 12)), P.alloy);
}
/** A Porter control stick from its floor pivot: rubber boot, a gently cranked alloy tube and a
 * black moulded grip with finger ridges, the trim hat on top and the radio button under the
 * thumb (F-GSAC photograph shows the same family of grips). Its top stays at (0, 0.69, 0). */
function porterStick(d, metal) {
  const P = partPalette();
  d.add(
    lathe(
      [
        [0, 0],
        [0.05, 0],
        [0.047, 0.012],
        [0.036, 0.02],
        [0.034, 0.032],
        [0.025, 0.04],
        [0.024, 0.052],
        [0.016, 0.07],
        [0, 0.07],
      ],
      18,
      28,
    ),
    P.tread,
  );
  d.add(
    tube(
      [
        [0, 0.05, 0],
        [0, 0.3, 0.012],
        [0, 0.46, 0.03],
        [0, 0.535, 0.022],
      ],
      0.0125,
      14,
    ),
    metal,
  );
  const ridge = (y, r) => ({ y, points: contour(0, 0.001, r, r * 1.2, 18, 2.2) });
  d.add(
    loftUp([
      ridge(0.525, 0.015),
      ridge(0.545, 0.0175),
      ridge(0.565, 0.0168),
      ridge(0.585, 0.0178),
      ridge(0.605, 0.017),
      ridge(0.63, 0.0182),
      ridge(0.66, 0.0186),
      ridge(0.678, 0.016),
      ridge(0.69, 0.009),
    ]),
    P.grip,
  );
  d.add(
    lathe(
      [
        [0, 0],
        [0.0065, 0],
        [0.006, 0.005],
        [0.0035, 0.008],
        [0, 0.0085],
      ],
      14,
    ),
    P.black,
    [0, 0.687, 0.004],
  );
  d.add(
    new T.CylinderGeometry(0.0045, 0.0045, 0.008, 14).rotateZ(Math.PI / 2),
    P.red,
    [0.019, 0.655, -0.004],
  );
}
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

const angle = Math.atan2(98, 512),
  ppm = 1161 / 10.9;
const unpose = (p) => new T.Vector3(...p).applyAxisAngle(new T.Vector3(1, 0, 0), angle).toArray();
const pose = (p) => new T.Vector3(...p).applyAxisAngle(new T.Vector3(1, 0, 0), -angle).toArray();
const fromSide = (u, v, x = 0) => unpose([x, (671 - v) / ppm, 5.45 - (u - 412) / ppm]);
export const porterFrame = () => ({
  heli: false,
  fighter: false,
  large: false,
  radius: 0.635,
  cy: 1.3,
  ry: 0.75,
  cabinZ: pose([0.37, 1.882, 2.06])[2],
  cabinWidth: 1.16,
  // Over the raised seat, aft of the windscreen header; at the tail-down stance the level
  // sightline passes just outboard of the long cowling's crown.
  eye: pose([0.37, 1.882, 2.06]),
  panelZ: pose([0, 1.37, 2.65])[2],
  floor: 0.59,
});
export function buildPorter(s) {
  const root = new T.Group();
  root.name = s.slug;
  root.userData.cabinLining = {
    frame: '#7f8986',
    ceiling: '#7f8884',
    wall: '#7f8884',
    floor: '#565d5a',
  };
  const body = group(root, 'Porter-airframe');
  body.rotation.x = -angle;
  const white = mat('Porter-ivory', '#e3e3d6', { side: T.DoubleSide }),
    red = mat('Porter-red', '#b3392a', { side: T.DoubleSide }),
    dark = mat('Porter-trim', '#262b2c', { side: T.DoubleSide }),
    metal = mat('Porter-alloy', '#aeb4b4', { metalness: 0.75 }),
    rubber = mat('Porter-tyre', '#1b2021'),
    glass = mat('Porter-glazing', '#a8c4cd', {
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.13,
    }),
    d = detailKit(body, 'Porter-shell'),
    bindings = [];
  // Flight-datum sections: narrower engine wall, 1270mm cabin, 415mm rear frame,
  // and 140mm tail termination. Rounded corners remain deliberately faceted.
  const stations = [
    [5.34, 0.29, 0.73, 1.29],
    [5.22, 0.355, 0.69, 1.36],
    [4.51, 0.47, 0.58, 1.4],
    [3.05, 0.635, 0.59, 1.63],
    [2.61, 0.635, 0.59, 1.71],
    [2.2, 0.635, 0.59, 2.065],
    [1.76, 0.635, 0.59, 2.065],
    [-0.36, 0.635, 0.59, 2.05],
    [-1.48, 0.51, 0.81, 2.02],
    [-2.7, 0.35, 1.07, 1.99],
    [-3.96, 0.2075, 1.3, 1.951],
    [-4.81, 0.07, 1.4, 1.786],
    [-5.12, 0.035, 1.54, 1.68],
  ];
  // The PT6 cowl rings blend from the radiused box toward a superellipse (the Turbo-Porter's long
  // nose is rounded over the top and chin in the front photos); the cabin keeps its box section.
  const roundness = [0.75, 0.75, 0.55, 0.25];
  const sections = stations.map(([z, w, b, t], i) => {
      const r = Math.min(0.15, w * 0.65, (t - b) * 0.22),
        k = roundness[i] ?? 0,
        c = (t + b) / 2,
        h = (t - b) / 2,
        right = [
          [0, t],
          [w - r, t],
          [w - r * 0.293, t - r * 0.293],
          [w, t - r],
          [w, b + r],
          [w - r * 0.293, b + r * 0.293],
          [w - r, b],
          [0, b],
        ].map(([x, y], j) => {
          const a = ([0, 32, 58, 78, 102, 122, 148, 180][j] * Math.PI) / 180,
            q = Math.cos(a);
          return [
            x + (w * Math.pow(Math.sin(a), 2 / 2.6) - x) * k,
            y + (c + Math.sign(q) * h * Math.pow(Math.abs(q), 2 / 2.6) - y) * k,
          ];
        });
      return {
        z,
        points: [
          ...right,
          ...right
            .slice(1, 7)
            .reverse()
            .map(([x, y]) => [-x, y]),
        ],
      };
    }),
    p = (i, j) => [...sections[i].points[j], sections[i].z];
  loft(d, sections, white, {
    skip: (i, j) =>
      (i === 4 && [0, 1, 2, 11, 12, 13].includes(j)) || (i >= 4 && i <= 6 && [3, 10].includes(j)),
  });
  for (const j of [0, 1, 2, 11, 12, 13])
    quad(d, p(4, j), p(5, j), p(5, (j + 1) % 14), p(4, (j + 1) % 14), glass, [0, 1, 1]);
  for (const j of [0, 3, 11]) d.rod(p(4, j), p(5, j), 0.013, dark);
  for (const i of [4, 5])
    outline(
      d,
      [p(i, 11), p(i, 12), p(i, 13), p(i, 0), p(i, 1), p(i, 2), p(i, 3)],
      0.013,
      white,
      false,
    );
  const sample = (z, k) => {
    for (let i = 0; i < stations.length - 1; i++)
      if (z <= stations[i][0] && z >= stations[i + 1][0]) {
        const t = (stations[i][0] - z) / (stations[i][0] - stations[i + 1][0]);
        return stations[i][k] * (1 - t) + stations[i + 1][k] * t;
      }
    return stations.at(-1)[k];
  };
  // Skin half width at height y, so trim on the rounded cowl follows the skin.
  const skinX = (z, y) => {
    let i = sections.findIndex(
      (s, n) => n < sections.length - 1 && z <= s.z && z >= sections[n + 1].z,
    );
    if (i < 0) i = z > sections[0].z ? 0 : sections.length - 2;
    const u = (z - sections[i].z) / (sections[i + 1].z - sections[i].z),
      q = sections[i].points.map((a, j) => [
        a[0] + (sections[i + 1].points[j][0] - a[0]) * u,
        a[1] + (sections[i + 1].points[j][1] - a[1]) * u,
      ]);
    for (let j = 0; j < 7; j++)
      if ((y - q[j][1]) * (y - q[j + 1][1]) <= 0 && q[j][1] !== q[j + 1][1])
        return q[j][0] + ((q[j + 1][0] - q[j][0]) * (y - q[j][1])) / (q[j + 1][1] - q[j][1]);
    return sample(z, 1);
  };
  const sideWalls = [];
  for (const side of [-1, 1]) {
    // Windows and door seams stay on the flat cabin side; stripes and rivets follow the skin.
    const pt = (z, y, offset = 0) => [side * (skinX(z, y) + offset), y, z],
      flat = (z, y, offset = 0) => [side * (sample(z, 1) + offset), y, z],
      pix = (u, v, offset = 0) => {
        const q = fromSide(u, v);
        return flat(q[2], q[1], offset);
      };
    // Tall cockpit-door window (Turbo-Porter 3-view) and the two large D-shaped cabin-door
    // windows with rounded outer top corners (OE-EMD and PH-LLL photos), 0.55 by 0.44 m, level
    // in the flight datum and kept below the roof-shoulder radius so occupants see out through
    // them; they were small chamfered octagons.
    const dWindow = (zc, forward) => {
      const w = 0.55,
        h = 0.44,
        yc = 1.665,
        corner = (cz, cy, r, a0) =>
          [0, 1, 2, 3].map((k) => {
            const a = a0 + (k * Math.PI) / 6;
            return [cz + r * Math.cos(a), cy + r * Math.sin(a)];
          }),
        big = 0.13,
        small = 0.03,
        front = forward ? big : small,
        rear = forward ? small : big;
      // Counter-clockwise from the lower front corner in (z, y).
      return [
        ...corner(zc + w / 2 - small, yc - h / 2 + small, small, -Math.PI / 2),
        ...corner(zc + w / 2 - front, yc + h / 2 - front, front, 0),
        ...corner(zc - w / 2 + rear, yc + h / 2 - rear, rear, Math.PI / 2),
        ...corner(zc - w / 2 + small, yc - h / 2 + small, small, Math.PI),
      ].map(([z, y]) => flat(z, y));
    };
    // The cockpit-door window's upper front edge runs 45 mm inside the wall's edge along the
    // windscreen (z 2.61, y 1.56 to z 2.2, y 1.915). Its corner used to reach past that edge, so
    // the wall could not be cut to it and a triangle of skin closed half of the opening.
    const win = [
      [
        [2.436, 1.6],
        [2.425, 1.661],
        [2.183, 1.87],
        [2.1, 1.87],
        [2.052, 1.835],
        [2.02, 1.238],
        [2.074, 1.171],
        [2.304, 1.127],
        [2.37, 1.171],
      ].map(([z, y]) => flat(z, y)),
      dWindow(1.37, true),
      dWindow(0.57, false),
    ];
    const q = fromSide(1048, 497),
      rr = 0.12;
    win.push(
      Array.from({ length: 20 }, (_, i) =>
        flat(q[2] + Math.sin((i * Math.PI) / 10) * rr, q[1] + Math.cos((i * Math.PI) / 10) * rr),
      ),
    );
    const wall = [
      ...[4, 5, 6, 7].map((i) => p(i, side > 0 ? 3 : 11)),
      ...[7, 6, 5, 4].map((i) => p(i, side > 0 ? 4 : 10)),
    ];
    sheet(d, wall, white, [side, 0, 0], win);
    // The cabin lines this side inside (porterCockpit), with the same window openings.
    sideWalls.push({ side, wall, holes: win });
    for (const h of win) {
      sheet(d, h, glass, [side, 0, 0]);
      outline(d, h, 0.0045, dark);
    }
    for (const a of [
      [
        [753, 453],
        [813, 426],
        [832, 446],
        [814, 548],
        [752, 530],
      ],
      [
        [847, 446],
        [1009, 467],
        [1015, 501],
        [1000, 582],
        [835, 553],
      ],
    ])
      outline(
        d,
        a.map((q) => pix(...q, 0.004)),
        0.0025,
        dark,
      );
    // The upper door rail climbs past the flat side on to the roof's corner radius, so it turns
    // inboard with the skin there (straight at the flat side's width, its aft end stood 5 cm
    // off the corner).
    const railAft = pix(1060, 468),
      railFront = pix(836, 445, 0.018),
      railBend = sample(railAft[2], 3) - 0.15,
      railTurn =
        railFront[2] +
        ((railAft[2] - railFront[2]) * (railBend - railFront[1])) / (railAft[1] - railFront[1]);
    outline(
      d,
      [railFront, flat(railTurn, railBend, 0.018), pt(railAft[2], railAft[1], 0.018)],
      0.012,
      metal,
      false,
    );
    d.rod(pix(840, 556, 0.016), pix(1001, 585, 0.016), 0.012, metal);
    d.rod(pix(806, 508, 0.019), pix(816, 511, 0.019), 0.011, metal);
    // Lower red band in four strips that follow the rounded cowl; on the cabin it sits on the
    // flat side just above the lower corner radius.
    for (let i = 2; i < stations.length - 1; i++)
      for (let k = 0; k < 4; k++) {
        const a = stations[i],
          b = stations[i + 1],
          lo = 0.15 + k * 0.055,
          hi = lo + 0.055;
        quad(
          d,
          pt(a[0], a[2] + lo, 0.005),
          pt(b[0], b[2] + lo, 0.005),
          pt(b[0], b[2] + hi, 0.005),
          pt(a[0], a[2] + hi, 0.005),
          red,
          [side, 0, 0],
        );
      }
    for (const z of [4.48, 3.8, 3.05, 1.5, 0.65, -0.36, -1.48, -2.7, -3.96]) {
      const b = sample(z, 2),
        t = sample(z, 3);
      d.rod(pt(z, b + 0.08, 0.004), pt(z, t - 0.17, 0.004), 0.0013, metal);
      for (let y = b + 0.14; y < t - 0.18; y += 0.08)
        d.add(new T.SphereGeometry(0.0028, 4, 2), metal, pt(z + 0.017, y, 0.005));
    }
    for (let z = 4.5; z > -4.8; z -= 0.16) {
      const b = sample(z, 2);
      d.add(new T.SphereGeometry(0.0028, 4, 2), metal, pt(z, b + 0.065, 0.005));
    }
    // Boarding steps: each leg runs up its own line to the skin of the lower corner and ends
    // on it, the tube's axis at the skin (the legs stopped 5 cm short, 4 cm clear of the corner).
    // No deeper: the cabin's corner lining lies 17 mm inside the skin here.
    const stepTop = (z) => [side * skinX(z, 0.658), 0.658, z];
    for (const z of [2.1, 0.83]) {
      d.rod(stepTop(z), [side * 0.85, 0.33, z], 0.022, metal);
      d.rod([side * 0.85, 0.33, z], [side * 0.85, 0.33, z - 0.4], 0.02, metal);
      d.rod([side * 0.85, 0.33, z - 0.4], stepTop(z - 0.4), 0.022, metal);
    }
    // Registrations, serials and titles are livery markings (scripts/liveries/aircraft/pc-6.mjs).
  }
  // PT6 cowling intake and exhaust outlets, three-blade Hartzell silhouette.
  const ep = fromSide(450, 458),
    engine = group(body, 'engine-1', ep),
    nd = detailKit(engine, 'Porter-nose');
  // Pointed conical spinner with slightly convex flanks (3-view and photos), not an egg.
  nd.add(
    new T.LatheGeometry(
      [0, 0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map(
        (t, i) => new T.Vector2(i ? 0.205 * Math.pow(1 - t, 0.62) : 0, 0.68 * t - 0.34),
      ),
      24,
    ).rotateX(Math.PI / 2),
    metal,
    [0, 0, 0.18],
  );
  // PT6 inlet under the spinner: a rounded mouth with a thick white lip around a dark duct set
  // 6 cm back, rather than a flat dark plate on the cowl face (N365BT/OE-EMD photos).
  const intake = Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12,
        c = Math.cos(a),
        s = Math.sin(a);
      return [
        0.17 * Math.sign(c) * Math.pow(Math.abs(c), 0.6),
        -0.33 + 0.14 * Math.sign(s) * Math.pow(Math.abs(s), 0.6),
        -0.03,
      ];
    }),
    duct = intake.map(([x, y, z]) => [x * 0.85, -0.33 + (y + 0.33) * 0.8, z - 0.06]);
  sheet(nd, duct, dark, [0, 0, 1]);
  for (let i = 0; i < intake.length; i++) {
    const n = (i + 1) % intake.length;
    quad(nd, intake[i], intake[n], duct[n], duct[i], dark, [
      -intake[i][0],
      -intake[i][1] - 0.33,
      0,
    ]);
  }
  outline(nd, intake, 0.022, white);
  for (const side of [-1, 1]) {
    const ex = group(engine, `Porter-exhaust-${side}`, [side * 0.32, 0.05, -0.36]);
    ex.rotation.y = side * 0.9;
    const ed = detailKit(ex, ex.name),
      ss = [
        [0.16, 0.078, 0.06],
        [0.02, 0.13, 0.1],
        [-0.25, 0.15, 0.17],
      ].map(([z, w, h]) => ({
        z,
        points: Array.from({ length: 20 }, (_, i) => [
          Math.sin((i * Math.PI) / 10) * w,
          Math.cos((i * Math.PI) / 10) * h,
        ]),
      }));
    loft(ed, ss, metal, { caps: false });
    ed.add(new T.CircleGeometry(0.073, 20), dark, [0, 0, 0.13]);
    ed.finish();
  }
  nd.finish();
  const prop = group(engine, 'Porter-propeller'),
    pd = detailKit(prop, prop.name);
  for (let i = 0; i < 3; i++) {
    const bg = group(prop, `Porter-blade-${i}`);
    bg.rotation.z = (i * Math.PI * 2) / 3;
    const bd = detailKit(bg, bg.name),
      a = [
        // 2.56 m (101 in) three-blade Hartzell disc.
        [0.14, -0.06, 0],
        [0.48, -0.085, 0.02],
        [1.1, -0.06, 0.01],
        [1.28, -0.025, 0],
        [1.28, 0.025, 0],
        [1.07, 0.07, -0.015],
        [0.48, 0.09, -0.025],
        [0.14, 0.06, 0],
      ];
    sheet(bd, a, dark, [0, 0, 1]);
    sheet(
      bd,
      a.map((p) => [p[0], p[1], p[2] - 0.018]),
      dark,
      [0, 0, -1],
    );
    bd.box([0.065, 0.07, 0.022], [1.235, 0, 0], white);
    bd.finish();
  }
  pd.finish();
  // The wing's centre section and its fixed trailing edge lie on the cabin roof between the
  // root ribs and the flaps' end ribs: closed panels with the wing's and the flap's upper
  // profile [z, top], their undersides 2 mm over the crown so nothing enters the cabin. The
  // wing used to stop at each root rib, 4 to 13 cm over the roof's corner radius, and the flaps
  // 7 cm out from it, so the sky showed between wing and cabin from the side.
  for (const [half, profile] of [
    [
      0.62,
      [
        [2.12, 2.08],
        [1.75, 2.225],
        [1.01, 2.1554],
        [0.64, 2.08],
      ],
    ],
    [
      0.64,
      [
        [0.64, 2.08],
        [0.515, 2.106],
        [0.265, 2.0935],
        [0.14, 2.08],
      ],
    ],
  ])
    loft(
      d,
      profile.map(([z, top]) => {
        const roof = sample(z, 3) + 0.002;
        return {
          z,
          points: [
            [-half, top],
            [half, top],
            [half, roof],
            [-half, roof],
          ],
        };
      }),
      white,
    );
  // 1.98m constant chord; four independent flap leaves and outer ailerons.
  for (const side of [-1, 1]) {
    wing(
      d,
      [
        [side * 0.62, 2.08, 2.12, 0.64, 0.145],
        [side * 7.62, 2.08, 2.12, 0.64, 0.145],
        [side * 7.85, 2.08, 2.02, 0.64, 0.09],
        [side * 7.935, 2.08, 1.78, 0.64, 0.035],
      ],
      white,
    );
    for (const [kind, a, b] of [
      ['flap-inner', 0.65, 2.35],
      ['flap-outer', 2.37, 4.06],
      ['aileron', 4.09, 7.5],
    ]) {
      const g = group(body, `Porter-${kind}-${side}`, [side * a, 2.08, 0.64]),
        dd = detailKit(g, g.name);
      wing(
        dd,
        [
          [0, 0, 0, -0.5, 0.026],
          [side * (b - a), 0, 0, -0.5, 0.026],
        ],
        red,
      );
      for (let x = a + 0.1; x < b; x += 0.16)
        dd.rod([side * (x - a), 0.018, -0.04], [side * (x - a), 0.006, -0.46], 0.0018, metal);
      dd.finish();
      bindings.push({
        node: g.name,
        source: kind.startsWith('flap') ? 'flapPosition' : 'rollInput',
        property: 'rotation',
        axis: 'x',
        scale: kind.startsWith('flap') ? -0.6632 : -side * 0.3,
      });
      for (const x of [a + 0.15, b - 0.15]) {
        d.rod([side * x, 2.02, 0.89], [side * x, 1.92, 0.63], 0.012, metal);
        d.rod([side * x, 1.92, 0.63], [side * x, 2.06, 0.47], 0.01, metal);
      }
    }
    for (let x = 0.8; x < 7.6; x += 0.45)
      for (let u = 0.15; u < 0.85; u += 0.12) {
        const h = 0.145 * (u < 0.25 ? u / 0.25 : 1 - (u - 0.25) * 0.96);
        d.add(new T.SphereGeometry(0.0028, 4, 2), metal, [
          side * x,
          2.08 + h + 0.003,
          2.12 - u * 1.48,
        ]);
      }
    const a = new T.Vector3(side * 0.62, 0.64, 1.1),
      b = new T.Vector3(side * 3.55, 2.02, 1.5);
    // Streamlined lift strut (elliptical section, chord fore and aft), not a square box.
    fairedLeg(d, a.toArray(), b.toArray(), 0.029, 0.085, 1, metal);
    d.rod([side * 2.1, 1.4, 1.32], [side * 2.1, 2.05, 1.32], 0.014, metal);
    // Leading-edge landing light recesses and fixed nav lamps.
    d.add(new T.CircleGeometry(0.07, 16), dark, [side * 6.78, 2.07, 2.126]);
    d.add(new T.CircleGeometry(0.05, 16), metal, [side * 6.78, 2.07, 2.128]);
    ellipsoid(d, [side * 7.89, 2.08, 1.65], [0.035, 0.04, 0.065], side > 0 ? d.red : d.green, 8);
    // The stabilizer is one piece across the tail cone (each half used to start 0.1 m out,
    // which left a trough of daylight between the two where the cone narrows under them).
    wing(
      d,
      [
        [0, 1.85, -4.03, -4.87, 0.086],
        [side * 2.4, 1.85, -4.03, -4.87, 0.086],
        [side * 2.56, 1.85, -4.03, -4.4, 0.055],
      ],
      white,
    );
    const eg = group(body, `Porter-elevator-${side}`, [side * 0.1, 1.85, -4.87]),
      ed = detailKit(eg, eg.name);
    wing(
      ed,
      [
        [0, 0, 0, -0.395, 0.025],
        [side * 2.29, 0, 0, -0.395, 0.025],
      ],
      red,
    );
    for (let x = 0.12; x < 2.3; x += 0.14)
      ed.rod([side * x, 0.017, -0.025], [side * x, 0.005, -0.36], 0.002, metal);
    ed.finish();
    bindings.push({
      node: eg.name,
      source: 'pitchInput',
      property: 'rotation',
      axis: 'x',
      scale: 0.45,
    });
  }
  // Fin and rudder are tapered sections (12 % of the combined chord, at most 0.12 m thick over
  // the dorsal fillet), not constant-thickness slabs.
  const fin = [
      fromSide(1177, 487),
      fromSide(1403, 466),
      fromSide(1424, 346),
      fromSide(1493, 357),
      fromSide(1458, 548),
    ].map((q) => [q[2], q[1]]),
    rp = fromSide(1458, 548),
    rudderOutline = [
      [0, 0],
      [0, 1.82],
      [-0.43, 1.82],
      [-0.43, 0.02],
    ],
    span = (outline, y) => {
      const [front, back] = chordAt(outline, y);
      return front - back;
    },
    finHalf = (y) =>
      Math.min(0.06, Math.max(0.012, 0.06 * (span(fin, y) + span(rudderOutline, y - rp[1])))),
    rudderRib = (y) => {
      const h = finHalf(y + rp[1]);
      return [y, ...chordAt(rudderOutline, y), h * 0.5, h * 0.55, 0.003];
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
    white,
  );
  const rg = group(body, 'Porter-rudder', rp),
    rd = detailKit(rg, rg.name);
  foil(
    rd,
    outlineRibs(rudderOutline).map(([y]) => rudderRib(y)),
    red,
  );
  for (let y = 0.13; y < 1.8; y += 0.13) {
    const rib = rudderRib(y);
    outline(
      rd,
      [-0.03, -0.13, -0.32, -0.39].map((z) => [foilX(rib, z) + 0.002, y, z]),
      0.002,
      metal,
      false,
    );
  }
  rd.finish();
  bindings.push({
    node: rg.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.52,
  });
  // Ground-contact gear uses independent 3m track, not the narrower front illustration.
  for (const side of [-1, 1]) {
    const center = fromSide(730, 635, side * 1.5),
      gd = detailKit(group(body, `Porter-main-gear-${side}`), 'Porter-gear');
    // Struts end on fittings outside the skin: the oleo's top used to stand inside the cockpit
    // beside the panel, and the lower ends broke through the cabin floor edges.
    for (const a of [
      [side * 0.64, 0.6, 2.5],
      [side * 0.64, 0.6, 1.15],
    ])
      gd.rod(a, center, 0.043, metal);
    gd.rod([side * 0.7, 1.4, 2.5], center, 0.06, metal);
    gd.box([0.05, 0.14, 0.16], [side * 0.66, 1.4, 2.5], metal);
    const q = new T.Vector3(...center).lerp(new T.Vector3(side * 0.7, 1.4, 2.5), 0.28);
    gd.rod(center, q.toArray(), 0.045, dark);
    wheel(gd, center, 0.335, 0.24, rubber, metal);
    for (const sign of [-1, 1])
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        gd.add(new T.SphereGeometry(0.014, 8, 4), dark, [
          center[0] + sign * 0.083,
          center[1] + Math.sin(a) * 0.13,
          center[2] + Math.cos(a) * 0.13,
        ]);
      }
    gd.finish();
  }
  const tail = fromSide(1559, 653),
    tg = group(body, 'Porter-tailwheel'),
    td = detailKit(tg, tg.name);
  td.rod([0, 1.46, -4.85], [0, tail[1] + 0.22, tail[2] + 0.12], 0.03, metal);
  // Fork crown: a cross tube joins the strut's foot to both fork legs (the legs hung beside the
  // strut, 3 cm clear of it, and carried the wheel on nothing).
  td.rod(
    [-0.085, tail[1] + 0.2, tail[2] + 0.12],
    [0.085, tail[1] + 0.2, tail[2] + 0.12],
    0.028,
    metal,
  );
  for (const side of [-1, 1])
    td.rod(
      [side * 0.06, tail[1] + 0.18, tail[2] + 0.12],
      [side * 0.06, tail[1], tail[2]],
      0.025,
      metal,
    );
  wheel(td, tail, 0.165, 0.12, rubber, metal);
  td.finish();
  // Wire mast and blade antenna rooted in the crown skin (their bases stood 5 cm over the roof),
  // and no deeper: the headliner lies 12 mm under the skin.
  d.rod([0, sample(1.6, 3) - 0.004, 1.6], [0, 2.48, 1.62], 0.01, dark);
  d.rod([0, sample(-0.25, 3) - 0.002, -0.25], [0, 2.38, -0.4], 0.012, dark);
  d.rod([0, 2.48, 1.62], [0, 3.86, -4.3], 0.0018, dark);
  d.finish();
  const { stations: controlStations, ...interior } = porterCockpit(
    body,
    { white, red, dark, metal },
    sections,
    sideWalls,
  );
  cleanGeometry(root);
  return {
    root,
    frame: { ...porterFrame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: pose([0, 1.2, 4.8]) }],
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
function porterCockpit(root, m, sections, sideWalls) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'Porter-cockpit'),
    sideTrim = detailKit(cabin, 'cockpit-side-trim'),
    ins = instrumentGeometry(cabin, 'Porter', { style: 'modern' }),
    { bindings, derived, ink, black } = ins,
    // From the photograph of F-GSAC: grey panel and tube frame, blue upholstery, bare structure
    // in the dark under the panel.
    face = mat('Porter-panel', '#838e89'),
    frameTube = mat('Porter-frame-tube', '#7f8986', { roughness: 0.65 }),
    liner = mat('Porter-liner', '#7f8884', { roughness: 0.85 }),
    decking = mat('Porter-floor', '#565d5a', { roughness: 0.85 }),
    cavity = mat('Porter-footwell', '#30363a', { roughness: 0.95 }),
    blue = mat('Porter-upholstery', '#284f6e', { roughness: 0.9 }),
    belt = mat('Porter-belts', '#2a2e30', { roughness: 0.95 });
  const k = 0.0011,
    x = (u) => (800 - u) * k,
    y = (v) => 1.65 + (250 - v) * k,
    z = 2.65,
    at = (u, v, dz = 0) => [x(u), y(v), z + dz],
    wall = (zz, yy) => skinHalfWidth(sections, zz, yy);
  const fit = ([xx, yy, zz], margin = 0.03) => {
    const limit = wall(zz, yy) - margin;
    return [Math.abs(xx) > limit ? Math.sign(xx) * limit : xx, yy, zz];
  };
  // The panel fills the frame under the windscreen: its top is as flat as the cowl there.
  const side = [
      [0.6, 1.212],
      [0.6, 1.545],
      [0.566, 1.614],
      [0.47, 1.652],
    ],
    edge = [...side, ...side.toReversed().map(([xx, yy]) => [-xx, yy])];
  sheet(
    d,
    edge.map(([xx, yy]) => [xx, yy, z]),
    face,
    [0, 0, -1],
  );
  // Its foot turns under, and behind the frame it runs on forward below the cowl skin.
  quad(
    d,
    [0.6, 1.212, z],
    [-0.6, 1.212, z],
    [-0.6, 1.206, z + 0.03],
    [0.6, 1.206, z + 0.03],
    face,
    [0, -1, 0],
  );
  quad(
    d,
    fit([-0.6, 1.65, z]),
    fit([0.6, 1.65, z]),
    fit([0.58, 1.635, 2.85]),
    fit([-0.58, 1.635, 2.85]),
    face,
    [0, 1, 0],
  );
  // The pilot's instruments stand on a plate of their own.
  const flight = raisedPlate(
    d,
    [
      [x(270), y(604), 0.02],
      [x(270), y(372), 0.045],
      [x(352), y(292), 0.065],
      [x(520), y(264), 0.05],
      [x(794), y(264), 0.02],
      [x(794), y(604), 0.02],
    ],
    z,
    { out: 0.007, material: face, joint: m.dark },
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
  Object.assign(derived, {
    knots: { op: 'multiply', args: ['trueAirspeed', 3600 / 1852] },
    feet: { op: 'divide', args: ['altitude', 0.3048] },
    verticalFpm: { op: 'multiply', args: ['verticalSpeed', 60 / 0.3048] },
    northYaw: { op: 'subtract', args: [Math.PI, 'yaw'] },
    trueHeading: { op: 'modulo', args: ['northYaw', 2 * Math.PI] },
    // The B2-H4's propeller is governed to 2000 rpm.
    propRpm: { op: 'multiply', args: ['engine1', 2000] },
    // Positive turning right, so the needle leans into the turn (yawRate is positive left).
    rightYawRate: { op: 'multiply', args: ['yawRate', -1] },
  });
  const on = (front, u, v) => [x(u), y(v), front - 0.004],
    green = '#3d9552',
    amber = '#d0a13a',
    redLine = '#d74437';
  // Two rows of three flight instruments, with the small ones and the second navigation
  // indicator outboard of them, the turn indicator and a clock below.
  ins.dial(
    'speed',
    on(flight, 488, 358),
    0.046,
    'knots',
    [
      [0, 0],
      [40, 0.65],
      [60, 1.2],
      [80, 1.8],
      [100, 2.4],
      [120, 3.0],
      [140, 3.7],
      [160, 4.4],
      [200, 5.7],
    ],
    [40, 60, 80, 100, 120, 140, 160, 200],
    'TAS KT',
    { minorStep: 10, responseSeconds: 0.2, bands: [[58, 119, green]], marks: [[151, redLine]] },
  );
  ins.attitude('attitude', on(flight, 605, 364), 0.046);
  ins.altimeter('altimeter', on(flight, 717, 364), 0.046, 'feet');
  ins.navigation('nav-1', on(flight, 482, 474), 0.045);
  ins.directional('heading', on(flight, 598, 480), 0.046, 'trueHeading');
  ins.dial(
    'vsi',
    on(flight, 712, 480),
    0.045,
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
  ins.attitude('standby-attitude', on(flight, 345, 431), 0.032);
  ins.navigation('nav-2', on(flight, 345, 518), 0.034);
  ins.turnAndSlip('turn', on(flight, 598, 575), 0.032, {
    turn: 'rightYawRate',
    slip: 'sideslip',
    coordinator: false,
  });
  ins.clock('clock', on(flight, 712, 575), 0.03);
  ins.dial(
    'flaps',
    on(flight, 410, 424),
    0.019,
    'flapPosition',
    [
      [0, -1.6],
      [1, 1.6],
    ],
    [0, 0.5, 1],
    'FLAPS',
    { tickLabels: { 0: '0', 0.5: '28', 1: '38' } },
  );
  // Three little trim pointers in one long case, under the stall warning light.
  const trim = [x(386), y(352), flight];
  d.add(place(roundedBox([0.094, 0.042, 0.012], 0.006, 1, 2), trim), black);
  for (const [i, turn] of [0.7, 0.1, 0.6].entries())
    d.add(
      place(
        new T.BoxGeometry(0.0018, 0.021, 0.0006),
        [trim[0] + 0.029 - i * 0.029, trim[1] - 0.001, trim[2] - 0.0064],
        [0, 0, turn],
      ),
      ink,
    );
  d.text('TRIM', [trim[0], trim[1] + 0.0145, trim[2] - 0.0066], 0.0046, Math.PI, ink);
  switchPanel(cabin, 'Porter-stall-light', {
    at: on(flight, 412, 316),
    size: [0.062, 0.018],
    rows: [['A !STALL', 'B']],
    screws: false,
    detail: 0.5,
  });
  // Engine instruments in two columns: torque and turbine temperature, propeller and gas
  // generator, fuel flow and oil. The first five read normally for a running engine.
  const small = 0.0355,
    sweep = (low, high) => [
      [low, -2.2],
      [high, 2.2],
    ],
    running = (idle, cruise, full, still = 0) => [
      [0, still],
      [0.25, idle],
      [0.85, cruise],
      [1, full],
    ],
    gauge = (name, u, v, range, ticks, caption, reads, more = {}) =>
      ins.dial(name, on(z, u, v), small, 'engine1', sweep(...range), ticks, caption, {
        reads,
        ...more,
      });
  gauge('torque', 866, 330, [0, 50], [0, 10, 20, 30, 40, 50], 'TORQUE PSI', running(8, 32, 41), {
    minorStep: 5,
    bands: [[0, 42, green]],
    marks: [[42.5, redLine]],
  });
  gauge('itt', 946, 330, [0, 10], [0, 2, 4, 6, 8, 10], 'ITT CX100', running(5.2, 6.2, 7, 0.2), {
    minorStep: 1,
    bands: [[4, 7.4, green]],
    marks: [[7.5, redLine]],
  });
  ins.dial(
    'rpm',
    on(z, 866, 412),
    small,
    'propRpm',
    sweep(0, 2600),
    [0, 500, 1000, 1500, 2000, 2500],
    'PROP X100',
    {
      minorStep: 100,
      responseSeconds: 0.25,
      tickLabels: Object.fromEntries([0, 5, 10, 15, 20, 25].map((n) => [n * 100, String(n)])),
      bands: [[500, 1500, redLine]],
      marks: [[2000, redLine]],
    },
  );
  gauge(
    'gas-generator',
    946,
    412,
    [0, 110],
    [0, 20, 40, 60, 80, 100],
    'NG %',
    running(52, 92, 98),
    {
      minorStep: 10,
      bands: [[52, 101, green]],
      marks: [[101.5, redLine]],
    },
  );
  gauge(
    'fuel-flow',
    866,
    494,
    [0, 60],
    [0, 10, 20, 30, 40, 50, 60],
    'FUEL GPH',
    running(12, 41, 47),
    {
      minorStep: 5,
    },
  );
  ins.twin(
    'oil',
    on(z, 946, 494),
    small,
    [
      { label: 'pressure', source: 'engine1', reads: running(50, 90, 92) },
      { label: 'temperature', source: 'engine1', reads: running(58, 70, 74, 15) },
    ],
    sweep(0, 120),
    [0, 20, 40, 60, 80, 100, 120],
    'OIL PSI C',
    {
      minorStep: 10,
      bands: [
        [80, 100, green],
        [40, 80, amber],
      ],
    },
  );
  switchPanel(cabin, 'Porter-cautions', {
    at: at(906, 574, -0.003),
    size: [0.15, 0.062],
    rows: [
      ['A !FIRE', 'A !OIL P', 'A !CHIP', 'A GEN'],
      ['A FUEL P', 'A FUEL LOW', 'A FILTER', 'A INVERT'],
      ['A !BETA', 'A PITOT', 'A DOOR', 'A *IGN'],
    ],
    screws: false,
    detail: 0.55,
  });
  // The radio rack, breakers in the corner beyond it.
  const rack = [x(1118), y(294), z - 0.004];
  avionicsStack(cabin, 'Porter-radio', ['audio', 'navcom', 'navcom', 'adf', 'transponder'], {
    at: rack,
  });
  switchPanel(cabin, 'Porter-breakers', {
    at: [-0.524, 1.44, z - 0.003],
    size: [0.112, 0.2],
    colour: '#6d7773',
    rows: breakers(['FLAP', 'TRIM', 'LTS', 'RADIO', 'IGN', 'FUEL'], 4),
    detail: 0.45,
  });
  d.add(
    place(roundedBox([0.034, 0.012, 0.004], 0.001, 1, 1), [x(640), y(293), flight - 0.002]),
    black,
  );
  d.text('PC-6', [x(640), y(293), flight - 0.0045], 0.0072, Math.PI, ink);
  // Bat-handle switches along the foot; the parking brake, starter and flap switch between them
  // are control stations (end of this function).
  const row = 632;
  for (const [u, name] of [
    [340, 'BAT'],
    [385, 'GEN'],
    [520, 'IGN'],
    [565, 'FUEL P'],
    [610, 'LTS'],
    [655, 'NAV'],
    [700, 'STROBE'],
    [985, 'TAXI'],
    [1030, 'LDG'],
    [1075, 'PITOT'],
    [1120, 'HEAT'],
    [1165, 'AVION'],
    [1210, 'INST'],
  ]) {
    toggles(d, [[x(u), y(row)]], z, { metal: m.metal, length: 0.018 });
    d.text(name, at(u, row - 17, -0.001), 0.0046, Math.PI, m.dark);
  }
  panelScrews(
    d,
    [
      [290, 588],
      [290, 470],
      [540, 278],
      [660, 278],
      [780, 278],
      [780, 420],
      [780, 588],
      [540, 588],
      [660, 588],
    ].map(([u, v]) => [x(u), y(v)]),
    flight,
    m.metal,
  );
  panelScrews(
    d,
    [
      [822, 290],
      [906, 290],
      [1010, 290],
      [822, 452],
      [906, 452],
      [1010, 452],
      [1010, 590],
      [1290, 590],
    ].map(([u, v]) => [x(u), y(v)]),
    z,
    m.metal,
  );
  // A portable map on an arm from the panel's foot.
  const gps = [x(420), 1.235, 2.545];
  glassScreen(cabin, 'Porter-gps', {
    at: gps,
    rotation: [0.62, 0.1, 0],
    centre: [-0.0175, 0],
    size: [0.081, 0.061],
    page: 'nd',
    style: 'garmin',
    bezel: {
      around: { left: 0.012, right: 0.047, top: 0.011, bottom: 0.011 },
      depth: 0.03,
      colour: '#25292b',
      keyColour: '#4a5155',
      buttons: [0.02, 0.006, -0.008, -0.022].flatMap((yy) => [
        [0.056, yy, 0.0095, 0.0065],
        [0.0715, yy, 0.0095, 0.0065],
      ]),
      knobs: [],
    },
  });
  d.add(bar([gps[0], gps[1], gps[2] + 0.015], [gps[0], 1.225, z], 0.01, 7), black);

  // Engine controls hang from the middle of the panel in a slim case with sloping top, three
  // levers out of placarded slots: power under a black cylinder grip, the propeller's paddle and
  // the red fuel condition knob. Their heads are level with the lower instruments, and the
  // power lever's short throw keeps its grip clear of the panel at full power.
  const P = partPalette(),
    q = group(cabin, 'Porter-quadrant', [0, 0.86, 2.3]),
    qd = detailKit(q, q.name);
  {
    const shape = new T.Shape(
      [
        [-0.12, 0.045],
        [0.05, -0.02],
        [0.35, 0.02],
        [0.35, 0.35],
        [0.3, 0.352],
        [-0.12, 0.13],
      ].map(([zz, yy]) => new T.Vector2(zz, yy)),
    );
    const g = new T.ExtrudeGeometry(shape, {
      depth: 0.21,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 1,
      steps: 1,
    });
    g.deleteAttribute('uv');
    // Shape x becomes model z; the extrusion runs along -x, re-centred.
    qd.add(g.rotateY(-Math.PI / 2).translate(0.105, 0, 0), face);
  }
  // Slots along the sloping top (it climbs 0.222 m over 0.42 m toward the panel), the lever
  // names on the aft face.
  const slope = Math.atan2(0.222, 0.42),
    normal = [-Math.sin(slope), Math.cos(slope)],
    onTop = (zz, out) => {
      const yy = 0.13 + (zz + 0.12) * Math.tan(slope);
      return [zz + normal[0] * out, yy + normal[1] * out];
    };
  for (const [xx, label] of [
    [0.07, 'POWER'],
    [0, 'PROP'],
    [-0.07, 'COND'],
  ]) {
    const [pz, py] = onTop(0.19, 0.005);
    qd.add(
      place(new T.BoxGeometry(0.016, 0.2, 0.003), [xx, py, pz], [Math.PI / 2 - slope, 0, 0]),
      black,
    );
    qd.text(label, [xx, 0.092, -0.1252], 0.0075, Math.PI, m.dark);
  }
  for (const [i, xx, h, source] of [
    [0, 0.07, 0.5, 'power'],
    [1, 0, 0.42, null],
    [2, -0.07, 0.36, null],
  ]) {
    const lever = group(q, `Porter-power-${i}`, [xx, 0.07, 0.2]),
      ld = detailKit(lever, lever.name);
    ld.add(place(roundedBox([0.01, h, 0.017], 0.0025, 1, 1), [0, h / 2, 0]), m.metal);
    if (i === 0) {
      ld.add(
        place(
          lathe(
            [
              [0, -0.062],
              [0.014, -0.062],
              [0.0185, -0.056],
              [0.0185, 0.056],
              [0.014, 0.062],
              [0, 0.062],
            ],
            14,
          ),
          [0, h + 0.012, -0.004],
          [0, 0, Math.PI / 2],
        ),
        P.black,
      );
      ld.add(
        place(
          new T.CylinderGeometry(0.0192, 0.0192, 0.006, 14),
          [0, h + 0.012, -0.004],
          [0, 0, Math.PI / 2],
        ),
        m.metal,
      );
    } else if (i === 1)
      ld.add(
        place(roundedBox([0.04, 0.03, 0.013], 0.004, 1, 2), [0, h + 0.008, -0.006], [-0.35, 0, 0]),
        P.black,
      );
    else
      ld.add(
        place(
          lathe(
            [
              [0.005, 0],
              [0.014, 0.003],
              [0.0175, 0.012],
              [0.0145, 0.022],
              [0, 0.026],
            ],
            12,
          ),
          [0, h - 0.004, 0],
        ),
        P.red,
      );
    ld.finish();
    if (source)
      bindings.push({ node: lever.name, source, property: 'rotation', axis: 'x', scale: 0.3 });
  }
  // The wooden T-handled crank under the case, and the strut from the case to the floor.
  qd.add(bar([0, 0.03, -0.09], [0, -0.055, -0.175], 0.014, 9), m.metal);
  qd.add(
    place(roundedBox([0.112, 0.022, 0.022], 0.007, 1, 1), [0, -0.062, -0.182], [0.8, 0, 0.6]),
    mat('Porter-crank', '#7a4a33', { roughness: 0.7 }),
  );
  qd.finish();
  for (const s of [-1, 1])
    d.add(bar([s * 0.07, 0.87, 2.54], [s * 0.07, 0.655, 2.62], 0.014, 7), frameTube);
  // The padded blue roll that runs from wall to wall under the panel.
  d.add(place(roundedBox([1.21, 0.072, 0.05], 0.02, 2, 1), [0, 1.178, 2.455]), blue);
  for (const s of [-1, 1])
    d.add(bar([s * 0.5, 1.18, 2.46], [s * 0.5, 1.215, z + 0.01], 0.012, 6), frameTube);

  // Dual floor-mounted sticks and rudder pedals.
  for (const s of [-1, 1]) {
    const pitch = group(cabin, `Porter-stick-pitch-${s}`, [s * 0.35, 0.67, 2.3]),
      roll = group(pitch, `Porter-stick-roll-${s}`),
      sd = detailKit(roll, roll.name);
    porterStick(sd, m.metal);
    sd.finish();
    bindings.push(
      { node: pitch.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.2 },
      { node: roll.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.23 },
    );
    for (const sign of [-1, 1]) {
      // Raised 4.5 cm so the pad's heel clears the floor.
      const pedal = group(cabin, `Porter-pedal-${s}-${sign}`, [s * 0.3 + sign * 0.1, 0.765, 2.74]),
        dd = detailKit(pedal, pedal.name);
      porterPedal(dd, sign, partPalette().steel);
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
  }

  // Bare metal floor with its seat rails, on up over the rising belly to the aft bulkhead.
  const floor = 0.66,
    aft = -1.12;
  fittedFloor(d, sections, decking, { y: floor, front: 2.95, back: -0.66, width: 1.2 });
  surface(
    d,
    [
      [floor, -0.655],
      [0.815, aft],
    ].map(([yy, zz]) => [-0.5, 0.5].map((xx) => fit([xx, yy, zz], 0.02))),
    decking,
    { toward: () => [0, 1, 0] },
  );
  for (const xx of [-0.5, -0.2, 0.2, 0.5])
    d.add(new T.BoxGeometry(0.022, 0.012, 2.6), m.metal, [xx, floor + 0.004, 0.75]);

  // High blue seats for the crew, three rows of lighter ones behind them.
  for (const xx of [-0.35, 0.35])
    crewSeat(d, 'light', {
      at: [xx, 1.1, 1.83],
      width: 0.45,
      depth: 0.37,
      back: 0.64,
      headrest: false,
      floor: 1.1 - floor,
      palette: { cushion: blue, trim: blue, metal: m.metal, strap: belt, buckle: m.metal },
    });
  for (const [xx, zz, yy] of [
    [0.3, 0.72, 0.98],
    [0.3, -0.12, 0.98],
    [0.27, -0.9, 1.06],
  ])
    for (const s of [-1, 1])
      rowSeat(d, {
        at: [s * xx, yy, zz],
        floor: yy - (zz < -0.5 ? 0.735 : floor),
        width: 0.42,
        back: 0.52,
        fabric: blue,
        metal: m.metal,
        belt,
      });

  // Windscreen: the grey tube along its foot and up its posts, a slimmer one round its head.
  // Each sits on the face the crew sees, inside the skin and under the glass.
  const inset = (i, j, by, drop, dz = 0) => {
    const [px, py] = sections[i].points[j];
    return [px - Math.sign(px) * by, py - drop, sections[i].z + dz];
  };
  const across = [11, 12, 13, 0, 1, 2, 3];
  outline(
    d,
    [
      fit([-0.6, 1.4, 2.615]),
      ...across.map((j) => inset(4, j, 0.032, 0.034, -0.006)),
      fit([0.6, 1.4, 2.615]),
    ],
    0.026,
    frameTube,
    false,
  );
  for (const u of [-0.42, -0.2, 0.2, 0.42])
    d.add(new T.CylinderGeometry(0.0285, 0.0285, 0.022, 10).rotateZ(Math.PI / 2), frameTube, [
      u,
      1.676,
      2.604,
    ]);
  outline(
    d,
    across.map((j) => inset(5, j, 0.015, 0.02, -0.006)),
    0.015,
    frameTube,
    false,
  );
  // The side wall rolls in toward the top of the window here, and the post with it.
  for (const j of [0, 3, 11]) {
    // The side wall rolls in toward the top of the window here, and the post with it; it ends in
    // the frame over the crew's heads.
    const low = new T.Vector3(...inset(4, j, 0.036, 0.022)),
      high = new T.Vector3(...inset(5, j, 0.06, 0.022)).lerp(low, -0.06);
    d.add(bar(low.toArray(), high.toArray(), j ? 0.018 : 0.012, 7), frameTube);
  }
  // The compass stands on a bracket over that tube, clear of the engine instruments under it.
  whiskyCompass(cabin, 'Porter', ins, { at: [-0.045, 1.748, 2.455], mount: [-0.045, 1.7, 2.585] });

  // The panel's surround, the dark bulkhead ahead of the pedals and the footwell's sides.
  cockpitBulkhead(d, root, { z: 2.665, yFrom: 1.2, yTo: 1.75, material: face });
  cockpitBulkhead(d, root, { z: 2.96, yFrom: 0.6, yTo: 1.6, material: cavity });
  cockpitLiner(d, root, {
    zFrom: 2.61,
    zTo: 2.955,
    yFrom: 0.62,
    yTo: 1.205,
    material: cavity,
    zSteps: 3,
    ySteps: 7,
  });
  cockpitLiner(d, root, {
    zFrom: 2.6,
    zTo: 2.665,
    yFrom: 1.2,
    yTo: 1.57,
    material: liner,
    zSteps: 1,
    ySteps: 3,
  });
  // Structure in the open under the panel: a cross tube and its braces.
  d.add(bar([-0.59, 1.02, 2.78], [0.59, 1.02, 2.78], 0.018, 7), frameTube);
  for (const s of [-1, 1])
    d.add(bar([s * 0.5, 1.02, 2.78], [s * 0.16, 0.67, 2.86], 0.014, 7), frameTube);
  // The curve under the flat sides.
  cockpitLiner(d, root, {
    zFrom: aft,
    zTo: 2.61,
    yFrom: 0.64,
    yTo: 0.75,
    material: liner,
    zSteps: 14,
    ySteps: 2,
  });
  cockpitLiner(d, root, {
    zFrom: aft,
    zTo: -0.36,
    yFrom: 0.74,
    yTo: 0.95,
    material: liner,
    zSteps: 5,
    ySteps: 2,
  });
  for (const { side: s, wall: outer, holes } of sideWalls) {
    // At the sloping front window the glazing rolls in sooner than the lower wall.
    const inboard = ([px, py, pz]) => [
      px - s * (0.012 + Math.max(0, py - 1.49) * Math.max(0, pz - 1.7) * 0.164),
      py,
      pz,
    ];
    sheet(
      d,
      outer.map(inboard),
      liner,
      [-s, 0, 0],
      holes.map((h) => h.map(inboard)),
    );
    // Pressed frames between the windows, the door's stiffeners, its latch and a pocket.
    const on = (zz, yy, out) => [s * (wall(zz, yy) - 0.012 - out), yy, zz];
    for (const zz of [1.86, 0.97, 0.17])
      d.add(place(roundedBox([0.024, 1.14, 0.05], 0.006, 1, 1), on(zz, 1.32, 0.008)), frameTube);
    for (const [zz, long] of [
      [2.19, 0.6],
      [1.37, 0.7],
      [0.57, 0.7],
    ])
      d.add(place(roundedBox([0.018, 0.045, long], 0.005, 1, 1), on(zz, 1.065, 0.006)), frameTube);
    sideTrim.add(place(roundedBox([0.01, 0.05, 0.13], 0.003, 1, 1), on(2.08, 1.0, 0.003)), m.dark);
    sideTrim.add(
      place(roundedBox([0.012, 0.018, 0.12], 0.005, 1, 1), on(2.08, 1.0, 0.021), [0.12, 0, 0]),
      m.metal,
    );
    mapPocket(sideTrim, {
      side: s,
      wall,
      front: 2.44,
      back: 2.17,
      bottom: 0.76,
      top: 0.95,
      inset: 0.014,
      material: blue,
      dark: black,
    });
    for (const [n, h] of holes.entries())
      glassSurround(d, h, n ? m.dark : frameTube, {
        normal: [-s, 0, 0],
        inset: n ? 0.018 : 0.024,
        lap: 0.003,
        width: n ? 0.014 : 0.02,
      });
  }
  // Headliner to the aft bulkhead, a lamp over each row.
  const roof = [2.2, 1.76, -0.36, aft].map((zz) =>
    [3, 2, 1, 0, 13, 12, 11].map((j) => {
      const [px, py] = ringAt(sections, zz)[j];
      return [px - Math.sign(px) * 0.012, py - 0.012, zz];
    }),
  );
  surface(d, roof, liner, { toward: (px, py) => [-px, 1 - py, 0], crease: 40 });
  // The sides behind the last window ring, where the body tapers.
  for (const s of [-1, 1])
    quad(
      d,
      ...[
        [-0.36, 3],
        [aft, 3],
        [aft, 4],
        [-0.36, 4],
      ].map(([zz, j]) => {
        const [px, py] = ringAt(sections, zz)[j];
        return [s * (Math.abs(px) - 0.012), py, zz];
      }),
      liner,
      [-s, 0, 0],
    );
  for (const zz of [0.8, -0.3])
    d.add(place(roundedBox([0.13, 0.018, 0.06], 0.005, 1, 1), [0, 2.03, zz]), frameTube);
  cockpitBulkhead(d, root, {
    z: aft,
    yFrom: 0.81,
    yTo: 2.02,
    material: liner,
    inset: 0.01,
    normal: [0, 0, 1],
  });
  d.finish();
  sideTrim.finish();
  finishCockpit(cabin, (mesh) => (mesh.material.name === blue.name ? 'vinyl' : undefined));
  // The parking brake's pull handle at the left end of the switch row, the guarded starter after
  // the battery and generator switches, the electric flap switch under its indicator. Stations
  // are in the model frame, so they follow the airframe's tail-down pose.
  const mount = (point) => ({ at: pose(point), rotation: [-angle, 0, 0] });
  const stations = [
    {
      action: 'brake',
      style: 'tee',
      ...mount(at(292, row, -0.0005)),
      label: 'PARK BRK',
      labelAt: [0, 0.021, -0.002],
      labelHeight: 0.0055,
    },
    {
      action: 'engine',
      style: 'guarded',
      ...mount(at(452, row, -0.0005)),
      label: 'START',
      labelAt: [0, 0.021, -0.002],
      labelHeight: 0.0055,
    },
    {
      action: 'flaps',
      style: 'airfoil',
      scale: 0.72,
      ...mount(on(flight, 410, 500)),
      label: 'FLAP',
      labelAt: [0, -0.022, -0.002],
      labelHeight: 0.0055,
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}
