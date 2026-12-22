/** F-35A clean CTOL airframe. JPO three-view and cockpit references, reviewed separately.
 * +Z forward, +X pilot left. Public display mock-up guides the panel, not production software.
 */
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { smoothSurface } from '../surface-normals.mjs';
import { windscreenHood } from './cockpit-fit.mjs';
import {
  contour,
  lathe,
  loftUp,
  partPalette,
  pedalGeometry,
  place,
  roundedBox,
  tube,
} from './cockpit-parts.mjs';
import { crewSeat } from './cockpit-seats.mjs';
import { artBox, artLine, artText, consolePanels, controlPanel, hood } from './console-panels.mjs';
import { glassScreen } from './glass-screens.mjs';
import {
  cleanGeometry,
  detailKit,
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
  between,
  breakers,
  CONSOLE,
  fighterCell,
  keyArt,
  sillLug,
  throttleSlots,
  wallPanel,
} from './us-fighter-kit.mjs';

export const f35Frame = () => ({
  heli: false,
  fighter: true,
  large: false,
  radius: 0.62,
  cy: 1.94,
  ry: 0.66,
  cabinZ: 5.7,
  cabinWidth: 0.88,
  eye: [0, 2.91, 5.7],
  panelZ: 6.55,
  floor: 1.72,
});
/** Symmetric thin-airfoil slab in a fin's local frame: stations [y, leadingZ, trailingZ, half]. */
function finSlab(kit, stations, material, blunt = false) {
  const sections = stations.map(([y, le, te, h]) => {
    const at = (f) => le + (te - le) * f;
    return blunt
      ? [
          [h, y, le],
          [h * 0.55, y, at(0.5)],
          [0, y, te],
          [-h * 0.55, y, at(0.5)],
          [-h, y, le],
        ]
      : [
          [0, y, le],
          [h, y, at(0.3)],
          [h * 0.45, y, at(0.75)],
          [0, y, te],
          [-h * 0.45, y, at(0.75)],
          [-h, y, at(0.3)],
        ];
  });
  const n = sections[0].length;
  for (let i = 0; i < sections.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const face = [
        sections[i][j],
        sections[i + 1][j],
        sections[i + 1][(j + 1) % n],
        sections[i][(j + 1) % n],
      ];
      const x = face.reduce((sum, p) => sum + p[0], 0);
      quad(kit, ...face, material, Math.abs(x) > 1e-6 ? [Math.sign(x), 0, 0] : [0, 0, 1]);
    }
  sheet(kit, sections[0], material, [0, -1, 0]);
  sheet(kit, sections.at(-1), material, [0, 1, 0]);
}
/** Quads between consecutive closed 3D rings of equal length (rings may be non-planar). */
function skin(kit, rings, material) {
  const count = rings[0].length,
    index = [];
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < count; j++) {
      const a = i * count + j,
        b = i * count + ((j + 1) % count);
      index.push(a, a + count, b, b, a + count, b + count);
    }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(rings.flat(2), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  kit.add(geometry, material);
}
const catmull = (a, b, c, d, t) =>
  0.5 *
  (2 * b +
    (c - a) * t +
    (2 * a - 5 * b + 4 * c - d) * t * t +
    (3 * b - a - 3 * c + d) * Math.pow(t, 3));
/** Points along control points, each segment split into `subdiv[i]` parts: straight, or on a
 * uniform Catmull-Rom spline through the controls. Any dimension. */
function sampleCurve(controls, subdiv, spline = false) {
  const at = (i) => controls[Math.max(0, Math.min(controls.length - 1, i))],
    out = [];
  for (let i = 0; i < controls.length - 1; i++)
    for (let k = 0; k < subdiv[i]; k++) {
      const t = k / subdiv[i];
      out.push(
        at(i).map((v, n) =>
          spline
            ? catmull(at(i - 1)[n], v, at(i + 1)[n], at(i + 2)[n], t)
            : v + (at(i + 1)[n] - v) * t,
        ),
      );
    }
  out.push([...controls.at(-1)]);
  return out;
}
/** Quads between consecutive open 3D rows of equal length, wound to face away from (with
 * `inward`, toward) the line along z through `axis` [x, y]. Unshaded: the caller smooths. */
