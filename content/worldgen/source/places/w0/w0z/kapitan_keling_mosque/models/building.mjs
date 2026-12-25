/**
 * Kapitan Keling Mosque, George Town, Penang: the mosque founded in 1801 by the Indian Muslim leader Cauder Mohudeen, in
 * the form its enlargements up to 1930 gave it, with the detached minaret on the corner of Buckingham Street.
 *
 * Frame (footprint.json): origin in the front wing under the main ridge, +Z out of the entrance porch towards Jalan
 * Masjid Kapitan Keling, +X to the north-north-east. The plan follows the roof planes of the map; the heights and the
 * places of walls, domes and openings come from camera positions solved on six photographs against that plan.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, UP, arch, balustrade, bars, block, face, faces, flat, gabled, halfTurn, hipped, lid, looking, mix, mould, ngon, offset, outOf, pane, pick, range, rect, rod, shift, strip, stud, surround, turn, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'stucco', roughness: 0.8 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.8 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.55 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
  iron: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.32, metallic: 0.7 },
};
const WALL = rgb('f1efe9'),
  PALE = rgb('f7f5f0'),
  SHADE = rgb('d8d6cf'),
  NICHE = rgb('bab8b1'),
  RELIEF = rgb('c9c7bd'),
  AWNING = rgb('dddbd3'),
  DECK = rgb('b9b6ac'),
  TILE = rgb('b46a50'),
  TILE2 = rgb('a86148'),
  RIDGE = rgb('96563f'),
  WOOD = rgb('7b4a33'),
  DOME = rgb('54524d'),
  RIB = rgb('45433f'),
  BRONZE = rgb('625140'),
  OLIVE = rgb('6c5c37'),
  BLACK = rgb('35312f'),
  GOLD = rgb('c59a3a'),
  OCHRE = rgb('c8a561'),
  DIM = rgb('8b8a85'),
  DARK = rgb('2d2f31'),
  ROOM = rgb('5d5c58'),
  IRON = rgb('26282a');

const DZ = -10.35, // middle of the great dome
  CX = 16.25, // side walls of the front verandah
  CZ = 14.05, // its front wall
  PLINTH = 0.3,
  GR = 5.5; // the great dome's widest radius: nearly as wide as its drum

// ------------------------------------------------------------------------------------------------ domes and finials

/** Gold bulbs on a stem and, on the larger domes, a crescent facing the street. */
function finial(out, [x, z], y, tip, d, { moon = true, color = GOLD, slot = 'gold', r = 0.1 } = {}) {
  const h = tip - y;
  if (d < 2) return d ? turn(out, slot, [x, z], [[y - 0.05, r * 1.5], [y + h * 0.3, r], [tip, 0]], 3, color, { capTop: false }) : null;
  const n = d === 3 ? 8 : 4,
    top = moon ? y + h * 0.66 : tip;
  const line = d === 3 ? [[0, 1.2], [0.14, 2.1], [0.26, 0.7], [0.36, 1.6], [0.48, 0.55], [0.58, 1.1], [0.7, 0.45], [1, 0.12]] : [[0, 1.2], [0.14, 2], [0.4, 0.8], [1, 0.12]];
  turn(out, slot, [x, z], line.map(([t, k]) => [y - 0.04 + (top - y) * t, r * k]), n, color, { capTop: false });
  if (!moon) return;
  const k = d === 3 ? 12 : 6,
    R = h * 0.16,
    c = top + R * 0.95,
    F = facade([x, z], [1, 0]);
  const at = (q, o, i) => { const a = Math.PI * 0.72 + (i / k) * Math.PI * 1.56; return [q * Math.cos(a), c + o + q * Math.sin(a)]; };
  const A = range(k + 1).map((i) => at(R, 0, i)),
    I = range(k + 1).map((i) => (i === 0 || i === k ? A[i] : at(R * 0.74, R * 0.2, i)));
  for (const i of range(k)) for (const s of SIDES) face(out, slot, [A[i], A[i + 1], ...(i + 1 === k ? [] : [I[i + 1]]), ...(i ? [I[i]] : [])].map(([u, v]) => F.P(u, v, s * 0.03)), outOf(F, s), color);
}

/** An onion dome: foot at y, widest radius R a third of the way up, tip at `top`, given as [share of height, share of R]. */
const ONION = [[0, 0.955], [0.08, 0.985], [0.2, 1], [0.3, 0.99], [0.39, 0.96], [0.5, 0.885], [0.6, 0.76], [0.68, 0.615], [0.75, 0.475], [0.82, 0.34], [0.88, 0.235], [0.94, 0.15], [1, 0.06]];
// The great dome and the two beside it, measured on two photographs each: full low down, drawn in under a ribbed cap.
const GREAT = [[0, 0.95], [0.1, 0.985], [0.2, 1], [0.3, 0.98], [0.37, 0.94], [0.435, 0.89], [0.5, 0.82], [0.56, 0.745], [0.61, 0.655], [0.66, 0.55], [0.72, 0.42], [0.78, 0.315], [0.85, 0.21], [0.92, 0.135], [1, 0.075]];
const BULB = [[0, 0.95], [0.12, 0.985], [0.26, 1], [0.33, 0.985], [0.39, 0.945], [0.45, 0.878], [0.5, 0.82], [0.55, 0.75], [0.6, 0.65], [0.65, 0.53], [0.7, 0.385], [0.76, 0.28], [0.83, 0.2], [0.91, 0.135], [1, 0.07]];
function dome(out, at, y, top, R, d, color, { sides = pick(d, 8, 12, 20, 40), slot = 'copper', skip = pick(d, 4, 3, 2, 1), shape = ONION } = {}) {
  const line = shape.filter((_, i) => i % skip === 0 || i === shape.length - 1);
  // The tip stays open under its finial; from afar it closes to a point.
  turn(out, slot, at, line.map(([t, k]) => [y + (top - y) * t, d || t < 1 ? R * k : 0]), sides, color, { capTop: false, rotation: Math.PI / sides });
}
/** A ring of rounded merlons standing on an octagon. */
function merlons(out, ring, y, high, step, d, color = PALE) {
  const h = high * (d < 2 ? 0.7 : 0.42);
  mould(out, 'trim', ring, d < 2 ? [[0, y], [0, y + h], [-0.12, y]] : [[0, y], [0, y + h], [-0.06, y + h], [-0.06, y]], color);
  if (d < 2) return;
  for (const F of faces(ring)) {
    const n = Math.max(2, Math.round(F.length / step)),
      w = F.length / n;
    for (const i of range(n)) {
      const u = (i + 0.5) * w,
        h = w * 0.42,
        p = d === 3 ? [[-h, 0.4], [h, 0.4], [h, 0.7], [h * 0.6, 0.94], [0, 1], [-h * 0.6, 0.94], [-h, 0.7]] : [[-h, 0.4], [h, 0.4], [0, 1]];
      const at = ([a, b], q) => F.P(u + a, y + high * b, q);
      for (const s of SIDES) face(out, 'trim', p.map((v) => at(v, s * 0.05)), outOf(F, s), color);
      for (let k = 1; k < p.length; k++) {
        const [a, b] = [p[k], p[(k + 1) % p.length]];
        quad4(out, 'trim', at(a, 0.05), at(a, -0.05), at(b, -0.05), at(b, 0.05), color);
      }
    }
  }
}

// ------------------------------------------------------------------------------------------------ openings and trim

