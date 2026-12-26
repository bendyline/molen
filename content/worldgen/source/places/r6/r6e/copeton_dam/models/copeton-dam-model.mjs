/**
 * Copeton Dam in 2006: the rockfill embankment and the nine-gate spillway beside it.
 *
 * Frame: +X east, +Z south, +Y up; y 0 is the crest, 581 m above sea level. The embankment is a shell that
 * stands on the ground: the open terrain already shows the built dam, 8 to 18 m too low along most of the crest, so no
 * ground is opened under it and the toe ends below both viewer terrains. Only the spillway, a cut through a
 * ridge, needs an opening; its walls and rock faces reach from the floor to the ground around it. The lake
 * side of the spillway follows a photograph of 2006; the river side is a generic estimate, made by the rule
 * written under `riverSide` in the plan controls.
 * `plan-controls.json` holds the mapped lines and dimensions, `ground-controls.json` the ground heights.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import {
  beam,
  cross,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

const read = (name) => JSON.parse(fs.readFileSync(new URL(`../${name}`, import.meta.url)));
const P = read('plan-controls.json'),
  G = read('ground-controls.json'),
  D = P.dimensions,
  N = P.native,
  L = P.levels;

export const surfaces = {
  rock: { slot: 'wall', graph: 'gravel', roughness: 0.98, metallic: 0 },
  road: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.97, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.94, metallic: 0 },
  gate: { slot: 'trim', graph: 'metal_painted', roughness: 0.78, metallic: 0.16 },
};
const C = {
    rock: rgb('96958e'),
    cut: rgb('b0aca2'),
    shoulder: rgb('77746e'),
    asphalt: rgb('5a5b5c'),
    line: rgb('e4e2da'),
    concrete: rgb('b0aa9c'),
    stained: rgb('958873'),
    deck: rgb('bdb8ab'),
    gate: rgb('b9c3c5'),
    steel: rgb('a9b0b0'),
  },
  sub = (a, b) => a.map((x, k) => x - b[k]),
  dot = (a, b) => a.reduce((s, x, k) => s + x * b[k], 0),
  mix = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t),
  clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  fract = (x) => x - Math.floor(x),
  noise = (i, j = 0) => fract(Math.sin(i * 127.1 + j * 311.7) * 43758.5453),
  tint = (c, v) => c.map((x) => clamp(x + v, 0, 1));

/** One triangle; with `n`, turned so that it faces that way. */
function T(o, k, q, n, color) {
  const c = cross(sub(q[1], q[0]), sub(q[2], q[0]));
  if (Math.hypot(...c) < 1e-6) return;
  const p = n && dot(c, n) < 0 ? [q[0], q[2], q[1]] : q;
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
  ];
  o.addTriangle(k, 'palette:#ffffff', p, normalFor(...p), uv, color);
}
function Q(o, k, q, n, color) {
  T(o, k, [q[0], q[1], q[2]], n, color);
  T(o, k, [q[0], q[2], q[3]], n, color);
}
/** A closed box between eight corners: the lower ring and the upper ring, in the same order. */
function box(o, k, low, high, color) {
  const all = [...low, ...high],
    middle = [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / all.length);
  const face = (q) => {
    const at = [0, 1, 2].map((i) => q.reduce((s, p) => s + p[i], 0) / q.length);
    Q(o, k, q, sub(at, middle), color);
  };
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    face([low[i], low[j], high[j], high[i]]);
  }
  for (const ring of [low, high]) face(ring);
}

/* ---------------------------------------------------------------- the crest line and the outline */

const arc = [0];
for (let i = 1; i < N.crest.length; i++)
  arc.push(arc.at(-1) + Math.hypot(...sub(N.crest[i], N.crest[i - 1])));
