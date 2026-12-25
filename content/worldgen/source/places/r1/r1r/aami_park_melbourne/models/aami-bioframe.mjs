/**
 * AAMI Park: twenty triangulated roof shells over a rectangular bowl, on a concrete podium.
 * Local +Z runs north along the pitch, +X runs west; y = 0 is 5.5 m above sea level.
 */
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  skin: { graph: 'metal_painted', slot: 'roof', metallic: 0.05, roughness: 0.55 },
  glaze: { localRef: 'palette:#ffffff', slot: 'window', metallic: 0.05, roughness: 0.35 },
  steel: { graph: 'metal_painted', slot: 'trim', metallic: 0.05, roughness: 0.55 },
  slab: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  stand: { localRef: 'palette:#ffffff', slot: 'wall', metallic: 0, roughness: 0.85 },
};

/** Plan of each shell: outer scallop [x, z] and roof edge over the pitch (city footprints 2023). */
const PLAN = [
  {
    o: [
      [-37.7, 93.4],
      [-35.3, 96.3],
      [-32.4, 98.7],
      [-29.2, 100.5],
      [-25.6, 101.5],
      [-21.9, 101.9],
      [-18.2, 101.6],
      [-14.6, 100.4],
      [-11.3, 98.7],
    ],
    i: [
      [-36.7, 70.7],
      [-30.5, 69.8],
      [-24.3, 69.5],
      [-18.1, 69.8],
      [-12, 70.7],
    ],
  },
  {
    o: [
      [-11.3, 98.7],
      [-8.6, 101.2],
      [-5.4, 103.1],
      [-1.9, 104.3],
      [1.8, 104.7],
      [5.5, 104.2],
      [9.1, 102.9],
      [12.2, 100.9],
      [14.8, 98.3],
    ],
    i: [
      [-12, 70.7],
      [-5.5, 69.7],
      [1, 69.4],
      [7.6, 69.7],
      [14.1, 70.7],
    ],
  },
  {
    o: [
      [14.8, 98.3],
      [17.9, 100.3],
      [21.3, 101.7],
      [25, 102.2],
      [28.6, 102],
      [32.2, 100.9],
      [35.4, 99.2],
      [38.1, 96.6],
      [40.1, 93.6],
    ],
    i: [
      [14.1, 70.7],
      [20.6, 69.7],
      [27.1, 69.4],
      [33.7, 69.8],
      [40.1, 70.8],
    ],
  },
  {
    o: [
      [40.1, 93.6],
      [46.3, 93.9],
      [52.3, 92.8],
      [57.9, 90.3],
      [62.8, 86.5],
      [66.6, 81.7],
      [69.2, 76.1],
      [70.4, 70.1],
      [70.2, 64],
    ],
    i: [
      [40.1, 70.8],
      [41.9, 69.2],
      [43.5, 67.5],
      [45.1, 65.7],
      [46.6, 63.9],
    ],
  },
  {
    o: [
      [70.2, 64],
      [73.1, 61.7],
      [75.4, 58.9],
      [77.2, 55.7],
      [78.4, 52.3],
      [79.2, 48.8],
      [79.4, 45.1],
      [79.1, 41.5],
      [78.1, 38],
    ],
    i: [
      [46.6, 63.9],
      [45.7, 57.4],
      [45.4, 50.9],
      [45.7, 44.3],
      [46.5, 37.8],
    ],
  },
  {
    o: [
      [78.1, 38],
      [80.3, 35.2],
      [81.9, 32],
      [83, 28.6],
      [83.5, 25.1],
      [83.7, 21.5],
      [83.3, 18],
      [82.4, 14.5],
      [81.1, 11.3],
    ],
    i: [
      [46.5, 37.8],
      [45.6, 31.4],
      [45.4, 25],
      [45.6, 18.5],
      [46.5, 12.1],
    ],
  },
  {
    o: [
      [81.1, 11.3],
      [83, 8.4],
      [84.2, 5.2],
      [85, 1.8],
      [85.2, -1.6],
      [84.9, -5],
      [84.2, -8.4],
      [82.9, -11.5],
      [81, -14.4],
    ],
    i: [
      [46.5, 12.1],
      [45.6, 5.5],
      [45.4, -1.1],
      [45.6, -7.7],
      [46.5, -14.2],
    ],
  },
  {
    o: [
      [81, -14.4],
      [82.5, -17.5],
      [83.5, -20.9],
      [84, -24.3],
      [83.9, -27.8],
      [83.2, -31.3],
      [82, -34.6],
      [80.3, -37.6],
      [78, -40.2],
    ],
    i: [
      [46.5, -14.2],
      [45.7, -20.7],
      [45.5, -27.2],
      [45.7, -33.8],
      [46.5, -40.2],
    ],
  },
  {
    o: [
      [78, -40.2],
      [79.1, -43.8],
      [79.6, -47.5],
      [79.4, -51.2],
      [78.6, -54.9],
      [77.2, -58.4],
      [75.3, -61.5],
      [72.8, -64.3],
      [69.9, -66.7],
    ],
    i: [
      [46.5, -40.2],
      [45.8, -46.8],
      [45.5, -53.4],
      [45.7, -60],
      [46.6, -66.5],
    ],
  },
  {
    o: [
      [69.9, -66.7],
      [69.7, -72.6],
      [68.2, -78.3],
      [65.5, -83.5],
      [61.7, -88],
      [57, -91.5],
      [51.5, -93.9],
      [45.7, -94.9],
      [39.8, -94.5],
    ],
    i: [
      [46.6, -66.5],
      [45, -68.1],
      [43.4, -69.7],
      [41.8, -71.4],
      [40.2, -73],
    ],
  },
  {
    o: [
      [39.8, -94.5],
      [37.8, -97.7],
      [35.1, -100.4],
      [31.8, -102.4],
      [28.1, -103.5],
      [24.2, -103.7],
      [20.4, -103.1],
      [16.9, -101.5],
      [13.9, -99.1],
    ],
    i: [
      [40.2, -73],
      [33.7, -72.2],
      [27.1, -71.9],
      [20.5, -72.1],
      [14, -72.9],
    ],
  },
  {
    o: [
      [13.9, -99.1],
      [11.2, -101.7],
      [8.1, -103.7],
      [4.5, -104.9],
      [0.8, -105.4],
      [-2.9, -104.9],
      [-6.4, -103.8],
      [-9.6, -101.8],
      [-12.2, -99.2],
    ],
    i: [
      [14, -72.9],
      [7.6, -72],
      [1.1, -71.7],
      [-5.4, -72.1],
      [-11.8, -73.1],
    ],
  },
  {
    o: [
      [-12.2, -99.2],
      [-15.1, -101.6],
      [-18.5, -103.2],
      [-22.2, -104],
      [-26, -103.8],
      [-29.6, -102.7],
      [-32.8, -100.7],
      [-35.5, -98.1],
      [-37.4, -94.8],
    ],
    i: [
      [-11.8, -73.1],
      [-18.4, -72.2],
      [-25, -71.9],
      [-31.7, -72.2],
      [-38.3, -73],
    ],
  },
  {
    o: [
      [-37.4, -94.8],
      [-43.4, -95],
      [-49.3, -93.9],
      [-54.8, -91.4],
      [-59.6, -87.7],
      [-63.5, -83.1],
      [-66.3, -77.8],
      [-67.9, -72],
      [-68.1, -65.9],
    ],
    i: [
      [-38.3, -73],
      [-39.7, -71.3],
      [-41.2, -69.6],
      [-42.7, -67.9],
      [-44.2, -66.2],
    ],
  },
  {
    o: [
      [-68.1, -65.9],
      [-71.2, -63.8],
      [-73.8, -61],
      [-75.8, -57.9],
      [-77.1, -54.4],
      [-77.7, -50.7],
      [-77.6, -46.9],
      [-76.8, -43.3],
      [-75.4, -39.8],
    ],
    i: [
      [-44.2, -66.2],
      [-43.3, -59.7],
      [-43, -53.2],
      [-43.3, -46.6],
      [-44, -40.1],
    ],
  },
  {
    o: [
      [-75.4, -39.8],
      [-78.1, -37.4],
      [-80.3, -34.5],
      [-81.8, -31.1],
      [-82.6, -27.6],
      [-82.6, -23.9],
      [-81.9, -20.3],
      [-80.5, -17],
      [-78.5, -13.9],
    ],
    i: [
      [-44, -40.1],
      [-43.2, -33.6],
      [-43, -27.1],
      [-43.2, -20.5],
      [-44, -14],
    ],
  },
  {
    o: [
      [-78.5, -13.9],
      [-80.9, -11.2],
      [-82.6, -8],
      [-83.7, -4.5],
      [-84.1, -0.9],
      [-83.7, 2.7],
      [-82.8, 6.2],
      [-81, 9.4],
      [-78.7, 12.2],
    ],
    i: [
      [-44, -14],
      [-43.3, -7.6],
      [-43, -1.2],
      [-43.3, 5.3],
      [-44, 11.7],
    ],
  },
  {
    o: [
      [-78.7, 12.2],
      [-80.6, 15.3],
      [-82, 18.6],
      [-82.6, 22.2],
      [-82.5, 25.8],
      [-81.7, 29.3],
      [-80.2, 32.6],
      [-78, 35.5],
      [-75.3, 37.9],
    ],
    i: [
      [-44, 11.7],
      [-43.2, 18.3],
      [-42.9, 24.9],
      [-43.2, 31.5],
      [-44, 38.1],
    ],
  },
  {
    o: [
      [-75.3, 37.9],
      [-76.9, 41.3],
      [-77.8, 45],
      [-78.1, 48.8],
      [-77.5, 52.5],
      [-76.2, 56.1],
      [-74.3, 59.3],
      [-71.6, 62],
      [-68.5, 64.2],
    ],
    i: [
      [-44, 38.1],
      [-43.3, 44.6],
      [-43.1, 51.1],
      [-43.3, 57.6],
      [-44, 64.1],
    ],
  },
  {
    o: [
      [-68.5, 64.2],
      [-68.7, 70.4],
      [-67.4, 76.4],
      [-64.6, 82],
      [-60.6, 86.7],
      [-55.7, 90.4],
      [-50, 92.8],
      [-43.8, 93.8],
      [-37.7, 93.4],
    ],
    i: [
      [-44, 64.1],
      [-42.3, 66],
      [-40.6, 67.8],
      [-39, 69.7],
      [-36.7, 70.7],
    ],
  },
];

