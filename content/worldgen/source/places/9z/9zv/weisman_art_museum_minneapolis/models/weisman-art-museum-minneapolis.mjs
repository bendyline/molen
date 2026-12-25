import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.34 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  gravel: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18 },
};
const tier = (detail, coarse, middle, fine) =>
  detail === 0 ? coarse : detail === 1 ? middle : fine;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Horizontal polygon with holes; `y` may be a function of (x, z) for one sloping plane. */
function cap(out, slot, ring, y, paint, { holes = [], down = false } = {}) {
  const points = [ring, ...holes].flat();
  const starts = [];
  let count = ring.length;
  for (const hole of holes) {
    starts.push(count);
    count += hole.length;
  }
  const at = ([x, z]) => [x, typeof y === 'function' ? y(x, z) : y, z];
  const ids = earcut(points.flat(), starts);
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = [points[ids[i]], points[ids[i + 1]], points[ids[i + 2]]];
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    if (up !== down) tri(out, slot, at(a), at(b), at(c), paint);
    else tri(out, slot, at(a), at(c), at(b), paint);
  }
}

/** Walls of a footprint ring with its roof; `skip` lists wall numbers hidden by a neighbor. */
function prism(out, slot, ring, y0, y1, paint, options = {}) {
  const { roof = slot, roofPaint = paint, top = true, bottom = false, skip = [] } = options;
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    if (skip.includes(i)) return;
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], paint);
  });
  if (top) cap(out, roof, r, y1, roofPaint);
  if (bottom) cap(out, slot, r, y0, paint, { down: true });
}
const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];
const block = (out, slot, [x0, z0, x1, z1], y0, y1, paint, options) =>
  prism(out, slot, rect(x0, z0, x1, z1), y0, y1, paint, options);

/** `n` equal openings centered in the bays between u0 and u1. */
const bays = (n, u0, u1, item) =>
  Array.from({ length: n }, (_, i) => ({ ...item, u: u0 + ((i + 0.5) * (u1 - u0)) / n }));

/**
 * A wall from a to b with openings { u, w, y, h }: center along the wall, width, sill, height.
 * Near levels cut and recess them, the district level lays a pane on the wall, and the far level
 * joins the panes of a row into one band of the mean color. `join` names the side on which an
 * opening runs on into the next one.
 */
function wall(out, detail, slot, a, b, y0, y1, paint, openings = [], options = {}) {
  const F = wallFace(a, b);
  const { recess = 0.28, pane = 'glass', tint = glass, bar = frame } = options;
  const face = (s, u0, u1, v0, v1, d, color) =>
    quad4(out, s, F.P(u0, v0, d), F.P(u1, v0, d), F.P(u1, v1, d), F.P(u0, v1, d), color);
  if (detail < 2 || !openings.length) {
    face(slot, 0, F.length, y0, y1, 0, paint);
    if (detail === 1)
      for (const o of openings)
        face(o.pane ?? pane, o.u - o.w / 2, o.u + o.w / 2, o.y, o.y + o.h, 0.06, o.tint ?? tint);
    else if (detail === 0 && options.bands !== false) {
      const rows = new Map();
      for (const o of openings) {
        const key = `${o.y}:${o.h}`;
        rows.set(key, [...(rows.get(key) ?? []), o]);
      }
      for (const row of rows.values()) {
        const u0 = Math.min(...row.map((o) => o.u - o.w / 2)),
          u1 = Math.max(...row.map((o) => o.u + o.w / 2));
        const share = row.reduce((sum, o) => sum + o.w, 0) / (u1 - u0);
        face(
          slot,
          u0,
          u1,
          row[0].y,
          row[0].y + row[0].h,
          0.12,
          mix(paint, row[0].tint ?? tint, share),
        );
      }
    }
    return F;
  }
  const levels = [...new Set([y0, y1, ...openings.flatMap((o) => [o.y, o.y + o.h])])]
    .filter((y) => y >= y0 && y <= y1)
    .sort((p, q) => p - q);
  let from = y0,
    last;
  const strip = (v0, v1, cut) => {
    let u = 0;
    for (const o of cut) {
      if (o.u - o.w / 2 - u > 1e-3) face(slot, u, o.u - o.w / 2, v0, v1, 0, paint);
      u = o.u + o.w / 2;
    }
    if (F.length - u > 1e-3) face(slot, u, F.length, v0, v1, 0, paint);
  };
  for (let j = 0; j + 1 < levels.length; j++) {
    const cut = openings
      .filter((o) => o.y <= levels[j] + 1e-6 && o.y + o.h >= levels[j + 1] - 1e-6)
      .sort((p, q) => p.u - q.u);
    const same = last && cut.length === last.length && cut.every((o, i) => o === last[i]);
    if (last && !same) {
      strip(from, levels[j], last);
      from = levels[j];
    }
    last = cut;
  }
  strip(from, y1, last);
  for (const o of openings) {
    const d = -(o.recess ?? recess),
      u0 = o.u - o.w / 2,
      u1 = o.u + o.w / 2,
      v1 = o.y + o.h,
      side = o.side ?? paint;
    face(o.pane ?? pane, u0, u1, o.y, v1, d, o.tint ?? tint);
    quad4(out, slot, F.P(u0, o.y, 0), F.P(u0, o.y, d), F.P(u0, v1, d), F.P(u0, v1, 0), side);
    quad4(out, slot, F.P(u1, o.y, d), F.P(u1, o.y, 0), F.P(u1, v1, 0), F.P(u1, v1, d), side);
    if (o.join !== 'bottom')
      quad4(out, slot, F.P(u0, o.y, 0), F.P(u1, o.y, 0), F.P(u1, o.y, d), F.P(u0, o.y, d), side);
    if (o.join !== 'top')
      quad4(out, slot, F.P(u0, v1, d), F.P(u1, v1, d), F.P(u1, v1, 0), F.P(u0, v1, 0), side);
    const [nx, ny] = o.bars ?? [0, 0],
      t = o.bar ?? 0.05;
    for (let i = 1; i <= nx; i++) {
      const u = u0 + (o.w * i) / (nx + 1);
      face('trim', u - t, u + t, o.y, v1, d + 0.06, o.barTint ?? bar);
    }
    for (let i = 1; i <= ny; i++) {
      const v = o.y + (o.h * i) / (ny + 1);
      face('trim', u0, u1, v - t, v + t, d + 0.09, o.barTint ?? bar);
    }
  }
  return F;
}
const circle = (x, z, r, n, a0 = 0, turn = Math.PI * 2) =>
  Array.from({ length: n + (turn < 6.28 ? 1 : 0) }, (_, i) => {
    const a = a0 + (turn * i) / n;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });
// Meters in the map frame: +x east, +z south. Level 0 is the street behind the museum; the plaza in
// front of the entrance lies 6.3 m higher and the drive below the steel front 7 m lower.
const steel = rgb('b7c3cb'),
  steelLow = rgb('a3afb7'),
  under = rgb('828c93'),
  seam = rgb('84909a'),
  white = rgb('d2d5d2'),
  brick = rgb('a9583a'),
  brickLow = rgb('9a4d33'),
  concrete = rgb('aaa79c'),
  paving = rgb('b9b4a8'),
  gravel = rgb('b1ada4'),
  glass = rgb('2c3a47'),
  frame = rgb('80603f'),
  dark = rgb('2a2d31'),
  strut = rgb('8d9296');
const G = -8.5,
  PLAZA = 6.3;

