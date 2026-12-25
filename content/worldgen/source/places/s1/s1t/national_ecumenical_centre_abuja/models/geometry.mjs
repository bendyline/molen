import {
  beam,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.88 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.8 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.66 },
  glass: { slot: 'window', localRef: 'palette:#3c4a4a', roughness: 0.42 },
};
const C = {
  cream: rgb('ddd3b8'),
  shade: rgb('c2b698'),
  frame: rgb('e6dec8'),
  stone: rgb('8a6f62'),
  paving: rgb('a79f8f'),
  ochre: rgb('c39a5a'),
  ochreShade: rgb('b48b4e'),
  tile: rgb('bd8f58'),
  brown: rgb('7c5444'),
  metal: rgb('6f7775'),
  seam: rgb('808886'),
  beam: rgb('d2b483'),
  navy: rgb('2f3642'),
  tower: rgb('a69f8c'),
  towerLight: rgb('d3cbb0'),
  screen: rgb('6d6a5e'),
  dark: rgb('2c3231'),
  glass: rgb('3b4744'),
  stained: [rgb('46564f'), rgb('4e5147'), rgb('404c4b')],
};

// Seven photographs were fitted together as cameras over the mapped plan. Heights are meters above
// the ground datum; see reference-rights/open-review.md for the fit and its spread.
const BOTTOM = -4.2;
const FLOOR = 2.5;
const ENTRY = 0.4;
const PLINTH = 2.1;
const TIP = 20.6;
const EAVE = 17.4;
const RIDGE = 31.2;
const VALLEY = 28.3;
const spine = 2.55;

const add = (p, q) => p.map((v, i) => v + q[i]);
const lerp = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
const dot = (p, q) => p.reduce((sum, v, i) => sum + v * q[i], 0);

/** One flat triangle, wound so that it looks toward `look`. */
function tri(out, role, points, look, color) {
  const n = normalFor(...points);
  const away = dot(n, look) < 0;
  out.addTriangle(
    role,
    'palette:#ffffff',
    away ? points.toReversed() : points,
    away ? n.map((v) => -v) : n,
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    color,
  );
}
/** Four corners, split so that a twisted face stays closed. Corners that meet are left out. */
function face(out, role, [a, b, c, d], look, color) {
  const size = (p, q, r) =>
    Math.hypot(
      ...[0, 1, 2].map((i) => {
        const [j, k] = [(i + 1) % 3, (i + 2) % 3];
        return (q[j] - p[j]) * (r[k] - p[k]) - (q[k] - p[k]) * (r[j] - p[j]);
      }),
    );
  if (size(a, b, c) > 1e-3) tri(out, role, [a, b, c], look, color);
  if (size(a, c, d) > 1e-3) tri(out, role, [a, c, d], look, color);
}

// Both long sides from the front corner to the rear, in the order of the mapped outline. A fin is
// a point that stands out; a valley has one or two points. `side` is +1 on the west, -1 east.
const sides = [
  {
    side: 1,
    tip: 29.6,
    eave: 28.4,
    back: 28.7,
    corner: [32.33, 43.27],
    fins: [
      [38.62, 37.54],
      [37.96, 26.83],
      [37.47, 16.93],
      [38.11, -3.18],
      [38.76, -23.3],
      [39.08, -33.36],
      [39.32, -43.83],
    ],
    valleys: [
      [[32.24, 32.23]],
      [[32.32, 22.01]],
      [
        [32.8, 11.7],
        [32.64, 1.32],
      ],
      [
        [33.2, -8.58],
        [33.61, -18.23],
      ],
      [[33.93, -28.29]],
      [[34.42, -38.59]],
    ],
    end: [33.84, -48.9],
    front: [[15.2, 66.05]],
    rear: [
      [34.17, -53.64, 12],
      [28.11, -58.38, 6.5],
    ],
  },
  {
    side: -1,
    tip: -24.5,
    eave: -23.3,
    back: -23.6,
    corner: [-29.26, 42.64],
    fins: [
      [-34.08, 36.59],
      [-33.43, 26.04],
      [-33.11, 15.98],
      [-32.22, -3.97],
      [-31.57, -24.09],
      [-31.17, -34.8],
      [-30.52, -44.29],
    ],
    valleys: [
      [[-28.61, 31.03]],
      [[-28.37, 20.56]],
      [
        [-27.71, 11.07],
        [-27.47, 0.6],
      ],
      [
        [-27.72, -9.13],
        [-27.24, -19.43],
      ],
      [[-27.57, -29.57]],
      [[-27, -39.47]],
    ],
    end: [-29.9, -49.6],
    front: [
      [-19.51, 65.78, 5],
      [-15.2, 66.05],
    ],
    rear: [[-22.5, -59, 7.5]],
  },
];
const crest = { x: 0, y: 38.3, z: 65.7, half: 15.2, foot: ENTRY };
const rearCrest = { x: 2.8, y: 34.5, z: -59.05, half: 12.6, foot: ENTRY };
const frontMeet = [spine, 28.6, 46.6];
const rearMeet = [spine, 28.4, -49.6];

