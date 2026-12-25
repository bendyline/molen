/**
 * The Quezon Memorial Shrine: three tapering marble pylons with winged angels, two triangular
 * slabs between them, a round chamber and a triangular podium with relief panels.
 * Sizes in metres; y = 0 is the lawn. The shape was fitted to open photographs, see
 * reference-rights/open-review.md.
 */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_marble', roughness: 0.76, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  figure: { slot: 'trim', graph: 'plaster_lime', roughness: 0.62, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
};
const marble = ['dbdbd4', 'd5d8d6', 'e0dfd8', 'cfd4d4', 'dad8cf', 'd4d6d0'].map(rgb);
const pale = rgb('e3e1d8');
const wall = rgb('d9d8ce');
const plinthStone = rgb('cfcfc6');
const reliefBack = rgb('b9bcb8');
const reliefFigure = rgb('cdd0cc');
const paving = rgb('d3cbbd');
const foot = rgb('6f7475');
const fascia = rgb('c3b8a6');
const ceiling = rgb('3f7f78');
const lip = rgb('4d4f4e');
const dark = rgb('33302b');
const bronze = rgb('6b5b41');
const gold = rgb('e0c684');
const goldShade = rgb('cbab66');
const hair = rgb('b8954d');
const steel = rgb('c9b9ae');
const step = rgb('d5cfc2');
const hedge = rgb('5a7040');

/** Middle of the mapped podium; the anchor lies 0.6 m beside it. */
const centre = [-0.34, -0.53];
const TURN = Math.PI / 3;
const HALF = Math.sqrt(3) / 2;

/** A frame looking along `angle`: u to the side, v outward. */
function frame(angle) {
  const s = Math.sin(angle);
  const c = Math.cos(angle);
  return ([u, y, v]) => [centre[0] + u * c + v * s, y, centre[1] - u * s + v * c];
}

function face(out, slot, points, color) {
  const n = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, slot, points, n, color);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
}

/** Emits a closed body whose faces run one way round, turned so that they look outward. */
function body(out, slot, faces, color) {
  let volume = 0;
  for (const p of faces)
    for (let i = 2; i < p.length; i++) {
      const [a, b, c] = [p[0], p[i - 1], p[i]];
      volume +=
        a[0] * (b[1] * c[2] - b[2] * c[1]) -
        a[1] * (b[0] * c[2] - b[2] * c[0]) +
        a[2] * (b[0] * c[1] - b[1] * c[0]);
    }
  for (const p of faces) face(out, slot, volume > 0 ? p : p.toReversed(), color);
}

/** Pushes a flat outline from one depth to another; `at(a, b, depth)` places its points. */
function extrude(out, slot, outline, at, from, to, color) {
  const area = outline.reduce((sum, [a, b], i) => {
    const [c, d] = outline[(i + 1) % outline.length];
    return sum + a * d - b * c;
  }, 0);
  const ring = area > 0 ? outline : outline.toReversed();
  const near = ring.map(([a, b]) => at(a, b, from));
  const far = ring.map(([a, b]) => at(a, b, to));
  const faces = ring.map((_, i) => {
    const k = (i + 1) % ring.length;
    return [near[i], near[k], far[k], far[i]];
  });
  const tri = earcut(ring.flat());
  for (let i = 0; i < tri.length; i += 3) {
    let [a, b, c] = [tri[i], tri[i + 1], tri[i + 2]];
    const turn =
      (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1]) -
      (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0]);
    if (turn < 0) [b, c] = [c, b];
    faces.push([near[c], near[b], near[a]], [far[a], far[b], far[c]]);
  }
  body(out, slot, faces, color);
}

/** A block between two corners given as [u, y, v] in a frame. */
function block(out, slot, at, lo, hi, color) {
  const ring = [
    [lo[0], lo[1]],
    [hi[0], lo[1]],
    [hi[0], hi[1]],
    [lo[0], hi[1]],
  ];
  const p = (a, b, d) => at([a, b, d]);
  const near = ring.map(([a, b]) => p(a, b, lo[2]));
  const far = ring.map(([a, b]) => p(a, b, hi[2]));
  body(
    out,
    slot,
    [
      near.toReversed(),
      far,
      ...ring.map((_, i) => [near[i], near[(i + 1) % 4], far[(i + 1) % 4], far[i]]),
    ],
    color,
  );
}

