/** Tilted metal saucer with a glass dish, a spiral ramp and the planetarium sphere of the museum. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';

export const surfaces = {
  shell: { graph: 'metal_painted', slot: 'wall', roughness: 0.52, metallic: 0.16 },
  sphere: { graph: 'metal_painted', slot: 'wall', roughness: 0.42, metallic: 0.18 },
  ribs: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.8, metallic: 0 },
  footing: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  soffit: { graph: 'concrete_plain', slot: 'trim', roughness: 0.84, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.15 },
  gold: { graph: 'metal_painted', slot: 'trim', roughness: 0.4, metallic: 0.2 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.22, metallic: 0.14 },
};

const silver = [0.6, 0.61, 0.585];
const white = [0.83, 0.84, 0.84];
const graphite = [0.16, 0.165, 0.18];
const plaster = [0.7, 0.68, 0.64];
const gilt = [0.66, 0.47, 0.17];
const beige = [0.71, 0.68, 0.62];
const rampMetal = [0.77, 0.79, 0.81];
const parapetMetal = [0.6, 0.61, 0.62];
const sphereMetal = [0.36, 0.385, 0.425];
const deck = [0.66, 0.66, 0.64];
const concrete = [0.52, 0.51, 0.48];
const bandGlass = [0.11, 0.2, 0.23];
const dishGlass = [0.2, 0.34, 0.41];
const doorGlass = [0.09, 0.14, 0.17];
const strut = [0.72, 0.74, 0.75];
const shade = (color, amount) => color.map((channel) => channel * amount);
const lerp = (a, b, t) => a + (b - a) * t;
const tau = Math.PI * 2;
const foot = -1.3;

// The saucer in plan, and the two tilted planes of its widest and lowest edge. Both planes and the ratio
// between the edges are solved from four photographs. The plan itself follows the published drawings.
const heart = [-22.23, 10.5];
const saucerPlan = [
  [-73, 26],
  [-59, 49],
  [-38, 66],
  [-15, 69],
  [3, 63],
  [19, 54],
  [32, 40],
  [36, 18],
  [27, -9],
  [13, -31],
  [-4, -46],
  [-25, -53],
  [-51, -48],
  [-70, -34],
  [-79, -9],
].map(([x, z]) => [heart[0] + (x + 22) * 1.02, heart[1] + (z - 10) * 1.02]);
const brimHeight = (x, z) => 21.04 - 0.0735 * x - 0.0019 * z;
const lowerHeight = (x, z) => 10.1 - 0.0205 * x - 0.0159 * z;
const soffitHeight = (x, z) => lowerHeight(x, z) - 2;
const roofHeight = (x, z) => brimHeight(x, z) + 4.9;

const dish = { at: [-31, -11], radius: 20.6, glass: 20, core: 7.6, depth: 6.8 };
const oculus = { low: [16.8, 31.5], high: [17.4, 35.5], lowRadius: 5.1, highRadius: 4.6 };
const recess = { at: [19.5, 15.5], radius: 2.8 };
const globe = { at: [50.1, 10.25, -17], radius: 15 };
const terrace = { height: 7.6, glass: 18, inner: 21.4, outer: 22, top: 8.9 };

// Outer edge of the low wing: plan, top of the metal ramp, top of the ribbed wall. The heights between
// (44, 16) and (74, -39) are measured in three photographs. North of that the ramp keeps its slope.
const wing = [
  [27, 5, 0.1, 5.4],
  [33, 13, 0.1, 6],
  [44, 16.5, 0.2, 6.4],
  [56, 15.5, 1.3, 6.9],
  [66, 11.5, 2.45, 7.2],
  [74, 4, 3.3, 7.6],
  [79, -6, 3.85, 7.9],
  [81.5, -16, 4.4, 8.15],
  [80, -27, 5, 8.35],
  [74, -39, 5.7, 8.7],
  [63, -50, 6.6, 8.9],
  [45, -59, 7.6, 9],
  [20, -67, 8.4, 9.05],
  [-5, -70, 8.7, 9.1],
  [-28, -68, 8.7, 9.1],
  [-46, -60, 8.7, 9.1],
  [-59, -49, 8.7, 9.1],
  [-68, -36, 8.7, 9.1],
  [-69, -20, 8.7, 9.1],
  [-60, -8, 8.7, 9.1],
];
// Edge of the low roof below the saucer. The first two stretches are the glazed entrance.
const wingBack = [
  [-44, -16, 7.6],
  [-20, -16, 7.6],
  [0, 2, 7.2],
  [14, 3.6, 7],
];
const drumPlan = [
  [-66, -12],
  [-65, 6],
  [-61, 24],
  [-51, 41],
  [-36, 47],
  [-18, 38],
  [-4, 22],
  [2, 6],
  [0, -10],
  [-12, -30],
  [-36, -40],
  [-57, -32],
];

function spline(points, position, closed) {
  const size = points.length;
  const index = Math.floor(position);
  const t = position - index;
  const pick = (i) => points[closed ? (i + size) % size : Math.max(0, Math.min(size - 1, i))];
  const [a, b, c, d] = [pick(index - 1), pick(index), pick(index + 1), pick(index + 2)];
  return b.map(
    (value, axis) =>
      0.5 *
      (2 * value +
        (c[axis] - a[axis]) * t +
        (2 * a[axis] - 5 * value + 4 * c[axis] - d[axis]) * t * t +
        (3 * value - a[axis] - 3 * c[axis] + d[axis]) * t * t * t),
  );
}
const loop = (points, count) =>
  Array.from({ length: count }, (_, i) => spline(points, (i * points.length) / count, true));
const circle = ([x, z], radius, count, height) =>
  Array.from({ length: count }, (_, i) => {
    const angle = (tau * i) / count;
    const px = x + radius * Math.cos(angle);
    const pz = z - radius * Math.sin(angle);
    return [px, height(px, pz), pz];
  });

function triangle(out, slot, points, color, toward) {
  const [p, q, r] = points;
  const edge = (from, to) => Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  // Strips narrow to a line where the ramp starts.
  if (Math.min(edge(p, q), edge(q, r), edge(r, p)) < 0.004) return;
  let normal = normalFor(...points);
  if (normal[0] * toward[0] + normal[1] * toward[1] + normal[2] * toward[2] < 0) {
    points = [points[0], points[2], points[1]];
    normal = normalFor(...points);
  }
  const uv = Math.abs(normal[1]) > 0.7 ? ([x, , z]) => [x, z] : ([x, y, z]) => [x + z, y];
  out.addTriangle(slot, 'palette:#ffffff', points, normal, points.map(uv), color);
}
function panel(out, slot, [a, b, c, d], color, toward) {
  triangle(out, slot, [a, b, c], color, toward);
  triangle(out, slot, [a, c, d], color, toward);
}
/** Strip between two edges of the same length. `facing` gives the visible side at a point. */
function strip(out, slot, low, high, color, facing, closed = true) {
  const count = low.length;
  for (let i = 0; i < count - (closed ? 0 : 1); i++) {
    const j = (i + 1) % count;
    const tint = typeof color === 'function' ? color(i) : color;
    panel(out, slot, [low[i], low[j], high[j], high[i]], tint, facing(low[i], high[j]));
  }
}
const awayFrom =
  ([x, z], up = 0) =>
  (a, b) => [(a[0] + b[0]) / 2 - x, up, (a[2] + b[2]) / 2 - z];
