/**
 * Castillo San Felipe de Barajas, Cartagena de Indias (1657, enlarged by Antonio de Arévalo 1762-1769): a fort built over the
 * whole hill of San Lázaro. Stone scarps lean back in stages up to the "bonete", the first fort on the top, with its sentry
 * boxes, stepped bell gable, tiled guardhouse and open tiled gallery; north of it the upper battery with the great flag and a
 * tiled pavilion, the long low battery along the ridge with a yellow house, a walled corridor and a low battery to the east,
 * another at the south foot, and the visitors' ramps that turn up the west side.
 *
 * Frame (footprint.json, heading 0): +X east, +Z south, Y = metres above the sea. Crest lines are the mapped ones; heights are
 * read from photographs whose cameras were solved against the map. The World's ground is cut away inside the walls.
 * Levels: 0 skyline … 3 closeup.
 */
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const STONE = rgb('a39783'),
  OLD = rgb('877c6d'),
  WARM = rgb('ab987f'),
  PALE = rgb('bcae95'),
  BRICK = rgb('a07864'),
  DECK = rgb('a89b87'),
  PATH = rgb('b3a894'),
  WHITE = rgb('ddd8ca'),
  YELLOW = rgb('d9ae4c'),
  TILE = rgb('a65f41'),
  TILE2 = rgb('8f5240'),
  RED = rgb('97332c'),
  IRON = rgb('3a3a3b'),
  WOOD = rgb('4c4138'),
  DARK = rgb('2b2926'),
  FLAG = [rgb('f3c51d'), rgb('23408f'), rgb('c22a36')];

// ------------------------------------------------------------------------------------ vocabulary
const GLASS = DARK,
  SASH = WHITE,
  SHADE = OLD,
  GILT = YELLOW;
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

const REF = 'palette:#ffffff';
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** A repeatable random number from 0 to 1. */
const chance = (i, k = 0) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const tint = (c, k) => c.map((v) => Math.min(1, v * k));

/** A level surface over a ring, facing up. */
const floor = (out, slot, ring, y, color, holes = []) => out.addCap(slot, REF, outwardRing(ring), holes.map((h) => outwardRing(h).reverse()), () => y, [0, 1, 0], (p) => p, color);

/** The ring moved out by d (in when negative; a number, or one per edge from corner i to i + 1) with mitred corners; the ring runs as outwardRing leaves it. */
function grown(ring, d) {
  const n = ring.length,
    by = (i) => (typeof d === 'function' ? d(i) : d);
  return ring.map((p, i) => {
    const h = (i + n - 1) % n,
      a = ring[h],
      b = ring[(i + 1) % n];
    const u = [p[0] - a[0], p[1] - a[1]],
      v = [b[0] - p[0], b[1] - p[1]];
    const lu = Math.hypot(...u),
      lv = Math.hypot(...v);
    const m = [-u[1] / lu, u[0] / lu],
      k = [-v[1] / lv, v[0] / lv],
      [r, s] = [by(h), by(i)];
    const det = m[0] * k[1] - m[1] * k[0];
    if (Math.abs(det) < 0.3) return [p[0] + (m[0] * r + k[0] * s) / 2, p[1] + (m[1] * r + k[1] * s) / 2];
    return [p[0] + (r * k[1] - s * m[1]) / det, p[1] + (m[0] * s - k[0] * r) / det];
  });
}

/** A sentry box on its corbel at a corner: floor at y, radius r. */
function garita(out, [x, z], y, r, detail, { color, h = 2.5, face = 0, slot = 'stone', domed = color } = {}) {
  const n = [5, 6, 8, 14][detail];
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y - r * 1.8, r * 0.2, r * 0.2], [y, r, r], [y + h, r, r], [y + h + r, 0.01, 0.01]], n, color, { capTop: false });
    return;
  }
  lathe(out, slot, [x, z], [[y - r * 2, r * 0.18, r * 0.18], [y - r * 1.2, r * 0.6, r * 0.6], [y - r * 0.7, r * 0.7, r * 0.7], [y - r * 0.5, r * 0.98, r * 0.98], [y - 0.05, r * 1.12, r * 1.12], [y + 0.2, r * 1.12, r * 1.12], [y + 0.2, r, r], [y + h, r, r], [y + h + 0.1, r * 1.18, r * 1.18], [y + h + 0.35, r * 1.18, r * 1.18], [y + h + 0.4, r * 0.96, r * 0.96]], n, color, { capTop: false });
  const q = detail === 3 ? 5 : 3;
  const dome = range(q + 1).map((i) => [y + h + 0.4 + r * 0.85 * Math.sin((i / q) * 1.5708), i === q ? 0 : r * 0.96 * Math.cos((i / q) * 1.5708), i === q ? 0 : r * 0.96 * Math.cos((i / q) * 1.5708)]);
  lathe(out, slot, [x, z], dome, n, domed, { capTop: false });
  lathe(out, slot, [x, z], [[y + h + r * 0.85 + 0.3, 0.12, 0.12], [y + h + r * 0.85 + 0.62, 0.22, 0.22], [y + h + r * 0.85 + 0.95, 0, 0]], detail === 3 ? 8 : 5, domed, { capTop: false });
  for (const a of [-1.15, 0, 1.15]) {
    const t = face + a,
      F = facade([x + Math.sin(t) * r * 1.0, z + Math.cos(t) * r * 1.0], [Math.cos(t), -Math.sin(t)]);
    quad4(out, 'dark', F.P(-0.17, y + 0.95, 0.05), F.P(0.17, y + 0.95, 0.05), F.P(0.17, y + 1.85, 0.05), F.P(-0.17, y + 1.85, 0.05), DARK);
  }
}