const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Triangle that is left out when it has no area. */
function facet(out, slot, a, b, c, paint) {
  if (Math.hypot(...cross(sub(b, a), sub(c, a))) > 0.004) tri(out, slot, a, b, c, paint);
}
/** Flat many-sided panel, counterclockwise from outside; `back` closes the other side too. */
function plane(out, slot, ring, paint, back) {
  for (let i = 1; i + 1 < ring.length; i++) {
    const [a, b, c] = [ring[0], ring[i], ring[i + 1]];
    facet(out, slot, a, b, c, paint);
    const n = cross(sub(b, a), sub(c, a)),
      l = Math.hypot(...n);
    if (!back || l < 0.01) continue;
    const [e, f, g] = [a, b, c].map((p) => p.map((v, k) => v - (n[k] / l) * 0.1));
    facet(out, slot, e, g, f, back);
    for (const [p, q, r, s] of [
      [a, b, f, e],
      [b, c, g, f],
      [c, a, e, g],
    ]) {
      if ((p === a && i > 1) || (q === a && i + 2 < ring.length)) continue;
      facet(out, slot, p, r, q, paint);
      facet(out, slot, p, s, r, paint);
    }
  }
}
/** Rounder line through the same points, for the near levels. */
function round(detail, line, k = 3) {
  if (detail < 2) return line;
  const at = (i) => line[Math.max(0, Math.min(line.length - 1, i))];
  const list = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, a, b, q] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k;
      list.push(
        a.map(
          (v, x) =>
            v +
            0.5 *
              t *
              (b[x] -
                p[x] +
                t * (2 * p[x] - 5 * v + 4 * b[x] - q[x] + t * (3 * (v - b[x]) + q[x] - p[x]))),
        ),
      );
    }
  }
  return [...list, line[line.length - 1]];
}
/** Net of points made rounder along its rows and, with `up`, from row to row. */
function net(detail, rows, k = 3, up = 0) {
  const wide = rows.map((r) => round(detail, r, k));
  if (!up || detail < 2) return wide;
  const columns = wide[0].map((_, i) =>
    round(
      detail,
      wide.map((r) => r[i]),
      up,
    ),
  );
  return columns[0].map((_, j) => columns.map((c) => c[j]));
}
/** Rear face and rim of a free sheet, 0.12 m behind its front. */
function lining(out, detail, rows, paint, slot) {
  const [m, n] = [rows.length - 1, rows[0].length - 1];
  const p = (j, i) => rows[Math.max(0, Math.min(m, j))][Math.max(0, Math.min(n, i))];
  const rear = rows.map((r, j) =>
    r.map((v, i) => {
      const k = cross(sub(p(j, i + 1), p(j, i - 1)), sub(p(j + 1, i), p(j - 1, i))),
        l = Math.hypot(...k) || 1;
      return v.map((x, a) => x - (k[a] / l) * 0.12);
    }),
  );
  const quad = (a, b, c, d) => {
    facet(out, slot, a, b, c, paint);
    facet(out, slot, a, c, d, paint);
  };
  for (let j = 0; j < m; j++) {
    for (let i = 0; i < n; i++)
      quad(rear[j][i], rear[j + 1][i], rear[j + 1][i + 1], rear[j][i + 1]);
    if (!detail) continue;
    quad(rear[j][0], rows[j][0], rows[j + 1][0], rear[j + 1][0]);
    quad(rows[j][n], rear[j][n], rear[j + 1][n], rows[j + 1][n]);
  }
  if (!detail) return;
  for (let i = 0; i < n; i++) {
    quad(rear[0][i], rear[0][i + 1], rows[0][i + 1], rows[0][i]);
    quad(rows[m][i], rows[m][i + 1], rear[m][i + 1], rear[m][i]);
  }
}
/**
 * Curved steel skin. `rows` run from bottom to top, points in a row from left to right as seen from
 * outside. Near levels draw the level joints of its panels.
 */
function skin(
  out,
  detail,
  rows,
  paint = steel,
  { back, slot = 'steel', step = 1.05, seams = true } = {},
) {
  if (back) lining(out, detail, rows, back, slot);
  for (let j = 0; j + 1 < rows.length; j++)
    for (let i = 0; i + 1 < rows[j].length; i++) {
      const [a, b, c, d] = [rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]];
      facet(out, slot, a, b, c, paint);
      facet(out, slot, a, c, d, paint);
      const n = cross(sub(b, a), sub(d, a)),
        m = cross(sub(c, d), sub(c, b)),
        l = Math.hypot(...n) + Math.hypot(...m);
      if (l < 0.02) continue;
      const off = n.map((v, k) => ((v + m[k]) / l) * 0.05);

      if (detail < 2 || !seams) continue;
      const high = (Math.hypot(...sub(d, a)) + Math.hypot(...sub(c, b))) / 2,
        count = Math.max(1, Math.round(high / step));
      for (let k = j ? 0 : 1; k < count; k++) {
        const t = k / count,
          e = 0.028 / high,
          at = (p, q, s) => lerp(p, q, Math.max(0, s)).map((v, x) => v + off[x]);
        const [p, q, r, s] = [at(a, d, t - e), at(b, c, t - e), at(b, c, t + e), at(a, d, t + e)];
        facet(out, slot, p, q, r, seam);
        facet(out, slot, p, r, s, seam);
      }
    }
}
/** Plan outline as rows of points at the given levels, for walls that keep their plan. */
const rise = (line, ...levels) => levels.map((y) => line.map(([x, z]) => [x, y, z]));
/** Pane set into a steel wall between two opposite corners: `a` low left, `b` high right. */
function pane(out, detail, a, b, bars = [0, 1], d = 0.07) {
  if (!detail) return;
  const F = wallFace([a[0], a[2]], [b[0], b[2]]);
  const put = (slot, u0, u1, y0, y1, k, paint) =>
    quad4(out, slot, F.P(u0, y0, k), F.P(u1, y0, k), F.P(u1, y1, k), F.P(u0, y1, k), paint);
  if (detail === 2) {
    const [l, r, y0, y1, k] = [-0.09, F.length + 0.09, a[1] - 0.09, b[1] + 0.09, d - 0.6];
    put('trim', l, r, y0, y1, d, frame);
    quad4(out, 'trim', F.P(l, y0, k), F.P(l, y0, d), F.P(l, y1, d), F.P(l, y1, k), frame);
    quad4(out, 'trim', F.P(r, y0, d), F.P(r, y0, k), F.P(r, y1, k), F.P(r, y1, d), frame);
    quad4(out, 'trim', F.P(l, y1, d), F.P(r, y1, d), F.P(r, y1, k), F.P(l, y1, k), frame);
    quad4(out, 'trim', F.P(l, y0, k), F.P(r, y0, k), F.P(r, y0, d), F.P(l, y0, d), frame);
  }
  put('glass', 0, F.length, a[1], b[1], d + 0.035, glass);
  if (detail < 2) return;
  for (let i = 1; i <= bars[0]; i++) {
    const u = (F.length * i) / (bars[0] + 1);
    put('trim', u - 0.05, u + 0.05, a[1], b[1], d + 0.07, frame);
  }
  for (let i = 1; i <= bars[1]; i++) {
    const y = a[1] + ((b[1] - a[1]) * i) / (bars[1] + 1);
    put('trim', 0, F.length, y - 0.05, y + 0.05, d + 0.07, frame);
  }
}

export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildMaster(out) {
  build(out, 2);
}
function build(out, detail) {
  galleries(out, detail);
  plaza(out, detail);
  entrance(out, detail);
  terraceRoof(out, detail);
  north(out, detail);
  tower(out, detail);
  middle(out, detail);
  south(out, detail);
  foot(out, detail);
}