const inTo =
  ([x, z], up = 0) =>
  (a, b) => [x - (a[0] + b[0]) / 2, up, z - (a[2] + b[2]) / 2];
const skyward = () => [0, 1, 0];
const downward = () => [0, -1, 0];

function plate(out, slot, rings, color, toward) {
  const points = rings.flat();
  const starts = [];
  let total = 0;
  for (const ring of rings.slice(0, -1)) {
    total += ring.length;
    starts.push(total);
  }
  const indices = earcut(
    points.flatMap(([x, , z]) => [x, z]),
    starts,
  );
  for (let i = 0; i < indices.length; i += 3)
    triangle(
      out,
      slot,
      [points[indices[i]], points[indices[i + 1]], points[indices[i + 2]]],
      color,
      toward,
    );
}

const scaled = (plan, size, height, shift = 0) =>
  plan.map(([x, z]) => {
    const px = heart[0] - 0.55 * shift + (x - heart[0]) * size;
    const pz = heart[1] - 3.23 * shift + (z - heart[1]) * size;
    return [px, height(px, pz), pz];
  });

function saucer(out, detail) {
  const { columns, rows, hole } = detail;
  const plan = loop(saucerPlan, columns);
  const around = awayFrom(heart);
  const brim = scaled(plan, 1, brimHeight);
  const lower = scaled(plan, 0.866, lowerHeight, 1);
  const soffitEdge = scaled(plan, 0.825, soffitHeight, 1);
  const bore = circle(oculus.low, oculus.lowRadius, hole, soffitHeight);
  const boreTop = circle(oculus.high, oculus.highRadius, hole, roofHeight);

  // Outward leaning metal shell. The panel joints run diagonally around it, so each row is shifted.
  const shell = Array.from({ length: rows + 1 }, (_, row) => {
    const t = row / rows;
    const swell = 0.014 * Math.sin(Math.PI * t);
    const turn = Math.floor(row * 0.6);
    const slip = row * 0.6 - turn;
    return lower.map((_, start) => {
      const i = (start + turn) % columns;
      const j = (i + 1) % columns;
      const at = (ring, axis) => lerp(ring[i][axis], ring[j][axis], slip);
      const x = lerp(at(lower, 0), at(brim, 0), t);
      const z = lerp(at(lower, 2), at(brim, 2), t);
      return [
        x + (x - heart[0]) * swell,
        lerp(at(lower, 1), at(brim, 1), t),
        z + (z - heart[1]) * swell,
      ];
    });
  });
  for (let row = 0; row < rows; row++)
    for (let i = 0; i < columns; i++) {
      const a = shell[row][i];
      const b = shell[row][(i + 1) % columns];
      const c = shell[row + 1][(i + 1) % columns];
      const d = shell[row + 1][i];
      const tone = rows > 2 ? 0.98 + 0.025 * ((i * 2 + row) % 3) : 1;
      const facing = around(a, c);
      triangle(out, 'shell', [a, b, d], shade(silver, tone), facing);
      triangle(out, 'shell', [b, c, d], shade(silver, rows > 2 ? tone - 0.02 : 1), facing);
    }

  strip(out, 'frame', soffitEdge, lower, graphite, (a, b) => [
    a[0] - heart[0],
    -30,
    b[2] - heart[1],
  ]);
  const shallow = detail.recess ? [circle(recess.at, recess.radius, 20, soffitHeight)] : [];
  plate(out, 'soffit', [soffitEdge, bore, ...shallow], plaster, [0, -1, 0]);
  if (detail.recess) {
    const cap = shallow[0].map(([x, y, z]) => [x, y + 0.5, z]);
    strip(out, 'soffit', shallow[0], cap, shade(plaster, 0.8), inTo(recess.at));
    plate(out, 'soffit', [cap], shade(plaster, 0.86), [0, -1, 0]);
  }

  // Thin window band under the overhanging edge of the white roof.
  const glassFoot = shell[rows].map(([x, y, z]) => [
    lerp(heart[0], x, 0.99),
    y,
    lerp(heart[1], z, 0.99),
  ]);
  const glassHead = glassFoot.map(([x, y, z]) => [x, y + 0.95, z]);
  const eave = shell[rows].map(([x, y, z]) => [x, y + 0.95, z]);
  strip(out, 'glass', glassFoot, glassHead, (i) => shade(bandGlass, i % 2 ? 1.12 : 0.92), around);
  if (rows > 1) {
    strip(out, 'frame', shell[rows], glassFoot, shade(silver, 0.8), skyward);
    strip(out, 'frame', glassHead, eave, shade(white, 0.7), downward);
  }
  const shoulders = detail.shoulders.map(([size, rise]) =>
    eave.map(([x, , z]) => {
      const px = lerp(heart[0], x, size);
      const pz = lerp(heart[1], z, size);
      return [px, brimHeight(px, pz) + rise, pz];
    }),
  );
  let edge = eave;
  for (const next of shoulders) {
    strip(
      out,
      'roof',
      edge,
      next,
      (i) => shade(white, i % 2 ? 0.985 : 1.015),
      (a, b) => {
        const side = around(a, b);
        return [side[0], 40, side[2]];
      },
    );
    edge = next;
  }

  const glassRim = circle(dish.at, dish.radius, detail.dish, roofHeight);
  plate(out, 'roof', [edge, glassRim, boreTop], shade(white, 0.97), [0, 1, 0]);
  strip(out, 'gold', bore, boreTop, (i) => shade(gilt, i % 2 ? 1.12 : 0.86), inTo(oculus.high));

  // The inverted dome: a glass bowl on a triangular grid with a closed middle.
  const bowl = (x, z) => {
    const share = Math.hypot(x - dish.at[0], z - dish.at[1]) / dish.glass;
    return roofHeight(x, z) - 0.35 - dish.depth * Math.max(0, 1 - share * share);
  };
  const rings = detail.bowl.map((radius, k) =>
    circle(dish.at, radius, detail.dish, bowl).map((point, i, all) => {
      if (k % 2 === 0) return point;
      const next = all[(i + 1) % all.length];
      return point.map((value, axis) => (value + next[axis]) / 2);
    }),
  );
  strip(out, 'frame', rings[0], glassRim, white, (a, b) => {
    const side = inTo(dish.at)(a, b);
    return [side[0], 12, side[2]];
  });
  for (let k = 0; k < rings.length - 1; k++)
    for (let i = 0; i < detail.dish; i++) {
      const j = (i + 1) % detail.dish;
      const [outer, inner] = [rings[k], rings[k + 1]];
      const faces =
        k % 2 === 0
          ? [
              [outer[i], outer[j], inner[i]],
              [inner[i], inner[j], outer[j]],
            ]
          : [
              [outer[i], outer[j], inner[j]],
              [inner[i], inner[j], outer[i]],
            ];
      for (const [n, face] of faces.entries()) {
        triangle(out, 'glass', face, shade(dishGlass, n ? 0.9 : 1.08), [0, 1, 0]);
        if (!detail.struts) continue;
        const raised = face.map(([x, y, z]) => [x, y + 0.12, z]);
        for (const [from, to] of [
          [raised[0], raised[2]],
          [raised[1], raised[2]],
        ].slice(0, n ? 1 : 2)) {
          const run = [to[0] - from[0], to[2] - from[2]];
          const size = 0.14 / Math.hypot(...run);
          const dx = -run[1] * size;
          const dz = run[0] * size;
          panel(
            out,
            'frame',
            [
              [from[0] - dx, from[1], from[2] - dz],
              [from[0] + dx, from[1], from[2] + dz],
              [to[0] + dx, to[1], to[2] + dz],
              [to[0] - dx, to[1], to[2] - dz],
            ],
            strut,
            [0, 1, 0],
          );
        }
      }
    }
  plate(out, 'roof', [rings.at(-1)], shade(silver, 0.86), [0, 1, 0]);
}

