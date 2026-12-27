/**
 * Old Fort Niagara, at the mouth of the Niagara River on Lake Ontario: the French Castle of 1726, a stone
 * fort in the shape of a large house with a gun deck under its roof; the bakehouse beside it; two square
 * redoubts of 1770 with overhanging timber tops; the long provisions storehouse, the powder magazine and
 * the log trading post; the Gate of the Five Nations with its bridge; and the walls: the sea wall, the
 * stone wall over the river and the brick scarp of the land front.
 *
 * Frame (footprint.json): +X runs from the parade to the land front, about east, +Z about south, Y = 0 is
 * 83.5 m above sea level. Buildings follow the map; the walls follow a public-domain air photograph (USDA
 * NAIP) and lidar heights (USGS 3DEP). The ramparts, ditch and ravelin are the World's own ground, graded
 * to the lidar; behind each wall the model carries a shoulder of turf that meets it. One recipe draws four
 * levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone', roughness: 0.95 },
  shingle: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.93 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  turf: { slot: 'foundation', graph: 'stucco', roughness: 1 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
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

/** A turned stone urn or ball finial. */
function urn(out, slot, x, y, z, h, detail, color) {
  const r = h * 0.24;
  if (detail < 2) return lathe(out, slot, [x, z], [[y, r * 0.8, r * 0.8], [y + h * 0.55, r, r], [y + h, 0, 0]], 4, color, { rotation: Math.PI / 4 });
  lathe(out, slot, [x, z], [
    [y, r * 0.8, r * 0.8],
    [y + h * 0.12, r * 0.45, r * 0.45],
    [y + h * 0.3, r * 0.6, r * 0.6],
    [y + h * 0.55, r, r],
    [y + h * 0.68, r * 0.5, r * 0.5],
    [y + h, 0, 0],
  ], pick(detail, 4, 4, 5, 8), color);
}

/** A chimney stack with its cap. */
function chimney(out, slot, x0, z0, x1, z1, y, Y, color, detail, { trim = slot, trimColor = color } = {}) {
  sweep(out, slot, rect(x0, z0, x1, z1), [[0, y], [0, Y]], color, { cap: true });
  if (detail >= 2) sweep(out, trim, rect(x0, z0, x1, z1), [[0.02, Y - 0.45], [0.12, Y - 0.35], [0.12, Y - 0.1], [0, Y - 0.05]], trimColor);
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


const STONE = rgb('b9ad98'),
  PALE = rgb('d0c8b6'),
  WALL = rgb('a89f8e'),
  SEA = rgb('a19a8d'),
  RENDER = rgb('9d927f'),
  GREY = rgb('8f8a80'),
  BRICK = rgb('b57a62'),
  TURF = rgb('8d9d63'),
  WOOD = rgb('6f665b'),
  DARK = rgb('3b3733'),
  LOG = rgb('7b7064'),
  IRON = rgb('33373a'),
  GLASS = rgb('343a3c'),
  WHITE = rgb('ebe8df'),
  RED = rgb('a83a3e'),
  BLUE = rgb('35446d');

const even = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);

/** The four walls and the ridge line of a block of length L and width W behind facade F. */
function block(F, L, W) {
  return {
    front: { P: F.P, length: L },
    back: { P: (u, y, d = 0) => F.P(L - u, y, -W - d), length: L },
    left: { P: (u, y, d = 0) => F.P(-d, y, u - W), length: W },
    right: { P: (u, y, d = 0) => F.P(L + d, y, -u), length: W },
    ridge: { P: (u, y, d = 0) => F.P(u, y, d - W / 2) },
  };
}
/** The plan corners of a block, `d` outside its walls. */
const corners = (F, L, W, d = 0) => [[-d, d], [L + d, d], [L + d, -W - d], [-d, -W - d]].map(([u, v]) => { const p = F.P(u, 0, v); return [p[0], p[2]]; });

/** Openings in a stone wall with pale dressed stones round them and bars or boards inside. */
function openings(out, F, span, heights, list, color, detail, { frame = PALE, bars = [3, 4], slot = 'stone', deep = 0.28 } = {}) {
  punched(out, slot, F, span, heights, detail === 0 ? (F.length > 28 ? list.filter((_, i) => i % 2 === 0) : []) : list, color, detail, { tint: GLASS, depth: deep, steps: detail === 3 ? 6 : 3 });
  if (detail < 2) return;
  for (const h of list) {
    if (frame) surround(out, 'stone', F, h, 0.2, 0.035, frame, detail);
    if (detail === 3 && !h.slot && bars) sash(out, 'timber', F, h, bars[0], bars[1], -deep + 0.03, 0.045, DARK);
  }
}

/** A hipped shingle roof over a block: eaves `o` outside the walls, soffit closed. */
function hipped(out, F, L, W, y, top, o, color, { flat: cut = Math.min(L, W) / 2 + o - 0.05, slot = 'shingle', edge = WOOD, plain = false } = {}) {
  const plan = corners(F, L, W, o);
  sweep(out, slot, plan, [[0, y], [-cut, top]], color, { cap: true });
  sweep(out, 'timber', corners(F, L, W, 0), plain ? [[0, y], [o, y]] : [[0, y - 0.14], [o, y - 0.14], [o, y]], edge);
}

