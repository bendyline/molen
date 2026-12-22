import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  laterite: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.98 },
  broken: { slot: 'trim', graph: 'stone_drywall', roughness: 0.98 },
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  platform: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.97 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const rust = rgb('a17660'),
  pale = rgb('b2a58b'),
  dark = rgb('867450'),
  raw = rgb('95705b'),
  gray = rgb('a18f78');
const tints = ['957461', 'a5806a', '9c7864', '9b806b', '9b7960', 'aa856f'].map(rgb);
const F = wallFace(...site.front);
const w = F.length;
const y = (n) => site.grade + n;
const xz = ([x, , z]) => [x, z];

function perimeter(out, mesh, level) {
  const native = level === 0 ? site.outline.filter((_, i) => i % 2 === 0) : site.outline;
  extrude(mesh, 'laterite', native, site.foundation, y(2.82), rust, {
    topSlot: 'platform',
    topColor: gray,
  });
  for (const [j, row] of site.ruins.entries()) {
    if (level === 0 && row.height < 2.5) continue;
    const r = outwardRing(row.ring);
    const height = (p) =>
      row.grade +
      row.height * (0.81 + 0.16 * Math.sin(p[0] * 0.26 + j) + 0.057 * Math.cos(p[1] * 0.57));
    if (!mesh.addCap('platform', 'palette:#ffffff', r, [], height, [0, 1, 0], (p) => p, pale))
      throw Error('St Augustine: invalid ruin footprint ' + row.way);
    for (const [i, p] of r.entries()) {
      const q = r[(i + 1) % r.length],
        A = [p[0], row.base, p[1]],
        B = [q[0], row.base, q[1]];
      const C = [q[0], height(q), q[1]],
        D = [p[0], height(p), p[1]];
      quad4(out, 'laterite', A, B, C, D, tints[(i + j) % tints.length]);
      if (level >= 2 && i % 2 === 0) {
        const face = wallFace(p, q);
        const edge = height(p);
        if (face.length < 0.58) continue;
        fbox(
          out,
          'broken',
          face,
          0.14,
          Math.min(face.length - 0.08, 4.68),
          edge - 0.21,
          edge + 0.041,
          -0.04,
          0.041,
          raw,
        );
      }
    }
  }
}

function tornWall(out, points, low, depth, d, level) {
  for (const [i, [u, h]] of points.slice(0, -1).entries()) {
    const [v, k] = points[i + 1],
      tint = tints[i % tints.length];
    const p = (a, b, c) => F.P(a, y(b), c);
    quad4(out, 'laterite', p(u, low, d), p(v, low, d), p(v, k, d), p(u, h, d), tint);
    quad4(
      out,
      'laterite',
      p(v, low, d - depth),
      p(u, low, d - depth),
      p(u, h, d - depth),
      p(v, k, d - depth),
      tint,
    );
    quad4(out, 'broken', p(u, h, d), p(v, k, d), p(v, k, d - depth), p(u, h, d - depth), pale);
    if (i === 0 || i === points.length - 2) {
      const a = i === 0 ? u : v,
        b = i === 0 ? h : k;
      const Q = [p(a, low, d - depth), p(a, low, d), p(a, b, d), p(a, b, d - depth)];
      quad4(out, 'broken', ...(i === 0 ? Q : Q.toReversed()), raw);
    }
    if (level >= 2 && v - u > 0.7 && Math.min(h, k) - low > 1.5)
      fbox(
        out,
        'broken',
        F,
        u + 0.1,
        v - 0.09,
        y(Math.min(h, k) - 0.86),
        y(Math.min(h, k) - 0.48),
        d - 0.045,
        d + 0.073,
        raw,
      );
  }
}

