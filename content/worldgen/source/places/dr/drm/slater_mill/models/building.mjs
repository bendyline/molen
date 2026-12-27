/**
 * Slater Mill, Pawtucket: the timber cotton mill of 1793, lengthened along the Blackstone River in the
 * years after, with its stair tower and belfry; beside it the rubble-stone Wilkinson Mill of 1810 with a
 * brick bell tower, and the red gambrel-roofed Sylvanus Brown House of 1758, which was moved here.
 *
 * Frame (footprint.json): +X runs along the mill towards the dam, +Z faces the raceway and Wilkinson Mill.
 * Plans are the mapped ones; heights are scaled from square-on photographs of the mill's gable (10.2 m
 * wide) and from storey heights in the others. The ground falls to the river, so every wall goes well below
 * the floor. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  siding: { slot: 'wall', graph: 'siding_lap', roughness: 0.9 },
  shingle: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.92 },
  stone: { slot: 'foundation', graph: 'stone', roughness: 0.94 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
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


const YELLOW = rgb('ecd59a'),
  RED = rgb('84474a'),
  WHITE = rgb('efece2'),
  CEDAR = rgb('8b8377'),
  SLATE = rgb('8f9397'),
  RUBBLE = rgb('9d9f9d'),
  BASE = rgb('8a8580'),
  BRICK = rgb('a56f60'),
  GREEN = rgb('3f5a4e'),
  DOME = rgb('dfe4e8'),
  GLASS = rgb('3b454b'),
  DARK = rgb('2a2c2d'),
  MAROON = rgb('6a302f');

const LOW = -4.2; // how far the walls go into the falling ground

/** The four walls and the ridge line of a gabled block of length L and width W behind facade F. */
function block(F, L, W) {
  return {
    L,
    W,
    front: { ...F, length: L },
    back: { P: (u, y, d = 0) => F.P(L - u, y, -W - d), length: L },
    left: { P: (u, y, d = 0) => F.P(-d, y, u - W), length: W },
    right: { P: (u, y, d = 0) => F.P(L + d, y, -u), length: W },
    ridge: { P: (u, y, d = 0) => F.P(u, y, d - W / 2) },
  };
}

/** Small-paned sash windows in white frames, cut into one storey of wall. */
function windows(out, slot, F, span, heights, list, color, detail, { frame = WHITE, bars = [3, 4], depth = 0.12, w = 0.11 } = {}) {
  if (detail === 1) for (const h of list) flat(out, 'trim', F, h.u - h.half - w, h.u + h.half + w, h.low - w, h.high + w, 0.04, frame);
  punched(out, slot, F, span, heights, list, color, detail, { tint: GLASS, depth, proud: detail === 1 ? 0.08 : 0.12, sides: 'trim', sideColor: frame });
  if (detail < 2) return;
  for (const h of list) {
    surround(out, 'trim', F, h, w, 0.04, frame, detail, { sill: detail === 3 ? 0.07 : 0 });
    const [c, r] = detail === 3 ? bars : [2, 2];
    sash(out, 'trim', F, h, c, r, 0.03 - depth, detail === 3 ? 0.035 : 0.05, frame);
  }
}
const even = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
const holes = (us, half, low, high) => us.map((u) => ({ u, half, low, high }));

/** A gable end above the eaves. */
const gable = (out, slot, F, eave, ridge, color, d = 0) => tri(out, slot, F.P(0, eave, d), F.P(F.length, eave, d), F.P(F.length / 2, ridge, d), color);

/** White boards up the corners and along the eaves and rakes of a boarded block. */
function boards(out, B, y, eave, detail, color = WHITE) {
  if (detail < 2) return;
  const w = 0.17;
  for (const F of [B.front, B.back, B.left, B.right])
    for (const u of [0, F.length - w]) fbox(out, 'trim', F, u, u + w, y, eave, 0, 0.035, color);
  for (const F of [B.front, B.back]) fbox(out, 'trim', F, 0, F.length, eave - 0.24, eave, 0, 0.05, color);
  for (const F of [B.front, B.back, B.left, B.right]) fbox(out, 'trim', F, 0, F.length, y - 0.04, y + 0.2, 0, 0.05, color);
}

