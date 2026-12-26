/**
 * Museum on a raised platform by the bay: concrete gallery boxes and glazed floors under a canopy
 * of thin concrete beams and timber slats in nine fields, alternately high and low, on slender
 * columns, with planted columns hanging between them. Meters; +X points to the bay, +Z to the park.
 * Height 0 is the drive on the north side.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'wall', roughness: 0.85, metallic: 0 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  wood: { graph: 'wood_plain', slot: 'roof', roughness: 0.81, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.17 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.26, metallic: 0.12 },
  plant: { localRef: 'palette:#f7fcf4', slot: 'wall', roughness: 0.93, metallic: 0 },
};

const wallTones = ['cdc9be', 'c9c5b9', 'd1cdc2', 'cbc7bc'].map(rgb);
const beamColor = rgb('d2cec3');
const beamShade = rgb('bcb8ad');
const columnColor = rgb('d6d2c7');
const sleeve = rgb('34383a');
const deck = rgb('c3beb1');
const edge = rgb('c9c5ba');
const garage = rgb('3a3c3b');
const slatTop = rgb('a8967f');
const slatUnder = rgb('8a6c50');
const field = rgb('b3a894');
const panes = ['2f4a55', '35525d', '2a434e', '3b5a66'].map(rgb);
const frame = rgb('3a3f42');
const woodFrame = rgb('8f6a4c');
const roofColor = rgb('b9b5aa');
const hedge = ['4f6b34', '5b773b', '486330'].map(rgb);
const leaves = ['4d6a2f', '6a8436', '3f5a2c', '7c9040', '58722f'].map(rgb);

const foot = -1.5;
const platform = 4.8;
const boxes = { low: 7.3, high: 14.5 };
const high = { bottom: 18.4, top: 19.14 };
const low = { bottom: 16.9, top: 17.62 };
const girderTop = 19.9;

/** Fields of the canopy: x and z range, height, direction of the beams and their spacing. */
const fields = [
  [-52.1, -19.7, -32.8, 0.6, high, 'x'],
  [-20.6, 12.8, -31.4, -0.6, low, 'z'],
  [11.9, 62.6, -32.8, 0.6, high, 'x'],
  [-52, -18.6, -5.6, 19.6, low, 'z'],
  [-19.7, 11.9, 0.6, 18.4, high, 'x'],
  [10.8, 61.4, -0.6, 19.6, low, 'z'],
  [-51.8, -19.7, 18.4, 39.4, high, 'x'],
  [-20.6, 12.8, 19.6, 38.2, low, 'z'],
  [11.9, 62.7, 18.4, 39.4, high, 'x'],
];
const columnX = [-46.3, -35.9, -23.5, -10.8, 1, 12.8, 25, 34.5, 43.7, 55];
const columnZ = [-29, -19.5, -10.3, -1.7, 5.7, 14.8, 23.1, 32.7];

const museum = [[-36.6, -22.4], [-36.4, -4.5], [-20.4, -4.6], [-20, 27.8], [33.4, 27.4], [32.9, -22.9]];
const lobby = [[-34, -20], [-34, -7], [-18, -7], [-17.6, 25.4], [31, 25], [30.5, -20.5]];
const attic = [[-16, -18], [-16, 24], [29.5, 23.6], [29, -18.5]];

/** Concrete gallery boxes of the second floor: x and z range. */
const galleries = [
  [-46.7, -22, -29.4, -9.5],
  [2, 19.5, -28.4, -12],
  [24.5, 41.5, -28.8, -8.5],
  [-31, -12, 14.2, 33.4],
  [4, 20, 16, 32],
];

const strip = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const walls = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));
};
function cap(out, slot, ring, y, color, up = 1) {
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(ring), [], () => y, [0, up, 0], (p) => p, color))
    throw new Error('cap triangulation failed');
}
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

