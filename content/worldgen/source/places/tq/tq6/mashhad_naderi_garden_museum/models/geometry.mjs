/** Tomb of Nader Shah: relief granite halls under a folded canopy, statue tower, garden terrace. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_granite', roughness: 0.88, metallic: 0 },
  canopy: { slot: 'door', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark museum glazing',
    roughness: 0.35,
    metallic: 0.1,
  },
};
const FRAME = rgb('b3a995'),
  PANEL = rgb('8d8576'),
  SHADE = rgb('5f594e'),
  MEAN = rgb('978e7e'),
  SLAB = [rgb('b1a797'), rgb('aba191'), rgb('b6ad9d')],
  LINE = rgb('6f675b'),
  SOFFIT = rgb('7d766a'),
  GRANITE = [rgb('827f79'), rgb('8b8882'), rgb('797670')],
  SEAM = rgb('5b5852'),
  PAVING = rgb('aba08e'),
  PAVING_LINE = rgb('9a8f7d'),
  DECK = rgb('a39c90'),
  TENT = [rgb('575147'), rgb('4d483f')],
  DARK = rgb('2a2925'),
  GLASS = [rgb('272d30'), rgb('30373a')],
  BRONZE = [rgb('57635a'), rgb('4d5850'), rgb('616d63')],
  CASE = rgb('7f9896'),
  BASIN = rgb('b39b77');

/**
 * Plan and heights in meters, from the south corner of the museum block at floor level:
 * x runs along the front to the tower, z toward the front stairs. Read from six fitted photographs.
 */
const FLOOR = 2.7,
  SHIFT = [-18.1, 9],
  FOOT = -FLOOR - 1.2,
  GROUND = -FLOOR,
  EAVE = 2.2,
  TOP = 5.15,
  DEPTH = 18.8,
  BLOCK = 6.55,
  BLOCK_LOW = 8.95,
  HALL = 27.2,
  BAY = 4.5,
  AXIS = 9.2,
  LINK = -5.5;
const TOWER = 36,
  BACK = -5.7,
  CROWN = 11.45,
  LEDGE = 9.4,
  STEP = 38.4,
  NICHE = -2.8;
const slopeBack = (y) => 40.74 + ((CROWN - y) * 6.36) / 14.05;
const slopeFront = (y) => 41.8 + ((LEDGE - y) * 2.9) / 12;

const lerp = (a, b, t) => a + (b - a) * t;
const UV = [
  [0, 0],
  [1, 0],
  [0, 1],
];
const put = ([x, y, z]) => [x + SHIFT[0], y + FLOOR, z + SHIFT[1]];
function tri(out, slot, points, color, want) {
  let p = points.map(put),
    n = normalFor(...p);
  if (!n.every(Number.isFinite)) return;
  if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) {
    p = [p[0], p[2], p[1]];
    n = n.map((v) => -v);
  }
  const u = p[1].map((v, i) => v - p[0][i]),
    w = p[2].map((v, i) => v - p[0][i]);
  const area = Math.hypot(
    u[1] * w[2] - u[2] * w[1],
    u[2] * w[0] - u[0] * w[2],
    u[0] * w[1] - u[1] * w[0],
  );
  if (area > 1e-4) out.addTriangle(slot, 'palette:#ffffff', p, n, UV, color);
}
function quad(out, slot, a, b, c, d, color, want) {
  tri(out, slot, [a, b, c], color, want);
  tri(out, slot, [a, c, d], color, want);
}
function flat(out, slot, plan, y, color, up = 1) {
  const ids = earcut(plan.flat());
  for (let i = 0; i < ids.length; i += 3)
    tri(
      out,
      slot,
      [0, 1, 2].map((k) => [plan[ids[i + k]][0], y, plan[ids[i + k]][1]]),
      color,
      [0, up, 0],
    );
}
/** Box with the faces named in `sides`: u(p) d(own) n(-z) s(+z) e(+x) w(-x). */
function box(out, slot, [x0, x1], [y0, y1], [z0, z1], color, sides = 'uns ew') {
  const f = {
    u: [
      [x0, y1, z0],
      [x1, y1, z0],
      [x1, y1, z1],
      [x0, y1, z1],
      [0, 1, 0],
    ],
    d: [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y0, z1],
      [x0, y0, z1],
      [0, -1, 0],
    ],
    n: [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z0],
      [x0, y1, z0],
      [0, 0, -1],
    ],
    s: [
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z1],
      [0, 0, 1],
    ],
    e: [
      [x1, y0, z0],
      [x1, y0, z1],
      [x1, y1, z1],
      [x1, y1, z0],
      [1, 0, 0],
    ],
    w: [
      [x0, y0, z0],
      [x0, y0, z1],
      [x0, y1, z1],
      [x0, y1, z0],
      [-1, 0, 0],
    ],
  };
  for (const key of sides) if (f[key]) quad(out, slot, ...f[key].slice(0, 4), color, f[key][4]);
}

/** A wall from plan point a to b with its outward direction. */
function plane(a, b, want) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  let n = [-u[1], u[0]];
  if (n[0] * want[0] + n[1] * want[1] < 0) n = n.map((v) => -v);
  return {
    length,
    n: [n[0], 0, n[1]],
    at: (r, y, off = 0) => [a[0] + u[0] * r + n[0] * off, y, a[1] + u[1] * r + n[1] * off],
  };
}
function sheet(out, slot, f, r0, r1, y0, y1, color, off = 0) {
  if (r1 - r0 < 1e-3 || y1 - y0 < 1e-3) return;
  quad(
    out,
    slot,
    f.at(r0, y0, off),
    f.at(r1, y0, off),
    f.at(r1, y1, off),
    f.at(r0, y1, off),
    color,
    f.n,
  );
}
const CELL = 0.225;
/** Interlocking frames of the relief granite: a fixed random tiling on a 0.225 m grid. */
function tiling(length, y0, y1, seed) {
  const nx = Math.max(1, Math.round(length / CELL)),
    ny = Math.max(1, Math.round((y1 - y0) / CELL)),
    used = new Uint8Array(nx * ny),
    tiles = [];
  let state = (seed * 7919 + 104729) >>> 0;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const SIZES = [
    [5, 2],
    [2, 4],
    [3, 3],
    [4, 2],
    [2, 3],
    [3, 2],
    [4, 3],
    [2, 2],
    [3, 4],
    [6, 2],
    [4, 2],
    [5, 3],
  ];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      if (used[j * nx + i]) continue;
      let [w, h] = SIZES[Math.floor(random() * SIZES.length)];
      let free = 0;
      while (free < w && i + free < nx && !used[j * nx + i + free]) free++;
      w = free;
      if (i + w < nx && !used[j * nx + i + w] && (i + w + 1 >= nx || used[j * nx + i + w + 1])) w++;
      h = Math.min(h, ny - j);
      if (j + h === ny - 1) h++;
      if (w === 1) h = Math.min(ny - j, 4);
      for (let q = 0; q < h; q++) for (let p = 0; p < w; p++) used[(j + q) * nx + i + p] = 1;
      tiles.push([
        (i / nx) * length,
        ((i + w) / nx) * length,
        lerp(y0, y1, j / ny),
        lerp(y0, y1, (j + h) / ny),
      ]);
    }
  return tiles;
}
/**
 * Relief wall. `edge(y)` is the far end where the wall slopes, `gaps` are [run0, run1, y0, y1] left open;
 * the relief starts at `from`, below it the wall is plain and buried.
 */
