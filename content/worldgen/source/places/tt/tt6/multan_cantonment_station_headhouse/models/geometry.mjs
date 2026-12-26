/** Multan Cantonment station: long low headhouse with arched bays, a tall entrance hall and a carriage porch. */
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.88 },
  trim: { slot: 'trim', graph: 'plaster_lime', metallic: 0, roughness: 0.86 },
  tile: { slot: 'trim', graph: 'tile_ceramic', metallic: 0, roughness: 0.5 },
  roof: { slot: 'roof', graph: 'concrete_plain', metallic: 0, roughness: 0.94 },
  paving: { slot: 'foundation', graph: 'concrete_plain', metallic: 0, roughness: 0.94 },
  opening: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Windows, louvers, painted flags and lamps',
    roughness: 0.55,
  },
};

const C = {
  wall: rgb('e2dcd1'),
  trim: rgb('dcd5c9'),
  shade: rgb('cbc3b6'),
  rail: rgb('b9b2a7'),
  tile: rgb('62666f'),
  strip: rgb('757981'),
  flower: rgb('c3c5c8'),
  base: rgb('d3ccc0'),
  skirt: rgb('30323a'),
  dark: rgb('2f2d2c'),
  blue: rgb('38698c'),
  grille: rgb('8d8c88'),
  green: rgb('15493a'),
  white: rgb('e8e6e0'),
  cream: rgb('a99a83'),
  dado: rgb('5d3d33'),
  inner: rgb('6d6153'),
  lamp: rgb('6b4632'),
  glass: rgb('b9b7ae'),
  roof: rgb('a79f93'),
  paving: rgb('8f887e'),
  far: rgb('aeaba5'),
  upper: rgb('949290'),
};

const FOOT = -1.8;
/** Front and rear wall of the wings, and the ends west and east of the porch. */
const [ZW, ZR, WEST, EAST] = [6.8, -6.8, 64, -60.2];
/** Entrance hall: half width, front, rear. */
const [W, ZH, ZB] = [5.22, 6.74, -11.4];
/** Carriage porch: half width, front, opening of front and side. */
const [B, ZP] = [5.18, 15.56];
const [GATE, GATE_Y, SIDE0, SIDE1] = [3.57, 3.46, 8.48, 13.9];
/** Raised range behind the front rooms. */
const [ZC, BLOCK] = [2.06, 47.9];
const ROOF = 5.2;
const UPPER = 3.1;
const FACE = facade([0, 0], [1, 0]);
const BACK = facade([0, 0], [-1, 0]);
/** Bays: middles along the front, east and west of the porch, and the two at each far end. */
const EASTERN = Array.from({ length: 13 }, (_, k) => -7.25 - 3.02 * k);
const WESTERN = Array.from({ length: 14 }, (_, k) => 6.95 + 3.09 * k);
/** Steps of the front near the far ends: first and second line, and how far they stand out. */
const STEPS = { e: [-45.4, -52.9], w: [49.2, 56.8], low: 0.4, end: 0.5 };
/** Outline moved out by d; the ring runs counterclockwise seen from above. */
function offset(ring, d) {
  if (!d) return ring;
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n];
    const b = ring[(i + 1) % n];
    const u = Math.hypot(p[0] - a[0], p[1] - a[1]);
    const v = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const m = [-(p[1] - a[1]) / u, (p[0] - a[0]) / u];
    const k = [-(b[1] - p[1]) / v, (b[0] - p[0]) / v];
    const s = 1 + m[0] * k[0] + m[1] * k[1];
    return [p[0] + ((m[0] + k[0]) * d) / s, p[1] + ((m[1] + k[1]) * d) / s];
  });
}

/** A molding run round a closed outline: profile points are [out from the wall, height]. */
function sweep(out, slot, ring, profile, color) {
  const lines = profile.map(([d, y]) => offset(ring, d).map(([x, z]) => [x, y, z]));
  for (let j = 0; j + 1 < lines.length; j++)
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      quad4(out, slot, lines[j][i], lines[j][k], lines[j + 1][k], lines[j + 1][i], color);
    }
}
/** The same along an open line from left to right as seen from in front. */
function run(out, slot, line, profile, color) {
  const at = ([d, y]) =>
    line.map((p, i) => {
      const a = line[Math.max(0, i - 1)];
      const b = line[Math.min(line.length - 1, i + 1)];
      const n = (q, r) => {
        const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
        return l ? [-(r[1] - q[1]) / l, (r[0] - q[0]) / l] : undefined;
      };
      const m = n(a, p) ?? n(p, b);
      const k = n(p, b) ?? m;
      const s = 1 + m[0] * k[0] + m[1] * k[1];
      return [p[0] + ((m[0] + k[0]) * d) / s, y, p[1] + ((m[1] + k[1]) * d) / s];
    });
  const lines = profile.map(at);
  for (let j = 0; j + 1 < lines.length; j++)
    for (let i = 0; i + 1 < line.length; i++)
      quad4(out, slot, lines[j][i], lines[j][i + 1], lines[j + 1][i + 1], lines[j + 1][i], color);
}
const walls = (out, slot, ring, y0, y1, color) =>
  sweep(
    out,
    slot,
    ring,
    [
      [0, y0],
      [0, y1],
    ],
    color,
  );
/** Flat roof or floor inside an outline of any shape. */
function deck(out, slot, ring, y, color) {
  const ix = earcut(ring.flat(), []);
  for (let i = 0; i < ix.length; i += 3) {
    const t = turned(
      [0, 1, 2].map((j) => ring[ix[i + j]]),
      -1,
    );
    tri(out, slot, ...t.map(([x, z]) => [x, y, z]), color);
  }
}
const rect = (x0, x1, z0, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];

