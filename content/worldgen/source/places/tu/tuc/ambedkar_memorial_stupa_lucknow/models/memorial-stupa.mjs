/**
 * The Ambedkar Stupa in Lucknow: a domed hall on a high terrace, reached by four broad stairs that
 * spread like petals and end in round landings. +Z looks along the axis of the park to the museum's
 * twin domes (southeast); the petals point between the axes. Meters; y = 0 is the paved platform.
 * The plan is OpenStreetMap way 211343723; heights were measured on an open photograph.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, prism, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.93 },
  plinth: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.86 },
  opening: { slot: 'wall', localRef: 'palette:#ffffff', name: 'Shaded opening', roughness: 0.97 },
};
const wall = rgb('dcc0ab'),
  relief = rgb('e6cfbc'),
  stair = rgb('c9b19d'),
  riser = rgb('b39a87'),
  paving = rgb('cfc3b6'),
  brick = rgb('a8705c'),
  collar = rgb('c39883'),
  dark = rgb('4b3a34');

const TERRACE = 20;
const LANDING = 6.2;
/** Where a petal's stair starts and ends, measured from the middle of the stupa. */
const STAIR = [34, 65];
const FOOT = -3;

/** Half the width of a petal at each distance, the mean of the eight mapped sides. */
const PETAL = [
  [31, 13.4],
  [42, 14],
  [50, 14.6],
  [54, 17],
  [57.5, 22.6],
  [62, 26.8],
  [68, 29],
  [75, 29],
  [81, 26.8],
  [85.4, 22.2],
  [88.2, 14.4],
  [89.6, 7],
];
const TIP = 91.4;
function halfWidth(r) {
  let i = 1;
  while (i < PETAL.length - 1 && r > PETAL[i][0]) i++;
  const [[a, w], [b, v]] = [PETAL[i - 1], PETAL[i]];
  return w + ((v - w) * (r - a)) / (b - a);
}
function floorAt(r) {
  const t = Math.max(0, Math.min(1, (r - STAIR[0]) / (STAIR[1] - STAIR[0])));
  return TERRACE + (LANDING - TERRACE) * t;
}

/** Turns [x, y, z] by `side` quarter turns, or by an angle for the petals. */
const turned = (angle) => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return (x, y, z) => [x * c + z * s, y, z * c - x * s];
};

