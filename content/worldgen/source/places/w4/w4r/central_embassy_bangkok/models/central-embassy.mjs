/**
 * Central Embassy and Park Hyatt Bangkok. A silver shell climbs from the roof of the shopping podium,
 * turns into the west end of the hotel, runs over its top and falls to a lower block in front.
 * +X runs east along Phloen Chit Road to Witthayu Road, +Z is the road side.
 * Measured on two open photographs, see reference-rights/open-review.md.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri as plainTri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  silver: { slot: 'wall', graph: 'metal_painted', roughness: 0.6, metallic: 0.14 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.18 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.18 },
  lawn: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.97, metallic: 0 },
};

const silver = ['c4c8c9', 'bec3c5', 'cacdcd', 'b9bfc1'].map(rgb);
const band = ['c9cccb', 'c4c8c8'].map(rgb);
const glazing = ['3f5a66', '46636f', '3a525e', '4d6b76'].map(rgb);
const shop = ['2b3638', '323f41', '28312f'].map(rgb);
const ribbonGlass = ['5d8890', '6a959b', '557e88'].map(rgb);
const grey = rgb('8d979b');
const white = rgb('e4e4df');
const bronze = [rgb('a88f5e'), rgb('97804f')];
const rail = rgb('899b9f');
const cement = rgb('a6a298');
const deck = rgb('a9a497');
const planting = [rgb('5f7550'), rgb('6f8458'), rgb('55694a')];
const grass = rgb('6f9a3f');

const TERRACE = 25.4;
const PARAPET = 26.5;
const DECK = 40.5;
const STOREY = 4.25;
/** The long rear face of the hotel, toward the road. */
const FACE = -7;
const north = (x) => -22.25 - (x + 98.9) * 0.01427;

/** A triangle, unless a storey or tile was cut off so close to its edge that nothing is left of it. */
function tri(out, slot, a, b, c, color) {
  const [u, v] = [b, c].map((p) => p.map((value, i) => value - a[i]));
  const area = Math.sqrt((u[1] * v[2] - u[2] * v[1]) ** 2 + (u[2] * v[0] - u[0] * v[2]) ** 2 + (u[0] * v[1] - u[1] * v[0]) ** 2);
  if (area > 0.002) plainTri(out, slot, a, b, c, color);
}
function quad4(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((value, i) => lerp(value, b[i], t));
const levels = [
  { smooth: 1, tile: 0, storeys: 4, step: 60 },
  { smooth: 1, tile: 0, storeys: 1, step: 14 },
  { smooth: 3, tile: 3.4, storeys: 1, step: 7 },
  { smooth: 4, tile: 2.1, storeys: 1, step: 3.5 },
];

// West to east and upward: [north edge, fold, free front edge].
const shell = [
  [[-95.5, 29.5, -21], [-91, 30.4, 9], [-88.4, 27.6, 24]],
  [[-80, 33.5, north(-80)], [-76, 34, 16], [-72, 28.4, 27]],
  [[-48, 40, north(-48)], [-46, 39.5, 11.5], [-45, 29.6, 20.5]],
  [[-25, 48.5, north(-25)], [-24, 46, 4.5], [-22, 32.4, 12.5]],
  [[-8, 60, north(-8)], [-8.2, 56, -2], [-6, 38.5, 3.6]],
  [[2, 74, north(2)], [1.8, 70, -6.4], [5, 50.5, -2.6]],
  [[9, 92, north(9)], [8.6, 88, -9], [11.4, 68, -5.4]],
  [[11.8, 115, north(11.8)], [12, 111, -9.8], [15, 90, -6.5]],
  [[12.6, 141, north(12.6)], [13.4, 137, -10], [16.8, 116, -6.6]],
  [[12.8, 156, north(12.8)], [14, 152.5, -10], [17.8, 139, -6.6]],
  [[13, 166, north(13)], [14.4, 163, -10], [18.5, 157.5, -6.6]],
];

/** Heights of the front block's roof edge and of the ridge behind it, by position along the road. */
const front = [[43, 104.5], [44, 106.8], [46.5, 108.6], [50, 110.4], [56, 113], [62, 115.4], [71, 120], [80, 125]];
const ridge = [[24, 179], [62, 174], [71, 163.5], [80, 150]];
const along = (table, x) => {
  const i = Math.max(1, table.findIndex(([at]) => at >= x));
  const [a, b] = [table[i - 1], table[i]];
  return lerp(a[1], b[1], Math.max(0, (x - a[0]) / (b[0] - a[0])));
};
const frontZ = (x) => (x <= 66 ? 4 : 4 - ((x - 66) / 14) * 2.4);
// The shell from the front block's edge back and up to the ridge, then down to the rear wall.
const sweep = [[4, 0], [2, 0.1], [-0.8, 0.26], [-3.4, 0.46], [-5.4, 0.66], [-7.2, 0.81], [-10, 0.94], [-13, 1], [-20, 1], [-24.5, 0.93]];
const sweepPoint = (x, i) => {
  const low = x < 56 ? 113 : along(front, x);
  const [z, w] = sweep[i];
  return [x, lerp(low, along(ridge, x), w), i === 0 ? frontZ(x) : i === sweep.length - 1 ? north(x) : z];
};

/** The mapped outline of the upper storeys, from the south-west corner along the road to the north-east. */
const upperFront = [[-88.9, 25.7], [-78.2, 34.6], [33, 34.5], [36.5, 33.8], [38.9, 31.8], [40.2, 28.9], [42, 26.1], [45, 24.4], [67.5, 23.6], [79.6, 26.9], [80.3, 24], [89.6, 1.5]];
const upperRear = [[89.6, 1.5], [90.4, -25], [-98.8, -22.3], [-97.2, -7], [-87.7, 12.5], [-88.9, 25.7]];
const arm = [[8, 34], [32.4, 34], [35.8, 33.2], [38, 31.2], [39.2, 28.4], [39.5, 24.4], [39.5, 13.5]];

function polygon(out, slot, ring, y, color) {
  const at = (i) => [ring[i][0], y, ring[i][1]];
  const index = earcut(ring.flat());
  for (let i = 0; i < index.length; i += 3) tri(out, slot, at(index[i]), at(index[i + 1]), at(index[i + 2]), color);
}

/** An upright strip along a plan line; `color` is one colour or a palette walked panel by panel. */
function wall(out, slot, line, y0, y1, color, step = Infinity) {
  let n = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const parts = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < parts; k++) {
      const [p, q] = [mix(a, b, k / parts), mix(a, b, (k + 1) / parts)];
      const c = Array.isArray(color[0]) ? color[(n * 7 + (n >> 2)) % color.length] : color;
      quad4(out, slot, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], c);
      n++;
    }
  }
}

