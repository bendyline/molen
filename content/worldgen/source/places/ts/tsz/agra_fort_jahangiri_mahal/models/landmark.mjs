import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../palace-plan.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['canopy'];

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  inlay: { slot: 'trim', graph: 'stone_marble', roughness: 0.87 },
  floor: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  canopy: { slot: 'roof', graph: 'stone_limestone_weathered', roughness: 0.93 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
};
const colors = {
  red: rgb('ab5e43'),
  salmon: rgb('be7756'),
  shade: rgb('824435'),
  dark: rgb('502c23'),
  pale: rgb('e9cfa1'),
  plaster: rgb('cbb7a1'),
  cap: rgb('d5c5ae'),
  roof: rgb('a57861'),
  paving: rgb('a57660'),
};
const {
  frame: { origin, along, across },
  walls,
  courtyard,
  riverCourt,
  middle,
  floor,
} = site;
const [[west, north], , [east, south]] = walls;
const galleryStart = floor + 6.18,
  galleryEnd = floor + 8.71,
  roofLevel = floor + 10.65;
const tau = 2 * Math.PI;
const tint = (rgb, value) => rgb.map((v) => v * value);
const variation = (i) => ((i * 43 + 11 * (i % 17) + 49) % 131) / 131;
const world = (u, z) => origin.map((p, i) => p + u * along[i] + z * across[i]);
const P = (u, z, y) => {
  const [x, v] = world(u, z);
  return [x, y, v];
};
const plane = (u, z, du, dz) =>
  facade(
    world(u, z),
    along.map((v, i) => v * du + across[i] * dz),
  );
const general = plane(0, 0, 1, 0),
  front = plane(west, middle, 0, 1);
const prism = (out, slot, a, b, c, d, y, h, color, bottom = false) =>
  fbox(out, slot, general, a, b, y, h, c, d, color, { bottom });

function skin(out, slot, a, b, c, d, color, reverse = false) {
  tri(out, slot, a, reverse ? c : b, reverse ? b : c, color);
  tri(out, slot, a, reverse ? d : c, reverse ? c : d, color);
}

function tessellate(ring, holes) {
  const pts = [...ring, ...holes.flat()],
    offsets = [];
  let n = ring.length;
  for (const line of holes) {
    offsets.push(n);
    n += line.length;
  }
  const ids = earcut(pts.flat(), offsets),
    tris = [];
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = ids.slice(i, i + 3).map((k) => pts[k]);
    if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 1e-6)
      tris.push([a, b, c]);
  }
  return tris;
}

function horizontal(out, slot, ring, holes, y, color, underside = false) {
  for (const [a, b, c] of tessellate(ring, holes))
    tri(out, slot, P(...a, y), P(...(underside ? b : c), y), P(...(underside ? c : b), y), color);
}

function flat(out, slot, F, ring, holes, d, color, reverse = false) {
  for (const [a, b, c] of tessellate(ring, holes))
    tri(out, slot, F.P(...a, d), F.P(...(reverse ? c : b), d), F.P(...(reverse ? b : c), d), color);
}

const rect = (a, b, y, h) => [
  [a, y],
  [b, y],
  [b, h],
  [a, h],
];
const groundRing = rect(west, east, north, south);
const courtRing = ([a, b, c, d]) => rect(a, b, c, d);

function ogee(u, y, width, height, detail) {
  const r = width * 0.5;
  const curve =
    detail < 2
      ? [
          [1, 0.35],
          [0.81, 0.66],
          [0, 1],
        ]
      : detail === 2
        ? [
            [1, 0.27],
            [0.95, 0.52],
            [0.68, 0.73],
            [0.27, 0.881],
            [0, 1],
          ]
        : [
            [1, 0.24],
            [0.983, 0.41],
            [0.916, 0.548],
            [0.733, 0.674],
            [0.431, 0.8],
            [0.173, 0.907],
            [0.064, 0.96],
            [0, 1],
          ];
  return [
    [u - r, y],
    [u + r, y],
    ...curve.map(([x, v]) => [u + r * x, y + v * height]),
    ...curve
      .slice(0, -1)
      .reverse()
      .map(([x, v]) => [u - r * x, y + v * height]),
  ];
}

function reveal(out, F, ring, d0, d1, color) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    quad4(out, 'trim', F.P(...b, d0), F.P(...a, d0), F.P(...a, d1), F.P(...b, d1), color);
  }
}

