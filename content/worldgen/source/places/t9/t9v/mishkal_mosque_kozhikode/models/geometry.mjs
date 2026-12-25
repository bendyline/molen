/**
 * Mishkal Mosque in Kuttichira, Kozhikode: a long timber mosque on a stepped plinth. A plastered ground
 * floor with blue doors in white arches and blind niches between them, an open gallery under the second
 * roof, two louvred storeys that lean outwards on white brackets, and a tiled roof with a full hip in the
 * west, a pillared gable in the east and three finials. Four tiled roofs in all.
 *
 * Frame: +X north, +Z east, Y = 0 the paving. The eaves of the lowest roof are the mapped outline
 * (OpenStreetMap way 362581916). Heights and setbacks were solved from four open photographs with that
 * outline as the scale (reference-rights/open-review.md); they agree within about 0.3 m.
 */
import {
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.86 },
  slat: { slot: 'wall', graph: 'wood_plain', roughness: 0.8 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  door: { slot: 'window', localRef: 'palette:#ffffff', name: 'Painted doors and shutters', roughness: 0.6 },
};

const GREEN = rgb('74c0a0'),
  LAVENDER = rgb('ccd0de'),
  WHITE = rgb('ece6da'),
  NICHE = rgb('d8d0c2'),
  BLUE = rgb('2f78ad'),
  BLUE_DARK = rgb('215a86'),
  PLINTH = rgb('c3b69c'),
  PLINTH_DARK = rgb('a89b84'),
  SLAT = rgb('5aa88f'),
  SLAT_BACK = rgb('23302b'),
  SLAT_FAR = rgb('4a8c78'),
  BRACKET = rgb('cfccbf'),
  TIMBER = rgb('80573a'),
  TIMBER_DARK = rgb('4d382a'),
  RAIL = rgb('b08a57'),
  TILE = rgb('a3573f'),
  TILE_LOW = rgb('ad5f43'),
  HIP = rgb('82493a'),
  FINIAL = rgb('d8c9a6'),
  GABLE = rgb('3f3029');

/** Half length (east-west) and half width (north-south) of the lowest eaves, their middle, the floor. */
const A = 14.8,
  B = 10.45,
  CX = -0.75,
  CZ = 0.4,
  FLOOR = 0.72;
/** Rings [setback from the lowest eaves, height over the floor]. */
const EAVE1 = [0, 2.2],
  TOP1 = [1.63, 3.56],
  EAVE2 = [1.04, 4.48],
  TOP2 = [4.45, 7.47],
  EAVE3 = [3.61, 8.75],
  TOP3 = [6.5, 11.34],
  EAVE4 = [5.99, 12];
const RIDGE = 15.6;
const WALL = 0.8;

/** A point east, north and above the floor from the middle of the building. */
const at = (e, n, u) => [CX + n, FLOOR + u, CZ + e];

/** The four sides at a setback, south, east, north, west; u = 0 in the middle, +u to the viewer's right. */
function side(k, s) {
  const a = A - s,
    b = B - s;
  const [origin, along, half] = [
    [[CX - b, CZ], [0, 1], a],
    [[CX, CZ + a], [1, 0], b],
    [[CX + b, CZ], [0, -1], a],
    [[CX, CZ - a], [-1, 0], b],
  ][k];
  return { F: facade(origin, along), half };
}

/** The face between two rings, seen from outside, or from inside and below with `under`. */
function band(out, slot, [s0, y0], [s1, y1], color, { under = false, sides = [0, 1, 2, 3] } = {}) {
  for (const k of sides) {
    const p = side(k, s0),
      q = side(k, s1);
    const points = [
      p.F.P(-p.half, FLOOR + y0),
      p.F.P(p.half, FLOOR + y0),
      q.F.P(q.half, FLOOR + y1),
      q.F.P(-q.half, FLOOR + y1),
    ];
    quad4(out, slot, ...(under ? points.reverse() : points), color);
  }
}