/** An iron gun on its carriage, muzzle towards heading t (0 = +Z). */
function cannon(out, [x, z], y, t, detail, { long = 3.2, r = 0.24 } = {}) {
  if (detail < 2) return;
  const s = [Math.sin(t), Math.cos(t)],
    P = (d, h, w = 0) => [x + s[0] * d + s[1] * w, y + h, z + s[1] * d - s[0] * w];
  const n = detail === 3 ? 8 : 4;
  const ringAt = (d, h, q) => range(n).map((i) => P(d, h + q * Math.sin((i / n) * 6.28318), q * Math.cos((i / n) * 6.28318)));
  const rings = [[-long * 0.36, 1.02, r * 1.3], [-long * 0.05, 1.12, r * 1.15], [long * 0.55, 1.3, r * 0.75], [long * 0.62, 1.32, r * 0.95]].map((a) => ringAt(...a));
  for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) quad4(out, 'dark', rings[k][i], rings[k + 1][i], rings[k + 1][(i + 1) % n], rings[k][(i + 1) % n], IRON);
  fan(out, 'dark', rings[0], IRON);
  fan(out, 'dark', rings.at(-1).slice().reverse(), DARK);
  const F = facade([P(0, 0)[0], P(0, 0)[2]], [s[1], -s[0]]);
  fbox(out, 'dark', F, -0.42, 0.42, y + 0.2, y + 0.85, -long * 0.42, long * 0.22, WOOD, { bottom: true });
  if (detail === 3) for (const w of [-0.42, 0.42]) for (const d of [-long * 0.32, long * 0.12]) fbox(out, 'dark', F, w - 0.08, w + 0.08, y, y + 0.45, d - 0.22, d + 0.22, IRON);
}

/** A window or door sunk in a wall: a stone surround and the dark behind it. */
function hole(out, F, u, y0, y1, half, detail, { frame = 0.18, color, d = 0.06, tone = DARK, slot = 'stone', round = false } = {}) {
  if (detail < 1) return;
  const o = round ? arch({ u, half, low: y0, spring: y1 - half, round: true }, detail === 3 ? 4 : 2) : [[u - half, y0], [u - half, y1], [u + half, y1], [u + half, y0]];
  pane(out, 'dark', F, o, d, tone);
  if (detail < 2 || !frame) return;
  const w = round ? arch({ u, half: half + frame, low: y0, spring: y1 - half, round: true }, detail === 3 ? 4 : 2) : [[u - half - frame, y0], [u - half - frame, y1 + frame], [u + half + frame, y1 + frame], [u + half + frame, y0]];
  band(out, slot, F, o, w, d + 0.1, color);
  if (detail < 3) return;
  reveal(out, slot, F, w, w, 0, d + 0.1, color);
  reveal(out, slot, F, o, o, d + 0.1, d, color);
}

const face = (out, slot, a, b, c, d, color) => {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
};

/**
 * One body of the fort: a ring of crest points [x, z, floor, parapet height, foot, lean], walked with the outside on the left
 * hand of north-going walls (as mapped: down the west side, east along the south). Walls lean `lean` metres per metre of
 * height; `low` edges carry no parapet, `guns` cuts embrasures ({ edge: count }).
 */