function mould(out, F, ring, u, y, w, h, d, detail, color, slot = 'inlay', margin = 0.09) {
  const high = y + h;
  const expand = ([a, b]) => [
    u + (a - u) * (1 + (margin * 2) / w),
    high + margin + (b - high) * (1 + (margin * 0.52) / h),
  ];
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      c = expand(a),
      e = expand(b);
    skin(
      out,
      slot,
      F.P(...b, d),
      F.P(...a, d),
      F.P(...c, d + 0.023),
      F.P(...e, d + 0.023),
      tint(color, 0.93 + 0.14 * variation(i)),
    );
  }
}

function frame(out, F, a, b, y, h, thick, d, color, slot = 'inlay') {
  for (const [u, v, g, t] of [
    [a, b, y, y + thick],
    [a, b, h - thick, h],
    [a, a + thick, y + thick, h - thick],
    [b - thick, b, y + thick, h - thick],
  ]) {
    quad4(out, slot, F.P(u, g, d), F.P(v, g, d), F.P(v, t, d), F.P(u, t, d), color);
  }
}

function rosette(out, F, u, y, r, d, detail, color) {
  const n = detail === 3 ? 12 : 8;
  const p = (a, r) => F.P(u + r * Math.cos(a), y + r * Math.sin(a), d);
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      b = (tau * (i + 1)) / n;
    skin(
      out,
      'inlay',
      p(a, r * 0.74),
      p(a, r),
      p(b, r),
      p(b, r * 0.74),
      tint(color, 0.89 + 0.11 * variation(i)),
    );
    if (detail === 3)
      tri(
        out,
        'trim',
        p(a, r * 0.55),
        p(b, r * 0.55),
        p((a + b) * 0.5, r * 0.29),
        tint(colors.salmon, 1.06),
      );
  }
}

function arcade(
  out,
  F,
  a,
  b,
  low,
  high,
  openings,
  detail,
  { depth = 0.31, color = colors.red, ornate = true } = {},
) {
  const ring = rect(a, b, low, high);
  const holes = openings.map((o) => o.ring);
  flat(out, 'wall', F, ring, holes, 0, color);
  if (detail > 1) {
    flat(out, 'wall', F, ring, holes, -depth, tint(color, 0.98), true);
    for (const opening of openings)
      reveal(out, F, opening.ring, -depth, 0, tint(colors.salmon, 0.84));
  }
  if (detail > 0 && ornate)
    for (const { ring, u, y, w, h, kind } of openings) {
      if (kind === 'arch') mould(out, F, ring, u, y, w, h, 0.022, detail, colors.pale);
    }
}

function arch(u, y, w, h, detail) {
  return { u, y, w, h, kind: 'arch', ring: ogee(u, y, w, h, detail) };
}

function ledge(out, F, a, b, y, detail) {
  fbox(out, 'trim', F, a, b, y - 0.193, y + 0.033, -0.12, 0.51, tint(colors.salmon, 0.93), true);
  if (detail > 0)
    fbox(out, 'trim', F, a, b, y + 0.033, y + 0.114, -0.09, 0.6, tint(colors.pale, 0.81), true);
  if (detail > 1) fbox(out, 'trim', F, a, b, y - 0.33, y - 0.192, -0.045, 0.27, colors.shade, true);
  if (detail === 3)
    for (let u = a + 0.36; u < b - 0.29; u += 0.84) {
      fbox(
        out,
        'trim',
        F,
        u - 0.091,
        u + 0.091,
        y - 0.392,
        y - 0.115,
        0.085,
        0.43,
        tint(colors.salmon, 0.92 + 0.16 * variation(Math.round(u * 23) + 400)),
      );
    }
}

function sandstoneNiches(out, F, a, b, detail, upper = false) {
  const length = b - a,
    n = Math.max(1, Math.round(length / (detail === 1 ? 3.79 : 2.34)));
  for (let i = 0; i < n; i++) {
    const u = a + (length * (i + 0.5)) / n,
      width = Math.min((length / n) * 0.72, 1.72);
    const y = floor + (upper ? 2.42 : 1.79),
      h = 2.69;
    const profile = ogee(u, y, width, h, detail);
    flat(
      out,
      'trim',
      F,
      profile,
      [],
      0.013,
      tint(i % 3 === 0 ? colors.shade : colors.salmon, 0.82 + 0.19 * variation(i)),
    );
    mould(
      out,
      F,
      profile,
      u,
      y,
      width,
      h,
      0.024,
      detail,
      colors.pale,
      'inlay',
      detail === 3 ? 0.071 : 0.076,
    );
    if (detail > 1) {
      frame(
        out,
        F,
        u - width * 0.6,
        u + width * 0.6,
        floor + 0.42,
        y - 0.38,
        0.062,
        0.035,
        colors.pale,
      );
      frame(
        out,
        F,
        u - width * 0.58,
        u + width * 0.58,
        y + h + 0.35,
        y + h + 0.96,
        0.061,
        0.036,
        colors.pale,
      );
      if (detail === 3) {
        const h = y + 1.61;
        rosette(out, F, u, h, 0.16, 0.037, detail, tint(colors.pale, 0.85));
        for (const v of [-1, 1]) {
          const x = u + v * width * 0.45;
          fbox(
            out,
            'trim',
            F,
            x - 0.033,
            x + 0.033,
            y + 0.144,
            y + 1.76,
            0.022,
            0.069,
            tint(colors.salmon, 1.02),
          );
        }
      }
    }
  }
}