function exposedArch(out, level) {
  const left = w * 0.463,
    right = w * 0.961,
    u = w * 0.747,
    r = 1.41,
    depth = 3.12,
    d = -0.91;
  const span = roundArch(r, [4, 7, 12, 17][level]);
  const spring = 38.55,
    eave = 44.32,
    base = 31.41;
  for (const [l, h] of [
    [left, u - r],
    [u + r, right],
  ])
    fbox(out, 'laterite', F, l, h, y(base), y(eave), d - depth, d, rust);
  const P = (a, h, offset = 0) => F.P(u + a, y(h), d + offset);
  for (const [i, [a, b]] of span.slice(0, -1).entries()) {
    const [c, e] = span[i + 1],
      A = spring + b,
      B = spring + e;
    quad4(out, 'laterite', P(a, A), P(c, B), P(c, eave), P(a, eave), gray);
    quad4(
      out,
      'render',
      P(c, B, -depth),
      P(a, A, -depth),
      P(a, eave, -depth),
      P(c, eave, -depth),
      pale,
    );
    quad4(out, 'broken', P(c, B), P(a, A), P(a, A, -depth), P(c, B, -depth), pale);
    if (level >= 1)
      quad4(
        out,
        'broken',
        P(a, A, 0.09),
        P(c, B, 0.09),
        P(c, B + 0.32, 0.09),
        P(a, A + 0.32, 0.09),
        raw,
      );
  }
  for (const [l, h] of [
    [left, left + 0.7],
    [right - 0.81, right],
  ])
    fbox(out, 'render', F, l, h, y(29.1), y(eave - 0.21), d - depth - 0.012, d + 0.022, pale);
  // The exposed parapet is a partial crest with a narrow surviving south pier.
  tornWall(
    out,
    [
      [left + 0.015, 44.53],
      [left + 0.51, 44.89],
      [u - 0.24, 44.69],
      [u + 0.98, 45.37],
      [right - 0.46, 45.48],
      [right, 46],
    ],
    eave - 0.035,
    depth,
    d,
    level,
  );
}

function standingTower(out, level) {
  tornWall(
    out,
    [
      [0.17, 8.13],
      [1.09, 10.66],
      [3.19, 16.28],
      [5.56, 24.79],
      [9.24, 30.83],
      [11.3, 34.47],
      [13.4, 35.41],
      [16.65, 35.21],
      [w - 0.28, 35.45],
    ],
    2.73,
    4.33,
    -1.21,
    level,
  );
  tornWall(
    out,
    [
      [1.08, 7.72],
      [3.2, 13.58],
      [4.43, 22.7],
      [6.22, 30.52],
      [8.09, 36.82],
      [9.61, 42.18],
      [11.22, 41.12],
    ],
    2.7,
    2.06,
    -4.94,
    level,
  );
  exposedArch(out, level);
  const rows = [
    [6.78, 2.94, w - 0.25],
    [14.21, 4.5, w - 0.4],
    [24.67, 7.03, w - 0.42],
    [31.56, w * 0.438, w - 0.39],
    [43.36, w * 0.465, w * 0.96],
  ];
  for (const [base, l, r] of rows)
    fbox(out, 'broken', F, l, r, y(base), y(base + 0.34), -5.48, -0.63, pale);
  if (level >= 1) {
    for (const [a, b] of [
      [9.58, 1.2],
      [18.75, 1.55],
      [28.0, 1.03],
    ]) {
      const u = w * 0.73;
      const P = (x, z) => F.P(u + x, y(a + z), -1.13);
      quad4(out, 'shade', P(-b / 2, 0), P(b / 2, 0), P(b / 2, b * 1.39), P(-b / 2, b * 1.39), dark);
    }
    for (const i of [0, 1, 2, 3, 4, 5]) {
      const u = w * 0.488 + i * w * 0.085;
      const high = 44.86 + i * 0.14;
      if (level >= 2)
        fbox(
          out,
          'broken',
          F,
          u - 0.14,
          u + 0.17,
          y(high - 0.26),
          y(high + 0.68),
          -1.18,
          -0.69,
          gray,
        );
    }
  }
}

function renderRuin(out, level) {
  const mesh = withFootprintCaps(out);
  perimeter(out, mesh, level);
  standingTower(out, level);
}

export const buildSkyline = layered((out) => renderRuin(out, 0));
export const buildDistrict = layered((out) => renderRuin(out, 1));
export const buildStreet = layered((out) => renderRuin(out, 2));
export const buildCloseup = layered((out) => renderRuin(out, 3));
export const buildMaster = buildCloseup;
