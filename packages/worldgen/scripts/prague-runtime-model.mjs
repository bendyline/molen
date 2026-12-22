/** Prague Castle: individually mapped palaces, cathedral, churches and northern defences. */
import { readFileSync } from 'node:fs';
import earcut from 'earcut';
import { beam, loft, normalFor, radialRing } from './authored-structure-mesh.mjs';
import { layered } from './layered-faces.mjs';
import { outward } from './outward-faces.mjs';
import { box, quad, tube } from './structure-mesh.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['carved'];

const map = JSON.parse(
  readFileSync(
    new URL(
      '../../../content/worldgen/source/places/u2/u2f/prague_castle/review-map-parts.json',
      import.meta.url,
    ),
  ),
);
const stone = [0.64, 0.59, 0.47],
  trim = [0.82, 0.77, 0.63],
  pale = [0.88, 0.85, 0.73];
const plaster = [0.88, 0.8, 0.57],
  red = [0.61, 0.22, 0.12],
  tiles = [0.67, 0.27, 0.14];
const slate = [0.34, 0.37, 0.34],
  glass = [0.13, 0.18, 0.17],
  copper = [0.28, 0.47, 0.36];
const fine = (o) => !['skyline', 'district', 'street'].includes(o.detail);
const master = (o) => !o.detail;
const face = (o, s, p, c) => quad(o, s, p, normalFor(...p), c);
const triangle = (o, s, p, c) =>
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
function frame(o, x = 0, y = 0, z = 0, a = 0) {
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
  p.reduce((s, a, i) => {
    const b = p[(i + 1) % p.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0) / 2;
function clean(r, tolerance = 0.15) {
  const original = r.map((p) => [...p]);
  if (Math.hypot(original[0][0] - original.at(-1)[0], original[0][1] - original.at(-1)[1]) < 0.01)
    original.pop();
  const kept = original.map((_, i) => i);
  let changed = true;
  while (changed && kept.length > 4) {
    changed = false;
    for (let j = 0; j < kept.length; j++) {
      const ai = kept[(j + kept.length - 1) % kept.length],
        ci = kept[(j + 1) % kept.length],
        a = original[ai],
        c = original[ci],
        dx = c[0] - a[0],
        dz = c[1] - a[1],
        l2 = dx * dx + dz * dz;
      if (l2 < 1e-10) continue;
      let error = 0;
      for (let k = (ai + 1) % original.length; k !== ci; k = (k + 1) % original.length) {
        const b = original[k],
          t = Math.max(0, Math.min(1, ((b[0] - a[0]) * dx + (b[1] - a[1]) * dz) / l2));
        error = Math.max(error, Math.hypot(b[0] - a[0] - t * dx, b[1] - a[1] - t * dz));
      }
      if (error <= tolerance) {
        kept.splice(j, 1);
        changed = true;
        break;
      }
    }
  }
  const p = kept.map((i) => original[i]);
  return area(p) < 0 ? p.reverse() : p;
}
function feature(id) {
  const f = map.features.find((f) => f.id === id);
  if (!f) throw new Error(`Missing Prague footprint ${id}`);
  return f;
}
function rings(id, tolerance = 0.15) {
  const f = feature(id);
  return [
    ...f.rings.outer.map((p) => clean(p, tolerance)),
    ...f.rings.inner.map((p) => clean(p, Math.min(tolerance, 0.45))),
  ];
}
function cap(o, rs, y, slot, color) {
  const p = rs.flat(),
    holes = [];
  let n = rs[0].length;
  for (const r of rs.slice(1)) {
    holes.push(n);
    n += r.length;
  }
  const ix = earcut(p.flat(), holes, 2);
  for (let i = 0; i < ix.length; i += 3) {
    const t = ix.slice(i, i + 3).map((k) => [p[k][0], y, p[k][1]]);
    if (normalFor(...t)[1] < 0) t.reverse();
    triangle(o, slot, t, color);
  }
}
function prism(o, rs, y0, y1, slot = 'limestone', color = stone) {
  cap(o, rs, y1, slot, color);
  for (const [j, r0] of rs.entries()) {
    const r = j ? [...r0].reverse() : r0;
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
}
function lineFrame(o, a, b) {
  return frame(o, a[0], 0, a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]));
}
function band(o, rs, y, width = 0.35, slot = 'carved', color = trim) {
  for (const [j, r0] of rs.entries()) {
    const r = j ? [...r0].reverse() : r0;
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.1) continue;
      const f = lineFrame(o, b, a);
      if (master(o))
        box(f, slot, [0, y - width / 2, -width * 0.3], [len, y + width / 2, width * 0.7], color);
      else
        face(
          f,
          slot,
          [
            [0, y - width / 2, 0.09],
            [len, y - width / 2, 0.09],
            [len, y + width / 2, 0.09],
            [0, y + width / 2, 0.09],
          ],
          color,
        );
    }
  }
}
function rect(o, x, y, w, h, d = 0.08, c = glass, slot = 'glass') {
  face(
    o,
    slot,
    [
      [x - w / 2, y, d],
      [x + w / 2, y, d],
      [x + w / 2, y + h, d],
      [x - w / 2, y + h, d],
    ],
    c,
  );
}
function stroke(o, p, width = 0.13, slot = 'carved', color = trim, closed = false) {
  for (let i = 1; i < p.length + (closed ? 1 : 0); i++) {
    const a = p[i - 1],
      b = p[i % p.length];
    if (Math.hypot(...b.map((v, j) => v - a[j])) < 0.001) continue;
    if (master(o)) beam(o, slot, a, b, width, width, color);
    else {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.001) continue;
      const dx = ((b[1] - a[1]) * width) / 2 / len,
        dy = (-(b[0] - a[0]) * width) / 2 / len;
      const q = [
        [a[0] - dx, a[1] - dy, a[2]],
        [b[0] - dx, b[1] - dy, b[2]],
        [b[0] + dx, b[1] + dy, b[2]],
        [a[0] + dx, a[1] + dy, a[2]],
      ];
      if (normalFor(...q)[2] < 0) q.reverse();
      face(o, slot, q, color);
    }
  }
}
function arch(
  o,
  x,
  y,
  w,
  h,
  { pointed = true, lights = 2, slot = 'glass', color = glass, detail = true } = {},
) {
  const r = w / 2,
    spring = y + h - (pointed ? r * 1.1 : r),
    segments = master(o) ? 10 : fine(o) ? 3 : 2;
  const p = [
    [x - r, y],
    [x + r, y],
    [x + r, spring],
  ];
  for (let i = 1; i <= segments * 2; i++) {
    const a = (Math.PI * i) / (segments * 2);
    p.push([x + r * Math.cos(a), spring + (y + h - spring) * Math.sin(a)]);
  }
  if (pointed) {
    p[3 + segments - 1][1] = y + h + 0.2 * r;
  }
  const ix = earcut(p.flat());
  for (let i = 0; i < ix.length; i += 3) {
    const t = ix.slice(i, i + 3).map((k) => [...p[k], 0.11]);
    if (normalFor(...t)[2] < 0) t.reverse();
    triangle(o, slot, t, color);
  }
  if (!fine(o) || !detail) return;
  stroke(
    o,
    p.map((p) => [...p, 0.21]),
    0.16,
    'carved',
    trim,
    true,
  );
  for (let i = 1; i < lights; i++)
    stroke(
      o,
      [
        [x - r + (w * i) / lights, y, 0.23],
        [x - r + (w * i) / lights, spring, 0.23],
      ],
      0.095,
    );
  if (h > 5)
    stroke(
      o,
      [
        [x - r, y + h * 0.45, 0.23],
        [x + r, y + h * 0.45, 0.23],
      ],
      0.1,
    );
  if (master(o) && lights > 1) {
    const rad = w / (lights * 2.8);
    for (let i = 0; i < lights - 1; i++)
      circle(o, x - r + (w * (i + 1)) / lights, spring + 0.4 * r, rad, 0.09, 'carved', trim);
  }
}
function circle(o, x, y, r, width = 0.12, slot = 'carved', color = trim, filled = false) {
  const n = master(o) ? 32 : fine(o) ? 12 : 12,
    p = Array.from({ length: n }, (_, i) => [
      x + r * Math.cos((2 * Math.PI * i) / n),
      y + r * Math.sin((2 * Math.PI * i) / n),
      0.24,
    ]);
  if (filled)
    for (let i = 0; i < n; i++) triangle(o, slot, [[x, y, 0.23], p[i], p[(i + 1) % n]], color);
  else stroke(o, p, width, slot, color, true);
}
function window(o, x, y, w = 1.5, h = 2.6) {
  rect(o, x, y, w, h);
  if (!fine(o)) return;
  stroke(
    o,
    [
      [x - w / 2 - 0.14, y - 0.14, 0.17],
      [x + w / 2 + 0.14, y - 0.14, 0.17],
      [x + w / 2 + 0.14, y + h + 0.14, 0.17],
      [x - w / 2 - 0.14, y + h + 0.14, 0.17],
    ],
    0.2,
    'plaster',
    pale,
    true,
  );
  // Sub-pixel sash bars stay in the preserved master; close-up keeps the masonry surround.
  if (!master(o)) return;
  stroke(
    o,
    [
      [x, y, 0.19],
      [x, y + h, 0.19],
    ],
    0.075,
    'wood',
    pale,
  );
  stroke(
    o,
    [
      [x - w / 2, y + h * 0.64, 0.19],
      [x + w / 2, y + h * 0.64, 0.19],
    ],
    0.075,
    'wood',
    pale,
  );
  if (master(o)) {
    box(o, 'carved', [x - w / 2 - 0.27, y - 0.27, -0.02], [x + w / 2 + 0.27, y - 0.08, 0.48], pale);
    box(
      o,
      'plaster',
      [x - w / 2 - 0.25, y + h + 0.12, -0.02],
      [x + w / 2 + 0.25, y + h + 0.35, 0.34],
      pale,
    );
  }
}
function fenestrate(
  o,
  rs,
  h,
  { spacing = 3.9, levels = 3, width = 1.5, kind = 'rect', skip = 0 } = {},
) {
  for (const [j, r0] of rs.entries()) {
    const r = j ? [...r0].reverse() : r0;
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < spacing * 0.85) continue;
      const f = lineFrame(o, b, a),
        n = Math.max(1, Math.floor(len / spacing));
      for (let k = 0; k < n; k++) {
        if (skip && k % skip) continue;
        const x = (len * (k + 0.5)) / n;
        for (let l = 0; l < levels; l++) {
          const y = 1.3 + (l * (h - 2.5)) / levels;
          if (kind === 'arch')
            arch(f, x, y, Math.min(width, len * 0.7), Math.min(4.5, h / levels - 1), {
              pointed: false,
            });
          else window(f, x, y, width, Math.min(2.8, h / levels - 1.2));
        }
      }
    }
  }
}
function hip(o, x0, x1, z0, z1, y, rise, { slot = 'tile', color = tiles, gable = false } = {}) {
  const cz = (z0 + z1) / 2,
    inset = gable ? 0 : Math.min((z1 - z0) / 2, (x1 - x0) * 0.25),
    a = [x0 + inset, y + rise, cz],
    b = [x1 - inset, y + rise, cz];
  const quads = [
    [[x0, y, z0], a, b, [x1, y, z0]],
    [[x1, y, z1], b, a, [x0, y, z1]],
  ];
  for (let p of quads) {
    if (normalFor(...p)[1] < 0) p = p.reverse();
    face(o, slot, p, color);
  }
  for (let p of [
    [[x0, y, z0], [x0, y, z1], a],
    [[x1, y, z1], [x1, y, z0], b],
  ]) {
    if (normalFor(...p)[1] < 0) p = p.reverse();
    triangle(o, gable ? 'plaster' : slot, p, gable ? plaster : color);
  }
  if (master(o)) {
    beam(o, slot, a, b, 0.24, 0.24, color);
  }
}
function pitched(o, a, b, w, y, rise, opts = {}) {
  const f = lineFrame(o, a, b),
    len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  hip(f, 0, len, -w / 2, w / 2, y, rise, opts);
}
function bounds(p) {
  return [
    Math.min(...p.map((p) => p[0])),
    Math.min(...p.map((p) => p[1])),
    Math.max(...p.map((p) => p[0])),
    Math.max(...p.map((p) => p[1])),
  ];
}
function roofFor(o, rs, y, rise, slot = 'tile', color = tiles) {
  // Clip four reconstructed roof slopes to the mapped occupied polygon, including holes.
  // An enclosing rectangle alone creates unsupported wedges over narrow lanes and courts.
  const p = rs[0];
  let a = p[0],
    b = p[1],
    max = 0;
  for (let i = 0; i < p.length; i++) {
    const q = p[(i + 1) % p.length],
      l = Math.hypot(q[0] - p[i][0], q[1] - p[i][1]);
    if (l > max) {
      max = l;
      a = p[i];
      b = q;
    }
  }
  const angle = Math.atan2(-(b[1] - a[1]), b[0] - a[0]),
    c = Math.cos(angle),
    s = Math.sin(angle);
  const q = p.map((p) => [
      (p[0] - a[0]) * c - (p[1] - a[1]) * s,
      (p[0] - a[0]) * s + (p[1] - a[1]) * c,
    ]),
    [x0, z0, x1, z1] = bounds(q);
  const local = frame(o, a[0], 0, a[1], angle);
  const convert = (p) => [
    (p[0] - a[0]) * c - (p[1] - a[1]) * s,
    (p[0] - a[0]) * s + (p[1] - a[1]) * c,
  ];
  const rr = rs.map((r) => r.map(convert)),
    flat = rr.flat(),
    holes = [];
  let count = rr[0].length;
  for (const r of rr.slice(1)) {
    holes.push(count);
    count += r.length;
  }
  const indices = earcut(flat.flat(), holes, 2);
  const inset = Math.min((z1 - z0) / 2, (x1 - x0) * 0.25),
    cz = (z0 + z1) / 2;
  const left = [x0 + inset, y + rise, cz],
    right = [x1 - inset, y + rise, cz];
  const slopes = [
    [[x0, y, z0], left, right, [x1, y, z0]],
    [[x1, y, z1], right, left, [x0, y, z1]],
    [[x0, y, z1], left, [x0, y, z0]],
    [[x1, y, z0], right, [x1, y, z1]],
  ];
  function clip(p, r) {
    const edge = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    for (let i = 0; i < r.length && p.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length],
        out = [];
      for (let j = 0; j < p.length; j++) {
        const u = p[j],
          v = p[(j + 1) % p.length],
          du = edge(a, b, u),
          dv = edge(a, b, v);
        if (du >= -1e-8) out.push(u);
        if ((du > 1e-8 && dv < -1e-8) || (du < -1e-8 && dv > 1e-8)) {
          const t = du / (du - dv);
          out.push([u[0] + t * (v[0] - u[0]), u[1] + t * (v[1] - u[1])]);
        }
      }
      p = out;
    }
    return p;
  }
  for (const slope of slopes) {
    const outline = slope.map((p) => [p[0], p[2]]);
    if (area(outline) < 0) outline.reverse();
    const n = normalFor(...slope),
      base = slope[0];
    for (let i = 0; i < indices.length; i += 3) {
      const polygon = clip(
        indices.slice(i, i + 3).map((k) => flat[k]),
        outline,
      );
      if (polygon.length < 3 || Math.abs(area(polygon)) < 1e-7) continue;
      const points = polygon.map(([x, z]) => [
        x,
        base[1] - (n[0] * (x - base[0]) + n[2] * (z - base[2])) / n[1],
        z,
      ]);
      for (let j = 1; j < points.length - 1; j++) {
        const t = [points[0], points[j], points[j + 1]];
        if (normalFor(...t)[1] < 0) t.reverse();
        if (Math.abs(area(t.map((p) => [p[0], p[2]]))) > 1e-7) triangle(local, slot, t, color);
      }
    }
  }
  const height = ([x, z]) =>
    y +
    rise *
      Math.max(
        0,
        Math.min(
          (z - z0) / ((z1 - z0) / 2),
          (z1 - z) / ((z1 - z0) / 2),
          (x - x0) / inset,
          (x1 - x) / inset,
          1,
        ),
      );
  for (const [j, r0] of rr.entries()) {
    const r = j ? [...r0].reverse() : r0;
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length],
        times = [0, 1];
      // The clipped outline can cross diagonal hips. Split at actual active
      // plane intersections so a gable follows the roof instead of its chord.
      const planes = [
        ([_x, z]) => (z - z0) / ((z1 - z0) / 2),
        ([_x, z]) => (z1 - z) / ((z1 - z0) / 2),
        ([x]) => (x - x0) / inset,
        ([x]) => (x1 - x) / inset,
        () => 1,
      ];
      for (let u = 0; u < planes.length; u++)
        for (let v = u + 1; v < planes.length; v++) {
          const d = planes[u](a) - planes[v](a),
            e = planes[u](b) - planes[v](b),
            t = d / (d - e);
          if (!(t > 1e-7 && t < 1 - 1e-7)) continue;
          const p = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
          if (planes[u](p) > Math.min(...planes.map((f) => f(p))) + 1e-7) continue;
          if (!times.some((q) => Math.abs(q - t) < 1e-7)) times.push(t);
        }
      times.sort((a, b) => a - b);
      for (let k = 1; k < times.length; k++) {
        const at = (t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])],
          u = at(times[k - 1]),
          v = at(times[k]),
          uy = height(u),
          vy = height(v);
        if (Math.max(uy, vy) - y < 1e-5) continue;
        if (uy - y > 1e-5)
          triangle(
            local,
            'plaster',
            [
              [u[0], uy, u[1]],
              [v[0], vy, v[1]],
              [u[0], y, u[1]],
            ],
            plaster,
          );
        if (vy - y > 1e-5)
          triangle(
            local,
            'plaster',
            [
              [v[0], vy, v[1]],
              [v[0], y, v[1]],
              [u[0], y, u[1]],
            ],
            plaster,
          );
      }
    }
  }
}
function mapped(
  o,
  id,
  h,
  { slot = 'plaster', color = plaster, roof = 0, windows = true, levels = 3 } = {},
) {
  o = grounded(o, o.detail, rangeFloor(id));
  const rs = rings(id, ['skyline', 'district'].includes(o.detail) ? 2 : 0.22);
  prism(o, rs, 0, h, slot, color);
  if (roof) roofFor(o, rs, h, roof);
  if (!['skyline', 'district'].includes(o.detail)) {
    if (windows) fenestrate(o, rs, h, { levels, skip: o.detail === 'street' ? 2 : 0 });
    if (fine(o)) {
      band(o, rs, h - 0.4, 0.5, 'plaster', pale);
      for (let k = 1; k < levels; k++) band(o, rs, (k * h) / levels, 0.18, 'plaster', pale);
    }
  }
  return rs;
}
function spire(o, x, z, y, h, r = 1, slot = 'carved', color = trim) {
  const segments = master(o) ? 8 : 4;
  loft(
    o,
    slot,
    [radialRing(y, r, r, segments, [x, z]), radialRing(y + h, 0.015, 0.015, segments, [x, z])],
    color,
  );
  if (master(o) && h > 3)
    for (let k = 1; k < 6; k++)
      for (let j = 0; j < 4; j++) {
        const a = (j * Math.PI) / 2,
          rr = r * (1 - k / 6);
        box(
          o,
          slot,
          [x + Math.cos(a) * rr - 0.12, y + (h * k) / 6 - 0.15, z + Math.sin(a) * rr - 0.12],
          [x + Math.cos(a) * rr + 0.12, y + (h * k) / 6 + 0.15, z + Math.sin(a) * rr + 0.12],
          color,
        );
      }
}
function pinnacle(o, x, z, y, h = 5) {
  box(o, 'carved', [x - 0.4, y, z - 0.4], [x + 0.4, y + h * 0.45, z + 0.4], trim);
  spire(o, x, z, y + h * 0.45, h * 0.55, 0.54);
}
function onion(o, x, z, y, h, r) {
  const profile = [
    [0, 0.95],
    [0.12, 1.08],
    [0.28, 0.92],
    [0.43, 0.5],
    [0.5, 0.35],
    [0.66, 0.35],
    [0.71, 0.55],
    [0.79, 0.6],
    [0.9, 0.25],
    [1, 0.02],
  ];
  const n = master(o) ? 24 : fine(o) ? 12 : o.detail === 'skyline' ? 5 : 8;
  loft(
    o,
    'copper',
    profile.map(([yy, rr]) => radialRing(y + h * yy, r * rr, r * rr, n, [x, z])),
    copper,
  );
  if (master(o))
    for (let i = 0; i < n; i += 2) {
      const a = (-2 * Math.PI * i) / n;
      for (let j = 1; j < profile.length; j++) {
        const p = profile[j - 1],
          q = profile[j];
        beam(
          o,
          'copper',
          [x + r * p[1] * Math.cos(a), y + h * p[0], z + r * p[1] * Math.sin(a)],
          [x + r * q[1] * Math.cos(a), y + h * q[0], z + r * q[1] * Math.sin(a)],
          0.075,
          0.075,
          [0.19, 0.32, 0.23],
        );
      }
    }
}
function cross(o, x, z, y, h = 1.5) {
  tube(o, 'metal', [x, y, z], [x, y + h, z], 0.055, [0.72, 0.61, 0.3], 4);
  if (o.detail === 'skyline') return;
  beam(
    o,
    'metal',
    [x - h * 0.22, y + h * 0.7, z],
    [x + h * 0.22, y + h * 0.7, z],
    0.08,
    0.08,
    [0.72, 0.61, 0.3],
  );
}

