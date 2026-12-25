/**
 * Kanakakkunnu Palace in Thiruvananthapuram from open photographs of 2008 to 2015: two long halls
 * side by side with rounded south ends, red brick walls with wide round-headed doors and windows
 * under a pierced parapet, steep tiled roofs above the flat edges, a white verandah hall with a
 * pedimented porch in the northeast, and a slim turret with a red cone between the halls.
 *
 * Meters. +X runs north, +Z faces east toward the porch. The origin is the middle of the mapped
 * outline at floor level; the ground lies 0.5 to 1.2 m lower.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'brick', slot: 'wall', roughness: 0.86, metallic: 0 },
  white: { graph: 'plaster_lime', slot: 'wall', roughness: 0.85, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.86, metallic: 0 },
  roof: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.86, metallic: 0 },
  flat: { graph: 'membrane', slot: 'roof', roughness: 0.92, metallic: 0 },
  timber: { graph: 'wood_plain', slot: 'trim', roughness: 0.72, metallic: 0 },
  glass: { graph: 'metal_painted', slot: 'trim', roughness: 0.35, metallic: 0 },
};

const red = [0.4, 0.046, 0.034],
  redTrim = [0.46, 0.06, 0.043],
  white = [0.78, 0.76, 0.7],
  cream = [0.66, 0.55, 0.36],
  grey = [0.42, 0.44, 0.45],
  step = [0.19, 0.2, 0.21],
  slot = [0.13, 0.055, 0.05],
  wood = [0.27, 0.12, 0.032],
  darkWood = [0.09, 0.03, 0.02],
  pane = [0.2, 0.21, 0.19],
  fan = [0.035, 0.03, 0.027],
  tile = [0.28, 0.115, 0.07],
  mossy = [0.235, 0.105, 0.066],
  under = [0.055, 0.03, 0.022],
  roofing = [0.5, 0.49, 0.45];

const BASE = -5,
  DECK = 4.9,
  CAP = 5.5;

function face(out, slotName, points, toward, color) {
  const edge = (a, b) => b.map((v, i) => v - a[i]);
  let n = normalize(cross(edge(points[0], points[1]), edge(points[0], points[2])));
  const same = n.reduce((sum, v, i) => sum + v * toward[i], 0) > 0;
  if (!same) n = n.map((v) => -v);
  out.addConvexPolygon(
    slotName,
    'palette:#ffffff',
    same ? points : points.toReversed(),
    n,
    (p) =>
      Math.abs(n[1]) > 0.35 ? [p[0], p[2]] : Math.abs(n[2]) > 0.7 ? [p[0], p[1]] : [p[2], p[1]],
    color,
  );
}

// ---------------------------------------------------------------- the red walls and their outline

const E = 13.15,
  S = -13.55,
  R = 9.2;

/**
 * Outline of the red walls, seen from above, with what stands in each stretch of it. The coarse
 * one keeps only the corners and one stretch for each window of the round ends.
 */
