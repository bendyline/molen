import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  plinth: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.78 },
  plaque: { slot: 'door', graph: 'metal_painted', roughness: 0.81 },
};
const C = {
  stone: rgb('a88066'),
  top: rgb('b29276'),
  base: rgb('b3a18d'),
  globe: rgb('4c5150'),
  entry: rgb('514942'),
  ink: rgb('d0ae66'),
};
const { grade: g, center } = site;
const scaled = (ring, c, t) => ring.map((p) => p.map((x, i) => c[i] + (x - c[i]) * t));
const symbols = {
  E: [
    [
      [0.5, 1],
      [-0.5, 1],
    ],
    [
      [-0.5, 1],
      [-0.5, 0],
    ],
    [
      [-0.5, 0.53],
      [0.25, 0.53],
    ],
    [
      [-0.5, 0],
      [0.5, 0],
    ],
  ],
  N: [
    [
      [-0.5, 0],
      [-0.5, 1],
    ],
    [
      [-0.5, 1],
      [0.5, 0],
    ],
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  S: [
    [
      [0.5, 1],
      [-0.5, 1],
    ],
    [
      [-0.5, 1],
      [-0.5, 0.53],
    ],
    [
      [-0.5, 0.53],
      [0.5, 0.53],
    ],
    [
      [0.5, 0.53],
      [0.5, 0],
    ],
    [
      [0.5, 0],
      [-0.5, 0],
    ],
  ],
  O: [
    [
      [0.43, 1],
      [-0.43, 1],
    ],
    [
      [-0.43, 1],
      [-0.5, 0.12],
    ],
    [
      [-0.5, 0.12],
      [-0.39, 0],
    ],
    [
      [-0.39, 0],
      [0.43, 0],
    ],
    [
      [0.43, 0],
      [0.49, 0.89],
    ],
    [
      [0.49, 0.89],
      [0.43, 1],
    ],
  ],
};

function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'plinth', site.outline, site.foundation, g + 0.58, C.base);
  const ring = outwardRing(site.core),
    cut = scaled(ring, center, 0.72);
  extrude(out, 'stone', ring, g + 0.52, g + 4.13, C.stone);
  extrude(out, 'stone', scaled(ring, center, 1.029), g + 3.95, g + 4.31, C.top);
  for (const [i, p] of ring.entries()) {
    const j = (i + 1) % ring.length,
      q = ring[j];
    const a = [p[0], g + 4.26, p[1]],
      b = [q[0], g + 4.26, q[1]];
    const c = [cut[j][0], g + 23.66, cut[j][1]],
      d = [cut[i][0], g + 23.66, cut[i][1]];
    tri(out, 'stone', a, b, c, C.stone);
    tri(out, 'stone', a, c, d, C.stone);
    const F = wallFace(p, q);
    fbox(
      out,
      'plaque',
      F,
      F.length * 0.5 - 1.17,
      F.length * 0.5 + 1.17,
      g + 0.63,
      g + 3.15,
      0.019,
      0.13,
      C.entry,
    );
    if (detail) {
      const lerp = (x, y, t) => x.map((v, i) => v + (y[i] - v) * t);
      const dir = F.normal;
      const mark = (u, h) => {
        const t = h / 19.4;
        return lerp(lerp(a, d, t), lerp(b, c, t), 0.5 + u * 0.131).map(
          (x, j) => x + (j === 1 ? 0 : 0.038 * dir[j === 0 ? 0 : 1]),
        );
      };
      const letterPoint = (u, v) => mark(u, 17.24 + v * 1.67);
      if (detail > 1)
        quad4(
          out,
          'stone',
          mark(-1.12, 4.92),
          mark(1.12, 4.92),
          mark(1.12, 15.28),
          mark(-1.12, 15.28),
          C.top,
        );
      const [x, z] = F.normal;
      const symbol = Math.abs(x) > Math.abs(z) ? (x > 0 ? 'E' : 'O') : z > 0 ? 'S' : 'N';
      for (const [[u1, v1], [u2, v2]] of symbols[symbol]) {
        const h = v1 === v2 ? 0.094 : 0,
          w = h ? 0 : 0.092;
        const points = [
          letterPoint(u1 - w, v1 - h),
          letterPoint(u2 - w, v2 - h),
          letterPoint(u2 + w, v2 + h),
          letterPoint(u1 + w, v1 + h),
        ];
        if (h ? u2 < u1 : v2 > v1) points.reverse();
        quad4(out, 'trim', ...points, C.ink);
      }
    }
  }
  extrude(out, 'stone', scaled(cut, center, 1.03), g + 23.59, g + 24.29, C.top);
  extrude(out, 'stone', scaled(cut, center, 0.59), g + 24.26, g + 25.4, C.top);
  const bands = detail ? [0, 0.16, 0.28, 0.41, 0.5, 0.59, 0.72, 0.84, 1] : [0, 0.2, 0.5, 0.8, 1];
  const radius = 2.32;
  lathe(
    out,
    'trim',
    center,
    bands.map((t) => {
      const h = radius * (2 * t - 1);
      const r = Math.sqrt(Math.max(0, radius * radius - h * h));
      return [g + 30 - radius + h, r, r];
    }),
    [9, 16, 22, 30][detail],
    C.globe,
  );
  for (const [i, p] of site.markers.entries()) {
    const center = p.ring.reduce((a, q) => a.map((n, j) => n + q[j] / p.ring.length), [0, 0]);
    const h = g + 4.52 + (i % 2) * 0.18;
    extrude(out, 'stone', p.ring, site.foundation, h - 0.77, C.stone);
    extrude(out, 'stone', scaled(p.ring, center, 0.83), h - 0.82, h, C.top);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
