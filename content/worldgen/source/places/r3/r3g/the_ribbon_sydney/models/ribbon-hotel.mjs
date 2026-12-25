/**
 * The Ribbon (W Sydney): two sail-shaped glass fronts, joined over the top and around both ends by two ribbed
 * metal bands with a sunk glass slot between them. The body leans out over Harbour Street in the east and curls
 * under in the west, and stands on a low glazed base below the elevated carriageways.
 * Local +X is east, +Z south; y = 0 is 2.6 m above sea level.
 *
 * Every front is described in its own plane: s runs west along the mapped front, y is the height. The outline of
 * the north front is measured in a photograph from Pyrmont Bridge, the one of the south front in a photograph from
 * the footbridge at Bathurst Street.
 */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.15 },
  rib: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.7, metallic: 0.05 },
  glass: { localRef: 'palette:#ffffff', slot: 'wall', roughness: 0.3, metallic: 0.05 },
};
const trim = rgb('a49b90'),
  skin = rgb('9a9288'),
  fin = rgb('8b8075'),
  groove = rgb('3b3631'),
  slab = rgb('b9b5ac'),
  frame = rgb('6f8586'),
  white = rgb('f1f1ee'),
  dark = rgb('1d2b30'),
  spandrel = rgb('24444c');
const GLASS = ['32606b', '386973', '3f737d', '366670', '487c84'].map(rgb);
const CURTAIN = ['73aeab', '82bbb6'].map(rgb);