function outline(coarse) {
  const path = [];
  const add = (x, z, kind = 'pier') => path.push({ p: [x, z], kind });
  // Doors of the east side, from the white hall to the step in the wall.
  const row = (from, to, at, half, kinds, axis, fixed, end) => {
    const sign = Math.sign(to - from);
    const point = (v, kind) => (axis === 'x' ? add(v, fixed, kind) : add(fixed, v, kind));
    point(from);
    if (!coarse)
      at.forEach((v, i) => {
        point(v - sign * half, kinds[i]);
        point(v + sign * half);
      });
    if (end) point(to);
  };
  row(0.66, S, [-1.86, -5.22, -8.58, -11.88], 1.25, Array(4).fill('door'), 'x', 19.42, true);
  const arc = (zc, kind) => {
    const at = (deg) => [
      S - R * Math.cos((deg * Math.PI) / 180),
      zc + R * Math.sin((deg * Math.PI) / 180),
    ];
    const pitch = kind === 'door' ? 22 : 23.5;
    add(S, zc + R);
    if (coarse) {
      for (let k = 3; k >= -4; k--) add(...at((k + 0.5) * pitch));
      add(S, zc - R);
      return;
    }
    const spots = [3, 2, 1, 0, -1, -2, -3].map((k) => [k * pitch, 7.9, kind]);
    if (kind === 'door') spots.unshift([81, 3.6, 'narrow']);
    for (const [deg, half, what] of spots) {
      add(...at(deg + half), what);
      add(...at(deg - half));
    }
    add(S, zc - R);
  };
  arc(E, 'door');
  row(E - R, R - E, [1.9, -1.9], 1.2, ['door', 'door'], 'z', S, false);
  arc(-E, 'window');
  const west = [-12.2, -8.95, -5.55, -2.15, 1.25, 4.65, 8.05, 11.45];
  row(
    S,
    15.13,
    west,
    1.25,
    west.map((_, i) => (i === 3 || i === 4 ? 'door' : 'window')),
    'x',
    -E - R,
    true,
  );
  const north = [-19.8, -16.86, -13.92, -10.98, -8.04, -5.1, -2.16, 0.78];
  row(
    -E - R,
    3.4,
    north,
    1.2,
    north.map((_, i) => (i === 2 || i === 5 ? 'door' : 'window')),
    'z',
    15.13,
    true,
  );
  // Where two rows meet, their common corner stands twice in the list: keep the later one.
  return path.filter(
    ({ p }, i) =>
      !path[i + 1] || Math.hypot(p[0] - path[i + 1].p[0], p[1] - path[i + 1].p[1]) > 0.02,
  );
}
const PATH = outline(false),
  COARSE = outline(true);

/** An outline moved outward by `d`. */
function ring(path, d) {
  const n = path.length;
  const normal = (i) => {
    const [a, b] = [path[i].p, path[i + 1].p],
      u = [b[0] - a[0], b[1] - a[1]],
      size = Math.hypot(...u) || 1;
    return [u[1] / size, -u[0] / size];
  };
  return path.map(({ p }, i) => {
    const one = normal(Math.max(0, i - 1)),
      two = normal(Math.min(n - 2, i)),
      k = d / Math.max(0.3, 1 + one[0] * two[0] + one[1] * two[1]);
    return [p[0] + (one[0] + two[0]) * k, p[1] + (one[1] + two[1]) * k];
  });
}

/** Sweeps a profile of [distance, height] along the outline; `skip` leaves out openings. */
function moulding(out, path, profile, looks, skip = false) {
  const rings = profile.map(([d]) => ring(path, d));
  for (let k = 0; k + 1 < profile.length; k++) {
    const [slotName, color] = looks[k] ?? looks.at(-1),
      [d0, y0] = profile[k],
      [d1, y1] = profile[k + 1];
    for (let i = 0; i + 1 < path.length; i++) {
      if (skip && path[i].kind !== 'pier') continue;
      const [a, b] = [rings[k][i], rings[k][i + 1]],
        [c, d] = [rings[k + 1][i + 1], rings[k + 1][i]];
      const size = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (size < 0.02) continue;
      const n = [(b[1] - a[1]) / size, -(b[0] - a[0]) / size],
        turn = [y1 - y0, d0 - d1];
      face(
        out,
        slotName,
        [
          [a[0], y0, a[1]],
          [b[0], y0, b[1]],
          [c[0], y1, c[1]],
          [d[0], y1, d[1]],
        ],
        [n[0] * turn[0], turn[1], n[1] * turn[0]],
        color,
      );
    }
  }
}

/** Local frame of a stretch of wall: `at(u, y, d)` counts u from its middle. */
function stretch(i) {
  const [a, b] = [PATH[i].p, PATH[i + 1].p],
    size = Math.hypot(b[0] - a[0], b[1] - a[1]),
    along = [(b[0] - a[0]) / size, (b[1] - a[1]) / size],
    away = [along[1], -along[0]],
    mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return {
    size,
    n: [away[0], 0, away[1]],
    at: (u, y, d) => [mid[0] + along[0] * u + away[0] * d, y, mid[1] + along[1] * u + away[1] * d],
  };
}
function patch(out, slotName, w, [u0, u1], [y0, y1], d, color) {
  face(
    out,
    slotName,
    [w.at(u0, y0, d), w.at(u1, y0, d), w.at(u1, y1, d), w.at(u0, y1, d)],
    w.n,
    color,
  );
}

