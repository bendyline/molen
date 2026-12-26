/**
 * Kurilpa Bridge, Brisbane. Model metres: y 0 is mean water level (Australian Height Datum 0), so the
 * ramp ends stand at the lidar ground of the two banks. Plan: OpenStreetMap ways 47346485
 * (centreline) and 507447690 (deck outline with its viewing platforms). Mast feet and heads, struts,
 * canopy and deck levels were solved from three open photographs taken from both sides.
 */
import {
  loft,
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  support: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  cable: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.1 },
  steel: { graph: 'metal_painted', slot: 'wall', roughness: 0.55, metallic: 0.08 },
  shade: { graph: 'metal_painted', slot: 'roof', roughness: 0.7, metallic: 0.08 },
};
const path = rgb('b4b0a6'),
  soffit = rgb('8e918f'),
  concrete = rgb('bcb4a4'),
  cap = rgb('bdb7aa'),
  white = rgb('dfe0da'),
  strand = rgb('b9bcba'),
  canopy = rgb('c9cbc6'),
  slat = rgb('aaa89d'),
  aqua = rgb('7fb5a8');

/** Centreline nodes of the mapped way, from the park at Kurilpa Point to Tank Street, with deck level. */
const plan = [
  [-128.4, 8.4], [-132.1, 2.8], [-135.2, -1], [-138.5, -4.4], [-142.1, -7.5], [-145.8, -10.3],
  [-149.8, -13], [-154.1, -15.3], [-157.8, -16.9], [-162.1, -17.9], [-166.8, -17.3], [-170.8, -14.9],
  [-173.6, -11.1], [-174.7, -6.6], [-174.1, -2], [-171.7, 2], [-167.8, 5.5], [-163.1, 8.7],
  [-159.2, 10.7], [-154.3, 12.7], [-150.4, 14.2], [-145.3, 15.8], [-140.6, 16.9], [-135.6, 17.5],
  [-133, 17.7], [-104, 17.7], [-76, 17.7], [-44, 17.7], [-12, 17.7], [20, 17.7], [52, 17.7],
  [75, 17.7], [97.5, 17.7], [110, 14.2], [122.6, 10.4], [135, 5.2], [147.5, 0], [159.9, -5.1],
  [166.7, -8.8], [174.7, -13.9],
];
const bank = 23; // first node of the straight crossing
const lengths = plan.map(() => 0);
for (let i = 1; i < plan.length; i++)
  lengths[i] =
    lengths[i - 1] + Math.hypot(plan[i][0] - plan[i - 1][0], plan[i][1] - plan[i - 1][1]);
/** Deck level: an even ramp up the loop, the photographed rise over the river, then down to the street. */
const levels = [
  [-135.6, 12.38], [-76, 13.4], [-12, 14.67], [52, 16.1], [97.5, 17.2], [112, 17.4],
  [124, 17.15], [147.5, 16.4], [174.7, 15.4],
];
function straightLevel(x) {
  const k = Math.max(1, levels.findIndex(([at]) => at >= x));
  const [a, ya] = levels[k - 1],
    [b, yb] = levels[k];
  return ya + ((yb - ya) * (x - a)) / (b - a);
}
const deckY = (i) =>
  i < bank ? 3.75 + ((12.38 - 3.75) * lengths[i]) / lengths[bank] : straightLevel(plan[i][0]);
const route = plan.map(([x, z], i) => [x, deckY(i), z]);

