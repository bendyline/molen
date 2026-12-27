/**
 * Fort Ticonderoga, as rebuilt since 1909 on the ruins of the French Fort Carillon of 1755: a square fort
 * with four corner bastions, two detached demilunes joined to it by timber bridges, two stone barracks, the
 * hipped King's Warehouse of 2008, and the low battery wall along the slope to the lake.
 *
 * Frame (footprint.json): +X runs west along the south barracks, +Z faces north, the origin is in the
 * place d'armes and Y = 0 is its floor. The walls follow the mapped outline; the battery and the covered
 * way, which the map leaves out, were placed by fitting an air photograph to that outline (it agrees with
 * the mapped corners within 3 m). Heights are scaled from people and doors in photographs. The World keeps
 * the ground: walls go well below it. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.95 },
  paving: { slot: 'foundation', graph: 'stone', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  shingle: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.93 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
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


const STONE = rgb('bdb8ab'),
  COPE = rgb('c9c5ba'),
  FLAG = rgb('ab9e8c'),
  GRAVEL = rgb('c4baa6'),
  RED = rgb('9f6a55'),
  CEDAR = rgb('857c70'),
  SHUT = rgb('4d5656'),
  CRIMSON = rgb('8c3630'),
  WOOD = rgb('8d7c68'),
  IRON = rgb('33383b'),
  CARRIAGE = rgb('5a5f63'),
  GLASS = rgb('343c40'),
  WHITE = rgb('e9e7e0'),
  BLUE = rgb('35466f'),
  FLAGRED = rgb('a83a3e');

const DECK = 3.5; // the ramparts' paving
const TOP = DECK + 1.15; // their parapet
const SILL = DECK + 0.4; // the floor of a gun opening
const LOW = -4;

const FORT = [[11.4, -33.6], [12.2, -42.2], [39.2, -48], [36.4, -27.8], [29.2, -27.8], [28, 4.9], [34.3, 5.8], [36.9, 27.3], [11.7, 22.2], [11.5, 14.4], [-30.5, 14.9], [-31.2, 22.8], [-56.8, 28.9], [-54.7, 7.5], [-46.6, 6.2], [-50.7, -27.6], [-55.3, -27.4], [-58.2, -46.2], [-34.7, -40.9], [-33.6, -33.6]];
const COURT = [[13.4, -18.2], [13.4, 5.8], [-34.5, 5.8], [-35.5, -18.2]];
const WEST = [[40.8, -11.8], [44.7, -28.3], [72.1, -8.9], [42.2, 6.5], [39.9, -3.6], [40.9, -7.8]];
const NORTH = [[-10.8, 28.2], [-7.1, 32.6], [-3.4, 27.7], [12.3, 30.9], [-4.4, 60.5], [-28.6, 32.6], [-15.2, 28.4]];

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const at = ([x, z], y) => [x, y, z];

/** A tapering barrel or pole from p to q, closed at q. */
function tube(out, slot, p, q, r0, r1, n, color) {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  const l = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]);
  const a = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.sqrt(a[0] * a[0] + a[2] * a[2]);
  const s = h > 0.01 ? [a[2] / h, 0, -a[0] / h] : [1, 0, 0];
  const t = [a[1] * s[2] - a[2] * s[1], a[2] * s[0] - a[0] * s[2], a[0] * s[1] - a[1] * s[0]];
  const ring = (c, r) => Array.from({ length: n }, (_, i) => {
    const k = (i / n) * 2 * Math.PI;
    const [x, y] = [r * Math.cos(k), r * Math.sin(k)];
    return [c[0] + s[0] * x + t[0] * y, c[1] + s[1] * x + t[1] * y, c[2] + s[2] * x + t[2] * y];
  });
  const A = ring(p, r0),
    B = ring(q, r1);
  for (let i = 0; i < n; i++) quad4(out, slot, A[i], A[(i + 1) % n], B[(i + 1) % n], B[i], color);
  fan(out, slot, B, color);
  fan(out, slot, A.slice().reverse(), color);
}