function westFront(out, detail) {
  const a = north - middle + 2.31,
    b = south - middle - 2.31,
    port = 5.58;
  for (const [low, high] of [
    [a, -port],
    [port, b],
  ]) {
    arcade(out, front, low, high, floor, galleryStart, [], detail, {
      depth: 0.77,
      color: colors.red,
    });
    if (detail > 0) sandstoneNiches(out, front, low, high, detail);
    ledge(out, front, low, high, galleryStart + 0.041, detail);
    if (detail === 0) {
      fbox(out, 'wall', front, low, high, galleryStart, roofLevel, -0.63, 0, colors.red);
    } else {
      const bays = Math.round((high - low) / (detail === 1 ? 3.38 : 2.48)),
        holes = [];
      for (let i = 0; i < bays; i++) {
        const u = low + ((high - low) * (i + 0.5)) / bays,
          r = ((high - low) / bays) * 0.266;
        holes.push({ ring: rect(u - r, u + r, galleryStart + 0.31, galleryEnd - 0.1) });
        if (detail > 1) {
          for (const step of [-1, 1]) {
            const x = u + step * (r + 0.096);
            fbox(
              out,
              'trim',
              front,
              x - 0.057,
              x + 0.057,
              galleryStart + 0.248,
              galleryEnd + 0.041,
              -0.027,
              0.093,
              tint(colors.pale, 0.68 + 0.13 * variation(i)),
            );
          }
        }
      }
      arcade(out, front, low, high, galleryStart, roofLevel, holes, detail, {
        depth: 0.45,
        color: colors.shade,
        ornate: false,
      });
      fbox(
        out,
        'trim',
        front,
        low,
        high,
        galleryStart + 0.05,
        galleryStart + 0.26,
        -1.47,
        -0.06,
        colors.salmon,
        true,
      );
      ledge(out, front, low, high, roofLevel, detail);
    }
  }

  const facade = plane(west - 0.69, middle, 0, 1);
  const portal = arch(0, floor + 0.029, 6.44, 7.57, detail);
  const portalTop = floor + 11.56;
  arcade(out, facade, -port - 0.095, port + 0.095, floor, portalTop, [portal], detail, {
    depth: 0.69,
    color: colors.red,
    ornate: false,
  });
  if (detail > 0) {
    mould(
      out,
      facade,
      portal.ring,
      0,
      portal.y,
      portal.w,
      portal.h,
      0.051,
      detail,
      colors.pale,
      'inlay',
      0.119,
    );
    frame(out, facade, -3.85, 3.85, floor + 0.114, floor + 8.91, 0.119, 0.064, colors.pale);
    frame(out, facade, -1.53, 1.53, floor + 9.22, floor + 10.69, 0.096, 0.059, colors.pale);
    ledge(out, facade, -port - 0.18, port + 0.18, portalTop - 0.062, detail);
  }
  if (detail > 1) {
    for (const u of [-3.2, 3.2]) {
      rosette(out, facade, u, floor + 8.25, 0.274, 0.074, detail, colors.pale);
      frame(out, facade, u - 0.59, u + 0.59, floor + 9.23, floor + 10.66, 0.068, 0.06, colors.pale);
    }
    for (let i = -3; i <= 3; i++)
      for (let j = 0; j < 3; j++) {
        rosette(out, facade, i * 0.349, floor + 9.5 + j * 0.433, 0.131, 0.068, detail, colors.pale);
      }
  }

  // Carved piers frame a through passage under the vaulted gate.
  prism(
    out,
    'floor',
    west - 1.27,
    west + 0.22,
    middle - 3.48,
    middle + 3.48,
    -0.17,
    floor * 0.615,
    colors.salmon,
  );
  for (const s of [-1, 1]) {
    const a = middle + s * 3.39;
    prism(
      out,
      'wall',
      west + 0.018,
      courtyard[0],
      a - 0.236,
      a + 0.236,
      floor,
      floor + 7.42,
      colors.shade,
    );
  }
  prism(
    out,
    'plaster',
    west + 0.037,
    courtyard[0],
    middle - 3.37,
    middle + 3.37,
    floor + 7.24,
    floor + 7.42,
    colors.plaster,
    true,
  );
  if (detail > 1) {
    const rear = plane(west + 4.33, middle, 0, 1);
    arcade(
      out,
      rear,
      -3.38,
      3.38,
      floor,
      floor + 7.37,
      [arch(0, floor + 0.028, 2.56, 4.65, detail)],
      detail,
      { depth: 0.65, color: colors.shade, ornate: false },
    );
  }
}

