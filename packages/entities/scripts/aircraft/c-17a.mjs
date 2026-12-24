/** C-17A: USAF T.O.1C-17A-1 three-view and photographed four-display flight deck.
 * +Z nose, +Y up. Explicit stations, not a scaled generic transport. */
import { avionicsUnit } from './avionics-units.mjs';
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
import { artBox, consolePanels, controlPanel } from './console-panels.mjs';
import { glassScreen } from './glass-screens.mjs';
import {
  breakerRows,
  bulkhead,
  coaming,
  deckFloor,
  deckSkin,
  fittings,
  grille,
  keyboardDisplay,
  lid,
  rubberTray,
  seatColours,
  shareSides,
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

export const c17Frame = () => ({
  heli: false,
  fighter: false,
  large: true,
  radius: 3.43,
  cy: 4.03,
  ry: 3.35,
  cabinZ: 22.75,
  cabinWidth: 3.25,
  eye: [0.87, 5.52, 22.75],
  panelZ: 23.58,
  floor: 4.22,
});
const rect = (x, y, w, h, z) => [
  [x - w / 2, y - h / 2, z],
  [x + w / 2, y - h / 2, z],
  [x + w / 2, y + h / 2, z],
  [x - w / 2, y + h / 2, z],
];
/** A hinged surface. `fittings(d)` draws what rides on it, in airframe coordinates. */
function hinged(root, name, stations, material, bindings, source, scale, fittings) {
  const a = stations[0],
    b = stations.at(-1),
    mount = group(root, `${name}-mount`, a.slice(0, 3)),
    g = group(mount, name);
  mount.quaternion.setFromUnitVectors(
    new T.Vector3(1, 0, 0),
    new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(),
  );
  const inverse = new T.Matrix4()
      .compose(mount.position, mount.quaternion, new T.Vector3(1, 1, 1))
      .invert(),
    temp = new T.Group(),
    d = detailKit(temp, name);
  wing(d, stations, material);
  fittings?.(d);
  d.finish();
  for (const n of [...temp.children]) {
    n.traverse((m) => {
      if (m.isMesh) m.geometry.applyMatrix4(inverse);
    });
    g.add(n);
  }
  bindings.push({ node: name, source, property: 'rotation', axis: 'x', scale });
  return g;
}
/** A loft target whose faces point inward: intake lips and ducts are seen from inside, where an
 * outward-facing, single-sided lip was culled and showed the cowl's inner skin instead. */
const inward = (d) => ({
  add: (geometry, material, at) => {
    const normal = geometry.getAttribute('normal');
    if (normal)
      for (let i = 0; i < normal.count; i++)
        normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i));
    if (geometry.index) {
      const a = geometry.index.array;
      for (let i = 0; i < a.length; i += 3) [a[i + 1], a[i + 2]] = [a[i + 2], a[i + 1]];
    } else
      for (const attribute of Object.values(geometry.attributes))
        for (let i = 0; i < attribute.count; i += 3)
          for (let c = 0; c < attribute.itemSize; c++) {
            const t = attribute.array[(i + 1) * attribute.itemSize + c];
            attribute.array[(i + 1) * attribute.itemSize + c] =
              attribute.array[(i + 2) * attribute.itemSize + c];
            attribute.array[(i + 2) * attribute.itemSize + c] = t;
          }
    return d.add(geometry, material, at);
  },
});
export function buildC17A(s) {
  const root = new T.Group();
  root.name = s.slug;
  const paint = mat('C17-airframe', '#929d9f', { side: T.DoubleSide }),
    dark = mat('C17-trim', '#29343a', { side: T.DoubleSide }),
    metal = mat('C17-alloy', '#a5aeb1', { metalness: 0.7 }),
    seam = mat('C17-seam', '#617075'),
    rubber = mat('C17-tires', '#1a2024'),
    glass = mat('C17-glass', '#b7d1d4', {
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.18,
    });
  const d = detailKit(root, 'C17-exterior'),
    windowReveals = [],
    reveal = { add: (geometry, material) => windowReveals.push([geometry, material]) },
    bindings = [],
    rotors = [],
    enginePoints = [];
  // Outline stations sampled from the flight-manual side/top drawing (53m overall scale).
  const scale = 957 / 53,
    sz = (u) => 26.5 - (u - 203) / scale,
    sy = (v) => (1218 - v) / scale;
  // The first two nose widths follow the drawing's plan (blunt radome, 1.1m half-width 1m aft).
  const sections = [
    [203, 0.025, 1157, 1152],
    [209, 0.62, 1173, 1140],
    [222, 1.12, 1185, 1128],
    [242, 1.57, 1194, 1110],
    [260, 1.96, 1199, 1100],
    [285, 2.55, 1204, 1092],
    [320, 3.17, 1207, 1087],
    [345, 3.43, 1207, 1087],
    [420, 3.43, 1207, 1087],
    [520, 3.43, 1207, 1089],
    [620, 3.43, 1205, 1092],
    [700, 3.42, 1198, 1089],
    [800, 3.35, 1181, 1084],
    [875, 2.94, 1162, 1082],
    [950, 2.07, 1140, 1085],
    [1010, 1.15, 1123, 1091],
    [1065, 0.25, 1110, 1098],
    [1074, 0.025, 1106, 1102],
  ];
  // Round Globemaster section (head-on photographs): a round nose and barrel; aft of the wing the
  // lower body flattens into the broad beaver-tail ramp of the rear photographs. Index order is
  // unchanged.
  const section = (i, w, bottom, top) => {
    const [crown, belly, k] =
        i < 6 ? [2.15, 2.3, 0.45] : i < 11 ? [2.5, 2.8, 0.47] : [2.3, 3.8, 0.55],
      mid = bottom + k * (top - bottom),
      up = (a) => [
        w * Math.pow(Math.sin(a), 2 / crown),
        mid + (top - mid) * Math.pow(Math.cos(a), 2 / crown),
      ],
      down = (a) => [
        w * Math.pow(Math.sin(a), 2 / belly),
        mid - (mid - bottom) * Math.pow(Math.cos(a), 2 / belly),
      ],
      right = [up(0), up(0.5), up(0.98), up(1.42), down(1.42), down(0.98), down(0.5), down(0)];
    return [
      ...right,
      ...right
        .slice(1, 7)
        .map(([x, y]) => [-x, y])
        .reverse(),
    ];
  };
  const rings = sections.map(([u, w, b, t], i) => ({
    z: sz(u),
    points: section(i, w, sy(b), sy(t)),
  }));
  const point = (i, j) => [...rings[i].points[(j + 14) % 14], rings[i].z];
  const windowFace = (i, j) =>
    ([2, 3].includes(i) && [0, 1, 12, 13].includes(j)) ||
    (i === 4 && [1, 12].includes(j)) ||
    (i === 3 && [2, 11].includes(j));
  const lerp = (a, b, t) => a.map((v, j) => v + (b[j] - v) * t);
  // Blunt radome: domed rings between the tip and the first station instead of a cone point.
  const tipY = (rings[0].points[0][1] + rings[0].points[7][1]) / 2,
    firstY = (rings[1].points[0][1] + rings[1].points[7][1]) / 2,
    dome = [0.02, 0.08, 0.25, 0.52].map((f) => {
      const s = Math.sqrt(1 - (1 - f) * (1 - f)),
        y = tipY + (firstY - tipY) * f;
      return {
        z: rings[0].z + (rings[1].z - rings[0].z) * f,
        points: rings[1].points.map(([x, yy]) => [x * s, y + (yy - firstY) * s]),
      };
    });
  loft(d, [rings[0], ...dome, ...rings.slice(1)], paint, {
    skip: (i, j) => windowFace(i - dome.length, j),
  });
  // Window surrounds keep the shell's smooth shading: their vertices carry normals blended from
  // the neighbouring stations instead of one flat facet normal.
  const normalAt = (i, j) => {
    const q = point(i, j),
      mid = (rings[i].points[0][1] + rings[i].points[7][1]) / 2,
      n = new T.Vector3(...point(i, j + 1))
        .sub(new T.Vector3(...point(i, j - 1)))
        .cross(
          new T.Vector3(...point(Math.max(i - 1, 0), j)).sub(new T.Vector3(...point(i + 1, j))),
        )
        .normalize();
    return n.dot(new T.Vector3(q[0], q[1] - mid, 0)) < 0 ? n.negate().toArray() : n.toArray();
  };
  // A glazed patch of the shell (nu x nv facets from station i0, section point j0 on the right)
  // is triangulated in its own (U, V) grid with the grid nodes as Steiner points, so the painted
  // frame and the pane edges follow the shell's curvature and keep its smooth normals.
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
      at = (U, V) => m(blend(point, U, V)),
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
    // Its inside face, 12 mm in and facing the cabin, for the flight deck's light grey lining
    // round the window reveals and across the crown (laid by the cockpit fit).
    const inside = geometry.clone(),
      position = inside.getAttribute('position'),
      normals = inside.getAttribute('normal'),
      order = inside.index.array;
    for (let k = 0; k < position.count; k++) {
      position.setXYZ(
        k,
        position.getX(k) - normals.getX(k) * 0.012,
        position.getY(k) - normals.getY(k) * 0.012,
        position.getZ(k) - normals.getZ(k) * 0.012,
      );
      normals.setXYZ(k, -normals.getX(k), -normals.getY(k), -normals.getZ(k));
    }
    for (let k = 0; k < order.length; k += 3)
      [order[k + 1], order[k + 2]] = [order[k + 2], order[k + 1]];
    windowReveals.push([inside]);
    d.add(geometry, paint);
    for (const h of holes) {
      const pane = h.map((q) => at(...q)),
        c = h.reduce((s, q) => [s[0] + q[0] / h.length, s[1] + q[1] / h.length], [0, 0]);
      sheet(d, pane, glass, normal(...c).toArray());
      outline(d, pane, 0.025, dark);
    }
    return { at, normal };
  };
  for (const side of [-1, 1]) {
    // Head-on and side photographs: a broad front pane and a side pane wrapping the forehead
    // behind a post, a second side pane in the same row beside the pilot, and one small lower
    // window under the front pane. The shell's construction facets do not become extra mullions.
    const front = glazePatch(2, 0, 2, 2, side, [
      [
        [0.11, 0.2],
        [0.11, 1.28],
        [0.95, 1.58],
        [0.95, 0.49],
      ],
      [
        [1.06, 0.53],
        [1.06, 1.62],
        [1.8, 1.88],
        [1.8, 0.78],
      ],
    ]);
    glazePatch(4, 1, 1, 1, side, [
      [
        [0.1, 0.06],
        [0.1, 0.72],
        [0.88, 0.62],
        [0.88, 0.06],
      ],
    ]);
    glazePatch(3, 2, 1, 1, side, [
      [
        [0.18, 0.12],
        [0.18, 0.72],
        [0.8, 0.72],
        [0.8, 0.12],
      ],
    ]);
    const wiper = (t) => {
      const q = lerp([0.11, 0.2], [1.8, 0.78], t);
      return new T.Vector3(...front.at(...q)).addScaledVector(front.normal(...q), 0.02).toArray();
    };
    d.rod(wiper(0.12), wiper(0.55), 0.009, dark);
    d.rod(wiper(0.55), wiper(0.9), 0.007, dark);
  }
  // Skin points at a station: x on the side for a height, or y on the crown/belly for a span.
  const ringAt = (z) => {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    const t = (rings[i].z - z) / (rings[i].z - rings[i + 1].z);
    return rings[i].points.map((q, j) => lerp(q, rings[i + 1].points[j], t));
  };
  const skin = (side, y, z, off = 0.02) => {
    const r = ringAt(z);
    for (let j = 0; j < 7; j++) {
      const [x0, y0] = r[j],
        [x1, y1] = r[j + 1];
      if (y <= y0 && y >= y1) return [side * (x0 + ((x1 - x0) * (y - y0)) / (y1 - y0) + off), y, z];
    }
    return [side * off, y, z];
  };
  const shell = (x, z, lower = false, off = 0.02) => {
    const r = ringAt(z),
      half = lower ? [r[7], r[6], r[5], r[4]] : r.slice(0, 4),
      ax = Math.abs(x);
    for (let j = 0; j < 3; j++) {
      const [x0, y0] = half[j],
        [x1, y1] = half[j + 1];
      if (ax >= x0 && ax <= x1)
        return [x, y0 + ((y1 - y0) * (ax - x0)) / (x1 - x0) + (lower ? -off : off), z];
    }
    return [x, half[3][1], z];
  };
  // A shell quad's corners in the order `loft` joined them. It splits each along its first
  // diagonal, so the two sides of the aircraft fold differently: by up to 9 cm on the shoulder,
  // where a lining folded the other way came out through the paint.
  const facet = (i, j, side) =>
    side > 0
      ? [
          [i, j],
          [i + 1, j],
          [i + 1, j + 1],
          [i, j + 1],
        ]
      : [
          [i, j + 1],
          [i + 1, j + 1],
          [i + 1, j],
          [i, j],
        ];
  // The crown's own height at (x, z), on those facets. The glazed patches bend evenly: `shell`.
  const roofAt = (x, z, off = 0) => {
    let i = 0;
    while (i < rings.length - 2 && z < rings[i + 1].z) i++;
    for (let j = 0; j < 3; j++) {
      if (windowFace(i, j)) continue;
      const q = facet(i, j, x < 0 ? -1 : 1).map(([ii, jj]) => point(ii, jj));
      for (const [p, r, t] of [
        [q[0], q[1], q[2]],
        [q[0], q[2], q[3]],
      ]) {
        const area = (r[0] - p[0]) * (t[2] - p[2]) - (t[0] - p[0]) * (r[2] - p[2]),
          f = ((Math.abs(x) - p[0]) * (t[2] - p[2]) - (t[0] - p[0]) * (z - p[2])) / area,
          g = ((r[0] - p[0]) * (z - p[2]) - (Math.abs(x) - p[0]) * (r[2] - p[2])) / area;
        if (f >= -1e-9 && g >= -1e-9 && f + g <= 1 + 1e-9)
          return [x, p[1] + f * (r[1] - p[1]) + g * (t[1] - p[1]) + off, z];
      }
    }
    return shell(x, z, false, off);
  };
  const pane = mat('C17-eyebrow-pane', '#a9bcc6', { roughness: 0.35 });
  for (const side of [-1, 1]) {
    // Eyebrow windows above the clearview side window are separate small apertures. Their solid
    // roof was not carved in this low-poly shell: a dark inset lies flush on the skin outside, and
    // a pane of daylight on the crown lining is seen from the cabin. Each is folded along the section
    // line it crosses, where a single flat sheet sank under the skin.
    const beyond = ([x, z]) => Math.abs(x) - ringAt(z)[1][0],
      eyebrow = [
        [side * 0.79, 23.24],
        [side * 1.14, 22.99],
        [side * 1.17, 22.51],
        [side * 0.8, 22.72],
      ].flatMap((p, k, all) => {
        const q = all[(k + 1) % 4],
          f = beyond(p),
          g = beyond(q);
        return f * g < 0 ? [p, lerp(p, q, f / (f - g))] : [p];
      });
    for (const [target, off, border, trim] of [
      [d, 0.01, 0.018, paint],
      [reveal, -0.03, 0.012, dark],
    ]) {
      for (const part of [-1, 1])
        sheet(
          target,
          eyebrow.filter((p) => part * beyond(p) > -1e-9).map(([x, z]) => roofAt(x, z, off)),
          target === d ? dark : pane,
          [side * Math.sign(off), Math.sign(off), 0],
        );
      outline(
        target,
        eyebrow.map(([x, z]) => roofAt(x, z, off)),
        border,
        trim,
      );
    }
    // Crown lining over the pilots, between the windscreen patch and the overhead, and the
    // shoulder above the side liners aft of the side window. Folded where the skin folds.
    for (const [i, j] of [
      [4, 0],
      [5, 0],
      [5, 1],
    ]) {
      const n = normalAt(i, j);
      quad(
        reveal,
        ...facet(i, j, side).map(([ii, jj]) => {
          const q = point(ii, jj),
            m = normalAt(ii, jj);
          return [side * (q[0] - m[0] * 0.012), q[1] - m[1] * 0.012, q[2] - m[2] * 0.012];
        }),
        undefined,
        [-side * n[0], -n[1], -n[2]],
      );
    }
    // The probe's mast is rooted 3 cm inside the nose skin at its station; it started 9 cm
    // outside, where the nose would be if it were as wide at this height as at its waist.
    d.rod(skin(side, 4.5, 24.6, -0.03), [side * 1.6, 4.55, 24.25], 0.017, metal);
    d.rod([side * 1.6, 4.55, 24.25], [side * 1.65, 4.55, 24.7], 0.013, metal);
  }
  // Selected skin seams, access hatches and fasteners, on the faceted surface.
  for (const i of [2, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) {
    const pts = rings[i].points.map(([x, y]) => [x * 1.0015, 4 + (y - 4) * 1.0015, rings[i].z]);
    outline(d, pts, 0.006, seam);
    for (let j = 0; j < 14; j++)
      for (let k = 1; k < 5; k++) {
        const a = pts[j],
          b = pts[(j + 1) % 14];
        d.add(
          new T.SphereGeometry(0.008, 5, 3),
          metal,
          a.map((v, c) => v + ((b[c] - v) * k) / 5),
        );
      }
  }
  for (const side of [-1, 1]) {
    // Crew entry and paratroop door outlines, handles and vents follow the rounded side skin.
    for (const [z, y, w, h] of [
      [20.22, 2.55, 0.75, 1.8],
      [-0.3, 2.7, 1.09, 2.03],
    ]) {
      const pts = [
        [y - h / 2, z - w / 2],
        [y + h / 2, z - w / 2],
        [y + h / 2, z + w / 2],
        [y - h / 2, z + w / 2],
      ].map(([yy, zz]) => skin(side, yy, zz, 0.012));
      outline(d, pts, 0.016, seam);
      d.rod(skin(side, y, z - 0.15, 0.028), skin(side, y, z + 0.15, 0.028), 0.019, metal);
      d.box([0.015, 0.18, 0.24], skin(side, y + 0.48, z, 0.024), dark);
    }
    // Main-gear sponsons grow out of the lower side skin rather than hanging beside it.
    const sp = [
      [13, 0.08, 2.45, 0.1],
      [11.8, 1.0, 2.1, 0.7],
      [9.7, 1.54, 1.86, 1.0],
      [5.0, 1.63, 1.7, 1.09],
      [1.7, 1.55, 1.8, 1.1],
      [-1.0, 1.17, 2.1, 0.85],
      [-2.5, 0.06, 2.5, 0.1],
    ].map(([z, rx, cy, ry]) => ({
      z,
      points: Array.from({ length: 16 }, (_, j) => [
        side * 3.4 + Math.sin((j * Math.PI) / 8) * rx,
        cy + Math.cos((j * Math.PI) / 8) * ry,
      ]),
    }));
    loft(d, sp, paint);
    const vx = 3.4 + 1.6 * Math.sqrt(1 - (0.45 / 1.05) * (0.45 / 1.05));
    d.box([0.035, 0.35, 0.7], [side * vx, 2.23, 8.4], dark);
    for (let j = 0; j < 8; j++)
      d.rod(
        [side * (vx + 0.03), 2.08 + j * 0.04, 8.05],
        [side * (vx + 0.03), 2.08 + j * 0.04, 8.74],
        0.011,
        metal,
      );
    // The walkway stencil lies on the sponson's shoulder, a finger off the facet it is read on
    // and leaning with it. It stood upright in the air 0.12 to 0.16 m outside that facet.
    {
      const t = (sp[2].z - 7) / (sp[2].z - sp[3].z),
        [upper, lower] = (side > 0 ? [1, 2] : [15, 14]).map((j) =>
          lerp(sp[2].points[j], sp[3].points[j], t),
        ),
        f = (upper[1] - 2.65) / (upper[1] - lower[1]),
        run = Math.hypot(lower[0] - upper[0], lower[1] - upper[1]),
        out = (upper[1] - lower[1]) / run,
        up = Math.abs(lower[0] - upper[0]) / run,
        label = d.text(
          'NO STEP',
          [upper[0] + (lower[0] - upper[0]) * f + side * out * 0.012, 2.65 + up * 0.012, 7],
          0.08,
          (side * Math.PI) / 2,
          dark,
        );
      label.rotation.order = 'YXZ';
      label.rotation.x = -Math.atan2(up, out);
    }
  }
  const ws = [
    [0, 7.15, 14.2, 0.4, 0.4],
    [3.3, 6.95, 12.43, 1.4, 0.4],
    [7.57, 6.54, 10.05, 0.6, 0.35],
    [14.22, 5.88, 6.25, -0.1, 0.25],
    [25.18, 4.38, 0.17, -2.06, 0.11],
  ];
  const station = (x) => {
    const i = ws.findIndex((a) => a[0] >= x),
      a = ws[Math.max(0, i - 1)],
      b = ws[Math.max(1, i)],
      t = (x - a[0]) / (b[0] - a[0]);
    return a.map((v, j) => (j === 0 ? x : v + (b[j] - v) * t));
  };
  const cut = (x, side, back = false) => {
    const [xx, y, le, te, h] = station(x),
      hinge = le + (te - le) * 0.73;
    return [side * xx, y, back ? hinge : le, back ? te : hinge, back ? h * 0.34 : h];
  };
  // The flaps' end ribs stand 3 cm apart (they were 10 cm apart, a slot of sky a hand wide). The
  // aileron keeps 8 cm from the outer flap, whose trailing corner swings outboard as it lowers.
  const flaps = [
      [0, 3.5, 12.935],
      [1, 12.965, 18.4],
    ],
    aileron = [18.48, 25.18];
  // The fixed wing as lofted: the planform rows and one between each pair of hinged surfaces,
  // and where it ends at each. Each flap is one straight panel, so at a planform kink inside a
  // flap's span the wing ends on that flap's own hinge line, and its edge turns between
  // surfaces. At 0.73 of the chord at the kinks, the wing ran 0.13 m into the inner flap and
  // stopped 5 cm short of the outer one, with sky along its hinge line.
  const hingedSpans = [...flaps.map(([, lo, hi]) => [lo, hi]), aileron],
    lofted = [
      ...ws,
      ...hingedSpans.slice(1).map(([lo], k) => station((hingedSpans[k][1] + lo) / 2)),
    ].sort((a, b) => a[0] - b[0]),
    wingEnd = lofted.map(([x, , le, te]) => {
      const span = hingedSpans.find(([lo, hi]) => x > lo && x < hi);
      if (!span) return le + (te - le) * 0.73;
      const [a, b] = span.map((v) => cut(v, 1, true)[2]);
      return a + ((b - a) * (x - span[0])) / (span[1] - span[0]);
    });
  const wingBack = (x) => {
    const i = Math.max(
        1,
        lofted.findIndex((a) => a[0] >= x),
      ),
      a = lofted[i - 1][0];
    return wingEnd[i - 1] + ((wingEnd[i] - wingEnd[i - 1]) * (x - a)) / (lofted[i][0] - a);
  };
  // The wing's upper skin at span x and station zz, as `wing` draws the fixed panel: full
  // section height a quarter of the way back, 0.52 of it at three quarters, none at either edge.
  const wingTop = (x, zz) => {
    const [, y, le, , h] = station(x),
      g = Math.min(1, Math.max(0, (le - zz) / (le - wingBack(x)))),
      rise = g < 0.25 ? g / 0.25 : g < 0.75 ? 1 - 0.96 * (g - 0.25) : (0.52 * (1 - g)) / 0.25;
    return y + h * rise;
  };
  for (const side of [-1, 1]) {
    wing(
      d,
      lofted.map(([x, y, le, , h], i) => [side * x, y, le, wingEnd[i], h]),
      paint,
    );
    // The fixed trailing edge inboard of the inner flap, a finger short of its end rib. The
    // planform ran on to the centreline but nothing was built there, so sky showed between the
    // body and the flap's inboard end.
    wing(
      d,
      [0, ws[1][0], flaps[0][1] - 0.01].map((x) => cut(x, side, true)),
      paint,
    );
    for (const [j, lo, hi] of flaps) {
      const ends = [lo, hi].map((x) => cut(x, side, true));
      hinged(
        root,
        `C17-flap-${side}-${j}`,
        ends,
        paint,
        bindings,
        'flapPosition',
        -side * 0.62,
        // Hinge fairings ride on the flap, on its own straight trailing edge. They were fixed
        // pods on the wing's kinked edge line (at 9.3 m, 4 cm clear of the flap) and stayed
        // behind when the flap went down.
        (fd) => {
          for (const x of [5, 9.3, 13.6, 18.4].filter((x) => x >= lo && x <= hi)) {
            const t = (x - lo) / (hi - lo),
              y = ends[0][1] + (ends[1][1] - ends[0][1]) * t,
              te = ends[0][3] + (ends[1][3] - ends[0][3]) * t;
            ellipsoid(
              fd,
              [side * x, y - 0.06, te - 0.28],
              [0.09, 0.12, 0.47],
              paint,
              10,
            ).rotation.x = 0.06;
          }
        },
      );
    }
    hinged(
      root,
      `C17-aileron-${side}`,
      aileron.map((x) => cut(x, side, true)),
      paint,
      bindings,
      'rollInput',
      -0.35,
    );
    // Fifteen-degree outward canted winglet, swept aft in side elevation.
    wing(
      d,
      [
        [side * 25.18, 4.38, 0.17, -2.06, 0.11],
        [side * 25.875, 7.1, -2.46, -3.31, 0.045],
      ],
      paint,
    );
    // Seam lines and their fasteners lie on the upper skin of the fixed wing. They were drawn at
    // fixed fractions of the section height: the chordwise rod ran straight from 0.4 m above
    // the leading edge to above the flap, and the aft spanwise line stood up to 0.19 m clear.
    for (const x of [5, 9.3, 13.6, 18.4, 22.2]) {
      const [, y, le, te] = station(x),
        chord = le - wingBack(x);
      outline(
        d,
        [le - 0.12, le - chord * 0.25, le - chord * 0.75, le - chord + 0.05].map((zz) => [
          side * x,
          wingTop(x, zz) + 0.0035,
          zz,
        ]),
        0.007,
        seam,
        false,
      );
      for (let k = 1; k < 7; k++) {
        const zz = le + ((te - le) * k) / 8;
        if (zz > le - chord + 0.05)
          d.add(new T.SphereGeometry(0.008, 5, 3), metal, [side * x, wingTop(x, zz) + 0.002, zz]);
      }
      // The aileron's fairing stays on the wing; the flaps carry their own.
      if (x > 18.4) {
        const fair = ellipsoid(d, [side * x, y - 0.08, te - 0.28], [0.09, 0.12, 0.47], paint, 10);
        fair.rotation.x = 0.06;
      }
    }
    for (const frac of [0.15, 0.69])
      outline(
        d,
        ws.slice(1).map(([x, , le, te]) => {
          const zz = le + (te - le) * frac;
          return [side * x, wingTop(x, zz) + 0.0035, zz];
        }),
        0.007,
        seam,
        false,
      );
    // Sunk 3 cm in the winglet's tip; it hung 5 cm above it.
    ellipsoid(d, [side * 25.88, 7.16, -2.95], [0.045, 0.065, 0.14], side > 0 ? d.red : d.green, 10);
  }
  // Fin and the swept, slightly drooped 65-foot horizontal stabilizer.
  // The fin's aft foot is sunk 0.12 m in the falling crown, on the hinge line produced. At its
  // old height it stood up to 0.18 m above the crown, with sky under the fin's last 2 m.
  const crownAt = (z) => shell(0, z, false, 0)[1],
    hingeRun = 7.54 / 8.25,
    finAft = crownAt(-15.8) - 0.12;
  const fin = [
    [0, 7.38, -9.8],
    [0, 7.9, -11.5],
    [0, 15.45, -18.0],
    [0, 16.79, -18.7],
    [0, 16.72, -20.4],
    [0, 15.7, -23.34],
    [0, finAft, -15.8 + (7.45 - finAft) * hingeRun],
  ];
  const width = (p) => 0.48 - (p[1] - 7.38) * 0.034;
  for (const side of [-1, 1])
    sheet(
      d,
      fin.map((p) => [side * width(p), p[1], p[2]]),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < fin.length; i++) {
    const a = fin[i],
      b = fin[(i + 1) % fin.length];
    quad(
      d,
      [-width(a), a[1], a[2]],
      [-width(b), b[1], b[2]],
      [width(b), b[1], b[2]],
      [width(a), a[1], a[2]],
      paint,
      [0, 1, 0.5],
    );
  }
  const rudMount = group(root, 'C17-rudder-mount', [0, 7.45, -15.8]),
    rud = group(rudMount, 'C17-rudder');
  rudMount.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    new T.Vector3(0, 8.25, -7.54).normalize(),
  );
  const inv = new T.Matrix4()
      .compose(rudMount.position, rudMount.quaternion, new T.Vector3(1, 1, 1))
      .invert(),
    rd = detailKit(rud, rud.name);
  // The rudder's foot follows the tail cone's crown, 4 cm inside it, with a corner at each body
  // station it passes. Its straight foot stood 0.18 to 0.22 m above the cone for all its length.
  const rudFore = crownAt(-15.8) - 0.04,
    rudForeZ = -15.8 + (7.45 - rudFore) * hingeRun,
    rp = [
      [0, rudFore, rudForeZ],
      [0, 15.7, -23.34],
      [0, 15.67, -25.5],
      [0, crownAt(-18.6) - 0.04, -18.6],
      ...rings
        .filter((r) => r.z > -18.6 && r.z < rudForeZ)
        .map((r) => [0, crownAt(r.z) - 0.04, r.z])
        .reverse(),
    ];
  for (const side of [-1, 1])
    sheet(
      rd,
      rp.map((p) => new T.Vector3(side * 0.12, p[1], p[2]).applyMatrix4(inv).toArray()),
      paint,
      [side, 0, 0],
    );
  for (let i = 0; i < rp.length; i++) {
    const a = rp[i],
      b = rp[(i + 1) % rp.length];
    const pts = [
      [-0.12, a[1], a[2]],
      [-0.12, b[1], b[2]],
      [0.12, b[1], b[2]],
      [0.12, a[1], a[2]],
    ].map((p) => new T.Vector3(...p).applyMatrix4(inv).toArray());
    const n = new T.Vector3(...pts[1])
      .sub(new T.Vector3(...pts[0]))
      .cross(new T.Vector3(...pts[3]).sub(new T.Vector3(...pts[0])));
    sheet(rd, pts, paint, n.toArray());
  }
  rd.finish();
  bindings.push({
    node: rud.name,
    source: 'yawInput',
    property: 'rotation',
    axis: 'y',
    scale: 0.4,
  });
  const hs = [
    [0.3, 15.55, -18.4, -24.1, 0.22],
    [9.906, 15.13, -24.0, -26.12, 0.08],
  ];
  for (const side of [-1, 1]) {
    wing(
      d,
      hs.map(([x, y, le, te, h]) => [side * x, y, le, le + (te - le) * 0.72, h]),
      paint,
    );
    hinged(
      root,
      `C17-elevator-${side}`,
      hs.map(([x, y, le, te, h]) => [side * x, y, le + (te - le) * 0.72, te, h * 0.3]),
      paint,
      bindings,
      'pitchInput',
      side * 0.32,
    );
  }
  ellipsoid(d, [0, 15.76, -22.2], [0.45, 0.48, 4.3], paint, 20);
  // Four F117 nacelles. Hollow lips, recessed fan/spinner, core exit and high pylons.
  for (const [i, x] of [14.22, 7.57, -7.57, -14.22].entries()) {
    const outer = Math.abs(x) > 10,
      front = outer ? 11.92 : 15.93,
      cy = outer ? 3.73 : 4.13,
      id = `engine-${i + 1}`;
    const ring = (z, r) => ({
      z,
      points: Array.from({ length: 32 }, (_, j) => [
        x + Math.sin((j * Math.PI) / 16) * r,
        cy + Math.cos((j * Math.PI) / 16) * r,
      ]),
    });
    loft(
      d,
      [
        [front, 1.3],
        [front - 0.18, 1.41],
        [front - 1.2, 1.47],
        [front - 3.8, 1.25],
        [front - 4.75, 0.93],
      ].map(([z, r]) => ring(z, r)),
      paint,
      { caps: false },
    );
    loft(inward(d), [ring(front, 1.3), ring(front - 0.13, 1.18), ring(front - 0.75, 1.14)], metal, {
      caps: false,
    });
    loft(d, [ring(front - 0.74, 1.14), ring(front - 1.0, 1.07)], dark, { caps: false });
    d.add(new T.CircleGeometry(1.14, 32), dark, [x, cy, front - 1.05]);
    const fan = group(root, `C17-engine-fan-${i + 1}`, [x, cy, front - 0.9]),
      fd = detailKit(fan, fan.name);
    for (let j = 0; j < 24; j++) {
      const a = (j * Math.PI) / 12,
        at = (r, off = 0) => [Math.sin(a + off) * r, Math.cos(a + off) * r, 0];
      sheet(fd, [at(0.28), at(1.1, 0.18), at(1.1, 0.25), at(0.28, 0.14)], metal, [0, 0, 1]);
    }
    ellipsoid(fd, [0, 0, 0.12], [0.3, 0.3, 0.48], dark, 16);
    fd.finish();
    rotors.push({ node: fan.name, axis: 'z', multiplier: 1, engine: id });
    const rear = front - 4.8;
    loft(d, [ring(rear, 0.93), ring(rear - 0.22, 0.82), ring(rear - 0.45, 0.63)], metal, {
      caps: false,
    });
    d.add(new T.CircleGeometry(0.63, 24).rotateY(Math.PI), dark, [x, cy, rear - 0.46]);
    ellipsoid(d, [x, cy, rear - 0.2], [0.3, 0.3, 0.6], dark, 16);
    const [, wy, le, te] = station(Math.abs(x));
    for (const sign of [-1, 1])
      sheet(
        d,
        [
          [x + sign * 0.16, cy + 0.65, rear + 0.35],
          [x + sign * 0.16, wy + 0.1, te + 0.1],
          [x + sign * 0.16, wy + 0.1, le + 0.5],
          [x + sign * 0.16, cy + 1.2, front - 1.5],
        ],
        paint,
        [sign, 0, 0],
      );
    for (const z of [front - 0.4, front - 2.7, front - 3.8])
      d.ring(z === front - 3.8 ? 1.255 : 1.42, 0.009, [x, cy, z], seam);
    enginePoints.push({ id, position: [x, cy, front - 2.5] });
  }
  const wheel = (dd, x, y, z, r, w) => {
    dd.add(new T.CylinderGeometry(r, r, w, 24).rotateZ(Math.PI / 2), rubber, [x, y, z]);
    for (const side of [-1, 1]) {
      dd.add(new T.CylinderGeometry(r * 0.56, r * 0.56, 0.02, 16).rotateZ(Math.PI / 2), metal, [
        x + side * (w / 2 + 0.008),
        y,
        z,
      ]);
      dd.ring(r * 0.82, 0.012, [x + side * (w / 2 + 0.012), y, z], dark, 'x');
    }
  };
  for (const side of [-1, 1]) {
    const g = group(root, `C17-main-gear-${side}`, [side * 4.35, 0, 4.31]),
      dd = detailKit(g, g.name);
    for (const z of [-1.23, 1.23]) {
      for (const x of [-0.6, 0, 0.6]) wheel(dd, x, 0.59, z, 0.59, 0.42);
      dd.rod([-0.62, 0.59, z], [0.62, 0.59, z], 0.11, metal);
      dd.rod([0, 0.7, z], [0, 2.1, z + 0.1], 0.1, metal);
      dd.rod([0, 1.1, z], [side * -0.7, 1.7, z + 0.5], 0.065, metal);
    }
    dd.box([0.045, 0.75, 4.6], [side * 0.84, 1.35, 0], paint);
    dd.finish();
    bindings.push(
      { node: g.name, source: 'gear', property: 'position', axis: 'y', scale: -1.6, offset: 1.6 },
      { node: g.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
    );
  }
  const ng = group(root, 'C17-nose-gear', [0, 0, 23.15]),
    nd = detailKit(ng, ng.name);
  for (const side of [-1, 1]) {
    wheel(nd, side * 0.32, 0.44, 0, 0.44, 0.28);
    nd.rod([side * 0.18, 0.44, 0], [side * 0.15, 1.08, 0.18], 0.055, metal);
    nd.box([0.03, 0.44, 1.7], [side * 0.53, 1.32, -0.14], paint);
  }
  nd.rod([0, 0.8, 0.1], [0, 2, -0.1], 0.08, metal);
  nd.rod([0, 1.2, 0], [0, 1.7, -1.15], 0.055, metal);
  nd.finish();
  bindings.push(
    { node: ng.name, source: 'gear', property: 'position', axis: 'y', scale: -1.6, offset: 1.6 },
    { node: ng.name, source: 'gearExposed', property: 'visible', scale: 1, missing: 'hide' },
  );
  // Closed cargo ramp outline on the flat beaver-tail underside; side doors and maintenance
  // features stay modest at distance.
  for (const side of [-1, 1])
    outline(
      d,
      [
        [2.65, -1.6],
        [2.55, -4.5],
        [2.4, -7.5],
        [2.05, -11],
        [1.7, -14.7],
        [0.9, -19.4],
      ].map(([x, z]) => shell(side * x, z, true, 0.015)),
      0.02,
      seam,
      false,
    );
  outline(
    d,
    [-2.65, -1.8, -0.9, 0, 0.9, 1.8, 2.65].map((x) => shell(x, -1.6, true, 0.02)),
    0.022,
    metal,
    false,
  );
  // The top of the airframe on the centreline: the crown, or the wing centre section where it
  // stands above the crown (the section `wing` draws: full height a quarter of the way back,
  // 0.52 of it at three quarters).
  const spine = (z) => {
    const [, y, le, te, h] = ws[0],
      g = (le - z) / ((le - te) * 0.73),
      rise = g < 0.25 ? g / 0.25 : g < 0.75 ? 1 - 0.96 * (g - 0.25) : (0.52 * (1 - g)) / 0.25;
    return Math.max(shell(0, z, false, 0)[1], g > 0 && g < 1 ? y + h * rise : 0);
  };
  // Blade antennas stand 4 cm deep in that surface at their own stations. At one fixed height
  // the forward two hung 5 cm above it.
  for (const z of [15, 5, -5]) {
    const base = Math.min(spine(z + 0.3), spine(z - 0.35)) - 0.04;
    sheet(
      d,
      [
        [0.025, base, z + 0.3],
        [0.025, base + 0.54, z - 0.05],
        [0.025, base, z - 0.35],
      ],
      dark,
      [1, 0, 0],
    );
  }
  // The beacon stands on the wing centre section; at the crown's height it was buried in it.
  ellipsoid(d, [0, spine(10.5) + 0.03, 10.5], [0.13, 0.09, 0.18], d.red, 12);
  // Exterior operator identifiers are supplied by the selected livery.
  d.finish();
  const { stations: controlStations, ...interior } = cockpit(root, {
    paint,
    dark,
    metal,
    glass,
    windowReveals,
    roof: (x, z) => roofAt(x, z)[1],
  });
  cleanGeometry(root);
  return {
    root,
    frame: { ...c17Frame(), controlStations },
    enginePoints,
    visual: { rotors, gearNodes: [], flaps: [], ailerons: [], animation: { bindings }, interior },
    modelSignals: {
      sources: interior.sources,
      derived: interior.derived,
      bindings: [...interior.bindings, ...bindings],
    },
  };
}

