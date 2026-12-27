/**
 * Labná, Yucatán, Mexico: the centre of the Puuc Maya city of the ninth century as visitors see it. In the north the Palace, wings of
 * vaulted rooms round a rubble core on a long terrace, with a second storey; from its terrace the raised causeway runs south to the
 * group of the Arch, the vaulted gateway between two courts, and to El Mirador, a steep hill of loose stone with a temple and its tall
 * pierced roof comb; in the east the Temple of the Columns.
 *
 * Frame (footprint.json, heading 0): +Z is south, +X east; Y = 0 is the lawn. The Palace faces south by a little west.
 * Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** The corners of a rectangle, in the order `sweep` and `extrude` want them. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
/** Moves a path outward by `d` meters, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}
/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const [a, b, c, e] = [rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}
/** A horizontal cap over a closed plan ring, with courtyards. */
function cap(out, slot, outer, y, color, { holes = [], down = false } = {}) {
  const inner = holes.map((h) => outwardRing(h).reverse());
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(outer), inner, () => y, [0, down ? -1 : 1, 0], (p) => p, color))
    throw new Error('cap: triangulation failed');
}
/** Draws through a rotation about Y (`turn` degrees, +Z toward +X) and a shift; `flip` mirrors x first. */
function placed(out, { x = 0, y = 0, z = 0, turn = 0, flip = false } = {}) {
  const a = (turn * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    k = flip ? -1 : 1;
  const n = (v) => [k * v[0] * c + v[2] * s, v[1], -k * v[0] * s + v[2] * c],
    m = (p) => {
      const q = n(p);
      return [q[0] + x, q[1] + y, q[2] + z];
    };
  const q = (p) => (flip ? [m(p[0]), ...p.slice(1).reverse().map(m)] : p.map(m));
  const t = (uv) => (flip && Array.isArray(uv) ? [uv[0], ...uv.slice(1).reverse()] : uv);
  return {
    addQuad: (slot, ref, p, v, uv, color) => out.addQuad(slot, ref, q(p), n(v), t(uv), color),
    addTriangle: (slot, ref, p, v, uv, color) => out.addTriangle(slot, ref, q(p), n(v), t(uv), color),
    addConvexPolygon: (slot, ref, p, v, uv, color) => out.addConvexPolygon(slot, ref, q(p), n(v), uv, color),
    addCap: (slot, ref, outer, holes, height, v, uv, color) => {
      const plan = (r) => {
        const w = r.map((p) => m([p[0], 0, p[1]])).map((p) => [p[0], p[2]]);
        return flip ? w.reverse() : w;
      };
      return out.addCap(slot, ref, plan(outer), holes.map(plan), (p) => height(p) + y, v, uv, color);
    },
  };
}
/** Stairs climbing toward -d in front of a wall: `n` steps between two heights. */
function stairs(out, slot, F, a, b, y, Y, d0, d1, n, color) {
  for (const i of range(n)) {
    const lo = y + ((Y - y) * i) / n,
      hi = y + ((Y - y) * (i + 1)) / n,
      dA = d1 + ((d0 - d1) * i) / n,
      dB = d1 + ((d0 - d1) * (i + 1)) / n;
    flat(out, slot, F, a, b, i ? lo : lo - 1.2, hi, dA, color);
    quad4(out, slot, F.P(a, hi, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(a, hi, dB), color);
    face(out, slot, [F.P(a, y - 1.2, dA), F.P(a, hi, dA), F.P(a, hi, dB), F.P(a, y - 1.2, dB)], [-F.along[0], 0, -F.along[1]], color);
    face(out, slot, [F.P(b, y - 1.2, dA), F.P(b, hi, dA), F.P(b, hi, dB), F.P(b, y - 1.2, dB)], [F.along[0], 0, F.along[1]], color);
  }
}

/** A ragged run of wall: `n` pieces of changing height. */
function ragged(o, x0, z0, x1, z1, y, h, n, seed = 0, color = STONE) {
  const long = x1 - x0 > z1 - z0;
  for (const i of range(n)) {
    const a = i / n,
      b = (i + 1) / n,
      k = h * (0.62 + (((i + seed) * 37) % 11) * 0.036);
    if (long) block(o, 'stone', x0 + (x1 - x0) * a, z0, x0 + (x1 - x0) * b, z1, y, y + k, (i + seed) % 2 ? color : RUBBLE);
    else block(o, 'stone', x0, z0 + (z1 - z0) * a, x1, z0 + (z1 - z0) * b, y, y + k, (i + seed) % 2 ? color : RUBBLE);
  }
}

/** A steady value in 0..1 from two whole numbers, for uneven masonry. */
const chance = (i, j = 0) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/**
 * Masonry rising in courses from plan `a` at y to plan `b` at Y (same number of points): every course stands upright and its tread
 * steps back to the next. `tones` colour the risers and `treads` the treads by chance; `seg` cuts the sides into stretches about that
 * long and `rough` shifts their ends, never so far that two courses cross.
 */
function courses(out, a, b, y, Y, n, { tones, treads, slot = 'stone', treadSlot = slot, topSlot = treadSlot, rough = 0, seg = 0, seed = 0, top = true, topColor = treads[0], foot = 0 }) {
  // How far each side steps back per course, which limits its unevenness.
  const back = a.map((p, k) => {
    const q = a[(k + 1) % a.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return n > 1 ? Math.abs((b[k][0] - p[0]) * (q[1] - p[1]) - (b[k][1] - p[1]) * (q[0] - p[0])) / l / (n - 1) : 1;
  });
  const sway = [];
  const cut = (ring) => ring.flatMap((p, k) => {
    const j = (k + 1) % a.length,
      m = seg ? Math.max(1, Math.round(Math.hypot(a[j][0] - a[k][0], a[j][1] - a[k][1]) / seg)) : 1;
    const q = ring[j];
    if (ring === a) for (const i of range(m)) sway.push(Math.min(rough, 0.3 * (i ? back[k] : Math.min(back[k], back[(k + a.length - 1) % a.length]))));
    return range(m).map((i) => [p[0] + ((q[0] - p[0]) * i) / m, p[1] + ((q[1] - p[1]) * i) / m]);
  });
  const [from, to] = [cut(a), cut(b)];
  const mid = [0, 1].map((i) => a.reduce((m, v) => m + v[i], 0) / a.length);
  const ringAt = (i) => from.map((p, k) => {
    const t = n > 1 ? i / (n - 1) : 0;
    const q = [p[0] + (to[k][0] - p[0]) * t, p[1] + (to[k][1] - p[1]) * t];
    const l = Math.hypot(q[0] - mid[0], q[1] - mid[1]),
      s = ((chance(seed + i, k) - 0.5) * 2 * sway[k]) / l;
    return [q[0] + (q[0] - mid[0]) * s, q[1] + (q[1] - mid[1]) * s];
  });
  let low = ringAt(0);
  for (const i of range(n)) {
    const y0 = i ? y + ((Y - y) * i) / n : y - foot,
      y1 = y + ((Y - y) * (i + 1)) / n;
    const next = i + 1 < n ? ringAt(i + 1) : null;
    low.forEach((p, k) => {
      const j = (k + 1) % low.length,
        q = low[j];
      quad4(out, slot, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], tones[Math.floor(chance(seed + i * 3, k + 5) * tones.length)]);
      if (next) quad4(out, treadSlot, [p[0], y1, p[1]], [q[0], y1, q[1]], [next[j][0], y1, next[j][1]], [next[k][0], y1, next[k][1]], treads[Math.floor(chance(seed + i * 7, k + 11) * treads.length)]);
    });
    if (next) low = next;
  }
  if (top) cap(out, topSlot, rough ? low : n > 1 ? b : a, Y, topColor);
}

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  pale: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const STONE = rgb('b5a68f'),
  LIGHT = rgb('c6b89f'),
  DARK = rgb('9c8f7c'),
  WARM = rgb('bd9f80'),
  STEP = rgb('b8aa92'),
  TREAD = rgb('a39a85'),
  RUBBLE = rgb('a09a8e'),
  LOOSE = rgb('aba597'),
  GRASS = rgb('56663f'),
  DRY = rgb('686a48'),
  ROAD = rgb('bfb092'),
  SHADE = rgb('38312a');
const TONES = [STONE, LIGHT, DARK, STONE, LIGHT],
  TREADS = [TREAD, STEP, TREAD, STONE],
  TUMBLED = [RUBBLE, LOOSE, DARK, RUBBLE, LOOSE];

// ------------------------------------------------------------------------------------ parts

/** A flight between two heights: fine steps up close, a plain ramp of a few steps farther off. */
function climb(out, F, a, b, y, Y, d0, d1, detail, color = STEP) {
  stairs(out, 'pale', F, a, b, y, Y, d0, d1, detail > 2 ? Math.round((Y - y) / 0.38) : pick(detail, 1, 4, Math.round((Y - y) / 0.95)), color);
}

/** A drawing frame along a wall from one plan point to another: +X along the wall, +Z out of its face; returns it with its length. */
function along(out, [x0, z0], [x1, z1], y = 0) {
  const turn = (Math.atan2(z0 - z1, x1 - x0) * 180) / Math.PI;
  return [placed(out, { x: x0, y, z: z0, turn }), Math.hypot(x1 - x0, z1 - z0)];
}

/**
 * A range of vaulted rooms in the Puuc manner: a smooth warm wall with doorways, a moulding, the upper zone with its close columns, a
 * cornice, and fallen stone and grass above it.
 */
function wing(out, detail, from, to, depth, y, openings, { low = 2.6, high = 1.9, columns = true, crest = 0.9, w = 1.15, seed = 1, plain = false } = {}) {
  const [t, L] = along(out, from, to, y);
  const H = low + high + (plain ? 0.3 : 0.7);
  if (detail < 1) return block(t, 'stone', 0, -depth, L, 0, -0.4, H + crest * 0.6, STONE, { topSlot: 'grass', topColor: DRY });
  const F = facade([0, 0], [1, 0]);
  const r = rect(0, -depth, L, 0);
  courses(t, r, rect(0.02, -depth + 0.02, L - 0.02, -0.02), 0, low, pick(detail, 1, 1, 1, 3), { tones: [WARM, STONE, WARM, LIGHT], treads: TREADS, seg: pick(detail, 0, 0, 9, 3), seed, foot: 0.4, top: false });
  const band = rect(-0.16, -depth - 0.16, L + 0.16, 0.16);
  if (plain) {
    block(t, 'pale', -0.12, -depth - 0.12, L + 0.12, 0.12, low, low + 0.3, LIGHT, { bottom: detail > 2 });
    courses(t, r, rect(0.1, -depth + 0.1, L - 0.1, -0.1), low + 0.3, H, pick(detail, 1, 1, 1, 2), { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 9, 3), seed: seed + 3, topColor: TREAD });
  } else {
    for (const [a, b] of [[low, low + 0.35], [H - 0.35, H]]) sweep(t, 'pale', band, [[0, a], [0, b, LIGHT], [-0.4, b, LIGHT]], LIGHT);
    if (detail > 2) for (const a of [low, H - 0.35]) flat(t, 'pale', facade([0, 0.08], [1, 0]), 0, L, a - 0.02, a, 0, DARK);
    courses(t, rect(0.06, -depth + 0.06, L - 0.06, -0.06), rect(0.08, -depth + 0.08, L - 0.08, -0.08), low + 0.35, H - 0.35, 1, { tones: [DARK, STONE, DARK], treads: TREADS, seg: pick(detail, 0, 0, 11, 6), seed: seed + 5, top: false });
    // Fallen stone over the cornice, with grass on top.
    courses(t, rect(0.2, -depth + 0.2, L - 0.2, -0.2), rect(1, -depth + 0.8, L - 1, -1.1), H, H + crest, pick(detail, 1, 1, 1, 2), { tones: TUMBLED, treads: [RUBBLE, DRY], seg: pick(detail, 0, 0, 8, 3), rough: pick(detail, 0, 0, 0.2, 0.3), seed: seed + 9, topSlot: 'grass', topColor: DRY });
    if (detail > 2 && columns) {
      // Close-set columns with a plaited panel or a mask over every second room.
      const n = Math.round(L / 0.85);
      for (const i of range(n)) {
        const u = ((i + 0.5) * L) / n;
        const panel = Math.floor(u / 3.4) % 3 === 1;
        if (panel && i % 2) stud(t, 'pale', F, u - 0.62, u + 0.62, low + 0.55, low + high + 0.1, -0.1, 0.14 + (i % 4 === 1 ? 0.12 : 0), i % 4 === 1 ? LIGHT : STONE);
        else if (!panel) stud(t, 'pale', F, u - 0.2, u + 0.2, low + 0.35, H - 0.35, -0.1, 0.1, LIGHT, { top: false });
      }
    }
  }
  for (const u of openings) {
    flat(t, 'dark', F, u - w / 2, u + w / 2, 0.15, 2.15, 0.07, SHADE);
    if (detail > 2) {
      stud(t, 'pale', F, u - w / 2 - 0.3, u + w / 2 + 0.3, 2.15, 2.5, 0, 0.12, LIGHT, { bottom: true });
      for (const s of [-1, 1]) stud(t, 'pale', F, u + s * (w / 2 + 0.15) - 0.13, u + s * (w / 2 + 0.15) + 0.13, 0, 2.15, 0, 0.1, LIGHT, { top: false });
    }
  }
}

/** A heap of fallen stone on a rectangular plan, grassed over at the top, with stumps of walls. */
function heap(out, detail, { x, z, w, d, h, turn = 0, walls = 0, seed = 1, k = 0.9 }) {
  const t = placed(out, { x, z, turn });
  const [a, b] = [w / 2, d / 2],
    i = Math.min(h * k, a * 0.7, b * 0.7);
  courses(t, rect(-a, -b, a, b), rect(-a + i, -b + i, a - i, b - i), 0, h, pick(detail, 1, 1, 2, 4), { tones: TUMBLED, treads: [RUBBLE, DRY, GRASS], seg: pick(detail, 0, 0, 9, 4), rough: pick(detail, 0, 0, 0.3, 0.45), seed, foot: 2, topSlot: 'grass', topColor: DRY });
  if (!walls || detail < 1) return;
  const [p, q] = [a - i - 0.4, b - i - 0.4];
  if (detail < 2) return block(t, 'stone', -p, -q, p, -q + 1, h - 0.2, h + walls * 0.8, STONE);
  ragged(t, -p, -q, p, -q + 0.8, h - 0.2, walls, detail > 2 ? 7 : 4, seed, STONE);
  ragged(t, -p, q - 0.8, p * 0.1, q, h - 0.2, walls * 0.8, 3, seed + 2, LIGHT);
  ragged(t, -p, -q + 0.8, -p + 0.8, q - 0.8, h - 0.2, walls * 0.9, 3, seed + 4, STONE);
  ragged(t, p - 0.8, -q + 0.8, p, q - 0.8, h - 0.2, walls * 0.7, 3, seed + 6, LIGHT);
}

function palace(out, detail) {
  const far = detail < 1;
  // The long terrace, a wall of rough boulders, and the core of rubble and earth that carries the second storey.
  const T = [[-72.9, -112.9], [-91, -62.5], [-14, -35.3], [41.2, -24.4], [54.2, -20], [63.6, -46], [63.8, -117.2], [33.3, -121.2]];
  const mid = [-8, -72];
  const shrink = (ring, m) => ring.map(([x, z]) => [x + (mid[0] - x) * m, z + (mid[1] - z) * m]);
  courses(out, T, shrink(T, 0.008), 0, 1.7, pick(detail, 1, 1, 2, 3), { tones: [DARK, STONE, RUBBLE, STONE], treads: [RUBBLE], seg: pick(detail, 0, 0, 12, 5), rough: pick(detail, 0, 0, 0.15, 0.25), seed: 11, foot: 3, topSlot: 'grass', topColor: GRASS });
  const low = [[-71, -111.6], [-41.8, -92.6], [-20, -81], [-2, -74], [12, -61.4], [47, -52.6], [53.5, -112], [34, -121.8], [-16, -127.4], [-40, -125.4]],
    top = [[-54, -106], [-41.8, -93.6], [-20, -82], [-2, -75], [12, -62.4], [46, -53.6], [50, -104], [32, -109], [-13, -115.6], [-33, -114.6]];
  courses(out, low, top, 0, 6.9, pick(detail, 1, 1, 3, 6), { tones: [RUBBLE, DRY, LOOSE, GRASS], treads: [GRASS, DRY], treadSlot: 'grass', seg: pick(detail, 0, 0, 14, 6), rough: pick(detail, 0, 0, 0.4, 0.5), seed: 21, foot: 3, topColor: DRY });
  // The wings: west, middle with its projecting room, and the long east wing; the plain south wing stands forward on the left.
  const Y = 1.65;
  wing(out, detail, [-71.3, -97.4], [-43.2, -89.6], 5.2, Y, [4.6, 13.6, 18.6, 25.2], { seed: 31 });
  wing(out, detail, [-45, -86.3], [-22, -79], 6.4, Y, [4.2, 11.4, 19.4], { seed: 41 });
  wing(out, detail, [-22.4, -74.2], [-12.9, -69.7], 9, Y, [3, 7.4], { seed: 51, crest: 1.2 });
  wing(out, detail, [-12.4, -74.4], [-1.8, -69.3], 6.4, Y, [3.4, 8.6], { seed: 61 });
  wing(out, detail, [-4, -57.9], [46.2, -46], 5.6, Y, [10.6, 18.6, 27.4, 36, 42.4, 48.6], { seed: 71 });
  wing(out, detail, [-4, -73], [-4, -57.9], 6, Y, [4.4, 10.6], { seed: 81, columns: false });
  wing(out, detail, [-44.7, -48.6], [-33, -81.5], 4.6, Y, [4.2, 11, 17.8, 24.6, 31], { seed: 91, plain: true, low: 2.5, high: 1.2 });
  // The fallen north wing along the eastern edge and the low walls in the west.
  heap(placed(out, { y: Y }), detail, { x: 53, z: -81, w: 7.4, d: 60, h: 2.6, turn: -6.6, walls: 1.2, seed: 101, k: 0.6 });
  if (!far) {
    const [t, L] = along(out, [-76.5, -62], [-68.6, -86], Y);
    ragged(t, 0, -1, L, 0, 0, 1.5, 7, 3, STONE);
    // Broad steps in front of the west wing and the broken stair that leaned on the east wing.
    const [w] = along(out, [-60, -83.6], [-45.6, -79.6], 0);
    if (detail > 1) stairs(w, 'pale', facade([0, 0], [1, 0]), 0, 14, Y - 0.3, Y + 0.9, -6, -2.4, 3, STEP);
    const [e] = along(out, [-4, -57.9], [46.2, -46], Y);
    climb(e, facade([0, 0], [1, 0]), 2.2, 8.2, 0, 3.4, 0, 4.4, detail, LIGHT);
    // The stair up the terrace, where the causeway arrives.
    const [s] = along(out, [-15.6, -35.7], [-4.4, -33.5], 0);
    climb(s, facade([0, 0], [1, 0]), 0, 11, 0, 1.75, -1.4, 1.8, detail);
  }
  // The second storey: the well-kept eastern building, the broken western one, and the heap of the ruined tower between them.
  wing(out, detail, [6.9, -74.7], [37.9, -64.5], 5.6, 6.8, [2.8, 9.4, 11.4, 13.4, 19, 21, 23, 29.2], { low: 2.4, high: 1.8, seed: 111, w: 1.35 });
  heap(placed(out, { y: 6.8 }), detail, { x: -12, z: -96, w: 26, d: 17, h: 3.4, turn: -14, walls: 2.6, seed: 121 });
  heap(placed(out, { y: 6.8 }), detail, { x: -29.4, z: -90.6, w: 29, d: 6.4, h: 1, turn: -18, walls: 2.4, seed: 131, k: 0.4 });
}

/** The gateway: two small rooms with a vaulted passage between them, on a stepped platform; +Z here is the side of the western court. */
function arch(out, detail) {
  const t = placed(out, { x: -35.4, z: 109.4, turn: -134 });
  const D = 2.5,
    y0 = 1.3;
  courses(t, rect(-10, -5.4, 10, 5.4), rect(-9, -4.2, 9, 4.2), 0, y0, pick(detail, 1, 1, 3, 3), { tones: TONES, treads: TREADS, seg: pick(detail, 0, 0, 0, 5), rough: detail > 2 ? 0.08 : 0, seed: 211, foot: 2, topColor: STEP });
  if (detail < 1) {
    block(t, 'stone', -6.2, -D, 6.2, D, y0, 6.6, STONE);
    return block(t, 'stone', -2.4, -1, 2.4, 1, 6.6, 9.2, LIGHT);
  }
  // The outline of half the vault, from the floor to its crown.
  const V = [[1.5, y0], [1.52, 3.2], [1.3, 4.3], [0.9, 5.4], [0.45, 6.2], [0.16, 6.5]];
  for (const [e, F] of [[1, facade([0, D], [1, 0])], [-1, facade([0, -D], [-1, 0])]]) {
    for (const s of [-1, 1]) {
      for (const i of range(V.length - 1)) flatQuad(t, 'pale', F, [s * V[i][0], V[i][1]], [s * 2.3, V[i][1]], [s * 2.3, V[i + 1][1]], [s * V[i + 1][0], V[i + 1][1]], 0.35, i % 2 ? LIGHT : STONE);
      face(t, 'pale', [F.P(s * 2.3, y0, 0.35), F.P(s * 2.3, 6.5, 0.35), F.P(s * 2.3, 6.5, -0.4), F.P(s * 2.3, y0, -0.4)], [s * F.along[0], 0, s * F.along[1]], STONE);
    }
    flat(t, 'pale', F, -2.3, 2.3, 6.5, 7.5, 0.35, LIGHT);
    if (detail > 1) stud(t, 'pale', F, -2.6, 2.6, 7.2, 7.6, 0, 0.55, LIGHT, { bottom: true });
    for (const s of [-1, 1]) {
      const c = s * 4.3;
      if (e > 0) {
        // Court side: a doorway, the zigzag moulding, and above it a little thatched house in stone between trellis panels.
        flat(t, 'dark', F, c - 0.6, c + 0.6, y0 + 0.1, y0 + 2.1, 0.06, SHADE);
        if (detail < 2) continue;
        stud(t, 'pale', F, c - 1.9, c + 1.9, 3.75, 4.25, 0, 0.2, LIGHT, { bottom: true });
        if (detail > 2) for (const i of range(9)) face(t, 'dark', [F.P(c - 1.8 + i * 0.4, 3.85, 0.22), F.P(c - 1.4 + i * 0.4, 3.85, 0.22), F.P(c - 1.6 + i * 0.4, 4.15, 0.22)], F.normal3 ?? [0, 0, 1], DARK);
        stud(t, 'pale', F, c - 0.75, c + 0.75, 4.25, 5.7, 0, 0.26, LIGHT);
        flat(t, 'dark', F, c - 0.32, c + 0.32, 4.6, 5.4, 0.28, SHADE);
        if (detail > 2) {
          for (const i of range(3)) stud(t, 'pale', F, c - 1 + i * 0.12, c + 1 - i * 0.12, 5.7 + i * 0.3, 6 + i * 0.3, 0, 0.5 - i * 0.13, i % 2 ? STONE : LIGHT, { bottom: !i });
          for (const r of [-1, 1]) for (const i of range(3)) for (const j of range(3)) if ((i + j) % 2 === 0) stud(t, 'pale', F, c + r * 1.35 - 0.48 + i * 0.32, c + r * 1.35 - 0.16 + i * 0.32, 4.4 + j * 0.42, 4.82 + j * 0.42, 0, 0.12, LIGHT);
        } else stud(t, 'pale', F, c - 1, c + 1, 5.7, 6.4, 0, 0.4, LIGHT);
      } else if (detail > 1) {
        // Outer side: plain walls under a frieze of stepped frets.
        stud(t, 'pale', F, c - 1.9, c + 1.9, 3.75, 4.1, 0, 0.18, LIGHT, { bottom: true });
        for (const i of range(3)) stud(t, 'pale', F, c - 1.7 + i * 1.2, c - 0.7 + i * 1.2, 4.3, 6, 0, 0.14, i % 2 ? STONE : LIGHT);
        if (detail > 2) for (const i of range(3)) flat(t, 'dark', F, c - 1.45 + i * 1.2, c - 0.95 + i * 1.2, 4.7, 5.6, 0.16, DARK);
      }
    }
  }
  // The passage: its sides and the leaning vault.
  for (const s of [-1, 1])
    for (const i of range(V.length - 1)) face(t, 'stone', [[s * V[i][0], V[i][1], D + 0.35], [s * V[i][0], V[i][1], -D - 0.35], [s * V[i + 1][0], V[i + 1][1], -D - 0.35], [s * V[i + 1][0], V[i + 1][1], D + 0.35]], [-s, -0.5, 0], i ? RUBBLE : WARM);
  face(t, 'stone', [[-0.16, 6.5, D + 0.35], [0.16, 6.5, D + 0.35], [0.16, 6.5, -D - 0.35], [-0.16, 6.5, -D - 0.35]], [0, -1, 0], RUBBLE);
  face(t, 'stone', [[-2.3, 7.5, D + 0.35], [2.3, 7.5, D + 0.35], [2.3, 7.5, -D - 0.35], [-2.3, 7.5, -D - 0.35]], [0, 1, 0], TREAD);
  // The rooms, their ragged roofs, the broken outer ends and the crest over the middle.
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-6.3, -1.6] : [1.6, 6.3];
    const F = facade([0, D], [1, 0]),
      B = facade([0, -D], [-1, 0]);
    flat(t, 'stone', F, s < 0 ? a : 2.3, s < 0 ? -2.3 : b, y0, 6.4, 0, s < 0 ? STONE : WARM);
    flat(t, 'stone', B, s < 0 ? 2.3 : -b, s < 0 ? -a : -2.3, y0, 6.4, 0, STONE);
    face(t, 'stone', [[s * 6.3, y0, D], [s * 6.3, 6.4, D], [s * 6.3, 6.4, -D], [s * 6.3, y0, -D]], [s, 0, 0], DARK);
    face(t, 'stone', [[a, 6.4, D], [b, 6.4, D], [b, 6.4, -D], [a, 6.4, -D]], [0, 1, 0], TREAD);
    if (detail > 1) ragged(t, s < 0 ? -5.9 : 2.4, 0.4, s < 0 ? -2.4 : 5.9, 1.6, 6.3, 1.5, 3, 5 + s, LIGHT);
    if (detail > 1) courses(t, s < 0 ? rect(-9.4, -2.2, -6.2, 2.2) : rect(6.2, -2.2, 9.4, 2.2), s < 0 ? rect(-7.4, -1.6, -6.2, 1.6) : rect(6.2, -1.6, 7.4, 1.6), y0, 5.4, pick(detail, 1, 1, 2, 4), { tones: TUMBLED, treads: [RUBBLE, DRY], seg: detail > 2 ? 2 : 0, rough: 0.2, seed: 221 + s });
  }
  for (const [a, b, h] of detail > 1 ? [[-2.2, -1.5, 8.6], [-1, -0.35, 9.1], [0.35, 1, 9.1], [1.5, 2.2, 8.5]] : [[-2.2, 2.2, 8.8]]) block(t, 'pale', a, -0.6, b, 0.6, 7.45, h, LIGHT);
  if (detail > 1) block(t, 'pale', -1.7, -0.6, 1.7, 0.6, 8.5, 9.4, STONE, { bottom: true });
}
const flatQuad = (out, slot, F, a, b, c, d, z, color) => face(out, slot, [a, b, c, d].map(([u, y]) => F.P(u, y, z)), [F.P(0, 0, 1)[0] - F.P(0, 0, 0)[0], 0, F.P(0, 0, 1)[2] - F.P(0, 0, 0)[2]], color);