const tipOf = (s, i) => [s.tip, TIP, s.fins[i][1]];
const eaveOf = (s, [, z]) => [s.eave, EAVE, z];

/**
 * A wall that rises from a line of feet to a line of heads. The points of the fins lean all the way;
 * beside the arches, `steep` meters along, the lower wall stands nearly upright.
 */
function leaning(feet, heads, steep) {
  const at = [0];
  for (let i = 1; i < feet.length; i++)
    at.push(at[i - 1] + Math.hypot(feet[i][0] - feet[i - 1][0], feet[i][1] - feet[i - 1][1]));
  const length = at.at(-1);
  const find = (u) => {
    let i = 1;
    while (i < at.length - 1 && u > at[i]) i++;
    const t = (u - at[i - 1]) / (at[i] - at[i - 1]);
    return [lerp(feet[i - 1], feet[i], t), lerp(heads[i - 1], heads[i], t)];
  };
  return {
    stops: at,
    length,
    top: (u) => find(u)[1][1],
    point(u, y) {
      const [[x, z], [hx, hy, hz]] = find(u);
      const bend = steep ? 1 + Math.min(1, u / steep, (length - u) / steep) : 1;
      const t = Math.max(0, (y - FLOOR) / (hy - FLOOR)) ** bend;
      return [x + (hx - x) * t, y, z + (hz - z) * t];
    },
  };
}
/** Meters of wall on either side of a fin's point before the arch begins. */
const foot = 4;
/** Height of a pointed arch over its springing: two arcs, each about the opposite foot. */
const ogive = (r) => Math.sqrt(Math.max(0, (4 - (1 + r) ** 2) / 3));

