/** Southbank high-rise with asymmetrical shoulders and the Eureka Stockade crown. */
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  blue: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.17 },
  gold: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.47 },
  alloy: { slot: 'trim', graph: 'metal_painted', roughness: 0.63, metallic: 0.18 },
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
};

const pale = rgb('dfded2');
const pearl = rgb('bfc7c6');
const blue = ['506b82', '5b768c', '435e72', '56748a'].map(rgb);
const muted = rgb('4a6476');
const gold = ['b49151', 'b8a572', 'a98242', 'c1a470'].map(rgb);
const red = rgb('ad4b3f');
const ash = rgb('999d96');

const levels = {
  skyline: { ribbon: 9, mullions: 0, base: 2 },
  district: { ribbon: 12, mullions: 3, base: 5 },
  street: { ribbon: 20, mullions: 7, base: 10 },
  closeup: { ribbon: 30, mullions: 13, base: 18 },
};

function stripe(out, slot, F, u0, u1, y0, y1, tint, d = 0.02) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), tint);
}

function blade(out, options) {
  const ring = [
    [-20, 17],
    [9, 17],
    [20, 12],
    [22, 1],
    [16, -18],
    [-12, -18],
    [-20, -13],
  ];
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const width = F.length;
    stripe(out, 'blue', F, 0, width, 17.3, 263.4, blue[i % 4], 0);
    stripe(out, 'gold', F, 0, width, 263.4, 294.75, gold[i % 4], 0);
    stripe(out, 'alloy', F, 0, width, 261.5, 263.7, pale, 0.16);
    stripe(out, 'alloy', F, 0, width, 292.95, 295.02, pale, 0.14);

    const longest = width > 19;
    if (longest) {
      const bias = i === 0 ? 0.54 : 0.34;
      for (let j = 0; j < options.ribbon; j++) {
        const y = 26.8 + (229.9 * j) / options.ribbon;
        const from = j % 4 === 0 ? 0 : width * bias;
        const to = j % 5 === 0 ? width : width - 0.34;
        stripe(out, 'alloy', F, from, to, y, y + (j % 3 === 0 ? 0.91 : 0.47), pale, 0.085);
      }
      stripe(out, 'alloy', F, 0.15, 1.42, 20.3, 261.55, pale, 0.13);
      stripe(out, 'alloy', F, width - 1.95, width - 0.13, 63, 263.55, pearl, 0.14);
      for (let col = 1; col <= options.mullions; col++) {
        const u = (width * col) / (options.mullions + 1);
        stripe(out, 'alloy', F, u, u + 0.08, 17.5, 262.94, pearl, 0.028);
        stripe(out, 'gold', F, u, u + 0.095, 264, 293.1, gold[2], 0.041);
      }
      for (const y of [268.9, 275.2, 281.7, 288.2]) {
        stripe(out, 'gold', F, 0, width, y, y + 0.39, gold[3], 0.035);
      }
    }
    if (i === 0 || i === 1) {
      stripe(out, 'alloy', F, width - 1.88, width - 0.31, 251.4, 291.83, red, 0.23);
    }
  }

  fan(
    out,
    'alloy',
    ring.map(([x, z]) => [x, 294.75, z]),
    pale,
  );
  abox(out, 'alloy', [-19.85, 294.6, -12.79], [19.42, 295.18, 16.96], pale);
  abox(out, 'base', [-9.25, 295.18, -9.3], [8.15, 297.3, 11.28], pearl);
  abox(out, 'gold', [-4.8, 293.21, -17.83], [12.1, 295.92, -12.0], gold[0]);

  const projection = facade([0, 17.0], [1, 0]);
  fbox(out, 'alloy', projection, -6.16, -0.96, 282.04, 282.31, 0.02, 3.0, pale);
  fbox(out, 'blue', projection, -6, -1.1, 282.28, 284.94, 0.04, 2.99, blue[2]);
  fbox(out, 'alloy', projection, -6.16, -0.96, 284.92, 285.2, 0.02, 3.0, pale);
}

function shoulder(out, options, bounds, top, tint) {
  abox(out, 'blue', [bounds[0], 16.8, bounds[1]], [bounds[2], top, bounds[3]], tint);
  abox(out, 'alloy', [bounds[0], top - 0.25, bounds[1]], [bounds[2], top + 0.69, bounds[3]], pale);
  const front = facade([bounds[0], bounds[3]], [1, 0]);
  const back = facade([bounds[2], bounds[1]], [-1, 0]);
  const w = bounds[2] - bounds[0];
  for (const F of [front, back]) {
    for (let j = 0; j < options.ribbon; j++) {
      const y = 21 + ((top - 24) * j) / options.ribbon;
      stripe(out, 'alloy', F, 0, w, y, y + (j % 3 === 0 ? 0.64 : 0.24), pale, 0.11);
    }
  }
}

function plinth(out, options) {
  abox(out, 'base', [-45, 0, -26], [28, 0.62, 27], ash);
  abox(out, 'blue', [-44, 0.54, -21.0], [24, 16.98, 19.0], muted);
  abox(out, 'base', [-44.4, 16.88, -21.3], [24.4, 17.57, 19.35], pale);
  abox(out, 'base', [-42, 1, 16.9], [-25, 8.92, 22.65], pale);
  abox(out, 'blue', [-40.5, 1.1, 21.06], [-26.6, 7.92, 22.77], blue[1]);
  for (const [F, w] of [
    [facade([-44, 19], [1, 0]), 68],
    [facade([24, -21], [-1, 0]), 68],
  ]) {
    for (const y of [3.6, 6.9, 10.1, 13.49]) {
      stripe(out, 'alloy', F, 0, w, y, y + 0.37, pearl, 0.11);
    }
    for (let i = 0; i < options.base; i++) {
      const u = ((i + 0.5) * w) / options.base;
      stripe(out, 'alloy', F, u, u + 0.19, 0.77, 16.87, pale, 0.13);
    }
  }
}

function build(out, options) {
  plinth(out, options);
  blade(out, options);
  shoulder(out, options, [-29, -13, -19.7, 13.4], 195.4, blue[1]);
  shoulder(out, options, [19.3, -4, 26.1, 12.9], 236.7, blue[2]);
  abox(out, 'alloy', [25.1, 110, 12.81], [26.1, 236.62, 13.18], pale);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