function wall(out, level, f, y0, y1, seed, { edge, gaps = [], from = y0, slot = 'stone' } = {}) {
  const end = edge ?? (() => f.length),
    square = Math.min(end(y0), end(y1)),
    color = level > 1 ? FRAME : MEAN;
  const cuts = [0, square, ...gaps.flatMap((g) => [g[0], g[1]])]
    .filter((v) => v >= 0 && v <= square)
    .sort((a, b) => a - b);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i],
      b = cuts[i + 1],
      m = (a + b) / 2;
    if (b - a < 1e-3) continue;
    let low = y0;
    for (const g of [
      ...gaps.filter((g) => g[0] < m && g[1] > m).sort((p, q) => p[2] - q[2]),
      [0, 0, y1, y1],
    ]) {
      sheet(out, slot, f, a, b, low, Math.min(g[2], y1), color);
      low = Math.max(low, g[3]);
    }
  }
  if (edge)
    quad(
      out,
      slot,
      f.at(square, y0),
      f.at(end(y0), y0),
      f.at(end(y1), y1),
      f.at(square, y1),
      color,
      f.n,
    );
  if (level < 2) return;
  const rim = 0.07;
  for (const [r0, r1, t0, t1] of tiling(Math.max(end(from), end(y1)), from, y1, seed)) {
    if (
      gaps.some((g) => r0 < g[1] - 0.04 && r1 > g[0] + 0.04 && t0 < g[3] - 0.04 && t1 > g[2] + 0.04)
    )
      continue;
    const a = r0 + rim,
      low = t0 + rim,
      high = t1 - rim,
      b0 = Math.min(r1 - rim, end(low) - 0.14),
      b1 = Math.min(r1 - rim, end(high) - 0.14);
    if (b1 - a < 0.12) continue;
    quad(
      out,
      slot,
      f.at(a, low, 0.012),
      f.at(b0, low, 0.012),
      f.at(b1, high, 0.012),
      f.at(a, high, 0.012),
      PANEL,
      f.n,
    );
    if (level < 3) continue;
    sheet(out, slot, f, a, b1, high - 0.05, high, SHADE, 0.02);
    sheet(out, slot, f, a, a + 0.045, low, high - 0.05, SHADE, 0.02);
  }
}
/** Rough dark granite blocks of the garden terrace. */
function masonry(out, level, f, y0, y1) {
  sheet(out, 'base', f, 0, f.length, FOOT, y0, GRANITE[0]);
  sheet(out, 'base', f, 0, f.length, y0, y1, level > 2 ? SEAM : GRANITE[0]);
  if (level < 3) return;
  const rows = Math.max(1, Math.round((y1 - y0) / 0.54));
  for (let j = 0; j < rows; j++) {
    const n = Math.max(1, Math.round(f.length / 1.15)),
      step = f.length / n,
      shift = (j % 2) * 0.5;
    for (let i = 0; i <= n; i++) {
      const a = Math.max(0, (i - shift) * step),
        b = Math.min(f.length, (i + 1 - shift) * step);
      if (b - a < 0.05) continue;
      sheet(
        out,
        'base',
        f,
        a + 0.02,
        b - 0.02,
        lerp(y0, y1, j / rows) + 0.02,
        lerp(y0, y1, (j + 1) / rows) - 0.02,
        GRANITE[(i * 5 + j * 3) % 3],
        0.03,
      );
    }
  }
}

/** Folded canopy band: each bay carries an inverted triangle that stands forward of the joints. */
function band(out, level, f, bays, { ends = [0, f.length] } = {}) {
  const FOLD = 0.13;
  if (level < 2) {
    sheet(out, 'canopy', f, ends[0], ends[1], EAVE, TOP, SLAB[0]);
    return;
  }
  bays.forEach(([a, b], i) => {
    const w = b - a,
      p = [a, a + 0.1 * w, a + 0.9 * w, b],
      foot = a + 0.5 * w,
      cut = Math.max(ends[0], a),
      tone = SLAB[i % 2 ? 2 : 0];
    const T = (r, off) => f.at(r, TOP, off),
      B = (r, off) => f.at(r, EAVE, off);
    if (cut > a + 1e-3) {
      // the first bay starts inside its triangle, at the end of the museum block
      quad(out, 'canopy', B(cut, FOLD), B(foot, FOLD), T(p[2], FOLD), T(cut, FOLD), tone, f.n);
      quad(out, 'canopy', B(cut, 0), B(cut, FOLD), T(cut, FOLD), T(cut, 0), SOFFIT, [
        f.at(0, 0)[0] - f.at(1, 0)[0],
        0,
        f.at(0, 0)[2] - f.at(1, 0)[2],
      ]);
      quad(out, 'canopy', T(cut, 0), T(cut, FOLD), T(p[2], FOLD), T(b, 0), SLAB[0], [0, 1, 0]);
      quad(out, 'canopy', B(cut, 0), B(cut, FOLD), B(foot, FOLD), B(b, 0), SOFFIT, [0, -1, 0]);
    } else {
      tri(out, 'canopy', [B(a, 0), T(a, 0), T(p[1], FOLD)], SLAB[1], f.n);
      tri(out, 'canopy', [B(a, 0), T(p[1], FOLD), B(foot, FOLD)], SLAB[1], f.n);
      tri(out, 'canopy', [T(p[1], FOLD), T(p[2], FOLD), B(foot, FOLD)], tone, f.n);
      quad(out, 'canopy', T(a, 0), T(p[1], FOLD), T(p[2], FOLD), T(b, 0), SLAB[0], [0, 1, 0]);
      tri(out, 'canopy', [B(a, 0), B(foot, FOLD), B(b, 0)], SOFFIT, [0, -1, 0]);
    }
    tri(out, 'canopy', [B(b, 0), T(b, 0), T(p[2], FOLD)], SLAB[1], f.n);
    tri(out, 'canopy', [B(b, 0), T(p[2], FOLD), B(foot, FOLD)], SLAB[1], f.n);
    if (level < 3) return;
    const line = (r0, r1) =>
      quad(
        out,
        'canopy',
        B(r0 - 0.02, FOLD + 0.012),
        B(r0 + 0.02, FOLD + 0.012),
        T(r1 + 0.02, FOLD + 0.012),
        T(r1 - 0.02, FOLD + 0.012),
        LINE,
        f.n,
      );
    if (cut === a) line(foot, p[1]);
    line(foot, p[2]);
    if (b < ends[1] - 0.01) sheet(out, 'canopy', f, b - 0.025, b + 0.025, EAVE, TOP, LINE, 0.02);
  });
}
/** Pillar that turns from a square under the canopy to a diamond at the floor. */
function pillar(out, level, x, z, floor = 0) {
  const a = 0.7,
    r = 0.78,
    low = Math.max(floor, -0.95);
  if (level < 1) {
    box(out, 'canopy', [x - 0.6, x + 0.6], [floor, EAVE], [z - 0.6, z + 0.6], SLAB[1], 'nsew');
    return;
  }
  const top = [
      [-a, -a],
      [a, -a],
      [a, a],
      [-a, a],
    ].map(([p, q]) => [x + p, EAVE, z + q]),
    foot = [
      [0, -r],
      [r, 0],
      [0, r],
      [-r, 0],
    ];
  const at = (k, y) => [x + foot[k][0], y, z + foot[k][1]];
  for (let k = 0; k < 4; k++) {
    const next = (k + 1) % 4,
      want = [foot[k][0], 0, foot[k][1]],
      corner = [foot[k][0] + foot[next][0], 0, foot[k][1] + foot[next][1]];
    tri(out, 'canopy', [top[k], top[next], at(k, low)], SLAB[2], want);
    tri(out, 'canopy', [top[next], at(k, low), at(next, low)], SLAB[1], corner);
    if (floor < low)
      quad(
        out,
        'canopy',
        at(k, floor),
        at(next, floor),
        at(next, low),
        at(k, low),
        SLAB[1],
        corner,
      );
  }
}