/** Wide opening with a flat arch: wooden frame, dark fanlight, four leaves with curtains. */
function opening(out, w, kind, detail) {
  const narrow = kind === 'narrow',
    half = narrow ? 0.52 : Math.min(1.2, w.size / 2 - 0.02),
    spring = narrow ? 2.2 : 2.12,
    crown = 2.86,
    sill = kind === 'window' ? 0.72 : 0.02;
  const arch = (h, top, steps) =>
    Array.from({ length: steps + 1 }, (_, k) => {
      const a = (Math.PI * k) / steps;
      return [h * Math.cos(a), spring + (top - spring) * Math.sin(a)];
    });
  const shape = (points, d, slotName, color) =>
    face(
      out,
      slotName,
      points.map(([u, y]) => w.at(u, y, d)),
      w.n,
      color,
    );
  const n = detail > 1 ? 8 : detail ? 4 : 2;
  shape([[-half, sill], [half, sill], ...arch(half, crown, n)], 0.04, 'timber', wood);
  const inner = half - 0.09;
  shape(arch(inner, crown - 0.1, n), 0.08, 'glass', fan);
  const leaves = narrow ? 2 : 4,
    pitch = (2 * inner) / leaves,
    low = kind === 'window' ? sill + 0.1 : 0.92;
  if (detail < 2) {
    patch(out, 'glass', w, [-inner, inner], [low, spring - 0.1], 0.08, pane);
    return;
  }
  for (let k = 0; k < leaves; k++) {
    const u = -inner + pitch * k;
    patch(out, 'glass', w, [u + 0.07, u + pitch - 0.07], [low, spring - 0.12], 0.08, pane);
    patch(
      out,
      'timber',
      w,
      [u + pitch / 2 - 0.016, u + pitch / 2 + 0.016],
      [low, spring - 0.12],
      0.12,
      wood,
    );
    if (kind !== 'window')
      patch(out, 'timber', w, [u + 0.1, u + pitch - 0.1], [0.16, 0.78], 0.08, darkWood);
  }
  for (const y of [low + (spring - low) * 0.32, low + (spring - low) * 0.64])
    patch(out, 'timber', w, [-inner, inner], [y - 0.016, y + 0.016], 0.12, wood);
  // White keystone above the arch.
  shape(
    [
      [-0.08, 2.92],
      [0.08, 2.92],
      [0.13, 3.24],
      [-0.13, 3.24],
    ],
    0.05,
    'white',
    white,
  );
}

function redWalls(out, detail) {
  if (detail) {
    moulding(
      out,
      detail > 1 ? PATH : COARSE,
      [
        [0, BASE],
        [0, -0.2],
        [0.08, -0.2],
        [0.08, 0],
        [0, 0],
        [0, 4.2],
        [0.16, 4.3],
        [0.16, 4.46],
        [0.36, 4.56],
        [0.36, 4.74],
        [0.02, 4.8],
        [0.02, CAP],
        [0.08, CAP],
        [0.08, CAP + 0.08],
        [-0.36, CAP + 0.08],
        [-0.36, DECK],
      ],
      [
        ['wall', red],
        ['stone', cream],
        ['stone', cream],
        ['stone', cream],
        ['wall', red],
        ['wall', redTrim],
        ['wall', redTrim],
        ['wall', redTrim],
        ['wall', redTrim],
        ['wall', redTrim],
        ['wall', red],
        ['white', white],
        ['white', white],
        ['white', white],
        ['white', white],
      ],
    );
    if (detail > 1) {
      moulding(
        out,
        PATH,
        [
          [0, 1.94],
          [0.07, 1.98],
          [0.07, 2.2],
          [0, 2.24],
        ],
        [['wall', redTrim]],
        true,
      );
      moulding(
        out,
        PATH,
        [
          [0, 3.66],
          [0.05, 3.69],
          [0.05, 3.79],
          [0, 3.82],
        ],
        [['wall', redTrim]],
      );
    }
  } else
    moulding(
      out,
      COARSE,
      [
        [0, BASE],
        [0, 4.25],
        [0.3, 4.6],
        [0.02, 4.8],
        [0.02, CAP + 0.08],
        [-0.36, CAP + 0.08],
      ],
      [
        ['wall', red],
        ['wall', redTrim],
        ['wall', redTrim],
        ['wall', red],
        ['white', white],
      ],
    );
  for (let i = 0; i + 1 < PATH.length; i++) {
    const { kind } = PATH[i];
    if (kind === 'pier') continue;
    const w = stretch(i);
    opening(out, w, kind, detail);
    if (!detail || kind === 'narrow') continue;
    const count = detail > 1 ? 6 : 3,
      half = detail > 1 ? 0.075 : 0.17;
    for (let k = 0; k < count; k++) {
      const u = (k - (count - 1) / 2) * (2.3 / count);
      patch(out, 'glass', w, [u - half, u + half], [4.93, 5.33], 0.06, slot);
    }
  }
  // Return of the wall beside the white hall.
  box(out, 'wall', [0.2, BASE, 16], [0.66, CAP, 19.38], red);
  box(out, 'wall', [14.7, BASE, 3.36], [15.13, CAP, 6], red);
  if (detail) {
    box(out, 'white', [0.12, CAP - 0.1, 16], [0.72, CAP + 0.03, 19.3], white);
    box(out, 'white', [14.62, CAP - 0.1, 3.5], [15.2, CAP + 0.03, 6], white);
  }
  flatRoofs(out);
}

