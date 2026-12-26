/** Al-Akbar, Surabaya: tiled egg dome, four tent roofs, arcaded court, gate towers and the 99 m minaret. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const WHITE = 'palette:#ffffff';
export const surfaces = {
  dome: { graph: 'metal_painted', slot: 'roof', metallic: 0.1, roughness: 0.42 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.05, roughness: 0.62 },
  glass: {
    localRef: WHITE,
    name: 'dark openings and lattice windows',
    slot: 'window',
    metallic: 0.1,
    roughness: 0.4,
  },
};
const cream = rgb('ddd6c3');
const creamShade = rgb('cbc3ae');
const white = rgb('e4e2da');
const pearl = rgb('cfd9dc');
const beige = rgb('c3b79d');
const stone = rgb('b39d8b');
const stoneShade = rgb('a08b7b');
const tan = rgb('c2a57c');
const joint = rgb('dcd5c8');
const bandDark = rgb('4c4a47');
const slate = rgb('5d666b');
const paving = rgb('b9ada0');
const step = rgb('8f9496');
const soffit = rgb('2f746c');
const roofGrey = rgb('a9a69c');
const blue = rgb('3c79ac');
const green = rgb('4f9f7f');
const greenDeep = rgb('3b8a6c');
const frameBlue = rgb('2a5e90');
const lattice = rgb('2b6a99');
const latticeLight = rgb('3f86b8');
const teal = rgb('2a86a0');
const tealDark = rgb('1f6f92');
const cave = rgb('2b2a2a');
const door = rgb('4a3524');
const silver = rgb('c3c6c4');
const gold = rgb('c79a3e');
const yellow = rgb('d9ae50');
const shaftTint = rgb('ecdfc6');
const letters = rgb('2f4f97');
const plinthGreen = rgb('3f7a55');
const carved = rgb('7c5f3c');
const water = rgb('6d9fae');
const night = rgb('27405a');

const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const neg = (v) => v.map((w) => -w);
/** One flat face, turned toward the given direction. */
function face(out, slot, points, tint, toward) {
  let p = points;
  let n = normalFor(p[0], p[1], p[2]);
  if (dot(n, toward) < 0) {
    p = [...points].reverse();
    n = neg(n);
  }
  if (p.length === 4) quad(out, slot, p, n, tint);
  else
    out.addTriangle(
      slot,
      WHITE,
      p,
      n,
      p.map((v) => [v[0] + v[2], v[1]]),
      tint,
    );
}
/** A quad whose corners may leave the plane, as two triangles. */
function bent(out, slot, [a, b, c, d], tint, toward) {
  face(out, slot, [a, b, c], tint, toward);
  face(out, slot, [a, c, d], tint, toward);
}
const both = (out, slot, points, tint, toward) => {
  face(out, slot, points, tint, toward);
  face(out, slot, points, tint, neg(toward));
};
/** Axis-parallel box; faces named by the axis letter, small for the low side. */
function cuboid(out, slot, [x0, x1], [y0, y1], [z0, z1], tint, faces = 'xXzZY') {
  const p = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0];
  const list = {
    x: [
      [p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)],
      [-1, 0, 0],
    ],
    X: [
      [p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0)],
      [1, 0, 0],
    ],
    z: [
      [p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0)],
      [0, 0, -1],
    ],
    Z: [
      [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)],
      [0, 0, 1],
    ],
    y: [[p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], DOWN],
    Y: [[p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)], UP],
  };
  for (const key of faces) face(out, slot, list[key][0], tint, list[key][1]);
}
/** Level rectangle in plan. */
const level = (out, slot, [x0, x1], y, [z0, z1], tint, toward = UP) =>
  face(
    out,
    slot,
    [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    tint,
    toward,
  );

// A wall frame has an origin in plan, a running direction and an outward normal.
const frame = (x, z, n) => ({ p: [x, z], n, d: [n[1], -n[0]] });
const on = (q, a, y, o) => [q.p[0] + q.d[0] * a + q.n[0] * o, y, q.p[1] + q.d[1] * a + q.n[1] * o];
const out3 = (q) => [q.n[0], 0, q.n[1]];
const along = (q) => [q.d[0], 0, q.d[1]];
const panel = (out, slot, q, [a0, a1], [y0, y1], o, tint) =>
  face(
    out,
    slot,
    [on(q, a0, y0, o), on(q, a1, y0, o), on(q, a1, y1, o), on(q, a0, y1, o)],
    tint,
    out3(q),
  );
function block(out, slot, q, [a0, a1], [y0, y1], [o0, o1], tint, faces = 'flr') {
  const list = {
    f: [[on(q, a0, y0, o1), on(q, a1, y0, o1), on(q, a1, y1, o1), on(q, a0, y1, o1)], out3(q)],
    b: [[on(q, a0, y0, o0), on(q, a1, y0, o0), on(q, a1, y1, o0), on(q, a0, y1, o0)], neg(out3(q))],
    r: [[on(q, a1, y0, o0), on(q, a1, y0, o1), on(q, a1, y1, o1), on(q, a1, y1, o0)], along(q)],
    l: [
      [on(q, a0, y0, o0), on(q, a0, y0, o1), on(q, a0, y1, o1), on(q, a0, y1, o0)],
      neg(along(q)),
    ],
    t: [[on(q, a0, y1, o0), on(q, a1, y1, o0), on(q, a1, y1, o1), on(q, a0, y1, o1)], UP],
    s: [[on(q, a0, y0, o0), on(q, a1, y0, o0), on(q, a1, y0, o1), on(q, a0, y0, o1)], DOWN],
  };
  for (const key of faces) face(out, slot, list[key][0], tint, list[key][1]);
}
/** Outline of a round-headed opening, from the left foot over the head to the right foot. */
function arch(c, r, spring, foot, n) {
  const list = [[c - r, foot]];
  for (let i = 0; i <= n; i++) {
    const t = Math.PI - (Math.PI * i) / n;
    list.push([c + r * Math.cos(t), spring + r * Math.sin(t)]);
  }
  list.push([c + r, foot]);
  return list;
}
const box2 = ([a0, a1], [y0, y1]) => [
  [a0, y0],
  [a0, y1],
  [a1, y1],
  [a1, y0],
];
/** Flat plate in a wall frame, with openings. */
function plate(out, slot, q, o, outer, holes, tint, toward = out3(q)) {
  const points = [...outer, ...holes.flat()];
  const starts = [];
  let k = outer.length;
  for (const h of holes) {
    starts.push(k);
    k += h.length;
  }
  const index = earcut(points.flat(), starts);
  for (let i = 0; i < index.length; i += 3) {
    const t = [0, 1, 2].map((j) => points[index[i + j]]);
    const area =
      (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1]);
    if (Math.abs(area) < 1e-6) continue;
    face(
      out,
      slot,
      t.map(([a, y]) => on(q, a, y, o)),
      tint,
      toward,
    );
  }
}
/** Reveal of an opening between two depths; seen from inside the opening, or from outside it. */
function reveal(out, slot, q, points, [o0, o1], tint, inward = 1) {
  const c = (points[0][0] + points.at(-1)[0]) / 2;
  const base = Math.max(points[0][1], Math.min(...points.slice(2, -2).map((p) => p[1])));
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const vertical = Math.abs(a[0] - b[0]) < 1e-6;
    const [da, dy] = [(c - mid[0]) * inward, vertical ? 0 : (base - mid[1]) * inward];
    face(
      out,
      slot,
      [on(q, a[0], a[1], o0), on(q, b[0], b[1], o0), on(q, b[0], b[1], o1), on(q, a[0], a[1], o1)],
      tint,
      [q.d[0] * da, dy, q.d[1] * da],
    );
  }
}
/** Raised band around a round-headed opening. */
function archivolt(out, q, c, [r0, r1], spring, foot, [o0, o1], tint, n, sides = 'io') {
  const [a, b] = [arch(c, r0, spring, foot, n), arch(c, r1, spring, foot, n)];
  for (let i = 0; i + 1 < a.length; i++)
    face(
      out,
      'trim',
      [a[i], a[i + 1], b[i + 1], b[i]].map(([x, y]) => on(q, x, y, o1)),
      tint,
      out3(q),
    );
  if (sides.includes('i')) reveal(out, 'trim', q, a, [o0, o1], tint, 1);
  if (sides.includes('o')) reveal(out, 'trim', q, b, [o0, o1], tint, -1);
}

const FLOOR = 2.7;
const FOOT = -1.2;
const SOFFIT = 16.5;
const EAVE = 19;
/** Round column on a dark base, under a flared square head. */
function column(out, detail, x, z, [y0, y1, y2], r, half, plain = false) {
  if (!detail) return;
  const n = detail === 2 ? 6 : 4;
  const at = (i, y, k) => {
    const t = (2 * Math.PI * (i + 0.5)) / n;
    return [x + k * Math.cos(t), y, z + k * Math.sin(t)];
  };
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * (i + 1)) / n;
    face(
      out,
      'trim',
      [at(i, y0, r), at(i + 1, y0, r), at(i + 1, y1, r * 0.9), at(i, y1, r * 0.9)],
      pearl,
      [Math.cos(t), 0, Math.sin(t)],
    );
  }
  const w = r * 0.95;
  const h = half;
  if (detail === 2 && !plain)
    cuboid(
      out,
      'base',
      [x - r - 0.2, x + r + 0.2],
      [y0, y0 + 0.55],
      [z - r - 0.2, z + r + 0.2],
      slate,
    );
  for (const [sx, sz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const p = (k, y, s) => [x + (sx ? sx * k : s * k), y, z + (sz ? sz * k : s * k)];
    face(out, 'trim', [p(w, y1, -1), p(w, y1, 1), p(h, y2, 1), p(h, y2, -1)], white, [sx, 0, sz]);
  }
}
/** Column with its square pier and the curved bracket under the eave. */
function pier(
  out,
  detail,
  q,
  a,
  {
    foot = FLOOR,
    shaft = 8,
    head = 8.9,
    top = SOFFIT,
    half = 0.62,
    o = 0.4,
    r = 0.52,
    reach = 1.15,
    back = -0.4,
    faces = 'flr',
    plain = false,
  },
) {
  if (!detail) return;
  if (detail === 1) {
    block(out, 'trim', q, [a - half, a + half], [foot, top], [o + back, o + half], white, faces);
    return;
  }
  const c = on(q, a, 0, o);
  column(out, detail, c[0], c[2], [foot, shaft, head], r, half, plain);
  block(out, 'trim', q, [a - half, a + half], [head, top], [o + back, o + half], white, faces);
  if (detail < 2 || !reach) return;
  const s = o + half;
  const line = [
    [s, top - 2.3],
    [s + 0.6, top - 0.85],
    [s + reach, top - 0.42],
  ];
  const w = 0.24;
  for (const m of [1, -1]) {
    const pts = [...line, [s + reach, top], [s, top]].map(([k, y]) => on(q, a + m * w, y, k));
    for (let i = 1; i + 1 < pts.length; i++)
      face(
        out,
        'trim',
        [pts[0], pts[i], pts[i + 1]],
        white,
        along(q).map((v) => v * m),
      );
  }
  for (let i = 0; i + 1 < line.length; i++) {
    const [[k0, u0], [k1, u1]] = [line[i], line[i + 1]];
    face(
      out,
      'trim',
      [on(q, a - w, u0, k0), on(q, a + w, u0, k0), on(q, a + w, u1, k1), on(q, a - w, u1, k1)],
      white,
      [q.n[0] * 0.3, -1, q.n[1] * 0.3],
    );
  }
}

