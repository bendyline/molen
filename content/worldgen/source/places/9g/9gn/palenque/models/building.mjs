/**
 * Palenque, Chiapas, Mexico: the Palace (Maya, 7th-8th century) with its four-storey tower on the stepped platform, and above it to the
 * south-east the Temple of the Cross group: the Temples of the Cross, the Sun and the Foliated Cross and the smaller Temples XIV and XV,
 * as the ruins stand today. Round the plazas stand plain stepped masses on the mapped plans of the neighbouring ruins (Temples of the Skull,
 * XII and XIII, the ball court, the Temple of the Count, the northern platform, Temple X). The Temple of the Inscriptions beside them is a
 * model of its own.
 *
 * Frame (footprint.json, heading -15 degrees): the axes of Maudslay's plan of the Palace. -Z is the plan's top (15 degrees east of north),
 * +X the east side. Y = 0 the plaza at the foot of the Palace (149 m); the plaza of the Cross group stands at Y = 16.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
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
/** The four walls of a block round [x, z], each with u = 0 at its middle: south (+Z), east, north, west. */
const sides = (x, z, hx, hz = hx) => [facade([x, z + hz], [1, 0]), facade([x + hx, z], [0, -1]), facade([x, z - hz], [-1, 0]), facade([x - hx, z], [0, 1])];
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  pale: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
};

const STONE = rgb('a39c8d'),
  LIGHT = rgb('b5ad9d'),
  STEP = rgb('b0a897'),
  RUBBLE = rgb('8f897c'),
  WALL = rgb('c8bfac'),
  PIER = rgb('d0c8b6'),
  ROOF = rgb('8d887d'),
  LICHEN = rgb('777369'),
  FLOOR = rgb('a59b85'),
  GRASS = rgb('4b5335'),
  SHADE = rgb('4a4438'),
  INNER = rgb('847b69');

/** Metres of a point on Maudslay's plan (pixels of the 1280 px copy, 16.68 px to the metre). */
const U = (x, y) => [(x - 645) / 16.68, (y - 940) / 16.68];
const TOP = 9.5;

// ------------------------------------------------------------------------------------ parts

/** The runs left between openings. */
function between(a, b, holes) {
  const list = [];
  let at = a;
  for (const [u, v] of holes) {
    list.push([at, u]);
    at = v;
  }
  list.push([at, b]);
  return list.filter(([u, v]) => v - u > 0.05);
}
/** `n` even openings of width `w` over a..b. */
const even = (a, b, n, w) => range(n).map((i) => a + ((b - a) * (i + 0.5)) / n).map((c) => [c - w / 2, c + w / 2]);

/**
 * A Maya vaulted building, two corridors deep, long along X with its fronts to +-Z, floor at y = 0: walls or piers, a projecting
 * cornice, the sloping roof storey, a second cornice and the flat top.
 */
function vaulted(o, detail, { L, D, h = 3, rise = 2.5, front = [], back = [], comb, tall = 2.5, head = 2.4, slope = 1.15 }) {
  const x = L / 2,
    z = D / 2,
    t = 0.95;
  const F = facade([0, z], [1, 0]),
    B = facade([0, -z], [-1, 0]);
  if (detail < 2) {
    block(o, 'pale', -x, -z, x, z, -0.3, h, WALL, { top: false });
    if (detail > 0) for (const [G, holes] of [[F, front], [B, back]]) for (const [a, b] of holes) flat(o, 'dark', G, a, b, 0, head, 0.12, SHADE);
  } else {
    for (const [G, holes] of [[F, front], [B, back]]) {
      if (!holes.length) {
        flat(o, 'pale', G, -x, x, -0.3, h, 0, WALL);
        continue;
      }
      for (const [i, [a, b]] of between(-x, x, holes).entries()) stud(o, 'pale', G, a, b, -0.3, head, -t, 0, i % 2 ? WALL : PIER, { top: false, ends: true });
      flat(o, 'pale', G, -x, x, head, h, 0, WALL);
      for (const [a, b] of holes) {
        quad4(o, 'pale', G.P(a, head, -t), G.P(b, head, -t), G.P(b, head, 0), G.P(a, head, 0), INNER);
        flat(o, 'pale', G, a - 0.6, b + 0.6, -0.1, head + 1, -(z - 0.45), INNER);
        quad4(o, 'pale', G.P(a - 0.6, 0.02, 0), G.P(b + 0.6, 0.02, 0), G.P(b + 0.6, 0.02, -(z - 0.45)), G.P(a - 0.6, 0.02, -(z - 0.45)), FLOOR);
        if (detail > 2) {
          // The door in the wall between the corridors, and the vault leaning over the gallery.
          if ((a + x) % 3 < 1.6) flat(o, 'dark', G, (a + b) / 2 - 0.55, (a + b) / 2 + 0.55, 0, 2.1, -(z - 0.52), SHADE);
          quad4(o, 'pale', G.P(a - 0.6, head, -t), G.P(b + 0.6, head, -t), G.P(b + 0.6, head + 0.9, -(z - 0.5)), G.P(a - 0.6, head + 0.9, -(z - 0.5)), INNER);
        }
      }
    }
    for (const s of [-1, 1]) flat(o, 'pale', facade([s * x, 0], [0, -s]), -z, z, -0.3, h, 0, WALL);
  }
  const ringOf = rect(-x, -z, x, z);
  const T = h + rise;
  const profile = detail > 1
    ? [[0, h], [0.5, h, INNER], [0.5, h + 0.3, LIGHT], [0.12, h + 0.42, ROOF], [-slope + 0.25, T - 0.5, LICHEN], [-slope + 0.55, T - 0.45, INNER], [-slope + 0.5, T - 0.1, LIGHT], [-slope, T, ROOF]]
    : detail
      ? [[0, h], [0.5, h, INNER], [0.5, h + 0.35, LIGHT], [-slope, T, LICHEN]]
      : [[0.3, h], [-slope, T, LICHEN]];
  sweep(o, 'stone', outwardRing(ringOf), profile, ROOF);
  cap(o, 'stone', offset(outwardRing(ringOf), -slope), T, ROOF);
  if (comb === 'stubs' && detail > 1) {
    const n = Math.floor((L - 3) / 1.25);
    for (const i of range(n)) {
      if ((i * 7) % 11 === 3) continue;
      const u = -L / 2 + 1.7 + i * 1.25,
        y = T + 0.35 + ((i * 5) % 4) * 0.12;
      if (detail > 2) for (const s of [-0.75, 0.75]) block(o, 'stone', u - 0.32, s - 0.3, u + 0.32, s + 0.3, T - 0.05, y, i % 2 ? STONE : ROOF);
      else if (i % 2) block(o, 'stone', u - 0.9, -0.6, u + 0.5, 0.6, T - 0.05, y, STONE);
    }
  }
  if (comb === 'lattice') {
    // The roof comb: two leaning lattice walls held by cross stones, open to the sky.
    const w = L * 0.31,
      y0 = T - 0.1,
      Y = T + tall;
    if (detail < 2) {
      block(o, 'stone', -w, -0.7, w, 0.7, y0, Y, STONE);
      if (detail) for (const G of [facade([0, 0.7], [1, 0]), facade([0, -0.7], [-1, 0])]) for (const [a, b] of even(-w, w, 3, w * 0.42)) flat(o, 'dark', G, a, b, y0 + 0.5, Y - 0.5, 0.12, INNER);
      return;
    }
    const rows = 3,
      cols = detail > 2 ? 6 : 4;
    for (const s of [-1, 1]) {
      const at = (y) => s * (0.95 - ((y - y0) / tall) * 0.45);
      for (const r of range(rows + 1)) {
        const y = y0 + ((Y - y0 - 0.32) * r) / rows,
          c = at(y);
        block(o, 'stone', -w - 0.06, c - 0.26, w + 0.06, c + 0.26, y, y + 0.32, r % 2 ? LIGHT : STONE, { bottom: true });
      }
      for (const i of range(cols)) {
        const u = -w + 0.28 + ((2 * w - 0.56) * i) / (cols - 1);
        for (const r of range(rows)) {
          const y = y0 + ((Y - y0 - 0.32) * r) / rows + 0.32,
            z1 = at(y);
          block(o, 'stone', u - 0.26, z1 - 0.21, u + 0.26, z1 + 0.21, y, y0 + ((Y - y0 - 0.32) * (r + 1)) / rows, STONE, { top: false });
        }
      }
    }
  }
}

