import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_granite', roughness: 0.94 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  inside: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
};
const { axis, front, grades, plan } = controls;
const { foundation, body, crown } = plan;
const tau = Math.PI * 2;
const granite = rgb('a19a84'),
  dark = rgb('585447'),
  shade = rgb('746d59');
const mix = (a, b, x) => a + (b - a) * x;
const tint = (c, x) => c.map((n) => n * x);
const H = (x, y, z) => [
  x * axis[0] +
    z * front[0] +
    (body.lean[0] * Math.max(0, y - foundation.top)) / (crown.top - foundation.top),
  y,
  x * axis[1] +
    z * front[1] +
    (body.lean[1] * Math.max(0, y - foundation.top)) / (crown.top - foundation.top),
];
const R = (a, y, r) => H(Math.sin(a) * r, y, Math.cos(a) * r);
const face = (out, k, a, b, c, d, color) =>
  quad4(out, k, H(...a), H(...b), H(...c), H(...d), color);
const rockTone = (row, part) =>
  0.96 +
  0.091 * Math.sin(row * 11.847 + part * 4.519) +
  0.041 * Math.cos(row * 4.73 + part * 7.252);

function atGround(u, v) {
  const [x, , z] = H(u, 0, v),
    i = Math.floor(x + 12),
    j = Math.floor(z + 12);
  return mix(
    mix(grades[j][i], grades[j][i + 1], x + 12 - i),
    mix(grades[j + 1][i], grades[j + 1][i + 1], x + 12 - i),
    z + 12 - j,
  );
}

function block(out, slot, left, right, lo, hi, near, far, color) {
  const a = [left, lo, near],
    b = [right, lo, near],
    c = [right, lo, far],
    d = [left, lo, far];
  const A = [left, hi, near],
    B = [right, hi, near],
    C = [right, hi, far],
    D = [left, hi, far];
  face(out, slot, d, c, C, D, color);
  face(out, slot, b, a, A, B, tint(color, 0.96));
  face(out, slot, a, d, D, A, tint(color, 0.93));
  face(out, slot, c, b, B, C, tint(color, 0.94));
  face(out, slot, A, D, C, B, tint(color, 1.035));
  face(out, slot, a, b, c, d, tint(color, 0.86));
}

function stylobate(out, level) {
  const b = foundation.half;
  const corners = [
    [-b, b],
    [b, b],
    [b, -b],
    [-b, -b],
  ];
  const rockBottom = (x, z) => Math.min(foundation.bottom - 0.12, atGround(x, z) - 0.19);
  for (let edge = 0; edge < 4; edge++) {
    const a = corners[edge],
      s = corners[(edge + 1) % 4];
    const parts = level === 0 ? 1 : 3;
    const breaks = parts === 1 ? [0, 1] : [0, 0.339, 0.673, 1];
    for (let j = 0; j < parts; j++) {
      const u = breaks[j],
        v = breaks[j + 1],
        x = mix(a[0], s[0], u),
        z = mix(a[1], s[1], u),
        xx = mix(a[0], s[0], v),
        zz = mix(a[1], s[1], v);
      const t = rockTone(edge, j);
      face(
        out,
        'base',
        [x, rockBottom(x, z), z],
        [xx, rockBottom(xx, zz), zz],
        [xx, foundation.top - 0.018, zz],
        [x, foundation.top - 0.018, z],
        tint(granite, t),
      );
      if (level > 0 && j > 0) {
        const d = 0.003,
          b1 = x * 0.997,
          b2 = z * 0.997;
        face(
          out,
          'inside',
          [b1 - d, foundation.bottom, b2 + d],
          [b1 + d, foundation.bottom, b2 - d],
          [b1 + d, foundation.top - 0.04, b2 - d],
          [b1 - d, foundation.top - 0.04, b2 + d],
          dark,
        );
      }
    }
  }
  face(
    out,
    'base',
    [-b, foundation.top, -b],
    [-b, foundation.top, b],
    [b, foundation.top, b],
    [b, foundation.top, -b],
    tint(granite, 1.04),
  );
}

function radius(k) {
  const i = body.profile.findIndex(([n]) => n >= k);
  if (i === 0) return body.profile[0][1];
  const [a, low] = body.profile[i - 1],
    [b, high] = body.profile[i];
  return mix(low, high, (k - a) / (b - a));
}
const yAt = (k) => mix(foundation.top, body.top, k / body.courses);

