import {
  fbox,
  lathe,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

/**
 * Saint John at Kaneo. +X is east (apse), +Z is south (lake). The origin lies below the center of
 * the drum; y = 0 is the paved strip along the north wall. Main sizes were fitted to four open
 * photographs and to the mapped outline.
 */
export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
};

const LIME = rgb('b3a68f');
const MIXED = rgb('b8936f');
const FOOTING = rgb('a39a88');
const BRICK = rgb('a5614a');
const BRICKS = ['a35c45', 'b06a50', '96523e', 'ab6a54'].map((h) => rgb(h));
const MORTAR = rgb('bd957a');
const INFILL = rgb('ab7259');
const VERGE = rgb('d3cbbb');
const TILE = rgb('a34a33');
const TILES = ['a8492f', 'b85a3c', '96402c', 'ac5438', '8c4431'].map((h) => rgb(h));
const LEAD = rgb('4d545c');
const PLASTER = rgb('c9b894');
const GLASS = rgb('2b2c2e');
const WOOD = rgb('6b5340');
const OAK = rgb('4a3a2f');
const WHITE = rgb('dcdad2');
const PAVING = rgb('a79f90');
const ROCK = rgb('8d8474');

const WEST = -5.16;
const EAST = 4.22;
const SIDE = 3.75;
const NAVE = 1.92;
const ARM = 2.12;
const FOOT = -1.8;
const LOW = 3.62;
const slope = (y0, y1, run) => (y1 - y0) / run;
/** Roof lines: outer eave height and offset, ridge height. */
const CROSS = { ridge: 6.37, eave: 5.48, out: 2.27 };
const LONG = { ridge: 6.42, eave: 5.31, out: 2.05 };
const LEAN = { top: 4.58, eave: 3.69, out: 3.9 };

const sub = (a, b) => a.map((v, i) => v - b[i]);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => {
  const d = Math.hypot(...a);
  return a.map((v) => v / d);
};

/** Convex planar polygon that faces along `toward`, whatever the point order. */
function poly(out, slot, points, color, toward) {
  let n = [0, 0, 0];
  for (let i = 1; i < points.length - 1; i++) {
    const c = cross(sub(points[i], points[0]), sub(points[i + 1], points[0]));
    n = n.map((v, k) => v + c[k]);
  }
  if (Math.hypot(...n) < 1e-7) return;
  const ring = dot(n, toward) >= 0 ? points : points.toReversed();
  const normal = unit(dot(n, toward) >= 0 ? n : n.map((v) => -v));
  const uv = () => [0, 0];
  if (ring.length === 4)
    out.addQuad(
      slot,
      'palette:#ffffff',
      ring,
      normal,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      color,
    );
  else out.addConvexPolygon(slot, 'palette:#ffffff', ring, normal, uv, color);
}

const lineTop = (points) => (u) => {
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b] = [points[i], points[i + 1]];
    if (u <= b[0] + 1e-9 && b[0] > a[0]) return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]);
  }
  return points.at(-1)[1];
};
/** Heights where the rough footing ends and where pale stone starts above the brick courses. */
const BAND = { foot: 0.6, top: 2.96 };
const band = (out, f, a, b, y0, y1, color) => {
  const toward = sub(f.P(0, 0, 1), f.P(0, 0, 0));
  poly(out, 'rubble', [f.P(a, y0), f.P(b, y0), f.P(b, y1), f.P(a, y1)], color, toward);
};
/** Arched opening: middle u, sill, half width and springing height. */
const arched = (u, sill, half, spring, steps) => ({
  u0: u - half,
  u1: u + half,
  sill,
  head: roundArch(half, steps).map(([a, b]) => [u + a, spring + b]),
  ring: [
    [u - half, sill],
    ...roundArch(half, steps).map(([a, b]) => [u + a, spring + b]),
    [u + half, sill],
  ],
});

/** Opening with a level head. */
const flat = (u, sill, half, top) => ({
  u0: u - half,
  u1: u + half,
  sill,
  head: [
    [u - half, top],
    [u + half, top],
  ],
  ring: [
    [u - half, sill],
    [u - half, top],
    [u + half, top],
    [u + half, sill],
  ],
});

/** Wall skin at depth d between a base line and a top line, with arched holes left out. */
function skin(out, slot, f, d, bottom, top, color, holes = []) {
  const cuts = [...top.map((p) => p[0]), ...holes.flatMap((h) => h.head.map((p) => p[0]))];
  const [first, last] = [top[0][0], top.at(-1)[0]];
  const us = [...new Set(cuts.map((v) => +v.toFixed(6)))]
    .filter((v) => v >= first - 1e-6 && v <= last + 1e-6)
    .sort((a, b) => a - b);
  const high = lineTop(top);
  const toward = f.P(0, 0, 1).map((v, i) => v - f.P(0, 0, 0)[i]);
  for (let i = 0; i < us.length - 1; i++) {
    const [a, b] = [us[i], us[i + 1]];
    if (b - a < 1e-5) continue;
    const m = (a + b) / 2;
    let low = () => bottom;
    const piece = (from, to) => {
      const ring = [
        [a, from(a)],
        [b, from(b)],
        [b, to(b)],
        [a, to(a)],
      ].filter((p, k, all) => Math.abs(p[1] - all[(k + 3) % 4][1]) > 1e-5 || k % 2 === 1);
      const clean = ring.filter(
        (p, k) => k === 0 || Math.hypot(p[0] - ring[k - 1][0], p[1] - ring[k - 1][1]) > 1e-5,
      );
      if (clean.length > 2)
        poly(
          out,
          slot,
          clean.map(([u, y]) => f.P(u, y, d)),
          color,
          toward,
        );
    };
    for (const h of holes.filter((h) => m > h.u0 && m < h.u1).sort((p, q) => p.sill - q.sill)) {
      const under = low;
      if (h.sill - under(m) > 1e-5) piece(under, () => h.sill);
      low = lineTop(h.head);
    }
    piece(low, high);
  }
}

