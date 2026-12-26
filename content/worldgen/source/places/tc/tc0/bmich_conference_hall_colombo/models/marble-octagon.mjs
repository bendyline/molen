/**
 * Bandaranaike Memorial International Conference Hall, Colombo (1973), from open photographs of
 * 2006 and 2016: an octagonal hall on a podium, one corner toward the ceremonial stair, ringed
 * by 40 octagonal white marble columns with bronze heads that carry a wide, thin roof whose
 * soffit rises toward the edge.
 *
 * Meters. +Z points from the center to the front corner above the stair, +X to the right for
 * someone who looks out from the hall. The origin is the center of the mapped octagon at the
 * level of the terrace.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_granite', slot: 'foundation', roughness: 0.88, metallic: 0 },
  marble: { graph: 'stone_marble', slot: 'wall', roughness: 0.52, metallic: 0 },
  panel: { graph: 'plaster_lime', slot: 'wall', roughness: 0.8, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  glass: { graph: 'metal_painted', slot: 'trim', roughness: 0.24, metallic: 0 },
  bronze: { graph: 'metal_painted', slot: 'trim', roughness: 0.4, metallic: 0.45 },
};

const white = [0.8, 0.8, 0.77],
  fin = [0.76, 0.78, 0.78],
  closed = [0.62, 0.64, 0.64],
  soffit = [0.76, 0.73, 0.66],
  blue = [0.075, 0.2, 0.31],
  dark = [0.035, 0.045, 0.055],
  red = [0.36, 0.07, 0.055],
  bronze = [0.46, 0.27, 0.13],
  gold = [0.36, 0.25, 0.1],
  crimson = [0.22, 0.05, 0.04],
  green = [0.16, 0.4, 0.32],
  steps = [0.45, 0.34, 0.27],
  podium = [0.42, 0.38, 0.33],
  roofing = [0.6, 0.6, 0.57];

const BASE = -7.6,
  ROOF = 55,
  COLUMN = 47.95,
  HALL = 42,
  GROUND = 39,
  TERRACE = 51.3;

const corner = (r, k, y) => {
  const a = (k * Math.PI) / 4;
  return [r * Math.sin(a), y, r * Math.cos(a)];
};

function face(out, slot, points, toward, color) {
  const edge = (a, b) => b.map((v, i) => v - a[i]);
  const n = normalize(cross(edge(points[0], points[1]), edge(points[0], points[2])));
  const same = n.reduce((sum, v, i) => sum + v * toward[i], 0) > 0;
  const ring = same ? points : points.toReversed();
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    ring,
    same ? n : n.map((v) => -v),
    (p) => [p[0], p[2]],
    color,
  );
}

/** Eight sides between two octagons; `lift` tilts the side that counts as outside. */
function sides(out, slot, r0, y0, r1, y1, color, lift = 0) {
  for (let k = 0; k < 8; k++) {
    const m = corner(1, k + 0.5, lift);
    face(
      out,
      slot,
      [corner(r0, k, y0), corner(r0, k + 1, y0), corner(r1, k + 1, y1), corner(r1, k, y1)],
      m,
      color,
    );
  }
}
const cap = (out, slot, r, y, up, color) =>
  face(
    out,
    slot,
    Array.from({ length: 8 }, (_, k) => corner(r, k, y)),
    [0, up, 0],
    color,
  );

/** Wall plane of face k at radius r: u runs from the middle toward the next corner. */
function plane(r, k) {
  const a = corner(r, k, 0),
    b = corner(r, k + 1, 0),
    length = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const t = [(b[0] - a[0]) / length, 0, (b[2] - a[2]) / length],
    n = corner(1, k + 0.5, 0);
  return {
    half: length / 2,
    n,
    t,
    p: (u, y, d) => [
      (a[0] + b[0]) / 2 + t[0] * u + n[0] * d,
      y,
      (a[2] + b[2]) / 2 + t[2] * u + n[2] * d,
    ],
  };
}
function patch(out, slot, wall, u0, u1, y0, y1, d, color) {
  face(
    out,
    slot,
    [wall.p(u0, y0, d), wall.p(u1, y0, d), wall.p(u1, y1, d), wall.p(u0, y1, d)],
    wall.n,
    color,
  );
}
/** Raised strip on a wall, open at the back. */
function strip(out, slot, wall, u0, u1, y0, y1, d, color, ends = true) {
  patch(out, slot, wall, u0, u1, y0, y1, d, color);
  const b = -0.05,
    back = wall.t.map((v) => -v);
  face(
    out,
    slot,
    [wall.p(u0, y0, b), wall.p(u0, y1, b), wall.p(u0, y1, d), wall.p(u0, y0, d)],
    back,
    color,
  );
  face(
    out,
    slot,
    [wall.p(u1, y0, b), wall.p(u1, y1, b), wall.p(u1, y1, d), wall.p(u1, y0, d)],
    wall.t,
    color,
  );
  if (!ends) return;
  face(
    out,
    slot,
    [wall.p(u0, y1, b), wall.p(u1, y1, b), wall.p(u1, y1, d), wall.p(u0, y1, d)],
    [0, 1, 0],
    color,
  );
  face(
    out,
    slot,
    [wall.p(u0, y0, b), wall.p(u1, y0, b), wall.p(u1, y0, d), wall.p(u0, y0, d)],
    [0, -1, 0],
    color,
  );
}