/** The French Castle. Its front looks over the parade; the lake is behind it. */
function castle(out, detail) {
  const L = 29.5,
    W = 15.2;
  const F = wallFace([-76.5, -38.9], [-52.7, -56.3]);
  const B = block(F, L, W);
  const y0 = 0.15,
    mid = y0 + 3.35,
    eave = y0 + 6.7,
    knee = y0 + 8.7,
    top = y0 + 10.5;
  const bays = [0.07, 0.171, 0.283, 0.387, 0.477, 0.558, 0.675, 0.784, 0.903].map((t) => t * L);
  const win = (us, low) => us.map((u) => ({ u, half: 0.5, low, high: low + 1.65 }));
  const door = (u, half = 0.55, high = 2.75) => ({ u, half, low: y0 + 0.02, high: y0 + high, slot: 'timber', tint: DARK });
  const ground = win(bays, y0 + 0.95);
  for (const i of [1, 4, 7]) ground[i] = door(bays[i], i === 4 ? 0.65 : 0.55, i === 4 ? 2.95 : 2.7);
  openings(out, B.front, [0, L], [-1.6, mid], ground, STONE, detail);
  openings(out, B.front, [0, L], [mid, eave], win(bays, y0 + 4.2), STONE, detail);
  const rear = even(0.8, L - 0.8, 8);
  openings(out, B.back, [0, L], [-1.6, mid], win(rear, y0 + 1.1), STONE, detail);
  openings(out, B.back, [0, L], [mid, eave], win(rear, y0 + 4.2), STONE, detail);
  for (const f of [B.left, B.right]) {
    openings(out, f, [0, W], [-1.6, mid], win([4.6, 10.6], y0 + 1.1), STONE, detail);
    openings(out, f, [0, W], [mid, eave], win([4.6, 10.6], y0 + 4.2), STONE, detail);
  }
  if (detail >= 2) {
    // The royal arms over the main door, blue on a dark board.
    fbox(out, 'timber', B.front, bays[4] - 0.38, bays[4] + 0.38, y0 + 3.05, y0 + 4.05, 0, 0.1, DARK, { bottom: true });
    flat(out, 'timber', B.front, bays[4] - 0.3, bays[4] + 0.3, y0 + 3.12, y0 + 3.98, 0.12, BLUE);
  }
  // The roof: a steep lower slope over the gun deck, then a flatter hip.
  const o = 0.55;
  sweep(out, 'shingle', corners(F, L, W, o), [[0, eave - 0.02], [-1.9, knee], [-7.3, top]], GREY, { cap: true });
  sweep(out, 'timber', corners(F, L, W), [[0, eave - 0.2], [o, eave - 0.2], [o, eave - 0.02]], WOOD);
  if (detail >= 2) sweep(out, 'timber', corners(F, L, W, o - 1.86), [[0, knee - 0.06], [0.12, knee - 0.04], [0.1, knee + 0.1], [-0.05, knee + 0.1]], WOOD);
  if (detail > 0) {
    const gunports = (f, us) => {
      for (const u of us) dormer(out, f, u, eave + 0.18, 0.42, detail);
    };
    gunports(B.front, [0.06, 0.162, 0.276, 0.391, 0.482, 0.552, 0.671, 0.781, 0.897].map((t) => t * L));
    gunports(B.back, even(0.4, L - 0.4, 9));
    gunports(B.left, even(0.8, W - 0.8, 4));
    gunports(B.right, even(0.8, W - 0.8, 4));
  }
  const stack = (u, d, w, l, Y) => {
    const plan = [[u - w, d + l], [u + w, d + l], [u + w, d - l], [u - w, d - l]].map(([a, b]) => { const p = F.P(a, 0, b); return [p[0], p[2]]; });
    sweep(out, 'stone', plan, detail < 2 ? [[0, eave - 0.5], [0, Y]] : [[0, eave - 0.5], [0, Y - 0.5], [0.09, Y - 0.42], [0.09, Y - 0.12], [0, Y]], STONE, { cap: true, capColor: DARK });
  };
  for (const t of [0.05, 0.36, 0.615, 0.965]) stack(t * L, -0.75, 0.58, 0.55, y0 + 11.9);
  for (const t of [0.3, 0.64]) stack(t * L, -W + 0.75, 0.55, 0.5, y0 + 11.6);
  stack(L - 0.7, -W + 4.4, 0.5, 0.6, y0 + 11.9);
  stack(L - 0.7, -W + 0.8, 0.5, 0.55, y0 + 11.9);
  stack(0.7, -W + 3.2, 0.5, 0.62, y0 + 12.2);
}