function canopy(out, o) {
  for (const [x0, x1, z0, z1, level, along] of fields) {
    const across = along === 'x' ? [z0, z1] : [x0, x1];
    const run = along === 'x' ? [x0, x1] : [z0, z1];
    const bar = (a0, a1, b0, b1, y0, y1, slot, color) =>
      along === 'x'
        ? abox(out, slot, [a0, y0, b0], [a1, y1, b1], color)
        : abox(out, slot, [b0, y0, a0], [b1, y1, a1], color);
    if (!o.beam) {
      const ring = rect(x0, x1, z0, z1);
      for (const F of walls(ring)) strip(out, 'stone', F, 0, F.length, level.bottom, level.top, 0, beamShade);
      cap(out, 'wood', ring, level.top, field);
      cap(out, 'wood', ring, level.bottom, slatUnder, -1);
      continue;
    }
    const pitch = (along === 'x' ? 1.48 : 1.72) * o.beam;
    const n = Math.round((across[1] - across[0] - 0.22) / pitch);
    const half = o.beam > 1 ? 0.2 : 0.11;
    for (let i = 0; i <= n; i++) {
      const b = across[0] + half + ((across[1] - across[0] - 2 * half) * i) / n;
      bar(run[0], run[1], b - half, b + half, level.bottom, level.top, 'stone', i % 3 ? beamColor : beamShade);
    }
    if (!o.slats) {
      const inner = rect(x0 + 0.3, x1 - 0.3, z0 + 0.3, z1 - 0.3);
      cap(out, 'wood', inner, level.top - 0.12, field);
      cap(out, 'wood', inner, level.bottom + 0.12, slatUnder, -1);
      continue;
    }
    const m = Math.round((run[1] - run[0] - 0.8) / 0.76);
    for (let i = 0; i < m; i++) {
      // Every ninth slat is left out, as light falls through in stripes.
      if (i % 9 === 6) continue;
      const a = run[0] + 0.5 + ((run[1] - run[0] - 1) * i) / (m - 1);
      const [y0, y1] = [level.bottom + 0.3, level.bottom + 0.36];
      const ring = along === 'x' ? rect(a - 0.21, a + 0.21, z0 + 0.1, z1 - 0.1) : rect(x0 + 0.1, x1 - 0.1, a - 0.21, a + 0.21);
      const [p, q, r, s] = ring;
      const at = ([x, z], y) => [x, y, z];
      quad4(out, 'wood', at(s, y1), at(r, y1), at(q, y1), at(p, y1), slatTop);
      quad4(out, 'wood', at(p, y0), at(q, y0), at(r, y0), at(s, y0), slatUnder);
    }
  }
  // Deep girders that stand above the beams.
  const girder = (x0, x1, z0, z1, y0) => abox(out, 'stone', [x0, y0, z0], [x1, girderTop, z1], columnColor);
  for (const x of columnX) {
    const middle = x > -20 && x < 12;
    const y0 = middle ? low.bottom + 0.2 : high.bottom + 0.2;
    if (!o.girders && ![-46.3, -23.5, 25, 55].includes(x)) continue;
    girder(x - 0.4, x + 0.4, middle ? -30.6 : -32.2, 0.2, y0);
    girder(x - 0.4, x + 0.4, 19, middle ? 37.4 : 38.6, y0);
  }
  for (const z of [0.7, 8.8, 18.4]) girder(-50, 60.4, z - 0.42, z + 0.42, low.bottom + 0.2);
}

const inside = (x, z, ring) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]];
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
};
const inGallery = (x, z) => galleries.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
const lowField = (x, z) =>
  (x > -20 && x < 12 && (z < -0.6 || z > 19.6)) || ((x < -20 || x > 12) && z > 0 && z < 19) || (x < -20 && z > -5.6 && z < 0);

function columns(out, o) {
  columnX.forEach((x, i) =>
    columnZ.forEach((z, j) => {
      if (!o.columns && (i % 3 !== 0 || (j !== 0 && j !== 7 && !(i === 0 && j % 2)))) return;
      const head = lowField(x, z) ? low.bottom + 0.2 : high.bottom + 0.2;
      const box = inGallery(x, z);
      const covered = inside(x, z, museum);
      if (covered && (!o.columns || inside(x, z, attic))) return;
      const h = 0.27;
      const part = (y0, y1, color, slot = 'stone') => {
        for (const F of walls(rect(x - h, x + h, z - h, z + h))) strip(out, slot, F, 0, 2 * h, y0, y1, 0, color);
      };
      if (box || covered) {
        part(boxes.high, head, columnColor);
        if (box && !covered) part(platform, boxes.low, columnColor);
        return;
      }
      const start = x > 50 && z > -21 && z < 24 ? 0 : platform;
      const dark = (i * 3 + j * 2) % 5;
      if (!o.columns || dark > 2) return part(start, head, columnColor);
      const [y0, y1] = [[platform + 0.02, 8.2], [9.4, 13], [11.6, 15.4]][dark];
      if (dark) part(start, y0, columnColor);
      part(y0, y1, sleeve, 'trim');
      part(y1, head, columnColor);
    }),
  );
}