export const crestLength = arc.at(-1);
function onCrest(s) {
  let i = 0;
  while (i < arc.length - 2 && arc[i + 1] < s) i++;
  const a = N.crest[i],
    v = sub(N.crest[i + 1], a),
    l = arc[i + 1] - arc[i];
  return { point: mix(a, N.crest[i + 1], (s - arc[i]) / l), u: v.map((x) => x / l) };
}
/** Unit vector across the crest, downstream positive, turning smoothly through the bends. */
function across(s) {
  const a = onCrest(clamp(s - 12, 0, crestLength)).u,
    b = onCrest(clamp(s + 12, 0, crestLength)).u,
    u = [a[0] + b[0], a[1] + b[1]],
    l = Math.hypot(...u);
  return [-u[1] / l, u[0] / l];
}
/** The mapped outline as distances from the crest: [station, meters downstream (or upstream)]. */
const between = (table, s) => {
  let i = 1;
  while (i < table.length - 1 && table[i][0] < s) i++;
  const [a, b] = [table[i - 1], table[i]];
  return a[1] + (b[1] - a[1]) * clamp((s - a[0]) / (b[0] - a[0]), 0, 1);
};
/** The mapped toe steps by up to 28 m within 5 m of crest; averaged over 60 m it leaves no fins on the face. */
const toeAt = (s) => {
  let [sum, weight] = [0, 0];
  for (let e = -30; e <= 30; e += 5) {
    const w = 35 - Math.abs(e);
    sum += w * between(P.outline.downstream, clamp(s + e, 0, crestLength));
    weight += w;
  }
  return sum / weight;
};
/** Plan point `d` meters downstream of the crest line at station `s`. */
export const plan = (s, d) => {
  const { point } = onCrest(s),
    n = across(s);
  return [point[0] + n[0] * d, point[1] + n[1] * d];
};

/* ---------------------------------------------------------------- the ground, from both terrains */

function ground(table, s, d) {
  const place = (list, v) => {
    let i = 1;
    while (i < list.length - 1 && list[i] < v) i++;
    return [i - 1, clamp((v - list[i - 1]) / (list[i] - list[i - 1]), 0, 1)];
  };
  const [i, t] = place(G.stations, s),
    [j, w] = place(G.offsets, d),
    row = (k) => table[k][j] + (table[k][j + 1] - table[k][j]) * w;
  return (row(i) + (row(i + 1) - row(i)) * t) / 10;
}
const high = (s, d) => ground(G.high, s, d),
  low = (s, d) => ground(G.low, s, d);

/** The crest is level and climbs a little into the hillsides at its two ends. */
export function crestHeight(s) {
  const end = Math.min(s / 45, (crestLength - s) / 70);
  return end >= 1 ? 0 : L.crestEnds * (1 - end) ** 2;
}
const half = D.crestWidth / 2,
  bench = P.bench,
  benchHeight = (s) => {
    const t = (s - bench.from) / (bench.to - bench.from);
    return bench.heights[0] + (bench.heights[1] - bench.heights[0]) * clamp(t, 0, 1);
  },
  /** 1 along the bench road, falling to 0 where the shelf runs out into the slope at its ends. */
  benchShare = (s) => {
    const t = clamp(1 - Math.max(bench.from - s, s - bench.to, 0) / bench.fade, 0, 1);
    return t * t * (3 - 2 * t);
  },
  onBench = (s) => benchShare(s) > 0.999;