/** An open chart stowage, printed on a console panel: a black well with two folders standing in it. */
const chartPocket = (w, h) =>
  artBox(0, 5, w - 30, h - 44, '#101314') +
  artBox(-8, 2, w - 80, h - 70, '#c9c5b4') +
  artBox(10, 12, w - 84, h - 78, '#6b7f8f');

function cockpit(root, m) {
  const cabin = group(root, 'cockpit'),
    d = detailKit(cabin, 'C17-cabin'),
    ins = instrumentGeometry(cabin, 'C17', { style: 'military', flange: true }),
    { bindings, derived, ink, black } = ins;
  const face = mat('C17-panel', '#81878a', { side: T.DoubleSide }),
    // Single-sided: a lining is only ever seen from the cabin.
    liner = mat('C17-liner', '#989e9f'),
    carpet = mat('C17-carpet', '#46413a', { roughness: 0.96 }),
    hood = mat('C17-coaming', '#2b2a28', { roughness: 0.96 }),
    ledge = mat('C17-ledge', '#73716a'),
    consoleTop = mat('C17-console-top', '#37332c', { roughness: 0.96 }),
    combiner = mat('C17-combiner', '#a8e8c8', {
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
      side: T.DoubleSide,
      roughness: 0.1,
    }),
    green = mat('C17-green-display', '#7bcda5', { emissive: '#285c42', emissiveIntensity: 0.5 });
  // What the furniture leaves bare is lined in the same light grey as the walls: the deck's
  // window surrounds, crown and sidewalls are one colour in the photographs.
  root.userData.cabinLining = {
    frame: '#8d9394',
    ceiling: '#989e9f',
    wall: '#989e9f',
    floor: '#46413a',
  };
  // Control parts share the library's rubber/alloy finishes, on this deck's own panel gray.
  const P = partPalette({ panel: face }),
    // Blue-grey shells under sheepskin covers.
    seat = seatColours('C17', {
      cushion: '#615d59',
      trim: '#5c5b57',
      shell: '#66727c',
      pad: '#5b666f',
      strap: '#2c2f31',
    });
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
  // Layout coordinates sampled from Landmark9254's 2012 photograph. Width2.70m is estimated.
  const px = (u) => ((955 - u) * 2.7) / 1440,
    py = (v) => 5.45 + ((690 - v) * 2.7) / 1440,
    z = 23.58,
    at = (u, v, dz = 0) => [px(u), py(v), z + dz];
  sheet(
    d,
    [
      [235, 780],
      [235, 554],
      [1665, 554],
      [1665, 780],
      [1100, 780],
      [1100, 815],
      [780, 815],
      [780, 780],
    ].map(([u, v]) => at(u, v)),
    face,
    [0, 0, -1],
  );
  // The panel's lower edge returns forward to the foot-well wall.
  for (const [a, b, v] of [
    [235, 780, 780],
    [780, 1100, 815],
    [1100, 1665, 780],
  ])
    quad(d, at(a, v), at(b, v), at(b, v, 0.19), at(a, v, 0.19), m.dark, [0, -1, 0]);
  const mfd = { width: 0.016, depth: 0.012, colour: '#1b1f21', keyColour: '#4b5154' };
  for (const [name, u, v, page, title] of [
    ['pilot-pfd', 530, 688, 'pfd'],
    ['nd', 1040, 668, 'nd'],
    ['engine', 866, 668, 'engine'],
    ['copilot-pfd', 1363, 688, 'pfd'],
  ])
    glassScreen(cabin, `C17-${name}`, {
      at: at(u, v, -0.004),
      size: [0.262, 0.262],
      page,
      title,
      style: 'boeing',
      engine: 'turbofan',
      bezel: { ...mfd, keys: { bottom: 7, left: 5, right: 5 } },
    });
  const plate = {
      face: '#80868a',
      edge: '#6d7376',
      line: '#5d6467',
      ink: '#eef0e8',
      knob: '#1f2325',
    },
    dark = { face: '#1f2325', line: '#7d8382', ink: '#dfe2da', key: '#3f474b' },
    // Lying flat they are lit by the sky alone, which turns a neutral black navy: a warm one stays black.
    flat = { face: '#37332c', line: '#8b8980', ink: '#ece9de', key: '#5a564c' };
  // Beside each pilot's display: standby attitude over altimeter inboard, compass over airspeed
  // (vertical speed for the copilot) outboard, with their selector panels.
  for (const [side, inner, outer, strip, far] of [
    ['L', 662, 402, 741, 300],
    ['R', 1230, 1490, 1151, 1592],
  ]) {
    ins.attitude(`standby-${side}`, at(inner, 652, -0.008), 0.055, {
      roll: 'roll',
      pitch: 'pitch',
    });
    ins.altimeter(`altimeter-${side}`, at(inner, 725, -0.008), 0.055, 'feet');
    ins.directional(`compass-${side}`, at(outer, 642, -0.008), 0.05, 'trueHeading');
    controlPanel(cabin, `C17-select-${side}`, {
      at: at(strip, 640, -0.002),
      rotation: [0, 0, 0],
      size: [0.1, 0.15],
      rows: ['c:PULL/yellow c:TERR', 't:GND t:FLAP', { row: 'k:HSI', h: 1.2 }],
      look: plate,
      density: 0.4,
    });
    controlPanel(cabin, `C17-interphone-${side}`, {
      at: at(far, 668, -0.002),
      rotation: [0, 0, 0],
      size: [0.135, 0.34],
      title: 'ICS',
      rows: [
        'k:VOL k:HOT',
        'k:UHF k:VHF',
        'k:HF k:SAT',
        't:MIC t:CALL',
        { row: 'c:MSG c:SEC/green', h: 0.6 },
      ],
      look: plate,
      density: 0.34,
    });
  }
  ins.dial(
    'airspeed',
    at(402, 714, -0.008),
    0.05,
    'knots',
    [
      [0, -2.4],
      [100, -1.4],
      [250, 0.3],
      [450, 2.4],
    ],
    [0, 100, 200, 300, 400],
    'KNOTS',
    { square: false, minorStep: 20 },
  );
  ins.dial(
    'vertical',
    at(1490, 714, -0.008),
    0.05,
    'verticalFpm',
    [
      [-6000, -2.6],
      [0, 0],
      [6000, 2.6],
    ].map(([value, angle]) => [value, angle - Math.PI / 2]),
    [-6000, -4000, -2000, 0, 2000, 4000, 6000],
    'VERT SPEED',
    { square: false, minorStep: 1000, tickLabels: ['6', '4', '2', '0', '2', '4', '6'] },
  );
  // Low on the centre panel: brake and hydraulic pressures, the flaps, and the fuel display.
  ins.dial(
    'brake-pressure',
    at(806, 783, -0.008),
    0.029,
    'engine1',
    [
      [0, -2.2],
      [4, 2.2],
    ],
    [0, 2, 4],
    'BRAKE',
    {
      square: false,
      minorStep: 1,
      reads: [
        [0, 1.6],
        [0.2, 3],
        [1, 3],
      ],
    },
  );
  ins.dial(
    'hydraulic-pressure',
    at(845, 783, -0.008),
    0.029,
    'engine2',
    [
      [0, -2.2],
      [4, 2.2],
    ],
    [0, 2, 4],
    'HYD',
    {
      square: false,
      minorStep: 1,
      reads: [
        [0, 0.1],
        [0.2, 3],
        [1, 3],
      ],
    },
  );
  ins.dial(
    'flaps',
    at(1068, 783, -0.008),
    0.036,
    'flapPosition',
    [
      [0, -2.2],
      [1, 2.2],
    ],
    [0, 0.5, 1],
    'FLAP',
    { square: false, minorStep: 0.25, tickLabels: ['UP', '1/2', 'FULL'] },
  );
  avionicsUnit(cabin, 'C17-fuel', 'tuner', {
    at: at(955, 785, -0.002),
    size: [0.24, 0.095],
    style: 'mono',
    lines: ['FUEL 118.4', '1 28.8  2 30.4', '3 30.4  4 28.8'],
  });
  // Three gear lamps over the handle.
  const lamps = group(cabin, 'C17-gear-down', at(741, 706, -0.004));
  const ld = detailKit(lamps, lamps.name);
  for (const x of [-0.024, 0, 0.024]) ld.box([0.014, 0.014, 0.004], [x, x ? 0 : 0.02, 0], green);
  ld.finish();
  bindings.push({
    node: lamps.name,
    source: 'gearDown',
    property: 'visible',
    scale: 1,
    missing: 'hide',
  });
  // Glareshield: the autopilot panel between two multifunction control displays, and the four
  // engine fire handles along its top edge.
  const shield = 23.527;
  beveledBox(d, [1.32, 0.166, 0.08], [0, 5.743, shield + 0.043], hood, 0.012);
  for (const side of [-1, 1]) {
    glassScreen(cabin, side > 0 ? 'C17-control-display-L' : 'C17-control-display-R', {
      at: [side * 0.505, 5.742, shield],
      size: [0.17, 0.112],
      page: 'text',
      style: 'mono',
      title: 'COMM NAV',
      lines: ['V1 124.850', 'U1 311.000', 'HF 8.992', 'T1 41Y', 'IFF 3/A 1200'],
      bezel: {
        width: [0.045, 0.022],
        depth: 0.012,
        colour: '#24282a',
        keyColour: '#9da3a3',
        keys: { left: 6, right: 6, bottom: 8 },
      },
    });
    controlPanel(cabin, side > 0 ? 'C17-autoflight-L' : 'C17-autoflight-R', {
      at: [side * 0.178, 5.735, shield + 0.004],
      rotation: [0, 0, 0],
      size: [0.35, 0.13],
      rows:
        side > 0
          ? [
              { row: 'w:250 w:.74 w:182', h: 0.8 },
              { row: 'k:SPD t:ATS b:EPR k:HDG', h: 1.3 },
              { row: 'b:FLCH b:LNAV b:LOC b:APP b:GA', h: 0.9 },
            ]
          : [
              { row: 'w:-0500 w:15000 w:29.92', h: 0.8 },
              { row: 'k:VS b:HOLD t:AP k:ALT', h: 1.3 },
              { row: 'b:VNAV b:AP1 b:AP2 b:FD b:CWS', h: 0.9 },
            ],
      look: dark,
      density: 0.44,
    });
  }
  fittings(
    cabin,
    [0, 1, 2, 3].flatMap((i) => {
      const x = 0.255 - i * 0.17;
      return [
        [lid(0.146, 0.034, 0.03).translate(x, 5.843, shield + 0.03), '#2a2e30'],
        [lid(0.122, 0.02, 0.012).translate(x, 5.843, shield), '#8c2420'],
      ];
    }),
  );
  for (let i = 0; i < 4; i++)
    d.text(`FIRE ${i + 1}`, [0.255 - i * 0.17, 5.843, shield - 0.0135], 0.009, Math.PI, ink);
  // HUDs are physical projector/combiner assemblies. Collimated symbology is not simulated. The
  // projector sits in the glareshield and a bracket holds a 20 by 16 cm combiner on the pilot's own
  // centerline, 0.33 m ahead of the eye. Heights here are cabin-local: world plus 0.5.
  const eye = { y: 6.02, z: 22.75 };
  for (const side of [-1, 1]) {
    const x = side * 0.87,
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
    beveledBox(d, [0.25, 0.09, 0.2], [x, 5.795, 23.5], hood, 0.018);
    outline(
      d,
      [
        [outboard, 5.8, 23.48],
        [outboard + side * 0.008, 5.88, 23.3],
        corner(side * (w + 0.012), -h * 0.6),
      ],
      0.008,
      hood,
      false,
    );
  }
  const ped = group(cabin, 'C17-center-console', [0, 5.07, 22.28]);
  ped.rotation.x = Math.PI / 2;
  const td = detailKit(ped, ped.name);
  beveledBox(td, [0.76, 2.05, 0.28], [0, 0, 0.1], face);
  td.box([0.74, 2.02, 0.006], [0, 0, -0.042], consoleTop);
  // Two pairs of keyboard displays forward, then the radio, navigation and trim panels each side of
  // the levers.
  for (const [side, name] of [
    [1, 'L'],
    [-1, 'R'],
  ]) {
    keyboardDisplay(ped, `C17-fms-${name}`, {
      at: [side * 0.262, 0.86, -0.046],
      size: [0.19, 0.27],
      title: 'ACT LEGS 1/3',
      lines: ['KTCM', '165  22NM', 'SEA', '224  38NM', 'OLM'],
    });
    keyboardDisplay(ped, `C17-cni-${name}`, {
      at: [side * 0.262, 0.575, -0.046],
      size: [0.19, 0.27],
      title: 'CNI STATUS',
      lines: ['V1 124.850', 'V2 121.500', 'U1 311.000', 'TCN 41Y', 'ADF 362.0'],
    });
    let y = 0.42;
    for (const [long, title, rows] of side > 0
      ? [
          [0.2, 'RADAR', ['k:GAIN K:MODE k:TILT', 'b:WX b:MAP b:BCN']],
          [0.2, 'ICS', ['k:UHF k:VHF k:HF', 'b:1 b:2 b:3 b:4']],
          [0.16, 'ANTI SKID', ['t:BRAKE g:EMER t:PARK']],
          [0.24, 'LIGHTS', ['k:PANEL k:FLOOD', 'k:DISP k:CONSOLE']],
          [0.22, 'IFF', [{ row: 'w:1200 w:2541', h: 0.7 }, 'K:MASTER t:M4 t:IDENT']],
        ]
      : [
          [0.2, 'KEYBOARD', ['b:A b:B b:C b:D b:E', 'b:F b:G b:H b:I b:J', 'b:1 b:2 b:3 b:4 b:5']],
          [0.2, 'ICS', ['k:UHF k:VHF k:HF', 'b:1 b:2 b:3 b:4']],
          [0.16, 'TRIM', ['k:RUDDER k:AILERON']],
          [0.24, 'AERIAL DELIVERY', ['g:RED/red t:GREEN', 't:RAMP t:DOOR']],
          [0.22, 'DEFENSE', ['c:READY/green c:FAULT', 'K:MODE g:JETT/yellow']],
        ]) {
      controlPanel(ped, `C17-pedestal-${name}-${title.replaceAll(' ', '-')}`, {
        at: [side * 0.262, y - long / 2, -0.045],
        rotation: [0, 0, 0],
        size: [0.196, long - 0.004],
        title,
        rows,
        look: flat,
        density: 0.36,
      });
      y -= long;
    }
  }
  controlPanel(ped, 'C17-pedestal-aft', {
    at: [0, -0.81, -0.045],
    rotation: [0, 0, 0],
    size: [0.72, 0.36],
    title: 'COMMUNICATIONS',
    rows: [
      'k:VOL k:SQL w:311.0 k:MHZ w:124.85 k:KHZ',
      't:PWR t:SEC K:MODE K:NET t:TONE t:LOAD',
      'k:HF k:SAT b:1 b:2 b:3 b:4',
    ],
    look: flat,
    density: 0.36,
  });
  // The quadrant's drum, which the thrust levers stand out of.
  td.add(
    new T.CylinderGeometry(0.15, 0.15, 0.3, 20).rotateZ(Math.PI / 2),
    consoleTop,
    [0, 0.25, 0.058],
  );
  for (let i = 0; i < 4; i++) {
    const x = 0.105 - i * 0.07;
    td.box([0.023, 0.58, 0.004], [x, 0.35, -0.047], black);
    // Thrust levers with cross-bar grips and the reverser latch ahead of each: the console lies
    // on its back, so each lever stands up in its own frame.
    const g = group(ped, `C17-throttle-${i + 1}`, [x, 0.25, -0.08]),
      upright = group(g, `${g.name}-lever`);
    upright.rotation.x = -Math.PI / 2;
    const dd = detailKit(upright, g.name);
    leverGeometry(dd, {
      style: 'thrust-boeing',
      height: 0.17,
      rake: 0.06,
      side: i < 2 ? 1 : -1,
      scale: 0.8,
      palette: P,
    });
    dd.finish();
    // Engine number at the slot's aft end, and the fuel control lever behind it (a station).
    td.text(String(i + 1), [x, 0.03, -0.048], 0.014, Math.PI, ink);
    bindings.push({
      node: g.name,
      source: 'power',
      property: 'rotation',
      axis: 'x',
      scale: 0.7,
      offset: -0.16,
    });
  }
  // Flap/slat handle right of centre and the spoiler handle left of it (a control station), each
  // in a gated slot.
  for (const xx of [-0.12, 0.12]) td.box([0.018, 0.3, 0.004], [xx, -0.42, -0.046], black);
  const flap = group(ped, 'C17-flap-lever', [-0.12, -0.47, -0.044]),
    fu = group(flap, `${flap.name}-upright`);
  fu.rotation.x = -Math.PI / 2;
  const fd = detailKit(fu, flap.name);
  flapSelectorGeometry(fd, { style: 'lever', height: 0.1, palette: P });
  fd.finish();
  bindings.push({
    node: flap.name,
    source: 'flapPosition',
    property: 'rotation',
    axis: 'x',
    scale: -0.62,
  });
  td.finish();
  // Broad overhead: black panels edged in white with pale knobs, in system blocks, and the grey
  // circuit breaker panel behind it.
  const over = group(cabin, 'C17-overhead', [0, 6.64, 22.63]);
  over.rotation.x = -Math.PI / 2;
  const od = detailKit(over, over.name);
  beveledBox(od, [1.24, 1.56, 0.09], [0, 0, 0.02], hood);
  od.finish();
  const roofLook = {
    face: '#1d2123',
    line: '#d4d7ce',
    ink: '#e6e8df',
    knob: '#c4c7c1',
    mark: '#1b1f21',
    metal: '#d9dbd6',
    key: '#8f9693',
  };
  for (const [title, x, y, w, h, rows] of [
    // The APU start switch (a control station) takes the first place of the third row.
    [
      'ELECTRICAL',
      0.4,
      0.5,
      0.38,
      0.5,
      ['k:BATT t:EXT t:EMER', 't:GEN1 t:GEN2 t:TIE', 't:GEN3 t:GEN4 x'],
    ],
    [
      'FUEL',
      0,
      0.5,
      0.4,
      0.5,
      ['t:PUMP1 t:PUMP2 t:PUMP3 t:PUMP4', 'k:XFEED K:TANK k:XFEED', 't:XFER g:DUMP g:DUMP t:XFER'],
    ],
    [
      'HYDRAULIC',
      -0.4,
      0.5,
      0.38,
      0.5,
      ['t:SYS1 t:SYS2 t:SYS3', 't:SYS4 t:AUX t:RAT', 'c:PRESS/green c:QTY c:TEMP'],
    ],
    ['LIGHTING', 0.4, 0.02, 0.38, 0.42, ['k:STORM k:DOME', 't:LAND t:TAXI t:WING']],
    ['BLEED AIR', 0, 0.02, 0.4, 0.42, ['t:ENG1 t:ENG2 t:ENG3 t:ENG4', 'k:PACK k:ISOL k:PACK']],
    ['ENVIRONMENT', -0.4, 0.02, 0.38, 0.42, ['k:DECK k:CARGO', 'k:RATE t:MAN t:DUMP']],
    [
      'ICE',
      0.4,
      -0.46,
      0.38,
      0.48,
      ['t:ENG1 t:ENG2 t:ENG3', 't:ENG4 t:WING t:WSHLD', 'k:WIPER k:WASH'],
    ],
    [
      'ENGINE START',
      0,
      -0.46,
      0.4,
      0.48,
      [
        'c:VALVE c:VALVE c:VALVE c:VALVE',
        'k:1/red k:2/red k:3/red k:4/red',
        't:IGN t:EEC t:EEC t:IGN',
      ],
    ],
    [
      'FLIGHT CONTROLS',
      -0.4,
      -0.46,
      0.38,
      0.48,
      ['t:YAW t:PITCH t:ROLL', 'g:SLAT g:FLAP g:EFCS', 'k:TRIM k:MODE'],
    ],
  ])
    controlPanel(over, `C17-overhead-${title.replaceAll(' ', '-')}`, {
      at: [x, y, -0.025],
      rotation: [0, 0, 0],
      size: [w, h],
      title,
      rows,
      look: roofLook,
      legend: 9,
      density: 0.26,
    });
  controlPanel(cabin, 'C17-circuit-breakers', {
    at: [0, 6.672, 21.55],
    rotation: [-Math.PI / 2, 0, 0],
    size: [1.2, 0.56],
    draw: breakerRows(6, 22),
    look: { face: '#8f9596', line: '#6d7375' },
    thick: 0.03,
    density: 0.25,
  });
  // Two short control sticks, rudder pedals, blue seat shells and contrasting cushions.
  for (const side of [-1, 1]) {
    const x = side * 0.87;
    // The centre stick: a floor housing, a rubber boot and the Globemaster grip.
    beveledBox(d, [0.17, 0.236, 0.19], [x, 4.862, 23.12], consoleTop, 0.02);
    const sg = group(cabin, `C17-stick-${side}`, [x, 4.99, 23.12]),
      sd = detailKit(sg, sg.name);
    globemasterStick(sd, P, side);
    sd.finish();
    bindings.push(
      { node: sg.name, source: 'pitchInput', property: 'rotation', axis: 'x', scale: -0.2 },
      { node: sg.name, source: 'rollInput', property: 'rotation', axis: 'z', scale: 0.2 },
    );
    for (const dx of [-0.16, 0.16]) {
      d.box([0.083, 0.048, 0.245], [x + dx, 4.772, 23.538], m.dark);
      const pg = group(cabin, `C17-pedal-${side}-${Math.sign(dx)}`, [x + dx, 4.9, 23.55]),
        pd = detailKit(pg, pg.name);
      globemasterPedal(pd, P);
      pd.finish();
      bindings.push({
        node: pg.name,
        source: 'yawInput',
        property: 'position',
        axis: 'z',
        // Right rudder pushes the right pedal (-X) forward.
        scale: -Math.sign(dx) * 0.055,
      });
    }
    // The pilots' seats, and the two observers' behind them.
    for (const [sx, sz] of [
      [x, 22.5],
      [side * 1.03, 20.5],
    ])
      crewSeat(d, 'airline', {
        at: [sx, 5.24, sz],
        floor: 0.485,
        width: 0.5,
        harness: sz > 22,
        armrests: sz > 22 ? 'both' : 'none',
        headrest: sz > 22,
        palette: seat,
      });
  }
  // Service chase behind the overhead. The roof falls away forward, so it stays under it: as a
  // plain box its corners stood out of the skin.
  const underRoof = (x0, x1, bottom, top, zs) => {
    // The cabin hangs 0.5 m lower than the airframe it is measured against.
    const lid = (x, z) => [x, Math.min(top, m.roof(x, z) + 0.5 - 0.03), z],
      foot = (x, z) => [x, bottom, z];
    for (let i = 0; i < zs.length - 1; i++) {
      const [a, b] = [zs[i], zs[i + 1]];
      quad(d, foot(x0, a), foot(x1, a), foot(x1, b), foot(x0, b), liner, [0, -1, 0]);
      quad(d, lid(x0, a), lid(x1, a), lid(x1, b), lid(x0, b), liner, [0, 1, 0]);
      for (const [x, n] of [
        [x0, -1],
        [x1, 1],
      ])
        quad(d, foot(x, a), lid(x, a), lid(x, b), foot(x, b), liner, [n, 0, 0]);
    }
    for (const [z, n] of [
      [zs[0], -1],
      [zs.at(-1), 1],
    ])
      quad(d, foot(x0, z), lid(x0, z), lid(x1, z), foot(x1, z), liner, [0, 0, n]);
  };
  underRoof(-0.555, 0.555, 6.685, 7.015, [21.38, 21.96, 22.6, 23.3]);
  for (const side of [-1, 1]) {
    const x = -1.35 + side * 0.35;
    d.rod([x, 2.224, 17.315], [x, 4.747, 19.24], 0.037, m.metal);
  }
  d.box([0.748, 0.105, 1.84], [0, 4.79, 22.27], m.dark);
  d.box([0.88, 0.09, 0.32], [-1.32, 4.702, 19.285], m.metal);
  for (let j = 0; j < 7; j++)
    d.box([0.76, 0.08, 0.27], [-1.35, 4.54 - j * 0.34, 19.08 - j * 0.26], m.dark);
  // The cargo floor ends at the ramp hinge, inside the upswept beaver tail.
  d.box([5.4, 0.05, 16], [0, 2.22, 6.5], liner);
  d.finish();
  shareSides(bindings, derived, '-R-', '-L-');
  cabin.position.y = -0.5;
  // Fit, in the model frame (the cabin hangs 0.5 m lower): the foot-well end wall under the panel,
  // between the pilots' chin windows, and sidewall liners from the floor up to the side windows and
  // round the crown behind them, so no painted skin shows from the seats.
  // Named as cockpit fit so the seat-frame lining leaves it alone: the C-17's deck lining, window
  // reveals and crown are light grey in the photograph, not the fleet's dark frame trim.
  const fit = detailKit(root, 'C17-cockpit-fit'),
    exclude = ['cockpit', 'C17-cockpit-fit'],
    skin = deckSkin(root, exclude);
  for (const [geometry, material] of m.windowReveals) fit.add(geometry, material ?? liner);
  sheet(fit, rect(0, 4.51, 2.66, 0.62, 23.76), face, [0, 0, -1]);
  // The coaming rolls over the panel's top edge, runs forward to the windscreen sill, so the long
  // nose ahead of the panel does not show, and turns back at each end to meet the side window.
  const inside = group(cabin, 'C17-fittings', [0, 0.5, 0]);
  const across = [0, 0.4, 0.68, 0.74, 0.95, 1.15, 1.3, 1.42, 1.52];
  coaming(fit, hood, {
    thick: 0.06,
    xs: [
      ...across
        .slice(1)
        .reverse()
        .map((x) => -x),
      ...across,
    ],
    at: (x) => {
      const a = Math.abs(x),
        // Set back behind the control displays in the middle, turned toward the crew at the ends.
        back = Math.max(0, a - 1.2) * 0.55 - Math.max(0, Math.min(1, (0.74 - a) / 0.06)) * 0.085;
      const fore =
        a <= 0.5
          ? [4.977, 24.98]
          : a <= 0.95
            ? [4.977 + ((a - 0.5) / 0.45) * 0.053, 24.98 - ((a - 0.5) / 0.45) * 0.3]
            : a <= 1.3
              ? [5.03 + ((a - 0.95) / 0.35) * 0.05, 24.68 - ((a - 0.95) / 0.35) * 0.28]
              : [5.08 + (a - 1.3) * 0.9, 24.4 - (a - 1.3) * 3.4];
      // The hull narrows forward: stop short of it, or the end shows outside under the side pane.
      while (skin.near(1, fore[0], fore[1]) - 0.04 < a && fore[1] > 23.52 - back) fore[1] -= 0.01;
      return {
        under: [5.205, Math.min(23.578, 23.578 - back)],
        lip: [5.302, 23.5 - back],
        crest: [5.31, 23.66 - Math.max(0, back)],
        fore,
      };
    },
  });
  for (const side of [-1, 1]) {
    // The panel's outboard end turns back to the sidewall.
    const wing = [4.78, 4.9, 5.05, 5.215].map((y) => [
      [side * 1.35, y, 23.58],
      [side * (skin.near(side, y, 23.4) - 0.02), y, 23.4],
    ]);
    surface(fit, wing, face, () => [-side, 0, -1.2]);
    const turn = Math.atan2(0.18, 0.28);
    controlPanel(inside, side > 0 ? 'C17-oxygen-L' : 'C17-oxygen-R', {
      at: [side * 1.48, 5.02, 23.49],
      rotation: [0, side * turn, 0],
      size: [0.2, 0.3],
      title: 'OXYGEN',
      rows: ['d:PSI', 'g:EMER/red t:100', 't:ON k:MASK'],
      look: plate,
      density: 0.3,
    });
    sideConsole(fit, skin, {
      side,
      inner: 1.45,
      top: 4.86,
      floor: 4.255,
      aft: 21.9,
      fore: 23.3,
      material: liner,
      edge: ledge,
    });
    consolePanels(
      inside,
      side > 0 ? 'C17-console-L' : 'C17-console-R',
      { x: side * 1.615, y: 4.861, front: 23.22, width: 0.25, look: flat },
      [
        [0.24, { title: 'NOSEWHEEL', rows: ['k:STEER t:ARM', 'c:READY/green'] }],
        [0.24, { title: 'MASK LIGHT', rows: ['k:MAP k:CONSOLE', 't:FLOOD t:STORM'] }],
        [0.3, { title: 'CHARTS', draw: chartPocket }],
        [0.34, { title: 'CREW OXYGEN', rows: ['d:PSI o', 'k:FLOW o'] }],
      ],
    );
    // Outboard of them the console widens with the hull: lidded bins, and a rubber tray forward.
    const spanTo = (far) => ({ x: side * ((1.75 + far) / 2), w: far - 1.75 });
    const tray = spanTo(1.87);
    controlPanel(inside, `C17-tray-${side > 0 ? 'L' : 'R'}`, {
      at: [tray.x, 4.861, 22.825],
      size: [tray.w, 0.31],
      draw: rubberTray(),
      look: flat,
      screws: false,
      density: 0.3,
    });
    for (const [z, long, far] of [
      [22.485, 0.35, 2.0],
      [22.115, 0.37, 2.13],
    ])
      stowageLid(fit, inside, {
        at: [spanTo(far).x, 4.86, z],
        size: [spanTo(far).w, long - 0.012],
        material: ledge,
      });
    // Sidewall up to the window sill, then the full height of the deck behind the last window.
    const wall = { side, material: liner, floor: 4.255, inset: 0.035, kick: carpet };
    sideWall(fit, skin, {
      ...wall,
      rail: ledge,
      railTo: 23.28,
      from: 22.32,
      to: 23.62,
      top: (z) => 5.46 - (z - 22.32) * 0.11,
    });
    sideWall(fit, skin, { ...wall, from: 19.25, to: 22.32, top: 5.46 });
    sideWall(fit, skin, {
      side,
      from: 19.25,
      to: 22.2,
      floor: 5.46,
      top: 6.3,
      inset: 0.035,
      material: liner,
    });
    // Loudspeaker and a yellow placard on the wall behind the pilots.
    const L = side > 0 ? 'L' : 'R';
    grille(wallFrame(inside, `C17-speaker-${L}`, skin, { side, y: 5.75, z: 21.45 }), {
      at: [0, 0, 0],
      size: [0.26, 0.26],
      slats: 9,
    });
    fittings(wallFrame(inside, `C17-placard-${L}`, skin, { side, y: 5.8, z: 21.9 }), [
      [lid(0.15, 0.085, 0.003), '#c99b2c'],
      [lid(0.12, 0.05, 0.0036), '#2a2a26'],
    ]);
  }
  // Rear bulkhead with the stairway down to the cargo floor.
  bulkhead(fit, skin, {
    z: 19.2,
    floor: 3.2,
    crown: 7.3,
    material: liner,
    facing: 1,
    openings: [
      [
        [-1.75, 3.49],
        [-0.95, 3.49],
        [-0.95, 5.6],
        [-1.75, 5.6],
      ],
    ],
  });
  deckFloor(fit, skin, { y: 4.255, from: 19.35, to: 23.76, material: carpet });
  fit.finish();
  // Where the real controls are: the gear lever low on the centre panel by the pilot's standby
  // instruments, the parking brake handle under the pilot's display, the spoiler handle left of
  // centre on the console opposite the flap handle, four fuel control levers behind the thrust
  // levers, and the APU start switch on the overhead electrical panel.
  const onPanel = (u, v, dz = 0) => [px(u), py(v) - 0.5, z + dz],
    pedestalTop = 4.616;
  const stations = [
    {
      action: 'gear',
      style: 'jet',
      at: onPanel(740, 757, -0.002),
      scale: 1.15,
      label: 'LDG GEAR',
      labelAt: [0, 0.048, -0.002],
    },
    {
      action: 'brake',
      style: 'tee',
      at: onPanel(420, 764, -0.002),
      scale: 1.2,
      label: 'PARK BRK',
      labelAt: [0, 0.03, -0.002],
    },
    { action: 'speedBrake', style: 'lever', at: [0.12, pedestalTop, 22.28 - 0.47], height: 0.09 },
    ...[0, 1, 2, 3].map((i) => ({
      action: 'engine',
      engine: i,
      style: 'start-lever',
      at: [0.105 - i * 0.07, pedestalTop, 22.28 - 0.1],
      height: 0.055,
    })),
    {
      action: 'engine',
      style: 'guarded',
      at: [0.527, 6.111, 22.31],
      rotation: [-Math.PI / 2, 0, 0],
      scale: 1.2,
      label: 'APU',
      labelAt: [0, -0.028, -0.002],
    },
  ];
  return { nodes: ['cockpit'], sources, derived, bindings, stations };
}