function course(out, level, row) {
  const hole = row >= body.window.first && row < body.window.last;
  const r0 = radius(row),
    r1 = radius(row + 1),
    y0 = yAt(row),
    y1 = yAt(row + 1);
  const cut0 = hole ? Math.asin(body.window.half / r0) : 0,
    cut1 = hole ? Math.asin(body.window.half / r1) : 0;
  const n =
    level === 0 ? 12 : level === 1 ? (row < 14 ? 15 : 12) : row < 11 ? 16 : row < 19 ? 14 : 12;
  const offset = hole ? 0 : (((row % 2) * tau) / n) * 0.52 + Math.sin(row * 2.87) * 0.045;
  const offsetPoint = (fraction, index) =>
    fraction +
    (index === 0 || index === n || level === 0
      ? 0
      : (0.19 / n) * Math.sin(row * 16.81 + index * 3.38));
  for (let i = 0; i < n; i++) {
    const p = offsetPoint(i / n, i),
      q = offsetPoint((i + 1) / n, i + 1);
    const at = (f, h, min, max) => mix(min, max, f) + offset + h;
    const angular = (f, h, up) => at(f, h, up ? cut1 : cut0, tau - (up ? cut1 : cut0));
    const stone = tint(granite, rockTone(row, i));
    if (level === 0) {
      quad4(
        out,
        'granite',
        R(angular(p, 0, false), y0, r0),
        R(angular(q, 0, false), y0, r0),
        R(angular(q, 0, true), y1, r1),
        R(angular(p, 0, true), y1, r1),
        stone,
      );
      continue;
    }

    const bevel = level === 1 ? 0.022 : level === 2 ? 0.03 : 0.041;
    const a = R(angular(p, 0, false), y0, r0 - 0.029),
      b = R(angular(q, 0, false), y0, r0 - 0.029),
      c = R(angular(q, 0, true), y1, r1 - 0.029),
      d = R(angular(p, 0, true), y1, r1 - 0.029);
    const left = hole && i === 0 ? 0 : (bevel / r0) * 0.78,
      right = hole && i === n - 1 ? 0 : (bevel / r0) * 0.78;
    const bulge = 0.007 + 0.017 * Math.sin(i * 5.31 + row * 2.94);
    const A = R(angular(p, left, false), y0 + bevel * 0.62, r0 + bulge),
      B = R(angular(q, -right, false), y0 + bevel * 0.62, r0 + bulge),
      C = R(angular(q, -right, true), y1 - bevel * 0.67, r1 + bulge),
      D = R(angular(p, left, true), y1 - bevel * 0.67, r1 + bulge);
    quad4(out, 'granite', A, B, C, D, stone);
    quad4(out, 'granite', a, b, B, A, tint(stone, 0.92));
    quad4(out, 'granite', D, C, c, d, tint(stone, 1.06));
    if (level > 1) {
      quad4(out, 'granite', a, A, D, d, tint(stone, 0.935));
      quad4(out, 'granite', B, b, c, C, tint(stone, 0.88));
    }
  }
}

function stoneBehindJoints(out, level, row) {
  const r0 = radius(row) - 0.113,
    r1 = radius(row + 1) - 0.113;
  const y0 = yAt(row) - 0.001,
    y1 = yAt(row + 1) + 0.001;
  const hole = row >= body.window.first && row < body.window.last;
  const a = hole ? Math.asin(body.window.half / r0) : 0,
    b = hole ? Math.asin(body.window.half / r1) : 0;
  const sides = level === 1 ? 14 : 20;
  for (let i = 0; i < sides; i++) {
    const p = i / sides,
      q = (i + 1) / sides;
    quad4(
      out,
      'inside',
      R(mix(a, tau - a, p), y0, r0),
      R(mix(a, tau - a, q), y0, r0),
      R(mix(b, tau - b, q), y1, r1),
      R(mix(b, tau - b, p), y1, r1),
      tint(shade, 0.79),
    );
  }
}