/** Offset of a rectilinear closed line; positive goes to the left of the running direction. */
function inset(line, d) {
  const n = line.length;
  return line.map((p, i) => {
    const [a, b] = [line[(i + n - 1) % n], line[(i + 1) % n]];
    const s = (u, v) => {
      const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
      return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l];
    };
    const [u, v] = [s(a, p), s(p, b)];
    return [p[0] + (u[0] + v[0]) * d, p[1] + (u[1] + v[1]) * d];
  });
}
/** Stepped cornice along a closed line whose inner side lies to the left, with its colored soffit. */
function cornice(out, detail, line, [y0, y1], depth, soffitTint = soffit) {
  const n = line.length;
  const low = inset(line, 0.4);
  const back = inset(line, depth);
  const cut = y0 + (y1 - y0) * 0.42;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [dx, dz] = [line[j][0] - line[i][0], line[j][1] - line[i][1]];
    const away = [dz, 0, -dx];
    const at = (l, k, y) => [l[k][0], y, l[k][1]];
    if (detail === 2) {
      face(
        out,
        'trim',
        [at(line, i, cut), at(line, j, cut), at(line, j, y1), at(line, i, y1)],
        cream,
        away,
      );
      face(
        out,
        'trim',
        [at(low, i, cut), at(low, j, cut), at(line, j, cut), at(line, i, cut)],
        creamShade,
        DOWN,
      );
      face(
        out,
        'trim',
        [at(low, i, y0), at(low, j, y0), at(low, j, cut), at(low, i, cut)],
        cream,
        away,
      );
      face(
        out,
        'trim',
        [at(back, i, y0), at(back, j, y0), at(low, j, y0), at(low, i, y0)],
        soffitTint,
        DOWN,
      );
    } else {
      face(
        out,
        'trim',
        [at(line, i, y0), at(line, j, y0), at(line, j, y1), at(line, i, y1)],
        cream,
        away,
      );
      if (detail)
        face(
          out,
          'trim',
          [at(back, i, y0), at(back, j, y0), at(line, j, y0), at(line, i, y0)],
          soffitTint,
          DOWN,
        );
    }
  }
}