function body(out, pts, { lean = 0.42, thick = 2, low = [], guns = {}, sill = 0.9, half = 0.8, tone = () => STONE, deck = DECK, crest = BRICK, deep = () => thick }, detail) {
  const n = pts.length,
    ring = pts.map((p) => [p[0], p[1]]);
  const unit = grown(ring, 1).map((q, i) => {
    const d = [q[0] - ring[i][0], q[1] - ring[i][1]],
      l = Math.hypot(...d),
      m = Math.min(l, 1.7) / l;
    return [d[0] * m, d[1] * m];
  });
  const at = (i, y) => {
    const p = pts[i],
      top = p[2] + p[3],
      k = (top - y) * (p[5] ?? lean);
    return [p[0] + unit[i][0] * k, y, p[1] + unit[i][1] * k];
  };
  const lift = detail < 1 ? 0.5 : 0;
  const level = new Map(ring.map((p, i) => [p.map((v) => v.toFixed(3)).join(), pts[i][2] + lift * pts[i][3]]));
  // The deck, triangle by triangle so that it may slope.
  const flat = deckTriangles(ring);
  for (const [a, b, c] of flat) tri(out, 'stone', ...[a, b, c].map((i) => [ring[i][0], level.get(ring[i].map((v) => v.toFixed(3)).join()), ring[i][1]]), deck);
  range(n).forEach((i) => {
    const j = (i + 1) % n,
      a = pts[i],
      b = pts[j],
      plain = low.includes(i),
      cut = detail < 2 || plain ? 0 : (guns[i] ?? 0);
    const top = (p, on) => p[2] + (plain ? 0 : detail < 1 ? lift * p[3] : on * p[3]);
    const s = cut ? 0.3 : 1,
      A = at(i, top(a, s)),
      B = at(j, top(b, s)),
      color = tone(i);
    const C = at(j, b[4]),
      D = at(i, a[4]);
    const rows = Array.isArray(color[0]) && detail > 0 ? color : [Array.isArray(color[0]) ? color[0] : color];
    const mix = (p, q, t) => p.map((v, k) => v + (q[k] - v) * t);
    // Repairs of many centuries: the courses change tone along the wall.
    const cells = detail < 2 ? 1 : Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9));
    for (const [r, c] of rows.entries())
      for (let k = 0; k < cells; k++) {
        const v = (t, h) => mix(mix(D, C, t), mix(A, B, t), h / rows.length);
        face(out, 'stone', v(k / cells, r), v((k + 1) / cells, r), v((k + 1) / cells, r + 1), v(k / cells, r + 1), cells > 1 ? tint(c, 0.92 + 0.12 * chance(k + 7 * r + 31 * i, a[0])) : tint(c, 0.96));
      }
    if (plain || detail < 1) return;
    const L = Math.hypot(B[0] - A[0], B[2] - A[2]),
      T = Math.min(deep(i), L * 0.6),
      u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
      nrm = [u[1], -u[0]]; // inwards
    const P = (d, t, w) => {
      const q = mix(at(i, a[2] + w * a[3]), at(j, b[2] + w * b[3]), t);
      return [q[0] + nrm[0] * d, q[1], q[2] + nrm[1] * d];
    };
    const e = Math.min(0.45, T / L);
    const block = (t0, t1, w0, w1) => {
      const [i0, i1] = [Math.max(t0, t0 === 0 ? e * 0.5 : t0), t1 === 1 ? 1 - e * 0.5 : t1];
      if (w0 > 0) face(out, 'stone', P(0, t0, w0), P(0, t1, w0), P(0, t1, w1), P(0, t0, w1), Array.isArray(color[0]) ? color.at(-1) : color);
      face(out, 'stone', P(0, t0, w1), P(0, t1, w1), P(T, i1, w1 * 0.94), P(T, i0, w1 * 0.94), crest);
      face(out, 'stone', P(T, i1, 0), P(T, i0, 0), P(T, i0, w1 * 0.94), P(T, i1, w1 * 0.94), PALE);
      face(out, 'stone', P(T, i0, 0), P(0, t0, 0), P(0, t0, w1), P(T, i0, w1 * 0.94), PALE);
      face(out, 'stone', P(0, t1, 0), P(T, i1, 0), P(T, i1, w1 * 0.94), P(0, t1, w1), PALE);
    };
    if (!cut) {
      block(0, 1, 0, 1);
      return;
    }
    let t = 0;
    for (let k = 0; k < cut; k++) {
      const m = (k + 0.75) / (cut + 0.5),
        h = half / L;
      block(t, m - h, 0.3, 1);
      block(m - h, m + h, 0.3, Math.min(0.55, sill / Math.max(a[3], 0.5)) > 0.3 ? 0.36 : 0.301);
      t = m + h;
    }
    block(t, 1, 0.3, 1);
  });
}