// ---- Brick galleries and their roof boxes --------------------------------------------------------
function galleries(out, detail) {
  const box = (ring, y0, y1, paint, slot = 'brick', options = {}) =>
    prism(out, slot, ring, y0, y1, paint, { roof: 'gravel', roofPaint: gravel, ...options });
  box(rect(-27.8, -5.2, -14.5, 15.6), G, 16.7, brick);
  box(
    [
      [-14.5, -8.6],
      [36.8, -8.8],
      [36.8, 2.2],
      [32.5, 2.3],
      [43.2, 9],
      [38, 17.5],
      [33.2, 14.3],
      [24.5, 15.4],
      [-14.5, 15.4],
    ],
    G,
    14.1,
    brick,
  );
  box(
    [
      [10.5, 19.3],
      [14, 15],
      [24.5, 15],
      [27.2, 21.5],
      [16.8, 28.4],
    ],
    G,
    12.3,
    brick,
  );
  box(
    [
      [24.5, 15],
      [33.2, 14.3],
      [36.8, 21.6],
      [27.3, 26.3],
    ],
    G,
    13.9,
    brick,
  );
  box(
    [
      [14.2, 23.8],
      [18, 20.7],
      [20.3, 24.7],
      [16.6, 28.2],
    ],
    12.3,
    16.7,
    brick,
  );
  box(
    [
      [27.4, 15.8],
      [32.4, 13.6],
      [35.6, 20],
      [30.4, 21.8],
    ],
    13.9,
    18.6,
    brick,
  );
  // The block over the northeast corner leans with a sloping roof.
  const lean = [
      [30.2, 7],
      [31.5, 13.6],
      [37.4, 13.4],
      [37.4, 7],
    ],
    top = (z) => 18.4 + ((z - 7) / 6.5) * 1.3;
  lean.forEach((a, i) => {
    const b = lean[(i + 1) % 4];
    quad4(
      out,
      'brick',
      [a[0], 14.1, a[1]],
      [b[0], 14.1, b[1]],
      [b[0], top(b[1]), b[1]],
      [a[0], top(a[1]), a[1]],
      brick,
    );
  });
  cap(out, 'gravel', lean, (x, z) => top(z), gravel);
  // White roof boxes that light the galleries.
  const lit = (ring, y0, y1, options) => box(ring, y0, y1, white, 'trim', options);
  lit(
    [
      [-28.2, -8.6],
      [11, -8.6],
      [11, 3],
      [3, 3],
      [3, 0],
      [-4.5, 0],
      [-4.5, -2.8],
      [-10, -2.8],
      [-10, -5.2],
      [-28.2, -5.2],
    ],
    12.3,
    19.2,
  );
  lit(rect(2.5, -12.3, 9, -8.6), 17, 19.2);
  lit(rect(3.5, -7.5, 8.5, -2.3), 19.2, 20.5);
  lit(
    [
      [-10.5, 6],
      [2, 6],
      [2, 12.5],
      [0, 12.5],
      [0, 14.2],
      [-7.5, 14.2],
      [-7.5, 12.5],
      [-10.5, 12.5],
    ],
    14,
    17.7,
  );
  lit(
    [
      [12.5, 6],
      [20, 6],
      [20, 8],
      [22.3, 8],
      [22.3, 12.6],
      [20, 12.6],
      [20, 14.2],
      [12.5, 14.2],
      [12.5, 12.6],
      [9.8, 12.6],
      [9.8, 8],
      [12.5, 8],
    ],
    14,
    17.7,
  );
  const sky = rgb('c9d3d6');
  if (detail)
    for (const r of [
      [-6, 8, -2.5, 11],
      [14.6, 8, 18.1, 11],
      [-25, -8.1, -1, -6],
    ])
      block(out, 'glass', r, r[1] < 0 ? 19.2 : 17.7, r[1] < 0 ? 19.8 : 18.5, sky);
  pane(out, detail, [-28.2, 14.7, -8.1], [-28.2, 17.5, -6], [1, 1]);
  // Door and two low openings in the south wall.
  if (detail === 2) {
    pane(out, 1, [-20.4, -4.4, 15.6], [-19.4, -2, 15.6]);
    for (const [a, b] of [
      [-26, -23.9],
      [-22.6, -20.9],
    ])
      pane(out, 1, [a, -4.6, 15.6], [b, -3.6, 15.6]);
  }
  // Rooms north of the light boxes, behind the entrance wall and the terrace.
  block(out, 'trim', [-9, -18.4, 20, -8.6], 11.1, 17.1, white, {
    roof: 'gravel',
    roofPaint: gravel,
    bottom: true,
  });
  block(out, 'brick', [-6.2, -18.4, 20, -8.6], G, 11.1, brickLow, { top: false });
  box(
    [
      [-6.2, -18.4],
      [-6.2, -25],
      [-3.5, -25.9],
      [0, -26.6],
      [3.5, -26.9],
      [10, -26.4],
      [16.5, -25],
      [18, -18.4],
    ],
    10.4,
    15.4,
    brick,
  );
  cap(
    out,
    'trim',
    [
      [-6.2, -18.4],
      [-6.2, -25],
      [-3.5, -25.9],
      [0, -26.6],
      [3.5, -26.9],
      [10, -26.4],
      [16.5, -25],
      [18, -18.4],
    ],
    10.4,
    rgb('c4c0b6'),
    { down: true },
  );
  lit(rect(0.5, -22.5, 15, -18.4), 15.4, 17.5);
  block(out, 'brick', [-5.2, -24, 16.5, -18.4], PLAZA - 0.1, 10.4, brickLow, { top: false });
  if (detail) {
    pane(out, detail, [8, 6.6, -24], [1, 10, -24], [5, 1]);
    if (detail === 2)
      block(out, 'concrete', [-5.35, -24.15, 16.65, -18.4], PLAZA - 0.1, 6.95, concrete, {
        top: false,
      });
  }
  // Round steel wall at the northeast corner.
  const line = [
    ...round(detail, [
      [23.5, -8.7],
      [24.9, -10.5],
      [26.1, -13],
      [26.6, -16],
      [26.2, -18.3],
    ]),
    [20, -18.4],
  ];
  skin(out, detail, rise(line, PLAZA - 0.1, 16), steel, { back: under });
  block(out, 'trim', [20, -16.4, 24.3, -11.5], 12.8, 15.6, white, {
    roof: 'gravel',
    roofPaint: gravel,
  });
  cap(out, 'gravel', [...line, [20, -8.7]], 12.8, gravel);
}

// ---- Raised plaza --------------------------------------------------------------------------------
const EDGE = [
  [-14.5, -31.4],
  [-9, -30.8],
  [-3, -30.6],
  [3, -30.9],
  [9, -30.4],
  [15, -29.4],
  [20, -27.6],
  [25, -24.5],
  [27.5, -21],
  [32, -19],
];
function plaza(out, detail) {
  const ring = [
    [-28.6, -15.7],
    [-28.6, -23],
    [-26.6, -24.5],
    [-26.6, -33],
    [-14.5, -33],
    ...EDGE,
    [32, -8.8],
  ];
  prism(out, 'concrete', ring, 5.2, PLAZA, paving, { roof: 'concrete', bottom: true });
  // Garage walls below, with two entrances and a door on the drive.
  const wall2 = [
    [-26.4, -26],
    [-27.5, -21.6],
    [-29.4, -12.8],
    [-29.6, -7.4],
    [-33.9, -4.6],
    [-33.9, 10.2],
  ];
  skin(
    out,
    detail,
    rise(
      wall2
        .slice()
        .reverse()
        .map(([x, z]) => [x, z])
        .reverse(),
      G,
      5.2,
    ),
    concrete,
    { slot: 'concrete', seams: false },
  );
  skin(
    out,
    detail,
    rise(
      [
        [31.5, -9],
        [31.5, -18.5],
        [22, -24],
        [-26.4, -26],
      ],
      G,
      5.2,
    ),
    concrete,
    { slot: 'concrete', seams: false },
  );
  if (!detail) return;
  const on = (z) => {
    const i = Math.max(
        1,
        wall2.findIndex((p) => p[1] >= z),
      ),
      [a, b] = [wall2[i - 1], wall2[i]];
    return a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]);
  };
  const gate = (z0, z1, y0, y1, paint) => {
    const F = wallFace([on(z0), z0], [on(z1), z1]);
    quad4(
      out,
      'trim',
      F.P(0, y0, 0.08),
      F.P(F.length, y0, 0.08),
      F.P(F.length, y1, 0.08),
      F.P(0, y1, 0.08),
      paint,
    );
  };
  gate(-21.2, -18.1, -7.2, -3.8, dark);
  gate(-16.2, -13.1, -7.2, -3.8, dark);
  gate(-7.3, -5.9, -7.2, -4.6, frame);
  if (detail === 2) gate(-21.4, -12.9, -3.75, -3.05, rgb('c9cbc8'));
  // Concrete parapet round the terrace.
  const inner = [
    [-14.5, -30.9],
    [-9, -30.3],
    [-3, -30.1],
    [3, -30.4],
    [9, -29.9],
    [15, -28.9],
    [19.8, -27.2],
    [24.7, -24.1],
    [27.2, -20.6],
    [32, -18.5],
  ];
  skin(out, 1, rise(EDGE.slice().reverse(), PLAZA, 7.3), concrete, { slot: 'concrete' });
  skin(out, 1, rise(inner, PLAZA, 7.3), concrete, { slot: 'concrete' });
  EDGE.slice(1).forEach((b, i) => {
    const a = EDGE[i],
      [c, d] = [inner[i], inner[i + 1]];
    quad4(
      out,
      'concrete',
      [c[0], 7.3, c[1]],
      [d[0], 7.3, d[1]],
      [b[0], 7.3, b[1]],
      [a[0], 7.3, a[1]],
      concrete,
    );
  });
  for (const [[a, b], [c, d]] of [
    [EDGE[0], inner[0]],
    [inner[9], EDGE[9]],
  ])
    quad4(out, 'concrete', [a, PLAZA, b], [c, PLAZA, d], [c, 7.3, d], [a, 7.3, b], concrete);
}