/** One bay: two half fins, the pointed arch between them, and the recess with its window. */
function bay(out, detail, s, i) {
  const look = [s.side, 0, 0];
  const between = s.valleys[i];
  const wall = leaning(
    [s.fins[i], ...between, s.fins[i + 1]],
    [tipOf(s, i), ...between.map((v) => eaveOf(s, v)), tipOf(s, i + 1)],
    detail > 0 ? foot : 0,
  );
  const wide = between.length > 1;
  const middle = wide ? wall.length / 2 : wall.stops[1];
  const half = [middle - foot, wall.length - foot - middle];
  const spring = FLOOR + (wide ? 3.6 : 4.6);
  const apex = 12.9;
  const steps = [1, 3, 6, 9][detail] + (wide ? 1 : 0);
  const arch = [];
  for (const way of [-1, 1])
    for (let k = way < 0 ? steps : 1; way < 0 ? k >= 0 : k <= steps; k += way) {
      const r = Math.sin((Math.PI / 2) * (k / steps));
      const u = middle + way * half[way < 0 ? 0 : 1] * r;
      arch.push([u, spring + (apex - spring) * ogive(r)]);
    }
  // The wall over the opening, with stops on the folds of the valley.
  const cuts = [...arch];
  for (const stop of wall.stops.slice(1, -1))
    if (!cuts.some(([u]) => Math.abs(u - stop) < 1e-6)) {
      const j = cuts.findIndex(([u]) => u > stop);
      const [[u0, y0], [u1, y1]] = [cuts[j - 1], cuts[j]];
      cuts.splice(j, 0, [stop, y0 + ((y1 - y0) * (stop - u0)) / (u1 - u0)]);
    }
  for (let j = 1; j < cuts.length; j++) {
    const [[u0, y0], [u1, y1]] = [cuts[j - 1], cuts[j]];
    face(
      out,
      'concrete',
      [
        wall.point(u0, y0),
        wall.point(u1, y1),
        wall.point(u1, wall.top(u1)),
        wall.point(u0, wall.top(u0)),
      ],
      look,
      C.cream,
    );
  }
  for (const [u0, u1] of [
    [0, foot],
    [wall.length - foot, wall.length],
  ])
    fin(out, detail, wall, u0, u1, look, u0 === 0, detail > 0 ? spring : 0);
  // The recess: sides that run back from the arch, a plain rear wall, a pointed window.
  const jamb = (u) =>
    detail === 0
      ? [[u, FLOOR]]
      : [
          [u, FLOOR],
          [u, FLOOR + PLINTH],
        ];
  const opening = [...jamb(arch[0][0]), ...arch, ...jamb(arch.at(-1)[0]).toReversed()];
  const front = opening.map(([u, y]) => wall.point(u, y));
  const rear = front.map(([, y, z]) => [s.back, y, z]);
  const center = [s.back, 6, wall.point(middle, 6)[2]];
  for (let j = 1; j < front.length; j++) {
    const mid = lerp(front[j - 1], rear[j], 0.5);
    const inward = center.map((v, k) => (k === 0 ? 0 : v - mid[k]));
    face(out, 'concrete', [front[j - 1], front[j], rear[j], rear[j - 1]], inward, C.shade);
  }
  for (let j = 2; j < rear.length - 1; j++) {
    const low = (p) => [p[0], FLOOR, p[2]];
    face(out, 'concrete', [low(rear[j - 1]), low(rear[j]), rear[j], rear[j - 1]], look, C.shade);
  }
  const places = detail === 0 ? [] : wide ? [-4.2, 0, 4.2] : [0];
  for (const [n, dz] of places.entries())
    window(out, detail, s, center[2] + dz, dz === 0 && wide ? 1.9 : 1.6, wide ? 6.4 : 6, i + n);
  if (detail < 2) return;
  // A raised band follows the arch.
  const swell = (u, y) => [
    middle + (u - middle) * 1.1,
    y <= FLOOR ? y : y + 0.62 * ((y - FLOOR) / (apex - FLOOR)),
  ];
  for (let j = 1; j < opening.length; j++) {
    const [p, q] = [opening[j - 1], opening[j]];
    const near = (u, y) => add(wall.point(u, y), [s.side * 0.14, 0, 0]);
    face(
      out,
      'trim',
      [near(...p), near(...q), near(...swell(...q)), near(...swell(...p))],
      look,
      C.frame,
    );
  }
}
/** The broad foot of a fin on its brown plinth, with a row of slits that rise toward the arch. */
function fin(out, detail, wall, u0, u1, look, first, spring) {
  const mid = FLOOR + PLINTH;
  const strip = (role, low, high, color) =>
    face(
      out,
      role,
      [
        wall.point(u0, low(u0)),
        wall.point(u1, low(u1)),
        wall.point(u1, high(u1)),
        wall.point(u0, high(u0)),
      ],
      look,
      color,
    );
  const foot = () => (detail === 0 ? FLOOR : mid);
  if (spring) strip('concrete', foot, () => spring, C.cream);
  strip('concrete', spring ? () => spring : foot, wall.top, C.cream);
  if (detail === 0) return;
  strip(
    'base',
    () => FLOOR,
    () => mid,
    C.stone,
  );
  if (detail < 2) return;
  for (const [n, height] of [0.9, 2.6, 4].entries()) {
    const reach = 1.2 + n * 0.85;
    const u = first ? u0 + reach : u1 - reach;
    const at = (du, y) => add(wall.point(u + du, y), [look[0] * 0.09, 0, 0]);
    const low = FLOOR + 0.5;
    const cuts = [low, mid, low + height].filter((y) => y <= low + height);
    for (let k = 1; k < cuts.length; k++)
      face(
        out,
        'glass',
        [at(-0.12, cuts[k - 1]), at(0.12, cuts[k - 1]), at(0.12, cuts[k]), at(-0.12, cuts[k])],
        look,
        C.dark,
      );
  }
}
/** A pointed leaded window on the rear wall of a recess. */
function window(out, detail, s, z, half, height, tint) {
  const x = s.back + s.side * 0.07;
  const look = [s.side, 0, 0];
  const spring = height * 0.55;
  const count = [1, 2, 4, 6][detail];
  const edge = (r) => FLOOR + 0.3 + spring + (height - spring) * ogive(Math.abs(r));
  const rs = Array.from({ length: 2 * count + 1 }, (_, k) => {
    const r = (k - count) / count;
    return Math.sign(r) * Math.sin((Math.PI / 2) * Math.abs(r));
  });
  for (let k = 1; k < rs.length; k++) {
    const [a, b] = [rs[k - 1], rs[k]];
    const at = (r, y) => [x, y, z + r * half];
    face(
      out,
      'glass',
      [at(a, FLOOR + 0.3), at(b, FLOOR + 0.3), at(b, edge(b)), at(a, edge(a))],
      look,
      detail > 1 ? C.stained[(k + tint) % 3] : C.glass,
    );
  }
  if (detail < 2) return;
  const rim = [[-1, FLOOR + 0.3], ...rs.map((r) => [r, edge(r)]), [1, FLOOR + 0.3]];
  for (let k = 1; k < rim.length; k++) {
    const [[a, ya], [b, yb]] = [rim[k - 1], rim[k]];
    if (Math.hypot((b - a) * half, yb - ya) < 0.02) continue;
    const at = (r, y, grow) => [
      x + s.side * 0.05,
      y + (y > FLOOR + 0.4 ? grow * 0.8 : 0),
      z + r * (half + grow),
    ];
    face(
      out,
      'trim',
      [at(a, ya, 0), at(b, yb, 0), at(b, yb, 0.32), at(a, ya, 0.32)],
      look,
      C.frame,
    );
  }
  if (detail < 3) return;
  const [a, b] = [x - s.side * 0.03, x + s.side * 0.05].sort((p, q) => p - q);
  for (const y of [1.6, 2.9, 4.2])
    box(out, 'glass', [a, FLOOR + y, z - half], [b, FLOOR + y + 0.07, z + half], C.dark);
  for (const r of [-0.45, 0.45])
    box(
      out,
      'glass',
      [a, FLOOR + 0.3, z + r * half - 0.035],
      [b - 0.01, edge(r), z + r * half + 0.035],
      C.dark,
    );
}