/** Side faces of an arched recess from depth d0 (outside) back to d1. */
function reveal(out, slot, f, hole, d0, d1, color) {
  const ring = [...hole.ring, hole.ring[0]];
  const mid = [(hole.u0 + hole.u1) / 2, hole.head[0][1]];
  for (let i = 0; i < ring.length - 1; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-5) continue;
    const c = f.P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
    poly(
      out,
      slot,
      [f.P(...a, d0), f.P(...b, d0), f.P(...b, d1), f.P(...a, d1)],
      color,
      sub(f.P(...mid, 0), c),
    );
  }
}

/** Ring of single bricks around an arch, with jambs down to `sill`. */
function voussoirs(out, f, u, sill, spring, r0, r1, back, front, level, size = 0.15) {
  if (!level) return;
  const arc = Math.PI * r1;
  const n = Math.max(6, Math.round(arc / (level === 3 ? size : level === 2 ? size * 2 : 1)));
  const points = [];
  const down = spring - sill;
  const m = down > 0.05 ? Math.max(1, Math.round(down / (level === 3 ? size : size * 3))) : 0;
  for (let i = m; i > 0; i--) points.push([-1, 0, spring - (down * i) / m]);
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (Math.PI * i) / n;
    points.push([Math.cos(a), Math.sin(a), spring]);
  }
  for (let i = 1; i <= m; i++) points.push([1, 0, spring - (down * i) / m]);
  const at = ([c, s, y], r, d) => f.P(u + c * r, y + s * r, d);
  const toward = sub(f.P(0, 0, 1), f.P(0, 0, 0));
  for (let i = 0; i < points.length - 1; i++) {
    const [p, q] = [points[i], points[i + 1]];
    const color = level > 1 && i % 2 ? MORTAR : BRICKS[(i * 7) % 4];
    poly(
      out,
      'brick',
      [at(p, r0, front), at(q, r0, front), at(q, r1, front), at(p, r1, front)],
      color,
      toward,
    );
    const middle = f.P(u, (p[2] + q[2]) / 2, 0);
    const outward = sub(mix(at(p, r1, 0), at(q, r1, 0), 0.5), middle);
    poly(
      out,
      'brick',
      [at(p, r1, front), at(q, r1, front), at(q, r1, back), at(p, r1, back)],
      color,
      outward,
    );
    if (level < 2) continue;
    poly(
      out,
      'brick',
      [at(p, r0, front), at(q, r0, front), at(q, r0, back), at(p, r0, back)],
      color,
      outward.map((v) => -v),
    );
  }
  if (sill > 0 && m)
    for (const s of [-1, 1])
      poly(
        out,
        'brick',
        [
          f.P(u + s * r0, sill, front),
          f.P(u + s * r1, sill, front),
          f.P(u + s * r1, sill, back),
          f.P(u + s * r0, sill, back),
        ],
        BRICK,
        [0, -1, 0],
      );
}

/** Thin raised brick course from u0 to u1, left out where a hole or arch interrupts it. */
function course(out, f, u0, u1, y, tall, d, color, gaps = []) {
  let from = u0;
  const emit = (a, b) => {
    if (b - a < 0.12) return;
    const q = (u, h, k) => f.P(u, h, k);
    const toward = sub(f.P(0, 0, 1), f.P(0, 0, 0));
    const front = d + 0.03;
    poly(
      out,
      'brick',
      [q(a, y, front), q(b, y, front), q(b, y + tall, front), q(a, y + tall, front)],
      color,
      toward,
    );
    poly(
      out,
      'brick',
      [q(a, y + tall, front), q(b, y + tall, front), q(b, y + tall, d), q(a, y + tall, d)],
      color,
      [0, 1, 0],
    );
    poly(out, 'brick', [q(a, y, front), q(b, y, front), q(b, y, d), q(a, y, d)], color, [0, -1, 0]);
  };
  for (const [a, b] of gaps.toSorted((p, q) => p[0] - q[0])) {
    if (a > from) emit(from, Math.min(a, u1));
    from = Math.max(from, b);
  }
  if (from < u1) emit(from, u1);
}
/** Pairs of brick courses between two heights; `free(y)` lists what interrupts them. */
function courses(out, f, u0, u1, y0, y1, d, level, free) {
  if (level < 2) return;
  const step = level === 3 ? 0.27 : 0.54;
  for (let y = y0, i = 0; y < y1; y += step, i++) {
    course(out, f, u0, u1, y, 0.045, d, BRICKS[i % 4], free(y));
    if (level === 3)
      course(out, f, u0, u1, y + 0.085, 0.045, d, BRICKS[(i + 2) % 4], free(y + 0.085));
  }
}

/** Plaster window panel with round panes. */
function panes(out, f, hole, d, disks, level) {
  skin(out, 'stone', f, d, hole.sill, hole.head, level ? PLASTER : GLASS);
  if (!level) return;
  const sides = level === 3 ? 10 : 6;
  const toward = sub(f.P(0, 0, 1), f.P(0, 0, 0));
  for (const [u, y, r] of disks)
    poly(
      out,
      'metal',
      Array.from({ length: sides }, (_, i) => {
        const a = (Math.PI * 2 * i) / sides;
        return f.P(u + Math.cos(a) * r, y + Math.sin(a) * r, d + 0.03);
      }),
      GLASS,
      toward,
    );
}