/** An opening cut through to a darker room, with its reveal; painted on in the middle levels. */
function opening(out, F, w, d, { deep = 0.45, back = true, tone = DARK, wide = 0.12, steps = 4, proud = 0.05 } = {}) {
  if (!d) return;
  const plain = { ...w, kind: w.kind === 'cusped' || w.kind === 'foil' ? 'pointed' : w.kind };
  if (d < 3) {
    pane(out, 'dark', F, arch(plain, d), 0.05, tone);
    return;
  }
  const l = arch(w, steps);
  strip(out, 'wall', F, l, l, 0, -deep, SHADE);
  if (back) pane(out, 'dark', F, l, -deep, tone, w.kind);
  if (wide) surround(out, 'trim', F, { ...w, half: w.half, kind: plain.kind }, wide, proud, PALE, steps);
}
/** Blind niches in a parapet, as a row of small shaded arches. */
function niches(out, F, a, b, y, Y, n, d, { color = WALL, tone = NICHE, kind = 'foil', wide = 0.62, top = Y + 0.2, foot = y - 0.12 } = {}) {
  const w = (b - a) / n,
    list = range(n).map((i) => ({ u: a + (i + 0.5) * w, half: (w * wide) / 2, low: y, spring: y + (Y - y) * 0.6, rise: (Y - y) * 0.4, kind }));
  if (d < 3) {
    flat(out, 'wall', F, a, b, foot, top, 0, color);
    if (d === 2) for (const h of list) pane(out, 'dark', F, arch({ ...h, kind: 'pointed' }, 1), 0.03, tone);
    return;
  }
  wall(out, 'wall', F, a, b, foot, top, list, color, { steps: 2 });
  for (const h of list) {
    const l = arch(h, 2);
    strip(out, 'wall', F, l, l, 0, -0.09, SHADE);
    pane(out, 'wall', F, l, -0.09, tone, kind);
  }
}
/** A panel of raised flowers: pale ground, gold stars along it. */
function flowers(out, F, a, b, y, Y, d, { step = 0.62, d0 = 0.02 } = {}) {
  if (d < 1) return;
  flat(out, 'trim', F, a, b, y, Y, d0, RELIEF);
  if (d < 2) return;
  const long = b - a > Y - y,
    L = long ? b - a : Y - y,
    n = Math.max(1, Math.round(L / step)),
    r = Math.min(0.12, (long ? Y - y : b - a) * 0.3);
  for (const i of range(n)) {
    const t = (i + 0.5) / n,
      u = long ? a + (b - a) * t : (a + b) / 2,
      v = long ? (y + Y) / 2 : y + (Y - y) * t;
    if (d === 2) { flat(out, 'gold', F, u - r * 0.6, u + r * 0.6, v - r * 0.6, v + r * 0.6, d0 + 0.02, OCHRE); continue; }
    for (const k of [0, 1]) face(out, 'gold', range(3).map((j) => { const q = (k * Math.PI) / 3 + (j * 2 * Math.PI) / 3 + Math.PI / 6; return F.P(u + r * Math.cos(q), v + r * Math.sin(q), d0 + 0.03 + k * 0.012); }), outOf(F), OCHRE);
  }
}
/** Iron railings with gilt points across the foot of an opening. */
function railing(out, F, a, b, y, Y, d) {
  if (d < 3) return;
  const n = Math.round((b - a) / 0.17);
  for (const v of [y + 0.12, Y - 0.22]) stud(out, 'iron', F, a, b, v, v + 0.035, -0.02, 0.02, IRON, { bottom: true });
  for (const i of range(n)) { const u = a + ((i + 0.5) * (b - a)) / n; for (const s of SIDES) face(out, 'iron', [F.P(u - 0.02, y, s * 0.01), F.P(u + 0.02, y, s * 0.01), F.P(u + 0.02, Y - 0.08, s * 0.01), F.P(u - 0.02, Y - 0.08, s * 0.01)], outOf(F, s), IRON); if (i % 2) tri(out, 'gold', F.P(u - 0.035, Y - 0.1, 0.012), F.P(u + 0.035, Y - 0.1, 0.012), F.P(u, Y + 0.05, 0.012), GOLD); }
}

/** The sloping hood of a verandah round an open run of walls (a path of plan points, outside on the left). */
function hood(out, path, y, deep, drop, d, { brackets = [] } = {}) {
  if (!d) return;
  const lip = offset(path, deep, false),
    P = ([x, z], v) => [x, v, z];
  for (const i of range(path.length - 1)) {
    const [a, b, A, B] = [path[i], path[i + 1], lip[i], lip[i + 1]],
      F = wallFace(a, b);
    face(out, 'deck', [P(a, y), P(b, y), P(B, y - drop), P(A, y - drop)], [F.normal[0] * 0.3, 1, F.normal[1] * 0.3], AWNING);
    if (d < 2) continue;
    face(out, 'deck', [P(a, y - 0.1), P(b, y - 0.1), P(B, y - drop - 0.08), P(A, y - drop - 0.08)], DOWN, SHADE);
    face(out, 'deck', [P(A, y - drop - 0.08), P(B, y - drop - 0.08), P(B, y - drop), P(A, y - drop)], outOf(F), SHADE);
    for (const [p, q, k] of [[a, A, -1], [b, B, 1]]) if ((k < 0 && i === 0) || (k > 0 && i === path.length - 2)) face(out, 'deck', [P(p, y - 0.1), P(q, y - drop - 0.08), P(q, y - drop), P(p, y)], [F.along[0] * k, 0, F.along[1] * k], SHADE);
    if (d < 3) continue;
    for (const u of brackets[i] ?? []) for (const o of [-0.17, 0.17]) {
      const w = 0.07,
        p = (q, v, e) => F.P(u + o + q * w, v, e),
        prof = [[y - 0.95, 0.02], [y - 0.75, 0.34], [y - drop - 0.12, deep * 0.72], [y - 0.14, 0.02]];
      for (const s of SIDES) for (const t of [[3, 0, 1], [3, 1, 2]]) face(out, 'trim', t.map((j) => p(s, ...prof[j])), [F.along[0] * s, 0, F.along[1] * s], WALL);
      for (const j of [0, 1]) face(out, 'trim', [p(-1, ...prof[j]), p(1, ...prof[j]), p(1, ...prof[j + 1]), p(-1, ...prof[j + 1])], [F.normal[0], -1, F.normal[1]], WALL);
    }
  }
}

// ------------------------------------------------------------------------------------------------ verandahs

/** A verandah wall of cusped arches on square piers with a carved band at the springing, seen from outside. */
function arcade(out, F, a, b, places, d, { half = 0.83, low = PLINTH, spring = 2.05, rise = 1.15, top = 5.5, kind = 'cusped', fence = true } = {}) {
  const holes = places.slice().sort((p, q) => p - q).map((u) => ({ u, half, low, spring, rise, kind }));
  if (d < 3) flat(out, 'wall', F, a, b, -1.2, top, 0, WALL);
  else wall(out, 'wall', F, a, b, -1.2, top, holes, WALL, { steps: 4 });
  for (const h of holes) {
    opening(out, F, h, d, { deep: 0.4, back: false, wide: kind === 'cusped' ? 0.13 : 0.2, steps: 4 });
    if (d < 3) continue;
    if (kind === 'cusped') { const y = spring + rise + 0.1; face(out, 'trim', [F.P(h.u - 0.09, y, 0.07), F.P(h.u + 0.09, y, 0.07), F.P(h.u, y + 0.4, 0.07)], outOf(F), PALE); }
    if (fence) railing(out, shift(F, -0.2), h.u - half, h.u + half, low, 1.25, d);
  }
  if (d === 3) {
    // The same wall seen from the walk behind it.
    const o = F.P(0, 0, -0.4),
      B = facade([o[0], o[2]], [-F.along[0], -F.along[1]]);
    wall(out, 'wall', B, -b, -a, low, top - 0.6, holes.map((h) => ({ ...h, u: -h.u })), ROOM, { steps: 4 });
  }
  if (d < 2) return;
  // Imposts on the piers, plinth and string courses.
  const ends = [a, ...holes.flatMap((h) => [h.u - half, h.u + half]), b];
  for (let i = 0; i < ends.length; i += 2) if (ends[i + 1] - ends[i] > 0.1) {
    stud(out, 'trim', F, ends[i], ends[i + 1], spring - 0.24, spring - 0.02, 0, 0.09, d === 3 ? RELIEF : SHADE, { bottom: true });
    if (d === 3) stud(out, 'trim', F, ends[i], ends[i + 1], spring - 0.02, spring + 0.05, 0, 0.14, PALE, { bottom: true });
    if (d === 3 && ends[i + 1] - ends[i] > 0.6) stud(out, 'trim', F, ends[i] + 0.22, ends[i + 1] - 0.22, spring + 0.05, 4.4, 0, 0.05, PALE, { bottom: false });
  }
}
const FRONT = [-14.35, -11.35, -8.4];
const FLANK = [11.98, 9.05, 6.1, 3.22];

