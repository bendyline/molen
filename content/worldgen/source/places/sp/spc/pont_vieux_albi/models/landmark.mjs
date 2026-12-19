import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.97 },
  fired: { slot: 'trim', graph: 'brick_flemish', roughness: 0.96 },
  limestone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.99 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  gallery: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.97 },
};

const { length, piers, grade, width, capHeight } = site.bridge;
const half = width / 2;
const rose = rgb('b68971'),
  fired = rgb('ad765d'),
  russet = rgb('9e725c'),
  limestone = rgb('bdad8e'),
  cut = rgb('bfaf92'),
  crown = rgb('a9987f'),
  roadwayColor = rgb('a09e94'),
  paving = rgb('b7b3a5'),
  iron = rgb('4c4b43'),
  glass = rgb('d2ba8d'),
  umber = rgb('534639');
const tint = (c, k) => c.map((v) => v * k);
const mix = (a, b, t) => a + (b - a) * t;
const noise = (i, j) =>
  0.64 * Math.sin(i * 5.871 + j * 7.612) + 0.36 * Math.cos(i * 11.379 - j * 1.863);
const P = (s, y, z) => [s - length / 2, y, z];
const deck = (s) => {
  const j = grade.findIndex(([m]) => m >= s);
  const i = j < 0 ? grade.length - 1 : Math.max(1, j);
  const [a, y] = grade[i - 1],
    [b, h] = grade[i];
  const t = Math.max(0, Math.min(1, (s - a) / (b - a)));
  return mix(y, h, t);
};
const underside = (s) => deck(s) - 0.17;

function strip(out, slot, a, b, lowA, lowB, topA, topB, left, right, color, bottom, top) {
  const p = P(a, lowA, left),
    q = P(b, lowB, left),
    r = P(b, topB, left),
    s = P(a, topA, left);
  const A = P(a, lowA, right),
    B = P(b, lowB, right),
    C = P(b, topB, right),
    D = P(a, topA, right);
  quad4(out, slot, q, p, s, r, color);
  quad4(out, slot, A, B, C, D, color);
  if (bottom) quad4(out, slot, p, q, B, A, tint(color, 0.91));
  if (top) quad4(out, slot, D, C, r, s, tint(color, 1.025));
}

function archBays() {
  return Array.from({ length: 8 }, (_, i) => {
    const left = piers[i - 1],
      right = piers[i];
    const a = left ? left.m + left.halfWidth : 2.3;
    const b = right ? right.m - right.halfWidth : length - 2.62;
    const mid = (a + b) * 0.5,
      radius = (b - a) * 0.5;
    const spring = [3.77, 3.49, 3.06, 3.22, 3.36, 3.28, 3.42, 4.23][i];
    const rise = underside(mid) - spring - (i === 0 || i === 7 ? 1.37 : 1.12);
    const point = [0.17, 0.34, 0.2, 0.36, 0.29, 0.12, 0.27, 0.03][i] * radius;
    const arc = Math.sqrt((radius + point) * (radius + point) - point * point);
    return { a, b, mid, radius, spring, rise, point, arc };
  });
}

function arches(out, bay, index, level) {
  const segments = [6, 12, 18, 26][level];
  const { a, b, mid, radius, spring, rise, point, arc } = bay;
  const samples = Array.from({ length: segments + 1 }, (_, i) => {
    const t = (Math.PI * i) / segments,
      m = mix(a, b, (1 - Math.cos(t)) * 0.5);
    const x = point + Math.abs(m - mid),
      r = radius + point;
    return [
      i === 0 ? a : i === segments ? b : m,
      spring + (rise * Math.sqrt(Math.max(0, r * r - x * x))) / arc,
    ];
  });
  samples[0][1] = spring;
  samples.at(-1)[1] = spring;
  for (let i = 0; i + 1 < samples.length; i++) {
    const [x, y] = samples[i],
      [next, h] = samples[i + 1];
    const variations = 0.98 + 0.046 * noise(i, index);
    strip(
      out,
      'brick',
      x,
      next,
      y,
      h,
      underside(x),
      underside(next),
      -half,
      half,
      tint(rose, variations),
      false,
      false,
    );
    quad4(
      out,
      'limestone',
      P(x, y, -half),
      P(next, h, -half),
      P(next, h, half),
      P(x, y, half),
      tint(limestone, 0.81 + 0.032 * noise(i, 21)),
    );
    if (level > 0) {
      const rim = 0.53 + 0.08 * noise(index, 11);
      for (const dir of [-1, 1]) {
        const z = (half + 0.026) * dir;
        const panel = [P(x, y, z), P(next, h, z), P(next, h + rim, z), P(x, y + rim, z)];
        if (dir < 0) panel.reverse();
        quad4(out, 'fired', ...panel, tint(fired, 0.969 + 0.083 * noise(i, index + 87)));
      }
    }
  }
}

