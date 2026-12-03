import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  green: { slot: 'roof', graph: 'metal_copper', roughness: 0.87 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};
const tint = {
  stone: rgb('af9a7c'),
  ashlar: rgb('c9b49a'),
  roof: rgb('ae7050'),
  hood: rgb('b87955'),
  trim: rgb('c1aa8d'),
  green: rgb('668276'),
  wood: rgb('624c3d'),
  glass: rgb('767d74'),
};
const F = wallFace(...site.front),
  Y = (y) => site.grade + y;
const xz = ([x, , z]) => [x, z];
const center = (r) => r.reduce(([x, z], p) => [x + p[0] / r.length, z + p[1] / r.length], [0, 0]);
const faces = (r) => outwardRing(r).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const scale = (ring, c, f) => ring.map(([x, z]) => [c[0] + (x - c[0]) * f, c[1] + (z - c[1]) * f]);

function block(mesh, ring, bottom, top, slot = 'stone', color = tint.stone) {
  extrude(mesh, slot, ring, Y(bottom), Y(top), color, { topSlot: 'tile', topColor: tint.roof });
}

function roof(out, F, u, d, eave, ridge, level) {
  const middle = (u[0] + u[1]) * 0.5;
  gableRoof(
    out,
    'tile',
    xz(F.P(middle, 0, d[0])),
    xz(F.P(middle, 0, d[1])),
    u[1] - u[0],
    Y(eave),
    Y(ridge),
    tint.roof,
    { overhang: level === 0 ? 0.12 : 0.23, endSlot: 'stone', endColor: tint.stone },
  );
}

function profile(out, slot, ring, layers, color) {
  const c = center(ring);
  const rows = layers.map(([h, f]) => outwardRing(scale(ring, c, f)).map(([x, z]) => [x, Y(h), z]));
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1],
      b = rows[j];
    for (let i = 0; i < a.length; i++) {
      const n = (i + 1) % a.length;
      quad4(out, slot, a[i], a[n], b[n], b[i], color);
    }
  }
  fan(out, slot, rows.at(-1), color);
}

function arch(out, S, u, y, w, h, d, level, { door = false, blind = false } = {}) {
  const slot = blind ? 'ashlar' : door ? 'wood' : 'glass',
    color = blind ? rgb('897662') : tint[slot];
  if (level <= 1) {
    const r = w * 0.5,
      s = y + h - r;
    const head = roundArch(r, 4)
      .reverse()
      .map(([v, p]) => S.P(u + v, Y(s + p), d));
    fan(out, slot, [S.P(u - r, Y(y), d), S.P(u + r, Y(y), d), ...head], color);
    return;
  }
  opening(out, S, u, Y(y), w, h, {
    head: 'round',
    d,
    frameWidth: blind ? 0.16 : 0.13,
    frameDepth: 0.12,
    glassSlot: slot,
    glass: color,
    frameSlot: 'ashlar',
    frame: tint.ashlar,
    sill: !blind && !door,
    mullions: door || blind || level < 2 ? 0 : 1,
  });
}

function pediment(out, level) {
  const left = 8.14,
    right = 20.62,
    middle = 14.38;
  fbox(out, 'stone', F, left, right, Y(11.18), Y(14.45), -59.2, 0.52, tint.stone);
  fbox(out, 'stone', F, left, right, Y(14.45), Y(24.12), -59.2, -0.47, tint.stone);
  fbox(out, 'stone', F, -0.09, F.length + 0.07, Y(0.07), Y(11.24), -0.58, 0.55, tint.stone);
  const P = (u, h, d = 0.53) => F.P(u, Y(h), d);
  const r = 3.05,
    s = 18.17,
    lower = 14.52;
  for (const [a, b] of [
    [left, middle - r],
    [middle + r, right],
  ]) {
    fbox(out, 'stone', F, a, b, Y(14.45), Y(24.12), -0.64, 0.53, tint.stone);
  }
  const head = roundArch(r, [5, 7, 9, 12][level]);
  for (const [i, [u, h]] of head.slice(0, -1).entries()) {
    const [v, k] = head[i + 1];
    quad4(
      out,
      'stone',
      P(middle + u, s + h),
      P(middle + v, s + k),
      P(middle + v, 24.12),
      P(middle + u, 24.12),
      tint.stone,
    );
    quad4(
      out,
      'ashlar',
      P(middle + v, s + k),
      P(middle + u, s + h),
      P(middle + u, s + h, -0.46),
      P(middle + v, s + k, -0.46),
      tint.trim,
    );
  }
  for (const [side, reverse] of [
    [-1, false],
    [1, true],
  ]) {
    const u = middle + side * r;
    const a = P(u, lower),
      b = P(u, s),
      c = P(u, s, -0.46),
      d = P(u, lower, -0.46);
    quad4(out, 'ashlar', ...(reverse ? [b, a, d, c] : [a, b, c, d]), tint.trim);
  }
  tri(out, 'stone', P(left, 24.12), P(right, 24.12), P(middle, 27.1), tint.stone);
  for (const [u, w, h] of [
    [4.58, 1.73, 4.68],
    [14.38, 2.71, 5.6],
    [25.62, 1.73, 4.68],
  ])
    arch(out, F, u, 0.1, w, h, 0.6, level, { door: true });
  for (const [i, d] of [0.62, 1.01, 1.43, 1.87].entries())
    fbox(
      out,
      'ashlar',
      F,
      -0.25,
      F.length + 0.22,
      Y(-0.86),
      Y(0.038 - i * 0.195),
      -0.34,
      d,
      rgb('949087'),
    );
  if (level >= 1)
    for (const u of [8.28, 20.5])
      fbox(out, 'ashlar', F, u - 0.16, u + 0.16, Y(11.16), Y(24.06), 0.52, 0.58, tint.trim);
}