function petal(out, angle, tier) {
  const at = turned(angle);
  // `s` runs across the petal, `r` outward.
  const steps = [5, 10, 31][tier];
  const run = (STAIR[1] - STAIR[0]) / steps;
  const drop = (TERRACE - LANDING) / steps;
  for (let i = 0; i < steps; i++) {
    const [r0, r1] = [STAIR[0] + run * i, STAIR[0] + run * (i + 1)];
    const [w0, w1] = [halfWidth(r0) - 0.5, halfWidth(r1) - 0.5];
    const [y0, y1] = [TERRACE - drop * i, TERRACE - drop * (i + 1)];
    if (tier === 2) {
      quad4(out, 'plinth', at(-w0, y1, r0), at(w0, y1, r0), at(w0, y0, r0), at(-w0, y0, r0), riser);
      quad4(out, 'plinth', at(-w0, y1, r0), at(-w1, y1, r1), at(w1, y1, r1), at(w0, y1, r0), stair);
    } else
      quad4(out, 'plinth', at(-w0, y0, r0), at(-w1, y1, r1), at(w1, y1, r1), at(w0, y0, r0), i % 2 ? stair : riser);
  }
  const rows = tier
    ? [STAIR[1], ...PETAL.map(([r]) => r).filter((r) => r > STAIR[1])]
    : [STAIR[1], 75, 85.4, 89.6];
  for (let i = 1; i < rows.length; i++) {
    const [r0, r1] = [rows[i - 1], rows[i]];
    const [w0, w1] = [halfWidth(r0) - 0.5, halfWidth(r1) - 0.5];
    quad4(out, 'plinth', at(-w0, LANDING, r0), at(-w1, LANDING, r1), at(w1, LANDING, r1), at(w0, LANDING, r0), paving);
  }
  const last = PETAL.at(-1);
  tri(out, 'plinth', at(-last[1], LANDING, last[0]), at(0, LANDING, TIP - 0.6), at(last[1], LANDING, last[0]), paving);

  // Side walls with a parapet, from the terrace round the landing.
  const line = [
    ...(tier ? PETAL : PETAL.filter((_, i) => ![1, 3, 6, 8, 10].includes(i))),
    [TIP, 0],
  ];
  const gate = [66, 72];
  const cuts = tier ? [...line, [gate[0], halfWidth(gate[0])], [gate[1], halfWidth(gate[1])]] : line;
  cuts.sort((a, b) => a[0] - b[0]);
  const raised = tier ? 1.25 : 0.4;
  for (const side of [-1, 1])
    for (let i = 1; i < cuts.length; i++) {
      const [[r0, w0], [r1, w1]] = [cuts[i - 1], cuts[i]];
      const open = tier && r0 >= gate[0] - 0.01 && r1 <= gate[1] + 0.01;
      const lift = open ? 0 : raised;
      const [h0, h1] = [floorAt(r0) + lift, floorAt(r1) + lift];
      const p = (s, r, y) => at(side * s, y, r);
      const add = (slot, a, b, c, d, color) => quad4(out, slot, ...(side > 0 ? [a, b, c, d] : [b, a, d, c]), color);
      add('sandstone', p(w0, r0, FOOT), p(w1, r1, FOOT), p(w1, r1, h1), p(w0, r0, h0), wall);
      if (open) continue;
      const thick = 0.75;
      const [v0, v1] = [Math.max(0, w0 - thick), Math.max(0, w1 - thick)];
      if (!tier) continue;
      add('trim', p(w0, r0, h0), p(w1, r1, h1), p(v1, r1 - (w1 ? 0 : thick), h1), p(v0, r0, h0), relief);
      add(
        'sandstone',
        p(v1, r1 - (w1 ? 0 : thick), h1 - raised - 0.3),
        p(v0, r0, h0 - raised - 0.3),
        p(v0, r0, h0),
        p(v1, r1 - (w1 ? 0 : thick), h1),
        wall,
      );
      if (tier === 2) {
        const [b0, b1] = [h0 - 1.45, h1 - 1.45];
        const o = 0.05;
        add('trim', p(w0 + o, r0, b0 - 0.22), p(w1 + o, r1, b1 - 0.22), p(w1 + o, r1, b1 + 0.12), p(w0 + o, r0, b0 + 0.12), relief);
      }
    }
  if (!tier) return;
  // A flight on each side of the landing leads down to the platform.
  const flight = tier === 2 ? 13 : 5;
  for (const side of [-1, 1])
    for (let i = 0; i < flight; i++) {
      const [s0, s1] = [28.6 + (9.5 * i) / flight, 28.6 + (9.5 * (i + 1)) / flight];
      const y = LANDING * (1 - (i + 1) / (flight + 1));
      const ring = [
        [s0, gate[0]],
        [s1, gate[0]],
        [s1, gate[1]],
        [s0, gate[1]],
      ].map(([s, r]) => at(side * s, y, r));
      const c = side > 0 ? ring : ring.slice().reverse();
      quad4(out, 'plinth', c[3], c[2], c[1], c[0], stair);
      const face = (a, b, top) =>
        quad4(out, 'plinth', [a[0], FOOT, a[2]], [b[0], FOOT, b[2]], [b[0], top, b[2]], [a[0], top, a[2]], riser);
      const o = at(side * s1, y, gate[0]),
        q = at(side * s1, y, gate[1]);
      if (side > 0) face(q, o, y);
      else face(o, q, y);
    }
  if (tier === 2)
    for (const side of [-1, 1])
      for (const r of [gate[0] - 0.35, gate[1] + 0.35]) {
        const p = (s, y, d) => at(side * s, y, r + d);
        const faces = [
          [p(28.6, FOOT, 0.35), p(38.4, FOOT, 0.35), p(38.4, 1.1, 0.35), p(28.6, LANDING + 1.1, 0.35)],
          [p(38.4, FOOT, -0.35), p(28.6, FOOT, -0.35), p(28.6, LANDING + 1.1, -0.35), p(38.4, 1.1, -0.35)],
          [p(38.4, FOOT, 0.35), p(38.4, FOOT, -0.35), p(38.4, 1.1, -0.35), p(38.4, 1.1, 0.35)],
          [p(28.6, LANDING + 1.1, 0.35), p(38.4, 1.1, 0.35), p(38.4, 1.1, -0.35), p(28.6, LANDING + 1.1, -0.35)],
        ];
        for (const f of faces) quad4(out, 'sandstone', ...(side > 0 ? f : f.slice().reverse()), wall);
      }
}