/** Ear clipping of a simple ring (indices), facing up. */
function deckTriangles(ring) {
  const idx = range(ring.length),
    res = [];
  const cr = (a, b, c) => (ring[b][0] - ring[a][0]) * (ring[c][1] - ring[a][1]) - (ring[b][1] - ring[a][1]) * (ring[c][0] - ring[a][0]);
  const s = Math.sign(ring.reduce((t, [x, z], i) => t + x * ring[(i + 1) % ring.length][1] - z * ring[(i + 1) % ring.length][0], 0));
  while (idx.length > 2) {
    let best = -1,
      score = -1;
    for (let k = 0; k < idx.length; k++) {
      const [a, b, c] = [idx[(k + idx.length - 1) % idx.length], idx[k], idx[(k + 1) % idx.length]],
        area = cr(a, b, c) * s;
      if (area <= 1e-6) continue;
      if (idx.some((p) => p !== a && p !== b && p !== c && cr(a, b, p) * s >= 0 && cr(b, c, p) * s >= 0 && cr(c, a, p) * s >= 0)) continue;
      const l = [[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(ring[p][0] - ring[q][0], ring[p][1] - ring[q][1])),
        q = area / (l[0] ** 2 + l[1] ** 2 + l[2] ** 2);
      if (q > score) [best, score] = [k, q];
    }
    if (best < 0) break;
    const t = [idx[(best + idx.length - 1) % idx.length], idx[best], idx[(best + 1) % idx.length]];
    res.push(s > 0 ? [t[0], t[2], t[1]] : t);
    idx.splice(best, 1);
  }
  return res;
}

/** A hipped roof over a rectangle: centre, half length along `along`, half width; open on posts or over walls. */
function house(out, [x, z], along, a, b, { base, eave, top, wall, tile = TILE, open = false, over = 0.5, slot = 'plaster', doors = [] }, detail) {
  const l = Math.hypot(...along),
    e = [along[0] / l, along[1] / l],
    f = [-e[1], e[0]];
  const P = (u, v, y) => [x + e[0] * u + f[0] * v, y, z + e[1] * u + f[1] * v];
  const [A, B] = [a + over, b + over],
    r = Math.max(0.4, a - b * 0.8);
  const roof = [P(-A, -B, eave), P(A, -B, eave), P(A, B, eave), P(-A, B, eave)],
    R = [P(-r, 0, top), P(r, 0, top)];
  // e → f turns from +X to +Z, so the walk below is taken so that every face looks outwards.
  face(out, 'tile', roof[3], roof[2], R[1], R[0], tile);
  face(out, 'tile', roof[1], roof[0], R[0], R[1], tile);
  tri(out, 'tile', roof[2], roof[1], R[1], tile);
  tri(out, 'tile', roof[0], roof[3], R[0], tile);
  if (detail > 0) face(out, 'tile', roof[0], roof[1], roof[2], roof[3], WOOD);
  const c = [P(-a, -b, 0), P(a, -b, 0), P(a, b, 0), P(-a, b, 0)].map((p) => [p[0], p[2]]);
  if (!open) {
    extrude(out, slot, c, base, eave + 0.02, wall, { top: false });
    if (detail > 1)
      for (const [u, v, w, h, side] of doors) {
        const F = side === 'f' ? facade([P(0, b, 0)[0], P(0, b, 0)[2]], e) : facade([P(-a, 0, 0)[0], P(-a, 0, 0)[2]], f);
        hole(out, F, u, base + v, base + v + h, w, detail, { color: WHITE, slot, frame: 0.12, d: 0.05 });
      }
    return;
  }
  if (detail < 1) return extrude(out, slot, c, base, eave, WOOD, { top: false });
  const m = Math.max(2, Math.round(a / 2.4));
  for (let i = 0; i <= m; i++)
    for (const v of [-b, b]) {
      const p = P(-a + (2 * a * i) / m, v, 0),
        thick = i % 2 === 0 ? 0.45 : 0.13;
      if (detail < 2 && i % 2) continue;
      extrude(out, slot, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [p[0] + e[0] * s * thick + f[0] * t * thick, p[2] + e[1] * s * thick + f[1] * t * thick]), base, eave + 0.05, thick > 0.3 ? WARM : RED, { top: false });
    }
}
// ------------------------------------------------------------------------------------ the bodies
const weather = (seed) => (i) => (chance(i, seed) > 0.62 ? [tint(OLD, 0.95), STONE, WARM] : chance(i, seed + 3) > 0.5 ? [STONE, tint(STONE, 0.9), PALE] : [tint(STONE, 0.94), tint(PALE, 0.95), STONE]);

