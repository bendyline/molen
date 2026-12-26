/**
 * The National Museum of China on the east side of Tiananmen Square: the stone building of 1959 (Zhang Kaiji), one of
 * the Ten Great Buildings, and the halls gmp set inside it in 2011. The square sees the open gate of twelve square
 * piers between two pylons, over a broad stair, with the red drape, wreath and star on its parapet; long wings of two
 * tall window storeys between pilasters under a glazed orange eave; and eight-pier porticoes in the middle of the north
 * and south sides. Behind the gate lies a forecourt before the glass front of the new hall, whose wide bronze roofs on
 * white brackets rise in two steps over everything else.
 *
 * Frame (footprint.json): the origin is on the axis of the gate, 72 m behind its front; +Z runs west to the square and
 * +X south. Plans are the mapped building parts, made even about the axis. One recipe draws four levels: 0 skyline,
 * 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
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
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
/** A flat ring standing d proud of the wall, with its outer edge. */
function hoop(out, slot, F, u, y, r, h, w, d, n, color, base = 0) {
  const a = ring(u, y, r, h, n),
    b = ring(u, y, r + w, h + w, n);
  a.push(a[0]);
  b.push(b[0]);
  reveal(out, slot, F, b, a, d, d, color);
  reveal(out, slot, F, b, b, base, d, color);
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
/** Draws a half and its mirror image across x = 0. */
function both(out, draw) {
  draw(placed(out));
  draw(placed(out, { flip: true }));
}
/**
 * Stone courses as dark joints on a wall: long bed joints and staggered upright ones. `gaps` are openings
 * [u, half, low, spring] (round heads) the lines stop at.
 */
function courses(out, F, a, b, y, Y, detail, { slot = 'stone', color, h = 0.6, w = 1.9, t = 0.09, d = 0.03, gaps = [], seed = 0 } = {}) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((Y - y) / (detail > 2 ? h : h * 2.4)));
  const runs = (v) => {
    let free = [[a, b]];
    for (const [u, half, low, spring] of gaps) {
      if (v < low || v > spring + half) continue;
      const e = (v < spring ? half : Math.sqrt(half * half - (v - spring) * (v - spring))) + 0.02;
      free = free.flatMap(([p, q]) => [[p, Math.min(q, u - e)], [Math.max(p, u + e), q]]).filter(([p, q]) => q - p > 0.15);
    }
    return free;
  };
  for (const i of range(n)) {
    const v = y + ((Y - y) * i) / n,
      top = v + (Y - y) / n;
    if (i) for (const [p, q] of runs(v)) flat(out, slot, F, p, q, v - t / 2, v + t / 2, d, color);
    if (detail < 3) continue;
    const m = Math.floor((b - a) / w);
    for (const k of range(m)) {
      const u = a + ((k + 0.5 + (((i * 7 + k * 5 + seed) % 11) / 11 - 0.5) * 0.8) * (b - a)) / m;
      const clear = (at) => runs(at).some(([p, q]) => u > p + 0.1 && u < q - 0.1);
      if (clear(v + 0.02) && clear(top - 0.02)) flat(out, slot, F, u - t / 2, u + t / 2, v, top, d, color);
    }
  }
}
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  tile: { slot: 'trim', graph: 'tile_glazed', roughness: 0.5 },
  bronze: { slot: 'roof', graph: 'metal_painted', roughness: 0.55, metallic: 0.25 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const STONE = rgb('d3ccc0'),
  PALE = rgb('ddd7cb'),
  SHADE = rgb('b3aca0'),
  GRANITE = rgb('9d9a96'),
  STEP = rgb('a9a6a1');
const TILE = rgb('a65d2c'),
  RUST = rgb('8a4a26'),
  GREEN = rgb('4c5f4b');
const BRONZE = rgb('85753f'),
  DECK = rgb('9b9685'),
  GRAVEL = rgb('b5b1a6'),
  WHITE = rgb('e6e6e0');
const PANE = rgb('34506b'),
  BAR = rgb('56728a'),
  DARK = rgb('28343e');
const RED = rgb('c01f2c'),
  GOLD = rgb('e2b136');

const POD = 4.3;
const GATE = 43.4, // half width between the pylons
  PYLON = 54.3,
  END = 158.3;

/** A stone block on a plan ring with the glazed eave of the old building and a flat roof. */
function wing(out, plan, y, detail, { top = true, rise = 3.3, base = true, low = -1.2 } = {}) {
  const p = outwardRing(plan);
  extrude(out, 'stone', p, low, y - rise, STONE, { top: false });
  if (base && detail > 0) sweep(out, 'granite', p, [[0.5, -1.2], [0.5, POD - 0.4], [0.04, POD]], GRANITE);
  const s = y - rise;
  if (detail === 0) sweep(out, 'tile', p, [[0, s], [1.7, y - 0.7, TILE], [1.7, y, TILE]], TILE);
  else if (detail === 1) sweep(out, 'tile', p, [[0.15, s, TILE], [0.15, s + 0.7, TILE], [0.15, y - 1.2, GREEN], [1.7, y - 0.8, RUST], [1.7, y, TILE], [0, y + 0.1, TILE]], TILE);
  else sweep(out, 'tile', p, [[0, s, TILE], [0.4, s, RUST], [0.4, s + 0.65, TILE], [0.15, s + 0.65, TILE], [0.15, y - 1.45, GREEN], [0.6, y - 1.4, RUST], [0.6, y - 1.1, TILE], [1.7, y - 0.75, RUST], [1.7, y - 0.05, TILE], [1.3, y + 0.12, TILE], [0, y + 0.12, TILE]], TILE);
  if (top) cap(out, 'granite', offset(p, detail ? 0.02 : 1.7), y + (detail ? 0.1 : 0), GRAVEL);
}

/** Bays on a wall: two tall windows one over the other between pilasters, corbels at the eave. */
function bays(out, F, a, b, n, y, detail, { ends = [true, true], low = true, w = 3.55, posts = true } = {}) {
  const step = (b - a) / n,
    s = y - 3.3;
  const up = [s - 7.4, s - 1.25],
    down = [6.3, 12.4];
  if (detail === 0) {
    if (!posts || !low) return;
    for (let i = 0; i < n; i += 2) flat(out, 'glass', F, a + step * (i + 0.42), a + step * (Math.min(n, i + 2) - 0.42), down[0], up[1], 0.12, PANE);
    return;
  }
  for (const i of range(n)) {
    const u = a + step * (i + 0.5);
    for (const [Y0, Y1] of low ? [down, up] : [up]) {
      flat(out, 'glass', F, u - w / 2, u + w / 2, Y0, Y1, detail === 1 ? 0.12 : 0.07, PANE);
      if (detail < 3) continue;
      for (const k of [-0.32, 0.32]) flat(out, 'glass', F, u + k * w - 0.07, u + k * w + 0.07, Y0, Y1, 0.13, BAR);
      for (const k of [0.17, 0.42, 0.67]) flat(out, 'glass', F, u - w / 2, u + w / 2, Y0 + (Y1 - Y0) * k - 0.07, Y0 + (Y1 - Y0) * k + 0.07, 0.14, BAR);
      const frame = [[u - w / 2, Y0], [u - w / 2, Y1], [u + w / 2, Y1], [u + w / 2, Y0]],
        wide = [[u - w / 2 - 0.3, Y0], [u - w / 2 - 0.3, Y1 + 0.3], [u + w / 2 + 0.3, Y1 + 0.3], [u + w / 2 + 0.3, Y0]];
      reveal(out, 'stone', F, wide, frame, 0.3, 0.3, PALE);
      reveal(out, 'stone', F, wide, wide, 0, 0.3, PALE);
      reveal(out, 'stone', F, frame, frame, 0.3, 0.07, SHADE);
      stud(out, 'stone', F, u - w / 2 - 0.35, u + w / 2 + 0.35, Y0 - 0.35, Y0, 0, 0.42, PALE, { bottom: true });
    }
    if (detail === 3) {
      flat(out, 'stone', F, u - 1.3, u + 1.3, up[1] + 0.45, up[1] + 1.05, 0.08, SHADE);
      flat(out, 'glass', F, u - 0.55, u + 0.55, 1.1, 2.7, 0.56, DARK);
    }
  }
  if (!posts) return;
  for (const i of range(n + 1)) {
    if ((i === 0 && !ends[0]) || (i === n && !ends[1])) continue;
    const u = a + step * i;
    if (detail === 1) flat(out, 'stone', F, u - 0.65, u + 0.65, POD, s, 0.14, PALE);
    else stud(out, 'stone', F, u - 0.65, u + 0.65, POD - 0.1, s, 0, 0.75, PALE, { top: false });
    if (detail === 3) {
      stud(out, 'tile', F, u - 0.4, u + 0.4, s + 0.65, y - 1.1, 0.1, 1.05, RUST, { bottom: true });
      for (const k of [0.25, 0.5, 0.75]) if (i < n) flat(out, 'tile', F, u + step * k - 0.42, u + step * k + 0.42, s + 0.95, y - 1.7, 0.2, TILE);
    }
  }
}

/** A square stone pier with its foot. */
function pier(out, x, z, w, y, Y, detail) {
  block(out, 'stone', x - w / 2, z - w / 2, x + w / 2, z + w / 2, y, Y, PALE, { top: false });
  if (detail > 2) block(out, 'granite', x - w / 2 - 0.14, z - w / 2 - 0.14, x + w / 2 + 0.14, z + w / 2 + 0.14, y, y + 1.1, STEP);
}

/** The gate: piers in two rows, tie beams with carved shields, the glazed frieze and the stone parapet. */
function gate(out, detail) {
  const n = 11,
    step = (2 * GATE) / n,
    front = 72.2,
    back = 63.6;
  const F = facade([0, front], [1, 0]);
  const soffit = 26.7;
  for (const i of range(n + 1)) {
    const x = -GATE + step * i;
    const edge = i === 0 || i === n;
    if (detail === 0 && i % 2) continue;
    for (const z of detail > 1 ? [front - 0.85, back + 0.7] : [front - 0.85]) pier(out, edge ? x - Math.sign(x) * 0.5 : x, z, detail ? 1.65 : 2.2, detail ? POD : 0, soffit + 0.05, detail);
  }
  // The deck over it: ceiling, frieze, eave, parapet.
  if (detail < 2) {
    block(out, 'tile', -GATE - 0.2, back, GATE + 0.2, front, soffit, 30, RUST, { bottom: true });
    stud(out, 'tile', F, -GATE - 0.6, GATE + 0.6, 29.1, 30, 0, 1.8, TILE, { bottom: detail > 0 });
    block(out, 'stone', -GATE - 0.2, back, GATE + 0.2, front - 0.3, 29.9, 33.4, STONE);
  } else {
    block(out, 'stone', -GATE - 0.2, back, GATE + 0.2, front, soffit, 27.3, PALE, { bottom: true });
    for (const [G, d] of [[F, 0], [facade([0, back], [-1, 0]), 0]]) {
      flat(out, 'tile', G, -GATE - 0.2, GATE + 0.2, 27.3, 27.8, d + 0.06, TILE);
      flat(out, 'tile', G, -GATE - 0.2, GATE + 0.2, 27.8, 29.1, d + 0.06, GREEN);
      stud(out, 'tile', G, -GATE - 0.6, GATE + 0.6, 29.1, 29.45, 0, 1.25, RUST, { bottom: true });
      stud(out, 'tile', G, -GATE - 0.6, GATE + 0.6, 29.4, 30, 0, 1.95, TILE, { bottom: true });
    }
    block(out, 'tile', -GATE - 0.2, back + 0.02, GATE + 0.2, front - 0.02, 27.3, 30, RUST);
    block(out, 'stone', -GATE - 0.2, back, GATE + 0.2, front - 0.2, 29.95, 33.1, STONE, { top: false });
    block(out, 'stone', -GATE - 0.2, back - 0.15, GATE + 0.2, front, 33.05, 33.4, PALE, { bottom: true, topSlot: 'granite', topColor: GRAVEL });
  }
  // Tie beams between the piers, the shields over them.
  if (detail > 0)
    for (const z of detail > 1 ? [front - 0.55, back + 1.05] : [front - 0.55]) {
      block(out, 'stone', -GATE, z - 0.7, GATE, z, 22.75, 23.75, PALE, { bottom: detail > 1 });
    }
  if (detail > 1)
    for (const i of range(n)) {
      const x = -GATE + step * (i + 0.5);
      const G = facade([x, front - 0.75], [1, 0]);
      const shield = [[-0.95, 26.3], [0.95, 26.3], [0.95, 24.7], [0, 23.7], [-0.95, 24.7]];
      if (detail === 3) {
        reveal(out, 'stone', G, [...shield, shield[0]], [...shield, shield[0]], 0.65, 0, SHADE);
        fan(out, 'stone', shield.slice().reverse().map(([u, y]) => G.P(u, y, 0)), PALE);
        fan(out, 'stone', shield.map(([u, y]) => G.P(u * 0.6, 25.1 + (y - 25.1) * 0.62, 0.05)).reverse(), SHADE);
        for (const k of [0.2, 0.4, 0.6, 0.8]) flat(out, 'tile', F, x + step * (k - 0.5) - 0.45, x + step * (k - 0.5) + 0.45, 28.05, 28.85, 0.14, rgb('7a5a34'));
      } else fan(out, 'stone', shield.slice().reverse().map(([u, y]) => G.P(u, y, 0)), PALE);
      stud(out, 'tile', facade([x + step / 2, front], [1, 0]), -0.45, 0.45, 27.3, 29.3, 0, 1.0, TILE, { bottom: detail > 2 });
    }
  emblem(out, F, detail);
  if (detail < 3) return;
  for (const i of range(9)) {
    const x = (i - 4) * 9.4;
    lathe(out, 'bronze', [x, 68], [[33.3, 0.17, 0.17], [41.5, 0.1, 0.1]], 5, WHITE);
  }
}

/** The red drape on the parapet with the golden wreath and star. */
function emblem(out, F, detail) {
  const y = 32.6,
    W = 13.2;
  if (detail === 0) {
    flat(out, 'tile', F, -W, W, 30.2, 34.4, 0.25, RED);
    return;
  }
  // Swags: the drape's upper line sinks between its golden knots.
  const knots = [2.9, 5.6, 8.4, 11, W];
  const height = (u) => 35 - (Math.abs(u) - 2.9) * 0.1;
  for (const s of [-1, 1]) {
    let a = 0;
    for (const k of knots) {
      const [p, q] = s < 0 ? [-k, -a] : [a, k];
      const quad = [F.P(p, 30.1, 0.35), F.P(q, 30.1, 0.35), F.P(q, height(q || s * 2.9), 0.55), F.P(p, height(p || s * 2.9), 0.55)];
      face(out, 'tile', quad, out3(F), RED);
      if (detail > 1) {
        // Folds, then the knot and its tassel.
        const m = detail === 3 ? 5 : 2;
        for (const i of range(m)) {
          const u = p + ((q - p) * (i + 0.5)) / m;
          face(out, 'tile', [F.P(u - 0.17, 30.2, 0.42), F.P(u + 0.17, 30.2, 0.42), F.P(u + 0.1, height(u) - 0.6, 0.6), F.P(u - 0.1, height(u) - 0.6, 0.6)], out3(F), rgb('9c1624'));
        }
        const c = s * k;
        stud(out, 'tile', F, c - 0.75, c + 0.75, height(c) - 0.3, height(c) + 0.45, 0.2, 0.95, GOLD, { bottom: true });
        if (detail === 3) stud(out, 'tile', F, c - s * 0.55 - 0.22, c - s * 0.55 + 0.22, height(c) - 2.2, height(c) - 0.25, 0.4, 0.8, GOLD, { bottom: true });
      }
      a = k;
    }
    face(out, 'tile', [F.P(s * W, 30.1, 0.35), F.P(s * W, 30.1, -0.3), F.P(s * W, height(W), -0.3), F.P(s * W, height(W), 0.55)], [s, 0, 0], RED);
  }
  // The back of the drape stands over the parapet.
  face(out, 'tile', [F.P(-W, 33, -0.3), F.P(W, 33, -0.3), F.P(W, height(W), -0.3), F.P(2.9, 35, -0.3), F.P(-2.9, 35, -0.3), F.P(-W, height(W), -0.3)], out3(F, -1), RED);
  const n = pick(detail, 0, 10, 16, 32);
  pane(out, 'tile', F, ring(0, y, 1.95, 1.95, n), 0.75, rgb('d02a34'));
  hoop(out, 'tile', F, 0, y, 1.95, 1.95, 0.75, 1.05, n, GOLD, -0.3);
  const star = range(10).map((i) => {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 0.62 : 1.6;
    return F.P(r * Math.sin(a), y + r * Math.cos(a), 0.85);
  });
  const c = F.P(0, y, 1.2);
  for (const i of range(10)) face(out, 'tile', [star[i], star[(i + 1) % 10], c], out3(F), i % 2 ? rgb('c9962a') : rgb('f0c95a'));
}

/** One of the two pylons beside the gate (drawn for x > 0). */
function pylon(out, detail) {
  const x0 = GATE - 0.2,
    x1 = PYLON,
    z0 = 59.8,
    z1 = 74.2;
  const mid = [(x0 + x1) / 2, (z0 + z1) / 2],
    [hx, hz] = [(x1 - x0) / 2, (z1 - z0) / 2];
  const at = (d) => rect(mid[0] - hx - d, mid[1] - hz - d, mid[0] + hx + d, mid[1] + hz + d);
  if (detail === 0) {
    block(out, 'stone', x0, z0, x1, z1, -1.2, 35, STONE, { top: false });
    sweep(out, 'stone', at(0), [[0, 35], [0.9, 37.2], [0.9, 38], [-3.6, 40]], PALE);
    cap(out, 'stone', at(-3.6), 40, PALE);
    return;
  }
  const profile = detail === 1
    ? [[0, -1.2], [0, 29.9], [0.25, 30], [0.1, 30.4], [0.1, 33.7], [-0.7, 33.8], [-0.7, 36], [1, 37.7], [1, 38.2], [-1.4, 38.3], [-1.4, 39.1], [-3.8, 40]]
    : [[0.55, -1.2], [0.55, POD - 0.3], [0, POD], [0, 29.7], [0.3, 29.8], [0.3, 30.2], [0.08, 30.3], [0.08, 33.4], [0.35, 33.5], [0.35, 33.9], [-0.7, 34], [-0.7, 35.9], [-0.35, 36], [-0.35, 36.3], [0.5, 37.1], [0.5, 37.3], [1, 37.4], [1, 38.2], [-1.2, 38.35], [-1.2, 38.9], [-1.6, 38.9], [-1.6, 39.3], [-4, 40]];
  sweep(out, 'stone', at(0), profile.map(([d, y], i) => [d, y, detail > 1 && i < 3 ? GRANITE : d < 0 && y < 36 ? SHADE : STONE, detail > 1 && i < 3 ? 'granite' : 'stone']), STONE);
  cap(out, 'stone', at(profile.at(-1)[0]), 40, PALE);
  if (detail < 3) return;
  const F = facade([mid[0], z1], [1, 0]);
  courses(out, F, -hx + 0.05, hx - 0.05, POD + 0.3, 29.6, detail, { slot: 'stone', color: SHADE, h: 1.27, w: 2.4, t: 0.07, d: 0.05 });
  // Dentils under the cornice, the sails in relief and the name in two lines.
  for (const G of [F, facade([x1, mid[1]], [0, -1]), facade([x0, mid[1]], [0, 1]), facade([mid[0], z0], [-1, 0])]) {
    const h = G === F || G.normal[1] < 0 ? hx : hz;
    for (let u = -h; u < h; u += 0.92) stud(out, 'stone', G, u, u + 0.46, 36.35, 36.95, -0.4, 0.42, PALE, { bottom: true, top: false });
  }
  for (const k of [-1.35, 0, 1.35]) {
    const m = 1 - Math.abs(k) * 0.14;
    fan(out, 'stone', [F.P(k - 0.5, 31, 0.2), F.P(k + 0.62, 31, 0.2), F.P(k + 0.5, 32 + m * 0.7, 0.2), F.P(k - 0.1, 32.1 + m, 0.2)], SHADE);
  }
  for (const k of range(7)) flat(out, 'tile', F, -2.7 + k * 0.8, -2.15 + k * 0.8, 26.3, 26.9, 0.09, rgb('8d7a5a'));
  flat(out, 'tile', F, -2.7, 2.65, 25.1, 25.35, 0.09, rgb('a39478'));
}

/** A flight of `n` steps against a face, from height `Y` down to the ground over `run` metres: treads, risers and cheeks. */
function flight(out, F, a, b, Y, run, n) {
  const [o, q] = [F.P(0, 0, 0), F.P(1, 0, 0)];
  const side = (s) => [(q[0] - o[0]) * s, 0, (q[2] - o[2]) * s];
  const at = (i) => (run * i) / n,
    top = (i) => Y * (1 - (i + 0.5) / n) + 0.05;
  for (const i of range(n)) {
    const y = top(i),
      low = i === n - 1 ? -1.2 : top(i + 1),
      color = i % 2 ? STEP : GRANITE;
    face(out, 'granite', [F.P(a, y, at(i)), F.P(b, y, at(i)), F.P(b, y, at(i + 1)), F.P(a, y, at(i + 1))], UP, STEP);
    face(out, 'granite', [F.P(a, low, at(i + 1)), F.P(b, low, at(i + 1)), F.P(b, y, at(i + 1)), F.P(a, y, at(i + 1))], out3(F), color);
    for (const [u, s] of [[a, -1], [b, 1]]) face(out, 'granite', [F.P(u, -1.2, at(i)), F.P(u, -1.2, at(i + 1)), F.P(u, y, at(i + 1)), F.P(u, y, at(i))], side(s), GRANITE);
  }
}

/** The portico in the middle of the south side (and, mirrored, of the north side). */
function sidePortico(out, detail) {
  const x = 164.4,
    wall = 155.6,
    c = 1.4,
    n = 7,
    step = 7.6,
    half = (n * step) / 2;
  const F = facade([x, c], [0, -1]);
  if (detail > 0) for (const i of range(n + 1)) pier(out, x - 0.8, c - half + i * step, detail === 1 ? 1.8 : 1.6, POD, 26.3, detail);
  else for (const i of range(4)) pier(out, x - 0.9, c - half + ((i + 0.5) * 2 * half) / 4, 2.4, 0, 26.3, 0);
  block(out, 'granite', wall - 1, c - half - 1.4, x + 0.5, c + half + 1.4, -1.2, POD, STEP);
  // Roof: beam, frieze, eave.
  const plan = rect(wall - 4, c - half - 1, x, c + half + 1);
  wing(out, plan, 30, detail, { base: false, low: 25.6, rise: 3.4 });
  cap(out, 'stone', plan, 25.6, SHADE, { down: true });
  if (detail > 0) block(out, 'stone', x - 1.2, c - half, x - 0.5, c + half, 22.6, 23.5, PALE, { bottom: detail > 1 });
  if (detail > 1) for (const i of range(n)) flat(out, 'stone', F, -half + (i + 0.5) * step - 0.85, -half + (i + 0.5) * step + 0.85, 23.5, 25.7, -0.7, SHADE);
  // Steps to the garden side.
  if (detail > 0) {
    const m = pick(detail, 0, 1, 5, 9);
    flight(out, facade([x + 0.5, c], [0, -1]), 2 - half, half - 2, POD, 9, m);
  }
}

/** Everything of the old building that has a twin on the other side of the axis. */
function half(out, detail) {
  pylon(out, detail);
  const H = 27.2;
  // The wing toward the square, the corner pavilions, the side wing with its portico.
  wing(out, rect(PYLON - 0.4, 47.6, 133, 67), H, detail);
  if (detail === 0) wing(out, rect(131.6, -75.2, 156.4, 74), H + 0.02, 0);
  else {
    wing(out, rect(131.6, 49.5, END, 74), H + 0.02, detail);
    wing(out, rect(132.6, -52, 155.6, 51), H - 0.02, detail);
    wing(out, rect(131.6, -75.2, END, -50.5), H + 0.02, detail);
  }
  bays(out, facade([0, 67], [1, 0]), PYLON + 0.3, 131.4, 12, H, detail, { ends: [false, false] });
  bays(out, facade([0, 74], [1, 0]), 141.9, 148, 1, H, detail, { posts: false });
  bays(out, facade([0, 47.6], [-1, 0]), -131.6, -PYLON, 12, H, Math.min(detail, 2), { low: false, posts: false });
  const S = facade([155.6, 0], [0, -1]);
  bays(out, S, -49.4, -29.4, 3, H, detail, { ends: [false, true] });
  bays(out, S, -25.4, 22.6, 7, H, Math.min(detail, 2), { ends: [false, false], posts: false });
  bays(out, S, 30.2, 50.4, 3, H, detail, { ends: [true, false] });
  const T = facade([END, 0], [0, -1]);
  bays(out, T, -64.8, -58.7, 1, H, detail, { posts: false });
  bays(out, T, 59.8, 65.9, 1, H, detail, { posts: false });
  bays(out, facade([0, -75.2], [-1, 0]), -154.6, -135.3, 3, H, detail);
  sidePortico(out, detail);
  // The side of the forecourt, with its own piers.
  wing(out, rect(GATE, 8, PYLON + 0.3, 60.5), H - 0.6, detail, { base: false });
  const C = facade([GATE, 0], [0, 1]);
  if (detail > 0) bays(out, C, 33.6, 59.6, 4, H - 0.6, Math.min(detail, 2));
  // The infill between the old wing and the new halls, and the lower ring at the back.
  block(out, 'stone', 53, 17, 134, 48, -1.2, 16, SHADE, { topSlot: 'granite', topColor: GRAVEL });
  if (detail > 0) block(out, 'stone', 115, -76, 134, -24, -1.2, 16, SHADE, { topSlot: 'granite', topColor: GRAVEL });
  wing(out, rect(52, -114.6, 116, -14), H - 0.7, detail);
  bays(out, facade([0, -114.6], [-1, 0]), -114, -51, 10, H - 0.7, detail);
  bays(out, facade([116, 0], [0, -1]), 77, 112.6, 6, H - 0.7, detail);
  if (detail > 0) block(out, 'granite', 30, -122, 127, -110, -1.2, POD - 0.1, STEP);
  if (detail === 3) for (const i of range(6)) lathe(out, 'bronze', [60.8 + i * 13, 65], [[27.2, 0.17, 0.17], [34.5, 0.1, 0.1]], 5, WHITE);
}

/** A new hall: glass, tiers of white brackets leaning out, and a wide flat bronze roof whose edge is `plan`. */
function hall(out, plan, floor, y, detail) {
  const p = outwardRing(plan);
  if (detail === 0) {
    extrude(out, 'glass', offset(p, -5.5), floor, y - 1.5, PANE, { top: false });
    sweep(out, 'bronze', p, [[-5.5, y - 3.4], [-0.8, y - 1.5, WHITE], [0, y, BRONZE]], WHITE);
    cap(out, 'bronze', p, y, DECK);
    return;
  }
  const s = y - 5.3;
  extrude(out, 'glass', offset(p, -6.2), floor, s, PANE, { top: false });
  sweep(out, 'bronze', p, [[-6.2, s - 0.02], [-5.9, s], [-5.9, s + 0.55]], WHITE);
  // Dark behind the brackets, so the tiers read.
  sweep(out, 'glass', p, [[-5.9, s + 0.5], [-3.4, y - 1.6]], rgb('6c7276'));
  if (detail > 1)
    for (const k of range(3)) {
      const d = -5.35 + k * 0.95,
        Y = s + 0.95 + k * 1.0;
      sweep(out, 'bronze', p, [[d - 0.75, Y], [d, Y], [d, Y + 0.5], [d - 0.75, Y + 0.5]], WHITE);
    }
  else sweep(out, 'bronze', p, [[-5.2, s + 1], [-4.2, s + 2]], WHITE);
  sweep(out, 'bronze', p, [[-3.6, y - 1.6], [-1.2, y - 1.45], [0, y - 0.25], [0, y], [-0.9, y + 0.12]], BRONZE);
  cap(out, 'bronze', offset(p, -0.9), y + 0.12, DECK);
  if (detail < 2) return;
  // Uprights in the glass, brackets over them.
  const w = offset(p, -6.2);
  for (const i of range(w.length)) {
    const F = wallFace(w[i], w[(i + 1) % w.length]);
    if (F.length < 9) continue;
    const m = Math.max(1, Math.round(F.length / pick(detail, 0, 0, 7.8, 3.9)));
    for (const j of range(m + 1)) {
      const u = 0.3 + ((F.length - 0.6) * j) / m;
      flat(out, 'bronze', F, u - 0.16, u + 0.16, floor, s, 0.1, WHITE);
      if (detail === 3 && j % 2 === 0) face(out, 'bronze', [F.P(u - 0.14, s + 0.5, 0.5), F.P(u + 0.14, s + 0.5, 0.5), F.P(u + 0.14, y - 1.6, 3), F.P(u - 0.14, y - 1.6, 3)], out3(F), WHITE);
    }
  }
}

function halls(out, detail) {
  // One roof in the shape of a cross; two higher ones on it.
  const cross = [[-49.5, 33], [49.5, 33], [49.5, 19], [128, 19], [128, -25.5], [55.4, -25.5], [55.4, -103.6], [-55.4, -103.6], [-55.4, -25.5], [-128, -25.5], [-128, 19], [-49.5, 19]];
  hall(out, cross, 4, 35.6, detail);
  hall(out, rect(-43.5, -34, 43.5, 24.2), 35.6, 41.3, detail);
  hall(out, rect(-31.5, -96, 31.5, -48), 35.6, 41.3, detail);
  if (detail > 0) {
    const sky = (x0, z0, x1, z1) => block(out, 'glass', x0, z0, x1, z1, 41.3, 42.5, rgb('8ea3af'));
    sky(-19.6, -19, 19.6, 5.7);
    sky(-19.6, -84.5, 19.6, -59.5);
    if (detail > 1) for (const s of [-1, 1]) for (const [a, b] of [[5, 18.4], [-30.2, -16.6]]) sky(s < 0 ? -30.5 : 23.2, a, s < 0 ? -23.2 : 30.5, b);
  }
  if (detail === 0) return;
  // The entrance front on the forecourt: stone piers and white beams before the glass.
  const F = facade([0, 26.8], [1, 0]);
  const m = pick(detail, 0, 6, 12, 12);
  for (const i of range(m)) {
    const u = -39 + (78 * i) / (m - 1);
    if (detail === 1) flat(out, 'stone', F, u - 1, u + 1, POD, 30.2, 0.3, PALE);
    else stud(out, 'stone', F, u - 0.8, u + 0.8, POD, 30.2, 0, 1.6, PALE, { top: false });
  }
  for (const y of [22, 25.4]) stud(out, 'bronze', F, -42.6, 42.6, y, y + 0.7, 0, 1.3, WHITE, { bottom: detail > 1 });
  if (detail > 2) for (const u of range(30)) flat(out, 'bronze', F, -42 + u * 2.9, -41.8 + u * 2.9, POD, 22, 0.08, BAR);
}

/** The terrace of the forecourt and the stair to the square. */
function terrace(out, detail) {
  block(out, 'granite', -GATE - 1, 20, GATE + 1, 78, -1.2, POD, STEP);
  // Cheeks before the pylons, then the flights between them.
  const n = pick(detail, 1, 4, 10, 20),
    run = 14.5,
    w = 34;
  if (detail === 0) return face(out, 'granite', [[-w, 0, 78 + run], [w, 0, 78 + run], [w, POD, 78], [-w, POD, 78]], UP, STEP);
  for (const s of [-1, 1]) {
    block(out, 'granite', Math.min(s * w, s * 56), 73, Math.max(s * w, s * 56), 82, -1.2, POD + 0.9, GRANITE, { topColor: STEP });
    for (const i of range(3)) if (detail > 1) block(out, 'granite', Math.min(s * (w + 0.2), s * (54 - i * 4)), 81, Math.max(s * (w + 0.2), s * (54 - i * 4)), 84 + i * 2.6, -1.2, POD * (0.72 - i * 0.24), GRANITE, { topColor: STEP });
  }
  flight(out, facade([0, 78], [1, 0]), -w, w, POD, run, n);
}

function build(out, detail) {
  both(out, (o) => half(o, detail));
  gate(out, detail);
  halls(out, detail);
  terrace(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'granite', 'bronze', 'tile', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
