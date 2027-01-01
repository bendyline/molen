/**
 * Sculpture for landmark designs: a few simple volumes blended into one smooth closed surface.
 *
 * A statue built from boxes and rods reads as a jointed doll. Here limbs, balls, boxes and skirts are
 * distance fields joined with a soft minimum, and the surface is drawn from a grid (surface nets, each
 * corner then moved onto the true surface), so shoulders flow into arms and robes fall in folds. The
 * same shapes give every detail level: a coarser grid draws fewer triangles, and thin parts are thickened
 * to what the grid can hold instead of breaking off.
 *
 * Shapes, in any unit, y up, facing +z (`mirror: true` adds the same shape at -x):
 *   { limb: [[x, y, z, r], …] }                        a chain of round segments with a radius per point
 *   { ball: [x, y, z], r: r | [rx, ry, rz], turn }     a sphere or ellipsoid
 *   { box: [x, y, z], size: [w, h, d], round, turn }   a box with rounded edges
 *   { skirt: [x, z], y: [low, top], low: [rx, rz], top: [rx, rz], folds, depth }   cloth hanging in folds
 * `turn` is [yaw, pitch, roll] in degrees. `k` is how far a shape melts into the ones before it, `cut: true`
 * takes it away from them, and `color` paints it.
 *
 * Deterministic: no random numbers, and powers only as products.
 */
const { abs, atan2, ceil, cos, hypot, max, min, PI, sin, sqrt } = Math;
const RAD = PI / 180;

const mix = (a, b, t) => a + (b - a) * t;
const flip = ([x, ...rest]) => [-x, ...rest];

function rotation(turn = [0, 0, 0]) {
  const [a, b, c] = turn.map((v) => v * RAD);
  const [ca, sa, cb, sb, cc, sc] = [cos(a), sin(a), cos(b), sin(b), cos(c), sin(c)];
  // yaw about y, then pitch about x, then roll about z; the inverse (transpose) brings a point home
  return [
    [ca * cc + sa * sb * sc, cb * sc, -sa * cc + ca * sb * sc],
    [-ca * sc + sa * sb * cc, cb * cc, sa * sc + ca * sb * cc],
    [sa * cb, -sb, ca * cb],
  ];
}

/** One shape as { at(x, y, z) -> distance, box: [lo, hi], k, cut, color }. `least` is the thinnest radius. */
function compile(shape, least) {
  const { k = 0.02, cut = false, color } = shape;
  const thick = (r) => (cut ? r : max(r, least));
  if (shape.limb) {
    const p = shape.limb.map(([x, y, z, r]) => [x, y, z, thick(r)]);
    const at = (x, y, z) => {
      let best = 1e9;
      if (p.length === 1) return hypot(x - p[0][0], y - p[0][1], z - p[0][2]) - p[0][3];
      for (let i = 0; i + 1 < p.length; i++) {
        const [ax, ay, az, ar] = p[i],
          [bx, by, bz, br] = p[i + 1];
        const dx = bx - ax,
          dy = by - ay,
          dz = bz - az,
          l = dx * dx + dy * dy + dz * dz;
        const t =
          l < 1e-12 ? 0 : max(0, min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / l));
        const d = hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - mix(ar, br, t);
        if (d < best) best = d;
      }
      return best;
    };
    const lo = [0, 1, 2].map((i) => min(...p.map((q) => q[i] - q[3])));
    const hi = [0, 1, 2].map((i) => max(...p.map((q) => q[i] + q[3])));
    return { at, box: [lo, hi], k, cut, color };
  }
  if (shape.ball) {
    const c = shape.ball,
      r = (Array.isArray(shape.r) ? shape.r : [shape.r, shape.r, shape.r]).map(thick);
    const m = shape.turn && rotation(shape.turn),
      least3 = min(...r),
      reach = m ? [max(...r), max(...r), max(...r)] : r;
    const at = (x, y, z) => {
      let u = x - c[0],
        v = y - c[1],
        w = z - c[2];
      if (m)
        [u, v, w] = [
          m[0][0] * u + m[0][1] * v + m[0][2] * w,
          m[1][0] * u + m[1][1] * v + m[1][2] * w,
          m[2][0] * u + m[2][1] * v + m[2][2] * w,
        ];
      const a = hypot(u / r[0], v / r[1], w / r[2]),
        b = hypot(u / (r[0] * r[0]), v / (r[1] * r[1]), w / (r[2] * r[2]));
      return b < 1e-9 ? -least3 : (a * (a - 1)) / b;
    };
    return {
      at,
      box: [c.map((v, i) => v - reach[i]), c.map((v, i) => v + reach[i])],
      k,
      cut,
      color,
    };
  }
  if (shape.box) {
    const c = shape.box,
      e = min(shape.round ?? 0.01, ...shape.size.map((v) => v / 2)),
      s = shape.size.map((v) => thick(v / 2) - e);
    const m = shape.turn && rotation(shape.turn),
      reach = m ? s.map(() => hypot(...s) + e) : s.map((v) => v + e);
    const at = (x, y, z) => {
      let u = x - c[0],
        v = y - c[1],
        w = z - c[2];
      if (m)
        [u, v, w] = [
          m[0][0] * u + m[0][1] * v + m[0][2] * w,
          m[1][0] * u + m[1][1] * v + m[1][2] * w,
          m[2][0] * u + m[2][1] * v + m[2][2] * w,
        ];
      const a = abs(u) - s[0],
        b = abs(v) - s[1],
        d = abs(w) - s[2];
      return hypot(max(a, 0), max(b, 0), max(d, 0)) + min(max(a, b, d), 0) - e;
    };
    return {
      at,
      box: [c.map((v, i) => v - reach[i]), c.map((v, i) => v + reach[i])],
      k,
      cut,
      color,
    };
  }
  if (shape.skirt) {
    const [cx, cz] = shape.skirt,
      [y0, y1] = shape.y,
      { low, top, folds = 0, depth = 0.06, phase = 0.4, lean = [0, 0] } = shape;
    const at = (x, y, z) => {
      const t = max(0, min(1, (y - y0) / (y1 - y0)));
      const rx = mix(low[0], top[0], t),
        rz = mix(low[1], top[1], t);
      const u = (x - cx - lean[0] * (1 - t)) / rx,
        w = (z - cz - lean[1] * (1 - t)) / rz;
      const fold = folds
        ? 1 + depth * (1 - 0.75 * t) * cos(folds * atan2(w, u) + phase + t * 1.6)
        : 1;
      const side = (hypot(u, w) / fold - 1) * min(rx, rz) * 0.92,
        end = max(y0 - y, y - y1);
      return side > 0 && end > 0 ? hypot(side, end) : max(side, end);
    };
    const rx = max(low[0], top[0]) * (1 + depth) + abs(lean[0]),
      rz = max(low[1], top[1]) * (1 + depth) + abs(lean[1]);
    return {
      at,
      box: [
        [cx - rx, y0, cz - rz],
        [cx + rx, y1, cz + rz],
      ],
      k,
      cut,
      color,
    };
  }
  throw new Error(`unknown sculpture shape ${JSON.stringify(shape).slice(0, 80)}`);
}

const mirrored = (shape) => ({
  ...shape,
  mirror: false,
  ...(shape.limb && { limb: shape.limb.map(flip) }),
  ...(shape.ball && { ball: flip(shape.ball) }),
  ...(shape.box && { box: flip(shape.box) }),
  ...(shape.skirt && { skirt: flip(shape.skirt) }),
  ...(shape.turn && { turn: [-shape.turn[0], shape.turn[1], -shape.turn[2]] }),
});