/** A boarded gun port standing out of the lower roof slope: shutters, cheeks and a small hipped hood. */
function dormer(out, F, u, y, d, detail) {
  const w = 0.62,
    h = 1.35,
    back = d - 1.75;
  const p = (x, Y, v) => F.P(u + x, Y, v);
  quad4(out, 'timber', p(-w, y, d), p(w, y, d), p(w, y + h, d), p(-w, y + h, d), WOOD);
  for (const s of [1, -1]) {
    const flip = (l) => (s > 0 ? l : l.slice().reverse());
    quad4(out, 'timber', ...flip([p(s * w, y, d), p(s * w, y, d - 0.3), p(s * w, y + h, back), p(s * w, y + h, d)]), WOOD);
    quad4(out, 'shingle', ...flip([p(s * (w + 0.14), y + h - 0.04, d + 0.14), p(s * (w + 0.14), y + h - 0.04, back), p(0, y + h + 0.42, back - 0.35), p(0, y + h + 0.42, d - 0.3)]), GREY);
  }
  tri(out, 'shingle', p(-w - 0.14, y + h - 0.04, d + 0.14), p(w + 0.14, y + h - 0.04, d + 0.14), p(0, y + h + 0.42, d - 0.3), GREY);
  if (detail === 1) return;
  flat(out, 'glass', F, u - 0.36, u + 0.36, y + 0.32, y + 1.15, d + 0.02, DARK);
  if (detail === 3) {
    flat(out, 'timber', F, u - 0.03, u + 0.03, y + 0.32, y + 1.15, d + 0.035, WOOD);
    fbox(out, 'timber', F, u - 0.66, u + 0.66, y - 0.06, y + 0.04, d - 0.1, d + 0.12, WOOD, { bottom: true });
  }
}

/** A small stone house with a hipped roof: the bakehouse and the store behind the castle's corner. */
function hut(out, F, L, W, y0, eave, top, holes, stack, detail) {
  const B = block(F, L, W);
  openings(out, B.front, [0, L], [y0 - 1.6, eave], holes, STONE, detail);
  const small = (us) => us.map((u) => ({ u, half: 0.4, low: y0 + 0.95, high: y0 + 2.0 }));
  openings(out, B.back, [0, L], [y0 - 1.6, eave], detail ? small([L * 0.3, L * 0.7]) : [], STONE, detail);
  for (const f of [B.left, B.right]) openings(out, f, [0, W], [y0 - 1.6, eave], detail ? small([W / 2]) : [], STONE, detail);
  hipped(out, F, L, W, eave + 0.08, top, 0.4, GREY, { plain: detail === 0 });
  if (stack) {
    const c = B.ridge.P(L * stack, 0, 0);
    chimney(out, 'stone', c[0] - 0.55, c[2] - 0.55, c[0] + 0.55, c[2] + 0.55, top - 1.2, top + 0.95, STONE, detail, { trimColor: PALE });
  }
}

/** A redoubt: two storeys of stone, an open timber gallery, a broad pyramid of shingles over it. */
function redoubt(out, F, L, W, y0, gate, detail) {
  const B = block(F, L, W);
  const top = y0 + 7.4;
  const f1 = y0 + 4.45;
  const upper = [2.0, L - 2.0].map((u) => ({ u, half: 0.42, low: y0 + 4.75, high: y0 + 5.75, rise: 0.12 }));
  const slits = (us) => us.map((u) => ({ u, half: 0.12, low: y0 + 1.4, high: y0 + 2.5 }));
  const hole = gate
    ? { u: L / 2, half: 1.45, low: y0 - 0.05, high: y0 + 4.1, rise: 1.45, slot: 'timber', tint: DARK, depth: 0.9 }
    : { u: L / 2, half: 0.6, low: y0, high: y0 + 2.3, slot: 'timber', tint: DARK, depth: 0.4 };
  const front = gate ? [...slits([1.5]), hole, ...slits([L - 1.5])] : [...upper.slice(0, 1).map((h) => ({ ...h, low: y0 + 1.1, high: y0 + 2.2 })), hole, ...upper.slice(1).map((h) => ({ ...h, low: y0 + 1.1, high: y0 + 2.2 }))];
  openings(out, B.front, [0, L], [y0 - 2, f1], front, STONE, detail, { deep: 0.4 });
  openings(out, B.front, [0, L], [f1, top], upper, STONE, detail, { deep: 0.4 });
  for (const f of [B.back, B.left, B.right]) {
    openings(out, f, [0, f.length], [y0 - 2, f1], detail >= 2 ? slits([2, f.length / 2, f.length - 2]) : [], STONE, detail, { deep: 0.4 });
    openings(out, f, [0, f.length], [f1, top], [2.4, f.length - 2.4].map((u) => ({ ...upper[0], u })), STONE, detail, { deep: 0.4 });
  }
  if (gate && detail > 0) {
    // The low pediment over the gate arch, on flat pilasters.
    const v = F.P;
    const y = y0 + 5.5;
    const m = L / 2;
    if (detail >= 2) {
      for (const s of [-1, 1]) fbox(out, 'stone', F, m + s * 2.0 - 0.34, m + s * 2.0 + 0.34, y0 - 0.6, y, 0, 0.16, PALE);
      beam(out, 'stone', v(m - 2.75, y + 0.05, 0.12), v(m, y + 1.05, 0.12), 0.26, 0.26, PALE);
      beam(out, 'stone', v(m + 2.75, y + 0.05, 0.12), v(m, y + 1.05, 0.12), 0.26, 0.26, PALE);
      fbox(out, 'stone', F, m - 2.8, m + 2.8, y - 0.12, y + 0.12, 0, 0.24, PALE, { bottom: true });
    }
    fbox(out, 'timber', F, m - 0.5, m + 0.5, y0 + 3.0, y0 + 4.35, -0.4, 0.05, DARK, { bottom: true });
    flat(out, 'timber', F, m - 0.36, m + 0.36, y0 + 3.15, y0 + 4.2, 0.08, WHITE);
  }
  // Parapet and gallery: a dark gap under the eaves with posts, and hinged boards hanging out over the wall.
  const eave = top + 1.35;
  if (detail >= 2) sweep(out, 'stone', corners(F, L, W), [[0, top - 0.32], [0.1, top - 0.3], [0.1, top], [-0.45, top]], PALE);
  sweep(out, 'timber', corners(F, L, W, -0.45), [[0, top - 0.05], [0, eave]], DARK);
  if (detail >= 2) {
    for (const f of [B.front, B.back, B.left, B.right]) {
      const n = detail === 3 ? 7 : 4;
      for (const u of even(0, f.length, n)) fbox(out, 'timber', f, u - 0.11, u + 0.11, top - 0.05, eave, -0.4, -0.16, WOOD);
      const [a, b] = [0.3, f.length - 0.3];
      // The boards.
      quad4(out, 'timber', f.P(a, top + 0.42, 0.75), f.P(b, top + 0.42, 0.75), f.P(b, top + 0.9, -0.2), f.P(a, top + 0.9, -0.2), WOOD);
      quad4(out, 'timber', f.P(b, top + 0.36, 0.75), f.P(a, top + 0.36, 0.75), f.P(a, top + 0.84, -0.2), f.P(b, top + 0.84, -0.2), DARK);
    }
  }
  const o = 1.2;
  hipped(out, F, L, W, eave, y0 + 11.4, o, GREY, { flat: Math.min(L, W) / 2 + o - 0.12, plain: detail === 0 });
  const c = F.P(L / 2, 0, -W / 2);
  if (detail >= 2) urn(out, 'timber', c[0], y0 + 11.3, c[2], 1.1, detail, DARK);
  const q = F.P(gate ? 2.1 : L / 2 + 0.6, 0, gate ? -W + 2.6 : -2.4);
  chimney(out, 'brick', q[0] - 0.55, q[2] - 0.4, q[0] + 0.55, q[2] + 0.4, eave, y0 + (gate ? 11.7 : 12.6), rgb('7d5f52'), detail);
}

