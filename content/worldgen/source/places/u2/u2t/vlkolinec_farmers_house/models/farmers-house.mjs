import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const color = palette({
  white: 'e4dfcf',
  chalk: 'ede8d9',
  weatheredWhite: 'd6cebb',
  joint: 'c3bcad',
  plinth: '79504e',
  roseStone: '926661',
  frame: '71463e',
  trim: 'd8d0ba',
  door: '503c32',
  glass: '566062',
  gable: '4f5151',
  gableDark: '444547',
  shake: '85817d',
  weatheredShake: '98948d',
  grayShake: '797977',
  darkLip: '5a5753',
  stone: 'aba394',
  planter: '763d3f',
  leaf: '637149',
  flower: '953d43',
});
export const surfaces = {
  limewood: surface('wall', 'wood_plain', 0.98),
  foundation: surface('foundation', 'stone_limestone_weathered', 0.98),
  gable: surface('wall', 'wood_vertical', 0.97),
  roof: surface('roof', 'wood_plain', 0.96),
  trim: surface('trim', 'wood_plain', 0.88),
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.59 },
  flowers: { slot: 'trim', localRef: 'palette:#d8d0ba', roughness: 0.94 },
};
const [length, width] = site.dimensions.map((n) => n / 2);
const eaves = 2.54;
const ridge = 5.31;
const rotate = ([x, y, z]) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];
const world = ([x, y, z]) => rotate([x, y + site.floor, z]);
const draw = (out, slot, p, normal, tint) => face(out, slot, p.map(world), rotate(normal), tint);
const ring = (x, X, z, Z, y) => [
  [x, y, Z],
  [X, y, Z],
  [X, y, z],
  [x, y, z],
];
const box = (out, slot, x, X, z, Z, y, Y, tint) =>
  loft(
    out,
    slot,
    [ring(x, X, z, Z, y), ring(x, X, z, Z, Y)].map((row) => row.map(world)),
    tint,
  );

function foundation(out, tier) {
  const shape = ring(-length, length, -width, width, 0);
  const order = [3, 2, 1, 0];
  const feet = shape.map(([x, , z], i) => rotate([x, site.foundationBottom[order[i]], z]));
  loft(out, 'foundation', [feet, shape.map(world)], color.plinth);
  if (tier < 2) return;
  const slab = shape.map(([x, , z], i) => [x, site.groundAtCorners[order[i]] - site.floor, z]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const a = slab[i],
      b = slab[j];
    const facing = [
      [0, 0, 1],
      [1, 0, 0],
      [0, 0, -1],
      [-1, 0, 0],
    ][i];
    for (let k = 0; k < 14; k++) {
      const along = (ratio) => a.map((v, ax) => mix(v, b[ax], ratio) + facing[ax] * 0.013);
      const p = along((k + 0.08) / 14),
        q = along((k + 0.92) / 14);
      const pt = (v, y) => [v[0], y, v[2]];
      draw(
        out,
        'foundation',
        [
          pt(p, Math.min(-0.066, p[1] - 0.02)),
          pt(q, Math.min(-0.071, q[1] - 0.04)),
          pt(q, Math.min(-0.027, q[1] + 0.18)),
          pt(p, Math.min(-0.019, p[1] + 0.12)),
        ],
        facing,
        k % 4 === 1 ? color.roseStone : color.plinth,
      );
    }
  }
}

const frontWindow = { u: -0.1, half: 0.49, low: 0.86, high: 1.93 };
const courtWindows = [
  { u: -2.84, half: 0.42, low: 0.94, high: 1.95 },
  { u: 0.92, half: 0.484, low: 0.023, high: 1.98, door: true },
  { u: 3.44, half: 0.44, low: 0.87, high: 1.9 },
];
const backWindows = [
  { u: -1.13, half: 0.39, low: 1.02, high: 1.94 },
  { u: 2.77, half: 0.395, low: 0.94, high: 1.93 },
];
const facade = (out, slot, wall, left, right, low, high, offset, tint) =>
  draw(
    out,
    slot,
    [
      wall.at(left, low, offset),
      wall.at(right, low, offset),
      wall.at(right, high, offset),
      wall.at(left, high, offset),
    ],
    wall.normal,
    tint,
  );