/** A broken end of a vault, its section to +Z: the keyhole opening in a stump of masonry `L` long. */
function stump(o, detail, { w = 3.4, h = 4.4, L = 4, hole = true }) {
  const s = [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.6], [w * 0.36, h * 0.78], [w * 0.2, h], [-w * 0.24, h * 0.94], [-w * 0.4, h * 0.74], [-w / 2, h * 0.58]];
  const F = facade([0, 0], [1, 0]);
  face(o, 'stone', s.map(([u, y]) => F.P(u, y, 0)), [0, 0, 1], LIGHT);
  face(o, 'stone', s.map(([u, y]) => F.P(u, y, -L)), [0, 0, -1], STONE);
  s.forEach(([u, y], i) => {
    const [v, Y] = s[(i + 1) % s.length];
    if (i) face(o, 'stone', [F.P(u, y, 0), F.P(v, Y, 0), F.P(v, Y - 0.25, -L), F.P(u, Math.max(0, y - 0.25), -L)], [Y - y, u - v + 0.001, 0], i % 2 ? RUBBLE : STONE);
  });
  if (hole && detail > 0) face(o, 'dark', [[-0.75, 0.05], [0.75, 0.05], [0.8, h * 0.45], [0.35, h * 0.68], [-0.35, h * 0.68], [-0.8, h * 0.45]].map(([u, y]) => F.P(u, y, 0.12)), [0, 0, 1], SHADE);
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

/** A stepped base about the origin, front +Z: `n` battered tiers with ledges, the top ring w x d at height h. */
function tiers(o, detail, { w, d, h, n, spread, grass = false, color = STONE }) {
  const m = detail > 1 ? n : detail ? Math.min(3, n) : 1;
  const ringTop = outwardRing(rect(-w / 2, -d / 2, w / 2, d / 2));
  const profile = [[spread + 0.4, -2]];
  for (const i of range(m)) {
    const y = (h * (i + 1)) / m,
      out = spread * (1 - i / m),
      b = m === 1 ? spread : Math.min(0.6, (spread / m) * 0.4);
    profile.push([out - b, y, i % 2 ? color : LIGHT, 'stone']);
    if (i < m - 1) profile.push([spread * (1 - (i + 1) / m), y, grass ? GRASS : FLOOR, grass ? 'grass' : 'stone']);
  }
  const last = profile.at(-1);
  sweep(o, 'stone', ringTop, profile, color);
  cap(o, 'stone', offset(ringTop, last[0]), h, FLOOR);
}