/* Mapped fronts, east to west. */
const NORTH = [
  [51.4, -46.6],
  [36.9, -33.3],
  [25.8, -24.3],
  [14.2, -15.8],
  [8.3, -12.3],
  [-0.9, -6.8],
  [-9.3, -2.7],
  [-15.9, 0.6],
  [-27.2, 5],
  [-36.9, 8.8],
  [-58.6, 15.2],
];
const SOUTH = [
  [57.6, -0.4],
  [36.2, 8.6],
  [23.6, 13.5],
  [7.5, 19.7],
  [-9.5, 27.1],
  [-26.5, 34.6],
  [-50, 46.7],
];
/* Outlines [s, y] in four runs: up the leaning east side, over the crown, down the long back, under the west end. */
const OUTLINE_N = [
  [
    [18.4, -2.5],
    [14.2, 9],
    [10.9, 18.5],
    [7.2, 29],
    [3.7, 38.5],
    [0.4, 47],
    [-2.4, 55],
    [-4.3, 61.4],
    [-5.2, 67.8],
  ],
  [
    [-5.2, 67.8],
    [-4.9, 72.7],
    [-3.2, 77.5],
    [0, 81.3],
    [4.3, 84],
    [9.7, 85.7],
    [16.1, 86.5],
  ],
  [
    [16.1, 86.5],
    [24.6, 86.2],
    [32.9, 85.5],
    [41.2, 84.3],
    [49.3, 82.6],
    [59.2, 79.9],
    [69, 76.5],
    [78.4, 72.3],
    [85.8, 68.6],
    [93, 64.4],
    [100, 59.9],
    [106.9, 54.7],
    [113.6, 48.7],
    [118.4, 43.5],
    [122.4, 38.1],
    [125.4, 32.6],
    [127.6, 26],
    [128.3, 20],
  ],
  [
    [128.3, 20],
    [127.4, 15.6],
    [124.8, 12],
    [120.4, 9.8],
    [114, 9],
  ],
];
const OUTLINE_S = [
  [
    [8, -2.5],
    [4, 9],
    [0, 19],
    [-4.5, 29],
    [-8.5, 38.5],
    [-12.5, 47],
    [-15.8, 55],
    [-17.8, 61.5],
    [-18.3, 67],
  ],
  [
    [-18.3, 67],
    [-17.3, 72],
    [-15.2, 76.5],
    [-12, 80.8],
    [-8, 84],
    [-3, 86],
    [3, 86.6],
  ],
  [
    [3, 86.6],
    [11.5, 84.7],
    [18.5, 81.4],
    [24.5, 77.6],
    [30, 73.6],
    [36, 68.7],
    [42, 64],
    [48.5, 59],
    [55.5, 54.6],
    [62, 51.2],
    [69.5, 48.2],
    [77, 45.4],
    [85, 42.2],
    [93, 38.2],
    [100, 33.4],
    [106, 28],
    [111, 22.6],
    [115.4, 17.5],
    [117.6, 13.6],
  ],
  [
    [117.6, 13.6],
    [117.2, 11.4],
    [115.4, 9.8],
    [112.6, 9.1],
    [108, 9],
  ],
];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (v) => {
  const l = Math.hypot(...v);
  return v.map((x) => x / l);
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Point at length s on a polyline; both ends run on straight. */
function along(line, s) {
  let left = s;
  for (let i = 0; i < line.length - 1; i++) {
    const l = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]);
    if (left <= l || i === line.length - 2) return mix(line[i], line[i + 1], left / l);
    left -= l;
  }
  return line[0];
}
/** Front point: s along the mapped line, y up, d metres in front of it. */
const onNorth = (s, y, d = 0) => {
  const [x, z] = along(NORTH, s),
    [ax, az] = along(NORTH, s - 0.5),
    [bx, bz] = along(NORTH, s + 0.5),
    l = Math.hypot(bx - ax, bz - az);
  return [x + ((bz - az) / -l) * -d, y, z + ((bx - ax) / l) * d];
};
const onSouth = (s, y, d = 0) => {
  const [x, z] = along(SOUTH, s),
    [ax, az] = along(SOUTH, s - 0.5),
    [bx, bz] = along(SOUTH, s + 0.5),
    l = Math.hypot(bx - ax, bz - az);
  return [x + ((bz - az) / l) * d, y, z - ((bx - ax) / l) * d];
};
const FRONTS = [
  { at: onNorth, outline: OUTLINE_N, flip: false, plate: 4.5 },
  { at: onSouth, outline: OUTLINE_S, flip: true, plate: 1.7 },
];
/** Outline point for q in 0..4 (one unit a run), by length within the run. */
function outlineAt(outline, q) {
  const run = clamp(Math.floor(q), 0, 3);
  return along(outline[run], clamp(q - run, 0, 1) * lengthOf(outline[run]));
}
function lengthOf(line) {
  let sum = 0;
  for (let i = 1; i < line.length; i++)
    sum += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
  return sum;
}
/** Point on the metal skin: q along the outline, t from the north front to the south one, h out of the skin. */
function skinAt(q, t, h = 0) {
  const at = (v) => {
    const n = outlineAt(OUTLINE_N, v),
      s = outlineAt(OUTLINE_S, v);
    return [onNorth(n[0], n[1]), onSouth(s[0], s[1])];
  };
  const [n, s] = at(q),
    p = mix(n, s, t);
  if (!h) return p;
  const [n0, s0] = at(clamp(q - 0.04, 0, 4)),
    [n1, s1] = at(clamp(q + 0.04, 0, 4)),
    out = unit(cross(sub(mix(n1, s1, t), mix(n0, s0, t)), sub(s, n)));
  return p.map((v, i) => v + out[i] * h);
}
/** Parameters along the outline, dense where it bends. */
function steps(counts, from = 0, to = 4) {
  const list = [];
  counts.forEach((n, run) => {
    for (let i = 0; i < n; i++) list.push(run + i / n);
  });
  return [from, ...list.filter((q) => q > from + 0.01 && q < to - 0.01), to];
}
const face = (out, slot, a, b, c, d, color) => {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
};
/** A strip of the skin between t0 and t1 at height h. */
function strip(out, slot, Q, t0, t1, h, color) {
  for (let i = 0; i < Q.length - 1; i++)
    face(
      out,
      slot,
      skinAt(Q[i], t0, h),
      skinAt(Q[i + 1], t0, h),
      skinAt(Q[i + 1], t1, h),
      skinAt(Q[i], t1, h),
      color,
    );
}
/** The step between two heights at one t; side -1 looks north, +1 south. */
function riser(out, slot, Q, t, h0, h1, side, color) {
  for (let i = 0; i < Q.length - 1; i++) {
    const [a, b] = side < 0 ? [Q[i], Q[i + 1]] : [Q[i + 1], Q[i]];
    face(out, slot, skinAt(a, t, h0), skinAt(b, t, h0), skinAt(b, t, h1), skinAt(a, t, h1), color);
  }
}
/** A cross step at one q; up +1 looks back toward the start of the outline. */
function sill(out, slot, q, t0, t1, h0, h1, back, color) {
  const p = [skinAt(q, t0, h0), skinAt(q, t1, h0), skinAt(q, t1, h1), skinAt(q, t0, h1)];
  if (back) p.reverse();
  face(out, slot, ...p, color);
}
function rail(out, slot, Q, t0, t1, h0, h1, color) {
  strip(out, slot, Q, t0, t1, h1, color);
  riser(out, slot, Q, t0, h0, h1, -1, color);
  riser(out, slot, Q, t1, h0, h1, 1, color);
  sill(out, slot, Q[0], t0, t1, h0, h1, true, color);
  sill(out, slot, Q[Q.length - 1], t0, t1, h0, h1, false, color);
}