const makeWall = (half, normal, at, cuts) => ({ half, normal, at, cuts });
const walls = [
  makeWall(width, [1, 0, 0], (z, y, d) => [length + d, y, z], [frontWindow]),
  makeWall(length, [0, 0, -1], (x, y, d) => [x, y, -width - d], courtWindows),
  makeWall(length, [0, 0, 1], (x, y, d) => [x, y, width + d], backWindows),
  makeWall(width, [-1, 0, 0], (z, y, d) => [-length - d, y, z], []),
];

function logFace(out, wall, tier) {
  const count = [6, 9, 12, 13][tier];
  const courses = Array.from({ length: count + 1 }, (_, i) => (i * eaves) / count);
  for (const opening of wall.cuts) courses.push(opening.low, opening.high);
  const breaks = [...new Set(courses)].sort((a, b) => a - b);
  const tones = [color.white, color.chalk, color.white, color.weatheredWhite, color.white];
  for (let i = 1; i < breaks.length; i++) {
    const bottom = breaks[i - 1],
      top = breaks[i];
    const index = Math.floor(((top + bottom) * count) / (2 * eaves));
    const offset = index % 3 === 1 ? 0.011 : 0.023;
    const gaps = wall.cuts.filter((c) => c.low < top - 1e-6 && c.high > bottom + 1e-6);
    let cursor = -wall.half;
    for (const hit of gaps) {
      facade(
        out,
        'limewood',
        wall,
        cursor,
        hit.u - hit.half,
        bottom,
        top,
        offset,
        tones[index % 5],
      );
      cursor = hit.u + hit.half;
    }
    facade(out, 'limewood', wall, cursor, wall.half, bottom, top, offset, tones[index % 5]);
    if (tier >= 2 && top - bottom > 0.13) {
      const next = (gap) => {
        facade(
          out,
          'limewood',
          wall,
          cursor,
          gap,
          bottom,
          bottom + 0.011,
          offset + 0.0008,
          color.joint,
        );
      };
      cursor = -wall.half;
      for (const cut of gaps) {
        next(cut.u - cut.half);
        cursor = cut.u + cut.half;
      }
      next(wall.half);
    }
  }
  for (const { u, half, low, high, door } of wall.cuts) {
    const l = u - half,
      r = u + half;
    facade(
      out,
      door ? 'trim' : 'glass',
      wall,
      l,
      r,
      low,
      high,
      -0.165,
      door ? color.door : color.glass,
    );
    const frames = [
      [l - 0.103, l + 0.044, low - 0.079, high + 0.077],
      [r - 0.044, r + 0.103, low - 0.079, high + 0.077],
      [l, r, high - 0.028, high + 0.077],
      [l, r, low - 0.079, low + 0.024],
    ];
    for (const [lo, hi, y, Y] of frames)
      facade(out, 'trim', wall, lo, hi, y, Y, 0.031, color.frame);
    for (const [p, q, normal] of [
      [l, r, [0, 1, 0]],
      [r, l, [0, -1, 0]],
    ]) {
      const y = p === l ? low : high;
      draw(
        out,
        'trim',
        [wall.at(p, y, 0.022), wall.at(q, y, 0.022), wall.at(q, y, -0.166), wall.at(p, y, -0.166)],
        normal,
        color.weatheredWhite,
      );
    }
    for (const [z, sign] of [
      [l, 1],
      [r, -1],
    ]) {
      draw(
        out,
        'trim',
        [
          wall.at(z, low, 0.023),
          wall.at(z, high, 0.023),
          wall.at(z, high, -0.166),
          wall.at(z, low, -0.166),
        ],
        [wall.normal[2] * sign, 0, -wall.normal[0] * sign],
        color.weatheredWhite,
      );
    }
    if (door) {
      facade(out, 'trim', wall, u + 0.3, u + 0.357, 1.01, 1.07, -0.155, color.trim);
    } else {
      const thickness = 0.026;
      facade(
        out,
        'trim',
        wall,
        u - thickness,
        u + thickness,
        low + 0.02,
        high - 0.02,
        -0.105,
        color.trim,
      );
      const m = mix(low, high, 0.59);
      facade(out, 'trim', wall, l + 0.025, r - 0.025, m - 0.026, m + 0.026, -0.105, color.trim);
      if (tier >= 2) {
        for (const side of [-1, 1]) {
          const a = u + side * 0.47 * half;
          facade(
            out,
            'trim',
            wall,
            a - 0.013,
            a + 0.013,
            low + 0.015,
            high - 0.012,
            -0.121,
            color.trim,
          );
        }
      }
    }
  }
}