/** The plan line moved sideways; positive goes to the right of its direction. */
function shifted(line, by) {
  return line.map((point, i) => {
    const normals = [line[i - 1] && [line[i - 1], point], line[i + 1] && [point, line[i + 1]]].filter(Boolean).map(([a, b]) => {
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
    });
    const sum = normals.reduce((a, n) => [a[0] + n[0], a[1] + n[1]], [0, 0]);
    const scale = by / Math.max(0.5, (sum[0] * normals[0][0] + sum[1] * normals[0][1]));
    return [point[0] + sum[0] * scale, point[1] + sum[1] * scale];
  });
}

/** A strip between two plan lines at one height: sills, soffits and ledges. */
function shelf(out, slot, a, b, y, color) {
  for (let i = 0; i + 1 < a.length; i++) {
    quad4(out, slot, [a[i][0], y, a[i][1]], [a[i + 1][0], y, a[i + 1][1]], [b[i + 1][0], y, b[i + 1][1]], [b[i][0], y, b[i][1]], color);
  }
}

/** One curved patch of the shell. Seen near, it is laid in rows of small tiles of two or three greys. */
function skin(out, [a, b, c, d], tile, seed = 0) {
  const size = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const columns = tile ? Math.max(1, Math.round(Math.max(size(a, b), size(d, c)) / (tile * 1.7))) : 1;
  const rows = tile ? Math.max(1, Math.round(Math.max(size(a, d), size(b, c)) / tile)) : 1;
  const at = (u, v) => mix(mix(a, b, u), mix(d, c, u), v);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const color = silver[(i * 3 + j * 5 + ((i * j + seed) % 3)) % silver.length];
      const [p, q, r, s] = [at(i / columns, j / rows), at((i + 1) / columns, j / rows), at((i + 1) / columns, (j + 1) / rows), at(i / columns, (j + 1) / rows)];
      tri(out, 'silver', p, q, r, color);
      tri(out, 'silver', p, r, s, color);
    }
  }
}