/** El Mirador: the steep cone of loose stone, the stepped base, the temple and the pierced wall that rises over its southern front. */
function mirador(out, detail) {
  const t = placed(out, { x: 29.5, z: 105, turn: -13 });
  const o = { tones: TUMBLED, treads: [LOOSE, RUBBLE, LOOSE, DARK], foot: 3 };
  const c = [[-18.6, -15.4], [-20, -13], [-20, 13], [-18, 15.6], [18, 15.6], [20, 13], [20, -13], [18, -15.4]],
    e = [[-6.6, -5.4], [-7.4, -4.6], [-7.4, 4.6], [-6.6, 5.4], [6.6, 5.4], [7.4, 4.6], [7.4, -4.6], [6.6, -5.4]];
  courses(t, c, e, 0, 11, pick(detail, 1, 3, 9, 17), { ...o, seg: pick(detail, 0, 0, 6, 2.6), rough: pick(detail, 0, 0, 0.35, 0.4), seed: 301, topColor: TREAD });
  for (const [i, k] of [0, 1, 2].entries()) if (detail > 1 || !i) block(t, 'stone', -6.4 + k * 0.4, -4.8 + k * 0.4, 6.4 - k * 0.4, 4.8 - k * 0.4, 10.6 + k * 0.7, detail > 1 ? 11.6 + k * 0.65 : 12.7, i % 2 ? LIGHT : STONE, { topColor: TREAD });
  courses(t, rect(-5.4, -3.6, 5.4, 3.6), rect(-5.3, -3.5, 5.3, 3.5), 12.6, 16.8, pick(detail, 1, 1, 2, 5), { tones: [LIGHT, WARM, STONE], treads: TREADS, seg: pick(detail, 0, 0, 0, 2.4), seed: 331, topColor: TREAD });
  if (detail > 1) sweep(t, 'pale', rect(-5.4, -3.6, 5.4, 3.6), [[0, 14.7], [0.2, 14.7, LIGHT], [0.2, 15.1, LIGHT], [0, 15.1, LIGHT]], LIGHT);
  const S = facade([0, 3.6], [1, 0]),
    N = facade([0, -3.6], [-1, 0]);
  if (detail > 0) {
    for (const u of [-3.6, 0, 3.6]) flat(t, 'dark', S, u - 0.6, u + 0.6, 12.7, 14.6, 0.08, SHADE);
    if (detail > 1) flat(t, 'dark', N, 2, 3, 12.7, 14.5, 0.08, SHADE);
  }
  // The roof comb, broken at both ends and pierced by rows of small openings.
  for (const [a, b, h] of far(detail) ? [[-4.6, 4.2, 20.4]] : [[-5, -3.4, 18.4], [-3.4, -1.4, 20.2], [-1.4, 1.8, 21.4], [1.8, 3.4, 20.6], [3.4, 4.6, 18.8]]) block(t, 'pale', a, 2.3, b, 3.5, 16.7, h, a < -2 || a > 2 ? STONE : LIGHT);
  if (detail > 1)
    for (const [y, us] of [[17.4, [-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4]], [18.6, [-2.8, -1.8, -0.6, 0.6, 1.4, 2.6]], [19.7, [-1, 0.2, 1.2]]])
      for (const u of us) {
        flat(t, 'dark', facade([0, 3.5], [1, 0]), u - 0.2, u + 0.2, y, y + 0.62, 0.05, SHADE);
        flat(t, 'dark', facade([0, 2.3], [-1, 0]), -u - 0.2, -u + 0.2, y, y + 0.62, 0.05, SHADE);
      }
  // The trace of the southern stair.
  if (detail > 1) courses(t, rect(-3.2, 4, 3.2, 18), rect(-2.8, 4, 2.8, 6.4), 0, 11.2, pick(detail, 1, 1, 8, 16), { tones: [STONE, DARK, STONE, RUBBLE], treads: [STEP, DRY, TREAD], seg: 0, seed: 341, foot: 2 });
}
const far = (detail) => detail < 1;