/** A tiled roof between two rings, with its edge board, the boards under it and tiles over the hips. */
function skirt(out, eave, top, wallAt, color, detail, open = false) {
  const edge = [eave[0], eave[1] - 0.15],
    rise = (top[1] - eave[1]) / (top[0] - eave[0]);
  band(out, 'roof', eave, top, color);
  band(out, 'wood', edge, eave, TIMBER);
  band(out, 'wood', edge, [wallAt, edge[1] + (wallAt - eave[0]) * rise - 0.02], TIMBER_DARK, { under: true });
  if (detail < 2) return;
  // Where the annex carries a roof on to the north there is no hip in the northeast.
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], ...(open ? [] : [[1, 1]])])
    beam(out, 'roof', at(x * (A - eave[0]), z * (B - eave[0]), eave[1] + 0.05), at(x * (A - top[0]), z * (B - top[0]), top[1] + 0.05), 0.26, 0.16, HIP);
}

const ARC = (half, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI - (Math.PI * i) / n;
    return [Math.cos(a) * half, Math.sin(a) * half];
  });

/** A wall from u0 to u1 that is left open for round-headed doors; leaves and jambs stand back in it. */
function doorWall(out, F, u0, u1, y0, y1, doors, color, detail) {
  const flat = (a, b, y, Y) => b - a > 0.01 && quad4(out, 'wall', F.P(a, y), F.P(b, y), F.P(b, Y), F.P(a, Y), color);
  const n = detail === 3 ? 12 : 6,
    deep = -0.32;
  let from = u0;
  for (const { u, half, sill, spring, leaf = BLUE } of doors) {
    flat(from, u - half, y0, y1);
    from = u + half;
    flat(u - half, u + half, y0, sill);
    const arc = ARC(half, n).map(([a, b]) => [u + a, spring + b]),
      mid = n / 2;
    for (let i = 0; i < n; i++) {
      const corner = F.P(i < mid ? u - half : u + half, y1);
      tri(out, 'wall', corner, F.P(...arc[i]), F.P(...arc[i + 1]), color);
    }
    tri(out, 'wall', F.P(u - half, y1), F.P(...arc[mid]), F.P(u + half, y1), color);
    const path = [[u - half, sill], ...arc, [u + half, sill]];
    for (let i = 0; i + 1 < path.length; i++)
      quad4(out, 'trim', F.P(...path[i], 0), F.P(...path[i], deep), F.P(...path[i + 1], deep), F.P(...path[i + 1], 0), NICHE);
    quad4(out, 'trim', F.P(u - half, sill, 0), F.P(u + half, sill, 0), F.P(u + half, sill, deep), F.P(u - half, sill, deep), NICHE);
    fan(out, 'door', [F.P(u - half, sill, deep), F.P(u + half, sill, deep), ...[...arc].reverse().map((p) => F.P(...p, deep))], leaf);
    if (detail === 3) {
      fbox(out, 'door', F, u - 0.035, u + 0.035, sill, spring + half * 0.9, deep, deep + 0.05, BLUE_DARK);
      fbox(out, 'door', F, u - half, u + half, spring - 0.04, spring + 0.05, deep, deep + 0.06, BLUE_DARK);
    }
  }
  flat(from, u1, y0, y1);
}

/** A white arch standing out from the wall, with the mouldings at its springing. */
function surround(out, F, { u, half, sill, spring }, wide, detail) {
  const n = detail === 3 ? 12 : 6,
    d = 0.09;
  const line = (r) => [[u - r, sill], ...ARC(r, n).map(([a, b]) => [u + a, spring + b]), [u + r, sill]];
  const inner = line(half),
    outer = line(half + wide);
  for (let i = 0; i + 1 < inner.length; i++) {
    quad4(out, 'trim', F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), WHITE);
    quad4(out, 'trim', F.P(...outer[i], 0), F.P(...outer[i], d), F.P(...outer[i + 1], d), F.P(...outer[i + 1], 0), WHITE);
    quad4(out, 'trim', F.P(...inner[i], d), F.P(...inner[i], 0), F.P(...inner[i + 1], 0), F.P(...inner[i + 1], d), WHITE);
  }
  if (detail === 3)
    for (const e of [-1, 1])
      for (const y of [spring - 0.2, spring - 0.05]) {
        const m = u + e * (half + wide / 2);
        fbox(out, 'trim', F, m - wide * 0.72, m + wide * 0.72, y, y + 0.1, 0, d + 0.06, WHITE, { bottom: true });
      }
}

