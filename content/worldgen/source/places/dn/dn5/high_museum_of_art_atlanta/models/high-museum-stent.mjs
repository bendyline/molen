/**
 * The whole museum: the white enamel building of 1983 with its quarter-circle atrium, auditorium
 * and diagonal ramp, and the three aluminum blocks of 2005 with a sawtooth of roof scoops.
 * +X faces Peachtree Street, +Z the arts center next door. Height 0 is the lawn at the ramp; the
 * inner square lies 2.2 m higher and the ground falls about 3 m toward the far side.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', roughness: 0.6, metallic: 0.05 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.86, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.1 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.1 },
};

const white = rgb('eeeeea');
const joint = rgb('c6c9c6');
const aluminum = rgb('e2e5e5');
const rib = rgb('c3c8ca');
const pale = rgb('f3f3ef');
const granite = rgb('bcb8b2');
const graniteJoint = rgb('a19d97');
const deck = rgb('c9c6be');
const gravel = rgb('cfcdc6');
const steel = rgb('dadcda');
const panes = ['6f8a8e', '7b969a', '64808a', '86a0a2'].map(rgb);
const dark = ['3d4a4d', '47565a', '38454a'].map(rgb);
const sky = ['a9bcc0', 'b6c7ca'].map(rgb);

const foot = -4.2; // walls end below the lowest ground
const square = 2.2; // inner square between the blocks
const roofLine = 19.4;

const span = (lo, hi, holes) => {
  let parts = [[lo, hi]];
  for (const [a, b] of holes)
    parts = parts.flatMap(([p, q]) => (b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]]));
  return parts.filter(([p, q]) => q - p > 0.05);
};

/** Flat strip a few centimeters in front of a wall. */
function strip(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}

/** Wall with recessed glass. `open` holds [u0, u1, y0, y1, panes across, panes up]. */
function wall(out, F, length, y0, y1, o, { open = [], slot = 'panel', color = white, line = joint, module = 0.9, glass = panes, depth = 0.35 } = {}) {
  const us = [...new Set([0, length, ...open.flatMap(([a, b]) => [a, b])])].sort((a, b) => a - b);
  for (let i = 0; i + 1 < us.length; i++) {
    const [a, b] = [us[i], us[i + 1]];
    const holes = open.filter(([p, q]) => p < b - 1e-6 && q > a + 1e-6).map(([, , p, q]) => [p, q]);
    for (const [p, q] of span(y0, y1, holes)) strip(out, slot, F, a, b, p, q, 0, color);
  }
  for (const [k, [a, b, p, q, nu = 1, ny = 1]] of open.entries()) {
    const d = -depth;
    if (o.panes && nu * ny > 1) {
      for (let i = 0; i < nu; i++)
        strip(out, 'glass', F, a + ((b - a) * i) / nu, a + ((b - a) * (i + 1)) / nu, p, q, d, glass[(i + k) % glass.length]);
      for (let i = 1; i < nu; i++) {
        const u = a + ((b - a) * i) / nu;
        strip(out, 'trim', F, u - 0.035, u + 0.035, p, q, d + 0.04, pale);
      }
      for (let j = 1; j < ny; j++) {
        const y = p + ((q - p) * j) / ny;
        strip(out, 'trim', F, a, b, y - 0.03, y + 0.03, d + 0.08, pale);
      }
    } else strip(out, 'glass', F, a, b, p, q, d, glass[k % glass.length]);
    quad4(out, slot, F.P(a, p), F.P(a, p, d), F.P(a, q, d), F.P(a, q), color);
    quad4(out, slot, F.P(b, p, d), F.P(b, p), F.P(b, q), F.P(b, q, d), color);
    quad4(out, slot, F.P(a, q, d), F.P(b, q, d), F.P(b, q), F.P(a, q), color);
    quad4(out, slot, F.P(a, p), F.P(b, p), F.P(b, p, d), F.P(a, p, d), color);
  }
  if (!o.joints || !line) return;
  const low = Math.max(y0, -2.6);
  const rows = Math.round((y1 - low) / (module * o.joints));
  for (let j = 1; j < rows; j++) {
    const y = y1 - module * o.joints * j;
    for (const [a, b] of span(0, length, open.filter(([, , p, q]) => y > p - 0.02 && y < q + 0.02)))
      strip(out, slot, F, a, b, y - 0.018, y + 0.018, 0.03, line);
  }
  const columns = Math.round(length / (module * o.joints));
  for (let i = 1; i < columns; i++) {
    const u = (length * i) / columns;
    for (const [a, b] of span(low, y1, open.filter(([p, q]) => u > p - 0.02 && u < q + 0.02).map(([, , p, q]) => [p, q])))
      strip(out, slot, F, u - 0.018, u + 0.018, a, b, 0.03, line);
  }
}