/** Closed tube through [x, y, z, half height, half width]. */
function tube(out, sides, path, tone = 0, bend = [0, 0, 1]) {
  const sub = (a, b) => a.map((v, i) => v - b[i]),
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    unit = (a) => a.map((v) => v / Math.hypot(...a));
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const at = path.map((p) => p.slice(0, 3));
  const rings = path.map((p, i) => {
    const t = unit(sub(at[Math.min(i + 1, at.length - 1)], at[Math.max(i - 1, 0)])),
      w = unit(
        sub(
          bend,
          t.map((v) => v * dot(bend, t)),
        ),
      ),
      h = cross(w, t);
    return Array.from({ length: sides }, (_, k) => {
      const q = ((k + 0.5) / sides) * Math.PI * 2;
      return at[i].map((v, j) => v + h[j] * Math.cos(q) * p[3] + w[j] * Math.sin(q) * p[4]);
    });
  });
  const color = BRONZE[tone];
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < sides; k++) {
      const n = (k + 1) % sides,
        mid = rings[i][k].map((v, j) => (v + rings[i][n][j] + rings[i + 1][n][j]) / 3),
        core = at[i].map((v, j) => (v + at[i + 1][j]) / 2);
      quad(
        out,
        'bronze',
        rings[i][k],
        rings[i][n],
        rings[i + 1][n],
        rings[i + 1][k],
        color,
        sub(mid, core),
      );
    }
  for (const [ring, a, b] of [
    [rings[0], at[0], at[1]],
    [rings.at(-1), at.at(-1), at.at(-2)],
  ])
    for (let k = 1; k + 1 < sides; k++)
      tri(out, 'bronze', [ring[0], ring[k], ring[k + 1]], color, sub(a, b));
}
/** A standing fighter of the group: feet, lean and turn from the photographs. */
function fighter(out, level, x, y, z, { lean = 0, hat = 0.16, tone = 0 }) {
  const n = level > 2 ? 7 : level > 1 ? 5 : 4;
  const c = (t, px, py, rx, rz) => [x + lean * t + px, y + py, z, rx, rz];
  tube(
    out,
    n,
    [
      c(0, 0, 0.75, 0.33, 0.36),
      c(0.35, 0, 1.2, 0.27, 0.31),
      c(0.7, 0, 1.75, 0.3, 0.38),
      c(0.85, 0, 2.05, 0.17, 0.24),
      c(0.92, 0, 2.18, 0.1, 0.11),
    ],
    tone,
  );
  tube(
    out,
    n,
    [
      c(0.95, -0.03, 2.12, 0.13, 0.12),
      c(1, -0.04, 2.3, 0.17, 0.16),
      c(1, -0.03, 2.46, 0.17, 0.17),
      c(1, 0, 2.6 + hat, 0.13 + hat * 0.4, 0.13 + hat * 0.4),
    ],
    tone,
  );
  if (level < 2) return;
  for (const s of [-1, 1])
    tube(
      out,
      n,
      [
        [x + s * 0.14, y + 0.9, z + s * 0.14, 0.18, 0.17],
        [x + s * 0.22, y + 0.45, z + s * 0.16, 0.13, 0.13],
        [x + s * 0.26, y, z + s * 0.17, 0.12, 0.11],
      ],
      1,
    );
}
/** Nader Shah on his rearing horse, a horn blower and two riflemen. */
function statue(out, level) {
  const n = level > 2 ? 9 : level > 1 ? 6 : 4,
    Z = -2.4;
  const path = (points, dz = 0) =>
    points.map((p) => [p[0], p[1], Z + dz + (p[4] ?? 0), p[2], p[3]]);
  // the horse: body, neck, head
  tube(
    out,
    n,
    path([
      [38.62, 13.35, 0.3, 0.28],
      [38.35, 13.7, 0.74, 0.58],
      [37.75, 14.15, 0.84, 0.66],
      [37.05, 14.7, 0.8, 0.66],
      [36.35, 15.2, 0.82, 0.62],
      [35.75, 15.42, 0.7, 0.52],
      [35.38, 15.5, 0.36, 0.3],
    ]),
  );
  tube(
    out,
    n,
    path([
      [36.2, 15.55, 0.62, 0.4],
      [35.98, 16.1, 0.47, 0.29],
      [35.85, 16.55, 0.36, 0.22],
      [35.68, 16.86, 0.27, 0.18],
    ]),
  );
  tube(
    out,
    n,
    path([
      [35.92, 16.9, 0.16, 0.13],
      [35.7, 16.78, 0.27, 0.19],
      [35.38, 16.48, 0.2, 0.15],
      [35.08, 16.2, 0.15, 0.12],
      [34.98, 16.1, 0.09, 0.08],
    ]),
  );
  // fore legs in the air, hind legs on the tower
  const legs = [
    [
      [35.8, 15.3, 0.36, 0.25, -0.35],
      [35.1, 15.35, 0.22, 0.17, -0.38],
      [34.55, 15.25, 0.14, 0.13, -0.38],
      [34.42, 14.75, 0.1, 0.09, -0.38],
      [34.6, 14.4, 0.12, 0.1, -0.38],
    ],
    [
      [35.75, 14.95, 0.36, 0.25, 0.35],
      [35.0, 14.8, 0.21, 0.17, 0.38],
      [34.3, 14.75, 0.14, 0.13, 0.38],
      [34.12, 14.05, 0.1, 0.09, 0.38],
      [33.9, 13.55, 0.13, 0.11, 0.38],
    ],
    ...[-0.42, 0.42].map((dz) => [
      [38.2, 13.6, 0.5, 0.3, dz * 0.8],
      [37.8, 12.95, 0.36, 0.25, dz],
      [38.1, 12.3, 0.18, 0.15, dz],
      [37.75, 11.8, 0.12, 0.11, dz],
      [37.55, CROWN, 0.17, 0.14, dz],
    ]),
  ];
  if (level > 0) for (const leg of legs) tube(out, level > 2 ? 7 : 4, path(leg), 1);
  else {
    tube(out, 3, path([legs[2][0], legs[2][4]], 0.4), 1);
    tube(out, 3, path([legs[0][0], legs[0][2], legs[0][4]], 0.4), 1);
  }
  // the rider leans back and swings his axe
  tube(
    out,
    n,
    path([
      [37.15, 15.35, 0.5, 0.66],
      [37.22, 15.8, 0.42, 0.44],
      [37.42, 16.35, 0.3, 0.36],
      [37.55, 16.75, 0.29, 0.42],
      [37.6, 16.95, 0.12, 0.13],
    ]),
    2,
  );
  tube(
    out,
    n,
    path([
      [37.6, 16.92, 0.15, 0.13],
      [37.62, 17.12, 0.21, 0.18],
      [37.66, 17.3, 0.2, 0.19],
      [37.72, 17.52, 0.24, 0.23],
    ]),
    1,
  );
  const arm = [
    [37.5, 16.75, 0.19, 0.18, -0.4],
    [37.1, 17.3, 0.16, 0.15, -0.7],
    [36.95, 17.95, 0.11, 0.11, -0.85],
  ];
  tube(out, level > 1 ? n - 2 : 3, path(arm), 2);
  if (level > 0) {
    tube(
      out,
      4,
      path([
        [36.5, 17.92, 0.05, 0.05, -0.85],
        [37.95, 18.12, 0.05, 0.05, -0.95],
      ]),
      1,
    );
    tube(
      out,
      4,
      path([
        [37.5, 18.22, 0.12, 0.05, -0.93],
        [37.7, 18.32, 0.26, 0.05, -0.93],
        [37.9, 18.34, 0.1, 0.05, -0.93],
      ]),
      1,
    );
    tube(
      out,
      4,
      path([
        [38.55, 13.75, 0.15, 0.14],
        [38.95, 13.6, 0.2, 0.17],
        [39.12, 13.0, 0.18, 0.15],
        [39.05, 12.3, 0.08, 0.08],
      ]),
      2,
    );
  }
  if (level > 1) {
    tube(
      out,
      n - 2,
      path([
        [37.55, 16.75, 0.19, 0.18, 0.4],
        [37.6, 16.2, 0.17, 0.16, 0.72],
        [37.0, 16.15, 0.12, 0.12, 0.35],
      ]),
      2,
    );
    for (const s of [-1, 1])
      tube(
        out,
        n - 2,
        path([
          [37.05, 15.6, 0.26, 0.22, s * 0.45],
          [36.45, 15.15, 0.2, 0.17, s * 0.78],
          [36.7, 14.3, 0.13, 0.12, s * 0.82],
          [36.35, 14.2, 0.09, 0.09, s * 0.84],
        ]),
        1,
      );
    for (const s of [-0.11, 0.11])
      tube(
        out,
        4,
        path([
          [35.8, 16.95, 0.07, 0.05, s],
          [35.76, 17.25, 0.02, 0.02, s],
        ]),
        0,
      );
    // mane and sword
    tube(
      out,
      4,
      path([
        [35.95, 17.0, 0.12, 0.05],
        [36.2, 16.6, 0.2, 0.06],
        [36.42, 16.05, 0.2, 0.06],
      ]),
      1,
    );
    tube(
      out,
      4,
      path([
        [37.3, 15.75, 0.05, 0.04, 0.68],
        [38.75, 14.55, 0.05, 0.04, 0.85],
      ]),
      1,
    );
  }
  // rock under the group and the fighters on the ledge
  const rock = level > 1 ? 7 : 4;
  tube(
    out,
    rock,
    [
      [36.25, CROWN, -2.1, 0.1, 0.8],
      [37.2, CROWN, -2.1, 0.22, 1.1],
      [38.3, CROWN - 0.05, -2.1, 0.35, 1.15],
      [39.2, 11.1, -2.3, 0.7, 1],
      [40.3, 10.1, -2.1, 0.8, 0.9],
      [41.2, 9.4, -1.9, 0.35, 0.8],
    ],
    1,
  );
  tube(
    out,
    rock,
    [
      [38.5, LEDGE + 0.3, -0.9, 0.32, 0.6],
      [39.6, LEDGE + 0.28, -0.95, 0.34, 0.75],
      [40.9, LEDGE + 0.12, -0.9, 0.2, 0.6],
    ],
    1,
  );
  if (level < 1) {
    tube(
      out,
      4,
      [
        [38.8, 14.6, -1.8, 0.3, 0.3],
        [39.2, 12.6, -1.4, 0.4, 0.5],
        [40.6, 11.4, -0.9, 0.4, 0.45],
        [40.7, 9.4, -0.9, 0.4, 0.4],
      ],
      0,
    );
    return;
  }
  fighter(out, level, 38.95, 12.25, -1.85, { lean: -0.25, hat: 0.16 });
  fighter(out, level, 38.98, LEDGE + 0.55, -0.75, { lean: 0.12, hat: 0.06, tone: 2 });
  fighter(out, level, 40.35, LEDGE + 0.45, -0.8, { lean: -0.2, hat: 0.04 });
  if (level < 2) return;
  const rod = (points, tone = 1) => tube(out, 4, points, tone);
  // horn, rifles, arms
  rod([
    [38.55, 14.7, -1.75, 0.05, 0.05],
    [38.25, 14.85, -1.6, 0.14, 0.14],
  ]);
  rod([
    [38.95, 14.3, -1.5, 0.14, 0.13],
    [38.75, 14.2, -1.25, 0.12, 0.11],
    [38.55, 14.65, -1.65, 0.09, 0.09],
  ]);
  rod([
    [37.75, 13.45, -0.25, 0.05, 0.05],
    [40.1, 10.75, -0.2, 0.04, 0.04],
  ]);
  rod([
    [38.35, 13.25, -0.5, 0.18, 0.05],
    [38.0, 13.55, -0.5, 0.2, 0.05],
  ]);
  rod([
    [39.1, 11.7, -0.45, 0.14, 0.13],
    [39.3, 11.35, -0.25, 0.12, 0.11],
    [38.95, 11.4, -0.2, 0.09, 0.08],
  ]);
  rod([
    [40.2, 11.6, -0.45, 0.14, 0.13],
    [40.15, 11.25, -0.25, 0.12, 0.11],
    [39.75, 11.25, -0.2, 0.09, 0.08],
  ]);
  rod([
    [40.85, 11.4, -0.6, 0.05, 0.05],
    [41.05, 10.2, -0.45, 0.05, 0.05],
  ]);
}

