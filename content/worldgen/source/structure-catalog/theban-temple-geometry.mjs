import {
  facade,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { loft } from './surveyed-church-geometry.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  broken: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.99 },
  earth: { slot: 'wall', graph: 'earth_rammed', roughness: 0.98 },
  pavers: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
};

const sandstone = rgb('c0a37b');
const dressed = rgb('caaf86');
const recess = rgb('8d7456');
const broken = rgb('a99275');
const adobes = rgb('b29c7e');
const cuts = rgb('a18b6c');
const etched = rgb('b59a74');
const ashlar = rgb('b9a389');
const lerp = (a, b, t) => a + (b - a) * t;
const liftFrame = (frame, floor) => ({
  ...frame,
  P: (u, y, v) => frame.P(u, y + floor, v),
});

function groundLoft(out, F, slot, ring, levels, color, cap = false) {
  loft(
    out,
    slot,
    ring,
    levels.map(([y, scale]) => [y + F.floor, scale]),
    color,
    cap,
  );
}

const reliefOutlines = [
  [
    [0.49, 0.89],
    [0.44, 0.95],
    [0.39, 0.9],
    [0.38, 0.79],
    [0.48, 0.76],
    [0.55, 0.81],
    [0.49, 0.89],
  ],
  [
    [0.47, 0.76],
    [0.57, 0.68],
    [0.58, 0.52],
    [0.48, 0.39],
    [0.33, 0.41],
    [0.29, 0.55],
    [0.35, 0.73],
    [0.47, 0.76],
  ],
  [
    [0.32, 0.7],
    [0.17, 0.64],
    [0.09, 0.67],
    [0.04, 0.79],
  ],
  [
    [0.51, 0.71],
    [0.67, 0.66],
    [0.85, 0.74],
    [0.91, 0.85],
  ],
  [
    [0.3, 0.56],
    [0.17, 0.55],
    [0.07, 0.67],
  ],
  [
    [0.46, 0.42],
    [0.55, 0.3],
    [0.68, 0.23],
    [0.7, 0.07],
    [0.83, 0.07],
  ],
  [
    [0.34, 0.41],
    [0.32, 0.25],
    [0.21, 0.15],
    [0.15, 0.08],
    [0.03, 0.08],
  ],
  [
    [0.35, 0.91],
    [0.39, 0.98],
    [0.51, 0.99],
    [0.53, 0.87],
  ],
];

function relief(out, draw, span, height, level) {
  const [left, right] = span;
  const width = right - left;
  const point = (u, y) => draw(lerp(left, right, u), y * height);
  function stroke(a, b, t) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const d = Math.hypot(dx, dy);
    const nx = (-dy * t) / d / width,
      ny = (dx * t) / d / height;
    quad4(
      out,
      'dressed',
      point(a[0] - nx, a[1] - ny),
      point(b[0] - nx, b[1] - ny),
      point(b[0] + nx, b[1] + ny),
      point(a[0] + nx, a[1] + ny),
      etched,
    );
  }
  for (const path of reliefOutlines)
    for (let i = 1; i < path.length; i++) stroke(path[i - 1], path[i], 0.018);
  if (level !== 3) return;
  for (const y of [0.052, 0.35, 0.63, 0.94]) {
    const leftEdge = y === 0.052 ? 0.035 : 0.72;
    stroke([leftEdge, y], [0.965, y], 0.018);
    for (let i = 0; i < 8; i++) {
      const u = 0.75 + i * 0.025;
      stroke([u, y + 0.02], [u - 0.006, y + 0.062], 0.013);
      stroke([u - 0.006, y + 0.062], [u + 0.009, y + 0.057], 0.013);
    }
  }
}