/** Splits a flat outline by the line where one coordinate has a value. */
function clip(poly, axis, value, side) {
  const list = [];
  for (let i = 0; i < poly.length; i++) {
    const [a, b] = [poly[i], poly[(i + 1) % poly.length]];
    const [da, db] = [(a[axis] - value) * side, (b[axis] - value) * side];
    if (da >= -1e-9) list.push(a);
    if ((da > 1e-9 && db < -1e-9) || (da < -1e-9 && db > 1e-9)) {
      const t = da / (da - db);
      list.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return list;
}
/** Tiles a surface of revolution (or its square cousin) with a diagonal lattice of green bands on blue. */
function tiled(out, at, { n, rows, band = 0.26, hips = [], tints = [blue, green] }) {
  const h = 1 / rows;
  const regions = [
    [band, 1, band, 1, tints[0]],
    [0, band, band, 1, tints[1]],
    [band, 1, 0, band, tints[1]],
    [0, band, 0, band, tints[1]],
  ];
  const centre = at(0, -1);
  for (let s = -1; s <= rows; s++)
    for (let k = 0; k < 2 * n; k++) {
      if ((s + k + 2 * n) % 2) continue;
      const [p0, q0] = [(s + k) / 2, (s - k) / 2];
      for (const [a0, a1, b0, b1, tint] of regions) {
        const corner = (a, b) => [((p0 + a - q0 - b) * Math.PI) / n, (p0 + a + q0 + b) * h];
        let poly = [corner(a0, b0), corner(a1, b0), corner(a1, b1), corner(a0, b1)];
        poly = clip(clip(poly, 1, 0, 1), 1, 1, -1);
        const cuts = hips.filter(
          (t) => poly.some((p) => p[0] < t - 1e-6) && poly.some((p) => p[0] > t + 1e-6),
        );
        const parts = cuts.length
          ? [clip(poly, 0, cuts[0], 1), clip(poly, 0, cuts[0], -1)]
          : [poly];
        for (const part of parts) {
          const q = part.filter((p, i) => {
            const o = part[(i + 1) % part.length];
            return Math.hypot(p[0] - o[0], p[1] - o[1]) > 1e-6;
          });
          if (q.length < 3) continue;
          const v = q.map(([t, y]) => at(t, y));
          const m = v.reduce((sum, p) => sum.map((w, i) => w + p[i] / v.length), [0, 0, 0]);
          const toward = [
            m[0] - centre[0],
            0.2 * Math.hypot(m[0] - centre[0], m[2] - centre[2]),
            m[2] - centre[2],
          ];
          for (let i = 1; i + 1 < v.length; i++)
            face(out, 'dome', [v[0], v[i], v[i + 1]], tint, toward);
        }
      }
    }
}
/** Round lathe of (radius, height) pairs. */
function lathe(out, slot, [x, z], rows, n, tint, turn = 0) {
  const at = (i, [r, y]) => {
    const t = turn + (2 * Math.PI * i) / n;
    return [x + r * Math.cos(t), y, z + r * Math.sin(t)];
  };
  for (let k = 0; k + 1 < rows.length; k++) {
    const [a, b] = [rows[k], rows[k + 1]];
    const rise = [b[1] - a[1], a[0] - b[0]];
    const color = rows[k][2] ?? tint;
    for (let i = 0; i < n; i++) {
      const t = turn + (2 * Math.PI * (i + 0.5)) / n;
      const toward = [Math.cos(t) * rise[0], rise[1], Math.sin(t) * rise[0]];
      if (a[0] < 1e-3) face(out, slot, [at(i, a), at(i, b), at(i + 1, b)], color, toward);
      else if (b[0] < 1e-3) face(out, slot, [at(i, a), at(i + 1, a), at(i, b)], color, toward);
      else face(out, slot, [at(i, a), at(i + 1, a), at(i + 1, b), at(i, b)], color, toward);
    }
  }
}
const profile = (rows, v) => {
  const s = [0];
  for (let i = 1; i < rows.length; i++)
    s.push(s[i - 1] + Math.hypot(rows[i][0] - rows[i - 1][0], rows[i][1] - rows[i - 1][1]));
  const w = Math.min(Math.max(v, 0), 1) * s.at(-1);
  let i = 1;
  while (i < rows.length - 1 && s[i] < w) i++;
  const t = (w - s[i - 1]) / (s[i] - s[i - 1]);
  return [0, 1].map((k) => rows[i - 1][k] + (rows[i][k] - rows[i - 1][k]) * t);
};
/** Silver bulb with its spire on a green cap. */
function finial(out, detail, c, y, k, n) {
  const rows = [
    [0.55, 0],
    [0.62, 0.35],
    [0.78, 1.0],
    [0.6, 1.75],
    [0.2, 2.3],
    [0, 4.1],
  ].map(([r, h]) => [r * k, y + h * k]);
  lathe(out, 'trim', c, detail === 2 ? rows : [rows[0], rows[2], rows[5]], n, silver);
}

const HALL = [0, -25.2];
const DOME = [
  [15.5, 38],
  [14.8, 44.6],
  [14, 48.6],
  [12.6, 52.2],
  [9.8, 56.4],
  [7.3, 59.5],
  [5.5, 61],
];
/** Tiled tent roof that sweeps from the square attic over the second eave up to the round dome. */
const SWEEP = [
  [29.5, 26.3],
  [25.5, 28.5],
  [19, 33.1],
  [15.7, 35.2],
];
/** Point of a roof whose square plan turns round toward the top; t is the angle, v the way up. */
const squareToRound = (rows, [cx, cz], power) => (t, v) => {
  if (v < -0.5) return [cx, rows[0][1], cz];
  const [r, y] = profile(rows, v);
  const p = 40 * (1 - v) ** power + 2;
  const [x, w] = [Math.cos(t), Math.sin(t)];
  // the lowest row is the exact square, so that it closes with the wall under it
  const e =
    v < 1e-6
      ? 1 / Math.max(Math.abs(x), Math.abs(w))
      : (Math.abs(x) ** p + Math.abs(w) ** p) ** (-1 / p);
  return [cx + r * x * e, y, cz + r * w * e];
};
/** Directions of the four hips, where a tile is cut so that it stays flat. */
const HIPS = Array.from({ length: 16 }, (_, k) => ((2 * k - 7) * Math.PI) / 4);
/** Plain faces of such a roof for the far levels. */
function sweptRoof(out, at, n, rows, tint) {
  for (let i = 0; i < n; i++)
    for (let k = 0; k < rows; k++) {
      const t = (j) => Math.PI / 4 + (2 * Math.PI * j) / n;
      const w = (t(i) + t(i + 1)) / 2;
      bent(
        out,
        'dome',
        [
          at(t(i), k / rows),
          at(t(i + 1), k / rows),
          at(t(i + 1), (k + 1) / rows),
          at(t(i), (k + 1) / rows),
        ],
        tint(i, k),
        [Math.cos(w), 0.6, Math.sin(w)],
      );
    }
}
/** The great egg dome over its tent roof, with the row of small windows at its foot. */
function dome(out, detail) {
  const [cx, cz] = HALL;
  const at = (t, v) => {
    const [r, y] = profile(DOME, v);
    if (v < -0.5) return [cx, 45, cz];
    return [cx + r * Math.cos(t), y, cz + r * Math.sin(t)];
  };
  const slope = squareToRound(SWEEP, HALL, 3);
  if (detail === 2) tiled(out, slope, { n: 12, rows: 3, hips: HIPS, band: 0.24 });
  else if (detail) sweptRoof(out, slope, 12, 2, (i, k) => ((i + k) % 2 ? greenDeep : blue));
  else sweptRoof(out, slope, 8, 1, () => blue);
  if (!detail) {
    const rows = [
      [15.7, 35.2, greenDeep],
      [14.8, 44.6, blue],
      [12.6, 52.2, blue],
      [9.8, 56.4, blue],
      [5.6, 61, silver],
      [4.4, 61.7, greenDeep],
      [0.8, 69.1, silver],
      [0, 73.2],
    ];
    lathe(out, 'dome', HALL, rows, 14, blue);
    return;
  }
  // green foot of the dome with its windows
  const count = detail === 2 ? 24 : 9;
  lathe(
    out,
    'dome',
    HALL,
    [
      [15.7, 35.2],
      [15.5, 38.05],
    ],
    count,
    greenDeep,
  );
  if (detail === 2) {
    for (let i = 0; i < count; i++) {
      const t = (2 * Math.PI * (i + 0.5)) / count;
      const n = [Math.cos(t), Math.sin(t)];
      const q = frame(cx + n[0] * 15.45, cz + n[1] * 15.45, n);
      const [a, b] = [arch(0, 0.68, 36.75, 35.3, 3), arch(0, 0.92, 36.75, 35.2, 3)];
      plate(out, 'glass', q, 0.36, b, [], frameBlue);
      reveal(out, 'dome', q, b, [-0.3, 0.36], frameBlue, -1);
      plate(out, 'glass', q, 0.42, a, [], cave);
    }
  }
  tiled(out, at, detail === 2 ? { n: 14, rows: 8 } : { n: 8, rows: 3 });
  lathe(
    out,
    'trim',
    HALL,
    [
      [5.4, 60.9],
      [5.8, 61.05],
      [5.7, 61.5],
      [4.9, 61.6],
    ],
    detail === 2 ? 16 : 9,
    silver,
  );
  const cap = [
    [4.95, 61.55],
    [2.6, 63.9],
    [1.1, 66.5],
    [0.7, 69.1],
  ];
  const at2 = (t, v) => {
    const [r, y] = profile(cap, v);
    return v < -0.5 ? [cx, 64, cz] : [cx + r * Math.cos(t), y, cz + r * Math.sin(t)];
  };
  if (detail === 2) tiled(out, at2, { n: 4, rows: 3, band: 0.62, tints: [blue, green] });
  else lathe(out, 'dome', HALL, cap, 9, greenDeep);
  finial(out, detail, HALL, 69.1, 1, detail === 2 ? 8 : 5);
}

/** Tent roof on a square base that turns round toward its silver ring. */
const TENT = [
  [17.2, 22.4],
  [13.5, 25.7],
  [7.3, 30.5],
  [2.7, 35.2],
];
function tents(out, detail) {
  for (const m of [1, -1])
    for (const z of [-21.6, 16.5]) {
      const c = [m * 52.3, z];
      const [x0, x1] = [c[0] - 17.2, c[0] + 17.2];
      cuboid(out, 'trim', [x0, x1], [EAVE - 0.1, 22.4], [z - 17.2, z + 17.2], creamShade, 'xXzZ');
      const at = squareToRound(TENT, c, 2.2);
      if (detail === 2) tiled(out, at, { n: 8, rows: 3, hips: HIPS, band: 0.28 });
      else if (detail) sweptRoof(out, at, 8, 2, (i, k) => ((i + k) % 2 ? greenDeep : blue));
      else sweptRoof(out, at, 4, 1, () => blue);
      if (detail === 2)
        lathe(
          out,
          'trim',
          c,
          [
            [2.6, 35.1],
            [3.05, 35.3],
            [2.5, 35.5],
          ],
          8,
          silver,
        );
      const cap = [
        [2.7, 35.2],
        [1.8, 36.4],
        [1.2, 37.7],
        [0.55, 39.3],
      ];
      lathe(
        out,
        'dome',
        c,
        detail === 2 ? cap : [cap[0], cap[3]],
        detail === 2 ? 8 : detail ? 5 : 4,
        greenDeep,
      );
      if (detail) finial(out, detail, c, 39.3, 0.56, detail === 2 ? 6 : 4);
    }
}

// Plan of the walls and of the eave edge, evened from the mapped outline and four calibrated photographs.
const SIDE = 73.4;
/** The end walls run on to the corner towers. */
const CORNER = 74.4;
const WEST = -46.3;
const EAST = 43.4;
const BLOCK = { x: 28.6, z: -56.4 };
const GATE = { x0: 14.6, x1: 27.8, z: 59, top: 20.9 };
const EDGE = [
  [31.2, -59],
  [31.2, -48.8],
  [76, -48.8],
  [76, 46],
  [GATE.x0, 46],
  [GATE.x0, 52.8],
  [-GATE.x0, 52.8],
  [-GATE.x0, 46],
  [-76, 46],
  [-76, -48.8],
  [-31.2, -48.8],
  [-31.2, -59],
];
const COURT = { x: 14.6, z0: 15, z1: 44.6 };
const OPEN = { x: 12.7, z0: 16.8, z1: 42.8 };
const STAGE = { x: 31.4, z0: -56.4, z1: 6 };

function roofs(out, detail) {
  cornice(out, detail, EDGE, [SOFFIT, EAVE], 2.6);
  const deck = (x, z) => level(out, 'base', x, EAVE, z, roofGrey);
  deck([-31.2, 31.2], [-59, -48.8]);
  deck([-76, 76], [-48.8, OPEN.z0]);
  for (const m of [1, -1])
    deck(
      [m * 76, m * OPEN.x].sort((a, b) => a - b),
      [OPEN.z0, OPEN.z1],
    );
  deck([-76, 76], [OPEN.z1, 46]);
  deck([-GATE.x0, GATE.x0], [46, 52.8]);
  // round the open court the eave faces inward
  const o = OPEN;
  const hole = [
    [-o.x, o.z0],
    [-o.x, o.z1],
    [o.x, o.z1],
    [o.x, o.z0],
  ];
  cornice(out, detail, hole, [SOFFIT, EAVE], 1.9);
  // second eave over the prayer hall
  const s = STAGE;
  const ring = [
    [s.x, s.z0],
    [s.x, s.z1],
    [-s.x, s.z1],
    [-s.x, s.z0],
  ];
  cornice(out, detail, ring, [22.2, 24.6], 2.9);
  const w = 2.9;
  cuboid(out, 'wall', [-s.x + w, s.x - w], [EAVE, 22.2], [s.z0 + w, s.z1 - w], beige, 'xXzZ');
  level(out, 'base', [-s.x, s.x], 24.6, [s.z0, s.z1], roofGrey);
  // attic with its green edge under the tent roof
  const a = SWEEP[0][0];
  const attic = [HALL[0], HALL[1]].map((c) => [c - a, c + a]);
  cuboid(out, 'wall', attic[0], [24.6, 25.9], attic[1], creamShade, 'xXzZ');
  cuboid(out, 'dome', attic[0], [25.9, SWEEP[0][1]], attic[1], greenDeep, 'xXzZ');
  if (!detail) return;
  const cz = (s.z0 + s.z1) / 2;
  for (const n of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const q = n[0] ? frame(n[0] * (s.x - w), cz, n) : frame(0, cz + n[1] * (s.x - w), n);
    for (const c of [-21.8, -9.15, 0, 9.15, 21.8])
      plate(out, 'glass', q, 0.1, arch(c, 1.3, 19.7, EAVE, detail === 2 ? 5 : 2), [], cave);
    if (detail === 2)
      for (const c of [-15.1, -3.9, 3.9, 15.1])
        block(out, 'trim', q, [c - 0.5, c + 0.5], [EAVE, 22.2], [0, 0.6], white);
  }
}

/** Solid outer walls behind the eaves; openings are set in front of them or left out. */
function walls(out, detail) {
  const y = [FLOOR, SOFFIT];
  const deep = frame(0, BLOCK.z, [0, -1]);
  for (const m of [1, -1]) {
    const side = frame(m * BLOCK.x, 0, [m, 0]);
    block(
      out,
      'wall',
      side,
      [-WEST * m, -BLOCK.z * m].sort((a, b) => a - b),
      y,
      [-1, 0],
      beige,
      'f',
    );
    face(
      out,
      'wall',
      [
        [m * BLOCK.x, y[0], WEST],
        [m * CORNER, y[0], WEST],
        [m * CORNER, y[1], WEST],
        [m * BLOCK.x, y[1], WEST],
      ],
      beige,
      [0, 0, -1],
    );
  }
  panel(out, 'wall', deep, [-BLOCK.x, BLOCK.x], y, 0, stone);
  for (const m of [1, -1]) {
    const q = frame(m * SIDE, 0, [m, 0]);
    const span = (z0, z1) => [-z0 * m, -z1 * m].sort((a, b) => a - b);
    panel(out, 'wall', q, span(WEST, 11.2), y, 0, beige);
    panel(out, 'wall', q, span(38.5, EAST), y, 0, beige);
    panel(
      out,
      'wall',
      frame(0, EAST, [0, 1]),
      [m * 27, m * CORNER].sort((a, b) => a - b),
      y,
      0,
      beige,
    );
    // return between the wall and the gate tower that stands before it
    panel(out, 'wall', frame(m * GATE.x1, 0, [m, 0]), span(EAST, 44.6), y, 0, beige);
  }
  westBays(out, detail);
  // the one pier of the front wings that a photo shows, beside each front tower
  for (const x of [62.9, -62.9]) pier(out, detail, frame(0, EAST, [0, 1]), x, { plain: true });
}
/** Blind arches of the two western wings and the tall lattice windows of the middle block. */
function westBays(out, detail) {
  if (!detail) return;
  const q = frame(0, WEST, [0, -1]);
  const seg = detail === 2 ? 6 : 3;
  for (const m of [1, -1])
    for (let k = 0; k < 6; k++) {
      const a = (x) => -m * x;
      const x = 36.9 + 6.5 * k;
      pier(out, detail, q, a(x), {});
      if (k === 5) continue;
      const c = a(x + 3.25);
      if (detail === 2) {
        archivolt(out, q, c, [2.32, 2.62], 12.55, 8.7, [0, 0.4], white, seg);
        plate(out, 'glass', q, 0.05, arch(c, 2.32, 12.55, 8.7, seg), [], slate);
        plate(out, 'wall', q, 0.2, arch(c, 1.86, 12.2, 9.9, seg), [], stone);
        block(out, 'wall', q, [c - 2.32, c + 2.32], [8.6, 9.95], [0, 0.42], stoneShade, 'flrts');
        block(out, 'wall', q, [c - 2.05, c + 2.05], [FLOOR, 8.6], [0, 0.3], stone, 'flr');
        for (const y of [3.9, 5.1, 6.3, 7.5])
          panel(out, 'trim', q, [c - 2.05, c + 2.05], [y, y + 0.07], 0.34, joint);
        for (const s of [-1.45, 1.45])
          panel(out, 'trim', q, [c + s - 0.035, c + s + 0.035], [FLOOR, 8.6], 0.37, joint);
        for (const s of [1, -1])
          panel(
            out,
            'glass',
            q,
            [c + s * 2.42 - 0.3, c + s * 2.42 + 0.3],
            [FLOOR, 8.6],
            0.05,
            cave,
          );
        star(out, q, [c, 12.2], 0.62, 0.26);
      } else {
        plate(out, 'glass', q, 0.05, arch(c, 2.4, 12.55, 9.9, seg), [], slate);
        plate(out, 'wall', q, 0.12, arch(c, 1.8, 12.2, FLOOR, seg), [], stone);
      }
    }
  const w = frame(0, BLOCK.z, [0, -1]);
  for (let k = -3; k <= 4; k++) pier(out, detail, w, (k - 0.5) * 7.5, {});
  for (let k = -3; k <= 3; k++) {
    const c = k * 7.5;
    if (detail === 2) {
      for (let y = 4.4; y < 16; y += 1.95)
        for (const s of [1, -1])
          panel(out, 'trim', w, [c + s * 2.3 - 0.8, c + s * 2.3 + 0.8], [y, y + 0.07], 0.05, joint);
      tallWindow(out, w, c, [3, 15.2], 1.45);
    } else plate(out, 'glass', w, 0.06, arch(c, 1.2, 15, 3.2, 4), [], lattice);
  }
}
/** Eight-pointed line star. */
function star(out, q, [a, y], r, o) {
  for (const turn of [Math.PI / 4])
    for (let k = 0; k < 4; k += 1) {
      const p = (i) => [
        a + r * Math.cos(turn + (i * Math.PI) / 2),
        y + r * Math.sin(turn + (i * Math.PI) / 2),
      ];
      stroke(out, q, p(k), p(k + 1), 0.07, o, white);
    }
}
function stroke(out, q, a, b, w, o, tint, slot = 'trim') {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ex, ey] = [((b[0] - a[0]) / l) * w * 0.5, ((b[1] - a[1]) / l) * w * 0.5];
  face(
    out,
    slot,
    [
      [a[0] + ey, a[1] - ex],
      [b[0] + ey, b[1] - ex],
      [b[0] - ey, b[1] + ex],
      [a[0] - ey, a[1] + ex],
    ].map(([u, v]) => on(q, u, v, o)),
    tint,
    out3(q),
  );
}
/** White surround with a tall blue lattice; the lattice shows as light bars on a dark ground. */
function tallWindow(out, q, c, [foot, spring], r, disc = false) {
  const inner = r - 0.36;
  archivolt(out, q, c, [inner, r], spring, foot, [0, 0.55], white, 6);
  plate(out, 'glass', q, 0.08, arch(c, inner, spring, foot, 6), [], disc ? cave : lattice);
  const top = disc ? 13.6 : spring;
  if (disc) panel(out, 'glass', q, [c - inner, c + inner], [foot, top], 0.12, lattice);
  for (const s of [-0.5, 0, 0.5])
    stroke(out, q, [c + s * inner, foot], [c + s * inner, top], 0.1, 0.16, latticeLight);
  const n = Math.round((top - foot) / 1.7);
  for (let i = 0; i <= n; i++) {
    const y = foot + 0.07 + ((top - foot - 0.14) * i) / n;
    stroke(out, q, [c - inner, y], [c + inner, y], i % 2 ? 0.1 : 0.24, 0.2, latticeLight);
  }
}

/** Corner towers with their lattice band, flared cornice and small tiled tent roof. */
function towers(out, detail) {
  for (const mx of [1, -1])
    for (const mz of [1, -1]) {
      const [cx, cz] = [mx * 77.2, mz > 0 ? 45 : -43.9];
      const [hx, hz] = [2.9, 5.2];
      cuboid(out, 'wall', [cx - hx, cx + hx], [FOOT, 16.3], [cz - hz, cz + hz], beige, 'xXzZ');
      if (!detail) {
        const [u, w] = [hx + 1.4, hz + 1.4];
        cuboid(out, 'trim', [cx - u, cx + u], [16.3, 21.6], [cz - w, cz + w], cream, 'xXzZyY');
        for (const [a, b] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map((p, i, l) => [p, l[(i + 1) % 4]]))
          face(
            out,
            'dome',
            [
              [cx + a[0] * 3.5, 21.65, cz + a[1] * 5.8],
              [cx + b[0] * 3.5, 21.65, cz + b[1] * 5.8],
              [cx, 25.6, cz],
            ],
            blue,
            [a[0] + b[0], 1, a[1] + b[1]],
          );
        continue;
      }
      const ring = (d, y) => [
        [cx - hx - d, y, cz - hz - d],
        [cx + hx + d, y, cz - hz - d],
        [cx + hx + d, y, cz + hz + d],
        [cx - hx - d, y, cz + hz + d],
      ];
      const steps =
        detail === 2
          ? [
              [0, 16.3, white],
              [0.45, 16.3, white],
              [0.45, 16.6, teal],
              [1, 19.1, cream],
              [1.25, 19.1, cream],
              [1.25, 20.1, cream],
              [1.6, 20.35, cream],
              [1.6, 21.6],
            ]
          : [
              [0.45, 16.3, teal],
              [1, 19.1, cream],
              [1.6, 19.4, cream],
              [1.6, 21.6],
            ];
      for (let k = 0; k + 1 < steps.length; k++) {
        const [a, b] = [ring(steps[k][0], steps[k][1]), ring(steps[k + 1][0], steps[k + 1][1])];
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          const n = [
            [0, -1],
            [1, 0],
            [0, 1],
            [-1, 0],
          ][i];
          const flat = steps[k][1] === steps[k + 1][1];
          face(out, 'trim', [a[i], a[j], b[j], b[i]], steps[k][2], flat ? DOWN : [n[0], 0, n[1]]);
        }
      }
      level(
        out,
        'trim',
        [cx - hx - 1.6, cx + hx + 1.6],
        21.6,
        [cz - hz - 1.6, cz + hz + 1.6],
        creamShade,
      );
      if (detail < 2)
        level(
          out,
          'trim',
          [cx - hx - 0.45, cx + hx + 0.45],
          16.3,
          [cz - hz - 0.45, cz + hz + 0.45],
          white,
          DOWN,
        );
      // roof
      const roof = [
        [1, 21.6],
        [0.72, 22.2],
        [0.38, 23.5],
        [0.1, 25.1],
      ];
      const [rx, rz] = [hx + 0.7, hz + 0.7];
      const at = ([k, y], i) => [
        cx + [-1, 1, 1, -1][i] * rx * k,
        y,
        cz + [-1, -1, 1, 1][i] * rz * k,
      ];
      const rows = detail === 2 ? roof : [roof[0], roof[3]];
      for (let k = 0; k + 1 < rows.length; k++)
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          const n = [
            [0, -1],
            [1, 0],
            [0, 1],
            [-1, 0],
          ][i];
          const q = [at(rows[k], i), at(rows[k], j), at(rows[k + 1], j), at(rows[k + 1], i)];
          if (detail < 2) {
            face(out, 'dome', q, greenDeep, [n[0], 0.5, n[1]]);
            continue;
          }
          // three tiles across, green diagonals
          const f = (u, v) =>
            [0, 1, 2].map(
              (c) =>
                (q[0][c] * (1 - u) + q[1][c] * u) * (1 - v) + (q[3][c] * (1 - u) + q[2][c] * u) * v,
            );
          for (let c = 0; c < 3; c++) {
            const tint = (c + k) % 2 ? blue : green;
            face(
              out,
              'dome',
              [f(c / 3, 0), f((c + 1) / 3, 0), f((c + 1) / 3, 1), f(c / 3, 1)],
              tint,
              [n[0], 0.5, n[1]],
            );
          }
        }
      finial(out, detail, [cx, cz], 25.05, 0.5, detail === 2 ? 5 : 3);
      for (const [n, h, reach, seen] of [
        [[0, -1], hx, hz, true],
        [[0, 1], hx, hz, true],
        [[1, 0], hz, hx, mx > 0],
        [[-1, 0], hz, hx, mx < 0],
      ]) {
        const q = frame(cx + n[0] * reach, cz + n[1] * reach, n);
        const free = seen && (n[0] || n[1] === mz);
        if (detail === 2 && seen) {
          const count = n[0] ? 7 : 4;
          const slant = (y) => 0.5 + (0.55 * (y - 16.6)) / 2.5;
          const wide = (y) => h + slant(y) - 0.05;
          for (let i = 0; i < count; i++)
            for (const s of [1, -1]) {
              const x = (k, y) => ((2 * (i + 0.5 + s * k)) / count - 1) * wide(y);
              const line = [
                [0, 16.65],
                [0.5, 17.7],
                [0, 19.05],
              ];
              for (let k = 0; k < 2; k++) {
                const [[a, y0], [b, y1]] = [line[k], line[k + 1]];
                const p = (u, y, w) => on(q, x(u, y) + w, y, slant(y) + 0.05);
                face(
                  out,
                  'trim',
                  [p(a, y0, -0.07), p(a, y0, 0.07), p(b, y1, 0.07), p(b, y1, -0.07)],
                  white,
                  out3(q),
                );
              }
            }
        }
        if (!free) continue;
        const corners = n[0] ? [-1, 1] : [mx * q.d[0]];
        for (const s of corners)
          pier(out, detail, q, s * (h - 0.75), {
            shaft: 7.6,
            head: 8.6,
            top: 16.3,
            o: 0.35,
            back: -0.35,
            half: 0.6,
            r: 0.42,
            reach: 0,
          });
        if (detail === 2) panel(out, 'trim', q, [-0.35, 0.35], [FLOOR + 1, 15.6], 0.05, white);
      }
    }
}