// ---- Steel aprons, entrance and its canopy -------------------------------------------------------
function entrance(out, detail) {
  // Apron along the plaza edge above the drive, with the name of the museum.
  const low = [
      [-27.2, 2.2, -32.4],
      [-27.3, 1.9, -28.8],
      [-27.9, 1.6, -24.9],
      [-29.6, 1, -17],
      [-32.2, 0.2, -9.4],
    ],
    high = [
      [-26.9, 8.2, -32.4],
      [-27, 8.5, -28.8],
      [-28.7, 7.5, -24.1],
      [-29.8, 7.4, -20],
      [-30.5, 7.5, -16.2],
    ];
  skin(out, detail, [low, high], steel, { back: under, seams: false });
  if (detail === 2) {
    const [a, b] = [lerp(low[2], high[2], 0.3), lerp(low[3], high[3], 0.42)];
    write(out, a, b, 'FREDERICK R WEISMAN ART MUSEUM', 0.42, [-0.12, 0.02, 0]);
  }
  // The second apron waves along the terrace.
  const upper = [
      [27.6, 7.6, -21.6],
      [22, 8.4, -27.5],
      [15.6, 9, -31],
      [10.5, 8.5, -31.9],
      [5.5, 8.5, -32.2],
      [-0.8, 8.4, -32],
      [-5.6, 8.3, -31.8],
      [-9.7, 8.9, -31.6],
      [-14.7, 9.3, -32.2],
    ],
    lower = [
      [27.9, 4.4, -22],
      [22.4, 4.4, -28.3],
      [15.9, 4.4, -31.9],
      [10.5, 3.9, -32.9],
      [5.6, 3.8, -33],
      [-0.8, 4.1, -32.8],
      [-5.6, 4.3, -32.6],
      [-9.9, 4.2, -32.4],
      [-13.4, 4.1, -32.8],
    ];
  skin(out, detail, net(detail, [lower, upper]), steel, { back: under, seams: false });

  // Entrance wall with the shop windows and the glazed porch.
  const F = wall(out, detail, 'steel', [-6.2, -15.7], [-21.5, -15.7], 5, 17.2, steel, [
    { u: 2.45, w: 2.3, y: 6.7, h: 3.7, recess: 0.4 },
    { u: 5.05, w: 2.3, y: 6.7, h: 3.7, recess: 0.4 },
    { u: 12.75, w: 2.5, y: 13.3, h: 2, recess: 0.4 },
  ]);
  if (detail === 2)
    for (let y = 7.35; y < 17; y += 1.05)
      for (const [u0, u1] of y < 10.5
        ? [
            [0, 1.25],
            [6.25, 15.3],
          ]
        : y > 13.2 && y < 15.4
          ? [
              [0, 11.45],
              [14.05, 15.3],
            ]
          : [[0, 15.3]])
        quad4(
          out,
          'steel',
          F.P(u0, y, 0.04),
          F.P(u1, y, 0.04),
          F.P(u1, y + 0.05, 0.04),
          F.P(u0, y + 0.05, 0.04),
          seam,
        );
  const porch = [];
  for (let i = 0; i < 8; i++) {
    const u = 0.62 + i * 1.095;
    porch.push(
      { u, w: 0.94, y: 6.5, h: 2.05, recess: 0.08, tint: i > 1 && i < 6 ? rgb('5a3a32') : glass },
      { u, w: 0.94, y: 8.7, h: 1.75, recess: 0.08 },
    );
  }
  if (detail) {
    wall(out, detail, 'trim', [-14.2, -17.2], [-23.1, -17.2], PLAZA, 11, frame, porch);
    const side = [{ u: 0.75, w: 1.15, y: 6.5, h: 3.95, recess: 0.08 }];
    wall(out, detail, 'trim', [-23.1, -17.2], [-23.1, -15.7], PLAZA, 11, frame, side);
    wall(out, detail, 'trim', [-14.2, -15.7], [-14.2, -17.2], PLAZA, 11, frame, side);
    cap(out, 'trim', rect(-23.1, -17.2, -14.2, -15.7), 11, frame);
  } else block(out, 'glass', [-23.1, -17.2, -14.2, -15.7], PLAZA, 11, mix(frame, glass, 0.6));

  // Rolled canopy: from the wall top over and down to a turned lip, cut off at a slant in the east.
  const west = [
      [-24.7, 12.3, -22.2],
      [-24.2, 13.7, -22.6],
      [-23.9, 15, -22.9],
      [-23.7, 16.5, -22.4],
      [-23.6, 18, -21.2],
      [-23.5, 19.8, -19.4],
      [-23.4, 21, -17.4],
      [-23.3, 21.4, -15.6],
    ],
    east = [
      [-16.2, 12.5, -23.8],
      [-15.9, 13.5, -23.8],
      [-13.6, 15.4, -23.3],
      [-11.4, 17.3, -22.7],
      [-12, 18.6, -21.4],
      [-13.2, 20, -19.6],
      [-14.6, 21.1, -17.6],
      [-15, 21.5, -15.6],
    ];
  const keep = detail ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 3, 5, 7];
  skin(
    out,
    detail,
    net(
      detail,
      keep.map((i) => [east[i], lerp(east[i], west[i], 0.5), west[i]]),
      1,
      2,
    ),
    steel,
    { back: under, step: 0.9 },
  );
  if (detail === 2)
    for (const [x, u] of [
      [-15.3, -15.7],
      [-21.8, -22.4],
    ]) {
      beam(out, 'trim', [x, 12.1, -15.7], [u, 14.2, -21.6], 0.45, 0.5, under);
      beam(out, 'trim', [x, 12.1, -15.7], [u, 19.6, -18.6], 0.3, 0.3, under);
    }
}
const LETTERS = {
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.22, 0.36, 0.78, 0.36],
  ],
  C: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  D: [
    [0, 0, 0, 1],
    [0, 1, 1, 0.75],
    [1, 0.75, 1, 0.25],
    [1, 0.25, 0, 0],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.85, 0.5],
    [0, 0, 1, 0],
  ],
  F: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.85, 0.5],
  ],
  I: [[0.5, 0, 0.5, 1]],
  K: [
    [0, 0, 0, 1],
    [0, 0.4, 1, 1],
    [0.3, 0.6, 1, 0],
  ],
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.3],
    [0.5, 0.3, 1, 1],
    [1, 1, 1, 0],
  ],
  N: [
    [0, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 0, 1, 1],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0.5],
    [1, 0.5, 0, 0.5],
    [0.4, 0.5, 1, 0],
  ],
  S: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
    [1, 0.5, 1, 0],
    [1, 0, 0, 0],
  ],
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  U: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
    [1, 0, 1, 1],
  ],
  W: [
    [0, 1, 0.25, 0],
    [0.25, 0, 0.5, 0.7],
    [0.5, 0.7, 0.75, 0],
    [0.75, 0, 1, 1],
  ],
};
/** Capital letters from point a towards b, `h` meters high, moved by `off` from the sheet. */
function write(out, a, b, text, h, off) {
  const n = text.length,
    t = 0.03;
  [...text].forEach((ch, i) => {
    if (ch === ' ') return;
    const p = lerp(a, b, i / n),
      q = lerp(a, b, (i + 0.68) / n);
    const at = (x, y) => lerp(p, q, x).map((v, k) => v + off[k] + (k === 1 ? y * h : 0));
    const w = Math.hypot(...sub(q, p));
    for (const [x0, y0, x1, y1] of LETTERS[ch]) {
      const [dx, dy] = [(x1 - x0) * w, (y1 - y0) * h],
        l = Math.hypot(dx, dy),
        [nx, ny] = [(-dy / l) * t, (dx / l) * t];
      const s = (x, y, k) => at(x + (k * nx) / w, y + (k * ny) / h);
      quad4(out, 'trim', s(x0, y0, -1), s(x1, y1, -1), s(x1, y1, 1), s(x0, y0, 1), rgb('5f6a73'));
    }
  });
}