/** The long battery along the north ridge and the walk in front of the upper battery. */
const NORTH = [
  [-41.3, -31.4, 21.9, 0.8, 9], [-41.5, -44.9, 21.9, 0.8, 9], [-47.6, -47.2, 21.8, 0.8, 9], [-53.2, -88.5, 21.6, 0.8, 9], [-47.2, -105.2, 22, 0.9, 9], [-24.1, -127.8, 23.4, 1.1, 9], [-9, -163, 22, 1.1, 8],
  [3.9, -197.2, 18.7, 1.2, 7], [22, -201.9, 19.6, 2.6, 7], [26.9, -186.7, 21.6, 3.2, 7], [24.5, -183.9, 21.8, 3.2, 7], [26, -174.4, 22.6, 3.2, 7], [17, -142.5, 24.4, 3.2, 8], [8.4, -111.8, 25.5, 3.4, 10],
  [-2, -96, 23, 1, 18], [-20, -90, 22.5, 1, 20], [-26, -50, 22, 1, 20], [-33, -30, 21.9, 1, 20],
].reverse();
/** The upper battery: the walk's inner wall on the west, thick cut parapets to the north and east. */
const UPPER = [
  [-25.4, -113.7, 31.4, 1.2, 21], [-34.3, -98.2, 29.6, 0.7, 21], [-39.9, -97.7, 29.4, 0.6, 21], [-44.9, -90, 29.3, 0.5, 21], [-39.8, -78.7, 29.3, 0.4, 21], [-41.3, -63.1, 29.3, 0.5, 21], [-32.3, -62, 29.3, 0.6, 21],
  [-27.3, -40.3, 29.3, 0.9, 21], [-11.5, -38.8, 29.6, 3.6, 13, 0.3], [-8.6, -61.1, 29.6, 3.6, 12, 0.26], [-8.2, -70.5, 29.6, 3.6, 12, 0.26], [-5.7, -76.2, 29.6, 3.4, 12, 0.26], [-5.8, -83.8, 29.8, 3.2, 12, 0.26],
  [1.8, -99, 30, 3, 12, 0.3], [-6.3, -100.5, 30.2, 2.6, 21], [-14.4, -96.4, 30.4, 2.4, 21], [-18.6, -99.5, 30.6, 2.2, 21], [-17.9, -104.8, 31, 1.8, 21], [-24.6, -119.2, 31.6, 1.2, 21],
];
/** The terrace round the first fort, on the great scarp of the south and east sides. */
const TERRACE = [
  [-30.5, -28.4, 28.4, 0.9, 20], [-30, -10.7, 30, 0.9, 20], [-28.8, 14.7, 30.3, 0.9, 20], [-22.3, 33.2, 30.4, 1, 14, 0.52], [9.1, 49.9, 30.6, 1, 12, 0.52], [41.7, -3.5, 30.4, 1, 9, 0.5],
  [47.7, -2.7, 30.4, 4.4, 9, 0.42], [49.6, -7.6, 30.4, 4.6, 14, 0.3], [29, -13, 30.2, 4.6, 20, 0.3], [-10.3, -23.2, 29.6, 0.8, 20, 0.3], [-13, -34, 28.8, 0.8, 20, 0.3], [-26, -34, 28.4, 0.8, 20, 0.3],
];
const BONETE = [
  [-21.3, -4.8, 37.2, 1.9, 29.5], [-19.3, 2.8, 37.2, 1.9, 29.5], [-17.2, 3.9, 37.2, 1.9, 29.5], [-19.1, 13.5, 37.2, 1.9, 29.5], [-13.3, 21.2, 37.2, 1.9, 29.5], [-7.3, 21.4, 37.2, 1.9, 29.5], [10.7, 36.7, 37.2, 1.9, 29.5],
  [19.9, 20.7, 37.2, 1.9, 29.5], [17.1, 18.1, 37.2, 1.9, 29.5], [26.2, 4.7, 37.2, 1.9, 29.5], [33, -5.4, 37.2, 1.9, 29.5], [9.2, -4.2, 37.2, 1.9, 29.5], [8.3, 0.6, 37.2, 1.9, 29.5], [-2.3, -0.7, 37.2, 1.9, 29.5], [-2, -3.6, 37.2, 1.9, 29.5],
];
const SALIENT = [[-1, 47], [7.5, 57.5], [14.8, 53.2], [15.5, 44]].map((p, i) => [...p, 28.6, 0.8, 12, [0.4, 0.45, 0.45, 0.5][i]]);
/** The shelf half way up the west side, falling to the south. */
const SHELF = [[-37.6, -27.8, 24.6, 0.8, 14], [-36.4, -10, 24.5, 0.8, 14], [-34.6, 13.4, 24, 0.8, 14], [-30.1, 37.3, 21.4, 0.8, 13], [-18, 44, 19.5, 0.8, 13], [-10, 34, 21, 0.5, 13], [-20, -26, 25, 0.5, 14]];
const WESTFOOT = [[-48.2, 12, 18.6, 0.8, 9], [-47.8, 23.1, 18.9, 0.9, 9], [-54.7, 28, 18.8, 0.9, 8.5], [-46.9, 37.9, 18.4, 0.9, 8.5], [-39, 46.2, 18, 0.9, 12], [-20, 54, 17.6, 0.8, 12], [-16, 40, 18, 0.5, 12], [-36, 8, 18.6, 0.5, 12]];
const SOUTH = [
  [-39, 45, 15.7, 1, 9], [-43.1, 49.9, 15.8, 1, 9], [-53, 45.6, 16, 1.6, 8], [-55.6, 54.1, 16, 1.6, 7.5], [-48, 57.7, 15.8, 1.2, 7], [-43.3, 66.6, 15.7, 1.2, 6], [-43, 83.5, 15.6, 1.2, 5], [-39.2, 88, 15.6, 1.2, 4],
  [-20.9, 93.4, 15.6, 1.2, 3], [-19.5, 89, 15.6, 1.2, 3], [-5.2, 81.5, 15.6, 1.2, 3], [1.6, 81.6, 15.6, 1.2, 3], [10.4, 63.5, 15.6, 1.2, 7], [16, 53, 15.4, 0.8, 9], [-20, 36, 15.6, 0.8, 9],
];
/** The two ramps of the way up and the corridor between the terrace and the north side, with the low battery at its end. */
const LOWRAMP = [[-66, -38, 11.5, 0.3, 7], [-74.3, -29.5, 11.3, 0.9, 7], [-60.5, -1.5, 14, 0.9, 7], [-48.6, 21.5, 17.2, 0.9, 8], [-40, 14, 17.4, 0.3, 9], [-39, -30, 13.5, 0.3, 9], [-50, -41, 12, 0.3, 7]];
const HIGHRAMP = [[-41, -31.2, 21.8, 0.8, 10], [-44.6, -13, 19.8, 0.8, 10], [-47.2, 6, 17.7, 0.8, 11], [-47.6, 15, 17.4, 0.8, 11], [-37, 15, 17.4, 0.3, 11], [-35, -26, 21.8, 0.3, 11]];
const CORRIDOR = [[-9, -20, 23, 0.4, 12], [47, -4, 22.4, 0.4, 12], [54, -9, 22, 1, 10], [55.5, -24, 22, 1.4, 10], [44.4, -28.7, 22.6, 3, 10], [27, -34.7, 22.8, 1.6, 11], [9.3, -40.7, 23, 1.2, 12], [-6.5, -44, 23, 1.2, 12]];
const EAST = [
  [44, 4, 15.8, 1.2, 6], [53.2, 7.1, 15.8, 1.2, 5], [64, -13.1, 16.4, 1.4, 4], [73.4, -11.1, 16.6, 1.4, 3], [86.1, -22.2, 17, 1.8, 3], [78.4, -31.9, 17, 1.8, 4], [72.2, -27.8, 17, 1.6, 5], [69.6, -31, 17, 1.6, 6], [73.4, -35.4, 17, 1.6, 6],
  [84.9, -44.8, 17.2, 1.8, 3], [92.2, -57.1, 17.4, 2, 3], [89.9, -68.3, 17.4, 2, 4], [79.6, -64.7, 17.4, 2, 6], [67.3, -43.6, 17.2, 1.6, 7], [67.8, -36.3, 17, 1.4, 8], [59.9, -24, 17, 1.2, 9], [48, -20, 16.6, 0.5, 9],
];
// ------------------------------------------------------------------------------------ what stands on them
/** The stepped bell gable over the gate of the first fort. */
function espadana(out, detail) {
  const F = facade([-18.2, 3.6], [0.28, 0.96]),
    y = 37;
  const steps = detail < 1 ? [[0, 2.7], [5, 1.4], [8, 1.2], [9.6, 0.5]] : [[0, 2.7], [2.6, 2.7], [2.6, 2.35], [3.6, 2.35], [3.6, 2], [4.6, 2], [4.6, 1.7], [5.6, 1.7], [5.6, 1.35], [8.2, 1.35]];
  const arc = detail < 1 ? [] : range(detail > 1 ? 7 : 4).map((i, _, l) => [8.2 + 1.35 * Math.sin((i / (l.length - 1)) * 1.5708), 1.35 * Math.cos((i / (l.length - 1)) * 1.5708)]);
  const right = [...steps, ...arc.slice(1, -1)],
    peak = detail < 1 ? [] : [[0, y + 9.55]];
  const o = [...right.map(([h, w]) => [w, y + h]), ...peak, ...right.slice().reverse().map(([h, w]) => [-w, y + h])];
  for (const [d, turn] of [[0.55, 1], [-0.55, -1]]) {
    const pts = o.map(([u, v]) => F.P(u, v, d));
    // The gable is star shaped about a point low on its axis.
    const c = F.P(0, y + 4, d);
    for (let i = 0; i < pts.length; i++) {
      const [p, q] = [pts[i], pts[(i + 1) % pts.length]];
      if (Math.abs((q[1] - p[1]) * 1e3) < 1 && Math.abs(p[1] - c[1]) < 0.01) continue;
      turn > 0 ? tri(out, 'stone', c, p, q, PALE) : tri(out, 'stone', c, q, p, PALE);
    }
  }
  for (let i = 0; i + 1 < o.length; i++) face(out, 'stone', F.P(o[i][0], o[i][1], 0.55), F.P(o[i][0], o[i][1], -0.55), F.P(o[i + 1][0], o[i + 1][1], -0.55), F.P(o[i + 1][0], o[i + 1][1], 0.55), STONE);
  if (detail < 1) return;
  const G = facade([-18.2, 3.6], [-0.28, -0.96]);
  for (const f of [F, G]) {
    hole(out, f, 0, y + 6.5, y + 8.4, 0.5, detail, { color: WHITE, frame: 0.16, d: 0.6, round: true });
    hole(out, f, 0, y, y + 2.4, 0.9, detail, { color: PALE, frame: 0.2, d: 0.6, round: true });
  }
}