/** Flared cornice of a gate tower over a rectangle. */
function crown(out, detail, [x0, x1], [z0, z1], steps) {
  const ring = ([d, y]) => [
    [x0 - d, y, z0 - d],
    [x1 + d, y, z0 - d],
    [x1 + d, y, z1 + d],
    [x0 - d, y, z1 + d],
  ];
  for (let k = 0; k + 1 < steps.length; k++) {
    const [a, b] = [ring(steps[k]), ring(steps[k + 1])];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const n = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ][i];
      const flat = steps[k][1] === steps[k + 1][1];
      face(
        out,
        'trim',
        [a[i], a[j], b[j], b[i]],
        flat ? creamShade : cream,
        flat ? DOWN : [n[0], 0, n[1]],
      );
    }
  }
  const [d, y] = steps.at(-1);
  level(out, 'base', [x0 - d, x1 + d], y, [z0 - d, z1 + d], roofGrey);
}
/** The two gate towers beside the main portal, with sign, tall lattice and stone courses. */
function gates(out, detail) {
  for (const m of [1, -1]) {
    const x = [m * GATE.x0, m * GATE.x1].sort((a, b) => a - b);
    const c = (m * (GATE.x0 + GATE.x1)) / 2;
    const front = frame(c, GATE.z, [0, 1]);
    const half = (GATE.x1 - GATE.x0) / 2;
    if (detail) {
      cuboid(out, 'wall', x, [FLOOR, 5.1], [44.6, GATE.z], tan, 'xXZ');
      cuboid(out, 'wall', x, [5.1, 14.3], [44.6, GATE.z], stone, 'xXZ');
      cuboid(out, 'wall', x, [14.3, EAVE + 0.02], [44.6, GATE.z], beige, 'xXZ');
    } else cuboid(out, 'wall', x, [FLOOR, EAVE + 0.02], [44.6, GATE.z], stone, 'xXZ');
    level(out, 'wall', x, EAVE + 0.02, [44.6, GATE.z], roofGrey);
    crown(
      out,
      detail,
      x,
      [50, GATE.z],
      detail === 2
        ? [
            [-0.4, 17.6],
            [0.7, 17.6],
            [0.7, 18.3],
            [1.7, 19.7],
            [1.7, 20],
            [1.95, 20],
            [1.95, GATE.top],
          ]
        : [
            [-0.4, 17.6],
            [0.7, 17.6],
            [0.7, 18.3],
            [1.9, 19.7],
            [1.9, GATE.top],
          ],
    );
    if (!detail) continue;
    for (const s of [1, -1]) {
      const p = frame(c + s * (half - 0.1), GATE.z + 0.75, [0, 1]);
      pier(out, detail, p, 0, {
        shaft: 13.6,
        head: 15.1,
        top: 17.6,
        half: 0.85,
        o: 0,
        back: -0.85,
        r: 0.74,
        reach: 0,
        faces: 'flrb',
      });
    }
    if (detail === 1) {
      plate(out, 'glass', front, 0.08, arch(0, 1.45, 14.9, 3.3, 4), [], lattice);
      continue;
    }
    tallWindow(out, front, 0, [3.2, 14.9], 1.78, true);
    // round sign
    const disc = (r, o, tint) => {
      const ring = [];
      for (let i = 0; i < 14; i++)
        ring.push([
          r * Math.cos((2 * Math.PI * i) / 14),
          14.85 + r * Math.sin((2 * Math.PI * i) / 14),
        ]);
      plate(out, 'trim', front, o, ring, [], tint);
      return ring;
    };
    reveal2(out, front, disc(1.14, 0.42, plinthGreen), [0.1, 0.42]);
    disc(0.98, 0.46, white);
    for (const [w, y, t] of [
      [0.5, 15.25, 'MASJID'],
      [0.72, 14.85, 'AL AKBAR'],
      [0.5, 14.45, 'SURABAYA'],
    ])
      panel(out, 'trim', front, [-w, w], [y - 0.09, y + 0.09], 0.5, t ? letters : letters);
    const sides = [front, frame(m * GATE.x0, 0, [-m, 0]), frame(m * GATE.x1, 0, [m, 0])];
    for (const [i, q] of sides.entries()) {
      const spans = i
        ? [[-50, -GATE.z].map((z) => z * q.d[1] * -1).sort((a, b) => a - b)]
        : [
            [-half, -1.8],
            [1.8, half],
          ];
      for (const [a0, a1] of spans) {
        for (let y = 6.35; y < 14; y += 1.18)
          panel(out, 'trim', q, [a0, a1], [y, y + 0.08], 0.05, joint);
        for (const y of [3.7, 4.35])
          panel(out, 'trim', q, [a0, a1], [y, y + 0.05], 0.05, stoneShade);
        block(out, 'base', q, [a0, a1], [5.0, 5.45], [0, 0.22], slate, 'fts');
        block(out, 'base', q, [a0, a1], [14.15, 14.4], [0, 0.14], slate, 'fts');
        block(out, 'base', q, [a0, a1], [FLOOR, 3.2], [0, 0.12], slate, 'ft');
      }
    }
  }
}
function reveal2(out, q, ring, [o0, o1]) {
  const c = [0, 1].map((k) => ring.reduce((s, p) => s + p[k] / ring.length, 0));
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const [da, dy] = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]];
    face(
      out,
      'trim',
      [on(q, a[0], a[1], o0), on(q, b[0], b[1], o0), on(q, b[0], b[1], o1), on(q, a[0], a[1], o1)],
      plinthGreen,
      [q.d[0] * da, dy, q.d[1] * da],
    );
  });
}

