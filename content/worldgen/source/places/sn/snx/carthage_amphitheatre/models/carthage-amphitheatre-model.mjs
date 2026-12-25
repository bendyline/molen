/** The surviving masonry and excavated passages at Carthage as photographed in 2017. */
import fs from 'node:fs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B as box,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const read = (name) => JSON.parse(fs.readFileSync(new URL(`../${name}.json`, import.meta.url)));
const plan = read('plan-controls'),
  s = plan.section;
const {
  polygons: [, , chapelPlan],
  centerlines: [retaining],
} = read('map-frame').geometry;
const terrain = read('terrain-grid');

const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95, metallic: 0 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.91, metallic: 0 },
  raw: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94, metallic: 0 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.77, metallic: 0.16 },
  local: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95, metallic: 0 },
};
const c = Object.fromEntries(
  Object.entries({
    wall: 'a09a8d',
    rubble: '918b7e',
    face: 'aba497',
    crown: 'b5aea1',
    shadow: '605c50',
    bottom: '9d9782',
    soil: '8c8875',
    moss: '85876a',
    iron: '4b4c44',
    marble: 'c4bfb1',
    paving: 'a7a195',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const white = 'palette:#ffffff',
  up = [0, 1, 0],
  front = [0, 0, 1];
const p3 = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const [arenaX, arenaZ] = s.arenaCenter;
/** Meters the free-standing walls go on below their sampled foot, for terrain that lies lower. */
const footing = 0.9;

function face(out, slot, points, expected, tint) {
  let normal = normalFor(...points);
  if (normal.reduce((sum, value, i) => sum + value * expected[i], 0) < 0) {
    points = [...points].reverse();
    normal = normalFor(...points);
  }
  if (points.length === 4) quad(out, slot, points, normal, tint);
  else
    out.addTriangle(
      slot,
      white,
      points,
      normal,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      tint,
    );
}

function ground([x, z]) {
  const u = (x - terrain.origin[0]) / terrain.stepMeters;
  const v = (z - terrain.origin[1]) / terrain.stepMeters;
  const i = Math.floor(u),
    j = Math.floor(v),
    dx = u - i,
    dz = v - j;
  const a = terrain.heightsMeters[j],
    b = terrain.heightsMeters[j + 1];
  return (
    (a[i] * (1 - dx) + a[i + 1] * dx) * (1 - dz) +
    (b[i] * (1 - dx) + b[i + 1] * dx) * dz -
    terrain.modelDatumElevationMeters
  );
}

function wallStrip(out, a, b, low, high, depth, slot, tint, lod, coursed = false, dig = 0) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const normal = [(b[1] - a[1]) / length, 0, (a[0] - b[0]) / length];
  const A = (y, inset = 0) => [a[0] - normal[0] * inset, y, a[1] - normal[2] * inset];
  const B = (y, inset = 0) => [b[0] - normal[0] * inset, y, b[1] - normal[2] * inset];
  const foot = low.map((y) => y - dig);
  face(out, slot, [A(foot[0]), B(foot[1]), B(high[1]), A(high[0])], normal, tint);
  face(
    out,
    slot,
    [A(foot[0], depth), A(high[0], depth), B(high[1], depth), B(foot[1], depth)],
    normal.map((v) => -v),
    tint,
  );
  face(out, 'raw', [A(high[0]), B(high[1]), B(high[1], depth), A(high[0], depth)], up, c.crown);
  if (!coursed || lod < 2 || length < 1.3) return;
  const tiers = lod === 3 ? [0.31, 0.57, 0.81] : [0.44, 0.78];
  for (const t of tiers) {
    const y = low[0] + (high[0] - low[0]) * t,
      h = low[1] + (high[1] - low[1]) * t;
    face(
      out,
      'stone',
      [A(y - 0.03, -0.018), B(h - 0.03, -0.018), B(h + 0.065, -0.018), A(y + 0.065, -0.018)],
      normal,
      c.face,
    );
  }
}

/** The cut end of a wall that runs from `a` to `b`, at the end `p`. */
function wallEnd(out, a, b, p, low, high, depth) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const back = [(a[1] - b[1]) / length, (b[0] - a[0]) / length];
  const q = [p[0] + back[0] * depth, p[1] + back[1] * depth];
  const way = p === a ? -1 : 1;
  face(
    out,
    'rubble',
    [p3(p, low), p3(q, low), p3(q, high), p3(p, high)],
    [(way * (b[0] - a[0])) / length, 0, (way * (b[1] - a[1])) / length],
    c.rubble,
  );
}

/** The same mesh sink with everything turned about [x, z], so that +Z looks along `inward`. */
function turned(out, [x, z], [nx, nz]) {
  const spin = ([a, y, b]) => [a * nz + b * nx, y, b * nz - a * nx];
  const move = ([a, y, b]) => {
    const [u, , v] = spin([a - x, y, b - z]);
    return [x + u, y, z + v];
  };
  const pass = (name) => (slot, ref, points, normal, uv, color) =>
    out[name](slot, ref, points.map(move), spin(normal), uv, color);
  return Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((name) => [name, pass(name)]),
  );
}

