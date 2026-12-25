import {
  loft,
  normalize,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const REF = 'palette:#ffffff';
const flat = (p) => [p[0], p[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The unit normal of a polygon (Newell), turned to look the way of `toward`. */
function normalToward(points, toward) {
  const n = [0, 0, 0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]);
    n[1] += (p[2] - q[2]) * (p[0] + q[0]);
    n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  });
  const unit = normalize(n);
  return dot(unit, toward) < 0 ? unit.map((v) => -v) : unit;
}

/** One convex face that looks the way of `toward`. */
function face(out, slot, points, toward, color) {
  const normal = normalToward(points, toward);
  if (points.length === 4) quad(out, slot, points, normal, color);
  else out.addConvexPolygon(slot, REF, points, normal, flat, color);
}

/** A level or sloping flat over any outline [x, z], concave ones and holes included. */
function cap(out, slot, outline, height, up, color, holes = []) {
  const at = typeof height === 'function' ? height : () => height;
  const corners = [...outline, ...holes.flat()];
  let start = outline.length;
  const starts = holes.map((hole) => {
    start += hole.length;
    return start - hole.length;
  });
  const indices = earcut(corners.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    const three = [0, 1, 2].map((k) => {
      const [x, z] = corners[indices[i + k]];
      return [x, at([x, z]), z];
    });
    out.addTriangle(slot, REF, three, normalToward(three, [0, up, 0]), three.map(flat), color);
  }
}

/** Upright walls round an outline [x, z] between two heights, looking out (or in). */
function walls(out, slot, outline, low, high, color, inward = false) {
  const at = (h, p) => (typeof h === 'function' ? h(p) : h);
  const twice = outline.reduce((sum, p, i) => {
    const q = outline[(i + 1) % outline.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const side = (twice > 0 ? 1 : -1) * (inward ? -1 : 1);
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    const toward = [(q[1] - p[1]) * side, 0, (p[0] - q[0]) * side];
    face(
      out,
      slot,
      [
        [p[0], at(low, p), p[1]],
        [q[0], at(low, q), q[1]],
        [q[0], at(high, q), q[1]],
        [p[0], at(high, p), p[1]],
      ],
      toward,
      color,
    );
  });
}

/** A straight bar of rectangular section between two points. */
function bar(out, slot, a, b, width, depth, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const side = Math.abs(axis[1]) > 0.98 ? [1, 0, 0] : normalize([axis[2], 0, -axis[0]]);
  const up = [
    axis[1] * side[2] - axis[2] * side[1],
    axis[2] * side[0] - axis[0] * side[2],
    axis[0] * side[1] - axis[1] * side[0],
  ];
  const corner = (p, u, v) =>
    p.map((c, i) => c + (side[i] * u * width) / 2 + (up[i] * v * depth) / 2);
  const ring = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  ring.forEach(([u, v], i) => {
    const [s, t] = ring[(i + 1) % 4];
    const toward = side.map((c, k) => c * (u + s) + up[k] * (v + t));
    face(
      out,
      slot,
      [corner(a, u, v), corner(a, s, t), corner(b, s, t), corner(b, u, v)],
      toward,
      color,
    );
  });
  for (const [p, sign] of [
    [a, -1],
    [b, 1],
  ])
    face(
      out,
      slot,
      ring.map(([u, v]) => corner(p, u, v)),
      axis.map((c) => c * sign),
      color,
    );
}

/** Shared surfaces of the memorial. */
export const surfaces = {
  masonry: { slot: 'wall', graph: 'brick', roughness: 0.92, metallic: 0 },
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9, metallic: 0 },
  dome: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  sheet: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.62, metallic: 0.15 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.1 },
  slats: { slot: 'trim', graph: 'wood_plain', roughness: 0.88, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  pane: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'skylight glass',
    roughness: 0.25,
    metallic: 0.1,
  },
};