/** Cast wall with an upright rib on every joint. */
function ribbed(out, low, high, depth, facing, color, closed) {
  const count = low.length;
  for (let i = 0; i < count - (closed ? 0 : 1); i++) {
    const j = (i + 1) % count;
    const side = facing(low[i], high[j]);
    panel(
      out,
      'ribs',
      [low[i], low[j], high[j], high[i]],
      shade(color, i % 5 === 2 ? 0.975 : 1),
      side,
    );
    if (!depth || high[i][1] - low[i][1] < 0.8) continue;
    const size = depth / Math.hypot(side[0], side[2]);
    const along = (from, to, share, off) => [
      lerp(from[0], to[0], share) + side[0] * size * off,
      lerp(from[1], to[1], share),
      lerp(from[2], to[2], share) + side[2] * size * off,
    ];
    const rib = (share, off) => [
      along(low[i], low[j], share, off),
      along(high[i], high[j], share, off),
    ];
    const [a, b, c, d] = [rib(0, -0.1), rib(0.05, 1), rib(0.2, 1), rib(0.25, -0.1)];
    const back = [low[i][0] - low[j][0], 0, low[i][2] - low[j][2]];
    panel(out, 'ribs', [a[0], b[0], b[1], a[1]], shade(color, 0.86), back);
    panel(out, 'ribs', [b[0], c[0], c[1], b[1]], shade(color, 1.05), side);
    panel(
      out,
      'ribs',
      [c[0], d[0], d[1], c[1]],
      shade(color, 0.86),
      back.map((value) => -value),
    );
  }
}