function strip(rows, axis, inward = false) {
  const n = rows[0].length,
    flat = rows.flat(),
    index = [];
  let facing = 0;
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j,
        [p, q, r] = [flat[a], flat[a + n], flat[a + 1]],
        u = q.map((v, k) => v - p[k]),
        w = r.map((v, k) => v - p[k]);
      index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
      facing +=
        (u[1] * w[2] - u[2] * w[1]) * (p[0] - axis[0]) +
        (u[2] * w[0] - u[0] * w[2]) * (p[1] - axis[1]);
    }
  if (facing < 0 !== inward)
    for (let i = 0; i < index.length; i += 3)
      [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(flat.flat(), 3));
  geometry.setIndex(index);
  return geometry;
}
/** x where a polyline of [x, y] (top to bottom) first crosses height y. */
function xAtHeight(points, y) {
  for (let k = 0; k < points.length - 1; k++) {
    const [x0, y0] = points[k],
      [x1, y1] = points[k + 1];
    if ((y - y0) * (y - y1) <= 0 && y0 !== y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
  }
  return points.at(-1)[0];
}
export function buildF35A(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('F35-gray', '#777f86', { side: T.DoubleSide }),
    edge = mat('F35-edge', '#9ba0a3', { side: T.DoubleSide }),
    dark = mat('F35-seal', '#282e32'),
    metal = mat('F35-alloy', '#9ca4a6', { metalness: 0.7 }),
    nozzle = mat('F35-nozzle', '#6e6f6a', { side: T.DoubleSide, metalness: 0.5, roughness: 0.46 }),
    lining = mat('F35-duct', '#171e23', { side: T.DoubleSide }),
    // Gold ITO-coated canopy: reads as a smoked bronze bubble in every photograph.
    glass = mat('F35-canopy', '#86764a', {
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.15,
    }),
    sensor = mat('F35-sensor', '#34515b', { metalness: 0.55, roughness: 0.15 }),
    formation = mat('F35-formation', '#c3cbae', { emissive: '#56703a', emissiveIntensity: 0.25 });
  const d = detailKit(root, 'F35-airframe'),
    bindings = [];
  const mountHinge = (node, axis, direction) => {
    const mount = group(node.parent, `${node.name}-mount`, node.position.toArray());
    mount.quaternion.setFromUnitVectors(
      new T.Vector3(...axis),
      new T.Vector3(...direction).normalize(),
    );
    const inverse = mount.quaternion.clone().invert();
    node.traverse((n) => {
      if (n.isMesh) n.geometry.applyQuaternion(inverse);
    });
    mount.add(node);
    node.position.set(0, 0, 0);
  };
  // Forebody: a broad rounded crown over a sharp chine and, below the chine, a rounded V (JPO
  // three-view front and side views; RIAT, Komatsu and tanker-boom photographs). It used to be
  // a round tub as wide as the chine, which with a deep EOTS fairing read as an upturned nose.
  // At the intakes the lower forebody squares out under the diverterless bumps. Rings
  // [z, chine half-width w, keel b, top t, chine height c, lower shape]; the lower shape
  // [l1, m1, l2, m2] puts the two lower flank points at (w * l, c - (c - b) * m).
  const lerp = (a, b, t) => a + (b - a) * t,
    mix = (p, q, t) => p.map((v, k) => lerp(v, q[k], t));
  const NOSE = [0.86, 0.4, 0.5, 0.88],
    SQUARE = [0.95, 0.45, 0.8, 0.88];
  const fore = [
    [9.1, 0.02, 1.735, 1.765, 1.75, NOSE],
    [8.55, 0.3, 1.47, 2.03, 1.76, NOSE],
    [7.85, 0.495, 1.32, 2.23, 1.78, NOSE],
    [7.25, 0.565, 1.26, 2.34, 1.8, NOSE],
    [6.7, 0.625, 1.21, 2.4, 1.82, NOSE],
    [5.95, 0.665, 1.17, 2.47, 1.86, mix(NOSE, SQUARE, 0.5)],
    [5.2, 0.685, 1.13, 2.64, 1.9, SQUARE],
    [4.8, 0.694, 1.115, 2.72, 1.915, SQUARE],
    [4.45, 0.7, 1.1, 2.78, 1.93, SQUARE],
    [3.8, 0.78, 1.07, 2.77, 1.93, SQUARE],
  ].map(([z, w, b, t, c, [l1, m1, l2, m2]]) => {
    const half = [
      [0, t],
      [w * 0.68, t - (t - c) * 0.1],
      [w * 0.95, c + (t - c) * 0.22],
      [w, c],
      [w * l1, c - (c - b) * m1],
      [w * l2, c - (c - b) * m2],
      [0, b],
    ];
    return {
      z,
      points: [
        ...half,
        ...half
          .slice(1, -1)
          .reverse()
          .map(([x, y]) => [-x, y]),
      ],
    };
  });
  /** The forebody ring at any station, on the loft's own (linear) surface. */
  const foreAt = (z) => {
    const i = Math.max(
        0,
        fore.findIndex((r, k) => k < fore.length - 1 && z <= r.z && z >= fore[k + 1].z),
      ),
      a = fore[i],
      b = fore[i + 1];
    return a.points.map((p, k) => mix(p, b.points[k], (a.z - z) / (a.z - b.z)));
  };
  // The upper and lower halves are shaded separately, so the chine stays a crisp edge.
  const soft = { add: (geometry, material) => d.add(smoothSurface(geometry, 62), material) };
  const below = (j) => j >= 3 && j < 9;
  loft(soft, fore, paint, {
    smooth: true,
    skip: (i, j) => below(j) || (i >= 3 && i < 8 && (j === 0 || j === 11)),
  });
  loft(soft, fore, paint, { smooth: true, caps: false, skip: (_, j) => !below(j) });
  for (const k of [3, 9])
    outline(
      d,
      [...fore.filter((r) => r.z > 6.3).slice(1), { z: 6.3, points: foreAt(6.3) }].map((r) => [
        r.points[k][0] * 1.004,
        r.points[k][1],
        r.z,
      ]),
      0.005,
      edge,
      false,
    );
  // The canopy runs back level to a point at z 4.45 on the dorsal spine (JPO side view: 3.05 m
  // at z 4.5), instead of dropping onto it. The windscreen stays 6 cm over the design eye; the
  // JPO side view has it about 5 cm lower still, which would put the bow across the view.
  const canopy = [
    [7.3, 0.025, 2.33, 2.35],
    [6.9, 0.28, 2.37, 2.71],
    [6.45, 0.43, 2.42, 2.97],
    [5.9, 0.52, 2.48, 3.1],
    [5.35, 0.51, 2.6, 3.11],
    [4.8, 0.39, 2.72, 3.06],
    [4.45, 0.025, 2.96, 3.0],
  ];
  const cr = canopy.map(([z, w, b, t]) => ({
    z,
    points: Array.from({ length: 21 }, (_, j) => [
      Math.cos((j * Math.PI) / 20) * w,
      b + Math.sin((j * Math.PI) / 20) * (t - b),
    ]),
  }));
  loft(d, cr, glass, { caps: false, skip: (_, j) => j === 20 });
  // Internal windshield bow is visible in the USAF photograph. The outer acrylic stays continuous.
  outline(
    d,
    cr[2].points.map(([x, y]) => [x * 0.98, y - 0.012, cr[2].z]),
    0.013,
    dark,
    false,
  );
  for (const j of [0, 20]) {
    outline(
      d,
      cr.map((r) => [...r.points[j], r.z]),
      0.022,
      edge,
      false,
    );
    // The frame's inboard face is the dark canopy seal: from the seat the sill rail reads black,
    // as in the cockpit photographs, not as the gray skin it is outside.
    outline(
      d,
      cr
        .slice(1, -1)
        .map((r) => [
          r.points[j][0] - Math.sign(r.points[j][0]) * 0.012,
          r.points[j][1] + 0.006,
          r.z,
        ]),
      0.017,
      dark,
      false,
    );
  }
  for (const i of [0, 6])
    outline(
      d,
      cr[i].points.map((p) => [...p, cr[i].z]),
      0.018,
      edge,
      false,
    );
  /** Canopy sill [half-width, height] at a station. */
  const sill = (z) => {
    const i = Math.max(
        0,
        canopy.findIndex((r, k) => k < canopy.length - 1 && z <= r[0] && z >= canopy[k + 1][0]),
      ),
      a = canopy[i],
      b = canopy[i + 1],
      t = (a[0] - z) / (a[0] - b[0]);
    return [lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  };
  for (const side of [-1, 1]) {
    // Sill rails from the forebody crown up to the canopy edge, at every forebody and canopy
    // station so the rail meets the glass along its whole length (a straight rail between the
    // forebody rings left a slit under the canopy edge where the sill bends at z 5.35).
    const railZ = [...new Set([...fore.slice(3, 9).map((r) => r.z), ...canopy.map((r) => r[0])])]
      .filter((z) => z <= fore[3].z && z >= fore[8].z)
      .sort((p, q) => q - p);
    for (let i = 0; i < railZ.length - 1; i++) {
      const [za, zb] = [railZ[i], railZ[i + 1]],
        q = side === 1 ? 1 : 11,
        [wa, ya] = sill(za),
        [wb, yb] = sill(zb);
      quad(
        d,
        [...foreAt(za)[q], za],
        [...foreAt(zb)[q], zb],
        [side * wb, yb, zb],
        [side * wa, ya, za],
        paint,
        [side, 1, 0],
      );
    }
    for (let i = 0; i < canopy.length - 1; i++)
      for (let j = 0; j < 5; j++) {
        const a = canopy[i],
          b = canopy[i + 1],
          t = j / 5;
        d.add(new T.SphereGeometry(0.003, 5, 3), metal, [
          side * (a[1] + (b[1] - a[1]) * t),
          a[2] + (b[2] - a[2]) * t + 0.017,
          a[0] + (b[0] - a[0]) * t,
        ]);
      }
  }
  // Diverterless bumps, the shoulders over them and the intake cowls. JPO three-view: the
  // cowl's outer top corner is the inlet's forward apex (z 4.86, 1.46 m out); the top lip
  // sweeps back and inboard to the bump crest at B (z 4.45, 1.0 m out), the outer lip leans
  // inboard and back down to the bottom corner (1.22 m out, z 4.17), and the bottom lip runs
  // back inboard to the forebody. The bump fills the inner side of the mouth, widest at the
  // top. These used to be a forward-raked box, its inner corner foremost, with a vertical
  // outer wall 1.56 m out at the bottom.
  const B = [1.0, 2.17, 4.45],
    crease = [1.0, 2.25],
    T1 = [1.24, 2.075, 4.66],
    A = [1.46, 1.965, 4.86],
    O1 = [1.39, 1.62, 4.58],
    C = [1.22, 1.2, 4.17],
    Bt = [0.95, 1.14, 4.03],
    D = [...foreAt(3.95)[5], 3.95];
  // Bump keys [z, deck point, crest, three bump points]; the forebody's own surface at z 6.3.
  const bumpKeys = [
    (() => {
      const f = foreAt(6.3);
      return [6.3, f[2], f[3], mix(f[3], f[4], 0.5), f[4], mix(f[4], f[5], 0.5)];
    })(),
    [5.6, [0.62, 2.28], [0.76, 2.02], [0.78, 1.82], [0.72, 1.56], [0.62, 1.34]],
    [5.0, [0.7, 2.37], [0.875, 2.09], [0.89, 1.86], [0.81, 1.58], [0.68, 1.35]],
    [4.45, [0.76, 2.42], B.slice(0, 2), [0.98, 1.9], [0.88, 1.6], [0.72, 1.35]],
    [4.075, null, mix(B.slice(0, 2), crease, 0.5), [0.97, 1.88], [0.86, 1.56], [0.72, 1.32]],
    [3.85, null, mix(B.slice(0, 2), crease, 0.8), [0.95, 1.86], [0.83, 1.52], [0.71, 1.3]],
  ];
  /** The bump section at z: [shoulder edge U, deck, crest K, bump x3, lower edge L]. */
  const bumpAt = (z) => {
    const i = Math.max(
        0,
        bumpKeys.findIndex(
          (k, n) => n < bumpKeys.length - 1 && z <= k[0] && z >= bumpKeys[n + 1][0],
        ),
      ),
      a = bumpKeys[i],
      b = bumpKeys[i + 1],
      t = (a[0] - z) / (a[0] - b[0]),
      f = foreAt(z),
      // Stand 6 mm proud where the bump begins, so it never shares a face with the forebody.
      proud = Math.max(0, 1 - (6.3 - z) / 0.5) * 0.006;
    return [
      f[1],
      ...[1, 2, 3, 4, 5].map((k) =>
        a[k] && b[k] ? [lerp(a[k][0], b[k][0], t) + proud, lerp(a[k][1], b[k][1], t)] : null,
      ),
      f[5],
    ];
  };
  // Body stations: half sections from the spine to the keel in four pieces that meet on
  // shared lines: crown (spine, three points, the shoulder crease), shoulder deck (crease,
  // mid, chine), flank (chine, outer wall, lower corner, underside, belly corner) and belly
  // (belly corner, keel). The dorsal spine stays about 3.0 m high behind the canopy (JPO side
  // view; it dipped to 2.84). The belly is a keel about 1.5 m wide under the bays with the
  // intake trunks curving up beside it (JPO front view), and the lower aft body narrows under
  // the fin-root shelves (Komatsu rear photographs); it used to stay 1.7 m wide and round
  // right up to the nozzle.
  const station = (z, crown, [q, chine, w1, p5, w2, p6, keel]) => ({
    z,
    crown,
    shoulder: [crown.at(-1), q, chine],
    flank: [chine, w1, p5, w2, p6],
    belly: [p6, keel],
  });
  const collarR = 0.665,
    onCollar = (deg) => [
      Math.sin((deg * Math.PI) / 180) * collarR,
      1.8 + Math.cos((deg * Math.PI) / 180) * collarR,
    ];
  const stations = [
    station(
      3.7,
      [[0, 2.99], [0.22, 2.955], [0.45, 2.8], [0.725, 2.525], crease],
      [
        [1.33, 2.13],
        [1.66, 2.0],
        [1.6, 1.6],
        [1.42, 1.18],
        [1.1, 1.08],
        [0.66, 1.07],
        [0, 1.06],
      ],
    ),
    // The belly steps down to 0.95 m by z 3.0 (JPO side view) under the forward bays.
    station(
      2.9,
      [
        [0, 2.95],
        [0.23, 2.92],
        [0.47, 2.79],
        [0.76, 2.55],
        [1.04, 2.31],
      ],
      [
        [1.38, 2.16],
        [1.71, 2.0],
        [1.62, 1.6],
        [1.4, 1.19],
        [1.1, 1.06],
        [0.7, 1.0],
        [0, 0.95],
      ],
    ),
    station(
      1.3,
      [
        [0, 2.88],
        [0.25, 2.86],
        [0.5, 2.77],
        [0.82, 2.6],
        [1.13, 2.42],
      ],
      [
        [1.47, 2.21],
        [1.8, 2.0],
        [1.68, 1.6],
        [1.42, 1.2],
        [1.13, 1.06],
        [0.72, 1.01],
        [0, 0.92],
      ],
    ),
    station(
      -0.7,
      [
        [0, 2.81],
        [0.25, 2.79],
        [0.5, 2.71],
        [0.84, 2.56],
        [1.18, 2.4],
      ],
      [
        [1.53, 2.2],
        [1.87, 2.0],
        [1.72, 1.62],
        [1.45, 1.18],
        [1.15, 1.03],
        [0.72, 1.0],
        [0, 0.89],
      ],
    ),
    // Aft of the wing the top is the engine tube, about as wide as the nozzle base (1.3 m),
    // standing on flat fin-root shelves that run out to the booms (JPO plan view; elephant-walk
    // photographs from behind). One broad slope from the spine to the fins read as bloated.
    station(
      -2.6,
      [
        [0, 2.75],
        [0.33, 2.72],
        [0.55, 2.62],
        [0.7, 2.45],
        [0.84, 2.29],
      ],
      [
        [1.25, 2.2],
        [1.67, 2.04],
        [1.52, 1.64],
        [1.28, 1.26],
        [1.0, 1.0],
        [0.5, 0.92],
        [0, 0.78],
      ],
    ),
    station(
      -3.2,
      [
        [0, 2.69],
        [0.33, 2.66],
        [0.55, 2.56],
        [0.68, 2.4],
        [0.8, 2.24],
      ],
      [
        [1.2, 2.18],
        [1.58, 2.08],
        [1.3, 1.92],
        [1.02, 1.74],
        [0.84, 1.3],
        [0.56, 1.02],
        [0, 0.95],
      ],
    ),
    station(
      -3.75,
      [
        [0, 2.58],
        [0.33, 2.55],
        [0.54, 2.46],
        [0.66, 2.34],
        [0.76, 2.22],
      ],
      [
        [1.12, 2.17],
        [1.48, 2.1],
        [1.12, 1.94],
        [0.9, 1.8],
        [0.7, 1.45],
        [0.48, 1.2],
        [0, 1.13],
      ],
    ),
    // The fin-root shelves stay out over the stabilator booms almost to the nozzle, so the
    // body ends in a short steep close round the shroud instead of a long cone.
    station(
      -4.15,
      [
        [0, 2.475],
        [0.32, 2.45],
        [0.52, 2.38],
        [0.63, 2.3],
        [0.72, 2.2],
      ],
      [
        [1.08, 2.15],
        [1.45, 2.1],
        [1.1, 1.96],
        [0.88, 1.82],
        [0.7, 1.48],
        [0.48, 1.25],
        [0, 1.18],
      ],
    ),
    // A round collar about the nozzle axis, just outside the shroud, whose saw-toothed trailing
    // edge overlaps the nozzle.
    station(
      -4.35,
      [0, 18, 34, 46, 56].map(onCollar),
      [70, 84, 100, 116, 140, 160, 180].map(onCollar),
    ),
  ];
  // Subdivisions per segment and whether the piece is splined across.
  const PIECES = {
    crown: [[1, 2, 2, 2], false],
    shoulder: [[2, 2], true],
    flank: [[2, 3, 2, 3], true],
    belly: [[3], false],
  };
  const lift3 = (points, z) => points.map(([x, y, w]) => [x, y, w ?? z]);
  const rows = { crown: [], shoulder: [], flank: [], belly: [] };
  const lip = { shoulder: [B, T1, A], flank: [A, O1, C, Bt, D] };
  {
    const deck = (z) => {
      const [U, D1, K] = bumpAt(z);
      return [[0, 2.98], sill(z), U, D1, K];
    };
    rows.crown.push(lift3(deck(4.45), 4.45));
    rows.crown.push(
      lift3(
        deck(4.45).map((p, k) => mix(p, stations[0].crown[k], 0.5)),
        4.075,
      ),
    );
    // The cowl: the lip, then a station 40 % of the way back where the chine has already
    // flared out to the parallel edge of the body (1.65 m by z 4.4 in the JPO plan view).
    const flare = { shoulder: [0, 0.05, 0.11], flank: [0.11, 0.06, 0.02, 0, 0] };
    for (const piece of ['shoulder', 'flank']) {
      rows[piece].push(lip[piece]);
      rows[piece].push(
        lip[piece].map((p, k) => {
          const q = mix(p, [...stations[0][piece][k], 3.7], 0.4);
          return [q[0] + flare[piece][k], q[1], q[2]];
        }),
      );
    }
    rows.belly.push([D, [0, foreAt(3.95)[6][1], 3.95]]);
    for (const s of stations)
      for (const piece of Object.keys(rows)) rows[piece].push(lift3(s[piece], s.z));
  }
  for (const piece of Object.keys(rows)) {
    rows[piece] = rows[piece].map((controls) => sampleCurve(controls, ...PIECES[piece]));
    // The collar takes each point of the ring ahead straight in toward the nozzle axis, so the
    // short close round the shroud has no twisted quads (they shaded as dark streaks).
    rows[piece][rows[piece].length - 1] = rows[piece].at(-2).map(([x, y]) => {
      const a = Math.atan2(x, y - 1.8);
      return [Math.sin(a) * collarR, 1.8 + Math.cos(a) * collarR, -4.35];
    });
  }
  // Every painted surface from the bumps back is one smooth-shaded skin with 40 degree
  // creases: the chine and the bump crest stay sharp, the spine and shoulders run smooth.
  const skins = [];
  const bumpZ = [6.3, 6.0, 5.6, 5.3, 5.0, 4.75, 4.45];
  for (const side of [-1, 1]) {
    const mirror = (rowList) => rowList.map((r) => r.map(([x, y, z]) => [side * x, y, z]));
    skins.push(
      // Shoulder over the bump, from the crown edge to the crest.
      strip(
        mirror(bumpZ.map((z) => sampleCurve(lift3(bumpAt(z).slice(0, 3), z), [2, 2], false))),
        [0, 1.85],
      ),
      // The bump itself, from the crest down to the lower forebody, back into the duct.
      strip(
        mirror(
          [...bumpZ, 4.075, 3.85].map((z) =>
            sampleCurve(lift3(bumpAt(z).slice(2), z), [2, 2, 2, 2], true),
          ),
        ),
        [0, 1.85],
      ),
      ...Object.values(rows).map((r) => strip(mirror(r.slice(0, -1)), [0, 1.85])),
    );
  }
  // The steep close onto the collar is shaded on its own: averaged with the body ahead of it,
  // its vertex normals streaked.
  const close = [-1, 1].flatMap((side) =>
    Object.values(rows).map((r) =>
      strip(
        r.slice(-2).map((row) => row.map(([x, y, z]) => [side * x, y, z])),
        [0, 1.8],
      ),
    ),
  );
  for (const [list, crease] of [
    [skins, 40],
    [close, 30],
  ]) {
    const merged = mergeGeometries(list.map((g) => g.toNonIndexed()));
    d.add(smoothSurface(merged, crease), paint);
    merged.dispose();
    for (const g of list) g.dispose();
  }
  // Inside the cowl: a dark duct from the lip to a dark end wall just behind the bump, and a
  // rounded lip with the edge treatment.
  const lipCurve = [
    ...sampleCurve(lip.shoulder, ...PIECES.shoulder).slice(0, -1),
    ...sampleCurve(lip.flank, ...PIECES.flank),
  ];
  for (const side of [-1, 1]) {
    const centre = [0.98, 1.62],
      shrink = ([x, y], f) => [lerp(x, centre[0], f), lerp(y, centre[1], f)];
    const end = 3.85,
      duct = [0, 0.5, 1].map((t) =>
        lipCurve.map((p, k) => {
          const z = lerp(p[2], end, t);
          if (k === 0) return [...bumpAt(z)[2], z];
          if (k === lipCurve.length - 1) return [...foreAt(z)[5], z];
          return [...shrink(p, t * 0.12), z];
        }),
      );
    const mirror = (r) => r.map(([x, y, z]) => [side * x, y, z]);
    const lining_ = strip(duct.map(mirror), [side * centre[0], centre[1]], true);
    d.add(lining_, lining);
    const wall = sampleCurve(lift3(bumpAt(end).slice(2), end), [2, 2, 2, 2], true);
    sheet(d, mirror([...duct.at(-1), ...wall.slice(1, -1).reverse()]), lining, [0, 0, 1]);
    outline(d, mirror(lipCurve), 0.02, edge, false);
  }
  // Aft end: close the collar round the nozzle, leaving the duct open to the liner.
  sheet(
    d,
    Array.from({ length: 36 }, (_, j) => [
      Math.sin((j * Math.PI) / 18) * collarR,
      1.8 + Math.cos((j * Math.PI) / 18) * collarR,
      -4.35,
    ]),
    lining,
    [0, 0, -1],
    [
      Array.from({ length: 30 }, (_, j) => [
        Math.cos((j * Math.PI) / 15) * 0.57,
        1.8 + Math.sin((j * Math.PI) / 15) * 0.57,
        -4.35,
      ]),
    ],
  );
  for (const side of [-1, 1]) {
    // Wing root: the inner panel starts where the body's chine meets the wing's leading edge
    // (1.8 m out at z 1.48). The leading-edge extension no longer flares out ahead of it; the
    // JPO plan view has the body edge nearly parallel from the intake to the wing.
    wing(
      d,
      [
        [side * 1.5, 2.0, 1.75, -3.2, 0.09],
        [side * 1.8, 2.0, 1.48, -3.36, 0.066],
        [side * 2.22, 2.0, 1.2, -3.25, 0.06],
      ],
      paint,
    );
    // The root leading edge is 2.52 m out at z 1.0 in the JPO plan view (it was 0.15 m aft).
    const st = [
      [2.22, 2, 1.2, -3.25, 0.06],
      [5.334, 2.0, -0.93, -2.47, 0.018],
    ];
    const main = st.map(([x, y, a, b, h]) => [
      side * x,
      y,
      a - (a - b) * 0.12,
      b + (a - b) * 0.23,
      h,
    ]);
    wing(d, main, paint);
    const leadZ = st[0][2] - (st[0][2] - st[0][3]) * 0.12,
      pivot = [side * 2.22, 2, leadZ],
      lg = group(root, `F35-leading-${side}`, pivot),
      ld = detailKit(lg, lg.name);
    wing(
      ld,
      st.map(([x, y, a, b, h]) => [
        side * x - pivot[0],
        y - 2,
        a - leadZ,
        a - (a - b) * 0.12 - leadZ,
        h * 0.3,
      ]),
      edge,
    );
    ld.finish();
    mountHinge(
      lg,
      [1, 0, 0],
      [5.334 - 2.22, 0, side * (st[1][2] - (st[1][2] - st[1][3]) * 0.12 - leadZ)],
    );
    bindings.push({
      node: lg.name,
      source: 'flapPosition',
      property: 'rotation',
      axis: 'x',
      scale: 0.16,
    });
    // One trailing flaperon per wing. Hinge direction is retained under either input.
    const tz = st[0][3] + (st[0][2] - st[0][3]) * 0.23,
      tg = group(root, `F35-flaperon-${side}`, [side * 2.22, 2, tz]),
      td = detailKit(tg, tg.name);
    wing(
      td,
      st.map(([x, y, a, b, h]) => [
        side * (x - 2.22),
        y - 2,
        b + (a - b) * 0.23 - tz,
        b - tz,
        h * 0.3,
      ]),
      edge,
    );
    td.finish();
    mountHinge(
      tg,
      [1, 0, 0],
      [5.334 - 2.22, 0, side * (st[1][3] + (st[1][2] - st[1][3]) * 0.23 - tz)],
    );
    bindings.push({
      node: tg.name,
      source: side === 1 ? 'flaperonLeft' : 'flaperonRight',
      property: 'rotation',
      axis: 'x',
      scale: 1,
    });
    // Tail boom beside the nozzle carries the stabilator pivot (Komatsu rear photos). It grows
    // out from under the fin-root shelf, stands clear of the shroud, and runs aft past the
    // nozzle exit; its outer edge stays under the fin root back to the fin's trailing edge.
    loft(
      d,
      [
        [-3.1, 1.1, 0.36, 2.06, 1.74],
        [-3.9, 1.08, 0.37, 2.045, 1.73],
        [-4.45, 1.05, 0.35, 2.03, 1.74],
        [-4.95, 1.0, 0.25, 2.0, 1.77],
        [-5.45, 0.97, 0.14, 1.975, 1.81],
        [-5.75, 0.96, 0.04, 1.94, 1.88],
      ].map(([z, cx, hw, top, bottom]) => ({
        z,
        // Flattened, square-shouldered section rather than a round pipe.
        points: Array.from({ length: 12 }, (_, j) => {
          const a = (j * Math.PI) / 6,
            s = Math.sin(a),
            c = Math.cos(a);
          return [
            side * (cx + Math.sign(s) * Math.pow(Math.abs(s), 0.6) * hw),
            (top + bottom) / 2 + (Math.sign(c) * Math.pow(Math.abs(c), 0.6) * (top - bottom)) / 2,
          ];
        }),
      })),
      paint,
    );
    const tp = [side * 0.9, 1.94, -4.8],
      tail = group(root, `F35-stabilator-${side}`, tp),
      ad = detailKit(tail, tail.name);
    // JPO plan view: tips 3.6 m out and the leading edge 0.15 to 0.25 m further forward
    // than it was (tips at 3.43 m), so the tail no longer looks small beside the body.
    const ts = [
      [0.9, 1.94, -3.6, -6.567, 0.05],
      [1.65, 1.94, -3.85, -6.36, 0.04],
      [3.6, 1.94, -5.0, -5.9, 0.014],
    ];
    wing(
      ad,
      ts.map(([x, y, a, b, h]) => [side * x - tp[0], y - tp[1], a - tp[2], b - tp[2], h]),
      paint,
    );
    outline(
      ad,
      ts.map(([x, y, a]) => [side * x - tp[0], y - tp[1] + 0.016, a - tp[2]]),
      0.006,
      edge,
      false,
    );
    ad.finish();
    bindings.push({
      node: tail.name,
      source: side === 1 ? 'tailLeft' : 'tailRight',
      property: 'rotation',
      axis: 'x',
      scale: 1,
    });
    const height = (4.38 - 2.18) / Math.cos((19 * Math.PI) / 180),
      fg = group(root, `F35-fin-${side}`, [side * 1.42, 2.18, -2.45]);
    fg.rotation.z = (-side * 19 * Math.PI) / 180;
    const fd = detailKit(fg, fg.name);
    // Airfoil-section fin (about 5 % thick at the root) so it reads edge-on from ahead/behind.
    finSlab(
      fd,
      [
        [-0.08, 0.07, -1.87, 0.06],
        [0.12, -0.05, -1.84, 0.058],
        [height, -1.93, -2.92, 0.018],
      ],
      paint,
    );
    outline(
      fd,
      [
        [0, 0, 0],
        [0, height, -1.93],
        [0, height, -2.92],
      ],
      0.015,
      edge,
      false,
    );
    // Electroluminescent formation-light strip on the fin's outer face, parallel to the leading
    // edge (JPO side view, Komatsu photographs). Fin-local +x is outboard on the left fin.
    fd.rod([side * 0.0375, 0.6, -0.8], [side * 0.033, 1.4, -1.48], 0.009, formation);
    const rg = group(fg, `F35-rudder-${side}`, [0, 0.12, -1.84]),
      rd = detailKit(rg, rg.name);
    finSlab(
      rd,
      [
        [0, 0, -0.5, 0.025],
        [height - 0.12, -1.08, -1.52, 0.01],
      ],
      edge,
      true,
    );
    rd.finish();
    mountHinge(rg, [0, 1, 0], [0, height - 0.12, -1.08]);
    bindings.push({
      node: rg.name,
      source: 'yawInput',
      property: 'rotation',
      axis: 'y',
      scale: 0.35,
    });
    // Exterior operator identifiers are supplied by the selected livery.
    fd.finish();
    d.box(
      [0.045, 0.025, 0.17],
      [side * 5.31, 2.016, -1.22],
      side === 1
        ? mat('F35-red', '#e34439', { emissive: '#b32118', emissiveIntensity: 0.4 })
        : mat('F35-green', '#53bc85', { emissive: '#158d4d', emissiveIntensity: 0.4 }),
    );
  }
  // F135 axisymmetric nozzle, no vectoring: 15 flat outer flaps hinged at a band 0.3 m aft of
  // the body, 1.25 m across at the base and 0.92 m at the exit (JPO plan view; it was 1.36 m),
  // a saw-toothed exit lip and dark flap seams (Komatsu nozzle close-ups). Inside: the liner,
  // the exhaust cone and the afterburner flame holder behind the turbine disc that the
  // articulation pass adds at z -4.33.
  const flaps = 15,
    axisY = 1.8,
    // Flap corners (even) and flap middles (odd) on a flat-sided ring of corner radius r.
    flapRing = (r, z, lip = 0) =>
      Array.from({ length: flaps * 2 }, (_, i) => {
        const a = Math.PI / 2 + ((i - 1) * Math.PI) / flaps,
          rr = i % 2 ? r * Math.cos(Math.PI / (flaps * 2)) : r;
        return [Math.cos(a) * rr, axisY + Math.sin(a) * rr, z + (i % 2 ? -lip : lip)];
      }),
    shroud = [flapRing(0.625, -4.3), flapRing(0.6, -4.62), flapRing(0.462, -5.0, 0.035)],
    liner = shroud.map((ring) =>
      ring.map(([x, y, z]) => [x * 0.93, axisY + (y - axisY) * 0.93, z]),
    );
  skin(d, shroud, nozzle);
  skin(d, liner, lining);
  skin(d, [shroud.at(-1), liner.at(-1)], nozzle);
  sheet(
    d,
    liner[0].map(([x, y]) => [x, y, -4.31]),
    lining,
    [0, 0, -1],
  );
  // Flap seams and the hinge band.
  for (let i = 0; i < flaps * 2; i += 2)
    outline(
      d,
      shroud.map((ring) => {
        const [x, y, z] = ring[i];
        return [x * 1.008, axisY + (y - axisY) * 1.008, z];
      }),
      0.006,
      dark,
      false,
    );
  outline(
    d,
    shroud[1].map(([x, y, z]) => [x * 1.008, axisY + (y - axisY) * 1.008, z]),
    0.006,
    dark,
  );
  // Exhaust cone, afterburner spray bars and flame-holder ring.
  d.add(new T.ConeGeometry(0.17, 0.26, 16, 1, true).rotateX(-Math.PI / 2), lining, [
    0,
    axisY,
    -4.44,
  ]);
  // The spray bars run from inside the cone out through the liner. They stopped 3 cm short of
  // both, so bars and flame-holder ring hung in the jet pipe touching nothing.
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4;
    d.rod(
      [Math.cos(a) * 0.08, axisY + Math.sin(a) * 0.08, -4.42],
      [Math.cos(a) * 0.585, axisY + Math.sin(a) * 0.585, -4.42],
      0.014,
      dark,
    );
  }
  outline(
    d,
    Array.from({ length: 32 }, (_, j) => [
      Math.cos((j * Math.PI) / 16) * 0.34,
      axisY + Math.sin((j * Math.PI) / 16) * 0.34,
      -4.47,
    ]),
    0.022,
    dark,
  );
  // The body's trailing edge overlaps the shroud base in 24 large saw teeth.
  for (let j = 0; j < 24; j++) {
    const a0 = (j * Math.PI) / 12,
      a1 = ((j + 1) * Math.PI) / 12,
      am = (a0 + a1) / 2,
      at = (a, r, z) => [Math.cos(a) * r, axisY + Math.sin(a) * r, z];
    sheet(d, [at(a0, 0.662, -4.35), at(a1, 0.662, -4.35), at(am, 0.617, -4.5)], paint, [
      Math.cos(am),
      Math.sin(am),
      -0.6,
    ]);
  }
  // Faceted EOTS enclosure under the forward nose: optical housing only. It hangs about 8 to
  // 14 cm under the keel (JPO side view); at 20 cm it read as a chin.
  loft(
    d,
    [
      {
        z: 7.65,
        points: [
          [-0.12, 1.33],
          [0.12, 1.33],
          [0.09, 1.24],
          [-0.09, 1.24],
        ],
      },
      {
        z: 7.16,
        points: [
          [-0.2, 1.3],
          [0.2, 1.3],
          [0.15, 1.16],
          [-0.15, 1.16],
        ],
      },
      {
        z: 6.95,
        points: [
          [-0.16, 1.27],
          [0.16, 1.27],
          [0.12, 1.2],
          [-0.12, 1.2],
        ],
      },
    ],
    sensor,
  );
  // Main legs hang from the fuselage side under the wing root: about 3.7 m track (front photos).
  for (const [name, x, z, r, w, top] of [
    ['left', 1.84, -0.6, 0.37, 0.25, 1.94],
    ['right', -1.84, -0.6, 0.37, 0.25, 1.94],
    ['nose', 0, 5.65, 0.27, 0.18, 1.2],
  ]) {
    const g = group(root, `F35-gear-${name}`, [x, top, z]),
      gd = detailKit(g, g.name);
    gd.rod([0, 0, 0], [0, r - top, 0], name === 'nose' ? 0.045 : 0.065, metal);
    gd.rod([0, -0.1, -0.45], [0, r - top + 0.1, 0], 0.032, metal);
    gd.add(new T.CylinderGeometry(r, r, w, 28).rotateZ(Math.PI / 2), dark, [0, r - top, 0]);
    gd.add(new T.CylinderGeometry(r * 0.58, r * 0.58, w + 0.012, 24).rotateZ(Math.PI / 2), metal, [
      0,
      r - top,
      0,
    ]);
    // Each door hangs from the skin above it: the nose door's top is inside the keel, and the
    // main doors run 3 cm into the wing root (they stopped 2.5 cm under it).
    gd.box(
      name === 'nose' ? [0.025, 0.54, 0.7] : [0.025, 0.6, 0.8],
      [name === 'right' ? -0.2 : 0.2, name === 'nose' ? -0.18 : -0.24, -0.18],
      paint,
    );
    gd.finish();
    bindings.push(
      {
        node: g.name,
        source: 'gear',
        property: 'rotation',
        axis: 'x',
        scale: Math.PI / 2,
        offset: -Math.PI / 2,
      },
      { node: g.name, source: 'gear', property: 'position', axis: 'y', scale: -0.6, offset: 0.6 },
      { node: g.name, source: 'gearExposed', property: 'visible', scale: 1 },
    );
  }
  // Selected flush RAM panel edges sit on the actual loft; avoid invented all-over rivet grids.
  // Body half-profile, spine to keel, aft of the intakes: the skin is linear between stations.
  const stationRows = stations.map((_, i) =>
    ['crown', 'shoulder', 'flank', 'belly'].flatMap((piece, n) => {
      const row = rows[piece][rows[piece].length - stations.length + i];
      return n ? row.slice(1) : row;
    }),
  );
  const profileAt = (z) => {
    const i = Math.max(
        0,
        stations.findIndex((r, k) => k < stations.length - 1 && z <= r.z && z >= stations[k + 1].z),
      ),
      t = Math.max(0, Math.min(1, (stations[i].z - z) / (stations[i].z - stations[i + 1].z)));
    return stationRows[i].map((p, k) => [
      lerp(p[0], stationRows[i + 1][k][0], t),
      lerp(p[1], stationRows[i + 1][k][1], t),
    ]);
  };
  /** Height where the profile, walked from its first point, first reaches |x|. */
  const reach = (points, x) => {
    for (let k = 0; k < points.length - 1; k++) {
      const [x0, y0] = points[k],
        [x1, y1] = points[k + 1];
      if ((x - x0) * (x - x1) <= 0 && x0 !== x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
    return points.at(-1)[1];
  };
  const topPoint = (x, z) => [x, reach(profileAt(z), Math.abs(x)) + 0.008, z];
  // Half-breadth of the nose flank (the facet from the shoulder down to the chine) at a height.
  const flankX = (y, z) => {
    const i = Math.max(
        0,
        fore.findIndex((r, j) => j < fore.length - 1 && z <= r.z && z >= fore[j + 1].z),
      ),
      t = (fore[i].z - z) / (fore[i].z - fore[i + 1].z),
      [p, q] = [1, 2].map((k) =>
        fore[i].points[k].map((v, n) => v + (fore[i + 1].points[k][n] - v) * t),
      );
    return p[0] + ((q[0] - p[0]) * (p[1] - y)) / (p[1] - q[1]);
  };
  for (const side of [-1, 1]) {
    outline(
      d,
      [
        [side * 0.22, 3.42],
        [side * 0.22, 2.85],
        [side * 0.08, 2.7],
        [side * 0.08, 1.9],
        [side * 0.2, 1.76],
        [side * 0.2, 1.08],
      ].map(([x, z]) => topPoint(x, z)),
      0.004,
      edge,
      false,
    );
    for (const z of [2.2, 0.7, -0.8])
      outline(
        d,
        [
          [-0.2, 0.22],
          [0, 0.32],
          [0.2, 0.22],
          [0.2, -0.22],
          [0, -0.32],
          [-0.2, -0.22],
        ].map(([x, dz]) => topPoint(side * (1.13 + x), z + dz)),
        0.0035,
        edge,
      );
    // The rescue stencil lies on the canted, tapering nose flank: laid back with the facet and
    // turned along the taper, 5 mm proud. Upright at a fixed 0.603 m it stood 6 to 10 cm off
    // the skin and cast its own shadow on it.
    const stencil = d.text(
      'RESCUE',
      [side * (flankX(2.13, 6.68) + 0.005), 2.13, 6.68],
      0.065,
      side * (Math.PI / 2 - Math.atan((flankX(2.13, 6.53) - flankX(2.13, 6.83)) / 0.3)),
      edge,
    );
    stencil.rotation.order = 'YXZ';
    stencil.rotation.x = -Math.atan((flankX(2.1, 6.68) - flankX(2.16, 6.68)) / 0.06);
    // A small access panel on the shoulder over the bump.
    outline(
      d,
      [
        [2.24, 5.9],
        [2.36, 5.75],
        [2.24, 5.6],
      ].map(([y, z]) => [side * (xAtHeight(bumpAt(z).slice(0, 3), y) + 0.004), y, z]),
      0.005,
      edge,
    );
  }
  // Underside counterpart of topPoint, 8 mm below the skin.
  const bottomPoint = (x, z) => [x, reach(profileAt(z).reverse(), Math.abs(x)) - 0.008, z];
  const lift = ([x, y, z], dy) => [x, y + dy, z];
  // Two internal weapons bays, each closed by an inner and an outer door whose ends are
  // saw-toothed (JPO side view; Komatsu photographs with the doors open).
  for (const side of [-1, 1]) {
    const saw = (z, from, to, depth) =>
      Array.from({ length: 7 }, (_, k) => [from + ((to - from) * k) / 6, z + (k % 2 ? depth : 0)]);
    outline(
      d,
      [...saw(3.35, 0.12, 0.86, 0.15), ...saw(-0.45, 0.86, 0.12, -0.15)].map(([x, z]) =>
        bottomPoint(side * x, z),
      ),
      0.004,
      edge,
    );
    outline(
      d,
      [
        [0.49, 3.35],
        [0.49, -0.45],
      ].map(([x, z]) => bottomPoint(side * x, z)),
      0.0035,
      edge,
      false,
    );
  }
  // F-35A internal GAU-22/A: a long low fairing on the left shoulder from just behind the
  // intake to the wing root, the port door at its front and gun-gas louvres on its rear (JPO
  // plan and side views; tanker-boom photograph from above).
  const gunRise = (x, z) => {
      const s = Math.max(0, Math.min(1, (3.62 - z) / 0.35, (z - 1.22) / 0.3)),
        u = (x - 1.4) / 0.13;
      return 0.065 * s * Math.max(0, 1 - u * u) - 0.004;
    },
    onGun = (x, z, above = 0) => lift(topPoint(x, z), gunRise(x, z) + above);
  const gun = [3.62, 3.45, 3.1, 2.4, 1.7, 1.38, 1.22].map((z) =>
    Array.from({ length: 7 }, (_, k) => onGun(1.4 + ((k - 3) / 3) * 0.13, z)),
  );
  for (let i = 0; i < gun.length - 1; i++)
    for (let k = 0; k < 6; k++)
      quad(d, gun[i][k], gun[i + 1][k], gun[i + 1][k + 1], gun[i][k + 1], paint, [0, 1, 0]);
  outline(
    d,
    [
      [1.33, 3.52],
      [1.47, 3.52],
      [1.5, 3.36],
      [1.4, 3.26],
      [1.3, 3.36],
    ].map(([x, z]) => onGun(x, z, 0.004)),
    0.004,
    edge,
  );
  for (let k = 0; k < 7; k++) {
    const z = 2.1 - k * 0.1;
    outline(
      d,
      [1.31, 1.35, 1.4, 1.45, 1.49].map((x) => onGun(x, z, 0.003)),
      0.009,
      dark,
      false,
    );
  }
  // Two louvred grille panels on the right shoulder (JPO plan view).
  for (const [front, back] of [
    [3.56, 3.2],
    [2.78, 2.3],
  ]) {
    outline(
      d,
      [
        [-1.42, front],
        [-1.6, front],
        [-1.6, back],
        [-1.42, back],
      ].map(([x, z]) => lift(topPoint(x, z), 0.002)),
      0.004,
      edge,
    );
    for (let z = front - 0.04; z > back + 0.02; z -= 0.055)
      d.rod(lift(topPoint(-1.445, z), 0.001), lift(topPoint(-1.575, z), 0.001), 0.009, dark);
  }
  // AN/AAQ-37 distributed-aperture windows: above the nose and behind the canopy, under the
  // nose and the aft body, and one each side of the nose.
  // Each window sits 3 to 4 mm proud of the skin under it.
  const das = (points, normal) => sheet(d, points, sensor, normal);
  const noseTop = (x, z) => {
      const f = foreAt(z);
      return reach([f[0], f[1], f[2]], x) + 0.004;
    },
    noseBottom = (x, z) => {
      const f = foreAt(z);
      return reach([f[6], f[5], f[4]], x) - 0.004;
    };
  das(
    [
      [-0.06, noseTop(0.06, 7.7), 7.7],
      [0.06, noseTop(0.06, 7.7), 7.7],
      [0.07, noseTop(0.07, 7.56), 7.56],
      [-0.07, noseTop(0.07, 7.56), 7.56],
    ],
    [0, 1, 0.3],
  );
  // On the dorsal spine behind the canopy, which stands about 2.95 m high here.
  das(
    [
      [-0.06, 2.952, 4.1],
      [0.06, 2.952, 4.1],
      [0.06, 2.959, 3.92],
      [-0.06, 2.959, 3.92],
    ],
    [0, 1, 0],
  );
  das(
    [
      [-0.06, noseBottom(0.06, 6.58), 6.58],
      [0.06, noseBottom(0.06, 6.58), 6.58],
      [0.06, noseBottom(0.06, 6.42), 6.42],
      [-0.06, noseBottom(0.06, 6.42), 6.42],
    ],
    [0, -1, 0],
  );
  das(
    [
      [-0.07, -1.9],
      [0.07, -1.9],
      [0.07, -2.08],
      [-0.07, -2.08],
    ].map(([x, z]) => lift(bottomPoint(x, z), 0.005)),
    [0, -1, 0],
  );
  // On the lower nose flank, which leans in under the chine: a flat diamond on the facet from
  // the chine to the lower flank point, 6 mm proud.
  for (const side of [-1, 1]) {
    const f = foreAt(6.92),
      slope = (f[3][0] - f[4][0]) / (f[3][1] - f[4][1]),
      x0 = xAtHeight([f[3], f[4]], 1.62) + 0.006;
    das(
      [
        [1.69, 6.92],
        [1.62, 6.99],
        [1.55, 6.92],
        [1.62, 6.85],
      ].map(([y, z]) => [side * (x0 + slope * (y - 1.62)), y, z]),
      [side, -0.35, 0],
    );
  }
  d.finish();
  const { stations: controlStations, hud, ...interior } = f35Cockpit(root, { metal }, canopy);
  Object.assign(interior.derived, {
    pitchDeflection: { op: 'multiply', args: ['pitchInput', 0.32] },
    rollDeflection: { op: 'multiply', args: ['rollInput', 0.13] },
    tailLeft: { op: 'subtract', args: ['pitchDeflection', 'rollDeflection'] },
    tailRight: { op: 'add', args: ['pitchDeflection', 'rollDeflection'] },
    flapDeflection: { op: 'multiply', args: ['flapPosition', -0.38] },
    aileronDeflection: { op: 'multiply', args: ['rollInput', 0.28] },
    flaperonLeft: { op: 'subtract', args: ['flapDeflection', 'aileronDeflection'] },
    flaperonRight: { op: 'add', args: ['flapDeflection', 'aileronDeflection'] },
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...f35Frame(), controlStations },
    enginePoints: [{ id: 'engine-1', position: [0, 1.8, -4.35] }],
    visual: {
      rotors: [],
      gearNodes: [],
      flaps: [],
      ailerons: [],
      animation: { bindings },
      interior,
      hud,
    },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

function f35Cockpit(root, m, canopy) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'F35-cabin'),
    bindings = [],
    derived = {
      gearDown: { op: 'greater', args: ['gear', 0.999] },
      gearExposed: { op: 'greater', args: ['gear', 0.02] },
    };
  // One smooth black pod round the display, over charcoal walls and black consoles (the public
  // cockpit mock-up's photograph).
  const face = mat('F35-panel', '#2e3235', { roughness: 0.75, side: T.DoubleSide }),
    wall = mat('F35-wall', '#3b4145', { roughness: 0.85, side: T.DoubleSide }),
    sill = mat('F35-sill', '#2a2e31', { roughness: 0.75, side: T.DoubleSide }),
    deckBlack = mat('F35-console', '#212528', { roughness: 0.85, side: T.DoubleSide }),
    floorGrey = mat('F35-floor', '#3d4347', { roughness: 0.9, side: T.DoubleSide }),
    cowl = mat('F35-cowl', '#232628', { roughness: 0.92, side: T.DoubleSide }),
    black = mat('F35-case', '#181b1d', { roughness: 0.7 });
  root.userData.cabinLining = {
    frame: '#262a2d',
    ceiling: '#30363a',
    wall: '#3b4145',
    floor: '#3d4347',
  };
  const sources = {
    gear: { component: 'aircraftState', path: ['gearPosition'] },
    flapPosition: { component: 'aircraftState', path: ['flapPosition'] },
  };
  for (const [k, v] of [
    ['pitchInput', 'pitch'],
    ['rollInput', 'roll'],
    ['yawInput', 'yaw'],
    ['power', 'power'],
  ])
    sources[k] = { component: 'aircraftInput', path: [v] };
  // The panel stands an arm's length from the eye. The pod's outline, from the pilot's left over
  // the top: rounded shoulders, broader below.
  const z = 6.38,
    half = [
      [0.372, 2.4],
      [0.358, 2.46],
      [0.345, 2.55],
      [0.334, 2.63],
      [0.315, 2.676],
      [0.28, 2.697],
      [0.15, 2.702],
    ],
    pod = [...half, ...half.map(([x, y]) => [-x, y]).reverse()],
    over = pod.slice(1, -1);
  sheet(
    d,
    [...pod, [-0.36, 2.35], [0.36, 2.35]].map(([x, y]) => [x, y, z]),
    face,
    [0, 0, -1],
  );
  // The coaming runs from the pod to the tip of the windscreen, sill to sill under the glass.
  windscreenHood(
    d,
    canopy,
    [
      [z, 2.715],
      [6.5, 2.7],
      [6.7, 2.625],
      [6.9, 2.53],
      [7.08, 2.43],
      [7.2, 2.375],
    ],
    cowl,
    { brow: over.map(([x, y]) => [x, y, z]), deck: 2.35, count: 41 },
  );
  // Its thick rolled lip stands just proud of the display.
  hood(d, {
    edge: over,
    z,
    over: 0.026,
    thick: 0.02,
    front: over.map(([x, y]) => [x * 0.99, y + 0.012, z + 0.03]),
    material: cowl,
  });

  // The tub: walls leaning in to a flat sill rail, consoles running up to the panel.
  const rails = canopy
    .filter(([at]) => at <= 6.9 && at >= 4.8)
    .map(([at, w, y]) => [at, w - 0.012, y])
    .reverse();
  const cell = fighterCell(cabin, d, {
    rails,
    floor: 1.72,
    deck: 2.02,
    outer: 0.455,
    foot: 0.44,
    inner: 0.27,
    z: { aft: 4.95, seat: 5.25, console: 6.37, front: 6.84 },
    ledge: {
      wide: (at) => 0.07 - 0.02 * Math.max(0, Math.min(1, (at - 5.9) / 0.45)),
      drop: 0.026,
      lip: 0.055,
    },
    paint: { wall, sill, deck: deckBlack, floor: floorGrey, bulkhead: wall },
  });
  for (const side of [-1, 1]) {
    for (const zz of [5.3, 5.8])
      sillLug(cell.trim, cell.ledgeAt(side, zz, 0.03), m.metal, black, 0.75);
    // The pod's returns to the walls, and its foot down to the console.
    sheet(
      d,
      [
        [side * 0.28, 2.02],
        [side * 0.45, 2.02],
        [side * 0.385, 2.34],
        [side * 0.382, 2.4],
        [side * 0.424, 2.43],
        [side * 0.428, 2.455],
        [side * 0.35, 2.47],
        [side * 0.355, 2.36],
        [side * 0.28, 2.36],
      ].map(([x, y]) => [x, y, z + 0.004]),
      face,
      [0, 0, -1],
    );
  }
  cell.trim.finish();
  // The deck behind the seat, up to the canopy's tail.
  const tail = [4.95, 4.8, 4.62].map((zz) => {
    const [, x, y] = between([[4.45, 0.013, 2.96], ...rails], zz);
    return [x, y - 0.02, zz];
  });
  sheet(d, [...tail, ...tail.map(([x, y, zz]) => [-x, y, zz]).reverse()], deckBlack, [0, 1, 0]);

  // The panoramic display: a 20 by 8 inch active area (JPO), two touch screens side by side with
  // a menu strip across the top and windows of the pilot's choosing below. `portal` takes
  // millimetres from the middle, x to the pilot's right and y down.
  const middle = 2.56,
    glass = z - 0.004;
  glassScreen(cabin, 'F35-PCD-frame', {
    at: [0, middle, glass],
    size: [0.516, 0.211],
    bezel: { width: 0.014, depth: 0.015, colour: '#1b1f22' },
  });
  const portals = [];
  const portal = (name, x, y, w, h, options) => {
    portals.push([x, y, w, h]);
    glassScreen(cabin, `F35-${name}`, {
      at: [-x / 1000, middle - y / 1000, glass - 0.0045],
      size: [w / 1000, h / 1000],
      style: 'fighter',
      bezel: false,
      ...options,
    });
  };
  // The situation display is the pilot's moving map, so it is declared first.
  portal('TSD', -94, 9, 180, 182, { page: 'hsd' });
  portal('status', -219, -37, 64, 90, { page: 'status', title: 'FCS' });
  portal('CNI', -219, 55.5, 64, 89, {
    page: 'text',
    lines: ['CNI', 'COM A 251.6', 'COM B 131.2', 'TCN   57X', 'IFF   M4', 'ILS  109.5'],
  });
  portal('EFI', 65, -20, 123, 124, { page: 'pfd' });
  portal('fuel', 34, 72, 61, 56, { page: 'status', title: 'FUEL' });
  portal('stores', 96.5, 72, 60, 56, {
    page: 'text',
    lines: ['STORES', 'SAFE', 'L BAY  2', 'R BAY  2', 'GUN  180'],
  });
  portal('engine', 191, -37, 123, 90, { page: 'engine', engine: 'fighter' });
  portal('sensor', 191, 55.5, 123, 89, { page: 'radar' });
  const screen = (name, y, size, options) =>
    controlPanel(cabin, `F35-PCD${name}`, {
      at: [0, middle + y, glass],
      rotation: [0, 0, 0],
      size,
      screws: false,
      look: { ...CONSOLE, face: '#070a0c', line: '#070a0c' },
      ...options,
    });
  // The dark glass with a thin line round every window; the menu strip has the finer print.
  screen('', 0, [0.516, 0.211], {
    thick: 0.002,
    density: 0.5,
    draw: () =>
      artLine([0, -84], [0, 104], 1.6, '#1d2226') +
      portals.map(([x, y, w, h]) => artBox(x, y, w + 1.8, h + 1.8, '#3d4c53')).join(''),
  });
  screen('-menu', 0.0915, [0.508, 0.017], {
    thick: 0.0036,
    density: 1.5,
    draw: () =>
      ['FUEL', 'ENG', 'STOR', 'ICAWS', 'CNI', 'FCS', 'TSD', 'EFI', 'DAS', 'TFLIR']
        .map((label, i) => {
          const x = (i < 5 ? -228 : 26) + (i % 5) * 50.5;
          return (
            artBox(x, 0, 47, 14, '#33434a') +
            artBox(x, 0, 45.4, 12.4, '#0d1519') +
            artText(label, x, 0, 7.4, { fill: i === 6 ? '#7fe08e' : '#cfe0e2' })
          );
        })
        .join(''),
  });

  // Under it, lying back on the pedestal: the standby display with its keypad, the landing gear
  // handle to its left and the parking brake to its right.
  const lay = 0.35,
    [c, sn] = [Math.cos(lay), Math.sin(lay)],
    base = [0, 2.256, 6.344],
    /** A point of the pedestal's sloping face, `v` up it and `out` toward the pilot. */
    slope = (x, v, out = 0) => [x, base[1] + v * c + out * sn, base[2] + v * sn - out * c],
    lying = [lay, 0, 0];
  d.add(place(new T.BoxGeometry(0.35, 0.206, 0.05), slope(0, 0, -0.025), lying), face);
  d.box([0.2, 0.44, 0.11], [0, 1.94, 6.4], face);
  controlPanel(cabin, 'F35-standby-unit', {
    at: slope(0, 0.008),
    rotation: lying,
    size: [0.186, 0.12],
    thick: 0.012,
    density: 0.95,
    look: { ...CONSOLE, face: '#1b1f21' },
    draw: () => {
      let art = '';
      for (let i = 0; i < 8; i++)
        for (const y of [-51, 51]) art += keyArt(-73.5 + i * 21, y, 14, 8, '', { cap: '#9aa2a3' });
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'ENT'].forEach((label, i) => {
        art += keyArt(-74 + (i % 3) * 22, -30.5 + Math.floor(i / 3) * 20.5, 17, 15, label, {
          cap: '#b9c0bf',
          size: label.length > 1 ? 6 : 9.5,
        });
      });
      return art + artBox(38, 0, 95, 82, '#0a0d0e');
    },
  });
  glassScreen(cabin, 'F35-standby', {
    at: slope(-0.038, 0.008, 0.0134),
    rotation: lying,
    size: [0.089, 0.076],
    page: 'standby',
    style: 'fighter',
    bezel: false,
  });
  controlPanel(cabin, 'F35-pedestal', {
    at: slope(0, -0.076),
    rotation: lying,
    size: [0.186, 0.044],
    look: CONSOLE,
    rows: ['k:PCD k:FLOOD t:DAY k:HMD k:PANEL'],
    screws: false,
  });

  // Consoles, forward to aft; what the simulation works are stations (end of this function).
  const bank = (side, list) =>
    consolePanels(
      cabin,
      `F35-console-${side > 0 ? 'left' : 'right'}`,
      { x: side * 0.362, y: 2.02, front: 6.365, width: 0.178, look: CONSOLE },
      list,
    );
  bank(1, [
    [
      0.21,
      {
        title: 'ENGINE - FLCS',
        rows: [
          { row: 'x', h: 2 },
          { row: 'b:RESET c:IPP_ON/green k:TRIM', h: 1.2 },
        ],
      },
    ],
    [0.34, { rows: [], draw: throttleSlots([0], 210) }],
    [0.15, { title: 'COMM', rows: ['k:COM_A k:COM_B k:ICS', 't:XMT K:CRYPTO t:GUARD'] }],
    [0.14, { title: 'FUEL', rows: ['K:XFER t:AAR g:DUMP'] }],
    [0.13, { title: 'ELEC', rows: ['t:BATT t:GEN o:AIR'] }],
    [0.12, { rows: [] }],
  ]);
  bank(-1, [
    [
      0.2,
      {
        rows: [
          { row: 'x', h: 2 },
          { row: 'k:TEMP K:AIR t:DEFOG', h: 1.3 },
        ],
      },
    ],
    [0.33, { rows: [] }],
    [0.27, { rows: [] }],
    [0.15, { title: 'LIGHTS', rows: ['k:CONSOLE k:FORM t:POS'] }],
    [0.14, { title: 'OXYGEN', rows: ['K:SUPPLY d:PRESS t:FLOW'] }],
  ]);
  // The arm rest behind the side stick.
  d.add(place(roundedBox([0.095, 0.045, 0.24], 0.016), [-0.362, 2.048, 5.7]), deckBlack);
  for (const side of [-1, 1]) {
    const on = (name, zz, y, options) =>
      wallPanel(cabin, `F35-wall-${name}-${side}`, side, cell.wallAt(side, zz, y), {
        out: 0.006,
        look: { ...CONSOLE, face: '#31373b', edge: '#272c2f' },
        ...options,
      });
    // The wall twists forward of the seat: these two stand off it on their edges.
    on('vent', 6.25, 2.14, { size: [0.1, 0.1], rows: ['o:AIR'], out: 0.014 });
    on('forward', 6.06, 2.14, { size: [0.18, 0.12], rows: [], out: 0.014 });
    on(
      'aft',
      5.61,
      2.2,
      side > 0
        ? { size: [0.38, 0.2], draw: breakers(12, 6) }
        : { size: [0.38, 0.2], title: 'STOWAGE', rows: [] },
    );
  }

  // Martin-Baker US16E: black mesh cushions, the striped loop between the thighs.
  const seatAt = [0, 2.13, 5.62],
    sg = group(cabin, 'F35-US16E-seat', seatAt),
    sd = detailKit(sg, sg.name);
  crewSeat(sd, 'martin', {
    floor: seatAt[1] - 1.72,
    palette: {
      cushion: mat('F35-seat', '#33383a', { roughness: 0.96 }),
      shell: mat('F35-seat-shell', '#24282a', { roughness: 0.75 }),
      strap: mat('F35-harness', '#5d6358', { roughness: 0.95 }),
    },
  });
  sd.finish();
  const stick = group(cabin, 'F35-stick', [-0.362, 2.045, 5.975]),
    st = detailKit(stick, stick.name);
  f35StickGeometry(st);
  st.finish();
  // The side stick's raised block on the right console.
  d.add(place(roundedBox([0.095, 0.03, 0.13], 0.008), [-0.362, 2.034, 5.98]), black);
  bindings.push(
    { node: stick.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.08 },
    { node: stick.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.08 },
  );
  const throttle = group(cabin, 'F35-throttle', [0.362, 2.02, 5.97]),
    td = detailKit(throttle, throttle.name);
  f35ThrottleGeometry(td);
  td.finish();
  bindings.push({
    node: throttle.name,
    source: 'power',
    property: 'rotation',
    axis: 'x',
    scale: 0.6,
    offset: -0.3,
  });
  for (const side of [-1, 1]) {
    const g = group(cabin, `F35-pedal-${side}`, [side * 0.182, 1.85, 6.5]),
      gd = detailKit(g, g.name);
    pedalGeometry(gd, { style: 'fighter', side, drop: 0.06, scale: 0.95, lean: 0.36 });
    gd.finish();
    bindings.push({
      node: g.name,
      source: 'yawInput',
      property: 'position',
      axis: 'z',
      scale: -side * 0.06,
    });
  }
  const lamp = group(cabin, 'F35-gear-lamp', slope(0.132, -0.082, 0.002)),
    ld = detailKit(lamp, lamp.name);
  lamp.rotation.x = lay;
  ld.box([0.011, 0.011, 0.004], [0, 0, 0], d.green);
  ld.finish();
  bindings.push({
    node: lamp.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  d.finish();
  // Where the real controls are (public mock-up and demonstrator photographs): the gear handle
  // on the left of the centre pedestal beside the standby display, the parking brake handle on
  // its right, speed brake on the throttle grip, the flap override and the engine start switch
  // forward on the left console, the canopy switch forward on the right console.
  const top = [Math.PI / 2, 0, 0],
    plate = (x, zz) => [x, 2.0245, zz];
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      scale: 0.8,
      at: slope(0.134, 0.004, 0.001),
      rotation: lying,
      label: 'LDG GEAR',
      labelAt: [0, 0.052, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'brake',
      style: 'tee',
      scale: 0.85,
      at: slope(-0.134, 0.004, 0.001),
      rotation: lying,
      label: 'PARK BRK',
      labelAt: [0, 0.045, -0.002],
      labelHeight: 0.0065,
    },
    {
      action: 'speedBrake',
      style: 'slider',
      parent: 'F35-throttle',
      at: [0.351, 2.156, 5.96],
      rotation: [Math.PI / 2 - 0.15, 0, 0],
    },
    {
      action: 'flaps',
      style: 'toggle',
      scale: 1.2,
      at: plate(0.325, 6.275),
      rotation: top,
      label: 'FLAPS',
      labelAt: [0, 0.034, -0.002],
    },
    {
      action: 'engine',
      style: 'guarded',
      at: plate(0.4, 6.275),
      rotation: top,
      label: 'ENG START',
      labelAt: [0, 0.036, -0.002],
    },
    {
      action: 'canopy',
      style: 'paddle',
      scale: 1.3,
      at: plate(-0.362, 6.285),
      rotation: top,
      label: 'CANOPY',
      labelAt: [0, 0.036, -0.002],
    },
  ];
  return {
    nodes: ['cockpit'],
    sources,
    derived,
    bindings,
    stations,
    // No combiner: the F-35 flies with a helmet display, 40° by 30°, its symbols on the visor,
    // where the client draws them in front of the eye wherever the pilot looks.
    hud: { display: 'helmet', profile: 'us-gen5', field: [40, 30] },
  };
}

/** F-35 side-stick: a slim grip with a forward-hooked head on a short booted pedestal, raked
 * forward and canted inboard. Thumb switches on the inboard (+X) flank, trigger in front. */
function f35StickGeometry(d) {
  const P = partPalette();
  d.add(
    lathe(
      [
        [0, -0.006],
        [0.03, -0.006],
        [0.03, 0.002],
        [0.026, 0.006],
        [0, 0.006],
      ],
      18,
    ),
    P.steel,
  );
  d.add(
    lathe(
      [
        [0, 0.004],
        [0.024, 0.004],
        [0.022, 0.014],
        [0.017, 0.02],
        [0.016, 0.028],
        [0.012, 0.035],
        [0.011, 0.042],
        [0, 0.042],
      ],
      18,
      28,
    ),
    P.tread,
  );
  const mount = (g) => place(g, [0, 0.038, 0], [0.12, 0, -0.07]);
  const rows = [
    [0, 0, 0.015, 0.018, 2.2],
    [0.02, 0.002, 0.017, 0.021, 2.2],
    [0.06, 0.004, 0.0175, 0.022, 2.2],
    [0.095, 0.006, 0.018, 0.023, 2.3],
    [0.115, 0.012, 0.02, 0.028, 2.5],
    [0.132, 0.018, 0.021, 0.031, 2.6],
    [0.145, 0.02, 0.017, 0.026, 2.4],
    [0.15, 0.02, 0.009, 0.014, 2.2],
  ];
  d.add(
    mount(loftUp(rows.map(([y, cz, rx, rz, p]) => ({ y, points: contour(0, cz, rx, rz, 18, p) })))),
    P.grip,
  );
  d.add(
    mount(
      tube(
        [
          [0, 0.106, 0.026],
          [0, 0.097, 0.037],
          [0, 0.083, 0.033],
        ],
        0.005,
        10,
      ),
    ),
    P.black,
  );
  d.add(
    mount(place(new T.CylinderGeometry(0.006, 0.006, 0.007, 14), [0.003, 0.152, 0.014])),
    P.black,
  );
  d.add(
    mount(
      place(new T.SphereGeometry(0.0042, 10, 6), [0.003, 0.156, 0.014], [0, 0, 0], [1, 0.6, 1]),
    ),
    P.black,
  );
  d.add(
    mount(
      place(new T.CylinderGeometry(0.0045, 0.0045, 0.005, 12), [-0.006, 0.149, 0.032], [0.5, 0, 0]),
    ),
    P.red,
  );
  d.add(mount(place(roundedBox([0.006, 0.011, 0.01], 0.002), [0.02, 0.126, 0.004])), P.black);
  d.add(mount(place(roundedBox([0.006, 0.008, 0.008], 0.002), [0.017, 0.14, -0.008])), P.black);
  d.add(
    mount(place(roundedBox([0.012, 0.012, 0.008], 0.002), [0, 0.03, 0.022], [0.3, 0, 0])),
    P.black,
  );
}
/** F-35 throttle (left console): a short lever under a broad, mouse-shaped grip that bulges
 * inboard (-X) under the thumb; switches on the inboard flank, top and front. */
function f35ThrottleGeometry(d) {
  const P = partPalette();
  d.add(place(roundedBox([0.014, 0.07, 0.024], 0.003), [0, 0.035, 0]), P.alloy);
  const rows = [
    [0.06, 0, 0, 0.02, 0.034],
    [0.075, -0.004, 0.004, 0.028, 0.05],
    [0.1, -0.007, 0.008, 0.031, 0.056],
    [0.12, -0.006, 0.006, 0.027, 0.05],
    [0.132, -0.004, 0.002, 0.019, 0.036],
    [0.137, -0.003, 0, 0.009, 0.018],
  ];
  d.add(
    loftUp(rows.map(([y, cx, cz, rx, rz]) => ({ y, points: contour(cx, cz, rx, rz, 18, 2.6) }))),
    P.grip,
  );
  for (const [x, y, z] of [
    [-0.037, 0.1, -0.012],
    [-0.035, 0.1, 0.018],
    [-0.03, 0.118, 0.034],
  ])
    d.add(place(roundedBox([0.008, 0.01, 0.011], 0.002), [x, y, z]), P.black);
  d.add(
    place(
      new T.CylinderGeometry(0.006, 0.006, 0.008, 14),
      [-0.034, 0.088, -0.03],
      [0, 0, Math.PI / 2],
    ),
    P.black,
  );
  d.add(place(new T.CylinderGeometry(0.005, 0.005, 0.006, 14), [-0.01, 0.136, 0.018]), P.black);
  d.add(place(roundedBox([0.014, 0.01, 0.008], 0.002), [0, 0.098, 0.058]), P.black);
  d.add(place(roundedBox([0.01, 0.008, 0.008], 0.002), [0.012, 0.11, 0.054]), P.black);
}