/** The surface of blended shapes as { points, triangles: [[a, b, c, color], …] }, wound outward. */
function sculptMesh(shapes, cell) {
  const list = shapes
    .flatMap((s) => (s.mirror ? [s, mirrored(s)] : [s]))
    .map((s) => compile(s, cell * 0.74));
  const solid = list.filter((s) => !s.cut);
  const pad = cell * 1.5 + max(...list.map((s) => s.k)) * 0.3;
  const lo = [0, 1, 2].map((i) => min(...solid.map((s) => s.box[0][i])) - pad);
  const size = [0, 1, 2].map((i) => max(...solid.map((s) => s.box[1][i])) + pad - lo[i]);
  const n = size.map((v) => ceil(v / cell) + 1);
  if (n[0] * n[1] * n[2] > 4e6) throw new Error('sculpture grid too fine');
  const near = (s, x, y, z) => {
    let d = 0;
    const p = [x, y, z];
    for (let i = 0; i < 3; i++) {
      const e = max(s.box[0][i] - p[i], p[i] - s.box[1][i], 0);
      d += e * e;
    }
    return sqrt(d);
  };
  const field = (x, y, z) => {
    let d = 1e9;
    for (const s of list) {
      if (s.cut) {
        if (near(s, x, y, z) > cell * 2 + s.k) continue;
        const e = -s.at(x, y, z),
          h = s.k > 0 ? max(s.k - abs(d - e), 0) / s.k : 0;
        d = max(d, e) + (h * h * s.k) / 4;
        continue;
      }
      if (near(s, x, y, z) > d + s.k) continue;
      const e = s.at(x, y, z),
        h = s.k > 0 ? max(s.k - abs(d - e), 0) / s.k : 0;
      d = min(d, e) - (h * h * s.k) / 4;
    }
    return d;
  };
  const paint = (p) => {
    let best = 1e9,
      color;
    for (const s of solid) {
      const e = s.at(...p);
      if (e < best - 1e-9) {
        best = e;
        color = s.color;
      }
    }
    return color;
  };
  const painted = solid.some((s) => s.color !== solid[0].color);
  const at = (i, j, k) => (k * n[1] + j) * n[0] + i;
  const value = new Float64Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k++)
    for (let j = 0; j < n[1]; j++)
      for (let i = 0; i < n[0]; i++)
        value[at(i, j, k)] = field(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell) || 1e-9;
  const gradient = (p) => {
    const e = cell * 0.2;
    const g = [0, 1, 2].map((i) => {
      const a = p.slice(),
        b = p.slice();
      a[i] += e;
      b[i] -= e;
      return field(...a) - field(...b);
    });
    const l = hypot(...g) || 1;
    return [g.map((v) => v / l), l / (2 * e)];
  };
  // one corner per cell that the surface crosses: the mean of its edge crossings, moved onto the surface
  const corner = new Map(),
    points = [],
    triangles = [];
  const EDGES = [
    [0, 1],
    [2, 3],
    [4, 5],
    [6, 7],
    [0, 2],
    [1, 3],
    [4, 6],
    [5, 7],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];
  const cornerOf = (i, j, k) => {
    const key = at(i, j, k);
    if (corner.has(key)) return corner.get(key);
    const v = [];
    for (let c = 0; c < 8; c++) v.push(value[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]);
    const sum = [0, 0, 0];
    let m = 0;
    for (const [a, b] of EDGES) {
      if (v[a] < 0 === v[b] < 0) continue;
      const t = v[a] / (v[a] - v[b]);
      for (let q = 0; q < 3; q++) sum[q] += mix((a >> q) & 1, (b >> q) & 1, t);
      m++;
    }
    const mean = sum.map((s, q) => lo[q] + ([i, j, k][q] + s / m) * cell);
    let p = mean;
    for (let r = 0; r < 2; r++) {
      const d = field(...p),
        [g, steep] = gradient(p);
      const move = max(-cell * 0.35, min(cell * 0.35, d / max(steep, 0.4)));
      p = p.map((c, q) => {
        const side = lo[q] + [i, j, k][q] * cell;
        return max(side + cell * 0.04, min(side + cell * 0.96, c - g[q] * move));
      });
    }
    points.push(p);
    corner.set(key, points.length - 1);
    return points.length - 1;
  };
  for (let k = 1; k + 1 < n[2]; k++)
    for (let j = 1; j + 1 < n[1]; j++)
      for (let i = 1; i + 1 < n[0]; i++) {
        const a = value[at(i, j, k)] < 0;
        for (const [on, ring] of [
          [
            value[at(i + 1, j, k)] < 0,
            [
              [0, -1, -1],
              [0, 0, -1],
              [0, 0, 0],
              [0, -1, 0],
            ],
          ],
          [
            value[at(i, j + 1, k)] < 0,
            [
              [-1, 0, -1],
              [-1, 0, 0],
              [0, 0, 0],
              [0, 0, -1],
            ],
          ],
          [
            value[at(i, j, k + 1)] < 0,
            [
              [-1, -1, 0],
              [0, -1, 0],
              [0, 0, 0],
              [-1, 0, 0],
            ],
          ],
        ]) {
          if (a === on) continue;
          const own = ring.map(([x, y, z]) => cornerOf(i + x, j + y, k + z)),
            pts = own.map((v) => points[v]);
          const color = painted
            ? paint([0, 1, 2].map((c) => (pts[0][c] + pts[1][c] + pts[2][c] + pts[3][c]) / 4))
            : solid[0].color;
          // the ring runs round the grid edge, so its winding tells the outside; of the two ways to cut it,
          // the flatter one is drawn
          const flat = ([f, g]) => {
            const [m, o] = [f, g].map(([a0, b0, c0]) => normalOf(pts[a0], pts[b0], pts[c0]));
            return (m[0] * o[0] + m[1] * o[1] + m[2] * o[2]) / (hypot(...m) * hypot(...o) + 1e-12);
          };
          const cuts = [
            [
              [0, 1, 2],
              [0, 2, 3],
            ],
            [
              [0, 1, 3],
              [1, 2, 3],
            ],
          ];
          for (const [u, v, w] of flat(cuts[0]) >= flat(cuts[1]) ? cuts[0] : cuts[1])
            triangles.push(a ? [own[u], own[v], own[w], color] : [own[u], own[w], own[v], color]);
        }
      }
  return { points, triangles };
}

const normalOf = (a, b, c) => {
  const [ux, uy, uz, vx, vy, vz] = [
    b[0] - a[0],
    b[1] - a[1],
    b[2] - a[2],
    c[0] - a[0],
    c[1] - a[1],
    c[2] - a[2],
  ];
  return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
};

/**
 * Takes corners away, the least important first, until `target` triangles are left (quadric error metrics).
 * `weight` makes some corners dearer (the head). Silhouettes survive far better than on a coarse grid.
 */