/** The red timber stair and its tower on the west side. */
function stair(out, detail) {
  if (detail < 1) return;
  const [x0, x1, z0, z1] = [-26.2, -22.4, 2.6, 6.6];
  const post = detail === 3 ? 0.14 : 0.2;
  const B = (a, b, w = post) => beam(out, 'dark', a, b, w, w, RED);
  for (const x of [x0, x1]) for (const z of [z0, z1]) B([x, 30.2, z], [x, 38.4, z]);
  abox(out, 'dark', [x0, 37, z0], [x1 + 3, 37.2, z1], RED, { bottom: true });
  for (const [a, b] of [[[x0, z0], [x0, z1]], [[x0, z1], [x1, z1]], [[x0, z0], [x1, z0]]]) {
    B([a[0], 38.2, a[1]], [b[0], 38.2, b[1]], 0.1);
    if (detail < 2) continue;
    for (const [p, q] of [[30.4, 33.6], [33.6, 37]]) {
      B([a[0], p, a[1]], [b[0], q, b[1]], 0.1);
      B([a[0], q, a[1]], [b[0], p, b[1]], 0.1);
      B([a[0], q, a[1]], [b[0], q, b[1]], 0.1);
    }
  }
  // The flight climbs along the wall from the north.
  const L = [[-27.6, 30.6, -8.6], [-26, 37.1, 3.2]],
    R = [[-26, 30.6, -9], [-24.4, 37.1, 2.8]];
  face(out, 'dark', L[0], R[0], R[1], L[1], RED);
  face(out, 'dark', R[0].map((v, i) => v - (i === 1 ? 0.25 : 0)), L[0].map((v, i) => v - (i === 1 ? 0.25 : 0)), L[1].map((v, i) => v - (i === 1 ? 0.25 : 0)), R[1].map((v, i) => v - (i === 1 ? 0.25 : 0)), RED);
  for (const s of [L, R]) B(s[0].map((v, i) => v + (i === 1 ? 1 : 0)), s[1].map((v, i) => v + (i === 1 ? 1 : 0)), 0.1);
  if (detail > 1) for (const t of [0.25, 0.5, 0.75]) for (const s of [L, R]) B(s[0].map((v, i) => (i === 1 ? 30 : v + (s[1][i] - v) * t)), s[0].map((v, i) => v + (s[1][i] - v) * t + (i === 1 ? 1 : 0)), 0.12);
}