/** Doors and niches of one side on a wall of its color. */
function openings(out, k, detail, { doors, niches, color, from, to, extra }) {
  const { F, half } = side(k, WALL),
    y0 = FLOOR - 0.05,
    y1 = FLOOR + 2.86,
    a = from ?? -half,
    b = to ?? half;
  const door = (u) => ({ u, half: 0.45, sill: FLOOR + 0.12, spring: FLOOR + 1.5 });
  const niche = (u) => ({ u, half: 0.39, sill: FLOOR + 0.24, spring: FLOOR + 0.98 });
  if (detail < 2) {
    quad4(out, 'wall', F.P(a, y0), F.P(b, y0), F.P(b, y1), F.P(a, y1), color);
    // The arch heads are drawn as three-sided tops from here on.
    const plate = (slot, { u, half: h, sill, spring }, grow, d, tint) =>
      fan(out, slot, [F.P(u - h - grow, sill, d), F.P(u + h + grow, sill, d), F.P(u + h + grow, spring, d), F.P(u + h * 0.45, spring + h + grow, d), F.P(u - h * 0.45, spring + h + grow, d), F.P(u - h - grow, spring, d)], tint);
    for (const u of doors) {
      plate('trim', door(u), 0.18, 0.05, WHITE);
      if (detail) plate('door', door(u), 0, 0.09, BLUE);
      else fan(out, 'door', [F.P(u - 0.4, FLOOR + 0.12, 0.1), F.P(u + 0.4, FLOOR + 0.12, 0.1), F.P(u + 0.4, FLOOR + 1.85, 0.1), F.P(u - 0.4, FLOOR + 1.85, 0.1)], BLUE);
    }
    if (detail) for (const u of niches) plate('trim', niche(u), 0.14, 0.05, WHITE);
  } else {
    doorWall(out, F, a, b, y0, y1, doors.map(door), color, detail);
    for (const u of doors) surround(out, F, door(u), 0.18, detail);
    for (const u of niches) {
      const n = niche(u),
        arc = ARC(n.half, detail === 3 ? 12 : 6).map(([p, q]) => F.P(u + p, n.spring + q, 0.035));
      fan(out, 'trim', [F.P(u - n.half, n.sill, 0.035), F.P(u + n.half, n.sill, 0.035), ...arc.reverse()], NICHE);
      surround(out, F, n, 0.16, detail);
    }
  }
  if (extra) extra(F);
}

const range = (from, step, count) => Array.from({ length: count }, (_, i) => from + step * i);

function groundFloor(out, detail) {
  // The plinth: three steps round the hall, the lowest carried down into the ground.
  for (const [i, [s, y]] of [[WALL - 1.5, 0.24], [WALL - 1.1, 0.48], [WALL - 0.7, FLOOR]].entries()) {
    const low = i === 0 ? -2.75 : y - 0.24;
    for (let k = 0; k < 4; k++) {
      const { F, half } = side(k, s);
      quad4(out, 'base', F.P(-half, low), F.P(half, low), F.P(half, y), F.P(-half, y), i % 2 ? PLINTH_DARK : PLINTH);
      const q = side(k, i === 2 ? WALL + 0.02 : s + 0.4);
      quad4(out, 'base', F.P(-half, y), F.P(half, y), q.F.P(q.half, y), q.F.P(-q.half, y), PLINTH);
    }
  }
  const south = range(-12.82, 2.8, 9);
  openings(out, 0, detail, {
    doors: south,
    niches: south.map((u) => u + 1.4),
    color: GREEN,
    extra: (F) => {
      fbox(out, 'door', F, 11.95, 12.85, FLOOR + 0.35, FLOOR + 2.0, 0, 0.06, BLUE);
    },
  });
  // Seen from the north, east lies to the left: the annex covers that end.
  const north = range(-2.4, 2.9, 6);
  openings(out, 2, detail, { doors: north, niches: north.map((u) => u - 1.45), color: GREEN });
  openings(out, 3, detail, { doors: [-8.3, -5.4, -2.6, 2.6, 5.4, 8.5], niches: [-6.85, -4, 4, 6.95], color: GREEN });
  // The east end is the porch: a pale wall with a lattice, and a small flat-roofed room before it.
  openings(out, 1, detail, {
    doors: [],
    niches: [],
    color: LAVENDER,
    extra: (F) => {
      lattice(out, F, -9.15, -6.6, FLOOR + 0.9, FLOOR + 2.3, detail);
      for (const u of [0.4, 4]) lattice(out, F, u, u + 2.7, FLOOR + 0.9, FLOOR + 2.3, detail);
      fbox(out, 'wall', F, -5.5, -0.8, -2.75, FLOOR + 2.3, 0, 1.15, LAVENDER);
      fbox(out, 'base', F, -6.2, -0.4, FLOOR + 2.3, FLOOR + 2.5, 0, 1.6, PLINTH_DARK, { bottom: true });
      fbox(out, 'door', F, -3.6, -2.1, FLOOR + 1.62, FLOOR + 1.95, 1.15, 1.2, BLUE);
    },
  });
}