function palaceRanges(o) {
  mapped(o, 'relation/3367557', 25, { roof: 0, levels: 4 });
  // Axes are manually traced within the individual western/southern palace ranges.
  const roofs = [
    [[-247, -72], [-163, -62], 21, 25, 8],
    [[-235, -59], [-224, 64], 16, 25, 7],
    [[-175, -59], [-171, 65], 19, 25, 7],
    [[-223, 64], [-169, 65], 17, 25, 7],
    [[-168, 66], [-126, 78], 17, 25, 7],
    [[-126, 78], [-77, 59], 17, 25, 7],
    [[-79, 59], [-38, 38], 17, 25, 7],
    [[-43, 27], [24, 25], 29, 25, 12],
    [[-31, 37], [-31, 61], 12, 25, 7],
    [[-276, 6], [-234, -4], 13, 21, 5],
    [[-274, 6], [-270, 31], 12, 21, 5],
    [[-269, 31], [-236, 22], 12, 21, 5],
    [[-266, 69], [-224, 59], 13, 25, 7],
  ];
  for (const [a, b, w, y, r] of roofs)
    pitched(occupiedRoof(grounded(o, o.detail, westFloor)), a, b, w, y, r);
  for (const [id, h, levels] of [
    ['relation/28649', 23, 4],
    ['relation/3367881', 20, 4],
    ['relation/3367852', 13, 3],
    ['relation/28652', 15, 3],
    ['relation/15317896', 15, 3],
  ])
    mapped(o, id, h, { levels });
  for (const [a, b, w, y, r] of [
    [[42, 21], [188, -2], 13, 23, 6],
    [[48, -3], [193, -23], 12, 23, 6],
    [[50, -4], [52, 18], 10, 23, 6],
    [[91, -10], [94, 11], 10, 23, 6],
    [[141, -18], [143, 5], 10, 23, 6],
    [[190, -21], [192, -2], 10, 23, 6],
    [[202, -19], [268, -10], 10, 20, 5],
    [[205, 4], [237, 3], 11, 20, 5],
    [[238, 3], [267, -7], 10, 20, 5],
    [[205, -17], [206, 2], 9, 20, 5],
    [[234, -15], [235, 3], 9, 20, 5],
    [[48, -66], [91, -65], 15, 15, 5],
    [[49, -62], [49, -34], 10, 15, 5],
    [[51, -31], [89, -31], 10, 15, 5],
    [[87, -64], [88, -31], 10, 15, 5],
    [[102, -61], [124, -60], 12, 15, 5],
    [[125, -60], [125, -25], 12, 15, 5],
    [[104, -31], [125, -25], 12, 15, 5],
    [[213, -55], [260, -55], 12, 13, 5],
  ])
    pitched(occupiedRoof(grounded(o, o.detail, (x, z) => roofFloor(x, z, y))), a, b, w, y, r);
  if (!['skyline', 'district'].includes(o.detail)) {
    // The south façade's rusticated lower storey and ordered pilasters.
    const a = [-121, 88],
      b = [-75, 69],
      f = lineFrame(o, a, b),
      len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let x = 2; x < len; x += 5.2) {
      if (fine(o)) box(f, 'plaster', [x - 0.24, 0, -0.12], [x + 0.24, 25, 0.38], pale);
    }
    // Palace roof stacks stand on their ridge/roof plane rather than floating above it.
    if (fine(o))
      for (const [a, b, w, y, r] of roofs.slice(0, 9)) {
        const f = lineFrame(grounded(o, o.detail, westFloor), a, b),
          len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let x = 7; x < len - 3; x += 13) {
          box(
            f,
            'plaster',
            [x - 0.6, y + r * 0.4, -w * 0.23],
            [x + 0.6, y + r + 2, -w * 0.23 + 1.2],
            pale,
          );
          box(
            f,
            'carved',
            [x - 0.8, y + r + 1.8, -w * 0.23 - 0.2],
            [x + 0.8, y + r + 2.2, -w * 0.23 + 1.4],
            trim,
          );
        }
      }
  }
}
function cathedral(o) {
  o = grounded(o, o.detail, 0);
  const low = ['skyline', 'district'].includes(o.detail);
  prism(o, rings('relation/15317899', low ? 2 : 0.18), 0, 15);
  // Main nave, choir and crossing use their mapped parts, including the polygonal apse.
  for (const id of ['way/565398669', 'way/565398673', 'way/279536188']) {
    const rs = rings(id, low ? 1 : 0.15);
    prism(o, rs, 15, 40);
    roofFor(o, rs, 40, 15, 'slate', slate);
  }
  if (!low) {
    // Individually mapped radiating chapels. Their hipped roofs sit below the clerestory.
    for (const f of map.features.filter(
      (f) => f.id.startsWith('way/532171') && f.tags.height === '22',
    )) {
      const rs = rings(f.id, 0.12);
      prism(o, rs, 0, 15);
      roofFor(o, rs, 15, 7, 'slate', slate);
      const r = rs[0];
      for (let i = 0; i < r.length; i++) {
        const a = r[i],
          b = r[(i + 1) % r.length];
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          len = Math.hypot(dx, dz);
        const cx = (a[0] + b[0]) / 2 + 75,
          cz = (a[1] + b[1]) / 2 + 29;
        if (len > 3 && (dz * cx - dx * cz) / (len * Math.hypot(cx, cz)) > 0.65)
          arch(lineFrame(o, b, a), len / 2, 3.6, Math.min(4.2, len * 0.68), 9.2, { lights: 3 });
      }
    }
    const apse = rings('way/565398673', 0.15)[0];
    for (let i = 0; i < apse.length; i++) {
      const a = apse[i],
        b = apse[(i + 1) % apse.length],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if ((a[0] + b[0]) / 2 > -34 && len > 2)
        arch(lineFrame(o, b, a), len / 2, 24, Math.min(4.2, len * 0.68), 12, { lights: 2 });
    }
    if (fine(o))
      for (const degrees of [-70, -35, 0, 35, 70]) {
        const a = (degrees * Math.PI) / 180,
          outer = [-32 + 17 * Math.cos(a), -29 + 19 * Math.sin(a)],
          inner = [-32 + 3.7 * Math.cos(a), -29 + 6 * Math.sin(a)];
        box(
          o,
          'carved',
          [outer[0] - 0.4, 0, outer[1] - 0.4],
          [outer[0] + 0.4, 21, outer[1] + 0.4],
          trim,
        );
        pinnacle(o, outer[0], outer[1], 21, 5);
        const bend = [outer[0] * 0.65 + inner[0] * 0.35, outer[1] * 0.65 + inner[1] * 0.35];
        beam(o, 'carved', [outer[0], 20, outer[1]], [bend[0], 30, bend[1]], 0.65, 0.85, trim);
        beam(o, 'carved', [bend[0], 30, bend[1]], [inner[0], 35, inner[1]], 0.65, 0.85, trim);
        pinnacle(o, inner[0], inner[1], 40, 5);
      }
    for (const z of [-34.6, -22]) {
      const f = frame(o, 0, 0, z, z < -30 ? Math.PI : 0);
      for (let x = -122; x < -33; x += 7.2) {
        if (Math.abs(x + 79) < 10) continue;
        arch(f, z < -30 ? -x : x, 25, 4.5, 12, { lights: 3 });
      }
    }
    // Lower aisle windows and flying buttresses are independent from the nave wall.
    for (const [outer, inner] of [
      [-49, -34.6],
      [-8, -22],
    ])
      for (let x = -125; x < -30; x += 7.2) {
        if (Math.abs(x + 79) < 9 || (outer > -20 && x > -105 && x < -86)) continue;
        const f = frame(o, x, 0, outer, outer < -30 ? Math.PI : 0);
        arch(f, 0, 3.8, 4.2, 9.3, { lights: 3 });
        if (o.detail === 'street') continue;
        box(o, 'carved', [x + 2.9, 0, outer - 0.7], [x + 3.7, 20, outer + 0.7], trim);
        pinnacle(o, x + 3.3, outer, 20, 5);
        const zz = [outer, outer * 0.72 + inner * 0.28, outer * 0.4 + inner * 0.6, inner],
          yy = [19, 28, 32, 35];
        for (let j = 1; j < zz.length; j++)
          beam(
            o,
            'carved',
            [x + 3.3, yy[j - 1], zz[j - 1]],
            [x + 3.3, yy[j], zz[j]],
            0.65,
            0.85,
            trim,
          );
        pinnacle(o, x + 3.3, inner, 40, 5.2);
        if (master(o))
          for (let j = 1; j < zz.length; j++)
            beam(
              o,
              'carved',
              [x + 3.3, yy[j - 1] - 4.2, zz[j - 1]],
              [x + 3.3, yy[j] - 5, zz[j]],
              0.45,
              0.55,
              trim,
            );
      }
    for (const z of [-50.8, 3.1]) {
      const f = frame(o, -78.7, 0, z, z < 0 ? Math.PI : 0);
      arch(f, 0, 17, 9.5, 20, { lights: 5 });
      if (z > 0)
        for (const x of [-4, 0, 4])
          arch(f, x, 0, 3.5, 8, { lights: 1, slot: 'wood', color: [0.22, 0.16, 0.1] });
    }
  }
  // West towers: squared bases, eight-sided belfries, stone openwork spires.
  for (const [x, z] of [
    [-134.35, -37.6],
    [-133.95, -16.5],
  ]) {
    box(o, 'limestone', [x - 4.6, 0, z - 4.7], [x + 4.6, 60, z + 4.7], stone);
    loft(
      o,
      'limestone',
      [
        radialRing(60, 4.2, 4.2, 8, [x, z], Math.PI / 8),
        radialRing(65, 3.1, 3.1, 8, [x, z], Math.PI / 8),
      ],
      stone,
    );
    spire(o, x, z, 65, 20, 2.4, 'limestone', stone);
    if (!low)
      for (let side = 0; side < 4; side++) {
        const a = (side * Math.PI) / 2,
          f = frame(o, x + Math.sin(a) * 4.72, 0, z + Math.cos(a) * 4.72, a);
        arch(f, 0, 21, 5.3, 15, { lights: 3 });
        arch(f, 0, 43, 5.2, 13, { lights: 2 });
        if (fine(o)) {
          for (const xx of [-4.1, 4.1])
            box(f, 'carved', [xx - 0.25, 0, -0.1], [xx + 0.25, 60, 0.55], trim);
        }
      }
    if (fine(o))
      for (const dx of [-3.8, 3.8])
        for (const dz of [-3.8, 3.8]) pinnacle(o, x + dx, z + dz, 45, 10);
  }
  if (!low) {
    const west = frame(o, -139.4, 0, -27.15, -Math.PI / 2);
    arch(west, 0, 1, 7.4, 13, { slot: 'wood', color: [0.19, 0.16, 0.11], lights: 2 });
    circle(west, 0, 29.3, 5.6, 0.2, 'glass', glass, true);
    circle(west, 0, 29.3, 5.7, 0.24);
    if (fine(o)) {
      circle(west, 0, 29.3, 1.1, 0.14);
      for (let j = 0; j < 12; j++) {
        const a = (2 * Math.PI * j) / 12;
        stroke(
          west,
          [
            [Math.cos(a) * 1.1, 29.3 + Math.sin(a) * 1.1, 0.35],
            [Math.cos(a) * 5.3, 29.3 + Math.sin(a) * 5.3, 0.35],
          ],
          0.11,
        );
        circle(west, Math.cos(a) * 3.85, 29.3 + Math.sin(a) * 3.85, 1.02, 0.1);
      }
      for (const x of [-6, 6]) pinnacle(west, x, 0, 36, 8);
      stroke(
        west,
        [
          [-6.1, 39, 0.3],
          [0, 49, 0.3],
          [6.1, 39, 0.3],
        ],
        0.45,
      );
    }
  }
  // Great south tower. City authority gives a 99.3 m summit and a double lantern roof.
  const x = -95.18,
    z = -11.4;
  box(o, 'limestone', [x - 7.15, 0, z - 7.1], [x + 7.15, 62, z + 7.1], stone);
  box(o, 'carved', [x - 7.5, 60.5, z - 7.45], [x + 7.5, 62, z + 7.45], trim);
  onion(o, x, z, 62, 34.3, 5.5);
  cross(o, x, z, 96.3, 3);
  for (const dx of [-6.1, 6.1])
    for (const dz of [-6.1, 6.1]) {
      box(o, 'carved', [x + dx - 0.7, 61, z + dz - 0.7], [x + dx + 0.7, 65, z + dz + 0.7], trim);
      onion(o, x + dx, z + dz, 65, 7, 1.3);
    }
  if (!low)
    for (let side = 0; side < 4; side++) {
      const a = (side * Math.PI) / 2,
        f = frame(o, x + Math.sin(a) * 7.18, 0, z + Math.cos(a) * 7.18, a);
      arch(f, 0, 8, 8, 23, { lights: 3 });
      arch(f, 0, 38, 7.6, 17, { lights: 2 });
      if (fine(o)) {
        circle(f, 0, 51, 2.125, 0.1, 'glass', [0.13, 0.17, 0.15], true);
        circle(f, 0, 51, 2.13, 0.14);
        circle(f, 0, 34.5, 1.925, 0.1, 'glass', [0.18, 0.2, 0.17], true);
        circle(f, 0, 34.5, 1.93, 0.14);
        for (const yy of [51, 34.5]) {
          stroke(
            f,
            [
              [0, yy, 0.42],
              [0.9, yy + 1.3, 0.42],
            ],
            0.07,
            'metal',
            pale,
          );
          stroke(
            f,
            [
              [0, yy, 0.43],
              [-1.3, yy + 0.2, 0.43],
            ],
            0.07,
            'metal',
            pale,
          );
        }
        for (const xx of [-6.5, 6.5])
          box(f, 'carved', [xx - 0.23, 0, -0.1], [xx + 0.23, 60, 0.5], trim);
        for (let xx = -6; xx <= 6; xx += 1)
          box(f, 'carved', [xx - 0.08, 62, 0.05], [xx + 0.08, 63.7, 0.2], trim);
      }
    }
  // Slender crossing fleche has a separate lantern and spire.
  box(o, 'metal', [-80.65, 53, -30.4], [-77.65, 62, -27.4], slate);
  spire(o, -79.15, -28.9, 62, 18, 2.1, 'slate', slate);
}
function basilica(o) {
  o = grounded(o, o.detail, rangeFloor('relation/3372132'));
  const low = ['skyline', 'district'].includes(o.detail);
  prism(o, rings('relation/3372132', low ? 1.5 : 0.18), 0, 12, 'limestone', pale);
  pitched(o, [48, -17.7], [89, -18.7], 11, 18, 6);
  box(o, 'limestone', [48, 12, -23], [89, 18, -12], pale);
  for (const [z, w] of [
    [-27.1, 5],
    [-11, 6.3],
  ]) {
    const x = 79.6;
    box(o, 'limestone', [x - w / 2, 0, z - w / 2], [x + w / 2, 29, z + w / 2], pale);
    spire(o, x, z, 29, 11.5, w * 0.68, 'limestone', pale);
    cross(o, x, z, 40.5, 0.5);
    if (!low)
      for (let side = 0; side < 4; side++) {
        const a = (side * Math.PI) / 2,
          f = frame(o, x + (Math.sin(a) * w) / 2, 0, z + (Math.cos(a) * w) / 2, a);
        for (const y of [20, 25])
          for (const xx of [-1.25, 0, 1.25])
            arch(f, xx, y, 0.88, 2.8, { pointed: false, lights: 1 });
        if (fine(o))
          for (const y of [19.4, 24.4, 28.6])
            box(f, 'carved', [-w / 2 - 0.15, y, -0.1], [w / 2 + 0.15, y + 0.28, 0.3], pale);
      }
  }
  if (!low) {
    // The west Baroque screen is red plaster with pale orders, independent of Romanesque towers.
    const f = frame(o, 47, 0, -17.6, -Math.PI / 2);
    box(f, 'plaster', [-12, 0, -0.4], [12, 12, 0.02], red);
    box(f, 'plaster', [-6, 12, -0.4], [6, 21, 0.02], red);
    triangle(
      f,
      'plaster',
      [
        [-6, 21, 0.05],
        [6, 21, 0.05],
        [0, 25, 0.05],
      ],
      red,
    );
    arch(f, 0, 0.4, 2.8, 5, { pointed: false, lights: 1, slot: 'wood', color: [0.23, 0.14, 0.09] });
    arch(f, 0, 7, 3.7, 7, { pointed: false, lights: 2 });
    for (const xx of [-8.8, 8.8]) window(f, xx, 5, 1.6, 3.7);
    for (const xx of [-4.8, 4.8]) arch(f, xx, 5, 1.8, 5, { pointed: false, lights: 1 });
    if (fine(o)) {
      for (const xx of [-11, -6.1, -3.1, 3.1, 6.1, 11])
        box(f, 'plaster', [xx - 0.22, 0, 0.06], [xx + 0.22, 12, 0.4], pale);
      for (const xx of [-5.5, 5.5])
        box(f, 'plaster', [xx - 0.23, 12, 0.06], [xx + 0.23, 21, 0.4], pale);
      for (const y of [1, 12, 13, 21])
        box(f, 'plaster', [y <= 12 ? -12 : -6, y, 0.08], [y <= 12 ? 12 : 6, y + 0.36, 0.46], pale);
      stroke(
        f,
        [
          [-6, 21, 0.35],
          [0, 25, 0.35],
          [6, 21, 0.35],
        ],
        0.32,
        'plaster',
        pale,
      );
      window(f, 0, 16, 2.8, 3.5);
    }
  }
  onion(o, 50, -17.7, 23, 3, 0.7);
  cross(o, 50, -17.7, 26, 0.8);
}
function smallerBuildings(o) {
  const buildings = [
    ['relation/15317894', 16, 5, 3],
    ['relation/15317897', 12, 5, 2],
    ['relation/15317898', 10, 4, 2],
    ['relation/28650', 8, 5, 2],
    ['relation/3367568', 8, 4, 2],
    ['relation/3367569', 8, 4, 2],
    ['relation/3372143', 10, 5, 2],
    ['relation/3367616', 9, 4, 2],
    ['relation/3367617', 9, 4, 2],
    ['way/26426852', 15, 5, 3],
    ['way/26426928', 9, 5, 2],
    ['way/26426929', 10, 5, 2],
    ['way/26426883', 12, 5, 3],
    ['way/26426884', 12, 5, 3],
    ['way/26426933', 13, 5, 3],
    ['way/26426934', 12, 5, 3],
    ['way/26426932', 12, 5, 3],
    ['relation/3372133', 18, 7, 2],
    ['relation/3367922', 14, 8, 2],
  ];
  for (const [id, h, r, levels] of buildings) {
    if (
      o.detail === 'district' &&
      ![
        'relation/15317894',
        'relation/15317897',
        'way/26426852',
        'relation/3372133',
        'relation/3367922',
      ].includes(id)
    )
      continue;
    mapped(o, id, h, { roof: r, levels });
  }
  if (fine(o)) {
    const old = frame(o, -129, 0, 17.9, 0);
    for (const x of [-6, 0, 6]) rect(old, x, 7, 3.8, 4, 0.12, [0.68, 0.36, 0.25], 'plaster');
  }
  o = grounded(o, o.detail, 0);
  // Plecnik's obelisk is a separate freestanding object in the third courtyard.
  if (o.detail !== 'district') box(o, 'carved', [-135.7, 0, 23.98], [-131.7, 1, 27.98], pale);
  loft(
    o,
    'cladding',
    [
      [
        [-134.7, o.detail === 'district' ? 0 : 1, 24.98],
        [-134.7, o.detail === 'district' ? 0 : 1, 26.9],
        [-132.78, o.detail === 'district' ? 0 : 1, 26.9],
        [-132.78, o.detail === 'district' ? 0 : 1, 24.98],
      ],
      [
        [-134, 17.5, 25.7],
        [-134, 17.5, 26.18],
        [-133.5, 17.5, 26.18],
        [-133.5, 17.5, 25.7],
      ],
    ],
    pale,
  );
}
const laneIds = [
  3367729, 3367733, 3367731, 3367732, 3367730, 3367808, 3367809, 3367811, 3367810, 3367807, 3367816,
  3367817, 3367815, 3367814, 3367845, 3367846, 3367847, 3367844, 3367843,
];
function defences(o) {
  const low = ['skyline', 'district'].includes(o.detail);
  const pp = rings('relation/3367566', low ? 1 : 0.15);
  const powder = grounded(o, o.detail, rangeFloor('relation/3367566'));
  prism(powder, pp, 0, 27, 'limestone', pale);
  const p = bounds(pp[0]),
    x = (p[0] + p[2]) / 2,
    z = (p[1] + p[3]) / 2;
  spire(powder, x, z, 27, 8, 9.1, 'tile', tiles);
  if (!low) fenestrate(powder, pp, 26, { spacing: 7, levels: 3, width: 1.1, kind: 'arch' });
  mapped(o, 'relation/3367715', 17, { slot: 'limestone', color: pale, roof: 5, levels: 3 });
  mapped(o, 'relation/3367850', 22, {
    slot: 'limestone',
    color: [0.43, 0.42, 0.35],
    roof: 7,
    levels: 3,
  });
  mapped(o, 'relation/3367883', 7, { roof: 3, levels: 1 });
  const colors = [
    [0.85, 0.75, 0.49],
    [0.69, 0.33, 0.24],
    [0.73, 0.8, 0.76],
    [0.34, 0.57, 0.69],
    [0.89, 0.7, 0.55],
    [0.82, 0.8, 0.68],
  ];
  for (const [i, id] of laneIds.entries()) {
    const rs = rings(`relation/${id}`, low ? 1 : 0.12);
    const house = grounded(o, o.detail, rangeFloor(`relation/${id}`));
    prism(house, rs, 0, 3.3, 'plaster', colors[i % colors.length]);
    roofFor(house, rs, 3.3, 1.5);
    if (!low) {
      const [x0, , x1, z1] = bounds(rs[0]),
        f = frame(house, (x0 + x1) / 2, 0, z1, 0);
      arch(f, -(x1 - x0) * 0.22, 0.1, 1.05, 2.25, {
        pointed: false,
        lights: 1,
        slot: 'wood',
        color: [0.21, 0.16, 0.09],
      });
      window(f, (x1 - x0) * 0.23, 1.1, 1.15, 1.35);
      if (fine(o)) window(f, 0, 3.65, 0.45, 0.55);
    }
  }
  // Defensive gallery remains above the houses; compact rectangular slots face north.
  if (!low) {
    const gallery = grounded(o, o.detail, laneFloor);
    const galleryLength = Math.hypot(102, 4);
    const body = lineFrame(gallery, [154, -74], [256, -70]);
    box(body, 'plaster', [0, 3.2, -1.9], [galleryLength, 7.5, 1.9], pale);
    pitched(gallery, [154, -74], [256, -70], 3.8, 7.5, 1.5);
    if (fine(o)) {
      const f = frame(body, galleryLength, 0, -1.91, Math.PI);
      for (let x = 2; x < 101; x += 3) rect(f, x, 5.1, 0.25, 1.4);
    }
  }
}

