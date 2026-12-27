/**
 * The National Museum of American History on the National Mall (McKim, Mead & White; Steinman, Cain & White, 1964): a long block of
 * pinkish-grey marble in which wide blank wall slabs stand forward of wide blank bays, with tall strips of dark glass in the sides of
 * the slabs, under a flat roof plate that is open in slots above the bays; a storey set back under a deep fascia, and a long upper
 * block. It stands on a terrace level with the Mall, one storey above Constitution Avenue, where a wide low entrance is cut under it.
 *
 * Frame (footprint.json): the origin is the middle of the roof plate, +X along the building (0.9 degrees north of east), +Z toward the
 * Mall. Y = 0 is the terrace. Plan and heights are read off the 2014 airborne laser survey, the bays off photographs. Jose de Rivera's
 * sculpture "Infinity" (1967) in front of the Mall entrance is left out. One recipe draws four levels: 0 skyline .. 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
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

const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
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
/** Walls along an open run of plan points (outside on the side wallFace looks). */
function wallRun(out, slot, points, y, Y, color) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    quad4(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], Y, b[1]], [a[0], Y, a[1]], color);
  }
}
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
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_marble', roughness: 0.75 },
  granite: { slot: 'trim', graph: 'stone_granite', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const STONE = rgb('cbc5bc'),
  PALE = rgb('d6d1c8'),
  SHADE = rgb('b2aba2'),
  TINTS = ['cbc5bc', 'd0cac2', 'c8c0b7', 'cec8bf', 'c6bfb7', 'd2cdc5'].map((c) => rgb(c));
const GRANITE = rgb('b9b4ab'),
  PAVE = rgb('c0b9ae'),
  COPE = rgb('c9c4bb');
const ROOF = rgb('cbc8c0'),
  GLASS = rgb('1f2529'),
  FRAME = rgb('6e6c68'),
  STEEL = rgb('99999a'),
  GILT = rgb('8d7c57'),
  HEDGE = rgb('4f6638');

const [HX, HZ] = [72.75, 32.75]; // half the walls' length and depth
const [SX, SZ] = [75, 33.5]; // half the roof plate
const DEEP = 1.8; // how far the bays stand back
const [EAVE, PLATE, DECK] = [17, 18.05, 17.1]; // under the plate, its rim, the roof behind the rim
const N0 = -43, // the terrace wall toward Constitution Avenue
  LOW = -5.55; // the lower entrance's floor

const SIDES = {
  south: facade([0, HZ], [1, 0]),
  north: facade([0, -HZ], [-1, 0]),
  east: facade([HX, 0], [0, -1]),
  west: facade([-HX, 0], [0, 1]),
};

/** The slabs and bays of a long side (19 parts) or an end (7 parts between glazed corners). */
function parts(long) {
  const [slab, bay, n, start] = long ? [7.9, 7.36, 19, -72.62] : [9.2, 8, 7, -30.4];
  let u = start;
  return range(n).map((i) => {
    const w = i % 2 ? bay : slab;
    u += w;
    return { bay: i % 2 === 1, a: u - w, b: u, i };
  });
}

/** A wall patch laid in marble panels, each of its own tone. */
function panels(out, F, a, b, y, Y, d, nu, nv, seed) {
  for (const i of range(nu))
    for (const j of range(nv)) {
      const h = Math.sin(i * 12.99 + j * 78.23 + seed * 37.7) * 43758.5;
      const t = TINTS[Math.floor((h - Math.floor(h)) * 6)];
      flat(out, 'stone', F, a + ((b - a) * i) / nu, a + ((b - a) * (i + 1)) / nu, y + ((Y - y) * j) / nv, y + ((Y - y) * (j + 1)) / nv, d, t);
    }
}

/** A tall strip of glass in the side of a slab: at `u`, looking along `s`. */
function strip(out, F, u, s, detail, low = 0.2) {
  const P = F.P,
    dir = [s * F.along[0], 0, s * F.along[1]];
  const put = (k, y, Y, d0, d1, c, slot = 'glass') => face(out, slot, [P(u + s * k, y, d0), P(u + s * k, y, d1), P(u + s * k, Y, d1), P(u + s * k, Y, d0)], dir, c);
  put(detail < 2 ? 0.12 : 0.06, low, EAVE - 0.15, -DEEP + 0.02, -0.42, GLASS);
  if (detail < 2) return;
  const n = detail > 2 ? 11 : 6;
  for (const i of range(n + 1)) {
    const y = low + ((EAVE - 0.2 - low) * i) / n;
    put(0.12, y - 0.07, y + 0.07, -DEEP + 0.02, -0.42, FRAME, 'granite');
  }
}

/** One side of the marble box. */
function side(out, name, detail) {
  const F = SIDES[name],
    P = F.P;
  const long = name === 'south' || name === 'north';
  for (const p of parts(long)) {
    const { a, b, i } = p;
    if (!p.bay) {
      const top = detail < 1;
      const corner = long && (i === 0 || i === 18);
      if (detail > 2) panels(out, F, a, b, -0.5, EAVE, 0, 6, 13, i);
      else flat(out, 'stone', F, a, b, -0.5, EAVE, 0, i % 4 ? STONE : TINTS[1]);
      for (const [u, s] of [[a, -1], [b, 1]]) {
        const outer = corner && (i === 0 ? s < 0 : s > 0); // the slab's edge at the building's corner
        const back = outer ? -0.55 : -DEEP - 0.05;
        face(out, 'stone', [P(u, -0.5, 0), P(u, -0.5, back), P(u, EAVE, back), P(u, EAVE, 0)], [s * F.along[0], 0, s * F.along[1]], SHADE);
      }
      if (top) continue;
      continue;
    }
    // The bay's own wall, and the glass in the sides of the slabs left and right of it.
    const middle = !long && i === 3;
    const w = -DEEP;
    if (middle) {
      flat(out, 'glass', F, a, b, 0, EAVE, w, GLASS);
      if (detail > 1) {
        for (const k of range(5)) flat(out, 'granite', F, a + ((b - a) * (k + 0.5)) / 5 - 0.09, a + ((b - a) * (k + 0.5)) / 5 + 0.09, 0, EAVE, w + 0.14, FRAME);
        for (const k of range(detail > 2 ? 11 : 6)) flat(out, 'granite', F, a, b, 0.3 + (k * 16.6) / (detail > 2 ? 11 : 6), 0.5 + (k * 16.6) / (detail > 2 ? 11 : 6), w + 0.08, FRAME);
      }
      continue;
    }
    const door = name === 'south' && Math.abs(i - 9) < 3;
    const foot = door ? 3.5 : -0.5;
    if (detail > 2) panels(out, F, a, b, foot, EAVE, w, 5, door ? 10 : 13, i + 5);
    else flat(out, 'stone', F, a, b, foot, EAVE, w, detail ? SHADE : TINTS[4]);
    if (detail) for (const [u, s] of [[a, 1], [b, -1]]) strip(out, F, u, s, detail, door ? 3.6 : 0.2);
    if (!door) continue;
    const main = i === 9;
    flat(out, main ? 'glass' : 'granite', F, a, b, 0, 3.5, w - (detail > 1 ? 0.35 : 0), main ? GLASS : STEEL);
    if (detail < 2) continue;
    face(out, 'stone', [P(a, 3.5, w), P(b, 3.5, w), P(b, 3.5, w - 0.35), P(a, 3.5, w - 0.35)], DOWN, SHADE);
    const n = main ? 8 : 5;
    const bar = (u, v, y, Y) => flat(out, 'granite', F, u, v, y, Y, w - 0.24, main ? GILT : FRAME);
    for (const k of range(n + 1)) bar(a + ((b - a - 0.14) * k) / n, a + ((b - a - 0.14) * k) / n + 0.14, 0, 3.5);
    for (const y of main ? [2.25, 3.4] : [1.75, 3.4]) bar(a, b, y - 0.08, y + 0.08);
    if (main && detail > 2) for (const k of range(8)) flat(out, 'granite', F, a + 0.3 + (k * (b - a)) / 8, a + 0.75 + (k * (b - a)) / 8, 0.95, 1.05, w - 0.16, GILT);
  }
  if (long) return;
  // The glazed corners.
  for (const s of [-1, 1]) {
    const [p, q] = [s * 30.35, s * 32.25];
    const [a, b] = [Math.min(p, q), Math.max(p, q)];
    flat(out, 'glass', F, a, b, 0, EAVE, -0.75, GLASS);
    face(out, 'stone', [P(p, -0.5, 0), P(p, -0.5, -0.8), P(p, EAVE, -0.8), P(p, EAVE, 0)], [s * F.along[0], 0, s * F.along[1]], SHADE);
    if (detail > 1) for (const k of range(detail > 2 ? 11 : 6)) flat(out, 'granite', F, a, b, 0.3 + (k * 16.6) / (detail > 2 ? 11 : 6), 0.46 + (k * 16.6) / (detail > 2 ? 11 : 6), -0.66, FRAME);
  }
}

/** The roof plate: a bevelled rim, open in slots above the bays. */
function plate(out, detail) {
  const [wall, edge] = [rect(-HX, -HZ, HX, HZ), rect(-SX, -SZ, SX, SZ)];
  const slots = [];
  if (detail > 1)
    for (const name of Object.keys(SIDES)) {
      const long = name === 'south' || name === 'north',
        F = SIDES[name];
      for (const p of parts(long)) {
        if (!p.bay || (!long && p.i === 3)) continue;
        const [a, b, d0, d1] = [p.a + 0.15, p.b - 0.15, -DEEP + 0.1, -0.35];
        slots.push(rect(...[F.P(a, 0, d0), F.P(b, 0, d1)].reduce((r, q) => [Math.min(r[0], q[0]), Math.min(r[1], q[2]), Math.max(r[2], q[0]), Math.max(r[3], q[2])], [1e9, 1e9, -1e9, -1e9])));
        // Its sides and the fins across it.
        const P = F.P;
        flat(out, 'stone', F, a, b, EAVE, PLATE, d0, SHADE);
        face(out, 'stone', [P(a, EAVE, d1), P(b, EAVE, d1), P(b, PLATE, d1), P(a, PLATE, d1)], out3(F, -1), SHADE);
        for (const [u, s] of [[a, 1], [b, -1]]) face(out, 'stone', [P(u, EAVE, d0), P(u, EAVE, d1), P(u, PLATE, d1), P(u, PLATE, d0)], [s * F.along[0], 0, s * F.along[1]], SHADE);
        const n = detail > 2 ? 8 : 4;
        for (const k of range(n)) {
          const u = a + ((b - a) * (k + 1)) / (n + 1);
          stud(out, 'stone', F, u - 0.12, u + 0.12, EAVE + 0.1, PLATE - 0.05, d0, d1, STONE, { bottom: true });
        }
      }
    }
  // Soffit between the slabs' faces and the bays' walls; then the bevel and the rim.
  const inner = offset(wall, -DEEP - 0.1);
  cap(out, 'stone', wall, EAVE, SHADE, { holes: [inner, ...slots], down: true });
  sweep(out, 'stone', wall, [[0, EAVE], [0.01, EAVE + 0.02]], STONE);
  range(4).forEach((i) => {
    const j = (i + 1) % 4;
    quad4(out, 'stone', [wall[i][0], EAVE, wall[i][1]], [wall[j][0], EAVE, wall[j][1]], [edge[j][0], EAVE + 0.3, edge[j][1]], [edge[i][0], EAVE + 0.3, edge[i][1]], SHADE);
  });
  sweep(out, 'stone', edge, detail > 1 ? [[0, EAVE + 0.3], [0, PLATE - 0.12, PALE], [0.08, PLATE - 0.1, PALE], [0.08, PLATE, PALE]] : [[0, EAVE + 0.3], [0, PLATE, PALE]], PALE);
  const rim = rect(-SX + 4, -SZ + 2.8, SX - 4, SZ - 2.8);
  cap(out, 'stone', detail > 1 ? offset(edge, 0.08) : edge, PLATE, PALE, { holes: [rim, ...slots] });
  rim.forEach((a, i) => {
    const G = wallFace(a, rim[(i + 1) % 4]);
    face(out, 'stone', [G.P(0, DECK, 0), G.P(G.length, DECK, 0), G.P(G.length, PLATE, 0), G.P(0, PLATE, 0)], out3(G, -1), SHADE);
  });
  cap(out, 'roof', rim, DECK, ROOF, { holes: [rect(-60.5, -22.7, 60.5, 22.4)] });
}

/** The storey set back on the roof, and the long block above it. */
function upper(out, detail) {
  const foot = rect(-60.8, -23.1, 60.7, 22.7),
    fascia = rect(-61.7, -24, 61.6, 23.6);
  sweep(out, 'stone', foot, [[0, DECK - 0.1], [0, 20]], SHADE);
  sweep(out, 'stone', fascia, [[-0.95, 19.95], [0, 20, SHADE], [0, 23.3, STONE]], STONE);
  const inside = offset(fascia, -0.5);
  cap(out, 'stone', fascia, 23.3, PALE, { holes: [inside] });
  inside.forEach((a, i) => {
    const G = wallFace(a, inside[(i + 1) % 4]);
    face(out, 'stone', [G.P(0, 20.8, 0), G.P(G.length, 20.8, 0), G.P(G.length, 23.3, 0), G.P(0, 23.3, 0)], out3(G, -1), SHADE);
  });
  const well = rect(-21, -6.8, 21, 6.8);
  cap(out, 'roof', inside, 20.8, ROOF, { holes: [rect(-47.5, -8, 47.5, 7.7)] });
  if (detail)
    foot.forEach((a, i) => {
      const G = wallFace(a, foot[(i + 1) % 4]);
      const n = Math.round(G.length / 3.05);
      if (detail < 2) return flat(out, 'glass', G, 1, G.length - 1, 17.9, 19.6, 0.13, GLASS);
      for (const k of range(n)) {
        const u = (G.length * (k + 0.5)) / n;
        flat(out, 'glass', G, u - 0.85, u + 0.85, 17.75, 19.7, 0.06, GLASS);
        if (detail > 2) stud(out, 'stone', G, u - 1, u + 1, 17.55, 17.75, 0, 0.14, STONE);
      }
    });
  // The upper block with its open plant court.
  const top = rect(-48, -8.4, 48, 8.1);
  sweep(out, 'stone', top, [[0, 20.7], [0, 27.35], [0.06, 27.37, PALE], [0.06, 27.6, PALE]], STONE);
  cap(out, 'roof', offset(top, 0.06), 27.6, ROOF, { holes: detail ? [well] : [] });
  if (detail) {
    well.forEach((a, i) => {
      const G = wallFace(a, well[(i + 1) % 4]);
      face(out, 'stone', [G.P(0, 21, 0), G.P(G.length, 21, 0), G.P(G.length, 27.6, 0), G.P(0, 27.6, 0)], out3(G, -1), SHADE);
    });
    face(out, 'roof', well.map(([x, z]) => [x, 21, z]), UP, SHADE);
    for (const [x0, z0, x1, z1, Y] of [[-20.2, -4.6, -12.4, -0.5, 26.9], [-20.2, 0.2, -12.4, 4, 26.8], [-10.8, -3.8, -0.4, -0.5, 26.9], [-10.8, 0.3, -0.4, 3.2, 26.8], [1.4, -3, 8.6, 2.6, 25.6], [12.6, -2.6, 17.6, 1.6, 26.1]]) block(out, 'roof', x0, z0, x1, z1, 21, Y, STEEL);
    for (const x of [-11.8, 11.6]) block(out, 'stone', x - 0.4, -6.8, x + 0.4, 6.8, 21, 27.3, STONE);
    // The dark openings of its south side.
    const F = facade([0, 8.1], [1, 0]);
    if (detail > 1) for (const k of range(9)) flat(out, 'glass', F, -20 + k * 3.7, -17.4 + k * 3.7, 22.2, 25.2, 0.07, GLASS);
    for (const [x, z, w, h] of [[-46, -14, 4.6, 1.8], [-16.5, -14, 4, 1.5], [20, -14, 5.4, 1.6], [46, -14, 4, 2], [-53, 13, 4, 1.6], [-32.5, 13, 5, 1.6], [-25, 13, 4, 1.6], [0.5, 11.2, 11, 1.7], [25.4, 13, 4, 1.6], [31.6, 13, 5, 1.6], [53, 13, 4, 1.7]]) block(out, 'roof', x - w / 2, z - 1.3, x + w / 2, z + 1.3, 20.7, 20.8 + h, FRAME, { topColor: STEEL });
  }
}

/** A stone trough with a clipped hedge. */
function trough(out, x0, z0, x1, z1, Y, tall, detail) {
  block(out, 'granite', x0, z0, x1, z1, -0.4, Y, GRANITE, { topColor: COPE });
  if (detail > 1) block(out, 'granite', x0 + 0.35, z0 + 0.35, x1 - 0.35, z1 - 0.35, Y - 0.1, Y + tall, HEDGE);
}

/** The terrace, its walls and slopes, and the entrance under it. */
function terrace(out, detail) {
  const Y = 0.1;
  const plan = [[-88.3, -46.4], [-88.3, 47], [-75.2, 47], [-75.2, 52], [76.4, 52], [76.4, 47], [88.7, 47], [88.7, -46.4], [60, -46.4], [60, N0], [-60, N0], [-60, -46.4]];
  cap(out, 'granite', plan, Y, PAVE, { holes: [rect(-HX + DEEP + 0.6, -HZ + DEEP + 0.6, HX - DEEP - 0.6, HZ - DEEP - 0.6)] });
  const wide = 24;
  const ring = [[-wide, N0], [-60, N0], [-60, -46.4], ...plan.slice(0, 9), [60, N0], [wide, N0]];
  wallRun(out, 'granite', ring, -9, Y, GRANITE);
  // Parapets.
  const wallTop = (x0, z0, x1, z1) => block(out, 'granite', x0, z0, x1, z1, Y - 0.05, 1.1, GRANITE, { topColor: COPE });
  wallTop(-60, N0, 60, N0 + 0.5);
  wallTop(-88.3, -46.4, -60, -45.9);
  wallTop(60, -46.4, 88.7, -45.9);
  wallTop(-88.3, -45.9, -87.8, 47);
  wallTop(88.2, -45.9, 88.7, 47);
  wallTop(-87.8, 46.5, -75.2, 47);
  wallTop(76.4, 46.5, 88.2, 47);
  // The slopes up from the avenue at either side of the entrance.
  for (const s of [-1, 1]) {
    const at = (x, y, z) => [s * x, y, z];
    face(out, 'granite', [at(26, LOW, N0), at(60, Y, N0), at(60, Y, -46.1), at(26, LOW, -46.1)], UP, PAVE);
    face(out, 'granite', [at(26, -9, -46.4), at(60, -9, -46.4), at(60, 1.1, -46.4), at(26, LOW + 1, -46.4)], [0, 0, -1], GRANITE);
    face(out, 'granite', [at(26, LOW + 1, -46.4), at(60, 1.1, -46.4), at(60, 1.1, -46), at(26, LOW + 1, -46)], UP, COPE);
    face(out, 'granite', [at(26, LOW - 0.3, -46), at(60, Y - 0.3, -46), at(60, 1.1, -46), at(26, LOW + 1, -46)], [0, 0, 1], GRANITE);
    face(out, 'granite', [at(26, -9, -46.4), at(26, LOW + 1, -46.4), at(26, LOW + 1, -46), at(26, -9, -46)], [-s, 0, 0], GRANITE);
    face(out, 'granite', [at(26, -9, -46), at(26, LOW, -46), at(26, LOW, N0), at(26, -9, N0)], [-s, 0, 0], GRANITE);
  }
  // The lower entrance.
  const F = facade([0, N0], [-1, 0]),
    P = F.P,
    [soffit, back] = [-1.65, -5];
  flat(out, 'granite', F, -wide, wide, soffit, Y + 0.05, 0, STONE);
  face(out, 'granite', [P(-wide, soffit, 0), P(wide, soffit, 0), P(wide, soffit, back), P(-wide, soffit, back)], DOWN, SHADE);
  for (const s of [-1, 1]) face(out, 'granite', [P(s * wide, LOW - 0.3, 0), P(s * wide, LOW - 0.3, back), P(s * wide, soffit, back), P(s * wide, soffit, 0)], [-s * F.along[0], 0, 0], GRANITE);
  flat(out, 'granite', F, -wide, wide, LOW - 0.3, soffit, back, rgb('a8a39a'));
  const unit = (2 * wide) / 21;
  for (const [i, j] of [[0, 5], [8, 13], [16, 21]]) flat(out, 'glass', F, -wide + i * unit, -wide + j * unit, LOW, soffit, back + 0.12, GLASS);
  if (detail > 1) {
    for (const k of range(22)) stud(out, 'granite', F, -wide + k * unit - 0.08, -wide + k * unit + 0.08, LOW, soffit, back, back + 0.26, GILT, { top: false });
    for (const [i, j] of [[0, 5], [8, 13], [16, 21]]) for (const y of i === 8 ? [LOW + 2.4, soffit - 0.15] : [LOW + 0.7, soffit - 0.15]) flat(out, 'granite', F, -wide + i * unit, -wide + j * unit, y - 0.08, y + 0.08, back + 0.2, GILT);
    if (detail > 2) for (const k of range(10)) flat(out, 'granite', F, (k - 5) * (unit / 2) + unit / 4 - 0.05, (k - 5) * (unit / 2) + unit / 4 + 0.05, LOW, LOW + 2.4, back + 0.21, GILT);
  }
  // Paving in front of it.
  block(out, 'granite', -34, -51, 34, N0 - back, -9, LOW, PAVE);
  block(out, 'granite', -38, -54, 38, -51, -9, LOW - 0.16, COPE);
  // Mall side: a step down, the low walls behind the lawns; the roofs of the two sunken docks.
  block(out, 'granite', -17, 52, 17, 53.2, -2, -0.06, COPE);
  for (const s of [-1, 1]) trough(out, Math.min(s * 18, s * 58), 52, Math.max(s * 18, s * 58), 57, 0.6, 0.45, detail);
  for (const [x0, x1] of [[-85.3, -75.2], [76.4, 86.5]]) block(out, 'granite', x0, 47, x1, 61, -9, -0.9, GRANITE, { topSlot: 'roof', topColor: ROOF });
  if (!detail) return;
  // Planting along the walls.
  for (const s of [-1, 1]) {
    const x = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    const [a, b] = x(20, 72);
    trough(out, a, -39, b, -35.6, 0.8, 0.7, detail);
    const [c, d] = x(76.6, 79.6);
    trough(out, c, -31, d, 31, 0.7, 0.9, detail);
    const [e, f] = x(19.6, 72.6);
    trough(out, e, 34.4, f, 37, 0.5, 0.9, detail);
    const [g, h] = x(4.2, 11.2);
    trough(out, g, 33.2, h, 34.7, 0.75, 0.5, detail);
  }
  if (detail < 2) return;
  // Sixteen flagpoles on the terrace wall.
  for (const k of range(16)) lathe(out, 'granite', [(k - 7.5) * 7.72, N0 + 0.75], [[Y, 0.11, 0.11], [detail > 2 ? 10.6 : 10.7, 0.05, 0.05], ...(detail > 2 ? [[10.65, 0.1, 0.1], [10.85, 0.02, 0.02]] : [])], detail > 2 ? 6 : 4, rgb('c9cbca'));
  if (detail < 3) return;
  // The name over the entrance.
  const name = 'NATIONAL MUSEUM OF AMERICAN HISTORY',
    centre = 'KENNETH E BEHRING CENTER';
  for (const [text, step, y, h] of [[name, 0.8, -0.35, 0.62], [centre, 0.52, -1.15, 0.36]])
    [...text].forEach((c, i) => {
      if (c === ' ') return;
      const u = (i - (text.length - 1) / 2) * step,
        w = step * (c === 'I' ? 0.08 : 0.3);
      flat(out, 'granite', F, u - w, u - w + 0.09 * (h / 0.62) + 0.03, y, y + h, 0.055, FRAME);
      if (c !== 'I') flat(out, 'granite', F, u + w - 0.09 * (h / 0.62) - 0.03, u + w, y, y + h, 0.055, FRAME);
      if (c !== 'I') flat(out, 'granite', F, u - w, u + w, y + h * (c === 'A' || c === 'H' || c === 'E' ? 0.45 : 0.84), y + h * (c === 'A' || c === 'H' || c === 'E' ? 0.6 : 1), 0.06, FRAME);
    });
}

function build(out, detail) {
  terrace(out, detail);
  for (const name of Object.keys(SIDES)) side(out, name, detail);
  plate(out, detail);
  upper(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'granite', 'roof', 'glass'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