function pavilion(out, u, z, y, r, detail, cream = true) {
  const sides = detail === 0 ? 6 : 8,
    h = r * 0.87;
  const pos = world(u, z),
    roofY = y + h + 0.25;
  lathe(
    out,
    'trim',
    pos,
    [
      [y - 0.23, r * 1.05, r * 1.05],
      [y, r * 1.05, r * 1.05],
    ],
    sides,
    colors.red,
  );
  for (let i = 0; i < sides; i++) {
    const a = (tau * (i + 0.5)) / sides;
    const x = u + r * 0.81 * Math.cos(a),
      v = z + r * 0.81 * Math.sin(a);
    stonePost(out, x, v, y, h, detail, r * 0.09);
  }
  lathe(
    out,
    'trim',
    pos,
    [
      [roofY - 0.38, r * 1.13, r * 1.13],
      [roofY - 0.24, r * 1.22, r * 1.22],
      [roofY, r * 0.91, r * 0.91],
    ],
    sides,
    tint(colors.salmon, 1.03),
  );
  const dome =
    detail === 0
      ? [
          [0, 0.88],
          [0.52, 0.76],
          [0.76, 0.54],
          [1, 0],
        ]
      : detail === 1
        ? [
            [0, 0.9],
            [0.23, 0.92],
            [0.63, 0.73],
            [0.89, 0.48],
            [1, 0],
          ]
        : [
            [0, 0.88],
            [0.115, 0.927],
            [0.282, 0.915],
            [0.506, 0.809],
            [0.71, 0.64],
            [0.883, 0.439],
            [0.98, 0.197],
            [1, 0],
          ];
  lathe(
    out,
    'canopy',
    pos,
    dome.map(([a, b]) => [roofY + a * r * 0.79, r * b, r * b]),
    detail === 3 ? 32 : detail === 2 ? 20 : sides,
    cream ? colors.cap : colors.roof,
  );
  if (detail > 0) {
    const m = roofY + r * 0.785,
      q = r * 0.081;
    lathe(
      out,
      'trim',
      pos,
      [
        [m, q, q],
        [m + q * 0.41, q * 1.18, q * 1.18],
        [m + q * 1.02, q * 0.61, q * 0.61],
        [m + q * 2.15, q * 0.26, q * 0.26],
        [m + q * 3.11, 0, 0],
      ],
      detail === 3 ? 10 : 6,
      colors.salmon,
    );
  }
}

function stonePost(out, u, z, y, h, detail, r = 0.18) {
  if (detail < 2) {
    prism(out, 'wall', u - r, u + r, z - r, z + r, y, y + h, colors.salmon);
    return;
  }
  prism(
    out,
    'trim',
    u - r * 1.32,
    u + r * 1.32,
    z - r * 1.32,
    z + r * 1.32,
    y,
    y + h * 0.117,
    colors.salmon,
  );
  prism(out, 'wall', u - r, u + r, z - r, z + r, y + h * 0.117, y + h * 0.849, colors.red);
  prism(
    out,
    'trim',
    u - r * 1.34,
    u + r * 1.34,
    z - r * 1.34,
    z + r * 1.34,
    y + h * 0.849,
    y + h,
    colors.salmon,
    true,
  );
  if (detail === 3) {
    prism(
      out,
      'inlay',
      u - r * 1.066,
      u + r * 1.066,
      z - r * 1.066,
      z + r * 1.066,
      y + h * 0.201,
      y + h * 0.231,
      tint(colors.pale, 0.95),
    );
    prism(
      out,
      'inlay',
      u - r * 1.12,
      u + r * 1.12,
      z - r * 1.12,
      z + r * 1.12,
      y + h * 0.731,
      y + h * 0.768,
      tint(colors.pale, 0.89),
    );
  }
}