/** A gabled building: stone storehouse, rendered magazine or log trading post. */
function gabled(out, F, L, W, y0, eave, ridge, { color, slot = 'stone', front = [], back = [], ends = [], over = 0.35, frame = null }, detail) {
  const B = block(F, L, W);
  const o = { frame, slot };
  openings(out, B.front, [0, L], [y0 - 1.6, eave], front, color, detail, o);
  openings(out, B.back, [0, L], [y0 - 1.6, eave], back, color, detail, o);
  for (const f of [B.left, B.right]) {
    flat(out, slot, f, 0, W, y0 - 1.6, eave, 0, color);
    tri(out, slot, f.P(0, eave), f.P(W, eave), f.P(W / 2, ridge), color);
    if (detail > 0) for (const [u, low, high] of ends) {
      flat(out, 'timber', f, u - 0.62, u + 0.62, low - 0.1, high + 0.1, 0.03, WOOD);
      flat(out, 'glass', f, u - 0.5, u + 0.5, low, high, 0.06, GLASS);
    }
  }
  const slope = (ridge - eave) / (W / 2);
  slabRoof(out, 'shingle', B.ridge, -over, L + over, W / 2 + 0.4, eave - 0.4 * slope + 0.06, ridge + 0.12, 0.16, GREY, 'timber', WOOD);
  return B;
}

