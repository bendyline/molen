/** Sawtooth black pixels and slope-legged steel supports at the OCAD addition. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  metal: { slot: 'wall', graph: 'metal_painted', roughness: 0.81, metallic: 0.18 },
  column: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.16 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.9, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.36, metallic: 0.13 },
};

const white = rgb('dedfd4');
const silver = rgb('c1c4bd');
const mutedWhite = rgb('d1d1c2');
const charcoal = rgb('333937');
const slate = rgb('435052');
const darkGlass = rgb('465955');
const paleGlass = rgb('52645f');
const brick = rgb('987a67');
const paving = rgb('a4a293');
const yellow = rgb('c6a73e');
const scarlet = rgb('a04b43');
const blue = rgb('627692');
const green = rgb('6f8a69');
const violet = rgb('786b80');

const table = { left: -42, right: 42, back: -15.5, front: 15.5, soffit: 26, top: 35 };
const levels = {
  skyline: { samples: 0.39, sides: 8, cladding: 0, glass: 3 },
  district: { samples: 0.65, sides: 12, cladding: 0, glass: 6 },
  street: { samples: 1, sides: 16, cladding: 20, glass: 11 },
  closeup: { samples: 1, sides: 22, cladding: 36, glass: 15 },
};

const legs = [
  { from: [-36.1, 0.18, 15.2], to: [-31.7, 26.13, 8.45], color: yellow },
  { from: [-30.9, 0.18, 15.4], to: [-39.1, 26.13, 5.8], color: green },
  { from: [-18.65, 0.18, 12.7], to: [-23.33, 26.13, 5.8], color: yellow },
  { from: [-17.45, 0.18, 12.82], to: [-9.5, 26.13, 10.65], color: charcoal },
  { from: [-1.8, 0.18, 13.3], to: [6.0, 26.13, 7.1], color: yellow },
  { from: [1.25, 0.18, 13.0], to: [-6.6, 26.13, 9.5], color: scarlet },
  { from: [17.8, 0.18, 11.9], to: [20.3, 26.13, 9.4], color: blue },
  { from: [25.4, 0.18, 12.2], to: [15.7, 26.13, 6.2], color: yellow },
  { from: [-28.6, 0.18, -9.5], to: [-19.2, 26.13, -10.9], color: charcoal },
  { from: [-27.55, 0.18, -9.87], to: [-35.1, 26.13, -5.52], color: yellow },
  { from: [25.15, 0.18, -10.03], to: [35.1, 26.13, -7.8], color: violet },
  { from: [26.4, 0.18, -10.41], to: [25.4, 26.13, -13.02], color: green },
];

function supports(out, options) {
  const ring = ([x, y, z], radius) =>
    Array.from({ length: options.sides }, (_, i) => {
      const a = (-2 * Math.PI * i) / options.sides;
      return [x + radius * Math.cos(a), y, z + radius * Math.sin(a)];
    });
  for (const { from, to, color } of legs) {
    const [x, , z] = from;
    abox(out, 'paving', [x - 0.66, 0.06, z - 0.6], [x + 0.66, 0.25, z + 0.6], paving);
    loft(out, 'column', [ring(from, 0.55), ring(to, 0.34)], color, { cap: false });
  }
}

function pixellate(out, F, run, index, options) {
  const columns = Math.max(3, Math.round(run * 0.88 * options.samples));
  const pitch = run / columns;
  const rows = 7;
  const step = (table.top - table.soffit - 0.75) / rows;
  for (let row = 0; row < rows; row++) {
    for (let n = 0; n < columns; n++) {
      const value = (n * 19 + row * 23 + n * n * 9 + index * 31) % 49;
      if (value > 13) continue;
      const stripe = (value % 3 === 0 ? 1.85 : 0.82) * pitch;
      const x = (n + 0.07) * pitch;
      const y = table.soffit + 0.3 + row * step;
      const right = Math.min(run - 0.045, x + stripe);
      if (right <= x) continue;
      const top = Math.min(34.94, y + step * (value % 5 === 0 ? 1.64 : 0.85));
      const u = 0.008 + (value % 4) * 0.005;
      quad4(
        out,
        'metal',
        F.P(x, y, u),
        F.P(right, y, u),
        F.P(right, top, u),
        F.P(x, top, u),
        value % 7 === 0 ? slate : charcoal,
      );
    }
  }
  if (options.cladding) {
    for (let i = 1; i < options.cladding; i++) {
      const u = (run * i) / options.cladding;
      fbox(out, 'metal', F, u - 0.014, u + 0.014, 26.035, 34.94, 0.002, 0.019, silver);
    }
  }
  if (index % 2 === 0)
    for (const y of [28.0, 31.96])
      for (let i = 0; i < options.glass; i++) {
        const stride = run / options.glass;
        const x = (i + 0.4) * stride + ((7 * i + index) % 8) * 0.11;
        const width = 1.02 + ((3 * i + index) % 4) * 0.31;
        fbox(
          out,
          'glass',
          F,
          x,
          x + width,
          y,
          y + 1.56,
          0.025,
          0.042,
          i % 4 === 0 ? paleGlass : darkGlass,
        );
      }
}

function tabletop(out, options) {
  const { left, right, back, front, soffit, top } = table;
  abox(out, 'metal', [left, soffit, back], [right, top, front], white);
  abox(
    out,
    'metal',
    [left + 0.03, soffit - 0.012, back + 0.03],
    [right - 0.03, soffit + 0.09, front - 0.03],
    silver,
  );
  const faces = [
    [facade([left, front], [1, 0]), right - left],
    [facade([right, front], [0, -1]), front - back],
    [facade([right, back], [-1, 0]), right - left],
    [facade([left, back], [0, 1]), front - back],
  ];
  for (const [index, [F, width]] of faces.entries()) pixellate(out, F, width, index, options);
  abox(out, 'metal', [4.3, 34.06, -5.45], [17.1, 34.996, 8.2], mutedWhite);
}

function base(out, options) {
  abox(out, 'paving', [-45.3, 0, -18.8], [44.2, 0.16, 18.9], paving);
  abox(out, 'brick', [-11.0, 0.15, -17.5], [33.2, 12.95, 4.2], brick);
  abox(out, 'paving', [-11.47, 12.89, -18.03], [32.61, 13.53, 4.53], mutedWhite);
  abox(out, 'metal', [1.72, 12.83, -5.63], [11.62, 26.08, 4.06], charcoal);
  abox(out, 'glass', [3.02, 13.82, 4.07], [10.16, 24.96, 4.25], darkGlass);
  abox(out, 'column', [2.42, 13.56, 4.12], [2.83, 25.47, 4.45], scarlet);
  const street = facade([-10.9, 4.24], [1, 0]);
  for (const y of [1.55, 5.4, 9.1]) {
    const columns = Math.max(4, options.glass);
    for (let i = 0; i < columns; i++) {
      const pitch = 42.7 / columns;
      const x = 0.8 + (i + 0.12) * pitch;
      fbox(
        out,
        'glass',
        street,
        x,
        x + pitch * 0.68,
        y,
        y + 2.1,
        0.002,
        0.032,
        i % 3 ? slate : paleGlass,
      );
    }
  }
}

function build(out, options) {
  base(out, options);
  supports(out, options);
  tabletop(out, options);
}

export const buildSkyline = (out) => build(out, levels.skyline);
export const buildDistrict = (out) => build(out, levels.district);
export const buildStreet = (out) => build(out, levels.street);
export const buildCloseup = (out) => build(out, levels.closeup);