const grade = JSON.parse(
  readFileSync(
    new URL(
      '../../../content/worldgen/source/places/u2/u2f/prague_castle/site-grade.json',
      import.meta.url,
    ),
  ),
);
const means = {
  plaster: [0.8560149893924018, 0.8277277519506693, 0.7276425175607023],
  wood: [0.8251277774132705, 0.8251277774132705, 0.8251277774132705],
  weathered: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
  limestone: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
  carved: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
  cladding: [0.753900431769648, 0.7102426360381505, 0.6162437456625109],
  tile: [0.5592671977481501, 0.5524651935698748, 0.5295030481008905],
  slate: [0.5949296246834199, 0.6327938708909794, 0.6537532348745474],
  copper: [0.6357568684279634, 0.680368873795494, 0.6174688939562135],
  metal: [0.9088893864967214, 0.9088893864967214, 0.9088893864967214],
};
export function pragueGroundY(x, z) {
  const g = grade.grid,
    u = Math.max(0, Math.min(g.width - 1, (x - g.origin[0]) / g.stepMeters)),
    v = Math.max(0, Math.min(g.height - 1, (z - g.origin[1]) / g.stepMeters)),
    i = Math.min(g.width - 2, Math.floor(u)),
    j = Math.min(g.height - 2, Math.floor(v)),
    tx = u - i,
    tz = v - j,
    at = (dx, dz) => g.heights[(j + dz) * g.width + i + dx] - grade.datumMeters;
  return (
    (at(0, 0) * (1 - tx) + at(1, 0) * tx) * (1 - tz) + (at(0, 1) * (1 - tx) + at(1, 1) * tx) * tz
  );
}
const interpolate = (x, p) => {
  let i = 0;
  while (i < p.length - 2 && x > p[i + 1][0]) i++;
  const [a, y] = p[i],
    [b, v] = p[i + 1],
    t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return y + (v - y) * t;
};
const westFloor = (x) =>
  interpolate(x, [
    [-280, 0.2],
    [-190, 0.25],
    [-114, 0],
    [17, -0.63],
    [35, -0.8],
  ]);