function yard(out, detail) {
  const win = (us, low, h = 1.15, half = 0.5) => us.map((u) => ({ u, half, low, high: low + h }));
  const door = (u, y) => ({ u, half: 0.6, low: y, high: y + 2.1, slot: 'timber', tint: WOOD });
  // Provisions storehouse, its long front to the parade.
  {
    const y0 = -0.1,
      F = wallFace([17.9, 70], [38.8, 34.9]);
    const G = { P: (u, y, d = 0) => F.P(u, y, d) };
    const front = [...win([2.5, 5.2, 7.9], y0 + 0.9), door(10.8, y0), ...win([13.6, 16.2], y0 + 0.9), door(19.2, y0), ...win([22, 24.7, 27.4], y0 + 0.9), door(30.2, y0), ...win([33, 35.8, 38.4], y0 + 0.9)];
    const B = gabled(out, G, 40.9, 8.2, y0, y0 + 2.75, y0 + 7.9, { color: STONE, front, back: win(even(1, 40, 7), y0 + 0.9), ends: [[2.6, y0 + 0.9, y0 + 2.4], [5.6, y0 + 0.9, y0 + 2.4], [2.9, y0 + 3.7, y0 + 5.1], [5.3, y0 + 3.7, y0 + 5.1]], frame: PALE }, detail);
    if (detail > 0) for (const u of [15.5, 34.6]) {
      const c = B.ridge.P(u, 0, 0);
      chimney(out, 'stone', c[0] - 0.6, c[2] - 0.6, c[0] + 0.6, c[2] + 0.6, y0 + 6.4, y0 + 9.2, STONE, detail, { trimColor: PALE });
      // A long shed dormer beside it.
      if (u < 20) continue;
      const w = 2.1,
        y = y0 + 4.2,
        h = 1.5;
      const at = (x, Y, d) => B.ridge.P(37 + x, Y, d);
      quad4(out, 'timber', at(-w, y, 2.9), at(w, y, 2.9), at(w, y + h, 2.9), at(-w, y + h, 2.9), WOOD);
      quad4(out, 'shingle', at(-w - 0.15, y + h, 3.1), at(w + 0.15, y + h, 3.1), at(w + 0.15, y0 + 7.6, 0.4), at(-w - 0.15, y0 + 7.6, 0.4), GREY);
      for (const s of [1, -1]) tri(out, 'timber', ...((l) => (s > 0 ? l : l.reverse()))([at(s * w, y, 2.9), at(s * w, y0 + 7.55, 0.42), at(s * w, y + h, 2.9)]), WOOD);
      if (detail >= 2) for (const x of [-1.3, 0, 1.3]) {
        quad4(out, 'glass', at(x - 0.5, y + 0.25, 2.93), at(x + 0.5, y + 0.25, 2.93), at(x + 0.5, y + 1.3, 2.93), at(x - 0.5, y + 1.3, 2.93), GLASS);
      }
    }
  }
  // Powder magazine: plain rendered walls, no windows.
  {
    const y0 = 0,
      F = wallFace([-0.3, 52.9], [13.5, 60.2]);
    const G = { P: (u, y, d = 0) => F.P(15.6 - u, y, -d) }; // the parade is behind this line
    const front = [{ u: 13.2, half: 0.6, low: y0, high: y0 + 2.1, slot: 'timber', tint: DARK }];
    gabled(out, G, 15.6, 8.7, y0, y0 + 5.3, y0 + 8.3, { color: RENDER, front }, detail);
    if (detail >= 2) {
      fbox(out, 'timber', G, 7.0, 7.9, y0 + 2.5, y0 + 3.6, 0, 0.1, DARK, { bottom: true });
      flat(out, 'timber', G, 7.1, 7.8, y0 + 2.6, y0 + 3.5, 0.12, BLUE);
    }
  }
  // Trading post: squared logs, with the courses drawn up close.
  {
    const y0 = -0.2,
      F = wallFace([-20.8, 40.9], [-4.4, 50.6]);
    const L = 19.1;
    const G = { P: (u, y, d = 0) => F.P(L - u, y, -d) };
    const front = [...win([2.2, 5.2], y0 + 1), door(7.8, y0), ...win([10.5], y0 + 1), door(13.2, y0), ...win([16.4], y0 + 1)];
    const B = gabled(out, G, L, 8.2, y0, y0 + 2.6, y0 + 6.1, { color: LOG, slot: 'timber', front, back: win([4, 9.5, 15], y0 + 1), ends: [[4.1, y0 + 0.9, y0 + 2.1]] }, detail);
    if (detail === 3) for (const f of [B.front, B.back, B.left, B.right]) for (let y = y0 + 0.35; y < y0 + 2.5; y += 0.42) {
      const cuts = f === B.front ? [[0, 1.6], [2.8, 4.6], [5.8, 7.1], [8.5, 9.9], [11.1, 12.5], [13.9, 15.8], [17, L]] : f === B.back ? [[0, 3.4], [4.6, 8.9], [10.1, 14.4], [15.6, L]] : [[0, 3.4], [4.8, 8.2]];
      for (const [a, b] of cuts) flat(out, 'timber', f, a, b, y, y + 0.07, 0.015, rgb('b3a893'));
    }
    const c = B.ridge.P(12.6, 0, 0);
    if (detail > 0) chimney(out, 'stone', c[0] - 0.6, c[2] - 0.6, c[0] + 0.6, c[2] + 0.6, y0 + 4.6, y0 + 7.2, STONE, detail, { trimColor: PALE });
  }
}