function wallsAndCorners(out, tier) {
  box(
    out,
    'trim',
    -length + 0.225,
    length - 0.225,
    -width + 0.225,
    width - 0.225,
    0.007,
    eaves - 0.016,
    color.door,
  );
  for (const wall of walls) logFace(out, wall, tier);
  if (tier < 1) return;
  const n = tier === 1 ? 6 : 11;
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      for (let i = 0; i < n; i++) {
        const y = (eaves * (i + 0.09)) / n;
        const top = (eaves * (i + 0.94)) / n;
        const cx = x * (length - 0.078),
          cz = z * (width - 0.079);
        const radius = i % 2 ? 0.074 : 0.114;
        const span = i % 2 ? 0.164 : 0.125;
        box(
          out,
          'limewood',
          cx - radius,
          cx + radius,
          cz - span,
          cz + span,
          y,
          top,
          i % 3 ? color.white : color.chalk,
        );
      }
}

function roof(out, tier) {
  const mid = 0.44;
  const rows =
    tier === 0 ? [0, 0.23, mid, 0.72, 1] : [0, 0.157, 0.299, mid, 0.579, 0.708, 0.845, 1];
  const end = (t) => mix(length + 0.62, length - 0.13, Math.min(1, t / mid));
  const border = (t) => mix(width + 0.49, 0.018, t);
  const height = (t) => mix(eaves, ridge, t);
  const shingles = [color.shake, color.grayShake, color.shake, color.weatheredShake, color.shake];
  const pieces = (a, b, c, d, normal, count, phase) => {
    draw(out, 'roof', [a, b, c, d], normal, color.darkLip);
    for (let i = 0; i < count; i++) {
      const l = (i + 0.029) / count,
        r = (i + 0.971) / count;
      const p = (from, to, t) =>
        from.map((v, j) => mix(v, to[j], t) + normal[j] * 0.006 + (j === 1 ? 0.004 : 0));
      const tint = shingles[(i * i + phase * 3 + i * phase) % 5];
      draw(out, 'roof', [p(a, b, l), p(a, b, r), p(d, c, r), p(d, c, l)], normal, tint);
    }
  };
  for (let k = 1; k < rows.length; k++) {
    const a = rows[k - 1],
      b = rows[k];
    const lip = k > 1 ? 0.032 : 0;
    const sideLip = b <= mid ? lip : 0;
    const lowX = end(a) + sideLip;
    const lowZ = border(a) + lip;
    for (const sign of [-1, 1]) {
      const z = sign * lowZ;
      const top = sign * border(b);
      const faces = [
        [-lowX, height(a), z],
        [lowX, height(a), z],
        [end(b), height(b), top],
        [-end(b), height(b), top],
      ];
      pieces(
        ...faces,
        [0, 0, sign],
        tier === 0 ? 1 : tier === 1 ? 6 : tier === 2 ? 22 : Math.ceil((2 * lowX) / 0.189),
        k + sign + 2,
      );
      if (lip > 0) {
        const inner = sign * border(a);
        draw(
          out,
          'roof',
          [
            [-lowX, height(a), z],
            [lowX, height(a), z],
            [end(a), height(a), inner],
            [-end(a), height(a), inner],
          ],
          [0, -1, 0],
          color.darkLip,
        );
      }
    }
    if (b <= mid)
      for (const sign of [-1, 1]) {
        const x = sign * lowX;
        const top = sign * end(b);
        pieces(
          [x, height(a), -lowZ],
          [x, height(a), lowZ],
          [top, height(b), border(b)],
          [top, height(b), -border(b)],
          [sign, 0, 0],
          tier === 0 ? 1 : tier === 1 ? 4 : tier === 2 ? 14 : Math.ceil((2 * lowZ) / 0.174),
          k + sign + 2,
        );
        if (sideLip > 0) {
          const inner = sign * end(a);
          draw(
            out,
            'roof',
            [
              [x, height(a), -lowZ],
              [x, height(a), lowZ],
              [inner, height(a), border(a)],
              [inner, height(a), -border(a)],
            ],
            [0, -1, 0],
            color.darkLip,
          );
        }
      }
  }
  for (const side of [-1, 1]) {
    const x = side * end(mid);
    const b = border(mid);
    const base = height(mid);
    draw(
      out,
      'gable',
      [
        [x, base, -b],
        [x, base, b],
        [x, ridge, 0],
      ],
      [side, 0, 0],
      color.gable,
    );
    if (tier === 0) continue;
    const count = tier === 1 ? 5 : 17;
    for (let i = 0; i < count; i++) {
      const l = mix(-b, b, (i + 0.025) / count),
        r = mix(-b, b, (i + 0.975) / count);
      const pt = (z, y) => [x + side * 0.012, y, z];
      const h = (z) => mix(ridge, base, Math.abs(z) / b);
      draw(
        out,
        'gable',
        [pt(l, base), pt(r, base), pt(r, h(r)), pt(l, h(l))],
        [side, 0, 0],
        i % 4 === 1 ? color.gableDark : color.gable,
      );
    }
  }
  box(
    out,
    'roof',
    -end(1) - 0.037,
    end(1) + 0.037,
    -0.042,
    0.042,
    ridge - 0.012,
    ridge + 0.044,
    color.grayShake,
  );
}