/** The long strip of roof lights let into a slope: a low shed rising from it. */
function monitor(out, R, W, eave, ridge, u0, u1, side, detail, roof) {
  if (detail < 1) return;
  const h = W / 2;
  const y = (d) => eave + (ridge - eave) * (1 - d / h);
  const a = h * 0.36,
    b = h * 0.16,
    t = 0.42;
  const p = (u, Y, d) => R.P(side > 0 ? u : u, Y, side * d);
  const face = (s, c, pts) => quad4(out, s, ...(side > 0 ? pts : pts.slice().reverse()), c);
  face('trim', WHITE, [p(u0, y(a) + 0.05, a), p(u1, y(a) + 0.05, a), p(u1, y(a) + t + 0.1, a), p(u0, y(a) + t + 0.1, a)]);
  face('shingle', roof, [p(u0, y(a) + t + 0.1, a + 0.1), p(u1, y(a) + t + 0.1, a + 0.1), p(u1, y(b) + 0.14, b), p(u0, y(b) + 0.14, b)]);
  for (const [u, s] of [[u0, 1], [u1, -1]]) {
    const tr = [p(u, y(a), a), p(u, y(a) + t + 0.08, a), p(u, y(b) + 0.1, b)];
    tri(out, 'trim', ...(s * side > 0 ? tr : tr.slice().reverse()), WHITE);
  }
  if (detail < 2) return;
  const n = Math.round((u1 - u0) / (detail === 3 ? 1.15 : 2.3));
  for (const u of even(u0, u1, n)) {
    const q = ((u1 - u0) / n) * 0.42;
    const pts = [p(u - q, y(a) + 0.14, a + 0.02), p(u + q, y(a) + 0.14, a + 0.02), p(u + q, y(a) + t, a + 0.02), p(u - q, y(a) + t, a + 0.02)];
    face('glass', GLASS, pts);
  }
}

/** An open belfry: square base, columns, dome and vane. `y` is where the base starts. */
function belfry(out, x, z, y, s, detail) {
  const n = 8,
    rot = Math.PI / 8;
  const at = (v) => y + v * s;
  if (detail === 0) return lathe(out, 'trim', [x, z], [[at(0), 0.9 * s, 0.9 * s], [at(2.4), 0.9 * s, 0.9 * s], [at(3.5), 0, 0]], 4, DOME, { rotation: Math.PI / 4 });
  lathe(out, 'trim', [x, z], [[at(0), 1.12 * s, 1.12 * s], [at(0.75), 1.12 * s, 1.12 * s], [at(0.8), 1.25 * s, 1.25 * s], [at(0.92), 1.25 * s, 1.25 * s], [at(0.92), 0, 0]], n, WHITE, { rotation: rot });
  if (detail === 1) lathe(out, 'trim', [x, z], [[at(0.92), 0.85 * s, 0.85 * s], [at(2.3), 0.85 * s, 0.85 * s]], n, DARK, { rotation: rot });
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * 2 * Math.PI;
    const [cx, cz] = [x + 0.95 * s * Math.cos(a), z + 0.95 * s * Math.sin(a)];
    lathe(out, 'trim', [cx, cz], [[at(0.92), 0.1 * s, 0.1 * s], [at(2.3), 0.09 * s, 0.09 * s]], pick(detail, 3, 3, 5, 8), WHITE);
    if (detail < 3) continue;
    // Small arches between the columns.
    const b = rot + ((i + 1) / n) * 2 * Math.PI;
    const W = wallFace([x + 0.98 * s * Math.cos(b), z + 0.98 * s * Math.sin(b)], [cx + 0.03 * s * Math.cos(a), cz + 0.03 * s * Math.sin(a)]);
    openWall(out, 'trim', W, [0, W.length], [at(1.85), at(2.34)], [{ u: W.length / 2, half: W.length / 2 - 0.09 * s, low: at(1.85), high: at(2.2), rise: 0.35 * s }], 0.08, WHITE, 3, { steps: 3 });
  }
  if (detail >= 2) lathe(out, 'trim', [x, z], [[at(1.15), 0, 0], [at(1.18), 0.36 * s, 0.36 * s], [at(1.5), 0.24 * s, 0.24 * s], [at(1.72), 0, 0]], 8, DARK);
  lathe(out, 'trim', [x, z], [[at(2.3), 0, 0], [at(2.3), 1.2 * s, 1.2 * s], [at(2.5), 1.2 * s, 1.2 * s], [at(2.55), 1.02 * s, 1.02 * s], [at(2.95), 0.94 * s, 0.94 * s], [at(3.3), 0.7 * s, 0.7 * s], [at(3.55), 0.34 * s, 0.34 * s], [at(3.68), 0.08 * s, 0.08 * s], [at(3.7), 0, 0]], pick(detail, 6, 8, 12, 20), DOME);
  lathe(out, 'trim', [x, z], [[at(3.6), 0.04, 0.04], [at(5.3), 0.025, 0.025]], 4, DARK);
  if (detail >= 2) {
    abox(out, 'trim', [x - 0.55 * s, at(4.7), z - 0.02], [x + 0.55 * s, at(4.76), z + 0.02], DARK);
    abox(out, 'trim', [x + 0.2 * s, at(4.62), z - 0.02], [x + 0.55 * s, at(4.88), z + 0.02], DARK);
    abox(out, 'trim', [x - 0.3 * s, at(4.3), z - 0.02], [x + 0.3 * s, at(4.34), z + 0.02], DARK);
  }
}

