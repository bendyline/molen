/** Dublin Castle on its mapped outlines: two yards, clock tower, gates, round towers, chapel, garden. */
import './install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import earcut from 'earcut';
import { normalFor } from './authored-structure-mesh.mjs';

const bundle = (name) =>
  JSON.parse(
    readFileSync(
      new URL(
        `../../../content/worldgen/source/places/gc/gc7/dublin_castle/${name}`,
        import.meta.url,
      ),
    ),
  );
const frame = bundle('map-frame.json');
/** Plan points are metres in the model frame, levels metres above Ordnance Datum Malin Head. */
const K = frame.controls;
const H = (level) => level - K.datum;
export const dublinPalette = {
  stone: '#b4ac9b',
  trim: '#d2cab8',
  rubble: '#a29a8a',
  granite: '#d9d7cd',
  brick: '#b07860',
  redbrick: '#a5614c',
  panel: '#8a5140',
  stock: '#a8977c',
  roof: '#68717a',
  lead: '#8f979c',
  copper: '#82b8a0',
  glass: '#46586c',
  bars: '#e4e0d4',
  door: '#35506e',
  dark: '#3d4247',
  red: '#c2563c',
  yellow: '#ecd06a',
  green: '#83a392',
  blue: '#a3bfd6',
  pink: '#d8aca0',
  cream: '#e6d9ba',
  grass: '#8aa065',
  paving: '#a59d90',
};
const colors = Object.fromEntries(
  Object.entries(dublinPalette).map(([key, hex]) => [
    key,
    hex
      .slice(1)
      .match(/../g)
      .map((v) => {
        const s = parseInt(v, 16) / 255;
        return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      }),
  ]),
);
/** Which shared surface carries a colour. */
const SLOT = {
  brick: 'brick',
  redbrick: 'brick',
  panel: 'brick',
  stock: 'brick',
  roof: 'slate',
  lead: 'slate',
  copper: 'patina',
  glass: 'glass',
  dark: 'glass',
  door: 'plaster',
  bars: 'plaster',
  red: 'plaster',
  yellow: 'plaster',
  green: 'plaster',
  blue: 'plaster',
  pink: 'plaster',
  cream: 'plaster',
  grass: 'foliage',
};
const slotOf = (col) => SLOT[col] ?? 'limestone';

/** A frame turned about the vertical axis; +x runs along a wall, +z points out of it. */
function local(o, x, z, angle = 0) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const rot = ([u, y, v]) => [c * u + s * v, y, -s * u + c * v];
  return {
    addTriangle: (slot, ref, p, n, uv, col) =>
      o.addTriangle(
        slot,
        ref,
        p.map((v) => {
          const q = rot(v);
          return [q[0] + x, q[1], q[2] + z];
        }),
        rot(n),
        uv,
        col,
      ),
  };
}
/** Flat convex face, turned to look along target when one is given. */
function face(o, points, col = 'stone', target) {
  let p = points;
  if (target) {
    // Area vector of the whole outline, so that points in line do not mislead it.
    const n = [0, 0, 0];
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      for (const k of [0, 1, 2])
        n[k] += a[(k + 1) % 3] * b[(k + 2) % 3] - a[(k + 2) % 3] * b[(k + 1) % 3];
    });
    if (n.reduce((s, v, i) => s + v * target[i], 0) < 0) p = [...p].reverse();
  }
  for (let i = 1; i < p.length - 1; i++) {
    const t = [p[0], p[i], p[i + 1]],
      n = normalFor(...t);
    if (Math.hypot(...n) < 0.5) continue;
    const axis = Math.abs(n[1]) > 0.7 ? 1 : Math.abs(n[0]) > Math.abs(n[2]) ? 0 : 2;
    o.addTriangle(
      slotOf(col),
      'palette:#ffffff',
      t,
      n,
      t.map((v) => (axis === 1 ? [v[0], v[2]] : axis === 0 ? [v[2], v[1]] : [v[0], v[1]])),
      colors[col],
    );
  }
}
/** Level plate over a ring with holes. */
function slab(o, loops, y, col) {
  const p = loops.flat(),
    holes = [];
  let total = loops[0].length;
  for (let i = 1; i < loops.length; i++) {
    holes.push(total);
    total += loops[i].length;
  }
  const ids = earcut(p.flat(), holes, 2);
  for (let i = 0; i < ids.length; i += 3)
    face(
      o,
      ids.slice(i, i + 3).map((j) => [p[j][0], y, p[j][1]]),
      col,
      [0, 1, 0],
    );
}
const turned = (ring) =>
  ring.reduce((s, a, i) => {
    const b = ring[(i + 1) % ring.length];
    return s + a[0] * b[1] - b[0] * a[1];
  }, 0) > 0
    ? [...ring].reverse()
    : ring;
/** Upright walls round a ring, looking outward (or into the ring for a light well). */
function walls(o, ring, y0, y1, col, inward = false) {
  const p = inward ? [...turned(ring)].reverse() : turned(ring);
  for (let i = 0; i < p.length; i++) wall(o, p[i], p[(i + 1) % p.length], y0, y1, col);
}
/** One upright wall; from outside it runs from a on the left to b on the right. */
function wall(o, a, b, y0, y1, col) {
  face(
    o,
    [
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
    ],
    col,
    [a[1] - b[1], 0, b[0] - a[0]],
  );
}
/** Frame on a wall: origin at its middle, x from a to b, z outward. */
function along(o, a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  return {
    length: Math.hypot(dx, dz),
    q: local(o, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx)),
  };
}
/** Block in a local frame, without the faces nobody sees. */
function block(o, x0, x1, y0, y1, z0, z1, col, { back = false, bottom = false, top = true } = {}) {
  const f = (p, n) => face(o, p, col, n);
  f(
    [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z1],
    ],
    [0, 0, 1],
  );
  f(
    [
      [x0, y0, z0],
      [x0, y0, z1],
      [x0, y1, z1],
      [x0, y1, z0],
    ],
    [-1, 0, 0],
  );
  f(
    [
      [x1, y0, z0],
      [x1, y0, z1],
      [x1, y1, z1],
      [x1, y1, z0],
    ],
    [1, 0, 0],
  );
  if (top)
    f(
      [
        [x0, y1, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      [0, 1, 0],
    );
  if (bottom)
    f(
      [
        [x0, y0, z0],
        [x1, y0, z0],
        [x1, y0, z1],
        [x0, y0, z1],
      ],
      [0, -1, 0],
    );
  if (back)
    f(
      [
        [x0, y0, z0],
        [x1, y0, z0],
        [x1, y1, z0],
        [x0, y1, z0],
      ],
      [0, 0, -1],
    );
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a, b) => mix(a, b, 0.5);
/**
 * Pitched roof over four corners: p0-p1 and p2-p3 are the eaves, the ridge runs between the middles
 * of the short sides, set in by `inset` metres at each end (0 leaves a gable in the wall's colour).
 */
function pitched(o, [p0, p1, p2, p3], eaves, ridge, inset = [0, 0], col = 'roof', gable = 'brick') {
  const m0 = mid(p3, p0),
    m1 = mid(p1, p2),
    len = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]);
  const r0 = mix(m0, m1, inset[0] / len),
    r1 = mix(m1, m0, inset[1] / len);
  const at = (p, y) => [p[0], y, p[1]],
    c = mid(m0, m1);
  const out = (a, b) => {
    const m = mid(a, b);
    return [m[0] - c[0], 0.001, m[1] - c[1]];
  };
  face(o, [at(p0, eaves), at(p1, eaves), at(r1, ridge), at(r0, ridge)], col, [0, 1, 0]);
  face(o, [at(p2, eaves), at(p3, eaves), at(r0, ridge), at(r1, ridge)], col, [0, 1, 0]);
  face(
    o,
    [at(p3, eaves), at(p0, eaves), at(r0, ridge)],
    inset[0] ? col : gable,
    inset[0] ? [0, 1, 0] : out(p3, p0),
  );
  face(
    o,
    [at(p1, eaves), at(p2, eaves), at(r1, ridge)],
    inset[1] ? col : gable,
    inset[1] ? [0, 1, 0] : out(p1, p2),
  );
}
/** Roof slope between an eaves line and a ridge line with as many points. */
function slope(o, eave, ridge, y0, y1, col = 'roof') {
  for (let i = 1; i < eave.length; i++)
    face(
      o,
      [
        [eave[i - 1][0], y0, eave[i - 1][1]],
        [eave[i][0], y0, eave[i][1]],
        [ridge[i][0], y1, ridge[i][1]],
        [ridge[i - 1][0], y1, ridge[i - 1][1]],
      ],
      col,
      [0, 1, 0],
    );
}
const circle = (r, n, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n + turn;
    return [r * Math.sin(a), r * Math.cos(a)];
  });