/** Waving steel roof over the terrace, on slanted posts. */
function terraceRoof(out, detail) {
  const f1 = [
      [-6.6, 12.9, -31.1],
      [-5, 13.9, -31.6],
      [-3.3, 14.1, -32],
      [-0.9, 13.4, -32.4],
      [1.2, 12.5, -32.6],
    ],
    r1 = [
      [-9, 18.6, -23.5],
      [-6.4, 19, -25.2],
      [-4.3, 18.6, -26.4],
      [-2.3, 18, -27.2],
      [-0.5, 17.6, -27.8],
    ];
  const f2 = [
      [1.2, 12.5, -32.6],
      [3.4, 13, -32.5],
      [6.2, 13.1, -32],
      [9.4, 12.1, -31.6],
      [12.3, 11.3, -31.2],
      [15.3, 11.6, -30],
      [19.1, 12.1, -28],
      [22.6, 11.2, -25.2],
    ],
    r2 = [
      [-0.5, 17.6, -27.8],
      [3.2, 18.3, -27.3],
      [7.6, 17.3, -26.7],
      [10.5, 17.3, -27],
      [13, 17.7, -27.3],
      [16.2, 17.3, -26],
      [18.5, 16.5, -24.4],
      [20.5, 15.7, -22.6],
    ];
  for (const [f, r] of [
    [f1, r1],
    [f2, r2],
  ])
    skin(out, detail, net(detail, [f.slice().reverse(), r.slice().reverse()], 2), steel, {
      back: under,
      step: 1.5,
    });
  // The west end folds down to a point.
  const crease = [
      [-6.6, 12.9, -31.1],
      [-7, 13.9, -29.3],
      [-7.6, 15.2, -27],
      [-8.3, 16.9, -25.2],
      [-9, 18.6, -23.5],
    ],
    hem = [
      [-8.8, 9.8, -25.2],
      [-8.7, 11.8, -23],
      [-8.7, 13.6, -21.6],
      [-8.7, 15.4, -21],
      [-8.9, 17.4, -21.8],
    ];
  const nose = crease.map((p, i) => [
    p,
    lerp(p, hem[i], 0.5).map((v, k) => v - (k ? 0 : 0.7)),
    hem[i],
  ]);
  skin(out, detail, net(detail, detail ? nose : [nose[0], nose[2], nose[4]], 2, 2), steelLow, {
    back: under,
    step: 1.2,
  });
  if (!detail) return;
  const B = (a, b, w = 0.3) => beam(out, 'trim', a, b, w, w, strut);
  B([1.7, 7.2, -30.3], [3.1, 12.6, -30.6], 0.35);
  B([1.7, 7.2, -30.3], [-1.7, 13.6, -29.6], 0.35);
  B([18.8, 7.2, -27.6], [17.6, 12.2, -27.4], 0.35);
  B([18.8, 7.2, -27.6], [14.4, 12, -29], 0.35);
  if (detail < 2) return;
  for (const [x, z, y] of [
    [-5.5, -25.2, 13.6],
    [-1, -26.4, 13.6],
    [4, -26.8, 13.4],
    [9, -26.5, 12.9],
    [14, -25.6, 12.2],
  ]) {
    B([x, 11, z], [x + 0.3, y - 0.2, z - 4.6], 0.26);
    B([x, 11, z], [x + 0.2, y + 3.4, z - 0.9], 0.2);
  }
}

// ---- The steel front, from north to south --------------------------------------------------------
/** Tall box, half round shaft and the round room with the big window. */
function north(out, detail) {
  const box = [
    [-28.9, -15.75],
    [-28.7, -9.9],
    [-21.5, -9.9],
    [-21.5, -15.75],
  ];
  // North face, wider at the foot than at the top.
  skin(
    out,
    detail,
    [
      [
        [-21.5, 5, -15.75],
        [-31, 5, -15.75],
      ],
      [
        [-21.5, 17.4, -15.75],
        [-31, 17.4, -15.75],
      ],
    ],
    steel,
  );
  skin(
    out,
    detail,
    [
      [
        [-21.5, 17.4, -15.75],
        [-31, 17.4, -15.75],
      ],
      [
        [-21.5, 20.9, -15.75],
        [-28.9, 20.9, -15.75],
      ],
    ],
    steel,
  );
  skin(
    out,
    detail,
    [
      [
        [-31, 17.4, -15.75],
        [-28.7, 16.4, -9.9],
      ],
      [
        [-28.9, 20.9, -15.75],
        [-28.7, 20.9, -9.9],
      ],
    ],
    steel,
  );
  skin(
    out,
    detail,
    [
      [
        [-28.7, 16, -9.9],
        [-21.5, 16, -9.9],
      ],
      [
        [-28.7, 20.9, -9.9],
        [-21.5, 20.9, -9.9],
      ],
    ],
    steel,
    { seams: false },
  );
  skin(
    out,
    detail,
    [
      [
        [-21.5, 16, -9.9],
        [-21.5, 16, -15.75],
      ],
      [
        [-21.5, 20.9, -9.9],
        [-21.5, 20.9, -15.75],
      ],
    ],
    steel,
    { seams: false },
  );
  cap(out, 'steel', box, 20.9, steelLow);
  cap(out, 'gravel', rect(-28.6, -15.7, -9, -8.6), 17.2, gravel);
  // Half round shaft.
  const shaft = detail
    ? round(
        detail,
        [
          [-31, -15.75],
          [-32.6, -15],
          [-33.7, -13.9],
          [-34.2, -12.7],
          [-34.1, -11.6],
          [-33.4, -10.8],
          [-31, -9.7],
          [-28.3, -8.5],
        ],
        2,
      )
    : [
        [-31, -15.75],
        [-33.7, -13.9],
        [-33.8, -11.2],
        [-28.3, -8.5],
      ];
  const y = (z) => (z < -10.9 ? 17.4 : 17.4 - (z + 10.9) * 0.5);
  skin(
    out,
    detail,
    [shaft.map(([x, z]) => [x, 5, z]), shaft.map(([x, z]) => [x, y(z), z])],
    steelLow,
  );
  cap(out, 'steel', [...shaft, [-28.3, -15.75]], (x, z) => y(z), steelLow);
  skin(
    out,
    detail,
    [
      [
        [-28.35, 12.3, -9.9],
        [-28.35, 12.3, -8.5],
      ],
      [
        [-28.35, 17.2, -9.9],
        [-28.35, 17.2, -8.5],
      ],
    ],
    steelLow,
    { seams: false },
  );
  // Round room.
  const room = detail
    ? round(
        detail,
        [
          [-33.8, -11.2],
          [-36, -11.3],
          [-37.6, -10.8],
          [-38.6, -9.9],
          [-38.75, -8.4],
          [-38.5, -6.9],
          [-37.9, -5.8],
          [-36.6, -5.2],
          [-33, -5.2],
        ],
        2,
      )
    : [
        [-33.8, -11.2],
        [-37.6, -10.8],
        [-38.7, -8.6],
        [-37.9, -5.8],
        [-33, -5.2],
      ];
  skin(out, detail, rise(room, 5, 12.5), steel);
  cap(out, 'steel', [...room, [-28.3, -5.2], [-28.3, -9]], 12.5, steelLow);
  cap(
    out,
    'steel',
    [...shaft.filter(([, z]) => z < -11.3), ...room.slice(1), [-28, -5.2], [-28, -15.75]],
    5,
    under,
    { down: true },
  );
  if (detail)
    prism(
      out,
      'steel',
      [
        [-39.1, -9.6],
        [-38.45, -6.4],
        [-37.9, -6.4],
        [-38, -9.6],
      ],
      7.35,
      11.15,
      steel,
      { bottom: true },
    );
  pane(out, detail, [-39.1, 7.5, -9.5], [-38.45, 11, -6.5], [1, 1]);
  if (detail === 2) {
    // Flat panel beside the window, standing out from the round wall.
    plane(
      out,
      'steel',
      [
        [-37.6, 7, -11.1],
        [-39.15, 6.9, -9.7],
        [-39.15, 11.4, -9.7],
        [-37.6, 11.5, -11.1],
      ],
      steel,
      under,
    );
    plane(
      out,
      'steel',
      [
        [-39.15, 6.9, -9.7],
        [-37.6, 7, -11.1],
        [-37.4, 6.3, -10.6],
      ],
      under,
      under,
    );
    pane(out, 1, [-32.6, 12.6, -10.45], [-31.3, 13.7, -9.85]);
  }
}

