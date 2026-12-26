// La Cuevona, Las Medulas: the tall cave mouth, its short recess and the red scarp that rises from it to
// the mapped 863 m summit. +X runs southeast along the scarp, +Z looks out of the mouth to the southwest.
// Mouth outline: an open photograph taken from inside, scaled to the published 19.6 x 20 m. Cliff, foot
// bank and fence: open photographs from the path. Everything behind the crest is a plain slope.
import {
  face,
  floorSampler,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: surface('wall', 'stone_sandstone_raw', 1),
  floor: surface('foundation', 'gravel', 1),
  wood: surface('trim', 'wood_plain', 0.9),
};
const colors = palette({
  rock: 'bd6f49',
  light: 'cf8a62',
  dark: '9a5134',
  deep: '7a3d26',
  bank: 'd0a078',
  scrub: '6d7044',
  floor: 'cda77c',
  pebble: 'd3b091',
  wood: '6b5038',
  board: 'b9ab92',
});
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

// The two open terrains differ by about 2 m here. Rock reaches below the lower one, and the threshold of
// the mouth stands on the higher one, so neither shows a gap.
const samplers = Object.values(site.ground).map(floorSampler);
const lowGround = (x, z) => Math.min(...samplers.map((s) => s([x, z])));
const highGround = (x, z) => Math.max(...samplers.map((s) => s([x, z])));

const lattice = (i, j, k) => {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return (((h ^ (h >>> 16)) >>> 0) / 4294967295) * 2 - 1;
};
function noise(x, y, z) {
  const [i, j, k] = [x, y, z].map(Math.floor);
  const [u, v, w] = [x - i, y - j, z - k].map((t) => t * t * (3 - 2 * t));
  const row = (b, c) => mix(lattice(i, j + b, k + c), lattice(i + 1, j + b, k + c), u);
  return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w);
}

// Seen from outside: the right jamb stands almost upright, the crown lies right of the middle and the
// left side slopes down to a wide foot.
const profile = [
  [9.9, -5],
  [9.8, 0],
  [9.9, 2.7],
  [9.75, 6.1],
  [9.45, 10.2],
  [9.3, 14.2],
  [8.9, 17],
  [8.4, 18.3],
  [7.4, 19.7],
  [5.8, 20],
  [3.75, 19.7],
  [1.1, 19.1],
  [-1.3, 17.8],
  [-3.3, 16.3],
  [-5.3, 13.7],
  [-5.9, 11.9],
  [-6.8, 8.5],
  [-8.1, 5.1],
  [-9.1, 2.7],
  [-9.8, 0],
  [-10.3, -2.2],
];
const ridge = (t) => {
  const u = t * (profile.length - 1),
    i = Math.min(profile.length - 2, Math.floor(u));
  return profile[i].map((a, j) => mix(a, profile[i + 1][j], u - i));
};

// After 17.4 m of solid left wall the notes describe a side opening. This short turn hides the end of the
// recess; it does not reconstruct the galleries.
export function recessFrame(d) {
  if (d <= 0.6) return frameAt(0, -29 * d, 0, d);
  const u = d - 0.6;
  return frameAt(
    (-13 * u * u) / 0.4 / 0.4,
    -29 * d + (3.5 * u * u) / 0.4 / 0.4,
    Math.atan2((-13 * 2 * u) / 0.16, 29 - (3.5 * 2 * u) / 0.16),
    d,
  );
}
function frameAt(x, z, yaw, d) {
  const v = clamp((d - 0.4) / 0.25, 0, 1),
    narrow = v * v * (3 - 2 * v);
  return {
    x,
    z,
    right: [Math.cos(yaw), Math.sin(yaw)],
    width: mix(1, 0.49, narrow),
    height: mix(1, 0.72, narrow),
  };
}
function inner(t, d, lod) {
  const [px, py] = ridge(t),
    frame = recessFrame(d),
    rough = [0.15, 0.3, 0.42, 0.45][lod] * noise(px * 0.45 + 40, py * 0.45, d * 11);
  const x = (px + Math.sign(px) * rough) * frame.width;
  return [
    frame.x + x * frame.right[0],
    py > 0 ? py * frame.height + rough : py,
    frame.z + x * frame.right[1] + 0.4 * noise(py * 0.5, px * 0.5, 7) * (1 - d),
  ];
}