function pierBody(out, pier, start, end, level, index) {
  const { m, halfWidth, offsetNorth, offsetSouth } = pier;
  const a = m - halfWidth,
    b = m + halfWidth;
  const stoneTop = Math.min(start.spring, end.spring) - 0.28 + noise(index, 6) * 0.13;
  const ma = underside(a),
    mb = underside(b);
  strip(
    out,
    'limestone',
    a,
    b,
    -2.9,
    -2.9,
    stoneTop,
    stoneTop,
    -half,
    half,
    tint(limestone, 0.966 + 0.09 * noise(index, 18)),
    false,
    false,
  );
  strip(
    out,
    'brick',
    a,
    b,
    stoneTop,
    stoneTop,
    ma,
    mb,
    -half,
    half,
    tint(rose, 0.967 + 0.065 * noise(index, 18)),
    false,
    false,
  );
  quad4(
    out,
    'limestone',
    P(a, -2.9, -half),
    P(a, Math.max(stoneTop, start.spring), -half),
    P(a, Math.max(stoneTop, start.spring), half),
    P(a, -2.9, half),
    limestone,
  );
  quad4(
    out,
    'limestone',
    P(b, -2.9, half),
    P(b, Math.max(stoneTop, end.spring), half),
    P(b, Math.max(stoneTop, end.spring), -half),
    P(b, -2.9, -half),
    limestone,
  );
  for (const side of [-1, 1]) {
    const tip = side < 0 ? offsetSouth : offsetNorth;
    const deckHeight = deck(m),
      stoneSide = side === 1 ? 4.23 + 0.33 * noise(index, 5) : 3.28 + 0.39 * noise(index, 19);
    const y0 = -3.12;
    const profile = (scale, depth) =>
      outwardRing(
        [
          [m - halfWidth * scale, side * (half - 0.24)],
          [m - 0.16, side * (half + (tip - half) * depth)],
          [m + halfWidth * scale, side * (half - 0.24)],
        ].map(([s, d]) => [s - length / 2, d]),
      );
    const ring = profile(0.96, 1.0);
    const rim = profile(0.985, 1.04);
    extrude(
      out,
      'limestone',
      ring,
      y0,
      stoneSide,
      tint(limestone, 0.92 + 0.065 * noise(index, 32)),
      { bottom: false },
    );
    const capEnd = Math.min(deckHeight - 0.83, stoneSide + (side === 1 ? 1.77 : 2.03));
    const cap = ring.map(([x, z]) => [
      x,
      x + length * 0.5 > m + halfWidth * 0.2 ? capEnd + 0.03 : capEnd,
      z,
    ]);
    const lower = ring.map(([x, z]) => [x, stoneSide, z]);
    const top = ring.map(([x, z], j) => [
      mix(x, m - length / 2, 0.09),
      Math.abs(z) > half + 0.25 ? cap[j][1] - 1.12 : cap[j][1],
      Math.abs(z) > half + 0.25 ? side * (half + (Math.abs(z) - half) * 0.73) : z,
    ]);
    for (let j = 0; j < ring.length; j++) {
      const k = (j + 1) % ring.length;
      quad4(
        out,
        'fired',
        lower[j],
        lower[k],
        top[k],
        top[j],
        tint(fired, 0.969 + 0.095 * noise(index, j)),
      );
    }
    tri(out, 'ashlar', top[0], top[1], top[2], cut);
    if (level > 0)
      extrude(out, 'ashlar', rim, 0.01, 0.25, tint(cut, 0.93 + 0.038 * noise(index, 77)), {
        bottom: false,
      });
    if (level > 1) {
      const point = P(m - 0.16, stoneSide - 0.12, side * tip);
      const size = 0.26 + 0.04 * noise(index, 8);
      const cobble = outwardRing([
        [point[0] - size, point[2] - side * 0.09],
        [point[0] + size, point[2] - side * 0.09],
        [point[0] + size * 0.63, point[2] + side * 0.06],
        [point[0] - size * 0.59, point[2] + side * 0.06],
      ]);
      extrude(out, 'ashlar', cobble, stoneSide - 0.21, stoneSide + 0.065, tint(crown, 1.06), {
        bottom: false,
      });
    }
  }
}

function landing(out, a, b, left, index, spring) {
  strip(
    out,
    'limestone',
    a,
    b,
    -3.18,
    -3.18,
    3.94,
    3.94,
    -half - 0.18,
    half + 0.18,
    tint(limestone, 0.91 + 0.03 * index),
    false,
    false,
  );
  strip(
    out,
    'brick',
    a,
    b,
    3.94,
    3.94,
    underside(a),
    underside(b),
    -half,
    half,
    tint(rose, 0.929 + 0.041 * index),
    false,
    false,
  );
  const x = left ? a : b;
  const ring = [P(x, -3.18, -half), P(x, -3.18, half), P(x, deck(x), half), P(x, deck(x), -half)];
  if (!left) ring.reverse();
  quad4(out, 'limestone', ...ring, tint(limestone, 0.93));
  const inner = left ? b : a;
  const inside = [
    P(inner, -3.18, -half),
    P(inner, -3.18, half),
    P(inner, spring, half),
    P(inner, spring, -half),
  ];
  if (left) inside.reverse();
  quad4(out, 'limestone', ...inside, tint(limestone, 0.84));
}