/** A garrison gun looking out over the wall line F at u; `deck` is what it stands on. */
function gun(out, F, u, deck, detail) {
  const Y = deck + 0.95;
  if (detail === 1) return;
  tube(out, 'timber', F.P(u, Y - 0.05, -2.75), F.P(u, Y + 0.05, 0.15), 0.23, 0.14, detail === 3 ? 8 : 5, IRON);
  if (detail === 2) return fbox(out, 'timber', F, u - 0.32, u + 0.32, deck, Y - 0.12, -2.7, -1.25, CARRIAGE);
  tube(out, 'timber', F.P(u, Y - 0.05, -2.75), F.P(u, Y - 0.05, -2.98), 0.1, 0.07, 6, IRON);
  for (const s of [-1, 1]) {
    fbox(out, 'timber', F, u + s * 0.27 - 0.07, u + s * 0.27 + 0.07, deck + 0.3, Y - 0.02, -1.95, -1.1, CARRIAGE, { bottom: true });
    fbox(out, 'timber', F, u + s * 0.27 - 0.07, u + s * 0.27 + 0.07, deck + 0.3, Y - 0.32, -2.8, -1.95, CARRIAGE, { bottom: true });
    for (const d of [-2.6, -1.35]) tube(out, 'timber', F.P(u + s * 0.36, deck + 0.19, d), F.P(u + s * 0.48, deck + 0.19, d), 0.19, 0.19, 8, IRON);
  }
}

/**
 * A rampart: battered outer walls, a parapet with gun openings, a paved deck. `guns` lists for each side
 * how far along it, 0 to 1, the openings lie (below 0: a way through to a bridge); `gaps` names the sides a
 * bridge meets.
 */
function rampart(out, plan, holes, guns, gaps, detail) {
  const ring = outwardRing(plan);
  const n = ring.length;
  const turned = ring[0] !== plan[0] && (ring[0][0] !== plan[0][0] || ring[0][1] !== plan[0][1]);
  const thick = 0.85;
  const inner = offsetRing(ring, -thick);
  sweep(out, 'stone', ring, [[0.45, LOW], [0, SILL]], STONE);
  for (let i = 0; i < n; i++) {
    const [a, b, A, B] = [ring[i], ring[(i + 1) % n], inner[i], inner[(i + 1) % n]];
    const listed = (k) => (turned ? (3 * n - 2 - k) % n : k % n); // a side's number in the plan as given
    const side = listed(i);
    if (gaps.includes(side)) {
      quad4(out, 'paving', at(a, SILL), at(b, SILL), at(B, SILL), at(A, SILL), FLAG);
      quad4(out, 'paving', at(A, SILL), at(B, SILL), at(B, DECK), at(A, DECK), FLAG);
      continue;
    }
    const F = wallFace(a, b);
    const cuts = [];
    if (detail >= 2) for (const t of guns[side] ?? []) cuts.push([(turned ? 1 - Math.abs(t) : Math.abs(t)) * F.length, t < 0 ? 1.4 : 0.42]);
    cuts.sort((p, q) => p[0] - q[0]);
    const o = (u) => [F.P(u, 0)[0], F.P(u, 0)[2]];
    const back = (u) => [F.P(u, 0, -thick)[0], F.P(u, 0, -thick)[2]];
    let from = [a, A, gaps.includes(listed(i + n - 1))];
    for (const [u, half] of [...cuts, [null, 0]]) {
      const to = u === null ? [b, B, gaps.includes(listed(i + 1))] : [o(u - half), back(u - half - 0.12), true];
      const [p, P, open] = from,
        [q, Q, closed] = to;
      quad4(out, 'stone', at(p, SILL), at(q, SILL), at(q, TOP), at(p, TOP), STONE);
      quad4(out, 'stone', at(Q, DECK), at(P, DECK), at(P, TOP), at(Q, TOP), STONE);
      quad4(out, 'stone', at(p, TOP), at(q, TOP), at(Q, TOP), at(P, TOP), COPE);
      if (open) quad4(out, 'stone', at(P, SILL), at(p, SILL), at(p, TOP), at(P, TOP), STONE);
      if (closed) quad4(out, 'stone', at(q, SILL), at(Q, SILL), at(Q, TOP), at(q, TOP), STONE);
      if (u === null) break;
      const [r, R] = [o(u + half), back(u + half + 0.12)];
      quad4(out, 'stone', at(q, SILL), at(r, SILL), at(R, SILL), at(Q, SILL), COPE);
      quad4(out, 'stone', at(R, DECK), at(Q, DECK), at(Q, SILL), at(R, SILL), STONE);
      if (half < 1) gun(out, F, u, DECK, detail);
      from = [r, R, true];
    }
  }
  if (!out.addCap('paving', 'palette:#ffffff', inner, holes, () => DECK, [0, 1, 0], (p) => p, FLAG)) throw new Error('rampart: deck failed');
}

