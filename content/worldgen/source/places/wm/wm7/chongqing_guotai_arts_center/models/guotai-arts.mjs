/** Cui Kai's layered scarlet steel boxes over a recessed glazed volume. */
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  scarlet: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.18 },
  charcoal: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.19 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91, metallic: 0 },
  stone: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.17 },
};

const reds = ['a03127', 'a93a2e', 'b64031', '992e26', 'b54434', 'a9382d'].map(rgb);
const blacks = ['3c3937', '494341', '373738', '514843'].map(rgb);
const glass = ['547176', '5b777a', '587273', '698385', '495c62'].map(rgb);
const paving = rgb('a7a598');
const wall = rgb('8d8175');
const dark = rgb('55423d');
const colors = (tint, i) => tint[i % tint.length];

const tiers = [
  { y: 12.5, rise: 2.9, spanX: [-35, 34], spanZ: [-27, 35], members: 5, xCenter: 0, zCenter: 4 },
  { y: 16.7, rise: 3.2, spanX: [-45, 43], spanZ: [-32, 41], members: 7, xCenter: -2, zCenter: 4 },
  { y: 21.4, rise: 3.5, spanX: [-52, 45], spanZ: [-39, 43], members: 8, xCenter: 0, zCenter: 2 },
  { y: 26.3, rise: 3.7, spanX: [-54, 49], spanZ: [-37, 48], members: 8, xCenter: 5, zCenter: 3 },
  { y: 31.8, rise: 3.5, spanX: [-55, 55], spanZ: [-41, 42], members: 8, xCenter: 4, zCenter: -4 },
  { y: 37.1, rise: 3.7, spanX: [-46, 57], spanZ: [-36, 37], members: 7, xCenter: 10, zCenter: -7 },
  { y: 42.8, rise: 3.3, spanX: [-29, 49], spanZ: [-30, 29], members: 6, xCenter: 14, zCenter: -12 },
  { y: 48, rise: 3, spanX: [-19, 27], spanZ: [-24, 15], members: 4, xCenter: 14, zCenter: -15 },
];

const detail = {
  skyline: { skip: 2, interiors: 0, facadeCols: 4, rail: false },
  district: { skip: 1, interiors: 0, facadeCols: 8, rail: false },
  street: { skip: 1, interiors: 2, facadeCols: 17, rail: true },
  closeup: { skip: 1, interiors: 1, facadeCols: 28, rail: true },
};

function box(out, slot, a, b, y0, y1, center, width, acrossX, tint, bottom) {
  const p = center - width / 2;
  const q = center + width / 2;
  if (acrossX) abox(out, slot, [a, y0, p], [b, y1, q], tint, { bottom });
  else abox(out, slot, [p, y0, a], [q, y1, b], tint, { bottom });
}

function tube(out, { span: [a, b], y0, rise, center, width, acrossX, slot, tint, recessed }) {
  const y1 = y0 + rise;
  const depth = recessed ? 1.42 : 0;
  box(out, slot, a + depth, b - depth, y0, y1, center, width, acrossX, tint, true);
  if (!recessed) return;
  const outer = 0.24;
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
  for (const [i, tier] of tiers.entries()) {
    const { y, rise, spanX, spanZ, members, xCenter, zCenter } = tier;
    const pitch = i < 6 ? 7.2 : 6.7;
    for (const acrossX of [true, false]) {
      const run = acrossX ? spanX : spanZ;
      for (let j = 0; j < members; j += options.skip) {
        const black = (i * 3 + j * 2 + (acrossX ? 0 : 2)) % 7 < 3;
        const index = i + j * 3;
        const relief = ((i * 7 + j * 11 + Number(acrossX) * 4) % 13) * 0.91;
        const endVariation = ((i * 11 + j * 3 + 4) % 14) * 1.06;
        const center = (acrossX ? zCenter : xCenter) + (j - (members - 1) / 2) * pitch;
        const y0 = y - (acrossX ? 0 : 1.72);
        tube(out, {
          span: [run[0] + relief, run[1] - endVariation],
          y0,
          rise,
          center,
          width: 2.65 + (j % 3) * 0.45,
          acrossX,
          slot: black ? 'charcoal' : 'scarlet',
          tint: colors(black ? blacks : reds, index),
          recessed: Boolean(options.interiors) && j % options.interiors === 0,
        });
      }
    }
  }
}

function lobby(out, options) {
  abox(out, 'stone', [-33, 0.25, -27], [32, 9.85, 27], wall);
  abox(out, 'charcoal', [-28, 10.6, -22], [27, 30.7, 21], blacks[2]);
  abox(out, 'scarlet', [-15, 30.1, -19], [32, 44.8, 12], reds[0]);
  const facades = [
    [facade([-33, 27], [1, 0]), 65],
    [facade([32, 27], [0, -1]), 54],
    [facade([32, -27], [-1, 0]), 65],
    [facade([-33, -27], [0, 1]), 54],
  ];
  for (const [side, [F, length]] of facades.entries()) {
    for (let i = 0; i < options.facadeCols; i++) {
      const u0 = (i * length) / options.facadeCols;
      const u1 = ((i + 1) * length) / options.facadeCols;
      const d = 0.06;
      quad4(
        out,
        'glass',
        F.P(u0, 0.53, d),
        F.P(u1, 0.53, d),
        F.P(u1, 9.58, d),
        F.P(u0, 9.58, d),
        colors(glass, side + i),
      );
      if (options.rail && i > 0)
        fbox(out, 'charcoal', F, u0 - 0.077, u0 + 0.077, 0.5, 9.6, d, 0.16, blacks[1]);
    }
    if (options.rail) fbox(out, 'charcoal', F, 0, length, 5.35, 5.49, 0.06, 0.19, blacks[0]);
  }
}

function build(out, options) {
  abox(out, 'paving', [-43, 0, -36], [43, 0.28, 42], paving);
  for (const x of [-30, -13, 8, 28]) {
    abox(out, 'charcoal', [x, 0.28, 30], [x + 1.65, 13.9, 31.72], blacks[0]);
    abox(out, 'charcoal', [x, 0.28, -30], [x + 1.6, 14, -28.35], blacks[0]);
  }
  lobby(out, options);
  canopy(out, options);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