/** A square bar between two points of a frame. */
function bar(out, slot, at, a, b, size, color) {
  const d = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...d);
  const w = d.map((v) => v / length);
  const ref = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const cross = (p, q) => [
    p[1] * q[2] - p[2] * q[1],
    p[2] * q[0] - p[0] * q[2],
    p[0] * q[1] - p[1] * q[0],
  ];
  const x = cross(w, ref);
  const m = Math.hypot(...x);
  const s = x.map((v) => (v / m) * (size / 2));
  const t = cross(w, s);
  const ring = (c) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => at(c.map((v, k) => v + i * s[k] + j * t[k])));
  const [p, q] = [ring(a), ring(b)];
  body(
    out,
    slot,
    [
      p.toReversed(),
      q,
      ...[0, 1, 2, 3].map((i) => [p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]]),
    ],
    color,
  );
}

/** Oval rings [u, y, v, half width, half depth] stacked upward and closed at both ends. */
function turned(out, slot, at, rings, sides, color) {
  loft(
    out,
    slot,
    rings.map(([u, y, v, a, b]) =>
      Array.from({ length: sides }, (_, i) => {
        const t = (2 * Math.PI * i) / sides;
        return at([u + a * Math.sin(t), y, v + b * Math.cos(t)]);
      }),
    ),
    color,
  );
}

function ball(out, slot, at, [u, y, v], [a, h, b], sides, rows, color) {
  const rings = Array.from({ length: rows + 1 }, (_, j) => {
    const t = -Math.PI / 2 + (Math.PI * (j + 0.35)) / (rows + 0.7);
    return [u, y + h * Math.sin(t), v, a * Math.cos(t), b * Math.cos(t)];
  });
  turned(out, slot, at, rings, sides, color);
}

/* ------------------------------------------------------------------ podium */

/** Corner centres of all rounded triangles, so that every ring stays parallel. */
const inner = 13.2;
const straight = inner * Math.sqrt(3);
const levels = { deep: -2.6, plinth: 1.17, wash: 1.8, cap: 5.4, top: 6, roof: 5.45 };
const reach = { plinth: 16.03, wall: 15.1, cap: 15.4, kerb: 14.75 };
const sides = [0, 2 * TURN, 4 * TURN];
const stairSides = [0, 4 * TURN];

function podiumRing(a, y, k) {
  const r = a - inner;
  return [TURN, 3 * TURN, 5 * TURN].flatMap((corner) =>
    Array.from({ length: k + 1 }, (_, i) => {
      const t = corner - TURN + (2 * TURN * i) / k;
      return [
        centre[0] + 2 * inner * Math.sin(corner) + r * Math.sin(t),
        y,
        centre[1] + 2 * inner * Math.cos(corner) + r * Math.cos(t),
      ];
    }),
  );
}

function ringFaces(out, slot, low, high, color, skip = () => false) {
  for (let i = 0; i < low.length; i++) {
    if (skip(i)) continue;
    const k = (i + 1) % low.length;
    face(out, slot, [low[i], low[k], high[k], high[i]], color);
  }
}

function lid(out, slot, ring, color, up = true) {
  const tri = earcut(ring.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < tri.length; i += 3) {
    const p = [ring[tri[i]], ring[tri[i + 1]], ring[tri[i + 2]]];
    const n = normalFor(p[0], p[1], p[2]);
    face(out, slot, n[1] > 0 === up ? p : p.toReversed(), color);
  }
}

/** Relief panels stand 3.03 m apart; the stairs hide those in the middle of two sides. */
const pitch = 3.03;
const panels = (hasStairs) =>
  Array.from({ length: 15 }, (_, i) => (i - 7) * pitch).filter(
    (u) => !hasStairs || Math.abs(u) > 11,
  );
const niche = { half: 1.27, low: 2.45, high: 5.2, inHalf: 0.96, inLow: 2.92, inHigh: 4.85 };

const person = [
  [-0.17, 0],
  [0.17, 0],
  [0.15, 0.75],
  [0.25, 1.2],
  [0.09, 1.32],
  [0.1, 1.56],
  [-0.1, 1.56],
  [-0.09, 1.32],
  [-0.25, 1.2],
  [-0.15, 0.75],
];