/** Thin roof: tiled fascia, soffit that rises outward, shallow edge around a flat top. */
function roof(out, detail) {
  const inner = 41.5,
    rise = (r) => 27.33 - (ROOF - r) * 0.304;
  sides(out, 'marble', ROOF, 27.33, ROOF, 28.4, white);
  sides(out, 'panel', ROOF, 27.33, inner, rise(inner), soffit, -9);
  if (!detail) {
    cap(out, 'roof', ROOF, 28.4, 1, roofing);
    return;
  }
  sides(out, 'marble', ROOF, 28.4, 54.2, 28.4, white, 9);
  for (let k = 0; k < 8; k++)
    face(
      out,
      'marble',
      [
        corner(54.2, k, 28.4),
        corner(54.2, k + 1, 28.4),
        corner(54.2, k + 1, 28.05),
        corner(54.2, k, 28.05),
      ],
      corner(-1, k + 0.5, 0),
      white,
    );
  cap(out, 'roof', 54.2, 28.05, 1, roofing);
}

function columns(out, detail) {
  for (let k = 0; k < 8; k++) {
    const a = corner(COLUMN, k, 0),
      b = corner(COLUMN, k + 1, 0);
    for (let i = 1; i < 6; i++) {
      const [x, z] = [0, 2].map((q) => a[q] + ((b[q] - a[q]) * i) / 6);
      if (detail) {
        tube(out, 'marble', [x, -0.05, z], [x, 22.62, z], 0.6, white, 8);
        tube(out, 'bronze', [x, 22.6, z], [x, 25.4, z], 0.47, bronze, detail > 1 ? 8 : 5);
      } else {
        tube(out, 'marble', [x, 0, z], [x, 22.6, z], 0.62, white, 3);
        tube(out, 'bronze', [x, 22.6, z], [x, 25.2, z], 0.5, bronze, 3);
      }
    }
  }
}

/** Upper hall with its marble fins; blue glass on the two sides that meet at the front corner. */
function hall(out, detail) {
  sides(out, 'panel', HALL, 6, HALL, 23.6, closed);
  face(
    out,
    'panel',
    Array.from({ length: 8 }, (_, k) => corner(HALL, k, 6)),
    [0, -1, 0],
    soffit,
  );
  const count = detail > 1 ? 30 : detail ? 15 : 6;
  for (let k = 0; k < 8; k++) {
    const wall = plane(HALL, k),
      open = k === 0 || k === 7,
      pitch = (wall.half * 2) / count;
    if (open) {
      patch(out, 'glass', wall, -wall.half + 0.3, wall.half - 0.3, 8, 21.4, 0.05, blue);
      if (detail)
        for (let i = 1; i < 6; i++)
          patch(
            out,
            'marble',
            wall,
            -wall.half + 0.3,
            wall.half - 0.3,
            8 + i * 2.24,
            8.09 + i * 2.24,
            0.1,
            white,
          );
    }
    const width = detail > 1 ? 0.14 : detail ? 0.2 : 0.55;
    for (let i = 0; i < count; i++) {
      const u = -wall.half + (i + 0.5) * pitch;
      if (detail)
        strip(out, 'marble', wall, u - width, u + width, 7.1, 22.95, 0.6, fin, detail > 1);
      else if (open) patch(out, 'marble', wall, u - width, u + width, 7.1, 22.95, 0.4, fin);
    }
    if (detail) strip(out, 'panel', wall, -wall.half, wall.half, 6, 7.05, 0.22, white);
  }
}

/** Recessed ground floor of red marble with dark glass, widest at the front corner. */
function groundFloor(out, detail) {
  sides(out, 'marble', GROUND, -0.05, GROUND, 6.05, red);
  for (let k = 0; k < 8; k++) {
    const wall = plane(GROUND, k),
      h = wall.half;
    if (k === 0 || k === 7) {
      // u is measured from the front corner outward on both sides.
      const s = k === 0 ? 1 : -1,
        at = (v) => s * (v - h);
      const pane = (v0, v1) => {
        const [a, b] = [at(v0), at(v1)].sort((p, q) => p - q);
        patch(out, 'glass', wall, a, b, 0.05, 5.7, 0.05, dark);
        if (detail > 1)
          for (let v = a; v <= b + 0.01; v += (b - a) / 6)
            strip(
              out,
              'bronze',
              wall,
              v - 0.05,
              v + 0.05,
              0.05,
              5.7,
              0.14,
              dark.map((q) => q * 3),
              false,
            );
        if (detail > 1)
          patch(
            out,
            'bronze',
            wall,
            a,
            b,
            2.7,
            2.82,
            0.16,
            dark.map((q) => q * 3),
          );
      };
      pane(0.1, 13.6);
      pane(18.3, 24.6);
    } else if (detail)
      for (const u of [-10, 0, 10])
        patch(out, 'glass', wall, u - 2.6, u + 2.6, 0.9, 4.9, 0.05, dark);
  }
}