function pylonTower(out, F, gate, side, level) {
  const range = gate[side];
  const profile = gate[`${side}Profile`];
  const [u0, u1] = gate.u;
  const stations =
    level === 0
      ? profile.filter((_, i) => i === 0 || i === profile.length - 1 || i % 2 === 0)
      : profile;
  const mast = gate.mast && level > 0;
  const channels = mast
    ? side === 'left'
      ? [
          [0.65, 0.708],
          [0.87, 0.926],
        ]
      : [
          [0.087, 0.143],
          [0.304, 0.36],
        ]
    : [];
  const openings = channels.map(([left, right]) => ({
    left,
    right,
    sill: 0.19,
    head: 12.18,
    depth: 0.48,
  }));
  if (mast && side === 'left' && level > 1) {
    openings.push(
      { left: 0.644, right: 0.686, sill: 16.64, head: 17.97, depth: 1.21 },
      { left: 0.853, right: 0.899, sill: 16.72, head: 18.03, depth: 1.24 },
    );
  }
  const split = [
    ...new Set([
      ...stations.map(([t]) => t),
      ...openings.flatMap(({ left, right }) => [left, right]),
    ]),
  ].sort((a, b) => a - b);
  const min = -0.62 - F.gateExtension;
  const at = (t) => {
    const i = profile.findIndex(([u]) => u >= t);
    if (i < 1) return profile[0][1];
    const [a, y] = profile[i - 1],
      [b, h] = profile[i];
    return lerp(y, h, (t - a) / (b - a));
  };
  const lift = (t, y) => lerp(range[0], range[1], 0.5 + (t - 0.5) * (1 - y * 0.0041));
  const ff = (t, y, d = 0) => F.P(u0 + y * 0.068 + d, y, lift(t, y));
  const back = (t, y) => F.P(u1 - y * 0.063, y, lift(t, y));
  const patch = (a, b, low, hiA, hiB, depth, slot, color) => {
    quad4(
      out,
      slot,
      ff(a, low, depth),
      ff(b, low, depth),
      ff(b, hiB, depth),
      ff(a, hiA, depth),
      color,
    );
  };
  for (let i = 1; i < split.length; i++) {
    const a = split[i - 1],
      b = split[i];
    const y = at(a),
      h = at(b);
    let below = min;
    for (const { left, right, sill, head, depth } of openings) {
      if (a < left || b > right) continue;
      patch(a, b, below, sill, sill, 0, 'stone', sandstone);
      patch(a, b, sill, head, head, depth, 'dressed', recess);
      if (a === left)
        quad4(
          out,
          'dressed',
          ff(a, sill),
          ff(a, sill, depth),
          ff(a, head, depth),
          ff(a, head),
          cuts,
        );
      if (b === right)
        quad4(
          out,
          'dressed',
          ff(b, sill, depth),
          ff(b, sill),
          ff(b, head),
          ff(b, head, depth),
          cuts,
        );
      quad4(out, 'dressed', ff(b, head), ff(a, head), ff(a, head, depth), ff(b, head, depth), cuts);
      quad4(
        out,
        'dressed',
        ff(a, sill),
        ff(b, sill),
        ff(b, sill, depth),
        ff(a, sill, depth),
        dressed,
      );
      below = head;
    }
    patch(a, b, below, y, h, 0, 'stone', sandstone);
    quad4(out, 'stone', back(b, min), back(a, min), back(a, y), back(b, h), sandstone);
    quad4(out, 'broken', ff(b, h), back(b, h), back(a, y), ff(a, y), broken);
  }
  quad4(out, 'stone', back(0, min), ff(0, min), ff(0, at(0)), back(0, at(0)), sandstone);
  quad4(out, 'stone', ff(1, min), back(1, min), back(1, at(1)), ff(1, at(1)), sandstone);
  if (gate.mast && level > 1) {
    const seen = side === 'left' ? [0.025, 0.6] : [0.41, 0.95];
    relief(out, (t, y) => ff(t, y + 0.76, -0.028), seen, 11.7, level);
  }
}