function flatRoofs(out) {
  const y = DECK;
  const level = (points) =>
    face(
      out,
      'flat',
      points.map(([x, z]) => [x, y, z]),
      [0, 1, 0],
      roofing,
    );
  for (const s of [1, -1])
    level(
      Array.from({ length: 13 }, (_, k) => {
        const a = (Math.PI * k) / 12;
        return [S - (R - 0.3) * Math.sin(a), s * E + (R - 0.3) * Math.cos(a)];
      }),
    );
  level([
    [S, 3.95],
    [0.66, 3.95],
    [0.66, 19.1],
    [S, 19.1],
  ]);
  level([
    [S, -3.95],
    [14.8, -3.95],
    [14.8, 3.95],
    [S, 3.95],
  ]);
  level([
    [0.66, 3.95],
    [14.8, 3.95],
    [14.8, 6.5],
    [0.66, 6.5],
  ]);
  level([
    [S, -22],
    [14.8, -22],
    [14.8, -3.95],
    [S, -3.95],
  ]);
}

// ---------------------------------------------------------------------------------- tiled roofs

/** A sloping slab: its upper outline, thickness measured straight down; `open` edges stay bare. */
function plate(out, points, color, thick, open = []) {
  face(out, 'roof', points, [0, 1, 0], color);
  if (!thick) return;
  const low = points.map(([x, y, z]) => [x, y - thick, z]);
  face(out, 'timber', low, [0, -1, 0], under);
  const middle = [0, 2].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
  points.forEach((p, i) => {
    if (open.includes(i)) return;
    const j = (i + 1) % points.length,
      q = points[j];
    let toward = [q[2] - p[2], 0, p[0] - q[0]];
    const outward1 =
      toward[0] * ((p[0] + q[0]) / 2 - middle[0]) + toward[2] * ((p[2] + q[2]) / 2 - middle[1]);
    if (outward1 < 0) toward = toward.map((v) => -v);
    face(out, 'timber', [p, q, low[j], low[i]], toward, darkWood);
  });
}

const EAVE = 6.43,
  RIDGE = 10.8;