/**
 * Roof heights above sea level from the pitch edge to the outer edge (city point cloud 2018),
 * at these shares of the depth. Shells of the same place in the plan share one row.
 */
const DEPTHS = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1];
const CREST = {
  end: [26.6, 28.3, 28.9, 28.8, 27.9, 26.2, 23.1, 19.5],
  endSide: [28.3, 29.5, 29.7, 29.3, 28, 26.1, 22.8, 19.2],
  corner: [30, 31, 31.1, 30.5, 29.2, 27.4, 24.2, 20.6],
  flankSide: [35.2, 36.6, 37, 36.8, 35.5, 33.5, 30.1, 26],
  flank: [39.4, 40.8, 41.2, 40.8, 39.4, 37, 33, 28.5],
  middle: [40.4, 41.8, 42.4, 42.2, 40.6, 38.3, 34, 29],
};
const VALLEY = {
  end: [24.2, 25.2, 25.7, 25.5, 24.5, 23.1, 20.8, 18.3],
  endCorner: [27.6, 28, 27.9, 26.8, 25.7, 24, 20.7, 17.6],
  corner: [29.6, 30.4, 30.9, 30.7, 29.5, 28, 25.6, 22.6],
  flankSide: [35, 35.8, 36.2, 35.9, 34.4, 32.5, 29.3, 24.6],
  flank: [37.8, 38.6, 39, 38.7, 37, 34.9, 31.4, 26.5],
};
const crests = ['endSide', 'end', 'endSide', 'corner', 'flankSide', 'flank', 'middle', 'flank'];
crests.push('flankSide', 'corner');
const valleys = ['endCorner', 'end', 'end', 'endCorner', 'corner', 'flankSide', 'flank', 'flank'];
valleys.push('flankSide', 'corner');
const SEA = 5.5;
const FOOT = 7.1;