/** A closed convex solid from matching rings, turned so that its faces look out. */
function solid(out, slot, rings, color, capped = true) {
  let volume = 0;
  const c = rings.flat().reduce((s, p) => s.map((v, i) => v + p[i]), [0, 0, 0]);
  const middle = c.map((v) => v / (rings.length * rings[0].length));
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < rings[0].length; i++) {
      const k = (i + 1) % rings[0].length;
      const [a, b, d] = [rings[j - 1][i], rings[j - 1][k], rings[j][k]].map((p) =>
        p.map((v, axis) => v - middle[axis]),
      );
      volume +=
        a[0] * (b[1] * d[2] - b[2] * d[1]) -
        a[1] * (b[0] * d[2] - b[2] * d[0]) +
        a[2] * (b[0] * d[1] - b[1] * d[0]);
    }
  loft(out, slot, volume < 0 ? rings.map((r) => [...r].reverse()) : rings, color, { cap: capped });
}
/** Sweep a convex section of [sideways, up] points along a path with mitred joints. */
function sweep(out, slot, points, section, color) {
  const side = points.map((_, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[i],
      c = points[Math.min(points.length - 1, i + 1)];
    const u = normalize([b[0] - a[0], 0, b[2] - a[2]]),
      v = normalize([c[0] - b[0], 0, c[2] - b[2]]);
    const first = i === 0 ? v : u,
      second = i === points.length - 1 ? u : v;
    const n = normalize([-(first[2] + second[2]), 0, first[0] + second[0]]);
    const miter = 1 / Math.max(0.6, n[0] * -first[2] + n[2] * first[0]);
    return [n[0] * miter, n[2] * miter];
  });
  const rings = points.map(([x, y, z], i) =>
    section.map(([w, h]) => [x + side[i][0] * w, y + h, z + side[i][1] * w]),
  );
  const flip = turned(rings);
  const drawn = flip ? rings.map((r) => [...r].reverse()) : rings;
  loft(out, slot, drawn, color);
}
/** Whether the first segment of a sweep winds inward. */
function turned(rings) {
  const [a, b] = rings,
    middle = [...a, ...b].reduce((s, p) => s.map((v, i) => v + p[i]), [0, 0, 0]);
  const normal = normalFor(a[0], a[1], b[1]);
  const face = [a[0], a[1], b[1], b[0]].reduce((s, p) => s.map((v, i) => v + p[i] / 4), [0, 0, 0]);
  return (
    normal.reduce((s, v, i) => s + v * (face[i] - middle[i] / (a.length + b.length)), 0) < 0
  );
}
/** A round (or few-sided) bar between two points. */
function bar(out, slot, a, b, ra, rb, sides, color, capped = false) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const up = Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
  const u = normalize([
    axis[1] * up[2] - axis[2] * up[1],
    axis[2] * up[0] - axis[0] * up[2],
    axis[0] * up[1] - axis[1] * up[0],
  ]);
  const v = [
    axis[1] * u[2] - axis[2] * u[1],
    axis[2] * u[0] - axis[0] * u[2],
    axis[0] * u[1] - axis[1] * u[0],
  ];
  const ring = (p, r) =>
    Array.from({ length: sides }, (_, i) => {
      const t = ((i + 0.5) / sides) * Math.PI * 2;
      return p.map((n, k) => n + r * (Math.cos(t) * u[k] + Math.sin(t) * v[k]));
    });
  solid(out, slot, [ring(a, ra), ring(b, rb)], color, capped);
}
const block = (out, slot, [x0, y0, z0], [x1, y1, z1], color) =>
  solid(
    out,
    slot,
    [y0, y1].map((y) => [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ]),
    color,
  );
const prism = (out, slot, outline, y0, y1, color) =>
  solid(
    out,
    slot,
    [y0, y1].map((y) => outline.map(([x, z]) => [x, y, z])),
    color,
  );

/** The point of the deck a distance along the straight crossing, on one of its sides. */
const at = (x, side, up = 0) => [x, straightLevel(x) + up, 17.7 + side];