function smoothed(points, steps) {
  if (steps === 1) return points;
  const out = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [p0, p1, p2, p3] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      out.push(p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t)));
    }
  }
  return [...out, points.at(-1)];
}

function podium(out, d, o) {
  const step = o.step;
  const ground = shifted(upperFront, -0.7);
  wall(out, 'paving', [...upperFront, ...upperRear.slice(1)], -5.25, 0, cement);
  polygon(out, 'paving', [...upperFront, ...upperRear.slice(1, -1)], 0, cement);
  // Street front: dark shop windows, a white ribbed drum at the corner, the recessed entrance, bronze fins.
  wall(out, 'glazing', [ground[0], ground[1], [8, 33.9]], 0, 7.2, d ? shop : shop[0], step);
  wall(out, 'glazing', upperRear, 0, 6.8, d ? shop : shop[0], step * 1.6);
  if (d) {
    for (let k = 0; k < 3; k++) wall(out, 'silver', shifted(arm, k * 0.12), k * 2.4 + 0.08, (k + 1) * 2.4 - 0.08, white);
    wall(out, 'glazing', arm.map(([x, z]) => [x - 0.15, z - 0.15]), 0, 7.2, shop[2]);
  } else wall(out, 'silver', arm, 0, 7.2, white);
  wall(out, 'glazing', [[39.5, 13.5], [53.5, 13.5]], 0, 11, d ? ribbonGlass : ribbonGlass[1], Math.min(step, 3.5));
  const wing = [[53.5, 13.5], [53.5, 23.9], [67.5, 23.4], [79.2, 26.5]];
  wall(out, 'glazing', [wing[0], wing[1]], 0, 11, shop[1]);
  wall(out, 'glazing', wing.slice(1), 0, 4, d ? shop : shop[0], step);
  wall(out, 'trim', wing.slice(1), 4, 10.6, bronze[0]);
  if (d > 1) {
    for (let x = 53.9; x < 78.8; x += d > 2 ? 0.55 : 1.4) {
      const z = x < 67.5 ? lerp(23.9, 23.4, (x - 53.5) / 14) : lerp(23.4, 26.5, (x - 67.5) / 11.7);
      beam(out, 'trim', [x, 4.1, z + 0.14], [x, 10.5, z + 0.14], 0.16, 0.24, bronze[d > 2 ? Math.round(x / 0.55) % 2 : 1]);
    }
  }
  wall(out, 'silver', wing.slice(1), 10.6, 11, grey);
  wall(out, 'glazing', [[79.2, 26.5], [79.9, 23.6], [89.4, 1.5]], 0, 11, d ? shop : shop[0], step);
  // The storeys above stand out over the ground floor and bridge the entrance.
  polygon(out, 'silver', [[8, 34], ...arm.slice(1), [53.5, 13.5], [53.5, 23.9], [45, 24.4], [42, 26.1], [40.2, 28.9], [38.9, 31.8], [36.5, 33.8], [33, 34.5], [8, 34.55]], 7.2, grey);
  shelf(out, 'silver', ground.slice(0, 2).concat([[8, 33.9]]), upperFront.slice(0, 2).concat([[8, 34.55]]), 7.2, grey);
  wall(out, 'silver', upperFront.slice(0, 8), 7.2, 11, grey);
  wall(out, 'silver', upperFront.slice(7), 11, 12.4, grey);
  shelf(out, 'silver', wing.slice(1).concat([[79.9, 23.6], [89.4, 1.5]]), [[53.5, 24.1], ...upperFront.slice(8)], 11, grey);
  quad4(out, 'silver', [45, 7.2, 24.4], [53.5, 7.2, 24.1], [53.5, 11, 24.1], [45, 11, 24.4], grey);
  // Silver walls; two ribbon windows run round the corner over the forecourt.
  const start = [18, 34.52];
  const corner = [start, ...upperFront.slice(2, 8), [56, 24.03]];
  wallSkin(out, [upperFront[0], upperFront[1], start], 11, PARAPET, o, 1);
  wallSkin(out, [[56, 24.03], ...upperFront.slice(8)], 12.4, PARAPET, o, 2);
  wall(out, 'silver', [corner.at(-1), corner.at(-2)], 11, 12.4, grey);
  const rows = [[11, 13.1, 0], [13.1, 15.9, 1], [15.9, 17.3, 2], [17.3, 20, 1], [20, PARAPET, 0]];
  const inner = shifted(corner, -0.45);
  for (const [y0, y1, kind] of rows) {
    if (kind === 1) {
      wall(out, 'glazing', inner, y0, y1, d ? ribbonGlass : ribbonGlass[0], Math.min(step, 4));
      shelf(out, 'silver', inner, corner, y0, band[0]);
      shelf(out, 'silver', inner, corner, y1, band[1]);
      for (const i of [0, corner.length - 1]) quad4(out, 'silver', [corner[i][0], y0, corner[i][1]], [inner[i][0], y0, inner[i][1]], [inner[i][0], y1, inner[i][1]], [corner[i][0], y1, corner[i][1]], band[0]);
    } else if (kind === 2) wall(out, 'silver', corner, y0, y1, band[1]);
    else wallSkin(out, corner, y0, y1, o, y0 | 0);
  }
  wallSkin(out, upperRear, 6.8, PARAPET, o, 3);
  polygon(out, 'roof', [...upperFront, ...upperRear.slice(1, -1)], TERRACE, deck);
  if (d) {
    const rim = shifted([...upperFront, ...upperRear.slice(1, 3)], -0.5);
    shelf(out, 'silver', rim, [...upperFront, ...upperRear.slice(1, 3)], PARAPET, band[0]);
    wall(out, 'silver', rim, TERRACE, PARAPET, band[1]);
  }
}