/** The walls, slopes and ridge of a gabled block of length L and width W behind facade F. */
function block(F, L, W) {
  return {
    front: { P: F.P, length: L },
    back: { P: (u, y, d = 0) => F.P(L - u, y, -W - d), length: L },
    left: { P: (u, y, d = 0) => F.P(-d, y, u - W), length: W },
    right: { P: (u, y, d = 0) => F.P(L + d, y, -u), length: W },
    ridge: { P: (u, y, d = 0) => F.P(u, y, d - W / 2) },
  };
}

/** A stone strip standing over the roof at u: a gable's or a party wall's coping. */
function coping(out, R, u, W, eave, ridge, detail, t = 0.5) {
  const h = 0.32,
    w = W / 2 + 0.12;
  const [a, b] = [u - t / 2, u + t / 2];
  for (const s of [1, -1]) {
    const q = (c, ...p) => quad4(out, 'stone', ...(s > 0 ? p : p.reverse()).map(([x, y, d]) => R.P(x, y, s * d)), c);
    q(COPE, [a, eave + h, w], [b, eave + h, w], [b, ridge + h, 0], [a, ridge + h, 0]);
    q(STONE, [a, eave - 0.45, w], [b, eave - 0.45, w], [b, eave + h, w], [a, eave + h, w]);
    q(STONE, [b, eave - 0.45, w], [b, ridge - 0.45, 0], [b, ridge + h, 0], [b, eave + h, w]);
    q(STONE, [a, ridge - 0.45, 0], [a, eave - 0.45, w], [a, eave + h, w], [a, ridge + h, 0]);
  }
}

/** A stone wall dormer rising flush from the wall F at u. */
function dormer(out, F, u, eave, slope, detail) {
  const w = 0.95,
    y = eave + 1.75,
    top = y + 1.05;
  const run = (Y) => (Y - eave) / slope; // how far back the roof reaches Y
  const p = (x, Y, d) => F.P(u + x, Y, d + 0.02);
  const face = 'stone';
  fan(out, face, [p(-w, eave - 0.3, 0), p(w, eave - 0.3, 0), p(w, y, 0), p(0, top, 0), p(-w, y, 0)], STONE);
  for (const s of [1, -1]) {
    const flip = (list) => (s > 0 ? list : list.slice().reverse());
    tri(out, face, ...flip([p(s * w, eave, 0), p(s * w, y, -run(y)), p(s * w, y, 0)]), STONE);
    quad4(out, 'tile', ...flip([p(s * (w + 0.1), y - 0.08, 0.1), p(s * (w + 0.1), y - 0.08, -run(y)), p(0, top + 0.05, -run(top)), p(0, top + 0.05, 0.1)]), RED);
  }
  if (detail === 1) return flat(out, 'glass', F, u - 0.45, u + 0.45, eave + 0.45, eave + 1.7, 0.08, GLASS);
  flat(out, 'glass', F, u - 0.36, u + 0.36, eave + 0.4, eave + 1.65, 0.06, GLASS);
  for (const s of [-1, 1]) fbox(out, 'timber', F, u + s * 0.58 - 0.2, u + s * 0.58 + 0.2, eave + 0.36, eave + 1.68, 0.02, 0.08, SHUT);
  if (detail === 3) {
    sash(out, 'timber', F, { u, half: 0.36, low: eave + 0.4, high: eave + 1.65 }, 3, 4, 0.07, 0.035, WHITE);
    for (const s of [-1, 1]) {
      const [a, b] = [p(s * (w + 0.14), y - 0.12, 0.06), p(0, top + 0.12, 0.06)];
      beam(out, 'stone', a, b, 0.2, 0.2, COPE);
    }
  }
}

/** Openings of one storey: dark panes with shutters folded back; doors run down to the floor. */
function storey(out, F, span, [y0, y1], list, detail, { tint = SHUT, base = y0 } = {}) {
  const holes = list.map(([u, kind]) => (kind === 'door' ? { u, half: 0.5, low: base, high: base + 2.1, slot: 'timber', tint } : { u, half: 0.42, low: base + 0.85, high: base + 2.15 }));
  punched(out, 'stone', F, span, [y0, y1], detail === 0 ? [] : holes, STONE, detail, { tint: GLASS, depth: 0.22, steps: 1 });
  if (detail < 2) return;
  for (const h of holes) {
    if (h.slot) continue;
    for (const s of [-1, 1]) fbox(out, 'timber', F, h.u + s * 0.67 - 0.22, h.u + s * 0.67 + 0.22, h.low - 0.03, h.high + 0.03, 0, 0.06, tint);
    if (detail === 3) {
      sash(out, 'timber', F, h, 3, 4, -0.19, 0.035, WHITE);
      fbox(out, 'stone', F, h.u - 0.5, h.u + 0.5, h.low - 0.16, h.low - 0.02, 0, 0.09, COPE, { bottom: true });
    }
  }
}