function gateway(out, F, gate, level) {
  pylonTower(out, F, gate, 'left', level);
  pylonTower(out, F, gate, 'right', level);
  if (!gate.lid) return;
  const [u0, u1] = gate.u;
  const left = gate.left[1];
  const right = gate.right[0];
  const apex = gate.mantle;
  fbox(out, 'stone', F, u0 + 0.7, u1 - 0.34, gate.lid, apex, left - 1.32, right + 1.32, sandstone, {
    bottom: level > 0,
  });
  fbox(
    out,
    'dressed',
    F,
    u0 + 0.17,
    u0 + 1.06,
    gate.lid - 0.09,
    apex - 0.42,
    left - 1.04,
    left,
    dressed,
  );
  fbox(
    out,
    'dressed',
    F,
    u0 + 0.17,
    u0 + 1.06,
    gate.lid - 0.09,
    apex - 0.42,
    right,
    right + 1.04,
    dressed,
  );
  for (const [a, b] of [
    [left - 1.28, left + 0.003],
    [right - 0.003, right + 1.28],
  ])
    fbox(
      out,
      'dressed',
      F,
      u0 + 0.08,
      u1 - 0.25,
      -0.37 - F.gateExtension,
      gate.lid + 0.12,
      a,
      b,
      dressed,
    );
  fbox(
    out,
    'dressed',
    F,
    u0 - 0.21,
    u0 + 1.1,
    apex - 0.41,
    apex - 0.15,
    left - 1.63,
    right + 1.64,
    dressed,
  );
  if (level > 1) {
    const [x, , z] = F.P(u0 - 0.033, 0, 0);
    const reliefFrame = liftFrame(facade([x, z], F.normal), F.floor);
    const center = (left + right) * 0.5;
    fbox(
      out,
      'dressed',
      reliefFrame,
      center - 0.38,
      center + 0.38,
      apex - 1.07,
      apex - 0.61,
      0.03,
      0.09,
      broken,
    );
    for (const sign of [-1, 1]) {
      const a = center + sign * 0.26,
        b = center + sign * (right - left) * 0.49;
      const u = Math.min(a, b),
        v = Math.max(a, b);
      fbox(out, 'dressed', reliefFrame, u, v, apex - 0.89, apex - 0.77, 0.015, 0.08, broken);
    }
  }
}

function wallRun(out, F, wall, level) {
  const a = F.P(wall.a[0], 0, wall.a[1]);
  const b = F.P(wall.b[0], 0, wall.b[1]);
  const line = wallFace([a[0], a[2]], [b[0], b[2]]);
  const segments = level === 0 ? 1 : Math.min(18, Math.ceil(line.length / (level > 1 ? 5.7 : 23)));
  const width = wall.width / 2;
  const tint = wall.kind === 'earth' ? adobes : sandstone;
  const base = (t) => F.floor + lerp(wall.bases[0], wall.bases[1], t);
  const crown = (t) =>
    base(t) + wall.height * (0.91 + 0.088 * Math.sin(t * 8.1 + line.length * 0.22));
  const sample = (t, offset, y) => line.P(t * line.length, y, offset);
  for (let i = 1; i <= segments; i++) {
    const p = (i - 1) / segments,
      q = i / segments;
    for (const sign of [-1, 1]) {
      const a0 = sample(p, sign * width, base(p) - F.wallDepth),
        b0 = sample(q, sign * width, base(q) - F.wallDepth);
      const a1 = sample(p, sign * width * 0.78, crown(p)),
        b1 = sample(q, sign * width * 0.78, crown(q));
      if (sign > 0) quad4(out, wall.kind, a0, b0, b1, a1, tint);
      else quad4(out, wall.kind, b0, a0, a1, b1, tint);
    }
    quad4(
      out,
      wall.kind === 'earth' ? 'earth' : 'broken',
      sample(p, width * 0.78, crown(p)),
      sample(q, width * 0.78, crown(q)),
      sample(q, -width * 0.78, crown(q)),
      sample(p, -width * 0.78, crown(p)),
      wall.kind === 'earth' ? adobes : broken,
    );
  }
  for (const t of [0, 1]) {
    const cap = [
      sample(t, width, base(t) - F.wallDepth),
      sample(t, -width, base(t) - F.wallDepth),
      sample(t, -width * 0.78, crown(t)),
      sample(t, width * 0.78, crown(t)),
    ];
    quad4(out, wall.kind, ...(t === 0 ? cap.reverse() : cap), tint);
  }
}

/**
 * Runtime-LOD economy for walls traced as many short OSM segments: consecutive wall records that
 * share an end and their kind, width and height are drawn as one mitred run, simplified
 * (Douglas-Peucker) within `tolerance` m. Open runs shorter than `minRun` m are left out; `ridge`
 * draws a two-face ridge section instead of the battered flat-topped one. On street and closer
 * levels edges are split every 5.7 m for the worn crown, as in wallRun.
 */