const laneFloor = (x) =>
  interpolate(x, [
    [140, -4.7],
    [170, -4.58],
    [221, -6.87],
    [260, -11.45],
  ]);
const fixedFloors = {
  'relation/28649': -1.7,
  'relation/3367881': -9.8,
  'relation/3367852': -8.5,
  'relation/28652': -0.8,
  'relation/15317896': -1.4,
  'relation/3372132': -0.75,
  'relation/3367566': 0,
  'relation/3367715': -4.7,
  'relation/3367850': -11.45,
  'relation/3367883': -13.4,
  'relation/3367848': -11.3,
};
function rangeFloor(id) {
  if (id === 'relation/3367557') return westFloor;
  if (fixedFloors[id] !== undefined) return fixedFloors[id];
  const p = rings(id)[0],
    x = p.reduce((n, v) => n + v[0], 0) / p.length,
    z = p.reduce((n, v) => n + v[1], 0) / p.length;
  return laneIds.some((n) => id === `relation/${n}`)
    ? laneFloor(x)
    : x < 20
      ? westFloor(x)
      : Math.min(0, pragueGroundY(x, z));
}
const roofFloor = (x, _z, y) =>
  y === 25 || y === 21
    ? westFloor(x)
    : y === 23
      ? -1.7
      : y === 20
        ? -9.8
        : y === 13
          ? -8.5
          : x < 98
            ? -0.8
            : -1.4;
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
              foundationY = Math.min(foundationY, pragueGroundY(x, z) - 0.35);
            }
          }
          const points = p.map(([x, y, z]) => {
            const s = typeof shift === 'function' ? shift(x, z) : shift;
            return [
              x,
              y <= baseY + 1e-6
                ? Math.min(y + s - 0.35, pragueGroundY(x, z) - 0.35, foundationY)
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

function occupiedRoof(out) {
  const ids = [
    ['relation/3367557', 25],
    ['relation/28649', 23],
    ['relation/3367881', 20],
    ['relation/28652', 15],
    ['relation/15317896', 15],
    ['relation/3367852', 13],
  ];
  const regions = ids.flatMap(([id, wallY]) => {
    const rs = rings(id, out.detail === 'skyline' ? 7 : out.detail === 'district' ? 5 : 0.45),
      p = rs.flat(),
      holes = [];
    let n = rs[0].length;
    for (const r of rs.slice(1)) {
      holes.push(n);
      n += r.length;
    }
    const ix = earcut(p.flat(), holes, 2);
    return Array.from({ length: ix.length / 3 }, (_, i) => {
      const t = ix.slice(i * 3, i * 3 + 3).map((k) => p[k]);
      return {
        triangle: area(t) < 0 ? t.reverse() : t,
        outline: rs.flatMap((r, j) => {
          r = j ? [...r].reverse() : r;
          return [...r, r[0]];
        }),
        wallY,
      };
    });
  });
  return {
    detail: out.detail,
    ...Object.fromEntries(
      ['addQuad', 'addTriangle', 'addConvexPolygon'].map((name) => [
        name,
        (slot, ref, p, n, uv, color) => {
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
            if (slot === 'tile' && out.detail !== 'skyline')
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
                  const normal = normalFor(...points),
                    ex = v[1] - u[1],
                    ez = -(v[0] - u[0]);
                  if (normal[0] * ex + normal[2] * ez < 0) points.reverse();
                  for (let j = 1; j < points.length - 1; j++) {
                    const t = [points[0], points[j], points[j + 1]];
                    if (Math.hypot(...normalFor(...t)) > 0.5) triangle(out, 'plaster', t, plaster);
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

function daliborka(out, detail) {
  const rs = rings('relation/3367848', detail === 'skyline' ? 2 : detail === 'district' ? 1 : 0.25),
    o = grounded(out, detail, -11.3);
  prism(o, rs, 0, 15, 'limestone', pale);
  roofFor(o, rs, 15, 5, 'tile', tiles);
  if (!['skyline', 'district'].includes(detail))
    fenestrate(o, rs, 14, { spacing: 5, levels: 3, width: 0.65, kind: 'arch' });
}
function buildReviewed(o, detail) {
  o = { ...o, detail };
  palaceRanges(o);
  cathedral(o);
  basilica(o);
  smallerBuildings(o);
  defences(o);
  daliborka(o, detail);
}
export const buildPragueReviewedMaster = layered(
  outward((o) => buildReviewed(o, 'closeup'), {
    grade: -29,
  }),
  { over: LAYERS },
);
export const buildPragueReviewedCloseup = layered(
  outward((o) => buildReviewed(o, 'closeup'), {
    grade: -29,
    maxTriangles: 64000,
  }),
  { over: LAYERS },
);
export const buildPragueReviewedStreet = layered(
  outward((o) => buildReviewed(o, 'street'), {
    grade: -29,
    maxTriangles: 16000,
  }),
  { over: LAYERS },
);

function skyGeometry(out) {
  const o = grounded({ ...out, detail: 'skyline' }, 'skyline', (x, _z) =>
    x > 140 ? laneFloor(x) : x > 35 ? -0.75 : westFloor(x),
  );
  // Distant model keeps court holes and the cathedral's three unequal tower silhouettes.
  for (const [id, h] of [
    ['relation/3367557', 25],
    ['relation/28649', 23],
    ['relation/3367881', 20],
    ['relation/28652', 15],
    ['relation/15317896', 15],
  ])
    prism(o, rings(id, 7), 0, h, 'plaster', plaster);
  for (const [a, b, w, y, rise] of [
    [[-235, -59], [-224, 64], 16, 25, 7],
    [[-175, -59], [-171, 65], 19, 25, 7],
    [[-168, 66], [-126, 78], 17, 25, 7],
    [[-79, 59], [-38, 38], 17, 25, 7],
    [[-43, 27], [24, 25], 29, 25, 12],
    [[42, 21], [188, -2], 13, 23, 6],
    [[202, -19], [268, -10], 10, 20, 5],
  ])
    pitched(occupiedRoof(o), a, b, w, y, rise);
  box(o, 'limestone', [-137, 0, -46], [-27, 17, -9], stone);
  box(o, 'limestone', [-139, 17, -35], [-29, 40, -22], stone);
  pitched(o, [-139, -28.5], [-29, -28.5], 13, 40, 15, { slot: 'slate', color: slate });
  for (const z of [-37.6, -16.5]) {
    box(o, 'limestone', [-138.8, 0, z - 4.6], [-129.6, 65, z + 4.6], stone);
    spire(o, -134.2, z, 65, 20, 3, 'limestone', stone);
  }
  box(o, 'limestone', [-102.3, 0, -18.5], [-88, 62, -4.3], stone);
  onion(o, -95.15, -11.4, 62, 34.3, 5.5);
  cross(o, -95.15, -11.4, 96.3, 3);
  box(o, 'limestone', [-85, 0, -51], [-72, 42, 3], stone);
  spire(o, -79, -29, 53, 27, 2, 'slate', slate);
  box(o, 'limestone', [47, 0, -27], [94, 19, -7], pale);
  for (const z of [-27.1, -11]) {
    box(o, 'limestone', [77, 0, z - 3], [82, 29, z + 3], pale);
    spire(o, 79.5, z, 29, 12, 4, 'limestone', pale);
  }
  for (const [x, z, r, y] of [
    [-71, -82, 9, 27],
    [144, -73, 7, 17],
    [260, -33, 6, 22],
  ]) {
    box(o, 'limestone', [x - r, 0, z - r], [x + r, y, z + r], pale);
    spire(o, x, z, y, 8, r, 'tile', tiles);
  }
  box(o, 'plaster', [153, 0, -76], [258, 4.8, -66], plaster);
  daliborka(out, 'skyline');
}

function districtGeometry(out) {
  const o = grounded({ ...out, detail: 'district' }, 'district', (x, _z) =>
    x > 140 ? laneFloor(x) : x > 35 ? -0.75 : westFloor(x),
  );
  // Distant model keeps court holes and the cathedral's three unequal tower silhouettes.
  for (const [id, h] of [
    ['relation/3367557', 25],
    ['relation/28649', 23],
    ['relation/3367881', 20],
    ['relation/28652', 15],
    ['relation/15317896', 15],
  ])
    prism(o, rings(id, 4), 0, h, 'plaster', plaster);
  for (const [a, b, w, y, rise] of [
    [[-247, -72], [-163, -62], 21, 25, 8],
    [[-235, -59], [-224, 64], 16, 25, 7],
    [[-175, -59], [-171, 65], 19, 25, 7],
    [[-223, 64], [-169, 65], 17, 25, 7],
    [[-168, 66], [-126, 78], 17, 25, 7],
    [[-126, 78], [-77, 59], 17, 25, 7],
    [[-79, 59], [-38, 38], 17, 25, 7],
    [[-43, 27], [24, 25], 29, 25, 12],
    [[42, 21], [188, -2], 13, 23, 6],
    [[48, -3], [193, -23], 12, 23, 6],
    [[202, -19], [268, -10], 10, 20, 5],
    [[205, 4], [267, -7], 11, 20, 5],
    [[48, -66], [91, -65], 15, 15, 5],
    [[49, -62], [49, -34], 10, 15, 5],
    [[51, -31], [89, -31], 10, 15, 5],
    [[87, -64], [88, -31], 10, 15, 5],
  ])
    pitched(occupiedRoof(o), a, b, w, y, rise);
  const d = { ...out, detail: 'district' };
  cathedral(d);
  basilica(d);
  smallerBuildings(d);
  defences(d);
  mapped(d, 'relation/3367852', 13, { roof: 5, levels: 3 });
  daliborka(out, 'district');
}

export const buildPragueReviewedDistrict = layered(
  outward((o) => districtGeometry(o), {
    grade: -29,
    maxTriangles: 4000,
  }),
  { over: LAYERS },
);
export const buildPragueReviewedSkyline = layered(
  outward(
    function buildPragueReviewedSkyline(out) {
      const o = Object.fromEntries(
        ['addQuad', 'addTriangle', 'addConvexPolygon'].map((k) => [
          k,
          (s, r, p, n, u, c) =>
            n[1] < -0.9
              ? undefined
              : out[k](
                  s,
                  r,
                  p,
                  n,
                  u,
                  (s === 'plaster' && n[1] > 0.9 ? tiles : c).map(
                    (v, i) => v * (means[s === 'plaster' && n[1] > 0.9 ? 'tile' : s]?.[i] ?? 1),
                  ),
                ),
        ]),
      );
      skyGeometry(o);
    },
    { grade: -29, maxTriangles: 1000 },
  ),
  { over: LAYERS },
);

export const pragueReviewedParts = {
  palaceRanges,
  cathedral,
  basilica,
  smallerBuildings,
  defences,
  daliborka,
};