const area = (r) =>
  r.reduce((s, p, i) => {
    const q = r[(i + 1) % r.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
const turned = (r, sign) => (Math.sign(area(r)) === sign ? r : r.slice().reverse());

/** Flat figure on a wall frame, d in front of it, with holes; outlines are [along, height]. */
function sheet(out, slot, F, d, outline, color, holes = []) {
  const rings = [turned(outline, 1), ...holes.map((h) => turned(h, -1))];
  const flat = rings.flat();
  const starts = [];
  let at = rings[0].length;
  for (const h of rings.slice(1)) {
    starts.push(at);
    at += h.length;
  }
  const ix = earcut(flat.flat(), starts);
  for (let i = 0; i < ix.length; i += 3) {
    const t = turned(
      [0, 1, 2].map((j) => flat[ix[i + j]]),
      1,
    );
    tri(out, slot, ...t.map(([u, y]) => F.P(u, y, d)), color);
  }
}
/** The same figure with thickness: front, outer edge and the reveals of its holes. */
function slab(out, slot, F, d0, d1, outline, color, holes = [], { back = false } = {}) {
  sheet(out, slot, F, d1, outline, color, holes);
  for (const r of [turned(outline, 1), ...holes.map((h) => turned(h, -1))])
    for (let i = 0; i < r.length; i++) {
      const [a, b] = [r[i], r[(i + 1) % r.length]];
      quad4(
        out,
        slot,
        F.P(a[0], a[1], d0),
        F.P(b[0], b[1], d0),
        F.P(b[0], b[1], d1),
        F.P(a[0], a[1], d1),
        color,
      );
    }
  if (back) {
    const B = facade(
      [F.P(0, 0, d0)[0], F.P(0, 0, d0)[2]],
      F.along.map((v) => -v),
    );
    const flip = (r) => r.map(([u, y]) => [-u, y]);
    sheet(out, slot, B, 0, flip(outline), color, holes.map(flip));
  }
}
const box4 = (u0, u1, y0, y1) => [
  [u0, y0],
  [u1, y0],
  [u1, y1],
  [u0, y1],
];
/** Opening outline: flat, round or cusped head; closed at the sill. */
function gap(u, y0, w, h, head, n) {
  const half = w / 2;
  if (head === 'flat') return box4(u - half, u + half, y0, y0 + h);
  const rise = head === 'round' ? half : half * 1.12;
  const spring = y0 + h - rise;
  let arch = roundArch(half, n).map(([a, b]) => [a, (b * rise) / half]);
  if (head === 'cusped') {
    const lobes = 9;
    arch = [];
    for (let i = 0; i < lobes; i++)
      for (let k = 0; k < n; k++) {
        const t = Math.PI - ((i + k / n) / lobes) * Math.PI;
        const swell = 0.9 + 0.1 * Math.sin((k / n) * Math.PI);
        const peak = 1 + 0.1 * Math.max(0, 1 - Math.abs(t - Math.PI / 2) / 0.35);
        arch.push([half * swell * Math.cos(t), rise * swell * Math.sin(t) * peak]);
      }
    arch.push([half * 0.9, 0]);
  }
  const heads = arch.map(([a, b]) => [u + a, spring + b]);
  return [
    [u + half * (head === 'cusped' ? 0.9 : 1), y0],
    ...heads.reverse(),
    [heads.at(-1)[0], y0],
  ];
}

/** Points of a wall frame as plan positions, for moldings that run round a projection. */
const line = (F, points) => points.map(([u, d]) => [F.P(u, 0, d)[0], F.P(u, 0, d)[2]]);
/** Path round the front and the two short sides of a projecting block. */
const box = (F, u0, u1, d0, d1) =>
  line(F, [
    [u0, d0],
    [u0, d1],
    [u1, d1],
    [u1, d0],
  ]);

/** Arch outline with small lobes and a pointed crown, closed at the sill. */
function lobed(u, y0, w, spring, apex, detail, lobes = 9) {
  const half = w / 2;
  if (detail === 0) return box4(u - half, u + half, y0, (spring + apex) / 2 + 0.15);
  const rise = apex - spring;
  const arch = [];
  const n = detail === 3 ? 4 : 1;
  const m = detail === 1 ? 5 : lobes;
  for (let i = 0; i < m; i++)
    for (let k = 0; k < n; k++) {
      const t = Math.PI - ((i + k / n) / m) * Math.PI;
      const swell = n === 1 ? 1 : 0.88 + 0.12 * Math.sin((k / n) * Math.PI);
      arch.push([half * swell * Math.cos(t), rise * swell * Math.sin(t)]);
    }
  arch.push([half * (n === 1 ? 1 : 0.88), 0]);
  const e = arch[arch.length - 1][0];
  return [[u + e, y0], ...arch.reverse().map(([a, b]) => [u + a, spring + b]), [u - e, y0]];
}

/** Frame round a door: open at the foot, so that no sill crosses the way. */
function portal(out, slot, F, d0, d1, u0, u1, y0, y1, hole, color, options) {
  const h = turned(hole, -1);
  const k = h.reduce(
    (best, p, i) =>
      p[1] < h[best][1] - 1e-6 || (Math.abs(p[1] - h[best][1]) < 1e-6 && p[0] < h[best][0])
        ? i
        : best,
    0,
  );
  const inner = [...h.slice(k), ...h.slice(0, k)].map(([u, y], i, all) =>
    i === 0 || i === all.length - 1 ? [u, y0] : [u, y],
  );
  slab(
    out,
    slot,
    F,
    d0,
    d1,
    [[u0, y0], ...inner, [u1, y0], [u1, y1], [u0, y1]],
    color,
    [],
    options,
  );
}

const wallAt = (out, slot, F, d, u0, u1, y0, y1, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** Roof rings are given clockwise as seen from above; moldings need the other sense. */
const solid = (r) => turned(r, -1);
const span = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);

/** Wedge-shaped brackets under an eave, along an open line. */
function brackets(out, points, y, reach, drop, detail) {
  if (detail < 2) return;
  const step = detail === 3 ? 0.46 : 1.4;
  const w = detail === 3 ? 0.04 : 0.09;
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.8) continue;
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    const n = Math.max(1, Math.round(l / step));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * l) / n;
      const [p, q, r] = [
        (s) => F.P(u + s * w, y - drop, 0),
        (s) => F.P(u + s * w, y + 0.02, reach),
        (s) => F.P(u + s * w, y + 0.02, 0),
      ];
      quad4(out, 'trim', p(-1), p(1), q(1), q(-1), C.trim);
      if (detail === 3) {
        tri(out, 'trim', p(1), r(1), q(1), C.trim);
        tri(out, 'trim', p(-1), q(-1), r(-1), C.trim);
      }
    }
  }
}

/** Pierced railing along an open line: posts with small balls, lattice between two rails. */
function railing(out, points, y, detail, { h = 0.58, pitch = 1.56, ends = [true, true] } = {}) {
  if (detail === 0) return;
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.3) continue;
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
    if (detail === 1) {
      wallAt(out, 'trim', F, 0, 0, l, y, y + h, C.rail);
      const G = facade(b, [a[0] - b[0], a[1] - b[1]]);
      wallAt(out, 'trim', G, 0.04, 0, l, y, y + h, C.rail);
      quad4(
        out,
        'trim',
        F.P(0, y + h, 0),
        F.P(l, y + h, 0),
        F.P(l, y + h, -0.04),
        F.P(0, y + h, -0.04),
        C.rail,
      );
      continue;
    }
    const n = Math.max(1, Math.round(l / pitch));
    for (let k = 0; k <= n; k++) {
      if ((k === 0 && (i > 0 || !ends[0])) || (k === n && i + 2 === points.length && !ends[1]))
        continue;
      const u = (k * l) / n;
      if (detail === 2) {
        fbox(out, 'trim', F, u - 0.07, u + 0.07, y, y + h + 0.16, -0.1, 0.05, C.trim);
        continue;
      }
      fbox(out, 'trim', F, u - 0.065, u + 0.065, y, y + h + 0.05, -0.09, 0.04, C.trim);
      const p = F.P(u, 0, -0.025);
      lathe(
        out,
        'trim',
        [p[0], p[2]],
        [
          [y + h + 0.04, 0.03, 0.03],
          [y + h + 0.12, 0.065, 0.065],
          [y + h + 0.21, 0.012, 0.012],
        ],
        4,
        C.trim,
      );
    }
    for (let k = 0; k < n; k++) {
      const [u0, u1] = [(k * l) / n + 0.065, ((k + 1) * l) / n - 0.065];
      if (detail === 2) {
        fbox(out, 'trim', F, u0, u1, y, y + h, -0.05, 0, C.rail);
        continue;
      }
      fbox(out, 'trim', F, u0, u1, y + h - 0.07, y + h, -0.06, 0.01, C.trim, { bottom: true });
      fbox(out, 'trim', F, u0, u1, y, y + 0.05, -0.06, 0.01, C.trim);
      lattice(out, F, u0, u1, y + 0.05, y + h - 0.07);
    }
  }
}
/** Two sets of slanted bars, each seen from both sides. */
function lattice(out, F, u0, u1, y0, y1) {
  const [w, h] = [u1 - u0, y1 - y0];
  const step = 0.235;
  const t = 0.045;
  const m = Math.ceil((w + h) / step);
  for (const s of [1, -1])
    for (let k = 0; k < m; k++) {
      // Lines u + s * y = c, cut at the frame
      const c = ((k + 0.5) * (w + h)) / m;
      const from = Math.max(0, c - w);
      const to = Math.min(h, c);
      if (to - from < 0.03) continue;
      const at = (v, e) => {
        const u = s > 0 ? u0 + c - v : u1 - c + v;
        return [u + e * t, y0 + v];
      };
      const d = s > 0 ? -0.01 : -0.045;
      const [a, b, p, q] = [at(from, -1), at(from, 1), at(to, 1), at(to, -1)].map(([u, y]) => [
        Math.min(u1, Math.max(u0, u)),
        y,
      ]);
      const P = ([u, y]) => F.P(u, y, d);
      quad4(out, 'trim', P(a), P(b), P(p), P(q), C.trim);
      quad4(out, 'trim', P(b), P(a), P(q), P(p), C.trim);
    }
}