function terrace(out, detail) {
  sides(out, 'stone', TERRACE, BASE, TERRACE, 0, podium);
  cap(out, 'stone', TERRACE, 0, 1, steps);
  if (detail) sides(out, 'stone', TERRACE + 0.12, -0.42, TERRACE + 0.12, 0.02, white);
  if (detail) sides(out, 'stone', TERRACE + 0.12, 0.02, TERRACE - 0.4, 0.02, white, 9);
  // Ceremonial stair in three flights below the front corner.
  const half = 14.4,
    drop = 4.9;
  box(out, 'stone', [-half, BASE, 44], [half, 0.04, 52], steps);
  const flights = detail > 1 ? 9 : detail ? 3 : 1,
    rise = drop / (3 * flights),
    run = 3 / flights;
  let y = 0,
    z = 52;
  for (let f = 0; f < 3; f++) {
    for (let i = 0; i < flights; i++) {
      y -= rise;
      const next = z + run + (i === flights - 1 && f < 2 ? 1.6 : 0);
      box(out, 'stone', [-half, BASE, z - 0.1], [half, y + 0.04, next], steps);
      z = next;
    }
  }
  for (const s of [-1, 1]) {
    // Sloping cheek walls beside the flights.
    const x0 = s * half,
      x1 = s * (half + 0.55);
    const outline = [
      [44.6, BASE],
      [44.6, 0.55],
      [52, 0.55],
      [z + 0.2, 0.55 - drop],
      [z + 0.2, BASE],
    ];
    for (const [x, d] of [
      [Math.min(x0, x1), -1],
      [Math.max(x0, x1), 1],
    ])
      face(
        out,
        'stone',
        outline.map(([v, h]) => [x, h, v]),
        [d, 0, 0],
        podium,
      );
    for (const [a, b, n] of [
      [1, 2, [0, 1, 0]],
      [2, 3, [0, 1, 0]],
      [3, 4, [0, 0, 1]],
      [0, 1, [0, 0, -1]],
    ])
      face(
        out,
        'stone',
        [
          [x0, outline[a][1], outline[a][0]],
          [x1, outline[a][1], outline[a][0]],
          [x1, outline[b][1], outline[b][0]],
          [x0, outline[b][1], outline[b][0]],
        ],
        n,
        n[1] ? white : podium,
      );
  }
}

/** State emblem on the front corner and the green glass canopy below it. */
function entrance(out, detail) {
  const z = HALL + 0.75,
    disc = (x, y, r, depth, slot, color, n) =>
      tube(out, slot, [x, y, z - 0.9], [x, y, z + depth], r, color, n);
  box(out, 'bronze', [-1.55, 14.8, z - 1], [1.55, 15.35, z + 0.1], gold);
  disc(0, 17.9, 1.95, 0.05, 'bronze', gold, detail > 1 ? 16 : 8);
  if (detail) {
    disc(0, 17.9, 1.2, 0.12, 'bronze', crimson, detail > 1 ? 12 : 8);
    disc(0, 20.45, 0.72, 0.05, 'bronze', gold, 8);
    for (const s of [-1, 1]) disc(s * 1.15, 15.85, 0.52, 0.1, 'bronze', gold, 8);
  }
  if (detail > 1) disc(0, 17.9, 0.55, 0.2, 'bronze', gold, 8);
  for (const s of [-1, 1]) {
    const c = [s * 2.45, 49.6],
      h = 2.35;
    const top = [
      [c[0] - h, 5.3, c[1] - h],
      [c[0] + h, 5.3, c[1] - h],
      [c[0] + h, 5.3, c[1] + h],
      [c[0] - h, 5.3, c[1] + h],
    ];
    face(out, 'glass', top, [0, 1, 0], green);
    top.forEach((p, i) => {
      const q = top[(i + 1) % 4];
      const middle = [(p[0] + q[0]) / 2 - c[0], -0.6, (p[2] + q[2]) / 2 - c[1]];
      face(
        out,
        'glass',
        [p, q, [q[0], 5.1, q[2]], [p[0], 5.1, p[2]]],
        [middle[0], 0, middle[2]],
        green,
      );
      face(
        out,
        'glass',
        [
          [p[0], 5.1, p[2]],
          [q[0], 5.1, q[2]],
          [c[0], 3.3, c[1]],
        ],
        middle,
        green,
      );
    });
    tube(out, 'glass', [c[0], 0, c[1]], [c[0], 3.6, c[1]], 0.2, green, detail > 1 ? 8 : 4);
  }
}

function conferenceHall(out, detail) {
  terrace(out, detail);
  groundFloor(out, detail);
  hall(out, detail);
  roof(out, detail);
  columns(out, detail);
  entrance(out, detail);
}

const over = ['stone', 'panel', 'marble', 'roof', 'glass', 'bronze'];
const level = (detail, maxTriangles) =>
  layered(
    outward((out) => conferenceHall(out, detail), { maxTriangles }),
    { over },
  );
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildMaster = level(2, 16000);