const EAVE = 6.3,
  RIDGE = 11.2;
/** A barracks: two storeys to the court and one to the rampart, red roof cut up by party walls. */
function barracks(out, F, L, W, { walls, dormers, chimneys, front, back, frontBase, backBase, arch }, detail) {
  const B = block(F, L, W);
  const slope = (RIDGE - EAVE) / (W / 2);
  const upper = [DECK - 0.35, EAVE];
  for (const [f, list, base] of [[B.front, front, frontBase], [B.back, back, backBase]]) {
    if (base < DECK) {
      const low = list.low ?? [];
      if (arch && detail > 0) {
        // The vaulted way in from the south: this wall is cut round it and the passage carries on behind.
        const hole = { u: arch, half: 1.5, low: base, high: 2.75, rise: 0.8, open: true, bare: true };
        if (detail === 1) flat(out, 'stone', f, 0, L, base, upper[0], 0, STONE), flat(out, 'glass', f, arch - 1.4, arch + 1.4, 0, 2.6, 0.1, GLASS);
        else {
          pierced(out, 'stone', f, [arch - 2, arch + 2], [base, upper[0]], [hole], STONE, { steps: 4 });
          flat(out, 'stone', f, arch + 2, L, base, 0, 0, STONE);
          flat(out, 'stone', f, 0, arch - 2, base, 0, 0, STONE);
          storey(out, f, [0, arch - 2], [0, upper[0]], low.filter(([u]) => u < arch), detail);
          storey(out, f, [arch + 2, L], [0, upper[0]], low.filter(([u]) => u > arch), detail);
        }
      } else flat(out, 'stone', f, 0, L, base, upper[0], 0, STONE);
    }
    storey(out, f, [0, L], upper, list.high, detail, { base: DECK });
  }
  for (const f of [B.left, B.right]) {
    flat(out, 'stone', f, 0, W, Math.min(frontBase, backBase), EAVE, 0, STONE);
    tri(out, 'stone', f.P(0, EAVE), f.P(W, EAVE), f.P(W / 2, RIDGE), STONE);
    if (detail >= 2) {
      flat(out, 'glass', f, W / 2 - 0.4, W / 2 + 0.4, EAVE + 1.0, EAVE + 2.3, 0.05, GLASS);
      flat(out, 'glass', f, W / 2 - 0.4, W / 2 + 0.4, DECK + 0.8, DECK + 2.1, 0.05, GLASS);
    }
  }
  slabRoof(out, 'tile', B.ridge, 0.05, L - 0.05, W / 2 + 0.22, EAVE - 0.17, RIDGE + 0.08, 0.16, RED, 'timber', WOOD);
  for (const u of detail === 0 ? [] : [0.1, ...walls, L - 0.1]) coping(out, B.ridge, u, W, EAVE + 0.05, RIDGE + 0.05, detail);
  for (const [u, d] of chimneys) {
    const c = B.ridge.P(u, 0, d);
    const [hx, hz] = [0.62, 0.62];
    chimney(out, 'stone', c[0] - hx, c[2] - hz, c[0] + hx, c[2] + hz, RIDGE - 2, RIDGE + 1.75, STONE, detail, { trimColor: COPE });
  }
  if (detail > 0) for (const [f, flip] of [[B.front, false], [B.back, true]]) for (const u of dormers) dormer(out, f, flip ? L - u : u, EAVE, slope, detail);
}