function wallRuns(out, F, walls, level, { tolerance, minRun = 0, ridge = false }) {
  const same = (p, q) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6;
  const runs = [];
  for (const wall of walls) {
    const last = runs.at(-1)?.at(-1);
    const joined =
      last &&
      same(last.b, wall.a) &&
      last.kind === wall.kind &&
      last.width === wall.width &&
      last.height === wall.height;
    if (joined) runs.at(-1).push(wall);
    else runs.push([wall]);
  }
  const ground = ([u, v]) => {
    const [x, , z] = F.P(u, 0, v);
    return [x, z];
  };
  const gap = ([x, z], [ax, az], [bx, bz]) => {
    const dx = bx - ax,
      dz = bz - az,
      span = dx * dx + dz * dz;
    const t = span ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / span)) : 0;
    return Math.hypot(x - ax - dx * t, z - az - dz * t);
  };
  for (const run of runs) {
    const { kind, width, height } = run[0];
    const closed = run.length > 2 && same(run[0].a, run.at(-1).b);
    const corners = run.map((w) => ({ p: ground(w.a), base: w.bases[0] }));
    if (!closed) corners.push({ p: ground(run.at(-1).b), base: run.at(-1).bases[1] });
    const n = corners.length;
    const span = (i, j) => Math.hypot(...corners[j % n].p.map((v, k) => v - corners[i % n].p[k]));
    let length = 0;
    for (let i = 1; i < (closed ? n + 1 : n); i++) length += span(i - 1, i);
    if (!closed && length < minRun) continue;
    const far = closed
      ? corners.reduce((best, _, i) => (span(0, i) > span(0, best) ? i : best), 0)
      : n - 1;
    const keep = new Set([0, far]);
    const split = (i, j) => {
      let worst = tolerance,
        pick = -1;
      for (let k = i + 1; k < j; k++) {
        const d = gap(corners[k % n].p, corners[i % n].p, corners[j % n].p);
        if (d > worst) [worst, pick] = [d, k % n];
      }
      if (pick < 0) return;
      keep.add(pick);
      split(i, pick);
      split(pick, j);
    };
    split(0, far);
    if (closed) split(far, n);
    const kept = [];
    for (const [i, c] of corners.entries())
      if (keep.has(i) && !(kept.length && same(kept.at(-1).p, c.p))) kept.push(c);
    if (closed && kept.length > 1 && same(kept.at(-1).p, kept[0].p)) kept.pop();
    if (closed && kept.length < 3) kept.splice(0, kept.length, ...corners);
    const points = [];
    for (let i = 0; i < kept.length; i++) {
      points.push(kept[i]);
      const next = kept[i + 1] ?? (closed ? kept[0] : undefined);
      if (!next) break;
      const edge = Math.hypot(next.p[0] - kept[i].p[0], next.p[1] - kept[i].p[1]);
      const pieces = level < 2 ? 1 : Math.min(18, Math.ceil(edge / 5.7));
      for (let k = 1; k < pieces; k++)
        points.push({
          p: kept[i].p.map((v, j) => lerp(v, next.p[j], k / pieces)),
          base: lerp(kept[i].base, next.base, k / pieces),
        });
    }
    const m = points.length,
      segments = closed ? m : m - 1;
    if (segments < 1) continue;
    const normal = (i) => {
      const a = points[i % m].p,
        b = points[(i + 1) % m].p;
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
    };
    let along = 0;
    const frames = points.map(({ p, base }, i) => {
      if (i > 0) along += Math.hypot(p[0] - points[i - 1].p[0], p[1] - points[i - 1].p[1]);
      const before = i > 0 || closed ? normal((i - 1 + m) % m) : normal(0);
      const after = i < segments ? normal(i) : before;
      const sum = [before[0] + after[0], before[1] + after[1]],
        size = Math.hypot(...sum);
      // The corner offset runs along the bisector, 1 / cos(half the turn) long, capped at 2.5.
      const cos = (1 + before[0] * after[0] + before[1] * after[1]) / 2;
      const scale = Math.min(2.5, 1 / Math.sqrt(Math.max(cos, 1e-9)));
      const miter = size < 1e-9 ? before : sum.map((v) => (v / size) * scale);
      const low = F.floor + base - F.wallDepth,
        crown = F.floor + base + height * (0.91 + 0.088 * Math.sin(along * 0.35 + height));
      return { p, miter, low, crown };
    });
    const at = ({ p, miter }, offset, y) => [p[0] + miter[0] * offset, y, p[1] + miter[1] * offset];
    const half = width / 2,
      shoulder = ridge ? 0 : half * 0.78;
    const tint = kind === 'earth' ? adobes : sandstone;
    for (let i = 0; i < segments; i++) {
      const a = frames[i],
        b = frames[(i + 1) % m];
      quad4(
        out,
        kind,
        at(a, half, a.low),
        at(b, half, b.low),
        at(b, shoulder, b.crown),
        at(a, shoulder, a.crown),
        tint,
      );
      quad4(
        out,
        kind,
        at(b, -half, b.low),
        at(a, -half, a.low),
        at(a, -shoulder, a.crown),
        at(b, -shoulder, b.crown),
        tint,
      );
      if (!ridge)
        quad4(
          out,
          kind === 'earth' ? 'earth' : 'broken',
          at(a, shoulder, a.crown),
          at(b, shoulder, b.crown),
          at(b, -shoulder, b.crown),
          at(a, -shoulder, a.crown),
          kind === 'earth' ? adobes : broken,
        );
    }
    if (closed) continue;
    for (const [frame, end] of [
      [frames[0], false],
      [frames[m - 1], true],
    ]) {
      const cap = [at(frame, half, frame.low), at(frame, -half, frame.low)];
      if (ridge) cap.push(at(frame, 0, frame.crown));
      else cap.push(at(frame, -shoulder, frame.crown), at(frame, shoulder, frame.crown));
      if (!end) cap.reverse();
      if (ridge) tri(out, kind, ...cap, tint);
      else quad4(out, kind, ...cap, tint);
    }
  }
}