/** Roof plane: a slab with a light mortar edge and rows of barrel tiles running down it. */
function tiled(out, points, level, { thick = 0.08, row = 0.21, edge = VERGE } = {}) {
  const up = [0, 1, 0];
  poly(out, 'tile', points, TILE, up);
  const low = points.map(([x, y, z]) => [x, y - thick, z]);
  poly(out, 'stone', low, edge, [0, -1, 0]);
  const middle = points.reduce((a, p) => a.map((v, i) => v + p[i] / points.length), [0, 0, 0]);
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    const m = mix(points[i], points[j], 0.5);
    let side = cross(sub(points[j], points[i]), up);
    if (dot(side, sub(m, middle)) < 0) side = side.map((v) => -v);
    poly(out, 'stone', [points[i], points[j], low[j], low[i]], edge, side);
  }
  if (level < 2) return;
  let n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  if (n[1] < 0) n = n.map((v) => -v);
  n = unit(n);
  const down = unit(
    sub(
      n.map((v) => v * n[1]),
      up,
    ),
  );
  const along = cross(n, down);
  const flat = points.map((p) => [dot(sub(p, points[0]), along), dot(sub(p, points[0]), down)]);
  const [from, to] = [Math.min(...flat.map((p) => p[0])), Math.max(...flat.map((p) => p[0]))];
  const pitch = level === 3 ? row : row * 1.6;
  const count = Math.max(1, Math.round((to - from) / pitch));
  const wide = (to - from) / count;
  const range = (c) => {
    const hits = [];
    for (let i = 0; i < flat.length; i++) {
      const [a, b] = [flat[i], flat[(i + 1) % flat.length]];
      if (a[0] <= c !== b[0] <= c) hits.push(a[1] + ((b[1] - a[1]) * (c - a[0])) / (b[0] - a[0]));
    }
    return hits.length < 2 ? undefined : [Math.min(...hits), Math.max(...hits)];
  };
  const put = (c, k, h) => points[0].map((v, i) => v + along[i] * c + down[i] * k + n[i] * h);
  for (let i = 0; i < count; i++) {
    const c = from + wide * (i + 0.5);
    const [l, r] = [range(c - wide * 0.34), range(c + wide * 0.34)];
    if (!l || !r) continue;
    const [k0, k1] = [Math.max(l[0], r[0]), Math.min(l[1], r[1]) + 0.03];
    if (k1 - k0 < 0.12) continue;
    const parts = level === 3 ? Math.max(1, Math.round((k1 - k0) / 0.45)) : 1;
    const w = wide * 0.34;
    const t = wide * 0.17;
    for (let j = 0; j < parts; j++) {
      const [a, b] = [k0 + ((k1 - k0) * j) / parts, k0 + ((k1 - k0) * (j + 1)) / parts];
      const color = TILES[(i * 3 + j * 7 + points.length) % 5];
      const [h0, h1] = [0.05, 0.068];
      const strip = [
        [-w, 0],
        [-t, 1],
        [t, 1],
        [w, 0],
      ];
      for (let s = 0; s < 3; s++) {
        const [p, q] = [strip[s], strip[s + 1]];
        const lift = s === 1 ? n : n.map((v, x) => v * 0.6 + along[x] * (s ? 1 : -1));
        poly(
          out,
          'tile',
          [
            put(c + p[0], a, p[1] * h0),
            put(c + q[0], a, q[1] * h0),
            put(c + q[0], b, q[1] * h1),
            put(c + p[0], b, p[1] * h1),
          ],
          color,
          lift,
        );
      }
      poly(
        out,
        'tile',
        strip.map(([s, h]) => put(c + s, b, h * h1)),
        color,
        down,
      );
    }
  }
}

/** Half-round ridge tiles between two points. */
function ridge(out, a, b, level, color = TILES[1]) {
  if (level < 2) return;
  const d = unit(sub(b, a));
  const s = unit(cross(d, [0, 1, 0]));
  const up = cross(s, d);
  const r = 0.085;
  const arc = [
    [-1, -0.35],
    [-0.62, 0.75],
    [0.62, 0.75],
    [1, -0.35],
  ].map(([p, q]) => s.map((v, i) => v * p * r + up[i] * q * r));
  const move = (p, v) => p.map((x, i) => x + v[i]);
  for (let i = 0; i < 3; i++)
    poly(
      out,
      'tile',
      [move(a, arc[i]), move(b, arc[i]), move(b, arc[i + 1]), move(a, arc[i + 1])],
      color,
      i === 1 ? up : s.map((v, k) => v * (i ? 1 : -1) + up[k] * 0.5),
    );
  for (const [p, v] of [
    [a, d.map((x) => -x)],
    [b, d],
  ])
    poly(
      out,
      'tile',
      arc.map((q) => move(p, q)),
      VERGE,
      v,
    );
}

/** Window with two arched lights under one brick arch, set into a recess at depth d. */
function twinWindow(out, f, u, sill, d, level) {
  const steps = level > 1 ? 10 : 4;
  const niche = arched(u, sill, 0.46, sill + 0.86, steps);
  reveal(out, 'brick', f, niche, d, d - 0.1, BRICK);
  const lights = [-0.22, 0.22].map((s) =>
    arched(u + s, sill + 0.05, 0.13, sill + 0.79, level > 1 ? 6 : 4),
  );
  skin(out, 'brick', f, d - 0.1, sill, niche.head, MIXED, level ? lights : []);
  if (!level) return;
  for (const [i, h] of lights.entries()) {
    const x = u + (i ? 0.22 : -0.22);
    reveal(out, 'brick', f, h, d - 0.1, d - 0.2, BRICK);
    panes(
      out,
      f,
      h,
      d - 0.2,
      [0.17, 0.44, 0.71].map((y) => [x, sill + y, 0.085]),
      level,
    );
    if (level > 1)
      voussoirs(out, f, x, sill + 0.79, sill + 0.79, 0.13, 0.2, d - 0.1, d - 0.06, level, 0.09);
  }
  voussoirs(out, f, u, sill, sill + 0.86, 0.46, 0.7, d, d + 0.04, level, 0.12);
  if (level)
    fbox(out, 'metal', f, u - 0.5, u + 0.5, sill - 0.07, sill, d - 0.1, d + 0.09, LEAD, {
      bottom: true,
    });
}