function frontTurret(out, u, z, detail) {
  const r = 2.55,
    pos = world(u, z),
    n = 8;
  lathe(
    out,
    'wall',
    pos,
    [
      [floor - 0.03, r, r],
      [galleryStart - 0.21, r, r],
      [galleryStart - 0.03, r * 1.05, r * 1.05],
      [galleryStart + 0.18, r * 1.05, r * 1.05],
    ],
    n,
    colors.red,
  );
  lathe(
    out,
    'trim',
    pos,
    [
      [galleryStart + 0.12, r * 1.06, r * 1.06],
      [galleryStart + 0.33, r * 1.06, r * 1.06],
      [galleryStart + 0.54, r * 0.925, r * 0.925],
    ],
    n,
    colors.salmon,
  );
  if (detail > 0) {
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * tau) / n,
        x = u + r * 0.83 * Math.cos(a),
        v = z + r * 0.83 * Math.sin(a);
      stonePost(out, x, v, galleryStart + 0.36, roofLevel - galleryStart - 0.47, detail, 0.205);
      if (detail > 1 && Math.cos(a) < 0.55) {
        const F = plane(
          u + r * 0.933 * Math.cos(a),
          z + r * 0.933 * Math.sin(a),
          Math.sin(a),
          -Math.cos(a),
        );
        sandstoneNiches(out, F, -0.82, 0.82, detail);
      }
    }
  }
  lathe(
    out,
    'trim',
    pos,
    [
      [roofLevel - 0.25, r * 0.92, r * 0.92],
      [roofLevel - 0.115, r * 1.1, r * 1.1],
      [roofLevel + 0.15, r * 1.16, r * 1.16],
      [roofLevel + 0.28, r * 0.88, r * 0.88],
    ],
    n,
    colors.salmon,
  );
  pavilion(out, u, z, roofLevel + 0.28, r * 0.84, detail);
}

function base(out, detail) {
  horizontal(out, 'floor', groundRing, [], floor - 0.003, tint(colors.paving, 1.065));
  const sampled = [
    ...site.westGrades.map(([z, y]) => [west, z, y]),
    ...site.eastGrades
      .slice()
      .reverse()
      .map(([z, y]) => [east, z, y]),
  ];
  for (let i = 0; i < sampled.length; i++) {
    const [a, b, lower] = sampled[i],
      [c, d, upper] = sampled[(i + 1) % sampled.length];
    const grade = Math.min(-0.16, lower) - 0.47,
      next = Math.min(-0.16, upper) - 0.47;
    const g = detail > 0 ? grade * 0.44 : floor,
      h = detail > 0 ? next * 0.44 : floor;
    skin(
      out,
      'floor',
      P(a, b, grade),
      P(c, d, next),
      P(c, d, h),
      P(a, b, g),
      tint(colors.shade, 0.87 + 0.14 * variation(i)),
    );
    if (detail > 0) {
      skin(
        out,
        'wall',
        P(a, b, g),
        P(c, d, h),
        P(c, d, floor),
        P(a, b, floor),
        tint(colors.red, 0.89 + 0.1 * variation(i)),
      );
    }
  }
}

function forecourt(out, detail) {
  const { westEdge, grades } = site.apron,
    y = floor - 0.119;
  for (let i = 0; i + 1 < grades.length; i++) {
    const [a, grade] = grades[i],
      [b, next] = grades[i + 1];
    skin(
      out,
      'floor',
      P(westEdge, a, y),
      P(westEdge, b, y),
      P(west, b, floor - 0.036),
      P(west, a, floor - 0.036),
      tint(colors.paving, 0.87 + 0.11 * variation(i)),
    );
    const bottom = Math.min(grade, floor - 0.2) - 0.32,
      end = Math.min(next, floor - 0.2) - 0.32;
    skin(
      out,
      'floor',
      P(westEdge, a, bottom),
      P(westEdge, b, end),
      P(westEdge, b, y),
      P(westEdge, a, y),
      tint(colors.red, 0.82 + 0.09 * variation(i)),
    );
    if (detail === 3) {
      const f = plane(westEdge, a, 0, 1),
        len = b - a;
      fbox(
        out,
        'trim',
        f,
        0.006,
        len - 0.009,
        y - 0.12,
        y - 0.018,
        -0.058,
        0.059,
        tint(colors.salmon, 0.91),
      );
    }
  }
}