function glazing(out, F, u0, u1, y0, y1, module, o, bar = frame, d = 0) {
  const n = o.columns ? Math.max(1, Math.round((u1 - u0) / module)) : 1;
  for (let k = 0; k < n; k++) {
    const [a, b] = [u0 + ((u1 - u0) * k) / n, u0 + ((u1 - u0) * (k + 1)) / n];
    strip(out, 'glass', F, a, b, y0, y1, d, panes[(k * 3 + Math.round(F.length)) % 4]);
    if (o.bars) strip(out, 'trim', F, a - 0.07, a + 0.07, y0, y1, d + 0.05, bar);
  }
  if (o.bars) {
    strip(out, 'trim', F, u0, u1, y0, y0 + 0.14, d + 0.06, bar);
    strip(out, 'trim', F, u0, u1, y1 - 0.14, y1, d + 0.06, bar);
  }
}
/** Concrete wall in upright lengths of slightly different tone. */
function concrete(out, F, y0, y1, o, seed) {
  const n = o.bars ? Math.max(1, Math.round(F.length / 2.7)) : 1;
  for (let k = 0; k < n; k++)
    strip(out, 'stone', F, (F.length * k) / n, (F.length * (k + 1)) / n, y0, y1, 0, wallTones[(k * 5 + seed) % 4]);
}
function railing(out, a, b, y, o) {
  if (!o.rails) return;
  const F = wallFace(a, b);
  const n = Math.max(1, Math.round(F.length / 2.8));
  fbox(out, 'trim', F, 0, F.length, y + 1.02, y + 1.09, -0.035, 0.035, sleeve, { bottom: true });
  for (let k = 0; k <= n; k++) {
    const u = Math.min(F.length - 0.05, Math.max(0.05, (F.length * k) / n));
    strip(out, 'trim', F, u - 0.03, u + 0.03, y, y + 1.02, 0.03, sleeve);
    quad4(out, 'trim', F.P(u + 0.03, y, -0.03), F.P(u - 0.03, y, -0.03), F.P(u - 0.03, y + 1.02, -0.03), F.P(u + 0.03, y + 1.02, -0.03), sleeve);
  }
}

function house(out, o) {
  for (const F of walls(lobby)) glazing(out, F, 0, F.length, platform, boxes.low, 2.6, o, woodFrame);
  cap(out, 'base', museum, boxes.low, wallTones[1], -1);
  cap(out, 'base', museum, boxes.high, roofColor);
  walls(museum).forEach((F, i) => {
    const L = F.length;
    strip(out, 'stone', F, 0, L, boxes.low, 8.5, 0, wallTones[i % 4]);
    strip(out, 'stone', F, 0, L, 13.2, boxes.high, 0, wallTones[(i + 1) % 4]);
    glazing(out, F, 0, L, 8.5, 13.2, 3.1, o, frame, o.bars ? -0.02 : 0);
  });
  galleries.forEach(([x0, x1, z0, z1], i) => {
    const ring = rect(x0, x1, z0, z1);
    walls(ring).forEach((F, k) => concrete(out, F, boxes.low - 0.03, boxes.high + 0.04, o, i + k));
    cap(out, 'base', ring, boxes.high + 0.04, roofColor);
    cap(out, 'base', ring, boxes.low - 0.03, wallTones[2], -1);
    ring.forEach((p, k) => railing(out, ring[(k + 1) % 4], p, boxes.high + 0.04, o));
  });
  for (const F of walls(attic)) {
    glazing(out, F, 0, F.length, boxes.high, 16.3, 3.4, o);
    if (!o.bars) continue;
    const n = Math.round(F.length / 6.8);
    for (let k = 0; k <= n; k++) {
      const u = Math.min(F.length - 0.25, Math.max(0.25, (F.length * k) / n));
      fbox(out, 'stone', F, u - 0.25, u + 0.25, boxes.high, 16.3, 0, 0.3, columnColor);
    }
  }
  const lid = rect(-17, 30.5, -19.4, 25);
  for (const F of walls(lid)) strip(out, 'stone', F, 0, F.length, 16.3, 16.75, 0, wallTones[0]);
  cap(out, 'base', lid, 16.75, roofColor);
  cap(out, 'base', lid, 16.3, wallTones[1], -1);
}