/** Level roof surface on an outline. */
function cap(out, slot, ring, y, color) {
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(ring), [], () => y, [0, 1, 0], (p) => p, color))
    throw new Error('roof triangulation failed');
}

/** Closed block on a mapped outline. `faces[i]` changes the wall that starts at corner i. */
function block(out, ring, y0, y1, o, { faces = {}, skip = [], roof = gravel, ...look } = {}) {
  const r = outwardRing(ring);
  const key = (p) => ring.findIndex((q) => q[0] === p[0] && q[1] === p[1]);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    const k = key(b); // walls are named by their first corner in the listed (reverse) order
    if (skip.includes(k)) return;
    const F = wallFace(a, b);
    wall(out, F, F.length, y0, y1, o, { ...look, ...faces[k] });
  });
  cap(out, 'roof', ring, o.details ? y1 - 0.42 : y1, roof);
}

/** Parapet cap on an outline: a thin rim that stands above the roof surface. */
function rim(out, ring, y, color, wide = 0.45) {
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    const F = wallFace(a, r[(i + 1) % r.length]);
    fbox(out, 'trim', F, 0, F.length, y - 0.5, y, -wide, 0, color);
  });
}

const center = [41.4, -45];
const polar = (r, degrees, y) => {
  const a = (degrees * Math.PI) / 180;
  return [center[0] + r * Math.cos(a), y, center[1] + r * Math.sin(a)];
};
const flat = ([x, , z]) => [x, z];
const radials = [3.3, 16.4, 29.5, 42.6, 55.7, 68.8, 81.9]; // piers and fins, read from a photograph