function ring(x, z, r, count) {
  return Array.from({ length: count }, (_, i) => {
    const t = (i * Math.PI * 2) / count;
    return [x + r * Math.cos(t), z + r * Math.sin(t)];
  });
}

// `figures`: false leaves the skyline statue off the pillar; 1 lofts torso and head in one band.
function osiride(out, F, item, level, mode, figures) {
  const { u, v, h, r } = item;
  fbox(out, 'stone', F, u - r, u + r, -0.24, h, v - r, v + r, sandstone);
  const facing = -1;
  const [sx, , sz] = mode === 'habu' ? F.P(u, 0, v + facing * (r + 0.11)) : F.P(u - r - 0.11, 0, v);
  const plane = liftFrame(
    facade([sx, sz], mode === 'habu' ? F.along.map((n) => n * facing) : F.normal),
    F.floor,
  );
  if (level === 0 && figures === false) return;
  if (level === 0) {
    fbox(
      out,
      'dressed',
      plane,
      -r * 0.38,
      r * 0.38,
      h * 0.18,
      h * 0.94,
      -r * 0.19,
      r * 0.46,
      dressed,
    );
    return;
  }
  const body = ring(sx, sz, r * 0.65, level > 1 ? 10 : 6);
  const width = r * 0.63;
  const torso = [
    [h * 0.09, 0.68],
    [h * 0.47, 0.73],
    [h * 0.65, 1.02],
    [h * 0.77, 0.76],
    [h * 0.8, 0.48],
  ];
  const head = [
    [h * 0.78, 0.43],
    [h * 0.805, 0.56],
    [h * 0.91, 0.63],
    [h * 0.96, 0.49],
    [h * 0.985, 0.35],
  ];
  const bands = (rows) =>
    figures === 1
      ? [rows[0], rows.at(-1)]
      : level === 1
        ? rows.filter((_, i) => i % 2 === 0)
        : rows;
  groundLoft(out, F, 'dressed', body, bands(torso), dressed);
  groundLoft(out, F, 'dressed', body, bands(head), dressed, true);
  const d = r * 0.57;
  for (const sign of [-1, 1]) {
    const a = -width * sign,
      b = width * 0.48 * sign;
    const lo = Math.min(a, b),
      hi = Math.max(a, b);
    quad4(
      out,
      'dressed',
      plane.P(lo, h * 0.54, d),
      plane.P(hi, h * 0.62, d),
      plane.P(hi, h * 0.667, d),
      plane.P(lo, h * 0.589, d),
      dressed,
    );
  }
  if (level > 1) {
    fbox(
      out,
      'dressed',
      plane,
      -width * 0.16,
      width * 0.16,
      h * 0.847,
      h * 0.887,
      r * 0.295,
      r * 0.465,
      dressed,
    );
    fbox(
      out,
      'dressed',
      plane,
      -width * 0.15,
      width * 0.15,
      h * 0.771,
      h * 0.844,
      r * 0.259,
      r * 0.381,
      cuts,
    );
    fbox(
      out,
      'dressed',
      plane,
      -width * 0.5,
      width * 0.5,
      h * 0.863,
      h * 0.89,
      r * 0.336,
      r * 0.389,
      broken,
    );
  }
}