/** A flight on the front (+Z) between z = foot and z = head, with its sloping side stones and landings. */
function flight(o, detail, { w, y = 0, h, foot, head, landings = 0, cheeks = 0, rise = 0.32, x = 0 }) {
  const F = facade([x, 0], [1, 0]);
  const run = foot - head;
  if (detail < 1) {
    face(o, 'pale', [F.P(-w / 2, y - 1, foot), F.P(w / 2, y - 1, foot), F.P(w / 2, h, head), F.P(-w / 2, h, head)], [0, run, h], STEP);
    for (const s of [-1, 1]) face(o, 'pale', [F.P((s * w) / 2, y - 1, foot), F.P((s * w) / 2, h, head), F.P((s * w) / 2, y - 1, head)], [s, 0, 0], STEP);
    return;
  }
  const parts = landings + 1,
    flat1 = 2.2;
  const going = (run - landings * flat1) / parts;
  for (const i of range(parts)) {
    const d1 = foot - i * (going + flat1),
      a = y + ((h - y) * i) / parts,
      b = y + ((h - y) * (i + 1)) / parts;
    const n = detail > 2 ? Math.round((b - a) / rise) : detail > 1 ? Math.round((b - a) / (rise * 2)) : 3;
    stairs(o, 'pale', F, -w / 2, w / 2, a, b, d1 - going, d1, n, STEP);
    if (i < landings) block(o, 'pale', x - w / 2, d1 - going - flat1 - 0.3, x + w / 2, d1 - going + 0.02, a - 1, b, LIGHT);
    if (cheeks && detail > 1)
      for (const s of [-1, 1]) {
        const u = s * (w / 2 + cheeks / 2),
          p = (k, yy, dd) => F.P(u + (k * cheeks) / 2, yy, dd);
        const [A, B, C, D] = [[a - 1, d1 + 0.5], [a + 1, d1 + 0.5], [b + 0.35, d1 - going + 0.4], [b + 0.35, d1 - going - 1.2]];
        for (const [q, r] of [[A, B], [B, C], [C, D]]) face(o, 'stone', [p(-1, ...q), p(1, ...q), p(1, ...r), p(-1, ...r)], [0, q === C ? 1 : q === B ? 1 : 0, q === A ? 1 : q === B ? 0.7 : 0], q === B ? RUBBLE : STONE);
        for (const k of [-1, 1]) face(o, 'stone', [[a - 1, d1 - going - 1.2], A, B, C, D].map((q) => p(k, ...q)), [k, 0, 0], RUBBLE);
      }
  }
}

// ------------------------------------------------------------------------------------ the Palace

/** Places a vaulted house by its axis on the plan (front = the side to the right of a -> b). */
function house(out, detail, a, b, o) {
  const [p, q] = [U(...a), U(...b)];
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const turn = (Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180) / Math.PI;
  const at = placed(out, { x: (p[0] + q[0]) / 2, y: TOP + 0.45, z: (p[1] + q[1]) / 2, turn });
  if (detail > 0) block(at, 'stone', -L / 2 - 0.5, -o.D / 2 - 0.6, L / 2 + 0.5, o.D / 2 + 0.6, -0.5, 0, LIGHT);
  vaulted(at, detail, { L, ...o });
}

/** The tower: a solid base, three storeys of corner piers round the stair, and the restored roof. */
function tower(out, detail) {
  const o = placed(out, { x: -11.2, y: TOP, z: 2.5, turn: 2 });
  const [hx, hz] = [3.5, 3.75];
  const ringOf = (k) => outwardRing(rect(-hx - k, -hz - k, hx + k, hz + k));
  if (detail > 0) block(o, 'stone', -hx - 1, -hz - 1, hx + 1, hz + 1, -0.3, 1.2, STONE);
  const floors = [[3.2, 6.3], [6.3, 9.6], [9.6, 12.4]];
  if (detail < 2) {
    block(o, 'pale', -hx, -hz, hx, hz, 0, 12.4, WALL, { top: false });
    if (detail)
      for (const [y, Y] of floors) {
        for (const G of sides(0, 0, hx, hz)) flat(o, 'dark', G, -1.35, 1.35, y + 0.5, Y - 0.7, 0.12, SHADE);
        sweep(o, 'stone', ringOf(0), [[0, Y - 0.45], [0.4, Y - 0.4, LIGHT], [0.4, Y - 0.05, LIGHT], [0, Y, ROOF]], LIGHT);
      }
  } else {
    sweep(o, 'pale', ringOf(0), [[0, 0], [0, 2.5, WALL], [0.3, 2.6, INNER], [0.3, 2.95, LIGHT], [-0.05, 3.2, ROOF]], WALL);
    floors.forEach(([y, Y], i) => {
      const e = -0.05 - i * 0.08,
        x = hx + e,
        z = hz + e,
        w = i === 2 ? 1.55 : 1.35;
      cap(o, 'stone', ringOf(e), y, FLOOR);
      // A low parapet wall under each opening, the corner piers, the lintel and its cornice.
      const sill = i ? y + 0.75 : y;
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const [a, b] = sx > 0 ? [w, x] : [-x, -w],
          [c, d] = sz > 0 ? [w, z] : [-z, -w];
        block(o, 'pale', a, c, b, d, y, Y - 0.75, sx * sz > 0 ? WALL : PIER, { top: false });
      }
      for (const G of sides(0, 0, x, z)) {
        if (i) stud(o, 'pale', G, -w, w, y, sill, -0.8, -0.06, LIGHT);
        flat(o, 'pale', G, -(Math.abs(G.normal[0]) > 0.5 ? z : x), Math.abs(G.normal[0]) > 0.5 ? z : x, Y - 0.75, Y - 0.5, 0, WALL);
      }
      cap(o, 'pale', ringOf(e), Y - 0.75, INNER, { down: true });
      sweep(o, 'stone', ringOf(e), [[0, Y - 0.5], [0.42, Y - 0.42, INNER], [0.42, Y - 0.08, LIGHT], [-0.02, Y, ROOF]], LIGHT);
      block(o, 'dark', -1.1, -1.25, 1.1, 1.25, y, Y - 0.75, INNER, { top: false });
    });
  }
  const r = detail > 1 ? [[-0.2, 12.4], [0.55, 12.4, INNER], [0.55, 12.65, LIGHT], [-0.75, 14.5, LICHEN], [-0.6, 14.55, INNER], [-0.6, 14.85, LIGHT]] : [[0.4, 12.4], [-0.75, 14.8, LICHEN]];
  sweep(o, 'stone', ringOf(0), r, ROOF);
  cap(o, 'stone', ringOf(r.at(-1)[0]), r.at(-1)[1], ROOF);
}

const NW = U(140, 366),
  NE = U(1170, 316),
  SE = U(1050, 1512),
  SW = U(110, 1455);

