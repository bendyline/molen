import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { buildMarineFrieze } from './adobe-relief.mjs';
import { buildShelter } from './court-shelter.mjs';

const plaster = { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 };
export const surfaces = {
  adobe: { slot: 'wall', graph: 'earth_adobe', roughness: 0.96 },
  stucco: plaster,
  relief: plaster,
  ground: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
};

const color = {
  outer: [0.618, 0.511, 0.351],
  plaster: [0.722, 0.61, 0.44],
  clay: [0.683, 0.574, 0.411],
  cap: [0.732, 0.636, 0.471],
  bench: [0.716, 0.604, 0.436],
  pavement: [0.662, 0.592, 0.441],
  threshold: [0.698, 0.614, 0.455],
  gravel: [0.696, 0.624, 0.472],
};

const mix = (a, b, t) => a + (b - a) * t;
const colorize = (value, k) => value.map((v) => v * k);
const ripple = (i) => ((i * 53 + 21 + (i % 7) * 91) % 127) / 126;
const c = site.court;
const plan = [
  {
    a: [c.west, c.north],
    b: [c.east, c.north],
    opening: c.entryNorth - c.west,
    openingWidth: 2.42,
    rampWidth: 8.2,
  },
  {
    a: [c.east, c.north],
    b: [c.east, c.south],
    opening: c.entrySide - c.north,
    openingWidth: 2.12,
    rampWidth: 5.82,
  },
  {
    a: [c.east, c.south],
    b: [c.west, c.south],
    opening: c.east - c.entrySouth,
    openingWidth: 2.7,
    rampWidth: 8.7,
  },
  {
    a: [c.west, c.south],
    b: [c.west, c.north],
    opening: c.south - c.entrySide,
    openingWidth: 2.13,
    rampWidth: 5.7,
  },
];

function oriented(out) {
  const map = ([u, y, v]) => [
    u * site.frame.u[0] + v * site.frame.v[0],
    y,
    u * site.frame.u[1] + v * site.frame.v[1],
  ];
  return {
    addTriangle(slot, ref, points, normal, uv, color) {
      out.addTriangle(slot, ref, points.map(map), map(normal), uv, color);
    },
    addQuad(slot, ref, points, normal, uv, color) {
      out.addQuad(slot, ref, points.map(map), map(normal), uv, color);
    },
    addConvexPolygon(slot, ref, points, normal, uv, color) {
      out.addConvexPolygon(slot, ref, points.map(map), map(normal), uv, color);
    },
  };
}

function field(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const axis = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const normal = [-axis[1], 0, axis[0]];
  const at = (u, y, depth) => [
    a[0] + u * axis[0] + depth * normal[0],
    y,
    a[1] + u * axis[1] + depth * normal[2],
  ];
  return { length, axis, normal, at };
}

function paintFace(out, tag, normal, points, tint) {
  quad(out, tag, points, normal, tint);
}

const batter = (y) => 0.691 - (0.097 * Math.max(0, y)) / c.wallHeight;
function wallSkin(out, facade, ordinal, level, from, to) {
  const { at, normal } = facade;
  const width = to - from;
  const partitions = level === 0 ? 1 : Math.ceil(width / (level === 1 ? 9.7 : 5.8));
  const underside = -1.6;
  for (let i = 0; i < partitions; i++) {
    const a = mix(from, to, i / partitions),
      b = mix(from, to, (i + 1) / partitions);
    const h = (u) =>
      c.wallHeight +
      (level === 0
        ? 0
        : 0.073 * Math.sin((u + ordinal * 5.3) * 0.28) + 0.049 * Math.cos(u * 0.41 + ordinal));
    const h0 = h(a),
      h1 = h(b);
    const t = ripple(i + ordinal * 23);
    const p = (s, y, side) => at(s, y, side * batter(y));
    paintFace(
      out,
      'adobe',
      normal.map((n) => -n),
      [p(a, underside, -1), p(b, underside, -1), p(b, h1, -1), p(a, h0, -1)],
      colorize(color.outer, 0.92 + t * 0.126),
    );
    paintFace(
      out,
      'stucco',
      normal,
      [p(a, underside, 1), p(b, underside, 1), p(b, h1, 1), p(a, h0, 1)],
      colorize(color.plaster, 0.964 + t * 0.062),
    );
    paintFace(
      out,
      'adobe',
      [0, 1, 0],
      [p(a, h0, -1), p(b, h1, -1), p(b, h1, 1), p(a, h0, 1)],
      colorize(color.cap, 0.945 + t * 0.084),
    );
    for (const [z, ys, s] of [
      [a, h0, -1],
      [b, h1, 1],
    ]) {
      if ((s === -1 && i !== 0) || (s === 1 && i !== partitions - 1)) continue;
      const ax = facade.axis;
      paintFace(
        out,
        'stucco',
        [ax[0] * s, 0, ax[1] * s],
        [p(z, underside, -1), p(z, underside, 1), p(z, ys, 1), p(z, ys, -1)],
        color.clay,
      );
    }
    if (level === 3) {
      // Small restoration patches follow the adobe batter instead of adding brick seams.
      for (let j = 0; j < 4; j++) {
        const r = ripple(i * 57 + j * 21 + ordinal);
        const x = mix(a + 0.14, b - 0.15, (j + 0.34) / 4),
          y = 0.79 + r * 1.32;
        const d0 = batter(y) + 0.0025;
        const ps = [
          at(x - 0.19, y, -d0),
          at(x + 0.34, y + 0.02, -d0),
          at(x + 0.47, y + 0.16, -d0),
          at(x - 0.17, y + 0.19, -d0),
        ];
        paintFace(
          out,
          'adobe',
          normal.map((v) => -v),
          ps,
          colorize(color.outer, 0.91 + r * 0.089),
        );
      }
    }
  }
  buildMarineFrieze(
    out,
    {
      length: width,
      ordinal,
      normal,
      point: (s, y, d) => at(from + s, y, d + batter(y)),
    },
    level,
  );
}