/** North and south fronts: one flat wall with the gable of the cross arm in the middle. */
function longFront(out, south, level) {
  const f = south ? wallFace([WEST, SIDE], [EAST, SIDE]) : wallFace([EAST, -SIDE], [WEST, -SIDE]);
  const length = EAST - WEST;
  const mid = south ? -WEST : EAST;
  const steps = level > 1 ? 18 : level ? 7 : 3;
  const top = CROSS.eave - 0.05 + slope(CROSS.eave, CROSS.ridge, CROSS.out) * (CROSS.out - ARM);
  const recess = arched(mid, 3.5, 1.42, 4.11, steps);
  const window = arched(mid, 0.85, 0.36, 2.38, level > 1 ? 10 : 4);
  const crown = [
    [mid - ARM, top],
    [mid, CROSS.ridge - 0.06],
    [mid + ARM, top],
  ];
  for (const [a, b] of [
    [0, mid - ARM],
    [mid + ARM, length],
  ]) {
    band(out, f, a, b, BAND.foot, BAND.top, MIXED);
    band(out, f, a, b, BAND.top, LOW, LIME);
  }
  band(out, f, 0, length, FOOT, BAND.foot, FOOTING);
  skin(out, 'rubble', f, 0, BAND.foot, crown, MIXED, level ? [recess, window] : [window]);
  const free = (y) => {
    const gaps = [];
    if (y < 2.95) {
      const half = y < 2.38 ? 0.56 : Math.sqrt(Math.max(0, 0.58 ** 2 - (y - 2.38) ** 2));
      if (half > 0) gaps.push([mid - half, mid + half]);
    }
    if (y > 3.3) gaps.push([mid - 1.86, mid + 1.86]);
    return gaps;
  };
  courses(out, f, 0.03, length - 0.03, 0.72, 2.95, 0, level, free);
  courses(out, f, mid - ARM, mid + ARM, 2.97, 3.3, 0, level, free);
  reveal(out, 'brick', f, window, 0, -0.14, BRICK);
  const holes = [];
  for (let i = 0; i < 5; i++)
    for (const x of i % 2 ? [0] : [-0.2, 0.2]) holes.push([mid + x, 1.1 + i * 0.3, 0.08]);
  if (level === 3) holes.push([mid, 2.6, 0.08], [mid - 0.2, 1.4, 0.07], [mid + 0.2, 2, 0.07]);
  panes(out, f, window, -0.14, holes, level);
  voussoirs(out, f, mid, 2.2, 2.38, 0.36, 0.56, 0, 0.05, level, 0.12);
  if (!level) return;
  reveal(out, 'brick', f, recess, 0, -0.16, BRICK);
  const niche = arched(mid, 4.12, 0.46, 4.98, level > 1 ? 10 : 4);
  skin(out, 'rubble', f, -0.16, 3.5, recess.head, MIXED, [niche]);
  twinWindow(out, f, mid, 4.12, -0.16, level);
  voussoirs(out, f, mid, 2.95, 4.11, 1.42, 1.86, 0, 0.05, level, 0.13);
  fbox(out, 'metal', f, mid - 1.42, mid + 1.42, 3.42, 3.5, -0.16, 0.08, LEAD, { bottom: true });
  courses(out, f, mid - 1.38, mid + 1.38, 3.62, 4.0, -0.16, level, () => []);
}

/** West front: nave gable, lean-to walls and the entrance. */
function westFront(out, level) {
  const f = wallFace([WEST, -SIDE], [WEST, SIDE]);
  const at = (z) => z + SIDE;
  const steps = level > 1 ? 18 : level ? 7 : 3;
  const eave = LONG.eave - 0.05 + slope(LONG.eave, LONG.ridge, LONG.out) * (LONG.out - NAVE);
  const lean = LEAN.eave - 0.05 + slope(LEAN.eave, LEAN.top, LEAN.out - NAVE) * (LEAN.out - SIDE);
  const recess = arched(at(0), 3.4, 1.2, 4.5, steps);
  // Low timber door below a long oak lintel, with a small painted niche above it.
  const door = flat(at(-0.12), 0.12, 0.65, 1.92);
  const lunette = arched(at(-0.12), 2.24, 0.42, 2.5, level > 1 ? 10 : 4);
  for (const [a, b, ya, yb] of [
    [-SIDE, -NAVE, lean, LEAN.top - 0.06],
    [NAVE, SIDE, LEAN.top - 0.06, lean],
  ]) {
    band(out, f, at(a), at(b), FOOT, BAND.foot, MIXED);
    band(out, f, at(a), at(b), BAND.foot, BAND.top, MIXED);
    const line = [
      [at(a), ya],
      [at(b), yb],
    ];
    skin(out, 'rubble', f, 0, BAND.top, line, LIME);
  }
  const gable = [
    [at(-NAVE), eave],
    [at(0), LONG.ridge - 0.06],
    [at(NAVE), eave],
  ];
  skin(out, 'rubble', f, 0, FOOT, gable, MIXED, level ? [recess, door, lunette] : [door]);
  reveal(out, 'rubble', f, door, 0, -0.22, FOOTING);
  skin(out, 'wood', f, -0.22, 0.12, door.head, WOOD);
  courses(out, f, 0.03, 2 * SIDE - 0.03, 0.72, 2.95, 0, level, (y) => {
    if (y < 2.09) return [y < 1.84 ? [at(-0.8), at(0.56)] : [at(-1.36), at(0.98)]];
    const half = Math.sqrt(Math.max(0, 0.62 ** 2 - Math.max(0, y - 2.5) ** 2));
    return half > 0 ? [[at(-0.12 - half), at(-0.12 + half)]] : [];
  });
  if (!level) return;
  for (const [i, y] of [0, 0.12].entries())
    fbox(
      out,
      'stone',
      f,
      at(-0.95 + i * 0.12),
      at(0.95 - i * 0.12),
      FOOT,
      y,
      0,
      0.55 - i * 0.27,
      PAVING,
    );
  fbox(out, 'wood', f, at(-1.32), at(0.94), 1.92, 2.07, -0.1, 0.07, OAK, { bottom: true });
  reveal(out, 'brick', f, lunette, 0, -0.14, BRICK);
  skin(out, 'stone', f, -0.14, 2.24, lunette.head, PLASTER);
  voussoirs(out, f, at(-0.12), 2.5, 2.5, 0.42, 0.57, 0, 0.05, level, 0.12);
  if (level > 1) {
    for (const u of [-0.77, 0.37])
      fbox(out, 'wood', f, at(u), at(u + 0.16), 0.12, 1.92, -0.22, -0.06, OAK);
    fbox(out, 'wood', f, at(-0.14), at(-0.1), 0.12, 1.9, -0.22, -0.17, OAK);
    // Outline of the painted bust in the niche.
    const bust = [
      [-0.27, 2.26],
      [0.27, 2.26],
      [0.2, 2.5],
      [0.1, 2.6],
      [0.09, 2.78],
      [-0.09, 2.78],
      [-0.1, 2.6],
      [-0.2, 2.5],
    ];
    poly(
      out,
      'stone',
      bust
        .slice(0, 4)
        .concat(bust.slice(6))
        .map(([u, y]) => f.P(at(-0.12) + u, y, -0.1)),
      rgb('a07a5c'),
      sub(f.P(0, 0, 1), f.P(0, 0, 0)),
    );
    poly(
      out,
      'stone',
      bust.slice(3, 7).map(([u, y]) => f.P(at(-0.12) + u, y, -0.1)),
      rgb('8a624a'),
      sub(f.P(0, 0, 1), f.P(0, 0, 0)),
    );
  }
  reveal(out, 'brick', f, recess, 0, -0.16, BRICK);
  const niche = arched(at(0.12), 4.12, 0.46, 4.98, level > 1 ? 10 : 4);
  skin(out, 'rubble', f, -0.16, 3.4, recess.head, MIXED, [niche]);
  twinWindow(out, f, at(0.12), 4.12, -0.16, level);
  voussoirs(out, f, at(0), 2.95, 4.5, 1.2, 1.56, 0, 0.05, level, 0.13);
  fbox(out, 'metal', f, at(-1.2), at(1.2), 3.32, 3.4, -0.16, 0.08, LEAD, { bottom: true });
}