function platform(out, detail) {
  const ringTop = outwardRing([NW, NE, SE, SW]);
  const east = [U(615, 490), U(1000, 478), U(972, 840), U(630, 840)],
    west = [U(302, 520), U(432, 512), U(450, 880), U(300, 885)];
  sweep(out, 'stone', ringTop, detail > 1 ? [[7, -2], [6.3, 3.2, STONE], [3.6, 3.2, FLOOR], [3.1, 6.4, RUBBLE], [0.6, 6.4, FLOOR], [0, TOP, LIGHT]] : detail ? [[7, -2], [4.4, 4.7, STONE], [2, 4.7, FLOOR], [0, TOP, LIGHT]] : [[8, -1.5], [0, TOP, STONE]], STONE);
  if (detail < 1) return cap(out, 'stone', ringTop, TOP, FLOOR);
  cap(out, 'stone', ringTop, TOP, FLOOR, { holes: [east, west] });
  for (const [ringOf, y] of [[east, TOP - 2.3], [west, TOP - 1.2]]) {
    const c = [0, 1].map((k) => ringOf.reduce((s, p) => s + p[k], 0) / ringOf.length);
    ringOf.forEach((p, i) => {
      const q = ringOf[(i + 1) % ringOf.length];
      face(out, 'pale', [[p[0], y, p[1]], [q[0], y, q[1]], [q[0], TOP, q[1]], [p[0], TOP, p[1]]], [c[0] - (p[0] + q[0]) / 2, 0, c[1] - (p[1] + q[1]) / 2], LIGHT);
    });
    cap(out, 'grass', ringOf, y, GRASS);
  }
  if (detail > 1) {
    // Stairs of the sunk courts: broad ones west and east of the eastern court and before House B, one in the western court.
    const s = (p, q, h, run, n) => {
      const [a, b] = [U(...p), U(...q)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      stairs(out, 'pale', facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]), 0, l, TOP - h, TOP - 0.02, 0, run, n, STEP);
    };
    s([628, 770], [617, 575], 2.3, 2.6, detail > 2 ? 7 : 4);
    s([993, 580], [980, 730], 2.3, 2.6, detail > 2 ? 7 : 4);
    s([895, 840], [760, 840], 2.3, 2.6, detail > 2 ? 7 : 4);
    s([447, 805], [450, 870], 1.2, 1.5, 4);
    // Carved slabs either side of the western stair.
    for (const y of [555, 790]) {
      const [x, z] = U(622, y);
      block(out, 'pale', x, z - 0.9, x + 1.3, z + 0.9, TOP - 2.4, TOP + 0.3, PIER);
    }
  }
}

/** The outer stairs, the rubble slopes south of the western one, and the southern terraces with their galleries. */
function slopes(out, detail) {
  const edge = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [facade(a, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]), l];
  };
  const [W, wl] = edge(NW, SW),
    [N, nl] = edge(NE, NW);
  const n = pick(detail, 1, 5, 12, 25);
  const go = (F, a, b, y, Y, d0, d1, k, color = STEP) => {
    if (detail > 0) return stairs(out, 'pale', F, a, b, y, Y, d0, d1, k, color);
    face(out, 'pale', [F.P(a, y - 1, d1), F.P(b, y - 1, d1), F.P(b, Y, d0), F.P(a, Y, d0)], [F.normal[0], 1, F.normal[1]], color);
    for (const u of [a, b]) face(out, 'pale', [F.P(u, y - 1, d1), F.P(u, Y, d0), F.P(u, y - 1, d0)], [F.along[0] * (u === a ? -1 : 1), 0, F.along[1] * (u === a ? -1 : 1)], color);
  };
  go(W, 4, 44, 0, TOP - 0.02, 0.05, 10.2, n);
  go(N, nl - 53, nl - 9, 0, TOP - 0.02, 0.05, 10.2, n);
  if (detail < 1) return;
  // The lower northern flight, down to the northern plaza.
  stairs(out, 'pale', N, nl - 58, nl - 4, -4.6, 0, 17, 23, pick(detail, 1, 3, 6, 12), STEP);
  block(placed(out, { x: 0, z: 0 }), 'stone', -28.5, -60.2, 25.5, -52.5, -5.8, 0.02, FLOOR, { top: true });
  if (detail < 2) return;
  const ramp = (F, a, b, y, Y, d0, d1, color = RUBBLE) => {
    const p = [[y - 1, d1], [y + 0.5, d1], [Y, d0 + 0.6], [Y, d0 - 0.4]];
    for (let i = 0; i < 3; i++) face(out, 'stone', [F.P(a, ...p[i]), F.P(b, ...p[i]), F.P(b, ...p[i + 1]), F.P(a, ...p[i + 1])], [F.normal[0], i ? 1 : 0, F.normal[1]], i === 1 ? color : STONE);
    for (const u of [a, b]) face(out, 'stone', [...p, [y - 1, d0 - 0.4]].map((q) => F.P(u, ...q)), [F.along[0] * (u === a ? -1 : 1), 0, F.along[1] * (u === a ? -1 : 1)], STONE);
  };
  // Broad side slopes of the northern stair and the broken buttresses on the west.
  for (const u of [nl - 41, nl - 23]) ramp(N, u - 1, u + 1, 0, TOP + 0.3, 0.3, 11);
  for (const u of [nl - 41, nl - 23]) ramp(N, u - 1, u + 1, -4.6, 0.3, 16.6, 24);
  ramp(W, 44, 46.6, 0, TOP * 0.8, 1.4, 11, RUBBLE);
  for (const [a, b, y, d] of [[49.5, 51, 4.6, 11], [54, 55.6, 4.4, 10.4], [59.5, 61.2, 5.2, 12]]) ramp(W, a, b, 0, y, 5.6, d);
  if (detail > 2) {
    for (const u of [50.8, 55.4]) stairs(out, 'pale', W, u, u + 1.9, 0, 3.4, 6, 9.6, 8, STEP);
    // Rubble facing above the lower wall, where the old stair has gone.
    for (const i of range(9)) {
      const u = 46.8 + i * 2;
      stud(out, 'stone', W, u, u + 2, 3.1, 4.4 + ((i * 5) % 4) * 0.35, 2.6, 5.6 + ((i * 3) % 3) * 0.2, i % 2 ? RUBBLE : STONE);
    }
  }
}

