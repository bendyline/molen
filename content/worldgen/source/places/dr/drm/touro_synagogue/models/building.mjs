/**
 * Touro Synagogue, Newport: Peter Harrison's hall of 1763, the oldest synagogue building in North America.
 * A cream-painted brick block with a double row of arched windows, a deep modillion cornice and a slate hip
 * roof, a small columned portico on its west front, the lower school wing to the north, and before it on
 * Touro Street the granite gate and iron fence of 1842.
 *
 * Frame (footprint.json): the middle of the main hall is the origin, +Z faces west (the portico; the ark
 * stands in the east), +X faces south. All sizes of the building come from the measured drawings of the
 * Historic American Buildings Survey (sheets 2 to 7); the fence follows the mapped sidewalk. One recipe
 * draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.93 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.8 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const pick = (detail, ...values) => values[detail];

/** A flat rectangle on a wall, d meters in front of it. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An opening's outline from its left foot over the head to its right foot, as [u, y]. `rise` is the
 * height of the curved head: half the width for a round arch, less for a segmental one, 0 for none. */
function outline({ u, half, low, high, rise = 0 }, steps) {
  if (rise <= 0) return [[u - half, low], [u - half, high], [u + half, high], [u + half, low]];
  const spring = high - rise;
  const R = (half * half + rise * rise) / (2 * rise);
  const open = Math.atan2(half, R - rise);
  const head = [];
  for (let i = 0; i <= steps * 2; i++) {
    const a = -open + (i / (steps * 2)) * 2 * open;
    head.push([u + R * Math.sin(a), spring + rise - R + R * Math.cos(a)]);
  }
  head[0] = [u - half, spring];
  head[steps * 2] = [u + half, spring];
  return spring - low < 1e-3 ? head : [[u - half, low], ...head, [u + half, low]];
}

/** An outline filled in: glass, a door, louvres. */
const pane = (out, slot, F, points, d, color) =>
  fan(out, slot, points.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** The sides of an opening between two outlines: front at dA, back at dB, seen from inside it. */
function reveal(out, slot, F, a, b, dA, dB, color, closed = false) {
  const n = a.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const j = (i + 1) % n;
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[j], dB), F.P(...a[j], dA), color);
  }
}

/** A wall u0..u1, y0..y1 with openings cut through it (ordered along u, none above another), each
 * with its sides and a pane `depth` behind the wall. */