/** Steep roof of a hall: a rounded south end, and at the north a hip or an open verge. */
function hallRoof(out, zc, from, to, hip, detail) {
  const half = 4.7,
    round = 5.7,
    thick = detail > 1 ? 0.16 : 0;
  const n = detail > 1 ? 10 : detail ? 6 : 4;
  const end = hip ?? to + 0.4;
  for (const s of [-1, 1])
    plate(
      out,
      [
        [from, EAVE, zc + s * half],
        [end, EAVE, zc + s * half],
        [hip ? to : to + 0.2, RIDGE, zc],
        [from, RIDGE, zc],
      ],
      s > 0 ? tile : mossy,
      thick,
      hip ? [1, 2, 3] : [2, 3],
    );
  if (hip)
    plate(
      out,
      [
        [hip, EAVE, zc - half],
        [hip, EAVE, zc + half],
        [to, RIDGE, zc],
      ],
      tile,
      thick,
      [1, 2],
    );
  else
    face(
      out,
      'timber',
      [
        [to, EAVE, zc - half],
        [to, EAVE, zc + half],
        [to, RIDGE - 0.1, zc],
      ],
      [1, 0, 0],
      darkWood,
    );
  const rim = Array.from({ length: n + 1 }, (_, k) => {
    const a = (Math.PI * k) / n;
    return [from - round * Math.sin(a), zc + half * Math.cos(a)];
  });
  for (let k = 0; k < n; k++)
    plate(
      out,
      [
        [rim[k][0], EAVE, rim[k][1]],
        [rim[k + 1][0], EAVE, rim[k + 1][1]],
        [from, RIDGE, zc],
      ],
      k < n / 2 ? tile : mossy,
      thick,
      [1, 2],
    );
  // Pale wall between the flat roof and the eaves.
  const low = [
    [end - 0.7, zc - half + 0.55],
    ...rim.toReversed().map(([x, z]) => [from + (x - from) * 0.9, zc + (z - zc) * 0.88]),
    [end - 0.7, zc + half - 0.55],
  ];
  for (let k = 0; k < low.length; k++) {
    const [a, b] = [low[k], low[(k + 1) % low.length]];
    if (k === low.length - 1 && !hip) continue;
    let toward = [b[1] - a[1], 0, a[0] - b[0]];
    const mid = [(a[0] + b[0]) / 2 - (from + end) / 2, (a[1] + b[1]) / 2 - zc];
    if (toward[0] * mid[0] + toward[2] * mid[1] < 0) toward = toward.map((v) => -v);
    face(
      out,
      'white',
      [
        [a[0], DECK - 0.1, a[1]],
        [b[0], DECK - 0.1, b[1]],
        [b[0], EAVE, b[1]],
        [a[0], EAVE, a[1]],
      ],
      toward,
      grey,
    );
  }
  if (!detail) return;
  for (const x of hip ? [from, to] : [from]) finial(out, x, RIDGE, zc, detail);
}

function finial(out, x, y, z, detail) {
  if (detail < 2) return;
  tube(out, 'timber', [x, y - 0.1, z], [x, y + 0.45, z], 0.12, cream, 6);
  tube(out, 'timber', [x, y + 0.45, z], [x, y + 1.15, z], 0.05, cream, 5);
}

/** White hall in the northeast under its own broad roof, with verandahs on three sides. */
const HALL = { ridge: 10.5, zc: 12.6, end: 11.76, eave: 2.95, west: 3.6, east: 20.2, north: 20.9 };