/** The lower terraces south of the platform with the vaulted "subterranean" galleries opened to the air. */
function south(out, detail) {
  const [ax, az] = U(80, 1470),
    [bx, bz] = U(722, 1705),
    H = 4.4;
  const extr = (ringOf, y, color, slot = 'stone', topSlot = 'grass', topColor = GRASS) => extrude(out, slot, ringOf, -2, y, color, { top: true, topSlot, topColor });
  extr(rect(ax, az, bx, bz), H, STONE);
  extr(rect(bx - 0.5, U(0, 1505)[1], U(955, 0)[0], U(0, 1622)[1]), H - 0.4, LIGHT);
  if (detail < 1) return;
  const [gx, gz] = U(235, 1530),
    [hx, hz] = U(500, 1622);
  // The galleries: a long low vault with doors to the south, and its broken eastern end.
  block(out, 'stone', gx, gz, hx, hz, H - 0.2, H + 3.3, STONE, { topSlot: 'grass', topColor: GRASS });
  const F = facade([gx, hz], [1, 0]);
  for (const u of [2, 5.8, 9.6, 13.2]) flat(out, 'dark', F, u - 0.7, u + 0.7, H, H + 2.2, 0.12, SHADE);
  if (detail < 2) return;
  stud(out, 'pale', F, 0, hx - gx, H + 2.7, H + 3.1, -0.2, 0.3, LIGHT, { bottom: true });
  for (const [u, w] of [[4, 3.2], [8, 3.4]]) stump(placed(out, { x: hx + u, y: H, z: hz - 0.3 + (u % 3) }), detail, { w, h: 3.6, L: 4.6 });
  const S = facade([0, bz], [1, 0]);
  stairs(out, 'pale', S, -4.6, -0.6, 0, H, 0.05, 4.2, detail > 2 ? 12 : 6, STEP);
  const T = facade([0, U(0, 1512)[1]], [1, 0]);
  stairs(out, 'pale', T, 6.5, 11.5, H - 0.4, TOP, 0.05, 4.4, detail > 2 ? 14 : 7, STEP);
  for (const u of [-30, -22, -14]) stud(out, 'stone', S, u, u + 1.4, -1, H * 0.86, -0.5, 1.1, RUBBLE);
}

function palace(out, detail) {
  platform(out, detail);
  slopes(out, detail);
  south(out, detail);
  tower(out, detail);
  // The houses that still carry their vaults, by the letters of the plan: D west, C between the courts, A east, B south of the eastern court, E beside the tower.
  house(out, detail, [230, 470], [213, 940], { D: 7.2, front: even(-14, 14.4, 6, 3).reverse().map(([a, b]) => [-b, -a]).sort((p, q) => p[0] - q[0]), back: [[-9, -7.6], [1, 2.6], [8, 9.4]], comb: 'stubs' });
  house(out, detail, [516, 495], [538, 883], { D: 7.8, front: even(-11.4, 11.4, 5, 2.5), back: even(-11.4, 11.4, 5, 2.9), comb: 'stubs' });
  house(out, detail, [1082, 474], [1036, 872], { D: 6.7, front: even(-11.8, 11.8, 6, 2.5), back: even(-11.8, 11.8, 6, 2.7), comb: 'stubs' });
  house(out, detail, [705, 912], [985, 916], { D: 7.4, front: [[-1.2, 1.2], [4.5, 5.9]], back: [[-6.2, -4.4], [-1.2, 1.2], [4.4, 6.2]], comb: detail > 1 ? 'stubs' : undefined });
  house(out, detail, [637, 900], [638, 1290], { D: 6.8, front: [[-9.6, -8], [-3.4, -1.8], [3.6, 5.2], [8.2, 9.8]], back: [[-6, -4.6], [2, 3.4]], comb: 'stubs' });
  // House H: its western vaults still stand and show their section to the west; the rest is roofless.
  house(out, detail, [330, 1378], [470, 1378], { D: 6.6, h: 2.6, rise: 1.9, head: 2.1, slope: 1.4, front: [[-2.6, -0.8], [1.2, 3]], back: [[-1, 0.8]] });
  if (detail < 1) return;
  for (const [y, w] of [[1350, 3.3], [1412, 3.5]]) {
    const [x, z] = U(258, y);
    stump(placed(out, { x, y: TOP, z, turn: -90 }), detail, { w, h: 4.5, L: 4.4 });
  }
  // The gable stumps at the northern corners, all that is left of the northern gallery.
  for (const [x, y, w, turn] of [[222, 398, 6.4, 180], [1085, 385, 5.6, 184]]) {
    const [X, Z] = U(x, y);
    stump(placed(out, { x: X, y: TOP, z: Z, turn }), detail, { w, h: 5.6, L: 3, hole: detail > 1 });
  }
  if (detail < 2) return;
  const k = detail > 2 ? 1 : 0.5;
  const N = (n) => Math.max(1, Math.round(n * k));
  const wall = (x0, y0, x1, y1, h, n, seed) => {
    const [a, b] = U(x0, y0),
      [c, d] = U(x1, y1);
    ragged(out, a, b, c, d, TOP - 0.1, h, N(n), seed);
  };
  wall(300, 418, 500, 436, 1.5, 5, 1);
  wall(570, 400, 760, 414, 0.8, 4, 2);
  wall(200, 950, 222, 1060, 3.1, 4, 3);
  wall(255, 960, 272, 1180, 2.4, 6, 4);
  wall(295, 905, 520, 925, 1.2, 5, 9);
  wall(282, 1170, 310, 1290, 3, 3, 5);
  wall(355, 1185, 535, 1205, 1.9, 5, 6);
  wall(355, 1240, 535, 1258, 1.5, 4, 7);
  wall(355, 1206, 372, 1240, 1.8, 1, 8);
  wall(765, 1030, 782, 1300, 2.3, 6, 1);
  wall(815, 1060, 830, 1270, 2.9, 5, 2);
  wall(862, 1030, 878, 1300, 1.9, 6, 3);
  wall(765, 1285, 875, 1302, 2.4, 3, 4);
  wall(480, 1325, 565, 1340, 2.5, 2, 5);
  wall(480, 1386, 565, 1400, 2.8, 2, 6);
  // House G: the back wall and the piers of the southern gallery.
  wall(612, 1380, 855, 1396, 3.2, 6, 7);
  wall(612, 1322, 632, 1380, 2.6, 1, 1);
  for (const x of [330, 390, 450, 510, 620, 680, 740, 800, 846]) {
    const [a, b] = U(x, 1430);
    block(out, 'pale', a - 0.75, b - 0.5, a + 0.75, b + 0.5, TOP - 0.1, TOP + 1.2 + ((x * 7) % 5) * 0.35, PIER);
  }
  // The southern stretch of House A, down to its foundations.
  wall(1010, 895, 1026, 1040, 1.6, 4, 2);
  // Grass on the parts of the platform that are not paved.
  for (const [x0, y0, x1, y1] of [[890, 1010, 990, 1300], [900, 1310, 1035, 1490], [300, 1060, 545, 1170], [130, 1190, 235, 1440]]) {
    const [a, b] = U(x0, y0),
      [c, d] = U(x1, y1);
    block(out, 'grass', a, b, c, d, TOP - 0.1, TOP + 0.12, GRASS);
  }
}

