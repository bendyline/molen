/**
 * West building of the convention center, 840 m long: beige banded walls, a concave main entrance
 * under a boat-shaped canopy with six tall columns, a round pavilion with a colonnade beside it, two
 * lobbies with round bays, the exhibit halls with ballroom and theater above them, a row of truck
 * docks, and the southwest lobby behind its two bridges. +Z faces International Drive (northeast),
 * +X runs northwest. Height 0 is the floor of the main entrance. Plan and roof heights follow the
 * public lidar survey.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  shell: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82, metallic: 0.05 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.12 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.18 },
};

const cream = rgb('ddd0b8');
const light = rgb('d3c5ab');
const mid = rgb('c3b294');
const rough = rgb('b3a183');
const brown = rgb('ab987b');
const tile = rgb('e4dac6');
const joint = rgb('b8a98e');
const hull = rgb('dacdb4');
const rim = rgb('8b8170');
const column = rgb('dccfb6');
const night = ['36424b', '3e4b54', '303b43'].map(rgb);
const bar = rgb('23282c');
const dock = rgb('8a8f92');
const dockDark = rgb('4a4f53');
const roofPale = rgb('cfcdc6');
const roofGrey = rgb('bcbcb7');
const metal = rgb('aeb4b7');
const white = rgb('e6e4dc');

const foot = -9;

function strip(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}
function cap(out, slot, ring, y, color, up = 1) {
  if (!out.addCap(slot, 'palette:#ffffff', outwardRing(ring), [], () => y, [0, up, 0], (p) => p, color))
    throw new Error('cap triangulation failed');
}
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const walls = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => wallFace(a, r[(i + 1) % r.length]));
};
/** Upright prism with one color, or with its own wall painter. */
function volume(out, ring, y0, y1, { wall = 'wall', color = light, roof = roofPale, paint, slot = 'roof' } = {}) {
  for (const F of walls(ring)) {
    if (paint) paint(F);
    else strip(out, wall, F, 0, F.length, y0, y1, 0, color);
  }
  cap(out, slot, ring, y1, roof);
}

/** The banded wall, as measured on the pavilion: lower edge, upper edge, color. */
const upper = [
  [6.3, 7.35, mid], [7.35, 8.5, light], [8.5, 9.95, rough], [9.95, 11.2, light], [11.2, 12.5, brown], [12.5, 15.1, cream],
];
const lower = [
  [foot, 1.2, light], [1.2, 2.5, rough], [2.5, 3.8, light], [3.8, 5.1, rough], [5.1, 6.3, light],
];
function banded(out, F, o, { bands = [...lower, ...upper], from = 0, to = F.length, coping = 15.1 } = {}) {
  if (o.k === 0) {
    strip(out, 'wall', F, from, to, bands[0][0], bands.at(-1)[1], 0, light);
    return;
  }
  if (o.k === 1) {
    // Bands below 6 m merge into one at this distance.
    const base = bands.filter(([, y1]) => y1 <= 6.3);
    if (base.length) strip(out, 'wall', F, from, to, base[0][0], base.at(-1)[1], 0, light);
    for (const [y0, y1, color] of bands.slice(base.length)) strip(out, 'wall', F, from, to, y0, y1, 0, color);
    strip(out, 'trim', F, from, to, coping - 0.35, coping, 0.06, white);
    return;
  }
  for (const [y0, y1, color] of bands) strip(out, 'wall', F, from, to, y0, y1, 0, color);
  fbox(out, 'trim', F, from, to, coping - 0.35, coping + 0.05, 0, 0.3, cream, { bottom: true });
  if (bands.length > 6 && to - from > 3) fbox(out, 'trim', F, from, to, 7.3, 7.75, 0, 0.28, cream, { bottom: true });
  const n = Math.round((to - from) / 9.15);
  for (let i = 1; i < n; i++) {
    const u = from + ((to - from) * i) / n;
    strip(out, 'wall', F, u - 0.05, u + 0.05, bands[0][0], coping - 0.35, 0.035, joint);
  }
}

/** Dark glass between piers in the lower storey, inside the plane of the wall. */
function shopfront(out, F, u0, u1, y0, y1, o, bay = 9.15) {
  strip(out, 'glass', F, u0, u1, y0, y1, 0.05, night[0]);
  if (o.k === 0) return;
  const n = Math.max(1, Math.round((u1 - u0) / bay));
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    if (o.k === 1) strip(out, 'wall', F, u - 0.6, u + 0.6, y0, y1, 0.09, cream);
    else fbox(out, 'wall', F, u - 0.55, u + 0.55, y0, y1, 0.05, 0.5, cream);
    if (o.k < 2 || i === n) continue;
    const w = (u1 - u0) / n;
    for (let j = 1; j < 4; j++) strip(out, 'trim', F, u + (w * j) / 4 - 0.07, u + (w * j) / 4 + 0.07, y0, y1, 0.085, bar);
  }
  if (o.k === 2) strip(out, 'trim', F, u0, u1, y0 + (y1 - y0) * 0.62, y0 + (y1 - y0) * 0.62 + 0.14, 0.12, bar);
}

function post(out, x, z, r, y0, y1, sides, color) {
  const ring = Array.from({ length: sides }, (_, i) => {
    const t = (2 * Math.PI * i) / sides;
    return [x + r * Math.cos(t), z + r * Math.sin(t)];
  });
  for (const F of walls(ring)) strip(out, 'shell', F, 0, F.length, y0, y1, 0, color);
}