function wallSkin(out, line, y0, y1, o, seed) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    skin(out, [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], o.tile * 0.7, seed + i);
  }
}

function forecourt(out, d) {
  abox(out, 'paving', [-78, 0, 34.4], [34, 0.24, 37.5], cement);
  abox(out, 'paving', [40, 0, 14], [53.4, 0.24, 25], cement);
  abox(out, 'paving', [39.5, 0, 24.4], [82, 0.24, 37.5], cement);
  if (!d) return;
  for (let k = 0; k < (d > 1 ? 4 : 2); k++) abox(out, 'lawn', [56 + k * 3.2, 0.24, 30.4 + k * 0.7], [80 - k * 0.9, 0.55 + k * 0.32, 37.3], grass, { bottom: false });
  // The landings of the two mapped bridges to the Skytrain and to Central Chidlom.
  abox(out, 'paving', [65.7, 7.5, 20], [71, 7.92, 25.6], cement);
  abox(out, 'glazing', [65.9, 7.92, 20], [70.8, 10.5, 25.3], ribbonGlass[0]);
  abox(out, 'silver', [65.7, 10.5, 20], [71, 10.8, 25.6], band[0]);
  abox(out, 'paving', [-96.6, 7.5, -8.46], [-86, 7.92, -4.55], cement);
  abox(out, 'glazing', [-96.6, 7.92, -8.46], [-86, 10.55, -4.55], ribbonGlass[0]);
  abox(out, 'silver', [-96.6, 10.55, -8.46], [-86, 10.92, -4.55], band[0]);
}

function terrace(out, d) {
  if (!d) return;
  const beds = [[-62, 24.5, 20, 6], [-34, 21, 22, 7], [-6, 15, 18, 5], [17, 15, 20, 5], [44, 13, 16, 4], [64, 11.5, 15, 4]];
  for (const [i, [x, z, w, depth]] of beds.entries()) abox(out, 'lawn', [x, TERRACE, z + 4], [x + w, TERRACE + 0.7, z + 4 + depth], planting[i % 3], { bottom: false });
  abox(out, 'roof', [2, TERRACE, 25.5], [14, TERRACE + 3.4, 31.5], deck, { bottom: false });
  abox(out, 'roof', [22, TERRACE, 23.5], [40, TERRACE + 3.4, 27], deck, { bottom: false });
  if (d < 2) return;
  for (let i = 0; i < 20; i++) {
    const [x, z, w, depth] = beds[i % beds.length];
    const [px, pz, r] = [x + ((i * 0.37 + 0.15) % 1) * w, z + 4 + ((i * 0.61 + 0.2) % 1) * depth, 1.1 + (i % 3) * 0.35];
    const [y0, y1] = [TERRACE + 0.7, TERRACE + 2.4 + (i % 4) * 0.7];
    for (let k = 0; k < 6; k++) {
      const [a, b] = [(-k * Math.PI) / 3, (-(k + 1) * Math.PI) / 3];
      const [p, q] = [[px + Math.cos(a) * r, y0 + 0.7, pz + Math.sin(a) * r], [px + Math.cos(b) * r, y0 + 0.7, pz + Math.sin(b) * r]];
      tri(out, 'lawn', p, q, [px, y1, pz], planting[(i + k) % 3]);
      tri(out, 'lawn', q, p, [px, y0, pz], planting[2]);
    }
  }
}