function reliefWall(out, at, hasStairs, detail, seed) {
  const v = reach.wall;
  const p = (u, y, d = 0) => at([u, y, v - d]);
  const rect = (slot, a, b, c, e, d, color) =>
    face(out, slot, [p(a, c, d), p(b, c, d), p(b, e, d), p(a, e, d)], color);
  const centres = panels(hasStairs);
  if (detail < 2) {
    rect('stone', -straight, straight, levels.wash, levels.cap, 0, wall);
    if (detail === 1)
      for (const u of centres)
        rect(
          'stone',
          u - niche.inHalf,
          u + niche.inHalf,
          niche.inLow,
          niche.inHigh,
          -0.05,
          reliefBack,
        );
    return;
  }
  const { half, low, high, inHalf, inLow, inHigh } = niche;
  const cuts = [-straight, ...centres.flatMap((u) => [u - half, u + half]), straight];
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    rect('stone', a, b, levels.wash, low, 0, wall);
    rect('stone', a, b, high, levels.cap, 0, wall);
    if (i % 2) rect('stone', a, b, low, high, 0, wall);
  }
  for (const [index, u] of centres.entries()) {
    const outer = [
      [u - half, low],
      [u + half, low],
      [u + half, high],
      [u - half, high],
    ];
    const inside = [
      [u - inHalf, inLow],
      [u + inHalf, inLow],
      [u + inHalf, inHigh],
      [u - inHalf, inHigh],
    ];
    const rings = [
      outer.map(([a, y]) => p(a, y)),
      outer.map(([a, y]) => p(a, y, 0.14)),
      inside.map(([a, y]) => p(a, y, 0.14)),
      inside.map(([a, y]) => p(a, y, 0.3)),
    ];
    for (let r = 1; r < rings.length; r++)
      for (let i = 0; i < 4; i++) {
        const k = (i + 1) % 4;
        face(
          out,
          'stone',
          [rings[r - 1][i], rings[r - 1][k], rings[r][k], rings[r][i]],
          r === 2 ? pale : plinthStone,
        );
      }
    rect('stone', u - inHalf, u + inHalf, inLow, inHigh, 0.3, reliefBack);
    const chance = (n) => {
      const x = Math.sin((seed * 31 + index * 7 + n) * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    };
    const count = detail > 2 ? 4 : 3;
    for (let i = 0; i < count; i++) {
      const size = 0.72 + 0.34 * chance(i);
      const c = u + ((i + 0.5) / count - 0.5) * 1.6 + 0.1 * (chance(i + 9) - 0.5);
      extrude(
        out,
        'stone',
        person.map(([a, b]) => [c + a * size, inLow + 0.03 + b * size]),
        (a, b, d) => p(a, b, 0.31 - d),
        0,
        0.1 + 0.05 * chance(i + 20),
        reliefFigure,
      );
    }
  }
}

/** The raised edge of the roof, open where the stairs arrive. */
function kerb(out, k) {
  const gap = 2.9;
  const chain = (first, parts) => {
    const points = [];
    for (let i = 0; i < parts; i++) {
      const corner = first + TURN + 2 * TURN * i;
      for (let j = 0; j <= k; j++) points.push([corner, corner - TURN + (2 * TURN * j) / k]);
    }
    return points;
  };
  const section = (corner, t) =>
    [
      [reach.kerb, levels.cap - 0.05],
      [reach.cap, levels.cap - 0.05],
      [reach.cap, levels.top],
      [reach.kerb, levels.top],
    ].map(([a, y]) => {
      const r = a - inner;
      return [
        centre[0] + 2 * inner * Math.sin(corner) + r * Math.sin(t),
        y,
        centre[1] + 2 * inner * Math.cos(corner) + r * Math.cos(t),
      ];
    });
  const cut = (side, u) => {
    const at = frame(side);
    return [
      [reach.kerb, levels.cap - 0.05],
      [reach.cap, levels.cap - 0.05],
      [reach.cap, levels.top],
      [reach.kerb, levels.top],
    ].map(([a, y]) => at([u, y, a]));
  };
  for (const [from, to, corners] of [
    [0, 4 * TURN, 2],
    [4 * TURN, 6 * TURN, 1],
  ]) {
    const rings = [
      cut(from, gap),
      ...chain(from, corners).map(([corner, t]) => section(corner, t)),
      cut(to, -gap),
    ];
    const faces = [rings[0].toReversed(), rings.at(-1)];
    for (let i = 1; i < rings.length; i++)
      for (let j = 0; j < 4; j++) {
        const m = (j + 1) % 4;
        faces.push([rings[i - 1][j], rings[i - 1][m], rings[i][m], rings[i][j]]);
      }
    body(out, 'stone', faces, pale);
  }
}