/** Museum block with the deep stone window grid on its garden side. */
function museum(out, level) {
  const front = plane([0, 0], [BLOCK_LOW, 0], [0, 1]),
    grid = plane([0, 0], [0, -DEPTH], [-1, 0]),
    rear = plane([0, -DEPTH], [18.2, -DEPTH], [0, -1]);
  wall(out, level, front, FOOT, TOP, 3, { from: 0, gaps: [[BLOCK, BLOCK_LOW + 1, EAVE, TOP + 1]] });
  const G0 = 1.9,
    G1 = 16.9;
  wall(out, level, grid, FOOT, TOP, 5, { from: 0, gaps: [[G0, G1, EAVE, TOP + 1]] });
  wall(out, level, rear, FOOT, TOP, 7, {
    from: GROUND,
    gaps: [[BLOCK_LOW, 19, 0.1, TOP + 1]],
  });
  wall(
    out,
    Math.min(level, 2),
    plane([BLOCK_LOW, 0], [BLOCK_LOW, -DEPTH], [1, 0]),
    -0.95,
    EAVE,
    9,
    {},
  );
  // the frame stands a hand in front of the wall
  const OFF = 0.12,
    deep = level > 0 ? 1.15 : 0,
    xs = Array.from({ length: 8 }, (_, i) => lerp(G0 + 0.28, G1 - 0.28, i / 7)),
    y0 = EAVE + 0.32,
    y1 = TOP - 0.45;
  const beam = (r0, r1, a, b, color = SLAB[0]) =>
    sheet(out, 'canopy', grid, r0, r1, a, b, color, OFF);
  if (level < 1) {
    beam(G0, G1, EAVE, TOP);
    for (let i = 0; i < 7; i++) {
      sheet(out, 'glass', grid, xs[i] + 0.2, xs[i + 1] - 0.05, y0, y1, GLASS[i % 2], OFF + 0.03);
    }
    return;
  }
  beam(G0, G1, EAVE, y0);
  beam(G0, G1, y1, TOP);
  // columns from the south corner: how the openings of each one are divided
  const COLUMNS = [
    [
      [0, 0.62, 2],
      [0.72, 1, 1],
    ],
    [
      [0, 0.36, 1],
      [0.48, 0.7, 1],
      [0.76, 1, 1],
    ],
    [
      [0, 0.46, 1],
      [0.56, 1, 1],
    ],
    [
      [0, 0.6, 2],
      [0.73, 1, 1],
    ],
    [
      [0, 0.3, 1],
      [0.42, 0.63, 1],
      [0.74, 1, 1],
    ],
    [
      [0, 0.44, 1],
      [0.55, 1, 1],
    ],
    [
      [0, 0.32, 1],
      [0.4, 1, 2],
    ],
  ];
  COLUMNS[0] = [
    [0, 0.62, 2],
    [0.72, 1, 1],
  ];
  const half = 0.11;
  beam(G0, xs[0] + half, y0, y1);
  beam(xs[7] - half, G1, y0, y1);
  for (let i = 1; i < 7; i++) beam(xs[i] - half, xs[i] + half, y0, y1);
  COLUMNS.forEach((rows, i) => {
    const a = xs[i] + half,
      b = xs[i + 1] - half;
    rows.forEach(([t0, t1, parts], k) => {
      const lo = lerp(y0, y1, t0),
        hi = lerp(y0, y1, t1);
      if (k) beam(a, b, lerp(y0, y1, rows[k - 1][1]), lo, SLAB[1]);
      for (let p = 0; p < parts; p++) {
        const c = lerp(a, b, p / parts) + (p ? 0.08 : 0),
          d = lerp(a, b, (p + 1) / parts) - (p + 1 < parts ? 0.08 : 0);
        if (p) beam(c - 0.16, c, lo, hi, SLAB[1]);
        const side = (r, s) =>
          quad(
            out,
            'canopy',
            grid.at(r, lo, OFF),
            grid.at(r, lo, OFF - deep),
            grid.at(r, hi, OFF - deep),
            grid.at(r, hi, OFF),
            SLAB[1],
            [0, 0, -s],
          );
        side(c, 1);
        side(d, -1);
        for (const [y, s] of [
          [lo, 1],
          [hi, -1],
        ])
          quad(
            out,
            'canopy',
            grid.at(c, y, OFF),
            grid.at(d, y, OFF),
            grid.at(d, y, OFF - deep),
            grid.at(c, y, OFF - deep),
            s > 0 ? SLAB[0] : SOFFIT,
            [0, s, 0],
          );
        sheet(out, 'glass', grid, c, d, lo, hi, GLASS[(i + k) % 2], OFF - deep);
        if (level > 2)
          for (let m = 1; m < 5; m++) {
            const r = lerp(c, d, m / 5);
            sheet(out, 'glass', grid, r - 0.02, r + 0.02, lo, hi, DARK, OFF - deep + 0.03);
          }
      }
    });
  });
  // rim of the frame
  for (const [r, s] of [
    [G0, -1],
    [G1, 1],
  ])
    quad(
      out,
      'canopy',
      grid.at(r, EAVE, 0),
      grid.at(r, EAVE, OFF),
      grid.at(r, TOP, OFF),
      grid.at(r, TOP, 0),
      SLAB[1],
      [0, 0, -s],
    );
  flat(
    out,
    'canopy',
    [
      [-OFF, -G0],
      [0, -G0],
      [0, -G1],
      [-OFF, -G1],
    ],
    TOP,
    SLAB[0],
  );
  flat(
    out,
    'canopy',
    [
      [-OFF, -G0],
      [0, -G0],
      [0, -G1],
      [-OFF, -G1],
    ],
    EAVE,
    SOFFIT,
    -1,
  );
}