/** The Globemaster's centre stick: a tall rubber boot, a straight shaft and a fighter-derived grip
 * with a forward-canted head carrying the trim hat, the autopilot disconnect and a thumb shelf. */
function globemasterStick(d, P, side) {
  const height = 0.4,
    rake = -0.05,
    tilt = Math.atan2(rake, height);
  d.add(
    lathe(
      [
        [0, 0],
        [0.07, 0],
        [0.066, 0.02],
        [0.05, 0.03],
        [0.048, 0.05],
        [0.034, 0.06],
        [0.032, 0.08],
        [0.02, 0.11],
        [0.018, 0.12],
        [0, 0.12],
      ],
      18,
      28,
    ),
    P.tread,
  );
  d.add(bar([0, 0.1, 0], [0, height, rake], 0.014, 14, 0.013), P.alloy);
  const grip = loftUp([
    { y: 0, points: superEllipse(0, 0, 0.019, 0.022, 18, 2.2) },
    { y: 0.045, points: superEllipse(0, 0.003, 0.021, 0.025, 18, 2.2) },
    { y: 0.09, points: superEllipse(0, 0.004, 0.021, 0.025, 18, 2.3) },
    { y: 0.12, points: superEllipse(0, 0.012, 0.024, 0.03, 18, 2.7) },
    { y: 0.142, points: superEllipse(0, 0.018, 0.025, 0.031, 18, 2.8) },
    { y: 0.152, points: superEllipse(0, 0.018, 0.016, 0.022, 18, 2.4) },
  ]);
  const head = (p) => place(p, [0, height, rake], [tilt, 0, 0]);
  d.add(head(grip), P.grip);
  // Thumb shelf on the inboard side with the trim hat; red disconnect on the outboard shoulder;
  // trigger under the finger guard.
  d.add(
    head(
      place(
        roundedBox([0.026, 0.01, 0.034], 0.004),
        [-side * 0.02, 0.132, 0.01],
        [0, 0, side * 0.3],
      ),
    ),
    P.grip,
  );
  d.add(
    head(place(new T.CylinderGeometry(0.006, 0.0065, 0.008, 14), [0.004 * side, 0.155, 0.006])),
    P.black,
  );
  d.add(
    head(place(new T.SphereGeometry(0.0045, 10, 6), [0.004 * side, 0.16, 0.006], [0, 0, 0])),
    P.black,
  );
  d.add(
    head(
      place(
        new T.CylinderGeometry(0.0055, 0.0055, 0.006, 14),
        [side * 0.016, 0.148, 0.024],
        [0.45, 0, 0],
      ),
    ),
    P.red,
  );
  d.add(
    head(
      tube(
        [
          [0, 0.112, 0.038],
          [0, 0.1, 0.06],
          [0, 0.07, 0.056],
          [0, 0.058, 0.026],
        ],
        0.003,
        10,
      ),
    ),
    P.alloy,
  );
  d.add(
    head(
      tube(
        [
          [0, 0.1, 0.038],
          [0, 0.09, 0.048],
          [0, 0.077, 0.044],
        ],
        0.005,
        10,
      ),
    ),
    P.black,
  );
}

/** Globemaster rudder pedal: a rounded plate with a rubber face and a heel ledge, its toe-brake
 * hinge across the top, on a central arm that runs forward under the panel. */
function globemasterPedal(d, P, { w = 0.12, h = 0.19, lean = 0.22 } = {}) {
  const pad = (g) => place(g, [0, 0, 0], [lean, 0, 0]);
  d.add(pad(roundedBox([w, h, 0.018], 0.02, 1)), P.steel);
  d.add(
    pad(place(roundedBox([w * 0.8, h * 0.74, 0.005], 0.012, 1), [0, h * 0.03, -0.01])),
    P.tread,
  );
  d.add(pad(bar([-w * 0.44, h * 0.45, -0.002], [w * 0.44, h * 0.45, -0.002], 0.006, 8)), P.alloy);
  d.add(pad(place(new T.BoxGeometry(w * 0.88, 0.014, 0.05), [0, -h / 2 - 0.005, -0.02])), P.steel);
  d.add(
    pad(
      tube(
        [
          [0, h * 0.32, 0.012],
          [0, h * 0.5 + 0.04, 0.05],
          [0, h * 0.5 + 0.09, 0.12],
        ],
        0.011,
        8,
      ),
    ),
    P.alloy,
  );
}