function south(out, detail) {
  // The causeway: a low walled road of white earth from the Palace to the southern group.
  const [t, L] = along(out, [-14.2, -35], [-8.8, 98], 0);
  courses(t, rect(0, 0, L, 7.6), rect(0.1, 0.25, L - 0.1, 7.35), 0, 0.75, 1, { tones: [STONE, RUBBLE, STONE], treads: [ROAD], seg: pick(detail, 0, 0, 24, 6), rough: detail > 2 ? 0.1 : 0, seed: 401, foot: 1.6, topColor: ROAD });
  if (detail < 1) {
    arch(out, detail);
    mirador(out, detail);
    return heap(out, detail, { x: -29, z: 88, w: 5, d: 32, h: 4, turn: -12, k: 0.2, seed: 411 });
  }
  // The floor before the Arch and below El Mirador.
  courses(out, [[-29.4, 104], [-24.4, 109], [3.2, 118], [-1.4, 149], [29.8, 162.6], [36, 151], [43, 122], [10.6, 113.8], [11, 107], [2, 110], [-22, 104]], [[-29, 104.4], [-24.2, 108.6], [3.6, 117.7], [-1, 148.7], [29.7, 162.1], [35.7, 151], [42.6, 122.3], [11, 114.4], [11, 107.4], [2, 110.4], [-22, 104.4]], 0, 0.6, 1, { tones: [RUBBLE, STONE, DARK], treads: [ROAD], seg: pick(detail, 0, 0, 0, 6), rough: 0, seed: 403, foot: 1.6, topSlot: 'grass', topColor: DRY });
  arch(out, detail);
  mirador(out, detail);
  // Rooms round the western court: the standing eastern range, fallen ones on the other sides.
  wing(out, detail, [-25.7, 73.9], [-31.4, 101], 4.8, 0.3, [3.6, 10.4, 17.4, 23.8], { low: 2.5, high: 1.5, seed: 421, crest: 0.7 });
  heap(out, detail, { x: -64.6, z: 89, w: 7, d: 35, h: 1.8, turn: -12, walls: 1.6, seed: 431, k: 0.6 });
  heap(out, detail, { x: -54.6, z: 114.6, w: 25, d: 7, h: 1.8, turn: -24, walls: 1.6, seed: 441, k: 0.6 });
  heap(out, detail, { x: -54, z: 59.6, w: 6.6, d: 9, h: 0.8, turn: -12, walls: 1.8, seed: 451, k: 0.6 });
  heap(out, detail, { x: -38.6, z: 63.6, w: 6.6, d: 9, h: 0.8, turn: -12, walls: 1.8, seed: 455, k: 0.6 });
  // The mounds south of the Arch and the colonnade and long mound beside El Mirador.
  heap(out, detail, { x: -54, z: 130, w: 18, d: 15, h: 5, turn: -20, walls: 1.2, seed: 461 });
  heap(out, detail, { x: -40, z: 145, w: 12, d: 9, h: 1.6, turn: -20, seed: 471 });
  heap(out, detail, { x: -12.6, z: 150, w: 20, d: 8, h: 1.6, turn: -8, walls: 1.4, seed: 481 });
  heap(out, detail, { x: 6, z: 134, w: 6, d: 25, h: 0.9, turn: -8, walls: 1.3, seed: 491, k: 0.4 });
  heap(out, detail, { x: 41.4, z: 138.4, w: 11, d: 28, h: 3.4, turn: -14, seed: 501 });
}

