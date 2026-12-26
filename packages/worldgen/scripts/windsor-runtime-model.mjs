/** Reviewed Windsor exterior. Detailed original remains independently reproducible. */
import { readFileSync } from 'node:fs';
import earcut from 'earcut';
import { beam, loft, normalFor, radialRing } from './authored-structure-mesh.mjs';
import { layered } from './layered-faces.mjs';
import { box, quad, tube } from './structure-mesh.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['carved', 'glass'];

const map = JSON.parse(
  readFileSync(
    new URL(
      '../../../content/worldgen/source/places/gc/gcp/windsor_castle/map-parts.json',
      import.meta.url,
    ),
  ),
);
const stone = [0.69, 0.68, 0.59],
  trim = [0.82, 0.78, 0.63],
  dark = [0.12, 0.17, 0.17];
const slate = [0.25, 0.28, 0.27],
  brick = [0.59, 0.31, 0.22],
  wood = [0.13, 0.12, 0.1];
const fine = (o) => !['skyline', 'district', 'street'].includes(o.detail);
const master = (o) => !o.detail;
const face = (o, s, p, c) => quad(o, s, p, normalFor(...p), c);
const tri = (o, s, p, c) =>
  o.addTriangle(
    s,
    'palette:#ffffff',
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    c,
  );
function transform(o, x = 0, y = 0, z = 0, a = 0) {
  const c = Math.cos(a),
    s = Math.sin(a),
    rotate = ([x, y, z]) => [x * c + z * s, y, -x * s + z * c];
  return {
    detail: o.detail,
    ...Object.fromEntries(
      ['addQuad', 'addTriangle', 'addConvexPolygon'].map((k) => [
        k,
        (slot, ref, p, n, uv, color) =>
          o[k](
            slot,
            ref,
            p.map((v) => {
              const q = rotate(v);
              return [q[0] + x, q[1] + y, q[2] + z];
            }),
            rotate(n),
            uv,
            color,
          ),
      ]),
    ),
  };
}
const area = (p) =>
  p.reduce((a, v, i) => {
    const q = p[(i + 1) % p.length];
    return a + v[0] * q[1] - q[0] * v[1];
  }, 0) / 2;