/** Eave, cornice and railing of one roof level; lift 0 is the level of the wings. */
function crown(out, points, lift, detail, { rail = true, reach = 0.73, ends, far = false } = {}) {
  const y = lift;
  const at = (l) => l.map(([d, h]) => [d, h + y]);
  if (detail === 0) {
    run(
      out,
      'trim',
      points,
      at([
        [0, 4.7],
        [0.6, 4.75],
        [0.05, 5.15],
        [-0.1, 5.3],
        ...(rail
          ? [
              [-0.1, 5.9],
              [-0.3, 5.9],
              [-0.3, 5.05],
            ]
          : [[-0.1, 5.05]]),
      ]),
      C.trim,
    );
    return;
  }
  run(
    out,
    'trim',
    points,
    at(
      detail === 1
        ? [
            [0, 4.86],
            [reach, 4.75],
            [reach, 4.83],
            [0.28, 5.15],
            [-0.22, 5.36],
            [-0.22, 5.05],
          ]
        : [
            [0, 4.88],
            [reach, 4.74],
            [reach, 4.82],
            [0.36, 4.95],
            [0.32, 5.1],
            [0.24, 5.2],
            [-0.22, 5.36],
            [-0.22, 5.05],
          ],
    ),
    C.trim,
  );
  brackets(out, points, 4.86 + y, reach * 0.55, 0.22, detail);
  if (rail)
    railing(out, inset(points, 0.2), 5.36 + y, far ? Math.min(2, detail) : detail, { ends });
}
/** Open line moved in by d; its two ends stay on their own cross line. */
function inset(points, d) {
  return points.map((p, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const n = (q, r) => {
      const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
      return l ? [-(r[1] - q[1]) / l, (r[0] - q[0]) / l] : undefined;
    };
    const m = n(a, p) ?? n(p, b);
    const k = n(p, b) ?? m;
    const s = 1 + m[0] * k[0] + m[1] * k[1];
    return [p[0] - ((m[0] + k[0]) * d) / s, p[1] - ((m[1] + k[1]) * d) / s];
  });
}

/** Band of patterned tiles along an open path in a wall frame. */
function band(out, F, d, path, detail, w = 0.11) {
  if (detail < 1) return;
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ex, ey] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const e = w / 2;
    // Each piece ends square and covers its first corner
    const [s, t] = [i > 0 ? -e : 0, i + 2 < path.length ? -e : 0].map((v, j) =>
      j ? l + v : -v * -1,
    );
    const p = (q, o) => [a[0] + ex * q - ey * o, a[1] + ey * q + ex * o];
    const s0 = i > 0 ? -e : 0;
    const t0 = i + 2 < path.length ? l - e : l;
    sheet(out, 'tile', F, d, [p(s0, -e), p(t0, -e), p(t0, e), p(s0, e)], C.strip);
    if (detail === 3 && s !== t) {
      const n = Math.floor((t0 - s0) / 0.26);
      for (let k = 0; k < n; k++) {
        const c = s0 + ((k + 0.5) * (t0 - s0)) / n;
        sheet(
          out,
          'tile',
          F,
          d + 0.03,
          [p(c - 0.06, 0), p(c, -0.035), p(c + 0.06, 0), p(c, 0.035)],
          C.flower,
        );
      }
    }
  }
}
/** Light leaves scattered over a dark field of tiles: staggered rows, turned by turns. */
function leaves(out, F, d, ring, step = 0.17) {
  const [us, ys] = [0, 1].map((k) => ring.map((p) => p[k]));
  const inside = (u, y) =>
    ring.reduce((hit, p, i) => {
      const q = ring[(i + 1) % ring.length];
      return p[1] > y !== q[1] > y && u < ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + p[0]
        ? !hit
        : hit;
    }, false);
  const [u0, u1, y0, y1] = [Math.min(...us), Math.max(...us), Math.min(...ys), Math.max(...ys)];
  const [n, m] = [
    Math.max(1, Math.round((u1 - u0) / step)),
    Math.max(1, Math.round((y1 - y0) / step)),
  ];
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const [u, y] = [u0 + ((i + 0.5) * (u1 - u0)) / n, y0 + ((j + 0.5) * (y1 - y0)) / m];
      const turn = (i + j) % 2 ? 0.8 : -0.8;
      const [a, b] = [Math.cos(turn), Math.sin(turn)];
      const [l, w] = [0.075, 0.03];
      const shape = [
        [u - a * l, y - b * l],
        [u + b * w, y - a * w],
        [u + a * l, y + b * l],
        [u - b * w, y + a * w],
      ];
      if (shape.every(([p, q]) => inside(p, q))) sheet(out, 'tile', F, d + 0.03, shape, C.flower);
    }
}

/** Low pointed arch from right springing over the crown to the left one. */
const arch = (u, spring, half, apex, n) =>
  Array.from({ length: n + 1 }, (_, k) => {
    const t = (k / n) * Math.PI;
    const s = Math.sin(t);
    return [
      u + half * Math.cos(t) * (1 - 0.04 * s),
      spring +
        (apex - spring) *
          (0.94 * s ** 0.92 + 0.06 * Math.max(0, 1 - Math.abs(t - Math.PI / 2) / 0.5)),
    ];
  });