function bench(out, f, l, r, level) {
  const { at, axis } = f;
  const depth = 2.72,
    near = 0.68,
    top = 0.54;
  if (r - l < 0.15) return;
  const edge = (x, z, y) => at(x, y, z);
  paintFace(
    out,
    'adobe',
    [0, 1, 0],
    [edge(l, near, top), edge(r, near, top), edge(r, depth, top), edge(l, depth, top)],
    color.bench,
  );
  paintFace(
    out,
    'stucco',
    f.normal,
    [edge(l, depth, -0.16), edge(r, depth, -0.16), edge(r, depth, top), edge(l, depth, top)],
    colorize(color.clay, 0.98),
  );
  for (const [x, sgn] of [
    [l, -1],
    [r, 1],
  ]) {
    paintFace(
      out,
      'adobe',
      [axis[0] * sgn, 0, axis[1] * sgn],
      [edge(x, near, -0.16), edge(x, depth, -0.16), edge(x, depth, top), edge(x, near, top)],
      color.bench,
    );
  }
  if (level < 2) return;
  const n = Math.ceil((r - l) / 7.7);
  for (let i = 0; i < n; i++) {
    const a = mix(l, r, i / n),
      b = mix(l, r, (i + 1) / n);
    paintFace(
      out,
      'stucco',
      [0, 1, 0],
      [
        edge(a, depth - 0.16, top + 0.012),
        edge(b, depth - 0.16, top + 0.012),
        edge(b, depth, top + 0.012),
        edge(a, depth, top + 0.012),
      ],
      colorize(color.cap, 0.93 + 0.13 * ripple(i)),
    );
  }
}

function entrance(out, f, control, level) {
  const { opening, openingWidth, rampWidth } = control;
  const half = rampWidth / 2;
  const near = openingWidth / 2;
  const p = (x, y, z) => f.at(opening + x, y, z);
  const toe = level === 0 ? 4.9 : 5.45,
    short = 2.62;
  const left = -half,
    right = half;
  const pts = [
    p(left, 0.539, short),
    p(right, 0.539, short),
    p(right * 0.91, 0.095, toe),
    p(left * 0.91, 0.095, toe),
  ];
  const n = normalFor(...pts);
  paintFace(out, 'adobe', n[1] > 0 ? n : n.map((x) => -x), pts, color.threshold);
  paintFace(
    out,
    'adobe',
    [0, 1, 0],
    [p(left, 0.54, 0.696), p(right, 0.54, 0.696), p(right, 0.54, short), p(left, 0.54, short)],
    color.threshold,
  );
  paintFace(
    out,
    'adobe',
    [0, 1, 0],
    [p(-near, 0.55, -0.75), p(near, 0.55, -0.75), p(near, 0.55, short), p(-near, 0.55, short)],
    color.threshold,
  );
  for (const s of [-1, 1]) {
    const x = s * half;
    const face = [
      p(x, -0.14, short),
      p(x * 0.91, -0.14, toe),
      p(x * 0.91, 0.095, toe),
      p(x, 0.539, short),
    ];
    const n = normalFor(...face);
    paintFace(out, 'stucco', n, face, color.clay);
  }
}

function floor(out, level) {
  const w = c.west - 0.535,
    e = c.east + 0.53,
    n = c.north - 0.54,
    s = c.south + 0.55;
  const cells = level === 0 ? 1 : level === 1 ? 4 : level === 2 ? 9 : 13;
  box(out, 'adobe', [w, -1.53, n], [e, 0.062, s], color.pavement);
  for (let x = 0; x < cells; x++) {
    for (let z = 0; z < cells; z++) {
      const a = mix(w, e, x / cells),
        b = mix(w, e, (x + 1) / cells);
      const u = mix(n, s, z / cells),
        v = mix(n, s, (z + 1) / cells);
      const tint = colorize(color.pavement, 0.981 + 0.038 * ripple(x * 93 + 83 * z));
      paintFace(
        out,
        'ground',
        [0, 1, 0],
        [
          [a, 0.073, u],
          [b, 0.073, u],
          [b, 0.073, v],
          [a, 0.073, v],
        ],
        tint,
      );
    }
  }
  const platform = [-12.5, 13.8, 3.84, 16.43];
  const [x0, x1, z0, z1] = platform;
  box(out, 'stucco', [x0, 0.061, z0], [x1, 0.315, z1], color.clay);
  paintFace(
    out,
    'ground',
    [0, 1, 0],
    [
      [x0 + 0.042, 0.329, z0 + 0.041],
      [x1 - 0.042, 0.329, z0 + 0.041],
      [x1 - 0.042, 0.329, z1 - 0.038],
      [x0 + 0.042, 0.329, z1 - 0.038],
    ],
    color.gravel,
  );
}

function build(out, level) {
  const geo = oriented(out);
  floor(geo, level);
  for (const [i, control] of plan.entries()) {
    const f = field(control.a, control.b);
    const left = control.opening - control.openingWidth / 2,
      right = control.opening + control.openingWidth / 2;
    wallSkin(geo, f, i, level, -0.58, left);
    wallSkin(geo, f, i, level, right, f.length + 0.58);
    bench(geo, f, 0, control.opening - control.rampWidth / 2, level);
    bench(geo, f, control.opening + control.rampWidth / 2, f.length, level);
    entrance(geo, f, control, level);
  }
  buildShelter(geo, site, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