/** Straight flight that falls from the platform: a runs down, b across. */
function flight(out, at, a0, a1, b0, b1, steps) {
  const y = (i) => platform * (1 - i / steps);
  for (let i = 0; i < steps; i++) {
    const [p, q] = [a0 + ((a1 - a0) * i) / steps, a0 + ((a1 - a0) * (i + 1)) / steps];
    const [t, u] = [y(i + 1), y(i)];
    const tone = i % 2 ? deck : edge;
    quad4(out, 'base', at(p, t, b0), at(p, t, b1), at(p, u, b1), at(p, u, b0), tone);
    if (i < steps - 1 || t > 0) quad4(out, 'base', at(p, t, b1), at(p, t, b0), at(q, t, b0), at(q, t, b1), deck);
  }
}

function base(out, o) {
  // Platform with the wide stair to the bay cut into its east side.
  const [x0, x1, z0, z1, s0, s1, sx] = [-52.1, 62.6, -32.8, 39.4, -21, 24, 50];
  const top = [[x0, z0], [x1, z0], [x1, s0], [sx, s0], [sx, s1], [x1, s1], [x1, z1], [x0, z1]];
  cap(out, 'base', top, platform, deck);
  const slab = 4.2;
  const north = wallFace([x1, z0], [x0, z0]);
  strip(out, 'base', north, 0, north.length, slab, platform, 0, edge);
  // The garage lies open and dark under the north edge.
  const recess = wallFace([x1 - 0.12, z0 + 4], [x0 + 0.12, z0 + 4]);
  strip(out, 'base', recess, 0, recess.length, foot, slab, 0, garage);
  cap(out, 'base', rect(x0, x1, z0, z0 + 4), slab, beamShade, -1);
  if (o.columns)
    for (let x = x0 + 2.4; x < x1; x += 8.4)
      for (const F of walls(rect(x - 0.35, x + 0.35, z0 + 0.9, z0 + 1.6))) strip(out, 'base', F, 0, 0.7, foot, slab, 0, beamShade);
  if (o.rails)
    for (let u = 0.8; u < north.length; u += 1.72) strip(out, 'base', north, u, u + 0.2, slab, platform - 0.16, 0.04, beamShade);
  const solid = (a, b, color = edge) => {
    const F = wallFace(a, b);
    strip(out, 'base', F, 0, F.length, foot, platform, 0, color);
    return F;
  };
  solid([x0, z0], [x0, z0 + 17.4]);
  solid([x1, z1], [x1, s1]);
  solid([x1, s1], [sx, s1]);
  solid([sx, s0], [x1, s0]);
  solid([x1, s0], [x1, z0]);
  const [a0, a1] = [-25, -10];
  const south = wallFace([x0, z1], [x1, z1]);
  for (const [u0, u1] of [[0, a0 - x0], [a1 - x0, south.length]]) strip(out, 'base', south, u0, u1, foot, platform, 0, edge);
  flight(out, (a, y, b) => [a, y, b], sx, x1 + 1.4, s1, s0, o.steps);
  flight(out, (a, y, b) => [b, y, a], z1, z1 + 8, a0, a1, Math.max(4, Math.round(o.steps / 1.6)));
  for (const [x, turn] of [[a0, 1], [a1, 0]]) {
    const F = turn ? wallFace([x, z1], [x, z1 + 8]) : wallFace([x, z1 + 8], [x, z1]);
    const side = turn ? [F.P(0, foot), F.P(8, foot), F.P(8, 0.1), F.P(0, platform)] : [F.P(0, foot), F.P(8, foot), F.P(8, platform), F.P(0, 0.1)];
    quad4(out, 'base', ...side, edge);
  }

  // Entrance court over the garage, as far as the line toward the science museum.
  const court = [[-107.7, -15.3], [x0, -15.6], [x0, z1], [-52.4, 42.1], [-62.5, 43.3], [-71.5, 44.2], [-87.8, 45], [-107.7, 42.7]];
  cap(out, 'base', court, platform - 0.05, deck);
  for (const F of walls(court)) {
    if (F.normal[0] > 0.9) continue;
    const isNorth = F.normal[1] < -0.9;
    if (!isNorth) {
      strip(out, 'base', F, 0, F.length, foot, platform - 0.05, 0, edge);
      continue;
    }
    // Runs from east to west: u is the distance from the platform.
    const doors = o.columns ? [[9, 21.4], [22.2, 30], [33, 41]] : [[9, 30]];
    let u = 0;
    for (const [d0, d1] of doors) {
      strip(out, 'base', F, u, d0, foot, platform - 0.05, 0, edge);
      strip(out, 'base', F, d0, d1, 2.1, platform - 0.05, 0, edge);
      strip(out, 'base', F, d0, d1, foot, 2.1, o.columns ? -1.2 : 0, garage);
      if (o.columns) {
        quad4(out, 'base', F.P(d0, foot, 0), F.P(d0, foot, -1.2), F.P(d0, 2.1, -1.2), F.P(d0, 2.1, 0), beamShade);
        quad4(out, 'base', F.P(d1, foot, -1.2), F.P(d1, foot, 0), F.P(d1, 2.1, 0), F.P(d1, 2.1, -1.2), beamShade);
        quad4(out, 'base', F.P(d0, 2.1, -1.2), F.P(d1, 2.1, -1.2), F.P(d1, 2.1, 0), F.P(d0, 2.1, 0), beamShade);
      }
      u = d1;
    }
    strip(out, 'base', F, u, F.length, foot, platform - 0.05, 0, edge);
  }
  const green = (gx0, gx1, gz0, gz1, h, i) => {
    const ring = rect(gx0, gx1, gz0, gz1);
    const y = platform - 0.05;
    for (const F of walls(ring)) strip(out, 'plant', F, 0, F.length, y, y + h, 0, hedge[i % 3]);
    cap(out, 'plant', ring, y + h, hedge[(i + 1) % 3]);
  };
  green(-107.4, -53, -15.1, -13.3, 1.9, 0);
  // Shrubs grow against the platform on the park side and beside the stair to the bay.
  const bank = (a, b, corner) => {
    const F = wallFace(a, b);
    const n = o.columns ? Math.max(1, Math.round(F.length / 6.5)) : 1;
    for (let k = 0; k < n; k++) {
      const [u, v] = [(F.length * k) / n, (F.length * (k + 1)) / n];
      // Two banks meet in a mitre at the east corner.
      const [e, g] = [corner === 'start' && !k ? 1 : 0, corner === 'end' && k === n - 1 ? 1 : 0];
      const [low0, low1, top0, top1] = [u - 2.4 * e, v + 2.4 * g, u - 0.5 * e, v + 0.5 * g];
      quad4(out, 'plant', F.P(low0, foot, 2.4), F.P(low1, foot, 2.4), F.P(top1, 4.5, 0.5), F.P(top0, 4.5, 0.5), hedge[k % 3]);
      quad4(out, 'plant', F.P(top0, 4.5, 0.5), F.P(top1, 4.5, 0.5), F.P(v, 4.5, 0), F.P(u, 4.5, 0), hedge[k % 3]);
    }
    for (const [u, t] of [[0, 0], [F.length, 1]]) {
      if (corner === (t ? 'end' : 'start')) continue;
      const q = [F.P(u, foot, 0), F.P(u, foot, 2.4), F.P(u, 4.5, 0.5), F.P(u, 4.5, 0)];
      quad4(out, 'plant', ...(t ? q.reverse() : q), hedge[0]);
    }
  };
  bank([x0, z1], [a0 - 0.6, z1]);
  bank([a1 + 0.6, z1], [x1, z1], 'end');
  bank([x1, z1], [x1, s1 + 0.6], 'start');
  bank([x1, s0 - 0.6], [x1, z0]);
  if (!o.columns) return;
  [[-104, -88, -9, -3.5], [-84, -66, -9.5, -4.5], [-103, -86, 16, 21], [-82, -62, 15.5, 20.5], [-104, -90, 26, 36], [-84, -60, 27, 37]].forEach(
    (g, i) => green(g[0], g[1], g[2], g[3], 0.7 + 0.15 * (i % 3), i),
  );
  green(-50.6, -27, 37, 39, 0.9, 1);
  green(-8, 22, 37, 39, 0.9, 2);
  green(26, 60, 37, 39, 0.9, 0);
  green(52, 61.8, 25.6, 36.4, 0.8, 2);
  railing(out, [x1, z0 + 0.2], [x0, z0 + 0.2], platform, o);
  railing(out, [x0 + 0.2, z0], [x0 + 0.2, -15.6], platform, o);
  railing(out, [x1 - 0.2, z1], [x1 - 0.2, s1], platform, o);
  railing(out, [x1 - 0.2, s0], [x1 - 0.2, z0], platform, o);
  railing(out, [sx, s1 + 0.2], [x1, s1 + 0.2], platform, o);
  railing(out, [x1, s0 - 0.2], [sx, s0 - 0.2], platform, o);
}