/**
 * Three arched openings in the wall: a wide open one and a narrow one in the west, and one with a
 * dark door in the southeast. The views of 1950, 2017 and 2026 were fitted to the mapped chapel and
 * wall; the openings stand where those sight lines meet the wall, good to about 5 m.
 */
const wallArches = [
  {
    at: [29.3, -37.5],
    inward: [-0.849, 0.529],
    width: 2.9,
    spring: 1.2,
    crown: 2.6,
    over: 0.75,
    open: true,
  },
  {
    at: [33.7, -27.2],
    inward: [-0.942, 0.335],
    width: 1.25,
    spring: 1.32,
    crown: 1.95,
    over: 0.76,
    open: true,
  },
  { at: [-8.0, -40.2], inward: [0.799, 0.601], width: 2.6, spring: 1.8, crown: 3.1, over: 0.43 },
];
/** Where the approach from the northeast comes in through a break in the wall. */
const northBreak = { at: [10.4, 33.4], reach: 2.1 };

/** The mapped wall, and the unmapped western quarter carried on along the same oval. */
function wallLines(lod) {
  const steps = [4, 9, 13, 18][lod];
  const quarter = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (-(5 + (77.5 * i) / steps) * Math.PI) / 180;
    return [9.85 + 27 * Math.cos(t), -8.4 + 41.9 * Math.sin(t)];
  });
  const mapped =
    lod === 0 ? retaining.filter((_, i) => i % 2 === 0 || i === retaining.length - 1) : retaining;
  const gaps = [northBreak, ...wallArches.map((a) => ({ at: a.at, reach: a.width / 2 + 0.4 }))];
  const lines = [];
  for (const points of [mapped, [...quarter.toReversed(), retaining[0]]]) {
    let line = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const cuts = gaps
        .flatMap(({ at, reach }) => {
          const along = ((at[0] - a[0]) * (b[0] - a[0]) + (at[1] - a[1]) * (b[1] - a[1])) / length;
          const away =
            Math.abs((at[0] - a[0]) * (b[1] - a[1]) - (at[1] - a[1]) * (b[0] - a[0])) / length;
          if (away >= reach) return [];
          const half = Math.sqrt(reach * reach - away * away);
          const from = Math.max(0, along - half),
            to = Math.min(length, along + half);
          return from < to ? [[from / length, to / length]] : [];
        })
        .sort((x, y) => x[0] - y[0]);
      for (const [from, to] of cuts) {
        if (from > 0) line.push(mix(a, b, from));
        if (line.length > 1) lines.push(line);
        line = to < 1 ? [mix(a, b, to)] : [];
      }
      if (cuts.at(-1)?.[1] !== 1) line.push(b);
    }
    if (line.length > 1) lines.push(line);
  }
  return lines;
}