/** Border width of a front: a slim edge that grows into plates of the given width at the west end. */
function border(q, plate) {
  if (q < 2.7) return 1.6;
  if (q < 3.05) return 1.6 + ((q - 2.7) / 0.35) * (plate - 1.6);
  return Math.max(plate - ((q - 3.05) / 0.95) * (plate - 0.5), 0.5);
}
function insetAt(outline, q, w) {
  const a = outlineAt(outline, clamp(q - 0.02, 0, 4)),
    b = outlineAt(outline, clamp(q + 0.02, 0, 4)),
    p = outlineAt(outline, q),
    l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [p[0] + ((b[1] - a[1]) / l) * w, p[1] - ((b[0] - a[0]) / l) * w];
}
const SOFFIT = 9;
/* The same subdivision for skin and borders, so that their shared edges meet at every level. */
const COUNTS = [
    [4, 5, 9, 4],
    [6, 6, 18, 6],
    [10, 9, 28, 9],
    [16, 14, 52, 14],
  ],
  TURN = 2.56,
  LOUVERS = [2.66, 2.91];

/** One glass front: panes row by row between the two sides of the outline, floor lines, posts and border. */
function front(out, F, tier) {
  const place = (points, slot, color, d) => {
    const p = points.map(([s, y]) => F.at(s, y, d));
    if (F.flip) p.reverse();
    for (let i = 1; i < p.length - 1; i++) tri(out, slot, p[0], p[i], p[i + 1], color);
  };
  const Q = [...new Set([...steps(COUNTS[tier]), TURN, ...LOUVERS])].sort((a, b) => a - b);
  const edge = Q.map((q) => insetAt(F.outline, q, Math.max(border(q, F.plate) - 1.2, 0.3)));
  const crown = edge.reduce((best, p, i) => (p[1] > edge[best][1] ? i : best), 0),
    top = edge[crown][1];
  const side = (list, y) => {
    for (let i = 0; i < list.length - 1; i++) {
      const [a, b] = [list[i], list[i + 1]];
      if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1])
        return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
    }
    return list[y > list[0][1] ? 0 : list.length - 1][0];
  };
  const east = edge.slice(0, crown + 1),
    west = edge.slice(crown);
  const L = (y) => side(east, y),
    R = (y) => side(west, y);
  const floor = 3.15 * [1.8, 1, 1, 1][tier],
    bay = [24, 9, 4.2, 2.8][tier];
  const rows = [SOFFIT];
  // Thinner rows under the crown and over the soffit, where the outline runs flat.
  for (let y = SOFFIT; ; ) {
    y += y > 77 || y < 14 ? floor / 3 : floor;
    if (y + 0.6 > top) break;
    rows.push(y);
  }
  rows.push(top - 0.02);
  rows.slice(0, -1).forEach((y0, r) => {
    const y1 = rows[r + 1],
      l0 = L(y0),
      l1 = L(y1),
      r0 = R(y0),
      r1 = Math.max(R(y1), l1 + 0.05);
    const k0 = Math.floor(Math.min(l0, l1) / bay),
      k1 = Math.ceil(Math.max(r0, r1) / bay);
    for (let k = k0; k < k1; k++) {
      let cell = [
        [k * bay, y0],
        [(k + 1) * bay, y0],
        [(k + 1) * bay, y1],
        [k * bay, y1],
      ];
      cell = cut(cell, ([s, y]) => s - (l0 + ((l1 - l0) * (y - y0)) / (y1 - y0)));
      cell = cut(cell, ([s, y]) => r0 + ((r1 - r0) * (y - y0)) / (y1 - y0) - s);
      if (cell.length < 3) continue;
      const n = Math.abs(Math.sin(k * 12.9898 + r * 78.233) * 43758.5453) % 1,
        warm = y0 > 19 && y0 < 36 && n > 0.35;
      const color = warm ? CURTAIN[n > 0.7 ? 1 : 0] : GLASS[Math.floor(n * GLASS.length)];
      if (tier > 2) {
        const lip = y0 + 0.8;
        place(
          cut(cell, ([, y]) => lip - y),
          'glass',
          spandrel,
          -0.4,
        );
        place(
          cut(cell, ([, y]) => y - lip),
          'glass',
          color,
          -0.4,
        );
      } else place(cell, 'glass', color, -0.4);
    }
    const level = (y0 - SOFFIT) / 3.15;
    if (tier > 1 && r > 0 && y0 < 81 && Math.abs(level - Math.round(level)) < 0.01) {
      const from = l0 + 0.1,
        to = r0 - 0.1,
        parts = Math.max(1, Math.round((to - from) / 8.4));
      for (let i = 0; i < parts; i++) {
        const a = from + ((to - from) * i) / parts,
          b = from + ((to - from) * (i + 1)) / parts;
        const y = y0 + (tier > 2 ? 0.8 : 0);
        place(
          [
            [a, y - 0.09],
            [b, y - 0.09],
            [b, y + 0.09],
            [a, y + 0.09],
          ],
          'rib',
          frame,
          -0.22,
        );
      }
    }
  });
  if (tier > 2) {
    for (let s = Math.ceil(L(68) / 2.1) * 2.1; s < R(20); s += 2.1) {
      const ys = [];
      for (let i = 0; i < edge.length - 1; i++) {
        const [a, b] = [edge[i], edge[i + 1]];
        if ((a[0] - s) * (b[0] - s) < 0)
          ys.push(a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]));
      }
      const hi = Math.max(...ys),
        lo = ys.length > 1 ? Math.max(Math.min(...ys), SOFFIT) : SOFFIT;
      if (hi - lo < 1.5) continue;
      place(
        [
          [s - 0.06, lo],
          [s + 0.06, lo],
          [s + 0.06, hi],
          [s - 0.06, hi],
        ],
        'rib',
        frame,
        -0.18,
      );
    }
  }
  // Border in the plane of the mapped front, with its reveal back to the glass.
  for (let i = 0; i < Q.length - 1; i++) {
    const [a, b] = [Q[i], Q[i + 1]],
      oa = outlineAt(F.outline, a),
      ob = outlineAt(F.outline, b),
      ia = insetAt(F.outline, a, border(a, F.plate)),
      ib = insetAt(F.outline, b, border(b, F.plate));
    place([oa, ia, ib, ob], 'metal', trim, 0);
    if (tier > 0) {
      const p = [F.at(...ia, 0), F.at(...ia, -0.4), F.at(...ib, -0.4), F.at(...ib, 0)];
      if (F.flip) p.reverse();
      face(out, 'metal', ...p, fin);
    }
  }
  // Lower edge of the glass, closed up to the plane of the soffit.
  const n = tier > 1 ? 24 : 8,
    [s0, s1] = [L(SOFFIT), R(SOFFIT)];
  for (let i = 0; i < n; i++) {
    const a = s0 + ((s1 - s0) * i) / n,
      b = s0 + ((s1 - s0) * (i + 1)) / n,
      p = [F.at(a, SOFFIT, 0), F.at(a, SOFFIT, -0.4), F.at(b, SOFFIT, -0.4), F.at(b, SOFFIT, 0)];
    if (tier > 2)
      place(
        [
          [a, SOFFIT - 0.05],
          [b, SOFFIT - 0.05],
          [b, SOFFIT + 0.35],
          [a, SOFFIT + 0.35],
        ],
        'metal',
        trim,
        0,
      );
    if (F.flip) p.reverse();
    if (tier > 2) face(out, 'metal', ...p.reverse(), trim);
  }
}
/** Convex polygon cut by a linear side function (kept where it is positive). */
function cut(points, side) {
  const kept = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length],
      a = side(p),
      b = side(q);
    if (a >= 0) kept.push(p);
    if (a * b < 0) kept.push(mix(p, q, a / (a - b)));
  });
  return kept.filter((p, i) => {
    const n = kept[(i + 1) % kept.length];
    return Math.hypot(p[0] - n[0], p[1] - n[1]) > 0.02;
  });
}