/** One bay of the wings: frame of tiles, tiled spandrel, white arch, window. */
function bay(out, F, d, u, detail, plain = false) {
  if (detail === 0) return;
  const n = [0, 4, 8, 16][detail];
  const window = () => {
    const [a, b, y0, y1] = plain ? [u - 0.6, u + 0.6, 0.66, 2.9] : [u - 0.44, u + 0.44, 1.46, 2.77];
    if (detail === 1) {
      wallAt(out, 'opening', F, d + 0.05, a, b, y0, y1, C.dark);
      return;
    }
    const t = 0.09;
    sheet(out, 'opening', F, d + 0.06, box4(a, b, y0, y1), C.blue, [
      box4(a + t, b - t, y0 + (plain ? 0.02 : t), y1 - t),
    ]);
    wallAt(out, 'opening', F, d + 0.03, a + t, b - t, y0 + (plain ? 0.02 : t), y1 - t, C.dark);
    if (detail === 3 && !plain)
      for (const s of [-1, 1])
        for (let k = -3; k <= 3; k++) {
          const h = y1 - y0 - 2 * t;
          const w = b - a - 2 * t;
          const at = (v) => u + s * (k * 0.23 + (v - 0.5) * h);
          const clip = [0, 1].map((v) => v);
          const inside = (v) => Math.abs(at(v) - u) <= w / 2;
          const cut = (e) => 0.5 + (e - k * 0.23) / h;
          const lo = Math.max(clip[0], Math.min(cut(-w / 2), cut(w / 2)));
          const hi = Math.min(clip[1], Math.max(cut(-w / 2), cut(w / 2)));
          if (hi - lo < 0.05 || (!inside(lo + 1e-6) && !inside(hi - 1e-6))) continue;
          const [p, q] = [lo, hi].map((v) => [at(v), y0 + t + v * h]);
          const g = 0.012;
          sheet(
            out,
            'opening',
            F,
            d + (s > 0 ? 0.062 : 0.092),
            [
              [p[0] - g, p[1]],
              [p[0] + g, p[1]],
              [q[0] + g, q[1]],
              [q[0] - g, q[1]],
            ],
            C.grille,
          );
        }
  };
  const outer = arch(u, 2.62, 1.1, 3.66, n);
  const inner = arch(u, 2.62, 0.99, 3.49, n);
  if (!plain) {
    // Dark field between the arch and its square frame
    const field = [
      [u + 1.12, 3.95],
      [u - 1.12, 3.95],
      [u - 1.12, 2.98],
      ...outer.filter(([, y]) => y > 3.0).reverse(),
      [u + 1.12, 2.98],
    ];
    sheet(out, 'tile', F, d + 0.03, field, C.tile);
    if (detail === 3) leaves(out, F, d + 0.03, field);
  }
  if (detail === 1 && !plain)
    sheet(
      out,
      'tile',
      F,
      d + 0.05,
      [
        [u + 1.02, 0.78],
        ...arch(u, 2.62, 1.02, 3.5, 4),
        [u - 1.02, 0.78],
        [u - 0.9, 0.78],
        ...arch(u, 2.62, 0.9, 3.38, 4).reverse(),
        [u + 0.9, 0.78],
      ],
      C.strip,
    );
  if (detail > 1) {
    const hoop = [
      [u + 1.1, 0.66],
      ...outer,
      [u - 1.1, 0.66],
      [u - 0.99, 0.66],
      ...inner.slice().reverse(),
      [u + 0.99, 0.66],
    ];
    if (detail === 3) slab(out, 'trim', F, d, d + 0.09, hoop, C.trim);
    else sheet(out, 'trim', F, d + 0.06, hoop, C.trim);
    if (!plain) {
      const mid = arch(u, 2.62, 0.935, 3.44, n);
      const thin = arch(u, 2.62, 0.88, 3.38, n);
      sheet(
        out,
        'tile',
        F,
        d + 0.03,
        [
          [u + 0.985, 0.78],
          ...arch(u, 2.62, 0.985, 3.485, n),
          [u - 0.985, 0.78],
          [u - 0.88, 0.78],
          ...thin.slice().reverse(),
          [u + 0.88, 0.78],
        ],
        C.strip,
      );
      if (detail === 3) {
        const along = [
          [u + 0.935, 0.9],
          [u + 0.935, 1.5],
          [u + 0.935, 2.1],
          ...mid,
          [u - 0.935, 2.1],
          [u - 0.935, 1.5],
          [u - 0.935, 0.9],
        ];
        for (let i = 0; i + 1 < along.length; i++) {
          const [a, b] = [along[i], along[i + 1]];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          for (let k = 0; k < Math.max(1, Math.round(l / 0.26)); k++) {
            const v = (k + 0.5) / Math.max(1, Math.round(l / 0.26));
            const [x, y] = [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v];
            const [ex, ey] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
            sheet(
              out,
              'tile',
              F,
              d + 0.06,
              [
                [x - ex * 0.05, y - ey * 0.05],
                [x + ey * 0.03, y - ex * 0.03],
                [x + ex * 0.05, y + ey * 0.05],
                [x - ey * 0.03, y + ex * 0.03],
              ],
              C.flower,
            );
          }
        }
      }
    }
  }
  window();
}

/** Outline of the front of the wings, from left to right as seen from the forecourt. */
const frontLine = (s) => {
  const [a, b] = s < 0 ? STEPS.e : STEPS.w;
  const end = s < 0 ? EAST : WEST;
  const [p, q] = [ZW + STEPS.low, ZW + STEPS.end];
  const l = [
    [s * W, ZW],
    [a, ZW],
    [a, p],
    [b, p],
    [b, q],
    [end, q],
  ];
  return s < 0 ? l.reverse() : l;
};