function stairs(out, at, detail) {
  const run = { top: 2.6, toe: 10.2, near: 14.9, far: 21.2 };
  const steps = [1, 7, 16, 32][detail];
  for (const sign of [-1, 1]) {
    const outline = [
      [1.4, levels.deep],
      [1.4, levels.roof],
      [run.top, levels.roof],
    ];
    if (detail === 0) outline.push([run.toe, 0]);
    else
      for (let i = 1; i < steps; i++) {
        const y = levels.roof * (1 - i / steps);
        const tread = (run.toe - run.top) / (steps - 1);
        outline.push([run.top + (i - 1) * tread, y], [run.top + i * tread, y]);
      }
    outline.push([run.toe, levels.deep]);
    extrude(
      out,
      'concrete',
      outline,
      (a, b, d) => at([sign * a, b, d]),
      run.near,
      run.far,
      step,
    );
    if (detail > 1) {
      const v = run.far - 0.12;
      const low = [sign * run.toe, 0.95, v];
      const high = [sign * run.top, levels.roof + 0.9, v];
      bar(out, 'metal', at, low, high, 0.07, steel);
      for (const t of [0.02, 0.27, 0.52, 0.77, 0.98]) {
        const q = low.map((n, i) => n + (high[i] - n) * t);
        bar(out, 'metal', at, [q[0], q[1] - 1.05, v], q, 0.06, steel);
      }
    }
  }
  const rounded = (grow) => {
    const w = 1.5 + grow;
    const end = 21.5 + grow;
    const k = [1, 2, 3, 5][detail];
    const arc = Array.from({ length: k + 1 }, (_, i) => (Math.PI * i) / 2 / k);
    return [
      [-w, 14.7],
      [w, 14.7],
      ...arc.map((t) => [w - 0.8 + 0.8 * Math.cos(t), end - 0.8 + 0.8 * Math.sin(t)]),
      ...arc.map((t) => [-w + 0.8 - 0.8 * Math.sin(t), end - 0.8 + 0.8 * Math.cos(t)]),
    ];
  };
  extrude(out, 'stone', rounded(0), (a, b, y) => at([a, y, b]), levels.deep, 5.56, wall);
  extrude(out, 'stone', rounded(0.14), (a, b, y) => at([a, y, b]), 5.5, levels.top, pale);
  if (detail) {
    block(out, 'stone', at, [-0.68, -0.4, 21.3], [0.68, 2.6, 21.6], plinthStone);
    block(out, 'metal', at, [-0.5, 0.1, 21.4], [0.5, 2.35, 21.65], dark);
  }
}