const white = rgb('e9eae6'),
  whites = ['eceeea', 'e4e6e2', 'e8e9e4'].map(rgb),
  joint = rgb('3a3f42'),
  panes = ['5d656a', '737c81', '8b9498'].map(rgb),
  under = rgb('cfd4d0'),
  rib = rgb('eef0ec'),
  concrete = rgb('b5b2aa'),
  dark = rgb('565c5e'),
  door = rgb('2f373b'),
  greens = ['5f9f45', '74ad52', '86b963', 'cfd8c4'].map(rgb),
  step = rgb('b9bcb4'),
  turf = ['5c8f41', '689c4a'].map(rgb),
  chalk = rgb('f0f2ea'),
  lamp = rgb('f6f4e6');

const mix = (a, b, t) => a + (b - a) * t;
const lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s);
const unit = (v) => {
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
};
const along = (list, u) => {
  const s = Math.min(1, Math.max(0, u)) * (list.length - 1),
    k = Math.min(list.length - 2, Math.floor(s));
  return lerp(list[k], list[k + 1], s - k);
};
const height = (row, t) => {
  let k = 0;
  while (k < DEPTHS.length - 2 && t > DEPTHS[k + 1]) k++;
  const f = (t - DEPTHS[k]) / (DEPTHS[k + 1] - DEPTHS[k]);
  const [a, b] = [row[Math.max(0, k - 1)], row[Math.min(row.length - 1, k + 2)]];
  const [p, q] = [row[k], row[k + 1]];
  // A cubic through the samples, so that the shells curve without a kink.
  return p + 0.5 * f * (q - a + f * (2 * a - 5 * p + 4 * q - b + f * (3 * (p - q) + b - a)));
};