/** A pair of green loft doors in a white frame, with the white safety rail the upper ones have. */
function loftDoor(out, F, u, low, high, half, detail, { rail = true, color = GREEN } = {}) {
  if (detail === 0) return flat(out, 'trim', F, u - half, u + half, low, high, 0.1, color);
  fbox(out, 'trim', F, u - half - 0.14, u + half + 0.14, low - 0.14, high + 0.14, 0, 0.06, WHITE);
  flat(out, 'trim', F, u - half, u + half, low, high, 0.08, color);
  if (detail < 2) return;
  flat(out, 'trim', F, u - 0.015, u + 0.015, low, high, 0.1, DARK);
  if (!rail) return;
  const top = low + 0.95;
  for (const y of [low + 0.08, (low + top) / 2, top - 0.06]) fbox(out, 'trim', F, u - half, u + half, y, y + 0.06, 0.09, 0.14, WHITE);
  const n = detail === 3 ? 8 : 5;
  for (const x of even(u - half, u + half, n)) flat(out, 'trim', F, x - 0.03, x + 0.03, low + 0.08, top, 0.125, WHITE);
}

/** The mill itself. */
const MILL = { x0: -24.8, x1: 17.8, z1: -2.4, W: 10.2, eave: 5.9, ridge: 9.55 };
const TOWER = { x0: 1.95, x1: 8.4, z1: 3.0, eave: 8.9, ridge: 11.3 };
function mill(out, detail) {
  const { x0, x1, z1, W, eave, ridge } = MILL;
  const L = x1 - x0;
  const B = block(facade([x0, z1], [1, 0]), L, W);
  const plan = rect(x0, z1 - W, x1, z1);
  const Y = 0.35; // top of the foundation
  const mid = 3.45;
  const lower = [0.95, 2.75],
    upper = [4.05, 5.55];
  const floor = (F, us) => {
    windows(out, 'siding', F, [0, F.length], [Y, mid], holes(us, 0.44, ...lower), YELLOW, detail);
    windows(out, 'siding', F, [0, F.length], [mid, eave], holes(us, 0.44, ...upper), YELLOW, detail);
  };
  const thin = (list) => (detail === 0 ? list.filter((_, i) => i % 2 === 0) : list);
  floor(B.front, [...thin(even(0.4, TOWER.x0 - x0 - 0.3, 12)), ...thin(even(TOWER.x1 - x0 + 0.3, L - 0.4, 4))]);
  floor(B.back, thin(even(0.4, L - 0.4, 19)));
  const gableWall = (F, low, up, top) => {
    windows(out, 'siding', F, [0, W], [Y, mid], holes(low, 0.46, 0.85, 2.7), YELLOW, detail);
    windows(out, 'siding', F, [0, W], [mid, eave], holes(up, 0.46, 4.1, 5.65), YELLOW, detail);
    gable(out, 'siding', F, eave, ridge, YELLOW);
    if (top.length === 0 || detail === 0) return;
    for (const u of top) {
      flat(out, 'trim', F, u - 0.53, u + 0.53, 6.55, 8.05, 0.04, WHITE);
      flat(out, 'glass', F, u - 0.42, u + 0.42, 6.67, 7.93, 0.07, GLASS);
      if (detail === 3) sash(out, 'trim', F, { u, half: 0.42, low: 6.67, high: 7.93 }, 3, 4, 0.08, 0.035, WHITE);
    }
  };
  gableWall(B.left, [W / 2 - 2.3, W / 2 + 2.3], [W / 2 - 2.3, W / 2 + 2.3], []);
  gableWall(B.right, even(0.6, W - 0.6, 3), even(0.6, W - 0.6, 3), [W / 2 - 1.1, W / 2 + 1.1]);
  // Doors one over the other in the north gable.
  loftDoor(out, B.left, W / 2, 0.12, 2.65, 0.6, detail, { rail: false });
  loftDoor(out, B.left, W / 2, 3.35, 5.5, 0.62, detail);
  loftDoor(out, B.left, W / 2, 6.25, 8.35, 0.62, detail);
  if (detail >= 2) {
    flat(out, 'glass', B.left, W / 2 - 0.52, W / 2 + 0.52, 2.12, 2.58, 0.1, GLASS);
    fbox(out, 'stone', B.left, W / 2 - 1.0, W / 2 + 1.0, LOW, 0.1, 0, 0.9, BASE);
    fbox(out, 'trim', B.left, W / 2 + 1.0, W / 2 + 1.55, 1.25, 1.95, 0, 0.05, DARK);
  }
  boards(out, B, Y, eave, detail);
  sweep(out, 'stone', plan, detail < 2 ? [[0.02, LOW], [0.02, Y]] : [[0.06, LOW], [0.06, Y - 0.03], [0, Y]], BASE);
  // The basement on the river end shows windows of its own.
  if (detail >= 2) for (const u of even(0.8, W - 0.8, 3)) {
    fbox(out, 'trim', B.right, u - 0.55, u + 0.55, -1.55, -0.35, 0.05, 0.11, WHITE);
    flat(out, 'glass', B.right, u - 0.43, u + 0.43, -1.45, -0.45, 0.12, GLASS);
  }
  slabRoof(out, 'shingle', B.ridge, -0.18, L + 0.18, W / 2 + 0.3, eave - 0.18, ridge + 0.12, 0.16, CEDAR, 'trim', WHITE);
  const slope = [B.ridge, W, eave + 0.12, ridge + 0.12];
  monitor(out, ...slope, 7.5, TOWER.x0 - x0 - 0.8, 1, detail, CEDAR);
  monitor(out, ...slope, TOWER.x1 - x0 + 0.8, L - 1.2, 1, detail, CEDAR);
  monitor(out, ...slope, 7.5, L - 4, -1, detail, CEDAR);
}