/** One side of the block under the terrace: two round towers and an arched doorway between them. */
function portal(out, side, tier) {
  const at = turned((side * Math.PI) / 2);
  const face = (slot, corners, z, color) => quad4(out, slot, ...corners.map(([x, y]) => at(x, y, z)), color);
  const z = 31;
  const n = [6, 8, 14][tier];
  for (const x of [-10, 10]) {
    const [cx, , cz] = at(x, 0, z - 0.4);
    if (!tier) {
      profile(out, [[FOOT, 3.5, 3.5], [18.2, 3.5, 3.5, 'sandstone', wall]], n, [cx, cz]);
      continue;
    }
    profile(
      out,
      [
        [FOOT, 3.4, 3.4],
        [17.3, 3.4, 3.4, 'sandstone', wall],
        [17.6, 3.75, 3.75, 'trim', relief],
        [18.3, 3.75, 3.75, 'trim', relief],
      ],
      n,
      [cx, cz],
    );
  }
  if (!tier) return;
  const steps = tier === 2 ? 12 : 6;
  const arch = (half, spring, rise) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = Math.PI * (1 - i / steps);
      return [half * Math.cos(t), spring + rise * Math.sin(t)];
    });
  const fan = (half, spring, rise, y0, depth, slot, color) => {
    face(slot, [[-half, y0], [half, y0], [half, spring], [-half, spring]], z + depth, color);
    const ring = arch(half, spring, rise);
    for (let i = 1; i < ring.length; i++)
      tri(
        out,
        slot,
        at(0, spring, z + depth),
        at(ring[i][0], ring[i][1], z + depth),
        at(ring[i - 1][0], ring[i - 1][1], z + depth),
        color,
      );
  };
  fan(6, 8.2, 5.6, 0, 0.05, 'trim', relief);
  fan(5.2, 8.2, 4.8, 0, 0.09, 'sandstone', wall);
  if (tier === 2) fan(3.3, 5.4, 3, 0, 0.13, 'trim', relief);
  fan(2.5, 4.8, 2.4, 0, 0.17, 'opening', dark);
  face('trim', [[-6.6, 15.6], [6.6, 15.6], [6.6, 16.2], [-6.6, 16.2]], z + 0.08, relief);
}

function smallDome(out, x, z, y, r, tier) {
  const n = [6, 8, 14][tier];
  if (!tier) {
    profile(
      out,
      [
        [y, r * 1.12, r * 1.12],
        [y + 1.8, r * 1.12, r * 1.12, 'sandstone', wall],
        [y + 1.9 + r * 0.6, r * 0.78, r * 0.78, 'roof', brick],
        [y + 2 + r, r * 0.2, r * 0.2, 'roof', brick],
      ],
      n,
      [x, z],
    );
    return;
  }
  profile(
    out,
    [
      [y, r * 1.12, r * 1.12],
      [y + 1.5, r * 1.12, r * 1.12, 'sandstone', wall],
      [y + 1.75, r * 1.2, r * 1.2, 'trim', relief],
      [y + 1.9, r, r, 'roof', brick],
      [y + 1.9 + r * 0.45, r * 0.9, r * 0.9, 'roof', brick],
      [y + 1.9 + r * 0.8, r * 0.58, r * 0.58, 'roof', brick],
      [y + 1.9 + r * 0.95, r * 0.24, r * 0.24, 'roof', brick],
      [y + 2.5 + r * 0.95, r * 0.2, r * 0.2, 'trim', collar],
    ],
    n,
    [x, z],
  );
}