/** Rows between the crest and the lower part of the face, at each level. */
const rowCount = [2, 3, 4, 6];
/** The dam's section at one station: [meters from the crest line, height] from the upstream foot to the toe. */
function profile(s, lod) {
  const top = crestHeight(s),
    toe = toeAt(s),
    around = (d) =>
      Math.max(
        ...[-9, 0, 9].flatMap((e) =>
          [-6, 0, 6].map((f) => high(clamp(s + e, 0, crestLength), d + f)),
        ),
      ),
    cover = (d, y) => (high(s, d) < top - 1 ? Math.max(y, Math.min(around(d) + 0.6, top - 0.4)) : y),
    count = rowCount[lod],
    points = [];
  // Upstream: 1 in 1.7 down to the lake, then out of sight below its bed.
  const up = (d) => top - (-d - half) / D.upstreamSlope;
  points.push([-46, L.upstreamFoot], [-31, cover(-31, up(-31))]);
  if (lod > 0) points.push([-18, cover(-18, up(-18))]);
  points.push([-half, top], [half, top]);
  // Downstream: one even slope to the mapped toe, broken by the bench road where it crosses the face.
  const edge = Math.max(half + 1.5, toe - Math.max(4, toe * 0.06)),
    foot = Math.min(top - 1, high(s, edge) + 0.5),
    slope = (d) => top + ((foot - top) * (d - half)) / (edge - half);
  const w = benchShare(s),
    end = Math.min(
      half + (edge - half) * 0.8 * (1 - w) + (bench.offset + bench.width / 2 - half) * w,
      edge - 1,
    ),
    marks = [end - (edge - half) * 0.04 * (1 - w) - bench.width * w, end],
    shelf = marks.map((d) => mix([cover(d, slope(d))], [benchHeight(s)], w)[0]),
    // Far levels keep one row 45 m down, where the ground bulges.
    first = count < 4 && marks[0] > 90 ? 45 : half + (marks[0] - half) / count;
  for (let i = 1; i < count; i++) {
    const d = first + ((marks[0] - first) * (i - 1)) / (count - 1);
    points.push([d, cover(d, top + ((shelf[0] - top) * (d - half)) / (marks[0] - half))]);
  }
  marks.forEach((d, i) => points.push([d, shelf[i]]));
  points.push([edge, foot]);
  // Ground that still bulges between two rows lifts the rows beside it.
  const inner = points.length - count - 2;
  for (let i = inner; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    let short = 0;
    for (const t of [0.25, 0.5, 0.75])
      for (const e of [-7, 0, 7])
        short = Math.max(
          short,
          high(clamp(s + e, 0, crestLength), a[0] + (b[0] - a[0]) * t) + 0.3 - a[1] - (b[1] - a[1]) * t,
        );
    if (i > inner) a[1] = Math.max(a[1], Math.min(a[1] + short, top - 0.4));
    if (i < points.length - 1) b[1] = Math.max(b[1], Math.min(b[1] + short, top - 0.4));
  }
  points.push([toe, low(s, toe) - D.toeDepth]);
  return points;
}

function stationsFor(lod) {
  const step = [90, 46, 24, 14][lod],
    fixed = [0, bench.from - bench.fade, bench.from, 441, bench.to, bench.to + bench.fade, crestLength],
    corners = arc.filter((s) => s > 0 && s < crestLength);
  const list = [...fixed];
  for (const s of corners)
    if (!list.some((v) => Math.abs(v - s) < [34, 14, 5, 3][lod])) list.push(s);
  for (let i = 1; i < crestLength / step; i++) {
    const s = i * step;
    if (!list.some((v) => Math.abs(v - s) < step * 0.4)) list.push(s);
  }
  return list.sort((a, b) => a - b);
}
const lift = (s, [d, y]) => {
  const [x, z] = plan(s, d);
  return [x, y, z];
};