/** The great flag beside the pavilion. */
function flag(out, detail) {
  const [x, z] = [-37.1, -90];
  if (detail < 2) beam(out, 'dark', [x, 28, z], [x, 42.6, z], 0.3, 0.3, IRON);
  else lathe(out, 'dark', [x, z], [[28, 0.2, 0.2], [42.6, 0.1, 0.1], [42.9, 0, 0]], detail === 3 ? 8 : 5, PALE, { capTop: false });
  const N = [2, 3, 6, 10][detail],
    W = 7,
    H = 4.7,
    w = [0.42, -0.91];
  const at = (u, v) => [x + w[0] * u * W - w[1] * Math.sin(u * 7) * 0.45 * u, 42.2 - v * H - u * 0.9, z + w[1] * u * W + w[0] * Math.sin(u * 7) * 0.45 * u];
  const back = (p) => [p[0] - w[1] * 0.04, p[1], p[2] + w[0] * 0.04];
  for (const [a, b, c] of [[0, 0.5, 0], [0.5, 0.75, 1], [0.75, 1, 2]])
    for (let i = 0; i < N; i++) {
      const p = [at(i / N, b), at((i + 1) / N, b), at((i + 1) / N, a), at(i / N, a)];
      face(out, 'plaster', ...p.map(back), FLAG[c]);
      face(out, 'plaster', p[1], p[0], p[3], p[2], FLAG[c]);
    }
}