// Twenty masts: foot x, side (-1 upstream, 1 downstream), head. Solved from both river sides.
const masts = [
  [79, -1, [75.2, 37.1, 13.4], 0.36],
  [77.5, 1, [83, 35.8, 22], 0.36],
  [55.4, -1, [62.6, 44.4, 11], 0.5],
  [54, 1, [70, 41, 25.2], 0.5],
  [52.8, 1, [47.6, 43, 19.4], 0.5],
  [53.8, -1, [38.4, 40.4, 14.6], 0.5],
  [28.4, -1, [20.6, 37.8, 13.4], 0.38],
  [27.7, 1, [31.3, 33.5, 21.8], 0.36],
  [3.2, -1, [4.1, 34.2, 12], 0.36],
  [0.9, 1, [-6, 35.8, 19.4], 0.38],
  [-22.9, -1, [-28.2, 33.9, 11], 0.38],
  [-23.7, 1, [-19.4, 37.2, 23], 0.38],
  [-47.7, -1, [-41.4, 30.4, 14], 0.36],
  [-49.9, 1, [-55.2, 35.9, 21.2], 0.38],
  [-71.7, -1, [-57.7, 38.3, 11.6], 0.5],
  [-73.9, 1, [-69.7, 41.4, 22.9], 0.5],
  [-75.2, -1, [-82.6, 42.9, 12.8], 0.5],
  [-76.6, 1, [-93, 40, 24.4], 0.5],
  [-104.4, -1, [-96.8, 31.6, 10.6], 0.4],
  [-106.3, 1, [-113.8, 30.2, 21.4], 0.4],
];
// Level struts that hang across the deck in the cables, one under each head or pair of heads.
const struts = [-114, -97, -82, -69, -56.5, -41.5, -28, -20, -6, 4, 20.5, 31, 38.5, 46.5, 64, 74];

function portalPier(out, x, top, foot, wide, narrow, detail, offset = () => 0) {
  // A concrete frame across the bridge that narrows toward the ground, with a tapered opening.
  const slab = (z0, z1, y, t) => [
    [x + offset(y, z0) - t, y, z0],
    [x + offset(y, z0) + t, y, z0],
    [x + offset(y, z1) + t, y, z1],
    [x + offset(y, z1) - t, y, z1],
  ];
  const lintel = top - 2.4;
  const at2 = (y, k) => {
    const f = (y - foot) / (top - foot);
    return k * (narrow[1] + (wide[1] - narrow[1]) * f);
  };
  const thick = (y) => narrow[0] + ((wide[0] - narrow[0]) * (y - foot)) / (top - foot);
  if (detail === 0) {
    solid(out, 'support', [slab(17.7 - at2(foot, 1), 17.7 + at2(foot, 1), foot, thick(foot)),
      slab(17.7 - at2(top, 1), 17.7 + at2(top, 1), top, thick(top))], concrete);
    return;
  }
  for (const s of [-1, 1])
    solid(
      out,
      'support',
      [foot, lintel].map((y) => slab(17.7 + s * at2(y, 0.4), 17.7 + s * at2(y, 1), y, thick(y))),
      concrete,
    );
  solid(
    out,
    'support',
    [lintel, top].map((y) => slab(17.7 - at2(y, 1), 17.7 + at2(y, 1), y, thick(y))),
    concrete,
  );
}