/** Points of shell k at u (0..1 across it) from the foot on the podium up to the pitch edge. */
function rib3(k, u) {
  const { o, i } = PLAN[k],
    a = along(i, u),
    b = along(o, u),
    out = unit([b[0] - a[0], b[1] - a[1]]);
  const [left, right, top] = [
    VALLEY[valleys[k % 10]],
    VALLEY[valleys[(k + 1) % 10]],
    CREST[crests[k % 10]],
  ];
  const bulge = 1 - (2 * u - 1) ** 2;
  const at = (t) => mix(mix(height(left, t), height(right, t), u), height(top, t), bulge) - SEA;
  const pts = [];
  const h = at(1);
  for (let s = 0; s < 8; s++) {
    const f = s / 8,
      d = 2 * f * (1 - f) * 0.7 - (1 - f) ** 2 * 2.4,
      y = (1 - f) ** 2 * FOOT + 2 * f * (1 - f) * mix(FOOT, h, 0.6) + f * f * h;
    pts.push([b[0] + out[0] * d, y, b[1] + out[1] * d]);
  }
  for (let s = 24; s >= 0; s--) {
    const [x, z] = lerp(a, b, s / 24);
    pts.push([x, at(s / 24), z]);
  }
  return pts;
}
/** Resamples a rib into rows of even length; row 0 is the foot. */
function rows(pts, count) {
  const len = [0];
  for (let s = 1; s < pts.length; s++)
    len.push(len[s - 1] + Math.hypot(...pts[s].map((v, c) => v - pts[s - 1][c])));
  const out = [];
  for (let r = 0; r <= count; r++) {
    const want = (len.at(-1) * r) / count;
    let s = 1;
    while (s < pts.length - 1 && len[s] < want) s++;
    out.push(lerp(pts[s - 1], pts[s], (want - len[s - 1]) / (len[s] - len[s - 1])));
  }
  return out;
}
/** Half the open joint between two shells: wide at the foot, closed above the middle. */
const gap = (r, count) => {
  const f = Math.max(0, Math.min(1, 1 - r / count / 0.62));
  return 0.05 + 0.95 * f * f * (3 - 2 * f);
};

function shellGrid(k, bays, count, open) {
  const wide = Math.hypot(...PLAN[k].o.at(-1).map((v, c) => v - PLAN[k].o[0][c]));
  const memo = new Map();
  const point = (u, r) => {
    const e = open ? gap(r, count) / wide : 0,
      w = Math.min(1 - e, Math.max(e, u)),
      key = w.toFixed(6);
    if (!memo.has(key)) memo.set(key, rows(rib3(k, w), count));
    return memo.get(key)[r];
  };
  const grid = [];
  for (let r = 0; r <= count; r++) {
    const us =
      r % 2
        ? [0, ...Array.from({ length: bays }, (_, i) => (i + 0.5) / bays), 1]
        : Array.from({ length: bays + 1 }, (_, i) => i / bays);
    grid.push(us.map((u) => ({ u, p: point(u, r) })));
  }
  const heart = (u) => {
    const [x, z] = lerp(along(PLAN[k].i, u), along(PLAN[k].o, u), 0.55);
    return [x, 7, z];
  };
  return { grid, heart, inner: ({ u, p }, d) => add(p, unit(add(heart(u), p, -1)), d) };
}
/** The triangles of a shell; `down` marks those that stand on their tip. */
function cells(grid) {
  const list = [];
  for (let r = 0; r + 1 < grid.length; r++) {
    const low = grid[r],
      high = grid[r + 1],
      even = r % 2 === 0;
    const few = even ? low : high,
      many = even ? high : low;
    for (let i = 0; i + 1 < few.length; i++)
      list.push({
        r,
        i,
        down: !even,
        v: even ? [few[i], few[i + 1], many[i + 1]] : [many[i + 1], few[i + 1], few[i]],
      });
    for (let i = 0; i + 1 < many.length; i++)
      list.push({
        r,
        i,
        down: even,
        v: even ? [few[i], many[i + 1], many[i]] : [many[i], many[i + 1], few[i]],
      });
  }
  return list;
}
const isGlass = ({ r, i, down }, count) => {
  const row = (r / count) * 12;
  if (row < 1) return down && i % 3 !== 0;
  if (row < 4) return down || (i + r) % 3 === 0;
  if (row < 5) return down && i % 2 === 1;
  return row < 6 && !down && i % 3 === 1;
};