function retainingWall(out, lod) {
  for (const parts of wallLines(lod)) wallRun(out, parts, lod);
  for (const { at, inward, width, spring, crown, over, open } of wallArches) {
    const depth = 1.25,
      center = [at[0] + inward[0] * 0.4, at[1] + inward[1] * 0.4];
    const local = turned(out, center, inward);
    arch(local, ...center, width, -0.4, spring, crown, depth, lod, !open, footing, over);
  }
}

function wallRun(out, parts, lod) {
  const base = (p) => Math.min(s.arenaFloor - 0.23, ground(p) - 0.35);
  // Over the grass about 2.2 m in the north, 3.3 m beside the arches and 2.1 m at the southern
  // entrance, read from the fitted views.
  const share = (v) => Math.min(1, Math.max(0, v));
  const height = (p, i) =>
    ground(p) +
    2.2 +
    1.1 * share((30 - p[1]) / 57) -
    1.2 * share((-40 - p[1]) / 10) +
    (((i * 11) % 9) - 4) * 0.036;
  for (let i = 1; i < parts.length; i++) {
    const a = parts[i - 1],
      b = parts[i];
    const lo = [base(a), base(b)],
      hi = [height(a, i - 1), height(b, i)];
    wallStrip(out, a, b, lo, hi, 0.79, 'rubble', i % 5 ? c.wall : c.rubble, lod, true, footing);
    if (i === 1) wallEnd(out, a, b, a, lo[0] - footing, hi[0], 0.79);
    if (i === parts.length - 1) wallEnd(out, a, b, b, lo[1] - footing, hi[1], 0.79);
    if (lod < 2 || i % 3 !== 0) continue;
    const p = mix(a, b, 0.37),
      q = mix(a, b, 0.62),
      y = (hi[0] + hi[1]) / 2;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = ((b[1] - a[1]) * 0.085) / length,
      dz = ((a[0] - b[0]) * 0.085) / length;
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.27) {
      wallStrip(
        out,
        [p[0] + dx, p[1] + dz],
        [q[0] + dx, q[1] + dz],
        [y - 0.12, y - 0.15],
        [y + 0.17, y + 0.15],
        0.21,
        'stone',
        c.face,
        lod,
      );
    }
  }
}

function arenaFootings(out, lod) {
  const [width, depth] = s.arenaSize;
  const count = [8, 18, 30, 44][lod];
  const ellipse = (theta) => [
    arenaX + (width / 2) * Math.cos(theta),
    arenaZ + (depth / 2) * Math.sin(theta),
  ];
  // Surviving low sectors are separated by breaks and the two principal approaches.
  for (const [start, span, crown] of [
    [0.2, 1.04, 0.02],
    [1.82, 0.88, 0.16],
    [3.06, 0.9, 0.19],
    [4.96, 0.85, -0.01],
  ]) {
    const pieces = Math.ceil((count * span) / (2 * Math.PI));
    for (let i = 0; i < pieces; i++) {
      const a = ellipse(start + (span * i) / pieces),
        b = ellipse(start + (span * (i + 1)) / pieces);
      const foot = (p) => Math.min(s.arenaFloor - 0.42, ground(p) - 0.24);
      const top = (p, i) => Math.max(crown + (((i * 7) % 5) - 2) * 0.056, ground(p) + 0.27);
      wallStrip(
        out,
        a,
        b,
        [foot(a), foot(b)],
        [top(a, i), top(b, i + 1)],
        0.58,
        'rubble',
        i % 2 ? c.rubble : c.wall,
        lod,
        false,
        footing,
      );
    }
  }
  if (!lod) return;
  for (const [x, z, w, d, h] of [
    [1.8, 10.2, 2.2, 1.13, 0.35],
    [20.0, 8.1, 2.0, 1.1, 0.29],
    [23.9, -12.6, 2.18, 0.83, 0.52],
    [3.42, -21.1, 1.93, 0.97, 0.49],
    [0.15, 23.4, 1.67, 1.1, 0.43],
  ]) {
    box(out, 'rubble', x, ground([x, z]) - 0.9, z, w, h + 0.9, d, c.rubble);
  }
}