/** The Temple of the Columns, an L of rooms on its own low platform in the east, and a small ruin west of the Palace. */
function outliers(out, detail) {
  courses(out, [[104.6, -25.6], [101.4, 17], [122, 20.6], [128, -21]], [[105, -25.2], [101.9, 16.7], [121.6, 20.2], [127.5, -20.8]], 0, 1, pick(detail, 1, 1, 1, 2), { tones: [RUBBLE, STONE, DARK], treads: [RUBBLE], seg: pick(detail, 0, 0, 9, 5), rough: pick(detail, 0, 0, 0.1, 0.1), seed: 601, foot: 2.4, topSlot: 'grass', topColor: GRASS });
  wing(out, detail, [118.4, -14.6], [111.4, 17], 6, 0.9, [3.6, 10.4, 17, 23.6, 29.4], { seed: 611 });
  wing(out, detail, [107.4, -17.6], [124, -13.6], 5.4, 0.9, [3.4, 8], { seed: 621 });
  if (detail > 0) heap(out, detail, { x: -85.4, z: -17.2, w: 17, d: 17.6, h: 2, turn: 3, walls: 1.6, seed: 631 });
}

function build(out, detail) {
  palace(out, detail);
  south(out, detail);
  outliers(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['stone', 'pale', 'grass', 'dark'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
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

