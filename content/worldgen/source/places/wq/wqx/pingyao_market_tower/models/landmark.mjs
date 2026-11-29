import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.95 },
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.88 },
  painted: { slot: 'trim', graph: 'wood_plain', roughness: 0.85 },
  glazed: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.76 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  dark: { slot: 'door', graph: 'wood_plain', roughness: 0.98 },
};
const { axis, front, grades, plan } = controls;
const { passage, levels } = plan;
const roofJade = rgb('48736d'),
  roofGreen = rgb('536f4c'),
  roofGold = rgb('baa05e'),
  roofBlue = rgb('3b666d');
const paint = rgb('653d37'),
  paintLight = rgb('83534d'),
  muted = rgb('8b7d6a'),
  teal = rgb('446663');
const brick = rgb('72726d'),
  stone = rgb('a09b89'),
  plaster = rgb('766a55'),
  interior = rgb('383930');
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, x) => c.map((v) => v * x);
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const local = (u, v) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const plusV = (v) => facade(local(0, v), axis);
const minusV = (v) =>
  facade(
    local(0, v),
    axis.map((n) => -n),
  );
const plusU = (u) =>
  facade(
    local(u, 0),
    front.map((n) => -n),
  );
const minusU = (u) => facade(local(u, 0), front);
const q = (out, slot, a, b, c, d, c0) => quad4(out, slot, W(...a), W(...b), W(...c), W(...d), c0);
const box = (out, slot, x0, x1, y0, y1, z0, z1, c) =>
  fbox(out, slot, plusV(z1), x0, x1, y0, y1, z0 - z1, 0, c, { bottom: true });

function grade(u, v) {
  const [x, z] = local(u, v).map((n) => n + 18),
    i = Math.floor(x),
    j = Math.floor(z);
  return mix(
    mix(grades[j][i], grades[j][i + 1], x - i),
    mix(grades[j + 1][i], grades[j + 1][i + 1], x - i),
    z - j,
  );
}

function foundation(out, x0, x1, z0, z1, base) {
  const corners = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  for (let i = 0; i < corners.length; i++) {
    const [a, z] = corners[i],
      [b, v] = corners[(i + 1) % corners.length];
    const y = (x, d) => Math.min(base - 0.125, grade(x, d) - 0.29);
    q(out, 'plinth', [a, y(a, z), z], [b, y(b, v), v], [b, base, v], [a, base, z], stone);
  }
}

function portal(out, level) {
  const { west, east, z0, z1, floor, center, clearHeight } = passage;
  const left = center - passage.width / 2,
    right = center + passage.width / 2;
  for (const [a, b] of [
    [west, left],
    [right, east],
  ]) {
    foundation(out, a, b, z0, z1, floor);
    box(out, 'brick', a, b, floor, 4.48, z0, z1, brick);
    box(
      out,
      'plinth',
      a - 0.035,
      b + 0.035,
      floor + 0.04,
      floor + 0.34,
      z0 - 0.026,
      z1 + 0.026,
      tint(stone, 0.87),
    );
    if (level > 0)
      box(out, 'plinth', a - 0.04, b + 0.043, 4.18, 4.36, z0 - 0.018, z1 + 0.04, tint(stone, 0.91));
  }
  const path = [
    [-passage.width / 2, clearHeight - 0.52],
    [-passage.width / 2 + 0.21, clearHeight - 0.29],
    [-passage.width / 2 + 0.56, clearHeight - 0.14],
    [passage.width / 2 - 0.56, clearHeight - 0.14],
    [passage.width / 2 - 0.21, clearHeight - 0.29],
    [passage.width / 2, clearHeight - 0.52],
  ];
  for (const [F, u] of [
    [plusV(z1 + 0.012), center],
    [minusV(z0 - 0.012), -center],
  ]) {
    const P = (x, y, d = 0) => F.P(x + u, y, d);
    for (let i = 0; i < path.length - 1; i++) {
      const [a, y] = path[i],
        [b, h] = path[i + 1];
      quad4(out, 'brick', P(a, y), P(b, h), P(b, 4.53), P(a, 4.53), brick);
      quad4(
        out,
        'plinth',
        P(a, y, 0.064),
        P(b, h, 0.064),
        P(b, h + 0.128, 0.09),
        P(a, y + 0.128, 0.09),
        stone,
      );
    }
    fbox(
      out,
      'timber',
      F,
      u - passage.width * 0.5,
      u + passage.width * 0.5,
      4.31,
      4.68,
      -0.17,
      0.093,
      paint,
    );
    for (const side of [-1, 1]) {
      const x = u + side * (passage.width * 0.5 + 0.15);
      fbox(
        out,
        'plinth',
        F,
        x - 0.126,
        x + 0.126,
        floor + 0.12,
        clearHeight - 0.43,
        -0.29,
        0.105,
        stone,
      );
    }
    if (level > 0)
      for (const side of [-1, 1]) {
        const x = u + side * (passage.width * 0.5 + 0.65);
        fbox(out, 'painted', F, x - 0.16, x + 0.16, 1.05, 3.33, 0.023, 0.072, interior);
        for (let j = 0; j < 6; j++)
          fbox(
            out,
            'painted',
            F,
            x - 0.042,
            x + 0.048,
            1.23 + j * 0.314,
            1.29 + j * 0.314,
            0.07,
            0.081,
            roofGold,
          );
      }
  }
  q(
    out,
    'dark',
    [left, clearHeight, z0],
    [right, clearHeight, z0],
    [right, clearHeight, z1],
    [left, clearHeight, z1],
    tint(interior, 0.68),
  );
  box(out, 'timber', west - 0.23, east + 0.23, 4.45, 5.52, z0 - 0.22, z1 + 0.22, paint);
  if (level > 0)
    for (const [F, w] of [
      [plusV(z1 + 0.234), east + 0.225],
      [minusV(z0 - 0.234), -west + 0.225],
      [plusU(east + 0.237), z1 + 0.224],
      [minusU(west - 0.237), -z0 + 0.224],
    ]) {
      fbox(out, 'painted', F, -w, w, 5.01, 5.14, 0.013, 0.112, teal);
      fbox(out, 'painted', F, -w, w, 4.648, 4.725, 0.016, 0.107, tint(stone, 0.88));
      brackets(out, F, w * 0.9, 4.865, level);
    }
}