// ---------------------------------------------------------------- plan
const pavilion = [
  [-153, 105], [-140, 104.6], [-127.6, 103.8], [-118.1, 100.4], [-108.3, 94.6], [-101.1, 86.9], [-92.7, 77.7], [-82.2, 69.9], [-76.7, 65.8],
];
/** The two-storey part along International Drive, southeast of the main entrance. */
const southeast = [
  [-76.7, 44], ...pavilion.slice().reverse(), [-366.4, 105.6], [-366.4, 110], [-378, 110.2], [-378.3, 100.1], [-393, 99.9],
  [-404.4, 95], [-413.5, 88.6], [-414, 74.2], [-424.4, 72.7], [-435, 67.2], [-440.1, 59.7], [-444.4, 43.7],
];
/** Plain blocks: southeast and northwest end, rear and front, roof height, roof color, walls from. */
const blocks = [
  // Exhibit halls A and B with the raised strip behind them.
  [-471.8, -252, -126.6, 33.8, 17.9, 'roofPale', foot],
  [-252, -88.3, -126.6, 33.8, 17.9, 'roofGrey', foot],
  [-462, -317, -137, -126.6, 13.9, 'roofPale', 6],
  [-317, -298, -137, -126.6, 22, 'roofGrey', 6],
  [-298, -103, -137, -126.6, 13.5, 'roofPale', 6],
  [-103, -88.3, -137, -126.6, 20.5, 'roofGrey', 6],
  [-473, -453.5, 33.8, 43.2, 6, 'roofPale', foot],
  // Block between the halls, with its overhang above the dock road.
  [-88.3, 21.6, -158, -148.2, 20.2, 'roofGrey', 6],
  [-88.3, 21.6, -148.2, -123.4, 20.3, 'roofGrey', foot],
  [-70, -60, -138, -129, 23.6, 'roofPale', 20],
  [-88.3, 21.6, -123.4, 34, 21.9, 'roofGrey', 13],
  [21.6, 56, -28, 34.6, 21.7, 'roofGrey', 6],
  // Hall D, the gap and hall E.
  [21.6, 173, -130.5, -27, 22.3, 'roofPale', foot],
  [21.6, 173, -133.6, -130.5, 10.8, 'roofGrey', 6],
  [173, 191.3, -124.2, -31, 12, 'roofGrey', foot],
  [191.3, 330, -124.2, -26, 13.4, 'roofPale', foot],
  [246, 275, -139, -124.2, 13.5, 'roofPale', 6],
  [330, 367, -100.3, -33, 5.2, 'roofGrey', foot],
  // Low rooms and roofs in front of halls D and E.
  [56, 211, -27, 33, 5.6, 'roofGrey', 0],
  [56, 98, -4, 21, 6.9, 'roofPale', 5],
  [98.2, 123, -22, 33.2, 10.8, 'roofGrey', 5],
  [56, 87, 21, 33.2, 10.8, 'roofPale', 5],
  [123, 173, -2, 33.5, 11.9, 'roofPale', 5],
  [203, 211.4, 21, 33, 14.8, 'roofPale', 5],
  // Hall F and its corners.
  [340.8, 353.4, -25.8, -8, 8, 'roofGrey', foot],
  [340.8, 353.4, 39, 56, 8, 'roofGrey', foot],
  [340.8, 353.4, 56, 65.8, 12.1, 'roofPale', foot],
  // Landing of the footbridge beside the main entrance.
  [20.2, 31, 59, 73.6, 13.6, 'roofPale', foot],
];
/** Upper rooms behind the southeast front, with their clerestory windows. */
const upper206 = [
  [-453.5, -270, 33.8, 59.8, 20.6],
  [-401, -376, 59.8, 99.4, 20.7],
  [-288.6, -275, 58, 69, 22.3],
  [-231, -12, 33.8, 59.8, 20.5],
  [-229, -218, 59.8, 67.4, 20.6],
  [-119.4, -109, 59.8, 67, 20.6],
];
const pads = [[-366, -301.5, 60.2, 101], [-202, -136, 60.2, 98]];
/** The front northwest of the main entrance: 11 m high as far as hall F, which reaches 14.8 m. */
const northwest = [[56, 57.6], [98, 57.4], [98, 66.8], [100, 73.5], [105.5, 78.6], [111.5, 80.2], [117.5, 78.6], [123, 73.5], [125, 66.8], [125, 57.2], [211.4, 56.9], [211.4, 33], [56, 33]];
const northwestEnd = [
  [211.4, 56.9], [237.8, 56.2], [237.8, 65.9], [239.1, 72.8], [242.6, 79.8], [249.9, 86], [262.5, 89.9], [272.9, 87.4], [277.6, 84.7], [281.2, 81], [286.3, 72.5], [287.1, 65.2],
  [294.4, 65], [294.9, 83.2], [340.8, 83.4], [340.8, 38.4], [349.4, 38.4], [349.4, -8], [340.8, -8], [340.8, -25.8], [211.4, -25.8],
];
/** Middle of every mapped dock door on the rear wall. */
const doors = [
  -408.4, -404.8, -401.2, -371.9, -368.1, -364.6, -361, -357.2, -353.5, -349.9, -316.9, -313.4, -309.9, -306.2, -302.6, -298.9, -295.2,
  -262.5, -259.1, -255.6, -251.5, -247.1, -243.5, -240.2, -237.2, -199.8, -196.4, -193.2, -190.4, -187.2, -144.9, -141.8, -138.7, -135.9,
  -132.8, -129.6, -126.5, 31.8, 34.9, 38.2, 76.2, 79.6, 82.8, 86.2, 89.5, 92.7, 128.9, 132, 135.1, 138.3, 165.2, 168.7, 198.1, 214.9, 218.4,
  222.1, 225.8, 254.6, 258.1, 261.6, 265, 268.2, 271.5, 274.9, 278.2, 281.4, 297.9, 301.4, 304.9, 308.5, 312, 315.4, 319.1, 322.9, 326.5,
];