/** Walls of the upper cross above the low corner bays, and the east wall. */
function upperWalls(out, level) {
  const top = LONG.eave - 0.05 + slope(LONG.eave, LONG.ridge, LONG.out) * (LONG.out - NAVE);
  const arm = CROSS.eave - 0.05 + slope(CROSS.eave, CROSS.ridge, CROSS.out) * (CROSS.out - ARM);
  const wall = (a, b, y0, y1) => {
    const f = wallFace(a, b);
    skin(
      out,
      'rubble',
      f,
      0,
      y0,
      [
        [0, y1],
        [f.length, y1],
      ],
      LIME,
    );
  };
  for (const [x0, x1] of [
    [WEST, -ARM],
    [ARM, EAST],
  ]) {
    wall([x0, NAVE], [x1, NAVE], LOW - 0.1, top);
    wall([x1, -NAVE], [x0, -NAVE], LOW - 0.1, top);
  }
  wall([ARM, SIDE], [ARM, NAVE], LOW - 0.1, arm);
  wall([-ARM, NAVE], [-ARM, SIDE], LOW - 0.1, arm);
  wall([-ARM, -SIDE], [-ARM, -NAVE], LOW - 0.1, arm);
  wall([ARM, -NAVE], [ARM, -SIDE], LOW - 0.1, arm);
  // east wall beside and above the apse
  for (const [a, b] of [
    [SIDE, NAVE],
    [-NAVE, -SIDE],
  ]) {
    const e = wallFace([EAST, a], [EAST, b]);
    band(out, e, 0, e.length, FOOT, BAND.foot, FOOTING);
    band(out, e, 0, e.length, BAND.foot, BAND.top, MIXED);
    band(out, e, 0, e.length, BAND.top, LOW, LIME);
    courses(out, e, 0.03, e.length - 0.03, 0.72, 2.95, 0, level, () => []);
  }
  const f = wallFace([EAST, NAVE], [EAST, -NAVE]);
  const half = 1.45;
  skin(
    out,
    'rubble',
    f,
    0,
    LOW - 0.1,
    [
      [0, top],
      [NAVE - half, 5.56],
      [NAVE + half, 5.56],
      [2 * NAVE, top],
    ],
    LIME,
  );
}