function pointOnRing(edge, f, w, d) {
  switch (edge) {
    case 0:
      return [mix(-w, w, f), d];
    case 1:
      return [w, mix(d, -d, f)];
    case 2:
      return [mix(w, -w, f), -d];
    default:
      return [-w, mix(-d, d, f)];
  }
}

function roofPoint(row, edge, t, f, under = 0) {
  const w = mix(row.eaveX, row.neckX, t),
    d = mix(row.eaveZ, row.neckZ, t);
  const [x, z] = pointOnRing(edge, f, w, d);
  const curve = t * (0.69 + 0.31 * t * t),
    corners = Math.pow(Math.abs(2 * f - 1), 4) * (1 - t) * (1 - t);
  return [x, row.y + row.rise * curve + row.tip * corners + under, z];
}

function roofColors(edge, f, c, t) {
  const border = f < 0.055 || f > 0.945 || t < 0.2 || t > 0.91;
  if (border) return tint(edge % 2 === 0 ? roofJade : roofGreen, 0.93 + 0.1 * Math.cos(c * 4.31));
  return tint(c % 4 === 2 ? roofBlue : roofGold, 0.93 + 0.096 * Math.sin(c * 6.17 + edge * 2.04));
}

function tileRoof(out, row, level) {
  const columns = [4, 9, 23, 33][level],
    bands = [2, 2, 5, 7][level];
  for (let edge = 0; edge < 4; edge++) {
    const p = (t, f, y = 0) => roofPoint(row, edge, t, f, y);
    for (let j = 0; j < bands; j++)
      for (let i = 0; i < columns; i++) {
        const a = j / bands,
          b = (j + 1) / bands,
          f = i / columns,
          g = (i + 1) / columns;
        q(
          out,
          'glazed',
          p(a, f),
          p(a, g),
          p(b, g),
          p(b, f),
          roofColors(edge, (f + g) / 2, i, (a + b) / 2),
        );
      }
    const facets = [3, 5, 8, 10][level],
      underBands = level === 0 ? 1 : bands;
    for (let i = 0; i < facets; i++) {
      const f = i / facets,
        g = (i + 1) / facets;
      for (let j = 0; j < underBands; j++) {
        const a = j / underBands,
          b = (j + 1) / underBands,
          span = level === 0 ? 0.68 : 1;
        q(
          out,
          'timber',
          p(a * span, g, -0.201),
          p(a * span, f, -0.201),
          p(b * span, f, -0.201),
          p(b * span, g, -0.201),
          tint(paint, 0.84),
        );
      }
    }
    for (let i = 0; i < columns; i++) {
      const f = i / columns,
        g = (i + 1) / columns;
      q(out, 'glazed', p(0, f, -0.201), p(0, g, -0.201), p(0, g), p(0, f), roofJade);
    }
  }
}