/** Folded roof: every fin sends a ridge up to the spine, every valley a trough. */
function roof(out, s) {
  const lines = [[eaveOf(s, s.corner), frontMeet]];
  const other = sides.find((o) => o !== s);
  for (let i = 0; i < s.fins.length; i++) {
    const z = (s.fins[i][1] + other.fins[i][1]) / 2;
    lines.push([tipOf(s, i), [spine, RIDGE, z]]);
    if (i === s.valleys.length) break;
    for (const [k, v] of s.valleys[i].entries())
      lines.push([eaveOf(s, v), [spine, VALLEY, (v[1] + other.valleys[i][k][1]) / 2]]);
  }
  lines.push([eaveOf(s, s.end), rearMeet]);
  for (let i = 1; i < lines.length; i++) {
    const [[a, b], [c, d]] = [lines[i - 1], lines[i]];
    face(out, 'copper', [a, c, d, b], [0, 1, 0], i % 2 ? C.ochreShade : C.ochre);
  }
}
/** The walls and roof between the first fin and the front gable, and the same at the rear. */
function shoulder(out, detail, s) {
  const look = [s.side, 0, 0];
  const plate = (feet, heads) => {
    const wall = leaning(feet, heads);
    fin(out, detail, wall, 0, wall.length, look, false);
  };
  plate([s.corner, s.fins[0]], [eaveOf(s, s.corner), tipOf(s, 0)]);
  plate([s.fins.at(-1), s.end], [tipOf(s, s.fins.length - 1), eaveOf(s, s.end)]);
  for (const [start, chain, meet, way, crown] of [
    [s.corner, s.front, frontMeet, 1, crest],
    [s.end, s.rear, rearMeet, -1, rearCrest],
  ]) {
    const last = [crown.x + s.side * crown.half, crown.foot, crown.z];
    const top = [eaveOf(s, start)];
    const feet = [[start[0], FLOOR, start[1]]];
    for (const [x, z, y] of chain) {
      if (y === undefined) continue;
      top.push([x - s.side * 0.5, y, z - way * 0.4]);
      feet.push([x, ENTRY, z]);
    }
    top.push(last);
    feet.push(last);
    const out2 = [s.side, 0.3, way];
    for (let i = 1; i < top.length; i++) {
      const [a, b] = [top[i - 1], top[i]];
      tri(out, 'copper', [a, b, meet], [s.side * 0.4, 1, way], C.ochreShade);
      // Leaded glazing fills the space under the slanting edge.
      const mixed = [feet[i - 1], feet[i], b, a];
      face(out, 'glass', mixed, out2, C.glass);
      if (detail === 0) continue;
      const lift = [s.side * 0.12, 0.1, way * 0.12];
      beam(out, 'trim', add(a, lift), add(b, lift), 0.5, 0.6, C.brown);
      if (detail < 2) continue;
      const count = i === 1 ? 7 : 4;
      for (let k = 1; k < count; k++) {
        const [low, high] = [lerp(feet[i - 1], feet[i], k / count), lerp(a, b, k / count)];
        if (high[1] - low[1] < 0.8) continue;
        const shift = [s.side * 0.05, 0, way * 0.05];
        beam(out, 'trim', add(low, shift), add(high, shift), 0.12, 0.12, C.brown);
      }
    }
    if (detail === 0 || top.length > 2) continue;
    // Raised ribs run down the fan from its upper edge.
    const [upper, lower] = [top[0], top.at(-1)];
    for (const t of detail === 1 ? [0.3, 0.65] : [0.13, 0.3, 0.47, 0.64, 0.82]) {
      const u = t * 0.68;
      const mark = lerp(lower, upper, u);
      const rise = [s.side * 0.06, 0.12, way * 0.08];
      beam(out, 'copper', add(lerp(meet, upper, t), rise), add(mark, rise), 0.34, 0.34, C.ochre);
    }
  }
}