// ---------------------------------------------------------------- main entrance
const cx = -31;
const cz = 142.8;
const arc = (r, t) => [cx + r * Math.sin(t), cz - r * Math.cos(t)];
const wide = 0.607;
/** Section of the canopy: radius and height, from the front rim under the belly to the rear tip. */
const section = [
  [72.2, 22.95], [74, 21.4], [77, 20.05], [79.5, 19.25], [81.9, 19.1], [84.1, 19.65], [86.9, 21.1], [88.9, 22.6],
];
const crown = 23.6;

function canopy(out, o) {
  const steps = [4, 8, 22][o.k];
  const s = o.k === 2 ? section : o.k === 1 ? [0, 2, 4, 6, 7].map((i) => section[i]) : [0, 3, 5, 7].map((i) => section[i]);
  const P = ([r, y], t) => {
    const [x, z] = arc(r, t);
    return [x, y, z];
  };
  const T = (i) => -wide + (2 * wide * i) / steps;
  const front = [section[0], [section[0][0], crown]];
  const back = [section.at(-1), [88.9, crown - 0.25]];
  for (let i = 0; i < steps; i++) {
    const [a, b] = [T(i), T(i + 1)];
    for (let j = 0; j + 1 < s.length; j++) quad4(out, 'shell', P(s[j], a), P(s[j + 1], a), P(s[j + 1], b), P(s[j], b), hull);
    quad4(out, 'trim', P(front[0], a), P(front[0], b), P(front[1], b), P(front[1], a), rim);
    quad4(out, 'trim', P(back[0], b), P(back[0], a), P(back[1], a), P(back[1], b), rim);
    quad4(out, 'roof', P(front[1], a), P(front[1], b), P(back[1], b), P(back[1], a), roofPale);
  }
  for (const [t, dir] of [[-wide, 1], [wide, -1]]) {
    const ring = [front[1], ...s, back[1]].map((p) => P(p, t));
    // A fan from the middle of the flat top, because the belly bulges.
    const hub = P([80.9, crown - 0.12], t);
    for (let i = 0; i + 1 < ring.length; i++) tri(out, 'shell', hub, dir > 0 ? ring[i] : ring[i + 1], dir > 0 ? ring[i + 1] : ring[i], hull);
  }
}

function entrance(out, o) {
  // Curved glass wall in a dark grid.
  const glassR = 81.3;
  const steps = [4, 8, 16][o.k];
  const span = 0.5;
  const rows = [3.4, 6.6, 9.8, 13, 16.2];
  for (let i = 0; i < steps; i++) {
    const [a, b] = [-span + (2 * span * i) / steps, -span + (2 * span * (i + 1)) / steps];
    const F = wallFace(arc(glassR, a), arc(glassR, b));
    strip(out, 'glass', F, 0, F.length, -0.6, 19.2, 0, night[i % 3]);
    if (o.k === 0) continue;
    for (const y of o.k === 2 ? rows : [rows[0], rows[2], rows[4]]) strip(out, 'trim', F, 0, F.length, y - 0.12, y + 0.12, 0.05, bar);
    if (o.k < 2) continue;
    for (const u of [0.02, 0.35, 0.68]) strip(out, 'trim', F, F.length * u - 0.09, F.length * u + 0.09, -0.6, 19.2, 0.09, bar);
  }
  // Six columns, 8.3 m apart.
  for (let k = 0; k < 6; k++) {
    const t = (k - 2.5) * 0.105;
    const [x, z] = arc(78.7, t);
    post(out, x, z, 0.72, -0.6, 19.5, [3, 5, 12][o.k], column);
    if (o.k < 2) continue;
    for (const y of [6.3, 12.6]) post(out, x, z, 0.76, y - 0.06, y + 0.06, 12, joint);
    if (k === 5) continue;
    // Low porch roofs over the doors, between the columns.
    const F = wallFace(arc(80.6, t + 0.012), arc(80.6, t + 0.093));
    fbox(out, 'shell', F, 0, F.length, 3.5, 3.95, 0, 3.6, hull, { bottom: true });
  }
  // Two piers on each side, with a tiled head and a small block below the canopy.
  for (const s of [-1, 1])
    for (const [t0, t1, r0, r1] of [[0.461, 0.547, 76, 90], [0.299, 0.385, 77.2, 81.6]]) {
      const [ta, tb] = s < 0 ? [-t1, -t0] : [t0, t1];
      const ring = [arc(r0, ta), arc(r0, tb), arc(r1, tb), arc(r1, ta)];
      const coarse = [[foot, 2.5, light], [2.5, 5.7, mid], [5.7, 8.9, light], [8.9, 12.1, mid], [12.1, 15.2, light]];
      const body = o.k < 2 ? coarse : [[foot, 0.9, cream], [0.9, 2.5, light], [2.5, 4.1, mid], [4.1, 5.7, light], [5.7, 7.3, mid], [7.3, 8.9, light], [8.9, 10.5, mid], [10.5, 12.1, light], [12.1, 13.7, mid], [13.7, 15.2, light]];
      for (const F of walls(ring)) {
        if (o.k === 0) strip(out, 'wall', F, 0, F.length, foot, 17.8, 0, light);
        else {
          for (const [y0, y1, color] of body) strip(out, 'wall', F, 0, F.length, y0, y1, 0, color);
          strip(out, 'wall', F, 0, F.length, 15.2, 17.8, 0, tile);
        }
        if (o.k < 2) continue;
        const e = Math.min(0.75, F.length * 0.16);
        for (const [u0, u1] of [[0, e], [F.length - e, F.length]]) strip(out, 'wall', F, u0, u1, foot, 15.2, 0.04, cream);
        for (const y of [15.2, 17.7]) fbox(out, 'trim', F, -0.25, F.length + 0.25, y - 0.2, y + 0.2, 0, 0.28, tile, { bottom: true });
        for (const y of [16.05, 16.9]) strip(out, 'trim', F, 0, F.length, y - 0.04, y + 0.04, 0.04, joint);
      }
      cap(out, 'wall', ring, 17.8, tile);
      const small = [arc(r0 + 1.2, ta + 0.013), arc(r0 + 1.2, tb - 0.013), arc(Math.min(r1, r0 + 5.5), tb - 0.013), arc(Math.min(r1, r0 + 5.5), ta + 0.013)];
      if (o.k === 2) for (const F of walls(small)) strip(out, 'wall', F, 0, F.length, 17.8, 21.2, 0, cream);
    }
  // The tall foyer behind the canopy, with a strip of windows in both ends.
  const turn = o.k ? [0.545, 0.35, 0.17, 0, -0.17, -0.35, -0.545] : [0.545, 0, -0.545];
  const foyer = [...turn.map((t) => arc(82.2, t)), ...turn.toReversed().map((t) => arc(99.2, t))];
  volume(out, foyer, foot, 23.2, {
    paint: (F) => {
      strip(out, 'wall', F, 0, F.length, foot, 23.2, 0, cream);
      const m = F.P(F.length / 2, 0, 0);
      if (o.k === 0 || Math.abs(m[0] - cx) < 40) return;
      strip(out, 'glass', F, 0.8, F.length - 0.8, 15.7, 18.4, 0.05, night[1]);
      if (o.k === 2) for (let u = 2.4; u < F.length - 1; u += 1.6) strip(out, 'trim', F, u - 0.05, u + 0.05, 15.7, 18.4, 0.09, bar);
    },
  });
  if (o.k) for (const s of [-1, 1]) {
    const [a, b, r0, r1] = [s * 0.46 - 0.022, s * 0.46 + 0.022, 84, 91];
    volume(out, [arc(r0, a), arc(r0, b), arc(r1, b), arc(r1, a)], 23, 25.1, { color: cream });
  }
}