/** The low front wing round the main hall: three sides of arches under a hood and a plain parapet. */
function verandah(out, d) {
  const front = looking.front(CZ);
  for (const s of SIDES) {
    const a = s < 0 ? -CX : 5.6,
      b = s < 0 ? -5.6 : CX;
    arcade(out, front, a, b, FRONT.map((u) => s * -u), d);
    const F = s < 0 ? looking.left(-CX) : looking.right(CX);
    const [p, q] = s < 0 ? [1.6, CZ] : [-CZ, -1.6];
    arcade(out, F, p, q, FLANK.map((z) => -s * z), d);
    const path = s < 0 ? [[-CX, 2.1], [-CX, CZ], [-6.7, CZ]] : [[6.7, CZ], [CX, CZ], [CX, 2.1]];
    const br = [15.35, 12.85, 9.9, 7.2],
      bs = [13.3, 10.5, 7.6, 4.7];
    // The path runs so that its outside is on the left: u counts from the start of each run.
    const list = s < 0 ? [bs.map((z) => z - 2.1), br.map((x) => CX - x)] : [br.map((x) => x - 6.7), bs.map((z) => CZ - z)];
    hood(out, path, 4.6, 1.1, 0.62, d, { brackets: list });
    if (d > 1) {
      const run = (rows) => mould(out, 'trim', path, rows, PALE, { closed: false });
      run(d === 3 ? [[0, 4.6], [0.1, 4.62], [0.1, 4.74], [0, 4.76]] : [[0.08, 4.6], [0.08, 4.76], [0, 4.76]]);
      run([[0, 5.38], [0.1, 5.42], [0.1, 5.54], [-0.18, 5.54], [-0.18, 5.36]]);
      mould(out, 'base', path, [[0.1, -1.2], [0.1, PLINTH], [0, PLINTH]], SHADE, { closed: false });
    }
    if (d === 3) {
      // The room behind the arches.
      const [x, z] = [s * 13.35, 11.15];
      const inner = s < 0 ? [[x, 2], [x, z], [-5.6, z]] : [[5.6, z], [x, z], [x, 2]];
      for (const i of [0, 1]) { const G = wallFace(inner[i], inner[i + 1]); flat(out, 'wall', G, 0, G.length, PLINTH, 4.5, 0, ROOM); for (const k of range(3)) pane(out, 'dark', G, arch({ u: (G.length * (k + 0.5)) / 3, half: 0.7, low: PLINTH, spring: 2.2, rise: 0.8, kind: 'round' }, 2), 0.04, DARK); }
      const o = s * CX;
      face(out, 'base', [[o, PLINTH, 2], [o, PLINTH, CZ], [x, PLINTH, CZ], [x, PLINTH, 2]], UP, DIM);
      face(out, 'base', [[x, PLINTH, z], [x, PLINTH, CZ], [s * 5.6, PLINTH, CZ], [s * 5.6, PLINTH, z]], UP, DIM);
      face(out, 'wall', [[o, 4.5, 2], [o, 4.5, CZ], [x, 4.5, CZ], [x, 4.5, 2]], DOWN, DIM);
      face(out, 'wall', [[x, 4.5, z], [x, 4.5, CZ], [s * 5.6, 4.5, CZ], [s * 5.6, 4.5, z]], DOWN, DIM);
    }
  }
  // The flat roof runs back to the wall of the hall behind.
  const e = d > 1 ? 0.15 : 0;
  lid(out, 'deck', [[-CX + e, CZ - e], [CX - e, CZ - e], [CX - e, -3.2], [-CX + e, -3.2]], d > 1 ? 5.4 : 5.5, DECK);
}

// ------------------------------------------------------------------------------------------------ roofs

/** Hip rolls and ridge caps along the edges of a roof. */
const ridges = (out, lines, d) => { if (d > 1) for (const [p, q] of lines) rod(out, 'tile', p, q, d === 3 ? 0.13 : 0.12, d === 3 ? 0.13 : 0.12, RIDGE); };
/** The small open gable over a hip: a triangle of dark boards under the end of the ridge. */
function vent(out, axis, from, to, mid, half, eave, ridge, d) {
  const [a, b] = from < to ? [from, to] : [to, from];
  gabled(out, 'tile', axis, a, b, mid, half, eave, ridge, TILE, { over: d > 1 ? 0.12 : 0, thick: 0.16, edge: WOOD });
  const k = Math.sign(to - from),
    P = (w, y) => (axis === 'x' ? [to - k * 0.25, y, mid + w] : [mid + w, y, to - k * 0.25]);
  face(out, 'dark', [P(-half, eave - 0.1), P(half, eave - 0.1), P(0, ridge - 0.05)], axis === 'x' ? [k, 0, 0] : [0, 0, k], DARK);
}
function roofs(out, d) {
  // The hall behind: a broad hipped roof with vents at the ends of its ridge, leaning out over the rooms at its back.
  const w = { p: [-12.3, 10.95, -10.35], q: [12.3, 10.95, -10.35] };
  hipped(out, 'tile', -19.8, -17.85, 19.8, -2.85, 6.5, 10.95, TILE, { over: 0, thick: d > 1 ? 0.2 : 0, run: 7.5, soffit: WOOD, soffitSlot: 'iron', tint: TILE2 });
  if (d) for (const s of SIDES) vent(out, 'x', s * 12.2, s * 14.1, -10.35, 1.75, 9.93, 10.97, d);
  if (d > 1) for (const s of SIDES) for (const z of [-17.85, -2.85]) ridges(out, [[[s * 19.8, 6.55, z], [s * 13.6, 10.17, z < -10 ? -11.65 : -9.05]]], d);
  ridges(out, [[w.p, w.q]], d);
  face(out, 'tile', [[-14, 6.5, -17.85], [14, 6.5, -17.85], [14, 4.75, -21.3], [-14, 4.75, -21.3]], UP, TILE2);
  block(out, 'wall', -13.6, -21, 13.6, -17, -1.2, 4.8, WALL, { top: false });
  if (d > 1) face(out, 'iron', [[-14, 6.35, -17.85], [14, 6.35, -17.85], [14, 4.6, -21.3], [-14, 4.6, -21.3]], DOWN, WOOD);
  for (const s of SIDES) face(out, 'wall', [[s * 13.6, 4.7, -21], [s * 13.6, 4.7, -17.3], [s * 13.6, 6.5, -17.3]], [s, 0, 0], WALL);
  // Walls of the hall.
  const ring = rect(-19.3, -17.35, 19.3, -3.2);
  mould(out, 'wall', ring, [[0, -1.2], [0, 6.5]], WALL);
  const back = looking.back(-21);
  for (const F of [back]) for (const x of [-11.5, -8.6, -5.7, 5.7, 8.6, 11.5]) opening(out, shift(F, d === 3 ? 0.02 : 0), { u: x, half: 0.7, low: 0.9, spring: 2.6, rise: 0.8, kind: 'pointed' }, Math.min(d, 2));
  // The mihrab bay.
  const M = [[2.8, -20.9], [2.8, -23.2], [-2.8, -23.2], [-2.8, -20.9]];
  mould(out, 'wall', M, [[0, -1.2], [0, 5.9]], WALL, { closed: false });
  if (d > 1) mould(out, 'trim', M, [[0, 5.6], [0.16, 5.66], [0.16, 5.9], [-0.1, 5.9]], PALE, { closed: false });
  block(out, 'deck', -2.7, -23.1, 2.7, -18.6, 5, 5.85, DECK);

  // The hall in front: a cross of hipped roofs, the vent of the middle one looking over the porch.
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [-13.95, -1] : [1, 13.95];
    const E = 6.95,
      R = 10.1,
      z0 = 0.95,
      z1 = 11.05,
      e = s * 13.95,
      r = s * 9,
      m = 6;
    face(out, 'tile', [[e, E, z0], [e, E, z1], [r, R, m]], [s, 1, 0], TILE2);
    for (const z of [z0, z1]) face(out, 'tile', [[e, E, z], [s * 1, E, z], [s * 1, R, m], [r, R, m]], [0, 1, z - m], TILE);
    if (d > 1) {
      ridges(out, [[[e, E + 0.03, z0], [r, R, m]], [[e, E + 0.03, z1], [r, R, m]], [[r, R, m], [s * 1.5, R, m]]], d);
      face(out, 'iron', [[a, E - 0.18, z0], [b, E - 0.18, z0], [b, E - 0.18, z1], [a, E - 0.18, z1]], DOWN, WOOD);
      const path = s < 0 ? [[-1, z0], [e, z0], [e, z1], [-1, z1]] : [[1, z1], [e, z1], [e, z0], [1, z0]];
      mould(out, 'iron', path, [[0, E - 0.18], [0, E]], WOOD, { closed: false });
    }
  }
  hipped(out, 'tile', -5.45, -5, 5.45, 10.25, 8.2, 11.2, TILE, { over: 0, thick: d > 1 ? 0.18 : 0, soffit: WOOD, soffitSlot: 'iron' });
  for (const s of SIDES) face(out, 'tile', [[s * 5.45, 8.2, -3.3], [s * 5.45, 8.2, 3], [s * 7, 7.35, 3], [s * 7, 7.35, -3.3]], [s, 2, 0], TILE);
  if (d) vent(out, 'z', 4.6, 6.5, 0, 1.75, 10.24, 11.22, d);
  ridges(out, [[[0, 11.2, 0.3], [0, 11.2, 4.7]], ...SIDES.map((s) => [[s * 5.45, 8.22, 10.25], [s * 1.3, 10.55, 6.1]])], d);
  const up = rect(-13.3, 1.55, 13.3, 10.45);
  mould(out, 'wall', up, [[0, 5.3], [0, 6.95]], PALE);
  if (d > 1) for (const F of [looking.left(-13.3), looking.right(13.3)]) for (const z of [8.9, 6, 3.1]) {
    const u = F.normal[0] < 0 ? z : -z;
    flat(out, 'iron', F, u - 0.36, u + 0.36, 5.85, 6.55, 0.03, WOOD);
    flat(out, 'dark', F, u - 0.28, u + 0.28, 5.92, 6.48, 0.045, DARK);
  }
  // The white wall closing the middle roof towards the porch, and the porch's own roof.
  block(out, 'wall', -6.8, 9.9, 6.8, 10.85, 5.3, 8.65, PALE);
  if (d > 1) for (const s of SIDES) pane(out, 'dark', looking.front(10.85), arch({ u: s * 6, half: 0.32, low: 6.1, spring: 6.6, rise: 0.32, kind: 'round' }, 2), 0.04, DARK);
  hipped(out, 'tile', -5.4, 8, 5.4, 16.5, 6.5, 8.35, TILE, { over: 0, thick: 0, run: 3 });
}