/** Quarter circle: tall glazing between piers, a terrace, and a drum with fins above it. */
function atrium(out, o) {
  const n = o.arc;
  const ring = (r, y0, y1, slot, color, columns = n) => {
    for (let i = 0; i < columns; i++) {
      const [a, b] = [(90 * i) / columns, (90 * (i + 1)) / columns];
      const paint = Array.isArray(color[0]) ? color[(i * 3 + Math.floor(i / 4)) % color.length] : color;
      quad4(out, slot, polar(r, b, y0), polar(r, a, y0), polar(r, a, y1), polar(r, b, y1), paint);
    }
  };
  const [outer, glass, drum, upper] = [22.4, 22.05, 19.5, 19];
  ring(outer, foot, 1.5, 'panel', white);
  ring(glass, 1.5, 5.6, 'glass', dark);
  ring(outer, 5.6, 10.1, 'panel', white);
  ring(glass, 10.1, 14.1, 'glass', panes);
  ring(outer, 14.1, 15.4, 'panel', white);
  ring(drum, 15.2, 18.7, 'panel', white);
  ring(upper, 18.5, 20.5, 'panel', white);
  for (let i = 0; i < n; i++) {
    const [a, b] = [(90 * i) / n, (90 * (i + 1)) / n];
    for (const [r0, r1, y, slot, color] of [
      [glass - 0.1, outer, 1.5, 'panel', white], [glass - 0.1, outer, 10.1, 'panel', white],
      [drum - 0.1, outer, 15.4, 'roof', deck], [upper - 0.6, drum, 18.7, 'panel', white],
      [upper - 0.5, upper, 20.5, 'panel', white],
    ])
      quad4(out, slot, polar(r0, b, y), polar(r1, b, y), polar(r1, a, y), polar(r0, a, y), color);
    if (!o.details) continue;
    for (const y of [5.6, 14.1])
      quad4(out, 'panel', polar(glass - 0.1, a, y), polar(outer, a, y), polar(outer, b, y), polar(glass - 0.1, b, y), white);
  }
  // Skylight between radial beams, with upright ends toward the two gallery blocks.
  const beams = o.beams;
  const lift = (r) => 19.9 + (upper - r) * 0.09;
  for (const t of [0, 90]) {
    const end = [polar(0, t, 18.5), polar(upper - 0.45, t, 18.5), polar(upper - 0.45, t, lift(upper - 0.45)), polar(3, t, lift(3)), polar(0, t, 21.4)];
    fan(out, 'panel', t ? end.reverse() : end, white);
  }
  for (let i = 0; i < beams; i++) {
    const [a, b] = [(90 * i) / beams, (90 * (i + 1)) / beams];
    const at = (r, t) => polar(r, t, lift(r));
    quad4(out, 'glass', at(3, b), at(upper - 0.45, b), at(upper - 0.45, a), at(3, a), sky[i % 2]);
    fan(out, 'panel', [[center[0], 21.4, center[1]], at(3, b), at(3, a)], white);
    if (!o.details || !i) continue;
    const [p, q] = [at(3, a), at(upper - 0.45, a)];
    const F = wallFace(flat(p), flat(q));
    for (const s of [-0.1, 0.1])
      quad4(out, 'trim', ...(s > 0 ? [0, 1, 2, 3] : [1, 0, 3, 2]).map((k) => {
        const [u, lift] = [[0, 0], [F.length, 0], [F.length, 0.28], [0, 0.28]][k];
        return F.P(u, (u ? q[1] : p[1]) + lift, s);
      }), pale);
    quad4(out, 'trim', F.P(0, p[1] + 0.28, 0.1), F.P(F.length, q[1] + 0.28, 0.1), F.P(F.length, q[1] + 0.28, -0.1), F.P(0, p[1] + 0.28, -0.1), pale);
  }
  /** Upright box on a radial line, from radius r0 to r1. */
  const post = (degrees, r0, r1, half, y0, y1) => {
    const [a, b] = [flat(polar(r0, degrees, 0)), flat(polar(r1, degrees, 0))];
    const F = wallFace(a, b);
    fbox(out, 'panel', F, 0, F.length, y0, y1, -half, half, white, { bottom: true });
  };
  if (o.piers)
    for (const t of radials) {
      post(t, 21.9, 23.1, 0.45, 8.6, 15.4);
      if (o.details) {
        post(t, 20.5, 21.1, 0.28, 15.4, 18.9);
        post(t, 19.4, 20.6, 0.18, 17.6, 18.9);
      }
    }
  if (!o.details) return;
  const bay = 13.1;
  for (let k = 0; k < 6; k++) {
    const from = radials[k] + 1.1;
    for (let i = 0; i <= 5; i++) {
      const t = from + ((bay - 2.2) * i) / 5;
      for (const [y0, y1] of [[10.1, 14.1], [1.5, 5.6]]) {
        const [a, b] = [polar(glass + 0.05, t + 0.09, 0), polar(glass + 0.05, t - 0.09, 0)];
        const F = wallFace(flat(a), flat(b));
        strip(out, 'trim', F, 0, F.length, y0, y1, 0, pale);
      }
    }
    // Small square window between two fins.
    const mid = radials[k] + bay / 2;
    const [a, b] = [flat(polar(drum + 0.04, mid + 1.4, 0)), flat(polar(drum + 0.04, mid - 1.4, 0))];
    const F = wallFace(a, b);
    strip(out, 'glass', F, 0.08, F.length - 0.08, 15.95, 16.85, 0.05, dark[0]);
    strip(out, 'trim', F, F.length / 2 - 0.03, F.length / 2 + 0.03, 15.95, 16.85, 0.09, pale);
    strip(out, 'trim', F, 0.08, F.length - 0.08, 16.37, 16.43, 0.12, pale);
  }
  for (let i = 0; i < n; i++) {
    const F = wallFace(flat(polar(glass, (90 * (i + 1)) / n, 0)), flat(polar(glass, (90 * i) / n, 0)));
    for (const y of [10.9, 11.7, 12.5, 13.3, 2.9, 4.2]) strip(out, 'trim', F, 0, F.length, y - 0.03, y + 0.03, 0.1, pale);
  }
  // Panel joints on the curved bands.
  for (const [r, y0, y1, rows] of [[outer, 5.6, 10.1, 5], [outer, 14.1, 15.4, 1], [drum, 15.4, 18.7, 4], [upper, 18.7, 20.5, 2]]) {
    for (let i = 0; i < n; i++) {
      const F = wallFace(flat(polar(r, (90 * (i + 1)) / n, 0)), flat(polar(r, (90 * i) / n, 0)));
      for (let j = 1; j < rows; j++) {
        const y = y0 + ((y1 - y0) * j) / rows;
        strip(out, 'panel', F, 0, F.length, y - 0.018, y + 0.018, 0.03, joint);
      }
      strip(out, 'panel', F, -0.018, 0.018, y0, y1, 0.03, joint);
    }
  }
  railing(out, Array.from({ length: n + 1 }, (_, i) => polar(22.2, (90 * i) / n, 15.4)), 2);
}

/** Two pipes on posts along points. */
function railing(out, points, each = 1) {
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, b] = [points[i], points[i + 1]];
    const F = wallFace(flat(a), flat(b));
    for (const lift of [0.5, 1])
      for (const s of [0.025, -0.025])
        quad4(out, 'trim', ...(s > 0 ? [0, 1, 2, 3] : [1, 0, 3, 2]).map((k) => {
          const [u, up] = [[0, 0], [F.length, 0], [F.length, 0.06], [0, 0.06]][k];
          return F.P(u, (u ? b[1] : a[1]) + lift + up, s);
        }), steel);
    if (i % each === 0) fbox(out, 'trim', F, 0, 0.06, a[1] - 0.05, a[1] + 1, -0.03, 0.03, steel);
  }
}