/**
 * The chapel over the south end of the passage, on its own mapped outline: a low walled block with a
 * paved top. At its south end the twisted column stands on a pedestal between two short stairs.
 * Heights are read from the 2026 view along the axis, scaled by the mapped width of the block.
 */
function chapel(out, lod) {
  const xs = chapelPlan.map(([x]) => x),
    zs = chapelPlan.map(([, z]) => z);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    south = Math.min(...zs),
    north = s.hypogeum.lowZ;
  const top = 0.9,
    edge = 0.42,
    foot = -2.1,
    axis = (x0 + x1) / 2,
    middle = (south + north) / 2;
  for (const x of [x0 + edge / 2, x1 - edge / 2])
    box(out, 'rubble', x, foot, middle, edge, top - foot, north - south, c.wall);
  for (const z of [south + edge / 2, north - edge / 2])
    box(out, 'rubble', axis, foot, z, x1 - x0 - 2 * edge, top - foot, edge, c.rubble);
  const paved = [x0 + edge, x1 - edge, south + edge, north - edge];
  face(
    out,
    'raw',
    [
      [paved[0], top - 0.14, paved[2]],
      [paved[1], top - 0.14, paved[2]],
      [paved[1], top - 0.14, paved[3]],
      [paved[0], top - 0.14, paved[3]],
    ],
    up,
    c.paving,
  );
  const plinthZ = south - 0.17;
  box(out, 'stone', axis, foot, plinthZ, 1.24, 0.42 - foot, 1.0, c.face);
  box(out, 'stone', axis, 0.42, plinthZ, 0.94, 0.92, 0.72, c.marble);
  box(out, 'stone', axis, 1.34, plinthZ, 1.16, 0.16, 0.92, c.face);
  if (lod > 0)
    for (const side of [-1, 1])
      for (const [rise, reach] of [
        [0.02, 0.86],
        [0.33, 0.44],
      ])
        box(
          out,
          'stone',
          axis + side * 1.47,
          foot,
          south - reach / 2,
          1.55,
          rise - foot,
          reach,
          c.crown,
        );
  if (lod > 1)
    for (const x of [x0, x1])
      for (const z of [south + 2.6, south + 7.6]) {
        box(out, 'local', x, -0.42, z, 0.08, 0.6, 0.86, c.shadow);
        for (const y of [-0.47, 0.18]) box(out, 'stone', x, y, z, 0.18, 0.09, 1.06, c.face);
      }
  twistedColumn(out, axis, 1.5, plinthZ, lod);
}

/** A plain lower drum, a shaft with turning flutes and a spreading capital, 2.75 m in all. */
function twistedColumn(out, x, base, z, lod) {
  const sides = [5, 8, 12, 16][lod],
    rows = [1, 3, 8, 14][lod];
  const ring = (y, radius, turn, flute) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (2 * Math.PI * i) / sides,
        r = radius * (1 + flute * Math.cos(4 * (t - turn)));
      return [x + r * Math.cos(t), base + y, z + r * Math.sin(t)];
    });
  const rings = [ring(0, 0.27, 0, 0), ring(0.1, 0.27, 0, 0), ring(0.13, 0.185, 0, 0)];
  rings.push(ring(0.72, 0.18, 0, 0));
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    rings.push(ring(0.76 + 1.48 * t, 0.178 - 0.018 * t, 3.4 * t, lod > 1 ? 0.13 : 0));
  }
  rings.push(ring(2.28, 0.18, 0, 0), ring(2.62, 0.29, 0, 0));
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < sides; i++) {
      const k = (i + 1) % sides,
        [a, b, d, e] = [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]];
      const out0 = [(a[0] + b[0]) / 2 - x, 0, (a[2] + b[2]) / 2 - z];
      const lean = j > rings.length - 2 ? -0.05 : 0.001;
      face(out, 'stone', [a, b, d], [out0[0], lean, out0[2]], c.marble);
      face(out, 'stone', [a, d, e], [out0[0], lean, out0[2]], c.marble);
    }
  box(out, 'stone', x, base + 2.62, z, 0.66, 0.13, 0.66, c.face);
}

