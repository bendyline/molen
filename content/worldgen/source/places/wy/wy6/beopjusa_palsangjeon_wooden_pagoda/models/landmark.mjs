import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../palsang-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.94 },
  color: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.96 },
  lattice: { slot: 'window', graph: 'wood_board_batten', roughness: 0.94 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.67 },
  shadow: { slot: 'window', localRef: 'palsangjeon-deep-recesses', roughness: 0.98 },
};

const tau = Math.PI * 2;
const { along, across } = plan.frame;
const facades = [along, across, along.map((v) => -v), across.map((v) => -v)].map((v) =>
  facade([0, 0], v),
);
const limestone = rgb('af9b80'),
  stone = rgb('a08c74'),
  grayTile = rgb('505358'),
  tileEnd = rgb('828081');
const wood = rgb('866049'),
  cedar = rgb('79503b'),
  whiteWood = rgb('bcb5a1'),
  black = rgb('25282a');
const green = rgb('586a56'),
  deepGreen = rgb('3e5548'),
  red = rgb('874d3e'),
  ocher = rgb('b8966c');
const gilt = rgb('b79552'),
  bronze = rgb('777257');
const noise = (i, j = 1) => ((((i * 521 + j * 433 + 457) % 997) + 997) % 997) / 996;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, b) => c.map((v) => v * b);

const tiers = [
  {
    bottom: 1.1,
    wall: 4.13,
    eave: 4.39,
    peak: 5.92,
    body: 5.675,
    outer: 6.71,
    inner: 4.68,
    crown: 0.43,
  },
  {
    bottom: 5.83,
    wall: 7.26,
    eave: 7.58,
    peak: 8.93,
    body: 4.73,
    outer: 6.1,
    inner: 3.83,
    crown: 0.42,
  },
  {
    bottom: 8.87,
    wall: 10.16,
    eave: 10.38,
    peak: 11.72,
    body: 3.87,
    outer: 5.46,
    inner: 3.15,
    crown: 0.4,
  },
  {
    bottom: 11.67,
    wall: 12.89,
    eave: 13.11,
    peak: 14.46,
    body: 3.19,
    outer: 4.81,
    inner: 2.48,
    crown: 0.36,
  },
  {
    bottom: 14.39,
    wall: 15.45,
    eave: 15.67,
    peak: 18.615,
    body: 2.52,
    outer: 4.19,
    inner: 0,
    crown: 0.37,
  },
];

function panel(out, slot, F, x, X, y, Y, d, c) {
  quad4(out, slot, F.P(x, y, d), F.P(X, y, d), F.P(X, Y, d), F.P(x, Y, d), c);
}
function stonePlinth(out, detail) {
  const radius = 5.91,
    y = plan.plinthTop;
  fbox(out, 'stone', facades[0], -radius, radius, -0.74, y - 0.14, -radius, radius, stone);
  fbox(
    out,
    'stone',
    facades[0],
    -radius - 0.049,
    radius + 0.049,
    y - 0.155,
    y,
    -radius - 0.049,
    radius + 0.049,
    limestone,
  );
  for (const [index, F] of facades.entries()) {
    const y0 = [0.19, -0.36, -0.22, 0.12][index];
    const steps = detail === 0 ? 3 : 6,
      run = 0.97,
      wide = 1.07;
    for (let i = 0; i < steps; i++) {
      const front = radius + (run * (steps - i)) / steps;
      fbox(
        out,
        'stone',
        F,
        -wide,
        wide,
        y0 - 0.22,
        mix(y0, y, (i + 1) / steps),
        radius - 0.015,
        front,
        tint(limestone, 0.89 + 0.16 * noise(i, index)),
      );
    }
    if (detail === 0) continue;
    for (const s of [-1, 1]) {
      const a = s * 1.15;
      const cu = [
        [radius + 0.975, y0 + 0.004],
        [radius + 0.975, y0 + 0.13],
        [radius - 0.04, y + 0.108],
        [radius - 0.04, y - 0.576],
      ];
      const A = cu.map(([d, h]) => F.P(a - 0.104, h, d)),
        B = cu.map(([d, h]) => F.P(a + 0.104, h, d));
      quad4(out, 'stone', ...A, tint(stone, 0.91));
      quad4(out, 'stone', ...B.reverse(), tint(stone, 0.96));
      const p = (u, i) => F.P(u, cu[i][1], cu[i][0]);
      quad4(
        out,
        'stone',
        p(a - 0.103, 1),
        p(a + 0.103, 1),
        p(a + 0.103, 2),
        p(a - 0.103, 2),
        limestone,
      );
    }
    if (detail < 2) continue;
    const joint = ([x, h], X, Y) =>
      panel(out, 'stone', F, x, X, h, Y, radius + 0.004, tint(stone, 0.73));
    for (const h of [0.32, 0.66]) {
      joint([-radius + 0.07, h], -1.24, h + 0.018);
      joint([1.24, h], radius - 0.07, h + 0.018);
    }
    for (let i = -4; i <= 4; i++)
      if (Math.abs(i) > 1) {
        joint([i * 1.22, 0.18], i * 1.22 + 0.019, 0.318);
        joint([i * 1.22 + 0.22, 0.34], i * 1.22 + 0.24, 0.649);
      }
  }
}