// ------------------------------------------------------------------------------------------------ domes on their drums

function drums(out, d) {
  const n8 = Math.PI / 8,
    R = 5.85 / Math.cos(n8),
    O = ngon([0, DZ], R, 8, n8);
  mould(out, 'wall', O, [[0, 6.8], [0, 13.55]], PALE);
  mould(out, 'trim', O, d > 1 ? [[0, 13.2], [0.14, 13.26], [0.2, 13.4], [0.2, 13.6], [-1.2, 13.72]] : [[0.1, 13.3], [0.1, 13.6], [-1.2, 13.7]], PALE);
  merlons(out, offset(O, 0.08), 13.58, 0.72, d === 3 ? 0.52 : 0.8, d);
  if (d > 1) faces(O).forEach((F, i) => {
    const c = F.length / 2;
    if (i % 2) for (const o of [-0.72, 0.72]) {
      const w = { u: c + o, half: 0.4, low: 12.05, spring: 12.35, rise: 0.5, kind: 'pointed' };
      pane(out, 'dark', F, arch(w, d), 0.03, DARK);
      if (d === 3) { surround(out, 'trim', F, w, 0.09, 0.06, PALE, 3); for (const k of [0, 1]) face(out, 'trim', range(3).map((j) => { const q = (k * Math.PI) / 3 + (j * 2 * Math.PI) / 3 + Math.PI / 6; return F.P(c + o + 0.27 * Math.cos(q), 12.42 + 0.27 * Math.sin(q), 0.05 + k * 0.008); }), outOf(F), k ? SHADE : DIM); }
    } else if (d === 3) { flat(out, 'wall', F, c - 1.6, c + 1.6, 11.6, 12.9, 0.03, WALL); for (const [a, b, y, Y] of [[-1.7, 1.7, 12.9, 13], [-1.7, -1.6, 11.6, 12.9], [1.6, 1.7, 11.6, 12.9]]) stud(out, 'trim', F, c + a, c + b, y, Y, 0, 0.06, PALE, { bottom: true }); }
  });
  dome(out, [0, DZ], 13.6, 23.25, GR, d, DOME, { sides: pick(d, 12, 18, 32, 48), skip: pick(d, 5, 2, 1, 1), shape: GREAT });
  // Seams on the great dome and the scalloped collar under its tip.
  if (d === 3) {
    const n = 24;
    for (const i of range(n)) {
      const a = (i / n) * Math.PI * 2,
        p = ([t, k], o) => [(GR * k + 0.035) * Math.cos(a + o / (GR * k)), 13.6 + 9.65 * t, DZ + (GR * k + 0.035) * Math.sin(a + o / (GR * k))];
      for (const j of range(10)) face(out, 'copper', [p(GREAT[j], -0.035), p(GREAT[j], 0.035), p(GREAT[j + 1], 0.035), p(GREAT[j + 1], -0.035)], [Math.cos(a), 0.4, Math.sin(a)], RIB);
    }
    for (const i of range(14)) {
      const a = (i / 14) * Math.PI * 2,
        q = (r, y, o) => [r * Math.cos(a + o), y, DZ + r * Math.sin(a + o)];
      face(out, 'copper', [q(1.82, 21.2, -0.17), q(1.82, 21.2, 0.17), q(0.9, 22.3, 0.2), q(0.9, 22.3, -0.2)], [Math.cos(a), 0.8, Math.sin(a)], i % 2 ? RIB : DOME);
    }
  }
  finial(out, [0, DZ], 23.15, 25.9, d, { r: 0.17 });

  for (const s of SIDES) {
    const [x, z, h] = [s * 11.17, -2.36, 2.35];
    block(out, 'wall', x - h, z - h, x + h, z + h, d > 1 ? 4.5 : 5, 10.15, WALL, { top: false });
    const r = 2.2 / Math.cos(n8),
      o = ngon([x, z], r, 8, n8);
    mould(out, 'wall', o, [[0, 9.6], [0, 11.25]], PALE);
    // The square turns into the octagon under sloping shoulders.
    if (d < 2) lid(out, 'trim', rect(x - h, z - h, x + h, z + h), 10.15, PALE);
    else for (const a of SIDES) for (const b of SIDES) {
      const c = [x + a * h, 10.15, z + b * h],
        g = r * Math.sin(n8),
        p = [x + a * h, 10.15, z + b * g],
        q = [x + a * g, 10.15, z + b * h],
        P = [x + a * 2.2, 10.9, z + b * g],
        Q = [x + a * g, 10.9, z + b * 2.2];
      face(out, 'trim', [c, p, P], [a * 0.3, 1, 0], WALL);
      face(out, 'trim', [c, q, Q], [0, 1, b * 0.3], WALL);
      face(out, 'trim', [c, P, Q], [a, 1, b], PALE);
      face(out, 'trim', [p, P, [P[0], 10.15, P[2]]], [0, 0, -b], WALL);
      face(out, 'trim', [q, Q, [Q[0], 10.15, Q[2]]], [-a, 0, 0], WALL);
    }
    if (d > 1) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const g = r * Math.sin(n8),
        e = (k, m, y) => [x + a * m + b * k, y, z + b * m + a * k];
      face(out, 'trim', [e(-h, h, 10.15), e(h, h, 10.15), e(g, 2.2, 10.17), e(-g, 2.2, 10.17)], UP, PALE);
      if (d === 3) stud(out, 'trim', wallFace(...(a ? [[x + a * h, z + a * h], [x + a * h, z - a * h]] : [[x - b * h, z + b * h], [x + b * h, z + b * h]])), 0, 2 * h, 10.02, 10.17, 0, 0.09, PALE, { bottom: true });
    }
    mould(out, 'trim', o, d > 1 ? [[0, 11], [0.1, 11.08], [0.1, 11.28], [-0.5, 11.32]] : [[0.1, 11.28], [-0.5, 11.32]], PALE);
    if (d) merlons(out, offset(o, 0.04), 11.26, 0.5, 0.36, d);
    dome(out, [x, z], 11.3, 15, 1.95, d, BRONZE, { sides: pick(d, 7, 9, 16, 28), skip: pick(d, 5, 3, 2, 1), shape: BULB });
    if (d === 3) turn(out, 'copper', [x, z], [[13.82, 0.76], [13.88, 0.8], [14.12, 0.58], [14.5, 0.38], [15, 0.16]], 14, RIB, { capTop: false });
    finial(out, [x, z], 14.95, 16.8, d, { r: 0.1 });
  }
}

// ------------------------------------------------------------------------------------------------ the entrance porch

