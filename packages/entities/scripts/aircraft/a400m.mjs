/** A400M Atlas: explicit stations from Airbus's 2025 general-arrangement views.
 * Cockpit layout from Belyakov's ILA2014 and MOD flight-deck photographs. */
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { smoothSurface } from '../surface-normals.mjs';
import { avionicsUnit } from './avionics-units.mjs';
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
import { crewSeat } from './cockpit-seats.mjs';
import { artBox, artText, consolePanels, controlPanel } from './console-panels.mjs';
import { glassScreen } from './glass-screens.mjs';
import {
  breakerRows,
  bulkhead,
  coaming,
  deckFloor,
  deckSkin,
  fittings,
  grille,
  roofSkirt,
  rubberTray,
  seatColours,
  sideConsole,
  sideWall,
  stowageLid,
  surface,
  wallFrame,
} from './heavy-deck.mjs';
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
    // And down the middle of the windscreen's centre post, or long slivers cut across its crease and
    // hang inside the flight deck.
    for (let t = 1; t < 10 * nv; t++)
      if (t % 10 && clear([0.06, t / 10], 0.05)) steiner.push([[0.06, t / 10]]);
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
  const { stations: controlStations, ...interior } = cockpit(root, {
    paint,
    dark,
    metal,
    glass,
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
  // Everything is in the model's frame. The panel stands at z 19.6, the flight-deck floor is at
  // 4.05, each pilot's eye at (0.83, 5.42, 18.75). Arrangement and colours: ILA 2014 photograph.
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'A400-cabin'),
    ins = instrumentGeometry(cabin, 'A400'),
    { bindings, derived, black } = ins,
    skin = deckSkin(root, ['cockpit']),
    floor = 4.05,
    eye = { y: 5.42, z: 18.75 };
  const face = mat('A400-panel', '#33383c', { side: T.DoubleSide }),
    // Airbus blue-grey: the lower walls, consoles and pedestal; what is above the sills is paler.
    trim = mat('A400-trim', '#697075', { side: T.DoubleSide }),
    liner = mat('A400-liner', '#969da1', { side: T.DoubleSide }),
    ledge = mat('A400-ledge', '#50565a'),
    hood = mat('A400-coaming', '#2a2a29', { roughness: 0.96 }),
    top = mat('A400-console-top', '#33312c', { roughness: 0.96 }),
    pad = mat('A400-sill-pad', '#7b8080', { roughness: 0.95 }),
    carpet = mat('A400-carpet', '#454644', { roughness: 0.96 }),
    green = mat('A400-display-green', '#79cc98', { emissive: '#245b38', emissiveIntensity: 0.5 }),
    combiner = mat('A400-combiner', '#a8e8c8', {
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.1,
    });
  root.userData.cabinLining = {
    frame: '#969da1',
    ceiling: '#969da1',
    wall: '#969da1',
    floor: '#454644',
  };
  // Control parts share the library's rubber/alloy finishes, on this deck's own panel gray.
  const P = partPalette({ panel: trim }),
    seat = seatColours('A400', {
      cushion: '#918e86',
      trim: '#43494e',
      shell: '#59626a',
      pad: '#494f54',
      strap: '#3a3f43',
    });
  // Black panels with white print and pale knobs and keys.
  const plate = {
      face: '#1f2224',
      line: '#8b9092',
      ink: '#eceee8',
      knob: '#c6c8c3',
      mark: '#1b1d1e',
      key: '#8d9291',
    },
    // Lying flat they are lit by the sky alone, which turns a neutral black navy.
    flat = { ...plate, face: '#33312c' };
  const sources = Object.fromEntries(
    ['airspeed', 'pitch', 'roll', 'yaw', 'verticalSpeed', 'gearPosition', 'flapPosition'].map(
      (k) => [
        { airspeed: 'trueAirspeed', gearPosition: 'gear' }[k] ?? k,
        { component: 'aircraftState', path: [k] },
      ],
    ),
  );
  for (const i of [1, 2, 3, 4])
    sources[`engine${i}`] = { component: 'aircraftState', path: ['engines', `engine-${i}`, 'rpm'] };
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

  // ---- main panel: six upright displays, a narrow strip between each pilot's pair and the centre
  const z = 19.6,
    row = 4.79,
    wide = 1.2;
  sheet(d, rect(0, 4.795, 2 * wide, 0.41, z), face, [0, 0, -1]);
  const screen = {
    size: [0.222, 0.296],
    style: 'airbus',
    engine: 'turboprop',
    bezel: { width: [0.014, 0.014], depth: 0.009, colour: '#17191b', keyColour: '#5b6164' },
  };
  for (const [name, x, page] of [
    ['pilot-nav', 0.53, 'nd'],
    ['pilot-display', 0.79, 'pfd'],
    ['engine-display', 0.128, 'engine'],
    ['system-display', -0.128, 'systems'],
    ['copilot-nav', -0.53, 'nd'],
    ['copilot-display', -0.79, 'pfd'],
  ])
    glassScreen(cabin, `A400-${name}`, { ...screen, at: [x, row, z - 0.003], page });
  const onPanel = (name, x, y, w, h, options) =>
    controlPanel(cabin, `A400-${name}`, {
      at: [x, y, z - 0.001],
      rotation: [0, 0, 0],
      size: [w, h],
      look: plate,
      density: 0.42,
      ...options,
    });
  // Left strip: the standby display over the gear lever (a control station) and its three lamps.
  onPanel('gear-panel', 0.33, 4.728, 0.118, 0.17, { draw: () => artText('LDG GEAR', 0, 76, 5) });
  glassScreen(cabin, 'A400-standby', {
    at: [0.33, 4.893, z - 0.003],
    size: [0.082, 0.082],
    page: 'standby',
    style: 'airbus',
    bezel: { width: [0.014, 0.016], depth: 0.012, colour: '#17191b', keyColour: '#5b6164' },
  });
  onPanel('clock-panel', -0.33, 4.88, 0.118, 0.12, {
    rows: [{ row: 'w:12:47', h: 0.8 }, 'b:CHR b:SET', 'b:UTC b:DATE'],
  });
  onPanel('brake-panel', -0.33, 4.728, 0.118, 0.17, {
    title: 'BRAKES',
    rows: ['b:LO b:MED b:MAX', 't:A/SKID', 'k:FAN'],
  });
  const lamps = group(cabin, 'A400-gear-down', [0.33, 4.8, z - 0.007]),
    ld = detailKit(lamps, lamps.name);
  for (const x of [-0.024, 0, 0.024]) ld.box([0.014, 0.014, 0.003], [x, 0, 0], green);
  ld.finish();
  bindings.push({
    node: lamps.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });

  // ---- glareshield: a deep black hood whose edge is a bank of controls leaning toward the crew
  const bankTop = [5.235, 19.475],
    bankFoot = [5.07, 19.42],
    lean = Math.atan2(bankTop[1] - bankFoot[1], bankTop[0] - bankFoot[0]),
    across = [0, 0.4, 0.8, 1.05, wide + 0.02],
    mirrored = (list) => [
      ...list
        .slice(1)
        .reverse()
        .map((x) => -x),
      ...list,
    ],
    // Forward from [y, z], falling gently, until it meets the skin under the windscreen's sill.
    reach = (a, [y, from], fall) => {
      let to = from + 0.04;
      while (to < 21 && skin.near(1, y - fall * (to - from), to) - 0.03 > a) to += 0.02;
      return [y - fall * (to - from), to];
    };
  coaming(d, hood, {
    thick: 0.035,
    xs: mirrored(across),
    at: () => ({
      under: [bankTop[0] - 0.01, bankTop[1] + 0.004],
      lip: [5.262, 19.44],
      crest: [5.274, 19.54],
      fore: [5.27, 19.62],
    }),
  });
  dashboardCover(
    d,
    [
      [-wide - 0.02, 5.268, 19.61],
      [wide + 0.02, 5.268, 19.61],
    ],
    m.sill,
    hood,
  );
  quad(
    d,
    [-wide, ...bankFoot],
    [wide, ...bankFoot],
    [wide, 5.0, z],
    [-wide, 5.0, z],
    hood,
    [0, -1, 0],
  );
  for (const side of [-1, 1])
    sheet(
      d,
      [bankFoot, bankTop, [5.23, z], [5.0, z]].map(([y, zz]) => [side * wide, y, zz]),
      hood,
      [side, 0, 0],
    );
  const bank = group(cabin, 'A400-glareshield-controls', [
    0,
    (bankTop[0] + bankFoot[0]) / 2,
    (bankTop[1] + bankFoot[1]) / 2,
  ]);
  bank.rotation.x = lean;
  const bd = detailKit(bank, bank.name);
  sheet(bd, rect(0, 0, 2 * wide, 0.176, 0), black, [0, 0, -1]);
  bd.finish();
  const onBank = (name, x, w, options) =>
    controlPanel(bank, `A400-${name}`, {
      at: [x, 0, 0],
      rotation: [0, 0, 0],
      size: [w, 0.156],
      look: plate,
      density: 0.42,
      ...options,
    });
  onBank('flight-control-unit', 0, 0.6, {
    rows: [
      { row: 'w:250 w:182 w:10000 w:-0500', h: 0.75 },
      { row: 'k:SPD k:HDG k:ALT k:V/S', h: 1.2 },
      { row: 'b:LOC b:AP1 b:A/THR b:AP2 b:APPR', h: 0.8 },
    ],
  });
  for (const [L, side] of [
    ['L', 1],
    ['R', -1],
  ]) {
    onBank(`display-control-${L}`, side * 0.455, 0.29, {
      rows: [
        { row: 'w:1013 x', h: 0.75 },
        { row: 'k:BARO k:MODE k:RANGE', h: 1.2 },
        { row: 'b:FD b:LS b:CSTR b:WPT b:ARPT', h: 0.8 },
      ],
    });
    avionicsUnit(bank, `A400-radio-${L}`, 'tuner', {
      at: [side * 0.775, 0.012, 0],
      size: [0.32, 0.13],
      style: 'mono',
      lines: ['VHF1 124.850', 'UHF1 311.000', 'HF1    8.992'],
    });
    onBank(`head-up-control-${L}`, side * 1.07, 0.24, {
      title: 'HUD',
      rows: ['b:GREEN t:DCLT k:BRT', 'b:YELLOW t:STBY', 'b:AUTO b:RED k:DISP'],
    });
    // Outboard of the displays: a block of keys under two rotary selectors.
    onPanel(`switches-${L}`, side * 1.058, 4.79, 0.25, 0.36, {
      rows: ['k:PFD k:ND', 'b*6', 'b*6', 'b*6', 'b*6', 'k:VOL k:INT k:PA k:HF'],
    });
  }

  // ---- the panel's ends turn back to the walls, under a pale padded sill
  const turn = 0.57,
    end = 1.49,
    back = (a) => (a - wide) * turn,
    spin = Math.atan(turn),
    inside = group(cabin, 'cockpit-side-trim', [0, 0, 0]);
  for (const side of [-1, 1]) {
    const L = side > 0 ? 'L' : 'R',
      x = side * 0.83,
      stations = [wide - 0.004, 1.35, end];
    surface(
      d,
      [0, 0.5, 1].map((f) =>
        [4.05, 4.6, 5.06].map((y) => {
          const a = wide - 0.004 + f * (skin.near(side, y, 19.44) - 0.025 - wide);
          return [side * a, y, z - back(a)];
        }),
      ),
      trim,
      () => [-side * turn, 0, -1],
    );
    coaming(d, pad, {
      thick: 0.022,
      xs: side > 0 ? stations : stations.map((a) => -a).reverse(),
      at: (sx) => {
        const a = Math.abs(sx),
          zz = z - back(a);
        return {
          under: [5.05, zz],
          lip: [5.092, zz - 0.05],
          crest: [5.1, zz + 0.05],
          fore: reach(a, [5.1, zz + 0.05], 0.05),
        };
      },
    });
    controlPanel(inside, `A400-lighting-${L}`, {
      at: [side * 1.315, 4.83, z - back(1.315) - 0.002],
      rotation: [0, side * spin, 0],
      size: [0.15, 0.3],
      rows: ['b:LAMP', 'k:PANEL', 'k:CONSOLE', 'k:FLOOD'],
      look: plate,
      density: 0.36,
    });
    grille(inside, {
      at: [side * 1.475, 4.78, z - back(1.475) - 0.002],
      rotation: [0, side * spin, 0],
      size: [0.14, 0.14],
      slats: 6,
      colour: '#4d565e',
    });
    // A folding table on its slides under each pilot's pair of displays.
    beveledBox(d, [0.54, 0.035, 0.2], [side * 0.66, 4.565, 19.46], ledge, 0.012);
    for (const dx of [-0.2, 0.2])
      d.box([0.035, 0.03, 0.17], [side * 0.66 + dx, 4.59, 19.56], ledge);
    beveledBox(d, [0.26, 0.05, 0.14], [side * 0.72, 4.525, 19.4], trim, 0.012);

    // ---- side console with the side-stick
    sideConsole(d, skin, {
      side,
      inner: 1.18,
      top: 4.6,
      floor,
      aft: 17.2,
      fore: 19.42,
      material: trim,
      edge: ledge,
      count: 6,
    });
    // A square bezel and a pleated rubber boot under the side-stick.
    d.add(place(roundedBox([0.2, 0.016, 0.24], 0.012, 1), [side * 1.34, 4.603, 18.85]), hood);
    d.add(
      place(
        lathe(
          [
            [0, 0],
            [0.085, 0],
            [0.08, 0.02],
            [0.062, 0.028],
            [0.06, 0.048],
            [0.04, 0.056],
            [0.036, 0.078],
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
    consolePanels(
      inside,
      `A400-console-${L}`,
      { x: side * 1.33, y: 4.601, front: 18.68, width: 0.23, look: flat },
      [
        [0.26, { title: 'AUDIO', rows: ['b:VHF b:UHF b:HF', 'k:VOL k:INT k:PA'] }],
        [0.24, { title: 'OXYGEN', rows: ['d:PSI g:EMER/red', 't:N/100 k:MASK'] }],
        [0.34, { screws: false, draw: rubberTray() }],
      ],
    );
    for (const [zz, long, far] of [
      [18.42, 0.42, 1.92],
      [17.98, 0.42, 2.08],
      [17.52, 0.44, 2.2],
    ])
      stowageLid(d, inside, {
        at: [side * ((1.48 + far) / 2), 4.6, zz],
        size: [far - 1.48, long - 0.02],
        material: ledge,
      });
    // The nose wheel's steering handle, outboard of the stick.
    fittings(inside, [
      [new T.CylinderGeometry(0.05, 0.056, 0.03, 14).translate(side * 1.6, 4.615, 19.0), '#23272a'],
      [new T.BoxGeometry(0.1, 0.03, 0.024).translate(side * 1.6, 4.644, 19.0), '#4a5156'],
    ]);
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
    crewSeat(d, 'airline', {
      at: [x, eye.y - 0.78, eye.z - 0.25],
      floor: eye.y - 0.78 - floor,
      width: 0.52,
      palette: seat,
    });

    // ---- walls: blue-grey up to a rail at the sills, pale above
    sideWall(d, skin, {
      side,
      material: trim,
      rail: ledge,
      railTo: 19.25,
      kick: carpet,
      floor,
      inset: 0.03,
      from: 15.95,
      to: 19.42,
      top: 5.12,
      count: 9,
      rows: 5,
    });
    controlPanel(
      wallFrame(inside, `A400-breakers-${L}`, skin, { side, y: 4.6, z: 16.6, inset: 0.05 }),
      `A400-breaker-panel-${L}`,
      {
        rotation: [0, 0, 0],
        size: [0.9, 0.8],
        thick: 0.05,
        draw: breakerRows(9, 12),
        look: { face: '#2b2f32', line: '#7d8385' },
        density: 0.22,
      },
    );
    grille(wallFrame(inside, `A400-speaker-${L}`, skin, { side, y: 4.88, z: 17.9 }), {
      at: [0, 0, 0],
      size: [0.24, 0.24],
      slats: 9,
      colour: '#59636c',
    });

    // ---- head-up display
    // Roof-mounted, unlike the C-17's glareshield projectors: a small projector in the roof and an
    // arm dropping a 20 by 16 cm combiner on the pilot's own centreline, 0.33 m ahead of the eye.
    const c = { y: eye.y + 0.04, z: eye.z + 0.33 },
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
    outline(d, [far, side > 0 ? rim[0] : rim[1]], 0.002, hood, false);
    // The projector hangs 4 cm under the roof facet, which flattens over the outboard post line.
    beveledBox(d, [0.14, 0.09, 0.3], [x, 5.83, eye.z + 0.05], hood, 0.015);
    d.box([0.05, 0.05, 0.05], [outboard, 5.81, eye.z + 0.15], hood);
    outline(
      d,
      [
        [outboard, 5.8, eye.z + 0.15],
        [outboard + side * 0.008, 5.72, eye.z + 0.36],
        [outboard + side * 0.008, 5.58, eye.z + 0.36],
        corner(side * (w + 0.012), h * 0.4),
      ],
      0.011,
      hood,
      false,
    );
  }

  // ---- pedestal, laid on its back: local +Y runs forward, local -Z is up
  const pedestalTop = 4.5,
    slopeFoot = [pedestalTop, 19.275],
    slopeTop = [4.665, 19.592],
    ped = group(cabin, 'A400-center-console', [0, pedestalTop, 18.04]);
  ped.rotation.x = Math.PI / 2;
  const td = detailKit(ped, ped.name),
    onPed = (name, x, y, w, h, options) =>
      controlPanel(ped, `A400-pedestal-${name}`, {
        at: [x, y, 0],
        rotation: [0, 0, 0],
        size: [w, h],
        look: flat,
        density: 0.36,
        ...options,
      });
  beveledBox(td, [0.72, 2.335, 0.45], [0, 0.0675, 0.225], trim, 0.02);
  td.box([0.695, 2.2, 0.003], [0, 0.03, -0.0005], top);
  // Two more displays on the slope up to the panel, a strip of selectors between them.
  const slope = group(cabin, 'A400-pedestal-screens', [
    0,
    (slopeFoot[0] + slopeTop[0]) / 2,
    (slopeFoot[1] + slopeTop[1]) / 2,
  ]);
  slope.rotation.x =
    Math.PI / 2 - Math.atan2(slopeTop[0] - slopeFoot[0], slopeTop[1] - slopeFoot[1]);
  for (const side of [-1, 1]) {
    glassScreen(slope, side > 0 ? 'A400-FMS-L' : 'A400-FMS-R', {
      ...screen,
      at: [side * 0.182, 0, -0.012],
      page: 'text',
      title: 'ACTIVE/F-PLN',
      lines: [
        'ETSN  1207',
        'DKB   1219  FL180',
        'WUR   1231  FL240',
        'FFM   1244  FL240',
        'ETNW  1322',
      ],
    });
    sheet(
      d,
      [
        [side * 0.36, floor, 19.6],
        [side * 0.36, floor, 19.2],
        [side * 0.36, slopeFoot[0], 19.2],
        [side * 0.36, ...slopeFoot],
        [side * 0.36, ...slopeTop],
      ],
      trim,
      [side, 0, 0],
    );
  }
  const sf = detailKit(slope, slope.name);
  sheet(sf, rect(0, 0, 0.72, 0.36, 0), trim, [0, 0, -1]);
  sf.finish();
  controlPanel(slope, 'A400-display-select', {
    at: [0, 0, -0.002],
    rotation: [0, 0, 0],
    size: [0.098, 0.33],
    rows: ['b:CAPT b:F/O', 'k:DU1 k:DU2', 'k:ND k:SYS', 'b:SWAP'],
    look: flat,
    density: 0.36,
  });
  // A keyboard and trackball for each pilot ahead of the levers.
  const keys = (w, h) => {
    let art = '';
    for (const [r, line] of ['QWERTYUIOP', 'ASDFGHJKL/', 'ZXCVBNM.-+', '1234567890'].entries())
      for (const [c, letter] of [...line].entries()) {
        const x = w * (-0.42 + c * 0.0933),
          y = h * (-0.3 + r * 0.2);
        art += artBox(x, y, w * 0.08, h * 0.16, '#6d7271') + artText(letter, x, y, 7);
      }
    return art;
  };
  for (const side of [-1, 1]) {
    onPed(side > 0 ? 'keyboard-L' : 'keyboard-R', side * 0.178, 1.0, 0.335, 0.2, { draw: keys });
    ellipsoid(td, [side * 0.27, 0.8, 0], [0.066, 0.085, 0.05], hood, 14);
  }
  onPed('surveillance', 0, 1.165, 0.69, 0.11, {
    rows: ['b:ALL b:ENG b:BLEED b:PRESS b:ELEC b:HYD b:FUEL b:COND b:DOOR b:WHEEL b:F/CTL b:STS'],
    screws: false,
  });
  for (let i = 0; i < 4; i++) {
    const x = 0.12 - i * 0.08;
    td.box([0.023, 0.61, 0.006], [x, 0.36, -0.002], black);
    // Airbus-style power levers with sculpted grips: the pedestal lies on its back, so each lever
    // stands up in its own frame.
    const g = group(ped, `A400-throttle-${i + 1}`, [x, 0.28, -0.004]),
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
    bindings.push({
      node: g.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.7,
      offset: -0.16,
    });
  }
  // The black quadrant cheeks either side of the power levers.
  for (const x of [-0.158, 0.158])
    td.add(
      place(
        new T.CylinderGeometry(0.14, 0.14, 0.012, 20, 1, false, 0, Math.PI),
        [x, 0.29, 0],
        [Math.PI / 2, 0, Math.PI / 2],
      ),
      hood,
    );
  // Speed brake lever and rotary parking brake (control stations) left of the power levers, the
  // trim to their right, and the flap lever in its gate farther aft, as on Airbus pedestals.
  const gate = (marks, slot) => (w, h) =>
    artBox(slot, 6, 14, h * 0.76, '#0d0e0e') +
    marks
      .map(([label, v]) => artText(label, slot - w * 0.3, v * h + 6, 7, { fill: flat.ink }))
      .join('');
  onPed('speed-brake', 0.266, 0.36, 0.16, 0.26, {
    title: 'SPEED BRK',
    draw: gate(
      [
        ['RET', -0.32],
        ['1/2', 0],
        ['FULL', 0.33],
      ],
      4,
    ),
  });
  onPed('park-brake', 0.266, 0.59, 0.16, 0.16, { title: 'PARK BRK' });
  onPed('trim', -0.266, 0.42, 0.16, 0.42, {
    title: 'TRIM',
    rows: ['w:0.0', 'k:RUDDER', 'b:RESET', 'k:PITCH'],
  });
  onPed('engine-start', 0, -0.05, 0.69, 0.2, {
    title: 'ENGINE MASTER',
    rows: ['k:MODE x x x x k:IGN'],
  });
  onPed('flap-gate', -0.29, -0.42, 0.11, 0.5, {
    title: 'FLAPS',
    draw: gate(
      [
        ['0', -0.35],
        ['1', -0.17],
        ['2', 0.01],
        ['3', 0.19],
        ['4', 0.36],
      ],
      8,
    ),
  });
  const airdrop = ['g:RED/red g:GREEN', 'b:RAMP b:DOOR b:LOCK', 'k:CDS t:HOOK'],
    radio = [{ row: 'w:311.000 w:124.850', h: 0.7 }, 'k:MHZ b:VHF b:UHF b:HF k:KHZ'];
  for (const [name, x, y, w, h, rows] of [
    ['AERIAL DELIVERY', -0.115, -0.42, 0.23, 0.5, airdrop],
    ['RADIO 1', 0.178, -0.265, 0.335, 0.19, radio],
    ['AUDIO', 0.178, -0.465, 0.335, 0.19, ['b:V1 b:V2 b:U1 b:HF b:SAT', 'k:V1 k:V2 k:U1 k:INT']],
    ['IFF', 0.178, -0.62, 0.335, 0.1, ['w:1200 K:MODE b:IDENT b:M4']],
    ['RADIO 2', -0.178, -0.775, 0.335, 0.19, radio],
    ['WEATHER RADAR', 0.178, -0.775, 0.335, 0.19, ['k:GAIN K:MODE k:TILT', 'b:WX b:TURB b:MAP']],
    ['LIGHTING', 0, -0.98, 0.69, 0.19, ['k:PANEL k:FLOOD k:DOME t:NVG t:STORM k:FLOOR']],
  ])
    onPed(name.replaceAll(' ', '-'), x, y, w, h, { title: name, rows });
  const flap = group(ped, 'A400-flap-lever', [-0.298, -0.426, -0.006]),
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

  // ---- overhead
  // Black, with each system's push buttons in a white outline and the fire handles at the back, as
  // in the MOD photograph. Local +Y runs aft.
  const over = group(cabin, 'A400-overhead', [0, 5.88, 17.95]);
  over.rotation.x = -Math.PI / 2;
  const od = detailKit(over, over.name);
  beveledBox(od, [1.17, 1.85, 0.09], [0, 0, 0.01], ledge);
  od.finish();
  // It hangs under the roof from a skirt in the lining's colour.
  roofSkirt(d, root, {
    material: liner,
    outline: [
      ...[17.05, 17.5, 18, 18.5, 18.85].map((zz) => [0.56, 5.9, zz]),
      [0.3, 5.9, 18.85],
      [0, 5.9, 18.85],
      [-0.3, 5.9, 18.85],
      ...[18.85, 18.5, 18, 17.5, 17.05].map((zz) => [-0.56, 5.9, zz]),
      [-0.3, 5.9, 17.05],
      [0, 5.9, 17.05],
      [0.3, 5.9, 17.05],
    ],
  });
  const roof = { ...plate, face: '#191b1c', line: '#d2d5ce', key: '#54595a' };
  // The APU master push button (a control station) takes the first place of its panel's last row.
  for (const [name, x, y, w, h, rows] of [
    [
      'FIRE',
      0.287,
      0.645,
      0.57,
      0.5,
      [
        'g:ENG1/red g:ENG2/red g:ENG3/red g:ENG4/red',
        'b:AGT1 b:AGT1 b:AGT1 b:AGT1',
        'b:AGT2 b:AGT2 b:AGT2 b:AGT2',
        'c:APU g:APU/red b:TEST c:CARGO',
      ],
    ],
    [
      'NAVIGATION',
      -0.287,
      0.645,
      0.57,
      0.5,
      [
        'k:IR1 k:IR3 k:IR2',
        'b:ADR1 b:ADR3 b:ADR2',
        'c:FAULT c:ALIGN c:ON_BAT',
        'b:GPS b:PRIM1 b:PRIM2 b:SEC',
      ],
    ],
    [
      'ELECTRICAL',
      0.287,
      0.14,
      0.57,
      0.48,
      [
        'b:GEN1 b:GEN2 b:GEN3 b:GEN4',
        'b:BUS_TIE c:AC_ESS/green b:GALLEY',
        'b:BAT1 b:ESS b:APU b:BAT2',
        'w:28.1 b:EXT1 b:EXT2 w:28.0',
      ],
    ],
    [
      'FUEL',
      -0.287,
      0.14,
      0.57,
      0.48,
      [
        'b:FEED1 b:FEED2 b:FEED3 b:FEED4',
        'b:STBY1 b:STBY2 b:STBY3 b:STBY4',
        'b:XFEED c:AUTO/green b:XFEED',
        'g:JETTISON b:PROBE b:PODS g:JETTISON',
      ],
    ],
    [
      'HYDRAULIC    APU',
      0.287,
      -0.34,
      0.57,
      0.46,
      ['b:BLUE b:ELEC b:YELLOW', 'b:PUMP1 g:RAT b:PUMP2', 'x b:START c:AVAIL/green'],
    ],
    [
      'AIR',
      -0.287,
      -0.34,
      0.57,
      0.46,
      ['k:COCKPIT K:XBLEED k:CARGO', 'b:PACK1 b:RAM_AIR b:PACK2', 'b:ENG1 b:ENG2 b:ENG3 b:ENG4'],
    ],
    [
      'LIGHTS',
      0,
      -0.745,
      1.145,
      0.34,
      [
        't:STROBE t:BEACON t:NAV t:RUNWAY t:LAND t:NOSE t:FORM',
        'k:INTEG k:STBY t:DOME b:SIGNS b:ICE b:PITOT k:WIPER k:WIPER',
      ],
    ],
  ])
    controlPanel(over, `A400-overhead-${name.split(' ')[0]}`, {
      at: [x, y, -0.035],
      rotation: [0, 0, 0],
      size: [w, h],
      title: name,
      rows,
      look: roof,
      legend: 8,
      density: 0.27,
    });

  // ---- floor, bulkhead, third seat and the way down to the hold
  deckFloor(d, skin, { y: floor, from: 15.92, to: 19.63, material: carpet });
  cockpitBulkhead(d, root, { z: 19.64, yFrom: 4.05, yTo: 5.05, material: ledge });
  cockpitLiner(d, root, {
    zFrom: 15.95,
    zTo: 17.3,
    yFrom: 5.1,
    yTo: 5.9,
    material: liner,
    zSteps: 4,
    ySteps: 4,
    inset: 0.025,
  });
  bulkhead(d, skin, {
    z: 15.93,
    floor: 2.65,
    crown: 6.1,
    material: liner,
    facing: 1,
    openings: [rect(-1.05, 4.25, 0.78, 1.9, 0)],
  });
  // Locker doors on the rear bulkhead. The breaker panels are on the side walls: seen from the
  // seat, rows of white marks back here fell in the gap under the pilot's own headrest.
  for (const x of [0.02, 0.8]) d.box([0.74, 1.3, 0.03], [x, 4.8, 15.94], trim);
  crewSeat(d, 'airline', {
    at: [0, 4.64, 16.55],
    floor: 4.64 - floor,
    width: 0.5,
    harness: false,
    armrests: 'none',
    palette: seat,
  });
  d.box([1.0, 0.085, 0.27], [-1.02, 4.0, 15.946], ledge);
  for (const side of [-1, 1]) {
    const x = -1.05 + side * 0.34;
    d.rod([x, 2.19, 14.42], [x, 4.04, 15.92], 0.041, m.metal);
  }
  for (let i = 0; i < 6; i++)
    d.box([0.72, 0.08, 0.27], [-1.05, 3.85 - i * 0.32, 15.76 - i * 0.26], m.dark);
  d.box([4, 0.05, 17.7], [0, 2.2, 8.35], liner);
  d.finish();
  // Where the real controls are (Airbus layout): the gear lever on the centre panel under the
  // standby display, the speed brake lever and rotary parking brake left of the power levers, four
  // engine master switches behind them, and the APU master pushbutton on the overhead.
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      // Clear of the pedestal screen's corner as the pilot sees it.
      at: [0.352, 4.768, 19.594],
      scale: 0.8,
      label: 'L/G',
      labelAt: [0.042, 0, -0.002],
    },
    { action: 'speedBrake', style: 'lever', at: [0.262, pedestalTop, 18.04 + 0.35], height: 0.09 },
    { action: 'brake', style: 'rotary', at: [0.266, pedestalTop, 18.04 + 0.585], scale: 1.1 },
    ...[0, 1, 2, 3].map((i) => ({
      action: 'engine',
      engine: i,
      style: 'paddle',
      at: [0.12 - i * 0.08, pedestalTop, 18.04 - 0.055],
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