function embankment(o, lod) {
  const stations = stationsFor(lod),
    rows = stations.map((s) => profile(s, lod).map((p) => lift(s, p))),
    crest = rows[0].length - rowCount[lod] - 5;
  for (let i = 1; i < rows.length; i++)
    for (let j = 1; j < rows[0].length; j++) {
      const flat = j === crest + 1,
        color = flat ? C.shoulder : tint(C.rock, (noise(i, j) - 0.5) * 0.014),
        q = [rows[i - 1][j - 1], rows[i - 1][j], rows[i][j], rows[i][j - 1]];
      Q(o, 'rock', q, [0, 1, 0], color);
    }
  // The two ends, deep in the hillsides.
  for (const [i, sign] of [
    [0, -1],
    [rows.length - 1, 1],
  ]) {
    const u = onCrest(stations[i]).u,
      out = [u[0] * sign, 0, u[1] * sign],
      at = [0, 1, 2].map((k) => (rows[i][0][k] + rows[i].at(-1)[k]) / 2);
    at[1] = Math.min(rows[i][0][1], rows[i].at(-1)[1]);
    for (let j = 1; j < rows[i].length; j++) T(o, 'rock', [at, rows[i][j - 1], rows[i][j]], out, C.rock);
  }
  // Loose blocks, angular and flat-topped: most of them near the crest, where people pass.
  const count = [0, 0, 500, 3000][lod];
  for (let i = 0; i < count; i++) {
    const s = 24 + (crestLength - 60) * noise(i + 4, 2),
      near = i % 6 !== 0,
      down = noise(i + 4, 9) > 0.45,
      reach = down ? Math.min(near ? 24 : 400, toeAt(s) * 0.9) : 25,
      d = (down ? 1 : -1) * (half + 0.7 + (reach - half) * noise(i + 4, 3) ** (near ? 1.5 : 1));
    const p = profile(s, lod);
    let k = 1;
    while (k < p.length - 1 && p[k][0] < d) k++;
    const y = p[k - 1][1] + ((p[k][1] - p[k - 1][1]) * (d - p[k - 1][0])) / (p[k][0] - p[k - 1][0]);
    if (benchShare(s) > 0 && Math.abs(d - bench.offset) < bench.width / 2 + 1.5) continue;
    const [x, z] = plan(s, d),
      r = 0.4 + 0.75 * noise(i, 7) ** 2,
      turn = noise(i, 5) * 6.28,
      color = tint(C.rock, (noise(i, 8) - 0.4) * 0.14),
      ring = (scale, height) =>
        [0, 1, 2, 3].map((n) => {
          const a = turn + n * 1.57 + 0.5 * noise(i, 30 + n),
            w = r * scale * (0.8 + 0.4 * noise(i, 20 + n));
          return [x + w * Math.cos(a), y + height + 0.18 * r * noise(i, 40 + n), z + w * Math.sin(a)];
        }),
      [base, cap] = [ring(1, -0.5), ring(0.68, r * (0.3 + 0.35 * noise(i, 9)))];
    for (let n = 0; n < 4; n++) {
      const m = (n + 1) % 4,
        out = [(base[n][0] + base[m][0]) / 2 - x, 0.2, (base[n][2] + base[m][2]) / 2 - z];
      Q(o, 'rock', [base[n], base[m], cap[m], cap[n]], out, color);
    }
    Q(o, 'rock', cap, [0, 1, 0], color);
  }
}

/** A flat band along the crest or the bench, from `v0` to `v1` meters off the crest line. */
function band(o, k, stations, v0, v1, height, color) {
  for (let i = 1; i < stations.length; i++) {
    const [a, b] = [stations[i - 1], stations[i]],
      p = (s, v) => lift(s, [v, height(s)]);
    Q(o, k, [p(a, v0), p(a, v1), p(b, v1), p(b, v0)], [0, 1, 0], color);
  }
}
/** An upright band along the crest, seen from both sides. */
function rail(o, stations, v, y0, y1, color) {
  for (let i = 1; i < stations.length; i++) {
    const [a, b] = [stations[i - 1], stations[i]],
      p = (s, y) => lift(s, [v, crestHeight(s) + y]),
      q = [p(a, y0), p(b, y0), p(b, y1), p(a, y1)];
    Q(o, 'gate', q, null, color);
    Q(o, 'gate', [...q].reverse(), null, color);
  }
}
function crestRoad(o, lod) {
  const stations = stationsFor(lod),
    r = D.crestRoadWidth / 2;
  band(o, 'road', stations, -r, r, (s) => crestHeight(s) + 0.1, C.asphalt);
  if (lod > 0) {
    const onFace = stations.filter(onBench);
    band(o, 'road', onFace, bench.offset - bench.roadWidth / 2, bench.offset + bench.roadWidth / 2, (s) => benchHeight(s) + 0.12, C.asphalt);
  }
  if (lod < 2) return;
  for (const side of [-1, 1]) {
    band(o, 'concrete', stations, side * (r - 0.35), side * (r - 0.23), (s) => crestHeight(s) + 0.13, C.line);
    rail(o, stations, side * D.crestRailOffset, 0.42, 0.74, C.steel);
    for (let s = 6; s < crestLength - 4; s += [0, 0, 24, 6][lod]) {
      const v = side * D.crestRailOffset,
        [a, b] = [plan(s - 0.06, v + 0.07 * side), plan(s + 0.06, v + 0.07 * side)],
        [c, d] = [plan(s + 0.06, v + 0.16 * side), plan(s - 0.06, v + 0.16 * side)],
        y = crestHeight(s);
      box(o, 'gate', [a, b, c, d].map(([x, z]) => [x, y - 0.1, z]), [a, b, c, d].map(([x, z]) => [x, y + 0.72, z]), C.steel);
    }
  }
  if (lod > 2)
    for (let s = 6; s < crestLength - 8; s += 12)
      band(o, 'concrete', [s, s + 3], -0.06, 0.06, (v) => crestHeight(v) + 0.13, C.line);
}