function wing(out, s, detail) {
  const end = s < 0 ? EAST : WEST;
  const [a, b] = s < 0 ? STEPS.e : STEPS.w;
  const q = ZW + STEPS.end;
  const along = frontLine(s);
  // Front, end wall and rear wall
  const outline = s < 0 ? [[-W, ZR], [end, ZR], ...along] : [...along, [end, ZR], [W, ZR]];
  run(
    out,
    'wall',
    outline,
    [
      [0, FOOT],
      [0, ROOF],
    ],
    C.wall,
  );
  // The low end block stands higher than the front rooms; behind it rises the taller range
  const step =
    s < 0
      ? [
          [end, ZC],
          [end, q],
          [b, q],
          [b, ZC],
        ]
      : [
          [b, ZC],
          [b, q],
          [end, q],
          [end, ZC],
        ];
  run(
    out,
    'wall',
    step,
    [
      [0, ROOF],
      [0, 7.05],
    ],
    C.wall,
  );
  const range =
    s < 0
      ? [
          [-W, ZR],
          [end, ZR],
          [end, ZC],
          [-W, ZC],
        ]
      : [
          [W, ZC],
          [end, ZC],
          [end, ZR],
          [W, ZR],
        ];
  run(
    out,
    'wall',
    range,
    [
      [0, ROOF],
      [0, UPPER + ROOF],
    ],
    C.wall,
  );
  const cut = s * BLOCK;
  const tall =
    s < 0
      ? [
          [cut, ZR],
          [end, ZR],
          [end, ZC],
          [cut, ZC],
          [cut, ZR],
        ]
      : [
          [cut, ZR],
          [cut, ZC],
          [end, ZC],
          [end, ZR],
          [cut, ZR],
        ];
  run(
    out,
    'wall',
    tall,
    [
      [0, UPPER + ROOF],
      [0, 8.85],
    ],
    C.wall,
  );
  // Roofs
  const low = solid(
    s < 0
      ? [
          [b, ZC],
          ...along
            .slice(1)
            .filter(([x]) => x >= b - 1e-6 && x !== end)
            .map((p) => p),
          [-W, ZC],
        ].filter((p, i, l) => i === 0 || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1])
      : [[W, ZC], ...along.filter(([x]) => x <= b + 1e-6), [b, ZC]],
  );
  deck(out, 'roof', low, ROOF, C.roof);
  deck(out, 'roof', solid(rect(Math.min(b, end), Math.max(b, end), ZC, q)), 7.05, C.roof);
  deck(
    out,
    'roof',
    solid(rect(Math.min(s * W, cut), Math.max(s * W, cut), ZR, ZC)),
    UPPER + ROOF,
    C.roof,
  );
  deck(out, 'roof', solid(rect(Math.min(end, cut), Math.max(end, cut), ZR, ZC)), 8.85, C.roof);
  // Eaves and railings
  const front = along.filter(
    (p) => (s < 0 ? p[0] >= b - 1e-6 : p[0] <= b + 1e-6) && !(p[0] === b && p[1] === q),
  );
  crown(out, front, 0, detail, { ends: s < 0 ? [false, false] : [false, false] });
  crown(out, step, 1.9, detail, { ends: [false, false] });
  crown(
    out,
    s < 0
      ? [
          [cut, ZC],
          [-W, ZC],
        ]
      : [
          [W, ZC],
          [cut, ZC],
        ],
    UPPER,
    detail,
    { ends: [false, false] },
  );
  crown(
    out,
    s < 0
      ? [
          [-W, ZR],
          [cut, ZR],
        ]
      : [
          [cut, ZR],
          [W, ZR],
        ],
    UPPER,
    detail,
    { ends: [false, false], far: true },
  );
  crown(
    out,
    s < 0
      ? [
          [cut, ZR],
          [end, ZR],
          [end, ZC],
          [cut, ZC],
          [cut, ZR],
        ]
      : [
          [cut, ZR],
          [cut, ZC],
          [end, ZC],
          [end, ZR],
          [cut, ZR],
        ],
    3.68,
    detail,
    { far: true },
  );
  // Base with its dark skirting
  if (detail > 0) {
    run(
      out,
      'wall',
      along,
      detail > 1
        ? [
            [0.08, FOOT],
            [0.08, 0.62],
            [0, 0.66],
          ]
        : [
            [0.05, FOOT],
            [0.05, 0.66],
          ],
      C.base,
    );
    if (detail > 1)
      run(
        out,
        'trim',
        along,
        [
          [0.11, -0.3],
          [0.11, 0.17],
          [0.08, 0.17],
        ],
        C.skirt,
      );
  }
  const middles = s < 0 ? EASTERN : WESTERN;
  const pair = s < 0 ? [a - 2.15, a - 5.25] : [a + 2.15, a + 5.25];
  if (detail === 0) {
    const [u0, u1] = [Math.min(s * 6, a), Math.max(s * 6, a)];
    wallAt(out, 'wall', FACE, ZW + 0.06, u0, u1, 0.7, 3.95, C.far);
    return;
  }
  for (const u of middles) bay(out, FACE, ZW, u, detail);
  for (const u of pair) bay(out, FACE, ZW + STEPS.low, u, detail);
  // Tile frames run round the piers between the bays
  const all = middles.slice().sort((p, r) => p - r);
  if (detail > 0)
    for (let i = 0; i < all.length; i++) {
      const half = 1.35;
      const c = all[i];
      const next = all[i + 1];
      band(
        out,
        FACE,
        ZW + 0.03,
        [
          [c - half, i === 0 ? 0.78 : 0.83],
          [c - half, 4.3],
          [c + half, 4.3],
          [c + half, next === undefined ? 0.78 : 0.83],
        ],
        detail,
      );
      if (next !== undefined)
        band(
          out,
          FACE,
          ZW + 0.03,
          [
            [c + half - 0.05, 0.78],
            [next - half + 0.05, 0.78],
          ],
          detail,
        );
      if (detail === 3)
        sheet(
          out,
          'trim',
          FACE,
          ZW + 0.05,
          [
            [c - 1.24, 3.4],
            [c - 1.24, 4.13],
            [c + 1.24, 4.13],
            [c + 1.24, 3.4],
            [c + 1.14, 3.4],
            [c + 1.14, 4.01],
            [c - 1.14, 4.01],
            [c - 1.14, 3.4],
          ],
          C.trim,
        );
    }
  if (detail > 0)
    for (const u of pair)
      band(
        out,
        FACE,
        ZW + STEPS.low + 0.03,
        [
          [u - 1.35, 0.78],
          [u - 1.35, 4.3],
          [u + 1.35, 4.3],
          [u + 1.35, 0.78],
        ],
        detail,
      );
  // Rear: plain arched doors in the same rhythm
  for (const u of middles) if (Math.abs(u) > 7) bay(out, BACK, -ZR, -u, detail, true);
  if (detail > 1)
    for (let i = 1; i < all.length; i += 2) lamp(out, (all[i] + all[i - 1]) / 2, detail);
}

/** Wall lantern on a bracket. */
function lamp(out, u, detail) {
  const F = facade([u, ZW], [1, 0]);
  if (detail === 2) {
    fbox(out, 'opening', F, -0.03, 0.03, 3.5, 3.6, 0, 0.9, C.lamp, { bottom: true });
    fbox(out, 'opening', F, -0.18, 0.18, 3.75, 4.2, 0.72, 1.08, C.lamp, { bottom: true });
    return;
  }
  fbox(out, 'opening', F, -0.07, 0.07, 3.3, 3.62, 0, 0.06, C.lamp, { bottom: true });
  fbox(out, 'opening', F, -0.03, 0.03, 3.52, 3.6, 0.06, 0.92, C.lamp, { bottom: true });
  const p = F.P(0, 0, 0.9);
  const at = [p[0], p[2]];
  const o = { rotation: Math.PI / 4 };
  lathe(
    out,
    'opening',
    at,
    [
      [3.6, 0.05, 0.05],
      [3.72, 0.05, 0.05],
      [3.76, 0.16, 0.16],
      [3.81, 0.16, 0.16],
    ],
    4,
    C.lamp,
    { ...o, capBottom: true },
  );
  lathe(
    out,
    'opening',
    at,
    [
      [3.81, 0.14, 0.14],
      [4.13, 0.25, 0.25],
    ],
    4,
    C.glass,
    { ...o, capTop: false },
  );
  lathe(
    out,
    'opening',
    at,
    [
      [4.1, 0.25, 0.25],
      [4.14, 0.42, 0.42],
      [4.17, 0.42, 0.42],
      [4.28, 0.12, 0.12],
      [4.38, 0.1, 0.1],
      [4.42, 0.14, 0.14],
      [4.45, 0.08, 0.08],
    ],
    4,
    C.lamp,
    o,
  );
}