/** Round pavilion: a colonnade below, bands above. */
function colonnade(out, o) {
  const ring = o.k ? pavilion : pavilion.filter((_, i) => i !== 1 && i !== 3 && i !== 5);
  const line = [[-212.8, 104.8], ...ring];
  const inner = line.map((p, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(line.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [p[0] - ((a[1] - b[1]) / l) * 4.2 * 1, p[1] - ((b[0] - a[0]) / l) * 4.2];
  });
  for (let i = 0; i + 1 < line.length; i++) {
    const F = wallFace(line[i], line[i + 1]);
    banded(out, F, o, { bands: upper });
    // Glass behind the columns, and the ceiling of the walk.
    const G = wallFace(inner[i], inner[i + 1]);
    strip(out, 'glass', G, 0, G.length, foot, 6.35, 0, night[i % 3]);
    quad4(out, 'shell', F.P(0, 6.3, 0), G.P(0, 6.3, 0), G.P(G.length, 6.3, 0), F.P(F.length, 6.3, 0), hull);
    if (o.k < 2) continue;
    const n = Math.max(1, Math.round(G.length / 2.5));
    for (let j = 0; j < n; j++) strip(out, 'trim', G, (G.length * j) / n - 0.06 + 0.06, (G.length * j) / n + 0.12, foot, 6.3, 0.05, bar);
    for (const y of [1.6, 4.4]) strip(out, 'trim', G, 0, G.length, y - 0.07, y + 0.07, 0.09, bar);
  }
  if (o.k === 0) return;
  // Columns 10.1 m apart, 2.2 m inside the edge.
  let left = 5;
  for (let i = line.length - 2; i >= 0; i--) {
    const F = wallFace(line[i], line[i + 1]);
    let u = F.length - left;
    for (; u > 0; u -= 10.1) {
      const p = F.P(u, 0, -2.2);
      post(out, p[0], p[2], 0.55, foot, 6.35, o.k === 2 ? 10 : 4, column);
    }
    left = -u;
  }
}

/** Windows between piers in a wall that stands on a lower roof. */
function clerestory(out, F, u0, u1, y0, y1, o, bay = 8.8) {
  strip(out, 'glass', F, u0, u1, y0, y1, 0.05, night[0]);
  if (o.k === 0) return;
  const n = Math.max(1, Math.round((u1 - u0) / bay));
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    strip(out, 'wall', F, u - 0.5, u + 0.5, y0, y1, 0.09, cream);
    if (o.k < 2 || i === n) continue;
    for (let j = 1; j < 4; j++) strip(out, 'trim', F, u + ((u1 - u0) / n / 4) * j - 0.06, u + ((u1 - u0) / n / 4) * j + 0.06, y0, y1, 0.085, bar);
  }
}
const rounded = (x0, x1, z0, z1, n) => {
  const r = (x1 - x0) / 2;
  const mx = (x0 + x1) / 2;
  return [[x0, z0], ...Array.from({ length: n + 1 }, (_, i) => [mx - r * Math.cos((Math.PI * i) / n), z1 - r + r * Math.sin((Math.PI * i) / n)]), [x1, z0]];
};
/** Long roof lantern with a round front end: windows below a deep head. */
function lantern(out, x0, x1, z0, z1, y0, g0, g1, y1, o) {
  const ring = rounded(x0, x1, z0, z1, [2, 6, 14][o.k]);
  for (const F of walls(ring)) {
    if (o.k === 0) {
      strip(out, 'wall', F, 0, F.length, y0, y1, 0, cream);
      continue;
    }
    strip(out, 'wall', F, 0, F.length, y0, g0, 0, cream);
    strip(out, 'glass', F, 0, F.length, g0, g1, 0, night[1]);
    strip(out, 'wall', F, 0, F.length, g1, y1, 0, cream);
    if (o.k < 2) continue;
    const n = Math.max(1, Math.round(F.length / 8));
    for (let i = 0; i < n; i++) strip(out, 'trim', F, (F.length * i) / n, (F.length * i) / n + 0.35, g0, g1, 0.05, white);
    fbox(out, 'trim', F, -0.05, F.length + 0.05, g1, g1 + 0.35, 0, 0.45, cream, { bottom: true });
    fbox(out, 'trim', F, -0.05, F.length + 0.05, y1 - 0.35, y1 + 0.05, 0, 0.25, cream, { bottom: true });
  }
  cap(out, 'roof', ring, y1, roofPale);
}
/** Barrel roof along z (or along x), with glazed ends. */
function barrel(out, x0, x1, z0, z1, spring, top, along, o, glazed) {
  const n = [2, 4, 8][o.k];
  const at = (i) => {
    const t = (Math.PI * i) / n;
    const c = (1 - Math.cos(t)) / 2;
    return along === 'z' ? [x0 + (x1 - x0) * c, spring + (top - spring) * Math.sin(t)] : [z1 + (z0 - z1) * c, spring + (top - spring) * Math.sin(t)];
  };
  const P = ([c, y], e) => (along === 'z' ? [c, y, e ? z1 : z0] : [e ? x1 : x0, y, c]);
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)];
    quad4(out, 'roof', P(a, 1), P(b, 1), P(b, 0), P(a, 0), roofPale);
    const [ha, hb] = [[a[0], spring], [b[0], spring]];
    for (const e of [0, 1]) {
      const q = (e ? [[ha, 1], [hb, 1], [b, 1], [a, 1]] : [[hb, 0], [ha, 0], [a, 0], [b, 0]])
        .filter(([c], j, all) => !all.slice(0, j).some(([d]) => Math.hypot(c[0] - d[0], c[1] - d[1]) < 0.01))
        .map(([c, w]) => P(c, w));
      const [slot, color] = glazed ? ['glass', night[1]] : ['wall', cream];
      if (q.length === 4) quad4(out, slot, ...q, color);
      else tri(out, slot, ...q, color);
    }
  }
}

