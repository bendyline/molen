/** Grand Théâtre National, Dakar: a flat limestone block with deep slots, stepped cornices, a long portico and a square stage tower. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.93, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.9, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  panel: { slot: 'trim', localRef: 'palette:#fffffe', roughness: 0.7, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0 },
};
const stone = rgb('cbbd9f'),
  pale = rgb('d3c6aa'),
  groove = rgb('7d715d'),
  recess = rgb('a4977d'),
  tower = rgb('b9a88a'),
  seam = rgb('8c7d66');
const teal = rgb('1f6f75'),
  gold = rgb('c39b36'),
  lattice = rgb('5a4a1f'),
  glass = rgb('2f3b42'),
  bar = rgb('8d8876');
const roof = rgb('9b968a'),
  paving = rgb('b1aa9a'),
  dark = rgb('4f473c');

/** Half width (north-east) and half length (south-east) of the mapped outline. */
const HX = 35.85,
  HZ = 54.76;
const BASE = -5.2,
  FLOOR = 0.6,
  WALL = 14.3,
  LOWER = 16.4,
  UPPER = 20.2,
  TOP = 30;

/** Walls in their own frame: u along the wall, y up, d out of the building. */
const WALLS = {
  southWest: { n: [-1, 0, 0], at: (u, y, d) => [-HX - d, y, -HZ + u], length: 2 * HZ },
  northEast: { n: [1, 0, 0], at: (u, y, d) => [HX + d, y, -HZ + u], length: 2 * HZ },
  northWest: { n: [0, 0, -1], at: (u, y, d) => [-HX + u, y, -HZ - d], length: 2 * HX },
  southEast: { n: [0, 0, 1], at: (u, y, d) => [-HX + u, y, HZ + d], length: 2 * HX },
};

/** A flat face turned toward `want`, whichever way its corners were listed. */
function face(out, slot, points, want, color) {
  const n = normalFor(...points.slice(0, 3));
  const turned = n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0;
  const p = turned ? [...points].reverse() : points;
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}
const along = (w) => (w.n[0] ? [0, 0, 1] : [1, 0, 0]);
const back = (v) => v.map((x) => -x);

function front(out, slot, w, u0, u1, y0, y1, d, color) {
  face(out, slot, [w.at(u0, y0, d), w.at(u1, y0, d), w.at(u1, y1, d), w.at(u0, y1, d)], w.n, color);
}
/** Box on a wall without its hidden back. */
function block(
  out,
  slot,
  w,
  u0,
  u1,
  y0,
  y1,
  d0,
  d1,
  color,
  { ends = true, top = true, bottom = true } = {},
) {
  front(out, slot, w, u0, u1, y0, y1, d1, color);
  if (ends)
    for (const [u, n] of [
      [u0, back(along(w))],
      [u1, along(w)],
    ])
      face(
        out,
        slot,
        [w.at(u, y0, d0), w.at(u, y0, d1), w.at(u, y1, d1), w.at(u, y1, d0)],
        n,
        color,
      );
  for (const [y, n, on] of [
    [y0, [0, -1, 0], bottom],
    [y1, [0, 1, 0], top],
  ])
    if (on)
      face(
        out,
        slot,
        [w.at(u0, y, d0), w.at(u1, y, d0), w.at(u1, y, d1), w.at(u0, y, d1)],
        n,
        color,
      );
}

/** The lower wall with real recesses: [u0, u1, depth]. */
function pierced(out, w, openings) {
  let u = 0;
  for (const [a, b, depth] of openings) {
    front(out, 'stone', w, u, a, BASE, WALL, 0, stone);
    front(out, 'stone', w, a, b, BASE, FLOOR, 0, stone);
    front(out, 'stone', w, a, b, 12.9, WALL, 0, stone);
    for (const [edge, n] of [
      [a, along(w)],
      [b, back(along(w))],
    ])
      face(
        out,
        'stone',
        [
          w.at(edge, FLOOR, -depth),
          w.at(edge, FLOOR, 0),
          w.at(edge, 12.9, 0),
          w.at(edge, 12.9, -depth),
        ],
        n,
        recess,
      );
    face(
      out,
      'roof',
      [w.at(a, FLOOR, -depth), w.at(b, FLOOR, -depth), w.at(b, FLOOR, 0), w.at(a, FLOOR, 0)],
      [0, 1, 0],
      paving,
    );
    face(
      out,
      'stone',
      [w.at(a, 12.9, -depth), w.at(b, 12.9, -depth), w.at(b, 12.9, 0), w.at(a, 12.9, 0)],
      [0, -1, 0],
      recess,
    );
    front(out, 'glass', w, a, b, FLOOR, 12.9, -depth, glass);
    u = b;
  }
  front(out, 'stone', w, u, w.length, BASE, WALL, 0, stone);
}