function tower(out, level) {
  const west = plane([TOWER, 0], [TOWER, BACK], [-1, 0]),
    south = plane([TOWER, 0], [TOWER + 12, 0], [0, 1]),
    north = plane([TOWER, BACK], [TOWER + 12, BACK], [0, -1]);
  const slit = [2.6, 3.2, 7.45, 9.6],
    notch = [1.25, STEP - TOWER, 7.1, 9.05];
  wall(out, level, west, FOOT, CROWN, 11, { from: GROUND, gaps: level > 0 ? [slit] : [] });
  wall(out, level, south, FOOT, LEDGE, 13, {
    from: GROUND,
    edge: (y) => slopeFront(y) - TOWER,
    gaps: level > 0 ? [notch] : [],
  });
  wall(out, level, plane([TOWER, 0], [STEP, 0], [0, 1]), LEDGE, CROWN, 17);
  wall(out, level, north, FOOT, CROWN, 19, { from: GROUND, edge: (y) => slopeBack(y) - TOWER });
  if (level > 0)
    for (const [f, g, depth, inward] of [
      [west, slit, 0.6, [0, 0, 1]],
      [south, notch, 0.75, [1, 0, 0]],
    ]) {
      const [a, b, lo, hi] = g;
      sheet(out, 'stone', f, a, b, lo, hi, DARK, -depth);
      const s = f === west ? -1 : 1;
      for (const [r, k] of [
        [a, 1],
        [b, -1],
      ])
        quad(
          out,
          'stone',
          f.at(r, lo),
          f.at(r, lo, -depth),
          f.at(r, hi, -depth),
          f.at(r, hi),
          SHADE,
          inward.map((v) => v * k * s),
        );
      for (const [y, k] of [
        [lo, 1],
        [hi, -1],
      ])
        quad(out, 'stone', f.at(a, y), f.at(b, y), f.at(b, y, -depth), f.at(a, y, -depth), SHADE, [
          0,
          k,
          0,
        ]);
    }
  // the leaning back: a twisted face, longer at the north corner
  const lean = (r, y, off = 0) => {
    const t = r / -BACK;
    return [lerp(slopeFront(y), slopeBack(y), t) + off, y, -r];
  };
  const back = { length: -BACK, n: [1, 0.35, 0], at: lean };
  const skin = level > 1 ? FRAME : MEAN;
  for (const [y0, y1, r0] of [
    [FOOT, LEDGE, 0],
    [LEDGE, CROWN, -NICHE],
  ]) {
    quad(out, 'stone', lean(r0, y0), lean(-BACK, y0), lean(-BACK, y1), lean(r0, y1), skin, back.n);
    if (level > 1)
      for (const [a, b, lo, hi] of tiling(-BACK - r0, Math.max(y0, GROUND), y1, 23)) {
        quad(
          out,
          'stone',
          lean(r0 + a + 0.1, lo + 0.1, 0.03),
          lean(r0 + b - 0.1, lo + 0.1, 0.03),
          lean(r0 + b - 0.1, hi - 0.1, 0.03),
          lean(r0 + a + 0.1, hi - 0.1, 0.03),
          PANEL,
          back.n,
        );
      }
  }
  const inner = lean(-NICHE, CROWN)[0];
  flat(
    out,
    'roof',
    [
      [TOWER, 0],
      [STEP, 0],
      [STEP, NICHE],
      [inner, NICHE],
      [slopeBack(CROWN), BACK],
      [TOWER, BACK],
    ],
    CROWN,
    DECK,
  );
  flat(
    out,
    'roof',
    [
      [STEP, 0],
      [slopeFront(LEDGE), 0],
      [lean(-NICHE, LEDGE)[0], NICHE],
      [STEP, NICHE],
    ],
    LEDGE,
    DECK,
  );
  wall(out, Math.min(level, 2), plane([STEP, 0], [STEP, NICHE], [1, 0]), LEDGE, CROWN, 29);
  quad(
    out,
    'stone',
    [STEP, LEDGE, NICHE],
    [lean(-NICHE, LEDGE)[0], LEDGE, NICHE],
    [inner, CROWN, NICHE],
    [STEP, CROWN, NICHE],
    skin,
    [0, 0, 1],
  );
}