function frontWings(out, o) {
  const skip = (F) => {
    // The colonnade paints its own part of the ring.
    const m = F.P(F.length / 2, 0, 0);
    return m[2] > 60 && m[0] > -212.8 && m[0] < -76.8;
  };
  const plan = southeast.filter(([x, z], i) => !(x === -153 && z === 105) && (o.k || x > -300 || i % 2));
  const at0 = plan.findIndex(([x]) => x < -300);
  plan.splice(at0, 0, [-212.8, 104.8]);
  for (const F of walls(plan)) {
    if (skip(F)) continue;
    const m = F.P(F.length / 2, 0, 0);
    if (m[2] < 45 && F.length > 100) continue;
    if (m[2] > 104 && F.length > 100) {
      // Recessed windows below a deep ledge, southeast of the bay; the drop-off roof meets the wall there.
      banded(out, F, o, { bands: upper });
      strip(out, 'wall', F, 0, F.length, foot, 1.6, 0, light);
      shopfront(out, F, 0, F.length, -4.6, 1, o);
      strip(out, 'glass', F, 0, F.length, 1.6, 6.3, -0.02, night[0]);
      if (o.k) ledge(out, F, 0.6, 78.8, o);
      continue;
    }
    banded(out, F, o);
  }
  cap(out, 'roof', plan, 15.05, roofPale);
  for (const [x0, x1, z0, z1] of o.k ? pads : []) volume(out, rect(x0, x1, z0, z1), 15, 16.4, { color: cream, roof: roofGrey });
  for (const [i, [x0, x1, z0, z1, y]] of upper206.entries()) {
    if (o.k === 0 && x1 - x0 < 20) continue;
    const ring = rect(x0, x1, z0, z1);
    volume(out, ring, 14.9, y, {
      color: light,
      roof: i % 2 ? roofPale : roofGrey,
      paint: (F) => {
        strip(out, 'wall', F, 0, F.length, 14.9, y, 0, light);
        const front = Math.abs(F.P(0, 0, 0)[2] - z1) < 0.01 && Math.abs(F.P(F.length, 0, 0)[2] - z1) < 0.01;
        if (o.k) strip(out, 'trim', F, 0, F.length, y - 0.7, y, 0.05, cream);
        if (!front || F.length < 60) return;
        if (i === 3) clerestory(out, F, 14.6, 110.6, 16.6, 19.4, o);
        else clerestory(out, F, 80, 164, 16.6, 19.4, o);
      },
    });
  }
  // Northwest front, above the drop-off roof.
  const plain = o.k ? northwest : rect(56, 211.4, 33, 57.4);
  for (const F of walls(plain)) {
    const m = F.P(F.length / 2, 0, 0);
    const front = m[2] > 56;
    banded(out, F, o, { bands: [[foot, 6.3, light], [6.3, 7.35, mid], [7.35, 8.7, light], [8.7, 11, cream]], coping: 11 });
    if (front && F.length > 50) shopfront(out, F, 1, F.length - 1, 0.6, 5.6, o);
  }
  cap(out, 'roof', plain, 11, roofPale);
  barrel(out, 103.5, 119.5, 6, 58, 14.6, 20.2, 'z', o, true);
  for (const F of walls(rect(103.5, 119.5, 6, 58))) strip(out, 'wall', F, 0, F.length, 10.9, 14.6, 0, cream);
  for (const x of o.k ? [76, 126] : []) barrel(out, x, x + 20.5, -14.6, -5.6, 5.6, 8.4, 'x', { k: 1 }, false);
  // Hall F with the round bay of its lobby.
  const end = o.k ? northwestEnd : northwestEnd.filter((_, i) => i < 2 || i === 4 || i === 6 || i === 9 || i > 12);
  for (const F of walls(end)) {
    const m = F.P(F.length / 2, 0, 0);
    const round = m[2] > 58 && m[0] > 237 && m[0] < 287;
    if (round) bayWall(out, F, 0.6, o, 14.8);
    else banded(out, F, o, { bands: [...lower, ...upper.slice(0, 5), [12.5, 14.8, cream]], coping: 14.8 });
  }
  cap(out, 'roof', end, 14.8, roofPale);
  lantern(out, 246.2, 278, -32, 82, 13.3, 16.2, 17.6, 19, o);
  lantern(out, 253, 271.4, -26.5, 76, 18.9, 20.2, 21.6, 23.2, o);
  if (o.k === 0) return;
  barrel(out, 294.4, 340.8, 56.6, 66.6, 17, 21.1, 'x', o, false);
  for (const F of walls(rect(294.4, 340.8, 56.6, 66.6))) strip(out, 'wall', F, 0, F.length, 14.7, 17, 0, cream);
  volume(out, rect(303, 340.8, 83.4, 88.6), 6.6, 12.2, { color: cream });
}