function tower(out, detail) {
  const { x0, x1, z1, eave, ridge } = TOWER;
  const W = x1 - x0;
  const depth = z1 - MILL.z1;
  const back = MILL.z1 - 4.9;
  const L = z1 - back; // the roof runs back into the mill's
  const B = block({ P: (u, y, d = 0) => [x1 + d, y, z1 - u] }, L, W); // its long side faces +X, u runs inwards
  const Y = 0.35;
  const front = B.left;
  const span = [0, depth];
  const rows = [[Y, 3.4, 1.0, 2.75], [3.4, 6.3, 3.95, 5.5], [6.3, eave, 6.75, 8.1]];
  for (const [y0, y1, low, high] of rows) {
    windows(out, 'siding', B.front, span, [y0, y1], holes([1.45, 3.85], 0.42, low, high), YELLOW, detail);
    windows(out, 'siding', B.back, [L - depth, L], [y0, y1], holes([L - 3.85, L - 1.45], 0.42, low, high), YELLOW, detail);
    flat(out, 'siding', front, 0, W, y0, y1, 0, YELLOW);
  }
  // Above the mill's eaves the side walls carry on back to its ridge.
  flat(out, 'siding', B.front, depth, L, MILL.eave - 0.4, eave, 0, YELLOW);
  flat(out, 'siding', B.back, 0, L - depth, MILL.eave - 0.4, eave, 0, YELLOW);
  gable(out, 'siding', front, eave, ridge, YELLOW);
  gable(out, 'siding', B.right, eave, ridge, YELLOW);
  flat(out, 'siding', B.right, 0, W, MILL.eave, eave, 0, YELLOW);
  loftDoor(out, front, W / 2, 0.45, 2.75, 0.62, detail, { rail: false });
  loftDoor(out, front, W / 2, 3.6, 5.75, 0.62, detail);
  loftDoor(out, front, W / 2, 6.6, 8.7, 0.62, detail);
  if (detail >= 2) {
    const w = 0.17;
    for (const [F, us] of [[front, [0, W - w]], [B.front, [0]], [B.back, [L - w]]]) for (const u of us) fbox(out, 'trim', F, u, u + w, Y, eave, 0, 0.035, WHITE);
    for (const [F, a, b] of [[B.front, 0, L], [B.back, 0, L]]) fbox(out, 'trim', F, a, b, eave - 0.24, eave, 0, 0.05, WHITE);
    fbox(out, 'trim', front, 0, W, Y - 0.04, Y + 0.2, 0, 0.05, WHITE);
    fbox(out, 'trim', front, W / 2 - 0.12, W / 2 + 0.12, 10.1, 10.4, 0, 1.5, WHITE, { bottom: true });
    // The footbridge over the raceway to the tower's door.
    fbox(out, 'stone', front, -0.4, W + 0.4, -0.35, 0.3, 0, 2.6, BASE, { bottom: true });
    for (const u of [-0.4, W + 0.3]) fbox(out, 'trim', front, u, u + 0.08, 1.25, 1.31, 0.05, 2.6, DARK, { bottom: true });
    for (const u of [-0.4, W + 0.3]) for (const d of [0.1, 0.9, 1.7, 2.5]) fbox(out, 'trim', front, u, u + 0.06, 0.3, 1.27, d, d + 0.06, DARK);
  }
  sweep(out, 'stone', rect(x0, MILL.z1 - 1, x1, z1), [[0.02, LOW], [0.02, Y]], BASE);
  slabRoof(out, 'shingle', B.ridge, -0.22, L, W / 2 + 0.28, eave - 0.18, ridge + 0.12, 0.16, CEDAR, 'trim', WHITE);
  belfry(out, (x0 + x1) / 2, z1 - 1.75, ridge - 0.55, 1.0, detail);
}