const BRICK = rgb('d58560');
const SHADE = rgb('bd7052');
const EDGE = rgb('46332c');
const PAVING = rgb('cdb79c');
const STONE = rgb('9a9288');
const SHEET = rgb('ccd2d6');
const DARK = rgb('3a3f42');
const DOOR = rgb('2f2b29');
const YELLOW = rgb('e2aa24');
const STRAW = rgb('c69a50');
const RED = rgb('a8382a');
const GREEN = rgb('4e7443');
const DOME = rgb('b9ab99');
const GLASS = rgb('8fa3ab');

/** Lowest point of the foundations, under the lowest ground along the rim. */
const DEEP = -3.6;
const TOP = 8.2;
const SOFFIT = 5.75;

/** The outline of the mausoleum, metres east and south of the anchor: the mapped corners, eased. */
const MAPPED = [
  [-15.8, 2.03],
  [-13.99, 4.92],
  [-11.28, 7.22],
  [-8.2, 9.02],
  [-4.87, 10.31],
  [-1.36, 10.88],
  [2.2, 10.71],
  [5.64, 9.84],
  [8.82, 8.24],
  [11.54, 5.97],
  [13.59, 3.07],
  [15.16, -0.14],
  [16.25, -3.51],
  [15.87, -6.68],
  [13.29, -8.71],
  [9.91, -9.84],
  [6.4, -10.52],
  [2.84, -10.62],
  [-0.71, -10.15],
  [-4.21, -9.37],
  [-7.52, -8.08],
  [-10.52, -6.15],
  [-13.21, -3.79],
  [-15.41, -1.07],
];

/** The outline drawn as one round curve through its mapped corners, with running length. */
const CURVE = (() => {
  const n = MAPPED.length;
  const points = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => MAPPED[(i + k + n) % n]);
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      points.push(
        [0, 1].map(
          (v) =>
            0.5 *
            (2 * b[v] +
              (c[v] - a[v]) * t +
              (2 * a[v] - 5 * b[v] + 4 * c[v] - d[v]) * t * t +
              (3 * b[v] - a[v] - 3 * c[v] + d[v]) * t * t * t),
        ),
      );
    }
  }
  const runs = [0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    runs.push(runs[i] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  });
  return { points, runs, length: runs.at(-1) };
})();

/** The point at a running length, moved inward by `depth`. */
function along(run, depth = 0) {
  const s = ((run % CURVE.length) + CURVE.length) % CURVE.length;
  let i = 0;
  while (i < CURVE.points.length - 1 && CURVE.runs[i + 1] <= s) i++;
  const count = CURVE.points.length;
  const p = CURVE.points[i];
  const q = CURVE.points[(i + 1) % count];
  const t = (s - CURVE.runs[i]) / (CURVE.runs[i + 1] - CURVE.runs[i]);
  const before = CURVE.points[(i - 1 + count) % count];
  const after = CURVE.points[(i + 2) % count];
  const mix = (k) => (q[k] - before[k]) * (1 - t) + (after[k] - p[k]) * t;
  const tangent = [mix(0), mix(1)];
  const size = Math.hypot(...tangent);
  return [
    p[0] + (q[0] - p[0]) * t + (tangent[1] / size) * depth,
    p[1] + (q[1] - p[1]) * t - (tangent[0] / size) * depth,
  ];
}

/** Bays between piers as running lengths: six on the south, seven measured ones on the north. */
const BAYS = [
  [3.6, 7.4],
  [8, 11.8],
  [12.4, 16.2],
  [16.8, 20.6],
  [21.2, 25],
  [25.6, 29.4],
  [48.6, 52.7],
  [53.3, 57.02],
  [57.56, 61.66],
  [62.22, 65.46],
  [66.13, 69.34],
  [69.89, 73.82],
  [74.36, 77.7],
];
const GATE = 9;

const lift = ([x, z], y) => [x, y, z];
const split = (from, to, step) => {
  const n = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
};