/** Middle of the front: stacked blocks, the rolled sheet, the leaning shields and the fin. */
function tower(out, detail) {
  // Solid part behind the sheets, with the folded wall towards the south.
  const line = [
    [-34.4, -5.3],
    [-34.4, -0.4],
    [-34.7, 2.4],
    [-34.9, 5.7],
    [-36.4, 8.3],
    [-35.2, 10.6],
    [-37.1, 15.6],
  ];
  skin(
    out,
    detail,
    [line.map(([x, z]) => [x, -2, z]), line.map(([x, z]) => [x, z > 11 ? 20.3 : 19.55, z])],
    steel,
  );
  skin(
    out,
    detail,
    [
      [
        [-28, 5, -5.25],
        [-34.4, 5, -5.25],
      ],
      [
        [-28, 19.5, -5.25],
        [-34.4, 19.5, -5.25],
      ],
    ],
    steel,
    { seams: false },
  );
  skin(
    out,
    detail,
    [
      [
        [-37.1, 11, 15.6],
        [-27.8, 11, 15.6],
      ],
      [
        [-37.1, 20.3, 15.6],
        [-27.8, 19.4, 15.6],
      ],
    ],
    steel,
    { seams: false },
  );
  skin(
    out,
    detail,
    [
      [
        [-27.8, 19.4, 15.6],
        [-37.1, 19.4, 15.6],
      ],
      [
        [-27.8, 19.42, 15.6],
        [-37.1, 20.3, 15.6],
      ],
    ],
    under,
    { seams: false },
  );
  skin(
    out,
    detail,
    [
      [
        [-27.8, 16, 15.6],
        [-27.8, 16, -5.2],
      ],
      [
        [-27.8, 19.45, 15.6],
        [-27.8, 19.45, -5.2],
      ],
    ],
    white,
    { slot: 'trim', seams: false },
  );
  skin(
    out,
    detail,
    [
      [
        [-37.1, 19.45, 15.6],
        [-35.2, 19.45, 10.6],
      ],
      [
        [-37.1, 20.3, 15.6],
        [-35.2, 19.55, 10.6],
      ],
    ],
    under,
    { seams: false },
  );
  cap(out, 'gravel', [...line, [-27.8, 15.6], [-27.8, -5.25]], 19.45, gravel);
  pane(out, detail, [-35.35, 13.2, 6.3], [-36, 16.2, 7.45], [0, 1]);
  pane(out, detail, [-35.85, 13.4, 9.3], [-35.4, 16.1, 10.2], [0, 1]);

  // North block of the tower.
  skin(
    out,
    detail,
    [
      [
        [-32.6, 12.5, -5.4],
        [-34.4, 12.5, -5.4],
        [-36.3, 12.5, -1.7],
      ],
      [
        [-32.6, 19.5, -5.4],
        [-34.4, 19.5, -5.4],
        [-35.8, 19.5, -2.1],
      ],
      [
        [-32.6, 24.8, -5.4],
        [-34.4, 24.8, -5.4],
        [-36.3, 24.2, -1.6],
      ],
    ],
    steelLow,
  );
  plane(
    out,
    'steel',
    [
      [-35.8, 19.5, -2.1],
      [-32.6, 19.5, -2],
      [-32.6, 24.2, -1.6],
      [-36.3, 24.2, -1.6],
    ],
    steelLow,
  );
  plane(
    out,
    'steel',
    [
      [-32.6, 19.4, -1.6],
      [-32.6, 19.4, -5.4],
      [-32.6, 24.8, -5.4],
      [-32.6, 24.2, -1.6],
    ],
    under,
  );
  plane(
    out,
    'steel',
    [
      [-34.4, 24.8, -5.4],
      [-36.3, 24.2, -1.6],
      [-32.6, 24.2, -1.6],
      [-32.6, 24.8, -5.4],
    ],
    steelLow,
  );
  // Rolled sheet.
  const left = [
      [-35.4, 12.4, -5.5],
      [-36, 15.3, -5.9],
      [-36.5, 17.7, -6.2],
      [-36.6, 19.4, -6.3],
      [-36.2, 20.7, -6],
      [-34.9, 21.5, -5.4],
    ],
    right = [
      [-36.3, 12.3, -2.4],
      [-37.2, 15, -3],
      [-37.95, 17.4, -3.6],
      [-38.2, 19.3, -3.9],
      [-37.5, 21, -3.3],
      [-35.6, 21.9, -2.3],
    ];
  const [l2, r2] = [round(detail, left), round(detail, right)];
  skin(
    out,
    detail,
    l2.map((p, i) => [p, r2[i]]),
    steel,
    { back: under, step: 0.9 },
  );
  plane(out, 'steel', [r2[r2.length - 1], ...r2.slice(0, -1)].reverse(), steelLow);
  plane(out, 'steel', [[-34.4, 21.5, -5.42], [-34.4, 12.4, -5.42], ...l2], steelLow);
  // Block, slab and brace behind them.
  const b4 = [
    [-34.6, -0.3],
    [-35.9, 2.8],
    [-35, 5.2],
    [-32.6, 5],
    [-32.6, -0.3],
  ];
  prism(out, 'steel', b4, 19.4, 23.4, steelLow, { roof: 'steel' });
  prism(
    out,
    'steel',
    [
      [-34.1, -3],
      [-34, 1.8],
      [-33.5, 1.8],
      [-33.6, -3],
    ],
    19.4,
    26.1,
    steel,
  );
  prism(
    out,
    'steel',
    [
      [-34, 1.8],
      [-33.7, 3.4],
      [-33.2, 3.4],
      [-33.5, 1.8],
    ],
    19.4,
    24.4,
    steel,
  );
  plane(
    out,
    'steel',
    [
      [-33.4, 19.4, 3.4],
      [-32.7, 19.4, 5.9],
      [-32.6, 22.9, 7],
      [-33.5, 24.2, 3.4],
    ],
    steel,
    under,
  );
  if (detail === 2)
    for (const [a, b] of [
      [
        [-33, 24, -2],
        [-27.6, 19.6, 1.4],
      ],
      [
        [-32.8, 23.6, 1.8],
        [-30, 19.6, 1.8],
      ],
      [
        [-32.6, 22.5, 6.4],
        [-30.4, 19.6, 5.8],
      ],
    ])
      beam(out, 'trim', a, b, 0.22, 0.22, strut);

  // Shield that leans out below the block: a narrow and a wide curved face on one fold.
  const bow = (t) => {
    const k = detail ? 4 : 1;
    return Array.from({ length: k + 1 }, (_, i) => t(i / k));
  };
  const fold = [
      [-36.1, 5.3, 0],
      [-34.6, 11.2, -0.3],
      [-34.6, 19.7, -0.4],
    ],
    edge = [
      [-39.6, 4.8, 3.1],
      [-38.9, 11, 2.7],
      [-36.9, 19.4, 0.9],
    ];
  skin(
    out,
    detail,
    fold.map((p, j) =>
      bow((s) =>
        lerp(p, edge[j], s).map(
          (v, k) => v + (k === 0 ? 0.55 : k === 2 ? -0.35 : 0) * Math.sin(Math.PI * s),
        ),
      ),
    ),
    steelLow,
    { back: under },
  );
  skin(
    out,
    detail,
    [
      [
        [-36.2, 11.2, -2.4],
        [-34.4, 11.2, -0.35],
      ],
      [
        [-35.8, 19.8, -2.2],
        [-34.6, 19.7, -0.4],
      ],
    ],
    steelLow,
    { back: under },
  );
  cap(
    out,
    'steel',
    [
      [-35.8, -2.2],
      [-34.6, -0.4],
      [-36.9, 0.9],
      [-34.4, 1],
      [-34.3, -2],
    ],
    19.45,
    steelLow,
  );
  pane(out, detail, [-35.75, 13.3, -1.85], [-35.2, 16.3, -1.1], [0, 1]);
  pane(out, detail, [-34.62, 7.3, 1.6], [-34.84, 11, 4.4], [1, 1]);

  // Fin: a tall narrow scroll in front of the south block.
  const inner = [
      [-39, 11.1, 2.6],
      [-37.9, 14.3, 2.7],
      [-37.1, 18.3, 2.75],
      [-36.1, 24.3, 2.9],
    ],
    outer = [
      [-35.8, 11.3, 6],
      [-35.5, 13.8, 6],
      [-35.2, 19.4, 5.5],
      [-35.3, 23.4, 5.1],
    ];
  const rows = inner.map((p, j) =>
    bow((s) =>
      lerp(p, outer[j], s).map(
        (v, k) => v + (k === 0 ? -0.75 : k === 2 ? -0.1 : 0) * Math.sin(Math.PI * s),
      ),
    ),
  );
  skin(out, detail, rows, steel, { back: under });
  cap(
    out,
    'steel',
    [...rows[0].map(([x, , z]) => [x, z]), [-34.9, 5.7], [-34.7, 2.6]],
    (x, z) => 11.1 + (z - 2.6) * 0.058,
    under,
    { down: true },
  );
  plane(
    out,
    'steel',
    [
      [-34.9, 11.2, 5.75],
      [-34.9, 19.5, 5.75],
      [-35.2, 19.4, 5.5],
      [-35.8, 11.3, 6],
    ],
    steelLow,
  );
  plane(out, 'steel', [[-34.6, 11.2, 2.6], ...inner, [-34.6, 23.4, 2.6]], under);
  pane(out, detail, [-37.05, 13.3, 4.4], [-36.3, 16.2, 5.4], [0, 1], 0.32);
}