function simplify({ points, triangles, weight }, target) {
  const P = points.map((p) => p.slice()),
    T = triangles.map((t) => t.slice()),
    dead = new Uint8Array(T.length),
    stamp = new Uint32Array(P.length),
    Q = P.map(() => new Float64Array(10)),
    around = P.map(() => new Set());
  const plane = (n, d, w, ...at) => {
    const q = [
      n[0] * n[0],
      n[0] * n[1],
      n[0] * n[2],
      n[0] * d,
      n[1] * n[1],
      n[1] * n[2],
      n[1] * d,
      n[2] * n[2],
      n[2] * d,
      d * d,
    ];
    for (const v of at) for (let i = 0; i < 10; i++) Q[v][i] += q[i] * w * weight[v];
  };
  const seams = new Map();
  let left = 0;
  T.forEach(([a, b, c, color], i) => {
    const n = normalOf(P[a], P[b], P[c]),
      l = hypot(...n);
    if (a === b || b === c || a === c) {
      dead[i] = 1;
      return;
    }
    left++;
    for (const v of [a, b, c]) around[v].add(i);
    if (l > 1e-15) {
      const u = n.map((v) => v / l);
      plane(u, -(u[0] * P[a][0] + u[1] * P[a][1] + u[2] * P[a][2]), l, a, b, c);
    }
    // keep the line between two colors where it is
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, a],
    ]) {
      const key = min(p, q) * P.length + max(p, q),
        other = seams.get(key);
      if (other === undefined) seams.set(key, [color, n, l]);
      else if (other[0] !== color && l > 1e-15) {
        const e = P[q].map((v, k) => v - P[p][k]),
          u = n.map((v) => v / l);
        const m = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]],
          h = hypot(...m) || 1;
        const w = m.map((v) => v / h);
        plane(w, -(w[0] * P[p][0] + w[1] * P[p][1] + w[2] * P[p][2]), l * 4, p, q);
      }
    }
  });
  const error = (q, [x, y, z]) =>
    q[0] * x * x +
    2 * q[1] * x * y +
    2 * q[2] * x * z +
    2 * q[3] * x +
    q[4] * y * y +
    2 * q[5] * y * z +
    2 * q[6] * y +
    q[7] * z * z +
    2 * q[8] * z +
    q[9];
  const heap = [];
  const less = (a, b) =>
    a[0] < b[0] || (a[0] === b[0] && (a[1] < b[1] || (a[1] === b[1] && a[2] < b[2])));
  const push = (e) => {
    let i = heap.push(e) - 1;
    while (i) {
      const up = (i - 1) >> 1;
      if (!less(heap[i], heap[up])) break;
      [heap[i], heap[up]] = [heap[up], heap[i]];
      i = up;
    }
  };
  const pop = () => {
    const top = heap[0],
      last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ; ) {
        let m = i;
        for (const c of [2 * i + 1, 2 * i + 2])
          if (c < heap.length && less(heap[c], heap[m])) m = c;
        if (m === i) break;
        [heap[i], heap[m]] = [heap[m], heap[i]];
        i = m;
      }
    }
    return top;
  };
  const offer = (a, b) => {
    if (a > b) [a, b] = [b, a];
    const q = Q[a].map((v, i) => v + Q[b][i]);
    // the best point solves a 3 x 3 system; where that is unsafe, an end or the middle is taken
    const [xx, xy, xz, xd, yy, yz, yd, zz, zd] = q;
    const det = xx * (yy * zz - yz * yz) - xy * (xy * zz - yz * xz) + xz * (xy * yz - yy * xz);
    const middle = P[a].map((v, i) => (v + P[b][i]) / 2),
      span = hypot(...P[a].map((v, i) => v - P[b][i]));
    const tries = [P[a], P[b], middle];
    if (abs(det) > 1e-9 * (xx + yy + zz) * (xx + yy + zz) * (xx + yy + zz)) {
      const p = [
        -(xd * (yy * zz - yz * yz) - xy * (yd * zz - yz * zd) + xz * (yd * yz - yy * zd)) / det,
        -(xx * (yd * zz - yz * zd) - xd * (xy * zz - yz * xz) + xz * (xy * zd - yd * xz)) / det,
        -(xx * (yy * zd - yd * yz) - xy * (xy * zd - yd * xz) + xd * (xy * yz - yy * xz)) / det,
      ];
      if (hypot(...p.map((v, i) => v - middle[i])) < span * 1.5) tries.push(p);
    }
    let best;
    for (const p of tries) {
      const e = error(q, p) + 1e-9 * span * span;
      if (!best || e < best[0]) best = [e, p];
    }
    push([best[0], a, b, stamp[a], stamp[b], best[1]]);
  };
  const beside = (v) => {
    const r = new Set();
    for (const t of around[v]) for (let i = 0; i < 3; i++) if (T[t][i] !== v) r.add(T[t][i]);
    return r;
  };
  for (const key of seams.keys()) offer(Math.floor(key / P.length), key % P.length);
  while (left > target && heap.length) {
    const [, a, b, sa, sb, p] = pop();
    if (stamp[a] !== sa || stamp[b] !== sb) continue;
    const na = beside(a);
    let shared = 0;
    for (const v of beside(b)) if (na.has(v)) shared++;
    if (shared !== 2 || !na.has(b)) continue;
    let turns = false;
    for (const [v, w] of [
      [a, b],
      [b, a],
    ])
      for (const t of around[v]) {
        const q = T[t];
        if (q[0] === w || q[1] === w || q[2] === w) continue;
        const now = normalOf(P[q[0]], P[q[1]], P[q[2]]),
          then = normalOf(...[0, 1, 2].map((i) => (q[i] === v ? p : P[q[i]])));
        const l = hypot(...now) * hypot(...then);
        if (
          now[0] * then[0] + now[1] * then[1] + now[2] * then[2] < 0.25 * l ||
          hypot(...then) < 1e-12
        )
          turns = true;
      }
    if (turns) continue;
    P[a] = p;
    for (let i = 0; i < 10; i++) Q[a][i] += Q[b][i];
    for (const t of around[b]) {
      const q = T[t];
      if (q[0] === a || q[1] === a || q[2] === a) {
        dead[t] = 1;
        left--;
        for (let i = 0; i < 3; i++) if (q[i] !== b) around[q[i]].delete(t);
      } else {
        for (let i = 0; i < 3; i++) if (q[i] === b) q[i] = a;
        around[a].add(t);
      }
    }
    around[b].clear();
    stamp[a]++;
    stamp[b]++;
    for (const v of beside(a)) offer(a, v);
  }
  return T.filter((_, i) => !dead[i]).map(([a, b, c, color]) => [[P[a], P[b], P[c]], color]);
}

// ---- People ---------------------------------------------------------------------------------------
// A figure is 1 high from sole to crown, stands at the origin and looks along +z. Its left hand is at +x.

/** Elbow, wrist and hand of the left arm; the right arm mirrors them. */
const ARMS = {
  down: [
    [0.152, 0.625, -0.02],
    [0.15, 0.49, 0.035],
    [0.145, 0.45, 0.05],
  ],
  bent: [
    [0.16, 0.63, -0.015],
    [0.115, 0.6, 0.12],
    [0.095, 0.6, 0.155],
  ],
  chest: [
    [0.155, 0.635, 0.02],
    [0.05, 0.68, 0.105],
    [0.01, 0.69, 0.11],
  ],
  pray: [
    [0.14, 0.62, 0.05],
    [0.03, 0.69, 0.13],
    [0.012, 0.73, 0.14],
  ],
  hip: [
    [0.225, 0.65, -0.05],
    [0.12, 0.56, 0.0],
    [0.1, 0.545, 0.03],
  ],
  point: [
    [0.17, 0.72, 0.12],
    [0.17, 0.75, 0.255],
    [0.17, 0.755, 0.295],
  ],
  out: [
    [0.255, 0.735, 0.03],
    [0.375, 0.745, 0.08],
    [0.415, 0.75, 0.095],
  ],
  raise: [
    [0.2, 0.87, 0.02],
    [0.225, 1.01, 0.05],
    [0.23, 1.05, 0.06],
  ],
  staff: [
    [0.185, 0.66, 0.02],
    [0.225, 0.72, 0.13],
    [0.23, 0.74, 0.15],
  ],
  lap: [
    [0.16, 0.63, 0.0],
    [0.085, 0.565, 0.13],
    [0.07, 0.565, 0.165],
  ],
  reins: [
    [0.155, 0.63, 0.0],
    [0.055, 0.6, 0.13],
    [0.04, 0.605, 0.155],
  ],
};

/**
 * Shapes of a person, as [{ shapes, fine }]: the head is drawn on a finer grid than the body.
 * pose: 'stand', 'walk', 'sit', 'ride', 'lotus', 'kneel'; arms: one name of ARMS or [left, right];
 * wear: 'robe', 'suit', 'coat', 'dress', 'toga', 'armor', 'none'; hat; hair: 'short', 'long', 'none';
 * beard, cape (true, or 'fly' for one blown out behind), wings, halo; hold: [left, right] of 'staff', 'spear', 'sword', 'cross', 'book', 'scroll',
 * 'torch', 'wreath', 'child', 'flag', 'palm'.
 */