const APSE = [
  [EAST, NAVE],
  [5.37, 1.04],
  [5.37, -1.04],
  [EAST, -NAVE],
];
/** Three-sided apse with stepped brick niches and a band of diagonal bricks. */
function apse(out, level) {
  for (let i = 0; i < 3; i++) {
    const f = wallFace(APSE[i], APSE[i + 1]);
    const mid = f.length / 2 + (i === 1 ? 0 : i ? 0.12 : -0.12);
    const half = i === 1 ? 0.5 : 0.42;
    const niche = arched(mid, 1.12, half, 2.22, level > 1 ? 10 : 4);
    const line = [
      [0, 5.04],
      [f.length, 5.04],
    ];
    skin(
      out,
      'rubble',
      f,
      0,
      FOOT,
      [
        [0, 0.95],
        [f.length, 0.95],
      ],
      FOOTING,
    );
    skin(out, 'brick', f, 0, 0.95, line, MIXED, level ? [niche] : []);
    if (!level) continue;
    reveal(out, 'brick', f, niche, 0, -0.1, BRICK);
    const inner = arched(mid, 1.12, half - 0.16, 2.22, level > 1 ? 10 : 4);
    skin(out, 'brick', f, -0.1, 1.12, niche.head, INFILL, level ? [inner] : []);
    if (level) {
      reveal(out, 'brick', f, inner, -0.1, -0.2, BRICK);
      if (i === 1)
        panes(
          out,
          f,
          inner,
          -0.2,
          [1.4, 1.75, 2.1, 2.36].map((y) => [mid, y, 0.1]),
          level,
        );
      else {
        skin(out, 'brick', f, -0.2, 1.12, inner.head, INFILL);
        fbox(out, 'metal', f, mid - 0.06, mid + 0.06, 2.02, 2.14, -0.2, -0.17, GLASS, {
          bottom: true,
        });
      }
      voussoirs(out, f, mid, 1.12, 2.22, half, half + 0.2, 0, 0.05, level, 0.12);
      fbox(out, 'metal', f, mid - half, mid + half, 1.05, 1.12, -0.2, 0.08, LEAD, { bottom: true });
    }
    courses(out, f, 0.03, f.length - 0.03, 1.02, 3.6, 0, level, (y) => {
      const r = half + 0.24;
      const w = y < 2.22 ? r : Math.sqrt(Math.max(0, r * r - (y - 2.22) ** 2));
      return w > 0 ? [[mid - w, mid + w]] : [];
    });
    if (level > 1) {
      for (const y of [3.78, 4.62]) course(out, f, 0.02, f.length - 0.02, y, 0.07, 0, BRICKS[1]);
      const n = Math.round(f.length / (level === 3 ? 0.17 : 0.34));
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < n; k++) {
          const u = ((k + 0.5) * f.length) / n;
          const y = 3.93 + r * 0.22;
          const lean = r % 2 ? 0.07 : -0.07;
          const toward = sub(f.P(0, 0, 1), f.P(0, 0, 0));
          const w = level === 3 ? 0.035 : 0.06;
          poly(
            out,
            'brick',
            [
              f.P(u - lean - w, y, 0.03),
              f.P(u - lean + w, y, 0.03),
              f.P(u + lean + w, y + 0.18, 0.03),
              f.P(u + lean - w, y + 0.18, 0.03),
            ],
            BRICKS[(k + r) % 4],
            toward,
          );
        }
    }
  }
}

function lowRoofs(out, level) {
  const { top, eave, out: far } = LEAN;
  const west = WEST - 0.14;
  const east = EAST + 0.13;
  const run = far - NAVE;
  for (const s of [-1, 1]) {
    tiled(
      out,
      [
        [west, eave, s * far],
        [-ARM, eave, s * far],
        [-ARM, top, s * NAVE],
        [west, top, s * NAVE],
      ],
      level,
    );
    const hip = [east - run, top, s * NAVE];
    tiled(out, [[ARM, eave, s * far], [east, eave, s * far], hip, [ARM, top, s * NAVE]], level);
    tiled(out, [[east, eave, s * far], [east, eave, s * NAVE], hip], level);
    ridge(out, [east, eave + 0.03, s * far], [hip[0], hip[1] + 0.03, hip[2]], level);
    if (level) {
      const f = (a, b) =>
        s > 0 ? wallFace([a, NAVE], [b, NAVE]) : wallFace([b, -NAVE], [a, -NAVE]);
      fbox(out, 'metal', f(WEST, -ARM), 0, -ARM - WEST, top - 0.06, top + 0.14, 0, 0.07, LEAD, {
        bottom: true,
      });
      fbox(out, 'metal', f(ARM, hip[0]), 0, hip[0] - ARM, top - 0.06, top + 0.14, 0, 0.07, LEAD, {
        bottom: true,
      });
    }
  }
}

function crossRoofs(out, level) {
  const inner = 1.2;
  const front = SIDE + 0.14;
  for (const s of [-1, 1]) {
    for (const e of [-1, 1])
      tiled(
        out,
        [
          [e * CROSS.out, CROSS.eave, s * inner],
          [e * CROSS.out, CROSS.eave, s * front],
          [0, CROSS.ridge, s * front],
          [0, CROSS.ridge, s * inner],
        ],
        level,
      );
    ridge(
      out,
      [0, CROSS.ridge + 0.03, s * inner],
      [0, CROSS.ridge + 0.03, s * (front + 0.02)],
      level,
    );
    const west = WEST - 0.14;
    tiled(
      out,
      [
        [west, LONG.eave, s * LONG.out],
        [-inner, LONG.eave, s * LONG.out],
        [-inner, LONG.ridge, 0],
        [west, LONG.ridge, 0],
      ],
      level,
    );
    const east = EAST + 0.13;
    tiled(
      out,
      [
        [inner, LONG.eave, s * LONG.out],
        [east, LONG.eave, s * LONG.out],
        [east, 5.62, s * 1.478],
        [3.03, LONG.ridge, 0],
        [inner, LONG.ridge, 0],
      ],
      level,
    );
    ridge(out, [3.03, LONG.ridge + 0.03, 0], [east, 5.65, s * 1.478], level);
  }
  const east = EAST + 0.13;
  tiled(
    out,
    [
      [east, 5.62, -1.478],
      [east, 5.62, 1.478],
      [3.03, LONG.ridge, 0],
    ],
    level,
  );
  ridge(out, [WEST - 0.16, LONG.ridge + 0.03, 0], [-inner, LONG.ridge + 0.03, 0], level);
  ridge(out, [inner, LONG.ridge + 0.03, 0], [3.03, LONG.ridge + 0.03, 0], level);
  // apse roof
  const tip = [EAST, 5.58, 0];
  const ring = [
    [EAST, 5.1, 2.06],
    [5.52, 5.1, 1.13],
    [5.52, 5.1, -1.13],
    [EAST, 5.1, -2.06],
  ];
  for (let i = 0; i < 3; i++) tiled(out, [ring[i], ring[i + 1], tip], level);
  for (const i of [1, 2])
    ridge(out, [ring[i][0], ring[i][1] + 0.03, ring[i][2]], [tip[0], tip[1] + 0.03, 0], level);
}