function arch(
  out,
  x,
  z,
  width,
  low,
  spring,
  crown,
  depth,
  lod,
  blocked = false,
  dig = 0,
  over = 0.43,
) {
  const radius = width / 2,
    top = crown + over;
  const count = [4, 8, 11, 15][lod];
  const ring = Array.from({ length: count + 1 }, (_, i) => {
    const t = (Math.PI * i) / count;
    return [x - radius * Math.cos(t), spring + (crown - spring) * Math.sin(t)];
  });
  const frontZ = z + depth / 2,
    backZ = z - depth / 2,
    frame = 0.69;
  for (const [left, right] of [
    [x - radius - frame, x - radius],
    [x + radius, x + radius + frame],
  ]) {
    const foot = low - dig;
    box(out, 'rubble', (left + right) / 2, foot, z, right - left, top - foot, depth, c.wall);
  }
  for (let i = 1; i < ring.length; i++) {
    const [a, y] = ring[i - 1],
      [b, h] = ring[i];
    face(
      out,
      'stone',
      [
        [a, y, frontZ],
        [b, h, frontZ],
        [b, top, frontZ],
        [a, top, frontZ],
      ],
      front,
      c.face,
    );
    face(
      out,
      'rubble',
      [
        [a, y, backZ],
        [b, h, backZ],
        [b, top, backZ],
        [a, top, backZ],
      ],
      [0, 0, -1],
      c.wall,
    );
    face(
      out,
      'raw',
      [
        [a, y, frontZ],
        [b, h, frontZ],
        [b, h, backZ],
        [a, y, backZ],
      ],
      [h - y, a - b, 0],
      c.shadow,
    );
    if (!blocked) continue;
    face(
      out,
      'local',
      [
        [x, spring - 0.05, backZ - 0.013],
        [a, y, backZ - 0.013],
        [b, h, backZ - 0.013],
      ],
      front,
      c.shadow,
    );
  }
  face(
    out,
    'raw',
    [
      [x - radius, top, frontZ],
      [x + radius, top, frontZ],
      [x + radius, top, backZ],
      [x - radius, top, backZ],
    ],
    up,
    c.crown,
  );
  if (blocked) {
    face(
      out,
      'local',
      [
        [x - radius, low - dig, backZ - 0.013],
        [x + radius, low - dig, backZ - 0.013],
        [x + radius, spring, backZ - 0.013],
        [x - radius, spring, backZ - 0.013],
      ],
      front,
      c.shadow,
    );
  }
  if (lod >= 2) {
    for (let i = 1; i < ring.length; i += 2) {
      const [a, y] = ring[i];
      if (top - y > 0.25)
        beam(
          out,
          'raw',
          [a, y + 0.05, frontZ + 0.021],
          [a, top - 0.03, frontZ + 0.021],
          0.045,
          0.045,
          c.rubble,
        );
    }
  }
}

function railing(out, a, b, low, lod, count) {
  if (!lod) return;
  const samples = lod === 1 ? Math.ceil(count / 2) : count;
  const base = (p) => Math.max(low, ground(p) + 0.045);
  const top = (p) => base(p) + 0.68;
  beam(out, 'iron', p3(a, top(a)), p3(b, top(b)), 0.044, 0.052, c.iron);
  for (let i = 0; i <= samples; i++) {
    const p = mix(a, b, i / samples);
    beam(out, 'iron', p3(p, base(p) - 0.04), p3(p, top(p)), 0.045, 0.044, c.iron);
  }
}