// ------------------------------------------------------------------------------------ the Cross group

const HIGH = 16;

/** The Temple of the Cross: the tallest base, in three flights; the front gallery has fallen and shows the inner vaults. */
function cross(out, detail) {
  const o = placed(out, { x: 127.4, y: HIGH, z: 99.2, turn: -16 });
  const h = 13.6;
  tiers(o, detail, { w: 18, d: 14, h, n: 7, spread: 11.2, grass: true });
  const s = placed(o, { z: 0 });
  flight(s, detail, { w: 13, h, foot: 22.6, head: 6.6, landings: 2, cheeks: 3 });
  const t = placed(o, { y: h, z: -1.4 });
  block(t, 'stone', -8, -5.4, 8, 5.4, -0.2, 1.2, STONE, { topColor: FLOOR });
  if (detail > 1) stairs(t, 'pale', facade([0, 5.4], [1, 0]), -2.6, 2.6, 0, 1.2, 0.05, 1.6, 4, STEP);
  const u = placed(t, { y: 1.2, z: -1.2 });
  vaulted(u, detail, { L: 14.6, D: 6.6, h: 3.7, rise: 3, slope: 1.5, front: [], back: [], comb: 'lattice', tall: 3.8 });
  // The stub walls of the fallen front, and the three openings of the inner wall with their stepped vault over the middle one.
  if (detail > 0) {
    const F = facade([0, 3.3], [1, 0]);
    for (const [c, w, top] of [[0, 1.5, 3], [-4.6, 0.8, 2.3], [4.6, 0.8, 2.3]]) face(u, 'dark', [[c - w, 0], [c + w, 0], [c + w, top], [c + w * 0.4, top + w * 0.7], [c - w * 0.4, top + w * 0.7], [c - w, top]].map(([a, y]) => F.P(a, y, 0.12)), [0, 0, 1], SHADE);
  }
  if (detail > 1)
    for (const k of [-1, 1]) {
      ragged(u, k > 0 ? 6.4 : -7.3, 3.3, k > 0 ? 7.3 : -6.4, 6.2, 0, 3.6, 2, k + 1, WALL);
      block(u, 'pale', k * 2.6 - 0.5, 5, k * 2.6 + 0.5, 5.8, 0, 1.2, PIER);
      block(u, 'pale', k * 4.9 - 0.5, 5, k * 4.9 + 0.5, 5.8, 0, 0.8, PIER);
    }
}

/** The Temple of the Sun, the most complete: four tiers, five piers' three doors, the figured roof and its open comb. */
function sun(out, detail) {
  const o = placed(out, { x: 61.4, y: HIGH, z: 122, turn: 69 });
  const h = 7.2;
  tiers(o, detail, { w: 16.4, d: 12.4, h, n: 4, spread: 4, color: STONE });
  flight(o, detail, { w: 7.6, h, foot: 13.6, head: 6, cheeks: 1.4 });
  block(o, 'stone', -7.6, -5.2, 7.6, 5.4, h - 0.2, h + 1.1, STONE, { topColor: FLOOR });
  if (detail > 1) stairs(o, 'pale', facade([0, 5.4], [1, 0]), -2, 2, h, h + 1.1, 0.05, 1.5, 4, STEP);
  vaulted(placed(o, { y: h + 1.1, z: -0.2 }), detail, { L: 13.4, D: 8.8, h: 3.8, rise: 3, slope: 1.6, front: [[-4.9, -2.9], [-1.3, 1.3], [2.9, 4.9]], back: [], comb: 'lattice', tall: 3.7, head: 2.9 });
}