function buildings(out, detail) {
  // South barracks: seen from the ramparts (u from east to west) and from the court.
  const south = facade([-32.4, -18.3], [1, 0]);
  const evenly = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
  const list = (us, doors) => us.map((u, i) => [u, doors.includes(i) ? 'door' : 'window']);
  barracks(out, south, 44.2, 8.1, {
    walls: [12, 24.8, 37.8],
    dormers: [7.6, 20.2, 33.2, 41.4],
    chimneys: [[12, 0], [24.8, 0], [37.8, 0], [0.5, 0]],
    front: { low: list([1.8, 4.6, 7.4, 10.2, 13, 22.4, 25.6, 28.6, 31.6, 34.6, 38.8, 41.9], [2, 6, 9]), high: list(evenly(0.6, 43.6, 14), [3, 7, 11]) },
    back: { high: list(evenly(0.6, 43.6, 14), [2, 5, 8, 11]) },
    frontBase: -1.2,
    backBase: DECK - 0.3,
    arch: 17.4,
  }, detail);
  // West barracks, standing on the rampart, with its gable to the south.
  const west = wallFace([16, -26], [16, 5.6]); // its front looks into the court
  barracks(out, west, 31.6, 8.2, {
    walls: [10, 23.1],
    dormers: [5.2, 16.6, 27],
    chimneys: [[0.5, 0], [10, 0], [23.1, 0]],
    front: { high: list(evenly(0.6, 31, 9), [2, 6]) },
    back: { high: list(evenly(0.6, 31, 9), [1, 4, 7]) },
    frontBase: DECK - 0.3,
    backBase: DECK - 0.3,
  }, detail);
  warehouse(out, detail);
}

/** The King's Warehouse: two storeys, red shutters and dormers under a hipped shingle roof. */
function warehouse(out, detail) {
  const dir = [0.1149, 0.9934];
  const L = 25,
    W = 8.4;
  const mid = [-37, -6.6];
  const n = [dir[1], -dir[0]]; // towards the court
  const corner = (s, t) => [mid[0] + dir[0] * s + n[0] * t, mid[1] + dir[1] * s + n[1] * t];
  const F = wallFace(corner(L / 2, W / 2), corner(-L / 2, W / 2));
  const B = block(F, L, W);
  const eave = 6.4,
    top = 11.2,
    x = 0.55;
  const us = [1.7, 5.2, 8.3, 11.6, 14.6, 18.7, 22.6];
  const all = (y, list) => list.map((u) => ({ u, half: 0.55, low: y, high: y + 1.35 }));
  const wall = (f, len, y0, y1, list) => {
    punched(out, 'stone', f, [0, len], [y0, y1], detail === 0 ? [] : list, STONE, detail, { tint: GLASS, depth: 0.22, steps: 4 });
    if (detail < 2) return;
    for (const h of list) {
      if (h.rise) continue;
      for (const s of [-1, 1]) fbox(out, 'timber', f, h.u + s * 0.86 - 0.27, h.u + s * 0.86 + 0.27, h.low - 0.03, h.high + 0.03, 0, 0.06, CRIMSON);
      if (detail === 3) sash(out, 'timber', f, h, 4, 4, -0.19, 0.035, WHITE);
    }
  };
  const door = { u: 18.7, half: 1.3, low: 0, high: 2.6, rise: 0.55, slot: 'timber', tint: CRIMSON };
  flat(out, 'stone', F, 0, L, -1.2, 0, 0, STONE);
  wall(F, L, 0, 3.3, [...all(1.0, us.slice(0, 5)), door, ...all(1.0, [22.6])]);
  wall(F, L, 3.3, eave, all(4.15, us));
  wall(B.back, L, DECK - 0.3, eave, all(4.15, us.map((u) => L - u)));
  for (const f of [B.left, B.right]) {
    flat(out, 'stone', f, 0, W, -1.2, 3.3, 0, STONE);
    wall(f, W, 3.3, eave, all(4.15, [2.4, 6]));
  }
  // Slopes kick out over the eaves.
  const plan = (d) => [corner(L / 2 - d, W / 2 - d), corner(-L / 2 + d, W / 2 - d), corner(-L / 2 + d, -W / 2 + d), corner(L / 2 - d, -W / 2 + d)];
  const knee = 0.75;
  sweep(out, 'shingle', plan(0), detail < 1 ? [[x, eave - 0.1], [-W / 2 + 0.05, top]] : [[x, eave - 0.1], [-knee, eave + 0.95], [-W / 2 + 0.05, top]], CEDAR, { cap: true });
  sweep(out, 'timber', plan(0), [[0, eave - 0.22], [x, eave - 0.22], [x, eave - 0.1]], WOOD);
  if (detail === 0) return;
  const slope = (top - eave - 0.95) / (W / 2 - 0.05 - knee);
  for (const [f, list] of [[F, [5.4, 10.1, 14.9, 19.6]], [B.back, [5.4, 10.1, 14.9, 19.6]]])
    for (const u of list) {
      const y0 = eave + 0.95,
        d0 = -knee - 0.15,
        y1 = y0 + 1.25,
        peak = y1 + 0.55;
      const p = (dx, Y, d) => f.P(u + dx, Y, d);
      const run = (Y) => -knee - (Y - y0) / slope;
      fan(out, 'timber', [p(-0.62, y0, d0), p(0.62, y0, d0), p(0.62, y1, d0), p(0, peak, d0), p(-0.62, y1, d0)], CRIMSON);
      for (const s of [1, -1]) {
        const flip = (l) => (s > 0 ? l : l.slice().reverse());
        tri(out, 'timber', ...flip([p(s * 0.62, y0, d0), p(s * 0.62, y1, run(y1)), p(s * 0.62, y1, d0)]), CRIMSON);
        quad4(out, 'shingle', ...flip([p(s * 0.76, y1 - 0.1, d0 + 0.12), p(s * 0.76, y1 - 0.1, run(y1)), p(0, peak + 0.06, run(peak)), p(0, peak + 0.06, d0 + 0.12)]), CEDAR);
      }
      if (detail >= 2) flat(out, 'glass', f, u - 0.34, u + 0.34, y0 + 0.3, y1 - 0.05, d0 + 0.03, GLASS);
    }
  const c = F.P(2.6, 0, -1.4);
  chimney(out, 'stone', c[0] - 0.5, c[2] - 0.5, c[0] + 0.5, c[2] + 0.5, eave, top + 0.9, STONE, detail, { trimColor: COPE });
}