/** Tall entrance hall with louvered windows, corner pavilions and its passage to the platform. */
function hall(out, detail) {
  const F = facade([0, ZH], [1, 0]);
  const R = facade([0, ZB], [-1, 0]);
  const TOP = 11.75;
  const way =
    detail > 1
      ? [[2.98, 0.24], ...arch(0, 2.1, 2.98, 4.16, detail === 3 ? 20 : 10), [-2.98, 0.24]]
      : undefined;
  const front = [
    [-W, FOOT],
    [W, FOOT],
    [W, TOP],
    [-W, TOP],
  ];
  const windows = [
    [-3.345, 0.78, 9.6, 10.4],
    [0, 1.6, 9.55, 10.83],
    [3.345, 0.78, 9.6, 10.4],
  ];
  const head = (g, k = 0) =>
    arch(g[0], g[2], g[1] + k, g[3] + k * 1.2, detail === 3 ? 14 : detail === 2 ? 8 : 6);
  const hole = (g) => [[g[0] + g[1], 8.06], ...head(g), [g[0] - g[1], 8.06]];
  if (detail > 1) slab(out, 'wall', F, -0.35, 0, front, C.wall, [way, ...windows.map(hole)]);
  else wallAt(out, 'wall', F, 0, -W, W, FOOT, TOP, C.wall);
  // Side walls stand free above the wings and behind them
  for (const s of [-1, 1]) {
    const G = facade([s * W, 0], [0, -s]);
    const z = (v) => -s * v;
    sheet(
      out,
      'wall',
      G,
      0,
      [
        [z(ZH), ROOF],
        [z(ZH), TOP],
        [z(ZB), TOP],
        [z(ZB), FOOT],
        [z(ZR), FOOT],
        [z(ZR), ROOF],
      ],
      C.wall,
    );
  }
  const rear = [-3.1, 0.2, 3.5].map((u) => [-u, u === 0.2 ? 1.62 : 1.05]);
  const doors = rear.map(([u, w]) => box4(u - w, u + w, 0.72, 3.78));
  sheet(
    out,
    'wall',
    R,
    0,
    [
      [-W, FOOT],
      [W, FOOT],
      [W, TOP],
      [-W, TOP],
    ],
    C.wall,
    detail > 1 ? doors : [],
  );
  if (detail < 2) for (const d of doors) sheet(out, 'opening', R, detail ? 0.05 : 0.08, d, C.dark);
  deck(out, 'roof', solid(rect(-W, W, ZB, ZH)), TOP + 0.2, C.roof);
  const loop = [
    [-W, ZH],
    [W, ZH],
    [W, ZB],
    [-W, ZB],
  ];
  const eave =
    detail === 0
      ? [
          [0, 11.55],
          [0.7, 11.6],
          [0.05, 12.05],
          [-0.1, 12.2],
          [-0.1, 12.7],
          [-0.3, 12.7],
          [-0.3, TOP + 0.2],
        ]
      : [
          [0, 11.72],
          [0.77, 11.58],
          [0.77, 11.66],
          [0.35, 11.83],
          [0.3, 12.0],
          [0, 12.18],
          [-0.24, 12.2],
          [-0.24, TOP + 0.2],
        ];
  sweep(out, 'trim', solid(loop), eave, C.trim);
  brackets(out, [...loop, loop[0]], 11.7, 0.42, 0.34, detail);
  // Ledge at the level of the raised range
  const ledge = [
    [-W, ZC],
    [-W, ZH],
    [W, ZH],
    [W, ZC],
  ];
  run(
    out,
    'trim',
    ledge,
    detail > 1
      ? [
          [0, 7.72],
          [0.48, 7.62],
          [0.48, 7.7],
          [0.1, 7.82],
          [0, 7.92],
        ]
      : [
          [0, 7.6],
          [0.48, 7.66],
          [0, 7.92],
        ],
    C.trim,
  );
  brackets(out, ledge, 7.7, 0.26, 0.22, detail);
  // Railing between the pavilions
  const k = W - 0.1;
  const [z0, z1] = [ZH - 0.1, ZB + 0.1];
  const c = 1.28;
  if (detail > 0)
    for (const [a, b] of [
      [
        [-k + c, z0],
        [k - c, z0],
      ],
      [
        [k, z0 - c],
        [k, z1 + c],
      ],
      [
        [k - c, z1],
        [-k + c, z1],
      ],
      [
        [-k, z1 + c],
        [-k, z0 - c],
      ],
    ])
      railing(out, [a, b], 12.2, detail, { h: 0.52, pitch: 1.59, ends: [false, false] });
  for (const x of [-1, 1])
    for (const z of [z0 - 0.64, z1 + 0.64]) pavilion(out, x * (k - 0.64), z, detail);
  // Board on the roof; its lettering is left out
  if (detail > 0) {
    fbox(out, 'trim', F, -3.12, 3.12, 12.9, 13.9, -0.66, -0.58, C.flower, { bottom: true });
    if (detail === 3)
      for (const u of [-2.6, -0.9, 0.9, 2.6])
        fbox(out, 'trim', F, u - 0.04, u + 0.04, TOP + 0.2, 13.6, -0.76, -0.68, C.shade);
  }
  face(out, F, windows, head, detail);
  if (detail > 1) passage(out, F, way, doors, detail);
  else if (detail === 1)
    sheet(
      out,
      'opening',
      F,
      0.05,
      [[2.9, 0.1], ...arch(0, 2.1, 2.9, 4.16, 6), [-2.9, 0.1]],
      C.dark,
    );
}

/** Tiles and windows of the upper front. */
function face(out, F, windows, head, detail) {
  if (detail === 0) {
    wallAt(out, 'opening', F, 0.07, -4.4, 4.4, 8.05, 11.2, C.upper);
    return;
  }
  const field = (u0, u1, y0, y1) => {
    wallAt(out, 'tile', F, 0.03, u0, u1, y0, y1, C.tile);
    if (detail === 3) leaves(out, F, 0.03, box4(u0, u1, y0, y1), 0.18);
  };
  for (const s of [-1, 1]) {
    if (detail === 1) {
      field(...span(s, 4.56, 5.12), 8.05, 11.2);
      field(...span(s, 2.03, 2.25), 8.05, 11.2);
      continue;
    }
    for (const [y0, y1] of [
      [8.04, 8.7],
      [8.9, 10.31],
      [10.6, 11.2],
    ])
      field(...span(s, 4.56, 5.12), y0, y1);
    for (const [y0, y1] of [
      [8.04, 8.68],
      [8.9, 10.27],
      [10.58, 11.2],
    ])
      field(...span(s, 2.03, 2.25), y0, y1);
  }
  for (const g of windows) {
    const big = g[0] === 0;
    const half = big ? 1.88 : 0.975;
    const outer = head(g, 0.17);
    const foot = 9.25;
    const u = g[0];
    const w = g[1] + 0.17;
    // Tiles over the arch, white arch, dark louvers with light mullions
    const cloth = [
      [u + half, 11.2],
      [u - half, 11.2],
      [u - half, foot],
      [u - w, foot],
      ...outer.slice().reverse(),
      [u + w, foot],
      [u + half, foot],
    ];
    sheet(out, 'tile', F, 0.03, cloth, C.tile);
    if (detail > 1) {
      const rim = [
        [u + w, 8.04],
        ...outer,
        [u - w, 8.04],
        [u - g[1], 8.04],
        ...head(g).slice().reverse(),
        [u + g[1], 8.04],
      ];
      if (detail === 3) slab(out, 'trim', F, 0, 0.07, rim, C.trim);
      else sheet(out, 'trim', F, 0.06, rim, C.trim);
    }
    if (detail === 3) leaves(out, F, 0.03, cloth, 0.18);
    const hole = [[u + g[1], 8.06], ...head(g), [u - g[1], 8.06]];
    const back = detail > 1 ? -0.17 : 0.05;
    sheet(out, 'opening', F, back, hole, C.dark);
    const bars = big ? [-0.89, 0, 0.89] : [0];
    const top = (v) => {
      const t = Math.min(1, Math.abs(v) / g[1]);
      return g[2] + (g[3] - g[2]) * Math.sqrt(Math.max(0, 1 - t * t)) * 0.93;
    };
    for (const v of bars) {
      if (detail === 1)
        wallAt(out, 'trim', F, 0.09, u + v - 0.09, u + v + 0.09, 8.06, top(v), C.trim);
      else
        fbox(
          out,
          'trim',
          F,
          u + v - 0.09,
          u + v + 0.09,
          8.06,
          top(Math.abs(v) + 0.09) + 0.02,
          -0.14,
          -0.02,
          C.trim,
        );
    }
    if (detail > 1) {
      const n = detail === 3 ? 18 : 6;
      const y1 = big ? 10.7 : 10.3;
      for (let k = 0; k < n; k++) {
        const y = 8.12 + ((k + 0.5) * (y1 - 8.12)) / n;
        const t = y > g[2] ? Math.sqrt(Math.max(0, 1 - ((y - g[2]) / (g[3] - g[2])) ** 2)) : 1;
        const a = g[1] * t - 0.03;
        if (a < 0.15) continue;
        const h = detail === 3 ? 0.022 : 0.055;
        wallAt(out, 'opening', F, -0.12, u - a, u + a, y - h, y + h, C.glass);
      }
    }
  }
}