/** Turned body from rings of [level, radius]. */
function drum(o, rings, n, col, { cap = true, turn = 0 } = {}) {
  for (let j = 1; j < rings.length; j++) {
    const [lo, r0] = rings[j - 1],
      [hi, r1] = rings[j],
      a = circle(r0, n, turn),
      b = circle(r1, n, turn);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      face(
        o,
        [
          [a[i][0], lo, a[i][1]],
          [a[k][0], lo, a[k][1]],
          [b[k][0], hi, b[k][1]],
          [b[i][0], hi, b[i][1]],
        ],
        col,
        lo === hi
          ? [0, r1 < r0 ? 1 : -1, 0]
          : [
              (a[i][0] + a[k][0]) * Math.sign(hi - lo),
              (r0 - r1) * 1.5,
              (a[i][1] + a[k][1]) * Math.sign(hi - lo),
            ],
      );
    }
  }
  if (cap && rings.at(-1)[1] > 0.02)
    slab(o, [circle(rings.at(-1)[1], n, turn)], rings.at(-1)[0], col);
}
/** Outline of an opening: square, round-headed or pointed. */
function opening(x, y, w, h, kind, n = 4) {
  const p = [
    [x - w / 2, y],
    [x + w / 2, y],
  ];
  if (kind === 'arch') {
    const k = Math.max(3, n);
    for (let i = 0; i <= k; i++) {
      const a = (i * Math.PI) / k;
      p.push([x + (Math.cos(a) * w) / 2, y + h - w / 2 + (Math.sin(a) * w) / 2]);
    }
  } else if (kind === 'point')
    p.push(
      [x + w / 2, y + h - w * 0.75],
      [x + w * 0.3, y + h - w * 0.25],
      [x, y + h],
      [x - w * 0.3, y + h - w * 0.25],
      [x - w / 2, y + h - w * 0.75],
    );
  else p.push([x + w / 2, y + h], [x - w / 2, y + h]);
  return p;
}
/**
 * Window on a wall frame. Level 1 is the dark pane, level 2 adds the stone surround, level 3 the
 * glazing bars and a surround that stands out from the wall.
 */
function windowAt(
  o,
  x,
  y,
  w,
  h,
  d,
  { kind = 'rect', frame: rim = 'trim', col = 'glass', border = 0.2 } = {},
) {
  const shape = opening(x, y, w, h, d > 1 ? kind : 'rect', d > 2 ? 6 : 2),
    big = opening(
      x,
      y - (d > 2 ? 0 : 0.2),
      w + border * 2,
      h + border + (d > 2 ? 0 : 0.2),
      kind,
      d > 2 ? 6 : 2,
    ),
    at = (p, z) => p.map(([u, v]) => [u, v, z]);
  face(o, at(shape, d === 2 ? 0.11 : 0.07), col, [0, 0, 1]);
  if (d === 2 && rim) face(o, at(big, 0.07), rim, [0, 0, 1]);
  if (d < 3) return;
  if (rim) {
    const z = 0.17;
    for (let i = 1; i < shape.length; i++) {
      const j = (i + 1) % shape.length,
        [a, b] = [big[i], big[j]];
      face(
        o,
        [
          [...shape[i], z],
          [...shape[j], z],
          [...b, z],
          [...a, z],
        ],
        rim,
        [0, 0, 1],
      );
      face(
        o,
        [
          [...a, 0],
          [...b, 0],
          [...b, z],
          [...a, z],
        ],
        rim,
        [b[1] - a[1], a[0] - b[0], 0],
      );
      face(
        o,
        [
          [...shape[i], 0.07],
          [...shape[j], 0.07],
          [...shape[j], z],
          [...shape[i], z],
        ],
        rim,
        [a[1] - b[1], b[0] - a[0], 0],
      );
    }
    block(o, x - w / 2 - border, x + w / 2 + border, y - 0.2, y, 0, 0.22, rim, { bottom: true });
  }
  if (col === 'glass' && w > 0.8) {
    const bar = (x0, x1, y0, y1) =>
      face(
        o,
        at(
          [
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1],
          ],
          0.11,
        ),
        'bars',
        [0, 0, 1],
      );
    const top = kind === 'rect' ? y + h : y + h - w * (kind === 'arch' ? 0.12 : 0.5);
    for (const s of w > 1.7 ? [-0.25, 0, 0.25] : [-1 / 6, 1 / 6])
      bar(x + s * w - 0.035, x + s * w + 0.035, y, top);
    const rows = Math.max(2, Math.round(h / 0.75)),
      last = kind === 'rect' ? y + h : y + h - w / 2;
    for (let i = 1; i < rows; i++) {
      const v = y + (i * h) / rows;
      if (v < last) bar(x - w / 2, x + w / 2, v - 0.035, v + 0.035);
    }
  }
}
/** Projecting course along a wall; it runs past both ends by its own depth and so meets the next one. */
function course(q, length, y0, y1, depth, col, { back = false, ends = false } = {}) {
  const [a, b] = [-length / 2 - depth, length / 2 + depth];
  face(
    q,
    [
      [a, y0, depth],
      [b, y0, depth],
      [b, y1, depth],
      [a, y1, depth],
    ],
    col,
    [0, 0, 1],
  );
  face(
    q,
    [
      [a, y1, 0],
      [b, y1, 0],
      [b, y1, depth],
      [a, y1, depth],
    ],
    col,
    [0, 1, 0],
  );
  face(
    q,
    [
      [a, y0, 0],
      [b, y0, 0],
      [b, y0, depth],
      [a, y0, depth],
    ],
    col,
    [0, -1, 0],
  );
  if (back)
    face(
      q,
      [
        [a, y1 - 0.15, 0],
        [b, y1 - 0.15, 0],
        [b, y1, 0],
        [a, y1, 0],
      ],
      col,
      [0, 0, -1],
    );
  if (ends)
    for (const x of [a, b])
      face(
        q,
        [
          [x, y0, 0],
          [x, y0, depth],
          [x, y1, depth],
          [x, y1, 0],
        ],
        col,
        [x, 0, 0],
      );
}
/**
 * Window rows, courses and cornices of the campus fronts. Levels are shares of the wall height from
 * the yard to the top, read from photographs; the walls themselves have surveyed heights.
 */
const STYLES = {
  // Upper Yard: round-headed ground floor, tall first floor, cornice, small attic.
  yard: {
    bay: 3.75,
    rows: [
      { y: 0.075, h: 0.205, w: 1.25, kind: 'arch' },
      { y: 0.385, h: 0.245, w: 1.25 },
      { y: 0.775, h: 0.135, w: 1.1 },
    ],
    courses: [
      { y: 0.335, h: 0.03, out: 0.12 },
      { y: 0.69, h: 0.05, out: 0.45 },
      { y: 0.968, h: 0.032, out: 0.3 },
    ],
  },
  // Plain brick fronts: treasury, stores, backs of the ranges.
  plain: {
    bay: 3.6,
    rows: [
      { y: 0.09, h: 0.17, w: 1.15 },
      { y: 0.4, h: 0.19, w: 1.15 },
      { y: 0.74, h: 0.14, w: 1.1 },
    ],
    courses: [{ y: 0.965, h: 0.035, out: 0.3 }],
  },
  // State Apartments towards the garden: pale granite in three storeys.
  granite: {
    bay: 3.3,
    rows: [
      { y: 0.05, h: 0.17, w: 1.25 },
      { y: 0.4, h: 0.23, w: 1.25, hood: true },
      { y: 0.76, h: 0.13, w: 1.15 },
    ],
    courses: [
      { y: 0.335, h: 0.02, out: 0.12 },
      { y: 0.675, h: 0.025, out: 0.2 },
      { y: 0.95, h: 0.05, out: 0.4 },
    ],
  },
  // Long exhibition wall of the library: tall panels instead of windows.
  brickwall: {
    bay: 6,
    rows: [
      { y: 0.56, h: 0.27, w: 5.2, col: 'panel' },
      { y: 0.16, h: 0.29, w: 5.2, col: 'panel' },
    ],
    courses: [
      { y: 0.49, h: 0.03, out: 0.06 },
      { y: 0.965, h: 0.035, out: 0.3 },
    ],
  },
  glazed: {
    bay: 1.2,
    rows: [
      { y: 0.03, h: 0.42, w: 0.95 },
      { y: 0.5, h: 0.42, w: 0.95 },
    ],
    courses: [],
  },
  painted: {
    bay: 4.4,
    rows: [
      { y: 0.5, h: 0.16, w: 1.25 },
      { y: 0.16, h: 0.13, w: 1.2 },
    ],
    courses: [],
  },
};
/** Dress one front of a block. `skip` leaves out bays (doors, porticos, joints with other blocks). */
function front(o, a, b, y0, y1, style, d, { trim = 'trim', skip, bays, rows, margin = 0 } = {}) {
  const s = STYLES[style],
    { q, length } = along(o, a, b),
    h = y1 - y0,
    n = bays ?? Math.max(1, Math.round((length - margin * 2) / s.bay));
  if (!d) return;
  for (const c of s.courses)
    if (d > 1 || c.out > 0.4)
      course(q, length, y0 + c.y * h, y0 + (c.y + c.h) * h, c.out, trim, { ends: d > 2 });
  for (const [r, row] of (rows ?? s.rows).entries())
    for (let i = 0; i < n; i++) {
      if (skip?.(i, r, n)) continue;
      const x = -length / 2 + margin + ((i + 0.5) * (length - margin * 2)) / n;
      windowAt(q, x, y0 + row.y * h, row.w, row.h * h, d, {
        kind: row.kind,
        frame: row.col ? null : trim,
        col: row.col,
      });
      if (row.hood && d > 2)
        block(
          q,
          x - row.w / 2 - 0.3,
          x + row.w / 2 + 0.3,
          y0 + (row.y + row.h) * h + 0.25,
          y0 + (row.y + row.h) * h + 0.45,
          0,
          0.32,
          trim,
          { bottom: true },
        );
    }
}
/** Low pediment on a wall frame: a triangle in front, two slopes back to the wall or roof. */
function pediment(o, half, y, top, front0, back, col = 'trim', d = 3) {
  face(
    o,
    [
      [-half, y, front0],
      [half, y, front0],
      [0, top, front0],
    ],
    col,
    [0, 0, 1],
  );
  for (const s of [-1, 1])
    face(
      o,
      [
        [s * half, y, back],
        [s * half, y, front0],
        [0, top, front0],
        [0, top, back],
      ],
      col,
      [s, 1, 0],
    );
  if (d < 3) return;
  const k = 0.35 / Math.hypot(half, top - y);
  for (const s of [-1, 1]) {
    const lo = [s * half, y],
      hi = [0, top],
      drop = (Math.hypot(half, top - y) * k) / (half / Math.hypot(half, top - y));
    face(
      o,
      [
        [...lo, front0 + 0.18],
        [...hi, front0 + 0.18],
        [hi[0], hi[1] - drop, front0 + 0.18],
        [lo[0] - s * half * k * 2.2, lo[1], front0 + 0.18],
      ],
      col,
      [0, 0, 1],
    );
    face(
      o,
      [
        [...lo, front0],
        [...hi, front0],
        [...hi, front0 + 0.18],
        [...lo, front0 + 0.18],
      ],
      col,
      [s, 1, 0],
    );
  }
}
/** Wall with round arches through it (or dark recesses), in a wall frame. `bays` are [x, width]. */
function arcade(
  o,
  x0,
  x1,
  y0,
  y1,
  z0,
  z1,
  bays,
  spring,
  col,
  d,
  { inside = 'dark', open = false } = {},
) {
  const n = d > 1 ? 8 : 4;
  let left = x0;
  const sheet = (p) => {
    face(
      o,
      p.map(([x, y]) => [x, y, z1]),
      col,
      [0, 0, 1],
    );
    if (open)
      face(
        o,
        p.map(([x, y]) => [x, y, z0]),
        col,
        [0, 0, -1],
      );
  };
  for (const [x, w, rise = w / 2] of bays) {
    sheet([
      [left, y0],
      [x - w / 2, y0],
      [x - w / 2, y1],
      [left, y1],
    ]);
    const arc = Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI - (i * Math.PI) / n;
      return [x + (Math.cos(a) * w) / 2, spring + Math.sin(a) * rise];
    });
    for (let i = 0; i < n; i++) {
      sheet([arc[i], arc[i + 1], [arc[i + 1][0], y1], [arc[i][0], y1]]);
      face(
        o,
        [
          [...arc[i], z0],
          [...arc[i + 1], z0],
          [...arc[i + 1], z1],
          [...arc[i], z1],
        ],
        col,
        [x - (arc[i][0] + arc[i + 1][0]) / 2, spring - 0.2 - (arc[i][1] + arc[i + 1][1]) / 2, 0],
      );
    }
    for (const s of [-1, 1])
      face(
        o,
        [
          [x + (s * w) / 2, y0, z0],
          [x + (s * w) / 2, y0, z1],
          [x + (s * w) / 2, spring, z1],
          [x + (s * w) / 2, spring, z0],
        ],
        col,
        [-s, 0, 0],
      );
    if (!open)
      face(
        o,
        [
          [x - w / 2, y0, z0],
          [x + w / 2, y0, z0],
          ...[...arc].reverse().map(([u, v]) => [u, v, z0]),
        ],
        inside,
        [0, 0, 1],
      );
    left = x + w / 2;
  }
  sheet([
    [left, y0],
    [x1, y0],
    [x1, y1],
    [left, y1],
  ]);
}