/* ---------------------------------------------------------------- the spillway */

const start = N.bridge[0],
  finish = N.bridge.at(-1),
  length = Math.hypot(...sub(finish, start)),
  u = sub(finish, start).map((v) => v / length),
  n = [u[1], -u[0]],
  margin = (length - D.spillwayWeirWidth) / 2,
  pier = (D.spillwayWeirWidth - D.gateCount * D.gateWidth) / (D.gateCount + 1);
/** Point `s` meters west along the bridge from its east end, `d` meters downstream of its middle line. */
export const spot = (s, d, y) => [start[0] + u[0] * s + n[0] * d, y, start[1] + u[1] * s + n[1] * d];
export const gateParameters = { count: D.gateCount, width: D.gateWidth, height: D.gateHeight, pierWidth: pier, bridgeLength: length };

function block(o, k, s0, s1, d0, d1, y0, y1, color) {
  const ring = (y) => [spot(s0, d0, y), spot(s1, d0, y), spot(s1, d1, y), spot(s0, d1, y)];
  box(o, k, ring(y0), ring(y1), color);
}
const facing = (s, d, y = 0) => [u[0] * s + n[0] * d, y, u[1] * s + n[1] * d];

/** A pier: a round nose upstream (2006 photograph), carried through at full height to a straight end. */
function gatePier(o, s, lod) {
  const r = pier / 2,
    steps = [1, 2, 4, 8][lod],
    { nose, tail, base } = P.pierSection,
    front = nose[0] + r;
  // Side faces, from the nose's shoulder to the tail.
  const side = [[front, base], [front, nose[1]], ...tail, [tail.at(-1)[0], base]];
  for (const w of [-1, 1])
    for (let i = 1; i < side.length - 1; i++)
      T(o, 'concrete', [side[0], side[i], side[i + 1]].map(([d, y]) => spot(s + w * r, d, y)), facing(w, 0), C.concrete);
  for (let i = 2; i < side.length; i++) {
    const [a, b] = [side[i - 1], side[i]];
    Q(o, 'concrete', [spot(s - r, ...a), spot(s + r, ...a), spot(s + r, ...b), spot(s - r, ...b)], facing(0, 1, i === 2 ? 9 : 1), C.concrete);
  }
  for (let i = 0; i < steps; i++) {
    const at = (j) => {
      const a = (Math.PI * j) / steps;
      return [s - r * Math.cos(a), front - r * Math.sin(a)];
    };
    const [a, b] = [at(i), at(i + 1)],
      out = facing((a[0] + b[0]) / 2 - s, (a[1] + b[1]) / 2 - front);
    // The lower part of the noses is stained by high water.
    Q(o, 'concrete', [spot(...a, base), spot(...b, base), spot(...b, L.stain), spot(...a, L.stain)], out, C.stained);
    Q(o, 'concrete', [spot(...a, L.stain), spot(...b, L.stain), spot(...b, nose[1]), spot(...a, nose[1])], out, C.concrete);
    T(o, 'concrete', [spot(s, front, nose[1]), spot(...a, nose[1]), spot(...b, nose[1])], [0, 1, 0], C.concrete);
  }
}

const { trunnion, radius, skin } = P.gateSection,
  sill = L.gateTop - D.gateHeight,
  gateAt = (y, r) => trunnion[0] - Math.sqrt(r * r - (y - trunnion[1]) ** 2);