// `economy.columns` may set `sides` for round shafts and `profile`, the level whose shaft profile
// a papyrus column takes (never finer than its own); `economy.figures` goes to the osirides.
function column(out, F, item, level, mode, economy = {}) {
  const { u, v, h, r, kind } = item;
  if (level === 0 && h < 2.75) return;
  if (kind === 'osiride') {
    osiride(out, F, item, level, mode, economy.figures);
    return;
  }
  if (kind === 'pillar') {
    fbox(out, 'stone', F, u - r, u + r, -0.21, h, v - r, v + r, sandstone);
    return;
  }
  const [x, , z] = F.P(u, 0, v);
  const perimeter = ring(x, z, r, economy.columns?.sides ?? [4, 6, 14, 20][level]);
  const shape = Math.min(level, economy.columns?.profile ?? level);
  if (kind === 'stump') {
    groundLoft(
      out,
      F,
      'broken',
      perimeter,
      [
        [-0.28, 1.03],
        [h * 0.41, 0.98],
        [h, 0.81],
      ],
      broken,
      true,
    );
    return;
  }
  if (level === 0) {
    groundLoft(
      out,
      F,
      'stone',
      perimeter,
      [
        [-0.2, 0.99],
        [h, 1.18],
      ],
      sandstone,
      true,
    );
    return;
  }
  // A shaft with the skyline profile still ends under the abacus block.
  const plain = [
    [-0.24, 0.99],
    [h * 0.948, 1.18],
  ];
  const shaft =
    shape === 1
      ? [
          [-0.24, 1.18],
          [h * 0.1, 0.94],
          [h * 0.74, 0.77],
          [h * 0.94, 1.37],
          [h * 0.961, 1.37],
        ]
      : [
          [-0.24, 1.18],
          [h * 0.045, 1.18],
          [h * 0.11, 0.94],
          [h * 0.71, 0.76],
          [h * 0.78, 0.79],
          [h * 0.84, 1.06],
          [h * 0.935, 1.37],
          [h * 0.961, 1.37],
        ];
  groundLoft(out, F, 'stone', perimeter, shape === 0 ? plain : shaft, sandstone, true);
  const box = r * 1.09;
  fbox(out, 'dressed', F, u - box, u + box, h * 0.948, h, v - box, v + box, dressed);
  if (level > 1)
    groundLoft(
      out,
      F,
      'dressed',
      perimeter,
      [
        [h * 0.144, 0.976],
        [h * 0.174, 0.983],
      ],
      dressed,
    );
}

// Every `stride`th cross wall is drawn (every third on the skyline unless an economy says).
function magazine(out, F, s, level, stride = level === 0 ? 3 : 1, ridge = false) {
  let index = 0;
  for (let u = s.from; u < s.to; u += s.step, index++) {
    if (index % stride !== 0) continue;
    const fragments = level < 2 ? 1 : 3;
    for (let i = 0; i < fragments; i++) {
      const width = (s.right - s.left) / fragments;
      const v = s.left + i * width;
      const gap = (i + index + s.seed) % 5 === 0 ? 2.45 : 0.12;
      const y = s.height * (0.69 + 0.18 * Math.sin(index * 2.17 + i * 0.83 + s.seed));
      if (ridge) {
        const wall = {
          a: [u, v],
          b: [u, v + width - gap],
          width: 1.16,
          height: y,
          bases: [s.base, s.base],
          kind: 'earth',
        };
        wallRuns(out, { ...F, wallDepth: F.magazineDepth }, [wall], level, {
          tolerance: 0,
          ridge: true,
        });
        continue;
      }
      fbox(
        out,
        'earth',
        F,
        u - 0.58,
        u + 0.58,
        s.base - F.magazineDepth,
        s.base + y,
        v,
        v + width - gap,
        adobes,
      );
    }
    if (level === 0 || !s.covered?.includes(index)) continue;
    const gap = s.step * 0.5 - 0.4;
    const arch = roundArch(gap, level === 1 ? 5 : level === 2 ? 8 : 14);
    for (let i = 1; i < arch.length; i++) {
      const [x, y] = arch[i - 1],
        [z, w] = arch[i];
      const p = (a, b, c) => F.P(u + gap + a, s.base + 1.23 + b * 0.58, c);
      const front = s.left + 3.74,
        back = s.right - 6.32;
      quad4(out, 'earth', p(x, y, back), p(z, w, back), p(z, w, front), p(x, y, front), adobes);
      quad4(
        out,
        'earth',
        p(z, w - 0.36, back),
        p(x, y - 0.36, back),
        p(x, y - 0.36, front),
        p(z, w - 0.36, front),
        recess,
      );
      for (const v of [front, back]) {
        const patch = [p(x, y - 0.36, v), p(z, w - 0.36, v), p(z, w, v), p(x, y, v)];
        quad4(out, 'earth', ...(v === front ? patch.reverse() : patch), adobes);
      }
    }
  }
}