/** An upright strip that follows the outline between two running lengths. */
function strip(out, slot, from, to, step, low, high, color, depthLow = 0, depthHigh = depthLow) {
  const stops = split(from, to, step);
  for (let i = 1; i < stops.length; i++) {
    const [s, t] = [stops[i - 1], stops[i]];
    const p = along(s);
    const inner = along(s, 1);
    face(
      out,
      slot,
      [
        lift(along(s, depthLow), low),
        lift(along(t, depthLow), low),
        lift(along(t, depthHigh), high),
        lift(along(s, depthHigh), high),
      ],
      [p[0] - inner[0], 0, p[1] - inner[1]],
      color,
    );
  }
}

/** One deep bay: soffit, two jambs, floor and a back wall that leans out to its foot. */
function bay(out, [from, to], step, gate) {
  const back = [1.25, 1.85];
  strip(out, 'masonry', from, to, step, 0, SOFFIT, SHADE, back[0], back[1]);
  const stops = split(from, to, step);
  for (let i = 1; i < stops.length; i++) {
    const [s, t] = [stops[i - 1], stops[i]];
    face(
      out,
      'render',
      [along(s), along(t), along(t, back[1]), along(s, back[1])].map((p) => lift(p, SOFFIT)),
      [0, -1, 0],
      SHADE,
    );
    face(
      out,
      'paving',
      [along(s), along(t), along(t, back[0]), along(s, back[0])].map((p) => lift(p, 0)),
      [0, 1, 0],
      PAVING,
    );
  }
  for (const [s, sign] of [
    [from, 1],
    [to, -1],
  ]) {
    const a = along(s);
    const b = along(s + sign * 0.2);
    face(
      out,
      'masonry',
      [lift(a, 0), lift(along(s, back[0]), 0), lift(along(s, back[1]), SOFFIT), lift(a, SOFFIT)],
      [b[0] - a[0], 0, b[1] - a[1]],
      BRICK,
    );
  }
  if (gate) {
    const depth = (y) => back[0] + ((back[1] - back[0]) * y) / SOFFIT - 0.06;
    strip(out, 'steel', from + 0.25, from + 2.15, 1, 0.02, 3.1, DOOR, depth(0.02), depth(3.1));
    for (const s of [from + 0.25, from + 1.2, from + 2.15]) {
      const foot = along(s, depth(0) - 0.05);
      const head = along(s, depth(3.1) - 0.05);
      bar(out, 'steel', lift(foot, 0), lift(head, 3.16), 0.09, 0.09, DARK);
    }
  }
}