/** Steep gable with a deep pointed porch; `way` is +1 for the entrance, -1 for the rear. */
function gable(out, detail, g, way, meet) {
  const look = [0, 0, way];
  const at = (x, y, dz = 0) => [g.x + x, y, g.z + way * dz];
  const rise = g.y - g.foot;
  const rake = (y) => g.half * (1 - (y - g.foot) / rise);
  const apex = [g.x, g.y, g.z];
  for (const side of [-1, 1])
    tri(out, 'copper', [apex, at(side * g.half, g.foot), meet], [side, 0.4, 0], C.ochre);
  // Porch arch: nearly upright at the foot, pointed at two thirds of the height.
  const half = g.half * 0.55;
  const top = g.foot + rise * 0.66;
  const count = [2, 5, 9, 14][detail];
  const curve = (t) => half * (1 - t ** 2.1);
  const ts = Array.from({ length: count + 1 }, (_, k) => k / count);
  const y = (t) => g.foot + (top - g.foot) * t;
  const depth = 6.6;
  const narrow = 0.8;
  for (const side of [-1, 1]) {
    for (let k = 1; k <= count; k++) {
      const [a, b] = [ts[k - 1], ts[k]];
      const [p, q] = [at(side * curve(a), y(a)), at(side * curve(b), y(b))];
      face(
        out,
        'trim',
        [p, at(side * rake(y(a)), y(a)), at(side * rake(y(b)), y(b)), q],
        look,
        C.cream,
      );
      const back = (t) => at(side * curve(t) * narrow, g.foot + (y(t) - g.foot) * 0.93, -depth);
      face(out, 'concrete', [p, q, back(b), back(a)], [-side, -0.3, 0], C.shade);
      face(
        out,
        'concrete',
        [at(0, back(a)[1], -depth), back(a), back(b), at(0, back(b)[1], -depth)],
        look,
        C.cream,
      );
      if (detail === 0) continue;
      const wide = (t) => at(side * (curve(t) + 0.75 * (1 - t ** 5)), y(t) + 1.7 * t ** 3, 0.12);
      const near = (t) => at(side * curve(t), y(t), 0.12);
      face(out, 'trim', [near(a), near(b), wide(b), wide(a)], look, C.brown);
    }
    tri(out, 'trim', [at(0, top), at(side * rake(top), top), apex], look, C.cream);
    if (detail > 0 || way > 0)
      beam(
        out,
        'trim',
        at(side * (g.half + 0.05), g.foot - 0.6, 0.05),
        at(side * 0.12, g.y + 0.15, 0.05),
        0.85,
        0.75,
        C.brown,
      );
    if (detail === 3)
      for (let x = 0.7; x < g.half - 1.2; x += 0.75) {
        const ceiling = g.foot + rise * (1 - (x + 0.55) / g.half);
        const t = x < half ? (1 - x / half) ** (1 / 2.1) : 0;
        const floor = x < half + 0.9 ? y(t) + 1.7 * t ** 3 + (t > 0 ? 0.9 : 0.1) : g.foot;
        if (ceiling - floor > 0.8)
          box(
            out,
            'trim',
            [g.x + side * x - 0.05, floor, Math.min(g.z, g.z + way * 0.06)],
            [g.x + side * x + 0.05, ceiling, Math.max(g.z, g.z + way * 0.06)],
            C.shade,
          );
      }
  }
  // Large leaded window between two pointed doors.
  for (const [x, w, height] of detail === 0
    ? [[0, 2.7, 0.49 * rise]]
    : [
        [0, 2.7, 0.49 * rise],
        [-4.6, 1.15, 0.22 * rise],
        [4.6, 1.15, 0.22 * rise],
      ]) {
    const n = [2, 3, 5, 8][detail];
    const line = (r) => g.foot + height * (0.6 + 0.4 * ogive(Math.abs(r)));
    for (let k = -n; k < n; k++) {
      const [a, b] = [k / n, (k + 1) / n];
      face(
        out,
        'glass',
        [
          at(x + a * w, g.foot + 0.05, -depth + 0.1),
          at(x + b * w, g.foot + 0.05, -depth + 0.1),
          at(x + b * w, line(b), -depth + 0.1),
          at(x + a * w, line(a), -depth + 0.1),
        ],
        look,
        detail > 1 && x === 0 ? C.stained[(k + n) % 3] : C.glass,
      );
    }
    if (detail < 2) continue;
    const z = [g.z - way * (depth - 0.08), g.z - way * (depth - 0.2)].sort((p, q) => p - q);
    for (const r of x === 0 ? [-0.33, 0.33] : [0])
      box(
        out,
        'trim',
        [g.x + x + r * w - 0.06, g.foot, z[0]],
        [g.x + x + r * w + 0.06, line(r) - 0.05, z[1]],
        C.brown,
      );
    for (let h = 2.4; h < height * 0.62; h += 2.4)
      box(
        out,
        'trim',
        [g.x + x - w, g.foot + h, z[0]],
        [g.x + x + w, g.foot + h + 0.1, z[1] - 0.02],
        C.brown,
      );
  }
}

