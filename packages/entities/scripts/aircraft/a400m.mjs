/** A400M Atlas: explicit stations from Airbus's 2025 general-arrangement views.
 * Cockpit layout from Belyakov's ILA2014 and MOD flight-deck photographs. */
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { smoothSurface } from '../surface-normals.mjs';
import { aircraftPanelTools as panelTools } from '../vehicle-interiors.mjs';
import { cockpitBulkhead, cockpitLiner, dashboardCover } from './cockpit-fit.mjs';
import {
  bar,
  flapSelectorGeometry,
  lathe,
  leverGeometry,
  loftUp,
  partPalette,
  place,
  roundedBox,
  contour as superEllipse,
  tube,
} from './cockpit-parts.mjs';
import { instrumentGeometry } from './instrument-geometry.mjs';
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

export const a400Frame = () => ({
  heli: false,
  fighter: false,
  large: true,
  radius: 2.82,
  cy: 3.65,
  ry: 2.55,
  cabinZ: 18.75,
  cabinWidth: 3.0,
  eye: [0.83, 5.42, 18.75],
  panelZ: 19.6,
  floor: 4.05,
});
const rect = (x, y, w, h, z) => [
  [x - w / 2, y - h / 2, z],
  [x + w / 2, y - h / 2, z],
  [x + w / 2, y + h / 2, z],
  [x - w / 2, y + h / 2, z],
];
/** A hinged surface. `fittings(d)` draws what rides on it, in airframe coordinates. */
function hinge(root, name, stations, material, bindings, source, scale, fittings) {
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
  fittings?.(d);
  d.finish();
  for (const n of [...temp.children]) {
    n.traverse((m) => {
      if (m.isMesh) m.geometry.applyMatrix4(inv);
    });
    g.add(n);
  }
  bindings.push({ node: name, source, property: 'rotation', axis: 'x', scale });
  return g;
}
export function buildA400M(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('A400-airframe', '#929b9b', { side: T.DoubleSide }),
    dark = mat('A400-trim', '#28333a', { side: T.DoubleSide }),
    metal = mat('A400-alloy', '#a0a8aa', { metalness: 0.7 }),
    seam = mat('A400-seams', '#626e72'),
    rubber = mat('A400-tires', '#182025'),
    glass = mat('A400-glass', '#accbd1', {
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.16,
    });
  const d = detailKit(root, 'A400-exterior'),
    bindings = [],
    rotors = [],
    enginePoints = [];
  // Side image: nose172px, tail988px, ground322px. Widths cross-checked in top/front.
  const ppm = 816 / 45.1,
    sz = (u) => 22.55 - (u - 172) / ppm,
    sy = (v) => (322 - v) / ppm;
  const stations = [
    [172, 0.025, 267, 264],
    [185, 0.65, 278, 249],
    [200, 1.2, 284, 233],
    [218, 1.45, 291, 216],
    [239, 2.0, 295, 211],
    [259, 2.42, 297, 210],
    [285, 2.75, 300, 209],
    [330, 2.82, 300, 209],
    [390, 2.82, 300, 205],
    [460, 2.82, 300, 199],
    [550, 2.82, 300, 210],
    [630, 2.8, 287, 209],
    [700, 2.6, 266, 205],
    [760, 2.12, 245, 201],
    [810, 1.43, 228, 198],
    [854, 0.75, 212, 198],
    [879, 0.04, 205, 200],
  ];
  // Round Atlas section (head-on photographs): a round nose and barrel; aft of the sponsons the
  // lower body flattens into the broad loading ramp. Index order is unchanged.
  // `dense` samples the same contour at twice the points (the shell's points stay at even indices)
  // for the radome, whose round outline the 14-point shell ring would facet into a V.
  const section = (i, w, bottom, top, dense = false) => {
    const [crown, belly, k] =
        i < 3
          ? i === 2
            ? [2.7, 2.0, 0.56]
            : [2.15, 2.3, 0.45]
          : i < 6
            ? [i < 5 ? 2.9 : 2.65, 2.4, 0.45]
            : i < 11
              ? [2.4, 2.6, 0.46]
              : [2.3, 3.4, 0.55],
      mid = bottom + k * (top - bottom),
      up = (a) => [
        w * Math.pow(Math.sin(a), 2 / crown),
        mid + (top - mid) * Math.pow(Math.cos(a), 2 / crown),
      ],
      down = (a) => [
        w * Math.pow(Math.sin(a), 2 / belly),
        mid - (mid - bottom) * Math.pow(Math.cos(a), 2 / belly),
      ],
      // Over the flight deck the first section line (the post between the front pane and the
      // opening side window) sits further outboard, so the pilot's level line of sight passes
      // through the wide front pane, as in the head-on photographs, not along the post.
      shoulder = i >= 2 && i <= 5 ? 0.62 : 0.5,
      right = dense
        ? [
            ...[0, shoulder / 2, shoulder, (shoulder + 0.98) / 2, 0.98, 1.2, 1.42].map(up),
            [w, mid],
            ...[1.42, 1.2, 0.98, 0.74, 0.5, 0.25, 0].map(down),
          ]
        : [up(0), up(shoulder), up(0.98), up(1.42), down(1.42), down(0.98), down(0.5), down(0)];
    return [
      ...right,
      ...right
        .slice(1, right.length - 1)
        .map(([x, y]) => [-x, y])
        .reverse(),
    ];
  };
  const rings = stations.map(([u, w, b, t], i) => ({
    z: sz(u),
    points: section(i, w, sy(b), sy(t)),
  }));
  const p = (i, j) => [...rings[i].points[(j + 14) % 14], rings[i].z],
    lerp = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  // The shell is smoothed as one closed surface before the radome and glazed facets are removed,
  // so the skin around each cut keeps the normals its window surround is given below.
  const skinNormals = new Map(),
    key = (q) => q.map((v) => v.toFixed(4)).join(',');
  {
    const cut = (i, j) =>
        i < 2 ||
        ([2, 3].includes(i) && [0, 1, 12, 13].includes(j)) ||
        ([4, 5].includes(i) && [1, 12].includes(j)),
      parts = [],
      removed = [];
    for (let i = 0; i < rings.length - 1; i++)
      for (let j = 0; j < 14; j++) {
        const a = p(i, j),
          b = p(i + 1, j),
          c = p(i + 1, j + 1),
          e = p(i, j + 1),
          normal = new T.Vector3(...b)
            .sub(new T.Vector3(...a))
            .cross(new T.Vector3(...e).sub(new T.Vector3(...a)));
        if (normal.lengthSq() < 1e-14)
          normal
            .copy(new T.Vector3(...b).sub(new T.Vector3(...a)))
            .cross(new T.Vector3(...c).sub(new T.Vector3(...a)));
        const centre = (r) =>
            r.points.reduce((s, q) => [s[0] + q[0] / 14, s[1] + q[1] / 14], [0, 0]),
          c0 = centre(rings[i]),
          c1 = centre(rings[i + 1]);
        if (
          normal.dot(
            new T.Vector3(
              (a[0] + b[0] + c[0] + e[0]) / 4 - (c0[0] + c1[0]) / 2,
              (a[1] + b[1] + c[1] + e[1]) / 4 - (c0[1] + c1[1]) / 2,
              0,
            ),
          ) < 0
        )
          normal.negate();
        if (normal.lengthSq() < 1e-14) continue;
        quad({ add: (g) => parts.push(g) }, a, b, c, e, paint, normal.toArray());
        removed.push(cut(i, j));
      }
    const merged = mergeGeometries(parts),
      smooth = smoothSurface(merged),
      position = smooth.getAttribute('position'),
      normal = smooth.getAttribute('normal'),
      kept = [];
    for (let v = 0; v < position.count; v++) {
      const q = [position.getX(v), position.getY(v), position.getZ(v)];
      if (!skinNormals.has(key(q)))
        skinNormals.set(key(q), [normal.getX(v), normal.getY(v), normal.getZ(v)]);
      if (!removed[Math.floor(v / 6)]) kept.push(v);
    }
    const geometry = new T.BufferGeometry();
    for (const [name, attribute] of [
      ['position', position],
      ['normal', normal],
    ])
      geometry.setAttribute(
        name,
        new T.Float32BufferAttribute(
          kept.flatMap((v) => [attribute.getX(v), attribute.getY(v), attribute.getZ(v)]),
          3,
        ),
      );
    d.add(geometry, paint);
    sheet(
      d,
      rings.at(-1).points.map((q) => [...q, rings.at(-1).z]),
      paint,
      [0, 0, -1],
    );
    merged.dispose();
    for (const g of parts) g.dispose();
  }
  // A glazed patch of the shell (nu x nv facets from station i0, section point j0 on the right)
  // is triangulated with its grid nodes as Steiner points, so the painted frame and the pane
  // edges follow the shell's curvature and keep its smooth normals.
  const normalAt = (i, j) => {
    const q = p(i, j),
      smooth = skinNormals.get(key(q.map((v) => Math.fround(v))));
    if (smooth) return smooth;
    const mid = (rings[i].points[0][1] + rings[i].points[7][1]) / 2,
      n = new T.Vector3(...p(i, j + 1))
        .sub(new T.Vector3(...p(i, j - 1)))
        .cross(new T.Vector3(...p(Math.max(i - 1, 0), j)).sub(new T.Vector3(...p(i + 1, j))))
        .normalize();
    return n.dot(new T.Vector3(q[0], q[1] - mid, 0)) < 0 ? n.negate().toArray() : n.toArray();
  };
  const glazePatch = (i0, j0, nu, nv, side, panes) => {
    const m = (q) => [q[0] * side, q[1], q[2]],
      cell = (U, V) => {
        const cu = Math.min(Math.floor(U), nu - 1),
          cv = Math.min(Math.floor(V), nv - 1);
        return [i0 + cv, j0 + cu, U - cu, V - cv];
      },
      blend = (f, U, V) => {
        const [i, j, fu, fv] = cell(U, V);
        return lerp(lerp(f(i, j), f(i + 1, j), fv), lerp(f(i, j + 1), f(i + 1, j + 1), fv), fu);
      },
      at = (U, V) => m(blend(p, U, V)),
      normal = (U, V) => new T.Vector3(...m(blend(normalAt, U, V))).normalize(),
      // Pane edges also get a vertex wherever they cross a station or section line.
      dense = (poly) =>
        poly.flatMap((q, k) => {
          const r = poly[(k + 1) % poly.length],
            ts = [0, 1 / 3, 2 / 3];
          for (const [c, n] of [
            [0, nu],
            [1, nv],
          ])
            for (let g = 1; g < n; g++) {
              const t = (g - q[c]) / (r[c] - q[c]);
              if (t > 0.02 && t < 0.98) ts.push(t);
            }
          return ts
            .sort((a, b) => a - b)
            .filter((t, i, a) => i === 0 || t - a[i - 1] > 0.01)
            .map((t) => lerp(q, r, t));
        }),
      outer = [
        ...Array.from({ length: 4 * nu }, (_, s) => [s / 4, 0]),
        ...Array.from({ length: 4 * nv }, (_, s) => [nu, s / 4]),
        ...Array.from({ length: 4 * nu }, (_, s) => [nu - s / 4, nv]),
        ...Array.from({ length: 4 * nv }, (_, s) => [0, nv - s / 4]),
      ],
      holes = panes.map(dense),
      clear = ([u, v], gap) =>
        holes.every((h) => {
          let inside = false,
            near = Infinity;
          for (let k = 0, l = h.length - 1; k < h.length; l = k++) {
            const [ax, ay] = h[k],
              [bx, by] = h[l];
            if (ay > v !== by > v && u < ((bx - ax) * (v - ay)) / (by - ay) + ax) inside = !inside;
            const t = Math.max(
              0,
              Math.min(
                1,
                ((u - ax) * (bx - ax) + (v - ay) * (by - ay)) /
                  ((bx - ax) * (bx - ax) + (by - ay) * (by - ay)),
              ),
            );
            near = Math.min(near, Math.hypot(u - ax - t * (bx - ax), v - ay - t * (by - ay)));
          }
          return !inside && near > gap;
        }),
      steiner = [];
    // A coarse interior grid, plus close points along the station and section lines where the
    // shell bends, so no triangle bridges a bend and sags below the neighbouring skin.
    for (let s = 1; s < 4 * nu; s++)
      for (let t = 1; t < 4 * nv; t++)
        if (s % 4 && t % 4 && clear([s / 4, t / 4], 0.06)) steiner.push([[s / 4, t / 4]]);
    for (let s = 0; s < 25 * Math.max(nu, nv); s++) {
      const f = (s + 0.3) / 25;
      for (let k = 1; k < nv; k++) if (f < nu && clear([f, k], 0.012)) steiner.push([[f, k]]);
      for (let k = 1; k < nu; k++) if (f < nv && clear([k, f], 0.012)) steiner.push([[k, f]]);
    }
    // Triangulate the projected shell positions: grid points along a bent station edge are not
    // collinear there, so the triangulator keeps them and the patch meets its neighbours.
    const plane = new T.Vector3();
    for (let k = 0; k < outer.length; k++)
      plane.add(
        new T.Vector3(...at(...outer[k])).cross(
          new T.Vector3(...at(...outer[(k + 1) % outer.length])),
        ),
      );
    plane.normalize();
    const ax = new T.Vector3(...at(nu, 0)).sub(new T.Vector3(...at(0, 0))).normalize(),
      ay = plane.clone().cross(ax).normalize(),
      uv = [outer, ...holes, ...steiner].flat(),
      flat = (q) => {
        const p3 = new T.Vector3(...at(...q));
        return new T.Vector2(p3.dot(ax), p3.dot(ay));
      },
      index = T.ShapeUtils.triangulateShape(
        outer.map(flat),
        [...holes, ...steiner].map((h) => h.map(flat)),
      ).flat();
    for (let k = 0; k < index.length; k += 3) {
      const [pa, pb, pc] = index.slice(k, k + 3).map((n) => new T.Vector3(...at(...uv[n])));
      if (
        pb
          .sub(pa)
          .cross(pc.sub(pa))
          .dot(normal(...uv[index[k]])) < 0
      )
        [index[k + 1], index[k + 2]] = [index[k + 2], index[k + 1]];
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        uv.flatMap((q) => at(...q)),
        3,
      ),
    );
    geometry.setAttribute(
      'normal',
      new T.Float32BufferAttribute(
        uv.flatMap((q) => normal(...q).toArray()),
        3,
      ),
    );
    geometry.setIndex(index);
    d.add(geometry, paint);
    for (const h of holes) {
      const pane = h.map((q) => at(...q)),
        c = h.reduce((s, q) => [s[0] + q[0] / h.length, s[1] + q[1] / h.length], [0, 0]);
      sheet(d, pane, glass, normal(...c).toArray());
      outline(d, pane, 0.022, dark);
    }
    return { at, normal };
  };
  // Six continuous window panes. Construction facets do not become extra frames.
  const sill = [];
  for (const side of [-1, 1]) {
    // Front and angled windscreen panes, then two side windows, all in one band under the roof
    // line as in the photographs.
    const front = glazePatch(2, 0, 2, 2, side, [
      [
        [0.12, 0.34],
        [0.12, 1.4],
        [0.98, 1.62],
        [0.98, 0.58],
      ],
      [
        [1.06, 0.6],
        [1.06, 1.64],
        [1.82, 1.84],
        [1.82, 0.86],
      ],
    ]);
    // One long rear side window beside the pilot, about as long as the opening window ahead of it
    // and its front edge raked the same way (nose photograph); it replaces two small square panes.
    glazePatch(4, 1, 1, 2, side, [
      [
        [0.06, 0.1],
        [0.06, 1.42],
        [0.82, 1.32],
        [0.82, 0.28],
      ],
    ]);
    // Carry the glass's lower edge into the flight deck, just inside its 22 mm trim.
    for (const [u, v] of [
      [0.12, 0.34],
      [0.98, 0.58],
      [1.06, 0.6],
      [1.82, 0.86],
    ]) {
      const [x, y, z] = front.at(u, v);
      sill.push([x * 0.994, y - 0.009, z - 0.014]);
    }
    const wiper = (t) => {
      const q = lerp([0.12, 0.34], [0.98, 0.58], t);
      return new T.Vector3(...front.at(...q)).addScaledVector(front.normal(...q), 0.02).toArray();
    };
    d.rod(wiper(0.15), wiper(0.55), 0.009, dark);
    d.rod(wiper(0.55), wiper(0.9), 0.007, dark);
  }
  // Black radome: a blunt ogive on the broad-topped joint ring (side and head-on photographs), its
  // tip below the joint's centre, keeping the drawing's tip position.
  // The base keeps the shell ring's facets (midpoints on its edges) so the joint stays closed.
  const base = rings[2],
    tipY = (rings[0].points[0][1] + rings[0].points[7][1]) / 2,
    baseY = (base.points[0][1] + base.points[7][1]) / 2,
    [, radomeW, radomeB, radomeT] = stations[2],
    curve = section(2, radomeW, sy(radomeB), sy(radomeT), true),
    joint = base.points.flatMap((q, j) => [q, lerp(q, base.points[(j + 1) % 14], 0.5)]);
  loft(
    d,
    [
      // The tip closes on a point: the drawing's 5 cm tip ring left a hole into the cabin.
      { z: rings[0].z, points: curve.map(() => [0, tipY]) },
      ...[0.02, 0.06, 0.13, 0.22, 0.34, 0.48, 0.64, 0.8, 0.92].map((f) => {
        const s = Math.pow(1 - (1 - f) * (1 - f), 0.62),
          y = tipY + (baseY - tipY) * f;
        return {
          z: rings[0].z + (base.z - rings[0].z) * f,
          points: curve.map(([x, yy]) => [x * s, y + (yy - baseY) * s]),
        };
      }),
      { z: base.z, points: joint },
    ],
    dark,
    { caps: false },
  );
  outline(
    d,
    rings[2].points.map(([x, y]) => [x * 1.006, y, rings[2].z + 0.005]),
    0.012,
    seam,
  );
  // Fixed refuelling probe (head-on and nose photographs): a long roof fairing left of the crown
  // behind the side windows, then a straight tapered tube rising about 21 degrees, canted a little
  // outboard, its nozzle ahead of the windscreen and well above the roof.
  {
    const from = new T.Vector3(0.92, 6.14, 17.5),
      axis = new T.Vector3(1.2, 7.6, 21.3).sub(from),
      turn = new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        axis.clone().normalize(),
      ),
      tube = (r0, r1, f0, f1, material) => {
        const a = from.clone().addScaledVector(axis, f0),
          b = from.clone().addScaledVector(axis, f1);
        d.add(
          new T.CylinderGeometry(r1, r0, a.distanceTo(b), 16).applyQuaternion(turn),
          material,
          a.add(b).multiplyScalar(0.5).toArray(),
        );
      };
    d.add(
      new T.SphereGeometry(1, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.27, 0.3, 1.7),
      paint,
      [0.92, 6.07, 16.95],
    );
    tube(0.16, 0.13, 0, 0.36, paint);
    tube(0.115, 0.09, 0.36, 0.94, paint);
    tube(0.065, 0.055, 0.94, 1, metal);
    ellipsoid(d, from.clone().add(axis).toArray(), [0.05, 0.05, 0.05], dark, 10);
  }
  for (const z of [13, 1, -8])
    sheet(
      d,
      [
        [0.02, 6.15, z + 0.26],
        [0.02, 6.56, z - 0.03],
        [0.02, 6.15, z - 0.3],
      ],
      dark,
      [1, 0, 0],
    );
  // Main gear sponsons, rooted in the lower side skin so they read as the broad lower body of
  // the head-on photographs.
  for (const side of [-1, 1]) {
    loft(
      d,
      [
        [9.8, 0.14, 1.75, 0.14],
        [8.1, 0.92, 1.75, 0.7],
        [4.3, 1.2, 1.72, 0.9],
        [-0.8, 1.16, 1.75, 0.62],
        [-2.9, 0.7, 2.0, 0.36],
        [-3.8, 0.1, 2.2, 0.06],
      ].map(([z, r, y, h]) => ({
        z,
        // As wide as the outer main wheels (head-on photographs show them bulging past the body).
        points: Array.from({ length: 16 }, (_, i) => [
          side * (2.4 + Math.sin((i * Math.PI) / 8) * r),
          y + Math.cos((i * Math.PI) / 8) * h,
        ]),
      })),
      paint,
    );
  }
  const ws = [
    [0, 6.58, 9.48, 1.83, 0.31],
    [2.82, 6.55, 9.07, 1.66, 0.3],
    [6.85, 6.25, 7.77, 1.42, 0.26],
    [12.85, 5.81, 5.85, 1.06, 0.19],
    [21.2, 5.13, 2.89, 0.56, 0.08],
  ];
  const interpolate = (x) => {
    let i = 0;
    while (i < ws.length - 2 && x > ws[i + 1][0]) i++;
    const a = ws[i],
      b = ws[i + 1],
      t = (x - a[0]) / (b[0] - a[0]);
    return a.map((v, k) => (k === 0 ? x : v + (b[k] - v) * t));
  };
  // The wing's upper skin at span x and station zz, as `wing` draws the fixed panel: full
  // section height a quarter of the way back, 0.52 of it at three quarters, none at either edge.
  const wingTop = (x, zz) => {
    const [, y, le, te, h] = interpolate(x),
      g = Math.min(1, Math.max(0, (le - zz) / ((le - te) * 0.73))),
      rise = g < 0.25 ? g / 0.25 : g < 0.75 ? 1 - 0.96 * (g - 0.25) : (0.52 * (1 - g)) / 0.25;
    return y + h * rise;
  };
  for (const side of [-1, 1]) {
    wing(
      d,
      ws.map(([x, y, le, te, h]) => [side * x, y, le, le + (te - le) * 0.73, h]),
      paint,
    );
    for (const [i, lo, hi, kind] of [
      [0, 2.83, 10.3, 'flap'],
      [1, 10.34, 16.7, 'flap'],
      [0, 16.74, 21.2, 'aileron'],
    ]) {
      const st = [lo, ...ws.map((a) => a[0]).filter((x) => x > lo && x < hi), hi].map((x) => {
        const a = interpolate(x);
        return [side * x, a[1], a[2] + (a[3] - a[2]) * 0.73, a[3], a[4] * 0.45];
      });
      hinge(
        root,
        `A400-${kind}-${side}${kind === 'flap' ? `-${i}` : ''}`,
        st,
        paint,
        bindings,
        kind === 'flap' ? 'flapPosition' : 'rollInput',
        kind === 'flap' ? -0.6 * side : -0.35,
        // Track fairings ride on the flap, its trailing edge sunk in each one. They were fixed
        // pods 4 cm under the flap, touching nothing, and stayed behind when the flap went down.
        kind === 'flap'
          ? (fd) => {
              for (const x of [4.3, 8.8, 13.3, 16.3].filter((x) => x > lo && x < hi)) {
                const a = interpolate(x);
                ellipsoid(fd, [side * x, a[1] - 0.13, a[3] - 0.25], [0.1, 0.17, 0.75], paint, 12);
              }
            }
          : undefined,
      );
    }
    // Seam lines lie half sunk in the upper skin. The spanwise ones ran at 0.8 of the section
    // height, up to 0.2 m above the skin near the hinge line; the chordwise ones were single
    // straight rods from above the leading edge to above the flap.
    for (const f of [0.12, 0.47, 0.71])
      outline(
        d,
        ws.map(([x, , le, te]) => {
          const zz = le + (te - le) * f;
          return [side * x, wingTop(x, zz) + 0.004, zz];
        }),
        0.009,
        seam,
        false,
      );
    for (const x of [6.85, 12.85, 18.2]) {
      const [, , le, te] = interpolate(x),
        chord = (le - te) * 0.73;
      outline(
        d,
        [le - 0.4, le - chord * 0.25, le - chord * 0.75, le - chord + 0.03].map((zz) => [
          side * x,
          wingTop(x, zz) + 0.004,
          zz,
        ]),
        0.008,
        seam,
        false,
      );
    }
    ellipsoid(d, [side * 21.16, 5.17, 2.75], [0.04, 0.045, 0.12], side > 0 ? d.red : d.green, 10);
  }
  // Tall swept fin and almost level T-tail; dimensions estimated from the manufacturer views.
  // The fin's forward foot starts 0.1 m inside the crown: at its old height it overhung the
  // falling crown by up to 0.14 m, with sky under the first 2 m of the fin.
  const finFoot = -8.75,
    footRing = rings.findIndex((r) => r.z < finFoot),
    footCrown =
      rings[footRing - 1].points[0][1] +
      ((rings[footRing].points[0][1] - rings[footRing - 1].points[0][1]) *
        (rings[footRing - 1].z - finFoot)) /
        (rings[footRing - 1].z - rings[footRing].z);
  const fin = [
      [0, footCrown - 0.1, finFoot],
      [0, 7.4, -9.85],
      [0, 14.7, -14.1],
      [0, 13.68, -19.6],
      [0, 6.7, -14.85],
    ],
    fth = (p) => (p[1] > 12 ? 0.12 : 0.23);
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map((p) => [side * fth(p), p[1], p[2]]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-fth(a), a[1], a[2]],
      [-fth(b), b[1], b[2]],
      [fth(b), b[1], b[2]],
      [fth(a), a[1], a[2]],
      paint,
      [0, b[2] - a[2], a[1] - b[1]],
    );
  }
  const rm = group(root, 'A400-rudder-mount', [0, 6.7, -14.85]),
    rg = group(rm, 'A400-rudder');
  rm.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    new T.Vector3(0, 6.98, -4.75).normalize(),
  );
  const rd = detailKit(rg, rg.name),
    ri = new T.Matrix4().compose(rm.position, rm.quaternion, new T.Vector3(1, 1, 1)).invert(),
    rp = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(ri).toArray();
  for (const side of [-1, 1])
    sheet(
      rd,
      [
        rp(side * 0.07, 6.7, -14.85),
        rp(side * 0.045, 13.68, -19.6),
        rp(side * 0.045, 13.68, -20.65),
        rp(side * 0.07, 6.7, -16.1),
      ],
      paint,
      [side, 0, 0],
    );
  quad(
    rd,
    rp(-0.07, 6.7, -16.1),
    rp(-0.045, 13.68, -20.65),
    rp(0.045, 13.68, -20.65),
    rp(0.07, 6.7, -16.1),
    paint,
    [0, 0, -1],
  );
  rd.finish();
  bindings.push({
    node: rg.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.35,
  });
  for (const side of [-1, 1]) {
    const st = [
      [side * 0.2, 13.63, -13.97, -19.13, 0.25],
      [side * 8.55, 13.63, -20.48, -22.05, 0.1],
      [side * 9.5, 13.58, -21.4, -22.55, 0.035],
    ];
    wing(
      d,
      st.map(([x, y, l, t, h]) => [x, y, l, l + (t - l) * 0.73, h]),
      paint,
    );
    hinge(
      root,
      `A400-elevator-${side}`,
      st.map(([x, y, l, t, h]) => [x, y, l + (t - l) * 0.73, t, h * 0.45]),
      paint,
      bindings,
      'pitchInput',
      side * 0.32,
    );
  }
  ellipsoid(d, [0, 13.8, -17.45], [0.36, 0.48, 3.7], paint, 16);
  // Handed propellers rotate DOWN between engines. Engine numbering is left outer to right outer.
  for (const [i, x] of [12.85, 6.85, -6.85, -12.85].entries()) {
    const outer = Math.abs(x) > 10,
      cy = outer ? 4.58 : 4.98,
      z = outer ? 9.3 : 11.0,
      hand = outer ? Math.sign(x) : -Math.sign(x),
      id = `engine-${i + 1}`;
    const rows = [
        [z - 0.12, 0.52, cy, 0.56],
        [z - 0.7, 0.7, cy - 0.14, 0.89],
        [z - 2, 0.78, cy - 0.07, 0.98],
        [z - 3.7, 0.65, cy + 0.17, 0.83],
        [z - 5.2, 0.34, cy + 0.4, 0.34],
        [z - 5.55, 0.12, cy + 0.48, 0.12],
      ],
      nr = rows.map(([zz, rx, y, ry]) => ({
        z: zz,
        points: Array.from({ length: 20 }, (_, j) => [
          x + Math.sin((j * Math.PI) / 10) * rx,
          y + Math.cos((j * Math.PI) / 10) * ry,
        ]),
      }));
    loft(d, nr, paint, { caps: false });
    // The nacelle hangs from the wing on a saddle fairing: it rises from the cowl's top line to
    // the leading edge and runs back under the wing, sunk in both, to a point behind the jet
    // pipe. The nacelle used to pass 0.2 m under the wing and touch nothing.
    {
      const [, wy, le, te, wh] = interpolate(Math.abs(x)),
        chord = (le - te) * 0.73,
        quarter = le - chord * 0.25,
        tail = rows[4][0],
        // The wing's lower skin behind its quarter chord, and the nacelle's top line.
        under = (zz) => wy - wh * (0.65 - (0.29 * (quarter - zz)) / (chord * 0.5)),
        crown = (zz) => {
          let k = 0;
          while (k < rows.length - 2 && zz < rows[k + 1][0]) k++;
          const [za, , ya, ha] = rows[k],
            [zb, , yb, hb] = rows[k + 1];
          return ya + ha + ((yb + hb - ya - ha) * (za - zz)) / (za - zb);
        };
      loft(
        d,
        [
          [le + 0.95, 0.2, crown(le + 0.95) - 0.3, crown(le + 0.95) - 0.04],
          [le, 0.36, crown(le) - 0.3, wy],
          [quarter, 0.4, crown(quarter) - 0.3, wy - wh * 0.65 + 0.07],
          [tail, 0.26, crown(tail) - 0.3, under(tail) + 0.06],
          [tail - 0.55, 0.05, under(tail - 0.55) - 0.1, under(tail - 0.55) + 0.05],
        ].map(([zz, w, y0, y1]) => ({
          z: zz,
          points: Array.from({ length: 16 }, (_, j) => {
            const s = Math.sin((j * Math.PI) / 8),
              c = Math.cos((j * Math.PI) / 8);
            return [
              x + Math.sign(s) * w * Math.pow(Math.abs(s), 0.7),
              (y0 + y1) / 2 + ((Math.sign(c) * (y1 - y0)) / 2) * Math.pow(Math.abs(c), 0.7),
            ];
          }),
        })),
        paint,
      );
    }
    ellipsoid(d, [x, cy - 0.6, z - 0.2], [0.37, 0.28, 0.09], dark, 20);
    d.ring(0.25, 0.022, [x, cy - 0.63, z - 0.14], metal);
    d.add(new T.CircleGeometry(0.26, 20).rotateY(Math.PI), dark, [x, cy + 0.37, z - 5.22]);
    d.ring(0.28, 0.028, [x, cy + 0.37, z - 5.24], metal);
    for (const [z0, rx, y, ry] of [
      [z - 1, 0.72, cy - 0.12, 0.94],
      [z - 3.1, 0.71, cy + 0.08, 0.92],
    ])
      outline(
        d,
        Array.from({ length: 20 }, (_, j) => [
          x + Math.sin((j * Math.PI) / 10) * rx,
          y + Math.cos((j * Math.PI) / 10) * ry,
          z0,
        ]),
        0.009,
        seam,
      );
    const pg = group(root, `A400-propeller-${i + 1}`, [x, cy, z]),
      pd = detailKit(pg, pg.name);
    ellipsoid(pd, [0, 0, 0.33], [0.49, 0.49, 0.65], dark, 20);
    for (let j = 0; j < 8; j++) {
      const bg = group(pg, `A400-blade-${i + 1}-${j}`);
      bg.rotation.z = (j * Math.PI) / 4;
      const bd = detailKit(bg, bg.name),
        shape = [
          [-0.12, 0.4, 0],
          [-0.19, 0.83, 0.025],
          [-0.22, 1.5, 0.075],
          [-0.12, 2.1, 0.1],
          [0.1, 2.6, 0.12],
          [0.24, 2.656, 0.13],
          [0.33, 2.57, 0.13],
          [0.22, 2.2, 0.11],
          [0.15, 1.48, 0.07],
          [0.13, 0.45, 0],
        ].map(([xx, y, zz]) => [xx * hand, y, zz]);
      sheet(bd, shape, dark, [0, 0, 1]);
      sheet(
        bd,
        shape.map(([xx, y, zz]) => [xx, y, zz - 0.035]),
        dark,
        [0, 0, -1],
      );
      for (let k = 0; k < shape.length; k++) {
        const a = shape[k],
          b = shape[(k + 1) % shape.length];
        quad(bd, a, b, [b[0], b[1], b[2] - 0.035], [a[0], a[1], a[2] - 0.035], dark, [
          b[1] - a[1],
          a[0] - b[0],
          0,
        ]);
      }
      bd.rod([0.1 * hand, 2.59, 0.137], [0.29 * hand, 2.61, 0.137], 0.025, d.amber);
      bd.finish();
    }
    pd.finish();
    rotors.push({ node: pg.name, axis: 'z', multiplier: hand, engine: id });
    enginePoints.push({ id, position: [x, cy, z - 1] });
  }
  const wheel = (dd, x, y, z, r, w) => {
    dd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), rubber, [x, y, z]);
    for (const side of [-1, 1]) {
      dd.add(new T.CylinderGeometry(r * 0.51, r * 0.51, 0.025, 18).rotateZ(Math.PI / 2), metal, [
        x + side * (w / 2 + 0.008),
        y,
        z,
      ]);
      dd.ring(r * 0.79, 0.012, [x + (side * w) / 2, y, z], seam, 'x');
      for (let j = 0; j < 6; j++)
        dd.add(new T.SphereGeometry(1, 6, 3).scale(0.016, 0.027, 0.027), dark, [
          x + side * (w / 2 + 0.024),
          y + Math.sin((j * Math.PI) / 3) * r * 0.34,
          z + Math.cos((j * Math.PI) / 3) * r * 0.34,
        ]);
    }
  };
  // Three independent twin-wheel legs each side, not C-17's three-abreast trucks.
  for (const side of [-1, 1]) {
    const g = group(root, `A400-main-gear-${side}`),
      dd = detailKit(g, g.name);
    for (const z of [6.1, 4.58, 3.06]) {
      for (const dx of [-0.31, 0.31]) wheel(dd, side * 3.12 + dx, 0.52, z, 0.52, 0.31);
      // The axle through both hubs: each wheel used to stand 8 cm clear of the leg between them.
      dd.rod([side * 3.12 - 0.47, 0.52, z], [side * 3.12 + 0.47, 0.52, z], 0.05, metal);
      dd.rod([side * 3.12, 0.52, z], [side * 2.65, 2, z + 0.2], 0.071, metal);
      dd.rod([side * 2.8, 1.45, z + 0.1], [side * 2.55, 1.9, z - 0.7], 0.04, metal);
      dd.box([0.034, 0.52, 1.15], [side * 3.53, 1.45, z], paint);
    }
    dd.finish();
    bindings.push(
      { node: g.name, source: 'gear', property: 'position', axis: 'y', scale: -1.35, offset: 1.35 },
      { node: g.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
    );
  }
  const ng = group(root, 'A400-nose-gear', [0, 0, 17.52]),
    nd = detailKit(ng, ng.name);
  // The belly at half-breadth x and station z, on the shell's keel facet.
  const keel = (x, z) => {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const t = (rings[i].z - z) / (rings[i].z - rings[i + 1].z),
      low = lerp(rings[i].points[7], rings[i + 1].points[7], t),
      chine = lerp(rings[i].points[6], rings[i + 1].points[6], t);
    return low[1] + ((chine[1] - low[1]) * x) / chine[0];
  };
  // The bay doors hang from the belly, their hinge edge 3 cm inside the skin and sloped with
  // it. They were level plates whose top edge stopped 0.1 to 0.25 m under the rising belly.
  const doorAft = keel(0.4, 17.52 - 0.825),
    doorFore = keel(0.4, 17.52 + 0.425);
  for (const side of [-1, 1]) {
    wheel(nd, side * 0.25, 0.405, 0, 0.405, 0.22);
    nd.rod([side * 0.16, 0.41, 0], [side * 0.1, 0.95, -0.08], 0.034, metal);
    nd.box(
      [0.025, 0.45, 1.25],
      [side * 0.4, (doorAft + doorFore) / 2 - 0.195, -0.2],
      paint,
    ).rotation.x = -Math.atan2(doorFore - doorAft, 1.25);
  }
  nd.rod([0, 0.75, 0], [0, 1.75, -0.18], 0.06, metal);
  nd.rod([0, 1.2, -0.1], [0, 1.5, -0.7], 0.035, metal);
  nd.finish();
  bindings.push(
    { node: ng.name, source: 'gear', property: 'position', axis: 'y', scale: -1.25, offset: 1.25 },
    { node: ng.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
  );
  // Door and ramp seams and sparse structural fasteners; no fictitious all-over rivet grid.
  const skin = (side, y, z, offset = 0.014) => {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const a = rings[i],
      b = rings[i + 1],
      t = (a.z - z) / (a.z - b.z),
      ring = a.points.map((p, j) => lerp(p, b.points[j], t));
    for (let j = 0; j < 7; j++) {
      const p = ring[j],
        q = ring[j + 1];
      if (y <= p[1] && y >= q[1]) {
        const f = (y - p[1]) / (q[1] - p[1]);
        return [side * (p[0] + (q[0] - p[0]) * f + offset), y, z];
      }
    }
    throw Error('A400 exterior fitting outside shell');
  };
  for (const side of [-1, 1]) {
    for (const [z, y] of [
      [16.1, 2.6],
      [0.2, 2.95],
    ]) {
      const q = [
        [y - 0.8, z + 0.48],
        [y + 0.8, z + 0.48],
        [y + 1, z + 0.32],
        [y + 1, z - 0.32],
        [y + 0.8, z - 0.48],
        [y - 0.8, z - 0.48],
      ].map(([yy, zz]) => skin(side, yy, zz));
      outline(d, q, 0.016, seam);
      d.rod(
        skin(side, y + 0.2, z - 0.18, 0.025),
        skin(side, y + 0.2, z + 0.05, 0.025),
        0.022,
        metal,
      );
      // Lettering and the port rims below lie within a finger of the skin; at 2.5 and 3.5 cm
      // they stood clear of it.
      d.text('EXIT', skin(side, y + 0.68, z, 0.012), 0.09, (side * Math.PI) / 2, d.ivory);
    }
    for (const [z, y] of [
      [13.2, 3.45],
      [-4.2, 4.35],
    ]) {
      d.add(
        new T.CircleGeometry(0.18, 24).rotateY((side * Math.PI) / 2),
        dark,
        skin(side, y, z, 0.02),
      );
      d.ring(0.19, 0.015, skin(side, y, z, 0.028), metal, 'x');
    }
    outline(
      d,
      rings.slice(10, 16).map((r) => [side * r.points[5][0] * 1.004, r.points[5][1] + 0.01, r.z]),
      0.015,
      seam,
      false,
    );
    // Exterior operator identifiers are supplied by the selected livery.
  }
  // Ramp hinge and ramp/upper-door joint across the flat underside (rear 3/4 photographs).
  for (const z of [-3.4, -11.4]) {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const t = (rings[i].z - z) / (rings[i].z - rings[i + 1].z);
    outline(
      d,
      [5, 6, 7, 8, 9].map((j) => {
        const q = lerp(rings[i].points[j], rings[i + 1].points[j], t);
        return [q[0] * 1.004, q[1] - 0.006, z];
      }),
      0.015,
      seam,
      false,
    );
  }
  for (const index of [6, 8, 11, 13]) {
    const r = rings[index];
    outline(
      d,
      r.points.map(([x, y]) => [x * 1.003, y + 0.006, r.z]),
      0.008,
      seam,
    );
    for (let j = 3; j < 12; j++) {
      const a = r.points[j],
        b = r.points[(j + 1) % 14];
      for (let k = 0; k < 4; k++) {
        const t = k / 4;
        d.add(new T.SphereGeometry(0.012, 6, 3), metal, [
          (a[0] + (b[0] - a[0]) * t) * 1.005,
          a[1] + (b[1] - a[1]) * t + 0.004,
          r.z + 0.045,
        ]);
      }
    }
  }
  ellipsoid(d, [0, 6.28, 12], [0.1, 0.07, 0.13], d.red, 10);
  d.finish();
  // The flight-deck rear bulkhead follows the crown at its station instead of a square sheet.
  const bz = 15.9,
    bi = rings.findIndex((r) => r.z < bz),
    bt = (rings[bi - 1].z - bz) / (rings[bi - 1].z - rings[bi].z),
    bring = rings[bi - 1].points.map((q, j) => lerp(q, rings[bi].points[j], bt)),
    bmid = (bring[0][1] + bring[7][1]) / 2,
    bulkhead = [11, 12, 13, 0, 1, 2, 3]
      .map((j) => [bring[j][0] * 0.95, bmid + (bring[j][1] - bmid) * 0.97, bz])
      .filter((q) => q[1] > 2.65);
  bulkhead.push([bulkhead.at(-1)[0] * 0.94, 2.6, bz], [bulkhead[0][0] * 0.94, 2.6, bz]);
  const { stations: controlStations, ...interior } = cockpit(root, {
    paint,
    dark,
    metal,
    glass,
    bulkhead,
    sill,
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...a400Frame(), controlStations },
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
    d = detailKit(cabin, 'A400-cabin'),
    pt = panelTools(d),
    ins = instrumentGeometry(cabin, 'A400'),
    { bindings, derived, ink, black, amber } = ins;
  const face = mat('A400-panel', '#697b86', { side: T.DoubleSide }),
    liner = mat('A400-liner', '#abb7b7', { side: T.DoubleSide }),
    seat = mat('A400-seat', '#424f5a'),
    cushion = mat('A400-cushion', '#adb3aa'),
    belt = mat('A400-harness', '#788a90'),
    green = mat('A400-display-green', '#79cc98', { emissive: '#245b38', emissiveIntensity: 0.5 }),
    combiner = mat('A400-combiner', '#a8e8c8', {
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.1,
    });
  // Control parts share the library's rubber/alloy finishes, on this deck's own panel gray.
  const P = partPalette({ panel: face });
  const sources = Object.fromEntries(
    ['airspeed', 'pitch', 'roll', 'yaw', 'verticalSpeed', 'gearPosition', 'flapPosition'].map(
      (k) => [
        { airspeed: 'trueAirspeed', gearPosition: 'gear' }[k] ?? k,
        { component: 'aircraftState', path: [k] },
      ],
    ),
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
    gearDown: { op: 'greater', args: ['gear', 0.999] },
    gearExposed: { op: 'greater', args: ['gear', 0.02] },
  });
  // The pilot's two displays sit under the glareshield at the eye's line of sight, about 30 degrees
  // down: ILA 2014 photograph. Everything on the panel is measured from `lift`.
  const lift = 0.26,
    z = 19.6,
    y = 4.57 + lift,
    w = 0.3,
    h = 0.4,
    screenXs = [1.04, 0.68, 0.19, -0.19, -0.68, -1.04];
  const contour = [
    [-1.34, 4.23 + lift, z],
    [-1.34, 4.6 + lift, z],
    [-1.13, 4.85 + lift, z],
    [1.13, 4.85 + lift, z],
    [1.34, 4.6 + lift, z],
    [1.34, 4.23 + lift, z],
    [0.5, 4.23 + lift, z],
    [0.5, 4.13 + lift, z],
    [-0.5, 4.13 + lift, z],
    [-0.5, 4.23 + lift, z],
  ];
  sheet(
    d,
    contour,
    face,
    [0, 0, -1],
    [...screenXs.map((x) => rect(x, y, w, h, z)), rect(0.435, 4.675 + lift, 0.073, 0.078, z)],
  );
  outline(d, contour, 0.016, m.dark);
  function rose(parent, label, x, yy, r, dd) {
    const g = group(parent, `A400-${label}-heading`, [x, yy, 0.006]),
      rd = detailKit(g, g.name);
    for (let deg = 0; deg < 360; deg += 10) {
      const a = (deg * Math.PI) / 180,
        p = (rr) => [-Math.sin(a) * rr, Math.cos(a) * rr, 0];
      rd.rod(p(r * (deg % 30 ? 0.89 : 0.82)), p(r), 0.0008, ink);
      if (deg % 30 === 0)
        rd.text(
          deg % 90 ? String(deg / 10) : ['N', 'E', 'S', 'W'][deg / 90],
          p(r * 0.65),
          r * 0.14,
          Math.PI,
          ink,
        );
    }
    rd.finish();
    bindings.push({
      node: g.name,
      source: 'trueHeading',
      property: 'rotation',
      axis: 'z',
      scale: -1,
      period: 2 * Math.PI,
      responseSeconds: 0.15,
    });
    ins.available(`${label}-heading`, 'trueHeading', g.name);
    dd.rod([x, yy + r + 0.006, -0.022], [x, yy + r - 0.008, -0.022], 0.0015, amber);
  }
  for (const [i, x] of screenXs.entries()) {
    sheet(
      d,
      rect(x, y, w + 0.045, h + 0.045, z - 0.006),
      black,
      [0, 0, -1],
      [rect(x, y, w, h, z - 0.006)],
    );
    for (const xx of [x - w / 2 + 0.02, x + w / 2 - 0.02])
      for (const yy of [y - h / 2 + 0.02, y + h / 2 - 0.02])
        d.add(new T.CylinderGeometry(0.003, 0.003, 0.002, 6).rotateX(Math.PI / 2), m.metal, [
          xx,
          yy,
          z - 0.014,
        ]);
    if (i === 0 || i === 5) {
      const label = i === 0 ? 'pilot' : 'copilot',
        g = group(cabin, `A400-${label}-display`, [x, y, z + 0.016]),
        dd = detailKit(g, g.name),
        ii = instrumentGeometry(g, `A400-${label}`);
      ii.horizon('horizon', [0, 0.07, 0], 0.185, 0.19, { blankBackdrop: true });
      sheet(dd, rect(0, 0, w, h, -0.012), black, [0, 0, -1], [rect(0, 0.07, 0.185, 0.19, -0.012)]);
      ii.readout('speed', [0.12, 0.07, -0.02], 'knots', 3, 0.011, ink, false, true);
      dd.text('TAS', [0.12, 0.13, -0.022], 0.007, Math.PI, ink, 'display');
      ii.readout('altitude', [-0.12, 0.07, -0.02], 'feet', 5, 0.008, ink, true, true);
      dd.text('GEO FT', [-0.12, 0.13, -0.022], 0.006, Math.PI, ink, 'display');
      rose(g, label, 0, -0.09, 0.058, dd);
      dd.text('TRUE', [0, -0.013, -0.022], 0.006, Math.PI, ink, 'display');
      ii.readout('vertical', [-0.1, -0.09, -0.02], 'verticalFpm', 4, 0.008, ink, true, true);
      dd.text('FPM', [-0.1, -0.135, -0.022], 0.006, Math.PI, ink);
      dd.text('SIM', [0.11, -0.13, -0.022], 0.008, Math.PI, green, 'display');
      dd.finish();
      bindings.push(...ii.bindings);
      Object.assign(derived, ii.derived);
    } else if (i === 1 || i === 4) {
      const label = i === 1 ? 'pilot-nav' : 'copilot-nav',
        g = group(cabin, `A400-${label}`, [x, y, z]),
        dd = detailKit(g, g.name);
      dd.box([w, h, 0.005], [0, 0, 0.012], black);
      rose(g, label, 0, -0.02, 0.112, dd);
      dd.text('TRUE HEADING', [0, 0.168, 0], 0.01, Math.PI, green, 'display');
      dd.text('NAV --', [0, -0.17, 0], 0.012, Math.PI, green, 'display');
      dd.rod([0, -0.01, -0.025], [0, 0.016, -0.025], 0.002, amber);
      dd.finish();
    } else {
      sheet(d, rect(x, y, w, h, z + 0.009), black, [0, 0, -1]);
      if (i === 2) {
        d.text('SIM PROP RPM', [x, y + 0.17, z], 0.01, Math.PI, green, 'display');
        for (let j = 0; j < 4; j++) {
          const value = `propRpm${j + 1}`,
            source = `engine${j + 1}`;
          sources[source] = {
            component: 'aircraftState',
            path: ['engines', `engine-${j + 1}`, 'rpm'],
          };
          derived[value] = { op: 'multiply', args: [source, 860] };
          const xx = x + 0.105 - j * 0.07;
          ins.dial(
            `rpm-${j + 1}`,
            [xx, y + 0.07, z],
            0.027,
            value,
            [
              [0, -2.2],
              [946, 2.2],
            ],
            [0, 860],
            'RPM',
            { material: green, responseSeconds: 0.15 },
          );
          d.text(String(j + 1), [xx, y + 0.125, z], 0.009, Math.PI, ink);
          for (const yy of [y - 0.01, y - 0.065]) {
            d.add(new T.RingGeometry(0.019, 0.02, 16).rotateY(Math.PI), green, [xx, yy, z]);
            d.text('--', [xx, yy, z - 0.002], 0.008, Math.PI, green);
          }
        }
        d.text('TRQ ITT NG --', [x, y - 0.125, z], 0.009, Math.PI, green, 'display');
      } else {
        d.text('FLIGHT CONTROLS', [x, y + 0.17, z], 0.009, Math.PI, green);
        ins.dial(
          'flaps',
          [x, y + 0.035, z],
          0.06,
          'flapPosition',
          [
            [0, -2],
            [1, 2],
          ],
          [0, 0.5, 1],
          'FLAP',
          { material: green },
        );
        const lg = group(cabin, 'A400-gear-down', [x, y - 0.085, z]),
          ld = detailKit(lg, lg.name);
        for (const xx of [-0.04, 0, 0.04])
          ld.box([0.016, 0.019, 0.003], [xx, xx === 0 ? 0.025 : 0, 0], green);
        ld.finish();
        bindings.push({
          node: lg.name,
          source: 'gearDown',
          property: 'visible',
          scale: 1,
          missing: 'hide',
        });
        d.text('GEAR', [x, y - 0.14, z], 0.009, Math.PI, green);
      }
    }
  }
  // Standby integrated display occupies the narrow strip beside the centre screens.
  const stx = 0.435;
  sheet(
    d,
    rect(stx, 4.675 + lift, 0.105, 0.13, z - 0.01),
    m.dark,
    [0, 0, -1],
    [rect(stx, 4.675 + lift, 0.073, 0.078, z - 0.01)],
  );
  ins.horizon('standby', [stx, 4.675 + lift, z + 0.016], 0.073, 0.078, { blankBackdrop: true });
  for (const side of [-1, 1]) {
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 3; col++) {
        const xx = side * (1.215 + col * 0.05),
          yy = 4.59 + lift - row * 0.072;
        d.box([0.043, 0.032, 0.008], [xx, yy, z - 0.01], m.dark);
        if (row % 2 === 0) pt.knob(xx, yy - 0.023, z - 0.021, 0.012);
      }
    // Slide channels fastened to the fascia behind each folding tray.
    for (const dx of [-0.22, 0.22])
      d.box([0.032, 0.045, 0.195], [side * 0.88 + dx, 4.576, 19.545], m.metal);
    d.box([0.62, 0.035, 0.28], [side * 0.88, 4.59, 19.35], m.dark);
    d.rod([side * 0.58, 4.58, 19.21], [side * 1.18, 4.58, 19.21], 0.014, m.metal);
  }
  // Deep glare shield, FCU and two radio/HUD control banks. They slope back from just over the
  // displays, as in the ILA 2014 photograph, and leave the pilot's line over the nose clear.
  dashboardCover(
    d,
    [
      [-1.3, 5.2, 19.6],
      [1.3, 5.2, 19.6],
    ],
    m.sill,
    black,
  );
  const banks = group(cabin, 'A400-glareshield-controls', [0, 5.17, 19.53]);
  banks.rotation.x = 0.7;
  const bd = detailKit(banks, banks.name),
    bp = panelTools(bd);
  // ILA 2014 photograph: the hood, the FCU and both EFIS/radio heads are black, with grey keys.
  bd.box([2.42, 0.19, 0.02], [0, 0, 0.022], black);
  for (const side of [-1, 1]) {
    bd.box([0.63, 0.19, 0.022], [side * 0.92, 0, 0], m.dark);
    bd.box([0.39, 0.044, 0.008], [side * 0.92, 0.03, -0.018], black);
    bd.text('COM --', [side * 0.92, 0.03, -0.025], 0.012, Math.PI, green, 'display');
    for (let j = 0; j < 6; j++)
      bd.box([0.028, 0.021, 0.008], [side * 0.92 - 0.13 + j * 0.051, -0.025, -0.03], face);
    bp.knob(side * 0.92 - 0.27, 0.01, -0.03, 0.024);
    bp.knob(side * 0.92 + 0.27, 0.01, -0.03, 0.024);
    bd.box([0.2, 0.19, 0.03], [side * 1.19, 0, 0], m.dark);
    for (let j = 0; j < 4; j++)
      bd.box([0.045, 0.03, 0.01], [side * 1.23, 0.07 - j * 0.045, -0.02], face);
    bp.knob(side * 1.15, 0, -0.03, 0.022);
  }
  for (const [x, label] of [
    [0.42, 'SPD'],
    [0.14, 'HDG'],
    [-0.14, 'ALT'],
    [-0.42, 'VS'],
  ]) {
    bd.box([0.22, 0.05, 0.008], [x, 0.04, -0.01], black);
    bd.text('--', [x, 0.04, -0.018], 0.014, Math.PI, green);
    bd.text(label, [x, -0.055, -0.025], 0.01, Math.PI, ink);
    bp.knob(x, -0.02, -0.03, 0.025);
  }
  bd.finish();
  // Roof-mounted HUDs, unlike the C-17's glare-shield projectors: a small projector in the roof and
  // an arm dropping a 20 by 16 cm combiner on the pilot's own centerline, 0.33 m ahead of the eye.
  const eye = { y: 5.42, z: 18.75 };
  for (const side of [-1, 1]) {
    const x = side * 0.83,
      c = { y: eye.y + 0.04, z: eye.z + 0.33 },
      tilt = 0.25,
      w = 0.1,
      h = 0.08,
      corner = (dx, dy) => [x + dx, c.y + dy * Math.cos(tilt), c.z + dy * Math.sin(tilt)],
      rim = [corner(-w, -h), corner(w, -h), corner(w, h), corner(-w, h)],
      outboard = x + side * (w + 0.012);
    sheet(d, rim, combiner, [0, Math.sin(tilt), -Math.cos(tilt)]);
    // A hinged C-frame carries the glass on its top and outboard edges only.
    const [low, high, far] = side > 0 ? [rim[1], rim[2], rim[3]] : [rim[0], rim[3], rim[2]];
    outline(d, [low, high, far], 0.005, black, false);
    outline(d, [far, side > 0 ? rim[0] : rim[1]], 0.002, m.dark, false);
    // The projector hangs 4 cm under the roof facet, which flattens over the outboard post line.
    beveledBox(d, [0.14, 0.09, 0.3], [x, 5.83, eye.z + 0.05], m.dark, 0.015);
    d.box([0.05, 0.05, 0.05], [outboard, 5.81, eye.z + 0.15], m.dark);
    outline(
      d,
      [
        [outboard, 5.8, eye.z + 0.15],
        [outboard + side * 0.008, 5.72, eye.z + 0.36],
        [outboard + side * 0.008, 5.58, eye.z + 0.36],
        corner(side * (w + 0.012), h * 0.4),
      ],
      0.011,
      m.dark,
      false,
    );
  }
  // Two sloping system screens, then the four-throttle bank and separate keyboards/trackballs.
  const ped = group(cabin, 'A400-center-console', [0, 4.48, 18.04]);
  ped.rotation.x = Math.PI / 2;
  const td = detailKit(ped, ped.name),
    tp = panelTools(td);
  beveledBox(td, [0.84, 2.3, 0.39], [0, 0, 0.08], face);
  const forward = group(cabin, 'A400-pedestal-screens', [0, 4.6, 18.91]);
  forward.rotation.x = Math.PI / 4;
  const fd = detailKit(forward, forward.name);
  for (const x of [-0.225, 0.225]) {
    beveledBox(fd, [0.39, 0.5, 0.035], [x, 0, 0], m.dark);
    fd.box([0.325, 0.405, 0.008], [x, 0.025, -0.023], black);
    fd.text(x > 0 ? 'SYSTEMS --' : 'FMS --', [x, 0.1, -0.028], 0.018, Math.PI, green);
    for (let j = 0; j < 6; j++)
      fd.box([0.027, 0.02, 0.009], [x - 0.13 + j * 0.052, -0.225, -0.026], m.dark);
  }
  fd.finish();
  for (let i = 0; i < 4; i++) {
    const x = 0.12 - i * 0.08;
    td.box([0.023, 0.61, 0.009], [x, 0.36, -0.12], black);
    // Airbus-style power levers with sculpted grips: the pedestal lies on its back, so each lever
    // stands up in its own frame.
    const g = group(ped, `A400-throttle-${i + 1}`, [x, 0.28, -0.145]),
      upright = group(g, `${g.name}-lever`);
    upright.rotation.x = -Math.PI / 2;
    const dd = detailKit(upright, g.name);
    leverGeometry(dd, {
      style: 'thrust-airbus',
      height: 0.17,
      rake: 0.06,
      side: i < 2 ? 1 : -1,
      palette: P,
    });
    dd.finish();
    td.text(String(i + 1), [x, 0.03, -0.122], 0.014, Math.PI, ink);
    bindings.push({
      node: g.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.7,
      offset: -0.16,
    });
  }
  for (const x of [-0.27, 0.27]) {
    td.box([0.235, 0.42, 0.018], [x, -0.03, -0.13], m.dark);
    for (let row = 0; row < 6; row++)
      for (let col = 0; col < 5; col++)
        td.box(
          [0.029, 0.026, 0.009],
          [x - 0.084 + col * 0.042, 0.12 - row * 0.054, -0.145],
          m.dark,
        );
    ellipsoid(td, [x, -0.33, -0.17], [0.07, 0.075, 0.042], black, 16);
    for (const yy of [-0.58, -0.86]) {
      td.box([0.25, 0.19, 0.02], [x, yy, -0.13], m.dark);
      td.box([0.2, 0.035, 0.007], [x, yy + 0.055, -0.146], black);
      td.text('--', [x, yy + 0.055, -0.152], 0.012, Math.PI, green);
      for (let j = 0; j < 3; j++) tp.knob(x - 0.08 + j * 0.08, yy - 0.035, -0.16, 0.018);
      for (let j = 0; j < 5; j++)
        td.box([0.024, 0.018, 0.009], [x - 0.083 + j * 0.042, yy + 0.005, -0.15], black);
    }
  }
  // Flap lever in its gate on the right; the speed brake lever and the rotary parking brake (control
  // stations) left of the power levers, as on Airbus pedestals.
  td.box([0.018, 0.3, 0.006], [-0.35, -0.48, -0.118], black);
  td.text('FLAPS', [-0.35, -0.3, -0.122], 0.016, Math.PI, ink);
  td.box([0.018, 0.18, 0.006], [0.27, 0.38, -0.118], black);
  td.text('SPEED BRK', [0.27, 0.25, -0.122], 0.013, Math.PI, ink);
  td.text('PARK BRK', [0.27, 0.505, -0.122], 0.012, Math.PI, ink);
  const flap = group(ped, 'A400-flap-lever', [-0.35, -0.48, -0.16]),
    fu = group(flap, `${flap.name}-upright`);
  fu.rotation.x = -Math.PI / 2;
  const fl = detailKit(fu, flap.name);
  flapSelectorGeometry(fl, { style: 'lever', height: 0.09, palette: P });
  fl.finish();
  bindings.push({
    node: flap.name,
    source: 'flapPosition',
    property: 'rotation',
    axis: 'x',
    scale: -0.6,
  });
  td.finish();
  // The black quadrant cheeks either side of the power levers.
  for (const sx of [-0.148, 0.148])
    d.add(
      place(
        new T.CylinderGeometry(0.15, 0.15, 0.012, 20, 1, false, 0, Math.PI),
        [sx, 4.6, 18.33],
        [0, 0, Math.PI / 2],
      ),
      black,
    );
  // Overhead groups follow MOD photograph: fire guards aft; fuel/electric/air schematics forward.
  const over = group(cabin, 'A400-overhead', [0, 5.88, 17.95]);
  over.rotation.x = -Math.PI / 2;
  const od = detailKit(over, over.name),
    op = panelTools(od);
  beveledBox(od, [1.17, 1.85, 0.09], [0, 0, 0.01], m.dark);
  for (const [label, x, yy, ww, hh] of [
    ['FIRE', 0.28, 0.63, 0.51, 0.49],
    ['DATA', -0.29, 0.63, 0.5, 0.49],
    ['ELEC', 0.28, 0.12, 0.51, 0.45],
    ['FUEL', -0.29, 0.12, 0.5, 0.45],
    ['HYD', 0.28, -0.37, 0.51, 0.43],
    ['AIR', -0.29, -0.37, 0.5, 0.43],
    ['LIGHT', 0, -0.74, 1.05, 0.24],
  ]) {
    outline(od, rect(x, yy, ww, hh, -0.04), 0.0035, ink);
    od.text(label, [x, yy + hh / 2 - 0.035, -0.05], 0.017, Math.PI, ink);
    if (label === 'FIRE') {
      for (let i = 0; i < 4; i++) {
        const xx = x - 0.135 + (i % 2) * 0.27,
          y0 = yy + 0.07 - Math.floor(i / 2) * 0.19;
        od.box([0.16, 0.085, 0.014], [xx, y0, -0.05], black);
        outline(od, rect(xx, y0, 0.17, 0.095, -0.07), 0.007, ins.red);
        od.text(String(i + 1), [xx, y0, -0.06], 0.017, Math.PI, ink);
        od.rod([xx - 0.087, y0 - 0.045, -0.04], [xx - 0.087, y0 + 0.045, -0.08], 0.005, m.metal);
      }
      continue;
    }
    const cols = label === 'LIGHT' ? 8 : 3,
      rows = label === 'LIGHT' ? 1 : 3;
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < cols; col++) {
        const xx = x - ww * 0.32 + (col * ww * 0.64) / (cols - 1),
          y0 = yy + hh * 0.22 - row * hh * 0.26;
        // The APU master pushbutton (a control station) takes this place.
        if (label === 'HYD' && row === 2 && col === 2) continue;
        od.box([0.062, 0.043, 0.012], [xx, y0, -0.05], black);
        outline(od, rect(xx, y0, 0.065, 0.046, -0.058), 0.0022, label === 'FIRE' ? ins.red : ink);
        od.rod([xx - 0.018, y0 + 0.008, -0.063], [xx + 0.018, y0 + 0.008, -0.063], 0.0015, ink);
        od.rod([xx - 0.012, y0 - 0.008, -0.063], [xx + 0.012, y0 - 0.008, -0.063], 0.0015, ink);
        if (row === 2) op.knob(xx, y0, -0.075, 0.016);
      }
    if (['ELEC', 'FUEL', 'HYD'].includes(label))
      od.rod([x - ww * 0.29, yy + 0.025, -0.066], [x + ww * 0.29, yy + 0.025, -0.066], 0.002, ink);
  }
  od.finish();
  for (const side of [-1, 1]) {
    const x = side * 0.83;
    // Sidestick fixed base/boot and articulated grip.
    d.box([0.3, 0.18, 0.45], [side * 1.34, 4.5, 18.85], face);
    // A square bezel and a pleated rubber boot on the side console under the side-stick.
    d.add(place(roundedBox([0.17, 0.016, 0.2], 0.012, 1), [side * 1.34, 4.598, 18.85]), m.dark);
    d.add(
      place(
        lathe(
          [
            [0, 0],
            [0.065, 0],
            [0.06, 0.02],
            [0.045, 0.03],
            [0.044, 0.05],
            [0.03, 0.06],
            [0.028, 0.08],
            [0.018, 0.105],
            [0, 0.105],
          ],
          16,
          28,
        ),
        [side * 1.34, 4.606, 18.85],
      ),
      P.tread,
    );
    const sg = group(cabin, `A400-stick-${side}`, [side * 1.34, 4.71, 18.85]),
      sd = detailKit(sg, sg.name);
    atlasSideStick(sd, P, side);
    sd.finish();
    bindings.push(
      { node: sg.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.22 },
      { node: sg.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.22 },
    );
    for (const dx of [-0.17, 0.17]) {
      const pg = group(cabin, `A400-pedal-${side}-${Math.sign(dx)}`, [x + dx, 4.16, 19.23]),
        pd = detailKit(pg, pg.name);
      atlasPedal(pd, P);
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
    for (const dx of [-0.175, 0.175]) d.box([0.065, 0.115, 0.7], [x + dx, 4.1, 18.57], m.dark);
    d.box([0.47, 0.08, 0.54], [x, 4.48, 18.57], m.dark);
    d.box([0.42, 0.3, 0.49], [x, 4.3, 18.57], m.metal);
    beveledBox(d, [0.64, 0.15, 0.66], [x, 4.585, 18.57], cushion, 0.035);
    const back = group(cabin, `A400-seat-${side}`, [x, 5.09, 18.22]);
    back.rotation.x = -0.1;
    const bd = detailKit(back, back.name);
    beveledBox(bd, [0.64, 0.88, 0.19], [0, 0, 0], seat, 0.04);
    beveledBox(bd, [0.5, 0.74, 0.045], [0, -0.02, 0.12], cushion, 0.018);
    beveledBox(bd, [0.43, 0.25, 0.17], [0, 0.52, 0], seat, 0.025);
    for (const dx of [-0.17, 0.17]) bd.rod([dx, 0.5, 0.11], [dx * 0.4, -0.4, 0.15], 0.027, belt);
    bd.finish();
    for (const dx of [-0.35, 0.35])
      beveledBox(d, [0.075, 0.08, 0.39], [x + dx, 4.83, 18.5], seat, 0.015);
    d.rod([x - 0.27, 4.67, 18.39], [x + 0.23, 4.67, 18.73], 0.027, belt);
    d.box([0.07, 0.027, 0.05], [x, 4.695, 18.58], m.metal);
    d.box([0.16, 0.23, 2.2], [side * 1.47, 4.15, 18.15], m.dark);
    d.box([0.024, 0.27, 0.34], [side * 1.43, 4.55, 17.23], face);
    d.box([0.16, 0.48, 2.2], [side * 1.47, 4.5, 18.15], face);
    d.add(new T.CircleGeometry(0.07, 20).rotateY((side * Math.PI) / 2), black, [
      side * 1.38,
      4.18,
      18.85,
    ]);
    // Cockpit wall ventilation slots and grab handles.
    for (let j = 0; j < 8; j++)
      d.rod(
        [side * 1.43, 4.45 + j * 0.026, 17.1],
        [side * 1.43, 4.45 + j * 0.026, 17.36],
        0.006,
        m.dark,
      );
  }
  // Plinth, threshold and paired stringers down to the hold.
  d.box([0.77, 0.175, 2.15], [0, 4.125, 18.02], m.dark);
  d.box([1.0, 0.085, 0.27], [-1.02, 4.012, 15.946], m.metal);
  for (const side of [-1, 1]) {
    const x = -1.05 + side * 0.34;
    d.rod([x, 2.19, 14.42], [x, 4.04, 15.92], 0.041, m.metal);
    d.box([0.065, 0.215, 1.38], [side * 0.47, 6.03, 17.97], m.dark);
  }
  d.box([3.0, 0.07, 3.6], [0, 4.015, 17.8], m.dark);
  sheet(d, m.bulkhead, liner, [0, 0, 1], [rect(-1.05, 4.25, 0.78, 1.9, 15.9)]);
  for (let i = 0; i < 6; i++)
    d.box([0.72, 0.08, 0.27], [-1.05, 3.85 - i * 0.32, 15.76 - i * 0.26], m.dark);
  d.box([4, 0.05, 17.7], [0, 2.2, 8.35], liner);
  // Fit: the nose closed just ahead of the panel from the floor to the glare shield, and sidewall
  // liners from the floor to the side windows, so no painted skin shows from the seats.
  const fit = detailKit(cabin, 'A400-fit');
  cockpitBulkhead(fit, root, { z: 19.64, yFrom: 4.05, yTo: 5.2, material: face });
  cockpitLiner(fit, root, {
    zFrom: 16.3,
    zTo: 19.62,
    yFrom: 4.05,
    yTo: 5.28,
    material: liner,
    zSteps: 12,
    ySteps: 6,
    inset: 0.025,
  });
  cockpitLiner(fit, root, {
    zFrom: 16.3,
    zTo: 17.2,
    yFrom: 5.28,
    yTo: 5.9,
    material: liner,
    zSteps: 3,
    ySteps: 3,
    inset: 0.025,
  });
  fit.finish();
  d.finish();
  for (const b of bindings) b.source = b.source.replace('A400-copilot.', 'A400-pilot.');
  for (const key of Object.keys(derived)) if (key.startsWith('A400-copilot.')) delete derived[key];
  // Where the real controls are (Airbus layout): the gear lever on the centre panel under the
  // standby display, the speed brake lever and rotary parking brake left of the power levers, four
  // engine master switches behind them, and the APU master pushbutton on the overhead.
  const pedestalTop = 4.597;
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      at: [0.435, 4.72, 19.598],
      label: 'L/G',
      labelAt: [0, 0.05, -0.002],
    },
    { action: 'speedBrake', style: 'lever', at: [0.27, pedestalTop, 18.04 + 0.36], height: 0.09 },
    { action: 'brake', style: 'rotary', at: [0.27, pedestalTop, 18.04 + 0.58], scale: 1.1 },
    ...[0, 1, 2, 3].map((i) => ({
      action: 'engine',
      engine: i,
      style: 'paddle',
      at: [0.12 - i * 0.08, pedestalTop, 18.04 - 0.02],
      rotation: [Math.PI / 2, 0, 0],
      scale: 1.6,
      label: `ENG ${i + 1}`,
      labelAt: [0, 0.032, -0.002],
      labelHeight: 0.0085,
    })),
    {
      action: 'engine',
      style: 'korry',
      at: [0.443, 5.845, 17.95 + 0.499],
      rotation: [-Math.PI / 2, 0, 0],
      scale: 1.6,
      label: 'APU MASTER',
      labelAt: [0, -0.03, -0.002],
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}