/** Hanging gardens in loose groups between the columns: x, z, lower end, thickness. */
const gardens = [];
{
  const group = (cx, cz, count, seed) => {
    for (let k = 0; k < count; k++) {
      const t = seed * 1.7 + k * 2.4;
      gardens.push([cx + 1.5 * Math.cos(t) * (0.6 + 0.3 * (k % 3)), cz + 1.3 * Math.sin(t) * (0.6 + 0.25 * (k % 2)), 7.4 + ((seed * 5 + k * 7) % 11) * 0.42, 0.46 + ((seed + k * 3) % 5) * 0.05]);
    }
  };
  [
    [-41, 9.6, 4], [-41.4, 19.2, 4], [-34.5, 27.5, 4], [-29.6, 9.8, 2], [-41, 28.6, 4], [-25, -6.8, 3],
    [-5, 31, 4], [-15.4, 36, 2], [7, 35, 3], [25, 31, 4], [35.5, 30.6, 4], [46, 28, 2],
    [38.4, 20, 4], [38.2, 10.4, 4], [38.6, 1.6, 4], [39, -5.6, 3], [46, -13, 3], [-9, -26.8, 4], [-16.4, -26, 3], [21.8, -26, 2],
  ].forEach(([x, z, n], i) => group(x, z, n, i));
}
function planting(out, o) {
  gardens.forEach(([x, z, y0, r], i) => {
    if (i % o.garden) return;
    const n = o.slats ? 5 : 4;
    const top = (lowField(x, z) ? low.bottom : high.bottom) + 0.1;
    const wide = o.garden > 1 ? 1.7 : 1;
    const s = top - y0;
    const stops = !o.slats
      ? [[y0, 0.8], [y0 + s * 0.6, 1.4], [top, 0.9]]
      : [[y0, 0.55], [y0 + s * 0.14, 1], [y0 + s * 0.4, 0.8], [y0 + s * (0.55 + (i % 3) * 0.07), 1.45], [y0 + s * 0.86, 0.95], [top, 0.9]];
    const ring = stops.map(([y, k]) =>
      Array.from({ length: n }, (_, j) => {
        const t = (Math.PI * 2 * j) / n + i;
        return [x + r * wide * k * Math.cos(t), y, z + r * wide * k * Math.sin(t)];
      }),
    );
    for (let a = 0; a + 1 < ring.length; a++)
      for (let j = 0; j < n; j++) {
        const l = (j + 1) % n;
        quad4(out, 'plant', ring[a][l], ring[a][j], ring[a + 1][j], ring[a + 1][l], leaves[(i + a * 2 + (j >> 1)) % 5]);
      }
    for (let j = 1; j + 1 < n; j++) tri(out, 'plant', ring[0][0], ring[0][j], ring[0][j + 1], sleeve);
  });
}

function build(out, o) {
  canopy(out, o);
  columns(out, o);
  house(out, o);
  base(out, o);
  planting(out, o);
}

const levels = {
  skyline: { beam: 0, garden: 6, steps: 4 },
  district: { beam: 3, garden: 2, steps: 8, columns: true, girders: true },
  master: { beam: 1, garden: 1, steps: 24, columns: true, girders: true, slats: true, bars: true, rails: true },
};
const lod = (o) => layered(outward((out) => build(out, o)), { over: ['trim', 'glass'] });

export const buildSkyline = lod(levels.skyline);
export const buildDistrict = lod(levels.district);
export const buildMaster = lod(levels.master);