/** One tall slot: teal lintel over a gold grille over dark glass. */
function slot(out, w, a, b, tier) {
  const mid = (a + b) / 2;
  block(out, 'panel', w, mid - 2.1, mid + 2.1, 12.9, 14.1, 0, 0.28, teal);
  front(out, 'panel', w, a, b, 10.6, 12.9, -0.25, gold);
  if (tier < 1) return;
  face(
    out,
    'panel',
    [w.at(a, 10.6, -0.25), w.at(b, 10.6, -0.25), w.at(b, 10.6, -1.3), w.at(a, 10.6, -1.3)],
    [0, -1, 0],
    lattice,
  );
  if (tier < 2) return;
  const width = b - a;
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const u = a + 0.2 + (i * (width - 0.4)) / 4,
        y = 10.8 + (j * 1.95) / 3;
      front(
        out,
        'panel',
        w,
        u + 0.1,
        u + (width - 0.4) / 4 - 0.1,
        y + 0.09,
        y + 0.56,
        -0.21,
        lattice,
      );
    }
  for (const t of [1 / 3, 2 / 3])
    block(
      out,
      'trim',
      w,
      a + width * t - 0.05,
      a + width * t + 0.05,
      FLOOR,
      10.6,
      -1.3,
      -1.16,
      bar,
      { top: false, bottom: false },
    );
  for (const y of [3.9, 7.2]) front(out, 'trim', w, a, b, y, y + 0.12, -1.2, bar);
}

function column(out, w, u, d, r, y0, y1, sides) {
  const p = Array.from({ length: sides }, (_, i) => {
    const t = (2 * Math.PI * (i + 0.5)) / sides;
    return [u + r * Math.cos(t), d + r * Math.sin(t)];
  });
  const c = w.at(u, 0, d);
  p.forEach(([a, b], i) => {
    const [e, f] = p[(i + 1) % sides],
      m = w.at((a + e) / 2, 0, (b + f) / 2);
    face(
      out,
      'stone',
      [w.at(a, y0, b), w.at(e, y0, f), w.at(e, y1, f), w.at(a, y1, b)],
      [m[0] - c[0], 0, m[2] - c[2]],
      pale,
    );
  });
}

/** Portico: five round columns before square piers and glass, under one long teal lintel. */
function portico(out, w, a, b, tier) {
  block(out, 'panel', w, a - 1.2, b + 1.2, 12.9, 14.1, 0, 0.28, teal);
  const pitch = 9.78,
    mid = (a + b) / 2 - 1;
  for (let i = -2; i <= 2; i++)
    column(out, w, mid + i * pitch, -1.4, 1.25, FLOOR, 12.9, [6, 10, 20][tier]);
  if (tier < 1) return;
  for (let i = -5; i <= 5; i++) {
    const u = mid + (i * pitch) / 2;
    if (u - 0.8 > a && u + 0.8 < b)
      block(out, 'stone', w, u - 0.7, u + 0.7, FLOOR, 12.9, -5, -4.3, recess, {
        top: false,
        bottom: false,
      });
  }
  front(out, 'panel', w, a, b, 10.6, 10.9, -4.9, dark);
  if (tier < 2) return;
  for (const y of [3.6, 7.1]) front(out, 'trim', w, a, b, y, y + 0.14, -4.9, bar);
  for (let i = -10; i < 10; i++) {
    const u = mid + ((i + 0.5) * pitch) / 4;
    if (u > a + 0.3 && u < b - 0.3)
      front(out, 'trim', w, u - 0.05, u + 0.05, FLOOR, 12.9, -4.88, bar);
  }
}