function details(out, tier) {
  const gap = site.gateGrade - site.floor;
  for (let i = 0; i < 3; i++) {
    const z = -width - 0.82 + i * 0.23;
    const y = mix(gap + 0.09, -0.012, (i + 1) / 3);
    box(out, 'foundation', 0.32, 1.54, z, z + 0.25, Math.min(gap - 0.33, y - 0.2), y, color.stone);
  }
  for (const z of [-0.68, 0.58]) {
    const x = length + 0.024;
    draw(
      out,
      'trim',
      [
        [x, 1.55, z],
        [x, 1.55, z + 0.16],
        [x, 1.76, z + 0.16],
        [x, 1.76, z],
      ],
      [1, 0, 0],
      color.trim,
    );
  }
  if (tier < 1) return;
  box(out, 'trim', length + 0.019, length + 0.167, -0.562, 0.35, 0.61, 0.757, color.planter);
  for (let i = 0; i < (tier === 1 ? 3 : 7); i++) {
    const z = -0.509 + i * (tier === 1 ? 0.3 : 0.122);
    const x = length + 0.092;
    draw(
      out,
      'flowers',
      [
        [x, 0.733, z - 0.068],
        [x + 0.029, 0.777, z + 0.078],
        [x - 0.01, 0.89, z - 0.023],
      ],
      [1, 0, 0],
      color.leaf,
    );
    if (tier >= 2)
      draw(
        out,
        'flowers',
        [
          [x + 0.042, 0.81, z - 0.049],
          [x + 0.083, 0.833, z + 0.047],
          [x + 0.045, 0.922, z + 0.038],
        ],
        [1, 0, 0],
        color.flower,
      );
  }
}
function build(out, tier) {
  foundation(out, tier);
  wallsAndCorners(out, tier);
  roof(out, tier);
  details(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