const polar = (r, y, turn) => {
  const a = (turn * Math.PI) / 8;
  return [r * Math.cos(a), y, -r * Math.sin(a)];
};
/** Octagonal drum: windows to the four sides, blind arches between, a gable over each face. */
function drum(out, level) {
  // square base with small hipped corner roofs
  for (const [a, b] of [
    [
      [-ARM, ARM],
      [ARM, ARM],
    ],
    [
      [ARM, ARM],
      [ARM, -ARM],
    ],
    [
      [ARM, -ARM],
      [-ARM, -ARM],
    ],
    [
      [-ARM, -ARM],
      [-ARM, ARM],
    ],
  ]) {
    const f = wallFace(a, b);
    skin(
      out,
      'rubble',
      f,
      0,
      LOW,
      [
        [0, 6.12],
        [f.length, 6.12],
      ],
      LIME,
    );
  }
  poly(
    out,
    'metal',
    [
      [-ARM, 6.12, ARM],
      [ARM, 6.12, ARM],
      [ARM, 6.12, -ARM],
      [-ARM, 6.12, -ARM],
    ],
    LEAD,
    [0, 1, 0],
  );
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const tip = [a * 2.26, 6.2, b * 2.26];
      const top = [a * 1.36, 6.68, b * 1.36];
      tiled(out, [tip, [a * 2.26, 6.2, b * 0.72], top], level);
      tiled(out, [tip, [a * 0.72, 6.2, b * 2.26], top], level);
      ridge(out, [tip[0], tip[1] + 0.03, tip[2]], top, level);
    }
  const R = 2.2;
  const side = 2 * R * Math.sin(Math.PI / 8);
  const steps = level > 1 ? 12 : 4;
  for (let k = 0; k < 8; k++) {
    const a = polar(R, 0, 2 * k - 1);
    const b = polar(R, 0, 2 * k + 1);
    const f = wallFace([a[0], a[2]], [b[0], b[2]]);
    const mid = side / 2;
    const gable = [
      [0, 8.52],
      [mid, 9.18],
      [side, 8.52],
    ];
    const window = k % 2 === 0;
    const outer = arched(mid, 6.12, 0.58, 7.42, steps);
    skin(out, 'brick', f, 0, 6.12, gable, MIXED, level ? [outer] : []);
    if (level) {
      reveal(out, 'brick', f, outer, 0, -0.09, BRICK);
      const niche = arched(
        mid,
        window ? 6.6 : 6.72,
        window ? 0.24 : 0.36,
        window ? 7.55 : 7.42,
        level > 1 ? 10 : 4,
      );
      skin(out, 'brick', f, -0.09, 6.12, outer.head, MIXED, [niche]);
      reveal(out, 'brick', f, niche, -0.09, window ? -0.24 : -0.15, BRICK);
      if (window)
        panes(
          out,
          f,
          niche,
          -0.24,
          [6.82, 7.18, 7.54].map((y) => [mid, y, 0.16]),
          level,
        );
      else {
        skin(out, 'brick', f, -0.15, 6.72, niche.head, INFILL);
        fbox(out, 'metal', f, mid - 0.06, mid + 0.06, 7.42, 7.54, -0.15, -0.12, GLASS, {
          bottom: true,
        });
      }
      voussoirs(out, f, mid, 6.5, 7.42, 0.58, 0.76, 0, 0.05, level, 0.12);
      if (level > 1) {
        voussoirs(
          out,
          f,
          mid,
          window ? 6.9 : 7.42,
          window ? 7.55 : 7.42,
          window ? 0.24 : 0.36,
          window ? 0.4 : 0.5,
          -0.09,
          -0.05,
          level,
          0.1,
        );
        voussoirs(out, f, mid, 8.04, 8.04, 0.5, 0.63, 0, 0.05, level, 0.1);
        for (const s of [-1, 0, 1])
          fbox(
            out,
            'brick',
            f,
            mid + s * 0.2 - 0.05,
            mid + s * 0.2 + 0.05,
            8.3 - Math.abs(s) * 0.06,
            8.4 - Math.abs(s) * 0.06,
            0,
            0.04,
            BRICKS[2],
            { bottom: true },
          );
      }
    } else {
      const flat = arched(mid, 6.6, 0.24, 7.55, 2);
      if (window) skin(out, 'metal', f, 0.04, 6.6, flat.head, GLASS);
    }
    if (level > 1) {
      const p = polar(R + 0.02, 0, 2 * k - 1);
      lathe(
        out,
        'stone',
        [p[0], 6.3, p[2]],
        [
          [0.07, 0],
          [0.07, 2.05],
        ],
        6,
        VERGE,
      );
      fbox(
        out,
        'brick',
        wallFace([p[0] - 0.12, p[2] + 0.12], [p[0] + 0.12, p[2] + 0.12]),
        0,
        0.24,
        8.32,
        8.44,
        -0.24,
        0,
        BRICKS[0],
        { bottom: true },
      );
    }
    // gable roof over the face
    const rise = 0.76;
    const ridgeY = 9.27;
    const valley = (r) => ridgeY - rise * Math.sin(Math.PI / 8) * r;
    const face = (r) => [polar(r, ridgeY, 2 * k)];
    const [front] = face(2.254);
    const [back] = face(1.3);
    for (const s of [-1, 1])
      tiled(
        out,
        [front, polar(2.44, valley(2.44), 2 * k + s), polar(1.4, valley(1.4), 2 * k + s), back],
        level,
        { thick: 0.09, row: 0.19 },
      );
    ridge(out, [front[0], front[1] + 0.02, front[2]], [back[0], back[1] + 0.02, back[2]], level);
  }
  // inner ring and the low cone over it
  const inner = Array.from({ length: 8 }, (_, k) => polar(1.6, 0, 2 * k + 1));
  for (let k = 0; k < 8; k++) {
    const [a, b] = [inner[k], inner[(k + 1) % 8]];
    const f = wallFace([a[0], a[2]], [b[0], b[2]]);
    skin(
      out,
      'metal',
      f,
      0,
      8.6,
      [
        [0, 9.24],
        [f.length, 9.24],
      ],
      LEAD,
    );
    tiled(out, [polar(1.76, 9.27, 2 * k + 1), polar(1.76, 9.27, 2 * k + 3), [0, 10.12, 0]], level, {
      row: 0.19,
    });
    if (level > 1) ridge(out, polar(1.76, 9.3, 2 * k + 1), polar(0.2, 10.06, 2 * k + 1), level);
  }
  if (level)
    lathe(
      out,
      'metal',
      [0, 9.93, 0],
      [
        [0.42, 0.02],
        [0.05, 0.27],
      ],
      8,
      LEAD,
    );
  // white cross, its arms run north to south
  const f = wallFace([-0.05, -0.2], [-0.05, 0.2]);
  fbox(out, 'stone', f, 0.15, 0.25, 10.08, 11.02, -0.1, 0, WHITE, { bottom: true });
  fbox(out, 'stone', f, 0, 0.4, 10.66, 10.77, -0.1, 0, WHITE, { bottom: true });
}