function ring(id, tolerance = 0) {
  const f = map.features.find((f) => f.id === `way/${id}`);
  if (!f) throw new Error(`Missing Windsor footprint ${id}`);
  const p = f.points.map((v) => [...v]);
  if (Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 0.01) p.pop();
  // Remove only vertices near the adjacent edge; do not replace concave courts with hulls.
  let changed = true;
  while (changed && p.length > 4) {
    changed = false;
    for (let i = 0; i < p.length; i++) {
      const a = p[(i + p.length - 1) % p.length],
        b = p[i],
        c = p[(i + 1) % p.length];
      const dx = c[0] - a[0],
        dz = c[1] - a[1],
        len = Math.hypot(dx, dz);
      const d = len ? Math.abs(dx * (a[1] - b[1]) - (a[0] - b[0]) * dz) / len : 0;
      if (
        d < tolerance &&
        Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) <
          len + 2 * tolerance
      ) {
        p.splice(i, 1);
        changed = true;
        break;
      }
    }
  }
  return area(p) < 0 ? p.reverse() : p;
}
function cap(o, rings, y, slot, color) {
  const points = rings.flat(),
    holes = [];
  let count = rings[0].length;
  for (const r of rings.slice(1)) {
    holes.push(count);
    count += r.length;
  }
  const indices = earcut(points.flat(), holes, 2);
  for (let i = 0; i < indices.length; i += 3) {
    let p = indices.slice(i, i + 3).map((k) => [points[k][0], y, points[k][1]]);
    if (normalFor(...p)[1] < 0) p = p.reverse();
    tri(o, slot, p, color);
  }
}
/** Downward face under a block that one passes beneath. */
function underside(o, p, y, slot = 'limestone', color = stone) {
  if (o.detail === 'skyline') return;
  const indices = earcut(p.flat(), [], 2);
  for (let i = 0; i < indices.length; i += 3) {
    let t = indices.slice(i, i + 3).map((k) => [p[k][0], y, p[k][1]]);
    if (normalFor(...t)[1] > 0) t = t.reverse();
    tri(o, slot, t, color);
  }
}
function prism(o, p, y0, y1, slot = 'limestone', color = stone, holes = []) {
  cap(o, [p, ...holes], y1, slot, color);
  for (const r of [p, ...holes.map((p) => (area(p) > 0 ? [...p].reverse() : p))])
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length];
      face(
        o,
        slot,
        [
          [a[0], y1, a[1]],
          [b[0], y1, b[1]],
          [b[0], y0, b[1]],
          [a[0], y0, a[1]],
        ],
        color,
      );
    }
}
function lineFrame(o, a, b, y = 0) {
  return transform(o, a[0], y, a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]));
}
function strip(o, p, y, width = 0.28, height = 0.25, slot = 'carved', color = trim) {
  if (o.detail === 'closeup') {
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const dx = ((b[1] - a[1]) * width) / 2 / len,
        dz = (-(b[0] - a[0]) * width) / 2 / len;
      face(
        o,
        slot,
        [
          [a[0] + dx, y + height / 2, a[1] + dz],
          [b[0] + dx, y + height / 2, b[1] + dz],
          [b[0] + dx, y - height / 2, b[1] + dz],
          [a[0] + dx, y - height / 2, a[1] + dz],
        ],
        color,
      );
      face(
        o,
        slot,
        [
          [a[0] - dx, y + height / 2, a[1] - dz],
          [b[0] - dx, y + height / 2, b[1] - dz],
          [b[0] + dx, y + height / 2, b[1] + dz],
          [a[0] + dx, y + height / 2, a[1] + dz],
        ],
        color,
      );
    }
    return;
  }
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length];
    beam(o, slot, [...a.slice(0, 1), y, a[1]], [b[0], y, b[1]], width, height, color);
  }
}
function arch(o, x, y, w, h, depth = 0.06, lights = 2, slot = 'glass') {
  const r = w / 2,
    spring = y + h - r * 0.78,
    top = y + h;
  const segments = master(o) ? 8 : 2;
  const outline = [
    [x - r, y],
    [x + r, y],
    [x + r, spring],
  ];
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    outline.push([x + r * (1 - t), spring + (top - spring) * Math.sin((t * Math.PI) / 2)]);
  }
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    outline.push([x - r * t, spring + (top - spring) * Math.cos((t * Math.PI) / 2)]);
  }
  capVertical(o, outline, depth, slot, slot === 'wood' ? wood : dark);
  if (o.detail === 'district') return;
  if (o.detail === 'street') return;
  if (o.detail === 'closeup') {
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i],
        b = outline[(i + 1) % outline.length],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.0001) continue;
      const dx = ((b[1] - a[1]) * 0.12) / len,
        dy = (-(b[0] - a[0]) * 0.12) / len;
      const p = [
        [a[0], a[1], depth + 0.1],
        [b[0], b[1], depth + 0.1],
        [b[0] + dx, b[1] + dy, depth + 0.1],
        [a[0] + dx, a[1] + dy, depth + 0.1],
      ];
      if (normalFor(...p)[2] < 0) p.reverse();
      face(o, 'carved', p, trim);
    }
    for (let i = 1; i < lights; i++) {
      const xx = x - r + (w * i) / lights;
      face(
        o,
        'carved',
        [
          [xx - 0.05, y, depth + 0.11],
          [xx + 0.05, y, depth + 0.11],
          [xx + 0.05, spring, depth + 0.11],
          [xx - 0.05, spring, depth + 0.11],
        ],
        trim,
      );
    }
    return;
  }
  // Raised jambs, hood mould and transom retain a distinct stone reveal in near views.
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    beam(
      o,
      'carved',
      [a[0], a[1], depth + 0.14],
      [b[0], b[1], depth + 0.14],
      0.17,
      fine(o) ? 0.22 : 0.1,
      trim,
    );
  }
  if (fine(o)) {
    for (let i = 1; i < lights; i++)
      box(
        o,
        'carved',
        [x - r + (w * i) / lights - 0.055, y, depth + 0.05],
        [x - r + (w * i) / lights + 0.055, spring + 0.15, depth + 0.22],
        trim,
      );
    box(
      o,
      'carved',
      [x - r, y + h * 0.48, depth + 0.04],
      [x + r, y + h * 0.48 + 0.1, depth + 0.24],
      trim,
    );
    if (master(o)) {
      for (let i = 1; i < lights; i++) {
        const xx = x - r + (w * i) / lights;
        for (const sign of [-1, 1])
          beam(
            o,
            'carved',
            [xx, spring - 0.5, depth + 0.15],
            [xx + ((sign * w) / lights) * 0.45, spring + 0.3, depth + 0.15],
            0.075,
            0.09,
            trim,
          );
      }
      for (let yy = y + 0.5; yy < spring; yy += 0.65)
        box(
          o,
          'metal',
          [x - r + 0.1, yy, depth + 0.02],
          [x + r - 0.1, yy + 0.025, depth + 0.08],
          [0.28, 0.28, 0.24],
        );
    }
  }
}
function capVertical(o, p, z, slot, color) {
  const ix = earcut(p.flat(), [], 2);
  for (let i = 0; i < ix.length; i += 3) {
    const q = ix.slice(i, i + 3).map((j) => [p[j][0], p[j][1], z]);
    if (normalFor(...q)[2] < 0) q.reverse();
    tri(o, slot, q, color);
  }
}
function rectWindow(o, x, y, w, h, frameSlot = 'carved') {
  face(
    o,
    'glass',
    [
      [x - w / 2, y, 0.08],
      [x + w / 2, y, 0.08],
      [x + w / 2, y + h, 0.08],
      [x - w / 2, y + h, 0.08],
    ],
    dark,
  );
  if (o.detail === 'district' || o.detail === 'street') return;
  const color = frameSlot === 'wood' ? wood : trim;
  for (const [a, b] of [
    [
      [x - w / 2, y],
      [x - w / 2, y + h],
    ],
    [
      [x + w / 2, y],
      [x + w / 2, y + h],
    ],
    [
      [x - w / 2, y],
      [x + w / 2, y],
    ],
    [
      [x - w / 2, y + h],
      [x + w / 2, y + h],
    ],
    [
      [x, y],
      [x, y + h],
    ],
    [
      [x - w / 2, y + h * 0.6],
      [x + w / 2, y + h * 0.6],
    ],
  ]) {
    if (master(o)) beam(o, frameSlot, [...a, 0.18], [...b, 0.18], 0.12, 0.18, color);
    else {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = Math.hypot(dx, dy),
        u = (dy * 0.05) / len,
        v = (-dx * 0.05) / len;
      const p = [
        [a[0] - u, a[1] - v, 0.16],
        [a[0] + u, a[1] + v, 0.16],
        [b[0] + u, b[1] + v, 0.16],
        [b[0] - u, b[1] - v, 0.16],
      ];
      if (normalFor(...p)[2] < 0) p.reverse();
      face(o, frameSlot, p, color);
    }
  }
}
function battlements(o, p, y, spacing = 2.6) {
  if (['skyline', 'district', 'street'].includes(o.detail)) return;
  strip(o, p, y - 0.4, 0.65, 0.55);
  let distance = spacing / 2;
  for (let i = 0; i < p.length; i++) {
    const a = p[i],
      b = p[(i + 1) % p.length],
      len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const f = lineFrame(o, a, b);
    for (; distance < len; distance += spacing) {
      const x = distance;
      box(f, 'limestone', [x - 0.57, y, -0.42], [x + 0.57, y + 1.0, 0.42], stone);
      if (master(o))
        box(f, 'carved', [x - 0.62, y + 0.98, -0.47], [x + 0.62, y + 1.11, 0.47], trim);
    }
    distance -= len;
  }
}
function facade(o, p, y0, y1, { spacing = 5.7, levels = 2, lights = 2, width = 1.7 } = {}) {
  if (o.detail === 'skyline') return;
  for (let i = 0; i < p.length; i++) {
    // Ring is CCW in XZ. Its outer face is local -Z, hence reverse the edge.
    const a = p[(i + 1) % p.length],
      b = p[i],
      len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < spacing * 0.75) continue;
    const f = lineFrame(o, a, b),
      n = Math.max(1, Math.floor(len / spacing));
    for (let j = 0; j < n; j++)
      for (let k = 0; k < levels; k++) {
        const h = (y1 - y0 - 2) / levels,
          yy = y0 + 1.4 + k * h;
        if (levels === 3 && k > 0)
          rectWindow(
            f,
            (len * (j + 0.5)) / n,
            yy,
            k === 1 ? width * 1.35 : width,
            k === 1 ? 3.6 : 2.4,
          );
        else arch(f, (len * (j + 0.5)) / n, yy, width, Math.min(3.6, h - 1.1), 0.075, lights);
      }
  }
}
function mappedRange(
  o,
  id,
  y,
  height,
  { holes = [], crenels = true, windows = true, slot = 'limestone', color = stone } = {},
) {
  const tol =
    o.detail === 'skyline'
      ? 3
      : o.detail === 'district'
        ? 1.5
        : o.detail === 'street'
          ? 0.55
          : o.detail === 'closeup'
            ? 0.45
            : 0.08;
  const p = ring(id, tol),
    inner = holes.map((id) => ring(id, tol));
  if (y > 0) prism(o, p, 0, y, 'weathered', stone, inner);
  prism(o, p, y, y + height, slot, color, inner);
  if (windows) facade(o, p, y, y + height, { levels: height > 18 ? 3 : height > 9 ? 2 : 1 });
  if (crenels) battlements(o, p, y + height);
  if (master(o)) {
    strip(o, p, y + 0.8, 0.35, 0.3);
    strip(o, p, y + height - 1.2, 0.3, 0.23);
  }
  if (fine(o)) for (const h of inner) facade(o, [...h].reverse(), y, y + height, { levels: 2 });
  return p;
}
function roof(o, x0, x1, z0, z1, y, ridge, hip = true) {
  const m = (z0 + z1) / 2,
    d = hip ? Math.min((z1 - z0) / 2, (x1 - x0) / 3) : 0;
  face(
    o,
    'slate',
    [
      [x0, y, z0],
      [x1, y, z0],
      [x1 - d, ridge, m],
      [x0 + d, ridge, m],
    ].reverse(),
    slate,
  );
  face(
    o,
    'slate',
    [
      [x1, y, z1],
      [x0, y, z1],
      [x0 + d, ridge, m],
      [x1 - d, ridge, m],
    ].reverse(),
    slate,
  );
  // The gable at x0 looks toward -X, the one at x1 toward +X.
  for (const [x, xx, near, far] of [
    [x0, x0 + d, z1, z0],
    [x1, x1 - d, z0, z1],
  ])
    tri(
      o,
      hip ? 'slate' : 'limestone',
      [
        [x, y, near],
        [xx, ridge, m],
        [x, y, far],
      ],
      hip ? slate : stone,
    );
  if (fine(o)) beam(o, 'metal', [x0 + d, ridge, m], [x1 - d, ridge, m], 0.18, 0.2, slate);
}
// Trim reconstructed roofs to the occupied palace ranges; the earlier straight
// roof strips crossed the open quadrangle and appeared to float above it.
function occupiedRoof(out) {
  const regions = [131179513, 87148387].flatMap((id) => {
    const p = ring(id, out.detail === 'skyline' ? 2 : 0.45);
    const indices = earcut(p.flat(), [], 2);
    return Array.from({ length: indices.length / 3 }, (_, i) => {
      const t = indices.slice(i * 3, i * 3 + 3).map((j) => p[j]);
      return {
        triangle: area(t) < 0 ? t.reverse() : t,
        outline: p,
        wallY: id === 131179513 ? 24.5 : 23,
      };
    });
  });
  return {
    detail: out.detail,
    trimmed: true,
    ...Object.fromEntries(
      ['addQuad', 'addTriangle', 'addConvexPolygon'].map((name) => [
        name,
        (slot, ref, p, n, uv, color) => {
          if (slot === 'metal') return;
          for (const region of regions) {
            let vertices = p.map((q, i) => ({
              p: q,
              uv: typeof uv === 'function' ? uv(q) : uv[i],
            }));
            for (let k = 0; k < 3; k++) {
              const a = region.triangle[k],
                b = region.triangle[(k + 1) % 3],
                side = (q) => (b[0] - a[0]) * (q[2] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
              const next = [];
              for (let i = 0; i < vertices.length; i++) {
                const v = vertices[i],
                  w = vertices[(i + 1) % vertices.length],
                  d = side(v.p),
                  e = side(w.p),
                  inside = d >= -1e-8;
                if (inside) next.push(v);
                if (inside !== e >= -1e-8) {
                  const t = d / (d - e);
                  next.push({
                    p: v.p.map((x, j) => x + (w.p[j] - x) * t),
                    uv: v.uv.map((x, j) => x + (w.uv[j] - x) * t),
                  });
                }
              }
              vertices = next;
              if (vertices.length < 3) break;
            }
            if (slot === 'slate')
              for (let i = 0; i < vertices.length; i++) {
                const a = vertices[i].p,
                  b = vertices[(i + 1) % vertices.length].p;
                if (
                  Math.hypot(b[0] - a[0], b[2] - a[2]) < 0.01 ||
                  Math.max(a[1], b[1]) <= region.wallY
                )
                  continue;
                for (let k = 0; k < region.outline.length; k++) {
                  const u = region.outline[k],
                    v = region.outline[(k + 1) % region.outline.length],
                    length = Math.hypot(v[0] - u[0], v[1] - u[1]);
                  const distance = (q) =>
                    Math.abs((v[0] - u[0]) * (q[2] - u[1]) - (v[1] - u[1]) * (q[0] - u[0])) /
                    length;
                  if (distance(a) > 0.001 || distance(b) > 0.001) continue;
                  const points = [
                    [a[0], Math.max(a[1], region.wallY), a[2]],
                    [b[0], Math.max(b[1], region.wallY), b[2]],
                    [b[0], region.wallY, b[2]],
                    [a[0], region.wallY, a[2]],
                  ];
                  const ex = v[1] - u[1],
                    ez = -(v[0] - u[0]);
                  // Turn each triangle by itself: where the roof meets the wall top
                  // two corners coincide and the quad as a whole has no normal.
                  for (let j = 1; j < points.length - 1; j++) {
                    const t = [points[0], points[j], points[j + 1]],
                      normal = normalFor(...t);
                    if (Math.hypot(...normal) <= 0.5) continue;
                    if (normal[0] * ex + normal[2] * ez < 0) t.reverse();
                    tri(out, 'limestone', t, stone);
                  }
                  break;
                }
              }
            for (let i = 1; i < vertices.length - 1; i++) {
              const t = [vertices[0], vertices[i], vertices[i + 1]],
                points = t.map((v) => v.p);
              if (Math.hypot(...normalFor(...points)) > 0.5)
                out.addTriangle(
                  slot,
                  ref,
                  points,
                  n,
                  t.map((v) => v.uv),
                  color,
                );
            }
          }
        },
      ]),
    ),
  };
}
function pitchedLink(o, a, b, width, y, rise) {
  const f = lineFrame(o, a, b),
    len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  roof(f, 0, len, -width / 2, width / 2, y, y + rise, false);
  // The eaves reach past the narrower walls below them. Trimmed roofs end on their own walls.
  if (!o.trimmed)
    underside(
      f,
      [
        [0, -width / 2],
        [len, -width / 2],
        [len, width / 2],
        [0, width / 2],
      ],
      y,
      'slate',
      slate,
    );
}
function round(o, x, z, r, y, h, { cone = false } = {}) {
  const n =
    o.detail === 'skyline'
      ? 8
      : o.detail === 'district'
        ? 12
        : o.detail === 'street'
          ? 20
          : master(o)
            ? 64
            : 32;
  loft(o, 'limestone', [radialRing(y, r, r, n, [x, z]), radialRing(y + h, r, r, n, [x, z])], stone);
  if (cone) {
    for (let i = 0; i < n; i++)
      tri(
        o,
        'slate',
        [
          [
            x + r * Math.cos((-i * 2 * Math.PI) / n),
            y + h,
            z + r * Math.sin((-i * 2 * Math.PI) / n),
          ],
          [
            x + r * Math.cos((-(i + 1) * 2 * Math.PI) / n),
            y + h,
            z + r * Math.sin((-(i + 1) * 2 * Math.PI) / n),
          ],
          [x, y + h + r * 0.9, z],
        ],
        slate,
      );
  } else {
    const p = radialRing(0, r + 0.16, r + 0.16, n, [x, z])
      .map((p) => [p[0], p[2]])
      .reverse();
    battlements(o, p, y + h);
  }
}

function upperWard(o) {
  mappedRange(o, 131179513, 4, 20.5);
  mappedRange(o, 87148387, 4, 19);
  // Individually placed ranges behind the crenellated parapets, leaving the quadrangle empty.
  for (const [a, b, w, y, r] of [
    [[26, -58], [73, -54], 14, 24.3, 6.4],
    [[91, -56], [148, -41], 16, 24.3, 6.4],
    [[151, -25], [134, 47], 13, 24.3, 5],
    [[36, 40], [132, 58], 13, 24.3, 5.2],
    [[3, -66], [15, -45], 11, 23, 4.2],
  ])
    pitchedLink(occupiedRoof(o), a, b, w, y, r);
  const towers = [
    [515637769, 4, 25],
    [1163471155, 4, 26],
    [1163471156, 4, 26],
    [1163471159, 4, 29],
    [1163471160, 4, 24],
    [1163471161, 4, 26],
    [1163471162, 4, 32],
    [1163471163, 4, 37],
    [1163471164, 4, 28],
    [1163471165, 4, 24],
    [1163471166, 4, 23],
  ];
  for (const [id, y, h] of towers) {
    const p = mappedRange(o, id, y, h);
    if (o.detail !== 'skyline') strip(o, p, y + h - 1.8, 0.9, 0.6);
  }
  for (const id of [1163471152, 1163471153]) mappedRange(o, id, 4, 26);
  // Norman gate: open passage under a high stone bridge, not a filled rectangular tower.
  const n = transform(o, 1, 4, -34, 0.4);
  box(n, 'limestone', [-7, 0, -4], [-2, 18, 4], stone);
  box(n, 'limestone', [2, 0, -4], [7, 18, 4], stone);
  box(n, 'limestone', [-2, 8, -4], [2, 18, 4], stone);
  for (const x of [-5.5, 5.5]) round(n, x, 4, 2.2, 0, 20);
  if (o.detail !== 'skyline') for (const x of [-5, 5]) arch(n, x, 10, 1.2, 3, 4.1, 1);
  if (fine(o)) {
    // South gate and courtyard elevation: broad paired lower windows and fine attic openings.
    for (const [a, b] of [
      [
        [36, 40],
        [129, 57],
      ],
      [
        [130, 40],
        [147, -24],
      ],
      [
        [135, -28],
        [88, -40],
      ],
    ]) {
      const f = lineFrame(o, a, b, 4),
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let x = 4; x < len - 2; x += 5.7) arch(f, x, 15.6, 1.15, 2.2, 0.6, 1);
    }
    for (const [x, z, y] of [
      [31, -59, 24],
      [49, -57, 24],
      [98, -54, 24],
      [120, -48, 24],
      [141, -39, 24],
      [143, -7, 24],
      [137, 22, 24],
      [46, 40, 24],
      [87, 48, 24],
      [116, 53, 24],
    ])
      chimney(o, x, z, y, 3.6, 1.7, 8);
  }
}
function chimney(o, x, z, y, w = 2, d = 1.4, h = 4) {
  box(o, 'brick', [x - w / 2, y, z - d / 2], [x + w / 2, y + h, z + d / 2], brick);
  box(
    o,
    'carved',
    [x - w / 2 - 0.2, y + h - 0.3, z - d / 2 - 0.2],
    [x + w / 2 + 0.2, y + h, z + d / 2 + 0.2],
    trim,
  );
  if (master(o))
    for (let xx = x - w / 2 + 0.4; xx < x + w / 2; xx += 0.65)
      tube(o, 'brick', [xx, y + h, z], [xx, y + h + 0.55, z], 0.22, brick, 8);
}
function keep(o) {
  // Reviewed runtime uses the independently sampled host motte; never duplicate its terrain.
  const p = ring(92729166, o.detail === 'district' ? 1.0 : 0.05);
  prism(o, p, 11.8, 38.5);
  battlements(o, p, 38.5, 3.4);
  // Upper projecting corbel table and sparse lancets, unlike the densely fenestrated palace.
  if (o.detail !== 'district') {
    for (const y of [17.5, 24.8, 35.8, 38.2])
      strip(o, p, y, y > 35 ? 0.6 : 0.28, y > 35 ? 0.38 : 0.24);
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        x = -16.3 + 15.05 * Math.cos(a),
        z = -10.4 + 14.45 * Math.sin(a),
        f = transform(o, x, 0, z, Math.PI / 2 - a);
      if (i % 2 === 0) {
        arch(f, 0, 18.6, 1.0, 3.2, 0.1, 1);
        arch(f, 0, 27.8, 0.75, 2.5, 0.1, 1);
      }
      if (fine(o)) {
        for (let j = 0; j < 3; j++) {
          const b = a + ((j - 1) * Math.PI) / 36;
          beam(
            o,
            'carved',
            [-16.3 + 14.9 * Math.cos(b), 34.8, -10.4 + 14.3 * Math.sin(b)],
            [-16.3 + 15.5 * Math.cos(b), 36.5, -10.4 + 14.9 * Math.sin(b)],
            0.38,
            0.45,
            trim,
          );
        }
        if (i % 2 === 0) box(f, 'carved', [-0.9, 11.8, -0.2], [-0.4, 25.4, 0.45], trim);
      }
    }
  }
  mappedRange(o, 1163089930, 12, 30, { windows: false });
  tube(o, 'metal', [-8, 41.9, -18], [-8, 52, -18], 0.12, [0.32, 0.32, 0.27], 6);
}
function lowerWard(o) {
  mappedRange(o, 131188498, 0, 11.5, { holes: [1163025667, 1163025669, 1163025668, 1162821751] });
  for (const [id, y, h] of [
    [131174660, 0, 11],
    [131174665, 0, 10],
    [131174664, 0, 8],
    [131174663, 0, 8],
    [131174661, 0, 7],
    [131174662, 0, 9.3],
    [1163043326, 0, 9.3],
    [1163043273, 0, 10.8],
    [131185777, 0, 9],
  ])
    mappedRange(o, id, y, h);
  // Each roof lies on the mapped walls below it, so that no eaves hang over the open ward.
  for (const [a, b, w, y, r] of [
    [[-240.5, -28], [-167.5, -45.5], 6.5, 11.5, 3.8],
    [[-179.5, -41.5], [-109, -50], 8.5, 11.5, 4.4],
    [[-155, -32], [-148, -5.5], 6.5, 11.5, 4],
    [[-128.5, -46.5], [-125.5, -8.5], 10, 11.5, 4],
    [[-264.5, -13.5], [-250.5, 4.5], 8.5, 10, 5],
    [[-253.5, 55], [-230, 86.5], 8.5, 8, 4],
    [[-183, 80.5], [-142, 57], 7.5, 9.3, 4],
    [[-133.5, 52.5], [-103, 31], 9.5, 9.3, 4],
    [[-81, 25], [-67, 42.5], 11, 10.8, 3.5],
    [[-44, 41], [-14, 33.5], 4.5, 9, 3.6],
  ])
    pitchedLink(o, a, b, w, y, r);
  for (const [id, h] of [
    [131228046, 19],
    [131174667, 13],
    [1163043327, 16],
    [131175692, 19],
    [1449512369, 16],
    [131188506, 17],
    [131188501, 15],
  ])
    mappedRange(o, id, 0, h);
  round(o, -282.1, 5.4, 7, 18.8, 1, { cone: true });
  round(o, -260, 51, 6.4, 0, 13);
  if (fine(o))
    for (const [x, z, y] of [
      [-239, -29, 11],
      [-221, -33, 11],
      [-202, -38, 11],
      [-177, -43, 11],
      [-161, -45, 11],
      [-136, -49, 11],
      [-116, -51, 11],
      [-171, 74, 9],
      [-155, 64.5, 9],
      [-123, 45, 9],
      [-112, 37.5, 9],
      [-81, 29, 10],
    ])
      chimney(o, x, z, y, 2, 1.4, 7);
  // Henry VIII gateway: two mapped half-octagonal towers with an actual gap between.
  for (const id of [929918943, 929918945]) mappedRange(o, id, 0, 16.2);
  const gate = ring(929918944, 0.1);
  prism(o, gate, 6.8, 12.3);
  underside(o, gate, 6.8);
  if (fine(o)) {
    const f = transform(o, -196.5, 0, 89.6, 0.15);
    arch(f, 0, 7.7, 2.5, 2.6, 0.2, 3);
    for (const s of [-1, 1])
      box(f, 'metal', [s * 2.1 - 0.12, 0.1, -2], [s * 2.1 + 0.12, 6.8, 0.4], dark);
  }
}
function cloister(o) {
  const p = mappedRange(o, 131174658, 0, 7.6, {
    crenels: false,
    windows: false,
    slot: 'brick',
    color: brick,
  });
  // Follow the bent horseshoe around an open court, with roof ridges on each occupied range.
  const line = [
    [-278, 7],
    [-265, 1],
    [-269, 18],
    [-265, 33],
    [-257, 43],
    [-221, 32],
  ];
  for (let i = 1; i < line.length; i++) pitchedLink(o, line[i - 1], line[i], 8, 7.6, 3.0);
  if (o.detail === 'district') return;
  for (let i = 0; i < p.length; i++) {
    const a = p[(i + 1) % p.length],
      b = p[i],
      len = Math.hypot(a[0] - b[0], a[1] - b[1]),
      f = lineFrame(o, a, b);
    if (len < 2) continue;
    for (let x = 2; x < len - 0.8; x += 4.5)
      for (const y of [0.85, 4.7]) rectWindow(f, x, y, 1.4, 2.1, 'wood');
    for (const yy of [0.6, 3.8, 7.1]) box(f, 'wood', [0, yy, 0.05], [len, yy + 0.17, 0.2], wood);
    for (let x = 0.35; x < len; x += 1.35) {
      box(f, 'wood', [x, 0.6, 0.04], [x + 0.14, 7.5, 0.2], wood);
      if (fine(o))
        for (const sign of [-1, 1])
          beam(f, 'wood', [x, 4, 0.21], [x + sign * 0.65, 5.3, 0.21], 0.13, 0.12, wood);
    }
  }
  if (fine(o))
    for (const [x, z] of [
      [-273, 7],
      [-272, 16],
      [-270, 28],
      [-261, 39],
      [-250, 40],
      [-239, 37],
      [-228, 33],
    ])
      chimney(o, x, z, 7.2, 2.8, 1.6, 6.4);
}
function pinnacle(o, x, z, y, h = 4) {
  if (!fine(o)) return;
  box(o, 'carved', [x - 0.3, y, z - 0.3], [x + 0.3, y + h * 0.65, z + 0.3], trim);
  const p = [
    [x - 0.4, y + h * 0.65, z - 0.4],
    [x + 0.4, y + h * 0.65, z - 0.4],
    [x + 0.4, y + h * 0.65, z + 0.4],
    [x - 0.4, y + h * 0.65, z + 0.4],
  ];
  for (let i = 0; i < 4; i++) tri(o, 'carved', [p[(i + 1) % 4], p[i], [x, y + h, z]], trim);
}
function chapel(o) {
  // Local chapel axis follows the mapped nave from west (-X) to east (+X), rotated 10 degrees.
  const c = transform(o, -184, 0, 10.5, 0.183);
  // Lower aisles, higher nave/choir, and unequal projecting transepts remain distinct.
  // The aisle, projecting bays and corner-tower bases follow the occupied plan;
  // the older rectangular reconstruction omitted its northern/western corners.
  prism(o, ring(1162821758, 0.45), 0, 12.5);
  box(c, 'limestone', [-35.8, 12.5, -6.4], [35.1, 24, 6.4], stone);
  box(c, 'limestone', [-8, 0, -17], [7, 24, 18], stone);
  roof(c, -35.8, 35.1, -6.4, 6.4, 24, 25.8, false);
  const tr = transform(c, -0.5, 0, 0, Math.PI / 2);
  roof(tr, -17, 18, -7.5, 7.5, 24, 25.8, false);
  for (const z of [-11, 11]) {
    const f = transform(c, 0, 0, z, z > 0 ? 0 : Math.PI);
    for (let x = -30; x < 32; x += 6.8) {
      if (Math.abs(x) < 10) continue;
      arch(f, x, 3.5, 4.8, 7.2, 0.1, 4);
    }
    const clerestory = transform(c, 0, 0, z > 0 ? 6.4 : -6.4, z > 0 ? 0 : Math.PI);
    for (let x = -30; x < 32; x += 6.8) {
      if (Math.abs(x) < 9) continue;
      arch(clerestory, x, 15, 4.7, 7.4, 0.1, 4);
    }
    if (o.detail !== 'district')
      for (let x = -33; x < 34; x += 6.8) {
        box(c, 'carved', [x - 0.4, 0, z - 0.6], [x + 0.4, 13.5, z + 0.6], trim);
        pinnacle(c, x, z, 13.5, 2.7);
        pinnacle(c, x, z > 0 ? 6.6 : -6.6, 24, 4);
        if (fine(o)) beam(c, 'carved', [x, 13, z], [x, 21, z > 0 ? 6.4 : -6.4], 0.52, 0.55, trim);
      }
  }
  // Broad west window, projecting south transept glazing, and window-filled east end.
  for (const [x, a] of [
    [-35.86, -Math.PI / 2],
    [35.3, Math.PI / 2],
  ]) {
    const f = transform(c, x, 0, 0, a);
    arch(f, 0, 9.5, 9, 12.5, 0.15, 9);
    arch(f, 0, 0.4, 3.2, 6.5, 0.15, 2, 'wood');
  }
  for (const [z, a] of [
    [18, 0],
    [-17, Math.PI],
  ]) {
    const f = transform(c, -0.5, 0, z, a);
    arch(f, 0, 3.5, 8, 7, 0.15, 6);
    arch(f, 0, 14, 8.2, 8.4, 0.15, 6);
  }
  for (const [x, z] of [
    [-33.9, -14.2],
    [-34.2, 12.8],
    [33.6, -10.9],
    [33.5, 11.5],
  ]) {
    const h = x < 0 ? 29.5 : 25.5;
    box(c, 'limestone', [x - 1.15, 0, z - 1.15], [x + 1.15, h, z + 1.15], stone);
    round(c, x, z, 1.25, h, 0.6, { cone: true });
    if (fine(o)) tube(c, 'metal', [x, h + 1.7, z], [x, h + 3.2, z], 0.045, [0.6, 0.48, 0.22], 5);
  }
  // Low open parapet arcade, explicit geometry at close range.
  if (fine(o))
    for (const z of [-6.5, 6.5]) {
      beam(c, 'carved', [-34, 25, z], [32, 25, z], 0.2, 0.25, trim);
      for (let x = -34; x < 32; x += 0.72)
        box(c, 'carved', [x, 24, z - 0.1], [x + 0.12, 25, z + 0.1], trim);
    }
  const al = transform(o, -133.2, 0, 0, 0.183);
  box(al, 'limestone', [-13, 0, -6], [13, 13, 6], stone);
  roof(al, -13, 13, -6, 6, 13, 17, false);
  for (const [z, a] of [
    [6, 0],
    [-6, Math.PI],
  ]) {
    const f = transform(al, 0, 0, z, a);
    for (const x of [-9, -3, 3, 9]) {
      arch(f, x, 4, 3.9, 7.5, 0.1, 3);
      pinnacle(al, x + 2.7, z, 13, 2.5);
    }
  }
}
function _precinct(o) {
  // Thin mapped terrace revetments; their footprint is not treated as an occupied building.
  for (const [id, h] of [
    [1163431314, 4],
    [1163454515, 4],
    [1163431316, 2],
    [1163043272, 4],
    [1163122469, 8],
    [1163043295, 8],
  ])
    mappedRange(o, id, 0, h, { crenels: false, windows: false });
  const garden = ring(162997835, o.detail === 'district' ? 2 : 0.1);
  prism(o, garden, 0, 4, 'glass', [0.3, 0.38, 0.36]);
  if (fine(o)) {
    facade(o, garden, 0, 4, { spacing: 3, width: 1.7, levels: 1 });
    for (let x = 190; x < 270; x += 8) box(o, 'metal', [x, 0, -58], [x + 0.13, 4, -57.8], dark);
  }
}