/** Glazed pyramid on the crossing: four beams, a gray metal roof, a bell frame and the high cross. */
function lantern(out, detail) {
  const [cx, cz] = [4.8, -3.05];
  const apex = 46.8;
  const drop = 24;
  const ring = (s, lift = 0) => {
    const [w, d] = [13.75 * s, 14.3 * s];
    const y = apex - drop * s + lift;
    return [
      [cx - w, y, cz + d],
      [cx + w, y, cz + d],
      [cx + w, y, cz - d],
      [cx - w, y, cz - d],
    ];
  };
  const looks = [
    [0, 0.5, 1],
    [1, 0.5, 0],
    [0, 0.5, -1],
    [-1, 0.5, 0],
  ];
  const band = (role, a, b, color) => {
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      face(out, role, [a[i], a[k], b[k], b[i]], looks[i], color);
    }
  };
  const inset = -0.5;
  const low = ring(1.06, inset);
  const sill = ring(0.78, inset);
  const metal = ring(0.76, inset);
  const top = ring(0.36, inset);
  band('copper', low, sill, C.tile);
  band('copper', metal, top, C.metal);
  face(out, 'copper', top, [0, 1, 0], C.seam);
  const collar = [ring(0.8, 0.05), ring(0.75, 0.05)];
  band('trim', collar[0], collar[1], C.beam);
  band('trim', sill, collar[0], C.beam);
  band('trim', collar[1], metal, C.beam);
  const [corners, peak] = [ring(1.06), [cx, apex + 0.1, cz]];
  for (const corner of corners) beam(out, 'trim', corner, peak, 1.25, 1.45, C.beam);
  if (detail > 0) {
    // Short struts between the collar and the folded roof; seams on the metal.
    const count = detail === 1 ? 2 : 4;
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      for (let j = 1; j < count; j++) {
        const t = j / count;
        const lift = [0, 0.16, 0];
        beam(
          out,
          'trim',
          add(lerp(low[i], low[k], t), lift),
          add(lerp(sill[i], sill[k], t), lift),
          0.5,
          0.4,
          C.beam,
        );
      }
      if (detail < 2) continue;
      const seams = detail === 2 ? 8 : 16;
      for (let j = 1; j < seams; j++) {
        const t = j / seams;
        const foot = add(lerp(metal[i], metal[k], t), [0, 0.03, 0]);
        // Seams run up the slope, so the outer ones end on a corner beam.
        const inner = 0.36 / 0.76;
        const reach = Math.min(1, (0.5 - Math.abs(t - 0.5)) / ((1 - inner) / 2));
        const u = 0.5 + (t - 0.5) * (1 / inner);
        const head =
          reach >= 1
            ? add(lerp(top[i], top[k], u), [0, 0.03, 0])
            : add(lerp(metal[t < 0.5 ? i : k], top[t < 0.5 ? i : k], reach), [0, 0.03, 0]);
        beam(out, 'copper', foot, head, 0.09, 0.09, C.seam);
      }
    }
    for (const x of detail === 1 ? [0] : [-1.3, 1.3])
      tube(
        out,
        'glass',
        [cx + x, 40.3, cz],
        [cx + x, 41.9, cz],
        0.55,
        C.dark,
        detail === 3 ? 10 : 6,
      );
    box(out, 'trim', [cx - 2, 42, cz - 0.2], [cx + 2, 42.4, cz + 0.2], C.beam);
    box(out, 'trim', [cx - 0.22, 37.4, cz - 0.22], [cx + 0.22, 42, cz + 0.22], C.beam);
  }
  box(out, 'glass', [cx - 0.44, apex - 0.6, cz - 0.44], [cx + 0.44, 63.3, cz + 0.44], C.navy);
  for (const side of [-1, 1]) {
    const [a, b] = [side * 0.44, side * 3.2].sort((p, q) => p - q);
    box(out, 'glass', [cx + a, 57.9, cz - 0.42], [cx + b, 58.8, cz + 0.42], C.navy);
  }
}