/** Bays of round-headed openings between piers, with wall over the heads. */
function heads(out, detail, q, centres, half, r, spring, foot, top, tint, thick = 0.5) {
  const seg = detail === 2 ? 6 : 4;
  for (const c of centres) {
    const hole = arch(c, r, spring, foot, seg);
    const outer = [[c - half, foot], ...hole, [c + half, foot], [c + half, top], [c - half, top]];
    plate(out, 'wall', q, 0, outer, [], tint);
    if (thick > 0.45) plate(out, 'wall', q, -thick, outer, [], tint, neg(out3(q)));
    if (detail === 2 && thick > 0.45) {
      archivolt(out, q, c, [r, r + 0.24], spring, foot, [0, 0.05], white, seg, '');
      reveal(out, 'trim', q, hole, [-thick, 0.05], white, 1);
    } else reveal(out, 'trim', q, hole, [-thick, 0], white, 1);
  }
}
/** Two-storey arcade: open ground floor, band, and round-headed openings with a parapet above. */
function arcade(out, detail, q, centres, half, { screens = false, r = 2.05 }) {
  const [a0, a1] = [centres[0] - half, centres.at(-1) + half];
  if (detail < 2) {
    // far levels: flat wall with dark openings
    panel(out, 'glass', q, [a0, a1], [FLOOR, 8.9], 0, door);
    panel(out, 'wall', q, [a0, a1], [8.9, SOFFIT], 0, beige);
    if (detail)
      for (const c of centres) plate(out, 'glass', q, 0.06, arch(c, r, 13, 10.3, 3), [], cave);
    return;
  }
  heads(out, detail, q, centres, half, r, 13, 10.3, SOFFIT, beige, 0.4);
  block(out, 'trim', q, [a0, a1], [8.9, 10.3], [-0.4, 0.12], white, 'ftb');
  for (const c of centres) {
    if (screens) {
      plate(out, 'trim', q, -0.38, arch(c, r, 13, 10.3, 6), [], cave);
      plate(out, 'trim', q, -0.3, arch(c, 1.5, 12.6, 10.3, 6), [], white);
      plate(out, 'trim', q, -0.24, arch(c, 1.3, 12.6, 10.3, 6), [], rgb('b9bdb8'));
      for (const x of [-0.65, 0, 0.65])
        stroke(out, q, [c + x, 10.3], [c + x, x ? 13.7 : 13.9], 0.12, -0.17, white);
      for (const y of [10.9, 11.6, 12.3, 13])
        stroke(out, q, [c - 1.28, y], [c + 1.28, y], 0.12, -0.13, white);
      for (const s of [1, -1])
        panel(
          out,
          'wall',
          q,
          [c + s * 1.78 - 0.28, c + s * 1.78 + 0.28],
          [10.3, 12.6],
          -0.2,
          beige,
        );
    } else {
      block(out, 'trim', q, [c - r, c + r], [10.3, 11.15], [-0.3, -0.12], white, 'ft');
      for (let i = 0; i < 4; i++)
        panel(
          out,
          'glass',
          q,
          [c + r * (0.5 * i - 0.93), c + r * (0.5 * i - 0.57)],
          [10.55, 10.95],
          -0.07,
          bandDark,
        );
    }
  }
}
const COURT_WEST = [-10.8, -5.4, 0, 5.4, 10.8];
const COURT_SIDE = [-2, -1, 0, 1, 2].map((k) => k * 5.92);
const PORTAL = [-12.2, -6.1, 0, 6.1, 12.2];
/** Open fountain court with its arcades, and the coffered main portal in front of it. */
function court(out, detail) {
  const { x, z0, z1 } = COURT;
  const mid = (z0 + z1) / 2;
  const west = frame(0, z0, [0, 1]);
  const sides = [frame(-x, mid, [1, 0]), frame(x, mid, [-1, 0])];
  // closed rear walls, ceilings and floors of both storeys
  const back = (y0, y1, d, tint) => {
    face(
      out,
      'glass',
      [
        [-x - d, y0, z0 - d],
        [x + d, y0, z0 - d],
        [x + d, y1, z0 - d],
        [-x - d, y1, z0 - d],
      ],
      tint,
      [0, 0, 1],
    );
    for (const m of [1, -1]) {
      face(
        out,
        'glass',
        [
          [m * (x + d), y0, z0 - d],
          [m * (x + d), y0, z1],
          [m * (x + d), y1, z1],
          [m * (x + d), y1, z0 - d],
        ],
        tint,
        [-m, 0, 0],
      );
      face(
        out,
        'wall',
        [
          [m * x, y0, z1],
          [m * (x + d), y0, z1],
          [m * (x + d), y1, z1],
          [m * x, y1, z1],
        ],
        beige,
        [0, 0, -1],
      );
    }
  };
  const plates = (y, d, tint, toward, slot = 'wall') => {
    level(out, slot, [-x - d, x + d], y, [z0 - d, z0], tint, toward);
    for (const m of [1, -1])
      level(
        out,
        slot,
        [m * x, m * (x + d)].sort((a, b) => a - b),
        y,
        [z0, z1],
        tint,
        toward,
      );
  };
  if (detail === 2) {
    back(FLOOR, 8.9, 5, door);
    plates(8.9, 5, creamShade, DOWN);
    back(10.3, SOFFIT, 4, cave);
    plates(10.3, 4, paving, UP);
    plates(SOFFIT, 4, creamShade, DOWN);
  }
  arcade(out, detail, west, COURT_WEST, 2.7, {});
  for (const m of [1, -1])
    panel(
      out,
      'wall',
      west,
      [m * 13.5, m * 14.6].sort((a, b) => a - b),
      [detail === 2 ? 10.3 : FLOOR, SOFFIT],
      0,
      beige,
    );
  for (const q of sides) arcade(out, detail, q, COURT_SIDE, 2.96, {});
  // portal: two rows of five open arches under a coffered ceiling
  const front = frame(0, 50.4, [0, 1]);
  const rear = frame(0, z1, [0, -1]);
  const arches = (q) =>
    heads(out, detail, q, PORTAL.slice(1, 4), 3.05, 2.42, 11.8, 9.4, SOFFIT, beige);
  for (const q of detail === 2 ? [front, rear] : detail ? [front] : []) {
    arches(q);
    for (const s of [1, -1]) {
      // the outer arches end at the gate towers
      const c = s * 12.2;
      const hole = arch(c, 2.42, 11.8, 9.4, detail === 2 ? 6 : 4);
      const [w0, w1] = [c - (s > 0 ? 3.05 : 2.42), c + (s > 0 ? 2.42 : 3.05)];
      const outer = [[w0, 9.4], ...hole, [w1, 9.4], [w1, SOFFIT], [w0, SOFFIT]].filter(
        (p, i, l) =>
          Math.hypot(p[0] - l[(i + 1) % l.length][0], p[1] - l[(i + 1) % l.length][1]) > 1e-6,
      );
      plate(out, 'wall', q, 0, outer, [], beige);
      plate(out, 'wall', q, -0.5, outer, [], beige, neg(out3(q)));
      reveal(out, 'trim', q, hole, [-0.5, detail === 2 ? 0.05 : 0], white, 1);
      if (detail === 2) archivolt(out, q, c, [2.42, 2.56], 11.8, 9.4, [0, 0.05], white, 6, '');
    }
  }
  if (!detail) block(out, 'wall', front, [-x, x], [13, SOFFIT], [-0.5, 0], beige, 'fbs');
  level(out, 'trim', [-x, x], SOFFIT, [z1, 50.4], creamShade, DOWN);
  level(out, 'trim', [-x, x], SOFFIT - 0.02, [50.4, 52.4], soffit, DOWN);
  if (!detail) return;
  for (const a of [-9.15, -3.05, 3.05, 9.15]) {
    pier(out, detail, front, a, {
      shaft: 7.75,
      head: 8.6,
      half: 0.62,
      o: -0.25,
      r: 0.58,
      reach: 1.55,
      faces: 'flrb',
    });
    if (detail === 2)
      pier(out, detail, rear, a, {
        shaft: 7.75,
        head: 8.6,
        half: 0.62,
        o: -0.25,
        r: 0.58,
        reach: 1,
        faces: 'flrb',
      });
  }
  if (detail < 2) return;
  for (const a of [-13.5, -8.1, -2.7, 2.7, 8.1, 13.5])
    pier(out, detail, west, a, { o: 0, half: 0.5, r: 0.44, back: -0.4, reach: 0, plain: true });
  for (const q of sides)
    for (let k = -2; k <= 2; k++)
      pier(out, detail, q, (k - 0.5 * Math.sign(q.d[1])) * 5.92 + 0, {
        o: 0,
        half: 0.5,
        r: 0.44,
        back: -0.4,
        reach: 0,
        plain: true,
      });
  for (const c of [-9.15, -3.05, 3.05, 9.15])
    cuboid(out, 'trim', [c - 0.3, c + 0.3], [SOFFIT - 0.6, SOFFIT], [z1 + 0.6, 49.8], white, 'xXy');
  for (const z of [46.5, 48.3])
    cuboid(out, 'trim', [-x, x], [SOFFIT - 0.45, SOFFIT], [z - 0.2, z + 0.2], white, 'zZy');
  // clock in the middle arch, name on the band, fountain
  const ring = (r, n, y) =>
    Array.from({ length: n }, (_, i) => [
      r * Math.cos((2 * Math.PI * i) / n),
      y + r * Math.sin((2 * Math.PI * i) / n),
    ]);
  plate(out, 'glass', west, -0.05, arch(0, 2.05, 13, 10.3, 8), [], rgb('23493f'));
  plate(out, 'trim', west, 0.03, ring(1.55, 16, 12.9), [], gold);
  plate(out, 'trim', west, 0.07, ring(1.12, 12, 12.9), [], letters);
  for (const [u, v] of [
    [0.5, 0.35],
    [-0.35, -0.75],
  ])
    stroke(out, west, [0, 12.9], [u, 12.9 + v], 0.1, 0.12, gold);
  const c = [0, 30];
  const points = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? 4.3 : 5.7;
    points.push([c[0] + r * Math.cos((i * Math.PI) / 8), c[1] + r * Math.sin((i * Math.PI) / 8)]);
  }
  points.forEach((a, i) => {
    const b = points[(i + 1) % 16];
    const m = [(a[0] + b[0]) / 2 - c[0], 0, (a[1] + b[1]) / 2 - c[1]];
    const low = (p) => [c[0] + (p[0] - c[0]) * 0.88, 3.4, c[1] + (p[1] - c[1]) * 0.88];
    face(
      out,
      'base',
      [
        [a[0], FLOOR, a[1]],
        [b[0], FLOOR, b[1]],
        [b[0], 3.4, b[1]],
        [a[0], 3.4, a[1]],
      ],
      rgb('46515c'),
      m,
    );
    face(out, 'base', [[a[0], 3.4, a[1]], [b[0], 3.4, b[1]], low(b), low(a)], rgb('5a6672'), UP);
    face(
      out,
      'glass',
      [
        [...low(a).slice(0, 1), 3.35, low(a)[2]],
        [low(b)[0], 3.35, low(b)[2]],
        [c[0], 3.35, c[1]],
      ],
      water,
      UP,
    );
  });
}