function porch(out, d) {
  const Z = 17.6,
    F = looking.front(Z),
    W = looking.front(17);
  // Middle bay with the great arch.
  const big = { u: 0, half: 1.85, low: 0, spring: 3.2, rise: 2.05, kind: 'pointed' },
    inner = { u: 0, half: 1.15, low: 0, spring: 3.05, rise: 1.5, kind: 'pointed' };
  if (d === 3) {
    wall(out, 'wall', F, -2.9, 2.9, -1.2, 6.95, [big], WALL, { steps: 6 });
    const l = arch(big, 6),
      G = shift(F, -1.35);
    strip(out, 'wall', F, l, l, 0, -1.35, WALL);
    wall(out, 'wall', G, -2, 2, 0, 5.6, [inner], PALE, { steps: 5 });
    strip(out, 'wall', G, arch(inner, 5), arch(inner, 5), 0, -0.6, SHADE);
    pane(out, 'dark', shift(G, -0.6), arch(inner, 5), 0, rgb('55555a'));
    pane(out, 'dark', shift(G, -0.56), arch({ u: 0, half: 0.62, low: 0, spring: 2.2, rise: 0.8, kind: 'pointed' }, 3), 0, DARK);
    surround(out, 'trim', G, inner, 0.16, 0.06, PALE, 5);
    surround(out, 'trim', F, big, 0.16, 0.05, PALE, 6);
    for (const s of SIDES) stud(out, 'base', F, s < 0 ? -2.9 : 1.85, s < 0 ? -1.85 : 2.9, -1.2, 0.2, 0, 0.08, SHADE);
  } else {
    flat(out, 'wall', F, -2.9, 2.9, -1.2, 6.95, 0, WALL);
    pane(out, 'wall', F, arch(big, pick(d, 1, 2, 3)), 0.04, d ? rgb('b9b7b1') : rgb('77777a'));
    if (d) pane(out, 'dark', F, arch({ ...inner, u: 0 }, d), 0.08, rgb('45464a'));
  }
  block(out, 'wall', -2.9, Z - 0.5, 2.9, Z, 6.95, 6.96, PALE, { top: false });
  niches(out, F, -2.6, 2.6, 7.1, 7.72, 9, d, { top: 7.92, foot: 6.95 });
  for (const s of SIDES) flat(out, 'wall', F, s < 0 ? -2.9 : 2.6, s < 0 ? -2.6 : 2.9, 6.95, 7.92, 0, WALL);
  // Back and top of the raised parapet.
  flat(out, 'wall', looking.back(Z - 0.45), -2.9, 2.9, 5.5, 7.92, 0, WALL);
  face(out, 'trim', [[-2.9, 7.92, Z], [2.9, 7.92, Z], [2.9, 7.92, Z - 0.45], [-2.9, 7.92, Z - 0.45]], UP, PALE);
  if (d) {
    // Flowered border on three sides of the arch.
    flowers(out, F, -2.78, -2.2, 0.4, 6.75, d, { step: 0.72 });
    flowers(out, F, 2.2, 2.78, 0.4, 6.75, d, { step: 0.72 });
    flowers(out, F, -2.2, 2.2, 6.17, 6.75, d, { step: 0.72, d0: 0.024 });
  }
  if (d > 1) {
    stud(out, 'trim', F, -2.9, 2.9, 6.83, 7, 0, 0.12, PALE, { bottom: true });
    stud(out, 'trim', F, -2.9, 2.9, 7.8, 7.94, 0, 0.14, PALE, { bottom: true });
    for (const s of SIDES) stud(out, 'trim', F, s * 2.14 - 0.05, s * 2.14 + 0.05, 0.2, 6.1, 0, 0.05, PALE);
    stud(out, 'trim', F, -2.19, 2.19, 6.07, 6.17, 0, 0.05, PALE, { bottom: true });
  }
  lid(out, 'deck', rect(-6.3, 13.8, 6.3, 16.7), 5.4, DECK);
  for (const s of SIDES) {
    // Side bays: a tall window, a run of niches over it and a wall sweeping up to the middle.
    const [a, b] = s < 0 ? [-5.7, -3.2] : [3.2, 5.7],
      w = { u: s * 4.5, half: 0.62, low: 0.72, spring: 3.45, rise: 1.2, kind: 'pointed' };
    if (d === 3) wall(out, 'wall', W, a, b, -1.2, 5.45, [w], WALL, { steps: 5 });
    else flat(out, 'wall', W, a, b, -1.2, 5.45, 0, WALL);
    opening(out, W, w, d, { deep: 0.5, tone: rgb('4a4b4d'), wide: 0, steps: 5 });
    niches(out, W, a, b, 5.62, 6.3, 3, d, { top: 6.55, foot: 5.45, wide: 0.56 });
    if (d > 1) {
      stud(out, 'trim', W, a, b, 5.32, 5.48, 0, 0.12, PALE, { bottom: true });
      stud(out, 'trim', W, a, b, 6.42, 6.56, 0, 0.12, PALE, { bottom: true });
      stud(out, 'trim', W, w.u - 0.95, w.u + 0.95, 4.95, 5.05, 0, 0.06, PALE, { bottom: true });
    }
    face(out, 'wall', [[a, 6.55, 17], [b, 6.55, 17], [b, 6.55, 16.65], [a, 6.55, 16.65]], UP, PALE);
    flat(out, 'wall', looking.back(16.65), Math.min(-a, -b), Math.max(-a, -b), 5.3, 6.55, 0, WALL);
    if (d) {
      const n = d === 3 ? 7 : 3,
        c = range(n + 1).map((i) => { const t = i / n; return [s * (4.6 - 1.4 * t), 6.55 + 0.95 * t * t]; });
      for (const i of range(n)) {
        const [[u, y], [U, Y]] = [c[i], c[i + 1]];
        for (const [q, k] of [[17, 1], [16.75, -1]]) face(out, 'wall', [[u, 6.5, q], [U, 6.5, q], [U, Y, q], ...(y > 6.5 ? [[u, y, q]] : [])], [0, 0, k], WALL);
        face(out, 'trim', [[u, y, 17], [U, Y, 17], [U, Y, 16.75], [u, y, 16.75]], UP, PALE);
      }
    }
    // Slender shafts with lotus capitals either side of the middle bay.
    const at = [s * 3.2, 17.3],
      n = pick(d, 4, 5, 6, 8),
      q = Math.PI / n;
    if (d > 1) {
      turn(out, 'wall', at, [[-1.2, 0.36], [7.9, 0.31]], n, WALL, { capTop: false, rotation: q });
      for (const y of [3.4, 5.55, 6.9, 7.86]) turn(out, 'trim', at, [[y - 0.1, 0.34], [y - 0.02, 0.43], [y + 0.06, 0.43], [y + 0.12, 0.32]], n, PALE, { rotation: q });
      turn(out, 'wall', at, [[7.9, 0.27], [8.75, 0.25], [8.8, 0.31], [8.88, 0.27], [9.35, 0.36], [9.42, 0.42], [9.5, 0.42], [9.56, 0.18], [9.7, 0.2], [9.78, 0.13], [9.9, 0.15], [10.15, 0.02]], n, PALE, { capTop: false, rotation: q });
    } else turn(out, 'wall', at, [[-1.2, 0.36], [9.4, 0.34], [10.15, 0]], n, PALE, { capTop: false, rotation: q });
    // Side walls back to the verandah.
    const G = s < 0 ? looking.left(-6.6) : looking.right(6.6),
      [p, r] = s < 0 ? [10.7, 16.3] : [-16.3, -10.7];
    flat(out, 'wall', G, p, r, -1.2, 5.45, 0, WALL);
    niches(out, G, p, r, 5.62, 6.3, 7, d, { top: 6.55, foot: 5.45, wide: 0.52 });
    if (d > 1) { stud(out, 'trim', G, p, r, 5.32, 5.48, 0, 0.12, PALE, { bottom: true }); stud(out, 'trim', G, p, r, 6.42, 6.56, 0, 0.12, PALE, { bottom: true }); }
    const H = s < 0 ? looking.right(-6.25) : looking.left(6.25);
    flat(out, 'wall', H, s < 0 ? -16.3 : 10.7, s < 0 ? -10.7 : 16.3, 5.3, 6.55, 0, WALL);
    face(out, 'trim', [[s * 6.6, 6.55, 10.7], [s * 6.6, 6.55, 16.3], [s * 6.25, 6.55, 16.3], [s * 6.25, 6.55, 10.7]], UP, PALE);
    turret(out, [s * 6.25, 16.75], d);
  }
}
/** An eight-sided corner turret with a little open kiosk under a brown dome. */
function turret(out, at, d) {
  const n8 = Math.PI / 8,
    r = 0.95,
    O = ngon(at, r, 8, n8),
    n = d ? 8 : 4;
  if (d < 2) turn(out, 'wall', at, [[-1.2, r], [7.1, r]], n, WALL, { rotation: Math.PI / n });
  else {
    mould(out, 'wall', O, [[0, -1.2], [0, 7.2]], WALL);
    for (const y of [3.6, 5.9]) mould(out, 'trim', O, [[0, y - 0.08], [0.08, y - 0.04], [0.08, y + 0.06], [0, y + 0.1]], PALE);
    mould(out, 'trim', O, [[0, 6.6], [0.08, 6.66], [0.26, 6.95], [0.26, 7.16], [-0.3, 7.2]], PALE, { top: true });
    if (d === 3) for (const F of faces(O)) for (const u of [0.14, 0.36, 0.58]) stud(out, 'trim', F, u - 0.05, u + 0.05, 6.72, 6.94, 0.05, 0.22, SHADE, { bottom: true, top: false });
  }
  if (d === 3) {
    for (const [x, z] of ngon(at, 0.62, 8, n8)) turn(out, 'trim', [x, z], [[7.18, 0.13], [7.3, 0.09], [7.72, 0.08], [7.82, 0.13]], 5, PALE, { capTop: false });
    turn(out, 'dark', at, [[7.18, 0.34], [7.85, 0.34]], 8, SHADE, { capTop: false });
  } else turn(out, 'wall', at, [[7.1, 0.62], [7.85, 0.62]], n, d ? RELIEF : SHADE, { capTop: false, rotation: Math.PI / n });
  turn(out, 'trim', at, d > 1 ? [[7.8, 0.6], [7.78, 1.32], [7.86, 1.34], [8.14, 0.82], [8.2, 0.74]] : [[7.7, 1.25], [8.15, 0.7]], n, PALE, { rotation: Math.PI / n });
  turn(out, 'copper', at, d === 3 ? [[8.18, 0.72], [8.36, 0.71], [8.56, 0.62], [8.72, 0.47], [8.76, 0.52], [8.86, 0.34], [8.92, 0.1]] : [[8.15, 0.72], [8.5, 0.62], [8.9, 0.06]], d === 3 ? 16 : n, BRONZE, { capTop: false, rotation: Math.PI / 16 });
  finial(out, at, 8.86, 9.65, d, { moon: false, r: 0.065 });
}