/** Two gallery blocks around the atrium, the tall front slab and the stair block at the back. */
function galleries(out, o) {
  const ring = [
    [21.4, -19.3], [21.4, -65.2], [35.4, -65.2], [35.4, -61.6], [40.6, -61.6],
    [40.6, -65.1], [67.2, -65.1], [67.2, -44.9], [41.5, -44.9], [41.5, -19.6],
  ];
  const side = { open: [
    [1.9, 3.6, 10.8, 14, 2, 4], [1.9, 3.6, 14.9, 19.1, 2, 5], [4.9, 6.6, 15.1, 17.5, 2, 3],
  ] };
  block(out, ring, foot, roofLine + 0.8, o, { faces: { 7: o.details ? side : {} }, skip: [] });
  // Front of the northeast block: enamel over a granite base with two rows of windows.
  const F = wallFace([67.75, -46.7], [67.75, -65.1]);
  wall(out, F, F.length, 4.5, 19, o, {});
  const windows = [];
  if (o.details)
    for (let i = 0; i < 6; i++) for (const y of [-1.1, 1.85]) windows.push([1 + i * 3, 2.7 + i * 3, y, y + 1.75, 2, 2]);
  wall(out, F, F.length, foot, 4.5, o, { open: windows, slot: 'stone', color: granite, line: graniteJoint, module: 1.5, glass: dark, depth: 0.5 });
  quad4(out, 'panel', F.P(0, 19, 0), F.P(F.length, 19, 0), F.P(F.length, 19, -0.6), F.P(0, 19, -0.6), white);
  quad4(out, 'panel', F.P(F.length, foot, 0), F.P(F.length, foot, -0.6), F.P(F.length, 19, -0.6), F.P(F.length, 19, 0), white);
  // Slab between the gallery block and the atrium.
  block(out, [[64.9, -46.7], [68.9, -46.7], [68.9, -44.1], [64.9, -44.1]], foot, 20.9, o, { roof: white });
  block(out, [[14.8, -49.7], [21.5, -49.7], [21.5, -44.7], [14.8, -44.7]], foot, 17.2, o);
  if (o.rims) rim(out, [ring[0], ring[1], ring[2], ring[3], ring[4], ring[5], ring[6], ring[7], ring[8], ring[9]], roofLine + 0.85, white);
}

const room = [
  [61.8, -44.8], [62.3, -37.2], [65.3, -36.4], [65.4, -31.1], [66.9, -31.1], [67.1, -29.6], [70.5, -29.9],
  [71.6, -29.7], [72.7, -30.1], [73.8, -31], [74.6, -32.1], [75, -33.4], [75, -34.8], [74.6, -36], [73.9, -37.1],
  [73, -38.3], [72.4, -40.9], [71.7, -43.4], [70.7, -44.3], [69.4, -44.8],
];
/** Rounded room that hangs beside the entrance, with one long window. */
function cafe(out, o) {
  const shape = o.piers ? room : room.filter((_, i) => i < 6 || i % 2 || i > 18);
  const r = outwardRing(shape);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    if (a[0] < 66 && b[0] < 66) return;
    const F = wallFace(a, b);
    const window = o.details || (o.piers && a[0] > 70);
    const bands = window
      ? [[foot, 0.1, 'glass', dark[1], -0.5], [0.1, 2.5, 'panel', white, 0], [2.5, 4.2, 'glass', dark[i % 3], -0.15], [4.2, 8.7, 'panel', white, 0]]
      : [[foot, 8.7, 'panel', white, 0]];
    for (const [y0, y1, slot, color, d] of bands) {
      strip(out, slot, F, 0, F.length, y0, y1, d, color);
      if (o.joints && slot === 'panel') {
        for (let y = y0 + 0.9; y < y1 - 0.3; y += 0.9) strip(out, slot, F, 0, F.length, y - 0.018, y + 0.018, 0.03, joint);
        strip(out, slot, F, -0.018, 0.018, y0, y1, 0.03, joint);
      }
    }
    if (!window) return;
    quad4(out, 'panel', F.P(0, 2.5, 0), F.P(F.length, 2.5, 0), F.P(F.length, 2.5, -0.3), F.P(0, 2.5, -0.3), white);
    quad4(out, 'panel', F.P(0, 0.1, -0.6), F.P(F.length, 0.1, -0.6), F.P(F.length, 0.1, 0), F.P(0, 0.1, 0), white);
    quad4(out, 'panel', F.P(0, 4.2, -0.3), F.P(F.length, 4.2, -0.3), F.P(F.length, 4.2, 0), F.P(0, 4.2, 0), white);
  });
  cap(out, 'roof', shape, o.details ? 8.4 : 8.7, gravel);
}