/** Retaining walls and paving of the place d'armes, its stairs, and the vaulted passage from the south. */
const GATE = { x: -15, half: 1.5, high: 2.75, rise: 0.8 };
function court(out, detail) {
  for (const [a, b] of [[COURT[2], COURT[1]], [COURT[1], [13.4, -26.4]]]) {
    // Seen from the court: the wall under the ramparts' edge.
    const F = wallFace(b, a);
    flat(out, 'stone', F, 0, F.length, -1.2, DECK, 0, STONE);
    if (detail >= 2) fbox(out, 'stone', F, 0, F.length, DECK, DECK + 0.14, -0.55, 0.05, COPE, { bottom: true });
  }
  // Gravel over the southern half of the court, grass left to the ground north of it.
  const yard = [[13.2, -18.1], [13.2, -2.2], [-31.4, 1.4], [-33.2, -18.1]];
  sweep(out, 'paving', yard, [[0.4, -0.5], [0.4, 0.02], [0, 0.07]], GRAVEL, { cap: true });
  if (detail < 2) return;
  // Timber stairs to the upper doors and up the alley beside the barracks.
  const steps = (F, u0, u1, n, rise, going) => {
    for (let i = 0; i < n; i++) fbox(out, 'timber', F, u0, u1, i === 0 ? 0 : i * rise - 0.02, (i + 1) * rise, -(i + 1) * going, -i * going, WOOD);
  };
  const n = detail === 3 ? 14 : 7;
  steps(facade([11.9, -14.3], [1, 0]), 0, 1.45, n, DECK / n, 4.2 / n);
  for (const x of [11.9, 13.28]) for (const y of detail === 3 ? [0.55, 1.0] : [1.0]) beam(out, 'timber', [x, y, -14.4], [x, DECK + y, -18.5], 0.09, 0.09, WOOD);
  const S = facade([-32.4, -18.2], [1, 0]);
  for (const u of [11.9, 23.7, 35.9]) {
    // Landings at the first floor on posts, with a flight down.
    fbox(out, 'timber', S, u - 0.9, u + 0.9, DECK - 0.15, DECK, 0, 1.5, WOOD, { bottom: true });
    for (const du of [-0.8, 0.7]) fbox(out, 'timber', S, u + du, u + du + 0.12, 0, DECK + 1, 1.36, 1.48, WOOD);
    fbox(out, 'timber', S, u - 0.9, u + 0.9, DECK + 0.92, DECK + 1.02, 1.36, 1.48, WOOD, { bottom: true });
    const k = detail === 3 ? 13 : 6;
    for (let i = 0; i < k; i++) {
      const [a, b] = [u + 0.9 + (i * 3.6) / k, u + 0.9 + ((i + 1) * 3.6) / k];
      const y = DECK * (1 - (i + 0.5) / k);
      fbox(out, 'timber', S, a, b, y - 0.1, y, 0.25, 1.4, WOOD, { bottom: true });
    }
    for (const d of [0.25, 1.4]) beam(out, 'timber', S.P(u + 0.9, DECK - 0.15, d), S.P(u + 4.5, -0.05, d), 0.08, 0.22, WOOD);
    beam(out, 'timber', S.P(u + 0.9, DECK + 0.95, 1.4), S.P(u + 4.5, 1, 1.4), 0.08, 0.08, WOOD);
    fbox(out, 'timber', S, u + 4.4, u + 4.5, 0, 1.0, 1.35, 1.45, WOOD);
  }
  // The passage: side walls and vault between the outer arch and the court's.
  const { x, half, high, rise } = GATE;
  const arc = outline({ u: 0, half, low: -1.2, high, rise }, 4);
  const [z0, z1] = [-34.3, -18.3];
  for (let i = 0; i + 1 < arc.length; i++) {
    const [p, q] = [arc[i], arc[i + 1]];
    quad4(out, 'stone', [x + p[0], p[1], z0], [x + p[0], p[1], z1], [x + q[0], q[1], z1], [x + q[0], q[1], z0], STONE);
  }
  quad4(out, 'paving', [x - half, 0.07, z1 + 0.1], [x + half, 0.07, z1 + 0.1], [x + half, 0.02, z0 - 0.4], [x - half, 0.02, z0 - 0.4], GRAVEL);
}