/** The Temple of the Foliated Cross on the hillside: the front half has fallen, the cut vault stands open with its keyholes. */
function foliated(out, detail) {
  const o = placed(out, { x: 153.1, y: HIGH, z: 159.7, turn: -106 });
  const h = 10.4;
  tiers(o, detail, { w: 17, d: 13, h, n: 4, spread: 5.4, grass: true });
  flight(o, detail, { w: 7, h, foot: 16.6, head: 6.2, landings: 1, cheeks: 1.4 });
  const u = placed(o, { y: h, z: -2.2 });
  if (detail > 0) block(u, 'stone', -7.4, -3.8, 7.4, 6, -0.2, 0.8, STONE, { topColor: FLOOR });
  const v = placed(u, { y: 0.8 });
  vaulted(v, detail, { L: 13.6, D: 6, h: 3.7, rise: 2.9, slope: 1.3, front: [], back: [] });
  if (detail < 1) return;
  // The cut face: the inner vault wall leaning over the front, with a trefoil niche either side of the middle passage.
  const F = facade([0, 3], [1, 0]);
  for (const [c, w, top] of [[0, 1.4, 3.6], [-4.3, 0.8, 2.2], [4.3, 0.8, 2.2]]) face(v, 'dark', [[c - w, 0], [c + w, 0], [c + w, top], [c + w * 0.35, top + w * 0.8], [c - w * 0.35, top + w * 0.8], [c - w, top]].map(([a, y]) => F.P(a, y, 0.62)), [0, 0, 1], SHADE);
  stud(v, 'pale', F, -6.6, 6.6, -0.1, 4.7, -0.2, 0.5, WALL);
  if (detail > 1) for (const k of [-1, 1]) ragged(v, k > 0 ? 5.9 : -6.8, 3.6, k > 0 ? 6.8 : -5.9, 5.6, 0, 2.8, 2, k + 1, WALL);
}

/** Temple XIV beside the Sun: a two-tier base and a temple open at the front, its upper part gone. */
function fourteen(out, detail) {
  const o = placed(out, { x: 69.6, y: HIGH, z: 101.2, turn: 70.6 });
  const h = 4.6;
  tiers(o, detail, { w: 14.6, d: 11.4, h, n: 2, spread: 1.9, color: LIGHT });
  flight(o, detail, { w: 4.6, h, foot: 11, head: 5.5, cheeks: detail > 2 ? 0.7 : 0 });
  const u = placed(o, { y: h, z: -0.8 });
  if (detail < 2) return block(u, 'pale', -6, -4, 6, 3.2, -0.1, 3.6, WALL);
  block(u, 'pale', -6, -4, 6, -0.4, -0.1, 3.8, WALL);
  for (const [a, b, H] of [[-6, -4.7, 3.7], [4.7, 6, 3.5]]) block(u, 'pale', a, -0.4, b, 3.2, -0.1, H, PIER);
  block(u, 'pale', -4.7, 2.3, -1.8, 3.2, -0.1, 3.5, WALL);
  block(u, 'pale', 1.8, 2.3, 4.7, 3.2, -0.1, 3.3, WALL);
  block(u, 'pale', -1.8, 2.3, 1.8, 3.2, 2.6, 3.4, LIGHT, { bottom: true });
  stud(u, 'stone', facade([0, 3.2], [1, 0]), -6, 6, 3, 3.4, -0.2, 0.35, LIGHT, { bottom: true });
  flat(u, 'dark', facade([0, -0.4], [1, 0]), -0.8, 0.8, 0, 2.4, 0.12, SHADE);
  const F = facade([0, 3.2], [1, 0]);
  if (detail > 2) for (const s of [-1, 1]) flat(u, 'dark', F, s * 3.3 - 0.35, s * 3.3 + 0.35, 1, 2.2, 0.12, SHADE);
}

/** Temple XV: low walls on a base of two steps. */
function fifteen(out, detail) {
  const o = placed(out, { x: 79.4, y: HIGH, z: 84, turn: 70.6 });
  if (detail < 1) return;
  tiers(o, detail, { w: 14.4, d: 11, h: 2.4, n: 2, spread: 1.2, color: LIGHT });
  flight(o, detail, { w: 4, h: 2.4, foot: 8.6, head: 5.4 });
  if (detail < 2) return;
  const n = detail > 2 ? 4 : 2;
  for (const [x0, z0, x1, z1, h] of [[-6.4, -4.8, 6.4, -4, 2], [-6.4, -4, -5.6, 4, 1.7], [5.6, -4, 6.4, 4, 1.5], [-5.6, -0.5, -1, 0.3, 1.6], [1, -0.5, 5.6, 0.3, 1.8]]) ragged(o, x0, z0, x1, z1, 2.3, h, n, x0 | 0, STONE);
  for (const x of [-5.4, -2.2, 2.2, 5.4]) block(o, 'pale', x - 0.7, 3.2, x + 0.7, 4, 2.3, 3.2, PIER);
}

// ------------------------------------------------------------------------------------ the ruins round the plazas

/**
 * A plain stepped mass on a mapped plan: `n` tiers from y up to y + h, each `step` further in, its foundation `deep` below y for the slope
 * it stands on. `front` = the plan's edge that carries the stair, `w` its width.
 */
function mound(out, detail, plan, { y, h, n = 3, step = 1.6, deep = 5, front = -1, w = 5, foot = 1.6 }) {
  const m = detail > 1 ? n : detail ? Math.min(2, n) : 1,
    s = m > 1 ? (step * (n - 1)) / (m - 1) : 0,
    path = outwardRing(plan);
  const profile = [[0, y - deep]];
  for (const i of range(m)) {
    const Y = y + (h * (i + 1)) / m;
    profile.push([-i * s - (m > 1 ? 0.4 : step * (n - 1) * 0.5), Y, i % 2 ? STONE : LIGHT, 'stone']);
    if (i < m - 1) profile.push([-(i + 1) * s, Y, FLOOR, 'stone']);
  }
  sweep(out, 'stone', path, profile, STONE);
  cap(out, 'stone', offset(path, profile.at(-1)[0]), y + h, FLOOR);
  if (front < 0 || detail < 2) return;
  const a = plan[front],
    b = plan[(front + 1) % plan.length];
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    k = Math.hypot(b[0] - a[0], b[1] - a[1]),
    o = plan.reduce(([u, v], q) => [u + q[0] / plan.length, v + q[1] / plan.length], [0, 0]);
  let N = [(b[1] - a[1]) / k, -(b[0] - a[0]) / k];
  if (N[0] * (c[0] - o[0]) + N[1] * (c[1] - o[1]) < 0) N = [-N[0], -N[1]];
  stairs(out, 'pale', facade(c, [N[1], -N[0]]), -w / 2, w / 2, y, y + h, -(n - 1) * step - 0.5, foot, Math.round(h / (detail > 2 ? 0.5 : 1)), STEP);
}