function shrine(out, tier) {
  const n = [10, 18, 36][tier];
  const y = TERRACE;
  profile(
    out,
    [
      [y, 9.3, 9.3],
      [y + 4.6, 9.3, 9.3, 'sandstone', wall],
      [y + 4.9, 9.7, 9.7, 'trim', relief],
      [y + 5.9, 9.7, 9.7, 'trim', relief],
      [y + 5.95, 6.5, 6.5, 'trim', relief],
    ],
    8,
  );
  profile(
    out,
    [
      [y + 5.95, 6.35, 6.35],
      [y + 7.4, 6.4, 6.4, 'roof', brick],
      [y + 9, 5.9, 5.9, 'roof', brick],
      [y + 10.5, 4.8, 4.8, 'roof', brick],
      [y + 11.6, 3.3, 3.3, 'roof', brick],
      [y + 12.2, 1.75, 1.75, 'roof', brick],
      [y + 13.4, 1.6, 1.6, 'trim', collar],
      [y + 13.65, 1.95, 1.95, 'trim', collar],
      [y + 14.14, 1.95, 1.95, 'trim', collar],
    ],
    n,
  );
  for (let side = 0; side < 4; side++) {
    const at = turned((side * Math.PI) / 2);
    const [x, , z] = at(0, 0, 18.6);
    box(out, 'sandstone', [x - 3.9, y, z - 3.9], [x + 3.9, y + 2.4, z + 3.9], wall);
    smallDome(out, x, z, y + 2.2, 2.85, tier);
    if (tier < 2) continue;
    // Doors of the drum and of the small rooms.
    const wallAt = 9.3 * Math.cos(Math.PI / 8);
    const spin = turned((side * Math.PI) / 2 + Math.PI / 8);
    for (const [turnTo, d, w, h] of [
      [at, 22.53, 1.1, 1.7],
      [spin, wallAt + 0.05, 1.5, 3.1],
    ])
      quad4(out, 'opening', turnTo(-w, y + 0.05, d), turnTo(w, y + 0.05, d), turnTo(w, y + h, d), turnTo(-w, y + h, d), dark);
  }
}

function core(out, tier) {
  const [a, b] = [13.6, 31];
  const ring = [
    [-a, -b],
    [a, -b],
    [b, -a],
    [b, a],
    [a, b],
    [-a, b],
    [-b, a],
    [-b, -a],
  ];
  prism(out, 'sandstone', ring, FOOT, TERRACE - 0.02, wall);
  quad4(out, 'plinth', ...[ring[7], ring[6], ring[3], ring[2]].map(([x, z]) => [x, TERRACE, z]), paving);
  quad4(out, 'plinth', ...[ring[0], ring[7], ring[2], ring[1]].map(([x, z]) => [x, TERRACE, z]), paving);
  quad4(out, 'plinth', ...[ring[6], ring[5], ring[4], ring[3]].map(([x, z]) => [x, TERRACE, z]), paving);
  // Parapets over the four portals; the petals bring the stairs up between them.
  for (let side = 0; side < 4; side++) {
    const at = turned((side * Math.PI) / 2);
    const [p, q] = [at(-a, 0, b + 0.06), at(a, 0, b - 0.7)];
    box(
      out,
      'trim',
      [Math.min(p[0], q[0]), TERRACE - 1.1, Math.min(p[2], q[2])],
      [Math.max(p[0], q[0]), TERRACE + 1.25, Math.max(p[2], q[2])],
      relief,
    );
  }
  for (let side = 0; side < 4; side++) portal(out, side, tier);
}

/** The paved square under the stupa, way 211343735, with its corners cut. */
function platform(out, tier) {
  const [e, c] = [82.5, 68];
  const ring = [
    [-c, -e],
    [c, -e],
    [e, -c],
    [e, c],
    [c, e],
    [-c, e],
    [-e, c],
    [-e, -c],
  ];
  loft(
    out,
    'plinth',
    [ring.map(([x, z]) => [x, FOOT, z]).reverse(), ring.map(([x, z]) => [x, 0, z]).reverse()],
    paving,
  );
  if (tier < 2) return;
  for (let side = 0; side < 4; side++) {
    const at = turned((side * Math.PI) / 2);
    for (const [u, v] of [
      [-c, -9],
      [9, c],
    ]) {
      const [p, q] = [at(u, 0, e - 0.6), at(v, 0, e - 0.1)];
      box(
        out,
        'sandstone',
        [Math.min(p[0], q[0]), 0, Math.min(p[2], q[2])],
        [Math.max(p[0], q[0]), 0.95, Math.max(p[2], q[2])],
        wall,
      );
    }
  }
}

function build(out, tier) {
  platform(out, tier);
  core(out, tier);
  for (let i = 0; i < 4; i++) petal(out, Math.PI / 4 + (i * Math.PI) / 2, tier);
  shrine(out, tier);
}

export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