/** The drum with its bays, parapet and low dome. */
function drum(out, { step, rings, domeSteps, bays = true, lights = true }) {
  const loop = split(0, CURVE.length, step).slice(0, -1);
  strip(out, 'masonry', 0, CURVE.length, step, DEEP, 0, STONE);
  if (bays) {
    BAYS.forEach((b, i) => bay(out, b, step, i === GATE && lights));
    BAYS.forEach((b, i) => {
      const next = i + 1 < BAYS.length ? BAYS[i + 1][0] : BAYS[0][0] + CURVE.length;
      strip(out, 'masonry', b[1], next, step, 0, SOFFIT, BRICK);
      strip(out, 'masonry', b[0], b[1], step, SOFFIT, TOP - 0.02, BRICK);
      strip(out, 'masonry', b[1], next, step, SOFFIT, TOP - 0.02, BRICK);
    });
  } else {
    strip(out, 'masonry', 0, CURVE.length, step, 0, TOP - 0.02, BRICK);
    for (const [from, to] of BAYS) strip(out, 'masonry', from, to, 3, 0.3, SOFFIT, SHADE, -0.05);
  }
  strip(out, 'steel', 0, CURVE.length, step, TOP - 0.14, TOP, EDGE, -0.04);
  loop.forEach((s, i) => {
    const t = i + 1 < loop.length ? loop[i + 1] : CURVE.length;
    const at = (run, depth, y) => lift(along(run, depth), y);
    face(
      out,
      'steel',
      [at(s, -0.04, TOP), at(t, -0.04, TOP), at(t, 0.45, TOP), at(s, 0.45, TOP)],
      [0, 1, 0],
      EDGE,
    );
    const p = along(s);
    const inner = along(s, 1);
    face(
      out,
      'masonry',
      [at(s, 0.45, TOP), at(t, 0.45, TOP), at(t, 0.45, TOP - 0.65), at(s, 0.45, TOP - 0.65)],
      [inner[0] - p[0], 0, inner[1] - p[1]],
      SHADE,
    );
  });
  const centre = [0.6, -0.2];
  const rim = split(0, CURVE.length, domeSteps)
    .slice(0, -1)
    .map((s) => along(s, 0.44));
  const ring = (k) => {
    const r = Math.cos((k / rings) * (Math.PI / 2));
    const y = TOP - 0.65 + 1.6 * Math.sin((k / rings) * (Math.PI / 2));
    return rim.map((p) => [
      centre[0] + (p[0] - centre[0]) * r,
      y,
      centre[1] + (p[1] - centre[1]) * r,
    ]);
  };
  for (let k = 0; k < rings; k++) {
    const [a, b] = [ring(k), ring(k + 1)];
    a.forEach((p, i) => {
      const j = (i + 1) % a.length;
      if (k + 1 < rings)
        face(out, 'dome', [p, a[j], b[j], b[i]], [p[0] - centre[0], 6, p[2] - centre[1]], DOME);
      else face(out, 'dome', [p, a[j], b[0]], [0, 1, 0], DOME);
    });
  }
  if (lights)
    for (let i = 0; i < 13; i++) {
      const angle = (i / 13) * 2 * Math.PI;
      const [x, z] = [centre[0] + 9.2 * Math.cos(angle), centre[1] + 5.8 * Math.sin(angle)];
      const y = TOP + 0.55;
      const around = Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * 2 * Math.PI;
        return [x + 0.55 * Math.cos(a), z + 0.55 * Math.sin(a)];
      });
      walls(out, 'steel', around, y - 0.75, y + 0.2, DARK);
      cap(out, 'pane', around, y + 0.2, 1, GLASS);
    }
}

/** The paved terrace on the entrance side; its edge stands free of the lawn. */
const TERRACE = [
  [-16.6, 1.2],
  [-19, -3],
  [-19.6, -7],
  [-19, -10.1],
  [-16.1, -11.7],
  [-13.2, -13],
  [-10.5, -14.7],
  [-8.2, -15.5],
  [-4.1, -16.3],
  [-0.1, -16.1],
  [3.7, -14.9],
  [8, -13.6],
  [12, -11.6],
  [15.4, -9],
];
function terrace(out) {
  const outer = TERRACE;
  for (let i = 1; i < outer.length; i++) {
    const [p, q] = [outer[i - 1], outer[i]];
    face(
      out,
      'masonry',
      [lift(p, DEEP), lift(q, DEEP), lift(q, -0.02), lift(p, -0.02)],
      [q[1] - p[1], 0, p[0] - q[0]].map((v) => -v),
      STONE,
    );
  }
  // the inner edge runs inside the drum, so the paving meets the wall without a gap
  const inner = split(46.4, CURVE.length - 0.9, 3).map((s) => along(s, 0.02));
  cap(out, 'paving', [...outer, ...inner], -0.02, 1, PAVING);
}

