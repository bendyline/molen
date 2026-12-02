import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.97 },
  pink: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.92 },
  lime: { slot: 'foundation', graph: 'plaster_lime', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.96 },
  reveal: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};
const brick = rgb('a75842'),
  red = rgb('b7654d'),
  rose = rgb('b97b62'),
  trim = rgb('d3a585');
const top = rgb('b6a393'),
  court = rgb('c3a893'),
  dark = rgb('513c35');
const cell = 29.5;
const y0 = 0.26;
const turn = -0.3;
const cells = [
  { x: -1, z: -1, y: 7.2, court: 15 },
  { x: 0, z: -1, y: 8.6, court: 9 },
  { x: 1, z: -1, y: 7.6, court: 13 },
  { x: -1, z: 0, y: 8.4, court: 16, round: true },
  { x: 1, z: 0, y: 8.05, court: 15, round: true },
  { x: -1, z: 1, y: 7.1, court: 14 },
  { x: 0, z: 1, y: 7.4, court: 14 },
  { x: 1.12, z: 1.3, y: 7.7, court: 17, turn },
];

function rotated(out, slot, min, max, color, angle, origin) {
  if (!angle) return box(out, slot, min, max, color);
  const [x, y, z] = min,
    [u, v, w] = max;
  const p = [
    [x, y, z],
    [u, y, z],
    [u, v, z],
    [x, v, z],
    [x, y, w],
    [u, y, w],
    [u, v, w],
    [x, v, w],
  ];
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const q = p.map(([xx, yy, zz]) => [
    origin[0] + (xx - origin[0]) * c + (zz - origin[1]) * s,
    yy,
    origin[1] - (xx - origin[0]) * s + (zz - origin[1]) * c,
  ]);
  for (const f of [
    [0, 3, 2, 1],
    [4, 5, 6, 7],
    [0, 4, 7, 3],
    [1, 2, 6, 5],
    [0, 1, 5, 4],
    [3, 7, 6, 2],
  ]) {
    quad4(out, slot, ...f.map((i) => q[i]), color);
  }
}

function module(out, d, tier) {
  const x = d.x * cell,
    z = d.z * cell;
  const h = d.turn ? 12.6 : 13.9;
  const q = d.court / 2;
  const paint = (slot, x0, y, z0, x1, yy, z1, color) =>
    rotated(out, slot, [x + x0, y, z + z0], [x + x1, yy, z + z1], color, d.turn, [x, z]);
  paint('lime', -h - 0.15, 0, -h - 0.15, h + 0.15, y0, h + 0.15, court);
  for (const sign of [-1, 1]) {
    const lo = sign < 0 ? -h : q,
      hi = sign < 0 ? -q : h;
    const wall = d.round ? d.y - 0.52 : tier ? d.y - 1.01 : d.y;
    paint('sandstone', lo, y0, -h, hi, wall, h, sign < 0 ? brick : red);
    paint('sandstone', -q, y0, lo, q, wall, hi, sign < 0 ? red : brick);
    if (!tier) continue;
    paint('roof', lo, wall, -h, hi, wall + 0.27, h, top);
    paint('roof', -q, wall, lo, q, wall + 0.27, hi, top);
    if (d.round) continue;
    const zz = sign * h;
    paint('pink', -h, wall + 0.26, zz - 0.25, h, d.y, zz + 0.25, trim);
    const xx = sign * h;
    paint('pink', xx - 0.25, wall + 0.26, -h, xx + 0.25, d.y, h, trim);
    if (tier) {
      for (const w of [-1, 1]) {
        const fz = sign * (h + 0.014),
          loz = fz - 0.03,
          hiz = fz + 0.03;
        const a = 4.4 * w;
        paint('reveal', a - 0.32, 3.1, loz, a + 0.32, 4.03, hiz, dark);
        paint('pink', a - 0.54, 2.94, loz - 0.19, a + 0.54, 3.1, hiz + 0.19, trim);
      }
      paint('sandstone', lo, wall + 0.26, -q - 0.14, hi, wall + 0.81, -q + 0.14, rose);
      paint('sandstone', lo, wall + 0.26, q - 0.14, hi, wall + 0.81, q + 0.14, rose);
    }
  }
  if (d.round) {
    profile(
      out,
      [
        [y0, q - 0.28, q - 0.28],
        [d.y - 1.27, q - 0.28, q - 0.28, 'sandstone', red],
        [d.y - 0.97, q + 0.16, q + 0.16, 'pink', trim],
        [d.y - 0.68, q + 0.16, q + 0.16, 'pink', trim],
        [d.y - 0.48, q * 0.77, q * 0.77, 'roof', top],
      ],
      tier === 2 ? 24 : tier === 1 ? 14 : 8,
      [x, z],
    );
  }
  if (tier === 2 && !d.turn && !d.round) {
    for (const side of [-1, 1]) {
      const xx = side * (h + 0.024);
      for (const y of [1.15, 2.24, 4.59, 5.75]) {
        paint('pink', xx - 0.014, y, -h, xx + 0.014, y + 0.037, h, rose);
      }
    }
  }
}

function build(out, tier) {
  box(out, 'lime', [-15.6, 0, -15.6], [15.6, y0, 15.6], court);
  for (const m of cells) module(out, m, tier);
  for (const x of [-1, 0, 1]) {
    const y = x === 0 ? 1.14 : 0.57;
    box(out, 'lime', [x * cell - y, 0, -43], [x * cell + y, 0.12, 48], court);
  }
  if (tier) {
    for (const x of [-1, 1]) {
      for (let step = 0; step < 5; step++) {
        const start = 7.8 + step * 1.17;
        const end = start + 1.2;
        box(
          out,
          'sandstone',
          [Math.min(x * start, x * end), y0, -10.2],
          [Math.max(x * start, x * end), y0 + 0.32 * (step + 1), 10.2],
          step % 2 ? red : rose,
        );
      }
    }
    box(out, 'lime', [-6.25, y0, -11.85], [6.25, y0 + 0.12, -7.6], trim);
  }
  for (const side of [-1, 1]) {
    const xa = side < 0 ? -9.1 : 3.6,
      xb = side < 0 ? -3.6 : 9.1;
    rotated(
      out,
      'sandstone',
      [31.8 + xa, 0.16, 57.7],
      [31.8 + xb, 10.1, 58.8],
      brick,
      turn,
      [33, 38.4],
    );
    if (tier)
      rotated(
        out,
        'pink',
        [31.7 + xa, 10.1, 57.5],
        [31.9 + xb, 10.34, 59.0],
        trim,
        turn,
        [33, 38.4],
      );
  }
  rotated(out, 'lime', [23, 0, 50], [42, 0.28, 59], court, turn, [33, 38.4]);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