/** Passage through the hall: steps, floor, walls, ceiling. */
function passage(out, F, way, doors, detail) {
  const [x, y, top] = [4.6, 0.72, 4.75];
  const [z0, z1] = [ZH - 0.36, ZB + 0.02];
  const n = detail === 3 ? 4 : 2;
  const low = 0.24;
  // Floor of the porch level under the arch, then steps
  fbox(out, 'paving', F, -2.98, 2.98, FOOT, low, -0.35, 0, C.paving);
  for (let k = 0; k < n; k++) {
    const h0 = low + ((y - low) * k) / n;
    const h1 = low + ((y - low) * (k + 1)) / n;
    const z = z0 - k * (1.2 / n);
    quad4(out, 'paving', [-x, h0, z], [x, h0, z], [x, h1, z], [-x, h1, z], C.dado);
    quad4(
      out,
      'paving',
      [-x, h1, z],
      [x, h1, z],
      [x, h1, k === n - 1 ? z1 : z - 1.2 / n],
      [-x, h1, k === n - 1 ? z1 : z - 1.2 / n],
      C.paving,
    );
  }
  quad4(out, 'wall', [-x, low, z0], [-x, low, z1], [-x, top, z1], [-x, top, z0], C.inner);
  quad4(out, 'wall', [x, low, z1], [x, low, z0], [x, top, z0], [x, top, z1], C.inner);
  quad4(out, 'wall', [-x, top, z1], [x, top, z1], [x, top, z0], [-x, top, z0], C.inner);
  const I = facade([0, z1], [1, 0]);
  const flip = (r) => r.map(([u, v]) => [-u, v]);
  sheet(
    out,
    'wall',
    I,
    0,
    [
      [-x, y],
      [x, y],
      [x, top],
      [-x, top],
    ],
    C.inner,
    doors.map(flip),
  );
  {
    const G = facade([0, z0], [-1, 0]);
    sheet(
      out,
      'wall',
      G,
      0,
      [
        [-x, low],
        [x, low],
        [x, top],
        [-x, top],
      ],
      C.inner,
      [flip(way)],
    );
  }
}

/** Small square pavilion with lobed arches, eave and bulb dome. */
function pavilion(out, x, z, detail) {
  const q = 0.63;
  const c = [x, z];
  const [y0, y1] = [12.15, 13.95];
  const o = { rotation: Math.PI / 4, capTop: false };
  const D = Math.SQRT2;
  if (detail === 0) {
    lathe(
      out,
      'wall',
      c,
      [
        [y0, q * D, q * D],
        [y1, q * D, q * D],
      ],
      4,
      C.wall,
      o,
    );
    lathe(
      out,
      'trim',
      c,
      [
        [y1 - 0.1, q * D, q * D],
        [y1 - 0.05, 1.0 * D, 1.0 * D],
        [14.2, 0.6, 0.6],
        [14.6, 0.64, 0.64],
        [15.05, 0.1, 0.1],
      ],
      4,
      C.trim,
      { ...o, capTop: true },
    );
    return;
  }
  if (detail === 1) {
    for (let i = 0; i < 4; i++) {
      const G = facade(c, [Math.cos((i * Math.PI) / 2), -Math.sin((i * Math.PI) / 2)]);
      sheet(out, 'wall', G, q, box4(-q, q, y0, y1), C.wall, [box4(-0.33, 0.33, 12.25, 13.1)]);
    }
  } else
    for (let i = 0; i < 4; i++) {
      const G = facade(c, [Math.cos((i * Math.PI) / 2), -Math.sin((i * Math.PI) / 2)]);
      const hole = lobed(0, 12.24, 0.68, 12.85, 13.22, detail === 3 ? 3 : 1, 7);
      slab(out, 'wall', G, q - 0.16, q, box4(-q, q, y0, y1), C.wall, [hole], { back: true });
      if (detail === 3) {
        for (const s of [-1, 1])
          fbox(out, 'trim', G, ...span(s, 0.36, q + 0.05), y0, 12.46, q - 0.2, q + 0.05, C.trim);
        const m = q + 0.035;
        sheet(
          out,
          'trim',
          G,
          m,
          [
            [-0.45, 12.5],
            [-0.45, 13.38],
            [0.45, 13.38],
            [0.45, 12.5],
            [0.4, 12.5],
            [0.4, 13.33],
            [-0.4, 13.33],
            [-0.4, 12.5],
          ],
          C.shade,
        );
      }
    }
  const loop = [
    [x - q, z + q],
    [x + q, z + q],
    [x + q, z - q],
    [x - q, z - q],
  ];
  sweep(
    out,
    'trim',
    solid(loop),
    [
      [0, 13.95],
      [0.37, 13.85],
      [0.37, 13.92],
      [-0.05, 14.16],
      [-0.1, 14.16],
    ],
    C.trim,
  );
  deck(out, 'trim', solid(rect(x - q + 0.1, x + q - 0.1, z - q + 0.1, z + q - 0.1)), 14.16, C.trim);
  if (detail === 3) brackets(out, [...loop, loop[0]], 13.93, 0.2, 0.2, 3);
  const n = [0, 6, 10, 20][detail];
  lathe(
    out,
    'roof',
    c,
    detail === 3
      ? [
          [14.14, 0.55, 0.55],
          [14.2, 0.6, 0.6],
          [14.35, 0.645, 0.645],
          [14.5, 0.655, 0.655],
          [14.68, 0.61, 0.61],
          [14.84, 0.5, 0.5],
          [14.96, 0.33, 0.33],
          [15.03, 0.14, 0.14],
          [15.06, 0.03, 0.03],
        ]
      : [
          [14.14, 0.56, 0.56],
          [14.42, 0.655, 0.655],
          [14.78, 0.55, 0.55],
          [15.05, 0.06, 0.06],
        ],
    n,
    C.trim,
    { rotation: Math.PI / n },
  );
  lathe(
    out,
    'trim',
    c,
    detail === 3
      ? [
          [15.03, 0.03, 0.03],
          [15.14, 0.02, 0.02],
          [15.2, 0.045, 0.045],
          [15.27, 0.03, 0.03],
          [15.33, 0.045, 0.045],
          [15.4, 0.03, 0.03],
          [15.46, 0.04, 0.04],
          [15.65, 0.008, 0.008],
        ]
      : [
          [15.0, 0.05, 0.05],
          [15.65, 0.01, 0.01],
        ],
    detail === 3 ? 6 : 3,
    C.shade,
    { capTop: false },
  );
}