function shell(out, k, opts) {
  const { bays, count, joints, open, ribs } = opts;
  const n = k % 10 === 3 || k % 10 === 9 ? bays + (bays > 2 ? 2 : 1) : bays;
  const { grid, inner } = shellGrid(k, n, count, open);
  const face = (slot, a, b, c, color) => tri(out, slot, a, b, c, color);
  const deep = 0.7;
  for (const cell of cells(grid)) {
    const [a, b, c] = cell.v.map((v) => v.p),
      glass = isGlass(cell, count);
    const color = glass
      ? panes[(cell.r + cell.i + (cell.down ? 1 : 0)) % 3]
      : whites[(cell.r * 2 + cell.i) % 3];
    const slot = glass ? 'glaze' : 'skin';
    if (joints) {
      face('skin', a, b, c, joint);
      const mid = [0, 1, 2].map((q) => (a[q] + b[q] + c[q]) / 3);
      const lift = unit(cross(add(b, a, -1), add(c, a, -1)));
      const [d, e, f] = [a, b, c].map((v) => add(add(v, unit(add(mid, v, -1)), 0.15), lift, 0.05));
      face(slot, d, e, f, color);
    } else face(slot, a, b, c, color);
    const [d, e, f] = cell.v.map((v) => inner(v, deep));
    face('skin', e, d, f, under);
    if (ribs) lattice(out, [d, e, f], 0.16);
  }
  if (!open) return;
  const strip = (list, flip) => {
    for (let s = 0; s + 1 < list.length; s++) {
      const [a, b] = [list[s], list[s + 1]],
        [c, d] = [inner(b, deep), inner(a, deep)];
      if (flip) quad4(out, 'skin', b.p, a.p, d, c, white);
      else quad4(out, 'skin', a.p, b.p, c, d, white);
    }
  };
  strip(
    grid.map((row) => row[0]),
    false,
  );
  strip(
    grid.map((row) => row.at(-1)),
    true,
  );
  strip(grid[0], true);
  strip(grid.at(-1), false);
}
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
/** White ribs under a panel: one flat bar along two of its sides. */
function lattice(out, [a, b, c], w) {
  const low = unit(cross(add(b, a, -1), add(c, a, -1)));
  const s = low[1] > 0 ? -1 : 1;
  for (const [p, q, m] of [
    [a, b, c],
    [b, c, a],
  ]) {
    const side = unit(add(m, lerp(p, q, 0.5), -1)),
      lift = (v, d) => add(add(v, side, d), low, 0.07 * s);
    const [A, B, C, D] = [lift(p, -w), lift(q, -w), lift(q, w), lift(p, w)];
    const n = cross(add(B, A, -1), add(C, A, -1));
    if (n[0] * low[0] * s + n[1] * low[1] * s + n[2] * low[2] * s > 0)
      quad4(out, 'steel', A, B, C, D, rib);
    else quad4(out, 'steel', D, C, B, A, rib);
  }
}
/** Glazed joint between shell k and the next one, with white rungs. */
function seam(out, k, count, rungs) {
  const A = shellGrid(k, 1, count, true),
    B = shellGrid((k + 1) % 20, 1, count, true);
  const at = (r, d) => {
    const a = { u: 1, p: A.grid[r].at(-1).p },
      b = { u: 0, p: B.grid[r][0].p };
    return [A.inner(a, d), B.inner(b, d)];
  };
  for (let r = 0; r < count; r++) {
    const glass = r / count < 0.5;
    const [slot, color] = glass ? ['glaze', panes[r % 2]] : ['skin', white];
    const [a, b] = at(r, 0.35),
      [d, c] = at(r + 1, 0.35),
      [e, f] = at(r, 0.6),
      [h, g] = at(r + 1, 0.6);
    quad4(out, slot, a, b, c, d, color);
    quad4(out, slot, f, e, h, g, color);
    if (r === 0) quad4(out, slot, b, a, e, f, color);
    if (r === count - 1) quad4(out, slot, d, c, g, h, color);
    if (!rungs || !glass) continue;
    const [p, q] = at(r + 1, 0.1),
      [s, t] = at(r + 1, 0.36);
    member(out, lerp(p, s, 0.5), lerp(q, t, 0.5), 0.17, 0.17, 5, rib);
  }
}

/** Closed round bar from a to b. */
function member(out, a, b, ra, rb, sides, color, slot = 'steel') {
  const d = unit(add(b, a, -1)),
    e = unit(cross(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
    f = cross(e, d);
  const ring = (c, r) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (i / sides) * 2 * Math.PI;
      return add(add(c, e, r * Math.cos(t)), f, r * Math.sin(t));
    });
  const [p, q] = [ring(a, ra), ring(b, rb)];
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    quad4(out, slot, p[j], p[i], q[i], q[j], color);
    tri(out, slot, p[i], p[j], a, color);
    tri(out, slot, q[j], q[i], b, color);
  }
}
/** Vertical prism over an outline [x, z], with optional hole, closed at the top. */
function prism(out, slot, ring, y0, y1, side, top, hole) {
  const area = (r) =>
    r.reduce((s, [x, z], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * z, 0);
  const turn = (r, sign) => (area(r) * sign > 0 ? r : [...r].reverse());
  const walls = (r) =>
    r.forEach(([x, z], i) => {
      const [a, b] = r[(i + 1) % r.length];
      quad4(out, slot, [x, y0, z], [a, y0, b], [a, y1, b], [x, y1, z], side);
    });
  const outer = turn(ring, -1),
    all = [...outer],
    cut = hole && turn(hole, 1);
  walls(outer);
  if (cut) {
    walls(cut);
    all.push(...cut);
  }
  const t = earcut(all.flat(), cut ? [outer.length] : undefined);
  for (let i = 0; i < t.length; i += 3) {
    let [a, b, c] = [all[t[i]], all[t[i + 1]], all[t[i + 2]]];
    if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b];
    tri(out, slot, [a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], top);
  }
}
const box = (out, slot, x0, x1, z0, z1, y0, y1, side, top = side) =>
  prism(
    out,
    slot,
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
    y0,
    y1,
    side,
    top,
  );

/** Seating: middle of the pitch, half size at the front wall, and the ring at distance d. */
const MID = [1.5, -1],
  HALF = [44.5, 70];