function pierced(out, slot, F, [u0, u1], [y0, y1], holes, color, { d = 0, steps = 4, depth = 0.25, glass = 'glass', tint, sides = slot, sideColor = color } = {}) {
  let at = u0;
  for (const hole of holes) {
    const o = outline(hole, steps);
    const left = hole.u - hole.half,
      right = hole.u + hole.half;
    if (left > at + 0.002) flat(out, slot, F, at, left, y0, y1, d, color);
    if (hole.low > y0 + 0.002) flat(out, slot, F, left, right, y0, hole.low, d, color);
    for (let i = 0; i + 1 < o.length; i++) {
      if (o[i + 1][0] - o[i][0] < 1e-4) continue; // a jamb
      if (y1 - Math.max(o[i][1], o[i + 1][1]) < 0.002 && Math.abs(o[i][1] - o[i + 1][1]) < 0.002) continue;
      quad4(out, slot, F.P(...o[i], d), F.P(...o[i + 1], d), F.P(o[i + 1][0], y1, d), F.P(o[i][0], y1, d), color);
    }
    const back = d - (hole.depth ?? depth);
    const inner = hole.inner ? outline({ ...hole, ...hole.inner }, steps) : o;
    if (!hole.bare) reveal(out, sides, F, o, inner, d, back, sideColor, true);
    if (!hole.open) pane(out, hole.slot ?? glass, F, inner, back, hole.tint ?? tint);
    at = right;
  }
  if (u1 > at + 0.002) flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** The same wall at any level: cut through nearby, panes laid on a plain wall from farther off. */
function punched(out, slot, F, span, heights, holes, color, detail, options = {}) {
  const { d = 0, steps = pick(detail, 2, 2, 3, 6), glass = 'glass', tint, proud = pick(detail, 0.14, 0.1, 0.05, 0.05), plain = false } = options;
  if (detail >= 2 && !plain) return pierced(out, slot, F, span, heights, holes, color, { ...options, steps });
  flat(out, slot, F, span[0], span[1], heights[0], heights[1], d, color);
  for (const hole of holes) pane(out, hole.slot ?? glass, F, outline(hole, steps), d + proud, hole.tint ?? tint);
}

/** A raised border round an opening: its face, its outer edge and its inner edge back to the wall. */
function surround(out, slot, F, hole, width, proud, color, detail, { d = 0, steps = pick(detail, 2, 2, 3, 6), sill = 0 } = {}) {
  const wide = { ...hole, half: hole.half + width, high: hole.high + width, rise: hole.rise ? hole.rise + width * (hole.rise / hole.half) : 0 };
  const o = outline(hole, steps),
    w = outline(wide, steps);
  if (detail < 2) return pane(out, slot, F, w, d + proud * 0.5, color);
  for (let i = 0; i + 1 < o.length; i++)
    quad4(out, slot, F.P(...o[i], d + proud), F.P(...o[i + 1], d + proud), F.P(...w[i + 1], d + proud), F.P(...w[i], d + proud), color);
  if (detail === 3) {
    reveal(out, slot, F, o, o, d + proud, d, color);
    reveal(out, slot, F, w, w, d, d + proud, color);
  }
  if (sill > 0) fbox(out, slot, F, wide.u - wide.half - 0.05, wide.u + wide.half + 0.05, hole.low - sill, hole.low, d, d + proud + 0.08, color, { bottom: detail === 3 });
}

/** Glazing bars laid just before a pane: `cols` by `rows` lights, following a curved head. */
function sash(out, slot, F, hole, cols, rows, d, width, color) {
  const { u, half, low, high, rise = 0 } = hole;
  const spring = high - rise;
  const R = rise > 0 ? (half * half + rise * rise) / (2 * rise) : 0;
  const top = (x) => (rise > 0 ? high - R + Math.sqrt(Math.max(0, R * R - x * x)) : high);
  for (let i = 1; i < cols; i++) {
    const x = -half + (2 * half * i) / cols;
    flat(out, slot, F, u + x - width / 2, u + x + width / 2, low, top(Math.abs(x) + width / 2), d, color);
  }
  const bars = rise > 0 ? rows : rows - 1;
  for (let i = 1; i <= bars; i++) {
    const y = low + ((spring - low) * i) / rows;
    flat(out, slot, F, u - half, u + half, y - width / 2, y + width / 2, d + 0.01, color);
  }
}

/** An outward ring moved `d` meters out along its corners' miters. */
function offsetRing(ring, d) {
  const n = ring.length;
  const normal = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return ring.map((p, i) => {
    const a = normal(ring[(i + n - 1) % n], p),
      b = normal(p, ring[(i + 1) % n]);
    const k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

/** A profile of [out, up] points carried round a closed plan: cornices, plinths, parapets, or a whole
 * stepped solid, closed on top when `cap` is set. */
function sweep(out, slot, plan, profile, color, { cap = false, capSlot = slot, capColor = color } = {}) {
  const ring = outwardRing(plan);
  const rings = profile.map(([d]) => (d === 0 ? ring : offsetRing(ring, d)));
  for (let j = 0; j + 1 < profile.length; j++)
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      const [a, b, c, e] = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      quad4(out, slot, [a[0], profile[j][1], a[1]], [b[0], profile[j][1], b[1]], [c[0], profile[j + 1][1], c[1]], [e[0], profile[j + 1][1], e[1]], color);
    }
  if (cap) {
    const y = profile.at(-1)[1];
    if (!out.addCap(capSlot, 'palette:#ffffff', rings.at(-1), [], () => y, [0, 1, 0], (p) => p, capColor)) throw new Error('sweep: cap failed');
  }
}

/** The four corners of a rectangle in plan. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The four walls of a rectangle in plan: front (+Z), right (+X), back, left, each u = 0 at its left end. */
const sides = (x0, z0, x1, z1) => [
  wallFace([x0, z1], [x1, z1]),
  wallFace([x1, z1], [x1, z0]),
  wallFace([x1, z0], [x0, z0]),
  wallFace([x0, z0], [x0, z1]),
];

/** A hipped roof over a rectangle, eaves at y, ridge at top along the longer side; `flatTop` cuts it off there. */
function hip(out, slot, [x0, z0, x1, z1], y, top, color, { run, deck = slot, deckColor = color } = {}) {
  const w = x1 - x0,
    l = z1 - z0;
  const k = run ?? Math.min(w, l) / 2;
  const a = [x0, y, z0],
    b = [x1, y, z0],
    c = [x1, y, z1],
    d = [x0, y, z1];
  const A = [x0 + k, top, z0 + k],
    B = [x1 - k, top, z0 + k],
    C = [x1 - k, top, z1 - k],
    D = [x0 + k, top, z1 - k];
  const face = (p, q, r, s) => {
    if (Math.hypot(r[0] - s[0], r[2] - s[2]) < 1e-3) tri(out, slot, p, q, r, color);
    else quad4(out, slot, p, q, r, s, color);
  };
  face(d, c, C, D);
  face(c, b, B, C);
  face(b, a, A, B);
  face(a, d, D, A);
  if (w > 2 * k + 1e-3 && l > 2 * k + 1e-3) quad4(out, deck, D, C, B, A, deckColor);
}

/** Small blocks under a cornice along one wall. */
function dentils(out, slot, F, u0, u1, y, Y, d, D, pitch, width, color) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    fbox(out, slot, F, u - width / 2, u + width / 2, y, Y, d, D, color, { bottom: true });
  }
}

/** A round column with base and capital. */
function column(out, slot, x, z, r, y, Y, detail, color, { sides: n = pick(detail, 4, 6, 10, 18), taper = 0.85, cap = r * 1.25 } = {}) {
  if (detail < 2) return lathe(out, slot, [x, z], [[y, r, r], [Y, r * taper, r * taper]], n, color, { capTop: false, rotation: Math.PI / n });
  lathe(out, slot, [x, z], [
    [y, r * 1.3, r * 1.3],
    [y + r * 0.35, r * 1.3, r * 1.3],
    [y + r * 0.6, r, r],
    [Y - r * 1.5, r * taper, r * taper],
    [Y - r * 0.6, cap, cap],
    [Y, cap * 1.06, cap * 1.06],
  ], n, color, { rotation: Math.PI / n });
}

/** A raw level wrapped for the World: outward faces, then no two materials on one plane. */
const grown = (draw, maxTriangles, over, options = {}) =>
  layered(outward(draw, { maxTriangles, ...options }), { over });

/** A gable roof with a real thickness: ridge along u at d = 0, eaves W to each side. */
function slabRoof(out, slot, F, u0, u1, W, ye, yr, t, color, edge = slot, edgeColor = color) {
  const q = (s, c, ...p) => quad4(out, s, ...p.map((v) => F.P(...v)), c);
  q(slot, color, [u0, ye, W], [u1, ye, W], [u1, yr, 0], [u0, yr, 0]);
  q(slot, color, [u1, ye, -W], [u0, ye, -W], [u0, yr, 0], [u1, yr, 0]);
  q(edge, edgeColor, [u1, ye - t, W], [u0, ye - t, W], [u0, yr - t, 0], [u1, yr - t, 0]);
  q(edge, edgeColor, [u0, ye - t, -W], [u1, ye - t, -W], [u1, yr - t, 0], [u0, yr - t, 0]);
  q(edge, edgeColor, [u0, ye - t, W], [u1, ye - t, W], [u1, ye, W], [u0, ye, W]);
  q(edge, edgeColor, [u1, ye - t, -W], [u0, ye - t, -W], [u0, ye, -W], [u1, ye, -W]);
  q(edge, edgeColor, [u0, ye - t, W], [u0, ye, W], [u0, yr, 0], [u0, yr - t, 0]);
  q(edge, edgeColor, [u0, ye - t, -W], [u0, yr - t, 0], [u0, yr, 0], [u0, ye, -W]);
  q(edge, edgeColor, [u1, ye, W], [u1, ye - t, W], [u1, yr - t, 0], [u1, yr, 0]);
  q(edge, edgeColor, [u1, yr - t, 0], [u1, ye - t, -W], [u1, ye, -W], [u1, yr, 0]);
}

/** A raised moulding over a round arch: centre [u, y], from radius r to R. */
function archivolt(out, slot, F, u, y, r, R, proud, color, detail, { d = 0 } = {}) {
  const n = pick(detail, 4, 6, 8, 14);
  const at = (i, q) => [u + q * Math.cos((i / n) * Math.PI), y + q * Math.sin((i / n) * Math.PI)];
  for (let i = 0; i < n; i++) {
    quad4(out, slot, F.P(...at(i, r), d + proud), F.P(...at(i, R), d + proud), F.P(...at(i + 1, R), d + proud), F.P(...at(i + 1, r), d + proud), color);
    if (detail < 3) continue;
    quad4(out, slot, F.P(...at(i, R), d + proud), F.P(...at(i, R), d), F.P(...at(i + 1, R), d), F.P(...at(i + 1, R), d + proud), color);
    quad4(out, slot, F.P(...at(i + 1, r), d + proud), F.P(...at(i + 1, r), d), F.P(...at(i, r), d), F.P(...at(i, r), d + proud), color);
  }
}

/** A free-standing wall `t` thick with openings right through it; from afar a plain wall with dark openings. */
function openWall(out, slot, F, [u0, u1], [y0, y1], holes, t, color, detail, { steps = pick(detail, 2, 2, 3, 6), dark = color, darkSlot = 'glass' } = {}) {
  if (detail < 2) return punched(out, slot, F, [u0, u1], [y0, y1], holes, color, detail, { tint: dark, glass: darkSlot });
  pierced(out, slot, F, [u0, u1], [y0, y1], holes.map((h) => ({ ...h, open: true, depth: t })), color, { steps });
  const B = { P: (u, y, d = 0) => F.P(-u, y, -t - d) };
  pierced(out, slot, B, [-u1, -u0], [y0, y1], holes.map((h) => ({ ...h, u: -h.u, open: true, bare: true })).reverse(), color, { steps });
}


const CREAM = rgb('eee5cd'),
  BROWN = rgb('6c5552'),
  DEEP = rgb('574543'),
  SAND = rgb('77605a'),
  WHITE = rgb('ece9e0'),
  ROOF = rgb('85838a'),
  GRANITE = rgb('a3a5a2'),
  RUBBLE = rgb('7f868a'),
  IRON = rgb('24272a'),
  GLASS = rgb('4b565c'),
  DOOR = rgb('4a3533');

const W = 5.945; // half the hall north to south
const D = 6.935; // half its depth east to west
const F1 = 0.65; // ground floor above the west grade
const BELT = [4.66, 5.02];
const CORNICE = 9.12;
const EAVE = 9.76;
const PEAK = 13.2;
const ELL = { x0: -14.43, x1: -W, z0: -2.46, z1: 2.39, eave: 7.88, ridge: 9.1 };

/** An arched window: opening, moulded frame, sill and small panes. */
function arched(out, F, u, low, detail) {
  const hole = { u, half: 0.5, low, high: low + 2.24, rise: 0.5 };
  if (detail < 2) return;
  surround(out, 'trim', F, hole, 0.2, 0.09, BROWN, detail, { sill: 0 });
  fbox(out, 'trim', F, u - 0.76, u + 0.76, low - 0.15, low, 0, 0.16, SAND, { bottom: true });
  sash(out, 'trim', F, hole, detail === 3 ? 4 : 2, detail === 3 ? 4 : 2, -0.13, detail === 3 ? 0.045 : 0.07, WHITE);
}
/** One wall of the hall: two rows of arched windows with the belt course between them. */
function hallWall(out, F, centres, detail, skip = []) {
  const L = F.length;
  const low = 1.77,
    up = 5.93;
  const hole = (u, y) => ({ u, half: 0.5, low: y, high: y + 2.24, rise: 0.5 });
  const lower = centres.filter((_, i) => !skip.includes(i));
  // The frames show brown round the panes from any distance.
  if (detail === 1) for (const [list, y] of [[lower, low], [centres, up]]) for (const u of list) pane(out, 'trim', F, outline({ u, half: 0.72, low: y - 0.15, high: y + 2.46, rise: 0.72 }, 2), 0.05, BROWN);
  const opts = { tint: GLASS, depth: 0.16, proud: detail === 1 ? 0.1 : 0.12, sides: 'trim', sideColor: BROWN };
  punched(out, 'wall', F, [0, L], [F1, BELT[0]], lower.map((u) => hole(u, low)), CREAM, detail, opts);
  punched(out, 'wall', F, [0, L], [BELT[0], CORNICE + 0.05], centres.map((u) => hole(u, up)), CREAM, detail, opts);
  for (const u of lower) arched(out, F, u, low, detail);
  for (const u of centres) arched(out, F, u, up, detail);
}

function hall(out, detail) {
  const [front, south, back, north] = sides(-W, -D, W, D);
  const at = (list, m) => list.map((v) => v + m);
  hallWall(out, front, at([-2.585, 0, 2.585], W), detail, [1]);
  hallWall(out, south, at([-3.32, -1.11, 1.09, 3.28], D), detail);
  hallWall(out, back, at([-2.58, 2.58], W), detail);
  hallWall(out, north, [D - 3.28, D + 3.35], detail);
  const plan = rect(-W, -D, W, D);
  sweep(out, 'granite', plan, detail === 0 ? [[0.03, -1.2], [0.03, F1]] : [[0.06, -1.2], [0.06, F1 - 0.08], [0, F1]], SAND);
  if (detail > 0) sweep(out, 'trim', plan, [[0, BELT[0]], [0.05, BELT[0] + 0.01], [0.05, BELT[1] - 0.01], [0, BELT[1]]], BROWN);
  sweep(out, 'trim', plan, pick(detail, [[0, CORNICE], [0.62, EAVE]], [[0, CORNICE], [0.2, CORNICE + 0.3], [0.58, CORNICE + 0.34], [0.64, EAVE]], ...Array(2).fill([[0, CORNICE], [0.07, CORNICE + 0.03], [0.1, CORNICE + 0.18], [0.2, CORNICE + 0.36], [0.5, CORNICE + 0.38], [0.52, CORNICE + 0.5], [0.64, EAVE]])), BROWN);
  if (detail >= 2)
    for (const F of [front, south, back, north]) {
      const n = Math.round(F.length / (detail === 3 ? 0.42 : 0.84));
      for (let i = 0; i <= n; i++) {
        const u = 0.02 + ((F.length - 0.04) * i) / n;
        fbox(out, 'trim', F, u - 0.08, u + 0.08, CORNICE + 0.2, CORNICE + 0.38, 0.05, 0.42, DEEP, { bottom: true });
      }
    }
  hip(out, 'slate', [-W - 0.64, -D - 0.64, W + 0.64, D + 0.64], EAVE, PEAK, ROOF);
  if (detail >= 2) {
    // The hatch in the north slope.
    abox(out, 'slate', [-4.0, 10.2, -0.45], [-2.95, 11.55, 0.45], ROOF, { bottom: false });
  }
}

/** The portico: Ionic columns, arches on three sides, a pediment and steps round it. */
function portico(out, detail) {
  const z0 = D,
    z1 = D + 2.45;
  const half = 1.45;
  const spring = 3.2,
    top = 4.24;
  if (detail === 0) {
    abox(out, 'trim', [-half, F1, z0 - 0.1], [half, 5.0, z1], BROWN, { bottom: false });
    slabRoof(out, 'slate', facade([0, z0 - 0.1], [0, 1]), 0, 2.85, half + 0.3, 4.95, 5.62, 0.25, ROOF, 'trim', BROWN);
    tri(out, 'trim', [-half - 0.28, 4.8, z1 + 0.12], [half + 0.28, 4.8, z1 + 0.12], [0, 5.5, z1 + 0.12], BROWN);
    abox(out, 'granite', [-2.3, -1.2, z0], [2.3, 0.4, z1 + 1], SAND, { bottom: false });
    return;
  }
  const n = pick(detail, 0, 2, 4, 4);
  for (let i = 0; i < n; i++) {
    const s = ((n - 1 - i) / Math.max(1, n - 1)) * 0.92;
    abox(out, 'granite', [-half - 0.1 - s, -1.2, z0 - 0.05], [half + 0.1 + s, (F1 * (i + 1)) / n, z1 + 0.25 + s], SAND, { bottom: false });
  }
  // Doorway in the hall's wall behind it.
  const front = wallFace([-W, D], [W, D]);
  pane(out, 'trim', front, outline({ u: W, half: 0.86, low: F1, high: 4.12, rise: 0.86 }, detail === 3 ? 7 : 4), 0.05, WHITE);
  flat(out, 'trim', front, W - 0.64, W + 0.64, F1, 3.12, 0.1, DOOR);
  if (detail === 3) {
    for (const s of [-1, 1]) for (const [a, b] of [[0.85, 1.45], [1.6, 2.35], [2.5, 2.98]]) fbox(out, 'trim', front, W + s * 0.32 - 0.2, W + s * 0.32 + 0.2, a, b, 0.09, 0.13, DEEP);
    flat(out, 'glass', front, W - 0.01, W + 0.01, F1, 3.12, 0.11, IRON);
  }
  pane(out, 'glass', front, outline({ u: W, half: 0.62, low: 3.2, high: 3.86, rise: 0.62 }, detail === 3 ? 7 : 4), 0.1, GLASS);
  if (detail >= 2) for (const a of [30, 60, 90, 120, 150]) {
    const c = Math.cos((a * Math.PI) / 180),
      s = Math.sin((a * Math.PI) / 180);
    pane(out, 'trim', front, [[W - 0.03 * s, 3.22], [W + 0.6 * c - 0.02 * s, 3.22 + 0.6 * s], [W + 0.6 * c + 0.02 * s, 3.22 + 0.6 * s], [W + 0.03 * s, 3.22]], 0.12, WHITE);
  }
  // Arched frames between the columns, open on three sides.
  const x = half - 0.42;
  const screen = (F, L) => {
    const hole = { u: L / 2, half: Math.min(0.78, L / 2 - 0.2), low: F1, high: spring + Math.min(0.78, L / 2 - 0.2), rise: Math.min(0.78, L / 2 - 0.2) };
    openWall(out, 'trim', F, [0, L], [F1, top], [hole], 0.22, BROWN, detail, { dark: IRON, darkSlot: 'trim' });
    if (detail >= 2) {
      archivolt(out, 'trim', F, hole.u, spring, hole.half, hole.half + 0.13, 0.04, SAND, detail);
      for (const s of [-1, 1]) fbox(out, 'trim', F, hole.u + s * (hole.half + 0.1) - 0.12, hole.u + s * (hole.half + 0.1) + 0.12, spring - 0.14, spring, 0, 0.07, SAND, { bottom: true });
    }
  };
  screen(wallFace([-x, z1 - 0.18], [x, z1 - 0.18]), 2 * x);
  screen(wallFace([half - 0.18, z1 - 0.3], [half - 0.18, z0]), z1 - 0.3 - z0);
  screen(wallFace([-half + 0.18, z0], [-half + 0.18, z1 - 0.3]), z1 - 0.3 - z0);
  for (const s of [-1, 1])
    for (const z of [z1 - 0.2, z0 + 0.12]) {
      column(out, 'trim', s * (half - 0.2), z, 0.18, F1, top, detail, BROWN, { taper: 0.86, cap: 0.24 });
      if (detail === 3) abox(out, 'trim', [s * (half - 0.2) - 0.25, F1, z - 0.25], [s * (half - 0.2) + 0.25, F1 + 0.1, z + 0.25], BROWN, { bottom: false });
      if (detail >= 2) abox(out, 'trim', [s * (half - 0.2) - 0.26, top - 0.12, z - 0.24], [s * (half - 0.2) + 0.26, top, z + 0.24], SAND);
    }
  if (detail >= 2) quad4(out, 'trim', [-half, top - 0.01, z0], [half, top - 0.01, z0], [half, top - 0.01, z1], [-half, top - 0.01, z1], WHITE);
  // Entablature and gable.
  const plan = rect(-half, z0 - 0.1, half, z1);
  sweep(out, 'trim', plan, detail === 1 ? [[0, top], [0.05, 4.7], [0.3, 4.95]] : [[0, top], [0.02, top + 0.02], [0.02, top + 0.45], [0.12, top + 0.5], [0.12, top + 0.56], [0.28, top + 0.6], [0.32, top + 0.72]], BROWN);
  if (detail === 3)
    for (const F of [wallFace([-half, z1], [half, z1]), wallFace([half, z1], [half, z0]), wallFace([-half, z0], [-half, z1])]) dentils(out, 'trim', F, 0, F.length, top + 0.46, top + 0.58, 0.02, 0.2, 0.22, 0.1, SAND);
  const E = facade([0, z0 - 0.1], [0, 1]);
  slabRoof(out, 'slate', E, 0, z1 - z0 + 0.1 + 0.34, half + 0.36, top + 0.74, 5.66, 0.12, ROOF, 'trim', BROWN);
  const G = wallFace([-half, z1], [half, z1]);
  tri(out, 'trim', G.P(-0.24, top + 0.7, 0.03), G.P(2 * half + 0.24, top + 0.7, 0.03), G.P(half, 5.55, 0.03), DEEP);
  quad4(out, 'trim', G.P(-0.32, top + 0.72, 0.32), G.P(2 * half + 0.32, top + 0.72, 0.32), G.P(2 * half + 0.32, top + 0.72, 0), G.P(-0.32, top + 0.72, 0), BROWN);
}

/** The school wing: two storeys, three bays, pedimented door, hipped end and chimney. */
function wing(out, detail) {
  const { x0, x1, z0, z1, eave, ridge } = ELL;
  const [front, , back, north] = sides(x0, z0, x1, z1);
  const L = front.length;
  const bays = [1.83, 4.28, 6.7];
  const body = (F, centres, door) => {
    const low = centres.filter((_, i) => i !== door).map((u) => ({ u, half: 0.45, low: 1.84, high: 3.31 }));
    const up = centres.map((u) => ({ u, half: 0.45, low: 5.95, high: 7.42 }));
    const opts = { tint: GLASS, depth: 0.14, sides: 'trim', sideColor: BROWN };
    if (detail === 1) for (const h of [...low, ...up]) flat(out, 'trim', F, h.u - 0.57, h.u + 0.57, h.low - 0.14, h.high + 0.1, 0.05, BROWN);
    punched(out, 'wall', F, [0, F.length], [F1, BELT[0]], low, CREAM, detail, opts);
    punched(out, 'wall', F, [0, F.length], [BELT[0], eave - 0.35], up, CREAM, detail, opts);
    if (detail < 2) return;
    for (const h of [...low, ...up]) {
      surround(out, 'trim', F, h, 0.12, 0.06, BROWN, detail, { sill: 0.13 });
      sash(out, 'trim', F, h, detail === 3 ? 4 : 2, detail === 3 ? 4 : 2, -0.11, detail === 3 ? 0.04 : 0.06, WHITE);
    }
  };
  body(front, bays, 1);
  body(back, [L - 6.9, L - 4.4, L - 1.8], -1);
  body(north, [], -1);
  const plan = rect(x0, z0, x1 + 0.3, z1);
  sweep(out, 'granite', plan, detail === 0 ? [[0.03, -1.2], [0.03, F1]] : [[0.06, -1.2], [0.06, F1 - 0.08], [0, F1]], SAND);
  if (detail > 0) sweep(out, 'trim', plan, [[0, BELT[0]], [0.05, BELT[0] + 0.01], [0.05, BELT[1] - 0.01], [0, BELT[1]]], BROWN);
  sweep(out, 'trim', plan, detail < 2 ? [[0, eave - 0.38], [0.35, eave]] : [[0, eave - 0.4], [0.1, eave - 0.34], [0.12, eave - 0.2], [0.28, eave - 0.16], [0.35, eave]], BROWN);
  hip(out, 'slate', [x0 - 0.35, z0 - 0.35, x1 + 4, z1 + 0.35], eave, ridge, ROOF);
  const zc = (z0 + z1) / 2;
  sweep(out, 'wall', rect(x0 + 0.08, zc - 0.62, x0 + 0.7, zc + 0.62), detail < 2 ? [[0, 7.8], [0, 10.97]] : [[0, 7.8], [0, 10.4], [0.06, 10.45], [0.06, 10.75], [0, 10.8], [0, 10.97]], CREAM, { cap: true, capSlot: 'trim', capColor: IRON });
  if (detail === 0) return;
  // The door: pilasters, entablature, pediment, steps.
  const u = bays[1];
  fbox(out, 'trim', front, u - 0.78, u + 0.78, F1, 3.2, 0, 0.14, BROWN);
  flat(out, 'trim', front, u - 0.52, u + 0.52, F1, 2.95, 0.16, DOOR);
  if (detail === 3) for (const s of [-1, 1]) for (const [a, b] of [[0.85, 1.4], [1.55, 2.3], [2.42, 2.82]]) fbox(out, 'trim', front, u + s * 0.25 - 0.17, u + s * 0.25 + 0.17, a, b, 0.15, 0.19, BROWN);
  fbox(out, 'trim', front, u - 0.98, u + 0.98, 3.2, 3.42, 0, 0.3, BROWN, { bottom: true });
  const ped = [[u - 1.04, 3.42], [u, 3.86], [u + 1.04, 3.42]];
  tri(out, 'trim', front.P(...ped[0], 0.3), front.P(...ped[2], 0.3), front.P(...ped[1], 0.3), BROWN);
  for (const [a, b] of [[ped[0], ped[1]], [ped[1], ped[2]]]) quad4(out, 'trim', front.P(...a, 0.3), front.P(...b, 0.3), front.P(...b, 0), front.P(...a, 0), DEEP);
  const n = detail === 1 ? 1 : 3;
  for (let i = 0; i < n; i++) fbox(out, 'granite', front, u - 0.98 - (n - 1 - i) * 0.16, u + 0.98 + (n - 1 - i) * 0.16, -1.2, (0.62 * (i + 1)) / n, 0, 0.75 + (n - 1 - i) * 0.3, SAND);
}

/** The gate of 1842 and the fence along Touro Street, and the granite wall towards the park. */
const GATE = [10.6, 10.7];
const slopeLine = (points) => (t) => points[0] + (points[1] - points[0]) * t;
function grounds(out, detail) {
  const dir = [0.625, -0.781]; // along the street, uphill
  const street = facade([GATE[0], GATE[1]], [dir[0], dir[1]]);
  // The gate: two piers and a pedimented lintel round an arch.
  const hw = 1.95,
    d0 = -0.42,
    d1 = 0.42;
  const gate = { P: (u, y, d) => street.P(u - hw, y, d + d1), length: 2 * hw };
  openWall(out, 'granite', gate, [0, 2 * hw], [-1.4, 3.75], [{ u: hw, half: 1.0, low: 0.05, high: 3.05, rise: 1.0 }], d1 - d0, GRANITE, detail, { dark: IRON, darkSlot: 'trim' });
  for (const s of [-hw, hw]) {
    const q = [street.P(s, -1.4, d0), street.P(s, -1.4, d1), street.P(s, 3.75, d1), street.P(s, 3.75, d0)];
    quad4(out, 'granite', ...(s > 0 ? q.reverse() : q), GRANITE);
  }
  fbox(out, 'granite', street, -hw - 0.22, hw + 0.22, 3.75, 4.05, d0 - 0.2, d1 + 0.2, GRANITE, { bottom: true });
  for (const [d, s] of [[d1 + 0.2, 1], [d0 - 0.2, -1]]) tri(out, 'granite', street.P(-s * (hw + 0.22), 4.05, d), street.P(s * (hw + 0.22), 4.05, d), street.P(0, 4.6, d), GRANITE);
  for (const s of [-1, 1]) quad4(out, 'granite', street.P(s * (hw + 0.22), 4.05, d0 - 0.2), street.P(s * (hw + 0.22), 4.05, d1 + 0.2), street.P(0, 4.6, d1 + 0.2), street.P(0, 4.6, d0 - 0.2), GRANITE);
  if (detail >= 2) {
    for (const s of [-1.35, 1.35]) fbox(out, 'granite', street, s * 1.09 - 0.36, s * 1.09 + 0.36, 2.02, 2.16, d1, d1 + 0.07, GRANITE, { bottom: true });
    for (const s of [-1, 1]) {
      // Iron leaves, one ajar.
      const hinge = street.P(s * 0.98, 0, 0);
      const swing = s > 0 ? 1.15 : 0.0;
      const ax = -s * (street.along[0] * Math.cos(swing) - street.along[1] * Math.sin(swing)),
        az = -s * (street.along[1] * Math.cos(swing) + street.along[0] * Math.sin(swing));
      const leaf = facade([hinge[0], hinge[2]], [ax, az]);
      pickets(out, leaf, 0.03, 0.95, () => 0.15, () => 1.95, detail, detail === 3 ? 0.12 : 0.24);
    }
  }
  fence(out, detail, facade([GATE[0] + dir[0] * hw, GATE[1] + dir[1] * hw], dir), 9.4, slopeLine([-0.1, 0.35]), 4);
  fence(out, detail, facade([GATE[0] - dir[0] * (hw + 13.6), GATE[1] - dir[1] * (hw + 13.6)], dir), 13.6, slopeLine([-0.75, -0.1]), 5);
  // The dark granite wall on the park side, with its piers.
  const corner = [GATE[0] - dir[0] * (hw + 13.6), GATE[1] - dir[1] * (hw + 13.6)];
  const park = facade([corner[0] - 0.8 * 27.6, corner[1] - 0.6 * 27.6], [0.8, 0.6]);
  const wallTop = (u) => 0.55 + (u / 27.6) * -0.1;
  for (const [a, b] of [[0, 11.2], [12.9, 27.6]]) {
    const low = -2.2;
    const p = (u, y, d) => park.P(u, y, d);
    for (const [y0, y1, w, c] of [[low, 0, 0.24, RUBBLE], [0, 0.16, 0.32, GRANITE]]) {
      const A = y0 === low ? () => low : (u) => wallTop(u);
      const B = (u) => wallTop(u) + y1;
      quad4(out, 'granite', p(a, A(a), w), p(b, A(b), w), p(b, B(b), w), p(a, B(a), w), c);
      quad4(out, 'granite', p(b, A(b), -w), p(a, A(a), -w), p(a, B(a), -w), p(b, B(b), -w), c);
      if (y0 !== low) quad4(out, 'granite', p(a, B(a), w), p(b, B(b), w), p(b, B(b), -w), p(a, B(a), -w), c);
    }
    for (const u of [a, (a + b) / 2, b]) pier(out, detail, park.P(u, 0, 0), 0.36, 0.95, RUBBLE, 0.16);
  }
}
/** A square granite post with a low pyramid cap. */
function pier(out, detail, [x, , z], r, Y, color, capH = 0.2) {
  sweep(out, 'granite', rect(x - r, z - r, x + r, z + r), detail < 2 ? [[0, -2.2], [0, Y]] : [[0, -2.2], [0, Y - 0.16], [0.08, Y - 0.14], [0.08, Y]], color);
  const k = detail < 2 ? r : r + 0.08;
  hip(out, 'granite', [x - k, z - k, x + k, z + k], Y, Y + capH, GRANITE, { run: k - 0.02 });
}
/** Iron pickets with two rails between u0 and u1. */
function pickets(out, F, u0, u1, low, high, detail, pitch) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    const w = detail === 3 ? 0.016 : 0.022;
    if (detail === 3) {
      fbox(out, 'trim', F, u - w, u + w, low(u), high(u) - 0.12, -w, w, IRON);
      tri(out, 'trim', F.P(u - 0.035, high(u) - 0.12, 0.02), F.P(u + 0.035, high(u) - 0.12, 0.02), F.P(u, high(u) + 0.06, 0), IRON);
      tri(out, 'trim', F.P(u + 0.035, high(u) - 0.12, -0.02), F.P(u - 0.035, high(u) - 0.12, -0.02), F.P(u, high(u) + 0.06, 0), IRON);
    } else {
      flat(out, 'trim', F, u - w, u + w, low(u), high(u), 0.01, IRON);
      quad4(out, 'trim', F.P(u + w, low(u), -0.01), F.P(u - w, low(u), -0.01), F.P(u - w, high(u), -0.01), F.P(u + w, high(u), -0.01), IRON);
    }
  }
  for (const y of [0.12, 0.86]) {
    const at = (u) => low(u) + (high(u) - low(u)) * y;
    const [a, b, c, e] = [0.025, -0.025].flatMap((d) => [[u0, d], [u1, d]]);
    const p = ([u, d], s) => F.P(u, at(u) + s, d);
    quad4(out, 'trim', p(a, 0), p(b, 0), p(b, 0.05), p(a, 0.05), IRON);
    quad4(out, 'trim', p(e, 0), p(c, 0), p(c, 0.05), p(e, 0.05), IRON);
    quad4(out, 'trim', p(a, 0.05), p(b, 0.05), p(e, 0.05), p(c, 0.05), IRON);
  }
}
/** A run of fence: granite curb that follows the street, posts, iron between them. */
function fence(out, detail, F, L, line, bays) {
  const top = (u) => line(u / L) + 0.45;
  const p = (u, y, d) => F.P(u, y, d);
  for (const s of [1, -1]) {
    const a = s > 0 ? 0 : L,
      b = s > 0 ? L : 0;
    quad4(out, 'granite', p(a, -2.2, 0.18 * s), p(b, -2.2, 0.18 * s), p(b, top(b), 0.18 * s), p(a, top(a), 0.18 * s), GRANITE);
  }
  quad4(out, 'granite', p(0, top(0), 0.18), p(L, top(L), 0.18), p(L, top(L), -0.18), p(0, top(0), -0.18), GRANITE);
  for (let i = 0; i <= bays; i += detail ? 1 : bays) pier(out, detail, F.P((L * i) / bays, 0, 0), 0.19, top((L * i) / bays) + 1.35, GRANITE, 0.14);
  if (detail < 2) return;
  for (let i = 0; i < bays; i++) pickets(out, F, (L * i) / bays + 0.2, (L * (i + 1)) / bays - 0.2, (u) => top(u) + 0.02, (u) => top(u) + 1.25, detail, detail === 3 ? 0.17 : 0.5);
}

function build(out, detail) {
  hall(out, detail);
  portico(out, detail);
  wing(out, detail);
  grounds(out, detail);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const OVER = ['wall', 'granite', 'slate', 'trim', 'glass'];
export const buildSkyline = grown(raw.skyline, 1000, OVER);
export const buildDistrict = grown(raw.district, 4000, OVER);
export const buildStreet = grown(raw.street, 16000, OVER);
export const buildCloseup = grown(raw.closeup, 64000, OVER);