function build(out, detail) {
  const B = (pts, o) => body(out, pts, o, detail);
  B(NORTH, { tone: weather(1), low: [0, 1, 2, 17], guns: { 8: 2, 5: 6, 4: 5 }, thick: 1.6, deep: (i) => (i < 9 ? 3 : 1.2), lean: 0.5, deck: DECK, half: 0.9 });
  B(UPPER, { tone: weather(2), guns: { 7: 3, 8: 6, 9: 2, 12: 3, 13: 2, 14: 2 }, thick: 1.2, deep: (i) => (i > 6 && i < 17 ? 3.4 : 1), lean: 0.34, deck: PATH });
  B(TERRACE, { tone: (i) => (i === 3 || i === 4 ? [tint(OLD, 1), STONE, PALE, WARM] : i === 1 || i === 2 ? [STONE, tint(WARM, 0.94)] : weather(3)(i)), guns: { 7: 4 }, thick: 1.1, deep: (i) => (i === 7 ? 6 : i === 6 || i === 5 ? 1.4 : 0.8), low: [9, 10], lean: 0.44, deck: DECK, crest: PALE });
  B(BONETE, { tone: (i) => (i % 2 ? [WARM, PALE] : [STONE, WARM]), guns: { 5: 4, 6: 3, 9: 3 }, thick: 1.6, lean: 0.42, deck: DECK, half: 0.7 });
  B(SALIENT, { tone: () => [OLD, tint(WARM, 0.93), STONE], low: [3], thick: 0.9, crest: PALE });
  B(SHELF, { tone: (i) => (i < 2 ? [WARM, PALE] : [OLD, STONE]), low: [4, 5, 6], thick: 0.6, lean: 0.36, deck: PATH, crest: BRICK });
  B(WESTFOOT, { tone: weather(5), low: [5, 6, 7], thick: 0.7, lean: 0.46, crest: PALE });
  B(SOUTH, { tone: weather(6), low: [13, 14], thick: 1.6, lean: 0.46, guns: { 5: 3, 7: 3, 9: 2, 11: 3 }, deck: PATH, crest: PALE });
  B(LOWRAMP, { tone: () => [STONE, WARM], low: [0, 3, 4, 5, 6], thick: 0.6, lean: 0.3, deck: PATH });
  B(HIGHRAMP, { tone: () => [tint(STONE, 0.93), STONE], low: [3, 4, 5], thick: 0.6, lean: 0.36, deck: PATH });
  B(CORRIDOR, { tone: weather(8), low: [0, 7], thick: 1.2, deep: (i) => (i === 4 ? 5 : 1.2), lean: 0.36, deck: PATH });
  B(EAST, { tone: weather(9), low: [15, 16], thick: 2.2, guns: { 3: 3, 8: 3, 9: 3, 10: 2, 11: 2, 12: 4 }, lean: 0.4, deck: PATH, crest: PALE });

  // Fill between the ramps, the walk and the corridor, just under their decks.
  for (const [ring, y] of [[[[-41.2, -33], [-24, -44], [-6, -44], [-6, -18], [-34, -20], [-39, -26]], 20.9], [[[-52, -44], [-46, -44], [-38, -34], [-46, -34]], 11.4]]) extrude(out, 'stone', ring, 8, y, DECK, { topColor: PATH });
  espadana(out, detail);
  stair(out, detail);
  flag(out, detail);
  // Tiled roofs: guardhouse and gallery of the first fort, pavilion of the upper battery, yellow house and shed of the north, shed of the east.
  house(out, [-7.6, 11.6], [0.99, 0.13], 6.4, 4.2, { base: 37, eave: 41.4, top: 43.7, wall: STONE, slot: 'stone', over: 0.35, doors: [[-3, 1, 0.5, 1.1, 'f'], [2.5, 0, 0.6, 2.2, 'f'], [0, 0, 0.6, 2.2, 's']] }, detail);
  house(out, [5.2, 24.6], [0.76, 0.65], 7.2, 3.2, { base: 37, eave: 40.2, top: 42, open: true, slot: 'stone' }, detail);
  house(out, [-19.5, -77], [0.1, 1], 7.4, 5.4, { base: 29.2, eave: 33, top: 35.4, open: true, slot: 'stone', tile: TILE }, detail);
  house(out, [4.5, -164], [0.3, -0.95], 6, 4.2, { base: 21, eave: 24.8, top: 28, wall: YELLOW, tile: TILE2, over: 0.3, doors: [[2, 0, 0.6, 2.2, 'f'], [-2.5, 1, 0.45, 1.1, 'f'], [0, 0, 0.6, 2.2, 's']] }, detail);
  if (detail > 0) house(out, [-3, -146.5], [0.3, -0.95], 6, 3.8, { base: 22, eave: 25.6, top: 27.5, open: true, slot: 'stone', tile: TILE }, detail);
  if (detail > 0) house(out, [77.5, -50], [0.6, -0.8], 3.8, 2.6, { base: 16.8, eave: 20.1, top: 22, open: true, slot: 'stone', tile: TILE2 }, detail);
  // Sentry boxes.
  if (detail > 0) for (const [x, z, y, a] of [[-21.3, -4.8, 38.9, -1.6], [-14.2, 21.4, 38.9, -0.6], [10.7, 36.7, 38.9, 0.2], [32.6, -5.2, 38.9, 1.8], [-24.8, -118.8, 32.6, -2.6]])
    garita(out, [x, z], y, 1.05, detail, { color: PALE, h: 2.4, face: a, domed: WHITE });
  if (detail > 0) garita(out, [16.6, -141], 26.8, 0.8, detail, { color: PALE, h: 1.7, face: 1.8, domed: WHITE });
  if (detail < 2) return;
  // Doors: two in the walk under the upper battery, the way out of the terrace, the corridor's gate.
  const D = (a, b, u, y, h, w, k) => {
    const F = wallFace([a[0], a[1]], [b[0], b[1]]);
    hole(out, { ...F, P: (s, v, d) => F.P(s, v, d + (a[2] + a[3] - v) * k) }, u, y, y + h, w, detail, { color: WHITE, frame: 0.3, d: 0.12, round: true });
  };
  D(UPPER[6], UPPER[7], 5, 22, 2.6, 0.9, 0.34);
  D(UPPER[6], UPPER[7], 14, 22, 2.6, 0.9, 0.34);
  D(BONETE[8], BONETE[9], 9, 30.4, 2.5, 0.8, 0.42);
  D(CORRIDOR[2], CORRIDOR[3], 8, 16.8, 2.4, 0.8, 0.36);
  // Guns on the decks and on the lawn wall.
  for (const [x, z, y, t] of [[-15, 8.5, 37.2, -1.7], [2, 31, 37.2, -0.7], [12, 27, 37.2, 1], [22, 6, 37.2, 1.2], [-13, -48, 29.5, 1.6], [-13, -56, 29.5, 1.6], [-10, -90, 29.8, 1.5], [-22, -108, 31.2, -2.7], [-40, -88, 29.3, -1.9], [-52, 51, 16, -1.2], [-40, 76, 15.6, -1.5], [-30, 87, 15.6, 0.3], [-10, 80, 15.6, 0.5], [82, -23, 17, 1], [86, -56, 17.4, 1.3], [84, -63, 17.4, 2.8]])
    cannon(out, [x, z], y, t, detail, { long: 3.2 });
}
const skyline = (out) => build(out, 0);
const OVER = ['dark'],
  GROUND = [];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles, ground: GROUND }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