const FLANK = { z0: -4.4, z1: 11.2, x: 79.6 };
/** Side entrances: five bays between a gate tower and the corner, with stairs down to the ground. */
function flanks(out, detail) {
  for (const m of [1, -1]) {
    const q = frame(m * SIDE, 24.85, [m, 0]);
    const w = 5.46;
    const centres = [-2, -1, 0, 1, 2].map((k) => k * w);
    arcade(out, detail, q, centres, w / 2, { screens: true, r: 2.05 });
    // recess of the ground floor with its doors
    const e = 2.5 * w;
    if (detail === 2) {
      panel(out, 'glass', q, [-e, e], [FLOOR, 8.9], -5, door);
      face(
        out,
        'wall',
        [on(q, -e, 8.9, -5), on(q, e, 8.9, -5), on(q, e, 8.9, 0), on(q, -e, 8.9, 0)],
        creamShade,
        DOWN,
      );
      for (const s of [1, -1])
        face(
          out,
          'wall',
          [
            on(q, s * e, FLOOR, -5),
            on(q, s * e, FLOOR, 0),
            on(q, s * e, 8.9, 0),
            on(q, s * e, 8.9, -5),
          ],
          beige,
          [0, 0, -s * q.d[1]],
        );
    }
    if (detail) for (let k = -2; k <= 3; k++) pier(out, detail, q, (k - 0.5) * w, {});
    if (detail === 2)
      for (const c of centres) {
        plate(out, 'glass', q, -4.9, arch(c, 1.3, 5.4, FLOOR, 5), [], slate);
        plate(out, 'trim', q, -4.95, arch(c, 1.5, 5.4, FLOOR, 6), [], gold);
        for (const s of [0.65, -0.65])
          panel(out, 'trim', q, [c + s - 0.22, c + s + 0.22], [3.6, 5.9], -4.85, gold);
      }
    // gate tower beside the entrance
    const x = [m * 70, m * FLANK.x].sort((a, b) => a - b);
    const z = [FLANK.z0 + 1.7, FLANK.z1 - 1.7];
    cuboid(out, 'wall', x, [4.7, 18.2], z, beige, `${m > 0 ? 'X' : 'x'}zZ`);
    cuboid(out, 'base', x, [FOOT, 4.7], z, rgb('565b60'), `${m > 0 ? 'X' : 'x'}zZ`);
    crown(
      out,
      detail,
      x,
      z,
      detail === 2
        ? [
            [0, 18.2],
            [0.9, 18.2],
            [0.9, 19.2],
            [1.25, 19.2],
            [1.7, 19.5],
            [1.7, GATE.top],
          ]
        : [
            [0, 18.2],
            [0.9, 18.2],
            [1.7, 19.4],
            [1.7, GATE.top],
          ],
    );
    if (!detail) continue;
    const front = frame(m * FLANK.x, (z[0] + z[1]) / 2, [m, 0]);
    if (detail === 2) {
      tallWindow(out, front, 0, [3.2, 14.4], 1.9);
      const half = (z[1] - z[0]) / 2;
      const spans = [
        [front, [-half, -1.92]],
        [front, [1.92, half]],
        [frame(0, z[1], [0, 1]), [m * SIDE, m * FLANK.x].sort((a, b) => a - b)],
        [frame(0, z[0], [0, -1]), [-m * SIDE, -m * FLANK.x].sort((a, b) => a - b)],
      ];
      for (const [p, span] of spans)
        for (let y = 6; y < 15.2; y += 1.12)
          panel(out, 'wall', p, span, [y, y + 0.16], 0.05, bandDark);
    } else plate(out, 'glass', front, 0.08, arch(0, 1.5, 14.4, 3.2, 4), [], lattice);
  }
}