/** The sloping shoulder beside an arch, from its flat top at `inner` down to the grass at `outer`. */
function wing(out, inner, outer, z, depth, low, top) {
  const [f, b] = [z + depth / 2, z - depth / 2];
  const corners = (at) => [
    [inner, top, at],
    [inner, low, at],
    [outer, low, at],
  ];
  face(out, 'rubble', corners(f), front, c.wall);
  face(out, 'rubble', corners(b), [0, 0, -1], c.wall);
  face(
    out,
    'raw',
    [
      [inner, top, f],
      [outer, low, f],
      [outer, low, b],
      [inner, top, b],
    ],
    [Math.sign(outer - inner), 1, 0],
    c.crown,
  );
}

/** The broad stair in the mapped chamber southeast of the passage. It climbs along +Z to the grass. */
function stair(out, x0, x1, z0, z1, top, lod) {
  const { floor } = s.hypogeum;
  const count = [2, 5, 9, 9][lod],
    tread = (z1 - z0) / count;
  for (let i = 0; i < count; i++) {
    const y = floor + ((top - floor) * (i + 1)) / count;
    box(
      out,
      'stone',
      (x0 + x1) / 2,
      floor - 0.1,
      z0 + tread * (i + 0.5),
      x1 - x0,
      y - floor + 0.1,
      tread,
      i % 2 ? c.paving : c.crown,
    );
  }
}

function passage(out, lod) {
  const { axis, lowZ, highZ, floor, wallTop, sidePassages } = s.hypogeum;
  const [, rightCut] = s.groundCutout.outline;
  const left = s.groundCutout.outline[0][0],
    right = rightCut[0];
  const width = right - left,
    center = (right + left) / 2;
  // Rubble rims stand a hand above the grass; the published terrain lies up to 0.35 m higher here
  // than the grid of the model.
  const surface = (p, rim) => Math.max(wallTop, ground(p) + 0.05) + rim;
  const pathWall = (a, b, rim = 0) =>
    wallStrip(
      out,
      a,
      b,
      [floor - 0.3, floor - 0.3],
      [surface(a, rim), surface(b, rim)],
      0.42,
      'rubble',
      c.rubble,
      lod,
      true,
    );
  const run = [
    [lowZ, sidePassages[1][0]],
    [sidePassages[1][1], sidePassages[0][0]],
    [sidePassages[0][1], highZ],
  ];
  pathWall([right, lowZ], [right, highZ]);
  for (const [a, b] of run) pathWall([left, b], [left, a]);
  box(
    out,
    'local',
    center,
    floor - 0.23,
    (lowZ + highZ) / 2,
    width + 0.18,
    0.23,
    highZ - lowZ + 0.15,
    c.bottom,
  );
  for (let i = 0; i < sidePassages.length; i++) {
    const [a, b] = sidePassages[i],
      cut = s.groundCutout.additionalOutlines[i],
      west = cut[0][0],
      near = Math.min(a, cut[0][1] - 0.01),
      far = Math.max(b, cut[2][1] - 0.41),
      rim = i ? 0.12 : 0.4;
    // Both walls lie against the edge of the ground opening, so that no strip stays open there.
    // The stair comes up to the grass at the far wall of the first chamber, so its rim is low.
    pathWall([west, near], [left, near], rim);
    pathWall([west, far], [left, far], 0.36);
    if (!i) stair(out, west + 0.42, left, near + 1.1, far, surface([west, far], 0.3), lod);
    pathWall([west, cut[2][1]], [west, cut[0][1]], rim);
    box(
      out,
      'local',
      (west + left) / 2,
      floor - 0.23,
      (a + b) / 2,
      left - west + 0.12,
      0.23,
      b - a + 0.12,
      i ? c.bottom : c.moss,
    );
    railing(out, [west - 0.2, a], [west - 0.2, b], wallTop, lod, 2);
  }
  // One arch spans the passage just past the stair, the other holds the opening at its north end.
  const lawn = ground([axis, 5.6]),
    span = width - 0.41;
  arch(out, axis, 5.6, span, floor, lawn - 1.4, lawn - 0.05, 0.73, lod, false, 0, 1.05);
  for (const side of [-1, 1])
    wing(out, axis + side * (span / 2 + 0.69), axis + side * 3.7, 5.6, 0.73, lawn - 0.5, lawn + 1);
  const north = highZ - 0.35;
  arch(
    turned(out, [axis, north], [0, -1]),
    axis,
    north,
    span,
    floor,
    -1.95,
    -0.24,
    0.73,
    lod,
    true,
  );
  // The chapel front closes the south end of the passage.
  arch(out, axis, lowZ + 0.36, width - 0.63, floor, -1.62, 0.02, 0.72, lod, true);
  box(out, 'rubble', axis, 0.45, lowZ + 0.36, width + 0.75, 0.45, 0.72, c.wall);
  railing(out, [right + 0.17, highZ], [right + 0.17, lowZ], wallTop, lod, 9);
  for (const [a, b] of run) {
    railing(out, [left - 0.17, a], [left - 0.17, b], wallTop, lod, Math.ceil((b - a) / 4.7));
  }
  railing(out, [left - 0.3, highZ + 0.17], [right + 0.32, highZ + 0.17], wallTop, lod, 2);
  if (lod < 2) return;
  for (const [x, z, y, w, d] of [
    [10.31, 12.1, -2.92, 1.05, 1.75],
    [11.05, 5.55, -2.85, 1.25, 1.43],
    [10.54, -8.12, -2.81, 1.45, 2.1],
    [10.98, -21.85, -2.88, 1.27, 2.1],
  ]) {
    box(out, 'local', x, y - 0.12, z, w, 0.13, d, c.moss);
  }
}