function hall(out, level) {
  const front = plane([0, 0], [TOWER + 1.2, 0], [0, 1]);
  const bays = [];
  for (let k = -1; k < 6; k++) bays.push([AXIS + k * BAY, AXIS + (k + 1) * BAY]);
  band(out, level, front, bays, { ends: [BLOCK, TOWER + 0.2] });
  // the band laps round the corner of the tower
  const lap = [TOWER + 0.2, TOWER + 1.2];
  sheet(out, 'canopy', front, ...lap, EAVE, TOP, SLAB[1], 0.12);
  const end = front.at(lap[1], 0);
  quad(
    out,
    'canopy',
    [end[0], EAVE, 0],
    [end[0], EAVE, 0.12],
    [end[0], TOP, 0.12],
    [end[0], TOP, 0],
    SLAB[1],
    [1, 0, 0],
  );
  const lapPlan = [
    [lap[0], 0],
    [lap[1], 0],
    [lap[1], 0.12],
    [lap[0], 0.12],
  ];
  flat(out, 'canopy', lapPlan, TOP, SLAB[0]);
  flat(out, 'canopy', lapPlan, EAVE, SOFFIT, -1);
  quad(
    out,
    'canopy',
    [lap[0], EAVE, 0],
    [lap[0], EAVE, 0.12],
    [lap[0], TOP, 0.12],
    [lap[0], TOP, 0],
    SLAB[1],
    [-1, 0, 0],
  );
  const link = plane([HALL, LINK], [TOWER, LINK], [0, -1]),
    side = plane([HALL, LINK], [HALL, -DEPTH], [1, 0]),
    rear = plane([BLOCK_LOW, -DEPTH], [18.2, -DEPTH], [0, -1]);
  const run = (f, n) =>
    Array.from({ length: n }, (_, i) => [(i * f.length) / n, ((i + 1) * f.length) / n]);
  band(out, level, link, run(link, 2));
  band(out, level, side, run(side, 3));
  band(out, level, rear, run(rear, 2));
  const plan = [
    [0, 0],
    [TOWER, 0],
    [TOWER, LINK],
    [HALL, LINK],
    [HALL, -DEPTH],
    [0, -DEPTH],
  ];
  flat(out, 'roof', plan, TOP, DECK);
  flat(
    out,
    'canopy',
    [
      [BLOCK, 0],
      [TOWER, 0],
      [TOWER, LINK],
      [HALL, LINK],
      [HALL, -DEPTH],
      [BLOCK, -DEPTH],
    ],
    EAVE,
    SOFFIT,
    -1,
  );
  // floor: level with the terrace in front, one meter lower round the tomb
  const LOW = -0.95;
  flat(
    out,
    'base',
    [
      [BLOCK_LOW, 0],
      [HALL, 0],
      [HALL, -4.6],
      [BLOCK_LOW, -4.6],
    ],
    0,
    PAVING,
  );
  flat(
    out,
    'base',
    [
      [BLOCK_LOW, -4.6],
      [HALL, -4.6],
      [HALL, -DEPTH],
      [BLOCK_LOW, -DEPTH],
    ],
    LOW,
    SOFFIT,
  );
  quad(
    out,
    'base',
    [BLOCK_LOW, LOW, -4.6],
    [HALL, LOW, -4.6],
    [HALL, 0, -4.6],
    [BLOCK_LOW, 0, -4.6],
    SOFFIT,
    [0, 0, -1],
  );
  // relief parapet on the garden side
  const parapet = plane([HALL, 0], [HALL, -DEPTH], [1, 0]);
  wall(out, level, parapet, FOOT, 0.1, 31, { from: GROUND });
  box(out, 'stone', [HALL - 0.45, HALL], [LOW, 0.1], [-DEPTH, LINK], SLAB[1], 'uw');
  box(out, 'stone', [BLOCK_LOW, 18.2], [LOW, 0.1], [-DEPTH, -DEPTH + 0.45], SLAB[1], 'us');
  box(out, 'stone', [HALL - 0.45, HALL], [0, 0.1], [LINK, 0], SLAB[1], 'uw');
  // the hall is open to the terrace and the garden; red stone closes it on the other two sides
  const INNER = -DEPTH + 2.2,
    RED = rgb('8a4a38');
  if (level > 0) {
    sheet(
      out,
      'stone',
      plane([BLOCK_LOW + 0.03, -2.4], [BLOCK_LOW + 0.03, INNER], [1, 0]),
      0,
      -INNER - 2.4,
      LOW,
      EAVE,
      RED,
    );
    sheet(
      out,
      'stone',
      plane([BLOCK_LOW, INNER], [24.4, INNER], [0, 1]),
      0,
      24.4 - BLOCK_LOW,
      LOW,
      EAVE,
      RED,
    );
    box(out, 'stone', [BLOCK_LOW, 24.4], [LOW, EAVE], [INNER - 0.4, INNER], SHADE, 'ne');
  } else box(out, 'glass', [BLOCK_LOW, 24.4], [LOW, EAVE], [INNER - 0.4, INNER], DARK, 'nse');
  // wall of the back hall at the end of the open side
  sheet(
    out,
    'stone',
    plane([18.2, -DEPTH], [HALL, -DEPTH], [0, 1]),
    0,
    HALL - 18.2,
    LOW,
    EAVE,
    PANEL,
  );
  const front6 = [0, 1, 2, 3, 4].map((k) => AXIS + k * BAY);
  for (const x of level > 0 ? front6 : front6.slice(1)) pillar(out, level, x, -0.98);
  for (const z of [-0.98, LINK + 0.98]) pillar(out, level, (HALL + TOWER) / 2, z, GROUND - 0.3);
  if (level > 0) {
    const step = (LINK + DEPTH) / 3;
    for (let k = 0; k < 3; k++) pillar(out, level, HALL - 0.98, LINK - 0.1 - k * step, LOW);
    pillar(out, level, 13.6, -DEPTH + 0.98, LOW);
  }
  // folded tent over the grave: it stands on the four corners, colored glass fills the gables
  const T = [18.4, 8.5, -10],
    r = 4.85,
    G = 7.7,
    base = TOP + 0.02;
  const AMBER = [rgb('6b4f2c'), rgb('4a3423'), rgb('7d6a4a')];
  for (const [a, b] of [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ]) {
    const corner = (s) => [T[0] + a * r - b * r * s, base, T[2] + b * r + a * r * s],
      ridge = [T[0] + a * r, G, T[2] + b * r],
      want = [a, 0, b];
    for (const s of [-1, 1])
      tri(out, 'roof', [corner(s), ridge, T], TENT[s > 0 ? 1 : 0], [
        a - b * s * 0.6,
        1.5,
        b + a * s * 0.6,
      ]);
    tri(out, 'glass', [corner(-1), corner(1), ridge], DARK, want);
    if (level < 2) continue;
    const pane = (u0, u1, v0, v1, k) => {
      const P = (u, v) => [
        T[0] + a * (r + 0.02) - b * r * u,
        base + v * (G - base),
        T[2] + b * (r + 0.02) + a * r * u,
      ];
      quad(out, 'glass', P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), AMBER[k % 3], want);
    };
    const N = level > 2 ? 11 : 7;
    for (let k = 0; k < N; k++) {
      const u0 = -0.86 + (k * 1.72) / N,
        u1 = u0 + 1.72 / N - 0.03,
        high = 1 - Math.max(Math.abs(u0), Math.abs(u1)) - 0.05;
      if (high < 0.12) continue;
      const cut = high > 0.4 ? 0.3 + ((k * 7) % 5) * 0.05 : high;
      pane(u0, u1, 0.06, cut, k);
      if (cut < high) pane(u0, u1, cut + 0.04, high, k + 1);
    }
  }
  if (level < 2) return;
  // pillars round the grave and the granite tombstone
  for (const p of [-1, 0, 1])
    for (const q of [-1, 0, 1]) if (p || q) pillar(out, 2, 18.2 + p * BAY, -10 + q * BAY, LOW);
  const stone = (s, y) => [
    [T[0] - 0.55 * s, y, T[2] - 1.1 * s],
    [T[0] + 0.55 * s, y, T[2] - 1.1 * s],
    [T[0] + 0.55 * s, y, T[2] + 1.1 * s],
    [T[0] - 0.55 * s, y, T[2] + 1.1 * s],
  ];
  const s0 = stone(1.15, LOW),
    s1 = stone(0.75, LOW + 0.75),
    TOMB = rgb('3f4a44');
  for (let k = 0; k < 4; k++) {
    const n = (k + 1) % 4;
    quad(out, 'base', s0[k], s0[n], s1[n], s1[k], TOMB, [
      s0[k][0] + s0[n][0] - 2 * T[0],
      0.3,
      s0[k][2] + s0[n][2] - 2 * T[2],
    ]);
  }
  quad(out, 'base', ...s1, TOMB, [0, 1, 0]);
}