/** Lower sheets between the round room and the big southern wave. */
function middle(out, detail) {
  // Tapering sheet and the small one behind its north edge.
  const mid = (a, b, t, d) => lerp(a, b, t).map((v, k) => v + d[k]);
  const [tl, tr, bl, br] = [
    [-37.3, 12.2, -5.2],
    [-36.2, 12.3, -2.4],
    [-39.3, 0.1, -5.8],
    [-37.1, 1.1, -0.4],
  ];
  skin(
    out,
    detail,
    [
      [bl, mid(bl, br, 0.55, [-0.35, -0.2, 0]), br],
      [
        mid(tl, bl, 0.5, [0, 0, 0]),
        mid(mid(tl, bl, 0.5, [0, 0, 0]), mid(tr, br, 0.5, [0, 0, 0]), 0.55, [-0.2, 0, 0]),
        mid(tr, br, 0.5, [0, 0, 0]),
      ],
      [tl, lerp(tl, tr, 0.55), tr],
    ],
    steel,
    { back: under },
  );
  plane(
    out,
    'steel',
    [
      [-37.1, 0.4, -7.1],
      [-36.6, 0.5, -5],
      [-36, 5, -5],
      [-35.9, 5, -5.9],
    ],
    steel,
    under,
  );
  // Wall behind it, folding forward to the wide shield over the light well.
  const foldTop = [-36.3, 7.1, -0.9],
    foldFoot = [-36.9, -1.8, 0.2];
  skin(
    out,
    detail,
    [
      [[-34.8, -1.9, -7.7], foldFoot],
      [[-34.4, 7.1, -5.3], foldTop],
    ],
    steelLow,
  );
  plane(
    out,
    'steel',
    [foldFoot, [-40.6, -1.9, 4.4], [-39, 7.1, 3.4], [-36.1, 5.6, 0], foldTop],
    steelLow,
    under,
  );
  const shield = [
    [-40.75, -1.95, 4.4],
    [-40.65, -1.95, 9.3],
    [-38, 7.1, 6.3],
    [-39.1, 7.1, 3.4],
  ];
  skin(
    out,
    detail,
    [
      [shield[0], shield[1]],
      [shield[3], shield[2]],
    ],
    steel,
    { back: under },
  );
  plane(
    out,
    'steel',
    [
      [-40.95, -4.4, 4.4],
      [-41.15, -4.4, 7.6],
      [-40.85, -1.95, 7.1],
      [-40.8, -1.95, 4.4],
    ],
    steel,
    under,
  );
  // Ledge between the shield and the wall above it.
  cap(
    out,
    'steel',
    [
      [-39.1, 3.4],
      [-38, 6.3],
      [-36, 8.7],
      [-34.6, 8],
      [-34.6, -0.4],
      [-36.3, -0.9],
    ],
    7.1,
    steelLow,
  );
  cap(
    out,
    'steel',
    [
      [-39.1, 3.4],
      [-38, 6.3],
      [-36, 8.7],
      [-34.6, 8],
      [-34.6, -0.4],
      [-36.3, -0.9],
    ],
    7.1,
    under,
    { down: true },
  );
  // Folded underside that hangs below the round room.
  plane(
    out,
    'steel',
    [
      [-34.8, -1.9, -7.7],
      [-33.2, 5, -10.4],
      [-37.8, 5, -6.4],
      [-37.4, 5, -5.4],
      foldFoot,
    ].reverse(),
    steelLow,
    under,
  );
  plane(
    out,
    'steel',
    [
      [-34.8, -1.9, -7.7],
      [-32.2, 0.2, -9.4],
      [-32.4, 5, -13.4],
      [-33.2, 5, -10.4],
    ].reverse(),
    steelLow,
    under,
  );
  cap(
    out,
    'concrete',
    [
      [-34.8, -7.7],
      [-36.9, 0.2],
      [-37, 10.2],
      [-29, 10.2],
      [-29, -9.4],
      [-32.2, -9.4],
    ],
    -1.85,
    concrete,
    { down: true },
  );
  // Leaning strip beside the big wave.
  plane(
    out,
    'steel',
    [
      [-37.7, 7.1, 8.3],
      [-36.9, 7.1, 9.7],
      [-36, 14.3, 9.2],
      [-36.45, 14.3, 8.3],
    ],
    steel,
    under,
  );
  pane(out, detail, [-35.6, 7.3, 10.1], [-36.2, 11, 11.3], [0, 1], 0.5);
}