function whiteHall(out, detail) {
  const { ridge, zc, end, eave, west, east, north } = HALL,
    thick = detail > 1 ? 0.16 : 0,
    x0 = 0.7,
    cut = 15.3;
  const t = (cut - end) / (north - end),
    hipAt = [cut, ridge + (eave - ridge) * t, zc + (west - zc) * t],
    stop = zc + ((west - zc) * (ridge - DECK - 0.05)) / (ridge - eave);
  plate(
    out,
    [
      [x0, eave, east],
      [north, eave, east],
      [end, ridge, zc],
      [x0, ridge, zc],
    ],
    tile,
    thick,
    [1, 2, 3],
  );
  plate(
    out,
    [
      [north, eave, west],
      [north, eave, east],
      [end, ridge, zc],
    ],
    mossy,
    thick,
    [1, 2],
  );
  plate(
    out,
    [[x0, ridge, zc], [end, ridge, zc], hipAt, [cut, DECK + 0.05, stop], [x0, DECK + 0.05, stop]],
    mossy,
    0,
  );
  plate(out, [hipAt, [north, eave, west], [cut, eave, west]], mossy, thick, [0, 2]);
  finial(out, end, ridge, zc, detail);
  // Floor, inner walls and the solid foot of the verandah.
  box(out, 'white', [0.7, BASE, 5.6], [18.2, 4.35, 17.6], white);
  box(out, 'white', [0.7, BASE, west + 0.5], [north - 0.5, 0, 19.5], white);
  if (!detail) {
    face(
      out,
      'glass',
      [
        [north - 0.45, 0.9, west + 0.6],
        [north - 0.45, 0.9, 19.4],
        [north - 0.45, 2.9, 19.4],
        [north - 0.45, 2.9, west + 0.6],
      ],
      [1, 0, 0],
      slot,
    );
    return;
  }
  const post = (x, z) => {
    const n = detail > 1 ? 10 : 4;
    tube(out, 'white', [x, 0, z], [x, 2.72, z], 0.27, white, n);
    if (detail > 1)
      box(out, 'white', [x - 0.36, 2.66, z - 0.36], [x + 0.36, 2.98, z + 0.36], white);
  };
  const [xn, zw, ze] = [north - 0.85, west + 0.85, 19.15];
  const northPosts = [zw, 7.1, 10.4, 14, 16.6, ze];
  for (const z of northPosts) post(xn, z);
  for (const x of [15.5, 17.8]) post(x, zw);
  for (const x of [4.6, 5.6, 18]) post(x, ze);
  box(out, 'white', [0.72, 0, 18.8], [1.35, 2.9, 19.5], white);
  // Balustrades: a rail over short balusters.
  const rail = (a, b) => {
    const along = a[0] === b[0] ? 2 : 0,
      [lo, hi] = [
        Math.min(a[along ? 1 : 0], b[along ? 1 : 0]),
        Math.max(a[along ? 1 : 0], b[along ? 1 : 0]),
      ],
      fixed = along ? a[0] : a[1];
    const block = (u0, u1, y0, y1, w) =>
      box(
        out,
        'white',
        along ? [fixed - w, y0, u0] : [u0, y0, fixed - w],
        along ? [fixed + w, y1, u1] : [u1, y1, fixed + w],
        white,
      );
    block(lo, hi, 0.8, 0.94, 0.12);
    block(lo, hi, 0, 0.16, 0.1);
    if (detail < 2) return;
    const count = Math.round((hi - lo) / 0.36);
    for (let k = 0; k < count; k++) {
      const u = lo + ((k + 0.5) * (hi - lo)) / count;
      block(u - 0.06, u + 0.06, 0.16, 0.8, 0.06);
    }
  };
  for (const [a, b] of [
    [zw, 7.1],
    [7.1, 10.4],
    [14, 16.6],
    [16.6, ze],
  ])
    rail([xn, a + 0.3], [xn, b - 0.3]);
  rail([15.8, zw], [17.5, zw]);
  rail([18.1, zw], [xn - 0.3, zw]);
  rail([1.4, ze], [4.3, ze]);
  rail([18.3, ze], [xn - 0.3, ze]);
  // Dark doors in the inner walls.
  for (const z of [7.4, 12.2, 16])
    box(out, 'timber', [18.15, 0, z - 0.75], [18.27, 2.5, z + 0.75], darkWood);
  for (const x of [3.4, 7.5, 12.4, 16.6])
    box(out, 'timber', [x - 0.8, 0, 17.55], [x + 0.8, 2.6, 17.67], darkWood);
  box(out, 'timber', [16, 0, 5.53], [17.4, 2.5, 5.65], darkWood);
}