function roof(out, detail) {
  // The low river terrace is open through the east edge of the upper roof.
  const shell = [
    [west, north],
    [east, north],
    [east, riverCourt[2]],
    [riverCourt[0], riverCourt[2]],
    [riverCourt[0], riverCourt[3]],
    [east, riverCourt[3]],
    [east, south],
    [west, south],
  ];
  horizontal(out, 'canopy', shell, [courtRing(courtyard)], roofLevel, tint(colors.roof, 1.02));
  if (detail > 0) {
    horizontal(out, 'wall', shell, [courtRing(courtyard)], roofLevel - 0.21, colors.shade, true);
    const edge = plane(west + 1.02, middle, 0, 1);
    fbox(
      out,
      'trim',
      edge,
      north - middle + 4.22,
      south - middle - 4.22,
      roofLevel - 0.03,
      roofLevel + 0.31,
      -0.14,
      0.117,
      colors.red,
      true,
    );
    for (const [a, b, c, d] of [
      [16.23, 24.28, north + 3.8, north + 11.15],
      [33.7, 43.2, south - 12.09, south - 5.73],
      [49.43, 53.3, middle - 5.87, middle + 5.87],
    ]) {
      prism(out, 'wall', a, b, c, d, roofLevel - 0.01, roofLevel + 0.82, colors.red);
      prism(
        out,
        'trim',
        a - 0.11,
        b + 0.11,
        c - 0.11,
        d + 0.11,
        roofLevel + 0.82,
        roofLevel + 0.98,
        colors.salmon,
        true,
      );
    }
  }
}

function sideWalls(out, detail) {
  const length = east - west - 0.015;
  for (const [i, F] of [plane(east, north, -1, 0), plane(west, south, 1, 0)].entries()) {
    if (detail === 0) {
      fbox(out, 'wall', F, 0.003, length, floor, roofLevel, -0.64, 0, colors.red);
      continue;
    }
    const count = detail === 1 ? 8 : 13,
      holes = [];
    for (let j = 0; j < count; j++) {
      const u = (length * (j + 0.5)) / count,
        w = i === 0 ? 0.92 : 0.79;
      holes.push(arch(u, floor + 3.67, w, 1.72, detail));
    }
    arcade(out, F, 0, length, floor, roofLevel, holes, detail, { depth: 1.07 });
    ledge(out, F, 0, length, roofLevel, detail);
    if (detail > 1) {
      ledge(out, F, 0.03, length - 0.02, floor + 5.72, 2);
      if (detail === 3)
        for (const u of [length * 0.19, length * 0.36, length * 0.58, length * 0.78]) {
          fbox(
            out,
            'trim',
            F,
            u - 0.087,
            u + 0.087,
            floor + 0.62,
            floor + 5.42,
            0.012,
            0.097,
            tint(colors.salmon, 1.05),
          );
        }
    }
  }

  const southEnd = south - riverCourt[3],
    northEnd = riverCourt[2] - north;
  for (const [F, len] of [
    [plane(east, riverCourt[2], 0, -1), northEnd],
    [plane(east, south, 0, -1), southEnd],
  ]) {
    const count = detail === 3 ? 5 : 3,
      openings = [];
    if (detail > 0)
      for (let i = 0; i < count; i++) {
        let z = (len * (i + 0.5)) / count;
        openings.push(arch(z, floor + 3.57, 0.87, 1.68, detail));
        if (detail > 1) {
          const w = 0.61;
          openings.push({ ring: rect(z - w * 0.5, z + w * 0.5, floor + 7.21, floor + 8.48) });
        }
      }
    arcade(out, F, 0, len, floor, roofLevel, openings, detail, { depth: 0.72 });
    ledge(out, F, 0, len, roofLevel, detail);
    if (detail > 1) ledge(out, F, 0.016, len - 0.013, floor + 5.2, detail === 3 ? 2 : detail);
  }
}

function arrayCourt(plan) {
  const [a, b, c, d] = plan,
    length = b - a,
    width = d - c;
  return [
    [plane(a, d, 0, -1), width, 'west'],
    [plane(b, c, 0, 1), width, 'east'],
    [plane(a, c, 1, 0), length, 'north'],
    [plane(b, d, -1, 0), length, 'south'],
  ];
}

function corbel(out, F, u, y, detail) {
  const profile =
    detail === 3
      ? [
          [y - 0.92, 0.14],
          [y - 0.71, 0.26],
          [y - 0.51, 0.44],
          [y - 0.33, 0.63],
          [y - 0.13, 0.78],
        ]
      : [
          [y - 0.63, 0.14],
          [y - 0.48, 0.26],
          [y - 0.38, 0.44],
          [y - 0.23, 0.57],
          [y - 0.09, 0.66],
        ];
  for (const [i, [base, reach]] of profile.entries()) {
    const q = 0.105 + i * 0.029;
    const next = profile[i + 1]?.[0] ?? y + 0.05;
    fbox(
      out,
      'trim',
      F,
      u - q,
      u + q,
      base,
      next,
      0.04,
      reach,
      tint(colors.salmon, 0.86 + 0.17 * variation(Math.round(u * 17) + i)),
    );
  }
  const circle = tint(colors.pale, 0.8);
  if (detail === 3) {
    rosette(out, F, u, y - 0.13, 0.094, 0.792, 2, circle);
    const scroll = [
      [u - 0.115, y - 0.61],
      [u + 0.115, y - 0.61],
      [u + 0.154, y - 0.37],
      [u, y - 0.267],
      [u - 0.154, y - 0.37],
    ];
    flat(out, 'inlay', F, scroll, [], 0.448, tint(colors.pale, 0.66));
  }
}