/** The Gate of the Five Nations: a small stone tower over the ditch with its timber bridge. */
function gate(out, detail) {
  const F = wallFace([61, 61], [68.6, 64.7]);
  const L = 8.45,
    W = 6.4,
    y0 = 0.1;
  const B = block(F, L, W);
  const eave = y0 + 5.1,
    ridge = y0 + 6.3;
  const hole = (u) => ({ u, half: 1.15, low: y0 - 0.05, high: y0 + 2.7, slot: 'timber', tint: DARK, depth: 0.7 });
  for (const f of [B.front, B.back]) {
    openings(out, f, [0, L], [-4.6, eave], [hole(L / 2)], STONE, detail);
    tri(out, 'stone', f.P(0, eave), f.P(L, eave), f.P(L / 2, ridge), STONE);
    if (detail >= 2) {
      fbox(out, 'timber', f, L / 2 - 1.5, L / 2 + 1.5, y0 + 3.55, y0 + 3.95, 0, 0.35, WOOD, { bottom: true });
      fbox(out, 'timber', f, L / 2 - 0.45, L / 2 + 0.45, y0 + 4.2, y0 + 5.3, 0, 0.1, DARK, { bottom: true });
      flat(out, 'timber', f, L / 2 - 0.35, L / 2 + 0.35, y0 + 4.3, y0 + 5.2, 0.12, BLUE);
    }
  }
  for (const f of [B.left, B.right]) openings(out, f, [0, W], [-4.6, eave], detail ? [{ u: W / 2, half: 0.35, low: y0 + 3.2, high: y0 + 4.1 }] : [], STONE, detail);
  slabRoof(out, 'shingle', { P: (u, y, d = 0) => F.P(L / 2 - d, y, 0.35 - u) }, 0, W + 0.7, L / 2 + 0.35, eave + 0.02, ridge + 0.16, 0.18, GREY, 'timber', WOOD);
  // The bridge bends round to the road.
  const p = F.P(L / 2, 0, 0.1);
  const line = [[p[0], p[2], y0], [62.4, 70, 0], [62.8, 76, -0.2], [66, 81.5, -0.45], [72.4, 85.6, -0.7]];
  const w = 1.55;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const l = Math.hypot(dx, dz);
    const D = { P: (u, y, d = 0) => { const t = u / l; return [a[0] + dx * t - (dz / l) * d, y + a[2] + (b[2] - a[2]) * t, a[1] + dz * t + (dx / l) * d]; } };
    fbox(out, 'timber', D, -0.3, l + 0.3, -0.3, 0.02 + i * 0.004, -w, w, WOOD, { bottom: true });
    if (detail < 2) continue;
    for (const s of [-1, 1]) {
      for (const y of [0.5, 1.0]) fbox(out, 'timber', D, 0, l, y, y + 0.1, s * (w - 0.1) - 0.05, s * (w - 0.1) + 0.05, WOOD, { bottom: true });
      const n = Math.max(1, Math.round(l / (detail === 3 ? 1.9 : 3.8)));
      for (let k = 0; k <= n; k++) fbox(out, 'timber', D, (k * (l - 0.14)) / n, (k * (l - 0.14)) / n + 0.14, 0, 1.15, s * (w - 0.1) - 0.08, s * (w - 0.1) + 0.08, WOOD);
      fbox(out, 'timber', D, l / 2 - 0.15, l / 2 + 0.15, -5, -0.3, s * (w - 0.35) - 0.15, s * (w - 0.35) + 0.15, WOOD);
    }
  }
}