/** Deep ledge over recessed windows, on columns 9.1 m apart. */
function ledge(out, F, u0, u1, o) {
  fbox(out, 'shell', F, u0, u1, 6.3, 7.5, 0, 2.2, cream, { bottom: true });
  if (o.k < 2) return;
  const n = Math.round((u1 - u0) / 9.1);
  for (let i = 0; i <= n; i++) {
    const [p, , q] = F.P(u0 + 0.6 + ((u1 - u0 - 1.2) * i) / n, 0, 1.7);
    post(out, p, q, 0.45, 1.5, 6.35, 8, column);
  }
}
/** Wall of a round lobby bay: two window storeys between deep curved bands. */
function bayWall(out, F, door, o, top) {
  strip(out, 'wall', F, 0, F.length, foot, door, 0, light);
  strip(out, 'glass', F, 0, F.length, door, 6.2, 0, night[0]);
  strip(out, 'wall', F, 0, F.length, 6.2, 8.2, 0, cream);
  strip(out, 'glass', F, 0, F.length, 8.2, 12.1, 0, night[1]);
  strip(out, 'wall', F, 0, F.length, 12.1, top, 0, cream);
  if (o.k < 2) return;
  for (const [y0, y1] of [[6.2, 8.2], [12.1, top]]) fbox(out, 'shell', F, -0.12, F.length + 0.12, y0, y1 - 0.02, 0, 0.9, cream, { bottom: true });
  const n = Math.max(1, Math.round(F.length / 8));
  for (let i = 0; i < n; i++) {
    const [p, , q] = F.P((F.length * i) / n, 0, 0.35);
    post(out, p, q, 0.4, door, 12.1, 8, column);
  }
  for (const y of [door + 2.8, 9.9]) strip(out, 'trim', F, 0, F.length, y - 0.06, y + 0.06, 0.06, bar);
  for (let i = 1; i < 4; i++) strip(out, 'trim', F, (F.length * i) / 4 - 0.05, (F.length * i) / 4 + 0.05, door, 12.1, 0.04, bar);
}

/** Flat drop-off roof on two rows of posts. */
function dropoff(out, full, y0, y1, rows, o) {
  const xs = full.map(([x]) => x);
  const zs = full.map(([, z]) => z);
  const ring = o.k ? full : rect(Math.min(...xs), Math.max(...xs), Math.max(...zs) - 13, Math.max(...zs));
  for (const F of walls(ring)) strip(out, 'trim', F, 0, F.length, y0, y1, 0, white);
  cap(out, 'roof', ring, y1, roofPale);
  if (o.k === 0) return;
  cap(out, 'shell', ring, y0, hull, -1);
  for (const [x0, x1, z] of rows) {
    const n = Math.max(1, Math.round((x1 - x0) / (o.k === 2 ? 9.15 : 36)));
    for (let i = 0; i <= n; i++) post(out, x0 + ((x1 - x0) * i) / n, z, 0.45, foot + 1, y0, o.k === 2 ? 8 : 4, column);
  }
}

