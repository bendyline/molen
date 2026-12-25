/**
 * W Barcelona: two curved glass shells with an open slot between them, a square-cut land end, a bulging
 * sea end and terraces stepping up under the arched crown, with the framed glass block and the low
 * beach podium. +X runs along the sail to its sea end, +Z faces the plaza, y = 0 is the plaza.
 * Plan, storeys and the leaning sea end follow the OpenStreetMap building parts (see
 * reference-rights/open-review.md); the crown, fins and frames are measured in open photographs.
 */
import {
  beam,
  cross,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84, metallic: 0 },
  ground: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.74, metallic: 0.05 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.46, metallic: 0.15 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.22, metallic: 0.18 },
  water: { localRef: 'palette:#baf8f3', slot: 'window', roughness: 0.2, metallic: 0 },
};

const linear = (hex) =>
  [0, 2, 4].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
const color = {
  pane: linear('6489a8'),
  shade: linear('4c6f8c'),
  lit: linear('7f9fb8'),
  line: linear('9fb0bb'),
  dark: linear('27394a'),
  rim: linear('979ea3'),
  fin: linear('a3a7a8'),
  frame: linear('dfe5df'),
  slab: linear('ccd1cf'),
  pale: linear('d3dad2'),
  deck: linear('b9ab95'),
  roof: linear('c3c6c2'),
  base: linear('b5b3aa'),
  water: linear('4fb4bd'),
  white: linear('f0f1ed'),
};
const tint = (rgb, k) => rgb.map((v) => v * k);
const noise = (a, b) => {
  const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const minus = (a, b) => a.map((v, i) => v - b[i]);
const uv = [
  [0, 0],
  [1, 0],
  [0, 1],
];
const apart = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
function polygon(out, slot, input, rgb) {
  const points = input.filter((p, i) => apart(p, input[(i + 1) % input.length]) > 0.004);
  if (points.length < 3) return;
  if (points.length === 4) {
    quad(out, slot, points, normalFor(...points.slice(0, 3)), rgb);
    return;
  }
  for (let i = 1; i + 1 < points.length; i++) {
    const triangle = [points[0], points[i], points[i + 1]];
    const area = Math.hypot(
      ...cross(minus(triangle[1], triangle[0]), minus(triangle[2], triangle[0])),
    );
    if (area < 1e-4) continue;
    out.addTriangle(slot, 'palette:#ffffff', triangle, normalFor(...triangle), uv, rgb);
  }
}
/** Convex plan [x, z], listed so that +X turns toward +Z, between two heights. */
function prism(out, slot, plan, y0, y1, rgb, top = [slot, rgb]) {
  const at = (y) => plan.map(([x, z]) => [x, y, z]);
  const low = at(y0);
  const high = at(y1);
  for (let i = 0; i < plan.length; i++) {
    const k = (i + 1) % plan.length;
    polygon(out, slot, [low[k], low[i], high[i], high[k]], rgb);
  }
  polygon(out, top[0], [...high].reverse(), top[1]);
  polygon(out, slot, low, rgb);
}

// The sail
const AXIS = 26.57;
const WEST = -16.8;
const TOP = 98.8;
const FLOORS = 27;
const FLOOR = TOP / FLOORS;
const DECK = 19;
const FOOT = -1.6;
const half = [
  [-16.8, 4.75],
  [-14, 6.25],
  [-11, 7.6],
  [-7, 8.95],
  [-3.2, 10],
  [2, 11.05],
  [8, 11.68],
  [12.5, 11.85],
  [18, 11.75],
  [24, 11.25],
  [28, 10.68],
  [32.3, 9.9],
  [36.2, 8.85],
  [40.5, 7.4],
  [44, 6],
];
const depth = (x) => {
  const i = Math.max(1, Math.min(half.length - 1, half.findIndex(([at]) => at >= x) || 1));
  const [a, da] = half[i - 1];
  const [b, db] = half[i];
  return da + ((db - da) * (x - a)) / (b - a);
};
/** Sea edge of the shells: it leans out to 33 m, back in to the deck, then follows the arched crown. */
function edge(y) {
  if (y < 33) return 40.5 - 4.4 * ((33 - Math.max(y, 0)) / 33) ** 2;
  if (y <= DECK * FLOOR + 1e-6) return 40.5 - 2.6 * ((y - 33) / (DECK * FLOOR - 33)) ** 2;
  return 33 - 49.8 * (1 - (1 - (y - DECK * FLOOR) / (TOP - DECK * FLOOR)) ** (1 / 2.4));
}
const crown = (x) => DECK * FLOOR + (TOP - DECK * FLOOR) * (1 - (1 - (33 - x) / 49.8) ** 2.4);
const layout = {
  master: { bays: 28, step: 1, lines: true, fine: 4 },
  district: { bays: 14, step: 3, lines: true, fine: 2 },
  skyline: { bays: 7, step: 9, lines: false, fine: 2 },
};
const shell = (x, y, side, off = 0) => [x, y, AXIS + side * (depth(x) + off)];

function rowsFor({ step, fine }) {
  const rows = [FOOT];
  for (let i = 0; i <= DECK; i += step) rows.push(i * FLOOR);
  if (rows.at(-1) < DECK * FLOOR - 0.01) rows.push(DECK * FLOOR);
  const pieces = Math.round((FLOORS - DECK) / Math.min(step, 4));
  const rise = (TOP - DECK * FLOOR) / pieces;
  for (let i = 1; i < pieces; i++) rows.push(DECK * FLOOR + i * rise);
  for (let i = 1; i <= fine; i++) rows.push(TOP - rise * (1 - i / fine) ** 2);
  return rows;
}
function facade(out, tier, side) {
  const { bays, lines, step } = layout[tier];
  const rows = rowsFor(layout[tier]);
  const wide = (40.5 - WEST) / bays;
  const face = (slot, points, rgb) =>
    polygon(out, slot, side > 0 ? points : [...points].reverse(), rgb);
  for (let j = 0; j + 1 < rows.length; j++) {
    const [y0, y1] = [rows[j], rows[j + 1]];
    const low = y0 >= DECK * FLOOR - 0.01 ? edge(y0 + 1e-5) : edge(y0);
    const [e0, e1] = [low, edge(y1)];
    const limit = (y) => e0 + ((e1 - e0) * (y - y0)) / (y1 - y0);
    for (let i = 0; i < bays; i++) {
      const cell = [
        [WEST + i * wide, y0],
        [WEST + (i + 1) * wide, y0],
        [WEST + (i + 1) * wide, y1],
        [WEST + i * wide, y1],
      ];
      const kept = [];
      cell.forEach((p, k) => {
        const q = cell[(k + 1) % 4];
        const a = limit(p[1]) - p[0];
        const b = limit(q[1]) - q[0];
        if (a >= 0) kept.push(p);
        if (a * b < 0) kept.push(p.map((v, axis) => v + ((q[axis] - v) * a) / (a - b)));
      });
      if (kept.length < 3) continue;
      const pick = noise(i + side * 3.1, j);
      const rgb = pick > 0.86 ? color.shade : pick < 0.1 ? color.lit : color.pane;
      face(
        'glass',
        kept.map(([x, y]) => shell(x, y, side)),
        tint(tier === 'master' ? rgb : color.pane, 0.93 + 0.16 * noise(j, i + side)),
      );
    }
  }
  if (!lines) return;
  for (let f = step; f < FLOORS; f += step) {
    const y = f * FLOOR;
    const end = Math.min(edge(y + 0.14), edge(y - 0.1)) - 0.4;
    for (let i = 0; i < bays; i++) {
      const a = WEST + i * wide;
      const b = Math.min(end, a + wide);
      if (b - a < 0.2) break;
      face(
        'trim',
        [
          shell(a, y - 0.1, side, 0.09),
          shell(b, y - 0.1, side, 0.09),
          shell(b, y + 0.14, side, 0.09),
          shell(a, y + 0.14, side, 0.09),
        ],
        color.line,
      );
    }
  }
  for (let i = 1; i < bays; i++) {
    const x = WEST + i * wide;
    const from = x <= 36 ? 0 : 33 - 33 * Math.sqrt((40.5 - x - 0.1) / 4.4);
    const to = x < 32.6 ? crown(x + 0.1) : DECK * FLOOR;
    if (x > 37.6) continue;
    const t = tier === 'master' ? 0.05 : 0.12;
    face(
      'trim',
      [
        shell(x - t, from, side, 0.06),
        shell(x + t, from, side, 0.06),
        shell(x + t, to - 0.3, side, 0.06),
        shell(x - t, to - 0.3, side, 0.06),
      ],
      tint(color.line, 0.82),
    );
  }
}
/** The gray metal frame that edges each shell from the plaza to the crown. */
function rim(out, tier, side) {
  const rows = rowsFor(layout[tier]);
  const lower = rows.filter((y) => y <= DECK * FLOOR + 0.01).map((y) => [edge(y), y]);
  const upper = rows.filter((y) => y >= DECK * FLOOR - 0.01).map((y, i) => [i ? edge(y) : 33, y]);
  for (const path of [lower, upper]) {
    const inward = path.map((p, i) => {
      const a = path[Math.max(0, i - 1)];
      const b = path[Math.min(path.length - 1, i + 1)];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [p[0] - ((b[1] - a[1]) / d) * 0.95, p[1] + ((b[0] - a[0]) / d) * 0.95];
    });
    if (path === upper) inward[inward.length - 1] = [WEST, TOP - 0.95];
    const face = (points, rgb) =>
      polygon(out, 'trim', side > 0 ? points : [...points].reverse(), rgb);
    for (let i = 0; i + 1 < path.length; i++) {
      const [p, q, r, s] = [path[i], path[i + 1], inward[i + 1], inward[i]];
      const o = (v, off) => shell(v[0], v[1], side, off);
      face([o(s, 0.14), o(p, 0.14), o(q, 0.14), o(r, 0.14)], color.rim);
      face([o(p, 0.14), o(p, -0.6), o(q, -0.6), o(q, 0.14)], tint(color.rim, 1.08));
      face([o(p, -0.6), o(s, -0.6), o(r, -0.6), o(q, -0.6)], tint(color.rim, 0.8));
    }
  }
}
/** Terraces that step up in the slot below the crown. */
function terraces(out, tier) {
  const step = tier === 'skyline' ? 4 : tier === 'district' ? 2 : 1;
  const inner = (x) => depth(x) - 0.55;
  for (let f = DECK; f < FLOORS; f += step) {
    const y = f * FLOOR;
    const next = Math.min(FLOORS, f + step) * FLOOR;
    const a = edge(next);
    const b = f === DECK ? 33 : edge(y);
    const at = (x, h, side) => [x, h, AXIS + side * inner(x)];
    const top = next > TOP - 0.01;
    const back = top
      ? [
          [WEST + 2.05, y, AXIS],
          [WEST + 0.35, y, AXIS + inner(WEST)],
        ]
      : [at(a, y, 1)];
    const front = top ? [WEST + 0.35, y, AXIS - inner(WEST)] : at(a, y, -1);
    polygon(
      out,
      'roof',
      [...back, at(b, y, 1), at(b, y, -1), front],
      f > 23 ? color.slab : color.deck,
    );
    if (!top) {
      const band = next - 0.75;
      polygon(
        out,
        'glass',
        [at(a, y, 1), at(a, y, -1), at(a, band, -1), at(a, band, 1)],
        color.dark,
      );
      polygon(
        out,
        'trim',
        [at(a, band, 1), at(a, band, -1), at(a, next, -1), at(a, next, 1)],
        color.slab,
      );
    }
    const curve = [0, 0.35, 0.7, 1].map((t) => b + (a - b) * t);
    for (const side of [-1, 1]) {
      const points = [
        at(a, y, side),
        at(b, y, side),
        ...curve.slice(1).map((x) => at(x, crown(x), side)),
      ];
      polygon(out, 'trim', side > 0 ? points.reverse() : points, tint(color.rim, 0.9));
    }
  }
  // Parapet above the notch of the land end
  const last = FLOORS - ((FLOORS - DECK) % step || step);
  const y = last * FLOOR;
  const w = inner(WEST);
  const line = [
    [WEST + 0.35, AXIS + w],
    [WEST + 2.05, AXIS],
    [WEST + 0.35, AXIS - w],
  ];
  const outer = [
    [WEST, AXIS + depth(WEST)],
    [WEST + 1.7, AXIS],
    [WEST, AXIS - depth(WEST)],
  ];
  for (let i = 0; i < 2; i++) {
    const up = (p, h) => [p[0], h, p[1]];
    const [p, q] = [line[i], line[i + 1]];
    polygon(out, 'trim', [up(p, y), up(q, y), up(q, TOP), up(p, TOP)], tint(color.rim, 0.9));
    polygon(
      out,
      'trim',
      [up(outer[i], TOP), up(p, TOP), up(q, TOP), up(outer[i + 1], TOP)],
      color.rim,
    );
  }
}
/** Slanted end walls of both shells, the recessed slot and its balconies. */
function seaEnd(out, tier) {
  const { step } = layout[tier];
  const stops = [FOOT, 0];
  for (let f = step; f < DECK; f += step) stops.push(f * FLOOR);
  stops.push(DECK * FLOOR - 0.1);
  for (let j = 0; j + 1 < stops.length; j++) {
    const [y0, y1] = [stops[j], stops[j + 1]];
    const sill = j === 0 || y0 < 33 ? 0.42 - 0.03 * (y0 / FLOOR) : 0.06;
    const parts = [
      [y0, y0 + (y1 - y0) * sill, 'trim', color.rim],
      [y0 + (y1 - y0) * sill, y1, 'glass', tint(color.shade, 0.85 + 0.2 * noise(j, 5))],
    ];
    for (const [a, b, slot, rgb] of parts) {
      const wall = (y, side, k) =>
        k
          ? [edge(y) - 1.9, y, AXIS + side * 1.3]
          : [edge(y), y, AXIS + side * (depth(edge(y)) - 0.6)];
      polygon(out, slot, [wall(a, 1, 0), wall(a, 1, 1), wall(b, 1, 1), wall(b, 1, 0)], rgb);
      polygon(out, slot, [wall(a, -1, 1), wall(a, -1, 0), wall(b, -1, 0), wall(b, -1, 1)], rgb);
    }
    const deep = (y, z) => [edge(y) - 3.6, y, AXIS + z];
    const lip = (y, z) => [edge(y) - 1.9, y, AXIS + z];
    polygon(
      out,
      'glass',
      [deep(y0, 1.3), deep(y0, -1.3), deep(y1, -1.3), deep(y1, 1.3)],
      color.dark,
    );
    polygon(
      out,
      'trim',
      [lip(y0, 1.3), deep(y0, 1.3), deep(y1, 1.3), lip(y1, 1.3)],
      tint(color.rim, 0.7),
    );
    polygon(
      out,
      'trim',
      [deep(y0, -1.3), lip(y0, -1.3), lip(y1, -1.3), deep(y1, -1.3)],
      tint(color.rim, 0.7),
    );
    if (tier === 'skyline' || j === 0) continue;
    const e = edge(y0);
    box(
      out,
      'trim',
      [e - 3.6, y0 - 0.2, AXIS - 1.27],
      [e - 0.5, y0 + 0.06, AXIS + 1.27],
      color.slab,
    );
    box(out, 'trim', [e - 0.62, y0, AXIS - 1.27], [e - 0.5, y0 + 1.1, AXIS + 1.27], color.white);
  }
}
/** The straight land end: a shallow notch with pale floor slabs. */
function landEnd(out, tier) {
  const { step } = layout[tier];
  const w = depth(WEST);
  const wall = (y, z) => [WEST + (z ? 0 : 1.7), y, AXIS + z];
  for (let f = -step; f < FLOORS; f += step) {
    const y0 = f < 0 ? FOOT : f * FLOOR;
    const y1 = f < 0 ? 0 : Math.min(TOP, (f + step) * FLOOR);
    const bands =
      f < 0
        ? [[y0, y1, 'trim', color.slab]]
        : [
            [y0, y0 + (tier === 'skyline' ? 0.3 * (y1 - y0) : 1.05), 'trim', color.slab],
            [y0 + (tier === 'skyline' ? 0.3 * (y1 - y0) : 1.05), y1, 'glass', color.shade],
          ];
    for (const [a, b, slot, rgb] of bands) {
      polygon(out, slot, [wall(a, -w), wall(a, 0), wall(b, 0), wall(b, -w)], rgb);
      polygon(out, slot, [wall(a, 0), wall(a, w), wall(b, w), wall(b, 0)], rgb);
    }
  }
}
function fins(out, tier) {
  const sea = [
    [24, 11.3],
    [30, 10.62],
    [35, 9.95],
    [39.4, 9.05],
    [42.4, 6.4],
  ];
  const land = [
    [-7, 9],
    [-12, 7.62],
    [-16.9, 5.5],
    [-18.7, 3.9],
  ];
  const plate = (side, y, thick) => {
    const plan = [
      ...side.map(([x, z]) => [x, AXIS - z]),
      ...[...side].reverse().map(([x, z]) => [x, AXIS + z]),
    ];
    prism(out, 'trim', side === sea ? plan : plan.reverse(), y - thick, y, color.fin);
  };
  for (const y of [DECK * FLOOR - 0.12, 18 * FLOOR - 0.1, 17 * FLOOR - 0.2]) plate(sea, y, 0.6);
  for (const y of [88.9, 83.2]) plate(land, y, 0.7);
  if (tier === 'skyline') return;
  for (const f of [17, 18]) {
    const plan = [
      [36.4, AXIS - 8.6],
      [40.6, AXIS - 7.2],
      [40.6, AXIS + 7.2],
      [36.4, AXIS + 8.6],
    ];
    prism(out, 'glass', plan, f * FLOOR - 0.25, (f + 1) * FLOOR - 0.65, color.dark);
  }
  if (tier !== 'master') return;
  const rail = DECK * FLOOR - 0.12;
  for (const side of [-1, 1])
    beam(
      out,
      'trim',
      [34, rail + 0.55, AXIS + side * 9.75],
      [39.2, rail + 0.55, AXIS + side * 8.7],
      0.08,
      1.1,
      color.slab,
    );
  box(out, 'trim', [41.9, rail, AXIS - 6.1], [42, rail + 1.1, AXIS + 6.1], color.slab);
}
function letters(out, tier) {
  if (tier === 'skyline') return;
  const strokes = [
    [0, 1],
    [0.26, 0],
    [0.5, 0.78],
    [0.74, 0],
    [1, 1],
  ];
  for (const side of [-1, 1]) {
    const at = ([u, v]) => shell(-13.2 + 6.9 * u, 91 + 5.4 * v, side, 0.32);
    for (let i = 0; i < 4; i++)
      beam(out, 'trim', at(strokes[i]), at(strokes[i + 1]), 0.3, i % 2 ? 0.85 : 1.15, color.white);
  }
}

/** The framed seven-storey glass block at the land end. */
function block(out, tier) {
  const [x0, x1, z0, z1] = [-38.3, -1.84, 5.9, 45.9];
  const high = 25.6;
  const g = 0.14;
  const ground = 3.66;
  const nx = tier === 'master' ? 12 : 1;
  const nz = tier === 'master' ? 13 : 1;
  const ny = tier === 'skyline' ? 1 : 7;
  const lift = (high - 1.2) / 7;
  const at = {
    south: (u, y, o = 0) => [x0 + (x1 - x0) * u, y, z1 - g + o],
    north: (u, y, o = 0) => [x1 - (x1 - x0) * u, y, z0 + g - o],
    east: (u, y, o = 0) => [x1 - g + o, y, z1 - (z1 - z0) * u],
    west: (u, y, o = 0) => [x0 + g - o, y, z0 + (z1 - z0) * u],
  };
  for (const [name, p] of Object.entries(at)) {
    const n = name === 'south' || name === 'north' ? nx : nz;
    for (let j = 0; j < ny; j++) {
      const y0 = name === 'west' && j === 0 ? ground : j * lift;
      const y1 = ny === 1 ? high - 1.2 : (j + 1) * lift;
      if (y1 - y0 < 0.1) continue;
      for (let i = 0; i < n; i++) {
        const [a, b] = [i / n, (i + 1) / n];
        const pick = noise(i * 1.7 + j, name.length + j * 3.3);
        polygon(
          out,
          'glass',
          [p(a, y0), p(b, y0), p(b, y1), p(a, y1)],
          tint(pick > 0.8 ? color.shade : color.pane, 0.9 + 0.2 * pick),
        );
      }
      if (j === 0 || tier === 'skyline') continue;
      const y = j * lift;
      polygon(
        out,
        'trim',
        [p(0, y - 0.1, 0.06), p(1, y - 0.1, 0.06), p(1, y + 0.12, 0.06), p(0, y + 0.12, 0.06)],
        color.line,
      );
    }
  }
  // Ground floor of the west side, drawn back behind the corners.
  const under = [
    [x0 + g, z0 + 0.2],
    [-33.4, 12.7],
    [-33.4, 39.1],
    [x0 + g, z1 - 0.2],
  ];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [under[i], under[i + 1]];
    polygon(
      out,
      'glass',
      [
        [a[0], 0, a[1]],
        [b[0], 0, b[1]],
        [b[0], ground, b[1]],
        [a[0], ground, a[1]],
      ],
      color.dark,
    );
  }
  polygon(
    out,
    'wall',
    under.map(([x, z]) => [x, ground, z]),
    color.slab,
  );
  polygon(
    out,
    'ground',
    [...under].reverse().map(([x, z]) => [x, 0.03, z]),
    color.base,
  );
  const f = 1.35;
  for (const x of [x0, x1 - f])
    for (const z of [z0, z1 - f])
      box(out, 'wall', [x, FOOT, z], [x + f, high - 1.2, z + f], color.frame);
  box(out, 'wall', [x0, high - 1.2, z0], [x1, high, z0 + f], color.frame);
  box(out, 'wall', [x0, high - 1.2, z1 - f], [x1, high, z1], color.frame);
  box(out, 'wall', [x0, high - 1.2, z0 + f], [x0 + f, high, z1 - f], color.frame);
  box(out, 'wall', [x1 - f, high - 1.2, z0 + f], [x1, high, z1 - f], color.frame);
  box(out, 'ground', [x0 + 0.3, FOOT, z0 + 0.3], [x1 - 0.3, 0.02, z1 - 0.3], color.base);
  quad(
    out,
    'roof',
    [
      [x0 + f, high - 0.5, z1 - f],
      [x1 - f, high - 0.5, z1 - f],
      [x1 - f, high - 0.5, z0 + f],
      [x0 + f, high - 0.5, z0 + f],
    ],
    [0, 1, 0],
    color.roof,
  );
  if (tier === 'skyline') return;
  box(out, 'glass', [-28.2, high - 0.5, 17.6], [-18.2, high + 0.5, 34.2], color.shade);
  box(out, 'trim', [-10, high - 0.5, 9], [-5, high + 1.2, 12.5], tint(color.rim, 0.9));
}