function build(out, lod) {
  retainingWall(out, lod);
  arenaFootings(out, lod);
  passage(out, lod);
  chapel(out, lod);
}

export const amphitheatreSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const amphitheatreDistrict = outward((out) => build(out, 1), { grade: -2 });
export const amphitheatreStreet = outward((out) => build(out, 2), { grade: -2 });
export const amphitheatreCloseup = outward((out) => build(out, 3), { grade: -2 });

const recipe = 'carthage-amphitheatre-model.mjs';
const camera = [49, 47, 71],
  lookAt = [8.5, -0.2, -9.0];
const authoredLevels = Object.fromEntries(
  [
    ['district', 'amphitheatreDistrict', 0.28],
    ['street', 'amphitheatreStreet', 0.1],
    ['closeup', 'amphitheatreCloseup', 0.038],
  ].map(([level, entry, errorMeters]) => [level, { export: entry, errorMeters, surfaces }]),
);

export const amphitheatreModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  surfaces,
  build: amphitheatreCloseup,
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'The excavated amphitheatre at Carthage in 2017, with its low oval wall, the open passage and its arch, the chapel block with the twisted column, and protective railings.',
  camera,
  lookAt,
  groundCutout: s.groundCutout,
  mediumFiContext: {
    scale: 0.84,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'stone_limestone_weathered',
    'stone_limestone',
    'stone_limestone_raw',
    'metal_painted',
  ],
  qaCameras: [
    {
      name: 'northeast-approach-and-excavated-passage',
      position: [10.73, 2.95, 26.8],
      lookAt: [10.81, -0.58, -5.7],
    },
    {
      name: 'retaining-wall-and-low-arena-remains',
      position: [43, 20, -39],
      lookAt: [9.6, -0.38, -8.2],
    },
    { name: 'central-openings-from-above', position: [-17, 38, 11.5], lookAt: [9.6, -1.1, -7.5] },
    {
      name: 'chapel-and-column-from-the-south',
      position: [12.5, 5.2, -58],
      lookAt: [10.2, 0.2, -30],
    },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `whole-carthage-amphitheatre-${reviewLod}`,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `content/worldgen/source/places/${plan.cell}/${plan.model}/models/${recipe}`,
    level: 'skyline',
    export: 'amphitheatreSkyline',
    errorMeters: 0.73,
    surfaces,
    authoredLevels,
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry under the repository license, OpenStreetMap ODbL 1.0 and one exact first-party CC0 Qualla photo.',
};