function lobbies(out, o) {
  // Southeast lobby: round bay between two piers, and the lantern above it.
  const bay = [[-273.3, 112.5], [-267.6, 117.1], [-258.2, 120.8], [-250.1, 122.3], [-243.1, 121.5], [-235, 118.6], [-226.3, 112.4]];
  const line = o.k ? bay : [0, 2, 4, 6].map((i) => bay[i]);
  for (let i = 0; i + 1 < line.length; i++) bayWall(out, wallFace(line[i], line[i + 1]), -4.9, o, 15.1);
  cap(out, 'roof', [...line, [-226.3, 104], [-273.3, 104]], 15.08, roofGrey);
  for (const [x0, x1, y] of [[-287, -273.3, 15.2], [-226.3, -212.7, 15.6]]) {
    for (const F of walls(rect(x0, x1, 104.5, 112.5))) {
      banded(out, F, { k: Math.min(1, o.k) }, { bands: [[foot, 12.9, light], [12.9, y, cream]], coping: y });
      if (o.k === 2) for (const h of [1.6, 5.4, 9.2]) strip(out, 'trim', F, 0, F.length, h - 0.05, h + 0.05, 0.03, joint);
    }
    cap(out, 'roof', rect(x0, x1, 104.5, 112.5), y, roofPale);
  }
  lantern(out, -263.6, -238.4, 37, 118, 14.9, 15.9, 17.8, 20.7, o);
  // Drop-off roof of the southeast lobby, with round ends.
  dropoff(out, [
    [-362.8, 122.9], [-361.5, 116.6], [-357, 113], [-353, 112.8], [-353, 105.7], [-323.5, 105.7], [-323.5, 112.8], [-273.7, 112.8], [-267.8, 117.4], [-258.3, 121.1], [-250.1, 122.6], [-243, 121.8], [-234.8, 118.9],
    [-226.4, 112.8], [-143.5, 112.8], [-138.6, 115.7], [-137.5, 120.6], [-139.6, 125.3], [-143.9, 128.4], [-250.2, 128.7], [-355.1, 129], [-360.3, 127.4],
  ], 0.6, 1.6, [[-352, -147, 126.3], [-352, -282, 115.5], [-218, -147, 115.5]], o);
  // Bus and car roof along the northwest wing, with planted openings; a trellis in front of hall F.
  dropoff(out, [
    [31.4, 80.2], [31.2, 57.8], [56.2, 57.8], [56.5, 66], [90.5, 65.7], [90.6, 57.7], [97.6, 57.6], [97.6, 67], [99.8, 73.8], [105.3, 79], [111.5, 80.6], [117.7, 79], [123.2, 73.8], [125.4, 67], [125.4, 57.6],
    [133.3, 57.5], [133.3, 65.5], [178.4, 65], [178.2, 57.2], [200, 57.1], [200, 81.2],
  ], 5.7, 6.7, [[38, 196, 78.4]], o);
  const T = wallFace([200.2, 93], [237, 93]);
  if (o.k) for (let i = 0; i <= (o.k === 2 ? 11 : 3); i++) {
    const u = (36.4 * i) / (o.k === 2 ? 11 : 3);
    fbox(out, 'trim', T, u, u + 0.45, 6.05, 6.6, -35, 0, hull, { bottom: true });
  }
  if (o.k === 2) for (let i = 0; i <= 8; i++) {
    const d = -34.6 + (34.2 * i) / 8;
    fbox(out, 'trim', T, 0, 37, 5.6, 6.05, d - 0.25, d + 0.25, hull, { bottom: true });
  }
  dropoff(out, [[237.2, 86.5], [242.3, 80.6], [249.7, 86.8], [262.5, 90.8], [273.1, 88.2], [278, 85.4], [281.6, 81.7], [286.8, 73], [287.6, 66], [294.2, 65.8], [294.5, 88.8], [340.5, 88.8], [340.6, 92.4], [262.5, 93.4], [237.2, 93.6]], 5.9, 6.6, [[210, 334, 91.6]], o);
}