function ringAt(d, steps, block) {
  const pts = [],
    r = 5 + d;
  for (const [sx, sz, from] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ])
    for (let s = 0; s <= steps; s++) {
      const t = ((from + s / steps) * Math.PI) / 2;
      pts.push([
        MID[0] + sx * (HALF[0] - 5) + r * Math.cos(t),
        MID[1] + sz * (HALF[1] - 5) + r * Math.sin(t),
      ]);
    }
  if (!block) return pts;
  return pts.flatMap((p, i) => {
    const q = pts[(i + 1) % pts.length],
      straight = (i + 1) % (steps + 1) === 0,
      n = straight
        ? Math.round(
            Math.abs(i % (2 * steps + 2) === steps ? 2 * (HALF[0] - 5) : 2 * (HALF[1] - 5)) / block,
          )
        : 1;
    return Array.from({ length: n }, (_, s) => lerp(p, q, s / n));
  });
}
/** Sweeps a closed profile of [distance, height] round the bowl. */
function lowerTier(out, tier, block, corner) {
  const at = (d, y) => ringAt(d, corner, block).map(([x, z]) => [x, y, z]);
  const profile = [
    [0, -0.8],
    [0, 3.9],
    [0.5, 3.9],
  ];
  for (let s = 0; s < tier; s++) {
    const [y, d] = [3.9 + (6.5 * (s + 1)) / tier, 0.5 + (13.5 * s) / tier];
    profile.push([d, y], [0.5 + (13.5 * (s + 1)) / tier, y]);
  }
  profile.push([14, -0.8]);
  const loops = profile.map(([d, y]) => at(d, y));
  for (let s = 0; s + 1 < loops.length; s++) {
    const [p, q] = [loops[s], loops[s + 1]],
      row = Math.floor((s - 2) / 2),
      seat = s > 1 && s < loops.length - 2;
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length;
      const color = seat
        ? greens[tier < 8 ? row % 3 : ((row * 5 + i * 3 + ((row * i) % 7)) % 9) % 4]
        : concrete;
      quad4(out, 'stand', p[i], p[j], q[j], q[i], color);
    }
  }
  if (!block || tier < 8) return;
  // Aisles between the blocks, laid on the noses of the rows.
  const [a, b] = [at(1.0, 0), at(13.6, 0)];
  a.forEach((p, i) => {
    const q = b[i],
      t = unit([q[0] - p[0], 0, q[2] - p[2]]),
      w = [-t[2] * 0.6, 0, t[0] * 0.6],
      up = (v, y) => [v[0], y, v[2]];
    const [y0, y1] = [4.75, 10.95];
    quad4(
      out,
      'stand',
      up(add(p, w), y0),
      up(add(q, w), y1),
      up(add(q, w, -1), y1),
      up(add(p, w, -1), y0),
      step,
    );
  });
}
/** Upper tier on one long side, over the glazed band of rooms. */
function upperTier(out, side, tier, blocks) {
  const x = (d) => MID[0] + side * (HALF[0] + d),
    [z0, z1] = [-52, 52];
  const profile = [
    [15, 9],
    [15, 13.4],
    [12.4, 13.6],
    [12.4, 15.2],
    [13, 15.2],
  ];
  for (let s = 0; s < tier; s++) {
    const y = 15.2 + (9.2 * (s + 1)) / tier;
    profile.push([13 + (13 * s) / tier, y], [13 + (13 * (s + 1)) / tier, y]);
  }
  profile.push([26, 18], [16, 9]);
  const last = profile.length;
  const put = (a, b, c, d, slot, color) =>
    side > 0 ? quad4(out, slot, a, b, c, d, color) : quad4(out, slot, d, c, b, a, color);
  for (let s = 0; s < last; s++) {
    const [p, q] = [profile[s], profile[(s + 1) % last]],
      seat = s > 3 && s < last - 2,
      row = Math.floor((s - 4) / 2);
    const n = seat ? blocks : s === 0 ? Math.max(1, blocks) : 1;
    for (let i = 0; i < n; i++) {
      const [a, b] = [mix(z0, z1, i / n), mix(z0, z1, (i + 1) / n)];
      const color = seat
        ? greens[tier < 8 ? row % 3 : ((row * 3 + i * 5 + ((row * i) % 5)) % 9) % 4]
        : s === 0
          ? i % 2
            ? panes[0]
            : door
          : s === 2
            ? white
            : concrete;
      put(
        [x(p[0]), p[1], a],
        [x(p[0]), p[1], b],
        [x(q[0]), q[1], b],
        [x(q[0]), q[1], a],
        s === 0 ? 'glaze' : 'stand',
        color,
      );
    }
  }
  const t = earcut(profile.flat());
  for (let i = 0; i < t.length; i += 3) {
    let [a, b, c] = [profile[t[i]], profile[t[i + 1]], profile[t[i + 2]]];
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (turn * side < 0) [b, c] = [c, b];
    const p = (v, z) => [x(v[0]), v[1], z];
    tri(out, 'stand', p(a, z1), p(b, z1), p(c, z1), concrete);
    tri(out, 'stand', p(c, z0), p(b, z0), p(a, z0), concrete);
  }
}