/** The shell from the podium roof to the top of the west end, with the reveal behind its free edge. */
function loop(out, d, o) {
  const curves = [0, 1, 2].map((k) => smoothed(shell.map((s) => s[k]), o.smooth));
  const count = curves[0].length;
  for (let i = 0; i + 1 < count; i++) {
    const [b0, m0, f0] = curves.map((c) => c[i]);
    const [b1, m1, f1] = curves.map((c) => c[i + 1]);
    skin(out, [b0, b1, m1, m0], o.tile, i);
    skin(out, [m0, m1, f1, f0], o.tile, i + 1);
    const inside = ([x, y, z]) => [x, y, y > DECK + 6 ? FACE - 0.2 : z - 1.4];
    quad4(out, 'silver', f0, f1, inside(f1), inside(f0), band[1]);
    if (f0[0] < 4) {
      const [p, q] = [inside(f0), inside(f1)];
      quad4(out, 'glazing', [p[0], TERRACE, p[2]], [q[0], TERRACE, q[2]], q, p, shop[i % 3]);
    }
    // The rear wall under the climbing shell stands on the podium's north side.
    skin(out, [[b0[0], PARAPET, b0[2]], [b1[0], PARAPET, b1[2]], b1, b0], o.tile, i);
  }
  const [b, m, f] = curves.map((c) => c[0]);
  quad4(out, 'silver', [b[0], TERRACE, b[2]], b, m, [m[0], TERRACE, m[2]], silver[0]);
  quad4(out, 'silver', [m[0], TERRACE, m[2]], m, f, [f[0], TERRACE, f[2]], silver[1]);
  if (d) {
    // A sunken window high in the blank west end.
    const x = 12.45;
    abox(out, 'silver', [x, 142.6, -21.6], [15, 151, -12], band[0]);
    abox(out, 'glazing', [x - 0.12, 143.5, -20.9], [15, 150.1, -16.4], glazing[2]);
    abox(out, 'trim', [x - 0.08, 143.5, -16], [15, 150.1, -12.7], rail);
  }
}

/** Glass storeys between pale slabs. The slabs step up at the kink, as on the rear face. */
function bandedFace(out, d, o, { x0, x1, z, y0, y1, slab, kink, rise = 0, out: proud = 0.42, dir = 1 }) {
  const height = STOREY * o.storeys;
  const zAt = typeof z === 'function' ? z : () => z;
  const cuts = kink ? [x0, () => kink - 1.6, () => kink + 1.6, x1] : [x0, x1];
  const glassStep = d > 2 ? 3.6 : d > 1 ? 7 : 90;
  for (let n = 0, y = y0; y < y1 - 0.6; n++, y += height) {
    const top = Math.min(y1, y + height);
    const [l, r] = [x0(y), x1(y)];
    const panes = Math.max(1, Math.round((r - l) / glassStep));
    for (let k = 0; k < panes; k++) {
      const [a, b] = [lerp(l, r, k / panes), lerp(l, r, (k + 1) / panes)];
      const [at, bt] = [lerp(x0(top), x1(top), k / panes), lerp(x0(top), x1(top), (k + 1) / panes)];
      quad4(out, 'glazing', [a, y, zAt(a)], [b, y, zAt(b)], [bt, top, zAt(bt)], [at, top, zAt(at)], glazing[(k * 5 + n * 3) % 4]);
    }
    const line = cuts.map((cut) => cut(y));
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]];
      if (b <= a) continue;
      const lift = (k) => (kink && k >= 2 ? rise : 0);
      const [ya, yb] = [y + lift(i) * o.storeys, y + lift(i + 1) * o.storeys];
      const [ta, tb] = [Math.min(y1, ya + slab * o.storeys), Math.min(y1, yb + slab * o.storeys)];
      const p = (x, h, off) => [x, h, zAt(x) + off * dir];
      quad4(out, 'silver', p(a, ya, proud), p(b, yb, proud), p(b, tb, proud), p(a, ta, proud), band[n % 2]);
      if (d > 0) {
        quad4(out, 'silver', p(a, ta, proud), p(b, tb, proud), p(b, tb, 0), p(a, ta, 0), band[0]);
        quad4(out, 'silver', p(a, ya, 0), p(b, yb, 0), p(b, yb, proud), p(a, ya, proud), band[1]);
      }
    }
  }
}