function podium(out, tier) {
  const west = [
    [-69.86, -41.88],
    [6, -41.8],
    [6, 5.9],
    [-38.3, 5.9],
    [-69.05, -36.84],
  ];
  prism(out, 'wall', west, FOOT, 1, color.pale, ['ground', color.deck]);
  const apron = [
    [-1.8, 3.8],
    [47.25, 3.8],
    [49.1, 6.95],
    [42.06, 28.65],
    [38, 28.65],
    [-1.8, 17.2],
  ];
  prism(out, 'wall', apron, FOOT, 0.9, color.pale, ['ground', color.deck]);
  const high = 4.6;
  const parts =
    tier === 'skyline'
      ? [
          [
            [6, -44.2],
            [58.7, -41.7],
            [58.8, -34],
            [47.25, 3.7],
            [6, 3.7],
          ],
        ]
      : [
          [
            [6, -44.2],
            [33.4, -44.2],
            [33.4, 3.7],
            [6, 3.7],
          ],
          [
            [33.4, -41.7],
            [58.6, -41.7],
            [58.8, -34],
            [55.9, -24.5],
            [33.4, -24.5],
          ],
          [
            [53.6, -24.5],
            [55.9, -24.5],
            [49.7, -4],
            [47.4, -4],
          ],
          [
            [33.4, -4],
            [49.7, -4],
            [47.25, 3.7],
            [33.4, 3.7],
          ],
          [
            [33.4, -24.5],
            [39.4, -24.5],
            [39.4, -4],
            [33.4, -4],
          ],
        ];
  for (const plan of parts) prism(out, 'wall', plan, FOOT, high, color.pale, ['roof', color.roof]);
  if (tier === 'skyline') return;
  prism(
    out,
    'wall',
    [
      [39.4, -24.5],
      [53.6, -24.5],
      [47.4, -4],
      [39.4, -4],
    ],
    FOOT,
    0.9,
    color.pale,
    ['ground', color.deck],
  );
  const pools = [
    [
      [-55.7, -38.2],
      [-37.5, -38.2],
      [-37.5, -31],
      [-55.7, -31],
    ],
    [
      [41.1, -22.9],
      [51.8, -22.9],
      [45.9, -5.1],
      [41.6, -5.1],
    ],
  ];
  for (const plan of pools)
    prism(out, 'water', plan, 0.5, plan === pools[0] ? 1.08 : 0.98, color.water);
  // Tall glazed bays toward the beach and the sea
  const bays = tier === 'master' ? 7 : 1;
  for (let i = 0; i < bays; i++) {
    const w = 24.4 / bays;
    const a = 7.6 + i * w;
    quad(
      out,
      'glass',
      [
        [a + w - 0.35, 0.1, -44.27],
        [a, 0.1, -44.27],
        [a, 3.7, -44.27],
        [a + w - 0.35, 3.7, -44.27],
      ],
      [0, 0, -1],
      color.dark,
    );
    const u = 35.5 + i * (21 / bays);
    quad(
      out,
      'glass',
      [
        [u + 21 / bays - 0.35, 0.1, -41.77],
        [u, 0.1, -41.77],
        [u, 3.7, -41.77],
        [u + 21 / bays - 0.35, 3.7, -41.77],
      ],
      [0, 0, -1],
      color.dark,
    );
  }
  if (tier !== 'master') return;
  for (let i = 0; i < 10; i++) {
    const x = -52 + 11.3 * (i % 5) + (i > 4 ? 5 : 0);
    const z = i > 4 ? -9 : -22;
    if (x > 3.5) continue;
    box(out, 'trim', [x - 0.05, 1, z - 0.05], [x + 0.05, 3.3, z + 0.05], color.rim);
    const rim4 = [
      [x - 1.6, 3.1, z - 1.6],
      [x + 1.6, 3.1, z - 1.6],
      [x + 1.6, 3.1, z + 1.6],
      [x - 1.6, 3.1, z + 1.6],
    ];
    polygon(out, 'trim', rim4, color.slab);
    for (let k = 0; k < 4; k++)
      polygon(out, 'trim', [rim4[(k + 1) % 4], rim4[k], [x, 3.9, z]], color.white);
  }
}

const build = (out, tier) => {
  podium(out, tier);
  block(out, tier);
  for (const side of [-1, 1]) {
    facade(out, tier, side);
    rim(out, tier, side);
  }
  terraces(out, tier);
  seaEnd(out, tier);
  landEnd(out, tier);
  fins(out, tier);
  letters(out, tier);
};
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
