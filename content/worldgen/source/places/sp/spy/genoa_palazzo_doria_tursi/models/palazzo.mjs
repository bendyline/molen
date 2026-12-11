import {
  beam,
  loft,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_marble', roughness: 0.84 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.89 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.54 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
};
const beige = rgb('c7b29b'),
  blush = rgb('c6a793'),
  apricot = rgb('d3b499'),
  cream = rgb('e3dac9');
const shadow = rgb('625d54'),
  roof = rgb('565a5c'),
  shutters = rgb('65736a'),
  glass = rgb('718789');
const [left, right, front, back] = [-19.04, 19.04, site.outline[0][1], 30.74];
const [courtLeft, courtRight, courtFront, courtBack] = [-6.4, 6.38, -10.25, 10.9];
const eave = 21.7;
const pale = rgb('d3c5ae');

function face(out, slot, vertices, color, target) {
  if (normalFor(...vertices).reduce((sum, v, i) => sum + v * target[i], 0) < 0) vertices.reverse();
  quad(out, slot, vertices, normalFor(...vertices), color);
}
function wall(origin, axis, normal) {
  return {
    at: (u, y, d = 0) => [
      origin[0] + axis[0] * u + normal[0] * d,
      y,
      origin[1] + axis[1] * u + normal[1] * d,
    ],
    normal: [normal[0], 0, normal[1]],
  };
}
function panel(out, w, slot, left, right, bottom, top, depth, color) {
  const { at } = w;
  face(
    out,
    slot,
    [
      at(left, bottom, depth),
      at(right, bottom, depth),
      at(right, top, depth),
      at(left, top, depth),
    ],
    color,
    w.normal,
  );
}
function rail(out, w, slot, a, b, y, d, width, height, color) {
  beam(out, slot, w.at(a, y, d), w.at(b, y, d), height, width, color);
}
function post(out, w, slot, x, a, b, d, width, depth, color) {
  beam(out, slot, w.at(x, a, d), w.at(x, b, d), width, depth, color);
}
function arch(out, w, slot, x, half, spring, rise, top, depth, tint, steps, reveal = 0) {
  const p = (i, d) =>
    w.at(
      x + half * Math.cos((Math.PI * i) / steps),
      spring + rise * Math.sin((Math.PI * i) / steps),
      d,
    );
  for (let i = 0; i < steps; i++) {
    const a = p(i, depth),
      b = p(i + 1, depth);
    face(out, slot, [a, b, [b[0], top, b[2]], [a[0], top, a[2]]], tint, w.normal);
    if (reveal)
      face(out, 'trim', [a, b, p(i + 1, depth - reveal), p(i, depth - reveal)], cream, [0, -1, 0]);
  }
}
function col(out, w, x, low, high, d, r, detail) {
  if (detail <= 1) {
    post(out, w, 'trim', x, low, high, d, r * 1.86, r * 1.86, cream);
    return;
  }
  const p = w.at(x, 0, d);
  lathe(
    out,
    'trim',
    [p[0], p[2]],
    [
      [low, r * 1.35, r * 1.35],
      [low + 0.16, r, r],
      [high - 0.2, r * 0.86, r * 0.86],
      [high, r * 1.37, r * 1.37],
    ],
    detail === 3 ? 10 : 7,
    cream,
  );
}
function windowAt(out, w, c, y, width, height, detail, rich = false) {
  const a = c - width / 2,
    b = c + width / 2,
    top = y + height;
  panel(out, w, 'trim', a - 0.12, b + 0.12, y - 0.13, top + 0.15, 0.018, pale);
  panel(out, w, 'glass', a, b, y, top, 0.034, glass);
  for (const side of [-1, 1]) {
    const x = c + side * width * 0.4;
    panel(
      out,
      w,
      'wood',
      x - width * 0.22,
      x + width * 0.22,
      y + 0.035,
      top - 0.04,
      0.082,
      shutters,
    );
  }
  if (detail >= 2) {
    post(out, w, 'trim', c, y, top, 0.103, 0.052, 0.05, cream);
    for (const k of [0.32, 0.66])
      rail(out, w, 'trim', a, b, y + height * k, 0.103, 0.06, 0.055, cream);
    rail(out, w, 'trim', a - 0.15, b + 0.15, y - 0.12, 0.141, 0.22, 0.13, cream);
  }
  if (!rich) return;
  const widthTop = width * 0.73;
  const aTop = w.at(c - widthTop, top + 0.24, 0.18),
    cTop = w.at(c, top + 0.67, 0.2),
    bTop = w.at(c + widthTop, top + 0.24, 0.18);
  beam(out, 'trim', aTop, cTop, 0.11, 0.17, cream);
  beam(out, 'trim', cTop, bTop, 0.11, 0.17, cream);
  rail(out, w, 'trim', c - widthTop, c + widthTop, top + 0.17, 0.128, 0.18, 0.105, cream);
  if (detail === 3)
    sphere(out, 'wall', w.at(c, top + 0.34, 0.122), [0.155, 0.19, 0.102], beige, 6, 4);
}
const main = wall([0, front], [1, 0], [0, -1]);
function frontage(out, detail) {
  const half = 1.55,
    spring = 3.06;
  panel(out, main, 'wall', left, -half, -0.55, 7.05, 0, beige);
  panel(out, main, 'wall', half, right, -0.55, 7.05, 0, beige);
  arch(out, main, 'wall', 0, half, spring, 1.46, 7.05, 0, beige, [5, 8, 12, 18][detail], 0.28);
  panel(out, main, 'wall', left, right, 7.05, eave, 0, blush);
  for (const y of [6.82, 7.12, 12.42, 17.8, 20.92, 21.55])
    rail(out, main, 'trim', left, right, y, 0.1, y > 20 ? 0.52 : 0.25, y > 20 ? 0.29 : 0.16, cream);
  for (const [a, b] of [
    [left, -half],
    [half, right],
  ])
    rail(out, main, 'trim', a, b, 1.1, 0.1, 0.25, 0.16, cream);
  for (const x of [-2.14, 2.14]) col(out, main, x, 0.08, 4.96, 0.24, 0.32, detail);
  rail(out, main, 'trim', -2.65, 2.65, 5.08, 0.22, 0.55, 0.36, cream);
  panel(out, main, 'trim', -0.61, 0.61, 5.41, 6.51, 0.21, cream);
  if (detail >= 2) {
    for (const x of [-0.86, 0.86])
      sphere(out, 'trim', main.at(x, 5.89, 0.27), [0.27, 0.46, 0.22], cream, 8, 5);
    for (let i = 1; i < 11; i++)
      rail(out, main, 'wall', left + 0.06, -2.56, i * 0.53, 0.045, 0.105, 0.025, pale);
    for (let i = 1; i < 11; i++)
      rail(out, main, 'wall', 2.56, right - 0.06, i * 0.53, 0.045, 0.105, 0.025, pale);
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 3.91;
    if (i !== 0) windowAt(out, main, x, 2.22, 1.22, 2.57, detail, detail >= 1);
    windowAt(out, main, x, 8.18, 1.46, 3.12, detail, detail >= 1);
    windowAt(out, main, x, 13.43, 1.49, 3.18, detail, detail >= 1);
    if (detail >= 1) windowAt(out, main, x, 18.68, 0.86, 1.12, detail);
    if (i < 4) post(out, main, 'trim', x + 1.96, 7.27, 20.26, 0.08, 0.28, 0.19, cream);
  }
}
function hip(out, a, b, c, d, y, crest, alongX) {
  const dx = alongX ? 2.3 : (b - a) * 0.445,
    dz = alongX ? (d - c) * 0.46 : 2.6;
  const ring = (x0, x1, z0, z1, y) => [
    [x0, y, z0],
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
  ];
  loft(out, 'slate', [ring(a, b, c, d, y), ring(a + dx, b - dx, c + dz, d - dz, crest)], roof);
}
function envelopes(out, detail) {
  for (const side of [-1, 1]) {
    const edge = side < 0 ? left : right,
      w = wall([edge, 0], [0, 1], [side, 0]);
    panel(out, w, 'wall', front, back, -0.55, eave, 0, beige);
    for (const y of [7.12, 12.45, 17.8, 21.53])
      rail(out, w, 'trim', front, back, y, 0.02, 0.13, 0.15, pale);
    for (let j = 0; j < 11; j++) {
      const z = -27 + j * 5.45;
      for (const y of [8.38, 13.3, 18.55])
        windowAt(out, w, z, y, 1.19, y > 18 ? 1.04 : 2.44, detail >= 2 ? 1 : 0);
    }
    const [lo, hi] = side < 0 ? [left, -9.82] : [9.84, right];
    box(out, 'wall', [lo, 14.1, back], [hi, eave, 32.06], beige);
    hip(out, lo - 0.08, hi + 0.08, 28.0, 32.15, eave, 23.15, true);
  }
  const far = wall([0, back], [1, 0], [0, 1]);
  panel(out, far, 'wall', left, right, 14.1, eave, 0, beige);
  for (let i = -3; i <= 3; i++) {
    windowAt(out, far, i * 4.65, 17.18, 1.23, 2.42, detail >= 2 ? 1 : 0);
  }
  hip(out, left - 0.14, right + 0.14, front - 0.16, courtFront - 0.08, eave, 26.14, true);
  hip(out, left - 0.13, right + 0.13, courtBack + 0.07, back + 0.14, eave, 25.18, true);
  hip(out, left - 0.12, courtLeft - 0.05, courtFront, courtBack, eave, 24.26, false);
  hip(out, courtRight + 0.05, right + 0.12, courtFront, courtBack, eave, 24.26, false);
}
function courtyard(out, detail) {
  const levels = [5.68, 12.31];
  const walls = [
    [wall([0, courtFront], [1, 0], [0, 1]), courtLeft, courtRight, 3],
    [wall([0, courtBack], [1, 0], [0, -1]), courtLeft, courtRight, 3],
    [wall([courtLeft, 0], [0, 1], [1, 0]), courtFront, courtBack, 5],
    [wall([courtRight, 0], [0, 1], [-1, 0]), courtFront, courtBack, 5],
  ];
  for (const [index, [w, a, b, bays]] of walls.entries()) {
    const step = (b - a) / bays;
    for (const [level, y] of levels.entries()) {
      const height = level === 0 ? 6.45 : 5.16,
        spring = y + (level === 0 ? 3.12 : 2.84);
      rail(out, w, 'trim', a, b, y + 0.03, -0.46, 0.94, 0.21, cream);
      if (level === 1) {
        const sections =
          index === 1
            ? [
                [a, -2.02],
                [2.02, b],
              ]
            : [[a, b]];
        for (const [u0, u1] of sections)
          rail(out, w, 'trim', u0, u1, y + 1.05, 0.065, 0.19, 0.17, cream);
      }
      for (let j = 0; j < bays; j++) {
        const x = a + j * step,
          mid = x + step * 0.5;
        const openEntry = index === 0 && j === 1 && level === 0;
        const openStair = index === 1 && j === 1 && level === 0;
        if (!openEntry && !openStair) {
          const wallStart = j === 0 ? x - 1.5 : x,
            wallEnd = j === bays - 1 ? x + step + 1.5 : x + step;
          panel(
            out,
            w,
            'plaster',
            wallStart,
            wallEnd,
            y - 0.25,
            y + height,
            -1.48,
            level === 0 ? blush : apricot,
          );
        }
        arch(
          out,
          w,
          'plaster',
          mid,
          step * 0.5,
          spring,
          1.82,
          y + height,
          0,
          level === 0 ? blush : cream,
          detail <= 1 ? 5 : detail === 2 ? 10 : 14,
          detail >= 2 ? 0.42 : 0,
        );
        if (j > 0 || index < 2) col(out, w, x, y, spring, 0.046, 0.22, detail);
        if (j === bays - 1 && index < 2) col(out, w, x + step, y, spring, 0.046, 0.22, detail);
        if (level === 1 && detail >= 2)
          for (let n = 1; n <= 6; n++) {
            const u = x + (n * step) / 7;
            if (index !== 1 || Math.abs(u) > 2.02)
              post(out, w, 'trim', u, y + 0.15, y + 1.0, 0.065, 0.094, 0.094, cream);
          }
      }
      rail(out, w, 'trim', a, b, y + height, 0.06, 0.16, 0.14, cream);
    }
    panel(out, w, 'plaster', a, b, 17.47, eave, 0, apricot);
    for (let j = 0; j < bays; j++)
      windowAt(out, w, a + (j + 0.5) * step, 18.27, 0.98, 1.48, detail >= 2 ? 1 : 0);
  }
  box(out, 'wall', [-8.05, 5.3, -11.88], [8.04, 5.68, 12.49], pale);
  const stepCount = detail <= 1 ? 9 : 34;
  const going = (courtBack - 1.8) / stepCount;
  for (let i = 0; i < stepCount; i++) {
    const z = 1.8 + i * going,
      y = 5.68 + ((12.31 - 5.68) * (i + 1)) / stepCount;
    box(out, 'trim', [-2, 5.67, z], [2, y, z + going], pale);
  }
  const passageEnd = courtFront - 0.02;
  const entryY = (z) => 0.17 + ((z - front) / (passageEnd - front)) * (5.68 - 0.17);
  const segments = detail <= 1 ? 10 : 31;
  for (let i = 0; i < segments; i++) {
    const z = front + ((passageEnd - front) * i) / segments,
      z1 = front + ((passageEnd - front) * (i + 1)) / segments;
    box(out, 'trim', [-1.55, -0.1, z], [1.55, entryY(z1), z1], pale);
  }
  for (const x of [-1.55, 1.55])
    face(
      out,
      'plaster',
      [
        [x, 0.1, front],
        [x, 5.62, passageEnd],
        [x, 8.79, passageEnd],
        [x, 3.26, front],
      ],
      beige,
      [-Math.sign(x), 0, 0],
    );
  const vaultSteps = detail <= 1 ? 5 : 12;
  const section = (i, z, y) => [
    1.55 * Math.cos((Math.PI * i) / vaultSteps),
    y + 1.18 * Math.sin((Math.PI * i) / vaultSteps),
    z,
  ];
  for (let i = 0; i < vaultSteps; i++) {
    face(
      out,
      'plaster',
      [
        section(i, front, 3.26),
        section(i + 1, front, 3.26),
        section(i + 1, passageEnd, 8.79),
        section(i, passageEnd, 8.79),
      ],
      pale,
      [0, -1, 0],
    );
  }
}
function clock(out, detail) {
  const w = wall([0, courtBack + 0.11], [1, 0], [0, -1]);
  box(out, 'trim', [-0.96, 21.32, courtBack + 0.1], [0.96, 25.42, courtBack + 1.25], cream);
  for (const x of [-1, 1])
    beam(out, 'trim', w.at(x * 0.92, 25.33, 0.21), w.at(0, 25.93, 0.19), 0.2, 0.23, cream);
  panel(out, w, 'glass', -0.24, 0.24, 24.1, 25.02, 0.049, shadow);
  const n = detail >= 2 ? 20 : 8;
  const disc = (i) =>
    w.at(
      0.47 * Math.cos((Math.PI * 2 * i) / n),
      23.25 + 0.47 * Math.sin((Math.PI * 2 * i) / n),
      0.075,
    );
  for (let i = 0; i < n; i++) {
    const vertices = [w.at(0, 23.25, 0.075), disc(i + 1), disc(i)];
    out.addTriangle(
      'trim',
      'palette:#ffffff',
      vertices,
      w.normal,
      [
        [0.5, 0.5],
        [0.6, 0.6],
        [0.4, 0.6],
      ],
      cream,
    );
  }
  if (detail >= 1)
    for (const [x, y] of [
      [0.19, 0.13],
      [-0.05, 0.34],
    ])
      beam(out, 'metal', w.at(0, 23.25, 0.131), w.at(x, 23.25 + y, 0.131), 0.035, 0.025, shadow);
}

function build(out, detail) {
  frontage(out, detail);
  envelopes(out, detail);
  courtyard(out, detail);
  clock(out, detail);
}
export function buildSkyline(out) {
  for (const [a, b, c, d] of [
    [left, right, front, courtFront],
    [left, right, courtBack, back],
    [left, courtLeft, courtFront, courtBack],
    [courtRight, right, courtFront, courtBack],
  ]) {
    box(out, 'wall', [a, -0.55, c], [b, eave, d], beige);
    hip(out, a, b, c, d, eave, 24.4, b - a > d - c);
  }
  for (const y of [7.12, 12.42, 17.8, 21.55])
    rail(out, main, 'trim', left, right, y, 0.03, 0.17, 0.19, cream);
  for (let i = -4; i <= 4; i++)
    for (const y of [2.22, 8.18, 13.43])
      panel(out, main, 'glass', i * 3.91 - 0.6, i * 3.91 + 0.6, y, y + 2.59, 0.014, shutters);
  box(out, 'wall', [-8.05, 5.3, -11.88], [8.04, 5.68, 12.49], pale);
  clock(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