/** Where the shell's free edge stands at a height. */
const freeEdge = (y) => {
  const edge = shell.map((s) => s[2]);
  const i = Math.max(1, edge.findIndex((p) => p[1] >= y));
  return y >= 157.5 ? 18.5 : lerp(edge[i - 1][0], edge[i][0], (y - edge[i - 1][1]) / (edge[i][1] - edge[i - 1][1]));
};

function hotel(out, d, o) {
  // The low storeys the hotel stands on: a dark slot above the terrace, then a silver parapet.
  const base = [[0, 2.2], [36, 4.6], [41.5, 8.4], [79, 7], [84.4, -6], [85.2, north(85.2)]];
  wall(out, 'glazing', shifted(base, -0.9), TERRACE, 31, d ? shop : shop[0], o.step);
  shelf(out, 'silver', shifted(base, -0.9), base, 31, grey);
  wallSkin(out, base, 31, DECK + 1, o, 5);
  wallSkin(out, [[85.2, north(85.2)], [22, north(22)]], PARAPET, DECK, o, 6);
  wall(out, 'silver', [[0, north(0)], base[0]], TERRACE, DECK, grey);
  polygon(out, 'roof', [...base, [0, north(0)]], DECK, deck);
  wall(out, 'silver', shifted(base, -0.4), DECK, DECK + 1, band[1]);
  shelf(out, 'silver', shifted(base, -0.4), base, DECK + 1, band[0]);

  // Rear face: lobby glass, then slabs that step up once along their length.
  const lobby = DECK + 6.2;
  wall(out, 'glazing', [[5, FACE], [56, FACE]], DECK, lobby, shop[1]);
  const top = 157.5;
  bandedFace(out, d, o, { x0: (y) => Math.max(5, freeEdge(y) - 0.4), x1: () => 55.2, z: FACE, y0: lobby, y1: top, slab: 1.9, kink: 33, rise: 0.9 });
  // The rounded pale pier in the inner corner, and the short face that comes forward from it.
  if (d) for (let k = 0; k < 3; k++) {
    const [a, b] = [(k * Math.PI) / 6, ((k + 1) * Math.PI) / 6];
    const p = (t) => [56 - 1.5 * (1 - Math.sin(t)), FACE + 1.5 * (1 - Math.cos(t)) + 0.44];
    wall(out, 'silver', [p(a), p(b)], 104, top, band[0]);
  }
  returnFace(out, d, o);

  // The lower block in front.
  const west = 43;
  const roofEdge = front.map(([x, y]) => [x, y, frontZ(x)]);
  const sill = DECK + 6.4;
  const dark = [[45, FACE], [45, 2.4], [66, 2.4], [79, 0.3]];
  wall(out, 'glazing', dark, DECK, sill, d ? shop : shop[0], o.step);
  if (d) abox(out, 'trim', [43.4, DECK, 1.2], [45.4, sill, 3.7], white);
  polygon(out, 'silver', [[west, FACE], [west, 4], [66, 4], [80, 1.6], [79, 0.3], [79, FACE]], sill, grey);
  const line = [[west, 4], [66, 4], [80, 1.6]];
  wall(out, 'silver', line, sill, sill + 4.6, band[1]);
  const zFace = (x) => frontZ(x) - 0.5;
  for (let y = sill + 4.6, n = 0; y < 125; y += STOREY * o.storeys, n++) blockStorey(out, d, o, y, n, zFace);
  skin(out, [[west, sill, FACE], [west, sill, 4], [west, 104.5, 4], [west, 109.5, FACE]], o.tile, 8);
  // Silver margin round its glass: a narrow strip at the west, the lip under the roof.
  for (let i = 0; i + 1 < roofEdge.length; i++) {
    const [a, b] = [roofEdge[i], roofEdge[i + 1]];
    if (b[0] <= 56) skin(out, [a, b, [b[0], b[1] + 5, FACE], [a[0], a[1] + 5, FACE]], o.tile, i);
    const lip = ([x, y, z], h) => [x, y - h, z - (h ? 0.5 : 0)];
    quad4(out, 'silver', a, b, lip(b, 0.9), lip(a, 0.9), band[0]);
  }
  quad4(out, 'silver', [west, sill + 4.6, 4], [west + 0.7, sill + 4.6, 3.5], [west + 0.7, 104.5, 3.5], [west, 104.5, 4], band[0]);

  crown(out, d, o);

  // East end and rear.
  const east = (z) => 80 + (1.6 - z) * 0.2;
  const zs = [1.6, -7.2, -15, north(85.2)];
  for (let i = 0; i < 3; i++) {
    const [a, b] = [zs[i], zs[i + 1]];
    skin(out, [[east(a), DECK, a], [east(b), DECK, b], [east(b), 125, b], [east(a), 125, a]], o.tile, i);
  }
  const rear = (x) => north(x);
  wallSkin(out, [[84.9, rear(84.9)], [78, rear(78)]], DECK, 125, o, 4);
  for (const [a, b, ya, yb] of [[13, 22, 166, 169]]) skin(out, [[a, 74, rear(a)], [b, 74, rear(b)], [b, yb, rear(b)], [a, ya, rear(a)]], o.tile, 2);
  bandedFace(out, d, o, { x0: () => 22, x1: () => 78, z: (x) => rear(x) + 0.3, y0: DECK, y1: 125, slab: 1.9, dir: -1, out: 0.42 });
  bandedFace(out, d, o, { x0: () => 22, x1: () => 62, z: (x) => rear(x) + 0.3, y0: 125.5, y1: 160.5, slab: 1.9, dir: -1, out: 0.42 });
  skin(out, [[13, PARAPET, rear(13)], [22, PARAPET, rear(22)], [22, 74, rear(22)], [13, 74, rear(13)]], o.tile, 1);
}

