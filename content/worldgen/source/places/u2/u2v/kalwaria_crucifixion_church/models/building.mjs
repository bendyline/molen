import {
  abox,
  fbox,
  quad4,
  tri,
  facade,
  opening,
  lathe,
  rgb,
  outwardRing,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { parts } from './outline-data.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.8, metallic: 0.35 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.76, metallic: 0.45 },
  door: { slot: 'door', graph: 'metal_painted', roughness: 0.8, metallic: 0.3 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.45, metallic: 0.1 },
};
const C = rgb('e2ddcd'),
  S = rgb('d2c5ad'),
  R = rgb('555650'),
  P = rgb('8cbaac'),
  D = rgb('333a38'),
  G = rgb('333b38');
function cap(out, slot, ring, y, color) {
  const ids = earcut(ring.flat(), [], 2);
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids.slice(i, i + 3).map((n) => [ring[n][0], y, ring[n][1]]);
    const cross =
      (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]);
    if (cross < 0) [p[1], p[2]] = [p[2], p[1]];
    tri(out, slot, ...p, color);
  }
}
function extrude(out, slot, ring, low, high, color) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    quad4(
      out,
      slot,
      [a[0], low, a[1]],
      [b[0], low, b[1]],
      [b[0], high, b[1]],
      [a[0], high, a[1]],
      color,
    );
  }
  cap(out, slot, ring, high, color);
}
function slope(out, F, a, b, width, depth, color) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    nx = (-(b[1] - a[1]) / len) * width,
    ny = ((b[0] - a[0]) / len) * width;
  const ps = [
      [a[0], a[1]],
      [b[0], b[1]],
      [b[0] + nx, b[1] + ny],
      [a[0] + nx, a[1] + ny],
    ],
    f = ps.map((p) => F.P(...p, depth)),
    r = ps.map((p) => F.P(...p, 0));
  quad4(out, 'stone', ...f, color);
  for (let i = 0; i < 4; i++)
    quad4(out, 'stone', r[i], r[(i + 1) % 4], f[(i + 1) % 4], f[i], color);
}
function spire(out, tier) {
  const n = [6, 8, 12, 16][tier],
    lat = (slot, layers, col, sides = n) =>
      lathe(
        out,
        slot,
        [0, 0],
        layers.map(([y, r]) => [y, r, r]),
        sides,
        col,
      );
  lat(
    'roof',
    [
      [9.7, 0.89],
      [10.9, 0.89],
      [11.05, 1.04],
    ],
    R,
    8,
  );
  const gallery = (lo, hi, r) => {
    lat(
      'copper',
      [
        [lo, r + 0.15],
        [lo + 0.14, r + 0.15],
        [lo + 0.22, r],
      ],
      P,
      8,
    );
    lat(
      'copper',
      [
        [hi - 0.22, r],
        [hi - 0.1, r + 0.16],
        [hi, r + 0.16],
      ],
      P,
      8,
    );
    for (let i = 0; i < 8; i += tier ? 1 : 2) {
      const a = (i * Math.PI) / 4,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      abox(out, 'copper', [x - 0.1, lo + 0.2, z - 0.1], [x + 0.1, hi - 0.2, z + 0.1], P);
      if (tier >= 2) {
        abox(out, 'copper', [x - 0.14, hi - 0.35, z - 0.14], [x + 0.14, hi - 0.2, z + 0.14], P);
      }
    }
  };
  gallery(11.05, 12.85, 0.88);
  lat(
    'copper',
    [
      [12.85, 1.03],
      [13.05, 1.16],
      [13.4, 1.2],
      [13.72, 0.98],
      [14.05, 0.66],
      [14.25, 0.56],
      [14.4, 0.63],
    ],
    P,
  );
  gallery(14.4, 15.78, 0.59);
  lat(
    'copper',
    [
      [15.78, 0.72],
      [15.98, 0.82],
      [16.25, 0.82],
      [16.48, 0.68],
      [16.7, 0.4],
      [16.88, 0.24],
      [17.02, 0.21],
      [17.12, 0.27],
      [17.24, 0.17],
      [18.35, 0.045],
    ],
    P,
  );
  lat(
    'roof',
    [
      [18.35, 0.07],
      [18.45, 0.12],
      [18.6, 0.1],
      [18.65, 0.03],
    ],
    rgb('9a9470'),
  );
  abox(out, 'door', [-0.025, 18.62, -0.025], [0.025, 19.4, 0.025], D);
  abox(out, 'door', [-0.3, 19.07, -0.025], [0.3, 19.12, 0.025], D);
  if (tier >= 2) {
    lathe(
      out,
      'door',
      [0, 0],
      [
        [11.45, 0.24, 0.24],
        [11.5, 0.32, 0.32],
        [11.66, 0.22, 0.22],
        [12.05, 0.14, 0.14],
      ],
      12,
      D,
    );
    for (const y of [19.12, 19.35])
      for (const x of [-0.12, 0.12])
        abox(out, 'door', [x - 0.02, y - 0.035, -0.02], [x + 0.02, y + 0.035, 0.02], D);
  }
}
function roof(out, tier) {
  const e = 6.55,
    r = 10.1,
    x0 = -8.42,
    x1 = 8.42,
    z0 = -6.65,
    z1 = 6.62;
  quad4(out, 'render', [x0, e, z0], [x1, e, z0], [x1, e, z1], [x0, e, z1], C);
  quad4(out, 'roof', [x0, e, z1], [x1, e, z1], [x1, r, 0], [x0, r, 0], R);
  quad4(out, 'roof', [x0, r, 0], [x1, r, 0], [x1, e, z0], [x0, e, z0], R);
  tri(out, 'render', [7.8, e, z1], [7.8, e, z0], [7.8, r, 0], C);
  tri(out, 'render', [-7.8, e, z0], [-7.8, e, z1], [-7.8, r, 0], C);
  if (tier >= 2) {
    for (let x = -8.3; x <= 8.3; x += 0.55) {
      for (const sign of [-1, 1]) {
        const z = sign > 0 ? z1 : z0;
        quad4(
          out,
          'roof',
          [x, e + 0.015, z],
          [x + 0.025, e + 0.015, z],
          [x + 0.025, r + 0.015, 0],
          [x, r + 0.015, 0],
          rgb('61615a'),
        );
      }
    }
    for (const z of [z0, z1])
      abox(out, 'roof', [x0, e - 0.05, z - 0.045], [x1, e + 0.04, z + 0.045], R);
  }
}
function chapel(out, tier) {
  extrude(out, 'stone', parts[0].outline, -2.1, 0.08, S);
  abox(out, 'render', [-7.8, 0.08, -6.06], [7.8, 6.55, 5.68], C);
  const front = facade([0, 5.69], [1, 0]);
  for (const x of [-4.72, 0, 4.72]) {
    const centre = x === 0;
    opening(out, front, x, 0.08, centre ? 2.05 : 1.65, centre ? 3.42 : 2.68, {
      head: centre ? 'round' : 'flat',
      glassSlot: 'door',
      frameSlot: 'stone',
      glass: D,
      frame: S,
      frameWidth: tier ? 0.2 : 0.1,
      frameDepth: 0.16,
      sill: false,
      d: 0.025,
    });
    if (tier) {
      const w = centre ? 2.9 : 2.7,
        Y = centre ? 3.55 : 3.15;
      fbox(out, 'stone', front, x - w / 2, x + w / 2, Y, Y + 0.19, 0.06, 0.3, S);
      if (!centre) {
        tri(
          out,
          'stone',
          front.P(x - w / 2, Y + 0.2, 0.14),
          front.P(x + w / 2, Y + 0.2, 0.14),
          front.P(x, Y + 1.02, 0.14),
          S,
        );
        slope(out, front, [x - w / 2, Y + 0.2], [x, Y + 1.04], 0.1, 0.29, S);
        slope(out, front, [x, Y + 1.04], [x + w / 2, Y + 0.2], 0.1, 0.29, S);
      } else {
        for (let i = 0; i < 12; i++) {
          const a = (Math.PI * i) / 12,
            b = (Math.PI * (i + 1)) / 12;
          tri(
            out,
            'stone',
            front.P(x, Y + 0.22, 0.14),
            front.P(x + 1.5 * Math.cos(a), Y + 0.22 + 0.7 * Math.sin(a), 0.14),
            front.P(x + 1.5 * Math.cos(b), Y + 0.22 + 0.7 * Math.sin(b), 0.14),
            S,
          );
          quad4(
            out,
            'stone',
            front.P(x + 1.5 * Math.cos(a), Y + 0.22 + 0.7 * Math.sin(a), 0.2),
            front.P(x + 1.62 * Math.cos(a), Y + 0.22 + 0.84 * Math.sin(a), 0.2),
            front.P(x + 1.62 * Math.cos(b), Y + 0.22 + 0.84 * Math.sin(b), 0.2),
            front.P(x + 1.5 * Math.cos(b), Y + 0.22 + 0.7 * Math.sin(b), 0.2),
            S,
          );
        }
      }
    }
    if (tier >= 2) {
      for (const y of [0.5, 1.45, 2.25])
        fbox(out, 'door', front, x - 0.78, x + 0.78, y, y + 0.025, 0.04, 0.065, rgb('4a514b'));
      fbox(
        out,
        'door',
        front,
        x - 0.018,
        x + 0.018,
        0.1,
        centre ? 2.4 : 2.65,
        0.04,
        0.065,
        rgb('4a514b'),
      );
    }
    // Bounded threshold courses remain inside the mapped pilaster projection, following the coarse stock grade.
    const count = x < 0 ? 4 : x === 0 ? 2 : 1;
    for (let j = 0; j < count; j++)
      abox(
        out,
        'stone',
        [x - 1.1, -0.2 * (j + 1), 5.66 + j * 0.18],
        [x + 1.1, 0.08 - 0.2 * j, 5.85 + j * 0.18],
        S,
      );
  }
  for (const [F, length, isFront] of [
    [front, 15.6, true],
    [facade([0, -6.07], [-1, 0]), 15.6, false],
    [facade([7.8, 0], [0, -1]), 12.1, false],
    [facade([-7.8, 0], [0, 1]), 12.1, false],
  ]) {
    const centers = length > 14 ? [-7.15, -2.55, 2.55, 7.15] : [-5.55, 0, 5.55];
    for (const u of tier || isFront ? centers : []) {
      const offsets = tier && isFront ? [-0.48, 0.48] : [0];
      for (const off of offsets) {
        const x = u + off,
          w = tier ? 0.32 : 0.55;
        fbox(out, 'stone', F, x - w, x + w, 0.1, 5.47, 0, 0.18, S);
        if (tier)
          for (const [y, h, width, d] of [
            [0.08, 0.18, 0.49, 0.3],
            [1.18, 0.16, 0.47, 0.28],
            [1.4, 0.1, 0.4, 0.2],
            [5.28, 0.17, 0.45, 0.26],
            [5.48, 0.18, 0.55, 0.34],
          ])
            fbox(out, 'stone', F, x - width, x + width, y, y + h, 0, d, S);
      }
    }
    for (const [y, h, d] of tier
      ? [
          [5.62, 0.1, 0.2],
          [5.78, 0.13, 0.29],
          [6.34, 0.12, 0.3],
          [6.48, 0.11, 0.42],
        ]
      : [[6.38, 0.17, 0.3]])
      fbox(out, 'stone', F, -length / 2 - 0.1, length / 2 + 0.1, y, y + h, 0, d, S);
    if (!isFront && tier) {
      for (const u of length > 14 ? [-4.7, 0, 4.7] : [-3.25, 3.25])
        opening(out, F, u, 2.05, 1.2, 2.8, {
          head: 'round',
          glassSlot: 'glass',
          frameSlot: 'stone',
          glass: G,
          frame: S,
          frameWidth: 0.14,
          frameDepth: 0.1,
          mullions: tier > 1 ? 1 : 0,
          transoms: tier > 1 ? 2 : 0,
          mullionColor: rgb('65655a'),
        });
    }
    if (tier >= 2)
      for (let u = -length / 2 + 0.45; u < length / 2; u += 0.7)
        fbox(out, 'stone', F, u, u + 0.2, 6.1, 6.32, 0.02, 0.11, S);
  }
  roof(out, tier);
  spire(out, tier);
  if (tier) {
    const x = 2.6,
      z = 6.35;
    lathe(
      out,
      'stone',
      [x, z],
      [
        [0.08, 0.36, 0.36],
        [0.22, 0.49, 0.49],
        [0.37, 0.39, 0.39],
        [0.6, 0.35, 0.35],
        [0.72, 0.51, 0.51],
        [1.35, 0.55, 0.55],
        [1.44, 0.62, 0.62],
      ],
      tier >= 2 ? 12 : 8,
      S,
    );
    abox(out, 'stone', [x - 0.13, 1.42, z - 0.13], [x + 0.13, 4.18, z + 0.13], S);
    lathe(
      out,
      'roof',
      [x, z],
      [
        [4.16, 1.0, 1.0],
        [4.35, 0.75, 0.75],
        [4.62, 0.45, 0.45],
        [5.1, 0.03, 0.03],
      ],
      8,
      R,
    );
  }
}
export const buildSkyline = outward((out) => chapel(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => chapel(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => chapel(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => chapel(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