/** Wilkinson Mill: rubble walls three and a half storeys high, a brick tower on the street. */
const DIR = [0.7165, -0.6976]; // along it towards the river
function wilkinson(out, detail) {
  const W = 11.4,
    L = 23.6;
  const start = [-21.3 + DIR[0] * 1.8, 42.3 + DIR[1] * 1.8];
  const B = block(facade(start, DIR), L, W);
  const Y = 0.75; // the street
  const eave = Y + 9.35,
    ridge = Y + 12.6;
  const base = LOW - 0.6;
  const rows = [[Y + 1.0, Y + 2.65], [Y + 3.75, Y + 5.4], [Y + 6.5, Y + 8.15]];
  const thin = (list) => (detail === 0 ? list.filter((_, i) => i % 2 === 0) : list);
  const levels = [[base, Y + 3.2], [Y + 3.2, Y + 5.95], [Y + 5.95, eave]];
  const opts = { depth: 0.3, w: 0.1 };
  const ten = thin(even(0.5, L - 0.5, 10));
  // North side: three full rows and a few cellar lights.
  rows.forEach(([a, b], i) => windows(out, 'stone', B.back, [0, L], levels[i], holes(ten, 0.46, a, b), RUBBLE, detail, opts));
  // South side: two carriage arches in place of the lowest windows by the street.
  const arches = [4.95, 9.55].map((u) => ({ u, half: 1.55, low: Y - 1.75, high: Y + 1.75, rise: 1.55, slot: 'trim', tint: WHITE }));
  const first = [{ u: 1.65, half: 0.46, low: rows[0][0], high: rows[0][1] }, ...arches, ...holes(even(0.5, L - 0.5, 10).slice(5), 0.46, ...rows[0])];
  // The storey is cut in one go; only its plain windows get frames and bars.
  const plain = first.filter((h) => !h.rise);
  if (detail < 2) {
    windows(out, 'stone', B.front, [0, L], levels[0], thin(plain), RUBBLE, detail, opts);
    for (const h of arches) pane(out, 'trim', B.front, outline(h, 2), 0.1, WHITE);
  } else {
    punched(out, 'stone', B.front, [0, L], levels[0], first, RUBBLE, detail, { tint: GLASS, depth: 0.3, steps: detail === 3 ? 7 : 4 });
    for (const h of plain) {
      surround(out, 'trim', B.front, h, 0.1, 0.04, WHITE, detail);
      sash(out, 'trim', B.front, h, detail === 3 ? 3 : 2, detail === 3 ? 4 : 2, -0.27, detail === 3 ? 0.035 : 0.05, WHITE);
    }
  }
  windows(out, 'stone', B.front, [0, L], levels[1], holes(ten, 0.46, ...rows[1]), RUBBLE, detail, opts);
  windows(out, 'stone', B.front, [0, L], levels[2], holes(ten, 0.46, ...rows[2]), RUBBLE, detail, opts);
  // The river end and the street end.
  rows.forEach(([a, b], i) => {
    windows(out, 'stone', B.right, [0, W], levels[i], holes(thin(even(0.8, W - 0.8, 4)), 0.46, a, b), RUBBLE, detail, opts);
    windows(out, 'stone', B.left, [0, W], levels[i], holes(detail ? [W - 1.9] : [], 0.46, a, b), RUBBLE, detail, opts);
  });
  for (const F of [B.left, B.right]) {
    gable(out, 'stone', F, eave, ridge, RUBBLE);
  }
  if (detail > 0) for (const u of [W / 2 - 1.3, W / 2 + 1.3]) {
    flat(out, 'trim', B.right, u - 0.56, u + 0.56, eave + 0.35, eave + 1.75, 0.04, WHITE);
    flat(out, 'glass', B.right, u - 0.45, u + 0.45, eave + 0.46, eave + 1.64, 0.07, GLASS);
  }
  for (const F of [B.front, B.back]) fbox(out, 'trim', F, -0.1, L + 0.1, eave - 0.32, eave, 0, 0.16, WHITE, { bottom: true });
  slabRoof(out, 'shingle', B.ridge, -0.25, L + 0.25, W / 2 + 0.42, eave - 0.1, ridge + 0.14, 0.18, SLATE, 'trim', WHITE);
  monitor(out, B.ridge, W, eave + 0.14, ridge + 0.14, 1.6, L - 1.6, 1, detail, SLATE);
  monitor(out, B.ridge, W, eave + 0.14, ridge + 0.14, 1.6, L - 1.6, -1, detail, SLATE);
  const ch = B.ridge.P(8.2, 0, -0.9);
  if (detail > 0) chimneyAt(out, ch, 0.42, ridge - 1.4, ridge + 1.0, detail);
  if (detail >= 2) {
    for (const h of arches) archivolt(out, 'brick', B.front, h.u, h.high - h.rise, h.half, h.half + 0.36, 0.05, BRICK, detail);
    fbox(out, 'trim', B.front, 13.1, 14.1, Y - 1.75, Y + 0.35, 0, 0.06, WHITE);
    for (const u of [11.9, 16.3, 18.6]) {
      flat(out, 'trim', B.front, u - 0.42, u + 0.42, Y - 0.95, Y + 0.1, 0.03, WHITE);
      flat(out, 'glass', B.front, u - 0.33, u + 0.33, Y - 0.87, Y + 0.02, 0.05, GLASS);
    }
    for (const u of [4.0, 6.5, 8.9, 11.2, 18.4]) {
      flat(out, 'trim', B.back, u - 0.5, u + 0.5, Y - 0.95, Y + 0.08, 0.03, WHITE);
      flat(out, 'glass', B.back, u - 0.4, u + 0.4, Y - 0.86, Y - 0.01, 0.05, GLASS);
    }
  }
  // The brick tower at the street end, half on the building and half before it.
  const tw = 5.0,
    td = 4.4;
  const T = block({ P: (u, y, d = 0) => B.left.P(0.35 + u, y, 1.8 + d) }, tw, td);
  const top = Y + 13.6;
  const corners = [[0, 0], [tw, 0], [tw, -td], [0, -td]].map(([u, d]) => { const p = T.front.P(u, 0, d); return [p[0], p[2]]; });
  const four = [Y + 1.2, Y + 4.1, Y + 7.0, Y + 9.9];
  four.forEach((y, i) => {
    const span = [i === 0 ? base : four[i] - 0.9, i === 3 ? top - 0.5 : four[i + 1] - 0.9];
    const list = (us) => holes(us, 0.46, y, y + 1.6);
    windows(out, 'brick', T.front, [0, tw], span, list([tw / 2]), BRICK, detail, opts);
    windows(out, 'brick', T.right, [0, td], span, list(detail ? [td / 2 - 0.5] : []), BRICK, detail, opts);
    windows(out, 'brick', T.left, [0, td], span, list([]), BRICK, detail, opts);
    flat(out, 'brick', T.back, 0, tw, ...span, 0, BRICK);
  });
  sweep(out, 'trim', corners, detail < 2 ? [[0, top - 0.5], [0.4, top]] : [[0, top - 0.5], [0.08, top - 0.46], [0.1, top - 0.25], [0.34, top - 0.18], [0.4, top]], WHITE, { cap: true, capSlot: 'shingle', capColor: SLATE });
  const c = T.front.P(tw / 2, 0, -td / 2);
  belfry(out, c[0], c[2], top - 0.05, 1.12, detail);
  if (detail >= 2) fbox(out, 'trim', T.front, tw - 1.2, tw - 0.95, Y + 11.7, Y + 12.05, 0, 1.4, WHITE, { bottom: true });
}
function chimneyAt(out, [x, , z], r, y, Y, detail) {
  sweep(out, 'brick', rect(x - r, z - r, x + r, z + r), detail < 2 ? [[0, y], [0, Y]] : [[0, y], [0, Y - 0.3], [0.07, Y - 0.28], [0.07, Y - 0.1], [0, Y]], BRICK, { cap: true, capColor: DARK });
}