/** Grass with mowing stripes and the lines of a football pitch. */
function pitch(out, stripes, lines) {
  const [x0, x1, z0, z1] = [MID[0] - 44.4, MID[0] + 44.4, MID[1] - 69.9, MID[1] + 69.9],
    y = 2.8;
  for (let s = 0; s < stripes; s++) {
    const [a, b] = [mix(z0, z1, s / stripes), mix(z0, z1, (s + 1) / stripes)];
    quad4(out, 'stand', [x0, y, b], [x1, y, b], [x1, y, a], [x0, y, a], turf[s % 2]);
  }
  if (!lines) return;
  const bar = (a, b, c, d) =>
    quad4(
      out,
      'stand',
      [a, y + 0.06, d],
      [b, y + 0.06, d],
      [b, y + 0.06, c],
      [a, y + 0.06, c],
      chalk,
    );
  const frame = (a, b, c, d) => {
    bar(a, b, c, c + 0.3);
    bar(a, b, d - 0.3, d);
    bar(a, a + 0.3, c + 0.3, d - 0.3);
    bar(b - 0.3, b, c + 0.3, d - 0.3);
  };
  const [u, v] = MID;
  frame(u - 34, u + 34, v - 52.5, v + 52.5);
  bar(u - 33.7, u + 33.7, v - 0.15, v + 0.15);
  for (const s of [-1, 1]) {
    const e = v + s * 52.2,
      f = v + s * 36;
    bar(u - 20.2, u + 20.2, f - 0.15, f + 0.15);
    for (const q of [-20.2, 20.2])
      bar(u + q - 0.15, u + q + 0.15, Math.min(e, f + s * 0.15), Math.max(e, f + s * 0.15));
  }
  for (let i = 0; i < 24; i++) {
    const p = (k, r) => [
      u + r * Math.cos((k / 12) * Math.PI),
      y + 0.09,
      v + r * Math.sin((k / 12) * Math.PI),
    ];
    quad4(out, 'stand', p(i + 1, 9.3), p(i, 9.3), p(i, 9), p(i + 1, 9), chalk);
  }
}