/** A horizontal band round the box [x0, x1] × [z0, z1], pushed out by p; its lips show above and below. */
function band(out, slotName, [x0, x1, z0, z1], p, y0, y1, color, inner = 0, lips = true) {
  const o = [x0 - p, x1 + p, z0 - p, z1 + p],
    q = [x0 - inner, x1 + inner, z0 - inner, z1 + inner];
  const ring = (r, y) => [
    [r[0], y, r[2]],
    [r[1], y, r[2]],
    [r[1], y, r[3]],
    [r[0], y, r[3]],
  ];
  const lo = ring(o, y0),
    hi = ring(o, y1),
    inLo = ring(q, y0),
    inHi = ring(q, y1),
    sides = [
      [0, 0, -1],
      [1, 0, 0],
      [0, 0, 1],
      [-1, 0, 0],
    ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, slotName, [lo[i], lo[j], hi[j], hi[i]], sides[i], color);
    if (!lips) continue;
    face(out, slotName, [inLo[i], inLo[j], lo[j], lo[i]], [0, -1, 0], color);
    face(out, slotName, [inHi[i], inHi[j], hi[j], hi[i]], [0, 1, 0], color);
  }
}
const lid = (out, slotName, [x0, x1, z0, z1], y, color) =>
  face(
    out,
    slotName,
    [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    [0, 1, 0],
    color,
  );

/** Four pale courses parted by dark grooves, each course a little farther out than the one below. */
function cornice(out, plan, y0, y1, reach, tier) {
  if (tier === 0) return band(out, 'trim', plan, reach, y0, y1, pale, 0.4);
  const courses = tier === 2 ? 4 : 2,
    step = (y1 - y0) / courses;
  for (let i = 0; i < courses; i++) {
    const y = y0 + i * step,
      p = 0.2 + ((reach - 0.2) * (i + 1)) / courses;
    band(out, 'trim', plan, p - 0.17, y, y + step * 0.24, groove, 0, i === 0);
    band(out, 'trim', plan, p, y + step * 0.24, y + step, pale, p - 0.4);
  }
}

/** The west corner shows a gold lattice set in the lower cornice; all four corners repeat it. */
function corners(out, tier) {
  for (const w of Object.values(WALLS))
    for (const u of [0.7, w.length - 0.7]) {
      block(out, 'panel', w, u - 1.55, u + 1.55, WALL + 0.08, LOWER - 0.12, 0, 0.92, gold, {
        bottom: tier === 2,
      });
      if (tier < 2) continue;
      for (let i = -1; i <= 1; i++)
        for (let j = 0; j < 2; j++)
          front(
            out,
            'panel',
            w,
            u + i * 0.95 - 0.33,
            u + i * 0.95 + 0.33,
            14.66 + j * 0.84,
            15.24 + j * 0.84,
            0.955,
            lattice,
          );
    }
}

function build(out, tier) {
  const longSlots = [3.65, 13.7, 23.8, 33.8].map((u) => [u, u + 2.8]);
  const arcade = [42.1, 98.6];
  for (const w of [WALLS.southWest, WALLS.northEast]) {
    pierced(out, w, [...longSlots.map(([a, b]) => [a, b, 1.3]), [...arcade, 5]]);
    for (const [a, b] of longSlots) slot(out, w, a, b, tier);
    portico(out, w, ...arcade, tier);
  }
  const rear = WALLS.northWest,
    ends = [
      [7.8, 10.7],
      [14.2, 17.1],
      [2 * HX - 17.1, 2 * HX - 14.2],
      [2 * HX - 10.7, 2 * HX - 7.8],
    ];
  pierced(out, rear, [
    [...ends[0], 1.3],
    [...ends[1], 1.3],
    [19.6, 52.1, 1.5],
    [...ends[2], 1.3],
    [...ends[3], 1.3],
  ]);
  for (const [a, b] of ends) slot(out, rear, a, b, tier);
  block(out, 'panel', rear, 19.6, 52.1, 12.9, 14.1, 0, 0.28, teal);
  for (let i = 1; i < 11; i++) {
    const u = 19.6 + (i * 32.5) / 11;
    if (tier)
      block(out, 'stone', rear, u - 0.5, u + 0.5, FLOOR, 12.9, -1.5, -0.35, stone, {
        top: false,
        bottom: false,
      });
  }
  if (tier === 2)
    for (const y of [3.9, 7.2, 10.5]) front(out, 'trim', rear, 19.6, 52.1, y, y + 0.14, -1.4, bar);

  const hall = WALLS.southEast,
    a = HX - 28.25,
    b = HX + 28.25;
  pierced(out, hall, [[a, b, 5]]);
  portico(out, hall, a, b, tier);
  if (tier)
    for (let i = -2; i <= 2; i++) {
      const u = HX - 1 + (i + 0.5) * 4.89;
      if (Math.abs(i) < 3)
        block(out, 'panel', hall, u - 1.1, u + 1.1, FLOOR, 3.6, -5, -4.75, dark, { bottom: false });
    }
  const steps = [2, 4, 4][tier];
  for (const [w, u0, u1] of [
    [hall, a - 1, b + 1],
    [WALLS.southWest, arcade[0] - 1, arcade[1] + 1],
  ])
    for (let i = 0; i < steps; i++)
      block(
        out,
        'roof',
        w,
        u0,
        u1,
        i ? (FLOOR * (steps - i - 1)) / steps - 0.02 : -3.6,
        (FLOOR * (steps - i)) / steps,
        0,
        0.45 * (i + 1) + 0.5,
        paving,
        { bottom: false },
      );

  const plan = [-HX, HX, -HZ, HZ];
  cornice(out, plan, WALL, LOWER, 0.8, tier);
  corners(out, tier);
  lid(out, 'roof', [-HX - 0.4, HX + 0.4, -HZ - 0.4, HZ + 0.4], LOWER, roof);
  const attic = [-HX + 2.6, HX - 2.6, -HZ + 1.2, 42.2];
  band(out, 'stone', attic, 0, LOWER, 18, recess, 0, false);
  if (tier === 2)
    for (const w of [WALLS.southWest, WALLS.northEast, rear]) {
      const long = w !== rear,
        inset = long ? 2.6 : 1.2,
        n = long ? 19 : 13;
      for (let i = 0; i < n; i++) {
        const u = long ? 4.2 + i * 4.95 : HX + (i - 6) * 4.6;
        front(out, 'glass', w, u, u + 2.6, 17.05, 17.6, -inset + 0.04, dark);
      }
    }
  cornice(out, attic, 18, UPPER, 0.75, tier);
  lid(out, 'roof', [attic[0] - 0.4, attic[1] + 0.4, attic[2] - 0.4, attic[3] + 0.4], UPPER, roof);

  const stage = [-15.85, 15.85, -40.8, -20];
  band(out, 'stone', stage, 0, UPPER, TOP - 0.25, tower, 0, false);
  band(out, 'trim', stage, 0.3, TOP - 0.25, TOP, seam, 0);
  lid(out, 'roof', stage, TOP, roof);
  if (tier < 2) return;
  for (const [x0, x1, z, n] of [
    [-15.85, 15.85, -40.8, -1],
    [-15.85, 15.85, -20, 1],
  ])
    for (let i = 1; i < 12; i++) {
      const x = x0 + ((x1 - x0) * i) / 12,
        q = z + n * 0.035;
      face(
        out,
        'trim',
        [
          [x - 0.07, UPPER, q],
          [x + 0.07, UPPER, q],
          [x + 0.07, TOP - 0.25, q],
          [x - 0.07, TOP - 0.25, q],
        ],
        [0, 0, n],
        seam,
      );
    }
  for (const n of [-1, 1])
    for (let i = 1; i < 8; i++) {
      const z = -40.8 + (20.8 * i) / 8,
        q = n * 15.885;
      face(
        out,
        'trim',
        [
          [q, UPPER, z - 0.07],
          [q, UPPER, z + 0.07],
          [q, TOP - 0.25, z + 0.07],
          [q, TOP - 0.25, z - 0.07],
        ],
        [n, 0, 0],
        seam,
      );
    }
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