/** A lattice of cement hexagons, drawn as crossing bars before a dark opening. */
function lattice(out, F, u0, u1, y0, y1, detail) {
  quad4(out, 'door', F.P(u0, y0, 0.035), F.P(u1, y0, 0.035), F.P(u1, y1, 0.035), F.P(u0, y1, 0.035), GABLE);
  if (detail < 2) return;
  const n = Math.round((u1 - u0) / (detail === 3 ? 0.42 : 0.85)),
    w = (u1 - u0) / n,
    h = y1 - y0,
    m = Math.max(1, Math.round(h / w));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const [a, b] = [y0 + (h * j) / m, y0 + (h * (j + 1)) / m],
        up = (i + j) % 2 === 0;
      const p = [u0 + w * i, up ? a : b],
        q = [u0 + w * (i + 1), up ? b : a];
      const t = 0.05;
      quad4(out, 'trim', F.P(p[0], p[1] - t, 0.075), F.P(q[0], q[1] - t, 0.075), F.P(q[0], q[1] + t, 0.075), F.P(p[0], p[1] + t, 0.075), SLAT_FAR);
    }
}

function gallery(out, detail) {
  const back = 2.9,
    line = 1.86,
    top = EAVE2[1] + (back - EAVE2[0]) * 0.876 - 0.2;
  band(out, 'wood', TOP1, [back, TOP1[1] - 0.12], TIMBER_DARK);
  band(out, 'wall', [back, TOP1[1] - 0.12], [back, top], rgb('5d9a82'), { sides: [0, 2, 3] });
  band(out, 'wall', [back, TOP1[1] - 0.12], [back, top], LAVENDER, { sides: [1] });
  const y = FLOOR + TOP1[1];
  for (let k = 0; k < 4; k++) {
    const { F } = side(k, back);
    const n = k % 2 ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * 2.82;
      fbox(out, 'door', F, u - 0.47, u + 0.47, y - 0.1, y + 1.55, 0, 0.05, BLUE_DARK);
    }
    const L = side(k, line),
      posts = k % 2 ? 6 : 10,
      color = k === 2 ? SLAT : RAIL;
    if (detail === 0) continue;
    for (let i = 0; i <= posts; i++) {
      const u = -L.half + 0.07 + ((L.half * 2 - 0.14) * i) / posts;
      if (i === posts) continue; // the next side draws the corner
      fbox(out, 'wood', L.F, u - 0.07, u + 0.07, y + 0.05, y + 1.5, -0.07, 0.07, k === 2 ? BRACKET : TIMBER);
    }
    fbox(out, 'wood', L.F, -L.half, L.half, y + 0.26, y + 0.34, -0.05, 0.05, color, { bottom: true });
    if (detail < 3) quad4(out, 'wood', L.F.P(-L.half, y - 0.1), L.F.P(L.half, y - 0.1), L.F.P(L.half, y + 0.26), L.F.P(-L.half, y + 0.26), color);
    else
      for (let i = 0, m = Math.round((L.half * 2) / 0.27); i < m; i++) {
        const u = -L.half + ((i + 0.5) * L.half * 2) / m;
        quad4(out, 'wood', L.F.P(u - 0.045, y - 0.1, 0.03), L.F.P(u + 0.045, y - 0.1, 0.03), L.F.P(u + 0.045, y + 0.27, 0.03), L.F.P(u - 0.045, y + 0.27, 0.03), color);
      }
  }
}