function debris(out, F, fragment, level) {
  const { u, v, h, length, width, turn } = fragment;
  const [x, , z] = F.P(u, 0, v);
  const angle = Math.atan2(F.along[1], F.along[0]) + turn;
  const sides = [4, 8, 10, 13][level];
  const ring = Array.from({ length: sides }, (_, i) => {
    const t = (i * Math.PI * 2) / sides;
    const dx = length * 0.5 * Math.cos(t),
      dz = width * 0.5 * Math.sin(t),
      rough = 1 + 0.103 * Math.sin(t * 5.1);
    return [
      x + (dx * Math.cos(angle) - dz * Math.sin(angle)) * rough,
      z + (dx * Math.sin(angle) + dz * Math.cos(angle)) * rough,
    ];
  });
  const levels =
    level === 0
      ? [
          [-0.34, 1.03],
          [h, 0.68],
        ]
      : [
          [-0.34, 1.03],
          [h * 0.44, 1],
          [h * 0.85, 0.84],
          [h, 0.48],
        ];
  groundLoft(out, F, 'broken', ring, levels, broken, true);
}

/**
 * `economy` (optional, for runtime levels only) trims a level for sites with many traced walls
 * and columns: `runs` joins walls (see wallRuns), `columns` ({ sides, profile, stride }: every
 * `stride`th papyrus column), `figures` (see osiride) and `magazines` (every nth cross wall; 0
 * for none). Without it every level is drawn as before.
 */
export function buildTemple(out, site, level, economy = {}) {
  const { origin, axis, meters } = site.frame;
  const f = facade(origin, axis);
  const F = {
    ...f,
    floor: site.floor,
    // Extend only the buried ends. Keep the mapped slopes, floor and crowns at every level.
    wallDepth: 0.59 + (site.footingExtension?.wall ?? 0),
    gateExtension: site.footingExtension?.gate ?? 0,
    magazineDepth: 0.61 + (site.footingExtension?.magazine ?? 0),
    P: (u, y, v) => f.P(u * meters, y + site.floor, v * meters),
  };
  const atGrade = ({ grade }) =>
    grade === undefined ? F : { ...liftFrame(F, grade), floor: F.floor + grade };
  for (const item of site.gates) gateway(out, atGrade(item), item, level);
  const walls = site.walls.filter((item) => level > 0 || item.height >= 1.92);
  if (economy.runs) wallRuns(out, F, walls, level, economy.runs);
  else for (const item of walls) wallRun(out, F, item, level);
  const stride = economy.columns?.stride ?? 1;
  let papyrus = 0;
  for (const [i, item] of site.columns.entries()) {
    if (item.kind === 'papyrus' && papyrus++ % stride !== 0) continue;
    if (level === 0 && item.h < 4.2 && i % 2 === 1) continue;
    column(out, atGrade(item), item, level, site.mode, economy);
  }
  for (const { u, v, y, h } of site.lintels)
    fbox(out, 'dressed', F, u[0], u[1], y, y + h, v[0], v[1], dressed);
  if (level > 0 || economy.slabs) {
    for (const { u, v, y, h } of site.slabs) {
      const y0 = y - site.floor;
      fbox(out, 'pavers', F, u[0], u[1], y0, y0 + h, v[0], v[1], ashlar);
    }
  }
  if (economy.magazines !== 0)
    for (const item of site.magazines)
      magazine(out, F, item, level, economy.magazines, economy.magazineRidges);
  for (const item of site.fragments) {
    if (level > 0 || item.h >= 2) debris(out, F, item, level);
  }
}