/** Bell tower: a cross in plan, a cross on each face, a screened storey and a small spire. */
function bellTower(out, detail) {
  const [cx, cz] = [-52.3, 72.95];
  const [a, b] = [6.7, 2.6];
  const at = ([x, z], y) => [cx + x, y, cz + z];
  const plus = [
    [b, a],
    [b, b],
    [a, b],
    [a, -b],
    [b, -b],
    [b, -a],
    [-b, -a],
    [-b, -b],
    [-a, -b],
    [-a, b],
    [-b, b],
    [-b, a],
  ];
  const edges = plus.map((p, i) => {
    const q = plus[(i + 1) % plus.length];
    const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let n = [(q[1] - p[1]) / length, -(q[0] - p[0]) / length];
    const mid = [(p[0] + q[0]) / 2 + n[0] * 0.1, (p[1] + q[1]) / 2 + n[1] * 0.1];
    const within = ([x, z]) =>
      (Math.abs(x) < a && Math.abs(z) < b) || (Math.abs(x) < b && Math.abs(z) < a);
    if (within(mid)) n = n.map((v) => -v);
    return { p, q, look: [n[0], 0, n[1]], outer: Math.max(Math.abs(mid[0]), Math.abs(mid[1])) > a };
  });
  const high = ([x, z]) => 87.6 - 0.42 * (Math.max(Math.abs(x), Math.abs(z)) - b);
  const [screenLow, screenDrop] = [82, 0.7];
  const crown = ([x, z]) => high([x, z]) - screenDrop;
  for (const { p, q, look } of edges) {
    const strip = (y0, y1, z0, z1, color) =>
      face(out, 'concrete', [at(p, y0), at(q, y1), at(q, z1), at(p, z0)], look, color);
    strip(BOTTOM + 2, BOTTOM + 2, screenLow, screenLow, C.tower);
    strip(screenLow, screenLow, crown(p), crown(q), C.screen);
    strip(crown(p), crown(q), high(p), high(q), C.tower);
  }
  // Sloping copings on the four arms round a flat middle.
  for (const [x, z] of [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ]) {
    const spot = (u, v) => [x * u + z * v, z * u - x * v];
    const quadAt = [spot(b, -b), spot(b, b), spot(a, b), spot(a, -b)];
    face(
      out,
      'concrete',
      quadAt.map((c) => at(c, high(c))),
      [0, 1, 0],
      C.tower,
    );
  }
  face(
    out,
    'concrete',
    [
      [-b, -b],
      [b, -b],
      [b, b],
      [-b, b],
    ].map((c) => at(c, high(c))),
    [0, 1, 0],
    C.tower,
  );
  // The arms of the four crosses meet over the inner corners as one chamfered block.
  const cut = 1.65;
  const [low, top] = [71.9, 77.3];
  const h = a + 0.1;
  const block = [
    [h, h - cut],
    [h - cut, h],
    [-h + cut, h],
    [-h, h - cut],
    [-h, -h + cut],
    [-h + cut, -h],
    [h - cut, -h],
    [h, -h + cut],
  ];
  for (let i = 0; i < 8; i++) {
    const [p, q] = [block[i], block[(i + 1) % 8]];
    const look = [p[0] + q[0], 0, p[1] + q[1]];
    face(out, 'concrete', [at(p, low), at(q, low), at(q, top), at(p, top)], look, C.tower);
    if (i === 0) continue;
    if (i < 7) {
      tri(out, 'concrete', [at(block[0], top), at(p, top), at(q, top)], [0, 1, 0], C.tower);
      tri(out, 'concrete', [at(block[0], low), at(p, low), at(q, low)], [0, -1, 0], C.screen);
    }
  }
  // Light panels: arms and upright of the cross on each face, without overlaps.
  for (const [x, z] of [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ]) {
    const spot = (u, y, d) => at([x * d + z * u, z * d - x * u], y);
    const panel = (u0, u1, y0, y1, d) =>
      face(
        out,
        'trim',
        [spot(u0, y0, d), spot(u1, y0, d), spot(u1, y1, d), spot(u0, y1, d)],
        [x, 0, z],
        C.towerLight,
      );
    const w = b - 0.45;
    panel(-h + cut + 0.1, h - cut - 0.1, low + 0.75, top - 0.95, h + 0.09);
    panel(-w, w, 60.7, low, a + 0.09);
    panel(-w, w, low, low + 0.75, h + 0.09);
    panel(-w, w, top - 0.95, top, h + 0.09);
    panel(-w, w, top, 80.8, a + 0.09);
    if (detail < 2) continue;
    for (const u of [-b + 0.16, 0, b - 0.16]) {
      const [p, q] = [
        spot(u - 0.13, screenLow, a - 0.02),
        spot(u + 0.13, high([a, 0]) - 0.75, a + 0.08),
      ];
      box(
        out,
        'concrete',
        p.map((v, i) => Math.min(v, q[i])),
        p.map((v, i) => Math.max(v, q[i])),
        C.tower,
      );
    }
  }
  // A pale strip with small stair windows in each inner corner.
  if (detail > 0)
    for (const [x, z] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      const look = [x, 0, z];
      const strip = (y0, y1, wide, near, role, color) => {
        const [p, q] = [
          [x * (b + wide + near), z * (b + near)],
          [x * (b + near), z * (b + wide + near)],
        ];
        face(out, role, [at(p, y0), at(q, y0), at(q, y1), at(p, y1)], look, color);
      };
      strip(6, low + 0.02, 0.8, 0, 'trim', C.towerLight);
      if (detail > 1)
        for (let y = 11.2; y < low - 2; y += 4.1) strip(y, y + 1.1, 0.7, 0.09, 'glass', C.dark);
    }
  const sidesOf = [6, 12, 20, 32][detail];
  const drum = [BOTTOM, 6].map((y) => radialRing(y, 7.5, 7.5, sidesOf, [cx, cz]));
  for (let i = 0; i < sidesOf; i++) {
    const k = (i + 1) % sidesOf;
    const look = [drum[0][i][0] - cx, 0, drum[0][i][2] - cz];
    face(out, 'base', [drum[0][i], drum[0][k], drum[1][k], drum[1][i]], look, C.stone);
    tri(out, 'base', [[cx, 6, cz], drum[1][i], drum[1][k]], [0, 1, 0], C.paving);
  }
  const cone = radialRing(87.4, 1.7, 1.7, detail < 2 ? 4 : 8, [cx, cz]);
  for (let i = 0; i < cone.length; i++) {
    const k = (i + 1) % cone.length;
    const look = [cone[i][0] + cone[k][0] - 2 * cx, 1, cone[i][2] + cone[k][2] - 2 * cz];
    tri(out, 'trim', [cone[i], cone[k], [cx, 90.4, cz]], look, C.beam);
  }
  const thin = detail === 0 ? 0.16 : 0.1;
  box(out, 'trim', [cx - thin, 89.6, cz - thin], [cx + thin, 97.8, cz + thin], C.towerLight);
  box(
    out,
    'trim',
    [cx - 1.8, 95.2, cz - thin + 0.03],
    [cx - thin, 95.4, cz + thin - 0.03],
    C.towerLight,
  );
  box(
    out,
    'trim',
    [cx + thin, 95.2, cz - thin + 0.03],
    [cx + 1.8, 95.4, cz + thin - 0.03],
    C.towerLight,
  );
  if (detail === 3)
    for (const { p, q } of edges)
      for (const y of [0.5, 0.95])
        beam(out, 'trim', at(p, high(p) + y), at(q, high(q) + y), 0.06, 0.06, C.dark);
}

