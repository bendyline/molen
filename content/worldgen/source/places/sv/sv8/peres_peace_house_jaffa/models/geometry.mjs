import {
  chamferedRectangle,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  green: { slot: 'wall', graph: 'concrete_plain', roughness: 0.77 },
  platform: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.86 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.49 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.81 },
};
const sand = rgb('c9bb9e');
const stone = rgb('b7ab95');
const deck = rgb('b49f81');
const glass = rgb('637973');
const lining = rgb('758781');
const roof = rgb('9b9b8c');
const concrete = ['b9bb9e', 'a1ac93', 'c0c2a7', 'abb499', 'b5bba1', 'a4ab92'].map(rgb);
const shellRing = (y, band, setBack) => {
  const shift = 0.7 * Math.sin(band * 1.08);
  return chamferedRectangle(
    -1.2 + shift,
    y,
    -3.6 - shift * 0.2,
    39.9 - setBack * 2 - shift * 0.35,
    28.6 - setBack * 2 + shift,
    3.12 + shift * 0.3,
  );
};

function panels(out, detail) {
  const count = detail === 2 ? 19 : detail === 1 ? 15 : 6;
  const base = 2.61;
  const height = 14.68;
  const step = height / count;
  for (let i = 0; i < count; i++) {
    const tier = (i * 19) / count;
    const y = base + i * step;
    const joint = y + step * (i % 4 === 2 ? 0.22 : 0.29);
    loft(
      out,
      'glass',
      [shellRing(y, tier, 0.2), shellRing(joint, tier, 0.2)],
      i % 3 === 0 ? lining : glass,
      { cap: false },
    );
    loft(
      out,
      'green',
      [shellRing(joint, tier, 0.03), shellRing(y + step, tier, 0.03)],
      concrete[(i * 5) % concrete.length],
    );
  }
}

function ramp(out, x) {
  const near = 29.1;
  const far = 10.6;
  const x0 = x - 3.05;
  const x1 = x + 3.05;
  const slab = [
    [x0, -0.12, far],
    [x0, -0.12, near],
    [x1, -0.12, near],
    [x1, -0.12, far],
  ];
  const surface = [
    [x0, 2.67, far],
    [x0, 0.32, near],
    [x1, 0.32, near],
    [x1, 2.67, far],
  ];
  loft(out, 'platform', [slab, surface], sand);
}

function emit(out, detail) {
  const base = [
    [-0.23, 57, 41],
    [0.44, 56.7, 40.55],
    [2.63, 53.8, 36.84],
  ].map(([y, w, d]) => chamferedRectangle(0, y, -1.9, w, d, 4));
  loft(out, 'platform', base, stone);
  const walk = [
    [-0.21, 60.1, 15.7],
    [0.22, 60, 15.5],
  ].map(([y, w, d]) => chamferedRectangle(0, y, 24.3, w, d, 2.54));
  loft(out, 'platform', walk, deck);
  B(out, 'glass', -1.1, 2.58, 8.97, 15.7, 3.53, 5.6, glass);
  const interior = [2.58, 17.29].map((y) => chamferedRectangle(-1.25, y, -3.74, 37.4, 26.5, 3.79));
  loft(out, 'glass', interior, lining);
  panels(out, detail);
  loft(out, 'roof', [shellRing(17.29, 18.9, 0), shellRing(17.54, 18.9, 0.13)], roof);
  B(out, 'green', 8.85, 17.41, -6.82, 11.27, 0.79, 11.76, concrete[0]);
  B(out, 'roof', 9.02, 18.17, -6.89, 11.47, 0.33, 11.93, roof);
  for (const x of [-13.22, 13.22]) {
    ramp(out, x);
    if (detail)
      for (const dx of [-3.12, 3.12]) {
        const left = [x + dx - 0.09, 2.66, 10.6];
        const right = [x + dx + 0.09, 2.66, 10.6];
        const surface = [left, [left[0], 0.32, 29.1], [right[0], 0.32, 29.1], right];
        const edge = surface.map(([xx, y, z]) => [xx, y + 0.49, z]);
        loft(out, 'platform', [surface, edge], sand);
      }
  }
  if (detail) {
    for (const x of [-19.2, -13.43, -7.58, -1.1, 5.3, 11.86, 17.02])
      B(out, 'green', x, 2.61, 10.9, 0.12, 3.37, 0.16, concrete[1]);
    for (const x of [-22.3, -7.0, 7, 22.1])
      B(out, 'platform', x, 0.22, 27.9, 5.8, 0.46, 0.85, sand);
    for (const z of [14.3, 15.9, 18.3, 21.4, 24.9, 28.4, 31.8]) {
      B(out, 'platform', 0, 0.22, z, 17.12, 0.031, 0.09, stone);
    }
  }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