function balcony(out, F, u, y, width, detail) {
  const a = u - width * 0.5,
    b = u + width * 0.5,
    roofBottom = y + 2.57;
  fbox(
    out,
    'trim',
    F,
    a - 0.139,
    b + 0.139,
    y - 0.163,
    y + 0.084,
    0.008,
    0.96,
    colors.salmon,
    true,
  );
  for (const x of [a + 0.113, b - 0.113]) {
    fbox(out, 'trim', F, x - 0.095, x + 0.095, y + 0.073, roofBottom, 0.739, 0.892, colors.salmon);
    fbox(
      out,
      'inlay',
      F,
      x - 0.109,
      x + 0.109,
      y + 0.1,
      y + 0.21,
      0.709,
      0.935,
      tint(colors.pale, 0.89),
    );
    if (detail > 2)
      fbox(
        out,
        'inlay',
        F,
        x - 0.104,
        x + 0.104,
        roofBottom - 0.23,
        roofBottom - 0.126,
        0.72,
        0.932,
        colors.pale,
      );
    corbel(out, F, x, y - 0.075, detail);
  }
  fbox(
    out,
    'trim',
    F,
    a - 0.22,
    b + 0.22,
    roofBottom - 0.11,
    roofBottom + 0.098,
    0.017,
    1.079,
    colors.red,
    true,
  );
  const roof = F.P;
  skin(
    out,
    'canopy',
    roof(a - 0.131, roofBottom, 0.973),
    roof(b + 0.131, roofBottom, 0.973),
    roof(b - 0.228, roofBottom + 0.64, 0.152),
    roof(a + 0.228, roofBottom + 0.64, 0.152),
    tint(colors.roof, 0.98),
  );
  tri(
    out,
    'canopy',
    roof(a - 0.131, roofBottom, 0.973),
    roof(a + 0.228, roofBottom + 0.64, 0.152),
    roof(a - 0.131, roofBottom, 0.017),
    colors.roof,
  );
  tri(
    out,
    'canopy',
    roof(b + 0.131, roofBottom, 0.973),
    roof(b + 0.131, roofBottom, 0.017),
    roof(b - 0.228, roofBottom + 0.64, 0.152),
    colors.roof,
  );
}

function centralCourt(out, detail) {
  for (const [F, length, side] of arrayCourt(courtyard)) {
    if (detail === 0) {
      fbox(out, 'wall', F, 0.008, length - 0.011, floor, roofLevel, -0.45, 0, colors.red);
      continue;
    }
    const axial = side === 'west' || side === 'east',
      center = length * 0.5;
    const openings = [];
    if (axial) {
      openings.push(arch(center, floor + 0.017, side === 'west' ? 2.68 : 3.12, 4.66, detail));
      for (const v of [-1, 1])
        openings.push(arch(center + v * length * 0.323, floor + 0.47, 0.97, 2.87, detail));
    } else {
      for (const f of [0.237, 0.505, 0.762]) {
        const u = length * f;
        openings.push({ ring: rect(u - 1.48, u + 1.48, floor + 0.03, floor + 4.1) });
      }
    }
    arcade(out, F, 0, length, floor, roofLevel, openings, detail, { depth: 0.79 });
    ledge(out, F, 0, length, floor + 4.89, detail);
    ledge(out, F, 0, length, roofLevel, detail);
    if (detail > 1) {
      if (detail === 3)
        for (const x of [
          length * 0.091,
          length * 0.188,
          length * 0.337,
          length * 0.663,
          length * 0.817,
          length * 0.909,
        ]) {
          const w = 0.59,
            h = 1.31,
            y = floor + 1.31;
          const r = ogee(x, y, w, h, 2);
          flat(out, 'trim', F, r, [], 0.031, tint(colors.shade, 0.92));
          mould(out, F, r, x, y, w, h, 0.043, 2, colors.salmon, 'trim', 0.09);
        }
      for (const x of [
        length * 0.098,
        length * 0.207,
        length * 0.418,
        length * 0.586,
        length * 0.795,
        length * 0.906,
      ]) {
        const y = floor + 5.39,
          h = 2.46,
          w = 0.91;
        const r = ogee(x, y, w, h, detail);
        flat(out, 'trim', F, r, [], 0.026, tint(colors.shade, 0.89));
        mould(out, F, r, x, y, w, h, 0.035, detail, tint(colors.salmon, 0.93), 'trim', 0.098);
        if (detail === 3) {
          frame(
            out,
            F,
            x - 0.685,
            x + 0.685,
            y - 0.185,
            y + h + 0.218,
            0.038,
            0.057,
            tint(colors.pale, 0.94),
          );
          rosette(out, F, x, y + 1.19, 0.177, 0.061, detail, tint(colors.pale, 0.83));
        }
      }
      for (const x of [length * 0.24, length * 0.76])
        balcony(out, F, x, floor + 6.01, 1.71, detail);
      if (detail === 3)
        for (let x = 1.04; x < length - 0.83; x += 1.61) {
          corbel(out, F, x, floor + 4.85, detail);
        }
    }
  }
}