// Stations along the scarp: x, foot of the face, crest height, crest line and back foot. The crest meets
// the mapped summit (863 m, 42 m above the datum); its line between is an interpretation.
const stations = [
  [19, -16, -8, -18, -20],
  [17, -8, 9, -15, -26],
  [14.5, -2.6, 21, -12, -32],
  [11.5, -0.4, 28, -9, -36],
  [6, 0, 31.5, -7, -38],
  [-4, 0, 33, -7, -40],
  [-14, 0.8, 34, -7, -42],
  [-26, 2.2, 35.5, -7, -43],
  [-38, 3, 37, -6, -42],
  [-48, 3.2, 38.5, -5, -40],
  [-54.6, 3, 42, -1.8, -38],
  [-62, 2, 37, -4, -34],
  [-70, 0, 31, -6, -30],
  [-78, -4, 24, -9, -26],
  [-85, -11, 10, -14, -18],
];
function station(x) {
  let i = 0;
  while (i < stations.length - 2 && x < stations[i + 1][0]) i++;
  const a = stations[i],
    b = stations[i + 1],
    t = (a[0] - x) / (a[0] - b[0]);
  const [, foot, crest, crestZ, back] = a.map((v, k) => mix(v, b[k], t));
  return { foot, crest, crestZ, back };
}
const HOLE = [12.5, -13];
const evenly = (from, to, spacing) => {
  const n = Math.max(1, Math.ceil(Math.abs(to - from) / spacing));
  return Array.from({ length: n }, (_, i) => mix(from, to, i / n));
};
function scarp(lod) {
  const spacing = [7, 3.6, 1.9, 1.15][lod],
    low = [4, 7, 13, 20][lod],
    high = [3, 4, 7, 10][lod],
    behind = [3, 5, 8, 11][lod];
  const xs = [
    ...evenly(19, HOLE[0], spacing),
    ...evenly(...HOLE, spacing),
    ...evenly(HOLE[1], -54.6, spacing),
    ...evenly(-54.6, -85, spacing),
    -85,
  ];
  const grid = xs.map((x) => {
    const s = station(x),
      base = lowGround(x, s.foot + 3) - 1.3;
    const peak = Math.max(0, 1 - Math.abs(x + 54.6) / 6),
      crest = Math.max(base + 0.5, s.crest + (1 - peak) * (1.7 * noise(x * 0.23, 3, 9) - 0.6)),
      middle = Math.min(23, base + 0.85 * (crest - base));
    const column = [];
    const front = (y, f) => {
      // A bank of fallen gravel lies along the foot, wider on the left as in the photograph.
      const bank = clamp(1 - (y - base - 1.3) / 5, 0, 1) * (x < 0 ? 2.4 : 1.3);
      const lean = (s.foot - s.crestZ) * (0.22 * f + 0.78 * f ** 6);
      const relief =
        1.25 * noise(x * 0.21, y * 0.06, 1) +
        0.6 * noise(x * 0.55, y * 0.3, 2) +
        (lod > 1 ? 0.28 * noise(x * 1.3, y * 1.1, 3) : 0);
      const calm = (1 - 0.8 * clamp(bank, 0, 1)) * (f > 0.97 ? 0.3 : 1);
      // Shifted joints keep the facets from lining up like masonry.
      const shift = lod > 1 ? 0.36 * spacing * noise(x * 7.3, y * 5.1, 11) : 0;
      return [x + shift, y, s.foot - lean + bank + relief * calm];
    };
    for (let r = 0; r <= low + high; r++) {
      const free = r > 0 && r < low + high,
        step = r < low ? (middle - base) / low : (crest - middle) / high;
      const level = r <= low ? mix(base, middle, r / low) : mix(middle, crest, (r - low) / high);
      const y = level + (free ? 0.42 * step * noise(x * 0.8, level * 0.7, 13) : 0);
      column.push(front(y, (y - base) / (crest - base)));
    }
    const top = column.at(-1),
      end = lowGround(x, s.back) - 1.3;
    for (let r = 1; r <= behind; r++) {
      const u = r / behind,
        rough = 1.1 * noise(x * 0.17, u * 5, 5) * Math.sin(Math.PI * u);
      column.push([x, Math.max(end, mix(top[1], end, u ** 1.35) + rough), mix(top[2], s.back, u)]);
    }
    return column;
  });
  return { xs, grid, low, high };
}
function normal([a, b, c]) {
  const u = b.map((v, i) => v - a[i]),
    v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2) || 1;
  return n.map((w) => w / l);
}
function rockColor([x, y, z]) {
  const patch = 0.5 + 0.5 * noise(x * 0.12, y * 0.15, z * 0.12 + 20),
    band = 0.5 + 0.5 * noise(x * 0.04, y * 0.6, z * 0.04 + 30);
  return blend(blend(colors.dark, colors.light, patch), colors.rock, 0.5 + 0.3 * band);
}
// Low scrub covers the slope behind the crest, with bare red patches.
function slopeColor(m) {
  const cover = clamp(1 + 0.9 * noise(m[0] * 0.14, 2, m[2] * 0.14), 0.25, 1);
  return blend(rockColor(m), colors.scrub, cover);
}
function sheet(out, slot, points, target, color, turned = false) {
  const [a, b, c, d] = points;
  for (const p of turned
    ? [
        [a, b, d],
        [b, c, d],
      ]
    : [
        [a, b, c],
        [a, c, d],
      ]) {
    const n = normal(p);
    if (n.some((v) => v !== 0))
      // A number tells which side of the winding is outside, for rock that bends round corners.
      face(
        out,
        slot,
        p,
        typeof target === 'number' ? n.map((v) => v * target) : target,
        typeof color === 'function' ? color(p) : color,
      );
  }
}
const middleOf = (p) => [0, 1, 2].map((k) => (p[0][k] + p[1][k] + p[2][k]) / 3);