export const gateEvidence = [];
function gate(o, left, lod) {
  const right = left + D.gateWidth,
    steps = [2, 3, 6, 12][lod],
    y = (i) => sill + (D.gateHeight * i) / steps;
  for (let i = 0; i < steps; i++)
    for (const [r, side] of [
      [radius, -1],
      [radius - skin, 1],
    ]) {
      const q = [
        spot(left, gateAt(y(i), r), y(i)),
        spot(right, gateAt(y(i), r), y(i)),
        spot(right, gateAt(y(i + 1), r), y(i + 1)),
        spot(left, gateAt(y(i + 1), r), y(i + 1)),
      ];
      Q(o, 'gate', q, facing(0, side), C.gate);
    }
  const top = (s, r) => spot(s, gateAt(L.gateTop, r), L.gateTop);
  Q(o, 'gate', [top(left, radius), top(right, radius), top(right, radius - skin), top(left, radius - skin)], [0, 1, 0], C.gate);
  if (lod < 2) return;
  // Two arms on each side carry the leaf back to its bearing on the pier; ribs stiffen it.
  for (const [edge, inset] of [
    [left, 1],
    [right, -1],
  ])
    for (const at of [sill + 3, L.gateTop - 2.8])
      beam(o, 'gate', spot(edge + inset * 2.6, gateAt(at, radius - skin), at), spot(edge + inset * 0.5, trunnion[0], trunnion[1]), 0.5, 0.5, C.steel);
  for (const at of [sill + 3, L.gateTop - 2.8])
    beam(o, 'gate', spot(left + 0.2, gateAt(at, radius - skin) + 0.3, at), spot(right - 0.2, gateAt(at, radius - skin) + 0.3, at), 0.6, 0.7, C.steel);
}

function gates(o, lod) {
  gateEvidence.length = 0;
  for (let i = 0; i <= D.gateCount; i++) gatePier(o, margin + pier / 2 + i * (pier + D.gateWidth), lod);
  // The outermost piers reach the side walls.
  const { nose, tail, base } = P.pierSection;
  for (const s of [0, length - margin])
    block(o, 'concrete', s, s + margin, nose[0] + pier / 2, tail.at(-1)[0], base, nose[1], C.concrete);
  for (let i = 0; i < D.gateCount; i++) {
    const left = margin + pier + i * (D.gateWidth + pier);
    gate(o, left, lod);
    gateEvidence.push({ index: i, left, right: left + D.gateWidth });
  }
}

/** The weir and the apron as one floor, with straight walls beside it. */
function chute(o, lod) {
  const weir = lod === 0 ? P.weir.filter((_, i) => i % 2 === 0 || i === P.weir.length - 1) : P.weir;
  for (let i = 1; i < weir.length; i++) {
    const [a, b] = [weir[i - 1], weir[i]];
    Q(o, 'concrete', [spot(0, ...a), spot(length, ...a), spot(length, ...b), spot(0, ...b)], [0, 1, 0], b[0] < 1 ? C.stained : C.concrete);
  }
  const { walls } = P;
  for (const [s, out] of [
    [0, -1],
    [length, 1],
  ]) {
    const back = s + out * walls.thickness;
    // Upstream: a high wall holds the bank beside the approach channel.
    block(o, 'concrete', Math.min(s, back), Math.max(s, back), walls.upstream, walls.deckEnd, L.approach - 1, L.deck - 0.05, C.concrete);
    // Downstream: one straight, level wall along the apron.
    block(o, 'concrete', Math.min(s, back), Math.max(s, back), walls.deckEnd, walls.end, L.floor - 2, walls.top, C.concrete);
  }
}

/** Rock faces from the floor, or from behind the walls, up to the ground at the edge of the opening. */
function rockCut(o, lod) {
  const rim = G.rim.filter((_, i) => lod > 1 || G.rim[i].keep || (lod === 1 && i % 2 === 0));
  const foot = ({ foot: [s, d, y] }) => spot(s, d, y),
    edge = ({ s, d, high: h, foot: f }) => spot(s, d, Math.max(h / 10 + 0.35, f[2])),
    outer = ({ out, low: h }) => spot(out[0], out[1], h / 10 - 2.5);
  const middle = spot(length / 2, 45, 0);
  for (let i = 1; i < rim.length; i++) {
    const [a, b] = [rim[i - 1], rim[i]],
      // Where a wall ends, the face behind it looks down the river.
      into = !a.channel === !b.channel ? sub(middle, foot(a)) : facing(0, 40),
      color = tint(C.cut, (noise(i, 31) - 0.5) * 0.05);
    into[1] = 6;
    Q(o, 'rock', [foot(a), foot(b), edge(b), edge(a)], into, color);
    Q(o, 'rock', [edge(a), edge(b), outer(b), outer(a)], [-into[0], 40, -into[2]], C.rock);
  }
  // Beyond the apron the floor runs on as rock to where the ground falls to it.
  const floor = rim.filter(({ channel }) => channel).map(({ foot: f }) => f);
  for (let i = 1; i < floor.length; i++) {
    const [a, b] = [floor[i - 1], floor[i]],
      apron = (f) => spot(f[0], P.walls.end, L.floor);
    Q(o, 'rock', [apron(a), apron(b), spot(...b), spot(...a)], [0, 1, 0], C.cut);
  }
}