/** Round dial or window with a rim. */
function dial(o, x, y, r, d, clock) {
  const n = d > 2 ? 16 : d > 1 ? 8 : 6,
    ring = (k, z) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i * 2 * Math.PI) / n;
        return [x + k * Math.sin(a), y + k * Math.cos(a), z];
      });
  face(o, ring(r, 0.08), clock ? 'bars' : 'glass', [0, 0, 1]);
  if (d < 2) return;
  const a = ring(r, 0.13),
    b = ring(r + 0.22, 0.13);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    face(o, [a[i], a[j], b[j], b[i]], 'trim', [0, 0, 1]);
  }
  const hand = (len, turn, w) => {
    const [s, c] = [Math.sin(turn), Math.cos(turn)];
    face(
      o,
      [
        [-w, 0],
        [w, 0],
        [w, len],
        [-w, len],
      ].map(([u, v]) => [x + u * c + v * s, y - u * s + v * c, 0.13]),
      'dark',
      [0, 0, 1],
    );
  };
  if (clock) {
    hand(r * 0.62, 5.2, 0.06);
    hand(r * 0.88, 1.05, 0.045);
  } else if (d > 2)
    for (let i = 0; i < 4; i++)
      face(
        o,
        [
          [-0.04, -r],
          [0.04, -r],
          [0.04, r],
          [-0.04, r],
        ].map(([u, v]) => [
          x + u * Math.cos((i * Math.PI) / 4) + v * Math.sin((i * Math.PI) / 4),
          y - u * Math.sin((i * Math.PI) / 4) + v * Math.cos((i * Math.PI) / 4),
          0.12,
        ]),
        'trim',
        [0, 0, 1],
      );
}
/** Castle Hall: brick block round a light well, stone loggia and pediment, clock tower with copper dome. */
function bedford(o, d) {
  const t = K.bedford,
    [fw, fe, be, bw] = t.ring,
    yard = H(t.yard),
    top = H(t.eaves),
    ridge = H(t.ridge),
    h = top - yard,
    floor = yard + h * t.floor;
  walls(o, t.ring, H(t.foot), floor, 'stone');
  walls(o, t.ring, floor, top, 'brick');
  slope(o, [fw, fe, be, bw, fw], [...t.ridgeRing, t.ridgeRing[0]], top, ridge);
  if (d) {
    slab(o, [t.ridgeRing, t.well], ridge, 'lead');
    walls(o, t.well, H(t.wellFloor), ridge, 'brick', true);
    slab(o, [t.well], H(t.wellFloor), 'paving');
  } else slab(o, [t.ridgeRing], ridge, 'lead');
  // Pedimented bay on the east side.
  if (d) {
    const [a, b] = t.eastBay,
      e = along(o, a, b);
    pediment(e.q, e.length / 2, top, top + 2, 0.06, -4, 'trim', d);
  }
  const f = along(o, fw, fe),
    q = f.q,
    half = f.length / 2,
    w = t.portico[1] / 2,
    x0 = t.portico[0],
    out = t.portico[2];
  const c = local(q, x0, 0);
  for (const [a, b] of [
    [fw, fe],
    [fe, be],
    [be, bw],
    [bw, fw],
  ]) {
    const e = along(o, a, b);
    if (d) course(e.q, e.length, top - h * 0.085, top, 0.4, 'trim');
    if (d > 1) course(e.q, e.length, floor - 0.12, floor + 0.12, 0.12, 'trim');
    if (d < 2 || a === fw) continue;
    const n = Math.round(e.length / 4.1);
    for (let i = 0; i < n; i++) {
      const x = -e.length / 2 + ((i + 0.5) * e.length) / n;
      windowAt(e.q, x, yard + h * 0.13, 1.15, h * 0.2, d);
      windowAt(e.q, x, floor + h * 0.08, 1.15, h * 0.25, d);
    }
  }
  if (d)
    for (const s of [-1, 1]) {
      const x = (s * half + x0 + s * w) / 2;
      windowAt(q, x, yard + h * 0.13, 1.35, h * 0.2, d, { border: 0.26 });
      windowAt(q, x, floor + h * 0.08, 1.35, h * 0.28, d, { border: 0.26 });
    }
  // Three-arched ground floor, open loggia above, pediment.

  if (d) {
    const arches = [-w * 0.6, 0, w * 0.6].map((x) => [x, w * 0.42]);
    arcade(c, -w, w, H(t.foot), floor, 0.02, out, arches, yard + h * 0.29, 'stone', d, {
      inside: d > 1 ? 'cream' : 'dark',
    });
    for (const s of [-1, 1])
      face(
        c,
        [
          [s * w, H(t.foot), 0],
          [s * w, H(t.foot), out],
          [s * w, top, out],
          [s * w, top, 0],
        ],
        'stone',
        [s, 0, 0],
      );
    for (const s of [-1, 1])
      face(
        c,
        [
          [s * (w - 0.2), floor, 0],
          [s * (w - 0.2), floor, out],
          [s * (w - 0.2), top, out],
          [s * (w - 0.2), top, 0],
        ],
        'cream',
        [-s, 0, 0],
      );
    for (const s of [-1, 1])
      face(
        c,
        [
          [s * (w - 0.2), floor, out],
          [s * w, floor, out],
          [s * w, top, out],
          [s * (w - 0.2), top, out],
        ],
        'stone',
        [0, 0, 1],
      );
    face(
      c,
      [
        [-0.55, yard, 0.08],
        [0.55, yard, 0.08],
        [0.55, yard + h * 0.27, 0.08],
        [-0.55, yard + h * 0.27, 0.08],
      ],
      'dark',
      [0, 0, 1],
    );
    block(c, -w - 0.14, w + 0.14, floor - 0.1, floor + 0.25, 0, out + 0.14, 'trim', {
      bottom: true,
    });
    // The loggia is dark at a distance and a cream wall with windows close up.
    face(
      c,
      [
        [-w + 0.6, floor + 0.25, 0.09],
        [w - 0.6, floor + 0.25, 0.09],
        [w - 0.6, top - h * 0.1, 0.09],
        [-w + 0.6, top - h * 0.1, 0.09],
      ],
      d > 1 ? 'cream' : 'dark',
      [0, 0, 1],
    );
    if (d > 1) {
      for (const x of [-w * 0.55, 0, w * 0.55])
        windowAt(local(c, 0, 0.09), x, floor + 0.55, 0.95, h * 0.22, d, {
          frame: 'bars',
          border: 0.14,
        });
      for (const x of [-w + 0.42, -w + 1.15, -w * 0.24, w * 0.24, w - 1.15, w - 0.42]) {
        const p = local(c, x, out - 0.32);
        drum(
          p,
          [
            [floor + 0.25, 0.31],
            [top - h * 0.14, 0.25],
          ],
          8,
          'trim',
          { cap: false },
        );
        block(p, -0.4, 0.4, top - h * 0.14, top - h * 0.1, -0.32, 0.32, 'trim', { bottom: true });
      }
    } else
      for (const x of [-w + 0.8, -w * 0.24, w * 0.24, w - 0.8])
        block(c, x - 0.3, x + 0.3, floor, top - h * 0.1, out - 0.6, out, 'trim');
  }
  block(c, -w, w, top - h * 0.1, top, 0, out + 0.12, 'trim', { bottom: true });
  pediment(c, w + 0.25, top, H(t.pediment), out + 0.18, -4.2, 'trim', d);
  // Clock tower.
  const g = local(o, ...t.tower, t.turn),
    b = t.base / 2;
  block(g, -b, b, ridge - 1.5, H(t.baseTop), -b, b, 'stone', { back: true });
  if (d)
    for (const [u, v, l, m] of [
      [0, b, b * 2, 0.01],
      [0, -b, b * 2, 0.01],
    ])
      block(
        local(g, 0, 0, v < 0 ? Math.PI : 0),
        u - l / 2 - 0.15,
        u + l / 2 + 0.15,
        H(t.baseTop) - 0.4,
        H(t.baseTop) + m,
        b - 0.01,
        b + 0.18,
        'trim',
        { bottom: true },
      );
  const turn = Math.PI / 8,
    r = t.radius,
    corniceY = H(t.cornice);
  if (d)
    drum(
      g,
      [
        [H(t.baseTop), r + 0.45],
        [H(t.plinth), r + 0.35],
        [H(t.plinth), r - 0.05],
      ],
      8,
      'stone',
      { turn, cap: false },
    );
  if (!d)
    drum(
      g,
      [
        [ridge, r],
        [corniceY, r],
        [corniceY, r + 0.4],
        [H(t.dome[0][0]), t.dome[0][1]],
      ],
      8,
      'stone',
      { turn, cap: false },
    );
  else
    drum(
      g,
      [
        [H(t.plinth), r],
        [corniceY - 0.7, r],
        [corniceY - 0.55, r + 0.45],
        [corniceY, r + 0.55],
        [corniceY, r - 0.1],
        [H(t.dome[0][0]), t.dome[0][1]],
      ],
      8,
      'stone',
      { turn, cap: false },
    );
  const dome = t.dome
    .filter((_, i) => d > 1 || i % 2 === 0 || i === t.dome.length - 1)
    .filter((_, i) => d || i !== 1);
  if (!d) dome[dome.length - 1] = [t.finial, 0.12];
  drum(
    g,
    dome.map(([level, k]) => [H(level), k]),
    [8, 8, 16, 24][d],
    'copper',
    { cap: false, turn },
  );
  if (d)
    drum(
      g,
      [
        [H(t.dome.at(-1)[0]) - 0.1, 0.24],
        [H(t.finial) - 0.8, 0.3],
        [H(t.finial), 0.05],
      ],
      d > 1 ? 8 : 4,
      'trim',
    );
  if (!d) return;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      k = r * Math.cos(turn),
      e = local(g, Math.sin(a) * k, Math.cos(a) * k, a),
      s = corniceY - 0.7 - H(t.plinth);
    windowAt(e, 0, H(t.plinth) + s * 0.17, 1.35, s * 0.4, d, { kind: 'arch', border: 0.16 });
    if (d > 1 || i % 2 === 0) dial(e, 0, H(t.plinth) + s * 0.77, 0.72, d, i % 2 === 0);
    if (d > 1) {
      const v = a + turn,
        p = local(g, Math.sin(v) * (r + 0.05), Math.cos(v) * (r + 0.05), v);
      drum(
        p,
        [
          [H(t.plinth) + s * 0.1, 0.27],
          [corniceY - 0.7, 0.23],
        ],
        6,
        'trim',
        { cap: false },
      );
      drum(
        local(g, Math.sin(v) * (r + 0.25), Math.cos(v) * (r + 0.25)),
        [
          [corniceY, 0.16],
          [corniceY + 0.5, 0.3],
          [corniceY + 0.75, 0.12],
          [corniceY + 1.1, 0.14],
        ],
        6,
        'trim',
      );
      block(e, -0.75, 0.75, H(t.plinth) + s * 0.06, H(t.plinth) + s * 0.16, 0, 0.3, 'trim');
    }
  }
  if (d > 1)
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      drum(
        local(g, u * (b - 0.35), v * (b - 0.35)),
        [
          [H(t.baseTop), 0.3],
          [H(t.baseTop) + 0.5, 0.3],
          [H(t.baseTop) + 1.1, 0.42],
          [H(t.baseTop) + 1.6, 0.14],
          [H(t.baseTop) + 1.9, 0.16],
        ],
        8,
        'trim',
      );
}
/** Gate of Fortitude or Justice: rusticated arch, broken segmental pediment, lead figure; brick links. */
function gate(o, t, d) {
  const { q, length } = along(o, ...t.front),
    half = length / 2,
    depth = t.depth,
    yard = H(t.yard),
    foot = H(t.foot),
    top = H(t.top),
    w = t.opening;
  const spring = yard + (top - yard) * 0.5;
  // The passage is open right through.
  const g = local(q, 0, -depth / 2);
  if (!d) {
    for (const s of [-1, 1])
      block(
        g,
        s < 0 ? -half : w / 2,
        s < 0 ? -w / 2 : half,
        foot,
        top + 1,
        -depth / 2,
        depth / 2,
        'stone',
        { back: true },
      );
    block(g, -w / 2, w / 2, spring + w / 2 - 0.4, top + 1, -depth / 2, depth / 2, 'stone', {
      back: true,
      bottom: true,
    });
    return;
  }
  arcade(g, -half, half, foot, top, -depth / 2, depth / 2, [[0, w]], spring, 'stone', d, {
    open: true,
  });
  for (const s of [-1, 1])
    face(
      g,
      [
        [s * half, foot, -depth / 2],
        [s * half, foot, depth / 2],
        [s * half, top, depth / 2],
        [s * half, top, -depth / 2],
      ],
      'stone',
      [s, 0, 0],
    );
  slab(
    g,
    [
      [
        [-half, -depth / 2],
        [half, -depth / 2],
        [half, depth / 2],
        [-half, depth / 2],
      ],
    ],
    top,
    'lead',
  );
  if (d) {
    for (const z of d > 1 ? [1, -1] : [1]) {
      const f = local(g, 0, (z * depth) / 2, z < 0 ? Math.PI : 0);
      block(f, -half - 0.25, half + 0.25, top - 0.75, top, 0, 0.35, 'trim', { bottom: true });
      if (d > 1)
        for (const s of [-1, 1])
          for (let i = 0; i < 5; i++) {
            const y = yard + 0.5 + (i * (top - yard - 1.6)) / 5;
            block(
              f,
              s > 0 ? w / 2 + 0.15 : -half + 0.02,
              s > 0 ? half - 0.02 : -w / 2 - 0.15,
              y,
              y + (top - yard) * 0.1,
              0,
              0.16,
              'stone',
              { bottom: true },
            );
          }
      if (d > 1)
        block(f, -0.32, 0.32, spring + w / 2 - 0.1, top - 0.75, 0, 0.28, 'trim', { bottom: true });
      // Two halves of a curved pediment, open in the middle.
      const back = d > 1 ? -depth / 2 : -depth;
      const arc = (u) =>
        top + 1.75 * Math.sqrt(Math.max(0, 1 - (u / (half + 0.35)) ** 2 * 0.96)) - 0.25;
      for (const s of [-1, 1]) {
        const us = Array.from(
          { length: d > 1 ? 5 : 3 },
          (_, i) => s * (half + 0.3 - (i * (half + 0.3) * 0.52) / (d > 1 ? 4 : 2)),
        );
        for (let i = 1; i < us.length; i++) {
          const [a, b] = [us[i - 1], us[i]];
          face(
            f,
            [
              [a, top, 0.3],
              [b, top, 0.3],
              [b, arc(b), 0.3],
              [a, arc(a), 0.3],
            ],
            'stone',
            [0, 0, 1],
          );
          face(
            f,
            [
              [a, arc(a), 0.3],
              [b, arc(b), 0.3],
              [b, arc(b), back],
              [a, arc(a), back],
            ],
            'trim',
            [0, 1, 0],
          );
        }
        const e = us.at(-1),
          u0 = us[0];
        face(
          f,
          [
            [u0, top, 0.3],
            [u0, top, back],
            [u0, arc(u0), back],
            [u0, arc(u0), 0.3],
          ],
          'trim',
          [s, 0, 0],
        );
        face(
          f,
          [
            [e, top, 0.3],
            [e, top, back],
            [e, arc(e), back],
            [e, arc(e), 0.3],
          ],
          'stone',
          [-s, 0, 0],
        );
      }
    }
    const p = local(g, 0, depth / 2 - 1);
    drum(
      p,
      [
        [top, 1.35],
        [top + 0.9, 0.75],
        [top + 1.5, 0.62],
        [top + 1.5, 0.75],
        [top + 1.75, 0.75],
      ],
      4,
      'trim',
      { turn: Math.PI / 4 },
    );
    figure(p, top + 1.75, H(t.figure) - top - 1.75, t.arms, d);
  }
  for (const s of t.links) {
    const e = along(o, ...s.front),
      y1 = H(s.top);
    block(e.q, -e.length / 2, e.length / 2, foot, y1, -s.depth, 0, 'brick', { back: true });
    if (!d) continue;
    block(e.q, -e.length / 2, e.length / 2, y1, y1 + 0.35, -s.depth - 0.1, 0.12, 'trim', {
      back: true,
      bottom: true,
    });
    windowAt(e.q, 0, yard, 1.3, 2.5, d, { col: 'door', border: 0.25 });
    if (d > 1) pediment(e.q, 1.15, yard + 2.95, yard + 3.6, 0.4, 0, 'trim', 1);
  }
}
/** Standing figure of about three metres with a spear or a pair of scales. */
function figure(o, y, h, arms, d) {
  const n = d > 2 ? 8 : 5;
  if (d < 2) {
    drum(
      o,
      [
        [y, 0.42],
        [y + h * 0.8, 0.38],
        [y + h, 0.12],
      ],
      4,
      'stone',
    );
    return;
  }
  drum(
    o,
    [
      [y, 0.42],
      [y + h * 0.45, 0.3],
      [y + h * 0.62, 0.38],
      [y + h * 0.8, 0.4],
      [y + h * 0.84, 0.13],
    ],
    n,
    'stone',
  );
  drum(
    o,
    [
      [y + h * 0.84, 0.1],
      [y + h * 0.88, 0.2],
      [y + h * 0.96, 0.2],
      [y + h, 0.08],
    ],
    n,
    'stone',
  );
  if (arms === 'spear') {
    block(o, -0.95, -0.3, y + h * 0.66, y + h * 0.74, -0.08, 0.08, 'stone', {
      back: true,
      bottom: true,
    });
    block(o, -0.98, -0.88, y, y + h * 1.35, -0.05, 0.05, 'stone', { back: true });
  } else {
    block(o, 0.3, 1, y + h * 0.7, y + h * 0.78, -0.08, 0.08, 'stone', { back: true, bottom: true });
    block(o, 0.62, 1.38, y + h * 0.62, y + h * 0.65, -0.03, 0.03, 'dark', {
      back: true,
      bottom: true,
    });
    for (const x of [0.66, 1.34])
      drum(
        local(o, x, 0),
        [
          [y + h * 0.44, 0.04],
          [y + h * 0.48, 0.17],
        ],
        6,
        'dark',
      );
    block(o, -0.6, -0.5, y + h * 0.4, y + h * 1.1, -0.04, 0.04, 'stone', { back: true });
  }
}