function build(out, lod) {
  const { xs, grid, low, high } = scarp(lod);
  const inHole = (i) => xs[i] <= HOLE[0] && xs[i + 1] >= HOLE[1] - 1e-9;
  const cliff = (p) => {
    const m = middleOf(p),
      above = m[1] - highGround(m[0], m[2]);
    const stone = rockColor(m);
    return m[2] > -3 ? blend(colors.bank, stone, clamp((above - 1) / 2.5, 0, 1)) : stone;
  };
  for (let i = 0; i < xs.length - 1; i++)
    for (let r = 0; r < grid[i].length - 1; r++) {
      if (r < low && inHole(i)) continue;
      sheet(
        out,
        'rock',
        [grid[i][r], grid[i + 1][r], grid[i + 1][r + 1], grid[i][r + 1]],
        -1,
        r < low + high ? cliff : (p) => slopeColor(middleOf(p)),
        (i + r) % 2 === 1,
      );
    }

  // The rim of the opening left in the face, joined to the mouth outline without a crack.
  const first = xs.findIndex((x) => x <= HOLE[0]),
    last = xs.findIndex((x) => x <= HOLE[1] + 1e-9);
  const rim = [
    ...grid[first].slice(0, low + 1),
    ...grid.slice(first + 1, last).map((c) => c[low]),
    ...grid[last].slice(0, low + 1).reverse(),
  ];
  const angle = ([x, y]) => Math.atan2(-(x - 1), y - 9);
  const ts = rim.map((p, k) => {
    if (k === 0 || k === rim.length - 1) return k ? 1 : 0;
    let best = 0,
      delta = Infinity;
    for (let s = 0; s <= 600; s++) {
      const e = Math.abs(angle(ridge(s / 600)) - angle(p));
      if (e < delta) [delta, best] = [e, s / 600];
    }
    return best;
  });
  for (let k = 1; k < ts.length - 1; k++) ts[k] = Math.max(ts[k], ts[k - 1] + 0.0005);
  const lipRows = [1, 2, 3, 5][lod];
  const lip = (k, r) => {
    const f = r / lipRows,
      a = inner(ts[k], 0, lod),
      p = a.map((v, axis) => mix(v, rim[k][axis], f));
    p[2] += Math.sin(Math.PI * f) * (0.5 + 0.7 * noise(p[0] * 0.6, p[1] * 0.45, 2));
    return p;
  };
  for (let k = 0; k < rim.length - 1; k++)
    for (let r = 0; r < lipRows; r++)
      sheet(
        out,
        'rock',
        [lip(k, r), lip(k + 1, r), lip(k + 1, r + 1), lip(k, r + 1)],
        -1,
        cliff,
      );

  // The recess darkens to a deep red, as in both views into the mouth.
  const rows = [3, 6, 14, 24][lod];
  const inside = (p) => {
    const m = middleOf(p),
      depth = clamp(-m[2] / 20, 0, 1);
    return blend(rockColor(m), colors.deep, 0.25 + 0.65 * depth);
  };
  for (let k = 0; k < ts.length - 1; k++)
    for (let j = 0; j < rows; j++)
      sheet(
        out,
        'rock',
        [
          inner(ts[k], j / rows, lod),
          inner(ts[k + 1], j / rows, lod),
          inner(ts[k + 1], (j + 1) / rows, lod),
          inner(ts[k], (j + 1) / rows, lod),
        ],
        1,
        inside,
      );
  const end = recessFrame(1),
    back = [end.x, 0.2, end.z];
  for (let k = 0; k < ts.length - 1; k++)
    face(
      out,
      'rock',
      [back, inner(ts[k], 1, lod), inner(ts[k + 1], 1, lod)],
      [1, 0, 0.35],
      colors.deep,
    );

  // Trodden floor, a threshold on the higher terrain and a gravel apron down to the lower one.
  const cols = [4, 8, 14, 22][lod],
    deepRows = [3, 6, 10, 16][lod];
  const threshold = (x) => highGround(x, 1.7) + 0.1;
  const floorAt = (i, j) => {
    if (j === 0) {
      const x = mix(-10.7, 10.7, i / cols);
      return [x, threshold(x), 1.7];
    }
    const d = j / deepRows,
      frame = recessFrame(d),
      across = mix(-10.8, 10.8, i / cols) * frame.width;
    const x = frame.x + across * frame.right[0],
      z = frame.z + across * frame.right[1];
    const settle = clamp(1 - (1.7 - z) / 7, 0, 1);
    return [x, settle * threshold(clamp(x, -10.7, 10.7)) + 0.06 * noise(x * 0.7, 0, z * 0.7), z];
  };
  for (let j = 0; j < deepRows; j++)
    for (let i = 0; i < cols; i++)
      sheet(
        out,
        'floor',
        [floorAt(i, j), floorAt(i + 1, j), floorAt(i + 1, j + 1), floorAt(i, j + 1)],
        [0, 1, 0],
        colors.floor,
      );
  const apron = (i, r) => {
    const x = i < 0 ? -15 : i > cols ? 15 : mix(-10.7, 10.7, i / cols),
      z = r ? 6.1 : 1.7;
    return [x, r || i < 0 || i > cols ? lowGround(x, z) - 0.6 : threshold(x), z];
  };
  for (let i = -1; i <= cols; i++)
    sheet(
      out,
      'floor',
      [apron(i, 0), apron(i + 1, 0), apron(i + 1, 1), apron(i, 1)],
      [0, 1, 0.1],
      colors.floor,
    );

  if (lod > 0) ledges(out, lod);
  if (lod > 0) fence(out, lod, threshold);
  if (lod > 1) cobbles(out, lod);
}