/** The W on a front, as four slanting bars. */
function letterW(out, F, s0, y0, width, height, mirrored) {
  const x = [0, 0.27, 0.5, 0.73, 1].map((v) => s0 + (mirrored ? 1 - v : v) * width),
    y = [y0 + height, y0, y0 + height * 0.86, y0, y0 + height],
    half = width * 0.075;
  for (let i = 0; i < 4; i++) {
    const e = (i % 2) * 0.05;
    const points = [
      [x[i] - half, y[i] - e],
      [x[i + 1] - half, y[i + 1] - e],
      [x[i + 1] + half, y[i + 1] - e],
      [x[i] + half, y[i] - e],
    ];
    const area = points.reduce((sum, p, k) => {
      const n = points[(k + 1) % 4];
      return sum + p[0] * n[1] - n[0] * p[1];
    }, 0);
    if (area < 0) points.reverse();
    const d = 0.45 + (i % 2) * 0.04,
      a = points.map((p) => F.at(p[0], p[1], d)),
      b = points.map((p) => F.at(p[0], p[1], -0.1));
    if (F.flip) {
      a.reverse();
      b.reverse();
    }
    quad4(out, 'rib', ...a, white);
    a.forEach((p, k) => {
      const n = (k + 1) % 4;
      face(out, 'rib', b[k], b[n], a[n], p, white);
    });
  }
}
/** IMAX on the metal at the west end; t runs to the right for a viewer in the west. */
function letterImax(out) {
  const height = 0.024,
    base = 2.955,
    glyphs = [
      [[0.5, 0, 0.5, 1]],
      [
        [0, 0, 0, 1],
        [0, 1, 0.5, 0.25],
        [0.5, 0.25, 1, 1],
        [1, 1, 1, 0],
      ],
      [
        [0, 0, 0.5, 1],
        [0.5, 1, 1, 0],
        [0.22, 0.38, 0.78, 0.38],
      ],
      [
        [0, 0, 1, 1],
        [0, 1, 1, 0],
      ],
    ],
    starts = [0.5, 0.548, 0.648, 0.748],
    wide = [0.03, 0.075, 0.075, 0.07];
  glyphs.forEach((bars, g) => {
    bars.forEach(([x0, y0, x1, y1], n) => {
      const p = (x, y, h) => skinAt(base - y * height, starts[g] + x * wide[g], h),
        flat = y0 === y1,
        e = flat ? 0 : 0.0075 / wide[g],
        f = flat ? 0.09 : 0,
        h = 0.42 + n * 0.03;
      const ring = [
        [x0 - e, y0 - f],
        [x1 - e, y1 - f],
        [x1 + e, y1 + f],
        [x0 + e, y0 + f],
      ];
      const pts = ring.map(([x, y]) => p(x, y, h));
      const normal = cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])),
        outward = sub(p(0.5, 0.5, 1), p(0.5, 0.5, 0));
      if (normal[0] * outward[0] + normal[1] * outward[1] + normal[2] * outward[2] < 0)
        pts.reverse();
      face(out, 'rib', ...pts, white);
    });
  });
}