/** Footings, the porch floors along both sides and the entrance steps. */
function ground(out, detail) {
  for (const s of sides) {
    const look = [s.side, 0, 0];
    const line = [s.corner, ...s.fins, s.end];
    for (let i = 1; i < line.length; i++) {
      const [p, q] = [line[i - 1], line[i]];
      const at = ([x, z], y) => [x, y, z];
      const inside = (z) => [s.back, FLOOR, z];
      face(out, 'base', [at(p, BOTTOM), at(q, BOTTOM), at(q, FLOOR), at(p, FLOOR)], look, C.stone);
      face(
        out,
        'base',
        [at(p, FLOOR), at(q, FLOOR), inside(q[1]), inside(p[1])],
        [0, 1, 0],
        C.paving,
      );
      if (detail < 2 || i < 2 || i === line.length - 1) continue;
      // Two steps in front of each porch.
      for (const [reach, drop] of [
        [0.45, 0.32],
        [0.9, 0.64],
      ]) {
        const [z0, z1] = [q[1] + 0.8, p[1] - 0.8];
        const mid = (p[0] + q[0]) / 2;
        const [x0, x1] = [mid - s.side * 0.9, mid + s.side * reach].sort((m, n) => m - n);
        box(out, 'base', [x0, BOTTOM + 0.4, z0], [x1, FLOOR - drop, z1], C.paving);
      }
    }
    for (const [start, chain, way, crown] of [
      [s.corner, s.front, 1, crest],
      [s.end, s.rear, -1, rearCrest],
    ]) {
      const feet = [[...start, FLOOR]];
      for (const [x, z, y] of chain) if (y !== undefined) feet.push([x, z, ENTRY]);
      feet.push([crown.x + s.side * crown.half, crown.z, ENTRY]);
      for (let i = 1; i < feet.length; i++) {
        const [[x0, z0, y0], [x1, z1, y1]] = [feet[i - 1], feet[i]];
        face(
          out,
          'base',
          [
            [x0, BOTTOM, z0],
            [x1, BOTTOM, z1],
            [x1, y1, z1],
            [x0, y0, z0],
          ],
          [s.side, 0, way],
          C.stone,
        );
      }
    }
  }
  for (const [g, way] of [
    [crest, 1],
    [rearCrest, -1],
  ]) {
    const [z0, z1] = [g.z - way * 7, g.z + way * 0.6].sort((p, q) => p - q);
    box(out, 'base', [g.x - g.half - 0.3, BOTTOM, z0], [g.x + g.half + 0.3, g.foot, z1], C.paving);
    const steps = way < 0 ? 0 : detail < 2 ? 2 : 7;
    for (let i = 1; i <= steps; i++) {
      const reach = 0.6 + (i / steps) * 3.2;
      const y = g.foot - (i / (steps + 1)) * 2.2;
      box(out, 'base', [g.x - 9.5, BOTTOM + 0.3, g.z], [g.x + 9.5, y, g.z + reach], C.paving);
    }
  }
}

function build(out, detail) {
  ground(out, detail);
  for (const s of sides) {
    for (let i = 0; i < s.valleys.length; i++) bay(out, detail, s, i);
    shoulder(out, detail, s);
    roof(out, s);
  }
  gable(out, detail, crest, 1, frontMeet);
  gable(out, detail, rearCrest, -1, rearMeet);
  lantern(out, detail);
  bellTower(out, detail);
}

const grade = -1.5;
export const buildSkyline = outward((out) => build(out, 0), { grade });
export const buildDistrict = outward((out) => build(out, 1), { grade });
export const buildStreet = outward((out) => build(out, 2), { grade });
export const buildCloseup = outward((out) => build(out, 3), { grade });