const portal = [[69.6, -22.8], [74.9, -31]];
/** Free-standing wall with a wide opening; the ramp passes under it to the entrance. */
function entrance(out, o) {
  const F = wallFace(portal[1], portal[0]); // seen from Peachtree Street
  const L = F.length;
  const box = (u0, u1, y0, y1) => fbox(out, 'panel', F, u0, u1, y0, y1, -0.9, 0, white, { bottom: true });
  box(0, 1.35, foot, 5);
  box(L - 1.1, L, foot, 5);
  box(0, L, 5, 7.7);
  if (o.joints) {
    for (const y of [5.9, 6.8]) strip(out, 'panel', F, 0, L, y - 0.018, y + 0.018, 0.03, joint);
    for (let i = 1; i < 6; i++) strip(out, 'panel', F, (L * i) / 6 - 0.018, (L * i) / 6 + 0.018, 5, 7.7, 0.03, joint);
    for (const y of [0.8, 2.2, 3.6])
      for (const [a, b] of [[0, 1.35], [L - 1.1, L]]) strip(out, 'panel', F, a, b, y - 0.018, y + 0.018, 0.03, joint);
  }
  // Wall and terrace between the auditorium and the portal.
  const back = [[61.4, -25.2], [69.7, -22.7], [70, -23.6], [62.4, -26.3]];
  block(out, back, foot, 7.5, o, { roof: white });
  // Landing behind the portal, up to the atrium doors.
  extrude(out, 'stone', [[69.4, -23.8], [73.4, -30], [66.9, -31.2], [61.5, -35.5], [56.8, -29.6], [62.4, -26.2]], foot, 1.6, granite, { topColor: deck });
  // Ramp down to the lawn.
  const [a, b] = [[71.5, -26.1], [93.4, -6.9]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [dx, dz] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const half = 1.7;
  const [top, end] = [1.6, 0.05];
  const P = (t, s, y) => [a[0] + dx * len * t - dz * s, y, a[1] + dz * len * t + dx * s];
  const level = (t) => top + (end - top) * t;
  quad4(out, 'stone', P(0, half, top), P(1, half, end), P(1, -half, end), P(0, -half, top), deck);
  quad4(out, 'stone', P(0, half, foot), P(1, half, foot), P(1, half, end), P(0, half, top), granite);
  quad4(out, 'stone', P(1, -half, foot), P(0, -half, foot), P(0, -half, top), P(1, -half, end), granite);
  quad4(out, 'stone', P(1, half, foot), P(1, -half, foot), P(1, -half, end), P(1, half, end), granite);
  if (o.details)
    for (const s of [-half + 0.15, half - 0.15])
      railing(out, Array.from({ length: 15 }, (_, i) => P(i / 14, s, level(i / 14))));
}

/** Auditorium: a tall front with a rounded top, a lower body, and a granite wall before it. */
function auditorium(out, o) {
  const body = [
    [56.4, -5.6], [51.8, -12.7], [46.1, -11.4], [45.7, -13.2], [41.8, -13], [41.4, -13.4], [41.5, -19.8],
    [44.9, -20], [50.4, -24], [54, -23.3], [56.2, -24.8], [58.1, -26.3], [59.9, -23.8], [61.8, -25.1],
    [68.2, -13.9], [69.5, -14.5], [71.1, -11.7], [68.3, -10.1], [67, -7.4],
  ];
  block(out, body, foot + 3, 12.1, o);
  const F = wallFace([59.2, -1.9], [67.6, -6.6]);
  const [L, deep, spring, r] = [F.length, 6.8, 12.3, 2.7];
  wall(out, F, L, foot + 3, spring, o, {});
  const n = o.round;
  const line = Array.from({ length: n + 1 }, (_, i) => {
    const t = (Math.PI / 2) * (i / n);
    return [spring + r * Math.sin(t), -r + r * Math.cos(t)];
  });
  for (let i = 0; i < n; i++) {
    const [[y0, d0], [y1, d1]] = [line[i], line[i + 1]];
    quad4(out, 'panel', F.P(0, y0, d0), F.P(L, y0, d0), F.P(L, y1, d1), F.P(0, y1, d1), white);
    if (o.joints)
      for (let k = 1; k < 11; k++) {
        const u = (L * k) / 11;
        const lift = (p, d) => [p[0] + F.normal[0] * d, p[1] + d, p[2] + F.normal[1] * d];
        quad4(out, 'panel', lift(F.P(u - 0.018, y0, d0), 0.025), lift(F.P(u + 0.018, y0, d0), 0.025), lift(F.P(u + 0.018, y1, d1), 0.025), lift(F.P(u - 0.018, y1, d1), 0.025), joint);
      }
  }
  quad4(out, 'panel', F.P(0, spring + r, -r), F.P(L, spring + r, -r), F.P(L, spring + r, -deep), F.P(0, spring + r, -deep), white);
  for (const u of [0, L]) {
    const at = (y, d) => F.P(u, y, d);
    const lower = [at(foot + 3, 0), at(spring, 0), at(spring, -deep), at(foot + 3, -deep)];
    const upper = [at(spring, -deep), ...line.map(([y, d]) => at(y, d)), at(spring + r, -deep)];
    fan(out, 'panel', u ? lower.reverse() : lower, white);
    fan(out, 'panel', u ? upper.reverse() : upper, white);
    if (o.joints) {
      const G = wallFace(u ? flat(at(0, 0)) : flat(at(0, -deep)), u ? flat(at(0, -deep)) : flat(at(0, 0)));
      for (let y = 2.4; y < spring + r - 0.4; y += 0.9) {
        const cut = y > spring ? r - Math.sqrt(r * r - (y - spring) ** 2) : 0;
        strip(out, 'panel', G, u ? cut : 0, u ? deep : deep - cut, y - 0.018, y + 0.018, 0.03, joint);
      }
      for (let k = 3; k < 8; k++) strip(out, 'panel', G, (deep * k) / 8 - 0.018, (deep * k) / 8 + 0.018, foot + 3, spring, 0.03, joint);
    }
  }
  quad4(out, 'panel', F.P(L, 11, -deep), F.P(0, 11, -deep), F.P(0, spring + r, -deep), F.P(L, spring + r, -deep), white);
  // Door canopy on the corner of the lower body.
  if (o.piers) {
    const C = wallFace([68.3, -10.1], [71.1, -11.7]);
    fbox(out, 'panel', C, 0.6, 3.3, 8.2, 8.8, -1.6, 1.1, white, { bottom: true });
    if (o.details) fbox(out, 'glass', C, 1.6, 2.7, 5.9, 8.1, 0.01, 0.05, dark[0]);
  }
  // Granite wall with a terrace behind it.
  const G = wallFace([64, -3.3], [77.5, -10.9]);
  wall(out, G, G.length, foot, 6.4, o, { slot: 'stone', color: granite, line: graniteJoint, module: 1.25 });
  const back = -5.4;
  quad4(out, 'stone', G.P(G.length, foot, 0), G.P(G.length, foot, back), G.P(G.length, 6.4, back), G.P(G.length, 6.4, 0), granite);
  quad4(out, 'stone', G.P(0, foot, -0.6), G.P(0, foot, 0), G.P(0, 6.4, 0), G.P(0, 6.4, -0.6), granite);
  quad4(out, 'stone', G.P(4.2, 5.8, -0.5), G.P(G.length, 5.8, -0.5), G.P(G.length, 5.8, back), G.P(4.2, 5.8, back), deck);
  quad4(out, 'stone', G.P(0, 6.4, 0), G.P(G.length, 6.4, 0), G.P(G.length, 6.4, -0.5), G.P(0, 6.4, -0.5), granite);
  quad4(out, 'stone', G.P(G.length, 3, -0.5), G.P(0, 3, -0.5), G.P(0, 6.4, -0.5), G.P(G.length, 6.4, -0.5), granite);
  quad4(out, 'stone', G.P(G.length, foot, back), G.P(4.2, foot, back), G.P(4.2, 5.8, back), G.P(G.length, 5.8, back), granite);
}

const wieland = [
  [-24.3, -20.4], [-27.8, -20.5], [-41.2, -20.7], [-35, -40], [-29.3, -40.1], [-29, -45.1], [-33.4, -45.2],
  [-26.1, -67.6], [-23.9, -67.6], [-23.9, -70.5], [6.4, -70.5], [6.5, -53.1], [8.3, -53.1], [8.3, -40.5],
  [3.2, -40.5], [3.2, -20.2],
];
const chambers = [[-28, 9.5], [-27.9, -15.8], [-42.2, -16.2], [-43.9, -12.4], [-47.5, -1.6], [-51.2, 9.4]];

/** Aluminum block: ribs between tall panels, glazed foot, and a row of pointed sails above. */
function shed(out, ring, y1, o, { sails = true, glazed = () => false } = {}) {
  const r = outwardRing(ring);
  const eave = !sails ? y1 : o.sails ? y1 - 4.2 : y1 - 0.7;
  const lines = [eave, eave - 3.65, eave - 7.3, eave - 10.95].filter((y) => y > square + 3.2);
  r.forEach((a, i) => {
    const F = wallFace(a, r[(i + 1) % r.length]);
    const L = F.length;
    const n = Math.max(1, Math.round(L / 1.23));
    // Only walls on the inner square have the long windows at the foot.
    const show = o.piers && glazed(F);
    if (show) {
      strip(out, 'panel', F, 0, L, foot, square, 0, aluminum);
      strip(out, 'glass', F, 0, L, square, square + 2.9, -0.35, dark[i % 3]);
      quad4(out, 'panel', F.P(0, square, 0), F.P(L, square, 0), F.P(L, square, -0.4), F.P(0, square, -0.4), deck);
      strip(out, 'panel', F, 0, L, square + 2.9, eave, 0, aluminum);
      quad4(out, 'panel', F.P(0, square + 2.9, -0.4), F.P(L, square + 2.9, -0.4), F.P(L, square + 2.9, 0), F.P(0, square + 2.9, 0), aluminum);
      if (o.ribs)
        for (let k = 0; k < n; k += 2) strip(out, 'trim', F, (L * k) / n, (L * k) / n + 0.08, square, square + 2.9, -0.28, steel);
    } else strip(out, 'panel', F, 0, L, foot, eave, 0, aluminum);
    const low = show ? square + 2.9 : -2.6;
    if (o.ribs)
      for (let k = 0; k <= n; k++) {
        const u = Math.min(L - 0.03, Math.max(0.03, (L * k) / n));
        const [p, q] = [[u - 0.03, 0.09], [u + 0.03, 0.09]];
        strip(out, 'trim', F, p[0], q[0], low, eave, 0.09, rib);
        if (!o.scoops) continue;
        quad4(out, 'trim', F.P(p[0], low, 0), F.P(p[0], low, 0.09), F.P(p[0], eave, 0.09), F.P(p[0], eave, 0), rib);
        quad4(out, 'trim', F.P(q[0], low, 0.09), F.P(q[0], low, 0), F.P(q[0], eave, 0), F.P(q[0], eave, 0.09), rib);
      }
    if (o.details) for (const y of lines) if (y < y1 - 0.1) strip(out, 'trim', F, 0, L, y - 0.03, y + 0.03, 0.05, rib);
    if (!sails || !o.sails) return;
    const m = Math.max(1, Math.round(n / o.sails));
    const w = L / m;
    for (let k = 0; k < m; k++) {
      const u = (k + 0.5) * w;
      const h = w / 2 - 0.05;
      const shape = o.ribs
        ? [[-h, eave], [h, eave], [h, y1 - 1.75], [h * 0.72, y1 - 0.85], [0, y1], [-h * 0.72, y1 - 0.85], [-h, y1 - 1.75]]
        : [[-h, eave], [h, eave], [h, y1 - 1.4], [0, y1], [-h, y1 - 1.4]];
      fan(out, 'panel', shape.map(([x, y]) => F.P(u + x, y, 0.04)), pale);
      fan(out, 'panel', shape.map(([x, y]) => F.P(u + x, y, -0.06)).reverse(), aluminum);
    }
  });
  cap(out, 'roof', ring, o.details && sails ? eave - 0.4 : eave, gravel);
}

/** Scoops on the roof: rows of white hoods, open to the north side. */
function scoops(out, x0, x1, z0, z1, y, o) {
  const rows = Math.round((z1 - z0) / o.pitch);
  const dz = (z1 - z0) / rows;
  const high = 2.1;
  for (let j = 0; j < rows; j++) {
    const z = z0 + j * dz + 0.15;
    const near = z + 0.25;
    const far = z + dz - 0.25;
    if (!o.scoops) {
      quad4(out, 'panel', [x0, y, far], [x1, y, far], [x1, y + high, near], [x0, y + high, near], pale);
      quad4(out, 'glass', [x1, y, near], [x0, y, near], [x0, y + high, near], [x1, y + high, near], dark[0]);
      continue;
    }
    const n = Math.round((x1 - x0) / 1.23);
    const w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const [a, b] = [x0 + i * w + 0.06, x0 + (i + 1) * w - 0.06];
      const m = (a + b) / 2;
      const mid = y + high * 0.62;
      const zm = near + (far - near) * 0.3;
      fan(out, 'panel', [[a, y, far], [b, y, far], [b, mid, zm], [a, mid, zm]], pale);
      fan(out, 'panel', [[a, mid, zm], [b, mid, zm], [m, y + high, near - 0.35]], pale);
      fan(out, 'glass', [[b, y, near], [a, y, near], [a, mid, zm], [b, mid, zm]], dark[1]);
      for (const [p, s] of [[a, 1], [b, -1]]) {
        const side = [[p, y, near], [p, y, far], [p, mid, zm]];
        fan(out, 'panel', s > 0 ? side : side.reverse(), aluminum);
        const under = [[p, mid, zm], [m, y + high, near - 0.35], [m, mid, zm]];
        fan(out, 'glass', s > 0 ? under.reverse() : under, dark[1]);
      }
    }
  }
}