function latticePanel(out, F, x, y, w, h, d, detail) {
  const edge = detail === 0 ? 0.035 : 0.075;
  panel(out, 'shadow', F, x, x + w, y, y + h, d, black);
  if (detail === 0) return;
  for (const u of [x, x + w])
    panel(out, 'lattice', F, u - edge, u + edge, y - 0.04, y + h + 0.035, d + 0.027, whiteWood);
  for (const v of [y, y + h])
    panel(out, 'lattice', F, x, x + w, v - edge, v + edge, d + 0.029, whiteWood);
  const columns = detail === 1 ? 2 : detail === 2 ? 5 : 9,
    rows = detail === 1 ? 1 : detail === 2 ? 6 : 14;
  const size = detail === 3 ? 0.015 : 0.021;
  for (let j = 1; j < columns; j++) {
    const u = x + (w * j) / columns;
    panel(
      out,
      'lattice',
      F,
      u - size,
      u + size,
      y,
      y + h,
      d + 0.022,
      tint(whiteWood, 0.82 + 0.15 * noise(j)),
    );
  }
  for (let j = 1; j < rows; j++) {
    const v = y + (h * j) / rows;
    panel(
      out,
      'lattice',
      F,
      x,
      x + w,
      v - size,
      v + size,
      d + 0.023,
      tint(whiteWood, 0.79 + 0.18 * noise(j, 4)),
    );
  }
}

function beamEnd(out, F, u, y, d, detail) {
  const g = 0.106;
  for (const [dx, lo, hi, length, c] of [
    [0.93, y - 0.48, y - 0.27, 0.24, deepGreen],
    [1.4, y - 0.28, y - 0.1, 0.39, green],
    [1.71, y - 0.1, y + 0.07, 0.62, deepGreen],
  ]) {
    if (detail === 1) panel(out, 'color', F, u - g * dx, u + g * dx, lo, hi, d + length * 0.31, c);
    else fbox(out, 'color', F, u - g * dx, u + g * dx, lo, hi, d - 0.025, d + length * 0.58, c);
    if (detail > 2) {
      const q = 0.84 * dx;
      panel(
        out,
        'color',
        F,
        u - g * q,
        u + g * q,
        lo + 0.072,
        hi - 0.05,
        d + length * 0.58 + 0.003,
        tint(ocher, 0.83),
      );
      panel(
        out,
        'color',
        F,
        u - g * 0.61,
        u + g * 0.61,
        lo + 0.082,
        hi - 0.043,
        d + length * 0.58 + 0.006,
        red,
      );
    }
  }
}