function podium(out, detail) {
  const k = [2, 4, 8, 12][detail];
  const ring = (a, y) => podiumRing(a, y, k);
  const plinthTop = ring(reach.plinth, levels.plinth);
  const washTop = ring(reach.wall, levels.wash);
  ringFaces(out, 'stone', ring(reach.plinth, levels.deep), plinthTop, plinthStone);
  ringFaces(out, 'stone', plinthTop, washTop, pale);
  ringFaces(
    out,
    'stone',
    washTop,
    ring(reach.wall, levels.cap),
    wall,
    (i) => (i + 1) % (k + 1) === 0,
  );
  lid(out, 'concrete', ring(reach.plinth, levels.deep), plinthStone, false);
  for (const [i, side] of sides.entries())
    reliefWall(out, frame(side), stairSides.includes(side), detail, i + 1);
  if (detail === 0) {
    ringFaces(out, 'stone', ring(reach.wall, levels.cap), ring(reach.cap, levels.cap), pale);
    ringFaces(out, 'stone', ring(reach.cap, levels.cap), ring(reach.cap, levels.top), pale);
    lid(out, 'stone', ring(reach.cap, levels.top), paving);
  } else {
    ringFaces(out, 'stone', ring(reach.wall, levels.cap), ring(reach.wall, levels.roof), wall);
    lid(out, 'concrete', ring(reach.wall, levels.roof), paving);
    kerb(out, k);
  }
  for (const side of stairSides) stairs(out, frame(side), detail);
  if (detail)
    for (const side of sides) {
      const at = frame(side);
      const y = levels.roof - 0.05;
      const k2 = [0, 3, 6, 8][detail];
      const bed = (g) => [
        [-5.4 - g, 9.6 - g],
        [-5.4 - g, 6 + g],
        ...Array.from({ length: k2 + 1 }, (_, i) => {
          const t = (Math.PI * i) / k2;
          return [
            -12 - (1.8 - g) * Math.sin(t),
            7.8 - (1.8 - g) * Math.cos(t),
          ];
        }),
      ];
      extrude(out, 'stone', bed(0), (a, b, h) => at([a, h, b]), y, 6.35, pale);
      extrude(out, 'concrete', bed(0.25), (a, b, h) => at([a, h, b]), 6.3, 6.55, hedge);
      block(out, 'stone', at, [5.2, y, 6], [12.8, 6.3, 9.8], pale);
      block(out, 'metal', at, [5.5, 6.25, 6.3], [12.5, 6.42, 9.5], lip);
      if (detail > 1)
        for (let i = 0; i < 6; i++)
          block(
            out,
            'metal',
            at,
            [6.5 + i, 6.4, 6.32],
            [6.58 + i, 6.5, 9.48],
            steel,
          );
    }
}

/* ----------------------------------------------------------------- chamber */

function chamber(out, detail) {
  const n = [9, 18, 36, 36][detail];
  const ring = (y, r) =>
    Array.from({ length: n }, (_, i) => {
      const t = (2 * Math.PI * (i + 0.5)) / n;
      return [centre[0] + r * Math.sin(t), y, centre[1] + r * Math.cos(t)];
    });
  const r = 4.95;
  const base = ring(levels.roof - 0.1, r);
  if (detail === 0) {
    loft(out, 'stone', [base, ring(15.3, r)], marble[0]);
    return;
  }
  loft(out, 'stone', [base, ring(14.5, r)], marble[0], { cap: false });
  loft(out, 'stone', [ring(14.5, r), ring(14.5, r - 0.1)], marble[3], { cap: false });
  loft(out, 'stone', [ring(14.5, r - 0.1), ring(14.65, r - 0.1)], marble[3], { cap: false });
  loft(out, 'stone', [ring(14.65, r - 0.1), ring(14.65, r + 0.06)], pale, { cap: false });
  loft(out, 'stone', [ring(14.65, r + 0.06), ring(15.35, r + 0.06)], pale, { cap: false });
  loft(out, 'stone', [ring(15.35, r + 0.06), ring(15.35, r - 0.4)], pale, { cap: false });
  loft(out, 'stone', [ring(15.35, r - 0.4), ring(14.8, r - 0.4)], pale, { cap: false });
  lid(out, 'concrete', ring(14.8, r - 0.4), paving);
  lid(out, 'concrete', base, wall, false);
  const reachOut = r * Math.cos(Math.PI / n);
  for (const side of stairSides) {
    const at = frame(side);
    const flat = (a, b, c, d, v, slot, color) =>
      face(out, slot, [at([a, c, v]), at([b, c, v]), at([b, d, v]), at([a, d, v])], color);
    flat(-0.42, 0.42, 9.95, 12, reachOut + 0.04, 'stone', plinthStone);
    flat(-0.33, 0.33, 10.05, 11.9, reachOut + 0.08, 'metal', dark);
  }
  const at = frame(2 * TURN);
  const y = levels.roof - 0.05;
  for (const sign of [-1, 1]) {
    const lo = Math.min(sign * 1.25, sign * 2.2);
    block(out, 'stone', at, [lo, y, 4], [lo + 0.95, 10.95, 5.42], pale);
  }
  block(out, 'stone', at, [-1.3, 10.05, 4], [1.3, 10.95, 5.42], pale);
  block(out, 'metal', at, [-1.3, y, 4.2], [1.3, 10.1, 5.02], bronze);
  if (detail > 1) {
    for (const u of [-0.42, 0.42])
      block(out, 'metal', at, [u - 0.05, y, 5], [u + 0.05, 10.1, 5.1], dark);
    for (const h of [6.6, 7.75, 8.9])
      block(out, 'metal', at, [-1.27, h, 5], [1.27, h + 0.09, 5.13], dark);
  }
  const k = 6;
  const arc = (q) =>
    Array.from({ length: k + 1 }, (_, i) => {
      const t = ((i / k - 0.5) * 60 * Math.PI) / 180;
      return [q * Math.sin(t), q * Math.cos(t)];
    });
  extrude(
    out,
    'stone',
    [...arc(5.45), ...arc(4.7).toReversed()],
    (a, b, h) => at([a, h, b]),
    11.35,
    11.75,
    reliefBack,
  );
}