/** Concrete podium on both long sides (city footprints 2023, simplified). */
const PODIUM = [
  [
    [58, 66],
    [70.4, 69.7],
    [76.8, 68.8],
    [80.7, 53.9],
    [98.8, 51.9],
    [95.2, 26.3],
    [96.6, 26],
    [96.4, 21.3],
    [102.2, -20.2],
    [98.7, -22.1],
    [102.1, -36.6],
    [104.3, -37.2],
    [107.2, -57.8],
    [76.1, -78.3],
    [76.2, -87.5],
    [66.3, -97.2],
    [59.3, -90],
    [56, -84],
  ],
  [
    [-58, -80],
    [-62.6, -84.5],
    [-66, -78.6],
    [-67.1, -80.9],
    [-90.5, -70.3],
    [-90.4, -67],
    [-102.2, -67.6],
    [-102.4, -54.9],
    [-90.3, -50.2],
    [-90.3, -37.7],
    [-95.7, -28],
    [-95.9, 30.9],
    [-93.7, 30.9],
    [-93.7, 35.1],
    [-95.7, 37],
    [-95.6, 52.1],
    [-93.2, 53.1],
    [-92.6, 56.5],
    [-77, 54.2],
    [-75, 58.2],
    [-66, 66],
    [-58, 66],
  ],
];
function base(out, tier) {
  const foot = [];
  for (let k = 0; k < 20; k++)
    for (const u of tier > 0 ? [0, 0.17, 0.33, 0.5, 0.67, 0.83] : [0, 0.5]) {
      const { o, i } = PLAN[k],
        [a, b] = [along(i, u), along(o, u)],
        n = unit([b[0] - a[0], b[1] - a[1]]);
      foot.push([b[0] - n[0] * 3.4, b[1] - n[1] * 3.4]);
    }
  prism(out, 'slab', foot, -0.8, 7.05, dark, concrete, ringAt(9.5, tier > 0 ? 3 : 1));
  for (const ring of PODIUM) prism(out, 'slab', ring, -0.8, 6.5, concrete, concrete);
  if (tier < 2) return;
  // Steps from the podium to the street, north end.
  const steps = 8;
  for (let s = 0; s < steps; s++) {
    const y = 6.5 * (1 - (s + 1) / (steps + 1));
    box(out, 'slab', -91.5, -78, 55 + s * 1.7, 55 + (s + 1) * 1.7, -0.8, y, concrete, step);
    box(out, 'slab', 84, 97, 51.5 + s * 1.7, 51.5 + (s + 1) * 1.7, -0.8, y, concrete, step);
  }
  // Parapet of the podium and the dark openings under it.
  for (const ring of PODIUM)
    for (let i = 1; i + 2 < ring.length; i++) {
      const [a, b] = [ring[i], ring[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 3 || Math.min(Math.abs(a[0]), Math.abs(b[0])) < 74) continue;
      const t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        n = [t[1], -t[0]],
        sign = n[0] * (a[0] + b[0]) + n[1] * (a[1] + b[1]) > 0 ? 1 : -1;
      const at = (s, d) => [a[0] + t[0] * s + n[0] * d * sign, a[1] + t[1] * s + n[1] * d * sign];
      const slab = (s0, s1, d0, d1, y0, y1, color, slot) =>
        prism(out, slot, [at(s0, d0), at(s1, d0), at(s1, d1), at(s0, d1)], y0, y1, color, color);
      if (Math.max(a[1], b[1]) < 50 || a[0] * sign < 0)
        slab(0.1, l - 0.1, -0.4, 0.08, 6.3, 7.5, concrete, 'slab');
      const bays = Math.floor((l - 2) / 6);
      for (let s = 0; s < bays; s++)
        slab(
          1 + ((l - 2) * (s + 0.12)) / bays,
          1 + ((l - 2) * (s + 0.88)) / bays,
          -0.2,
          0.06,
          0.3,
          4.4,
          door,
          'glaze',
        );
    }
}
/** Gates under the shells at both ends. */
function gates(out) {
  for (const k of [0, 1, 2, 10, 11, 12])
    for (const u of [0.3, 0.5, 0.7]) {
      const { o, i } = PLAN[k],
        s = Math.sign(o[4][1]),
        [a, b] = [along(i, u), along(o, u)],
        n = unit([b[0] - a[0], b[1] - a[1]]),
        z = b[1] - n[1] * 3.4,
        x = b[0] - n[0] * 3.4;
      box(
        out,
        'glaze',
        x - 2.2,
        x + 2.2,
        Math.min(z - s * 1.2, z + s * 0.35),
        Math.max(z - s * 1.2, z + s * 0.35),
        -0.4,
        3.6,
        door,
      );
    }
}

/** Light towers in the valleys beside the corner shells; they lean in over the bowl. */
function lights(out, tier) {
  for (const [x, z, s] of [
    [41.8, 70.4, 1],
    [-39.3, 70.6, 1],
    [41.8, -72.6, -1],
    [-39.3, -72.6, -1],
  ]) {
    const at = (y, u, d = 0) => [x + u, y, z + s * ((48.2 - y) * 0.23 + d)];
    const sides = tier > 1 ? 6 : 3;
    if (tier < 2) {
      member(out, at(14, 0), at(48.2, 0), 1, 1.5, sides, white);
      continue;
    }
    for (const e of [-1.5, 1.5]) {
      member(out, at(12, e * 1.4), at(48.2, e), 0.24, 0.2, sides, rib);
      member(out, at(12, e * 0.9, 4.6), at(37, e * 0.8, 0.5), 0.2, 0.17, sides, rib);
    }
    const levels = [14, 18.6, 23.2, 27.8, 32.4, 37];
    for (let i = 0; i < 5; i++) {
      const [p, q] = [levels[i], levels[i + 1]],
        w = (y) => 1.5 * mix(1.4, 1, (y - 12) / 36),
        back = (y) => mix(4.6, 0.5, (y - 12) / 25),
        side = i % 2 ? 1 : -1;
      member(out, at(p, -w(p) * side), at(q, w(q) * side), 0.12, 0.12, 4, rib);
      for (const e of [-1, 1])
        member(out, at(p, w(p) * e), at(q, w(q) * e * 0.8, back(q)), 0.12, 0.12, 4, rib);
      member(out, at(q, -w(q)), at(q, w(q)), 0.12, 0.12, 4, rib);
    }
    for (let i = 0; i < 7; i++) {
      const y = 37.9 + i * 1.6,
        [a, b] = [at(y, -2), at(y, 2)];
      const z0 = a[2] - s * 0.62,
        z1 = a[2] - s * 0.2;
      abox(
        out,
        'steel',
        [a[0], y - 0.42, Math.min(z0, z1)],
        [b[0], y + 0.42, Math.max(z0, z1)],
        lamp,
      );
    }
  }
}

export function buildSkyline(out) {
  for (let k = 0; k < 20; k++) shell(out, k, { bays: 1, count: 4 });
  base(out, 0);
  lowerTier(out, 1, 0, 1);
  for (const s of [-1, 1]) upperTier(out, s, 1, 1);
  pitch(out, 1, false);
  lights(out, 0);
}
export function buildDistrict(out) {
  for (let k = 0; k < 20; k++) shell(out, k, { bays: 3, count: 7 });
  base(out, 1);
  lowerTier(out, 3, 0, 3);
  for (const s of [-1, 1]) upperTier(out, s, 3, 6);
  pitch(out, 11, false);
  lights(out, 1);
}
export function buildStreet(out) {
  for (let k = 0; k < 20; k++) {
    shell(out, k, { bays: 5, count: 12, open: true });
    seam(out, k, 12, false);
  }
  base(out, 2);
  gates(out);
  lowerTier(out, 5, 10, 4);
  for (const s of [-1, 1]) upperTier(out, s, 5, 10);
  pitch(out, 11, true);
  lights(out, 2);
}
export function buildCloseup(out) {
  for (let k = 0; k < 20; k++) {
    shell(out, k, { bays: 5, count: 12, open: true, joints: true, ribs: true });
    seam(out, k, 12, true);
  }
  base(out, 3);
  gates(out);
  lowerTier(out, 14, 8, 5);
  for (const s of [-1, 1]) upperTier(out, s, 14, 13);
  pitch(out, 11, true);
  lights(out, 3);
}