function timberTiers(out, tier, index, detail) {
  const { bottom: y, wall: Y, body: R } = tier,
    bays = plan.bayCounts[index],
    width = (2 * R) / bays;
  for (const F of facades) {
    const side = facades.indexOf(F);
    for (let j = 0; j < bays; j++) {
      const a = -R + j * width,
        b = a + width,
        entrance = index === 0 && j === 2 && (side === 0 || side === 1 || side === 2);
      const x = a + 0.242,
        X = b - 0.242;
      if (entrance) {
        panel(out, 'timber', F, a, x, y, Y, R, wood);
        panel(out, 'timber', F, X, b, y, Y, R, wood);
        panel(out, 'timber', F, x, X, y + 2.29, Y, R, wood);
        panel(
          out,
          'shadow',
          F,
          x - 0.13,
          X + 0.11,
          y - 0.025,
          y + 3.02,
          R - 1.62,
          tint(black, 0.76),
        );
        for (const u of [x, X])
          quad4(
            out,
            'timber',
            F.P(u, y, R),
            F.P(u, y, R - 1.62),
            F.P(u, y + 2.31, R - 1.62),
            F.P(u, y + 2.31, R),
            tint(cedar, 0.7),
          );
        quad4(
          out,
          'timber',
          F.P(X, y + 2.295, R),
          F.P(x, y + 2.295, R),
          F.P(x, y + 2.295, R - 1.62),
          F.P(X, y + 2.295, R - 1.62),
          tint(cedar, 0.64),
        );
      } else {
        panel(out, 'timber', F, a, b, y, Y, R, tint(wood, 0.86 + 0.14 * noise(index, j)));
        if (index < 4) {
          const wy = index === 0 ? y + 0.56 : y + 0.17,
            wh = index === 0 ? 1.53 : Math.max(0.3, (Y - y) * 0.43);
          const n = detail < 2 || index > 0 ? 1 : 2,
            g = 0.053;
          const unit = (X - x - g * (n - 1)) / n;
          for (let k = 0; k < n; k++)
            latticePanel(out, F, x + k * (unit + g), wy, unit, wh, R + 0.013, detail);
        }
      }
      if (detail > 0) {
        const radius = (index === 0 ? 0.148 : 0.103) - index * 0.004;
        const color = tint(cedar, 0.91 + 0.17 * noise(j, index));
        if (detail === 1)
          panel(out, 'timber', F, a - radius, a + radius, y, Y + 0.152, R + 0.05, color);
        else
          fbox(out, 'timber', F, a - radius, a + radius, y, Y + 0.152, R - 0.046, R + 0.12, color);
        beamEnd(out, F, a, Y + 0.13, R + 0.127, detail);
        if (index === 4) beamEnd(out, F, (a + b) * 0.5, Y + 0.062, R + 0.079, detail);
      }
    }
    const h = index === 0 ? 0.348 : 0.22;
    panel(out, 'color', F, -R, R, Y - h, Y + 0.125, R + 0.086, green);
    if (detail > 0) {
      panel(out, 'color', F, -R, R, Y - h + 0.037, Y - h + 0.073, R + 0.096, ocher);
      panel(out, 'color', F, -R, R, Y + 0.085, Y + 0.117, R + 0.097, red);
      if (index === 0)
        panel(out, 'timber', F, -R, R, y + 0.11, y + 0.239, R + 0.029, tint(wood, 1.11));
    }
  }
}