/* ------------------------------------------------------------------ pylons */

const pylonTop = 57;
/** Half widths and distances of the four corners, straight lines over the height. */
function shaft(y, grow = 0) {
  const t = (y - 4.68) / 46.82;
  const ro = 7.58 - 1.22 * t + grow;
  const ri = 4.3 - 0.145 * t - grow;
  const wo = 0.74 - 0.01 * t + grow;
  const wi = 1.376 - 0.226 * t + grow;
  return [
    [-wo, ro],
    [wo, ro],
    [wi, ri],
    [-wi, ri],
  ];
}

function pylon(out, at, detail, index) {
  const ring = (y, grow) => shaft(y, grow).map(([u, v]) => at([u, y, v]));
  const low = levels.roof - 0.1;
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  if (detail < 2) loft(out, 'stone', [ring(low), ring(pylonTop)], marble[0]);
  else {
    const courses = 35;
    const rings = Array.from({ length: courses + 1 }, (_, i) =>
      ring(low + ((pylonTop - low) * i) / courses),
    );
    for (let j = 1; j <= courses; j++)
      for (let i = 0; i < 4; i++) {
        const k = (i + 1) % 4;
        const [a, b, c, d] = [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]];
        const cuts = i === 0 ? (j % 2 ? [0, 1] : [0, 0.5, 1]) : j % 2 ? [0, 0.35, 1] : [0, 0.64, 1];
        for (let m = 1; m < cuts.length; m++) {
          const [s, t] = [cuts[m - 1], cuts[m]];
          const pick = (index * 11 + j * 7 + i * 5 + m * 3 + ((j * j) % 5)) % marble.length;
          face(
            out,
            'stone',
            [mix(a, b, s), mix(a, b, t), mix(d, c, t), mix(d, c, s)],
            marble[pick],
          );
        }
      }
    lid(out, 'stone', rings.at(-1), pale);
    lid(out, 'stone', rings[0], pale, false);
  }
  if (!detail) return;
  loft(out, 'stone', [ring(low - 0.02, 0.05), ring(6.6, 0.05)], foot);
  for (const [y, u] of [
    [16.75, 0.3],
    [25.2, 0],
    [34.5, 0],
    [43.6, 0],
    [51.2, 0.3],
  ]) {
    const v = shaft(y)[2][1] - 0.05;
    const p = (a, b, d) => at([a, b, d]);
    face(
      out,
      'metal',
      [
        p(u + 0.3, y - 0.58, v),
        p(u - 0.3, y - 0.58, v),
        p(u - 0.3, y + 0.58, v),
        p(u + 0.3, y + 0.58, v),
      ],
      dark,
    );
    if (detail > 2)
      for (const h of [-0.2, 0.15])
        block(out, 'metal', at, [u - 0.29, y + h, v - 0.04], [u + 0.29, y + h + 0.06, v + 0.03], foot);
  }
}

/** Outline of a slab with its corners inside the pylons. */
function slabRing(a, y, corner) {
  const w = (a - corner / 2) / HALF;
  return [TURN, 3 * TURN, 5 * TURN].flatMap((angle) => {
    const at = frame(angle);
    return [at([-w, y, corner]), at([w, y, corner])];
  });
}

