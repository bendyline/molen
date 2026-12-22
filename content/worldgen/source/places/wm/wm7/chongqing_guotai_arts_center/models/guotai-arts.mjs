/** Cui Kai's layered scarlet steel boxes over a recessed glazed volume. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  scarlet: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.18 },
  charcoal: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.19 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91, metallic: 0 },
  stone: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.17 },
};

const reds = ['ad2c27', 'a82b26', 'b3322b', '972821', 'a83229', 'ad332b'].map(rgb);
const blacks = ['302d2e', '302b2a', '292b2e', '373234'].map(rgb);
const glass = ['455e63', '52686e', '43595f', '566e70', '3c5058'].map(rgb);
const paving = rgb('9d9891');
const step = rgb('aaa6a0');
const frame = rgb('8f2120');
const wall = rgb('696463');
const dark = rgb('55423d');
const colors = (tint, i) => tint[i % tint.length];

const tiers = [
  { y: 10.9, x: [-29, 25], south: -28, nose: 43, transverse: [-24, 24] },
  { y: 16.0, x: [-35, 29], south: -32, nose: 50, transverse: [-29, 29] },
  { y: 21.25, x: [-42, 34], south: -35, nose: 58, transverse: [-36, 35] },
  { y: 26.55, x: [-43, 39], south: -40, nose: 66, transverse: [-42, 40] },
  { y: 31.55, x: [-46, 42], south: -46, nose: 73, transverse: [-43, 41] },
  { y: 36.45, x: [-48, 44], south: -47, nose: 78, transverse: [-45, 46] },
  { y: 41.7, x: [-48, 46], south: -48, nose: 82, transverse: [-40, 49] },
  { y: 47.22, x: [-48, 46], south: -45, nose: 83, transverse: [31, 60] },
  { y: 49.5, x: [-20, 21], south: 44, nose: 83, transverse: [46, 65] },
];
const detail = {
  skyline: {
    pitch: 14.7,
    crossPitch: 18.0,
    ends: 0,
    facadeCols: 3,
    rail: false,
    stairs: 4,
    coarse: true,
  },
  district: { pitch: 6.0, crossPitch: 10.7, ends: 0, facadeCols: 8, rail: false, stairs: 10 },
  street: { pitch: 4.4, crossPitch: 7.25, ends: 4, facadeCols: 15, rail: true, stairs: 35 },
  closeup: { pitch: 3.36, crossPitch: 6.3, ends: 2, facadeCols: 23, rail: true, stairs: 36 },
};

function box(out, slot, a, b, y0, y1, center, width, acrossX, tint, bottom) {
  const p = center - width / 2;
  const q = center + width / 2;
  if (acrossX) abox(out, slot, [a, y0, p], [b, y1, q], tint, { bottom });
  else abox(out, slot, [p, y0, a], [q, y1, b], tint, { bottom });
}

function tube(out, { span: [a, b], y0, rise, center, width, acrossX, slot, tint, recessed }) {
  const y1 = y0 + rise;
  const depth = recessed ? 0.45 : 0;
  box(out, slot, a + depth, b - depth, y0, y1, center, width, acrossX, tint, true);
  if (!recessed) return;
  const outer = 0.115;
  for (const [end0, end1] of [
    [a, a + depth],
    [b - depth, b],
  ]) {
    box(out, slot, end0, end1, y0, y0 + outer, center, width, acrossX, tint, true);
    box(out, slot, end0, end1, y1 - outer, y1, center, width, acrossX, tint, true);
    box(
      out,
      slot,
      end0,
      end1,
      y0 + outer,
      y1 - outer,
      center - (width - outer) / 2,
      outer,
      acrossX,
      tint,
      true,
    );
    box(
      out,
      slot,
      end0,
      end1,
      y0 + outer,
      y1 - outer,
      center + (width - outer) / 2,
      outer,
      acrossX,
      tint,
      true,
    );
    box(
      out,
      'charcoal',
      end0 + depth * 0.74,
      end1 - depth * 0.17,
      y0 + outer,
      y1 - outer,
      center,
      width - 2 * outer,
      acrossX,
      dark,
      true,
    );
  }
}

function canopy(out, options) {
  for (const [layer, tier] of tiers.entries()) {
    if (options.coarse && layer % 2 === 1 && layer !== 7) continue;
    const [left, right] = tier.x,
      pitch = options.pitch;
    for (let j = 0; left + j * pitch <= right; j++) {
      const x = left + j * pitch + (layer % 2 ? pitch * 0.34 : 0);
      if (x > right) continue;
      const offset = (layer * 3 + j * 7) % 5;
      const upper = tier.nose - Math.abs(x - 7) * (x < 7 ? 0.88 : 1.17) - (offset - 2) * 0.62;
      const rear = tier.south + ((layer * 6 + j * 3) % 7) * 1.35;
      const crossesMuseum = tier.y >= 14.15 && tier.y < 29.1 && x > 6.1 && x < 33.3;
      const lower = crossesMuseum ? Math.max(rear, -33.55) : rear;
      const height = layer === tiers.length - 1 ? 1.5 : 1.28 + (j % 3) * 0.13;
      const properties = {
        y0: tier.y,
        rise: height,
        center: x,
        width: 1.15 + (j % 4) * 0.12,
        acrossX: false,
        slot: 'scarlet',
        tint: colors(reds, j + layer),
        recessed: options.ends > 0 && j % options.ends === 0,
      };
      if (layer >= 5 && Math.abs(x - 2) < 24 && lower < 10 && upper > 44) {
        tube(out, { ...properties, span: [lower, 9 + (j % 3) * 0.9] });
        tube(out, { ...properties, span: [44 + (j % 3) * 1.18, upper] });
      } else if (upper - lower > 2.2) {
        tube(out, { ...properties, span: [lower, upper] });
      }
    }
    const [from, to] = tier.transverse;
    for (let j = 0; from + j * options.crossPitch < to; j++) {
      const z = from + j * options.crossPitch;
      if (layer >= 6 && z > 6 && z < 43) continue;
      const leftEnd = left + 2.8 + (j % 4) * 2.12;
      const rightEnd = right - 3.4 - ((j + layer) % 4) * 1.45;
      const black = {
        y0: tier.y - 1.2,
        rise: 1.46,
        center: z,
        width: 1.9 + (j % 3) * 0.18,
        acrossX: true,
        slot: 'charcoal',
        tint: colors(blacks, j + layer),
        recessed: false,
      };
      const crossesMuseum = z < -34.4 && tier.y >= 14.15 && tier.y < 30.0;
      if (!crossesMuseum) {
        tube(out, { ...black, span: [leftEnd, rightEnd] });
      } else {
        if (leftEnd < 5.6) tube(out, { ...black, span: [leftEnd, 5.6] });
        if (rightEnd > 33.7) tube(out, { ...black, span: [33.7, rightEnd] });
      }
    }
  }
}

function glazing(out, F, length, low, high, options) {
  for (let j = 0; j < options.facadeCols; j++) {
    const u0 = (length * j) / options.facadeCols,
      u1 = (length * (j + 1)) / options.facadeCols;
    quad4(
      out,
      'glass',
      F.P(u0, low, 0.03),
      F.P(u1, low, 0.03),
      F.P(u1, high, 0.03),
      F.P(u0, high, 0.03),
      colors(glass, j),
    );
    if (options.rail && j > 0)
      fbox(out, 'charcoal', F, u0 - 0.078, u0 + 0.078, low, high, 0.04, 0.19, blacks[1]);
  }
  if (options.rail) {
    const h = (high - low) / 3;
    for (const y of [low + h, low + 2 * h]) {
      fbox(out, 'charcoal', F, 0, length, y - 0.07, y + 0.07, 0.06, 0.23, blacks[2]);
    }
  }
}

function base(out, options) {
  abox(out, 'stone', [-34.6, -16.3, -42], [39.9, 0.11, 44.0], wall);
  abox(out, 'charcoal', [-27.4, 0.08, -27.2], [32.1, 28.2, 26.4], blacks[0]);
  abox(out, 'stone', [-22.4, 21.8, -23.0], [26.7, 36.55, 17.3], wall);
  if (!options.coarse) {
    for (const [x, z] of [
      [-31, 17],
      [-14, 32],
      [28, 23],
      [32, -12],
      [-27, -19],
    ]) {
      abox(out, 'charcoal', [x - 0.7, 1.8, z - 0.61], [x + 0.7, 38.5, z + 0.61], blacks[0]);
    }
  }
  abox(out, 'charcoal', [-21.8, 35.85, 10.75], [24.8, 40.0, 37.35], blacks[1]);
  abox(out, 'stone', [-17.9, 39.8, 12.75], [20.7, 40.48, 39.1], wall);
  abox(out, 'charcoal', [-14.6, 40.43, 16.2], [-2.5, 42.1, 25.2], blacks[0]);
  abox(out, 'charcoal', [9.7, 40.43, 18.6], [17.7, 42.0, 27.5], blacks[0]);
  for (const z of options.coarse ? [] : [18.1, 20.3, 22.5]) {
    abox(out, 'stone', [-13.9, 42.09, z], [-2.85, 42.28, z + 0.73], paving);
    abox(out, 'stone', [9.9, 41.99, z], [17.5, 42.22, z + 0.73], paving);
  }
  const theatre = facade([-33.9, -26.0], [0, 1]);
  glazing(out, theatre, 54.9, 0.08, 13.45, options);
  glazing(out, facade([-32.3, 27.9], [1, 0]), 17.5, 0.1, 5.95, options);
  abox(out, 'paving', [-46.0, -0.83, -23.1], [-33.6, 0.02, 29.75], paving);
  abox(out, 'paving', [-47.1, -0.99, -16.5], [-45.9, -0.14, 21.5], step);
  for (const z of [-22.75, -5.6, 9.8, 26.2]) {
    abox(out, 'charcoal', [-42.9, -0.2, z - 0.78], [-40.95, 17.3, z + 0.78], blacks[0]);
  }
  if (options.rail) {
    for (const d of [13.95, 16.65, 19.35, 22.05, 24.75]) {
      fbox(out, 'charcoal', theatre, d - 0.08, d + 0.08, 0.08, 3.2, 0.16, 0.35, blacks[0]);
    }
    fbox(out, 'charcoal', theatre, 13.85, 24.85, 3.06, 3.2, 0.19, 0.37, blacks[0]);
  }
}

function lift(out, options) {
  const floor = 10.32;
  abox(out, 'stone', [-34.1, -3.8, 31.1], [-22.4, floor, 41.2], wall);
  abox(out, 'paving', [-37.25, floor - 0.4, 31.6], [-31.49, floor, 40.0], paving);
  abox(out, 'charcoal', [-31.35, floor, 31.65], [-25.7, 21.4, 40.5], blacks[0]);
  glazing(out, facade([-31.54, 31.25], [0, 1]), 10.05, floor + 0.02, 20.4, options);
  glazing(out, facade([-25.52, 40.88], [-1, 0]), 6.3, floor + 0.02, 20.4, options);
  abox(out, 'charcoal', [-31.75, 20.38, 31.11], [-25.06, 21.11, 41.22], blacks[1]);
  for (const z of [33.95, 37.75]) {
    abox(out, 'stone', [-31.83, floor, z - 1.45], [-31.55, floor + 3.02, z + 1.45], step);
    abox(
      out,
      'glass',
      [-31.89, floor + 0.06, z - 0.97],
      [-31.83, floor + 2.37, z + 0.97],
      glass[0],
    );
    abox(
      out,
      'charcoal',
      [-31.93, floor + 0.09, z - 0.05],
      [-31.88, floor + 2.38, z + 0.05],
      blacks[0],
    );
  }
}

function museum(out, options) {
  const y = 14.15;
  abox(out, 'scarlet', [6.2, y, -49.7], [8.2, 30.3, -33.5], frame);
  abox(out, 'scarlet', [30.7, y, -49.7], [33.2, 30.3, -33.5], frame);
  abox(out, 'scarlet', [6.2, 28.9, -49.7], [33.2, 30.3, -33.5], reds[0]);
  glazing(out, facade([30.67, -35.7], [-1, 0]), 22.3, y + 0.04, 27.75, options);
  abox(out, 'scarlet', [-7.8, 13.4, -45.25], [6.16, 19.0, -38.5], reds[0]);
  if (!options.coarse) abox(out, 'scarlet', [32.95, 15.18, -46.5], [41.3, 28.8, -42.3], frame);
  glazing(out, facade([40.98, -46.6], [-1, 0]), 7.45, 19.9, 25.95, options);
  if (!options.coarse) abox(out, 'stone', [4.9, -8.65, -54.58], [34.6, 12.16, -34.9], wall);
  abox(out, 'paving', [4.9, 12.15, -55.1], [34.6, y, -34.9], paving);
  abox(out, 'paving', [7.9, 6.9, -76.0], [30.9, 7.86, -68.2], paving);
  const total = options.stairs;
  for (let i = 0; i < total; i++) {
    const a = i / total,
      b = (i + 1) / total;
    const z0 = -68.2 + 13.12 * a,
      z1 = -68.2 + 13.12 * b;
    abox(
      out,
      'paving',
      [8.3, 6.73, z0],
      [30.3, 7.86 + (y - 7.86) * b, z1],
      i % 2 ? step : paving,
    );
  }
  if (options.rail) {
    for (const x of [8.55, 19.32, 30.05]) {
      beam(out, 'charcoal', [x, 8.92, -68.02], [x, 15.05, -55.08], 0.09, 0.09, blacks[1]);
      for (let i = 0; i < 5; i++) {
        const t = (i + 0.07) / 5,
          z = -67.9 + 12.65 * t,
          y0 = 7.92 + (y - 7.86) * t;
        abox(
          out,
          'charcoal',
          [x - 0.045, y0, z - 0.045],
          [x + 0.045, y0 + 0.98, z + 0.045],
          blacks[1],
        );
      }
    }
  }
}

function lowerCourt(out, options) {
  abox(out, 'paving', [37.3, -7.15, -30.0], [47.55, -6.5, -8.55], paving);
  abox(out, 'stone', [46.55, -13.2, -29.75], [47.53, -2.7, -8.55], wall);
  abox(out, 'stone', [37.35, -8.45, -30.1], [47.53, -4.25, -28.95], wall);
  glazing(out, facade([39.98, -8.45], [0, -1]), 20.6, -6.49, -0.08, options);
  for (let i = 0; i < options.stairs / 2; i++) {
    const t = i / (options.stairs / 2);
    abox(
      out,
      'paving',
      [41.4, -7.05, -8.6 + 6.8 * t],
      [45.7, -6.5 + 3.4 * t, -8.6 + 6.8 * (t + 2 / options.stairs)],
      step,
    );
  }
}

function build(out, options) {
  base(out, options);
  canopy(out, options);
  if (!options.coarse) lift(out, options);
  museum(out, options);
  if (!options.coarse) lowerCourt(out, options);
}

export const buildSkyline = layered(outward((out) => build(out, detail.skyline), { grade: -17, maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, detail.district), { grade: -17 }));
export const buildStreet = layered(outward((out) => build(out, detail.street), { grade: -17 }));
export const buildCloseup = layered(outward((out) => build(out, detail.closeup), { grade: -17 }));
