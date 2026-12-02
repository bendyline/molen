import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27 },
};
const cream = rgb('dbcfb5');
const stone = rgb('c0b29a');
const trim = rgb('e0d5bd');
const shadow = rgb('ac9d82');
const glazing = rgb('677b7a');
const roof = rgb('8a8374');
const box = (out, slot, x, z, w, d, y0, y1, tint) =>
  abox(out, slot, [x - w / 2, y0, z - d / 2], [x + w / 2, y1, z + d / 2], tint);

function gable(out, x, z, w, d, eave, peak, tint, wall) {
  const [left, right, front, back] = [x - w / 2, x + w / 2, z + d / 2, z - d / 2];
  const a = [left, eave, front],
    b = [right, eave, front],
    c = [right, eave, back],
    d0 = [left, eave, back];
  const ridge0 = [x, peak, front],
    ridge1 = [x, peak, back];
  tri(out, 'wall', a, b, ridge0, wall);
  tri(out, 'wall', c, d0, ridge1, wall);
  quad4(out, 'roof', b, c, ridge1, ridge0, tint);
  quad4(out, 'roof', d0, a, ridge0, ridge1, tint);
}
function pillar(out, x, z, detail) {
  const n = detail === 0 ? 6 : detail === 1 ? 10 : 14;
  const rings = [
    [1.65, 0.58],
    [2.08, 0.6],
    [2.35, 0.48],
    [12.42, 0.4],
    [12.77, 0.66],
    [13.03, 0.67],
  ];
  const pt = ([y, r], i) => [
    x + r * Math.cos((2 * Math.PI * i) / n),
    y,
    z + r * Math.sin((2 * Math.PI * i) / n),
  ];
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < n; i++) {
      quad4(
        out,
        'wall',
        pt(rings[j], i),
        pt(rings[j + 1], i),
        pt(rings[j + 1], i + 1),
        pt(rings[j], i + 1),
        j % 2 === 0 ? trim : cream,
      );
    }
  box(out, 'wall', x, z, 1.39, 1.37, 13.02, 13.26, trim);
}
function make(out, detail) {
  box(out, 'base', 0, 0, 34.5, 47, -0.28, 1.55, shadow);
  box(out, 'wall', 0, -1.13, 33.68, 42.22, 1.55, 17.16, cream);
  box(out, 'wall', 0, -8.92, 27.53, 24.65, 17, 22.3, stone);
  gable(out, 0, -9, 28.35, 26.8, 22.13, 27.16, roof, cream);
  box(out, 'wall', 0, 7.12, 34.65, 23.07, 16.76, 17.33, trim);
  gable(out, 0, 7.12, 34.6, 24, 17.18, 21.5, roof, cream);
  box(out, 'wall', 0, 21.15, 17.2, 7.62, 13.23, 14.73, trim);
  gable(out, 0, 21.15, 17.55, 8.05, 14.62, 18.72, roof, cream);
  box(out, 'base', 0, 23.55, 18.08, 4.51, 1.42, 1.66, trim);
  for (const x of [-6.24, -2.15, 2.15, 6.24]) pillar(out, x, 23.7, detail);
  // The stone treads follow the retained approach crossfall.
  const halfTread = 9.21;
  for (const [inner, outer, west, east] of [
    [27.96, 28.695, 1.00, 1.14],
    [27.22, 27.96, 1.16, 1.28],
    [26.50, 27.22, 1.33, 1.43],
    [25.80, 26.50, 1.50, 1.56],
  ]) {
    loft(
      out,
      'base',
      [
        [[-halfTread, 0.08, outer], [halfTread, 0.08, outer], [halfTread, 0.08, inner], [-halfTread, 0.08, inner]],
        [[-halfTread, west, outer], [halfTread, east, outer], [halfTread, east, inner], [-halfTread, west, inner]],
      ],
      stone,
    );
  }
  const F = facade([-16.84, 20], [1, 0]);
  const side = [facade([16.88, 20], [0, -1]), facade([-16.88, -22.24], [0, 1])];
  const rear = facade([16.84, -22.26], [-1, 0]);
  for (const u of [6.44, 11.65, 16.84, 22.03, 27.24]) {
    quad4(
      out,
      'glass',
      rear.P(u - 1.05, 4.17, 0.033),
      rear.P(u + 1.05, 4.17, 0.033),
      rear.P(u + 1.05, 7.04, 0.033),
      rear.P(u - 1.05, 7.04, 0.033),
      glazing,
    );
    if (detail)
      quad4(
        out,
        'glass',
        rear.P(u - 1.02, 10.09, 0.04),
        rear.P(u + 1.02, 10.09, 0.04),
        rear.P(u + 1.02, 13.3, 0.04),
        rear.P(u - 1.02, 13.3, 0.04),
        glazing,
      );
  }
  for (const i of [11.93, 16.84, 21.75])
    opening(out, F, i, 1.66, 2.37, 5.85, {
      head: 'round',
      glass: glazing,
      frame: trim,
      frameWidth: 0.19,
      frameDepth: 0.15,
      mullions: detail ? 1 : 0,
    });
  for (const i of [3.15, 7.29, 26.39, 30.51])
    for (const y of [4.04, 10.35]) {
      if (detail)
        opening(out, F, i, y, 2.53, 3.25, { glass: glazing, frame: trim, frameWidth: 0.18 });
      else {
        const a = F.P(i - 1.22, y, 0.044),
          b = F.P(i + 1.22, y, 0.044);
        quad4(
          out,
          'glass',
          a,
          b,
          F.P(i + 1.22, y + 3.13, 0.044),
          F.P(i - 1.22, y + 3.13, 0.044),
          glazing,
        );
      }
    }
  const bays = detail === 0 ? 4 : detail === 1 ? 6 : 8;
  for (const f of side)
    for (let j = 0; j < bays; j++)
      for (const y of [4.25, 10.1]) {
        const u = 2.64 + ((j + 0.5) * 37.26) / bays;
        if (detail === 2)
          opening(out, f, u, y, 1.85, 3.04, { glass: glazing, frame: trim, frameWidth: 0.1 });
        else
          quad4(
            out,
            'glass',
            f.P(u - 0.87, y, 0.05),
            f.P(u + 0.87, y, 0.05),
            f.P(u + 0.87, y + 2.98, 0.05),
            f.P(u - 0.87, y + 2.98, 0.05),
            glazing,
          );
      }
  for (const y of [2.3, 8.55, 15.77, 17.08])
    box(out, 'wall', 0, -1.13, 34.35, 42.73, y, y + 0.33, trim);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
