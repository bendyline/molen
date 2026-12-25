/**
 * Clock tower on the 14 January 2011 Square in Tunis: a steel frame behind pierced metal screens, a
 * battered lower half that ends in a ledge with four lamps, a slender upper half, a clock on every side
 * and a pyramid roof. It stands on a sloping concrete base in the middle of a round basin.
 *
 * Proportions are solved from three open photographs taken from three directions, scaled to the
 * published 37 m; the plan agrees with the mapped tower and basin.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  screen: { slot: 'wall', graph: 'metal_painted', roughness: 0.74, metallic: 0.1 },
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.5, metallic: 0.2 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.66, metallic: 0.15 },
  clock: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0 },
  water: {
    slot: 'foundation',
    localRef: 'palette:#7e9491',
    name: 'Fountain basin',
    roughness: 0.4,
  },
};
const concrete = rgb('b9b2a6'),
  paving = rgb('a59c8d'),
  rust = rgb('66463e'),
  post = rgb('5c3a32'),
  petal = rgb('7f6055'),
  hole = rgb('241a18'),
  plate = rgb('8d929b'),
  plateDark = rgb('747984'),
  dial = rgb('e4e5ea'),
  black = rgb('1d1b1c'),
  copper = rgb('7a6452'),
  gold = rgb('cf9f45'),
  glass = rgb('8fa9b8'),
  water = rgb('6f8a88');
/** Height above the paving and half width of the shaft. */
const FOOT = [1.8, 3.56],
  PLATE = [5, 3.32],
  LEDGE = [14.25, 2.63],
  NECK = [14.25, 2.19],
  DIAL = [27.75, 2.08],
  PARAPET = [31.95, 2.08],
  APEX = 36.2,
  TOP = 37;
const mix = (a, b, s) => a + (b - a) * s;
/** One of the four sides: u across, y up, d out of the screen, which leans in between two levels. */
function side(k, [y0, w0], [y1, w1]) {
  const c = [1, 0, -1, 0][k],
    s = [0, 1, 0, -1][k];
  return (u, y, d = 0) => {
    const w = mix(w0, w1, (y - y0) / (y1 - y0)),
      z = w + d,
      x = u * w;
    return [x * c + z * s, y, z * c - x * s];
  };
}
const quad = (out, slot, P, u0, y0, u1, y1, d, color) =>
  quad4(out, slot, P(u0, y0, d), P(u1, y0, d), P(u1, y1, d), P(u0, y1, d), color);