/** The Temple of the Skull with Temples XII and XIII in one row beside the Temple of the Inscriptions, their backs in the hill. */
function row(out, detail) {
  mound(out, detail, [[-87.8, 64.2], [-117, 55], [-122, 73], [-92.6, 81.6]], { y: 15, h: 9.6, n: 4, step: 2, front: 0, w: 7 });
  mound(out, detail, [[-117.4, 54.9], [-143, 48], [-148, 66], [-122.3, 73]], { y: 9.4, h: 8.6, n: 4, step: 2, front: 0, w: 7 });
  mound(out, detail, [[-143.4, 47.9], [-176, 39], [-182, 57], [-148.3, 66]], { y: 6, h: 7.6, n: 3, step: 2.4, front: 0, w: 7 });
  vaulted(placed(out, { x: -162.6, y: 13.6, z: 53.4, turn: 164.4 }), Math.min(detail, 2), { L: 12, D: 6.4, h: 2.9, rise: 2.2, slope: 1.1, front: [[-4.4, -2.6], [-0.9, 0.9], [2.6, 4.4]], back: [], head: 2.2 });
}

/** The terrace north of the Palace, the ball court, the Temple of the Count, the northern platform with its temples and Temple X. */
function north(out, detail) {
  mound(out, detail, [[-31, -84], [43, -92], [44, -85], [-30, -77]], { y: -14, h: 8.4, n: 4, step: 0.8, deep: 4 });
  mound(out, detail, [[49, -127], [60, -127], [60, -109], [49.5, -109]], { y: -14.2, h: 3, n: 2, step: 2.4, deep: 3 });
  mound(out, detail, [[70, -128], [80.4, -128], [80.6, -110], [70, -110]], { y: -12.2, h: 3, n: 2, step: 2.4, deep: 3 });
  mound(out, detail, [[0, -164], [21, -163], [22, -186], [1, -186]], { y: -12.4, h: 8, n: 5, step: 1.5, front: 1, w: 5.4, foot: 2.4 });
  vaulted(placed(out, { x: 10.4, y: -4.4, z: -174.8, turn: 88 }), Math.min(detail, 2), { L: 9.6, D: 6.6, h: 2.9, rise: 2.2, slope: 1.1, front: [[-3.7, -2.1], [-0.8, 0.8], [2.1, 3.7]], back: [], head: 2.2 });
  mound(out, detail, [[26, -197], [90, -197], [91, -214], [26, -214]], { y: -10.6, h: 4.8, n: 3, step: 1.2, front: 0, w: 11, foot: 2.2 });
  for (const [x, L, doors] of [[35, 10, 3], [50, 7, 1], [62, 7, 1], [80, 12, 3]])
    vaulted(placed(out, { x, y: -5.8, z: -206.6 }), Math.min(detail, 1), { L, D: 6, h: 2.8, rise: 2, slope: 1, front: even(-L / 2 + 0.6, L / 2 - 0.6, doors, 1.5), back: [], head: 2.1 });
  mound(out, detail, [[-53, -125], [-30, -123], [-28, -147], [-52, -149]], { y: -9.4, h: 3.4, n: 2, step: 2, deep: 4, front: 1, w: 7 });
  if (detail > 1) for (const [x0, z0, x1, z1] of [[-48, -143, -34, -142], [-48, -142, -47, -130], [-35, -142, -34, -130]]) ragged(out, x0, z0, x1, z1, -6.1, 1.6, 3, x0 & 3, STONE);
}

/** Low platforms on the plans of the outlying ruins in the forest: [y, height, tiers, plan]. */
const OUTLYING = [
  [36, 5, 2, [[107, 222], [110, 211], [127, 214], [124, 226]]],
  [24.6, 3.6, 2, [[47, 203], [49, 191], [66, 194], [64, 206]]],
  [31.6, 7, 3, [[47, 263], [47, 244], [61, 244], [61, 264]]],
  [-15, 2, 1, [[134, -201], [133, -210], [156, -211], [156, -202]]],
  [-15, 2.4, 1, [[172, -187], [162, -186], [160, -208], [170, -209]]],
  [-14.6, 2, 1, [[183, -191], [175, -191], [175, -210], [182, -210]]],
  [-16.8, 2.6, 1, [[161, -215], [150, -217], [152, -227], [163, -225]]],
  [-14.6, 2, 1, [[198, -202], [189, -202], [188, -212], [198, -212]]],
  [-16, 1.6, 1, [[144, -215], [138, -215], [138, -220], [144, -220]]],
  [-11, 1.8, 1, [[164, -149], [158, -148], [156, -156], [162, -157]]],
];

function whole(out, detail) {
  palace(out, detail);
  cross(out, detail);
  sun(out, detail);
  foliated(out, detail);
  fourteen(out, detail);
  fifteen(out, detail);
  row(out, detail);
  north(out, detail);
  for (const [y, h, n, plan] of OUTLYING) if (detail > 0 || h > 3) mound(out, detail, plan, { y, h, n, step: n > 1 ? 1.8 : 0.4, deep: 5 });
}
export const raw = {
  skyline: (out) => whole(out, 0),
  district: (out) => whole(out, 1),
  street: (out) => whole(out, 2),
  closeup: (out) => whole(out, 3),
};
const over = ['dark', 'pale', 'stone', 'grass'];
const level = (build, maxTriangles) => layered(outward(build, { maxTriangles }), { over });
export const buildSkyline = level(raw.skyline, 1000);
export const buildDistrict = level(raw.district, 4000);
export const buildStreet = level(raw.street, 16000);
export const buildCloseup = level(raw.closeup, 64000);