function road(out, level) {
  const count = [8, 12, 23, 35][level];
  const spans = Array.from({ length: count + 1 }, (_, i) => (length * i) / count);
  for (let i = 1; i < spans.length; i++) {
    const s = spans[i - 1],
      m = spans[i],
      y = deck(s),
      h = deck(m);
    strip(
      out,
      'granite',
      s,
      m,
      y - 0.25,
      h - 0.25,
      y,
      h,
      -half - 0.019,
      half + 0.019,
      tint(roadwayColor, 0.982 + 0.043 * noise(i, 93)),
      false,
      true,
    );
    for (const [l, r, iSide] of [
      [-half + 0.42, -1.48, 0],
      [1.97, half - 0.39, 1],
    ]) {
      strip(
        out,
        'granite',
        s,
        m,
        y,
        h,
        y + 0.096,
        h + 0.096,
        l,
        r,
        tint(paving, 0.977 + 0.046 * noise(i, iSide)),
        false,
        true,
      );
    }
    for (const [l, r] of [
      [-half - 0.025, -half + 0.39],
      [half - 0.4, half + 0.025],
    ]) {
      strip(
        out,
        'brick',
        s,
        m,
        y - 0.13,
        h - 0.13,
        y + capHeight,
        h + capHeight,
        l,
        r,
        tint(rose, 0.967 + 0.051 * noise(i, 24)),
        false,
        false,
      );
      if (level > 0) {
        strip(
          out,
          'ashlar',
          s,
          m,
          y + capHeight - 0.04,
          h + capHeight - 0.04,
          y + capHeight + 0.094,
          h + capHeight + 0.094,
          l - 0.07,
          r + 0.07,
          tint(crown, 1.02 + 0.052 * noise(i, 30)),
          false,
          true,
        );
      } else {
        quad4(
          out,
          'ashlar',
          P(s, y + capHeight, r),
          P(m, h + capHeight, r),
          P(m, h + capHeight, l),
          P(s, y + capHeight, l),
          crown,
        );
      }
    }
  }
  if (level > 1) {
    for (const [x, side] of [
      [13.9, -1],
      [36.1, 1],
      [57.7, -1],
      [79.9, 1],
      [99.8, -1],
      [119, 1],
      [139, -1],
    ]) {
      const f = facade([x - length / 2, 0], [1, 0]);
      const d = side * (half - 0.27),
        y = deck(x) + capHeight;
      fbox(out, 'metal', f, -0.07, 0.07, y - 0.042, y + 2.66, d - 0.078, d + 0.078, iron);
      fbox(out, 'metal', f, -0.26, 0.26, y + 2.58, y + 2.692, d - 0.097, d + 0.097, iron);
      fbox(
        out,
        'gallery',
        f,
        side === 1 ? -0.28 : 0.09,
        side === 1 ? -0.1 : 0.28,
        y + 2.33,
        y + 2.58,
        d - 0.087,
        d + 0.087,
        glass,
      );
      if (level === 3)
        fbox(
          out,
          'metal',
          f,
          -0.305,
          0.305,
          y + 2.681,
          y + 2.761,
          d - 0.038,
          d + 0.038,
          tint(iron, 0.88),
        );
    }
  }
}

function sockets(out, level) {
  if (level < 2) return;
  for (let i = 0; i < piers.length; i++) {
    const m = piers[i].m,
      y = deck(m),
      z = half + 0.03;
    for (const side of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const x = m + 0.92 * noise(i, j) - (j === 0 ? 1.03 : -0.98),
          h = y - 3.1 - j * 1.13;
        const panel = [
          P(x - 0.133, h, side * z),
          P(x + 0.134, h, side * z),
          P(x + 0.122, h + 0.181, side * z),
          P(x - 0.126, h + 0.186, side * z),
        ];
        if (side < 0) panel.reverse();
        quad4(out, 'gallery', ...panel, tint(umber, 0.92 + 0.06 * noise(i, j + 7)));
      }
    }
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  const spans = archBays();
  for (const [i, bay] of spans.entries()) arches(out, bay, i, level);
  for (const [i, pier] of piers.entries()) pierBody(out, pier, spans[i], spans[i + 1], level, i);
  landing(out, 0, spans[0].a, true, 0, spans[0].spring);
  landing(out, spans.at(-1).b, length, false, 1, spans.at(-1).spring);
  road(out, level);
  sockets(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['granite'] });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['granite'] });
export const buildStreet = outward((out) => build(out, 2), { ground: ['granite'] });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['granite'] });
export const buildMaster = buildCloseup;