/** Porch for carriages: coupled round columns, a timber skirt, white cornice and pediment. */
function porch(out, detail) {
  const [x0, x1, z1] = [6.9, 17.9, 24.4],
    mid = (x0 + x1) / 2,
    apex = 7.25,
    low = 4.86;
  const back = (y) =>
    HALL.zc + ((HALL.east - HALL.zc) * (HALL.ridge - y)) / (HALL.ridge - HALL.eave);
  const thick = detail > 1 ? 0.12 : 0;
  for (const s of [-1, 1]) {
    const x = s < 0 ? x0 : x1;
    plate(
      out,
      [
        [x, low, z1 - 0.1],
        [mid, apex, z1 - 0.1],
        [mid, apex, back(apex) - 0.3],
        [x, low, back(low) - 0.3],
      ],
      mossy,
      0,
    );
    // Raking white mouldings.
    const lift = 0.16;
    if (detail) {
      face(
        out,
        'white',
        [
          [x + s * 0.12, low - 0.06, z1 + 0.12],
          [mid, apex + 0.05, z1 + 0.12],
          [mid, apex - 0.34, z1 + 0.12],
          [x - s * 0.72, low - 0.06, z1 + 0.12],
        ],
        [0, 0, 1],
        white,
      );
      face(
        out,
        'white',
        [
          [x + s * 0.12, low - 0.06, z1 + 0.12],
          [mid, apex + 0.05, z1 + 0.12],
          [mid, apex + 0.05, z1 - 0.3],
          [x + s * 0.12, low - 0.06, z1 - 0.3],
        ],
        [s * lift, 1, 0],
        white,
      );
    }
  }
  face(
    out,
    'white',
    [
      [x0, low - 0.05, z1],
      [x1, low - 0.05, z1],
      [mid, apex - 0.02, z1],
    ],
    [0, 0, 1],
    white,
  );
  box(out, 'white', [x0 - 0.12, 4.45, 19.4], [x1 + 0.12, low, z1 + 0.18], white);
  box(out, 'white', [x0 + 0.05, 4.18, 19.4], [x1 - 0.05, 4.46, z1 - 0.02], white);
  // Timber skirt below the cornice.
  const skirt = [
    [x0 - 0.05, 4.22, z1 + 0.1],
    [x0 - 0.75, 3.92, z1 + 0.8],
  ];
  face(
    out,
    'timber',
    [
      [skirt[1][0], skirt[1][1], skirt[1][2]],
      [2 * mid - skirt[1][0], skirt[1][1], skirt[1][2]],
      [2 * mid - skirt[0][0], skirt[0][1], skirt[0][2]],
      [skirt[0][0], skirt[0][1], skirt[0][2]],
    ],
    [0, 1, 1],
    wood,
  );
  for (const s of [-1, 1]) {
    const flip = (x) => (s < 0 ? x : 2 * mid - x);
    face(
      out,
      'timber',
      [
        [flip(skirt[1][0]), 3.92, 20.3],
        [flip(skirt[1][0]), 3.92, skirt[1][2]],
        [flip(skirt[0][0]), 4.22, skirt[0][2]],
        [flip(skirt[0][0]), 4.22, 20.3],
      ],
      [s, 1, 0],
      wood,
    );
  }
  if (thick)
    face(
      out,
      'timber',
      [
        [skirt[1][0], 3.86, 19.6],
        [2 * mid - skirt[1][0], 3.86, 19.6],
        [2 * mid - skirt[1][0], 3.86, skirt[1][2]],
        [skirt[1][0], 3.86, skirt[1][2]],
      ],
      [0, -1, 0],
      under,
    );
  const n = detail > 1 ? 12 : 5;
  const columnsX = [x0 + 0.42, x0 + 1.18, x0 + 3.9, x1 - 3.9, x1 - 1.18, x1 - 0.42];
  for (const z of detail ? [20.75, 24.05] : [24.05])
    for (const x of columnsX) {
      tube(out, 'white', [x, 0.2, z], [x, 3.6, z], 0.37, white, n);
      if (!detail) continue;
      box(out, 'white', [x - 0.48, 3.52, z - 0.48], [x + 0.48, 4.2, z + 0.48], white);
      box(out, 'white', [x - 0.5, BASE, z - 0.5], [x + 0.5, 0.24, z + 0.5], white);
    }
  if (detail) {
    // Low walls between the front columns, and the steps up to the hall.
    for (const [a, b] of [
      [x0 + 1.6, x0 + 3.5],
      [x1 - 3.5, x1 - 1.6],
    ])
      box(out, 'white', [a, BASE, 23.75], [b, -0.05, 24.35], white);
    for (let k = 0; k < 3; k++)
      box(
        out,
        'stone',
        [mid - 1.9, BASE, 19.4],
        [mid + 1.9, -0.18 - 0.18 * k, 20 + 0.32 * k],
        step,
      );
  }
}