/** Paved platform with parapets, plinth band, terrace and stairs. */
function platform(out, detail) {
  const x = 81.4;
  const [z0, z1] = [-51.6, 52.8];
  const t = 28.6;
  const top = (a, b) => level(out, 'base', a, FLOOR, b, paving);
  top([-31.8, 31.8], [-59.6, z0]);
  top([-x, x], [z0, z1]);
  top([-t, t], [z1, 77]);
  const line = [
    [31.8, -59.6],
    [31.8, z0],
    [x, z0],
    [x, z1],
    [t, z1],
    [t, 77],
    [-t, 77],
    [-t, z1],
    [-x, z1],
    [-x, z0],
    [-31.8, z0],
    [-31.8, -59.6],
  ];
  line.forEach((a, i) => {
    const b = line[(i + 1) % line.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const n = [d[1], -d[0]];
    face(
      out,
      'base',
      [
        [a[0], FOOT, a[1]],
        [b[0], FOOT, b[1]],
        [b[0], FLOOR, b[1]],
        [a[0], FLOOR, a[1]],
      ],
      slate,
      [n[0], 0, n[1]],
    );
    if (!detail || i === 5 || i > 9 || i === 0) return;
    // the parapet leaves the side stairs free
    const q = { p: a, n, d };
    const stair = [12.6, 37];
    const spans =
      i === 2
        ? [
            [0, stair[0] - z0],
            [stair[1] - z0, l],
          ]
        : i === 8
          ? [
              [0, z1 - stair[1]],
              [z1 - stair[0], l],
            ]
          : [[0, l]];
    for (const [s0, s1] of spans) {
      block(
        out,
        'base',
        q,
        [s0, s1],
        [FLOOR, FLOOR + 0.95],
        [-0.35, 0],
        slate,
        detail === 2 ? 'fbtlr' : 'fbt',
      );
      if (detail < 2) continue;
      panel(out, 'base', q, [s0, s1], [FLOOR + 0.1, FLOOR + 0.75], 0.04, plinthGreen);
      for (const y of [FLOOR + 0.08, FLOOR + 0.72])
        panel(out, 'trim', q, [s0, s1], [y, y + 0.06], 0.08, white);
      const count = Math.floor((s1 - s0) / 7.5);
      for (let k = 0; k < count; k++) {
        const c = s0 + ((s1 - s0) * (k + 0.5)) / count;
        const at = (u, v) => on(q, c + u * 0.36, FLOOR + 0.42 + v * 0.27, 0.11);
        face(out, 'trim', [at(-1, 0), at(0, -1), at(1, 0), at(0, 1)], white, out3(q));
      }
    }
  });
  if (!detail) return;
  // stairs: main terrace and both side entrances
  const flight = (q, a, tread, steps) => {
    const rise = (FLOOR - 0) / steps;
    for (let k = 0; k < steps; k++) {
      const y = FLOOR - rise * (k + 1);
      if (k) block(out, 'base', q, a, [y, y + rise], [0, tread * k], step, 'f');
      if (k < steps - 1)
        face(
          out,
          'base',
          [
            on(q, a[0], y, tread * k),
            on(q, a[1], y, tread * k),
            on(q, a[1], y, tread * (k + 1)),
            on(q, a[0], y, tread * (k + 1)),
          ],
          step,
          UP,
        );
    }
    for (const [i, s] of [-1, 1].entries()) {
      const pts = [[0, FLOOR - rise]];
      for (let k = 1; k < steps; k++)
        pts.push([tread * k, FLOOR - rise * k], [tread * k, FLOOR - rise * (k + 1)]);
      for (let k = 1; k < steps; k++) {
        const y = FLOOR - rise * k;
        face(
          out,
          'base',
          [
            on(q, a[i], FOOT, tread * (k - 1)),
            on(q, a[i], FOOT, tread * k),
            on(q, a[i], y, tread * k),
            on(q, a[i], y, tread * (k - 1)),
          ],
          slate,
          along(q).map((v) => v * s),
        );
      }
    }
    block(out, 'base', q, a, [FOOT, 0], [0, tread * (steps - 1)], slate, 'f');
  };
  const n = detail === 2 ? 9 : 4;
  flight(frame(0, 77, [0, 1]), [-t, t], 5.6 / n, n);
  for (const m of [1, -1]) flight(frame(m * x, 24.8, [m, 0]), [-12.2, 12.2], 4.3 / n, n);
}

const TOWER = [105.8, -81.4];
/** The octagon of the minaret stands turned against the axes of the mosque: 20 degrees from its corner on +X. */
const TOWER_TURN = (20 * Math.PI) / 180;
/** Writes into the same mesh, turned about a vertical axis from +X toward +Z. */
function turned(out, [cx, cz], angle) {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const spin = ([x, y, z]) => [x * c - z * s, y, x * s + z * c];
  const place = ([x, y, z]) => {
    const [u, v, w] = spin([x - cx, y, z - cz]);
    return [cx + u, v, cz + w];
  };
  const put =
    (name) =>
    (slot, region, points, normal, ...rest) =>
      out[name](slot, region, points.map(place), spin(normal), ...rest);
  return { addQuad: put('addQuad'), addTriangle: put('addTriangle') };
}
/** Covered walk from the corner tower to the minaret, on round columns. */
function walk(out, detail) {
  const s = Math.SQRT1_2;
  // the axis runs through the middle of the minaret; the canopy ends in its piers
  const far = 44;
  const q = { p: [TOWER[0] - far * s, TOWER[1] + far * s], n: [s, s], d: [s, -s] };
  const length = far - 4.6;
  const [w0, w1] = [-4.15, 4.15];
  const y = [7.75, 8.9];
  block(out, 'trim', q, [0, length], y, [w0, w1], cream, 'fblrt');
  block(out, 'trim', q, [0, length], [y[0], y[0] + 0.0001], [w0, w1], soffit, 's');
  if (!detail) return;
  const count = detail === 2 ? 7 : 4;
  for (let k = 0; k < count; k++)
    for (const o of [-3.35, 3.35]) {
      const a = 2.5 + (34.1 * k) / (count - 1);
      const p = on(q, a, 0, o);
      if (p[2] > -51.9 && Math.abs(p[0]) < 82) continue;
      column(out, detail, p[0], p[2], [-0.6, 6.85, y[0]], 0.42, 0.62, true);
    }
}
/** Minaret: star-shaped base, octagonal platform, ribbed shaft, two lattice galleries, tiled cone and crescent. */
function minaret(out, detail) {
  const [cx, cz] = TOWER;
  const polar = (t, r, y) => [cx + r * Math.cos(t), y, cz + r * Math.sin(t)];
  if (!detail) {
    const rows = [
      [7.3, FOOT, white],
      [6.4, 17.3, white],
      [8.4, 17.35, teal],
      [8.4, 19.6, paving],
      [3.3, 19.65, shaftTint],
      [3.15, 65.8, teal],
      [5.1, 69.4, yellow],
      [5.1, 72.3, shaftTint],
      [1.9, 72.4, shaftTint],
      [1.8, 78.5, teal],
      [2.75, 81, yellow],
      [1.95, 82.2, greenDeep],
      [0.28, 91.7, silver],
      [0, 99],
    ];
    lathe(out, 'trim', TOWER, rows, 6, white);
    return;
  }
  const turn = Math.PI / 8;
  const eighth = Math.PI / 4;
  const TOP = 17.3;
  // base: eight leaning piers with yellow recesses between them
  const lean = (r, y) => r + (0.75 * (TOP - y)) / TOP;
  for (let k = 0; k < 8; k++) {
    const t = turn + k * eighth;
    const tip = (y) => polar(t, lean(6.55, y), y);
    const edge = (m, y) => polar(t + m * 0.235, lean(5.95, y), y);
    const inner = (m, y) => polar(t + m * 0.25, 4.9, y);
    const next = (y) => polar(t + eighth - 0.25, 4.9, y);
    for (const m of [1, -1]) {
      const toward = [Math.cos(t + m * 0.5), 0, Math.sin(t + m * 0.5)];
      face(out, 'wall', [tip(FOOT), edge(m, FOOT), edge(m, TOP), tip(TOP)], white, toward);
      const w = t + m * (Math.PI / 2);
      bent(out, 'wall', [edge(m, FOOT), inner(m, FOOT), inner(m, TOP), edge(m, TOP)], white, [
        Math.cos(w),
        0,
        Math.sin(w),
      ]);
      if (detail === 2) {
        const f = (u, y) => {
          const [a, b] = [tip(y), edge(m, y)];
          return [
            a[0] + (b[0] - a[0]) * u + toward[0] * 0.06,
            y,
            a[2] + (b[2] - a[2]) * u + toward[2] * 0.06,
          ];
        };
        face(out, 'wall', [f(0.08, 0.3), f(0.92, 0.3), f(0.92, 6), f(0.08, 6)], carved, toward);
      }
    }
    const mid = t + eighth / 2;
    const n = [Math.cos(mid), 0, Math.sin(mid)];
    face(out, 'trim', [inner(1, FOOT), next(FOOT), next(TOP), inner(1, TOP)], yellow, n);
    if (detail === 2) {
      const q = frame(
        cx + n[0] * 4.9 * Math.cos(eighth / 2 - 0.25),
        cz + n[2] * 4.9 * Math.cos(eighth / 2 - 0.25),
        [n[0], n[2]],
      );
      for (const [y0, y1, tint] of [
        [0.2, 4.6, cave],
        [7.2, 9.6, lattice],
        [10.6, 15.6, lattice],
      ])
        panel(out, 'glass', q, [-0.52, 0.52], [y0, y1], 0.05, tint);
    }
  }
  // platform
  const ring = (r, y) => Array.from({ length: 8 }, (_, k) => polar(k * eighth, r, y));
  const strips = (a, b, tint, slot, toward) => {
    for (let k = 0; k < a.length; k++) {
      const j = (k + 1) % a.length;
      const t = ((k + 0.5) * 2 * Math.PI) / a.length;
      face(out, slot, [a[k], a[j], b[j], b[k]], tint, toward ?? [Math.cos(t), 0, Math.sin(t)]);
    }
  };
  strips(ring(4.4, TOP), ring(8.3, TOP), white, 'wall', DOWN);
  strips(ring(8.3, TOP), ring(8.3, 17.7), white, 'wall');
  strips(ring(8.42, 17.7), ring(8.42, 18.35), yellow, 'trim');
  strips(ring(8.3, 17.7), ring(8.42, 17.7), yellow, 'trim', DOWN);
  strips(ring(8.42, 18.35), ring(8.42, 19.6), tealDark, 'trim');
  strips(ring(8.42, 19.6), ring(8.2, 19.6), yellow, 'trim', UP);
  const inside = ring(8.2, 19.6);
  const deck = ring(8.2, 18.4);
  for (let k = 0; k < 8; k++) {
    const j = (k + 1) % 8;
    const t = (k + 0.5) * eighth;
    face(out, 'trim', [inside[k], inside[j], deck[j], deck[k]], tealDark, [
      -Math.cos(t),
      0,
      -Math.sin(t),
    ]);
    face(out, 'base', [deck[k], deck[j], [cx, 18.4, cz]], paving, UP);
    if (detail < 2) continue;
    const r = 8.42 * Math.cos(eighth / 2);
    const q = frame(cx + r * Math.cos(t), cz + r * Math.sin(t), [Math.cos(t), Math.sin(t)]);
    for (let i = -2; i <= 2; i++)
      panel(out, 'trim', q, [i * 1.2 - 0.2, i * 1.2 + 0.2], [18.55, 19.45], 0.05, white);
  }
  // shaft
  const [y0, y1] = [18.4, 66.1];
  const [r0, r1] = [3.3, 3.15];
  const radius = (y) => r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  const count = detail === 2 ? 16 : 8;
  const each = (2 * Math.PI) / count;
  for (let i = 0; i < count; i++) {
    const t = i * each;
    const mid = t + each / 2;
    const n = [Math.cos(mid), 0, Math.sin(mid)];
    const q = (y) => [polar(t, radius(y), y), polar(t + each, radius(y), y)];
    const put = (u, y, o = 0) => {
      const [a, b] = q(y);
      return [a[0] + (b[0] - a[0]) * u + n[0] * o, y, a[2] + (b[2] - a[2]) * u + n[2] * o];
    };
    if (detail < 2) {
      face(out, 'wall', [put(0, y0), put(1, y0), put(1, 27), put(0, 27)], teal, n);
      face(out, 'wall', [put(0, 27), put(1, 27), put(1, y1), put(0, y1)], shaftTint, n);
      continue;
    }
    face(out, 'wall', [put(0, y0), put(1, y0), put(1, y1), put(0, y1)], shaftTint, n);
    // yellow rib on the edge
    const rib = (m, y) => polar(t + m * 0.06, radius(y) + 0.17, y);
    const root = (m, y) => polar(t + m * 0.075, radius(y) - 0.04, y);
    face(out, 'trim', [rib(-1, y0), rib(1, y0), rib(1, y1), rib(-1, y1)], yellow, [
      Math.cos(t),
      0,
      Math.sin(t),
    ]);
    for (const m of [1, -1]) {
      const w = t + m * (Math.PI / 2);
      bent(out, 'trim', [root(m, y0), rib(m, y0), rib(m, y1), root(m, y1)], yellow, [
        Math.cos(w),
        0,
        Math.sin(w),
      ]);
    }
    // pointed blue panels and chevrons at foot and head
    const [u0, u1] = [0.2, 0.8];
    for (const [a, d] of [
      [y0, 1],
      [y1, -1],
    ]) {
      const h = d > 0 ? [0, 4.9, 5.5] : [0, 1.6, 1.1];
      const tip = d > 0 ? 0.6 : 0.5;
      const pts = [
        put(u0, a, 0.05),
        put(u1, a, 0.05),
        put(u1, a + d * h[1], 0.05),
        put(0.5, a + d * (h[1] + tip), 0.05),
        put(u0, a + d * h[1], 0.05),
      ];
      for (let k = 1; k < 4; k++) face(out, 'trim', [pts[0], pts[k], pts[k + 1]], teal, n);
      for (const s of d > 0 ? [5.35, 6.15] : [2.1]) {
        const w = 0.42;
        for (const [ua, ub, ya, yb] of [
          [u0, 0.5, s, s + tip],
          [0.5, u1, s + tip, s],
        ])
          face(
            out,
            'trim',
            [
              put(ua, a + d * ya, 0.05),
              put(ub, a + d * yb, 0.05),
              put(ub, a + d * (yb + w), 0.05),
              put(ua, a + d * (ya + w), 0.05),
            ],
            teal,
            n,
          );
      }
    }
  }
  // galleries
  const gallery = (rows, band, n, lines) => {
    lathe(out, 'trim', TOWER, band, n, yellow);
    lathe(out, 'trim', TOWER, rows, n, teal);
    if (!lines) return;
    for (let i = 0; i < n; i++)
      for (const m of [1, -1])
        for (let k = 0; k + 1 < rows.length; k++) {
          const [a, b] = [rows[k], rows[k + 1]];
          const u = (j) =>
            ((i + 0.5 + m * 0.5 * Math.sin((Math.PI * j) / (rows.length - 1))) * 2 * Math.PI) / n;
          const p = (j, r, y, w) => polar(u(j) + w / r, r * 1.02 + 0.05, y);
          const mid = (u(k) + u(k + 1)) / 2;
          bent(
            out,
            'trim',
            [
              p(k, a[0], a[1], -0.07),
              p(k, a[0], a[1], 0.07),
              p(k + 1, b[0], b[1], 0.07),
              p(k + 1, b[0], b[1], -0.07),
            ],
            white,
            [Math.cos(mid), -0.4, Math.sin(mid)],
          );
        }
  };
  if (detail === 2) {
    gallery(
      [
        [3.45, 66.3],
        [4.55, 67.7],
        [5.1, 69.4],
      ],
      [
        [3.1, 65.5],
        [3.5, 65.6],
        [3.5, 66.35],
      ],
      16,
      true,
    );
    lathe(
      out,
      'trim',
      TOWER,
      [
        [5.1, 69.4],
        [5.25, 69.4, yellow],
        [5.25, 70.6, yellow],
        [5.05, 70.6, night],
        [5.05, 72.3, paving],
        [1.9, 72.3],
      ],
      16,
      yellow,
    );
    lathe(
      out,
      'wall',
      TOWER,
      [
        [1.9, 72.3],
        [1.8, 78.5],
      ],
      16,
      shaftTint,
    );
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4;
      const p = (m, y) => polar(t + m * 0.09, 2.02, y);
      face(out, 'trim', [p(-1, 72.3), p(1, 72.3), p(1, 78.5), p(-1, 78.5)], yellow, [
        Math.cos(t),
        0,
        Math.sin(t),
      ]);
    }
    gallery(
      [
        [2.05, 78.7],
        [2.5, 79.6],
        [2.72, 80.8],
      ],
      [
        [1.75, 78.2],
        [2.1, 78.25],
        [2.1, 78.75],
      ],
      12,
      true,
    );
    lathe(
      out,
      'trim',
      TOWER,
      [
        [2.72, 80.8],
        [2.8, 80.8],
        [2.8, 82.1],
        [2.45, 82.1],
        [1.95, 82.15],
      ],
      12,
      yellow,
    );
    const at = (t, v) => (v < -0.5 ? [cx, 86, cz] : polar(t, 1.98 - 1.7 * v, 82.1 + 9.6 * v));
    tiled(out, at, { n: 4, rows: 4, band: 0.5 });
    lathe(
      out,
      'trim',
      TOWER,
      [
        [0.28, 91.7],
        [0.45, 92.1],
        [0.16, 92.6],
        [0.34, 93],
        [0.13, 93.45],
        [0.26, 93.8],
        [0.1, 94.2],
        [0.1, 95.3],
      ],
      5,
      silver,
    );
  } else {
    lathe(
      out,
      'trim',
      TOWER,
      [
        [3.15, 65.8, teal],
        [5.1, 69.4, yellow],
        [5.1, 70.6, night],
        [5.05, 72.3, night],
        [1.9, 72.35, shaftTint],
        [1.8, 78.5, teal],
        [2.75, 80.8, yellow],
        [2.75, 82.1, yellow],
        [1.95, 82.15],
      ],
      8,
      teal,
    );
    lathe(
      out,
      'dome',
      TOWER,
      [
        [1.95, 82.15, greenDeep],
        [0.28, 91.7, silver],
        [0, 95.3],
      ],
      8,
      greenDeep,
    );
  }
  // crescent, open to the top, with its star on a pin
  const c = 96.75;
  const face45 = Math.PI / 4 - TOWER_TURN;
  const q = frame(cx, cz, [Math.cos(face45), Math.sin(face45)]);
  const n = detail === 2 ? 8 : 4;
  const p = (i, far) => {
    const t = -Math.PI * 0.5 + (i / n - 0.5) * Math.PI * 1.66;
    const w = far ? 1.45 : 1.45 - 0.42 * Math.cos((i / n - 0.5) * Math.PI);
    return [w * Math.cos(t), c + w * Math.sin(t)];
  };
  for (let i = 0; i < n; i++) {
    const quadPoints = [p(i, true), p(i + 1, true), p(i + 1, false), p(i, false)];
    const pts = quadPoints.filter(
      (a, k) =>
        Math.hypot(a[0] - quadPoints[(k + 1) % 4][0], a[1] - quadPoints[(k + 1) % 4][1]) > 1e-3,
    );
    for (const o of [0.06, -0.06])
      face(
        out,
        'trim',
        pts.map(([a, y]) => on(q, a, y, o)),
        silver,
        out3(q).map((v) => v * Math.sign(o)),
      );
    face(
      out,
      'trim',
      [
        on(q, ...p(i, true), -0.06),
        on(q, ...p(i + 1, true), -0.06),
        on(q, ...p(i + 1, true), 0.06),
        on(q, ...p(i, true), 0.06),
      ],
      silver,
      [q.d[0] * p(i + 0.5, true)[0], p(i + 0.5, true)[1] - c, q.d[1] * p(i + 0.5, true)[0]],
    );
  }
  for (const w of [q.d, q.n]) {
    const e = 0.09;
    both(
      out,
      'trim',
      [
        [cx - w[0] * e, 95.3, cz - w[1] * e],
        [cx + w[0] * e, 95.3, cz + w[1] * e],
        [cx, 99, cz],
      ],
      silver,
      [w[1], 0, -w[0]],
    );
  }
}