// Long bedding ledges cross the right wall of the recess in the photographs.
function ledges(out, lod) {
  const steps = [0, 6, 12, 20][lod];
  for (const h of [3.4, 6.8, 10.4, 13]) {
    const wallAt = (d) => {
      let best,
        delta = Infinity;
      for (let k = 0; k <= 160; k++) {
        const p = inner((k / 160) * 0.42, d, lod),
          e = Math.abs(p[1] - h - 0.35 * Math.sin(d * 9 + h));
        if (e < delta) [delta, best] = [e, p];
      }
      return best;
    };
    for (let j = 0; j < steps; j++) {
      const a = wallAt((j / steps) * 0.58),
        b = wallAt(((j + 1) / steps) * 0.58),
        depth = (z) => 0.55 + 0.45 * noise(z * 0.9, h, 17),
        deep = ([x, y, z]) => [x - 0.2 * depth(z), y - 0.06, z],
        under = ([x, y, z]) => [x + 0.12, y - 0.6 * depth(z), z];
      sheet(out, 'rock', [deep(a), deep(b), under(b), under(a)], [-1, -0.4, 0], blend(colors.dark, colors.deep, 0.5));
      const top = ([x, y, z]) => [x + 0.3, y + 0.12, z];
      sheet(out, 'rock', [top(a), top(b), deep(b), deep(a)], [0, 1, 0], colors.dark);
    }
  }
}
function beam(out, a, b, half, color) {
  const d = b.map((v, i) => v - a[i]),
    upright = Math.abs(d[1]) > Math.abs(d[0]);
  const u = upright ? [half, 0, 0] : [0, half, 0],
    v = [0, 0, half];
  const at = (p, s, t) => p.map((w, i) => w + s * u[i] + t * v[i]);
  for (const [s, t, s2, t2] of [
    [-1, 1, 1, 1],
    [1, 1, 1, -1],
    [1, -1, -1, -1],
    [-1, -1, -1, 1],
  ])
    sheet(
      out,
      'wood',
      [at(a, s, t), at(a, s2, t2), at(b, s2, t2), at(b, s, t)],
      [0, 1, 2].map((i) => (s + s2) * u[i] + (t + t2) * v[i]),
      color,
    );
  if (upright)
    sheet(out, 'wood', [at(b, -1, 1), at(b, 1, 1), at(b, 1, -1), at(b, -1, -1)], [0, 1, 0], color);
}
// The low rail across the mouth and the information panel at its left end.
function fence(out, lod, threshold) {
  const count = 8,
    posts = Array.from({ length: count + 1 }, (_, i) => {
      const x = mix(-7.6, 9, i / count);
      return [x, threshold(x), 1.55];
    });
  for (const [x, y, z] of posts)
    beam(out, [x, y - 0.4, z], [x, y + 1.15, z], 0.07, colors.wood);
  for (let i = 0; i < count; i++)
    for (const h of lod > 1 ? [0.5, 0.98] : [0.98])
      beam(
        out,
        [posts[i][0] + 0.07, posts[i][1] + h, 1.55],
        [posts[i + 1][0] - 0.07, posts[i + 1][1] + h, 1.55],
        0.045,
        colors.wood,
      );
  const [x0, x1] = [-9.3, -8.1],
    y = threshold(-8.7);
  for (const x of [x0, x1]) beam(out, [x, y - 0.4, 1.5], [x, y + 2.3, 1.5], 0.08, colors.wood);
  for (const [z, facing] of [
    [1.53, 1],
    [1.47, -1],
  ]) {
    const [l, r] = [x0 + 0.08, x1 - 0.08];
    const board = [
      [l, y + 1.3, z],
      [r, y + 1.3, z],
      [r, y + 2.15, z],
      [l, y + 2.15, z],
    ];
    sheet(out, 'wood', board, [0, 0, facing], colors.board);
  }
}
// Rounded stones stand out of the conglomerate; only the near levels carry them.
function cobbles(out, lod) {
  for (let i = 0; i < (lod === 2 ? 250 : 900); i++) {
    const t = 0.5 + 0.44 * lattice(i, 3, 5),
      d = 0.375 + 0.375 * lattice(i, 7, 11);
    const p = inner(t, d, lod),
      [px, py] = ridge(t);
    if (p[1] < 0.3) continue;
    const l = Math.sqrt((px - 1) ** 2 + (py - 9) ** 2),
      n = [-(px - 1) / l, -(py - 9) / l, 0];
    const r = 0.05 + 0.08 * ((i * 0.73205080757) % 1),
      side = [-n[1] * r, n[0] * r, 0],
      tip = p.map((v, k) => v + n[k] * (0.1 + r * 0.7)),
      c = p.map((v, k) => v - n[k] * 0.25);
    const ring = [
      c.map((v, k) => v + side[k]),
      [c[0], c[1], c[2] + r],
      c.map((v, k) => v - side[k]),
      [c[0], c[1], c[2] - r],
    ];
    for (let k = 0; k < 4; k++) {
      const a = ring[k],
        b = ring[(k + 1) % 4],
        away = [0, 1, 2].map((q) => (a[q] + b[q]) / 2 - c[q] + n[q] * 0.01);
      face(out, 'rock', [a, b, tip], away, blend(colors.dark, i % 7 ? colors.rock : colors.pebble, 0.6));
    }
  }
}
const ground = { ground: ['rock', 'floor'], grade: -6 };
export const buildSkyline = outward((out) => build(out, 0), ground);
export const buildDistrict = outward((out) => build(out, 1), ground);
export const buildStreet = outward((out) => build(out, 2), ground);
export const buildCloseup = outward((out) => build(out, 3), ground);
export const buildMaster = buildCloseup;