/** The south curtain, cut open for the gate: replaces that side of the rampart's outer wall. */
function gateFace(out, detail) {
  const F = wallFace([-33.6, -33.62], [11.4, -33.62]); // looks north; its back is what one sees from outside
  const G = { P: (u, y, d = 0) => F.P(45 - u, y, -d) };
  const u = GATE.x + 33.6;
  const hole = { u: 45 - u, half: GATE.half, low: 0, high: GATE.high, rise: GATE.rise };
  if (detail < 2) return pane(out, 'glass', G, outline(hole, 2), 0.55, GLASS);
  // A frame of dressed stone standing just proud of the battered wall.
  const o = outline({ ...hole, low: -1.2 }, 4),
    w = outline({ ...hole, low: -1.2, half: hole.half + 0.45, high: hole.high + 0.45, rise: hole.rise + 0.24 }, 4);
  for (let i = 0; i + 1 < o.length; i++) quad4(out, 'stone', G.P(...o[i], 0.6), G.P(...o[i + 1], 0.6), G.P(...w[i + 1], 0.6), G.P(...w[i], 0.6), COPE);
  reveal(out, 'stone', G, w, w, 0, 0.6, COPE);
  pane(out, 'glass', G, outline({ ...hole, low: 0.03 }, 4), 0.58, GLASS);
}

/** A timber bridge between two ramparts. */
function bridge(out, a, b, detail) {
  const F = wallFace(a, b);
  const L = F.length;
  fbox(out, 'timber', F, -0.4, L + 0.4, SILL - 0.3, SILL + 0.06, -1.5, 1.5, WOOD, { bottom: true });
  if (detail === 0) return;
  for (const s of [-1, 1]) {
    fbox(out, 'timber', F, 0, L, SILL + 0.98, SILL + 1.08, s * 1.4 - 0.05, s * 1.4 + 0.05, WOOD, { bottom: true });
    if (detail >= 2) fbox(out, 'timber', F, 0, L, SILL + 0.5, SILL + 0.58, s * 1.4 - 0.04, s * 1.4 + 0.04, WOOD, { bottom: true });
    const n = detail === 3 ? 6 : 3;
    for (let i = 0; i <= n; i++) fbox(out, 'timber', F, (i * (L - 0.1)) / n, (i * (L - 0.1)) / n + 0.1, SILL, SILL + 1.0, s * 1.4 - 0.05, s * 1.4 + 0.05, WOOD);
    for (const u of [L * 0.32, L * 0.68]) fbox(out, 'timber', F, u - 0.15, u + 0.15, LOW + 1, SILL - 0.3, s * 1.2 - 0.15, s * 1.2 + 0.15, WOOD);
  }
}