/** Record Tower: round rubble shaft, arcaded corbel table and battlements. */
function recordTower(o, d) {
  const t = K.record,
    q = local(o, ...t.center),
    n = [8, 12, 24, 32][d],
    corbel = H(t.corbel),
    walk = H(t.walk),
    top = H(t.top);
  drum(
    q,
    [
      [H(t.foot), t.radius + 0.25],
      [corbel, t.radius],
    ],
    n,
    'rubble',
    { cap: false },
  );
  drum(
    q,
    [
      [corbel, t.radius],
      [corbel + 1.3, t.crown],
      [walk + 0.7, t.crown],
    ],
    n,
    'rubble',
    { cap: false },
  );
  if (!d) {
    slab(q, [circle(t.crown, n)], walk + 0.7, 'lead');
    return;
  }
  // Wall walk behind the parapet, flat lead roof and rooflight.
  for (let i = 0; i < n; i++) {
    const a = circle(t.crown, n),
      b = circle(t.crown - 0.7, n),
      j = (i + 1) % n,
      at = (p, y) => [p[0], y, p[1]];
    face(
      q,
      [at(a[i], walk + 0.7), at(a[j], walk + 0.7), at(b[j], walk + 0.7), at(b[i], walk + 0.7)],
      'trim',
      [0, 1, 0],
    );
    face(
      q,
      [at(b[i], walk - 0.5), at(b[j], walk - 0.5), at(b[j], walk + 0.7), at(b[i], walk + 0.7)],
      'rubble',
      [-b[i][0] - b[j][0], 0, -b[i][1] - b[j][1]],
    );
  }
  slab(q, [circle(t.crown - 0.7, n)], walk - 0.5, 'lead');
  drum(
    q,
    [
      [walk - 0.5, 1.7],
      [walk + 0.2, 1.7],
      [walk + 0.9, 0.5],
    ],
    d > 1 ? 12 : 6,
    'lead',
  );
  const merlons = d > 1 ? 22 : 8;
  for (let i = 0; i < merlons; i++) {
    const a = (i * 2 * Math.PI) / merlons,
      f = local(q, Math.sin(a) * (t.crown - 0.35), Math.cos(a) * (t.crown - 0.35), a),
      w = (Math.PI * t.crown) / merlons;
    block(f, -w * 0.58, w * 0.58, walk + 0.7, top, -0.35, 0.36, 'rubble', { back: true });
  }
  if (d > 1)
    for (let i = 0; i < merlons * 1.5; i++) {
      // Dark arches between the corbels below the parapet.
      const a = ((i + 0.5) * 2 * Math.PI) / (merlons * 1.5),
        f = local(q, Math.sin(a) * t.radius, Math.cos(a) * t.radius, a);
      face(
        f,
        opening(0, corbel + 0.04, 0.72, 1.15, 'arch', 4).map(([x, y]) => [
          x,
          y,
          ((y - corbel) / 1.3) * (t.crown - t.radius) + 0.06,
        ]),
        'dark',
        [0, 0, 1],
      );
    }
  for (const [turn, up, w, h, kind] of t.windows) {
    const r = t.radius + 0.12;
    for (const u of kind === 'triple' ? [-1.05, 0, 1.05] : [0]) {
      const a = turn + u / r,
        f = local(q, Math.sin(a) * r, Math.cos(a) * r, a);
      windowAt(f, 0, H(up), w, h, d, { kind: kind === 'triple' ? 'rect' : kind, border: 0.16 });
    }
  }
}
/** Bermingham Tower: grey rubble drum with pointed windows and a low cone behind the parapet. */
function berminghamTower(o, d) {
  const t = K.bermingham,
    q = local(o, ...t.center),
    n = [8, 12, 24, 32][d];
  if (!d) {
    drum(
      q,
      [
        [H(t.foot), t.radius],
        [H(t.top), t.radius],
      ],
      n,
      'rubble',
      { cap: false },
    );
    drum(
      q,
      [
        [H(t.top), t.radius],
        [H(t.lantern), 2.1],
      ],
      n,
      'lead',
    );
    return;
  }
  drum(
    q,
    [
      [H(t.foot), t.radius + 0.5],
      [H(t.foot) + 4, t.radius],
      [H(t.top), t.radius],
    ],
    n,
    'rubble',
    { cap: false },
  );
  drum(
    q,
    [
      [H(t.top), t.radius],
      [H(t.top), t.radius - 0.55],
      [H(t.eaves), t.radius - 0.55],
    ],
    n,
    'trim',
    { cap: false },
  );
  drum(
    q,
    [
      [H(t.eaves), t.radius - 0.55],
      [H(t.cone), 2.2],
      [H(t.lantern), 2.1],
    ],
    n,
    'lead',
  );
  if (d)
    for (const [turn, up, w, h, kind] of t.windows) {
      const r = t.radius + 0.12;
      windowAt(local(q, Math.sin(turn) * r, Math.cos(turn) * r, turn), 0, H(up), w, h, d, {
        kind,
        border: 0.2,
      });
    }
}
/** Blue octagonal tower on the garden front. */
function octagonTower(o, d) {
  const t = K.octagon,
    ring = turned(t.ring),
    c = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
  walls(o, ring, H(t.foot), H(t.top), 'blue');
  slab(o, [ring], H(t.roof), 'lead');
  if (d > 1)
    walls(
      o,
      ring.map((p) => mix(p, c, 0.1)),
      H(t.roof),
      H(t.top),
      'blue',
      true,
    );
  if (d > 1) {
    const inner = ring.map((p) => mix(p, c, 0.1));
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length;
      face(
        o,
        [ring[i], ring[j], inner[j], inner[i]].map((p) => [p[0], H(t.top), p[1]]),
        'trim',
        [0, 1, 0],
      );
    }
  }
  if (!d) return;
  for (let i = 0; i < ring.length; i++) {
    const { q, length } = along(o, ring[i], ring[(i + 1) % ring.length]);
    if (length < 2.2) continue;
    if (d > 1)
      for (const u of [-0.32, 0, 0.32])
        block(
          q,
          (u - 0.1) * length,
          (u + 0.1) * length,
          H(t.top),
          H(t.top) + 0.6,
          -0.4,
          0.06,
          'blue',
          { back: true },
        );
    for (const up of t.windows) windowAt(q, 0, H(up), 1.1, 2, d, { kind: 'point', frame: 'bars' });
  }
}
/** Pinnacle: square shaft with a steep point. */
function pinnacle(o, x, z, y0, y1, y2, w, d, angle = 0) {
  const q = local(o, x, z, angle);
  if (d > 1) block(q, -w / 2, w / 2, y0, y1, -w / 2, w / 2, 'stone', { back: true, top: false });
  else y1 = y0;
  const c = [
    [-w / 2, -w / 2],
    [w / 2, -w / 2],
    [w / 2, w / 2],
    [-w / 2, w / 2],
  ].map(([u, v]) => [u * 1.25, v * 1.25]);
  for (let i = 0; i < 4; i++) {
    const a = c[i],
      b = c[(i + 1) % 4];
    face(
      q,
      [
        [a[0], y1, a[1]],
        [b[0], y1, b[1]],
        [0, y2, 0],
      ],
      'trim',
      [a[0] + b[0], 0.3, a[1] + b[1]],
    );
  }
  if (d > 2)
    face(
      q,
      c.map(([u, v]) => [u, y1, v]),
      'trim',
      [0, -1, 0],
    );
}
/** Battlements along a wall top in a wall frame. */
function battlement(q, x0, x1, y, h, d, col = 'stone', step = 1.5, thick = 0.5) {
  if (d < 2) return;
  const n = Math.max(1, Math.round((x1 - x0) / step)),
    w = (x1 - x0) / n;
  for (let i = 0; i < n; i++)
    block(q, x0 + (i + 0.22) * w, x0 + (i + 0.78) * w, y, y + h, -thick, 0.04, col, { back: true });
}
/** Chapel Royal: six pointed bays between buttresses with pinnacles, stepped east gable, twin towers. */
function chapel(o, d) {
  const t = K.chapel,
    [nw, ne, se, sw] = t.nave,
    foot = H(t.foot),
    eaves = H(t.eaves),
    parapet = H(t.parapet),
    ridge = H(t.ridge);
  walls(o, t.nave, foot, parapet, 'stone');
  const inset = (a, b, k) => {
    const { length } = along(o, a, b);
    return mix(a, b, k / length);
  };
  const a = [inset(nw, sw, 0.45), inset(ne, se, 0.45), inset(se, ne, 0.45), inset(sw, nw, 0.45)];
  pitched(o, a, eaves, ridge, [0, 0], 'roof', 'stone');
  // Gutter behind the parapets.
  slab(o, [t.nave], eaves, 'lead');
  const n = t.bays;
  for (const [p, r] of [
    [ne, nw],
    [sw, se],
  ]) {
    const { q, length } = along(o, p, r);
    for (let i = 0; i <= n; i++) {
      const x = -length / 2 + 0.45 + (i * (length - 0.9)) / n;
      if (d) {
        block(q, x - 0.42, x + 0.42, foot, H(t.buttress), 0, 1.15, 'stone');
        if (d > 1) block(q, x - 0.36, x + 0.36, H(t.buttress), parapet, 0, 0.6, 'stone');
      }
      if (d) pinnacle(q, x, 0.1, parapet, parapet + 1.6, H(t.pinnacle), 0.62, d);
      if (d && i < n) {
        const m = x + (length - 0.9) / n / 2;
        windowAt(q, m, H(t.window[0]), 1.75, t.window[1] - t.window[0], d, { kind: 'point' });
        if (d > 1) windowAt(q, m, H(t.crypt[0]), 1.3, t.crypt[1] - t.crypt[0], d, { kind: 'arch' });
        battlement(q, x + 0.5, x + (length - 0.9) / n - 0.5, parapet, 0.75, d, 'stone', 1.3);
      }
    }
    if (d > 1) course(q, length, H(t.window[0]) - 0.7, H(t.window[0]) - 0.4, 0.16, 'trim');
    if (d) course(q, length, parapet - 0.35, parapet, 0.14, 'trim', { ends: d > 2 });
  }
  // East front: stepped gable with cross, canopy niche, twin towers and porch.
  const east = along(o, se, ne),
    hw = east.length / 2,
    rise = ridge + 0.9 - parapet,
    steps = d > 1 ? 6 : 2;
  if (d)
    for (const [e, thick] of [
      [east, 0.7],
      [along(o, nw, sw), 0.7],
    ])
      for (let i = 0; i < steps; i++) {
        const w = hw * (1 - i / steps);
        block(
          e.q,
          -w,
          w,
          parapet + (rise * i) / steps,
          parapet + (rise * (i + 1)) / steps,
          -thick,
          0.02,
          'stone',
          { back: true },
        );
      }
  if (d) {
    block(east.q, -0.16, 0.16, ridge + 0.9, H(t.cross), -0.5, -0.2, 'trim', { back: true });
    if (d > 1)
      block(east.q, -0.6, 0.6, H(t.cross) - 0.95, H(t.cross) - 0.65, -0.5, -0.2, 'trim', {
        back: true,
        bottom: true,
      });
    windowAt(east.q, 0, H(t.window[0]) + 0.4, 3.2, t.window[1] - t.window[0] + 0.6, d, {
      kind: 'point',
    });
  }
  for (const ring of t.towers) {
    walls(o, ring, foot, H(t.tower), 'stone');
    slab(o, [ring], H(t.tower) - 0.02, 'lead');
    const p = turned(ring);
    for (let i = 0; i < 4; i++) {
      const e = along(o, p[i], p[(i + 1) % 4]);
      battlement(
        e.q,
        -e.length / 2 + 0.4,
        e.length / 2 - 0.4,
        H(t.tower),
        0.7,
        d,
        'stone',
        1.2,
        0.35,
      );
      if (d > 1)
        pinnacle(
          e.q,
          -e.length / 2 + 0.25,
          -0.25,
          H(t.tower),
          H(t.tower) + 0.9,
          H(t.tower) + 3,
          0.5,
          d,
        );
      if (d && e.length > 2.5) {
        windowAt(e.q, 0, H(t.tower) - 4.6, 0.9, 3, d, { kind: 'point', border: 0.15 });
        if (d > 1) windowAt(e.q, 0, foot + 3.2, 0.9, 2.2, d, { kind: 'point', border: 0.15 });
      }
    }
  }
  if (d) {
    walls(o, t.porch, foot, H(t.porchTop), 'stone');
    slab(o, [t.porch], H(t.porchTop), 'lead');
    const p = along(o, t.porch[0], t.porch[1]);
    face(
      p.q,
      opening(0, H(t.floor), 1.9, 3.2, 'point').map(([x, y]) => [x, y, 0.06]),
      'dark',
      [0, 0, 1],
    );
    battlement(
      p.q,
      -p.length / 2 + 0.2,
      p.length / 2 - 0.2,
      H(t.porchTop),
      0.7,
      d,
      'stone',
      1.1,
      0.35,
    );
  }
  if (!d) return;
  // Bellcote on the west gable.
  const west = along(o, nw, sw).q,
    base = ridge + 0.9;
  for (const x of [-0.95, 0.95])
    block(west, x - 0.3, x + 0.3, base - 0.6, base + 2, -0.75, 0, 'stone', { back: true });
  pitched(
    west,
    [
      [-1.35, 0.05],
      [-1.35, -0.8],
      [1.35, -0.8],
      [1.35, 0.05],
    ].map(([x, z]) => [x, z]),
    base + 2,
    base + 3,
    [0, 0],
    'stone',
    'stone',
  );
  face(
    west,
    [
      [-1.35, base + 2, 0.05],
      [-1.35, base + 2, -0.8],
      [1.35, base + 2, -0.8],
      [1.35, base + 2, 0.05],
    ],
    'stone',
    [0, -1, 0],
  );
  if (d > 1)
    drum(
      local(west, 0, -0.38),
      [
        [base + 0.7, 0.42],
        [base + 1.5, 0.2],
      ],
      6,
      'dark',
    );
}