function chapel(out, mesh, level) {
  const r = site.dome,
    c = center(r);
  block(mesh, site.chapel, site.foundation - site.grade, 15.35);
  block(mesh, r, 15.28, 28.35, 'ashlar', rgb('b5a38d'));
  const courses =
    level === 0
      ? [
          [27.91, 1.014],
          [29.02, 1.01],
        ]
      : [
          [27.91, 1.014],
          [28.56, 1.036],
          [29.02, 1.01],
        ];
  profile(out, 'ashlar', r, courses, tint.ashlar);
  for (const S of faces(r)) {
    arch(out, S, S.length * 0.5, 20.83, Math.min(S.length * 0.48, 5.5), 6.04, 0.04, level);
    if (level >= 1)
      for (const u of [0.31, S.length - 0.31])
        fbox(out, 'ashlar', S, u - 0.3, u + 0.3, Y(16.46), Y(28.66), -0.12, 0.18, tint.ashlar);
  }
  const curve =
    level === 0
      ? [
          [29.02, 1.01],
          [40.37, 0.8],
          [47.7, 0.47],
          [51.11, 0.14],
        ]
      : [
          [29.02, 1.01],
          [33.88, 0.94],
          [40.37, 0.8],
          [45.39, 0.61],
          [49.03, 0.39],
          [51.11, 0.14],
        ];
  profile(out, 'tile', r, curve, tint.hood);
  if (level >= 1) {
    for (let edge = 0; edge < r.length; edge++) {
      const adjacent = scale(r, c, 1.003);
      for (let row = 1; row < curve.length; row++) {
        const a = curve[row - 1],
          b = curve[row],
          p = adjacent[edge];
        const q = [
          p[0] + (r[(edge + 1) % r.length][0] - p[0]) * 0.024,
          p[1] + (r[(edge + 1) % r.length][1] - p[1]) * 0.024,
        ];
        const P = (v, [y, k]) => [c[0] + (v[0] - c[0]) * k, Y(y + 0.025), c[1] + (v[1] - c[1]) * k];
        quad4(out, 'ashlar', P(p, a), P(q, a), P(q, b), P(p, b), rgb('a07052'));
      }
    }
  }
  lathe(
    out,
    'ashlar',
    c,
    [
      [Y(51.1), 2.45, 2.45],
      [Y(51.48), 2.45, 2.45],
      [Y(52.82), 1.92, 1.92],
    ],
    8,
    tint.trim,
  );
  lathe(
    out,
    'green',
    c,
    [
      [Y(52.82), 2.05, 2.05],
      [Y(53.65), 1.36, 1.36],
      [Y(54.58), 0.26, 0.26],
      [Y(55.29), 0.1, 0.1],
    ],
    8,
    tint.green,
  );
  const smaller = level === 0 ? site.newSacristy.filter((_, i) => i % 2 === 0) : site.newSacristy,
    c2 = center(smaller);
  block(mesh, site.sacristyBase, 11.12, 15.1);
  block(mesh, scale(smaller, c2, 0.95), 15.04, 18.02, 'ashlar');
  profile(
    out,
    'tile',
    smaller,
    [
      [18.01, 0.97],
      [20.5, 0.87],
      [22.63, 0.55],
      [23.72, 0.12],
    ],
    tint.hood,
  );
  lathe(
    out,
    'ashlar',
    c2,
    [
      [Y(23.7), 0.74, 0.74],
      [Y(26.66), 0.53, 0.53],
    ],
    8,
    tint.trim,
  );
  lathe(
    out,
    'tile',
    c2,
    [
      [Y(26.66), 0.67, 0.67],
      [Y(27.18), 0.03, 0.03],
    ],
    8,
    tint.roof,
  );
  block(mesh, site.oldSacristy, 11.13, 14.83);
  const c3 = center(site.oldSacristy);
  lathe(
    out,
    'tile',
    c3,
    [
      [Y(14.82), 6.1, 6.1],
      [Y(18.64), 4.95, 4.95],
      [Y(20.71), 2.77, 2.77],
      [Y(21.81), 0.36, 0.36],
    ],
    level === 0 ? 8 : 12,
    tint.hood,
  );
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  block(mesh, site.outline, site.foundation - site.grade, 11.24);
  const nave = { u: [8.14, 20.62], d: [-60, 0.46], eave: 24.12, ridge: 27.13 };
  roof(out, F, nave.u, nave.d, nave.eave, nave.ridge, level);
  for (const [i, aisle] of site.aisle.entries()) {
    const [left, right] = aisle.u,
      [back, front] = aisle.d;
    const low = i === 0 ? left : right,
      high = i === 0 ? right : left;
    const P = (u, y, d) => F.P(u, Y(y), d);
    const A = P(low, aisle.eave, back),
      B = P(low, aisle.eave, front);
    const C = P(high, aisle.ridge, front),
      D = P(high, aisle.ridge, back);
    quad4(out, 'tile', ...(i === 0 ? [A, B, C, D] : [D, C, B, A]), tint.roof);
    const sill = P(high, aisle.eave, front),
      rear = P(high, aisle.eave, back);
    tri(out, 'stone', ...(i === 0 ? [B, sill, C] : [sill, B, C]), tint.stone);
    tri(out, 'stone', ...(i === 0 ? [rear, A, D] : [A, rear, D]), tint.stone);
  }
  for (const [a, b] of [
    [-3.5, 8.24],
    [20.51, 35.12],
  ]) {
    const T = wallFace(xz(F.P(a, 0, -62.26)), xz(F.P(b, 0, -62.26)));
    fbox(out, 'stone', T, 0, T.length, Y(10.7), Y(19.0), -6.6, 6.5, tint.stone);
    gableRoof(out, 'tile', xz(T.P(0, 0)), xz(T.P(T.length, 0)), 13.1, Y(19), Y(22.29), tint.roof, {
      endSlot: 'stone',
      endColor: tint.stone,
      overhang: 0.23,
    });
  }
  pediment(out, level);
  const tower = site.belfry;
  block(mesh, tower, 19.0, 29.76, 'ashlar');
  for (const S of faces(tower)) {
    if (level >= 1) {
      for (const u of [0.18, 0.5, 0.82])
        arch(out, S, S.length * u, 23.97, S.length * 0.246, 4.75, 0.035, level);
    } else {
      arch(out, S, S.length * 0.5, 23.97, S.length * 0.75, 4.75, 0.035, level);
    }
  }
  profile(
    out,
    'tile',
    tower,
    [
      [29.76, 1.035],
      [32.68, 0.17],
      [32.83, 0.03],
    ],
    tint.roof,
  );
  const bellBase = [
    F.P(34.4, 0, -55.6),
    F.P(38.7, 0, -55.6),
    F.P(38.7, 0, -51.93),
    F.P(34.4, 0, -51.93),
  ].map(xz);
  block(mesh, bellBase, 11.04, 32.08, 'ashlar', tint.stone);
  for (const S of faces(bellBase))
    arch(out, S, S.length * 0.5, 27.55, S.length * 0.5, 3.35, 0.031, level);
  profile(
    out,
    'green',
    bellBase,
    [
      [32.07, 1.08],
      [32.6, 0.89],
      [33.38, 0.55],
      [34.42, 0.3],
      [35.15, 0.07],
    ],
    rgb('665e50'),
  );
  const c = center(bellBase);
  lathe(
    out,
    'ashlar',
    c,
    [
      [Y(35.11), 0.13, 0.13],
      [Y(35.49), 0.14, 0.14],
      [Y(35.63), 0.024, 0.024],
    ],
    6,
    rgb('a48b58'),
  );
  chapel(out, mesh, level);
  if (level >= 1)
    for (const [side, a] of [
      [0, site.outline[13]],
      [1, site.outline[16]],
    ]) {
      const b = side ? site.outline[17] : site.outline[10],
        S = side ? wallFace(a, b) : wallFace(b, a);
      const n = side ? 9 : 8;
      for (let i = 0; i < n; i++)
        arch(out, S, (S.length * (i + 0.52)) / n, 1.0, 3.28, 8.66, 0.043, level, { blind: true });
    }
}

export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