function person(f = {}) {
  const {
    pose = 'stand',
    wear = 'robe',
    hat,
    hair = 'short',
    beard,
    cape,
    wings,
    halo,
    slim = 1,
  } = f;
  const arms = Array.isArray(f.arms) ? f.arms : [f.arms ?? 'down', f.arms ?? 'down'];
  const hold = f.hold ?? [];
  const cloth = f.cloth,
    skin = f.skin,
    hairColor = f.hairColor ?? cloth;
  const drop = { sit: 0.235, ride: 0, lotus: 0.44, kneel: 0.22 }[pose] ?? 0;
  const S = [],
    H = [],
    R = [];
  const up = ([x, y, z, ...r]) => [x, y - drop, z, ...r];
  const body = (o, to = S) => {
    const color = o.color ?? cloth;
    to.push({
      k: 0.03,
      ...o,
      ...(color && { color }),
      ...(o.limb && { limb: o.limb.map(up) }),
      ...(o.ball && { ball: up(o.ball) }),
      ...(o.box && { box: up(o.box) }),
      ...(o.skirt && { y: o.y.map((v) => v - (o.floor ? 0 : drop)) }),
    });
  };
  const ground = (o) => S.push({ k: 0.03, ...(cloth && { color: cloth }), ...o });
  const woman = wear === 'dress' || f.woman;
  const w = (woman ? 0.9 : 1) * slim;
  // trunk
  body({ ball: [0, 0.725, 0.0], r: [0.1 * w, 0.105, 0.068] });
  body({
    limb: [
      [-0.092 * w, 0.785, -0.008, 0.043],
      [0.092 * w, 0.785, -0.008, 0.043],
    ],
  });
  body({ ball: [0, 0.615, 0.004], r: [(woman ? 0.07 : 0.083) * slim, 0.09, 0.06] });
  body({ ball: [0, 0.525, 0], r: [(woman ? 0.1 : 0.09) * slim, 0.065, 0.068] });
  if (woman) body({ ball: [0.04, 0.715, 0.052], r: 0.034, mirror: true, k: 0.02 });
  // legs
  const loose = wear === 'suit' || wear === 'coat' ? 1.22 : 1;
  const leg = (s, hip, knee, ankle, toe, robeLeg) => {
    const m = (p, r) => [p[0] * s, p[1], p[2], r];
    if (robeLeg) return;
    const calf = [0, 1, 2].map((i) => mix(knee[i], ankle[i], 0.32));
    S.push(
      { limb: [m(hip, 0.054), m(knee, 0.037 * loose)], k: 0.02, ...(cloth && { color: cloth }) },
      {
        limb: [m(knee, 0.036 * loose), m(calf, 0.034 * loose), m(ankle, 0.022 * loose * loose)],
        k: 0.012,
        ...(cloth && { color: cloth }),
      },
      {
        limb: [m([ankle[0], ankle[1] - 0.028, ankle[2] - 0.008], 0.024), m(toe, 0.017)],
        k: 0.012,
        ...((f.shoes ?? cloth) && { color: f.shoes ?? cloth }),
      },
    );
  };
  const long = wear === 'robe' || wear === 'dress' || wear === 'toga';
  const step = pose === 'walk' ? 0.085 : 0.018;
  if (pose === 'stand' || pose === 'walk') {
    if (long) {
      ground({
        skirt: [0, 0.004],
        y: [0.012, 0.6],
        low: [woman ? 0.15 : 0.128, woman ? 0.125 : 0.105],
        top: [0.082 * w, 0.064],
        folds: 9,
        depth: 0.1,
        k: 0.04,
        ...(pose === 'walk' && { lean: [0, -0.03] }),
      });
      ground({
        limb: [
          [0.045, 0.02, 0.06, 0.022],
          [0.052, 0.015, 0.125, 0.017],
        ],
        mirror: true,
      });
    } else {
      leg(
        1,
        [0.047, 0.5, 0],
        [0.056, 0.285, step + 0.012],
        [0.06, 0.05, step - 0.01],
        [0.074, 0.016, step + 0.075],
      );
      leg(
        -1,
        [0.047, 0.5, 0],
        [0.052, 0.285, -step + 0.01],
        [0.055, 0.05, -step - 0.02],
        [0.066, 0.016, -step + 0.065],
      );
    }
  } else if (pose === 'sit') {
    for (const s of [1, -1])
      if (long) {
        ground({
          limb: [
            [0.06 * s, 0.29, 0.02, 0.075],
            [0.075 * s, 0.29, 0.2, 0.062],
          ],
        });
        ground({
          limb: [
            [0.05 * s, 0.02, 0.24, 0.022],
            [0.055 * s, 0.015, 0.3, 0.017],
          ],
        });
      } else
        leg(
          s,
          [0.052, 0.29, 0.02],
          [0.075, 0.295, 0.205],
          [0.075, 0.05, 0.2],
          [0.085, 0.016, 0.285],
        );
    if (long)
      ground({
        skirt: [0, 0.2],
        y: [0.012, 0.31],
        low: [0.16, 0.085],
        top: [0.135, 0.07],
        folds: 9,
        depth: 0.12,
        k: 0.03,
      });
    if (f.seat !== false) {
      const c = f.seatColor ?? cloth;
      ground({
        box: [0, 0.115, -0.03],
        size: [0.3, 0.23, 0.26],
        round: 0.01,
        k: 0.004,
        ...(c && { color: c }),
      });
      if (f.seat === 'throne')
        ground({
          box: [0, 0.36, -0.15],
          size: [0.3, 0.72, 0.05],
          round: 0.012,
          k: 0.004,
          ...(c && { color: c }),
        });
    }
  } else if (pose === 'ride') {
    for (const s of [1, -1])
      leg(s, [0.055, 0.5, 0.01], [0.15, 0.36, 0.13], [0.158, 0.14, 0.03], [0.17, 0.105, 0.1]);
  } else if (pose === 'lotus') {
    ground({ ball: [0, 0.07, 0.035], r: [0.21, 0.075, 0.13] });
    ground({
      limb: [
        [0.19, 0.075, 0.05, 0.062],
        [0.03, 0.06, 0.15, 0.045],
      ],
      mirror: true,
    });
    ground({
      skirt: [0, 0.03],
      y: [0, 0.055],
      low: [0.235, 0.165],
      top: [0.2, 0.13],
      folds: 11,
      depth: 0.05,
    });
  } else if (pose === 'kneel') {
    ground({
      limb: [
        [0.052, 0.27, 0, 0.056],
        [0.056, 0.05, 0.06, 0.045],
        [0.056, 0.04, -0.16, 0.034],
      ],
      mirror: true,
    });
    if (long)
      ground({
        skirt: [0, -0.03],
        y: [0, 0.36],
        low: [0.14, 0.17],
        top: [0.09, 0.07],
        folds: 9,
        depth: 0.1,
      });
  }
  // dress over the trunk
  if (wear === 'suit' && pose !== 'lotus')
    body({ skirt: [0, 0], y: [0.44, 0.62], low: [0.105 * w, 0.08], top: [0.09 * w, 0.066] });
  if (wear === 'coat') {
    if (pose === 'sit' || pose === 'ride')
      body({
        skirt: [0, -0.03],
        y: [0.42, 0.62],
        low: [0.12, 0.09],
        top: [0.09, 0.066],
        folds: 7,
        depth: 0.05,
      });
    else {
      body({
        skirt: [0, -0.012],
        y: [0.27, 0.63],
        low: [0.135, 0.1],
        top: [0.09 * w, 0.068],
        folds: 7,
        depth: 0.07,
      });
      body({ box: [0, 0.36, 0.14], size: [0.05, 0.3, 0.16], round: 0.02, cut: true, k: 0.02 });
    }
  }
  if (wear === 'suit' || wear === 'coat')
    body({
      limb: [
        [0, 0.835, -0.04, 0.016],
        [0.045, 0.826, -0.008, 0.016],
        [0.012, 0.79, 0.055, 0.012],
      ],
      mirror: true,
      k: 0.006,
    });
  if (wear === 'armor') {
    body({
      skirt: [0, 0],
      y: [0.42, 0.6],
      low: [0.125, 0.1],
      top: [0.088, 0.068],
      folds: 13,
      depth: 0.05,
    });
    body({ ball: [0.128, 0.785, 0], r: [0.05, 0.05, 0.054], mirror: true, k: 0.008 });
  }
  if (wear === 'toga' || wear === 'robe') {
    body({
      limb: [
        [0.1, 0.8, 0.03, 0.026],
        [0.02, 0.7, 0.075, 0.024],
        [-0.07, 0.58, 0.066, 0.026],
        [-0.105, 0.52, 0.0, 0.026],
      ],
      k: 0.018,
    });
    if (wear === 'toga')
      body({
        limb: [
          [0.1, 0.8, -0.03, 0.028],
          [0.17, 0.62, -0.01, 0.036],
          [0.165, 0.44, 0.03, 0.03],
          [0.15, 0.3, 0.03, 0.016],
        ],
        k: 0.02,
      });
  }
  if (cape === 'fly')
    // a cloak blown out behind the shoulders: side by side strands that melt into one sheet
    for (const [x, up] of [
      [-0.105, 0],
      [-0.035, 0.012],
      [0.035, 0.012],
      [0.105, 0],
    ])
      body({
        limb: [
          [x * 0.75, 0.79, -0.035, 0.03],
          [x, 0.72 + up, -0.15, 0.03],
          [x * 1.15, 0.74 + up, -0.29, 0.032],
          [x * 1.2, 0.86 + up, -0.38, 0.03],
          [x * 1.15, 0.9 + up, -0.5, 0.022],
        ],
        k: 0.03,
      });
  else if (cape ?? wear === 'armor')
    body({
      skirt: [0, -0.052],
      y: [pose === 'ride' ? 0.4 : pose === 'sit' ? 0.4 : 0.12, 0.8],
      low: [pose === 'ride' ? 0.16 : 0.165, 0.058],
      top: [0.105, 0.036],
      folds: 9,
      depth: 0.12,
      k: 0.02,
      lean: [0, pose === 'ride' ? -0.13 : -0.04],
    });
  // arms
  const sleeve = wear === 'robe' ? 1.55 : wear === 'dress' ? 1.1 : wear === 'none' ? 1 : 1.18;
  arms.forEach((name, i) => {
    const s = i ? -1 : 1;
    const [elbow, wrist, hand] = Array.isArray(name)
      ? name
      : (ARMS[name] ?? fail(`unknown arm ${name}; use ${Object.keys(ARMS).join(', ')}`));
    const p = (q, r) => [q[0] * s, q[1], q[2], r];
    body({
      limb: [p([0.118 * w, 0.785, -0.006], 0.038), p(elbow, 0.027 * (sleeve > 1.3 ? 1.2 : sleeve))],
      k: 0.022,
    });
    body({
      limb: [p(elbow, 0.027 * (sleeve > 1.3 ? 1.2 : sleeve)), p(wrist, 0.02 * sleeve)],
      k: 0.01,
    });
    const tip = hand.map((v, c) => v + (v - wrist[c]) * 0.7);
    body({
      limb: [p(wrist, 0.018), p(hand, 0.022), p(tip, 0.014)],
      k: 0.008,
      ...(skin && { color: skin }),
    });
    const what = hold[i];
    if (what) held(what, hand, s);
  });
  function held(what, [hx, hy, hz], s) {
    const x = hx * s,
      foot = pose === 'stand' || pose === 'walk' ? 0.01 : hy - 0.4;
    const c = { color: f.holdColor ?? cloth, k: 0.004 };
    const rod = (a, b, r, r2 = r) => R.push([up(a), up(b), r, r2, f.holdColor ?? cloth]);
    if (what === 'staff') rod([x, foot, hz + 0.01], [x, 1.06, hz - 0.01], 0.012);
    else if (what === 'crozier') {
      rod([x, foot, hz], [x, 1.0, hz], 0.011);
      const curl = Array.from({ length: 7 }, (_, i) => [
        x + (0.045 - 0.045 * cos(i * 0.72)) * s,
        1.0 + 0.06 * sin(i * 0.72),
        hz,
      ]);
      for (let i = 0; i + 1 < curl.length; i++) rod(curl[i], curl[i + 1], 0.011);
    } else if (what === 'spear') {
      rod([x, foot, hz], [x, 1.22, hz], 0.01);
      rod([x, 1.22, hz], [x, 1.35, hz], 0.024, 0.002);
    } else if (what === 'flag') {
      rod([x, foot, hz], [x, 1.5, hz], 0.012);
      body({
        limb: [
          [x + 0.01 * s, 1.36, hz, 0.02],
          [x + 0.13 * s, 1.34, hz + 0.02, 0.02],
          [x + 0.26 * s, 1.31, hz - 0.01, 0.02],
        ],
        ...c,
        k: 0.06,
      });
      body({ box: [x + 0.13 * s, 1.36, hz], size: [0.26, 0.2, 0.03], round: 0.01, ...c });
    } else if (what === 'cross') {
      rod([x, hy - 0.12, hz], [x, hy + 0.32, hz], 0.013);
      rod([x - 0.08, hy + 0.2, hz], [x + 0.08, hy + 0.2, hz], 0.013);
    } else if (what === 'sword') {
      const rise = hy > 0.8 ? 1 : -1,
        lean = rise > 0 ? 0.05 : -0.04;
      rod([x, hy - rise * 0.05, hz], [x + 0.03 * s, hy + rise * 0.44, hz + lean], 0.013, 0.005);
      rod([x - 0.04, hy + rise * 0.035, hz], [x + 0.04, hy + rise * 0.035, hz], 0.01);
    } else if (what === 'book')
      body({
        box: [x, hy + 0.02, hz + 0.012],
        size: [0.085, 0.11, 0.032],
        round: 0.006,
        turn: [0, -25, 0],
        ...c,
      });
    else if (what === 'scroll')
      body({
        limb: [
          [x - 0.05, hy + 0.01, hz, 0.016],
          [x + 0.05, hy + 0.01, hz, 0.016],
        ],
        ...c,
      });
    else if (what === 'torch') {
      rod([x, hy - 0.08, hz], [x, hy + 0.1, hz], 0.012, 0.03);
      body({
        limb: [
          [x, hy + 0.12, hz, 0.032],
          [x + 0.01, hy + 0.2, hz, 0.008],
        ],
        ...c,
        k: 0.015,
      });
    } else if (what === 'wreath') {
      const ring = Array.from({ length: 11 }, (_, i) => [
        x + 0.062 * cos((i * PI) / 5),
        hy + 0.05 + 0.062 * sin((i * PI) / 5),
        hz + 0.015,
        0.014,
      ]);
      body({ limb: ring, ...c });
    } else if (what === 'palm')
      body({
        limb: [
          [x, hy - 0.05, hz, 0.01],
          [x + 0.02 * s, hy + 0.16, hz, 0.026],
          [x + 0.07 * s, hy + 0.3, hz - 0.02, 0.006],
        ],
        ...c,
      });
    else if (what === 'child') {
      body({
        limb: [
          [x * 0.8, hy + 0.0, hz + 0.01, 0.04],
          [x * 0.82, hy + 0.1, hz - 0.01, 0.036],
        ],
        ...c,
      });
      body({ ball: [x * 0.82, hy + 0.165, hz], r: [0.034, 0.04, 0.038], ...c });
    } else fail(`unknown thing to hold: ${what}`);
  }
  if (wings)
    for (const [x, y, z] of [
      [0.16, 1.03, -0.13],
      [0.201, 0.992, -0.141],
      [0.238, 0.95, -0.15],
      [0.255, 0.896, -0.153],
      [0.27, 0.841, -0.155],
      [0.267, 0.784, -0.152],
      [0.264, 0.727, -0.15],
      [0.25, 0.671, -0.145],
      [0.237, 0.616, -0.141],
      [0.216, 0.563, -0.134],
      [0.194, 0.511, -0.126],
      [0.163, 0.464, -0.114],
      [0.13, 0.42, -0.1],
    ])
      body({
        limb: [
          [0.045, 0.755, -0.075, 0.03],
          [mix(0.045, x, 0.55), mix(0.78, y, 0.55), mix(-0.08, z, 0.7), 0.03],
          [x, y, z, 0.026],
        ],
        mirror: true,
        k: 0.03,
      });
  // head
  const face = (o) => body({ ...o, ...((o.color ?? skin) && { color: o.color ?? skin }) }, H);
  face({
    limb: [
      [0, 0.79, -0.012, 0.036],
      [0, 0.885, 0.0, 0.031],
    ],
  });
  face({ ball: [0, 0.938, 0.004], r: [0.047, 0.062, 0.057] });
  face({ ball: [0, 0.898, 0.026], r: [0.032, 0.03, 0.034], k: 0.02 });
  face({
    limb: [
      [0, 0.942, 0.058, 0.006],
      [0, 0.918, 0.068, 0.01],
    ],
    k: 0.008,
  });
  face({
    limb: [
      [-0.026, 0.95, 0.052, 0.008],
      [0.026, 0.95, 0.052, 0.008],
    ],
    k: 0.012,
  });
  face({ ball: [0.021, 0.934, 0.064], r: [0.012, 0.007, 0.012], cut: true, mirror: true, k: 0.01 });
  face({ ball: [0.047, 0.926, 0.0], r: [0.008, 0.017, 0.012], mirror: true, k: 0.006 });
  const lock = (o) => face({ k: 0.008, ...o, color: hairColor });
  if (hair !== 'none' && hat !== 'veil') {
    lock({ ball: [0, 0.96, -0.016], r: [0.059, 0.054, 0.059] });
    lock({
      limb: [
        [0.05, 0.965, 0.022, 0.014],
        [0.012, 0.988, 0.05, 0.015],
      ],
      mirror: true,
    });
    lock({ ball: [0.052, 0.94, -0.018], r: [0.012, 0.03, 0.026], mirror: true });
  }
  if (hair === 'long' && hat !== 'veil')
    lock({
      limb: [
        [0, 0.94, -0.03, 0.048],
        [0, 0.86, -0.042, 0.05],
        [0, 0.79, -0.05, 0.03],
      ],
      k: 0.02,
    });
  if (hair === 'bun') lock({ ball: [0, 0.97, -0.068], r: 0.027 });
  if (hair === 'curls') {
    for (const [x, y, z] of [
      [0.045, 0.955, 0.02],
      [0.05, 0.925, -0.02],
      [0.03, 0.99, 0.02],
      [0.03, 0.915, -0.05],
    ])
      lock({ ball: [x, y, z], r: 0.022, mirror: true });
    lock({ ball: [0, 1.0, -0.01], r: 0.026 });
  }
  if (beard) {
    lock({
      ball: [0, 0.878, 0.036],
      r: [0.032, beard === 'long' ? 0.055 : 0.032, 0.028],
      k: 0.014,
    });
    lock({
      limb: [
        [-0.018, 0.905, 0.06, 0.007],
        [0.018, 0.905, 0.06, 0.007],
      ],
      k: 0.006,
    });
  }
  const cap = (o) => face({ k: 0.004, ...o, color: f.hatColor ?? hairColor });
  if (hat === 'brim' || hat === 'top' || hat === 'cowboy') {
    cap({ ball: [0, 0.968, -0.002], r: [hat === 'cowboy' ? 0.115 : 0.095, 0.011, 0.105] });
    cap({
      skirt: [0, -0.002],
      y: [0.965, hat === 'top' ? 1.075 : 1.03],
      low: [0.055, 0.062],
      top: hat === 'top' ? [0.055, 0.06] : [0.045, 0.052],
    });
  } else if (hat === 'cap') {
    cap({ ball: [0, 0.975, -0.004], r: [0.062, 0.034, 0.066] });
    cap({ ball: [0, 0.962, 0.056], r: [0.042, 0.008, 0.035] });
  } else if (hat === 'bicorne') cap({ ball: [0, 0.995, 0], r: [0.13, 0.045, 0.035] });
  else if (hat === 'tricorne') {
    cap({
      limb: [
        [0, 0.985, 0.1, 0.014],
        [0.085, 0.99, -0.045, 0.016],
        [-0.085, 0.99, -0.045, 0.016],
        [0, 0.985, 0.1, 0.014],
      ],
    });
    cap({ ball: [0, 0.985, -0.005], r: [0.06, 0.04, 0.062] });
  } else if (hat === 'mitre') cap({ ball: [0, 1.01, -0.002], r: [0.052, 0.1, 0.045] });
  else if (hat === 'crown') {
    cap({
      skirt: [0, -0.002],
      y: [0.965, 1.015],
      low: [0.054, 0.06],
      top: [0.066, 0.07],
      folds: 8,
      depth: 0.1,
    });
  } else if (hat === 'helmet') {
    cap({ ball: [0, 0.965, -0.006], r: [0.06, 0.056, 0.068] });
    cap({
      limb: [
        [0, 1.0, 0.055, 0.012],
        [0, 1.045, 0.0, 0.015],
        [0, 1.01, -0.07, 0.013],
        [0, 0.94, -0.095, 0.009],
      ],
    });
  } else if (hat === 'turban') cap({ ball: [0, 0.988, -0.006], r: [0.075, 0.048, 0.075] });
  else if (hat === 'veil') {
    cap({
      limb: [
        [0, 0.955, -0.014, 0.058],
        [0, 0.88, -0.035, 0.058],
        [0, 0.79, -0.04, 0.07],
      ],
      k: 0.02,
    });
  } else if (hat === 'feather')
    cap({
      limb: [
        [0.0, 0.98, -0.05, 0.009],
        [0.01, 1.1, -0.08, 0.012],
        [0.012, 1.16, -0.085, 0.004],
      ],
    });
  else if (hat === 'topknot') cap({ ball: [0, 1.008, -0.012], r: [0.024, 0.026, 0.024], k: 0.012 });
  else if (hat) fail(`unknown hat ${hat}`);
  if (halo)
    cap({
      ball: [0, 0.95, -0.05],
      r: [0.11, 0.11, 0.008],
      color: f.haloColor ?? f.hatColor ?? cloth,
    });
  return [{ shapes: S, fine: 1 }, { shapes: H, fine: 1.55 }, { rods: R }];
}