/** The fan of corrugated sheet over the gate, on two leaning posts. */
function canopy(out, fine) {
  const high = [
    [-8.3, 5.11, -7.8],
    [-6.1, 5.05, -8.85],
    [-3.8, 4.97, -9.62],
    [-1.4, 4.9, -10.13],
    [0.95, 4.82, -10.55],
  ];
  const low = [
    [-10.2, 2.35, -13.4],
    [-5.6, 2.2, -14.4],
    [-0.7, 2.12, -14.8],
    [4.4, 2.1, -15],
    [9.6, 2.15, -15.4],
  ];
  const under = (p) => [p[0], p[1] - 0.16, p[2]];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const tones = [STRAW, STRAW, YELLOW, STRAW, RED, STRAW, GREEN, STRAW];
  for (let i = 1; i < high.length; i++) {
    const [a, b, c, d] = [high[i - 1], high[i], low[i], low[i - 1]];
    face(out, 'sheet', [a, b, c], [0, 1, 0], SHEET);
    face(out, 'sheet', [a, c, d], [0, 1, 0], SHEET);
    const n = fine ? 8 : 1;
    for (let k = 0; k < n; k++) {
      const [p, q] = [mix(a, b, k / n), mix(a, b, (k + 1) / n)];
      const [r, s] = [mix(d, c, (k + 1) / n), mix(d, c, k / n)];
      const color = fine ? tones[(i * 3 + k * 5) % 8] : STRAW;
      face(out, 'slats', [p, q, r].map(under), [0, -1, 0], color);
      face(out, 'slats', [p, r, s].map(under), [0, -1, 0], color);
    }
    face(out, 'steel', [d, c, under(c), under(d)], [0, 0, -1], SHEET);
    face(out, 'steel', [a, b, under(b), under(a)], [0, 0, 1], DARK);
  }
  face(out, 'steel', [high[0], low[0], under(low[0]), under(high[0])], [-1, 0, 0], SHEET);
  face(out, 'steel', [high[4], low[4], under(low[4]), under(high[4])], [1, 0, 0], SHEET);
  const posts = [
    [
      [-9.07, -0.4, -11.84],
      [-9.7, 2.3, -12.9],
    ],
    [
      [-4.28, -0.4, -14.4],
      [-2.4, 2.1, -14.3],
    ],
  ];
  for (const [foot, head] of posts) bar(out, 'steel', foot, head, 0.2, 0.2, DARK);
  bar(out, 'steel', [-9.9, 2.16, -12.9], [-2.4, 1.98, -14.3], 0.14, 0.2, DARK);
  bar(out, 'steel', [-2.4, 1.98, -14.3], [8.8, 1.96, -14.9], 0.14, 0.2, DARK);
}

/** The mapped outline of the entrance pavilion on the street side. */
const PAVILION = [
  [-41.9, 9.2],
  [-39.4, 4.9],
  [-36.7, 1.6],
  [-34.4, 0.4],
  [-28.9, 3.7],
  [-28, 5.6],
  [-32.6, 11.4],
  [-32.4, 15.5],
  [-29.6, 20.3],
  [-29.2, 24.1],
  [-29.6, 40.8],
  [-37.2, 40.4],
  [-38.8, 37.9],
  [-38.5, 21.5],
  [-41.7, 18.1],
  [-42.6, 13.8],
];
/** The street side lies a little lower than the terrace of the drum. */
const YARD = -0.8;

/** The outline moved inward by the same distance on all sides. */
function inset(outline, distance) {
  const n = outline.length;
  const twice = outline.reduce(
    (sum, p, i) => sum + p[0] * outline[(i + 1) % n][1] - outline[(i + 1) % n][0] * p[1],
    0,
  );
  const sign = twice > 0 ? 1 : -1;
  return outline.map((p, i) => {
    const a = outline[(i - 1 + n) % n];
    const b = outline[(i + 1) % n];
    const unit = (u, v) => {
      const size = Math.hypot(v[0] - u[0], v[1] - u[1]);
      return [(-(v[1] - u[1]) / size) * sign, ((v[0] - u[0]) / size) * sign];
    };
    const [m, k] = [unit(a, p), unit(p, b)];
    const scale = distance / Math.max(0.55, 1 + m[0] * k[0] + m[1] * k[1]);
    return [p[0] + (m[0] + k[0]) * scale, p[1] + (m[1] + k[1]) * scale];
  });
}

/** An upright block from its middle and its size. */
const block = (out, slot, middle, size, color) =>
  box(
    out,
    slot,
    middle.map((v, i) => v - size[i] / 2),
    middle.map((v, i) => v + size[i] / 2),
    color,
  );