/** One storey of the front block, cut off by the rising roof edge. */
function blockStorey(out, d, o, y, n, zFace) {
  const y1 = y + STOREY * o.storeys;
  const stops = [43.7, 46.5, 50, 56, 62, 66, 71, 80];
  const height = (x) => Math.min(y1, along(front, x) - 0.6);
  for (let i = 0; i + 1 < stops.length; i++) {
    const [a, b] = [stops[i], stops[i + 1]];
    if (height(b) <= y + 0.05) continue;
    // Where the roof edge comes down between two stops, start at the crossing.
    const s = height(a) >= y ? a : lerp(a, b, (y - (along(front, a) - 0.6)) / (along(front, b) - along(front, a)));
    quad4(out, 'glazing', [s, y, zFace(s)], [b, y, zFace(b)], [b, height(b), zFace(b)], [s, Math.max(y, height(s)), zFace(s)], glazing[(i * 5 + n * 3) % 4]);
    const slab = (x) => Math.min(height(x), y + 1.35 * o.storeys);
    if (slab(b) <= y + 0.05) continue;
    quad4(out, 'silver', [s, y, zFace(s) + 0.36], [b, y, zFace(b) + 0.36], [b, slab(b), zFace(b) + 0.36], [s, Math.max(y, slab(s)), zFace(s) + 0.36], band[n % 2]);
    if (d) quad4(out, 'silver', [s, slab(s), zFace(s) + 0.36], [b, slab(b), zFace(b) + 0.36], [b, slab(b), zFace(b)], [s, slab(s), zFace(s)], band[0]);
  }
}

/** The west side of the front block above its own roof, glazed and cut by the shell's slope. */
function returnFace(out, d, o) {
  const x = 56;
  const zAt = (y) => {
    for (let i = 0; i < 5; i++) {
      const [p, q] = [sweepPoint(x, i), sweepPoint(x, i + 1)];
      if (y <= q[1]) return lerp(p[2], q[2], Math.max(0, (y - p[1]) / (q[1] - p[1])));
    }
    return FACE - 0.2;
  };
  const step = STOREY * o.storeys;
  const lobby = DECK + 6.2;
  for (let n = 0; lobby + n * step < 160; n++) {
    const y0 = Math.max(113, lobby + n * step);
    const y1 = Math.min(163.2, lobby + (n + 1) * step);
    if (y1 <= y0) continue;
    quad4(out, 'glazing', [x, y0, FACE], [x, y0, zAt(y0)], [x, y1, zAt(y1)], [x, y1, FACE], glazing[n % 4]);
    const [s0, s1] = [Math.max(y0, lobby + n * step + 0.9 * o.storeys), Math.min(y1, lobby + n * step + 2.8 * o.storeys)];
    if (s1 > s0) quad4(out, 'silver', [x - 0.3, s0, FACE], [x - 0.3, s0, zAt(s0)], [x - 0.3, s1, zAt(s1)], [x - 0.3, s1, FACE], band[n % 2]);
  }
  quad4(out, 'glazing', [x, 108, FACE], [x, 108, 4], [x, 113, 4], [x, 113, FACE], glazing[0]);
}