function roofModel(tier, F, side) {
  const { outer, inner, eave, peak, crown } = tier;
  const sideEave = side % 2 === 0 ? 1.0 : 1.014;
  const inRadius = (t) => mix(outer, inner, t);
  const y = (u, t) =>
    eave + (peak - eave) * Math.pow(t, 1.47) + crown * Math.pow(Math.abs(u), 3.25) * (1 - t);
  return (u, t, raised = 0) =>
    F.P(u * inRadius(t) * sideEave, y(u, t) + raised, inRadius(t) * (side % 2 === 0 ? 1.014 : 1));
}
function tileRoof(out, tier, id, detail) {
  const steps = [2, 5, 13, 23][detail];
  const band =
    detail === 0
      ? [0, 0.55, 1]
      : detail === 1
        ? [0, 0.18, 0.51, 0.78, 1]
        : detail === 2
          ? [0, 0.16, 0.38, 0.66, 0.85, 1]
          : [0, 0.096, 0.236, 0.418, 0.611, 0.789, 0.916, 1];
  for (const [side, F] of facades.entries()) {
    const pos = roofModel(tier, F, side);
    for (let j = 1; j < band.length; j++)
      for (let i = 0; i < steps; i++) {
        const u = mix(-1, 1, i / steps),
          v = mix(-1, 1, (i + 1) / steps),
          s = band[j - 1],
          t = band[j];
        const c = tint(grayTile, 0.86 + 0.23 * noise(i, side * 3 + id));
        const [a, b, C, D] = [pos(u, s), pos(v, s), pos(v, t), pos(u, t)];
        if (tier.inner === 0 && t === 1) tri(out, 'tile', a, b, D, c);
        else {
          tri(out, 'tile', a, b, C, c);
          tri(out, 'tile', a, C, D, tint(c, 0.97));
        }
      }
    const D = tier.body / tier.outer,
      cutoff = (tier.outer - tier.body) / (tier.outer - tier.inner);
    for (let i = 0; i < steps; i++) {
      const u = mix(-1, 1, i / steps),
        v = mix(-1, 1, (i + 1) / steps);
      const a = pos(u, 0, -0.18),
        b = pos(v, 0, -0.18),
        c = pos(v, cutoff, -0.23),
        d = pos(u, cutoff, -0.23);
      tri(out, 'color', a, c, b, tint(deepGreen, 0.8 + 0.15 * noise(i, side)));
      tri(out, 'color', a, d, c, tint(cedar, 0.78 + 0.13 * noise(i, id)));
      const A = F.P(u * tier.body, tier.wall + 0.074, tier.body + 0.018);
      const B = F.P(v * tier.body, tier.wall + 0.074, tier.body + 0.018);
      tri(out, 'timber', A, B, c, tint(cedar, 0.72 + 0.1 * noise(i, side)));
      tri(out, 'timber', A, c, d, tint(cedar, 0.72 + 0.1 * noise(i, side)));
      const f = (angle, h) => pos(angle, 0, h);
      quad4(
        out,
        'color',
        f(u, -0.18),
        f(v, -0.18),
        f(v, -0.084),
        f(u, -0.084),
        tint(red, 0.84 + 0.09 * noise(i, side)),
      );
      if (detail > 0)
        quad4(
          out,
          'tile',
          f(u, -0.084),
          f(v, -0.084),
          f(v, 0),
          f(u, 0),
          tint(tileEnd, 0.72 + 0.16 * noise(i, id)),
        );
      if (detail > 1 && D < 0.96 && (detail > 2 || i % 3 === 1)) {
        const y = tier.eave + 0.21,
          w = 0.045;
        const x = tier.outer * (u + v) * 0.5;
        fbox(
          out,
          'timber',
          F,
          x - w,
          x + w,
          y - 0.33,
          y - 0.266,
          tier.body,
          tier.outer - 0.02,
          tint(ocher, 0.83),
        );
      }
    }
    if (detail < 2) continue;
    const terminals = Math.floor((tier.outer * 2) / [0.0, 0.0, 0.375, 0.27][detail]);
    for (let i = 1; i <= terminals; i++) {
      const u = mix(-0.995, 0.995, (i - 0.5) / terminals);
      const [x, y, z] = pos(u, 0, 0.009);
      const capCenter = [x + F.normal[0] * 0.053, y + 0.019, z + F.normal[1] * 0.053],
        r = 0.055 + (detail === 3 ? 0.013 : 0);
      const segments = detail === 3 ? 6 : 4;
      const q = (k, d) => [
        x + F.along[0] * r * Math.cos((k * tau) / segments) + F.normal[0] * d,
        y + r * Math.sin((k * tau) / segments),
        z + F.along[1] * r * Math.cos((k * tau) / segments) + F.normal[1] * d,
      ];
      for (let k = 0; k < segments; k++)
        tri(
          out,
          'tile',
          capCenter,
          q(k, 0.07),
          q(k + 1, 0.07),
          tint(tileEnd, 0.89 + 0.14 * noise(k, i)),
        );
      if (detail > 2 && (i % 2 === 0 || u > 0.89)) {
        for (const [A, B] of [
          [0.0, 0.16],
          [0.16, 0.36],
          [0.36, 0.66],
        ]) {
          const w = 0.0085;
          const points = [
            pos(u - w, A, 0.016),
            pos(u + w, A, 0.016),
            pos(u + w, B, 0.023),
            pos(u - w, B, 0.023),
          ];
          tri(out, 'tile', points[0], points[1], points[2], tint(grayTile, 1.2));
          tri(out, 'tile', points[0], points[2], points[3], tint(grayTile, 1.16));
        }
      }
    }
  }
}