/** The winding pavilion: brick rooms under a roof whose edge turns up over the walls. */
function pavilion(out, level) {
  const high = YARD + 4.2;
  const low = YARD + 3.25;
  const fold = inset(PAVILION, 2.4);
  const n = PAVILION.length;
  const tones = [STRAW, STRAW, YELLOW, STRAW, RED, STRAW, GREEN, STRAW];
  let count = 0;
  PAVILION.forEach((p, i) => {
    const j = (i + 1) % n;
    const [q, r, s] = [PAVILION[j], fold[j], fold[i]];
    face(out, 'sheet', [lift(p, high), lift(q, high), lift(r, low)], [0, 1, 0], SHEET);
    face(out, 'sheet', [lift(p, high), lift(r, low), lift(s, low)], [0, 1, 0], SHEET);
    const outward = [p[0] + q[0] - s[0] - r[0], 0, p[1] + q[1] - s[1] - r[1]];
    face(
      out,
      'steel',
      [lift(p, high), lift(q, high), lift(q, high - 0.2), lift(p, high - 0.2)],
      outward,
      DARK,
    );
    const parts =
      level === 0 ? Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.6)) : 1;
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let k = 0; k < parts; k++) {
      const [a, b] = [mix(p, q, k / parts), mix(p, q, (k + 1) / parts)];
      const [c, d] = [mix(s, r, (k + 1) / parts), mix(s, r, k / parts)];
      const color = level === 0 ? tones[(count++ * 5) % 8] : STRAW;
      face(
        out,
        'slats',
        [lift(a, high - 0.2), lift(b, high - 0.2), lift(c, low - 0.16)],
        [0, -1, 0],
        color,
      );
      face(
        out,
        'slats',
        [lift(a, high - 0.2), lift(c, low - 0.16), lift(d, low - 0.16)],
        [0, -1, 0],
        color,
      );
    }
  });
  cap(out, 'sheet', fold, low, 1, SHEET);
  cap(out, 'slats', fold, low - 0.16, -1, STRAW);
  // the rooms begin south of the gateway
  const rooms = [
    [-40.6, 12.6],
    [-33.9, 12.6],
    [-33.9, 15.9],
    [-31.3, 20.8],
    [-30.9, 24.2],
    [-31.2, 39.1],
    [-36.4, 38.8],
    [-37.1, 37.4],
    [-36.8, 22.2],
    [-40.2, 18.7],
    [-40.9, 13.8],
  ];
  walls(out, 'masonry', rooms, DEEP - 0.6, low - 0.1, BRICK);
  if (level === 2) return;
  const front = rooms.slice(7).reverse();
  const doors = (p, q, from, to) => {
    const size = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const dir = [(q[0] - p[0]) / size, (q[1] - p[1]) / size];
    const side = [dir[1], -dir[0]];
    const westward = side[0] < 0 ? side : side.map((v) => -v);
    const at = (t, off) => [
      p[0] + dir[0] * t + westward[0] * off,
      p[1] + dir[1] * t + westward[1] * off,
    ];
    const panel = (a, b, y0, y1, off, color) =>
      face(
        out,
        'steel',
        [lift(at(a, off), y0), lift(at(b, off), y0), lift(at(b, off), y1), lift(at(a, off), y1)],
        [westward[0], 0, westward[1]],
        color,
      );
    const y = YARD;
    panel(from, to, y + 1.05, y + 2.05, 0.05, YELLOW);
    panel(from, to, y + 2.2, y + 2.95, 0.05, YELLOW);
    panel(from, to, y + 2.05, y + 2.2, 0.03, DARK);
    if (level) return;
    panel(from + (to - from) * 0.38, from + (to - from) * 0.62, y + 1.08, y + 2.02, 0.07, DOOR);
    panel(to - 0.95, to, y + 0.05, y + 2.05, 0.07, YELLOW);
    for (let k = 1; k < 5; k++)
      panel(from + 0.08, to - 0.08, y + 2.2 + k * 0.15, y + 2.24 + k * 0.15, 0.08, rgb('a87a18'));
  };
  doors(front[0], front[1], 0.9, 4.2);
  doors(front[1], front[2], 0.5, 4.2);
  for (const from of [1.2, 6.2, 11.2]) doors(front[2], front[3], from, from + 3.6);
  // the gateway: brick lattice, a pier, and one yellow leaf of the gate standing shut
  const base = DEEP - 0.6;
  block(out, 'masonry', [-40.4, (base + low - 0.1) / 2, 12.3], [0.5, low - 0.1 - base, 0.6], BRICK);
  block(out, 'masonry', [-40, (base + low - 0.1) / 2, 8.5], [0.4, low - 0.1 - base, 0.8], BRICK);
  block(out, 'masonry', [-36.6, (base + low - 0.1) / 2, 4.4], [0.4, low - 0.1 - base, 0.5], BRICK);
  block(out, 'masonry', [-31.6, (base + low - 0.1) / 2, 6.2], [0.4, low - 0.1 - base, 0.4], BRICK);
  block(out, 'paving', [-36.4, (base + YARD) / 2, 8.6], [7.2, YARD - base, 7.4], PAVING);
  for (let k = 0; k < 4; k++)
    box(
      out,
      'paving',
      [-42.2 - k * 0.4, base, 8.9],
      [-41 - k * 0.4, YARD - 0.02 - k * 0.3, 12.2],
      PAVING,
    );
  const leaf = (from, to) => {
    const y = YARD;
    for (const h of [0.15, 2.5])
      bar(out, 'steel', lift(from, y + h), lift(to, y + h), 0.09, 0.12, YELLOW);
    for (let k = 0; k <= 8; k++) {
      const p = [from[0] + ((to[0] - from[0]) * k) / 8, from[1] + ((to[1] - from[1]) * k) / 8];
      bar(out, 'steel', lift(p, y + 0.15), lift(p, y + 2.5), k % 8 ? 0.04 : 0.1, 0.06, YELLOW);
    }
  };
  if (level) return;
  leaf([-40.1, 9.1], [-40.3, 10.5]);
  const [a, b] = [
    [-39.8, 7.9],
    [-36.9, 4.6],
  ];
  for (let row = 0; row < 11; row++) {
    const y = YARD + 0.1 + row * 0.27;
    bar(out, 'masonry', lift(a, y), lift(b, y), 0.1, 0.09, BRICK);
  }
  for (let k = 0; k <= 14; k++) {
    const p = [a[0] + ((b[0] - a[0]) * k) / 14, a[1] + ((b[1] - a[1]) * k) / 14];
    bar(out, 'masonry', lift(p, YARD), lift(p, YARD + 2.95), 0.09, 0.08, SHADE);
  }
}