function bridge(o, lod) {
  const w = D.bridgeWidth / 2,
    y = L.deck;
  block(o, 'concrete', 0, length, -w, w, y - 0.45, y, C.deck);
  block(o, 'road', 0.05, length - 0.05, -w + 1.9, w - 0.9, y - 0.1, y + 0.06, C.asphalt);
  for (const side of [-1, 1]) {
    const e = side * w;
    // An edge beam, a set-back girder below it and a bracket at every pier.
    block(o, 'concrete', 0, length, Math.min(e, e - side * 0.3), Math.max(e, e - side * 0.3), y - 1.15, y + 0.22, C.deck);
    if (lod > 0) block(o, 'gate', 0, length, Math.min(e - side * 0.9, e - side * 0.6), Math.max(e - side * 0.9, e - side * 0.6), y - 2.05, y - 0.4, C.gate);
    if (lod > 1)
      for (let i = 0; i <= D.gateCount; i++) {
        const s = margin + pier / 2 + i * (pier + D.gateWidth);
        block(o, 'concrete', s - 0.75, s + 0.75, Math.min(e + side * 0.12, e - side * 1.4), Math.max(e + side * 0.12, e - side * 1.4), y - 2.6, y + 0.05, C.deck);
      }
    if (lod > 1) beam(o, 'gate', spot(0, e + side * 0.12, y + 0.42), spot(length, e + side * 0.12, y + 0.42), 0.14, 0.14, C.steel);
  }
  // The girders rest on the piers.
  if (lod < 2) return;
  const fence = -w + 1.7;
  for (const h of [0.25, 1.7]) beam(o, 'gate', spot(0, fence, y + h), spot(length, fence, y + h), 0.05, 0.05, C.steel);
  const posts = lod > 2 ? 0.5 : 4;
  for (let s = 0; s <= length; s += posts) {
    const wide = lod < 3 || Math.round(s / posts) % 6 === 0 ? 0.045 : 0.018;
    for (const [d, sign] of [
      [fence - wide, -1],
      [fence + wide, 1],
    ])
      Q(o, 'gate', [spot(s - wide, d, y), spot(s + wide, d, y), spot(s + wide, d, y + 1.8), spot(s - wide, d, y + 1.8)], facing(0, sign), C.steel);
  }
  for (const h of [0.5, 0.95]) beam(o, 'gate', spot(0, w - 0.6, y + h), spot(length, w - 0.6, y + h), 0.08, 0.08, C.steel);
  for (let s = 2; s < length; s += 4) beam(o, 'gate', spot(s, w - 0.6, y), spot(s, w - 0.6, y + 1), 0.09, 0.09, C.steel);
  // Curved lamps lean out over the upstream edge; each gate has its winch behind the road.
  for (let i = 0; i < 8; i++) {
    const s = 10 + i * 19.8,
      path = [
        [fence + 0.2, 0],
        [fence + 0.2, 6.6],
        [fence, 7.5],
        [fence - 0.6, 8],
        [fence - 1.7, 8.1],
      ];
    for (let j = 1; j < path.length; j++)
      beam(o, 'gate', spot(s, path[j - 1][0], y + path[j - 1][1]), spot(s, path[j][0], y + path[j][1]), 0.12, 0.12, C.steel);
    block(o, 'gate', s - 0.16, s + 0.16, fence - 2.3, fence - 1.6, y + 8, y + 8.16, C.gate);
  }
  for (const { left, right } of gateEvidence)
    block(o, 'gate', (left + right) / 2 - 1.1, (left + right) / 2 + 1.1, w + 0.15, w + 1.6, y - 0.9, y + 0.75, C.gate);
}

/* ---------------------------------------------------------------- the whole */