function hallBlocks(out, o) {
  const tone = { roofPale, roofGrey };
  const service = [
    [foot, 1.2, light], [1.2, 5.6, light], [5.6, 7, rough], [7, 8.4, light], [8.4, 9.8, rough], [9.8, 12.4, cream],
  ];
  for (const [i, [x0, x1, z0, z1, y, color, from]] of blocks.entries()) {
    if (o.k === 0 && (x1 - x0) * (z1 - z0) < 1500) continue;
    const ring = rect(x0, x1, z0, z1);
    for (const F of walls(ring)) {
      if (o.k && y - from > 20 && F.length > 30) banded(out, F, o, { bands: [...service.slice(0, 5), [9.8, y, cream]], coping: y });
      else {
        strip(out, 'wall', F, 0, F.length, from, y, 0, i % 3 ? light : cream);
        if (o.k === 2) strip(out, 'trim', F, 0, F.length, y - 0.5, y, 0.05, cream);
      }
    }
    cap(out, 'roof', ring, y, tone[color]);
    // The block above the dock road is open below.
    if (from > 5.5 && z0 < -150) cap(out, 'shell', ring, from, hull, -1);
  }
  // Corner room with its curved front, southeast end.
  volume(out, [[-444.4, 43.7], [-443.4, 48.7], [-440.1, 59.7], [-420, 59.9], [-420, 34]], 14.9, 17.6, { color: cream });
  // Docks: a low strip with the mapped doors.
  const docks = [
    [[-466.7, -125.7], [-462.4, -125.7], [-443.2, -144.9], [-88.2, -146.9], [-88.2, -126.4], [-466.7, -126.4]],
    [[21.5, -147.6], [173, -148.6], [173, -130], [21.5, -130]],
    [[173, -148.6], [330.1, -149.5], [330.1, -124], [173, -124]],
  ];
  for (const [i, ring] of docks.entries()) {
    const y = [6.9, 6.5, 6.7][i];
    for (const F of walls(ring)) {
      strip(out, 'wall', F, 0, F.length, foot, y, 0, light);
      if (o.k && F.length > 60) strip(out, 'trim', F, 0, F.length, y - 0.6, y, 0.05, cream);
    }
    cap(out, 'roof', ring, y, i === 1 ? roofPale : roofGrey);
  }
  // Ballroom: the front is a shallow arc of windows above the lower roof.
  const steps = [2, 6, 12][o.k];
  const bow = Array.from({ length: steps + 1 }, (_, i) => {
    const t = -0.61 + (1.22 * i) / steps;
    return [-32.5 + 78.6 * Math.sin(t), 25.6 - 78.6 * Math.cos(t)];
  });
  const ball = [[-88, -123], [-88, -39], ...bow, [21.4, -39], [21.4, -123]];
  volume(out, ball, 19.9, 29.8, {
    paint: (F) => {
      strip(out, 'wall', F, 0, F.length, 19.9, 29.8, 0, cream);
      if (o.k) strip(out, 'trim', F, 0, F.length, 29.1, 29.8, 0.06, white);
      const m = F.P(F.length / 2, 0, 0);
      if (o.k && m[2] > -56 && m[0] > -80 && m[0] < 14 && F.length < 40) strip(out, 'glass', F, 0.4, F.length - 0.4, 23, 27.4, 0.05, night[1]);
    },
  });
  // Long gallery with windows toward the southeast, and the theater beside it.
  for (const [ring, y, side] of [[rect(-46.5, -18, -42, 36), 29, true], [rect(-12, 55.8, -13.6, 34.8), 28.7, false]])
    volume(out, ring, 20, y, {
      paint: (F) => {
        strip(out, 'wall', F, 0, F.length, 20, y, 0, cream);
        if (o.k) strip(out, 'trim', F, 0, F.length, y - 0.9, y, 0.06, white);
        if (side && F.length > 60 && F.P(0, 0, 0)[0] < -46) clerestory(out, F, 2, F.length - 2, 23, 27.2, o, 9.3);
      },
    });
  volume(out, rect(-12, 56, 34.8, 57.4), 6, 20.9, { color: cream });
  const line = (x) => (x < 22 ? -144.9 - ((x + 443.2) * 2) / 355 : -147.6 - ((x - 21.5) * 1.9) / 308.6);
  if (o.k === 2)
    for (const x of doors) {
      const G = wallFace([x + 1.45, line(x)], [x - 1.45, line(x)]);
      strip(out, 'trim', G, 0, G.length, 0, 5.5, 0.09, dock);
      strip(out, 'trim', G, 0, G.length, -1.3, 0, 0.12, dockDark);
    }
  else if (o.k === 1)
    for (let i = 0; i < doors.length; ) {
      let j = i;
      while (j + 1 < doors.length && doors[j + 1] - doors[j] < 6) j++;
      const [a, b] = [doors[i] - 1.45, doors[j] + 1.45];
      const G = wallFace([b, line(b)], [a, line(a)]);
      strip(out, 'trim', G, 0, G.length, 0, 5.5, 0.12, dock);
      i = j + 1;
    }
}

/** Southwest lobby toward the parking lot: a high bowed roof, end blocks, two bridges over the dock road. */
function westwood(out, o) {
  for (const [x0, x1] of [[-88.3, -78.4], [12, 21.6]]) {
    const ring = rect(x0, x1, -191, -155);
    for (const F of walls(ring)) {
      strip(out, 'wall', F, 0, F.length, 9, 18, 0, cream);
      if (F.length > 20) strip(out, 'glass', F, 1, F.length - 1, 12, 15.4, 0.05, night[1]);
    }
    cap(out, 'roof', ring, 18, roofPale);
    cap(out, 'shell', ring, 9, hull, -1);
  }
  const steps = [2, 6, 12][o.k];
  const bow = Array.from({ length: steps + 1 }, (_, i) => {
    const u = -1 + (2 * i) / steps;
    return [-33.4 + 55 * u, -227.4 + 7.4 * u * u];
  });
  const ring = [...bow, [21.6, -177], [12, -177], [4.5, -182], [-71.5, -182], [-78.4, -177], [-88.4, -177]];
  for (const F of walls(ring)) strip(out, 'wall', F, 0, F.length, 12.6, 14.4, 0, cream);
  cap(out, 'roof', ring, 14.4, roofPale);
  cap(out, 'shell', ring, 12.6, hull, -1);
  // Lobby under that roof, with a glass front.
  const hall = [[-87.6, -183], [-87.6, -202], [-67.8, -202.3], [-67.8, -209.6], [3.6, -210.3], [3.7, -203.2], [20.8, -203], [20.8, -183]];
  for (const F of walls(hall)) {
    strip(out, 'wall', F, 0, F.length, foot, 12.7, 0, light);
    const m = F.P(F.length / 2, 0, 0);
    if (F.length > 60 && m[2] < -205) shopfront(out, F, 1.5, F.length - 1.5, 1.1, 11.6, o);
  }
  for (const [x0, x1] of [[-98.4, -69], [1.8, 31.2]]) {
    const block = rect(x0, x1, -203.4, -191);
    for (const F of walls(block)) banded(out, F, { k: Math.min(o.k, 1) }, { bands: [[foot, 9.8, light], [9.8, 11.2, mid], [11.2, 17.4, light], [17.4, 20.5, cream]], coping: 20.5 });
    cap(out, 'roof', block, 20.5, roofGrey);
  }
  if (o.k) for (let i = 0; i < 6; i++) post(out, -76 + i * 17, -219, 0.7, foot + 1, 12.7, o.k === 2 ? 10 : 4, column);
}

function build(out, o) {
  hallBlocks(out, o);
  frontWings(out, o);
  colonnade(out, o);
  lobbies(out, o);
  westwood(out, o);
  entrance(out, o);
  canopy(out, o);
}

const lod = (o) => layered(outward((out) => build(out, o)), { over: ['trim', 'glass'] });
export const buildSkyline = lod({ k: 0 });
export const buildDistrict = lod({ k: 1 });
export const buildMaster = lod({ k: 2 });