/**
 * Paved court with its rubble retaining walls and parapets. The west, south and east edges are
 * mapped walls; the east court lies lower.
 */
const COURT = [
  [-9.4, -4.45],
  [-9.4, 8.1],
  [4.9, 8.2],
  [4.9, SIDE - 0.3],
  [EAST - 0.2, SIDE - 0.3],
  [EAST - 0.2, -4.45],
];
const EASTCOURT = [
  [4.9, 8.2],
  [8.9, 6.6],
  [12.3, 0.6],
  [9.6, -1.6],
  [EAST - 0.2, -4.45],
  [EAST - 0.2, SIDE - 0.3],
  [4.9, SIDE - 0.3],
];
/** Built walls end here; below them the cliff goes down past the lake level. */
const WALL = -4.6;
const DEEP = -19.5;
const LOWER = -0.62;
function terrace(out, level) {
  const slab = (ring, y, color) => {
    // both courts are split into convex pieces along the church's east wall
    poly(
      out,
      'stone',
      ring.map(([x, z]) => [x, y, z]),
      color,
      [0, 1, 0],
    );
  };
  slab([COURT[0], COURT[1], [EAST - 0.2, 8.195], COURT[5]], 0, PAVING);
  slab([COURT[4], [EAST - 0.2, 8.195], COURT[2], COURT[3]], 0, PAVING);
  slab([EASTCOURT[0], EASTCOURT[1], EASTCOURT[2], EASTCOURT[3], [4.9, -4.012]], LOWER, PAVING);
  slab([[4.9, -4.012], EASTCOURT[4], EASTCOURT[5], EASTCOURT[6]], LOWER, PAVING);
  const face = (a, b, y0, y1, color = FOOTING) => {
    const f = wallFace(a, b);
    if (y0 > WALL) return band(out, f, 0, f.length, y0, y1, color);
    band(out, f, 0, f.length, WALL, y1, color);
    band(out, f, 0, f.length, y0, WALL, ROCK);
  };
  face(COURT[0], COURT[1], DEEP, 0);
  face(COURT[1], COURT[2], DEEP, 0);
  face(EASTCOURT[0], EASTCOURT[1], DEEP, LOWER);
  face(EASTCOURT[1], EASTCOURT[2], DEEP, LOWER);
  face(EASTCOURT[2], EASTCOURT[3], DEEP, LOWER);
  face(EASTCOURT[3], EASTCOURT[4], DEEP, LOWER);
  face(COURT[5], COURT[0], DEEP, 0);
  face(COURT[2], COURT[3], LOWER, 0);
  face(COURT[3], COURT[4], LOWER, 0);
  face([EAST - 0.2, -SIDE], [EAST - 0.2, -4.45], LOWER, 0);
  const ring = [
    COURT[0],
    COURT[1],
    COURT[2],
    EASTCOURT[1],
    EASTCOURT[2],
    EASTCOURT[3],
    EASTCOURT[4],
    COURT[5],
  ];
  poly(
    out,
    'rubble',
    [ring[0], ring[1], ring[2], ring[7]].map(([x, z]) => [x, DEEP, z]),
    FOOTING,
    [0, -1, 0],
  );
  poly(
    out,
    'rubble',
    [ring[7], ring[2], ring[3], ring[4], ring[5]].map(([x, z]) => [x, DEEP, z]),
    FOOTING,
    [0, -1, 0],
  );
  const parapet = (a, b, y, tall) => {
    const f = wallFace(a, b);
    fbox(out, 'rubble', f, 0, f.length, y, y + tall, -0.45, 0, FOOTING);
    if (level > 1)
      fbox(out, 'stone', f, -0.04, f.length + 0.04, y + tall, y + tall + 0.07, -0.5, 0.05, PAVING, {
        bottom: true,
      });
  };
  parapet([-9.4, -3.2], COURT[1], 0, 0.6);
  parapet(COURT[1], COURT[2], 0, 0.6);
  parapet(EASTCOURT[0], EASTCOURT[1], LOWER, 0.75);
  parapet(EASTCOURT[1], EASTCOURT[2], LOWER, 0.75);
  if (!level) return;
  // rounded steps between the two courts, south of the apse
  for (let i = 1; i <= 3; i++)
    fbox(
      out,
      'stone',
      wallFace([4.9, 7.6], [4.9, 4.1]),
      0,
      3.5,
      LOWER,
      LOWER * (i / 4),
      -0.06,
      0.4 * i,
      PAVING,
    );
}

function build(out, level) {
  longFront(out, false, level);
  longFront(out, true, level);
  westFront(out, level);
  upperWalls(out, level);
  terrace(out, level);
  apse(out, level);
  lowRoofs(out, level);
  crossRoofs(out, level);
  drum(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