function brackets(out, F, width, y, level) {
  const n = [2, 4, 6, 8][level];
  for (let j = 0; j < n; j++) {
    const x = mix(-width + 0.25, width - 0.25, j / (n - 1));
    fbox(out, 'painted', F, x - 0.16, x + 0.16, y - 0.26, y + 0.15, -0.12, 0.13, teal);
    if (level > 1) {
      fbox(out, 'painted', F, x - 0.26, x + 0.26, y + 0.09, y + 0.224, -0.15, 0.24, muted);
      fbox(out, 'timber', F, x - 0.12, x + 0.12, y + 0.21, y + 0.44, -0.17, 0.38, paint);
    }
    if (level > 1)
      for (const side of [-1, 1]) {
        const a = x + side * 0.227;
        fbox(out, 'painted', F, a - 0.07, a + 0.07, y + 0.232, y + 0.391, -0.062, 0.26, teal);
        fbox(out, 'painted', F, a - 0.09, a + 0.09, y + 0.44, y + 0.531, 0.01, 0.38, muted);
      }
  }
}

function story(out, level, s) {
  const { x, z, low, high, balcony } = s;
  box(
    out,
    'timber',
    -x - 0.11,
    x + 0.11,
    low - 0.12,
    low,
    z * -1 - 0.11,
    z + 0.11,
    tint(paint, 0.88),
  );
  const walls = [
    [plusV(z), x],
    [minusV(-z), x],
    [plusU(x), z],
    [minusU(-x), z],
  ];
  for (const [i, [F, w]] of walls.entries()) {
    const supports =
      level === 0 ? [-w + 0.012, 0, w - 0.012] : [-w + 0.023, -w / 3, w / 3, w - 0.023];
    for (const u of supports) {
      const color = tint(paintLight, 0.9 + 0.05 * Math.sin(i * 4 + u));
      if (level === 0)
        quad4(
          out,
          'timber',
          F.P(u - 0.103, low, 0.106),
          F.P(u + 0.103, low, 0.106),
          F.P(u + 0.103, high, 0.106),
          F.P(u - 0.103, high, 0.106),
          color,
        );
      else fbox(out, 'timber', F, u - 0.1, u + 0.1, low, high, -0.08, 0.135, color);
      if (level > 1) {
        fbox(out, 'plinth', F, u - 0.151, u + 0.151, low, low + 0.16, -0.112, 0.18, stone);
        fbox(
          out,
          'painted',
          F,
          u - 0.141,
          u + 0.139,
          high - 0.18,
          high - 0.06,
          -0.123,
          0.151,
          teal,
        );
      }
    }
    fbox(out, 'timber', F, -w - 0.088, w + 0.088, high - 0.283, high + 0.019, -0.17, 0.104, paint);
    if (balcony) {
      fbox(
        out,
        'painted',
        F,
        -w - 0.05,
        w + 0.05,
        low + 0.62,
        low + 0.751,
        0.012,
        0.147,
        tint(paintLight, 0.92),
      );
      fbox(out, 'painted', F, -w - 0.054, w + 0.054, low + 0.071, low + 0.196, 0.002, 0.093, muted);
      if (level > 0) {
        const bars = [0, 9, 16, 23][level];
        for (let j = 0; j < bars; j++) {
          const u = mix(-w + 0.19, w - 0.19, (j + 0.5) / bars);
          fbox(
            out,
            'painted',
            F,
            u - 0.033,
            u + 0.033,
            low + 0.18,
            low + 0.64,
            0.018,
            0.075,
            muted,
          );
        }
      }
    }
    if (level > 0) brackets(out, F, w * 0.93, high - 0.144, level);
    if (level >= 2 && balcony) {
      // The side bays retain framed, recessed lattices and the middle bays keep a dark interior.
      for (const u of [-w * 0.62, w * 0.62]) {
        fbox(out, 'dark', F, u - 0.45, u + 0.45, low + 0.86, high - 0.56, -0.62, -0.56, interior);
        for (const c of [-0.3, -0.1, 0.1, 0.3])
          fbox(
            out,
            'painted',
            F,
            u + c - 0.018,
            u + c + 0.018,
            low + 0.887,
            high - 0.59,
            -0.56,
            -0.518,
            plaster,
          );
        for (const y of [low + 1.1, low + 1.34, low + 1.58])
          fbox(out, 'painted', F, u - 0.37, u + 0.37, y - 0.018, y + 0.021, -0.54, -0.498, muted);
      }
    }
  }
  if (level > 0)
    box(out, 'dark', -x * 0.62, x * 0.62, low + 0.02, high - 0.16, -z * 0.61, z * 0.61, interior);
}