function aperture(out, level) {
  const { half, first, last } = body.window;
  const y0 = yAt(first),
    y1 = yAt(last),
    a = radius(first),
    b = radius(last),
    frontZ = (r) => Math.sqrt(r * r - half * half),
    bottomZ = frontZ(a),
    topZ = frontZ(b),
    cavity = 0.49;
  const color = tint(granite, 0.97);
  face(
    out,
    'dressed',
    [-half, y0, cavity],
    [-half, y0, bottomZ],
    [half, y0, bottomZ],
    [half, y0, cavity],
    color,
  );
  face(
    out,
    'dressed',
    [-half, y1, topZ],
    [-half, y1, cavity],
    [half, y1, cavity],
    [half, y1, topZ],
    tint(color, 0.77),
  );
  face(
    out,
    'dressed',
    [-half, y0, bottomZ],
    [-half, y0, cavity],
    [-half, y1, cavity],
    [-half, y1, topZ],
    tint(color, 0.87),
  );
  face(
    out,
    'dressed',
    [half, y0, cavity],
    [half, y0, bottomZ],
    [half, y1, topZ],
    [half, y1, cavity],
    tint(color, 0.8),
  );
  if (level > 0) {
    for (const side of [-1, 1]) {
      const x = side * half,
        z = side < 0 ? bottomZ - 0.002 : bottomZ - 0.025;
      const a = [x - side * 0.025, y0, z],
        b = [x + side * 0.092, y0, z],
        c = [x + side * 0.083, y1, topZ + 0.028],
        d = [x - side * 0.019, y1, topZ + 0.028];
      face(out, 'dressed', ...(side > 0 ? [a, b, c, d] : [b, a, d, c]), tint(color, 1.04));
    }
  }
}

function cylindricalInterior(out, level) {
  const low = yAt(body.window.first),
    top = body.top + 0.065;
  const sides = [8, 12, 16, 20][level];
  for (let i = 0; i < sides; i++) {
    const a = (tau * i) / sides,
      b = (tau * (i + 1)) / sides;
    tri(
      out,
      'inside',
      H(0, low - 0.015, 0),
      R(a, low - 0.015, 0.89),
      R(b, low - 0.015, 0.89),
      dark,
    );
    if (i === 0 || i === sides - 1) continue;
    const tone = tint(shade, 0.82 + 0.078 * Math.sin(i * 6));
    quad4(
      out,
      'inside',
      R(b, low, 0.91),
      R(a, low, 0.91),
      R(a, top, 1.056),
      R(b, top, 1.056),
      tone,
    );
  }
  const r = body.profile.at(-1)[1];
  for (let i = 0; i < sides; i++) {
    const a = (tau * i) / sides,
      b = (tau * (i + 1)) / sides;
    quad4(
      out,
      'dressed',
      R(a, body.top, r),
      R(b, body.top, r),
      R(b, body.top, 1.01),
      R(a, body.top, 1.01),
      granite,
    );
  }
}

function upperStoneCollar(out, level) {
  const { half, tier, top, beamWidth } = crown;
  for (const [i, y] of [body.top, tier].entries()) {
    const y1 = i ? top : tier + 0.006;
    const over = i ? 0.072 : 0.018,
      short = half - beamWidth;
    const c = tint(granite, i ? 1.01 : 0.94);
    block(out, 'dressed', -half - over, half + over, y, y1, short, half, c);
    block(out, 'dressed', -half - over, half + over, y, y1, -half, -short, c);
    block(
      out,
      'dressed',
      short,
      half,
      y + 0.008,
      y1 - 0.01,
      -short - 0.02,
      short + 0.02,
      tint(c, 0.97),
    );
    block(
      out,
      'dressed',
      -half,
      -short,
      y + 0.008,
      y1 - 0.01,
      -short - 0.02,
      short + 0.02,
      tint(c, 0.99),
    );
  }
  if (level > 0) {
    const a = body.insideBeams;
    for (const [i, [y, angle]] of a.entries()) {
      const r = radius(((y - foundation.top) / (body.top - foundation.top)) * body.courses);
      const width = 0.16;
      if (i % 2 === 0) {
        for (const s of [-1, 1])
          block(
            out,
            'dressed',
            angle - width,
            angle + width,
            y - 0.095,
            y + 0.118,
            s > 0 ? r - 0.13 : -r - 0.13,
            s > 0 ? r + 0.13 : -r + 0.13,
            tint(granite, 0.91),
          );
      } else {
        for (const s of [-1, 1])
          block(
            out,
            'dressed',
            s > 0 ? r - 0.14 : -r - 0.13,
            s > 0 ? r + 0.13 : -r + 0.14,
            y - 0.093,
            y + 0.108,
            angle - width,
            angle + width,
            tint(granite, 0.93),
          );
      }
    }
    block(
      out,
      'dressed',
      -1.11,
      1.08,
      body.top - 0.18,
      body.top + 0.036,
      -0.153,
      0.143,
      tint(granite, 0.89),
    );
  }
}

function build(out, level) {
  stylobate(out, level);
  for (let row = 0; row < body.courses; row++) {
    if (level > 0) stoneBehindJoints(out, level, row);
    course(out, level, row);
  }
  aperture(out, level);
  cylindricalInterior(out, level);
  upperStoneCollar(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