function lowWing(out, detail) {
  const steps = detail.wing;
  const span = wing.length - 1;
  const samples = Array.from({ length: steps + 1 }, (_, i) =>
    spline(wing, Math.min(span - 1e-9, (i * span) / steps), false),
  );
  const outward = samples.map((_, i) => {
    const a = samples[Math.max(0, i - 1)];
    const b = samples[Math.min(steps, i + 1)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // The edge runs counterclockwise as seen from above, west to south to east.
    return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  });
  const edge = (inset, height) =>
    samples.map((sample, i) => {
      const [x, z] = sample;
      const amount = inset(sample, i);
      return [x - outward[i][0] * amount, height(sample, i), z - outward[i][1] * amount];
    });
  const ramp = ([, , rise]) => Math.max(0.1, Math.min(8.7, rise));
  const crest = (sample) => Math.max(sample[3], ramp(sample) + 0.35);
  const walk = (sample, i) => Math.min(1, Math.max(0, (i / steps) * span - 1.6) / 3.2) * 5.2;
  const base = edge(
    () => 0,
    () => foot,
  );
  const rampTop = edge((sample, i) => Math.min(walk(sample, i) * 0.4, ramp(sample) * 0.27), ramp);
  const wallFoot = edge(walk, ramp);
  const wallHead = edge(
    (sample, i) => walk(sample, i) + (crest(sample) - ramp(sample)) * 0.42,
    crest,
  );
  const facing = (a) => {
    let best = 0;
    let least = Infinity;
    for (const [i, sample] of samples.entries()) {
      const far = Math.hypot(sample[0] - a[0], sample[1] - a[2]);
      if (far < least) [best, least] = [i, far];
    }
    return [outward[best][0], 0.2, outward[best][1]];
  };
  // Overlapping scales of the ramp cladding: long tones that climb with the ramp.
  const rows = detail.scales ? 3 : 1;
  const rowEdge = (t) =>
    rampTop.map((top, i) => top.map((value, axis) => lerp(base[i][axis], value, t)));
  for (let row = 0; row < rows; row++)
    strip(
      out,
      'shell',
      rowEdge(row / rows),
      rowEdge((row + 1) / rows),
      (i) => shade(rampMetal, rows === 1 ? 0.975 : (i + row * 2) % 6 < 3 ? 0.94 : 1.01),
      facing,
      false,
    );
  strip(out, 'roof', rampTop, wallFoot, deck, skyward, false);
  ribbed(
    out,
    wallFoot,
    wallHead,
    detail.ribs,
    facing,
    detail.ribs ? beige : shade(beige, 0.93),
    false,
  );

  const centre = [globe.at[0], globe.at[2]];
  const back = wingBack.map(([x, z, y]) => [x, y, z]);
  const rim = circle(centre, terrace.outer, detail.terrace, () => terrace.height);
  // Behind the wall the roof lies lower, except in the west where the wall is lower than the terrace.
  let shelf = wallHead;
  if (detail.scales) {
    const top = edge(
      (sample, i) => walk(sample, i) + (crest(sample) - ramp(sample)) * 0.42 + 0.7,
      crest,
    );
    shelf = top.map(([x, y, z]) => [x, Math.min(y, terrace.height), z]);
    strip(out, 'ribs', wallHead, top, shade(beige, 1.02), skyward, false);
    strip(out, 'ribs', shelf, top, shade(beige, 0.9), (a, b) => facing(a, b).map((v) => -v), false);
  }
  plate(out, 'roof', [[...shelf, ...back], rim], deck, [0, 1, 0]);

  // Closing walls below the saucer: the north end, the hidden back and the glazed entrance.
  const down = ([x, , z]) => [x, foot, z];
  const last = [base.at(-1), rampTop.at(-1), wallFoot.at(-1), wallHead.at(-1)];
  panel(out, 'footing', [last[0], down(last[3]), last[3], last[1]], concrete, [-1, 0, 0.4]);
  triangle(out, 'footing', [last[1], last[2], last[3]], concrete, [-1, 0, 0.4]);
  const chain = [shelf.at(-1), ...back, shelf[0]];
  for (let i = 0; i < chain.length - 1; i++) {
    const [a, b] = [chain[i], chain[i + 1]];
    const toward = [a[2] - b[2], 0, b[0] - a[0]];
    if (i < 3) {
      panel(out, 'ribs', [down(a), down(b), b, a], shade(beige, 0.9), toward);
      continue;
    }
    const lift = ([x, , z]) => [x, soffitHeight(x, z) + 0.05, z];
    const floor = ([x, , z]) => [x, 0.12, z];
    panel(out, 'footing', [down(a), down(b), floor(b), floor(a)], concrete, toward);
    panel(out, 'glass', [floor(a), floor(b), lift(b), lift(a)], doorGlass, toward);
    const behind = toward.map((value) => -value);
    const gap = 0.15 / Math.hypot(...behind);
    const inner = ([x, y, z]) => [x + behind[0] * gap, y, z + behind[2] * gap];
    panel(
      out,
      'ribs',
      [inner(a), inner(b), inner(lift(b)), inner(lift(a))],
      shade(beige, 0.8),
      behind,
    );
    if (!detail.recess) continue;
    const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const parts = Math.round(length / 2.6);
    for (let k = 0; k <= parts; k++) {
      const at = (t, y, off) => [
        lerp(a[0], b[0], t) + (toward[0] / length) * off,
        y,
        lerp(a[2], b[2], t) + (toward[2] / length) * off,
      ];
      const t = Math.min(k / parts, 1 - 0.09 / length);
      const u = t + 0.09 / length;
      const top = Math.min(lift(a)[1], lift(b)[1]) - 0.02;
      panel(
        out,
        'frame',
        [at(t, 0.12, 0.08), at(u, 0.12, 0.08), at(u, top, 0.08), at(t, top, 0.08)],
        graphite,
        toward,
      );
    }
  }

  // Round terrace with its metal parapet, and the ring of roof glass around the sphere.
  const level = (radius, height) => circle(centre, radius, detail.terrace, () => height);
  const outTop = level(terrace.outer, terrace.top);
  const inTop = level(terrace.inner, terrace.top);
  const inFoot = level(terrace.inner, terrace.height);
  const lightEdge = level(terrace.glass, terrace.height);
  const outFoot = level(terrace.outer, terrace.height - 1.6);
  strip(
    out,
    'frame',
    outFoot,
    outTop,
    (i) => shade(parapetMetal, detail.scales && i % 2 ? 0.95 : 1.02),
    awayFrom(centre),
  );
  strip(out, 'frame', outTop, inTop, shade(parapetMetal, 1.1), skyward);
  strip(out, 'frame', inFoot, inTop, parapetMetal, inTo(centre));
  strip(out, 'roof', inFoot, lightEdge, deck, skyward);
  const collar = level(13.2, terrace.height);
  strip(out, 'glass', lightEdge, collar, (i) => shade(bandGlass, i % 3 ? 1 : 1.6), skyward);

  planetarium(out, detail);
}

/** Sphere of perforated metal on a triangular grid, from just below the roof glass to the top. */
function planetarium(out, { globeColumns, globeRows }) {
  const { at, radius } = globe;
  const start = Math.asin((terrace.height - 0.4 - at[1]) / radius);
  const ring = (row) => {
    const lift = lerp(start, Math.PI / 2, row / globeRows);
    return Array.from({ length: globeColumns }, (_, i) => {
      const angle = (-tau * (i + (row % 2) / 2)) / globeColumns;
      return [
        at[0] + radius * Math.cos(lift) * Math.cos(angle),
        at[1] + radius * Math.sin(lift),
        at[2] + radius * Math.cos(lift) * Math.sin(angle),
      ];
    });
  };
  const outside = (face) => {
    const mean = (axis) => (face[0][axis] + face[1][axis] + face[2][axis]) / 3 - at[axis];
    return [mean(0), mean(1), mean(2)];
  };
  const many = globeColumns > 24;
  for (let row = 0; row < globeRows; row++) {
    const low = ring(row);
    const high = ring(row + 1);
    for (let i = 0; i < globeColumns; i++) {
      const j = (i + 1) % globeColumns;
      const shifted = row % 2;
      const upright = [low[i], low[j], high[shifted ? j : i]];
      triangle(
        out,
        'sphere',
        upright,
        shade(sphereMetal, many ? 0.93 + 0.05 * ((i + row) % 3) : 0.98),
        outside(upright),
      );
      if (row === globeRows - 1) continue;
      const hanging = [high[i], high[j], low[shifted ? i : j]];
      triangle(
        out,
        'sphere',
        hanging,
        shade(sphereMetal, many ? 0.9 + 0.05 * ((i + 2 * row) % 3) : 0.98),
        outside(hanging),
      );
    }
  }
}

function drum(out, detail) {
  const plan = loop(drumPlan, detail.drum);
  const heartOfDrum = [-32, 4];
  const wide = (x, value, centre) => centre + (value - centre) * x;
  const head = plan.map(([x, z]) => [x, soffitHeight(x, z) + 0.05, z]);
  const low = plan.map(([x, z]) => [
    wide(1.055, x, heartOfDrum[0]),
    foot,
    wide(1.07, z, heartOfDrum[1]),
  ]);
  ribbed(
    out,
    low,
    head,
    detail.ribs,
    awayFrom(heartOfDrum, 0),
    detail.ribs ? shade(beige, 0.96) : shade(beige, 0.9),
    true,
  );
}

const details = {
  master: {
    columns: 96,
    rows: 7,
    hole: 28,
    dish: 36,
    bowl: [20, 17.6, 15.1, 12.6, 10.1, 7.6],
    struts: true,
    recess: true,
    shoulders: [
      [0.985, 2.4],
      [0.96, 3.75],
      [0.925, 4.6],
      [0.88, 4.9],
    ],
    wing: 190,
    scales: true,
    ribs: 0.22,
    terrace: 64,
    globeColumns: 40,
    globeRows: 13,
    drum: 132,
  },
  district: {
    columns: 48,
    rows: 3,
    hole: 16,
    dish: 24,
    bowl: [20, 14, 7.6],
    shoulders: [
      [0.97, 3.3],
      [0.88, 4.9],
    ],
    wing: 76,
    scales: true,
    ribs: 0,
    terrace: 32,
    globeColumns: 26,
    globeRows: 8,
    drum: 32,
  },
  skyline: {
    columns: 24,
    rows: 1,
    hole: 8,
    dish: 12,
    bowl: [20, 7.6],
    shoulders: [[0.92, 4.9]],
    wing: 32,
    scales: false,
    ribs: 0,
    terrace: 16,
    globeColumns: 16,
    globeRows: 5,
    drum: 14,
  },
};

function museum(out, detail) {
  saucer(out, detail);
  drum(out, detail);
  lowWing(out, detail);
}

export const buildMaster = (out) => museum(out, details.master);
export const buildDistrict = (out) => museum(out, details.district);
export const buildSkyline = (out) => museum(out, details.skyline);