const BANDS = [
  [0, 0.35],
  [0.65, 1],
];

/** The metal skin with its ribs, the sunk glass slot, the louvers and the plates of the west end. */
function skinParts(out, tier) {
  const counts = COUNTS[tier];
  const Q = steps(counts, 0, TURN),
    W = [TURN, ...steps(counts, LOUVERS[0], LOUVERS[1]), ...steps(counts, LOUVERS[1], 4).slice(1)];
  const sunk = tier > 0 ? -2.4 : 0;
  for (const [a, b] of BANDS) {
    if (tier < 2) strip(out, 'metal', Q, a, b, 0, tier ? fin : rgb('6e665d'));
    else {
      strip(out, 'rib', Q, a, b, 0, groove);
      rail(out, 'metal', Q, a, a + 0.035, 0, 0.3, trim);
      rail(out, 'metal', Q, b - 0.035, b, 0, 0.3, trim);
      const n = 6,
        room = b - a - 0.07;
      for (let i = 0; i < n; i++) {
        const c = a + 0.035 + (room * (i + 0.5)) / n;
        if (tier > 2) rail(out, 'rib', Q, c - 0.011, c + 0.011, 0, 0.42, fin);
        else strip(out, 'rib', Q, c - 0.011, c + 0.011, 0.2, fin);
      }
    }
  }
  // Slot between the bands: dark glass with a light line at every second floor.
  const [s0, s1] = [BANDS[0][1], BANDS[1][0]];
  strip(out, 'glass', Q, s0, s1, sunk, dark);
  if (sunk) {
    riser(out, 'metal', Q, s0, sunk, 0, 1, trim);
    riser(out, 'metal', Q, s1, sunk, 0, -1, trim);
    sill(out, 'metal', TURN, s0, s1, sunk, 0, true, trim);
  }
  if (tier > 1) {
    const F = steps(tier > 2 ? [22, 6, 20, 1] : [11, 3, 10, 1], 0.12, TURN - 0.05);
    for (const q of F) {
      const w = 0.006;
      face(
        out,
        'rib',
        skinAt(q - w, s0, sunk + 0.1),
        skinAt(q + w, s0, sunk + 0.1),
        skinAt(q + w, s1, sunk + 0.1),
        skinAt(q - w, s1, sunk + 0.1),
        frame,
      );
    }
  }
  // West end: closed plates with a field of louvers. The skin twists here, so it is divided across as well.
  const [l0, l1] = LOUVERS,
    [u0, u1] = [0.24, 0.9],
    across = tier > 1 ? [0, 0.12, u0, 0.4, 0.56, 0.73, u1, 1] : tier ? [0, 0.5, 1] : [0, 1],
    plates = (rows, from, to) => {
      const list = across.filter((t) => t >= from && t <= to);
      for (let i = 1; i < list.length; i++)
        strip(out, 'metal', rows, list[i - 1], list[i], 0, skin);
    };
  if (tier < 2) {
    plates(W, 0, 1);
    if (tier) {
      const V = steps(counts, l0, l1);
      strip(out, 'rib', V, u0, u1, 0.35, groove);
    }
  } else {
    const V = steps(counts, l0, l1),
      A = [TURN, l0],
      B = steps(counts, l1, 4);
    plates(A, 0, 1);
    plates(V, 0, u0);
    plates(V, u1, 1);
    plates(B, 0, 1);
    strip(out, 'rib', V, u0, u1, -0.9, groove);
    riser(out, 'metal', V, u0, -0.9, 0, 1, trim);
    riser(out, 'metal', V, u1, -0.9, 0, -1, trim);
    sill(out, 'metal', l0, u0, u1, -0.9, 0, false, trim);
    sill(out, 'metal', l1, u0, u1, -0.9, 0, true, trim);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const q = l0 + ((l1 - l0) * (i + 0.6)) / n,
        w = 0.0055,
        shift = i * 0.02;
      rail(out, 'metal', [q - w, q + w], u0 + shift, u1, -0.9, 0.15, trim);
    }
  }
}
/** Flat underside, low glazed base and columns below it. */
function base(out, tier) {
  const N = tier > 1 ? 14 : tier ? 7 : 3,
    n0 = outlineAt(OUTLINE_N, 4)[0],
    s0 = outlineAt(OUTLINE_S, 4)[0],
    n1 = 17.2,
    s1 = 7;
  const lerp = (a, b, i) => a + ((b - a) * i) / N;
  for (let i = 0; i < N; i++) {
    const a = onNorth(lerp(n1, n0, i), 9),
      b = onNorth(lerp(n1, n0, i + 1), 9),
      c = onSouth(lerp(s1, s0, i + 1), 9),
      d = onSouth(lerp(s1, s0, i), 9);
    face(out, 'concrete', a, d, c, b, slab);
  }
  // Back of the leaning foot, seen from below the body.
  const foot = tier ? [0, 0.08, 0.163] : [0, 0.163];
  for (let i = 0; i < foot.length - 1; i++) {
    const [a, b] = [foot[i], foot[i + 1]],
      n = (q, w = 3.2) => onNorth(...insetAt(OUTLINE_N, q, w)),
      m = (q, w = 3.2) => onSouth(...insetAt(OUTLINE_S, q, w));
    face(out, 'metal', n(a), m(a), m(b), n(b), fin);
    face(out, 'metal', n(a, 1.6), n(a), n(b), n(b, 1.6), trim);
    face(out, 'metal', m(a), m(a, 1.6), m(b, 1.6), m(b), trim);
  }
  const levels = tier > 1 ? [-2.5, 0.6, 4.2, 5, 8.2, 9] : [-2.5, 9],
    paint = tier > 1 ? [slab, dark, slab, dark, slab] : [dark];
  const M = tier ? 6 : 2;
  const ring = [];
  for (let i = 0; i <= M; i++) ring.push(onNorth(17.6 + (94.4 * i) / M, 0, -5));
  for (let i = M; i >= 0; i--) ring.push(onSouth(7.6 + (96.4 * i) / M, 0, -5));
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length];
    paint.forEach((color, k) => {
      const [y0, y1] = [levels[k], levels[k + 1]];
      face(
        out,
        color === dark ? 'glass' : 'concrete',
        [p[0], y0, p[2]],
        [q[0], y0, q[2]],
        [q[0], y1, q[2]],
        [p[0], y1, p[2]],
        color,
      );
    });
  });
  if (tier < 1) return;
  const sides = tier > 2 ? 10 : tier > 1 ? 6 : 4;
  for (const [F, from] of [
    [onNorth, 25],
    [onSouth, 17],
  ])
    for (let i = 0; i < 9; i++) {
      const [x, , z] = F(from + i * 10.8, 0, -1.6);
      for (let k = 0; k < sides; k++) {
        const a = (k * 2 * Math.PI) / sides,
          b = ((k + 1) * 2 * Math.PI) / sides,
          p = (v, y) => [x + 0.6 * Math.cos(v), y, z - 0.6 * Math.sin(v)];
        face(out, 'concrete', p(a, -2.5), p(b, -2.5), p(b, 9), p(a, 9), slab);
      }
    }
}
function build(out, tier) {
  for (const F of FRONTS) front(out, F, tier);
  skinParts(out, tier);
  base(out, tier);
  if (tier > 0) {
    letterW(out, FRONTS[0], 13, 75.6, 8, 6.6, false);
    letterW(out, FRONTS[1], 2, 72.6, 8.6, 7, true);
  }
  if (tier > 1) letterImax(out);
}
export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