function fail(text) {
  throw new Error(text);
}

// ---- Animals --------------------------------------------------------------------------------------
/**
 * A horse, 1 high at the withers, looking along +z. gait: 'stand', 'walk', 'rear', 'leap' (one foreleg
 * planted ahead, the other raised, hind legs gathered under the body, tail streaming).
 */
function horse({ gait = 'walk', color } = {}) {
  const paint = color && { color };
  const leap = gait === 'leap';
  const pitch = (gait === 'rear' ? 33 : leap ? 21 : 0) * RAD;
  const sink = gait === 'rear' ? 0.05 : leap ? 0.13 : 0;
  const hip = [0, 0.74, -0.36];
  const tip = ([x, y, z, ...r]) => {
    const dy = y - hip[1],
      dz = z - hip[2];
    return [
      x,
      hip[1] - sink + dy * cos(pitch) + dz * sin(pitch),
      hip[2] + dz * cos(pitch) - dy * sin(pitch),
      ...r,
    ];
  };
  const S = [];
  const add = (o) =>
    S.push({
      k: 0.05,
      ...paint,
      ...o,
      ...(o.limb && { limb: o.limb.map(tip) }),
      ...(o.ball && { ball: tip(o.ball), ...(pitch && { turn: [0, -pitch / RAD, 0] }) }),
    });
  const fixed = (o) => S.push({ k: 0.05, ...paint, ...o });
  add({ ball: [0, 0.745, -0.03], r: [0.165, 0.205, 0.37] });
  add({ ball: [0, 0.76, 0.26], r: [0.15, 0.215, 0.18] });
  add({ ball: [0, 0.79, -0.36], r: [0.165, 0.195, 0.2] });
  add({
    limb: [
      [0, 0.86, 0.26, 0.165],
      [0, 1.04, 0.44, 0.122],
      [0, 1.2, 0.54, 0.088],
    ],
  });
  // the head hangs from the poll; a rearing horse tucks its chin
  const nod = (gait === 'rear' || leap ? 86 : gait === 'walk' ? 58 : 52) * RAD;
  const face = (along, front, r, x = 0) => [
    x,
    1.2 - along * sin(nod) + front * cos(nod),
    0.555 + along * cos(nod) + front * sin(nod),
    r,
  ];
  add({
    limb: [face(-0.01, 0, 0.08), face(0.13, 0.012, 0.066), face(0.28, 0.012, 0.045)],
    k: 0.03,
  });
  add({ limb: [face(0.27, 0.01, 0.046), face(0.37, 0.004, 0.047)], k: 0.02 });
  add({ limb: [face(0.05, -0.05, 0.062), face(0.15, -0.05, 0.056)], k: 0.02 });
  add({ limb: [face(0.2, -0.035, 0.03), face(0.36, -0.038, 0.026)], k: 0.015 });
  add({
    limb: [face(0.1, 0.045, 0.024, 0.036), face(0.15, 0.04, 0.02, 0.04)],
    mirror: true,
    k: 0.015,
  });
  add({
    limb: [
      face(-0.05, 0.02, 0.026, 0.04),
      face(-0.11, 0.03, 0.024, 0.05),
      face(-0.17, 0.045, 0.006, 0.052),
    ],
    mirror: true,
    k: 0.01,
  });
  add({
    limb: [
      [0, 1.27, 0.57, 0.022],
      [0, 1.27, 0.49, 0.032],
      [0, 1.13, 0.36, 0.036],
      [0, 1.0, 0.2, 0.026],
    ],
    k: 0.01,
  });
  if (leap)
    fixed({
      limb: [
        [0, 0.7, -0.52, 0.035],
        [0, 0.72, -0.68, 0.055],
        [0, 0.56, -0.86, 0.075],
        [0, 0.48, -1.05, 0.05],
        [0, 0.5, -1.2, 0.012],
      ],
      k: 0.02,
    });
  else
    add({
      limb: [
        [0, 0.9, -0.5, 0.035],
        [0, 0.82, -0.62, 0.05],
        [0, 0.52, -0.66, 0.055],
        [0, 0.3, -0.62, 0.015],
      ],
      k: 0.02,
    });
  const fore = (s, knee, fetlock, hoof) =>
    add({
      limb: [
        [0.088 * s, 0.68, 0.28, 0.085],
        [0.085 * s, ...knee, 0.043],
        [0.085 * s, ...fetlock, 0.028],
        [0.085 * s, ...hoof, 0.036],
      ],
      k: 0.03,
    });
  const down = [
    [0.37, 0.31],
    [0.1, 0.29],
    [0.035, 0.32],
  ];
  if (leap) {
    // [shoulder, knee, fetlock, hoof] and [hip, stifle, hock, fetlock, hoof] where they stand
    for (const [s, a, b, c, d] of [
      [1, [0.8, 0.3], [0.45, 0.5], [0.12, 0.62], [0.04, 0.68]],
      [-1, [0.8, 0.32], [0.84, 0.66], [0.7, 0.86], [0.7, 0.95]],
    ])
      fixed({
        limb: [
          [0.088 * s, ...a, 0.085],
          [0.085 * s, ...b, 0.045],
          [0.085 * s, ...c, 0.029],
          [0.085 * s, ...d, 0.037],
        ],
        k: 0.03,
      });
    for (const [s, z] of [
      [1, 0],
      [-1, 0.13],
    ])
      fixed({
        limb: [
          [0.09 * s, 0.6, -0.36, 0.12],
          [0.1 * s, 0.4, -0.16 + z * 0.5, 0.075],
          [0.1 * s, 0.2, -0.4 + z, 0.042],
          [0.1 * s, 0.08, -0.17 + z, 0.03],
          [0.1 * s, 0.045, -0.07 + z, 0.037],
        ],
        k: 0.03,
      });
  } else if (gait === 'rear') {
    fore(1, [0.62, 0.5], [0.4, 0.44], [0.34, 0.4]);
    fore(-1, [0.58, 0.52], [0.36, 0.56], [0.29, 0.54]);
  } else {
    fore(1, ...down);
    if (gait === 'walk') fore(-1, [0.54, 0.5], [0.3, 0.46], [0.24, 0.43]);
    else fore(-1, ...down);
  }
  const back = (s, z) =>
    fixed({
      limb: [
        [0.09 * s, gait === 'rear' ? 0.66 : 0.72, -0.36, 0.11],
        [0.095 * s, gait === 'rear' ? 0.45 : 0.5, -0.27 + z * 0.4, 0.068],
        [0.095 * s, gait === 'rear' ? 0.3 : 0.36, -0.44 + z, 0.04],
        [0.095 * s, 0.1, -0.41 + z, 0.028],
        [0.095 * s, 0.035, -0.37 + z, 0.038],
      ],
      k: 0.03,
    });
  if (!leap) {
    back(1, gait === 'rear' ? 0.02 : gait === 'walk' ? -0.1 : 0);
    back(-1, gait === 'rear' ? 0.12 : gait === 'walk' ? 0.09 : 0);
  }
  return { groups: [{ shapes: S, fine: 1 }], tip };
}