const grade = JSON.parse(
  readFileSync(
    new URL(
      '../../../content/worldgen/source/places/gc/gcp/windsor_castle/site-grade.json',
      import.meta.url,
    ),
  ),
);
const means = {
  limestone: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
  carved: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
  weathered: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
  slate: [0.5949296246834199, 0.6327938708909794, 0.6537532348745474],
  wood: [0.8251277774132705, 0.8251277774132705, 0.8251277774132705],
  brick: [0.6203447773399442, 0.5498229265059562, 0.5049628982589958],
  metal: [0.9088893864967214, 0.9088893864967214, 0.9088893864967214],
};
const datum = grade.datumMeters;
export function windsorGroundY(x, z) {
  const g = grade.grid,
    u = Math.max(0, Math.min(g.width - 1, (x - g.origin[0]) / g.stepMeters)),
    v = Math.max(0, Math.min(g.height - 1, (z - g.origin[1]) / g.stepMeters)),
    i = Math.min(g.width - 2, Math.floor(u)),
    j = Math.min(g.height - 2, Math.floor(v)),
    tx = u - i,
    tz = v - j,
    at = (dx, dz) => g.heights[(j + dz) * g.width + i + dx] - datum;
  return (
    (at(0, 0) * (1 - tx) + at(1, 0) * tx) * (1 - tz) + (at(0, 1) * (1 - tx) + at(1, 1) * tx) * tz
  );
}
const lowGround = JSON.parse(
  readFileSync(
    new URL(
      '../../../content/worldgen/source/places/gc/gcp/windsor_castle/lidar-ground.json',
      import.meta.url,
    ),
  ),
);
/** Depth a wall foot must reach: 0.6 m under the lowest surveyed ground within 8 m. */
function windsorFootY(x, z) {
  const { origin, stepMeters, width, height, heights } = lowGround.grid,
    i = Math.max(0, Math.min(width - 1, Math.round((x - origin[0]) / stepMeters))),
    j = Math.max(0, Math.min(height - 1, Math.round((z - origin[1]) / stepMeters)));
  return heights[j * width + i] - lowGround.baseElevationMeters - 0.6;
}
const control = (x) => grade.checks.find((p) => p.native[0] === x).relativeY;
const upperY = control(85),
  chapelY = control(-182),
  keepY = control(-17);