/** A flat bar from (u0,y0) to (u1,y1), `w` meters wide, on a side whose half width is `half`. */
function bar(out, slot, P, half, u0, y0, u1, y1, w, d, color) {
  const du = (u1 - u0) * half,
    dy = y1 - y0,
    len = Math.hypot(du, dy),
    ox = ((-dy / len) * w) / 2 / half,
    oy = ((du / len) * w) / 2;
  quad4(out, slot, P(u0 - ox, y0 - oy, d), P(u1 - ox, y1 - oy, d), P(u1 + ox, y1 + oy, d), P(u0 + ox, y0 + oy, d), color);
}
/** One pressed panel: a many-rayed star in a ring of holes, and the finer holes round it. */
function panel(out, P, half, u, y, w, h, level, slot = 'screen', star = petal) {
  const rays = level > 2 ? 16 : level > 1 ? 12 : 8,
    r = Math.min(w, h) * 0.33;
  const at = (a, q, d) => P(u + (Math.cos(a) * q) / half, y + Math.sin(a) * q, d);
  for (let i = 0; i < rays; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / rays,
      b = (0.62 * Math.PI) / rays;
    quad4(out, slot, at(a, r * 0.24, 0.04), at(a - b, r * 0.72, 0.04), at(a, r, 0.04), at(a + b, r * 0.72, 0.04), star);
    if (level < 2) continue;
    const c = (i * 2 * Math.PI) / rays,
      q = r * 1.13,
      e = r * 0.075;
    quad4(out, 'screen', at(c, q - e, 0.04), at(c - e / q, q, 0.04), at(c, q + e, 0.04), at(c + e / q, q, 0.04), hole);
  }
  const n = level > 2 ? 8 : level > 1 ? 4 : 0;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = ((i + 0.5) / n - 0.5) * w,
        z = ((j + 0.5) / n - 0.5) * h;
      if (Math.hypot(x, z) < r * 1.27) continue;
      const e = level > 2 ? 0.055 : 0.1,
        q = (a, b) => P(u + (x + a) / half, y + z + b, 0.04);
      quad4(out, 'screen', q(-e, 0), q(0, -e), q(e, 0), q(0, e), hole);
    }
}
function shaft(out, from, to, rows, level) {
  for (let k = 0; k < 4; k++) {
    const P = side(k, from, to);
    quad(out, 'screen', P, -1, from[0], 1, to[0], 0, rust);
    if (!level) {
      // From afar the pattern is only a lighter field on either half.
      for (const u of [-0.48, 0.48]) quad(out, 'screen', P, u - 0.33, from[0] + 0.5, u + 0.33, to[0] - 0.5, 0.04, rgb('77503f'));
      continue;
    }
    const step = (to[0] - from[0]) / rows,
      half = (y) => mix(from[1], to[1], (y - from[0]) / (to[0] - from[0]));
    for (let j = 0; j < rows; j++) {
      const y = from[0] + (j + 0.5) * step,
        w = half(y);
      for (const u of [-0.48, 0.48]) panel(out, P, w, u, y, w * 0.9, step * 0.94, level);
      if (level > 1 && j) bar(out, 'screen', P, w, -0.94, y - step / 2, 0.94, y - step / 2, 0.07, 0.05, post);
    }
    if (level > 1) quad4(out, 'screen', P(-0.018, from[0], 0.05), P(0.018, from[0], 0.05), P(0.018, to[0], 0.05), P(-0.018, to[0], 0.05), post);
    // The corner angles of the frame, on both sides of the edge.
    for (const s of [-1, 1]) {
      const e = 0.055;
      const [a, b] = s < 0 ? [-1 - 0.02, -1 + e] : [1 - e, 1 + 0.02];
      quad(out, 'screen', P, a, from[0], b, to[0], 0.06, post);
    }
  }
}
function lowerPlates(out, level) {
  for (let k = 0; k < 4; k++) {
    const P = side(k, FOOT, PLATE);
    quad(out, 'steel', P, -1, FOOT[0], 1, PLATE[0], 0, plate);
    if (level < 2) continue;
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-1.02, -0.945] : [0.945, 1.02];
      quad(out, 'screen', P, a, FOOT[0], b, PLATE[0], 0.06, post);
      panel(out, P, 3.45, s * 0.48, 3.4, 3, 2.9, 1, 'steel', plateDark);
    }
    bar(out, 'steel', P, 3.45, 0, FOOT[0], 0, PLATE[0], 0.06, 0.05, plateDark);
  }
}
function clock(out, level) {
  for (let k = 0; k < 4; k++) {
    const P = side(k, DIAL, PARAPET),
      half = DIAL[1],
      mid = 29.67,
      at = (a, r, d) => P((Math.cos(a) * r) / half, mid + Math.sin(a) * r, d);
    quad(out, 'screen', P, -1, DIAL[0], 1, PARAPET[0], 0, post);
    quad(out, 'clock', P, -0.93, DIAL[0] + 0.05, 0.93, 31.56, 0.05, dial);
    const n = level > 1 ? 36 : level ? 20 : 8;
    const ring = (r, w, d) => {
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * Math.PI) / n,
          b = ((i + 1) * 2 * Math.PI) / n;
        quad4(out, 'clock', at(a, r - w / 2, d), at(a, r + w / 2, d), at(b, r + w / 2, d), at(b, r - w / 2, d), black);
      }
    };
    ring(1.62, level ? 0.09 : 0.26, 0.1);
    // Hands: about twenty past eleven, as in the 2023 photograph.
    const hand = (a, r, w) => {
      const c = [Math.cos(a), Math.sin(a)],
        q = (x, y) => P((c[0] * x - c[1] * y) / half, mid + c[1] * x + c[0] * y, 0.17);
      quad4(out, 'clock', q(-0.3, -w / 2), q(r, -w / 6), q(r, w / 6), q(-0.3, w / 2), black);
    };
    hand((110 * Math.PI) / 180, 0.95, level ? 0.2 : 0.34);
    hand((-32 * Math.PI) / 180, 1.42, level ? 0.14 : 0.26);
    if (!level) continue;
    ring(1.3, 0.08, 0.1);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const c = at(a, 1.46, 0.13),
        s = level > 1 ? 8 : 4;
      const boss = Array.from({ length: s }, (_, j) => {
        const b = (j * 2 * Math.PI) / s;
        return P((Math.cos(a) * 1.46 + 0.15 * Math.cos(b)) / half, mid + Math.sin(a) * 1.46 + 0.15 * Math.sin(b), 0.13);
      });
      for (let j = 0; j < s; j++) tri(out, 'clock', c, boss[j], boss[(j + 1) % s], black);
      if (level > 1) {
        // Spokes from the rings out to the square frame.
        const reach = Math.min(1.9 / Math.max(Math.abs(Math.cos(a)), 1e-6), 1.86 / Math.max(Math.abs(Math.sin(a)), 1e-6));
        const [p, q] = [1.66, reach].map((r) => [(Math.cos(a) * r) / half, mid + Math.sin(a) * r]);
        if (reach > 1.8) bar(out, 'clock', P, half, ...p, ...q, 0.06, 0.1, black);
      }
    }
    if (level < 2) continue;
    for (const [u0, y0, u1, y1] of [[-0.86, 27.95, 0.86, 27.95], [-0.86, 31.4, 0.86, 31.4], [-0.86, 27.95, -0.86, 31.4], [0.86, 27.95, 0.86, 31.4]])
      bar(out, 'clock', P, half, u0, y0, u1, y1, 0.07, 0.1, black);
    // Scalloped parapet over the dial.
    for (let i = 0; i < 7; i++) {
      const u = ((i + 0.5) / 7 - 0.5) * 1.96;
      const arc = Array.from({ length: 7 }, (_, j) => P(u + 0.13 * Math.cos((j * Math.PI) / 6), 31.62 + 0.27 * Math.sin((j * Math.PI) / 6), 0.05));
      for (let j = 0; j < 6; j++) tri(out, 'screen', P(u, 31.62, 0.05), arc[j], arc[j + 1], petal);
    }
  }
}
/** A square platform round the shaft. */
function step(out, slot, y, inner, outer, color) {
  for (let k = 0; k < 4; k++) {
    const c = [1, 0, -1, 0][k],
      s = [0, 1, 0, -1][k],
      p = (x, z) => [x * c + z * s, y, z * c - x * s];
    quad4(out, slot, p(-outer, outer), p(outer, outer), p(inner, inner), p(-inner, inner), color);
  }
}
function roof(out, level) {
  step(out, 'roof', PARAPET[0] - 0.02, 1.2, PARAPET[1], copper);
  const y1 = 35.55,
    w0 = 1.42,
    w1 = (w0 * (APEX - y1)) / (APEX - PARAPET[0]);
  for (let k = 0; k < 4; k++) {
    const P = side(k, [PARAPET[0], w0], [y1, w1]);
    quad(out, 'roof', P, -1, PARAPET[0], 1, y1, 0, copper);
    // The gold tip is a slightly larger pyramid, so its sides meet at the corners.
    const lap = level ? 0.03 : 0,
      Q = side(k, [y1, w1 + lap], [APEX, 0.02 + lap]);
    quad(out, 'roof', Q, -1, y1, 1, APEX, 0, gold);
    if (level > 1) for (const u of [-0.6, -0.2, 0.2, 0.6]) bar(out, 'roof', P, 0.9, u, PARAPET[0], u, y1, 0.05, 0.04, rgb('5f4e41'));
  }
  lathe(out, 'roof', [0, 0], [[APEX - 0.1, 0.05, 0.05], [TOP, 0.025, 0.025]], level > 1 ? 6 : 3, black);
}
/** A lamp with a wide hat on every corner of the ledge. */
function lamps(out, level) {
  if (!level) return;
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      lathe(
        out,
        'screen',
        [x * (LEDGE[1] - 0.2), z * (LEDGE[1] - 0.2)],
        level > 1
          ? [[14.2, 0.14, 0.14], [14.45, 0.12, 0.12], [14.55, 0.36, 0.36], [14.63, 0.36, 0.36], [14.85, 0.1, 0.1], [15.2, 0.015, 0.015]]
          : [[14.2, 0.15, 0.15], [14.6, 0.36, 0.36], [15.1, 0, 0]],
        level > 1 ? 10 : 4,
        black,
      );
}
function plinth(out, level) {
  const low = [-0.4, 6.75],
    high = [FOOT[0], 4.7];
  for (let k = 0; k < 4; k++) {
    const P = side(k, low, high);
    quad(out, 'base', P, -1, low[0], 1, high[0], 0, concrete);
    if (k || level < 2) continue;
    // The pump room: a dark opening and a sloping window in the side towards the avenue.
    quad(out, 'base', P, -0.4, 0.5, 0.06, 1.35, 0.04, hole);
    quad(out, 'steel', P, 0.1, 0.5, 0.66, 1.35, 0.05, glass);
    for (const u of [0.08, 0.68]) bar(out, 'steel', P, 5.6, u, 0.5, u, 1.35, 0.08, 0.08, dial);
    for (const y of [0.46, 1.38]) bar(out, 'steel', P, 5.6, 0.08, y, 0.68, y, 0.08, 0.08, dial);
  }
  step(out, 'base', FOOT[0], 3, high[1], concrete);
}
function basin(out, level) {
  const n = level > 1 ? 56 : level ? 32 : 14;
  const profile = level
    ? [[-1.1, 18.9], [0.5, 18.9], [0.5, 18.25], [0.14, 18.2]]
    : [[-1.1, 18.9], [0.45, 18.9], [0.14, 18.2]];
  lathe(out, 'base', [0, 0], profile.map(([y, r]) => [y, r, r]), n, paving, { capTop: false });
  lathe(out, 'water', [0, 0], [[0.14, 18.2, 18.2], [0.14, 0, 0]], n, water);
}
function build(out, level) {
  basin(out, level);
  plinth(out, level);
  lowerPlates(out, level);
  shaft(out, PLATE, LEDGE, 5, level);
  step(out, 'screen', LEDGE[0], NECK[1], LEDGE[1], post);
  shaft(out, NECK, DIAL, 8, level);
  clock(out, level);
  roof(out, level);
  lamps(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 990 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 3950 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 15900 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 60000 });