/** Round shaft and wave at the southwest corner. */
function south(out, detail) {
  // Upper shaft; it runs on round the corner as a sheet in front of the brick wall.
  const upper = detail
    ? round(
        detail,
        [
          [-35.1, 10.8],
          [-36.5, 11],
          [-38, 11.8],
          [-39.3, 13],
          [-40.1, 14.4],
          [-40.1, 15.8],
          [-39.3, 17.4],
          [-38, 18.7],
          [-36.6, 19.2],
          [-35, 18.5],
          [-33, 17.7],
          [-29, 17.7],
          [-25.2, 17.4],
        ],
        2,
      )
    : [
        [-35.1, 10.8],
        [-38, 11.8],
        [-40.1, 14.4],
        [-39.3, 17.4],
        [-36.6, 19.2],
        [-33, 17.7],
        [-25.2, 17.4],
      ];
  const top = (x) => (x < -34 ? 17.4 : 17.4 - ((x + 34) / 8.8) * 1.5),
    low = (x) => (x < -35.5 ? 12 : 12 - ((x + 35.5) / 10.3) * 1.7);
  skin(
    out,
    detail,
    [upper.map(([x, z]) => [x, low(x), z]), upper.map(([x, z]) => [x, top(x), z])],
    steel,
  );
  const end = [-25.2, 15.6];
  plane(
    out,
    'steel',
    [
      [-25.2, low(-25.2), 17.4],
      [-25.2, low(-25.2), 15.6],
      [-25.2, top(-25.2), 15.6],
      [-25.2, top(-25.2), 17.4],
    ],
    steelLow,
  );
  cap(out, 'steel', [...upper, end, [-34.6, 15.6]], (x) => top(x), steelLow);
  cap(
    out,
    'steel',
    [...upper.filter(([x, z]) => x > -36 && z > 15.6), end, [-35.8, 15.6]],
    (x) => low(x),
    under,
    { down: true },
  );
  pane(out, detail, [-40.15, 13, 14.6], [-40.05, 16.2, 15.8], [0, 1], 0.14);

  // Wave: a round wall above, a scoop that swells outwards below.
  const wave = [
    [
      [-36, 7.1, 10.4],
      [-37.2, 7.1, 11.5],
      [-39, 7.1, 12.8],
      [-40.8, 7.1, 14],
      [-42.3, 7.1, 15],
      [-43.1, 7.1, 16.4],
      [-42.8, 7.1, 18],
    ],
    [
      [-36, 12.2, 10.4],
      [-37.2, 12.2, 11.5],
      [-39, 12.2, 12.8],
      [-40.8, 12.2, 14],
      [-42.3, 12.2, 15],
      [-43.1, 12.2, 16.3],
      [-42.8, 12.2, 17.6],
    ],
  ];
  const scoop = [
    [
      [-40.6, -1, 9.6],
      [-41.1, -1, 11.3],
      [-41.6, -1, 12.8],
      [-42.1, -1, 14.2],
      [-42.6, -1, 15.4],
      [-43, -1, 16.9],
      [-42.8, -1, 19.1],
    ],
    [
      [-42.1, 1, 9.6],
      [-42.3, 1, 11.3],
      [-42.4, 1, 12.8],
      [-42.6, 1, 14.1],
      [-42.8, 1, 15.3],
      [-43.1, 1, 16.8],
      [-42.8, 1, 18.8],
    ],
    [
      [-42.5, 2.6, 9.5],
      [-42.5, 2.6, 11.3],
      [-42.5, 2.6, 12.8],
      [-42.6, 2.6, 14.1],
      [-42.8, 2.6, 15.2],
      [-43.1, 2.6, 16.7],
      [-42.8, 2.6, 18.5],
    ],
    [
      [-41.8, 3.7, 9.4],
      [-42, 3.7, 11.2],
      [-42.1, 3.7, 12.8],
      [-42.4, 3.7, 14.1],
      [-42.8, 3.7, 15.2],
      [-43.1, 3.7, 16.6],
      [-42.8, 3.7, 18.3],
    ],
    [
      [-40.3, 5.1, 9.1],
      [-40.9, 5.1, 11],
      [-41.4, 5.1, 12.7],
      [-42, 5.1, 14],
      [-42.7, 5.1, 15.1],
      [-43.1, 5.1, 16.5],
      [-42.8, 5.1, 18.1],
    ],
    [
      [-37.9, 7.1, 8.3],
      [-38.9, 7.1, 10.5],
      [-40, 7.1, 12.4],
      [-41.2, 7.1, 13.9],
      [-42.4, 7.1, 15],
      [-43.1, 7.1, 16.4],
      [-42.8, 7.1, 18],
    ],
  ];
  const cols = detail ? [0, 1, 2, 3, 4, 5, 6] : [0, 2, 4, 5, 6],
    levels = detail ? scoop : [scoop[0], scoop[2], scoop[5]];
  const high = net(
      detail,
      wave.map((r) => cols.map((i) => r[i])),
      2,
    ),
    swell = net(
      detail,
      levels.map((r) => cols.map((i) => r[i])),
      2,
      2,
    );
  // Both end in a narrow side that meets the flat corner wall.
  for (const r of [...high, ...swell]) {
    const [, y, z] = r[r.length - 1];
    r.push([-42.3, y, z + 0.04]);
  }
  skin(out, detail, high, steelLow);
  skin(out, detail, swell, steelLow, { step: 0.9 });
  plane(out, 'steel', [[-35.9, 7.1, 8.7], [-35.9, -1, 9.6], ...swell.map((r) => r[0])], steel);
  const plan = (r) => r.map(([x, , z]) => [x, z]);
  cap(
    out,
    'steel',
    [
      ...plan(swell[swell.length - 1]).slice(0, -3),
      ...plan(high[0]).slice(0, -3).reverse(),
      [-35.9, 8.7],
    ],
    7.08,
    steelLow,
  );
  cap(
    out,
    'steel',
    plan(swell[0]).concat([
      [-42.3, 19.1],
      [-36, 19.1],
      [-36, 9.6],
    ]),
    -0.95,
    under,
    { down: true },
  );
  // Flat corner walls.
  const flat = [
    [-42.35, 17],
    [-42.35, 22.2],
    [-35.8, 21],
    [-35.8, 15.6],
  ];
  skin(out, detail, rise(flat, -1, 12.2), steel);
  cap(out, 'steel', [...plan(high[1]), ...flat.slice(1), [-35, 15.6], [-35, 10.4]], 12.2, steelLow);
  pane(out, detail, [-42.35, 7.2, 18.35], [-42.35, 10.1, 18.95], [0, 1]);
  pane(out, detail, [-42.35, 0.1, 19.3], [-42.35, 3.1, 19.95], [0, 1]);
  // Brick between the steel corner and the galleries, below the folded wall.
  quad4(
    out,
    'brick',
    [-35.8, G, 15.6],
    [-27.8, G, 15.6],
    [-27.8, 11, 15.6],
    [-35.8, 11, 15.6],
    brick,
  );
  // Box that stands out from the brick on the south side, with a pointed sheet below.
  block(out, 'steel', [-33.2, 15.5, -19.7, 17.95], 4.2, 10.1, steel, {
    roof: 'steel',
    bottom: true,
  });
  plane(
    out,
    'steel',
    [
      [-33.2, -0.6, 18.2],
      [-27.3, -2.2, 17],
      [-33, 6.3, 18.1],
    ],
    steel,
    under,
  );
}

/** Leaning wall round the light well and the steel base of the corner. */
function foot(out, detail) {
  const low = [
      [-40.3, G, -4.9],
      [-41.3, G, 10.2],
    ],
    high = [
      [-40.6, -2.05, -4.9],
      [-41.6, -1.95, 10.2],
    ];
  skin(out, detail, [low, high], steelLow);
  const corner = [
    [-41.645, 10.2],
    [-42.35, 17.8],
    [-42.35, 22.2],
    [-35.75, 21.05],
    [-32.3, 19.4],
    [-32.3, 15.6],
  ];
  skin(
    out,
    detail,
    [corner.map(([x, z], i) => [i ? x : -41.3, G, z]), corner.map(([x, z]) => [x, -1, z])],
    steelLow,
  );
  cap(out, 'steel', [...corner, [-33.9, 10.2]], -1, steelLow);
  const inner = (p) => [p[0] + 0.35, p[1], p[2]];
  plane(out, 'concrete', [inner(low[1]), inner(low[0]), inner(high[0]), inner(high[1])], concrete);
  plane(out, 'steel', [high[0], high[1], inner(high[1]), inner(high[0])], steel);
  plane(out, 'steel', [inner(low[0]), low[0], high[0], inner(high[0])], steel);
  skin(
    out,
    detail,
    [
      [
        [-33.9, G, 10.2],
        [-41.3, G, 10.2],
      ],
      [
        [-33.9, -1, 10.2],
        [-41.6, -1, 10.2],
      ],
    ],
    concrete,
    { slot: 'concrete', seams: false },
  );
}