/** A louvred storey leaning outwards: green boards with dark gaps behind white brackets. */
function louvres(out, foot, head, boards, detail) {
  const low = [foot[0] + 0.02, foot[1] - 0.1],
    high = [head[0] + 0.12, head[1] - 0.1];
  if (detail < 2) {
    band(out, 'slat', low, high, detail ? SLAT : SLAT_FAR);
    if (!detail) return;
  } else {
    band(out, 'slat', low, high, SLAT_BACK);
    for (let i = 0; i < boards; i++) {
      const mix = (t, d) => [low[0] + (high[0] - low[0]) * t - d, low[1] + (high[1] - low[1]) * t];
      const a = (i + 0.12) / boards,
        b = (i + 0.76) / boards;
      band(out, 'slat', mix(a, 0.09), mix(b, 0.06), SLAT);
      if (detail === 3) band(out, 'slat', mix(a, 0.09), mix(a, 0), SLAT_FAR, { under: true });
    }
  }
  const pitch = [0, 2.6, 1.3, 0.66][detail];
  for (let k = 0; k < 4; k++) {
    const p = side(k, foot[0]),
      q = side(k, head[0]);
    const n = Math.round((p.half * 2) / pitch);
    for (let i = 0; i <= n; i++) {
      if (i === n) continue; // the next side draws the corner
      const t = (2 * i) / n - 1;
      const a = p.F.P(t * p.half, FLOOR + foot[1] - 0.05, 0.14),
        c = q.F.P(t * q.half, FLOOR + head[1] - 0.12, -0.02);
      const thick = detail === 1 ? 0.16 : 0.1;
      if (detail < 3) {
        beam(out, 'trim', a, c, thick, thick, BRACKET);
        continue;
      }
      // The bracket stands nearly upright first and then flares out under the eaves.
      const m = a.map((v, j) => (j === 1 ? v + (c[1] - v) * 0.6 : v + (c[j] - v) * 0.36));
      beam(out, 'trim', a, m, thick, thick, BRACKET);
      beam(out, 'trim', m, c, thick, thick, BRACKET);
    }
  }
}

function crown(out, detail) {
  const [s, y] = EAVE4,
    a = A - s,
    b = B - s,
    slope = (RIDGE - y) / b;
  const west = -5.2,
    east = 8.45,
    wallAt = 7.35;
  const up = (n) => y + (b - Math.abs(n)) * slope;
  const cut = b - 1; // the gable's eaves, one metre up the slope
  band(out, 'wood', [s, y - 0.15], [s, y], TIMBER);
  band(out, 'wood', [s, y - 0.15], [TOP3[0] + 0.05, y + 0.25], TIMBER_DARK, { under: true });
  const westAt = (n) => -a + ((b - Math.abs(n)) / b) * (west + a);
  for (const e of [-1, 1]) {
    const face = (points, color, slot = 'roof') => fan(out, slot, e < 0 ? points : [...points].reverse(), color);
    // Lower strip to the hip, and the slope over it that runs on to the overhanging gable.
    face([at(-a, e * b, y), at(a, e * b, y), at(a - 1, e * cut, up(cut)), at(westAt(cut), e * cut, up(cut))], TILE);
    face([at(westAt(cut), e * cut, up(cut)), at(east, e * cut, up(cut)), at(east, 0, RIDGE), at(west, 0, RIDGE)], TILE);
    // The underside of the overhang and its white edge board.
    face([at(east, e * cut, up(cut) - 0.14), at(wallAt - 0.1, e * cut, up(cut) - 0.14), at(wallAt - 0.1, 0, RIDGE - 0.14), at(east, 0, RIDGE - 0.14)], TIMBER_DARK, 'wood');
    face([at(wallAt - 0.1, e * cut, up(cut) - 0.14), at(east, e * cut, up(cut) - 0.14), at(east, e * cut, up(cut)), at(wallAt - 0.1, e * cut, up(cut))], TIMBER, 'wood');
    if (detail) beam(out, 'trim', at(east + 0.02, e * (cut + 0.05), up(cut) - 0.08), at(east + 0.02, 0, RIDGE - 0.04), 0.1, 0.3, WHITE);
    if (detail > 1) {
      beam(out, 'roof', at(-a, e * b, y + 0.05), at(west, 0, RIDGE + 0.05), 0.24, 0.16, HIP);
      beam(out, 'roof', at(a, e * b, y + 0.05), at(a - 0.95, e * (b - 0.95), up(b - 0.95) + 0.05), 0.24, 0.16, HIP);
    }
  }
  tri(out, 'roof', at(-a, b, y), at(-a, -b, y), at(west, 0, RIDGE), TILE);
  // East hip under the gable, and the gable wall standing back from its edge.
  const inset = a - wallAt;
  quad4(out, 'roof', at(a, -b, y), at(a, b, y), at(wallAt, b - inset, y + inset * slope), at(wallAt, inset - b, y + inset * slope), TILE);
  tri(out, 'wood', at(wallAt, -cut, up(cut)), at(wallAt, cut, up(cut)), at(wallAt, 0, RIDGE), GABLE);
  if (detail < 1) return;
  beam(out, 'roof', at(west, 0, RIDGE + 0.05), at(east, 0, RIDGE + 0.05), 0.24, 0.18, HIP);
  // The little roof across the gable on four green pillars, wide enough to stay under the slopes.
  const shelf = y + 1.9,
    half = b - (shelf - y) / slope - 0.3,
    back = half - 0.36 / slope;
  const F = facade([CX, CZ + wallAt], [1, 0]);
  const Y = FLOOR + shelf;
  quad4(out, 'roof', F.P(-half, Y, 0.85), F.P(half, Y, 0.85), F.P(back, Y + 0.34, 0), F.P(-back, Y + 0.34, 0), TILE_LOW);
  quad4(out, 'wood', F.P(half, Y, 0.85), F.P(-half, Y, 0.85), F.P(-half, Y, 0), F.P(half, Y, 0), TIMBER_DARK);
  tri(out, 'wood', F.P(half, Y, 0.85), F.P(half, Y, 0), F.P(back, Y + 0.34, 0), TIMBER);
  tri(out, 'wood', F.P(-half, Y, 0), F.P(-half, Y, 0.85), F.P(-back, Y + 0.34, 0), TIMBER);
  if (detail > 1) {
    for (const n of [-half + 0.2, -0.58, 0.58, half - 0.2]) fbox(out, 'slat', F, n - 0.1, n + 0.1, FLOOR + y + 0.62, Y, 0.55, 0.75, SLAT);
    fbox(out, 'slat', F, -0.95, 0.95, Y + 0.5, Y + 0.62, 0, 0.22, SLAT, { bottom: true });
    for (const n of [-0.85, 0.85]) fbox(out, 'slat', F, n - 0.07, n + 0.07, Y + 0.1, Y + 0.52, 0.04, 0.2, SLAT);
  }
  for (const e of [-4.7, 1.4, 7.7]) {
    const p = at(e, 0, RIDGE);
    const layers =
      detail === 3
        ? [[0, 0.17], [0.16, 0.2], [0.26, 0.1], [0.36, 0.16], [0.46, 0.08], [0.56, 0.12], [0.66, 0.05], [0.95, 0]]
        : [[0, 0.18], [0.3, 0.15], [0.95, 0]];
    lathe(out, 'trim', [p[0], p[2]], layers.map(([h, r]) => [p[1] + h, r, r]), detail === 3 ? 8 : 4, FINIAL, { capTop: false });
  }
}