/** Slim turret between the halls: white with red quoins, a red crown, a cone and a tall rod. */
function turret(out, detail) {
  const [x, z] = [-13.4, -6.9],
    n = detail ? 8 : 6;
  const loop = (r, y) =>
    Array.from({ length: n }, (_, k) => {
      const a = (2 * Math.PI * (k + 0.5)) / n;
      return [x + r * Math.cos(a), y, z + r * Math.sin(a)];
    });
  const belt = (r0, y0, r1, y1, slotName, color) => {
    const a = loop(r0, y0),
      b = loop(r1, y1);
    a.forEach((p, k) => {
      const j = (k + 1) % n,
        toward = [
          (p[0] + a[j][0]) / 2 - x,
          y1 > y0 ? (r0 - r1) / (y1 - y0) : 0,
          (p[2] + a[j][2]) / 2 - z,
        ];
      if (y1 === y0) face(out, slotName, [p, a[j], b[j], b[k]], [0, r1 < r0 ? 1 : -1, 0], color);
      else if (r1 < 0.05) face(out, slotName, [p, a[j], [x, y1, z]], toward, color);
      else face(out, slotName, [p, a[j], b[j], b[k]], toward, color);
    });
  };
  belt(1.75, DECK - 0.3, 1.7, 11.8, 'white', cream);
  belt(1.78, 11.8, 1.9, 12.05, 'white', cream);
  belt(1.7, 11.8, 1.78, 11.8, 'white', cream);
  belt(1.95, 12.05, 2.12, 12.35, 'wall', redTrim);
  belt(2.12, 12.35, 2.12, 13.35, 'wall', red);
  belt(2.12, 13.35, 1.5, 13.35, 'wall', red);
  belt(1.5, 13.35, 0.04, 16.65, 'wall', redTrim);
  tube(out, 'timber', [x, 16.3, z], [x, 22.2, z], detail > 1 ? 0.06 : 0.09, [0.25, 0.08, 0.06], 5);
  if (detail < 2) return;
  // Red blocks at the eight corners, longer and shorter in turn.
  const a = loop(1.76, 0);
  a.forEach((p, k) => {
    const j = (k + 1) % n,
      q = a[j];
    for (let c = 0; c < 9; c++) {
      const w = c % 2 ? 0.2 : 0.34,
        y = 5.4 + c * 0.7;
      for (const [from, to] of [
        [0, w],
        [1 - w, 1],
      ]) {
        const at = (t, h) => [
          (p[0] + (q[0] - p[0]) * t - x) * 1.02 + x,
          h,
          (p[2] + (q[2] - p[2]) * t - z) * 1.02 + z,
        ];
        face(
          out,
          'wall',
          [at(from, y), at(to, y), at(to, y + 0.62), at(from, y + 0.62)],
          [(p[0] + q[0]) / 2 - x, 0, (p[2] + q[2]) / 2 - z],
          red,
        );
      }
    }
  });
}

/** Broad grey steps before the doors. */
function steps(out, detail) {
  const flight = (x0, x1, z, away, rise, count, run) => {
    const n = detail > 1 ? count : 1;
    for (let k = 0; k < n; k++) {
      const reach = (run * (k + 1)) / n,
        top = -0.03 - (rise * k) / n;
      box(
        out,
        'stone',
        [x0, BASE, away > 0 ? z : z - reach],
        [x1, top, away > 0 ? z + reach : z],
        step,
      );
    }
  };
  flight(-12.8, 0.3, 19.42, 1, 0.8, 4, 1.5);
  flight(-6.3, 9.8, -E - R, -1, 1.2, 6, 2.4);
}

function palace(out, detail) {
  redWalls(out, detail);
  hallRoof(out, E - 0.1, -16.1, 0.8, undefined, detail);
  hallRoof(out, -E + 0.1, -15.1, 3.55, 10.1, detail);
  whiteHall(out, detail);
  porch(out, detail);
  turret(out, detail);
  if (detail) steps(out, detail);
}

const order = { over: ['foundation', 'roof', 'wall', 'trim'] };
export const buildSkyline = layered(
  outward((out) => palace(out, 0), { maxTriangles: 1000 }),
  order,
);
export const buildDistrict = layered(
  outward((out) => palace(out, 1), { maxTriangles: 4000 }),
  order,
);
export const buildMaster = layered(
  outward((out) => palace(out, 2), { maxTriangles: 16000 }),
  order,
);