/** A lion, 1 high to the top of its mane. pose: 'sit', 'lie', 'stand'. */
function lion({ pose = 'sit', color } = {}) {
  const S = [];
  const add = (o) => S.push({ k: 0.05, ...(color && { color }), ...o });
  if (pose === 'lie') {
    add({
      limb: [
        [0, 0.35, -0.6, 0.27],
        [0, 0.38, 0.2, 0.27],
      ],
    });
    add({ ball: [0.22, 0.27, -0.6], r: [0.15, 0.27, 0.32], mirror: true });
    add({
      limb: [
        [0.3, 0.1, -0.55, 0.1],
        [0.32, 0.09, -0.12, 0.085],
      ],
      mirror: true,
    });
    add({
      limb: [
        [0.19, 0.3, 0.25, 0.14],
        [0.2, 0.11, 0.5, 0.11],
        [0.2, 0.1, 0.92, 0.1],
      ],
      mirror: true,
    });
    add({
      limb: [
        [0, 0.3, -0.85, 0.05],
        [0.3, 0.1, -0.95, 0.045],
        [0.46, 0.08, -0.6, 0.05],
      ],
      k: 0.02,
    });
  } else if (pose === 'sit') {
    add({
      limb: [
        [0, 0.24, -0.2, 0.23],
        [0, 0.55, 0.06, 0.21],
      ],
    });
    add({ ball: [0.17, 0.2, -0.16], r: [0.12, 0.2, 0.23], mirror: true });
    add({
      limb: [
        [0.22, 0.07, -0.05, 0.07],
        [0.23, 0.05, 0.14, 0.06],
      ],
      mirror: true,
    });
    add({
      limb: [
        [0.12, 0.52, 0.16, 0.1],
        [0.13, 0.25, 0.2, 0.068],
        [0.13, 0.07, 0.2, 0.065],
        [0.13, 0.05, 0.28, 0.062],
      ],
      mirror: true,
    });
    add({
      limb: [
        [0, 0.1, -0.38, 0.04],
        [0.2, 0.06, -0.42, 0.036],
        [0.3, 0.05, -0.2, 0.04],
      ],
      k: 0.02,
    });
  } else {
    add({
      limb: [
        [0, 0.57, -0.55, 0.19],
        [0, 0.56, 0.2, 0.21],
      ],
    });
    add({ ball: [0, 0.6, -0.56], r: [0.18, 0.2, 0.2] });
    for (const s of [1, -1]) {
      add({
        limb: [
          [0.13 * s, 0.5, 0.28, 0.11],
          [0.14 * s, 0.28, 0.27 + 0.1 * s, 0.068],
          [0.14 * s, 0.07, 0.24 + 0.13 * s, 0.06],
          [0.14 * s, 0.05, 0.32 + 0.13 * s, 0.062],
        ],
      });
      add({
        limb: [
          [0.13 * s, 0.52, -0.55, 0.13],
          [0.14 * s, 0.32, -0.5 - 0.06 * s, 0.075],
          [0.14 * s, 0.2, -0.64 - 0.09 * s, 0.05],
          [0.14 * s, 0.05, -0.58 - 0.09 * s, 0.058],
        ],
      });
    }
    add({
      limb: [
        [0, 0.66, -0.72, 0.035],
        [0, 0.6, -0.95, 0.03],
        [0, 0.34, -1.0, 0.03],
        [0, 0.22, -1.05, 0.05],
      ],
      k: 0.02,
    });
  }
  const [y, z] =
    { lie: [0.7, 0.46], sit: [0.74, 0.17], stand: [0.72, 0.42] }[pose] ??
    fail(`unknown lion pose ${pose}`);
  const H = [];
  const head = (o) => H.push({ k: 0.03, ...(color && { color }), ...o });
  head({ ball: [0, y - 0.03, z], r: [0.2, 0.25, 0.19] });
  head({ ball: [0, y - 0.12, z - 0.07], r: [0.205, 0.26, 0.2], k: 0.05 });
  // the mane: locks that lie close to the neck and hang down, in three rows from the face back
  for (const [n, r0, r1, front, back, thick, drop] of [
    [13, 0.135, 0.18, 0.12, 0.02, 0.046, 0.03],
    [12, 0.17, 0.2, 0.03, -0.09, 0.05, 0.075],
    [9, 0.165, 0.185, -0.06, -0.17, 0.052, 0.13],
  ])
    for (let i = 0; i < n; i++) {
      const a = ((i + (n % 3) * 0.17) / n) * 2 * PI + PI / 2,
        c = cos(a),
        s = sin(a),
        low = drop * (1.1 - 0.5 * s);
      head({
        limb: [
          [r0 * c, y + r0 * s, z + front, thick * 0.9],
          [
            (r0 + r1) * 0.53 * c,
            y - low * 0.35 + (r0 + r1) * 0.53 * s,
            z + (front + back) / 2,
            thick,
          ],
          [r1 * c, y - low + r1 * s, z + back, thick * 0.5],
        ],
        k: 0.018,
      });
    }
  for (const [u, top, len] of [
    [0, 0.2, 0.17],
    [0.07, 0.17, 0.15],
    [-0.07, 0.17, 0.15],
    [0.135, 0.12, 0.14],
    [-0.135, 0.12, 0.14],
  ])
    head({
      limb: [
        [u, y - top, z + 0.115 - abs(u) * 0.35, 0.05],
        [u * 0.85, y - top - len, z + 0.1 - abs(u) * 0.35, 0.022],
      ],
      k: 0.016,
    });
  head({ ball: [0, y + 0.035, z + 0.14], r: [0.125, 0.14, 0.12] });
  head({ ball: [0, y - 0.045, z + 0.245], r: [0.08, 0.06, 0.08], k: 0.03 });
  head({
    limb: [
      [0, y - 0.1, z + 0.2, 0.05],
      [0, y - 0.1, z + 0.27, 0.036],
    ],
    k: 0.012,
  });
  head({
    limb: [
      [0, y + 0.09, z + 0.235, 0.032],
      [0, y + 0.0, z + 0.315, 0.028],
    ],
    k: 0.02,
  });
  head({
    limb: [
      [-0.026, y + 0.0, z + 0.33, 0.012],
      [0.026, y + 0.0, z + 0.33, 0.012],
    ],
    k: 0.01,
  });
  head({
    ball: [0.056, y + 0.055, z + 0.25],
    r: [0.024, 0.014, 0.022],
    cut: true,
    mirror: true,
    k: 0.01,
  });
  head({
    limb: [
      [0.03, y + 0.085, z + 0.25, 0.016],
      [0.085, y + 0.09, z + 0.215, 0.014],
    ],
    mirror: true,
    k: 0.014,
  });
  head({ ball: [0.1, y + 0.175, z + 0.1], r: [0.036, 0.042, 0.026], mirror: true, k: 0.01 });
  return [
    { shapes: S, fine: 1 },
    { shapes: H, fine: 1.4 },
  ];
}