function slabs(out, detail) {
  const upper = [slabRing(3.04, 52.8, 5.9), slabRing(3.54, 53.9, 5.9)];
  loft(out, 'stone', upper, fascia);
  loft(out, 'metal', [slabRing(3.6, 53.88, 5.9), slabRing(3.6, 54.06, 5.9)], lip);
  const outer = [slabRing(3.07, 48.35, 5.9), slabRing(3.36, 49.4, 5.9)];
  if (detail === 0) loft(out, 'stone', outer, fascia);
  else {
    const rim = slabRing(2.6, 48.35, 5);
    const deep = slabRing(2.6, 48.6, 5);
    ringFaces(out, 'stone', deep, rim, fascia);
    ringFaces(out, 'stone', rim, outer[0], fascia);
    ringFaces(out, 'stone', outer[0], outer[1], fascia);
    lid(out, 'stone', outer[1], paving);
    lid(out, 'figure', deep, ceiling, false);
    if (detail > 1)
      for (const side of sides)
        bar(out, 'figure', frame(side), [0, 48.62, -4], [0, 48.62, 2.55], 0.12, ceiling);
  }
  loft(out, 'stone', [slabRing(2.3, 54.02, 4.4), slabRing(2.3, 55.6, 4.4)], fascia);
}

/* ------------------------------------------------------------------ angels */

/** Upright feathers of a wing: distance range, top. The tallest stands outermost. */
const feathers = [
  [5.55, 5.95, 66],
  [5.14, 5.56, 64.6],
  [4.76, 5.15, 64.05],
  [4.33, 4.77, 63.3],
  [3.9, 4.34, 62.1],
];
const shoulder = [
  [6.2, 56.9],
  [6.22, 57.3],
  [5.92, 58],
  [5.62, 58.6],
  [5.5, 59.2],
  [5.6, 59.62],
  [5.93, 59.95],
  [5.93, 60.5],
  [3.92, 60.5],
  [3.88, 59.3],
  [3.72, 58.6],
  [3.5, 58],
  [3.35, 57.4],
  [3.35, 56.9],
];

function wing(out, at, sign, detail) {
  const place = (v, y, u) => at([sign * u, y, v]);
  if (detail === 0) {
    const outline = [
      [6.2, 56.9],
      [5.55, 59.2],
      [5.95, 60],
      [5.95, 66],
      [5.55, 66],
      [3.9, 62.1],
      [3.35, 56.9],
    ];
    extrude(out, 'figure', outline, place, 0.38, 0.76, gold);
    return;
  }
  for (const [i, [a, b, top]] of feathers.entries()) {
    const thick = i % 2 ? [0.38, 0.62] : [0.34, 0.66];
    block(out, 'figure', ([u, y, v]) => place(v, y, u), [thick[0], 60, a], [thick[1], top, b], i % 2 ? goldShade : gold);
  }
  extrude(out, 'figure', shoulder, place, 0.42, 0.84, gold);
  if (detail < 2) return;
  const hub = [4.85, 58.75];
  for (const [v, y] of [
    [5.95, 57.2],
    [5.3, 57],
    [4.6, 57],
    [3.95, 57.1],
    [3.6, 57.9],
    [3.85, 58.9],
  ]) {
    const mix = (t) => [hub[0] + (v - hub[0]) * t, hub[1] + (y - hub[1]) * t];
    const [a, b] = [mix(0.35), mix(0.97)];
    bar(
      out,
      'figure',
      at,
      [sign * 0.84, a[1], a[0]],
      [sign * 0.84, b[1], b[0]],
      0.07,
      goldShade,
    );
  }
}

