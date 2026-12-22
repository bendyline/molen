import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  ornament: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  tower: { slot: 'roof', graph: 'plaster_lime', roughness: 0.91 },
  paving: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.93 },
  shadow: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.95 },
};
const white = rgb('e5e0d1'),
  band = rgb('ded6c2'),
  pale = rgb('f1e8d3');
const carved = rgb('c8bdac'),
  plinth = rgb('a99786'),
  dark = rgb('65584c');
const top = 53.34;

function tower(out, x, z, base, rise, r, segments, tier) {
  const outline = [
    [base, r, r],
    [base + 0.65, r * 1.04, r * 1.04, 'ornament', pale],
    [base + 1.28, r * 0.94, r * 0.94, 'tower', white],
    [base + 0.25 * rise, r * 0.89, r * 0.89, 'tower', white],
    [base + 0.42 * rise, r * 0.75, r * 0.75, 'tower', white],
    [base + 0.59 * rise, r * 0.59, r * 0.59, 'tower', white],
    [base + 0.73 * rise, r * 0.43, r * 0.43, 'tower', white],
    [base + 0.83 * rise, r * 0.27, r * 0.27, 'tower', white],
    [base + 0.86 * rise, r * 0.37, r * 0.37, 'ornament', pale],
    [base + 0.9 * rise, r * 0.34, r * 0.34, 'ornament', carved],
    [base + 0.92 * rise, r * 0.17, r * 0.17, 'ornament', pale],
    [base + rise, r * 0.018, r * 0.018, 'ornament', pale],
  ];
  profile(
    out,
    tier ? outline : outline.filter((_, i) => [0, 2, 4, 6, 7, 9, 11].includes(i)),
    segments,
    [x, z],
    Math.PI / 4,
  );
  if (tier === 2) {
    const rings = 12;
    for (let i = 1; i <= rings; i++) {
      const t = i / (rings + 1),
        y = base + t * rise * 0.73;
      const rr = r * (0.985 - 0.86 * Math.pow(t * 0.73, 1.45));
      profile(
        out,
        [
          [y, rr, rr],
          [y + 0.23, rr * 1.02, rr * 1.02, 'ornament', i % 2 ? pale : band],
          [y + 0.43, rr * 0.982, rr * 0.982, 'ornament', pale],
        ],
        segments,
        [x, z],
        Math.PI / 4,
      );
    }
    for (const [i, j] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const small = r * 0.18;
      profile(
        out,
        [
          [base, small, small],
          [base + 0.24 * rise, small * 0.94, small * 0.94, 'tower', band],
          [base + 0.48 * rise, small * 0.17, small * 0.17, 'ornament', pale],
        ],
        6,
        [x + i * r * 0.79, z + j * r * 0.79],
      );
    }
  }
}

function blindArch(out, x, y, z, w, h, tier) {
  const e = y + h * 0.6;
  const n = tier === 2 ? 12 : 6;
  quad4(out, 'shadow', [x - w, y, z], [x + w, y, z], [x + w, e, z], [x - w, e, z], dark);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    const p = [x + w * Math.cos(a), e + 0.4 * h * Math.sin(a), z],
      q = [x + w * Math.cos(b), e + 0.4 * h * Math.sin(b), z];
    tri(out, 'shadow', [x, e, z], p, q, dark);
    if (tier === 2) {
      const r = (t) => [
        x + (w + 0.19) * Math.cos(t),
        e + (0.4 * h + 0.22) * Math.sin(t),
        z + 0.013,
      ];
      quad4(out, 'ornament', [p[0], p[1], z + 0.013], r(a), r(b), [q[0], q[1], z + 0.013], pale);
    }
  }
  if (tier === 2)
    for (const sign of [-1, 1]) {
      const a = x + w * sign;
      box(out, 'ornament', [a - 0.09, y, z - 0.07], [a + 0.09, e, z + 0.09], pale);
    }
}

function build(out, tier) {
  box(out, 'paving', [-44.5, 0, -22.1], [44.5, 1.1, 23.1], plinth);
  box(out, 'paving', [-43.1, 1.1, -21.5], [43.1, 2.63, 22.1], band);
  box(out, 'marble', [-41.7, 2.63, -20.6], [41.7, 4.96, 21.0], white);
  const stairs = tier === 2 ? 19 : tier === 1 ? 10 : 5;
  for (let i = 0; i < stairs; i++) {
    const y = (4.96 * (i + 1)) / stairs;
    box(out, 'paving', [-11.08, 0, 20.22], [11.08, y, 31.35 - (i * 10.65) / stairs], plinth);
  }
  box(out, 'marble', [-37.8, 4.96, -18.7], [37.8, 14.84, 13.6], white);
  box(out, 'ornament', [-39.5, 14.12, -19.2], [39.5, 14.68, 15.44], pale);
  box(out, 'marble', [-24.9, 14.67, -19.38], [24.9, 16.24, 14.02], white);
  box(out, 'marble', [-12.8, 4.96, 12.8], [12.8, 15.29, 19.4], white);
  box(out, 'ornament', [-13.35, 14.9, 12.3], [13.35, 15.57, 20.2], pale);
  const steps = tier === 2 ? 12 : 8;
  for (const s of [-1, 1]) {
    box(
      out,
      'ornament',
      [s < 0 ? -36.7 : 23.7, 14.75, -18.25],
      [s < 0 ? -23.7 : 36.7, 15.73, 10.9],
      band,
    );
    tower(out, s * 31.15, -4.92, 15.72, 17.14, 6.34, steps, tier);
    tower(out, s * 17.61, -8.16, 16.23, 24.97, 7.14, steps, tier);
  }
  tower(out, 0, -9.2, 16.24, top - 16.24, 9.35, tier === 2 ? 16 : 8, tier);
  if (tier) {
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const x = s * (14.91 + i * 3.64);
        blindArch(out, x, 6.8, 13.63, 1.11, 4.64, tier);
        if (tier === 2) {
          box(out, 'ornament', [x - 1.44, 5.95, 13.44], [x - 1.23, 14.12, 13.75], pale);
          box(out, 'ornament', [x - 1.28, 12.81, 13.6], [x + 1.16, 13.12, 13.85], band);
        }
      }
    for (const x of [-7.41, 0, 7.41])
      blindArch(out, x, 5.03, 19.42, x === 0 ? 2.64 : 1.79, x === 0 ? 7.3 : 5.69, tier);
  }
}

export const buildMaster = layered((out) => build(out, 2));
export const buildDistrict = layered((out) => build(out, 1));
export const buildSkyline = layered((out) => build(out, 0));