function deckAndRails(out, detail) {
  const points = detail
    ? route
    : route.filter((_, i) => i >= bank + 1 || i % 4 === 0).filter((p) => ![-104, -44, 20].includes(p[0]));
  // The walking surface between two round edge beams.
  sweep(out, 'deck', points, [[-3.05, -0.3], [3.05, -0.3], [3.05, 0], [-3.05, 0]], path);
  for (const s of [-1, 1]) {
    const beam =
      detail === 2
        ? [[2.95, -0.75], [3.2, -1.1], [3.55, -0.95], [3.65, -0.4], [3.45, 0.06], [3.1, 0.08], [2.95, -0.2]]
        : [[2.95, -1], [3.6, -0.85], [3.6, 0.06], [2.95, 0.06]];
    sweep(out, 'steel', points, beam.map(([w, h]) => [s * w, h]), white);
    if (detail)
      sweep(
        out,
        'steel',
        points,
        [[3.28, 1.08], [3.4, 1.08], [3.4, 1.18], [3.28, 1.18]].map(([w, h]) => [s * w, h]),
        white,
      );
    if (detail === 2)
      sweep(
        out,
        'cable',
        points,
        [[3.31, 0.55], [3.37, 0.55], [3.37, 0.61], [3.31, 0.61]].map(([w, h]) => [s * w, h]),
        strand,
      );
  }
  if (detail < 2) return;
  walk(2.6, 0, (p, n) => {
    for (const s of [-1, 1]) {
      const b = [p[0] + n[0] * s * 3.34, p[1] + 0.02, p[2] + n[1] * s * 3.34];
      bar(out, 'steel', b, [b[0], b[1] + 1.1, b[2]], 0.05, 0.05, 4, white);
    }
  });
  // Cross trusses under the crossing.
  walk(6.4, 158, (p, n) => {
    if (p[0] > 172) return;
    bar(
      out,
      'steel',
      [p[0] - n[0] * 3.1, p[1] - 0.62, p[2] - n[1] * 3.1],
      [p[0] + n[0] * 3.1, p[1] - 0.62, p[2] + n[1] * 3.1],
      0.24,
      0.24,
      4,
      soffit,
    );
  });
}
/** Call back at even steps along the whole route with the point and its sideways direction. */
function walk(step, from, visit, to = lengths.at(-1)) {
  const n = Math.floor((to - from) / step);
  for (let k = 0; k <= n; k++) {
    const s = from + (k + 0.5) * step;
    if (s > to) return;
    const i = Math.max(1, lengths.findIndex((v) => v >= s)),
      f = (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
    const a = route[i - 1],
      b = route[i];
    const d = normalize([b[0] - a[0], 0, b[2] - a[2]]);
    visit(a.map((v, axis) => v + (b[axis] - v) * f), [-d[2], d[0]], s);
  }
}

function supports(out, detail) {
  portalPier(out, -76, 12.35, 1.4, [2.35, 4.5], [1.75, 3.5], detail);
  prism(
    out,
    'support',
    [[-82, 14.4], [-76, 10.2], [-70, 14.4], [-70, 21], [-76, 25.2], [-82, 21]],
    -5,
    2,
    cap,
  );
  // Keep the head under the masts. Skew the north legs along the bikeway and
  // batter them toward the gap between it and the first Riverside ramp.
  portalPier(out, 53, 15.1, -4, [2.5, 4.4], [1.5, 2.9], detail,
    (y, z) => 0.35 * (15.1 - y) + 0.42 * (z - 17.7));
  // End walls of the two side spans, then the columns of the ramps.
  block(out, 'support', [-134.6, 1.2, 14.4], [-131.6, 11.35, 21], concrete);
  block(out, 'support', [96, 8, 14.4], [99, 16.2, 21], concrete);
  if (detail === 0) return;
  const post = (i, ground, wide) => {
    const [x, y, z] = route[i],
      a = route[i - 1],
      b = route[i + 1];
    const d = normalize([b[0] - a[0], 0, b[2] - a[2]]),
      n = [-d[2], 0, d[0]];
    const ring = (h, w) =>
      [
        [-0.45, -w],
        [0.45, -w],
        [0.45, w],
        [-0.45, w],
      ].map(([u, v]) => [x + d[0] * u + n[0] * v, h, z + d[2] * u + n[2] * v]);
    solid(out, 'support', [ring(ground, wide * 0.6), ring(y - 0.28, wide)], concrete);
  };
  for (const i of [6, 9, 12, 15, 18, 21]) post(i, 0.8, 2.3);
  for (const i of [34, 36]) post(i, 9, 2.4);
  // The street end: a retaining block under the last metres.
  const [a, b] = [route.at(-3), route.at(-1)];
  const d = normalize([b[0] - a[0], 0, b[2] - a[2]]);
  solid(
    out,
    'support',
    [11, 14.9].map((h) =>
      [
        [-9, -2.9],
        [0, -2.9],
        [0, 2.9],
        [-9, 2.9],
      ].map(([u, v]) => [b[0] + d[0] * u - d[2] * v, h, b[2] + d[2] * u + d[0] * v]),
    ),
    concrete,
  );
}

function mastsAndCables(out, detail) {
  const sides = [3, 5, 8][detail];
  const wire = [0.11, 0.075, 0.05][detail];
  const line = (a, b) => bar(out, 'cable', a, b, wire, wire, 3, strand);
  masts.forEach(([x, side, head, r], n) => {
    const foot = at(x, side * 3.3, -0.35);
    const radius = detail === 0 ? r * 1.25 : r;
    bar(out, 'steel', foot, head, radius * 0.86, radius, sides, white, detail > 0);
    if (detail === 2) {
      const k = 0.55 / Math.hypot(...head.map((v, i) => v - foot[i]));
      const lower = head.map((v, i) => v - (v - foot[i]) * k);
      const tip = head.map((v, i) => v + (v - foot[i]) * k * 0.35);
      bar(out, 'steel', lower, tip, r * 1.22, r * 1.22, 8, white, true);
    }
    // Stays fan from the head to both deck edges, longer from the river piers.
    const reach = r > 0.45 ? [16, 27, 40] : [12, 23];
    const lean = head[0] > x ? 1 : -1;
    const stays =
      detail === 0
        ? [[-lean * reach.at(-1), side]]
        : [
            [-lean * reach[0], side],
            [-lean * reach[1], side],
            [lean * reach[0], side],
            ...(detail === 2 && reach[2] ? [[lean * reach[1], side], [-lean * reach[2], side]] : []),
            ...(detail === 2 ? [[lean * reach[0] * 0.55, -side]] : []),
          ];
    if (detail === 0 && n % 2) return;
    for (const [dx, s] of stays) {
      const to = Math.max(-131, Math.min(96, head[0] + dx));
      line(head, at(to, s * 3.3, 0.02));
    }
    if (detail) {
      const under = struts.reduce((a, b) =>
        Math.abs(b - head[0]) < Math.abs(a - head[0]) ? b : a,
      );
      for (const s of detail === 2 ? [-1, 1] : [side]) line(head, at(under, s * 9.2, 6.2));
    }
  });
  for (const x of struts) {
    bar(out, 'steel', at(x, -9.4, 6.2), at(x, 9.4, 6.2), 0.24, 0.24, [3, 4, 8][detail], white, detail > 0);
    if (detail === 2)
      for (const s of [-1, 1]) {
        line(at(x, s * 9.2, 6.2), at(Math.max(-131, x - 7), s * 3.3, 0.02));
        line(at(x, s * 9.2, 6.2), at(Math.min(96, x + 7), s * 3.3, 0.02));
      }
  }
}

function canopyAndScreens(out, detail) {
  // A narrow ribbon roof hung 3.4 m above the upstream half of the deck; on the loop it follows the inner side.
  const points = (detail ? route : route.filter((_, i) => i > bank || i % 4 === 0)).slice(
    detail ? 2 : 1,
    detail ? -7 : -6,
  );
  // Along the route the inner, upstream side lies to the left of the walk toward the city.
  sweep(
    out,
    'shade',
    points,
    [[-3.5, 3.3], [-0.7, 3.3], [-0.9, 3.55], [-3.3, 3.55]],
    canopy,
  );
  if (!detail) return;
  // Frames that carry the canopy on the ramp, then hangers from small tripods over the river.
  walk(
    [0, 12, 7.5][detail],
    12,
    (p, n) => {
      const post = (w) => [p[0] + n[0] * w, p[1], p[2] + n[1] * w];
      for (const w of [-3.75, 3.75]) {
        const b = post(w);
        bar(out, 'steel', b.with(1, p[1] - 0.6), b.with(1, p[1] + 3.75), 0.09, 0.09, 4, white);
      }
      bar(
        out,
        'steel',
        post(-3.8).with(1, p[1] + 3.72),
        post(3.8).with(1, p[1] + 3.72),
        0.1,
        0.1,
        4,
        white,
      );
    },
    lengths[bank] + 19,
  );
  if (detail === 2)
    for (let k = 0; k < 11; k++) {
      const x = -103.5 + k * 12.9;
      const top = at(x, -2.1, 7.3);
      for (const [dx, dz] of [[-1.3, -0.9], [1.3, -0.9], [1.3, 0.9], [-1.3, 0.9]])
        bar(out, 'steel', at(x + dx, -2.1 + dz, 3.5), top, 0.06, 0.06, 4, white);
    }
  // Slatted safety screens on both sides above the expressway and North Quay.
  const from = lengths[plan.findIndex(([x]) => x === 20)] + 11,
    to = lengths[34];
  walk(
    [0, 5, 1.6][detail],
    from,
    (p, n) => {
      for (const s of [-1, 1]) {
        const b = [p[0] + n[0] * s * 3.52, p[1] - 0.2, p[2] + n[1] * s * 3.52];
        bar(out, 'shade', b, [b[0], p[1] + 2.95, b[2]], 0.13, 0.13, 4, slat);
      }
    },
    to,
  );
  const top = route.slice(29, 35).map((p) => [...p]);
  top[0] = [31, straightLevel(31), 17.7];
  for (const s of [-1, 1])
    sweep(
      out,
      'steel',
      top,
      [[3.4, 2.9], [3.65, 2.9], [3.65, 3.08], [3.4, 3.08]].map(([w, h]) => [s * w, h]),
      white,
    );
}

function platforms(out, detail) {
  // The four viewing platforms of the mapped deck outline, with their sea-green glass fronts.
  const shapes = [
    [[-81, 14.35], [-82.9, 9.8], [-80.7, 6.4], [-77.3, 4.8], [-71.3, 7.9], [-68.2, 14.35]],
    [[-77.3, 21.05], [-73.6, 27.4], [-68.5, 29.8], [-64.4, 27.8], [-64.9, 21.05]],
    [[-43, 21.05], [-43, 25.5], [-36.2, 23.9], [-36.2, 21.05]],
    [[21.2, 21.05], [21.2, 25.7], [27.9, 24.1], [27.9, 21.05]],
  ];
  for (const [k, shape] of shapes.entries()) {
    const y = straightLevel(shape[1][0]);
    prism(out, 'cable', shape, y - 1.1, y + 0.03, aqua);
    if (!detail) continue;
    // Glass fence with posts along the open sides.
    for (let i = 0; i < shape.length - 1; i++) {
      const [x0, z0] = shape[i],
        [x1, z1] = shape[i + 1];
      const l = Math.hypot(x1 - x0, z1 - z0),
        nx = ((z1 - z0) / l) * 0.04,
        nz = (-(x1 - x0) / l) * 0.04;
      solid(
        out,
        'cable',
        [y + 0.03, y + 1.25].map((h) => [
          [x0 - nx, h, z0 - nz],
          [x1 - nx, h, z1 - nz],
          [x1 + nx, h, z1 + nz],
          [x0 + nx, h, z0 + nz],
        ]),
        aqua,
      );
    }
    if (k < 2) {
      // A flat shelter on two posts over the large platforms.
      const z = k ? 24.6 : 10.6,
        x = k ? -70.5 : -76.2;
      block(out, 'shade', [x - 4.4, y + 3.3, z - 2.2], [x + 4.4, y + 3.52, z + 2.2], slat);
      for (const s of [-1, 1])
        bar(out, 'steel', [x + s * 3, y, z], [x + s * 3, y + 3.32, z], 0.1, 0.1, 4, white);
    }
  }
}

function build(out, detail) {
  deckAndRails(out, detail);
  supports(out, detail);
  mastsAndCables(out, detail);
  canopyAndScreens(out, detail);
  platforms(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