export const partEvidence = [];
export function buildCopeton(target, _frame, lod = 3) {
  partEvidence.length = 0;
  let count = 0;
  const o = {
    addTriangle(slot, ref, points, normal, uv, color) {
      count++;
      target.addTriangle(slot, ref, points, normal, uv, color);
    },
    addQuad(slot, _ref, points, _normal, _uv, color) {
      Q(o, slot, points, null, color);
    },
    addConvexPolygon(slot, _ref, points, _normal, _uv, color) {
      for (let i = 1; i < points.length - 1; i++) T(o, slot, [points[0], points[i], points[i + 1]], null, color);
    },
  };
  for (const [id, make] of [
    ['rockfill-embankment', embankment],
    ['crest-and-bench-roads', crestRoad],
    ['gates-and-piers', gates],
    ['weir-apron-and-walls', chute],
    ['rock-cut', rockCut],
    ['spillway-bridge', bridge],
  ]) {
    const before = count;
    make(o, lod);
    partEvidence.push({ id, triangles: count - before });
  }
}
export const copetonSkyline = (o) => buildCopeton(o, null, 0),
  copetonDistrict = (o) => buildCopeton(o, null, 1),
  copetonStreet = (o) => buildCopeton(o, null, 2),
  copetonCloseup = (o) => buildCopeton(o, null, 3);

const look = [150, -45, 30],
  view = (s, d, y) => spot(s, d, y).map((v) => Math.round(v * 10) / 10),
  onDam = (s, d, y) => [plan(s, d)[0], y, plan(s, d)[1]].map((v) => Math.round(v * 10) / 10);
export const copetonModel = {
  id: 'copeton_dam',
  key: 'copeton_dam',
  cell: 'r6/r6e',
  title: 'Copeton Dam, New South Wales (2006)',
  wikidataId: 'Q5168547',
  category: 'dam',
  recipe: 'copeton-dam-model.mjs',
  progressLedger: 'qualla-002.PROGRESS.md',
  surfaces,
  build: buildCopeton,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'source-map-control',
  groundContactBasis: P.sectionBasis,
  brief: P.geometryBasis,
  camera: onDam(120, 560, 150),
  lookAt: look,
  mediumFiContext: {
    scale: 1.12,
    groundY: -120,
    far: 6500,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'gravel',
    'concrete_plain',
    'concrete_boardformed',
    'metal_painted',
  ],
  placement: P.placement,
  groundCutout: {
    minHeight: L.floor - 3,
    outline: G.rim.map(({ s, d }) => {
      const p = spot(s, d, 0);
      return [Math.round(p[0] * 1000) / 1000, Math.round(p[2] * 1000) / 1000];
    }),
    basis:
      'The spillway is a cut through the ridge west of the dam. The opening follows the top of its rock faces, which reach the ground of both viewer terrains. The embankment stands on the ground and needs no opening.',
  },
  qaCameras: [
    { name: 'whole-dam-from-downstream', position: onDam(120, 560, 150), lookAt: look },
    { name: 'spillway-gates-from-the-lake', position: view(-6, -34, 6), lookAt: view(95, 0, -14) },
    { name: 'spillway-from-downstream', position: view(40, 165, 22), lookAt: view(82, 10, -20) },
    { name: 'crest-road-and-rock-face', position: onDam(300, -11, 5), lookAt: onDam(420, -4, -1) },
    { name: 'downstream-face-and-bench-road', position: onDam(330, 290, -50), lookAt: onDam(430, 90, -48) },
    { name: 'left-abutment', position: onDam(-40, 60, 34), lookAt: onDam(150, 10, -14) },
    { name: 'right-abutment', position: onDam(1440, 90, 40), lookAt: onDam(1270, 0, -6) },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `whole-dam-${reviewLod}`,
    position: onDam(120, 560, 150),
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: 'content/worldgen/source/places/r6/r6e/copeton_dam/models/copeton-dam-model.mjs',
    level: 'skyline',
    export: 'copetonSkyline',
    errorMeters: 12,
    surfaces,
    authoredLevels: {
      district: { export: 'copetonDistrict', errorMeters: 5, surfaces },
      street: { export: 'copetonStreet', errorMeters: 1.6, surfaces },
      closeup: { export: 'copetonCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: P.limits,
  sourceLicense:
    'Original geometry under the repository license. Plan lines from OpenStreetMap (ODbL). Open photographs were used as reference only and are not part of the asset.',
};