function newBlocks(out, o) {
  const top = square + 20.5;
  const east = (F) => F.length > 5 && F.normal[0] > 0.9;
  shed(out, wieland, top, o, { glazed: (F) => F.length > 5 && F.normal[1] > 0.9 });
  shed(out, chambers, top, o, { glazed: east });
  const deckAt = top - 4.6;
  if (o.sails) {
  scoops(out, -23, 5.6, -69.6, -41.4, deckAt, o);
  scoops(out, -28.5, 2.4, -39.4, -21.2, deckAt, o);
  scoops(out, -43, -28.8, -15.2, 8.7, deckAt, o);
  }
  // Taller end of the gallery wing, office block and its low front.
  shed(out, [[-51.2, 9.4], [-28, 9.5], [-27.9, 15.7], [-53.4, 16]], square + 22.7, o, { sails: false, glazed: east });
  shed(out, [[-54.2, 18.7], [-41.1, 18.8], [-41.1, 30.5], [-41.7, 64.7], [-51.8, 64.5], [-51.6, 58.7], [-54.7, 58.6], [-54.8, 64.5], [-69.3, 64.2], [-67.4, 58.6]], 18, o, { sails: false });
  shed(out, [[-41.1, 18.8], [-28, 18.8], [-28, 25.5], [-41.1, 25.5]], 12.6, o, { sails: false, glazed: east });
  shed(out, [[-53.4, 16.1], [-28, 15.8], [-28, 18.7], [-54.2, 18.6]], 12.2, o, { sails: false });
  // Block beside the square, with a strip of louvres.
  const near = [[3.2, -40.4], [12.6, -40.4], [12.6, -34], [14.6, -33.9], [14.6, -11.4], [3.1, -11.5]];
  shed(out, near, 19.5, o, { sails: false });
  if (o.details) {
    const F = wallFace([14.6, -11.4], [14.6, -33.9]);
    strip(out, 'glass', F, 2.4, 3.65, 3.4, 19.1, 0.13, dark[2]);
    for (let y = 3.6; y < 19; y += 0.42) strip(out, 'trim', F, 2.4, 3.65, y, y + 0.2, 0.17, rib);
    const r = [[14.4, -33.7], [14.4, -11.6], [3.3, -11.7]].map(([x, z]) => [x, 19.4, z]);
    const walk = r.slice(0, -1).flatMap((p, i) => Array.from({ length: 8 }, (_, k) => p.map((v, m) => v + ((r[i + 1][m] - v) * k) / 8)));
    railing(out, [...walk, r[2]]);
  }
  // Glass bridges between the blocks.
  const bridge = (x0, x1, z0, z1, y0, y1) => {
    abox(out, 'panel', [x0, y0 - 0.4, z0], [x1, y0, z1], aluminum);
    abox(out, 'glass', [x0, y0, z0 + 0.1], [x1, y1, z1 - 0.1], panes[1]);
    abox(out, 'panel', [x0, y1, z0], [x1, y1 + 0.35, z1], aluminum);
    if (!o.details) return;
    const long = x1 - x0 > z1 - z0;
    const n = Math.round(Math.max(x1 - x0, z1 - z0) / 1.4);
    for (let i = 0; i <= n; i++)
      for (const s of [0, 1]) {
        const F = long ? (s ? wallFace([x0, z1], [x1, z1]) : wallFace([x1, z0], [x0, z0])) : s ? wallFace([x1, z1], [x1, z0]) : wallFace([x0, z0], [x0, z1]);
        const u = 0.03 + ((F.length - 0.06) * i) / n;
        strip(out, 'trim', F, u - 0.03, u + 0.03, y0, y1, 0, steel);
      }
  };
  bridge(8.2, 21.5, -44.8, -40.5, 8, 11.3);
  bridge(8.2, 21.5, -44.8, -40.5, 14.6, 17.9);
  bridge(-32.6, -28.1, -20.7, -15.7, 13.5, 16.8);
}

function build(out, o) {
  galleries(out, o);
  atrium(out, o);
  cafe(out, o);
  entrance(out, o);
  auditorium(out, o);
  newBlocks(out, o);
}

const levels = {
  skyline: { arc: 6, beams: 3, round: 2 },
  district: { arc: 14, beams: 7, round: 4, pitch: 3.6, sails: 1.6, piers: true, rims: true },
  street: { arc: 28, beams: 14, round: 6, pitch: 2.6, sails: 1, piers: true, rims: true, details: true, panes: true, joints: 3, ribs: true },
  closeup: { arc: 28, beams: 14, round: 8, pitch: 2.35, sails: 1, piers: true, rims: true, details: true, panes: true, joints: 1, ribs: true, scoops: true },
};
const lod = (o) => layered(outward((out) => build(out, o)), { over: ['trim'] });

export const buildSkyline = lod(levels.skyline);
export const buildDistrict = lod(levels.district);
export const buildStreet = lod(levels.street);
export const buildCloseup = lod(levels.closeup);
