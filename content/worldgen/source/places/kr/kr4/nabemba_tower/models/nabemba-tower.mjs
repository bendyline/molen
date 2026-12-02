import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.63 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.73 },
};
const pale = rgb('ded0b7');
const tan = rgb('c6ae93');
const dark = rgb('747269');
const stone = rgb('a7a294');
const quartz = rgb('d4ccba');
const glass = ['62767b', '6e7e7d', '697575', '76817a'].map(rgb);
const radius = (y) => 15.7 + 6.7 * Math.pow((y - 53) / 51.2, 2);
const point = (y, a, r) => [Math.cos(a) * r, y, Math.sin(a) * r * 0.98];

function course(out, slot, count, y0, y1, r0, r1, paints) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * 2 * Math.PI,
      b = ((i + 1) / count) * 2 * Math.PI;
    quad4(
      out,
      slot,
      point(y0, a, r0),
      point(y1, a, r1),
      point(y1, b, r1),
      point(y0, b, r0),
      paints[i % paints.length],
    );
  }
}
function roof(out, count, y, r, color) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * 2 * Math.PI,
      b = ((i + 1) / count) * 2 * Math.PI;
    tri(out, 'roof', [0, y, 0], point(y, b, r), point(y, a, r), color);
  }
}
function make(out, detail) {
  const n = detail === 0 ? 16 : detail === 1 ? 26 : 48;
  const step = detail === 0 ? 5 : detail === 1 ? 2 : 1;
  abox(out, 'base', [-29, 0, -26], [29, 0.68, 28], stone);
  course(out, 'wall', n, 0.63, 3.38, 23.06, 22.42, [pale]);
  course(out, 'glazing', n, 3.33, 10.8, 22.44, 21.4, glass);
  course(out, 'trim', n, 10.77, 11.42, 21.44, radius(11.42), [tan]);
  for (let i = 0; i < 30; i += step) {
    const y0 = 11.42 + i * 2.99,
      y1 = y0 + step * 2.99;
    const sill = detail === 0 ? 2.03 : detail === 1 ? 1.53 : 0.93;
    course(out, 'glazing', n, y0, y1 - sill, radius(y0), radius(y1 - sill), glass);
    course(out, 'wall', n, y1 - sill, y1, radius(y1 - sill) + 0.04, radius(y1) + 0.05, [
      tan,
      pale,
      pale,
      tan,
    ]);
  }
  const band = 11.42 + 30 * 2.99;
  course(out, 'wall', n, band, 104.47, radius(band), 22.56, [pale]);
  course(out, 'trim', n, 104.42, 105.32, 22.63, 22.78, [quartz]);
  course(out, 'roof', n, 105.32, 106, 22.78, 22.5, [pale]);
  roof(out, n, 106, 22.5, stone);
  abox(out, 'base', [-11.5, 0.63, 18], [11.5, 1.27, 29], quartz);
  abox(out, 'glazing', [-9.73, 1.23, 18], [9.73, 5.73, 24.73], glass[0]);
  abox(out, 'trim', [-11.45, 5.62, 18], [11.45, 6.31, 27.44], pale);
  for (const x of [-9.9, -3.3, 3.3, 9.9]) {
    abox(out, 'wall', [x - 0.25, 1.21, 25.7], [x + 0.25, 5.7, 26.2], pale);
  }

  const ribCount = detail === 0 ? 12 : detail === 1 ? 26 : 48;
  const ribSections = detail === 0 ? 5 : detail === 1 ? 10 : 15;
  for (let i = 0; i < ribCount; i++) {
    const a = (i / ribCount) * 2 * Math.PI,
      span = detail === 0 ? 0.035 : 0.026;
    for (let j = 0; j < ribSections; j++) {
      const y0 = 10.85 + (94.1 * j) / ribSections,
        y1 = 10.85 + (94.1 * (j + 1)) / ribSections;
      quad4(
        out,
        'trim',
        point(y0, a - span, radius(y0) + 0.27),
        point(y1, a - span, radius(y1) + 0.27),
        point(y1, a + span, radius(y1) + 0.27),
        point(y0, a + span, radius(y0) + 0.27),
        i % 5 === 0 ? dark : pale,
      );
    }
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