/** The Atlas side-stick: a short shaft out of the boot and a tall grip raked forward, the red
 * takeover pushbutton under the thumb on top, a trim/radio switch beside it and a trigger. */
function atlasSideStick(d, P, side) {
  d.add(bar([0, -0.01, 0], [0, 0.06, 0.008], 0.012, 12), P.steel);
  d.add(
    loftUp([
      { y: 0.05, points: superEllipse(0, 0.008, 0.02, 0.025, 16, 2.2) },
      { y: 0.09, points: superEllipse(0, 0.013, 0.022, 0.027, 16, 2.2) },
      { y: 0.13, points: superEllipse(0, 0.019, 0.023, 0.028, 16, 2.3) },
      { y: 0.16, points: superEllipse(0, 0.026, 0.022, 0.027, 16, 2.5) },
      { y: 0.178, points: superEllipse(0, 0.031, 0.017, 0.021, 16, 2.4) },
      { y: 0.184, points: superEllipse(0, 0.032, 0.008, 0.01, 16, 2.2) },
    ]),
    P.grip,
  );
  d.add(
    place(
      new T.CylinderGeometry(0.0065, 0.0065, 0.008, 14),
      [-side * 0.008, 0.182, 0.028],
      [0.25, 0, 0],
    ),
    P.red,
  );
  d.add(place(roundedBox([0.01, 0.008, 0.012], 0.003), [side * 0.01, 0.178, 0.038]), P.black);
  d.add(
    tube(
      [
        [0, 0.15, 0.052],
        [0, 0.138, 0.064],
        [0, 0.124, 0.058],
      ],
      0.0055,
      10,
    ),
    P.black,
  );
}

/** Airbus-type rudder pedal: a broad plate with a rubber face, the toe-brake hinge across its top
 * and a heel ledge, hung from an arm that runs forward to the pedal box. */
function atlasPedal(d, P, { w = 0.12, h = 0.2, lean = 0.22 } = {}) {
  const pad = (g) => place(g, [0, 0, 0], [lean, 0, 0]);
  d.add(pad(roundedBox([w, h, 0.016], 0.016, 1)), P.steel);
  d.add(pad(place(new T.BoxGeometry(w * 0.8, h * 0.7, 0.004), [0, h * 0.04, -0.009])), P.tread);
  d.add(pad(bar([-w * 0.46, h * 0.44, -0.003], [w * 0.46, h * 0.44, -0.003], 0.006, 8)), P.alloy);
  d.add(pad(place(new T.BoxGeometry(w * 0.9, 0.012, 0.05), [0, -h / 2 - 0.004, -0.02])), P.steel);
  d.add(
    pad(
      tube(
        [
          [0, h * 0.3, 0.012],
          [0, h * 0.5 + 0.03, 0.05],
          [0, h * 0.5 + 0.08, 0.11],
        ],
        0.01,
        8,
      ),
    ),
    P.alloy,
  );
}