/** The Sylvanus Brown House: red clapboards, gambrel roof of old shingles, central chimney. */
function brownHouse(out, detail) {
  const dir = [-0.6968, -0.7172]; // its door side runs from the raceway end north
  const L = 9.45,
    W = 6.45;
  const B = block(facade([-32.3, 4.3], dir), L, W);
  const Y = 1.35,
    eave = Y + 2.75,
    knee = Y + 4.85,
    ridge = Y + 6.05;
  const kneeD = W / 2 - 1.05;
  const low = { depth: 0.1, frame: MAROON, w: 0.08, bars: [3, 4] };
  const win = (us) => holes(us, 0.4, Y + 0.85, Y + 2.3);
  windows(out, 'siding', B.front, [0, L], [Y, eave], win([1.3, 3.55, 8.2]), RED, detail, low);
  windows(out, 'siding', B.back, [0, L], [Y, eave], win([1.6, 4.7, 7.9]), RED, detail, low);
  loftDoor(out, B.front, 6.0, Y + 0.05, Y + 2.25, 0.48, 0, { color: MAROON });
  for (const F of [B.left, B.right]) {
    windows(out, 'siding', F, [0, W], [Y, eave], win(detail ? [1.3, W / 2, W - 1.3] : [W / 2]), RED, detail, low);
    const m = W / 2;
    quad4(out, 'siding', F.P(0, eave), F.P(W, eave), F.P(m + kneeD, knee), F.P(m - kneeD, knee), RED);
    tri(out, 'siding', F.P(m - kneeD, knee), F.P(m + kneeD, knee), F.P(m, ridge), RED);
    if (detail > 0) for (const u of [m - 1.05, m + 1.05]) flat(out, 'glass', F, u - 0.33, u + 0.33, eave + 0.45, eave + 1.65, 0.05, GLASS);
    if (detail === 3) for (const u of [m - 1.05, m + 1.05]) sash(out, 'trim', F, { u, half: 0.33, low: eave + 0.45, high: eave + 1.65 }, 3, 4, 0.06, 0.035, MAROON);
  }
  // Four slopes with a little thickness, open to nothing below.
  const R = B.ridge;
  const t = 0.14,
    o = 0.16;
  const line = [[W / 2 + 0.22, eave - 0.12], [kneeD + 0.06, knee + 0.08], [0, ridge + 0.1]];
  for (const s of [1, -1])
    for (let i = 0; i < 2; i++) {
      const [d0, y0] = line[i],
        [d1, y1] = line[i + 1];
      const q = (p, c, slot) => quad4(out, slot, ...(s > 0 ? p : p.slice().reverse()), c);
      q([R.P(-o, y0, s * d0), R.P(L + o, y0, s * d0), R.P(L + o, y1, s * d1), R.P(-o, y1, s * d1)], CEDAR, 'shingle');
      q([R.P(L + o, y0 - t, s * d0), R.P(-o, y0 - t, s * d0), R.P(-o, y1 - t, s * d1), R.P(L + o, y1 - t, s * d1)], MAROON, 'trim');
      if (i === 0) q([R.P(-o, y0 - t, s * d0), R.P(L + o, y0 - t, s * d0), R.P(L + o, y0, s * d0), R.P(-o, y0, s * d0)], MAROON, 'trim');
      q([R.P(-o, y0 - t, s * d0), R.P(-o, y0, s * d0), R.P(-o, y1, s * d1), R.P(-o, y1 - t, s * d1)], MAROON, 'trim');
      q([R.P(L + o, y0, s * d0), R.P(L + o, y0 - t, s * d0), R.P(L + o, y1 - t, s * d1), R.P(L + o, y1, s * d1)], MAROON, 'trim');
    }
  const corners = [[0, 0], [L, 0], [L, -W], [0, -W]].map(([u, d]) => { const p = B.front.P(u, 0, d); return [p[0], p[2]]; });
  sweep(out, 'stone', corners, [[0.05, -2.2], [0.05, Y]], BASE);
  const c = B.ridge.P(L * 0.45, 0, 0);
  sweep(out, 'brick', [[-0.95, -0.55], [0.95, -0.55], [0.95, 0.55], [-0.95, 0.55]].map(([u, d]) => { const p = B.ridge.P(L * 0.45 + u, 0, d); return [p[0], p[2]]; }), detail < 2 ? [[0, ridge - 1], [0, ridge + 1.35]] : [[0, ridge - 1], [0, ridge + 0.95], [0.1, ridge + 1.0], [0.1, ridge + 1.18], [0.04, ridge + 1.2], [0.04, ridge + 1.35]], BRICK, { cap: true, capColor: DARK });
  if (detail >= 2) {
    fbox(out, 'stone', B.front, 4.9, 7.1, -1, Y - 0.05, 0, 1.0, BASE);
    fbox(out, 'stone', B.front, 4.7, 7.3, -1, Y - 0.25, 0, 1.35, BASE);
    for (const u of [5.0, 6.98]) {
      fbox(out, 'trim', B.front, u, u + 0.04, Y + 0.85, Y + 0.9, 0, 1.0, DARK);
      for (const d of [0.05, 0.5, 0.94]) fbox(out, 'trim', B.front, u, u + 0.04, Y - 0.05, Y + 0.87, d, d + 0.04, DARK);
    }
  }
}

function build(out, detail) {
  mill(out, detail);
  tower(out, detail);
  wilkinson(out, detail);
  brownHouse(out, detail);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const OVER = ['siding', 'stone', 'brick', 'shingle', 'trim', 'glass'];
export const buildSkyline = grown(raw.skyline, 1000, OVER);
export const buildDistrict = grown(raw.district, 4000, OVER);
export const buildStreet = grown(raw.street, 16000, OVER);
export const buildCloseup = grown(raw.closeup, 64000, OVER);