function crowningRoof(out, level, row) {
  const { neckX, neckZ, y, rise } = row;
  const ridgeY = 17.91,
    eaveY = y + rise;
  const width = neckX * 0.97,
    cols = [6, 14, 27, 39][level],
    steps = [2, 4, 6, 8][level];
  for (const s of [-1, 1])
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < steps; j++) {
        const fn = (f, k) => [
          mix(-width, width, f),
          mix(eaveY, ridgeY, k * (0.87 + 0.13 * k * k)),
          s * neckZ * (1 - k),
        ];
        const a = i / cols,
          b = (i + 1) / cols,
          c = j / steps,
          d = (j + 1) / steps;
        const pts = [fn(a, c), fn(b, c), fn(b, d), fn(a, d)];
        const color = roofColors(0, (a + b) / 2, i, (c + d) / 2);
        q(out, 'glazed', ...(s > 0 ? pts : pts.slice().reverse()), color);
      }
  for (const side of [-1, 1]) {
    const a = W(side * width, eaveY, -neckZ),
      b = W(side * width, eaveY, neckZ),
      c = W(side * width, ridgeY, 0);
    tri(out, 'painted', ...(side > 0 ? [a, c, b] : [a, b, c]), tint(paint, 0.87));
    const ends = side * width;
    box(
      out,
      'glazed',
      ends - 0.086,
      ends + 0.086,
      ridgeY - 0.126,
      ridgeY + 0.247,
      -0.18,
      0.18,
      roofJade,
    );
    const point = ends + side * 0.14;
    tri(
      out,
      'glazed',
      W(point - 0.16, ridgeY - 0.033, 0.077),
      W(point + 0.16, ridgeY - 0.033, 0.077),
      W(point + side * 0.092, ridgeY + 0.364, 0.072),
      roofGreen,
    );
    tri(
      out,
      'glazed',
      W(point + 0.16, ridgeY - 0.033, -0.077),
      W(point - 0.16, ridgeY - 0.033, -0.077),
      W(point + side * 0.092, ridgeY + 0.364, -0.072),
      roofGreen,
    );
  }
  box(
    out,
    'glazed',
    -width - 0.11,
    width + 0.11,
    ridgeY - 0.132,
    ridgeY + 0.127,
    -0.12,
    0.12,
    roofJade,
  );
  box(out, 'glazed', -0.115, 0.115, ridgeY + 0.12, 18.28, -0.11, 0.11, roofGold);
  const tip = W(0, 18.5, 0),
    p0 = W(-0.136, 18.25, -0.118),
    p1 = W(0.136, 18.25, -0.118),
    p2 = W(0.136, 18.25, 0.118),
    p3 = W(-0.136, 18.25, 0.118);
  for (const [a, b] of [
    [p1, p0],
    [p2, p1],
    [p3, p2],
    [p0, p3],
  ])
    tri(out, 'glazed', a, b, tip, roofGold);
}

function paintedPlaques(out, level) {
  if (level === 0) return;
  for (const F of [plusV(3.56), minusV(-3.56)]) {
    fbox(out, 'painted', F, -1.43, 1.43, 7.82, 8.18, -0.021, 0.097, roofBlue);
    fbox(out, 'painted', F, -1.48, 1.48, 7.804, 7.864, 0.039, 0.116, roofGold);
    fbox(out, 'painted', F, -1.48, 1.48, 8.142, 8.196, 0.04, 0.115, roofGold);
    if (level > 1)
      for (const [i, u] of [-0.93, -0.31, 0.3, 0.93].entries()) {
        // Short abstract brush strokes preserve the visual mass of the four painted characters.
        for (const h of [0.041, 0.092, 0.181, 0.229])
          fbox(
            out,
            'painted',
            F,
            u - 0.101 + (i % 2) * 0.017,
            u + 0.107,
            7.89 + h,
            7.911 + h,
            0.099,
            0.107,
            roofGold,
          );
        fbox(out, 'painted', F, u - 0.014, u + 0.018, 7.91, 8.105, 0.099, 0.108, roofGold);
      }
  }
}

function build(out, level) {
  portal(out, level);
  for (const row of levels.story) story(out, level, row);
  for (const row of levels.roof) tileRoof(out, row, level);
  crowningRoof(out, level, levels.roof.at(-1));
  paintedPlaques(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