function crown(out, d, o) {
  const stations = d ? [56, 59, 62, 66.5, 71, 75.5, 80] : [56, 62, 71, 80];
  for (let k = 0; k + 1 < stations.length; k++) {
    for (let i = 0; i + 1 < sweep.length; i++) {
      skin(out, [sweepPoint(stations[k], i), sweepPoint(stations[k + 1], i), sweepPoint(stations[k + 1], i + 1), sweepPoint(stations[k], i + 1)], o.tile, i + k);
    }
  }
  // Down to the east end.
  const rim = (i) => {
    const [x, , z] = sweepPoint(80, i);
    return [x + (1.6 - z) * 0.2, 125 + sweep[i][1] * 6, z];
  };
  for (let i = 0; i + 1 < sweep.length; i++) skin(out, [sweepPoint(80, i), rim(i), rim(i + 1), sweepPoint(80, i + 1)], o.tile, i);
  for (let i = 0; i + 1 < sweep.length; i++) quad4(out, 'silver', [rim(i)[0], 125, rim(i)[2]], [rim(i + 1)[0], 125, rim(i + 1)[2]], rim(i + 1), rim(i), silver[i % 4]);
  // West part: a chamfer, then the long level top.
  const west = [[18.5, 157.5, -6.6], [18, 158.4, -7.2], [14.4, 163, -10], [14.1, 163.6, -13], [13.4, 165.1, -20], [13, 166, north(13)]];
  const over = (x) => [[x, 157.5, -6.6], ...[5, 6, 7, 8, 9].map((i) => sweepPoint(x, i))];
  const rows = [west, over(24), over(42.5), over(56)];
  for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) skin(out, [rows[k][i], rows[k + 1][i], rows[k + 1][i + 1], rows[k][i + 1]], o.tile, i + k);
  quad4(out, 'silver', [18.5, 157.5, -6.6], [56, 157.5, -6.6], [56, 157.5, FACE], [18.5, 157.5, FACE], band[1]);
  tri(out, 'silver', [56, 157.5, -6.6], sweepPoint(56, 5), [56, 157.5, FACE - 0.2], band[1]);
  // Rear wall above the glazed storeys.
  skin(out, [[22, 160.5, north(22)], [62, 160.5, north(62)], sweepPoint(62, 9), [22, 169, north(22)]], o.tile, 3);
  tri(out, 'silver', [22, 169, north(22)], sweepPoint(62, 9), sweepPoint(24, 9), silver[1]);
  tri(out, 'silver', [22, 169, north(22)], sweepPoint(24, 9), [13, 166, north(13)], silver[0]);
  for (const [a, b] of [[62, 71], [71, 78]]) {
    skin(out, [[a, 125, north(a)], [b, 125, north(b)], [b, sweepPoint(b, 9)[1], north(b)], sweepPoint(a, 9)], o.tile, a);
  }
  skin(out, [[78, 125, north(78)], [84.9, 125, north(84.9)], rim(9), sweepPoint(80, 9)], o.tile, 5);
  tri(out, 'silver', [78, 125, north(78)], sweepPoint(80, 9), [78, sweepPoint(78, 9)[1], north(78)], silver[2]);
  if (!d) return;
  // Long slot over the rear face and two openings in the slope toward the front block.
  const slot = (a, b, i, v0, v1, color, lift) => {
    const at = (x, v) => { const p = mix(sweepPoint(x, i), sweepPoint(x, i + 1), v); return [p[0], p[1] + 0.1 * lift, p[2] + 0.16 * lift]; };
    quad4(out, 'glazing', at(a, v0), at(b, v0), at(b, v1), at(a, v1), color);
  };
  slot(42, 55, 5, 0.12, 0.42, shop[0], 1);
  slot(62.6, 70.4, 4, 0.1, 0.95, shop[1], 1);
  slot(62.6, 74, 3, 0.05, 0.3, shop[0], 1);
}

function build(out, d) {
  const o = levels[d];
  podium(out, d, o);
  forecourt(out, d);
  terrace(out, d);
  loop(out, d, o);
  hotel(out, d, o);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