const lowerControls = [
  [-291, control(-230)],
  [-230, control(-230)],
  [-200, control(-200)],
  [-170, control(-170)],
  [-140, control(-140)],
  [-105, control(-105)],
  [-80, control(-80)],
  [10, upperY],
];
function lowerY(x) {
  let i = 0;
  while (i < lowerControls.length - 2 && x > lowerControls[i + 1][0]) i++;
  const [a, y] = lowerControls[i],
    [b, v] = lowerControls[i + 1],
    t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return y + (v - y) * t;
}
function grounded(out, detail, shift, baseY = 0) {
  return {
    detail,
    ...Object.fromEntries(
      ['addQuad', 'addTriangle', 'addConvexPolygon'].map((name) => [
        name,
        (slot, ref, p, _n, uv, color) => {
          // A straight foundation edge must remain buried between its endpoints,
          // including where the sampled bare-earth surface dips below the chord.
          const toes = p.filter((v) => v[1] <= baseY + 1e-6);
          let foundationY = Infinity;
          if (toes.length === 2) {
            const [a, b] = toes,
              steps = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 2);
            for (let i = 0; i <= steps; i++) {
              const t = i / Math.max(1, steps),
                x = a[0] + (b[0] - a[0]) * t,
                z = a[2] + (b[2] - a[2]) * t;
              foundationY = Math.min(foundationY, windsorGroundY(x, z) - 0.35, windsorFootY(x, z));
            }
          }
          const points = p.map(([x, y, z]) => {
            const s = typeof shift === 'function' ? shift(x, z) : shift;
            return [
              x,
              y <= baseY + 1e-6
                ? Math.min(
                    y + s - 0.35,
                    windsorGroundY(x, z) - 0.35,
                    windsorFootY(x, z),
                    foundationY,
                  )
                : y + s,
              z,
            ];
          });
          out[name](slot, ref, points, normalFor(...points), uv, color);
        },
      ]),
    ),
  };
}
// Mapped covered route crosses the southern range at [-228,38.3].
// Subtract its passage from masonry and timber; preserve interpolated UVs.
function openCloister(out) {
  const center = [-228, 38.3],
    ax = 0.933792,
    az = -0.357816;
  const local = ([x, y, z]) => [
    (x - center[0]) * ax + (z - center[1]) * az,
    y - control(-230),
    -(x - center[0]) * az + (z - center[1]) * ax,
  ];
  const planes = [
    [0, -1.6, 1],
    [0, 1.6, -1],
    [1, -0.5, 1],
    [1, 4.8, -1],
    [2, -9, 1],
    [2, 9, -1],
  ];
  const clip = (vertices, [axis, edge, sign], inside) => {
    const result = [];
    for (let i = 0; i < vertices.length; i++) {
      const a = vertices[i],
        b = vertices[(i + 1) % vertices.length];
      const da = (local(a.p)[axis] - edge) * sign,
        db = (local(b.p)[axis] - edge) * sign;
      const ia = inside ? da >= -1e-9 : da <= 1e-9,
        ib = inside ? db >= -1e-9 : db <= 1e-9;
      if (ia) result.push(a);
      if (ia !== ib) {
        const t = da / (da - db);
        result.push({
          p: a.p.map((v, k) => v + (b.p[k] - v) * t),
          uv: a.uv.map((v, k) => v + (b.uv[k] - v) * t),
        });
      }
    }
    return result;
  };
  return {
    detail: out.detail,
    ...Object.fromEntries(
      ['addQuad', 'addTriangle', 'addConvexPolygon'].map((name) => [
        name,
        (slot, ref, p, n, uv, color) => {
          let remaining = p.map((p, i) => ({ p, uv: typeof uv === 'function' ? uv(p) : uv[i] }));
          for (const plane of planes) {
            const outside = clip(remaining, plane, false);
            if (outside.length >= 3) {
              // Clipping can leave collinear leading vertices. Check each fan
              // triangle; rejecting the whole polygon loses intact facade bays.
              for (let i = 1; i < outside.length - 1; i++) {
                const vertices = [outside[0], outside[i], outside[i + 1]];
                const triangle = vertices.map((v) => v.p);
                if (Math.hypot(...normalFor(...triangle)) > 0.5)
                  out.addTriangle(
                    slot,
                    ref,
                    triangle,
                    n,
                    vertices.map((v) => v.uv),
                    color,
                  );
              }
            }
            remaining = clip(remaining, plane, true);
            if (remaining.length < 3) break;
          }
        },
      ]),
    ),
  };
}
function cloisterVault(o) {
  const c = transform(o, -228, 0, 38.3, Math.atan2(0.357816, 0.933792)),
    r = 1.6,
    spring = 2.7,
    top = 4.8;
  const n = o.detail === 'skyline' ? 4 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n,
      u0 = -r * Math.cos(a),
      u1 = -r * Math.cos(b),
      y0 = spring + r * Math.sin(a),
      y1 = spring + r * Math.sin(b);
    face(
      c,
      'limestone',
      [
        [u0, y0, -4.8],
        [u1, y1, -4.8],
        [u1, top, -4.8],
        [u0, top, -4.8],
      ].reverse(),
      trim,
    );
    face(
      c,
      'limestone',
      [
        [u0, top, 4.8],
        [u1, top, 4.8],
        [u1, y1, 4.8],
        [u0, y0, 4.8],
      ].reverse(),
      trim,
    );
    face(
      c,
      'limestone',
      [
        [u0, y0, 4.8],
        [u1, y1, 4.8],
        [u1, y1, -4.8],
        [u0, y0, -4.8],
      ].reverse(),
      trim,
    );
  }
}
function buildReviewed(out, detail) {
  upperWard(grounded(out, detail, upperY - 4));
  keep(grounded(out, detail, keepY - 11.8, 11.8));
  lowerWard(grounded(out, detail, lowerY));
  // Warp a whole original face before clipping it into passage fragments, so
  // both triangles share exactly the same foundation vertices.
  cloister(grounded(openCloister(out), detail, control(-230)));
  cloisterVault(grounded(out, detail, control(-230)));
  chapel(grounded(out, detail, chapelY));
  reviewedPrecinct(out, detail);
}
function reviewedPrecinct(out, detail) {
  for (const [id, h] of [
    [1163431314, 4],
    [1163454515, 4],
    [1163431316, 2],
    [1163043272, 4],
    [1163122469, 8],
    [1163043295, 8],
  ]) {
    const p = ring(id, detail === 'skyline' ? 5 : detail === 'district' ? 2 : 0.45),
      samples = p.map(([x, z]) => windsorGroundY(x, z)).sort((a, b) => a - b),
      top = samples[Math.floor((samples.length - 1) * 0.8)] + 0.8;
    prism(grounded(out, detail, top - h), p, 0, h, 'limestone', stone);
  }
  const p = ring(162997835, detail === 'skyline' ? 5 : detail === 'district' ? 2 : 0.45),
    o = grounded(out, detail, (x, z) => windsorGroundY(x, z));
  prism(o, p, 0, 4, 'glass', [0.3, 0.38, 0.36]);
  if (detail === 'closeup') facade(o, p, 0, 4, { spacing: 3, width: 1.7, levels: 1 });
}
function skyGeometry(out, detail) {
  for (const [id, y, h] of [
    [131179513, 4, 20.5],
    [87148387, 4, 19],
    [131188498, 0, 11.5],
    [131174658, 0, 7.6],
    [131174662, 0, 9.3],
    [1163043326, 0, 9.3],
    [131174663, 0, 8],
  ]) {
    const o = grounded(
      id === 131174658 ? openCloister(out) : out,
      detail,
      y === 4 ? upperY - 4 : id === 131174658 ? control(-230) : lowerY,
    );
    prism(
      o,
      ring(id, 5),
      y,
      y + h,
      'limestone',
      stone,
      id === 131188498 ? [ring(1162821751, 2)] : [],
    );
  }
  cloisterVault(grounded(out, detail, control(-230)));
  for (const [x, z, w, d, h] of [
    [23, 41, 23, 20, 30],
    [55, 55, 12, 15, 31],
    [75, 57, 12, 15, 31],
    [140, 66, 21, 21, 34],
    [164, -37, 21, 18, 36],
    [162, -51, 14, 15, 42],
    [83, -66, 16, 18, 34],
    [-282, 5, 15, 16, 25],
    [-228, 92, 13, 13, 15],
    [-94, 28, 15, 16, 20],
    [-104, -55, 15, 13, 18],
  ]) {
    const o = grounded(out, detail, x > 10 ? upperY - 4 : lowerY);
    box(o, 'limestone', [x - w / 2, 0, z - d / 2], [x + w / 2, h, z + d / 2], stone);
  }
  // Preserve the actual gateway gap even at distant detail levels.
  const gateGround = grounded(out, detail, lowerY);
  for (const id of [929918943, 929918945]) prism(gateGround, ring(id, 2), 0, 16.2);
  prism(gateGround, ring(929918944, 2), 6.8, 12.3);
  underside(gateGround, ring(929918944, 2), 6.8);
  keep(grounded(out, 'district', keepY - 11.8, 11.8));
  const c = transform(grounded(out, detail, chapelY), -184, 0, 10.5, 0.183);
  prism(grounded(out, detail, chapelY), ring(1162821758, 2), 0, 13);
  box(c, 'limestone', [-35, 13, -6.5], [33, 26, 6.5], stone);
  box(c, 'limestone', [-8, 0, -17], [7, 25, 18], stone);
  for (const z of [-11, 11]) box(c, 'limestone', [-36, 0, z - 1], [-34, 32, z + 1], stone);
  box(grounded(out, detail, chapelY), 'limestone', [-146, 0, -6], [-120, 16, 6], stone);
  for (const [a, b, w, y, rise] of [
    [[26, -58], [73, -54], 14, 24.3, 6],
    [[91, -56], [148, -41], 16, 24.3, 6],
    [[151, -25], [134, 47], 13, 24.3, 5],
    [[36, 40], [132, 58], 13, 24.3, 5],
    [[-240.5, -28], [-167.5, -45.5], 6.5, 11.3, 4],
    [[-179.5, -41.5], [-109, -50], 8.5, 11.3, 4],
    [[-183, 80.5], [-142, 57], 7.5, 9.3, 1],
    [[-133.5, 52.5], [-103, 31], 9.5, 9.3, 1],
  ])
    pitchedLink(
      a[0] > 10 ? occupiedRoof(grounded(out, detail, upperY - 4)) : grounded(out, detail, lowerY),
      a,
      b,
      w,
      y,
      rise,
    );
  reviewedPrecinct(out, detail);
}
export const buildWindsorReviewedMaster = layered((o) => buildReviewed(o, 'closeup'), {
  over: LAYERS,
});
export const buildWindsorReviewedCloseup = layered((o) => buildReviewed(o, 'closeup'), {
  over: LAYERS,
});
export const buildWindsorReviewedStreet = layered((o) => buildReviewed(o, 'street'), {
  over: LAYERS,
});
export const buildWindsorReviewedDistrict = layered(
  function buildWindsorReviewedDistrict(o) {
    skyGeometry(o, 'district');
    for (const [a, b, y] of [
      [[26, -76], [150, -49], 4],
      [[130, 69], [29, 48], 4],
      [[-180, 77], [-140, 55], 0],
      [[-105, -55], [-242, -29], 0],
    ]) {
      const f = lineFrame(grounded(o, 'district', y === 4 ? upperY - 4 : lowerY), a, b),
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let x = 4; x < len - 2; x += 7)
        for (let k = 0; k < 2; k++) arch(f, x, y + 2 + k * 6, 1.7, 3, 0.1, 2);
    }
  },
  { over: LAYERS },
);
export const buildWindsorReviewedSkyline = layered(
  function buildWindsorReviewedSkyline(out) {
    const mapped = Object.fromEntries(
      ['addQuad', 'addTriangle', 'addConvexPolygon'].map((name) => [
        name,
        (slot, ref, p, n, uv, color) =>
          out[name](
            slot,
            ref,
            p,
            n,
            uv,
            color.map((v, i) => v * (means[slot]?.[i] ?? 1)),
          ),
      ]),
    );
    skyGeometry(mapped, 'skyline');
  },
  { over: LAYERS },
);