/** An eagle with raised wings, 1 high. */
function eagle({ color } = {}) {
  const S = [];
  const add = (o) => S.push({ k: 0.03, ...(color && { color }), ...o });
  add({
    limb: [
      [0, 0.28, -0.06, 0.12],
      [0, 0.5, 0.02, 0.14],
      [0, 0.64, 0.05, 0.075],
    ],
  });
  add({ ball: [0, 0.72, 0.07], r: [0.065, 0.07, 0.08] });
  add({
    limb: [
      [0, 0.72, 0.14, 0.03],
      [0, 0.68, 0.19, 0.014],
    ],
    k: 0.01,
  });
  add({
    limb: [
      [0, 0.26, -0.08, 0.09],
      [0, 0.06, -0.2, 0.08],
    ],
  });
  add({
    limb: [
      [0.06, 0.26, 0.02, 0.06],
      [0.07, 0.04, 0.05, 0.03],
    ],
    mirror: true,
  });
  for (const [x, y, z] of [
    [0.3, 1.0, -0.1],
    [0.358, 0.966, -0.11],
    [0.417, 0.932, -0.119],
    [0.458, 0.878, -0.125],
    [0.498, 0.823, -0.13],
    [0.51, 0.756, -0.13],
    [0.519, 0.688, -0.13],
    [0.499, 0.623, -0.125],
    [0.479, 0.558, -0.12],
    [0.439, 0.503, -0.115],
    [0.398, 0.449, -0.11],
    [0.339, 0.414, -0.105],
    [0.28, 0.38, -0.1],
  ])
    add({
      limb: [
        [0.09, 0.56, -0.02, 0.05],
        [mix(0.09, x, 0.55), mix(0.58, y, 0.55), z * 0.7, 0.05],
        [x, y, z, 0.036],
      ],
      mirror: true,
      k: 0.03,
    });
  return [{ shapes: S, fine: 1 }];
}