/** Second hall behind the tomb; only its mapped outline is known. */
function annex(out, level) {
  const x0 = 18.2,
    z1 = -30.6;
  const at = [
    [[x0, -DEPTH], [x0, z1], [-1, 0], 37],
    [[x0, z1], [HALL, z1], [0, -1], 41],
    [[HALL, z1], [HALL, -DEPTH], [1, 0], 43],
  ];
  for (const [a, b, want, seed] of at)
    wall(out, level, plane(a, b, want), FOOT, TOP, seed, { from: GROUND });
  flat(
    out,
    'roof',
    [
      [x0, -DEPTH],
      [HALL, -DEPTH],
      [HALL, z1],
      [x0, z1],
    ],
    TOP,
    DECK,
  );
}

/** Garden terrace of dark granite with the front stairs, the side stairs and the cannon. */
function terrace(out, level) {
  const FRONT = 10.6,
    WEST = -14,
    S0 = 13.4,
    S1 = 23.3,
    RISERS = 16,
    TREAD = 0.3,
    HEAD = FRONT + 1.6 - RISERS * TREAD,
    NOSE = FRONT + 1.6,
    EAST = 30.4,
    PIT = 4.4;
  const walls = [
    [
      [WEST, FRONT],
      [S0 - 1, FRONT],
      [0, 1],
    ],
    [
      [S0 - 1, FRONT],
      [S0 - 1, NOSE],
      [-1, 0],
    ],
    [
      [S0 - 1, NOSE],
      [S0, NOSE],
      [0, 1],
    ],
    [
      [WEST, -0.5],
      [WEST, FRONT],
      [-1, 0],
    ],
    [
      [WEST, -0.5],
      [-2.7, -0.5],
      [0, -1],
    ],
    [
      [-2.7, -0.5],
      [-2.7, -DEPTH - 1.8],
      [-1, 0],
    ],
    [
      [S1, NOSE],
      [EAST, NOSE],
      [0, 1],
    ],
    [
      [EAST, NOSE],
      [EAST, PIT],
      [1, 0],
    ],
    [
      [24.4, PIT],
      [EAST, PIT],
      [0, -1],
    ],
  ];
  for (const [a, b, want] of walls) masonry(out, level, plane(a, b, want), GROUND, 0);
  const floor = [
    [WEST, -0.5],
    [-2.7, -0.5],
    [-2.7, -DEPTH - 1.8],
    [0, -DEPTH - 1.8],
    [0, 0],
    [HALL, 0],
    [HALL, 0.6],
    [24.4, 0.6],
    [24.4, PIT],
    [EAST, PIT],
    [EAST, NOSE],
    [S1, NOSE],
    [S1, HEAD],
    [S0, HEAD],
    [S0, NOSE],
    [S0 - 1, NOSE],
    [S0 - 1, FRONT],
    [WEST, FRONT],
  ];
  flat(out, 'base', floor, 0, PAVING);
  box(out, 'base', [-2.7, 0], [FOOT, 0], [-DEPTH - 1.8, -DEPTH], GRANITE[0], 'ne');
  box(out, 'base', [24.4, HALL], [FOOT, 0], [0, 0.6], GRANITE[0], 's');
  box(out, 'base', [24.3, 24.4], [FOOT, 0], [0.6, PIT], GRANITE[0], 'e');
  // stairs
  if (level < 2)
    quad(
      out,
      'base',
      [S0, GROUND, NOSE],
      [S1, GROUND, NOSE],
      [S1, 0, HEAD],
      [S0, 0, HEAD],
      GRANITE[1],
      [0, 1, 1],
    );
  else
    for (let k = 0; k < RISERS; k++) {
      const y = GROUND + (k * FLOOR) / RISERS,
        z = NOSE - k * TREAD;
      box(out, 'base', [S0, S1], [y, y + FLOOR / RISERS], [z - TREAD, z], GRANITE[1], 'us');
    }
  sheet(out, 'base', plane([S0, NOSE], [S1, NOSE], [0, 1]), 0, S1 - S0, FOOT, GROUND, GRANITE[0]);
  for (const [x, s] of [
    [S0, 1],
    [S1, -1],
  ])
    tri(
      out,
      'base',
      [
        [x, 0, HEAD],
        [x, 0, NOSE],
        [x, GROUND, NOSE],
      ],
      GRANITE[2],
      [s, 0, 0],
    );
  // side stairs up to the walk in front of the window grid
  const W0 = -2.7 - 4.5,
    Z0 = -DEPTH - 1.8,
    Z1 = -14.6;
  if (level < 2)
    quad(
      out,
      'base',
      [W0, GROUND, Z0],
      [-2.7, 0, Z0],
      [-2.7, 0, Z1],
      [W0, GROUND, Z1],
      GRANITE[1],
      [-1, 1, 0],
    );
  else
    for (let k = 0; k < 15; k++) {
      const x = W0 + k * 0.3,
        y = GROUND + (k * FLOOR) / 15;
      box(out, 'base', [x, x + 0.3], [y, y + FLOOR / 15], [Z0, Z1], GRANITE[1], 'uw');
    }
  for (const [z, s] of [
    [Z0, -1],
    [Z1, 1],
  ]) {
    tri(
      out,
      'base',
      [
        [W0, GROUND, z],
        [-2.7, GROUND, z],
        [-2.7, 0, z],
      ],
      GRANITE[2],
      [0, 0, s],
    );
    quad(
      out,
      'base',
      [W0, FOOT, z],
      [-2.7, FOOT, z],
      [-2.7, GROUND, z],
      [W0, GROUND, z],
      GRANITE[2],
      [0, 0, s],
    );
  }
  box(out, 'base', [W0, -2.7], [FOOT, GROUND], [Z0, Z1], GRANITE[0], 'w');
  if (level < 1) return;
  // low pale walls on the terrace
  const low = (x, z, h = 0.72) => box(out, 'canopy', x, [0, h], z, SLAB[1], 'unsew');
  low([WEST, -2.7], [-0.5, 0.35], 0.62);
  low([23.6, 24.4], [0.9, PIT + 0.8]);
  low([24.4, EAST], [PIT, PIT + 0.8]);
  // passage stairs between garden and hall, behind the link pillar
  const P0 = 31.1;
  quad(
    out,
    'base',
    [P0, GROUND, -3.9],
    [HALL, 0, -3.9],
    [HALL, 0, -1.7],
    [P0, GROUND, -1.7],
    GRANITE[1],
    [1, 1, 0],
  );
  for (const z of [-3.9, -1.7]) {
    const s = z < -3 ? -1 : 1;
    tri(
      out,
      'base',
      [
        [P0, GROUND, z],
        [HALL, 0, z],
        [HALL, GROUND, z],
      ],
      GRANITE[0],
      [0, 0, s],
    );
    quad(
      out,
      'base',
      [P0 + 0.6, GROUND, z + s * 0.02],
      [HALL, GROUND, z + s * 0.02],
      [HALL, 0.35, z + s * 0.02],
      [P0 + 0.6, GROUND + 0.5, z + s * 0.02],
      GRANITE[1],
      [0, 0, s],
    );
    quad(
      out,
      'base',
      [P0 + 0.6, GROUND, z + s * 0.02],
      [HALL, GROUND, z + s * 0.02],
      [HALL, 0.35, z + s * 0.02],
      [P0 + 0.6, GROUND + 0.5, z + s * 0.02],
      GRANITE[1],
      [0, 0, -s],
    );
  }
  if (level < 2) return;
  // stone basin with its inverted pyramid
  const basin = [
      [-7.9, 1.1],
      [-5.3, 2.3],
      [-7.4, 3.6],
    ],
    mid = [-6.87, 2.33],
    bowl = [
      [-7.38, 1.46],
      [-6, 2.35],
      [-5.95, 0.75],
    ],
    toe = [-6.72, 1.85];
  basin.forEach((a, i) => {
    const b = basin[(i + 1) % 3],
      inner = (p) => [lerp(mid[0], p[0], 0.76), lerp(mid[1], p[1], 0.76)],
      c = inner(b),
      d = inner(a);
    quad(
      out,
      'canopy',
      [a[0], 0.06, a[1]],
      [b[0], 0.06, b[1]],
      [c[0], 0.06, c[1]],
      [d[0], 0.06, d[1]],
      SLAB[2],
      [0, 1, 0],
    );
    quad(
      out,
      'canopy',
      [a[0], 0, a[1]],
      [b[0], 0, b[1]],
      [b[0], 0.06, b[1]],
      [a[0], 0.06, a[1]],
      SLAB[1],
      [(a[0] + b[0]) / 2 - mid[0], 0, (a[1] + b[1]) / 2 - mid[1]],
    );
    const p = bowl[i],
      q = bowl[(i + 1) % 3],
      foot = (v) => [lerp(toe[0], v[0], 0.1), 0, lerp(toe[1], v[1], 0.1)],
      top = (v) => [v[0], 0.57, v[1]];
    quad(out, 'canopy', foot(p), foot(q), top(q), top(p), SLAB[0], [
      (p[0] + q[0]) / 2 - toe[0],
      -0.6,
      (p[1] + q[1]) / 2 - toe[1],
    ]);
  });
  tri(
    out,
    'canopy',
    bowl.map((v) => [v[0], 0.57, v[1]]),
    SLAB[2],
    [0, 1, 0],
  );
  tri(
    out,
    'canopy',
    basin.map((v) => [lerp(mid[0], v[0], 0.77), 0.02, lerp(mid[1], v[1], 0.77)]),
    BASIN,
    [0, 1, 0],
  );
  // cannon on its pedestal in a glass case, set askew at the head of the stairs
  const C = [25.5, 8.4],
    A = [0.68, -0.733];
  const at = (r, y, s) => [C[0] + A[0] * r - A[1] * s, y, C[1] + A[1] * r + A[0] * s];
  const block = (slot, [r0, r1], [y0, y1], [s0, s1], color, taper = 0) => {
    const low = [at(r0, y0, s0), at(r1, y0, s0), at(r1, y0, s1), at(r0, y0, s1)],
      high = [
        at(r0 + taper, y1, s0),
        at(r1 - taper, y1, s0),
        at(r1 - taper, y1, s1),
        at(r0 + taper, y1, s1),
      ],
      m = at((r0 + r1) / 2, 0, (s0 + s1) / 2);
    low.forEach((p, i) => {
      const j = (i + 1) % 4;
      quad(out, slot, p, low[j], high[j], high[i], color, [
        (p[0] + low[j][0]) / 2 - m[0],
        0,
        (p[2] + low[j][2]) / 2 - m[2],
      ]);
    });
    quad(out, slot, ...high, color, [0, 1, 0]);
  };
  block('canopy', [-1.15, 1.15], [0, 0.3], [-0.42, 0.42], SLAB[1]);
  block('canopy', [-0.95, 0.95], [0.3, 0.88], [-0.3, 0.3], SLAB[0], 0.18);
  tube(
    out,
    level > 2 ? 9 : 6,
    [
      [...at(-1.62, 1.16, 0), 0.19, 0.19],
      [...at(-1.5, 1.15, 0), 0.15, 0.15],
      [...at(0.2, 1.06, 0), 0.18, 0.18],
      [...at(1.35, 0.98, 0), 0.22, 0.22],
      [...at(1.45, 0.97, 0), 0.12, 0.12],
    ],
    1,
    [0, 1, 0],
  );
  for (const r of [-1.9, 1.9])
    for (const s of [-0.75, 0.75])
      block('glass', [r - 0.025, r + 0.025], [0, 1.45], [s - 0.025, s + 0.025], CASE);
  for (const y of [0, 1.42]) {
    const tone = y ? CASE : DARK,
      h = y ? 0.05 : 0.08;
    for (const s of [-0.75, 0.75])
      block('glass', [-1.93, 1.93], [y, y + h], [s - 0.03, s + 0.03], tone);
    for (const r of [-1.9, 1.9])
      block('glass', [r - 0.03, r + 0.03], [y, y + h], [-0.72, 0.72], tone);
  }
  if (level < 3) return;
  // paving joints and the handrail of the side stairs
  for (let z = 2.4; z < FRONT - 0.5; z += 2.4)
    flat(
      out,
      'base',
      [
        [WEST + 0.2, z - 0.02],
        [z > HEAD - 0.2 ? S0 - 1.1 : 23.4, z - 0.02],
        [z > HEAD - 0.2 ? S0 - 1.1 : 23.4, z + 0.02],
        [WEST + 0.2, z + 0.02],
      ],
      0.015,
      PAVING_LINE,
    );
  for (let x = WEST + 2.4; x < 23; x += 2.4) {
    if (x > -9 && x < -4.6) continue;
    const far = x > S0 - 1.1 ? HEAD - 0.1 : FRONT - 0.1;
    flat(
      out,
      'base',
      [
        [x - 0.02, 0.5],
        [x + 0.02, 0.5],
        [x + 0.02, far],
        [x - 0.02, far],
      ],
      0.015,
      PAVING_LINE,
    );
  }
  const rail = (y) =>
    tube(
      out,
      4,
      [
        [W0, GROUND + y, Z0 + 0.3, 0.03, 0.03],
        [-2.7, y, Z0 + 0.3, 0.03, 0.03],
      ],
      2,
    );
  rail(0.95);
  rail(0.5);
  for (let k = 0; k < 4; k++) {
    const x = lerp(W0 + 0.15, -2.75, k / 3),
      y = GROUND + ((x - W0) / 4.5) * FLOOR;
    box(
      out,
      'bronze',
      [x - 0.03, x + 0.03],
      [y, y + 0.98],
      [Z0 + 0.27, Z0 + 0.33],
      BRONZE[2],
      'nsew',
    );
  }
}

function build(out, level) {
  museum(out, level);
  hall(out, level);
  annex(out, level);
  tower(out, level);
  terrace(out, level);
  statue(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildModel = (out) => build(out, 3);