/** The wall with the yellow name board, on the line of the mapped fence beside the drive. */
function nameWall(out) {
  const line = [
    [-48.6, -16.6],
    [-46.8, -7.9],
    [-42.4, -6.1],
  ];
  const [low, high] = [DEEP - 0.6, YARD + 2.6];
  for (let i = 1; i < line.length; i++)
    bar(
      out,
      'masonry',
      lift(line[i - 1], (low + high) / 2 + i * 0.01),
      lift(line[i], (low + high) / 2 + i * 0.01),
      0.4,
      high - low,
      BRICK,
    );
  const at = (t) => [0, 1].map((k) => line[0][k] + (line[1][k] - line[0][k]) * t);
  bar(out, 'steel', lift(at(0.12), high + 0.3), lift(at(0.9), high + 0.3), 0.3, 0.56, YELLOW);
}

/** Full detail for walking round the memorial. */
export function buildMaster(out) {
  drum(out, { step: 1.1, rings: 5, domeSteps: 2.4 });
  terrace(out);
  canopy(out, true);
  pavilion(out, 0);
  nameWall(out);
}

/** The same bodies with fewer steps and without small parts. */
export function buildDistrict(out) {
  drum(out, { step: 2.2, rings: 3, domeSteps: 4, lights: false });
  terrace(out);
  canopy(out, false);
  pavilion(out, 1);
  nameWall(out);
}

/** The outline seen from afar. */
export function buildSkyline(out) {
  drum(out, { step: 4.2, rings: 2, domeSteps: 6, bays: false, lights: false });
  canopy(out, false);
  pavilion(out, 2);
}