function riverFacade(out, detail) {
  const [a, b, c, d] = riverCourt,
    length = d - c;
  const edges = arrayCourt([a, b, c, d]);
  for (const [F, len, side] of edges.filter(([, , kind]) => kind !== 'east')) {
    const openings =
      detail > 0
        ? [arch(len * 0.5, floor + 0.033, side === 'west' ? 3.24 : 5.12, 5.21, detail)]
        : [];
    const finish = side === 'west' ? colors.red : tint(colors.salmon, 0.98);
    arcade(out, F, 0, len, floor, roofLevel, openings, detail, { depth: 0.85, color: finish });
    ledge(out, F, 0, len, roofLevel, detail);
    if (detail > 1) {
      for (const v of [1, -1]) {
        const u = len * (0.5 + v * 0.28),
          y = floor + 0.61,
          w = 0.98,
          h = 2.39;
        const r = ogee(u, y, w, h, detail);
        flat(out, 'plaster', F, r, [], 0.022, colors.plaster);
        mould(out, F, r, u, y, w, h, 0.056, detail, colors.pale, 'trim', 0.08);
      }
      ledge(out, F, 0, len, floor + 6.32, detail === 3 ? 2 : detail);
      if (detail === 3)
        for (let u = 0.85; u < len - 0.73; u += 1.52) {
          rosette(out, F, u, roofLevel - 0.72, 0.219, 0.058, 2, tint(colors.pale, 0.87));
        }
    }
  }

  const F = plane(east, d, 0, -1),
    openings = [];
  if (detail > 0)
    for (let i = 0; i < 8; i++) {
      const u = (length * (i + 0.5)) / 8;
      openings.push({ ring: rect(u - 0.87, u + 0.87, floor + 1.09, floor + 2.73) });
    }
  arcade(out, F, 0, length, floor, floor + 3.51, openings, detail, { depth: 0.66, ornate: false });
  ledge(out, F, 0, length, floor + 3.47, detail);
  if (detail > 1)
    for (const { ring } of openings) {
      const [[first, y], [last], [, top]] = ring;
      for (let j = 1; j < 4; j++) {
        const u = first + ((last - first) * j) / 4;
        fbox(out, 'trim', F, u - 0.036, u + 0.036, y, top, -0.12, 0.032, colors.salmon);
      }
    }
  for (const [i, v] of [c + 0.64, d - 0.61].entries()) {
    const r = detail === 0 ? 1.42 : i === 0 ? 1.74 : 1.68;
    const x = east - 0.98,
      n = detail === 0 ? 6 : i === 0 ? 16 : 8;
    lathe(
      out,
      'wall',
      world(x, v),
      [
        [floor - 0.04, r, r],
        [floor + 3.27, r, r],
        [floor + 3.43, r * 1.05, r * 1.05],
      ],
      n,
      colors.red,
    );
    if (detail > 0) pavilion(out, x, v, floor + 3.41, r * 0.87, detail, i === 0);
  }
}

function build(out, detail) {
  base(out, detail);
  forecourt(out, detail);
  roof(out, detail);
  sideWalls(out, detail);
  westFront(out, detail);
  frontTurret(out, west + 1.42, north + 2.43, detail);
  frontTurret(out, west + 1.42, south - 2.45, detail);
  centralCourt(out, detail);
  riverFacade(out, detail);
}

export const buildSkyline = layered((out) => build(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => build(out, 1), { over: LAYERS });
export const buildStreet = layered((out) => build(out, 2), { over: LAYERS });
export const buildCloseup = layered((out) => build(out, 3), { over: LAYERS });
export const buildMaster = buildCloseup;