/** Carriage porch with one wide opening on each of its three free sides. */
function porch(out, detail) {
  const F = facade([0, ZP], [1, 0]);
  const T = ROOF;
  const line = [
    [-B, ZH],
    [-B, ZP],
    [B, ZP],
    [B, ZH],
  ];
  const sides = [-1, 1].map((s) => {
    const G = facade([s * B, 0], [0, -s]);
    const zs = (a, b) => (s > 0 ? [-b, -a] : [a, b]);
    return [G, zs];
  });
  const thick = 1.62;
  if (detail === 0) {
    run(
      out,
      'wall',
      line,
      [
        [0, FOOT],
        [0, T],
      ],
      C.wall,
    );
    wallAt(out, 'opening', F, 0.07, -GATE, GATE, 0, GATE_Y, C.dark);
    for (const [G, zs] of sides)
      wallAt(out, 'opening', G, 0.07, ...zs(SIDE0, SIDE1), 0, GATE_Y, C.dark);
  } else {
    // Front piers and header, sides with their openings, ceiling
    const posts = (G, d, u0, u1, a, b, depth) => {
      const outline = [
        [u0, FOOT],
        [a, FOOT],
        [a, GATE_Y],
        [b, GATE_Y],
        [b, FOOT],
        [u1, FOOT],
        [u1, T],
        [u0, T],
      ];
      sheet(out, 'wall', G, d, outline, C.wall);
      quad4(
        out,
        'wall',
        G.P(a, FOOT, d),
        G.P(a, FOOT, d - depth),
        G.P(a, GATE_Y, d - depth),
        G.P(a, GATE_Y, d),
        C.wall,
      );
      quad4(
        out,
        'wall',
        G.P(b, FOOT, d - depth),
        G.P(b, FOOT, d),
        G.P(b, GATE_Y, d),
        G.P(b, GATE_Y, d - depth),
        C.wall,
      );
      quad4(
        out,
        'wall',
        G.P(a, GATE_Y, d - 0.5),
        G.P(b, GATE_Y, d - 0.5),
        G.P(b, GATE_Y, d),
        G.P(a, GATE_Y, d),
        C.shade,
      );
    };
    posts(F, 0, -B, B, -GATE, GATE, thick + 0.04);
    for (const [G, zs] of sides) posts(G, 0, ...zs(ZH, ZP), ...zs(SIDE0, SIDE1), 0.6);
    const [x, top] = [B - 0.5, 4.3];
    // Inner faces of piers and beams
    const Q = facade([0, SIDE1], [-1, 0]);
    for (const s of [-1, 1]) {
      wallAt(out, 'wall', Q, 0, ...span(s, GATE, B - 0.6), FOOT, GATE_Y, C.wall);
      const G = facade([s * (B - 0.6), 0], [0, s]);
      const z = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
      wallAt(out, 'wall', G, 0, ...z(ZH, SIDE0), FOOT, top, C.cream);
      wallAt(out, 'wall', G, -0.1, ...z(SIDE0, ZP - 0.5), GATE_Y, top, C.cream);
      quad4(
        out,
        'wall',
        G.P(z(SIDE0, SIDE1)[0], GATE_Y, -0.1),
        G.P(z(SIDE0, SIDE1)[1], GATE_Y, -0.1),
        G.P(z(SIDE0, SIDE1)[1], GATE_Y, 0),
        G.P(z(SIDE0, SIDE1)[0], GATE_Y, 0),
        C.cream,
      );
    }
    const I = facade([0, ZP - 0.5], [-1, 0]);
    wallAt(out, 'wall', I, 0, -x, x, GATE_Y, top, C.cream);
    quad4(
      out,
      'wall',
      [-x, top, ZH + 0.01],
      [x, top, ZH + 0.01],
      [x, top, ZP - 0.5],
      [-x, top, ZP - 0.5],
      C.cream,
    );
    // Floor
    quad4(
      out,
      'paving',
      [-B + 0.02, 0.06, ZP - 0.02],
      [B - 0.02, 0.06, ZP - 0.02],
      [B - 0.02, 0.06, ZH],
      [-B + 0.02, 0.06, ZH],
      C.paving,
    );
    wallAt(out, 'paving', F, -0.02, -GATE, GATE, FOOT, 0.06, C.paving);
    for (const [G, zs] of sides)
      wallAt(out, 'paving', G, -0.02, ...zs(SIDE0, SIDE1), FOOT, 0.06, C.paving);
  }
  deck(out, 'roof', solid(rect(-B, B, ZH, ZP)), T, C.roof);
  crown(out, line, 0, detail, { ends: [false, false] });
  if (detail === 0) return;
  // Painted flags on the front piers
  for (const s of [-1, 1]) {
    const [a, b] = span(s, 3.83, 4.95);
    wallAt(out, 'opening', F, 0.03, a, b, 1.76, 3.47, C.green);
    if (detail > 1) crescent(out, F, 0.06, (a + b) / 2, 2.62, detail);
  }
  if (detail < 2) return;
  const lines = (G, zs, mirrored) => {
    const p = (u, y) => [zs(u, u)[0], y];
    const path = [
      [SIDE0 - 0.24 - 1.26, 4.2],
      [SIDE0 - 0.24 - 1.26, 0.43],
      [SIDE0 - 0.24, 0.43],
      [SIDE0 - 0.24, 4.2],
      [SIDE1 + 0.2, 4.2],
      [SIDE1 + 0.2, 0.28],
      [ZP - 0.22, 0.28],
      [ZP - 0.22, 4.2],
    ].map(([u, y]) => p(u, y));
    band(out, G, 0.03, mirrored ? path.reverse() : path, detail);
    band(
      out,
      G,
      0.03,
      [zs(ZH + 0.05, ZP)[0], zs(ZH + 0.05, ZP)[1]].map((u) => [u, 4.53]),
      detail,
    );
    frame(out, G, ...zs(SIDE0, SIDE1), detail);
  };
  lines(sides[0][0], sides[0][1], false);
  lines(sides[1][0], sides[1][1], true);
  band(
    out,
    F,
    0.03,
    [
      [-5.05, 4.2],
      [-5.05, 0.3],
      [-3.78, 0.3],
      [-3.78, 4.16],
      [3.78, 4.16],
      [3.78, 0.3],
      [5.05, 0.3],
      [5.05, 4.2],
    ],
    detail,
  );
  band(
    out,
    F,
    0.03,
    [
      [-B, 4.53],
      [B, 4.53],
    ],
    detail,
  );
  frame(out, F, -GATE, GATE, detail);
  for (const [G, zs] of [[F, (a, b) => [a, b]], ...sides]) {
    const parts =
      G === F
        ? [
            [-B, -GATE],
            [GATE, B],
          ]
        : [zs(ZH, SIDE0), zs(SIDE1, ZP)];
    for (const [a, b] of parts) fbox(out, 'trim', G, a, b, -0.3, 0.1, -0.02, 0.04, C.skirt);
  }
  if (detail === 3) {
    const y = [0.24, 1.75];
    const S = facade([0, ZH], [1, 0]);
    for (const s of [-1, 1]) wallAt(out, 'wall', S, 0.03, ...span(s, 3.02, B - 0.62), ...y, C.dado);
  }
}
/** Sunk panel over an opening. */
function frame(out, F, a, b, detail) {
  if (detail < 3) return;
  const [y0, y1] = [GATE_Y, 4.02];
  sheet(
    out,
    'trim',
    F,
    0.04,
    [
      [a, y0],
      [a, y1],
      [b, y1],
      [b, y0],
      [b - 0.09, y0],
      [b - 0.09, y1 - 0.12],
      [a + 0.09, y1 - 0.12],
      [a + 0.09, y0],
    ],
    C.shade,
  );
}
/** White crescent and star. */
function crescent(out, F, d, u, y, detail) {
  const n = detail === 3 ? 18 : 8;
  const r = 0.27;
  const at = (cx, cy, q, t) => [u + cx + q * Math.cos(t), y + cy + q * Math.sin(t)];
  const a0 = 0.95;
  const outer = Array.from({ length: n + 1 }, (_, k) =>
    at(-0.1, 0, r, a0 + ((2 * Math.PI - 2 * a0 + 0.5) * k) / n),
  );
  const [p, q] = [outer[0], outer[n]];
  const [mx, my] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const inner = outer.slice(1, n).map(([x, v]) => {
    const w = 0.76;
    const [ex, ey] = [x - (u - 0.1), v - y];
    return [
      mx - (mx - (u - 0.1)) * w * 0 + (u - 0.1 - mx) * 0.42 + ex * 0.86,
      my + (y - my) * 0.42 + ey * 0.86,
    ];
  });
  sheet(out, 'opening', F, d, [...outer, ...inner.reverse()], C.white);
  const star = Array.from({ length: 10 }, (_, k) =>
    at(0.2, 0, k % 2 ? 0.045 : 0.105, 0.3 + (k * Math.PI) / 5),
  );
  sheet(out, 'opening', F, d, star, C.white);
}

function build(out, detail) {
  for (const s of [-1, 1]) wing(out, s, detail);
  hall(out, detail);
  porch(out, detail);
}
export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