/** Glass vestibule, round-headed gable and flat canopy at the middle of the western front. */
function porch(out, detail) {
  const [near, far] = [-60.4, -73.4];
  cuboid(out, 'glass', [-8, 8], [FOOT, 5.2], [near, BLOCK.z], night, 'xXz');
  cuboid(out, 'trim', [-8.4, 8.4], [5.2, 6.4], [near - 0.4, BLOCK.z], white, 'xXzYy');
  if (!detail) return;
  const q = frame(0, near - 0.5, [0, -1]);
  const seg = detail === 2 ? 10 : 6;
  const shape = arch(0, 3.7, 6.4, 5.2, seg);
  plate(out, 'trim', q, 0.7, shape, [], white);
  plate(out, 'trim', q, 0, shape, [], white, neg(out3(q)));
  for (let i = 0; i + 1 < shape.length; i++) {
    const pair = [shape[i], shape[i + 1]];
    const m = [(pair[0][0] + pair[1][0]) / 2, (pair[0][1] + pair[1][1]) / 2 - 5.4];
    face(
      out,
      'trim',
      [on(q, ...pair[0], 0), on(q, ...pair[1], 0), on(q, ...pair[1], 0.7), on(q, ...pair[0], 0.7)],
      i % 2 ? white : slate,
      [q.d[0] * m[0], m[1], q.d[1] * m[0]],
    );
  }
  if (detail === 2) plate(out, 'wall', q, 0.74, arch(0, 2.6, 6.4, 5.9, 8), [], beige);
  // flat canopy over the drive
  cuboid(out, 'trim', [-7, 7], [4.7, 5.2], [far, near - 0.4], slate, 'xXzZyY');
  for (const x of [-6.4, 6.4])
    for (const z of [far + 0.5, near - 0.8])
      cuboid(out, 'trim', [x - 0.25, x + 0.25], [-0.6, 4.7], [z - 0.25, z + 0.25], slate, 'xXzZ');
}

const GLYPHS = {
  A: [0, 0, 0.5, 1, 0.5, 1, 1, 0, 0.2, 0.36, 0.8, 0.36],
  B: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0.5, 1, 0.5, 0, 1, 1, 1],
  D: [0, 0, 0, 1, 0, 1, 1, 0.75, 1, 0.75, 1, 0.25, 1, 0.25, 0, 0],
  I: [0.5, 0, 0.5, 1],
  J: [0.4, 1, 1, 1, 0.8, 1, 0.8, 0, 0.8, 0, 0, 0, 0, 0, 0, 0.3],
  K: [0, 0, 0, 1, 0, 0.5, 1, 1, 0, 0.5, 1, 0],
  L: [0, 1, 0, 0, 0, 0, 1, 0],
  M: [0, 0, 0, 1, 0, 1, 0.5, 0.4, 0.5, 0.4, 1, 1, 1, 1, 1, 0],
  N: [0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1],
  O: [0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1],
  R: [0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0.5, 1, 0.5, 0, 0.5, 0.4, 0.5, 1, 0],
  S: [1, 1, 0, 1, 0, 1, 0, 0.5, 0, 0.5, 1, 0.5, 1, 0.5, 1, 0, 1, 0, 0, 0],
  U: [0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1],
  Y: [0, 1, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0],
  '-': [0.1, 0.5, 0.9, 0.5],
};
/** Flat strokes of a line of text on a plane given by its middle, reading direction and normal. */
function word(out, text, middle, right, normal, [cell, height], tint, weight) {
  [...text].forEach((letter, i) => {
    const g = GLYPHS[letter] ?? [];
    for (let k = 0; k < g.length; k += 4) {
      const place = (x, y) => [(i - text.length / 2 + 0.14 + 0.72 * x) * cell, (y - 0.5) * height];
      const [a, b] = [place(g[k], g[k + 1]), place(g[k + 2], g[k + 3])];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [ex, ey] = [((b[0] - a[0]) / l) * weight * 0.5, ((b[1] - a[1]) / l) * weight * 0.5];
      const at = (x, y) => [middle[0] + right[0] * x, middle[1] + y, middle[2] + right[2] * x];
      face(
        out,
        'trim',
        [
          at(a[0] - ex + ey, a[1] - ey - ex),
          at(b[0] + ex + ey, b[1] + ey - ex),
          at(b[0] + ex - ey, b[1] + ey + ex),
          at(a[0] - ex - ey, a[1] - ey + ex),
        ],
        tint,
        normal,
      );
    }
  });
}
function sign(out, detail) {
  if (detail < 2) return;
  word(
    out,
    'MASJID NASIONAL AL-AKBAR SURABAYA',
    [0.2, 18.15, 52.86],
    [1, 0, 0],
    [0, 0, 1],
    [0.79, 1.0],
    letters,
    0.24,
  );
}
function build(out, detail) {
  dome(out, detail);
  tents(out, detail);
  roofs(out, detail);
  walls(out, detail);
  towers(out, detail);
  gates(out, detail);
  court(out, detail);
  flanks(out, detail);
  platform(out, detail);
  walk(out, detail);
  minaret(turned(out, TOWER, TOWER_TURN), detail);
  porch(out, detail);
  sign(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