/** Points of a line moved `d` to the side its outer face looks to. */
function shifted(line, d) {
  const dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  return line.map((p, i) => {
    const a = dir(line[Math.max(0, i - 1)], line[Math.max(1, i)]),
      b = dir(line[Math.min(line.length - 2, i)], line[Math.min(line.length - 1, i + 1)]);
    const k = (Array.isArray(d) ? d[i] : d) / Math.max(0.4, 1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

/**
 * A wall along points [x, z, top, ground behind it, width of its shoulder]: outer face down to `foot`, coping, inner face, then a
 * shoulder of turf `width` deep that dips into the World's ground.
 */
function wallLine(out, points, { slot, color, cope, thick, foot, width, batter = 0 }, detail) {
  const line = points.map(([x, z]) => [x, z]);
  const inner = shifted(line, -thick),
    toe = shifted(line, batter),
    back = shifted(line, points.map((p) => -(p[4] ?? width)));
  const at = (p, y) => [p[0], y, p[1]];
  const n = line.length;
  for (let i = 0; i + 1 < n; i++) {
    const [, , t, g] = points[i],
      [, , T, G] = points[i + 1];
    const j = i + 1;
    quad4(out, slot, at(toe[i], foot), at(toe[j], foot), at(line[j], T), at(line[i], t), color);
    quad4(out, slot, at(line[i], t), at(line[j], T), at(inner[j], T), at(inner[i], t), cope);
    const lip = Math.min(t - 0.12, g),
      Lip = Math.min(T - 0.12, G);
    quad4(out, slot, at(inner[j], Lip), at(inner[i], lip), at(inner[i], t), at(inner[j], T), color);
    quad4(out, 'turf', at(inner[i], lip), at(inner[j], Lip), at(back[j], G), at(back[i], g), TURF);
    quad4(out, slot, at(toe[j], foot), at(toe[i], foot), at(back[i], g - 1.6), at(back[j], G - 1.6), color);
    quad4(out, 'turf', at(back[i], g), at(back[j], G), at(back[j], G - 1.6), at(back[i], g - 1.6), TURF);
    if (detail >= 2 && slot === 'brick') {
      // A slanted band of stone and brick caps the scarp.
      const c = shifted(line, 0.09);
      quad4(out, slot, at(c[i], t - 0.38), at(c[j], T - 0.38), at(c[j], T - 0.12), at(c[i], t - 0.12), cope);
      quad4(out, slot, at(c[i], t - 0.12), at(c[j], T - 0.12), at(line[j], T + 0.02), at(line[i], t + 0.02), cope);
      quad4(out, slot, at(line[i], t - 0.38), at(line[j], T - 0.38), at(c[j], T - 0.38), at(c[i], t - 0.38), cope);
    }
  }
  for (const [i, s] of [[0, 1], [n - 1, -1]]) {
    const [, , t, g] = points[i];
    const lip = Math.min(t - 0.12, g);
    const one = [at(toe[i], foot), at(line[i], t), at(inner[i], t), at(inner[i], lip)],
      two = [at(toe[i], foot), at(inner[i], lip), at(back[i], g), at(back[i], g - 1.6)];
    for (const list of [one, two]) fan(out, slot, s > 0 ? list : list.reverse(), color);
  }
}

const SEAWALL = [[106.3, -140.7, -1.6, -2.4], [58.7, -129.2, -0.9, -1.1], [14.6, -118.9, -1.1, -1.3], [-26, -95.9, -1, -1.2], [-57.2, -76.1, -0.8, -0.9], [-69.5, -69.8, -0.6, -0.5], [-69.8, -69.6, 1.3, -0.5], [-85.8, -61.4, 1.3, -0.1], [-95.5, -54.7, 1.3, -0.1]];
const RIVERWALL = [[-95.5, -54.7, 1.3, -0.1], [-91, -39, 1.3, 0.1], [-88.5, -38, 0.9, 0.1], [-80.5, -15, 0.9, -0.1], [-72.5, 19, 1.4, -0.3], [-75.5, 35, 2.7, -1, 3], [-67, 37.5, 2.7, -1.2, 3], [-63, 28.5, 2.7, -0.6, 3], [-40.3, 45.5, 2.5, -0.6], [-28.3, 52.2, 2.5, -0.5], [14.4, 71.3, 2.5, 0], [34.9, 84.9, 2.7, -0.4], [44.5, 92.5, 2.7, -0.9], [59.5, 62.8, 2.7, 0]];
const SCARP = [[73.7, 69.9, 1.9, 1.6], [101.8, 81.9, 2.3, 1.2], [96.5, 58, 2.3, 4], [82.6, -3.2, 2.3, 4], [60.9, -7.3, 2.3, 3.8], [60.9, -74.5, 2.3, 3.8], [83.9, -77.1, 2.3, 4], [96, -112, 2.3, 3.6], [106.3, -140.7, 1.2, -2]];

function walls(out, detail) {
  wallLine(out, SEAWALL, { slot: 'stone', color: SEA, cope: PALE, thick: 0.9, foot: -11.5, width: 6.5, batter: 0.7 }, detail);
  wallLine(out, RIVERWALL, { slot: 'stone', color: WALL, cope: PALE, thick: 0.8, foot: -9, width: 5.5, batter: 0.3 }, detail);
  wallLine(out, SCARP, { slot: 'brick', color: BRICK, cope: rgb('c49a86'), thick: 0.9, foot: -4.2, width: 6.8, batter: 0.25 }, detail);
  if (detail < 2) return;
  // The sally port in the curtain and the service gate in the river wall.
  const C = wallFace([60.9, -7.3], [60.9, -74.5]);
  const port = { u: 28, half: 0.75, low: -2.6, high: 0, rise: 0.75 };
  pane(out, 'glass', C, outline(port, detail === 3 ? 6 : 3), 0.2, GLASS);
  surround(out, 'stone', C, port, 0.25, 0.08, PALE, detail, { d: 0.2 });
  const S = wallFace([-40.3, 45.5], [-28.3, 52.2]);
  for (const d of [0.12, -0.86]) fbox(out, 'timber', S, 4, 9.4, -3.4, 2.2, d - 0.08, d + 0.08, WOOD);
  // Slits of the casemates in the south bastion's flank and the north bastion's.
  for (const [a, b] of [[[82.6, -3.2], [60.9, -7.3]], [[60.9, -74.5], [83.9, -77.1]]]) {
    const F = wallFace(a, b);
    for (const u of even(2, F.length - 2, 4)) {
      fbox(out, 'stone', F, u - 0.55, u + 0.55, -0.4, 0.5, 0.05, 0.28, PALE, { bottom: true });
      flat(out, 'glass', F, u - 0.28, u + 0.28, -0.2, 0.3, 0.3, GLASS);
    }
  }
  if (detail < 3) return;
  // An iron rail along the lake east of the castle.
  const rail = shifted(SEAWALL.map(([x, z]) => [x, z]), -0.45);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [rail[i], rail[i + 1]];
    const F = wallFace(a, b);
    const y = (u) => SEAWALL[i][2] + ((SEAWALL[i + 1][2] - SEAWALL[i][2]) * u) / F.length;
    for (const h of [0.55, 1.05]) beam(out, 'timber', F.P(0, y(0) + h), F.P(F.length, y(F.length) + h), 0.05, 0.05, IRON);
    const n = Math.round(F.length / 2.6);
    for (let k = 0; k <= n; k++) fbox(out, 'timber', F, (k * F.length) / n - 0.03, (k * F.length) / n + 0.03, y((k * F.length) / n) - 0.05, y((k * F.length) / n) + 1.1, -0.03, 0.03, IRON);
  }
}

/** The three flags on the parade, Father Millet's cross, and a field gun where the paths meet. */
function parade(out, detail) {
  const n = detail < 2 ? 3 : 8;
  const poles = [[14.6, -44.6, 0], [18.2, -42.6, 1], [15.4, -40.6, 2]];
  for (const [x, z, kind] of poles) {
    if (detail === 0 && kind !== 1) continue;
    lathe(out, 'timber', [x, z], [[-1.5, 0.15, 0.15], [20, 0.06, 0.06]], n, WHITE);
    const F = facade([x, z], [0.7, -0.72]);
    const w = 3.6,
      h = 2.2,
      y = 17.2;
    const both = (a, b, c, d, color, lift = 0) => {
      flat(out, 'timber', F, a, b, c, d, lift + 0.01, color);
      quad4(out, 'timber', F.P(b, c, -lift - 0.01), F.P(a, c, -lift - 0.01), F.P(a, d, -lift - 0.01), F.P(b, d, -lift - 0.01), color);
    };
    if (kind === 1) {
      const bands = detail === 3 ? 15 : detail === 2 ? 5 : 1;
      for (let i = 0; i < bands; i++) {
        const canton = bands > 1 && i >= bands * 0.46;
        both(canton ? w * 0.38 : 0.05, w, y + (h * i) / bands, y + (h * (i + 1)) / bands, i % 2 === 0 ? RED : WHITE);
        if (canton) both(0.05, w * 0.38, y + (h * i) / bands, y + (h * (i + 1)) / bands, BLUE);
      }
    } else if (kind === 0) {
      both(0.05, w, y, y + h, BLUE);
      if (detail < 2) continue;
      both(0.05, w, y + h * 0.34, y + h * 0.66, WHITE, 0.02);
      both(w * 0.4, w * 0.6, y, y + h, WHITE, 0.035);
      both(0.05, w, y + h * 0.41, y + h * 0.59, RED, 0.05);
      both(w * 0.44, w * 0.56, y, y + h, RED, 0.065);
    } else both(0.05, w, y, y + h, WHITE);
  }
  if (detail === 0) return;
  abox(out, 'stone', [-30.6, -2.2, -87], [-27.6, -0.5, -84], PALE);
  abox(out, 'timber', [-29.25, -0.5, -85.65], [-28.95, 5, -85.35], IRON);
  abox(out, 'timber', [-30.4, 3.2, -85.63], [-27.8, 3.5, -85.37], IRON);
  if (detail < 2) return;
  const [x, z, g] = [-1.7, -7, -0.75];
  for (const s of [-0.75, 0.75]) {
    const k = detail === 3 ? 14 : 8;
    const rim = (r, d) => Array.from({ length: k }, (_, i) => [x + s + d, g + 0.72 + r * Math.sin((i / k) * 2 * Math.PI), z + r * Math.cos((i / k) * 2 * Math.PI)]);
    const [a, b, c, e] = [rim(0.72, -0.05), rim(0.72, 0.05), rim(0.6, -0.05), rim(0.6, 0.05)];
    for (let i = 0; i < k; i++) {
      const j = (i + 1) % k;
      quad4(out, 'timber', a[i], a[j], b[j], b[i], WOOD);
      quad4(out, 'timber', b[i], b[j], e[j], e[i], WOOD);
      quad4(out, 'timber', a[j], a[i], c[i], c[j], WOOD);
      quad4(out, 'timber', e[i], e[j], c[j], c[i], WOOD);
      if (i % 2 === 0) beam(out, 'timber', [x + s, g + 0.72, z], [(a[i][0] + b[i][0]) / 2, c[i][1], c[i][2]], 0.05, 0.05, WOOD);
    }
  }
  abox(out, 'timber', [x - 0.8, g + 0.66, z - 0.06], [x + 0.8, g + 0.78, z + 0.06], WOOD);
  beam(out, 'timber', [x, g + 0.95, z + 0.5], [x, g + 1.08, z - 1.3], 0.26, 0.26, IRON);
  beam(out, 'timber', [x, g + 0.75, z], [x, g + 0.05, z + 2.1], 0.2, 0.16, WOOD);
}

function build(out, detail) {
  castle(out, detail);
  const small = (u, y) => ({ u, half: 0.4, low: y + 0.95, high: y + 2.05 });
  const door = (u, y) => ({ u, half: 0.5, low: y, high: y + 2.05, slot: 'timber', tint: DARK });
  hut(out, wallFace([-72.7, -24.6], [-67.1, -28.7]), 6.95, 11.6, 0.2, 2.95, 6.1, [door(2, 0.2), small(4.6, 0.2)], 0.5, detail);
  hut(out, wallFace([-85.3, -37.4], [-79.3, -41.9]), 7.5, 6.95, 0.25, 2.95, 5.4, [small(1.8, 0.25), door(3.75, 0.25), small(5.7, 0.25)], 0, detail);
  redoubt(out, wallFace([63.4, 33.2], [57.6, 41.9]), 10.45, 10.7, 0, true, detail);
  redoubt(out, wallFace([54.8, -106.7], [63.7, -112.3]), 10.5, 10.75, -0.1, false, detail);
  yard(out, detail);
  gate(out, detail);
  walls(out, detail);
  parade(out, detail);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const OVER = ['stone', 'brick', 'timber', 'turf', 'shingle', 'glass'];
const LAND = { ground: ['turf'] };
export const buildSkyline = grown(raw.skyline, 1000, OVER, LAND);
export const buildDistrict = grown(raw.district, 4000, OVER, LAND);
export const buildStreet = grown(raw.street, 16000, OVER, LAND);
export const buildCloseup = grown(raw.closeup, 64000, OVER, LAND);