const scaled = (o, k, [dx, dy, dz] = [0, 0, 0]) => {
  const p = ([x, y, z, r]) =>
    r === undefined
      ? [x * k + dx, y * k + dy, z * k + dz]
      : [x * k + dx, y * k + dy, z * k + dz, r * k];
  const many = (r) => (Array.isArray(r) ? r.map((v) => v * k) : r * k);
  return {
    ...o,
    k: (o.k ?? 0.02) * k,
    ...(o.limb && { limb: o.limb.map(p) }),
    ...(o.ball && { ball: p(o.ball), r: many(o.r) }),
    ...(o.box && { box: p(o.box), size: many(o.size), round: (o.round ?? 0.01) * k }),
    ...(o.skirt && {
      skirt: [o.skirt[0] * k + dx, o.skirt[1] * k + dz],
      y: o.y.map((v) => v * k + dy),
      low: many(o.low),
      top: many(o.top),
      ...(o.lean && { lean: many(o.lean) }),
    }),
  };
};
const place = (groups, k, by) =>
  groups.map((g) =>
    g.rods
      ? {
          rods: g.rods.map(([a, b, r, r2, c]) => [
            a.map((v, i) => v * k + by[i]),
            b.map((v, i) => v * k + by[i]),
            r * k,
            r2 * k,
            c,
          ]),
        }
      : { ...g, shapes: g.shapes.map((s) => scaled(s, k, by)) },
  );

/** The shape groups of a named sculpture and its height in their unit. */
export function sculptureOf(f) {
  const kind = f.kind ?? 'person';
  const paint = { cloth: f.cloth ?? f.color, ...f };
  if (kind === 'person')
    return { groups: person(paint), tall: { sit: 0.765, lotus: 0.56, kneel: 0.78 }[f.pose] ?? 1 };
  if (kind === 'angel') return { groups: person({ wings: true, hair: 'long', ...paint }), tall: 1 };
  if (kind === 'horse')
    return {
      groups: horse(f).groups,
      tall: f.gait === 'rear' ? 1.62 : f.gait === 'leap' ? 1.42 : 1.34,
    };
  if (kind === 'rider') {
    const { groups, tip } = horse({ gait: f.gait, color: f.horseColor ?? f.color });
    const [, y, z] = tip([0, 0.93, -0.03]);
    // the seat stands at 0.5 of the rider's own height
    const size = 1.12;
    return {
      groups: [
        ...groups,
        ...place(person({ wear: 'coat', arms: ['reins', 'reins'], ...paint, pose: 'ride' }), size, [
          0,
          y - 0.47 * size,
          z,
        ]),
      ],
      tall: y + 0.53 * size,
    };
  }
  if (kind === 'lion') return { groups: lion(f), tall: 1 };
  if (kind === 'eagle') return { groups: eagle(f), tall: 1 };
  if (kind === 'bust') {
    const groups = person({ ...paint, hold: [], pose: 'stand', wear: f.wear ?? 'none' })
      .filter((g) => g.shapes)
      .map((g, i) => ({
        ...g,
        shapes: [
          ...g.shapes.filter((s) => i || !s.skirt),
          ...(i
            ? []
            : [
                { box: [0, 0.3, 0], size: [1.4, 0.72, 1], round: 0.02, cut: true, k: 0.01 },
                {
                  box: [0.232, 0.6, 0],
                  size: [0.22, 0.34, 1],
                  round: 0.02,
                  cut: true,
                  k: 0.03,
                  mirror: true,
                },
              ]),
        ],
      }));
    return { groups: place(groups, 1, [0, -0.655, 0]), tall: 0.345 };
  }
  throw new Error(`unknown sculpture ${kind}`);
}

/** Straight round bars, sharp where a grid would blur them: [[from, to, radius, end radius, color], …]. */
function rodFaces(rods) {
  const faces = [];
  for (const [a, b, r, r2, color] of rods) {
    const d = b.map((v, i) => v - a[i]),
      l = hypot(...d) || 1,
      w = d.map((v) => v / l),
      e = abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let u = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]];
    const m = hypot(...u);
    u = u.map((v) => v / m);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const out = (i) => u.map((c, k) => c * cos((i * PI) / 3) + v[k] * sin((i * PI) / 3));
    const ring = (p, s) => Array.from({ length: 6 }, (_, i) => out(i).map((c, k) => p[k] + c * s));
    const A = ring(a, r),
      B = ring(b, r2);
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6,
        n = out(i + 0.5);
      faces.push([[A[i], A[j], B[j]], n, color], [[A[i], B[j], B[i]], n, color]);
      if (i && i < 5)
        faces.push([[A[0], A[i], A[j]], w.map((c) => -c), color], [[B[0], B[i], B[j]], w, color]);
    }
  }
  return faces;
}

const kept = new Map(),
  molds = new Map();
/**
 * Triangles of a sculpture of height `h`, as [[triangle, outward direction, color], …], standing on y = 0 at
 * the origin and looking along +z. The grid is chosen so that about `target` triangles are drawn. `shapes`
 * are the design's own volumes with `tall` as their height; otherwise `kind` and its options are used.
 * `add` holds more volumes in the units of the named kind.
 */
export function sculpture(f, h, target) {
  const { at, y, deg, near, pedestal, stone, base, slot, t, detail, ...rest } = f;
  const key = JSON.stringify([rest, h, target]);
  if (kept.has(key)) return kept.get(key);
  const own = JSON.stringify(rest);
  let groups, tall;
  if (f.shapes) {
    groups = [
      { shapes: f.shapes.map((s) => ({ ...(f.color && { color: f.color }), ...s })), fine: 1 },
    ];
    tall = f.tall ?? h;
  } else ({ groups, tall } = sculptureOf(f));
  if (f.add)
    groups = [
      ...groups,
      { shapes: f.add.map((s) => ({ ...(f.color && { color: f.color }), ...s })), fine: 1 },
    ];
  const bars = groups.flatMap((g) => (g.rods ? rodFaces(g.rods) : [])),
    solid = groups.filter((g) => g.shapes);
  const want = max(60, target - bars.length);
  const drawn = (cells) => {
    const all = { points: [], triangles: [], weight: [] };
    for (const g of solid) {
      const { points, triangles } = sculptMesh(g.shapes, tall / cells / g.fine),
        first = all.points.length;
      for (const p of points) {
        all.points.push(p);
        all.weight.push(g.fine * g.fine);
      }
      for (const [a, b, c, color] of triangles)
        all.triangles.push([a + first, b + first, c + first, color]);
    }
    return all;
  };
  // triangles grow with the square of the cells along the height; the grid is drawn finer than needed
  const fine = want <= 1700 ? 3400 : min(16000, want * 2);
  const mold = `${own} ${fine}`;
  let mesh = molds.get(mold);
  if (!mesh) {
    let cells = 16;
    mesh = drawn(cells);
    for (let i = 0; i < 2; i++) {
      cells = max(12, min(130, cells * sqrt(fine / max(1, mesh.triangles.length))));
      mesh = drawn(cells);
    }
    if (molds.size > 200) molds.clear();
    molds.set(mold, mesh);
  }
  const faces = [
    ...simplify(mesh, want).map(([p, color]) => {
      const n = normalOf(...p),
        l = hypot(...n) || 1;
      return [p, n.map((v) => v / l), color];
    }),
    ...bars,
  ];
  const k = h / tall;
  const out = faces.map(([pts, n, c]) => [pts.map((p) => p.map((v) => v * k)), n, c]);
  if (kept.size > 400) kept.clear();
  kept.set(key, out);
  return out;
}