// ------------------------------------------------------------------------------------------------ side rooms and the open gallery

/** The square rooms at the inner corners, with a tall round-headed arch on each outer face. */
function links(out, d) {
  const [Z, X] = [2.05, 19.85];
  for (const s of SIDES) {
    const L = s < 0 ? looking.left(-X) : looking.right(X),
      [a, b] = s < 0 ? [-3, Z] : [-Z, 3],
      F = looking.front(Z),
      [p, q] = s < 0 ? [-X, -CX] : [CX, X];
    const w = { u: s < 0 ? 0.55 : -0.55, half: 0.82, low: PLINTH, spring: 2.55, rise: 0.95, kind: 'round' },
      v = { ...w, u: s * 17.95, half: 1.02 };
    for (const [G, m, n, h] of [[L, a, b, w], [F, p, q, v]]) {
      if (d === 3) wall(out, 'wall', G, m, n, -1.2, 6.1, [h], WALL, { steps: 4 });
      else flat(out, 'wall', G, m, n, -1.2, 6.1, 0, WALL);
      opening(out, G, h, d, { deep: 0.6, wide: 0.24, tone: DARK });
      if (d === 3) {
        for (const e of [m + 0.18, n - 0.18]) { stud(out, 'trim', G, e - 0.18, e + 0.18, PLINTH, 4.55, 0, 0.12, PALE); flat(out, 'trim', G, e - 0.1, e + 0.1, 0.6, 2, 0.13, RELIEF); }
        for (const k of SIDES) stud(out, 'trim', G, h.u + k * (h.half + 0.14) - 0.14, h.u + k * (h.half + 0.14) + 0.14, 2.2, 2.5, 0, 0.14, PALE, { bottom: true });
        flat(out, 'trim', G, h.u - h.half - 0.3, h.u + h.half + 0.3, 3.8, 4.4, 0.012, RELIEF);
        railing(out, shift(G, -0.2), h.u - h.half, h.u + h.half, PLINTH, 1.3, d);
      }
    }
    const path = s < 0 ? [[-X, -3], [-X, Z], [-CX, Z]] : [[CX, Z], [X, Z], [X, -3]];
    if (d > 1) for (const y of [4.65, 5.25, 6.1]) mould(out, 'trim', path, [[0, y - 0.16], [0.12, y - 0.1], [0.12, y], [0, y]], PALE, { closed: false });
    lid(out, 'deck', rect(...(s < 0 ? [-X, -3.4, -CX + 0.4, Z] : [CX - 0.4, -3.4, X, Z])), 6.1, DECK);
    flat(out, 'wall', looking.back(-3), s < 0 ? 19 : -X, s < 0 ? X : -19, -1.2, 6.1, 0, WALL);
    flat(out, 'wall', s < 0 ? looking.right(-CX + 0.4) : looking.left(CX - 0.4), ...(s < 0 ? [-Z, 3.4] : [-3.4, Z]), 5.3, 6.1, 0, WALL);
  }
}
/** A cupola on a parapet pier: square kiosk, flat hood and a small onion dome. */
function cupola(out, [x, z], y, d, color = OLIVE) {
  if (!d) return turn(out, 'wall', [x, z], [[y - 1.1, 0.5], [y + 0.3, 0.5], [y + 1.1, 0]], 3, SHADE, { capTop: false });
  block(out, 'wall', x - 0.4, z - 0.4, x + 0.4, z + 0.4, y - 1.25, y, WALL);
  block(out, 'wall', x - 0.24, z - 0.24, x + 0.24, z + 0.24, y, y + 0.3, d === 3 ? DIM : SHADE, { top: false });
  if (d === 3) for (const a of SIDES) for (const b of SIDES) block(out, 'trim', x + a * 0.27 - 0.06, z + b * 0.27 - 0.06, x + a * 0.27 + 0.06, z + b * 0.27 + 0.06, y, y + 0.3, PALE, { top: false });
  mould(out, 'trim', rect(x - 0.3, z - 0.3, x + 0.3, z + 0.3), d > 1 ? [[0, y + 0.28], [0.42, y + 0.27], [0.42, y + 0.35], [0.05, y + 0.46]] : [[0.42, y + 0.28], [0, y + 0.44]], PALE, { top: true });
  dome(out, [x, z], y + 0.44, y + 1.12, 0.41, d, color, { sides: pick(d, 3, 4, 8, 14), skip: pick(d, 6, 12, 4, 2) });
  if (d > 1) rod(out, 'copper', [x, y + 1.08, z], [x, y + 1.32, z], 0.035, 0.008, color);
}
/** The gallery on the south side, repeated half turned on the north: round horseshoe arches under a hood, a pierced parapet and nine cupolas. */
function gallery(out, d) {
  const [x0, x1, z0, z1] = [-28.2, -19.25, -10.4, -0.3];
  const F = looking.front(z1),
    L = looking.left(x0),
    B = looking.back(z0);
  const opts = { half: 0.72, spring: 2.45, rise: 0.8, kind: 'round', top: 5.05 };
  const us = [-26.45, -24.0, -21.6],
    zs = [-1.95, -4.15, -6.4, -8.65];
  arcade(out, F, x0, x1, us, d, opts);
  arcade(out, L, z0, z1, zs, d, opts);
  arcade(out, B, -x1, -x0, us.map((u) => -u), d, opts);
  const path = [[x1, z0], [x0, z0], [x0, z1], [x1, z1]];
  const mids = (list) => list.slice(1).map((v, i) => (v + list[i]) / 2);
  const bx = mids(us).map((u) => u - x0),
    bz = mids(zs).map((z) => z - z0);
  hood(out, path, 4.45, 1.3, 0.6, d, { brackets: [[...bx.map((u) => x1 - x0 - u), 0.6], [0.7, ...bz, z1 - z0 - 0.7], [0.7, ...bx]] });
  const e = d > 1 ? 0.1 : 0;
  lid(out, 'deck', rect(x0 + e, z0 + e, x1 + 0.1, z1 - e), d > 1 ? 4.95 : 5.05, DECK);
  if (d > 1) {
    mould(out, 'trim', path, [[0, 4.9], [0.1, 4.95], [0.1, 5.08], [-0.2, 5.08], [-0.2, 4.9]], PALE, { closed: false });
    mould(out, 'base', path, [[0.12, -1.2], [0.12, PLINTH], [0, PLINTH]], SHADE, { closed: false });
  }
  if (d === 3) {
    // Inside: floor, ceiling and the two rows of round pillars.
    face(out, 'base', [[x0, PLINTH, z0], [x1, PLINTH, z0], [x1, PLINTH, z1], [x0, PLINTH, z1]], UP, DIM);
    face(out, 'wall', [[x0, 4.4, z0], [x1, 4.4, z0], [x1, 4.4, z1], [x0, 4.4, z1]], DOWN, DIM);
    for (const z of mids(zs)) turn(out, 'wall', [-24, z], [[PLINTH, 0.32], [0.6, 0.24], [2.6, 0.22], [2.8, 0.34], [4.4, 0.34]], 8, WALL, { capTop: false });
    flat(out, 'wall', looking.left(-19.4), z0, -2, PLINTH, 4.5, 0, ROOM);
  }
  // Parapet: pierced walls between piers with cupolas.
  const px = [x0 + 0.25, -24.75, -21.4],
    pz = [z1 - 0.25, -3.6, -6.95, z0 + 0.25];
  const spots = [...px.map((x) => [x, z1 - 0.25]), ...pz.slice(1).map((z) => [x0 + 0.25, z]), ...px.slice(1).map((x) => [x, z0 + 0.25])];
  for (const p of d ? spots : spots.filter((_, i) => i === 0 || i === 5)) cupola(out, p, 6.05, d);
  const rail = (G, a, b) => {
    if (d < 1) return;
    if (d < 3) { stud(out, 'wall', G, a, b, 5.05, 5.62, -0.2, 0, SHADE); return flat(out, 'wall', facadeBack(G), -b, -a, 5.05, 5.62, 0, SHADE); }
    const n = Math.round((b - a) / 0.3);
    niches(out, G, a, b, 5.17, 5.5, n, 2, { kind: 'round', top: 5.62, foot: 5.05, tone: DIM });
    flat(out, 'wall', facadeBack(G), -b, -a, 5.05, 5.62, 0, WALL);
    face(out, 'trim', [G.P(a, 5.62, 0), G.P(b, 5.62, 0), G.P(b, 5.62, -0.2), G.P(a, 5.62, -0.2)], UP, PALE);
    for (const i of range(n)) { const u = a + ((i + 0.5) * (b - a)) / n; stud(out, 'trim', G, u - 0.08, u + 0.08, 5.62, 5.76, -0.2, 0, PALE); }
  };
  for (const [a, b] of [[px[0] + 0.4, px[1] - 0.4], [px[1] + 0.4, px[2] - 0.4], [px[2] + 0.4, x1]]) { rail(F, a, b); rail(B, -b, -a); }
  for (const i of range(3)) rail(L, pz[i + 1] + 0.4, pz[i] - 0.4);
}
/** The same line seen from behind, 0.2 m in. */
const facadeBack = (G) => { const o = G.P(0, 0, -0.2); return facade([o[0], o[2]], [-G.along[0], -G.along[1]]); };