function cylinderProfile(out, slot, vertex, sections, n, c) {
  const point = (i, h, r) => [
    vertex[0] + r * Math.cos((i * tau) / n),
    h,
    vertex[1] + r * Math.sin((i * tau) / n),
  ];
  for (let j = 1; j < sections.length; j++) {
    const [y, r] = sections[j - 1],
      [Y, R] = sections[j];
    for (let i = 0; i < n; i++) {
      const a = point(i, y, r),
        b = point(i, Y, R),
        c1 = point(i + 1, Y, R),
        d = point(i + 1, y, r);
      if (R < 1e-5) tri(out, slot, a, b, d, tint(c, 0.88 + 0.22 * noise(i, j)));
      else quad4(out, slot, a, b, c1, d, tint(c, 0.88 + 0.22 * noise(i, j)));
    }
  }
}
function finial(out, detail) {
  const profile =
    detail === 0
      ? [
          [18.62, 0.28],
          [19.06, 0.18],
          [21.86, 0.066],
          [plan.height, 0],
        ]
      : [
          [18.615, 0.514],
          [18.75, 0.571],
          [18.98, 0.431],
          [19.14, 0.382],
          [19.31, 0.18],
          [19.53, 0.126],
          [21.84, 0.097],
          [22.19, 0.11],
          [22.42, 0.071],
          [plan.height, 0],
        ];
  cylinderProfile(out, 'bronze', [0, 0], profile, detail === 0 ? 6 : 10, gilt);
  if (detail > 0) {
    for (let i = 0; i < 6; i++) {
      const y = 19.49 + i * 0.415,
        r = 0.235 - 0.017 * i;
      cylinderProfile(
        out,
        'bronze',
        [0, 0],
        [
          [y, 0.13],
          [y + 0.038, r],
          [y + 0.079, r],
          [y + 0.097, 0.13],
        ],
        detail === 1 ? 7 : 14,
        gilt,
      );
    }
  }
  if (detail < 2) return;
  for (const tier of tiers) {
    for (const [side, F] of facades.entries()) {
      const [x, y, z] = roofModel(tier, F, side)(1, 0, -0.212);
      cylinderProfile(
        out,
        'bronze',
        [x, z],
        [
          [y - 0.43, 0.13],
          [y - 0.37, 0.151],
          [y - 0.258, 0.126],
          [y - 0.14, 0.069],
          [y - 0.114, 0.03],
        ],
        detail > 2 ? 9 : 6,
        bronze,
      );
    }
  }
}

function build(out, detail) {
  stonePlinth(out, detail);
  for (const [index, tier] of tiers.entries()) {
    timberTiers(out, tier, index, detail);
    tileRoof(out, tier, index, detail);
  }
  finial(out, detail);
}
export function buildSkyline(out) {
  build(out, 0);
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
export function buildMaster(out) {
  buildCloseup(out);
}