/**
 * The annex on the north side near the east end. Its east slopes carry on those of the hall, so the two
 * lower roofs simply run on; its west slope meets the hall's second roof in a valley.
 */
function annex(out, detail) {
  const [n0, n1] = [13.1, 13.65],
    west = 4.7,
    east = A - EAVE2[0],
    mid = (west + east) / 2,
    pitch = (TOP2[1] - EAVE2[1]) / (TOP2[0] - EAVE2[0]),
    eave = EAVE2[1],
    b2 = B - EAVE2[0],
    bt = B - TOP2[0],
    run = b2 - bt;
  const over = (e) => eave + (e < mid ? e - west : east - e) * pitch;
  const ridge = over(mid);
  const [wallW, wallE, upE] = [west + 0.6, A - WALL, 12.9];
  const F = {
    west: facade([CX, CZ + wallW], [-1, 0]),
    east: facade([CX, CZ + wallE], [1, 0]),
    up: facade([CX, CZ + upE], [1, 0]),
    north: facade([CX + n0, CZ], [0, -1]),
    south: facade([CX + 8.6, CZ], [0, 1]),
  };
  const low = -2.75;
  const wall = (f, a, b, y, Y, color) => quad4(out, 'wall', f.P(a, y), f.P(b, y), f.P(b, Y), f.P(a, Y), color);
  wall(F.west, -n0, -8.8, low, FLOOR + over(wallW) - 0.05, GREEN);
  wall(F.east, 9.6, n0, low, FLOOR + 2.86, LAVENDER);
  wall(F.up, 8.6, n0, FLOOR + 3.4, FLOOR + over(upE) - 0.05, LAVENDER);
  wall(F.south, 11.8, upE, FLOOR + 3.4, FLOOR + over(upE) - 0.05, LAVENDER);
  // The hall's gallery ends in a dark wall under the annex roof.
  quad4(out, 'wood', at(wallW + 0.1, 7.5, 3.4), at(wallW + 0.1, n0 - 0.1, 3.4), at(wallW + 0.1, n0 - 0.1, over(wallW) - 0.1), at(wallW + 0.1, 7.5, over(wallW) - 0.1), TIMBER_DARK);
  const g = (e, y) => F.north.P(-e, FLOOR + y);
  fan(out, 'wall', [F.north.P(-upE, low), F.north.P(-wallW, low), g(wallW, over(wallW) - 0.1), g(mid, ridge - 0.1), g(upE, over(upE) - 0.1)], LAVENDER);
  fan(out, 'wall', [F.north.P(-wallE, low), F.north.P(-upE, low), g(upE, 3.75), g(wallE, 2.83)], LAVENDER);

  /** A slope with its boards: `line` runs along the eaves from the north, then up and back at the ridge. */
  const slope = (line, dir, color) => {
    const face = dir < 0 ? line : [...line].reverse();
    fan(out, 'roof', face, color);
    fan(out, 'wood', [...face].reverse().map(([x, y, z]) => [x, y - 0.15, z]), TIMBER_DARK);
    const board = (a, b, flip) => {
      const q = [a, b, [b[0], b[1] - 0.15, b[2]], [a[0], a[1] - 0.15, a[2]]];
      quad4(out, 'wood', ...(flip ? q.reverse() : q), TIMBER);
    };
    board(line[0], line[1], dir < 0);
    board(line.at(-1), line[0], dir < 0);
  };
  slope([at(west, n1, eave), at(west, b2, eave), at(west + run, bt, TOP2[1]), at(mid, bt, ridge), at(mid, n1, ridge)], -1, TILE);
  slope([at(east, n1, eave), at(east, b2, eave), at(east - run, bt, TOP2[1]), at(mid, bt, ridge), at(mid, n1, ridge)], 1, TILE);
  slope([at(A, n1, EAVE1[1]), at(A, B, EAVE1[1]), at(A - TOP1[0], B - TOP1[0], TOP1[1]), at(A - TOP1[0], n1, TOP1[1])], 1, TILE_LOW);
  if (detail) beam(out, 'roof', at(mid, bt + 0.3, ridge + 0.05), at(mid, n1, ridge + 0.05), 0.24, 0.16, HIP);
  // Lattices on the upper floor, shutters below.
  for (const u of [-11, -7.3]) lattice(out, F.north, u - 1.2, u + 1.2, FLOOR + 3.7, FLOOR + 5, detail);
  lattice(out, F.up, 9.6, 12.2, FLOOR + 3.72, FLOOR + 4.7, detail);
  lattice(out, F.east, 10.2, 12.6, FLOOR + 0.9, FLOOR + 2.2, detail);
  if (detail) {
    fbox(out, 'door', F.west, -11.6, -10.3, FLOOR + 0.1, FLOOR + 2, 0, 0.06, BLUE);
    for (const u of [-11, -7.3]) fbox(out, 'door', F.north, u - 0.5, u + 0.5, FLOOR + 0.7, FLOOR + 1.9, 0, 0.06, BLUE);
  }
}

function build(out, detail) {
  groundFloor(out, detail);
  skirt(out, EAVE1, TOP1, WALL, TILE_LOW, detail, true);
  if (detail > 1)
    for (let k = 0; k < 4; k++) {
      // The white gutter that runs round the lowest eaves.
      const { F, half } = side(k, EAVE1[0]);
      if (k !== 2) fbox(out, 'trim', F, -half - 0.12, half + 0.12, FLOOR + 2.04, FLOOR + 2.17, 0.02, 0.15, WHITE, { bottom: true });
      else fbox(out, 'trim', F, -4.4, half + 0.12, FLOOR + 2.04, FLOOR + 2.17, 0.02, 0.15, WHITE, { bottom: true });
    }
  gallery(out, detail);
  skirt(out, EAVE2, TOP2, 2.9, TILE, detail, true);
  louvres(out, TOP2, EAVE3, 8, detail);
  skirt(out, EAVE3, TOP3, TOP2[0], TILE, detail);
  louvres(out, TOP3, EAVE4, 4, detail);
  crown(out, detail);
  annex(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