/** The way in from the north: a square tiled gate pavilion and a covered walk on dark posts to the front wing. */
function shelter(out, d) {
  const [x0, x1, z0, z1] = [16.6, 34.6, 9.7, 13.7],
    m = (z0 + z1) / 2;
  for (const s of SIDES) {
    const z = s < 0 ? z0 : z1;
    face(out, 'tile', [[x0, 2.35, z], [x1, 2.35, z], [x1, 3.55, m], [x0, 3.55, m]], [0, 1, s], TILE);
    if (d > 1) {
      face(out, 'iron', [[x0, 2.22, z], [x1, 2.22, z], [x1, 3.42, m], [x0, 3.42, m]], [0, -1, -s], WOOD);
      flat(out, 'iron', s < 0 ? looking.back(z0) : looking.front(z1), s < 0 ? -x1 : x0, s < 0 ? -x0 : x1, 2.22, 2.35, 0, WOOD);
    }
    if (d) for (const i of range(d > 1 ? 7 : 4)) { const x = mix(x0 + 0.5, x1 - 1, i / (d > 1 ? 6 : 3)); block(out, 'iron', x - 0.09, z - s * 0.55 - 0.09, x + 0.09, z - s * 0.55 + 0.09, -0.8, 2.5, WOOD, { top: false }); }
  }
  for (const [x, k] of [[x0, -1], [x1, 1]]) face(out, 'iron', [[x, 2.35, z0], [x, 2.35, z1], [x, 3.55, m]], [k, 0, 0], WOOD);
  ridges(out, [[[x0, 3.58, m], [x1, 3.58, m]]], d);
  const [X, Z, h] = [36.4, 8.7, 1.95];
  hipped(out, 'tile', X - 3, Z - 2.75, X + 3, Z + 2.75, 4.6, 6.2, TILE, { over: 0, thick: d > 1 ? 0.18 : 0, soffit: WOOD, soffitSlot: 'iron', tint: TILE2 });
  for (const F of [looking.front(Z + h), looking.back(Z - h), looking.left(X - h), looking.right(X + h)]) {
    const c = F.along[0] ? X * F.along[0] : Z * F.along[1],
      w = { u: c, half: 0.95, low: 0, spring: 2.55, rise: 0.95, kind: 'round' };
    if (d === 3) {
      wall(out, 'wall', F, c - h, c + h, -1, 4.6, [w], WALL, { steps: 3 });
      strip(out, 'wall', F, arch(w, 3), arch(w, 3), 0, -0.35, SHADE);
      for (const s of SIDES) { stud(out, 'trim', F, c + s * (h - 0.3) - 0.3, c + s * (h - 0.3) + 0.3, -1, 4.25, 0, 0.1, PALE); flat(out, 'trim', F, c + s * (h - 0.3) - 0.14, c + s * (h - 0.3) + 0.14, 0.7, 3.7, 0.12, RELIEF); }
    } else { flat(out, 'wall', F, c - h, c + h, -1, 4.6, 0, WALL); if (d) pane(out, 'dark', F, arch(w, d), 0.04, ROOM); }
  }
  if (d > 1) ridges(out, SIDES.flatMap((a) => SIDES.map((b) => [[X + a * 3, 4.62, Z + b * 2.75], [X + a * 0.25, 6.22, Z]])), d);
}

// ------------------------------------------------------------------------------------------------ the minaret