/** Points of a smooth curve through the traced ones. */
function smooth(p, cuts) {
  if (cuts < 2) return p;
  const out = [p[0]];
  for (let i = 1; i < p.length; i++) {
    const [a, b, c, e] = [p[Math.max(0, i - 2)], p[i - 1], p[i], p[Math.min(p.length - 1, i + 1)]];
    for (let k = 1; k <= cuts; k++) {
      const t = k / cuts;
      out.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t * t * t),
        ),
      );
    }
  }
  return out;
}
/** Dubh Linn Garden: round lawn with the traced serpent paths and the low brick wall round it. */
function garden(o, d) {
  const g = K.garden,
    y = H(g.lawn),
    n = [12, 24, 48, 64][d],
    q = local(o, ...g.center),
    rim = circle(g.radius, n);
  slab(q, [rim], y, 'grass');
  walls(q, rim, H(g.foot), y, 'grass');
  if (!d) return;
  const half = d > 1 ? 0.22 : 0.3;
  for (const [k, path] of g.paths.entries()) {
    if (path.length < 3) continue;
    const p = smooth(
        d === 1 ? path.filter((_, i) => i % 10 === 0 || i === path.length - 1) : path,
        d - 1,
      ),
      up = y + 0.05 + (k % 5) * 0.004;
    const side = p.map((_, i) => {
      const a = p[Math.max(0, i - 1)],
        b = p[Math.min(p.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [((b[1] - a[1]) / l) * half, ((a[0] - b[0]) / l) * half];
    });
    for (let i = 1; i < p.length; i++)
      face(
        o,
        [
          [p[i - 1][0] + side[i - 1][0], up, p[i - 1][1] + side[i - 1][1]],
          [p[i][0] + side[i][0], up, p[i][1] + side[i][1]],
          [p[i][0] - side[i][0], up, p[i][1] - side[i][1]],
          [p[i - 1][0] - side[i - 1][0], up, p[i - 1][1] - side[i - 1][1]],
        ],
        'brick',
        [0, 1, 0],
      );
  }
  for (const arc of g.walls) {
    const m = Math.max(2, Math.round(((arc.to - arc.from) / (2 * Math.PI)) * n)),
      at = (r, a) => [g.center[0] + r * Math.sin(a), g.center[1] + r * Math.cos(a)];
    for (let i = 0; i < m; i++) {
      const [a, b] = [i / m, (i + 1) / m].map((t) => arc.from + (arc.to - arc.from) * t),
        [r0, r1] = [g.ring, g.ring + 0.45],
        top = H(arc.top),
        foot = H(g.foot);
      wall(o, at(r0, b), at(r0, a), foot, top, 'redbrick');
      wall(o, at(r1, a), at(r1, b), foot, top, 'redbrick');
      face(
        o,
        [at(r0, a), at(r1, a), at(r1, b), at(r0, b)].map((p) => [p[0], top, p[1]]),
        'trim',
        [0, 1, 0],
      );
    }
    for (const a of [arc.from, arc.to]) {
      const [p, r] = [at(g.ring, a), at(g.ring + 0.45, a)],
        s = a === arc.from ? -1 : 1;
      face(
        o,
        [
          [p[0], H(g.foot), p[1]],
          [r[0], H(g.foot), r[1]],
          [r[0], H(arc.top), r[1]],
          [p[0], H(arc.top), p[1]],
        ],
        'redbrick',
        [s * Math.cos(a), 0, -s * Math.sin(a)],
      );
    }
  }
}
/** Free-standing walls: garden screen, terrace of the treasury, terrace before the State Apartments. */
function screens(o, d) {
  for (const s of K.screens) {
    if (d < (s.level ?? 1)) continue;
    for (let i = 1; i < s.line.length; i++) {
      const { q, length } = along(o, s.line[i - 1], s.line[i]);
      block(q, -length / 2, length / 2, H(s.foot), H(s.top), -s.thick, 0, s.col, { back: true });
      if (d > 1 && s.coping)
        block(
          q,
          -length / 2,
          length / 2,
          H(s.top),
          H(s.top) + 0.25,
          -s.thick - 0.08,
          0.1,
          s.coping,
          { back: true, bottom: true },
        );
      if (d > 1 && s.battlements)
        battlement(q, -length / 2, length / 2, H(s.top), 0.75, d, s.col, 1.6, s.thick);
    }
  }
}
/** Castellated garden front of the Coach House with its two corner clusters and the gate between towers. */
function coachHouse(o, d) {
  const t = K.coach;
  const e = along(o, ...t.front),
    half = e.length / 2;
  block(e.q, -half, half, H(t.foot), H(t.wall), -0.9, 0, 'stone', { back: true });
  battlement(e.q, -half + 3, half - 3, H(t.wall), 0.7, d, 'stone', 1.5, 0.6);
  for (const c of t.corners) {
    walls(o, c.ring, H(t.foot), H(c.top), 'stone');
    slab(o, [c.ring], H(c.top) - 0.02, 'lead');
    const p = turned(c.ring);
    for (let i = 0; i < p.length; i++) {
      const s = along(o, p[i], p[(i + 1) % p.length]);
      battlement(s.q, -s.length / 2 + 1, s.length / 2 - 1, H(c.top), 0.7, d, 'stone', 1.2, 0.4);
    }
    if (d)
      for (const [x, z] of p) {
        const m = [0, 1].map((k) => p.reduce((v, r) => v + r[k], 0) / p.length),
          v = mix([x, z], m, 0.14),
          u = local(o, v[0], v[1], t.turn);
        block(u, -0.75, 0.75, H(c.top) - 1.6, H(c.turret), -0.75, 0.75, 'stone', {
          back: true,
          bottom: true,
        });
        if (d > 1)
          for (const [a, b] of [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ])
            block(
              local(u, a * 0.55, b * 0.55),
              -0.25,
              0.25,
              H(c.turret),
              H(c.turret) + 0.5,
              -0.25,
              0.25,
              'stone',
              { back: true },
            );
      }
  }
  if (!d) return;
  const g = local(e.q, t.gate[0], 0),
    w = t.gate[1] / 2;
  block(g, -w, w, H(t.foot), H(t.gateTop), -0.9, 0.55, 'stone', { back: true });
  battlement(local(g, 0, 0.5), -w + 0.8, w - 0.8, H(t.gateTop), 0.7, d, 'stone', 1.2, 0.5);
  windowAt(local(g, 0, 0.55), 0, H(t.yard), 2.9, 3.6, d, {
    kind: 'arch',
    col: 'cream',
    border: 0.4,
    frame: 'stone',
  });
  if (d > 1)
    face(
      local(g, 0, 0.62),
      [
        [-0.95, H(t.yard) + 5.4, 0],
        [0, H(t.yard) + 4.45, 0],
        [0.95, H(t.yard) + 5.4, 0],
        [0, H(t.yard) + 6.35, 0],
      ],
      'trim',
      [0, 0, 1],
    );
  for (const s of [-1, 1]) {
    const p = local(g, s * w, 0.1);
    block(p, -0.85, 0.85, H(t.foot), H(t.gateTower) - 2, -0.85, 0.75, 'stone', { back: true });
    block(p, -1.1, 1.1, H(t.gateTower) - 2, H(t.gateTower) - 0.6, -1.1, 1, 'stone', {
      back: true,
      bottom: true,
    });
    if (d > 1)
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ])
        block(
          local(p, a * 0.82, b * 0.78 - 0.05),
          -0.28,
          0.28,
          H(t.gateTower) - 0.6,
          H(t.gateTower),
          -0.28,
          0.28,
          'stone',
          { back: true },
        );
  }
  if (d > 1)
    for (const x of t.loops)
      windowAt(e.q, x, H(t.yard) + 1.6, 0.35, 2.4, d, {
        border: 0.12,
        frame: 'stone',
        col: 'dark',
      });
}
/** Cupola on the clock tower building: white square stage with dials and a green dome. */
function cupola(o, d) {
  const t = K.cupola,
    q = local(o, ...t.center, t.turn),
    b = t.half;
  block(q, -b, b, H(t.foot), H(t.stage), -b, b, 'cream', { back: true });
  if (d)
    for (let i = 0; i < 4; i++)
      dial(
        local(
          q,
          Math.sin((i * Math.PI) / 2) * b,
          Math.cos((i * Math.PI) / 2) * b,
          (i * Math.PI) / 2,
        ),
        0,
        H(t.stage) - 1.35,
        0.8,
        d,
        true,
      );
  const r = b * (d ? 1.08 : 1.42),
    s = H(t.stage),
    rise = H(t.dome) - s;
  if (d)
    block(q, -b - 0.2, b + 0.2, s - 0.25, s, -b - 0.2, b + 0.2, 'trim', {
      back: true,
      bottom: true,
    });
  drum(
    q,
    [
      [s, r],
      [s + rise * 0.35, r * 0.97],
      [s + rise * 0.7, r * 0.68],
      [s + rise * 0.92, r * 0.3],
      [H(t.dome), 0.1],
      [H(t.finial), 0.06],
    ].filter((_, i) => d > 1 || (d ? i !== 3 : i % 2 === 0 || i === 5)),
    d > 1 ? 16 : d ? 8 : 4,
    'copper',
    { turn: Math.PI / (d ? 8 : 4) },
  );
}
/** Ordinary blocks: outline walls, surveyed roof planes, dressed fronts, chimneys. */
function blocks(o, d) {
  for (const b of K.blocks) {
    if (d < (b.level ?? 0)) continue;
    const foot = H(b.foot),
      top = H(b.eaves);
    if (!d && b.far) {
      walls(o, b.far, foot, top, b.col);
      slab(o, [b.far], top, 'lead');
      continue;
    }
    for (let i = 0; i < b.ring.length; i++) {
      if (b.open?.includes(i)) continue;
      const [p, r] = [b.ring[i], b.ring[(i + 1) % b.ring.length]];
      wall(o, p, r, foot, top, b.cols?.[i] ?? b.col);
      if (d > 1 && b.coping && !b.plain?.includes(i)) {
        const e = along(o, p, r);
        course(e.q, e.length, top - 0.32, top + 0.03, 0.2, b.coping, { back: true, ends: d > 2 });
      }
    }
    for (const r of b.roofs) {
      if (r.flat) slab(o, [r.flat, ...(d > 1 ? (r.holes ?? []) : [])], H(r.y), r.col ?? 'lead');
      else if (r.quad)
        pitched(o, r.quad, H(r.eaves), H(r.ridge), r.inset, r.col ?? 'roof', r.gable ?? b.col);
      else if (r.wall)
        face(
          o,
          r.wall.map(([x, z, y]) => [x, H(y), z]),
          r.col ?? b.col,
          [r.out[0], 0, r.out[1]],
        );
      else
        face(
          o,
          r.plane.map(([x, z, y]) => [x, H(y), z]),
          r.col ?? 'roof',
          [0, 1, 0],
        );
    }
    if (d > 1)
      for (const p of b.pits ?? []) {
        walls(o, p.ring, H(p.y), top, b.col, true);
        slab(o, [p.ring], H(p.y), 'paving');
      }
  }
  if (!d) return;
  for (const f of K.fronts) {
    if (d < (f.level ?? 1)) continue;
    const y0 = H(f.yard),
      y1 = H(f.top),
      { q } = along(o, f.a, f.b);
    if (f.stone) {
      const [x0, x1, up] = f.stone;
      face(
        q,
        [
          [x0, y0 - 2.4, 0.035],
          [x1, y0 - 2.4, 0.035],
          [x1, y0 + (y1 - y0) * up, 0.035],
          [x0, y0 + (y1 - y0) * up, 0.035],
        ],
        'stone',
        [0, 0, 1],
      );
    }
    front(o, f.a, f.b, y0, y1, f.style, d, {
      bays: f.bays,
      margin: f.margin,
      trim: f.trim,
      skip: f.skip && ((i, r) => f.skip.some(([u, v]) => u === i && (v === undefined || v === r))),
    });
    for (const [x, w, h, z] of f.arches ?? []) {
      windowAt(q, x, z ?? y0 - (f.sunk ?? 0), w, h, d, {
        kind: 'arch',
        col: 'dark',
        border: 0.35,
        frame: 'stone',
      });
    }
    for (const [x, col] of f.doors ?? [])
      windowAt(q, x, y0, 1.3, (y1 - y0) * 0.24, d, { kind: 'arch', col, border: 0.24 });
    if (f.pediment)
      pediment(
        local(q, f.pediment[0], 0),
        f.pediment[1],
        y0 + (y1 - y0) * 0.74,
        y0 + (y1 - y0) * f.pediment[2],
        0.5,
        0,
        'trim',
        d,
      );
  }
  if (d > 1)
    for (const [x, z, w, l, top, foot, turn, col] of K.chimneys) {
      const q = local(o, x, z, turn);
      block(q, -l / 2, l / 2, H(foot), H(top) - 0.2, -w / 2, w / 2, col ?? 'redbrick', {
        back: true,
      });
      block(q, -l / 2 - 0.1, l / 2 + 0.1, H(top) - 0.2, H(top), -w / 2 - 0.1, w / 2 + 0.1, 'trim', {
        back: true,
        bottom: true,
      });
      if (d > 2)
        for (let i = 0, n = Math.max(2, Math.round(l / 0.55)); i < n; i++)
          drum(
            local(q, ((i + 0.5) / n - 0.5) * l, 0),
            [
              [H(top), 0.16],
              [H(top) + 0.5, 0.13],
            ],
            6,
            'cream',
          );
    }
}
/** Entrance of the State Apartments: Doric portico, pilastered first floor, pediment before a plain attic. */
function stateEntrance(o, d) {
  const t = K.entrance,
    { q, length } = along(o, ...t.front),
    w = length / 2,
    y = H(t.yard),
    floor = H(t.floor),
    cornice = H(t.cornice);
  if (!d) return;
  face(
    q,
    [
      [-w + 0.5, y - 2, 0.04],
      [w - 0.5, y - 2, 0.04],
      [w - 0.5, floor - 1, 0.04],
      [-w + 0.5, floor - 1, 0.04],
    ],
    'dark',
    [0, 0, 1],
  );
  block(q, -w - 0.1, w + 0.1, floor - 1, floor, 0, t.out, 'granite', { bottom: true });
  block(q, -w - 0.35, w + 0.35, floor - 0.2, floor + 0.05, 0, t.out + 0.25, 'granite', {
    bottom: true,
  });
  for (let i = 0; i < 6; i++) {
    const x = -w + 0.5 + (i * (length - 1)) / 5;
    if (d > 1)
      drum(
        local(q, x, t.out - 0.5),
        [
          [y - 1, 0.44],
          [floor - 1.25, 0.36],
          [floor - 1, 0.5],
        ],
        d > 2 ? 12 : 8,
        'granite',
        { cap: false },
      );
    else block(q, x - 0.35, x + 0.35, y - 1, floor - 1, t.out - 0.85, t.out - 0.1, 'granite');
    if (d > 1) block(q, x - 0.3, x + 0.3, floor + 0.05, cornice - 0.9, 0, 0.14, 'granite');
    if (i < 5)
      windowAt(q, x + (length - 1) / 10, floor + 0.55, 1.35, 3.1, d, {
        frame: 'granite',
        border: 0.22,
      });
  }
  block(q, -w - 0.1, w + 0.1, cornice - 0.9, cornice, 0, 0.3, 'granite', { bottom: true });
  pediment(q, w + 0.45, cornice, H(t.apex), 0.55, 0, 'granite', d);
}
/** Stepped gateway in the rubble wall below the painted blocks. */
function gardenGate(o, d) {
  if (!d) return;
  const t = K.gardenGate,
    { q, length } = along(o, t.a, t.b),
    w = length / 2,
    y = H(t.yard);
  block(q, -w, w, H(t.foot), H(t.top) - 1.4, -0.7, 0.15, 'stone', { back: true });
  if (!d) return;
  block(q, -w * 0.72, w * 0.72, H(t.top) - 1.4, H(t.top) - 0.7, -0.7, 0.15, 'stone', {
    back: true,
  });
  block(q, -w * 0.36, w * 0.36, H(t.top) - 0.7, H(t.top), -0.7, 0.15, 'stone', { back: true });
  windowAt(local(q, 0, 0.15), 0, y, 2.1, 3.3, d, {
    kind: 'arch',
    col: 'dark',
    frame: 'trim',
    border: 0.3,
  });
}
/** Footbridge of 1820 from the octagonal tower over the lane to the raised walk of the garden. */
function bridge(o, d) {
  if (!d) return;
  const t = K.bridge,
    { q, length } = along(o, ...t.line),
    l = length / 2,
    w = t.width,
    y = H(t.deck);
  const side = local(q, 0, 0);
  if (d < 2) {
    block(side, -l, l, y - 0.6, y, -w, 0, 'stone', { back: true, bottom: true });
    return;
  }
  arcade(side, -l, l, H(t.foot), y, -w, 0, [[0, length - 2.4, 1.7]], y - 2.4, 'stone', d, {
    open: true,
  });
  face(
    side,
    [
      [-l, y, -w],
      [l, y, -w],
      [l, y, 0],
      [-l, y, 0],
    ],
    'paving',
    [0, 1, 0],
  );
  for (const s of [-1, 1])
    face(
      side,
      [
        [s * l, H(t.foot), -w],
        [s * l, H(t.foot), 0],
        [s * l, y, 0],
        [s * l, y, -w],
      ],
      'stone',
      [s, 0, 0],
    );
  for (const z of [-0.12, -w]) block(side, -l, l, y, y + 0.95, z, z + 0.12, 'dark', { back: true });
  const k = along(o, ...t.walk);
  block(k.q, -k.length / 2, k.length / 2, H(t.foot), H(t.walkTop), -w, 0, 'redbrick', {
    back: true,
  });
}
const LEVEL = { skyline: 0, district: 1, street: 2, closeup: 3 };
export function buildDublinRuntime(o, level = 'closeup') {
  const d = LEVEL[level];
  blocks(o, d);
  bedford(o, d);
  for (const t of K.gates) gate(o, t, d);
  recordTower(o, d);
  berminghamTower(o, d);
  octagonTower(o, d);
  chapel(o, d);
  coachHouse(o, d);
  cupola(o, d);
  stateEntrance(o, d);
  gardenGate(o, d);
  bridge(o, d);
  garden(o, d);
  screens(o, d);
}
/** The same campus at its far level; one shared surface carries all colours, darkened to its mean. */
export const buildDublinSkyline = (o) => {
  const far = (s, r, p, n, uv, c) =>
    o.addTriangle(s, r, p, n, uv, s === 'glass' || s === 'foliage' ? c : c.map((v) => v * 0.65));
  buildDublinRuntime({ addTriangle: far }, 'skyline');
};
const references = bundle('reference-metadata.json');
const scope = bundle('review-scope.json');
export const dublinStudy = {
  id: 'dublin_castle',
  key: 'dublin_castle',
  title: 'Dublin Castle',
  category: 'castle',
  wikidataId: 'Q742767',
  mapFrame: 'map-frame.json',
  fidelityTarget: 'medium-fi',
  build: (o) => buildDublinRuntime(o),
  brief:
    'Dublin Castle as it stands today: the brick ranges round the open Upper Yard, the Bedford Tower with its green dome between two stone gates, the Treasury on the Lower Yard, the round Record Tower beside the Chapel Royal, the painted garden fronts, the round garden with brick paths, the Coach House, the clock tower building with the Chester Beatty library, and the Ship Street Barracks.',
  appearance: {
    standard: 'docs-src/guide/medium-fi.md',
    paletteSrgb: dublinPalette,
    colorEncoding: 'sRGB decoded to linear COLOR_0',
    materialBudget: 7,
    materialBudgetReason: scope.appearance.materialBudgetReason,
    identityFeatures: scope.appearance.identityFeatures,
  },
  sourceFacts: scope.sourceFacts,
  reconstruction: scope.reconstruction,
  scaleBasis:
    'Plan: OpenStreetMap outlines of the single buildings, which agree with the laser survey within about half a metre. Heights: airborne laser survey of 2015 (New York University, CC BY 4.0), read in metres above Ordnance Datum Malin Head; y = 0 is the paving of the Upper Yard at 11.3 m. Sizes of windows, doors, mouldings and figures are estimated from photographs.',
  refs: references.references.map((r) => r.url),
  sourceDocuments: scope.sourceDocuments,
  sourceLicense:
    'Original geometry under repository license. OSM geometry © OpenStreetMap contributors, ODbL-1.0. Heights from the 2015 laser survey of Dublin, New York University, CC BY 4.0. Photographs under Creative Commons licences were looked at and are linked, not redistributed.',
  dataAttribution:
    '© OpenStreetMap contributors, ODbL-1.0. Aerial Laser and Photogrammetry Survey of Dublin City 2015, D. Laefer and others, New York University, CC BY 4.0.',
  nativeAxes: scope.nativeAxes,
  geographic: () => ({
    status: 'research-only',
    replaceFootprint: false,
    groundModelY: 0,
    notes: scope.geographic.notes,
    reviewStatus: scope.geographic.reviewStatus,
  }),
  geographicNote: scope.geographicNote,
  limitations: references.limitations,
  importReason:
    'Keep the open yards, the Record Tower beside the chapel, the dome of the Bedford Tower, the round garden and the brick, painted and stone ranges in all levels.',
  mediumFiContext: scope.mediumFiContext,
  camera: { position: [150, 120, 190], lookAt: [-28, 4, -22], fov: 43 },
  qaCameras: [
    { name: 'record-tower-and-gothic-chapel', position: [62, 24, 13], lookAt: [22, 5, -42] },
    { name: 'bedford-tower-and-gates', position: [-48, 9, -53], lookAt: [-52, 11, -92] },
    { name: 'upper-yard-brick-ranges', position: [-82, 26, -56], lookAt: [-22, 4, -76] },
    { name: 'lower-yard-and-treasury', position: [52, 10, -62], lookAt: [6, 5, -88] },
    { name: 'garden-and-painted-fronts', position: [-24, 18, 44], lookAt: [-42, 3, -28] },
    { name: 'clock-tower-building-and-library', position: [4, 20, 10], lookAt: [-62, 0, 36] },
    { name: 'coach-house', position: [-16, 6, 14], lookAt: [-7, 0, 57] },
    { name: 'ship-street-barracks', position: [-76, 14, -6], lookAt: [-104, 2, 34] },
    { name: 'north-side-from-castle-street', position: [-70, 22, -165], lookAt: [-30, 6, -95] },
    { name: 'campus-plan', position: [-30, 300, -16], lookAt: [-30, 0, -17] },
  ],
};