function angel(out, at, detail) {
  for (const sign of [-1, 1]) wing(out, at, sign, detail);
  if (detail === 0) {
    turned(
      out,
      'figure',
      at,
      [
        [0, 54, 6.45, 0.2, 0.2],
        [0, 57.1, 6.6, 0.55, 0.5],
        [0, 59.8, 6.45, 0.32, 0.3],
      ],
      4,
      gold,
    );
    return;
  }
  const n = [0, 6, 8, 12][detail];
  const v = 6.5;
  turned(
    out,
    'figure',
    at,
    [
      [0, 54.12, v - 0.02, 0.17, 0.12],
      [0, 54.5, v, 0.24, 0.17],
      [0, 55.5, v, 0.34, 0.24],
      [0, 56.4, v + 0.04, 0.45, 0.32],
      [0, 57.1, v + 0.05, 0.42, 0.3],
    ],
    n,
    gold,
  );
  turned(
    out,
    'figure',
    at,
    [
      [0, 56.9, v, 0.4, 0.29],
      [0, 57.6, v - 0.02, 0.35, 0.26],
      [0, 58.3, v - 0.06, 0.47, 0.29],
      [0, 58.72, v - 0.08, 0.5, 0.25],
      [0, 58.95, v - 0.08, 0.2, 0.17],
      [0, 59.2, v - 0.06, 0.14, 0.14],
    ],
    n,
    gold,
  );
  ball(out, 'figure', at, [0, 59.44, v + 0.02], [0.24, 0.35, 0.27], n, detail + 3, gold);
  ball(out, 'figure', at, [0, 59.52, v - 0.1], [0.34, 0.38, 0.28], n, detail + 2, hair);
  for (const sign of [-1, 1]) {
    const s = (a, y, d) => [sign * a, y, d];
    bar(out, 'figure', at, s(0.46, 58.62, v), s(0.74, 57.25, v + 0.24), 0.25, gold);
    bar(out, 'figure', at, s(0.74, 57.33, v + 0.24), s(0.08, 57.02, v + 0.52), 0.21, gold);
    bar(out, 'figure', at, s(0.44, 57, v), s(0.36, 54.95, v), 0.17, goldShade);
    if (detail > 1) {
      const lo = Math.min(sign * 0.04, sign * 0.19);
      block(out, 'figure', at, [lo, 53.94, 6.2], [lo + 0.15, 54.16, 6.78], gold);
    }
  }
  const around = [0, 8, 14, 20][detail];
  const tube = [0, 4, 6, 8][detail];
  const faces = [];
  const point = (j, i) => {
    const a = (2 * Math.PI * j) / around;
    const t = (2 * Math.PI * i) / tube;
    const r = 0.44 + 0.16 * Math.cos(t);
    return at([r * Math.sin(a), 56.32 + r * Math.cos(a), v + 0.5 + 0.16 * Math.sin(t)]);
  };
  for (let j = 0; j < around; j++)
    for (let i = 0; i < tube; i++)
      faces.push([point(j, i), point(j + 1, i), point(j + 1, i + 1), point(j, i + 1)]);
  body(out, 'figure', faces, goldShade);
  if (detail < 2) return;
  for (const u of [-0.3, 0.3]) bar(out, 'metal', at, [u, 59.8, 5.3], [u, 65.5, 5.3], 0.06, steel);
  const bays = detail > 2 ? 8 : 5;
  for (let i = 0; i < bays; i++) {
    const [a, b] = [60 + (5.4 * i) / bays, 60 + (5.4 * (i + 1)) / bays];
    bar(out, 'metal', at, [-0.3, a, 5.3], [0.3, b, 5.3], 0.04, steel);
    bar(out, 'metal', at, [0.3, a, 5.34], [-0.3, b, 5.34], 0.04, steel);
  }
  block(out, 'metal', at, [-0.4, 64.4, 5.2], [0.4, 64.65, 5.4], steel);
  bar(out, 'metal', at, [0, 64.6, 5.3], [0, 65.9, 5.3], 0.05, steel);
  block(out, 'metal', at, [-0.2, 65.8, 5.2], [0.2, 66.05, 5.4], dark);
}

function buildShrine(out, detail) {
  podium(out, detail);
  chamber(out, detail);
  slabs(out, detail);
  for (const [i, angle] of [TURN, 3 * TURN, 5 * TURN].entries()) {
    const at = frame(angle);
    pylon(out, at, detail, i);
    angel(out, at, detail);
  }
}

export const buildSkyline = (out) => buildShrine(out, 0);
export const buildDistrict = (out) => buildShrine(out, 1);
export const buildStreet = (out) => buildShrine(out, 2);
export const buildCloseup = (out) => buildShrine(out, 3);