function minaret(out, d) {
  const [X, Z, h] = [-22.4, 37.4, 3.05];
  const n8 = Math.PI / 8,
    oct = (r) => ngon([X, Z], r / Math.cos(n8), 8, n8);
  const ring = rect(X - h, Z - h, X + h, Z + h);
  const S = [looking.front(Z + h), looking.back(Z - h), looking.left(X - h), looking.right(X + h)];
  const mid = [X, -X, Z, -Z];
  S.forEach((F, i) => {
    const c = mid[i],
      open = i !== 2,
      w = { u: c, half: 1.35, low: 0, spring: 2.35, rise: 1.75, kind: 'cusped', lobes: 6, bite: 0.09 };
    if (d === 3 && open) wall(out, 'wall', F, c - h, c + h, -1.2, 5.05, [w], WALL, { steps: 4 });
    else flat(out, 'wall', F, c - h, c + h, -1.2, 5.05, 0, WALL);
    if (open) opening(out, F, w, d, { deep: 0.55, tone: DARK, wide: 0.18 });
    if (!d) return;
    for (const s of SIDES) {
      const [a, b] = [c + s * (h - 0.42) - 0.42, c + s * (h - 0.42) + 0.42];
      if (d > 1) stud(out, 'wall', F, a, b, -1.2, 5.05, 0, 0.14, PALE, { top: false });
      const G = d > 1 ? shift(F, 0.14) : F;
      flowers(out, G, a + 0.17, b - 0.17, 0.4, 3.95, d, { step: 0.5 });
      flowers(out, G, a + 0.17, b - 0.17, 4.2, 4.85, d, { step: 0.7 });
    }
    flowers(out, F, c - 2.1, c + 2.1, 4.15, 4.8, d, { step: 0.6 });
    if (d > 1) stud(out, 'trim', F, c - 2.2, c + 2.2, 4, 4.12, 0, 0.1, PALE, { bottom: true });
    if (d === 3) stud(out, 'base', F, c - h, c + h, -1.2, 0.28, 0, 0.2, SHADE);
  });
  mould(out, 'trim', ring, d > 1 ? [[0.14, 5], [0.2, 5.05], [0.24, 5.32], [0.42, 5.38], [0.48, 5.52], [0.6, 5.6], [0.6, 5.7], [0, 5.74]] : [[0.1, 5], [0.55, 5.55], [0.55, 5.7], [0, 5.74]], PALE, { top: true, topSlot: 'deck', topColor: DECK });
  if (d === 3) for (const F of faces(offset(ring, 0.24))) { const n = 22; for (const i of range(n)) { const u = ((i + 0.5) * F.length) / n; stud(out, 'trim', F, u - 0.08, u + 0.08, 5.12, 5.36, 0, 0.15, SHADE, { bottom: true, top: false }); } }
  // Balustrade and four corner kiosks.
  S.forEach((F, i) => {
    const c = mid[i],
      G = shift(F, -0.05);
    if (d) niches(out, G, c - 2, c + 2, 5.86, 6.42, 12, d === 3 ? 2 : d, { kind: 'pointed', top: 6.62, foot: 5.72, wide: 0.5 });
    if (d) { flat(out, 'wall', facade([...[0, 2].map((j) => G.P(0, 0, -0.2)[j])], [-G.along[0], -G.along[1]]), -c - 2, -c + 2, 5.72, 6.62, 0, WALL); face(out, 'trim', [G.P(c - 2, 6.62, 0.04), G.P(c + 2, 6.62, 0.04), G.P(c + 2, 6.62, -0.24), G.P(c - 2, 6.62, -0.24)], UP, PALE); }
    if (d === 3) stud(out, 'trim', G, c - 2, c + 2, 6.52, 6.62, 0, 0.06, PALE, { bottom: true });
  });
  for (const a of SIDES) for (const b of SIDES) {
    const [x, z, e] = [X + a * 2.55, Z + b * 2.55, 0.55];
    if (!d) {
      turn(out, 'wall', [x, z], [[5.7, 0.75], [7.9, 0.75]], 4, SHADE, { rotation: Math.PI / 4 });
      turn(out, 'copper', [x, z], [[7.9, 0.95], [8.5, 0.6], [9.9, 0]], 4, BLACK, { capTop: false, rotation: Math.PI / 4 });
      continue;
    }
    block(out, 'wall', x - e, z - e, x + e, z + e, 5.7, 6.75, WALL);
    if (d > 1) {
      mould(out, 'trim', rect(x - e, z - e, x + e, z + e), [[0, 6.62], [0.08, 6.66], [0.08, 6.78], [-0.1, 6.8]], PALE);
      if (d === 3) for (const F of faces(rect(x - e, z - e, x + e, z + e))) flowers(out, F, 0.25, F.length - 0.25, 5.95, 6.45, d, { step: 0.6 });
    }
    if (d === 3) {
      block(out, 'dark', x - 0.18, z - 0.18, x + 0.18, z + 0.18, 6.78, 7.95, DIM, { top: false });
      for (const p of SIDES) for (const q of SIDES) block(out, 'trim', x + p * 0.44 - 0.09, z + q * 0.44 - 0.09, x + p * 0.44 + 0.09, z + q * 0.44 + 0.09, 6.78, 7.95, PALE, { top: false });
      for (const F of faces(rect(x - 0.5, z - 0.5, x + 0.5, z + 0.5))) {
        stud(out, 'trim', F, 0.44, 0.56, 6.78, 7.95, -0.1, 0, PALE, { top: false });
        wall(out, 'trim', F, 0.06, 0.94, 7.3, 7.95, [0.27, 0.73].map((u) => ({ u, half: 0.16, low: 7.3, spring: 7.4, rise: 0.3, kind: 'foil' })), PALE, { steps: 2 });
      }
    } else block(out, 'wall', x - 0.48, z - 0.48, x + 0.48, z + 0.48, 6.75, 7.95, d ? RELIEF : SHADE, { top: false });
    mould(out, 'trim', rect(x - 0.5, z - 0.5, x + 0.5, z + 0.5), d > 1 ? [[0, 7.78], [0.18, 7.92], [0.66, 7.9], [0.66, 8], [0.3, 8.2], [0.1, 8.26]] : [[0.62, 7.9], [0.05, 8.2]], PALE, { top: true });
    dome(out, [x, z], 8.24, 9.32, 0.62, d, BLACK, { sides: pick(d, 4, 5, 10, 20), skip: pick(d, 6, 4, 2, 1) });
    if (d > 1) turn(out, 'copper', [x, z], [[9.24, 0.06], [9.36, 0.14], [9.5, 0.08], [9.92, 0.01]], d === 3 ? 8 : 4, BLACK, { capTop: false });
  }
  // The shaft, its two balconies, the open lantern and the dome.
  const shaft = (r, y, Y) => mould(out, 'wall', oct(r), [[0, y], [0, Y]], WALL);
  shaft(1.66, 5.7, 12.4);
  shaft(1.58, 12.4, 18.9);
  for (const [y0, y1, top, r, s] of [[11.7, 12.55, 13.7, 2.42, 1.66], [18.1, 18.9, 20.1, 2.2, 1.58]]) {
    const R = oct(r);
    mould(out, 'trim', oct(s), d > 1 ? [[0, y0], [0.12, y0 + 0.06], [0.12, y0 + 0.2], [0.3, y0 + 0.3], [r - s - 0.06, y1 - 0.16], [r - s + 0.12, y1 - 0.1], [r - s + 0.12, y1 + 0.04], [r - s, y1 + 0.08]] : d ? [[0, y0], [r - s + 0.05, y1 - 0.1], [r - s + 0.05, y1]] : [[0, y0], [r - s, y1]], PALE);
    faces(R).forEach((F) => {
      niches(out, F, 0.08, F.length - 0.08, y1 + 0.28, top - 0.26, 5, d === 3 ? 2 : d, { kind: 'pointed', top: top - 0.08, foot: y1 + 0.02, wide: 0.42 });
      if (d === 3) for (const i of range(4)) { const u = (F.length * (i + 0.5)) / 4; stud(out, 'trim', F, u - 0.09, u + 0.09, y0 + 0.28, y1 - 0.14, -0.55, -0.02, SHADE, { bottom: true, top: false }); }
    });
    if (d) mould(out, 'trim', R, [[0.02, top - 0.12], [0.08, top - 0.1], [0.08, top], [-0.2, top], [-0.2, y1 + 0.08]], PALE);
    // From afar the balcony is a solid drum up to its rail.
    lid(out, 'deck', oct(d ? r - 0.19 : r), d ? y1 + 0.09 : top - 0.08, DECK);
  }
  if (d > 1) for (const F of [faces(oct(1.66))[4], faces(oct(1.66))[2]]) flat(out, 'dark', F, F.length / 2 - 0.08, F.length / 2 + 0.08, 9.2, 10.6, 0.03, DARK);
  const J = oct(1.55);
  if (d === 3) {
    faces(J).forEach((F) => {
      const w = { u: F.length / 2, half: 0.36, low: 18.95, spring: 22, rise: 0.95, kind: 'foil' };
      wall(out, 'wall', F, 0, F.length, 18.95, 24.1, [w], WALL, { steps: 3 });
      strip(out, 'wall', F, arch(w, 3), arch(w, 3), 0, -0.3, SHADE);
      const o = F.P(F.length, 0, -0.3);
      wall(out, 'wall', facade([o[0], o[2]], [-F.along[0], -F.along[1]]), 0.12, F.length - 0.12, 18.95, 23.6, [w], SHADE, { steps: 3 });
      surround(out, 'trim', F, { ...w, kind: 'pointed' }, 0.1, 0.06, PALE, 3);
      for (const [a, b] of [[0, w.u - 0.36], [w.u + 0.36, F.length]]) stud(out, 'trim', F, a, b, 21.86, 22.04, -0.05, 0.09, PALE, { bottom: true });
    });
    mould(out, 'dark', oct(1.05), [[0, 18.95], [0, 21.2]], DIM, { top: true });
    lid(out, 'wall', oct(1.5), 23.6, SHADE);
  } else {
    mould(out, 'wall', J, [[0, 18.9], [0, 24.1]], WALL);
    if (d) for (const F of faces(J)) pane(out, 'dark', F, arch({ u: F.length / 2, half: 0.38, low: 20.1, spring: 22, rise: 0.9, kind: 'pointed' }, d), 0.03, DARK);
  }
  mould(out, 'trim', J, d > 1 ? [[0, 23.7], [0.3, 23.95], [1.3, 23.42], [1.36, 23.46], [1.36, 23.6], [0.66, 24.36], [0.5, 24.4]] : [[0, 23.9], [1.3, 23.45], [0.55, 24.4]], PALE, { top: true });
  dome(out, [X, Z], 24.38, 28.5, 2.12, d, OLIVE, { sides: pick(d, 8, 12, 20, 36), skip: pick(d, 4, 3, 2, 1) });
  finial(out, [X, Z], 28.4, 31.4, d, { r: 0.2 });
}

/** The whole mosque at one level of detail. */
function build(out, d) {
  verandah(out, d);
  roofs(out, d);
  drums(out, d);
  porch(out, d);
  links(out, d);
  gallery(out, d);
  gallery(halfTurn(out, -0.2, -14.6), d);
  shelter(out, d);
  minaret(out, d);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['deck', 'tile', 'base', 'wall', 'trim', 'copper', 'dark', 'iron', 'gold'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