/** A low wall along a line of [x, z, top], `t` thick, going `deep` below its top. */
function lowWall(out, points, t, deep, detail, guns = []) {
  const pts = points.map(([x, z]) => [x, z]);
  const n = pts.length;
  const side = pts.map((p, i) => {
    const dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const a = i > 0 ? dir(pts[i - 1], p) : dir(p, pts[i + 1]);
    const b = i < n - 1 ? dir(p, pts[i + 1]) : a;
    const k = t / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] - (a[0] + b[0]) * k, p[1] - (a[1] + b[1]) * k];
  });
  for (let i = 0; i + 1 < n; i++) {
    const [p, q, P, Q] = [pts[i], pts[i + 1], side[i], side[i + 1]];
    const [y, Y] = [points[i][2], points[i + 1][2]];
    quad4(out, 'stone', at(p, y - deep), at(q, Y - deep), at(q, Y), at(p, y), STONE);
    quad4(out, 'stone', at(Q, Y - deep), at(P, y - deep), at(P, y), at(Q, Y), STONE);
    quad4(out, 'stone', at(p, y), at(q, Y), at(Q, Y), at(P, y), COPE);
    if (i === 0) quad4(out, 'stone', at(P, y - deep), at(p, y - deep), at(p, y), at(P, y), STONE);
    if (i === n - 2) quad4(out, 'stone', at(q, Y - deep), at(Q, Y - deep), at(Q, Y), at(q, Y), STONE);
    if (detail >= 2) {
      const F = wallFace(Q, P); // looks out over the slope
      for (const g of guns[i] ?? []) gun(out, F, (1 - g) * F.length, y + (Y - y) * g - 0.72, detail);
    }
  }
}

function works(out, detail) {
  // The battery over the lake, then the wall of the covered way round the two demilunes.
  lowWall(out, [[-50.4, -55.8, 0.2], [-31.5, -70.1, -0.1], [-13.5, -51.7, 0.45], [26.8, -72.6, -0.1], [27.5, -62.5, 0.1], [63.3, -49.1, -0.5], [55.5, -31.6, 0.1]], 0.8, 6, detail, [[], [], [0.12, 0.24, 0.36, 0.48, 0.6], [], [0.15, 0.32, 0.49, 0.66], []]);
  lowWall(out, [[90.8, -7.4, 0.3], [52.5, 17.5, 1.1], [58.8, 54.9, 0.6], [18.9, 45.1, 0.6], [-4.8, 83.8, -1.1], [-37.1, 41.6, 0.2]], 0.7, 2.6, detail);
  // The flag over the battery.
  const [x, z] = [24.3, -65.5];
  const n = detail < 2 ? 3 : 8;
  tube(out, 'timber', [x, -3, z], [x, 17.5, z], 0.16, 0.07, n, WHITE);
  const F = facade([x, z], [0.8, 0.6]);
  const w = 4.2,
    h = 2.3,
    y = 14.9;
  const both = (u0, u1, y0, y1, c) => {
    flat(out, 'timber', F, u0, u1, y0, y1, 0, c);
    quad4(out, 'timber', F.P(u1, y0, -0.02), F.P(u0, y0, -0.02), F.P(u0, y1, -0.02), F.P(u1, y1, -0.02), c);
  };
  if (detail < 2) return both(0.1, w, y, y + h, FLAGRED);
  const bands = detail === 3 ? 13 : 5;
  for (let i = 0; i < bands; i++) {
    const [a, b] = [y + (h * i) / bands, y + (h * (i + 1)) / bands];
    const canton = i >= bands * 0.46;
    both(canton ? w * 0.4 : 0.1, w, a, b, i % 2 === 0 ? FLAGRED : WHITE);
    if (canton) both(0.1, w * 0.4, a, b, BLUE);
  }
}

function build(out, detail) {
  const g = (n, a = 0, b = 1) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
  // Sides in the order of FORT: south-west bastion, west curtain, north-west bastion, north curtain,
  // north-east bastion, east curtain, south-east bastion, south curtain.
  const fort = { 1: g(5), 2: g(4), 4: [0.12, 0.27, -0.55, 0.75, 0.88], 6: g(4), 7: g(4), 9: [0.1, 0.24, 0.37, -0.57, 0.71, 0.85], 11: g(3), 17: g(3), 19: [0.12, 0.25, 0.38, 0.62, 0.75, 0.88] };
  rampart(out, FORT, [COURT], fort, [], detail);
  rampart(out, WEST, [], { 1: g(5), 2: g(5) }, [5], detail);
  rampart(out, NORTH, [], { 3: g(4), 4: g(5) }, [6], detail);
  court(out, detail);
  gateFace(out, detail);
  buildings(out, detail);
  bridge(out, [28.7, -9.8], [40.9, -9.8], detail);
  bridge(out, [-12.4, 14.4], [-13, 28.4], detail);
  works(out, detail);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const OVER = ['stone', 'paving', 'tile', 'shingle', 'timber', 'glass'];
export const buildSkyline = grown(raw.skyline, 1000, OVER);
export const buildDistrict = grown(raw.district, 4000, OVER);
export const buildStreet = grown(raw.street, 16000, OVER);
export const buildCloseup = grown(raw.closeup, 64000, OVER);
