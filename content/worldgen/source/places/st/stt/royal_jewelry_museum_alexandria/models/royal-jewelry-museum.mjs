/** The eastern and western palace wings and the enclosed link over the formal forecourt. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  gableRoof,
  opening,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.89, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86, metallic: 0 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.71, metallic: 0.15 },
  garden: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35, metallic: 0.11 },
};

const plaster = rgb('d1c5ab');
const stone = rgb('ddd2b8');
const shade = rgb('b8a991');
const cap = rgb('cbbea5');
const clay = rgb('ab7861');
const dark = rgb('4f5950');
const glazed = rgb('616f5e');
const paving = rgb('a49c87');
const turf = rgb('7e8561');
const hedge = rgb('6d784d');
const metal = rgb('6c7160');

const options = {
  skyline: { bays: 3, sides: 5, stairs: 4, bars: 0, small: false },
  district: { bays: 4, sides: 8, stairs: 6, bars: 8, small: false },
  street: { bays: 6, sides: 12, stairs: 9, bars: 14, small: true },
  closeup: { bays: 7, sides: 18, stairs: 12, bars: 22, small: true },
};

function column(out, x, z, base, top, radius, detail) {
  const r = (y, s) =>
    Array.from({ length: detail.sides }, (_, i) => {
      const angle = (-2 * Math.PI * i) / detail.sides;
      return [x + radius * s * Math.cos(angle), y, z + radius * s * Math.sin(angle)];
    });
  loft(out, 'stone', [r(base, 1.15), r(base + 0.27, 1), r(top - 0.23, 0.78), r(top, 1.19)], stone, {
    cap: false,
  });
}

function elevation(out, F, run, detail, floors = 2) {
  const n = Math.max(2, Math.round((run * detail.bays) / 27));
  const pitch = run / n;
  const width = Math.min(2.17, pitch * 0.36);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * pitch;
    for (let y = 0; y < floors; y++) {
      opening(out, F, u, 2.15 + 5.12 * y, width, 2.8, {
        head: y > 0 && detail.small ? 'round' : 'flat',
        glassSlot: 'glass',
        frameSlot: 'stone',
        glass: i % 3 ? dark : glazed,
        frame: stone,
        frameWidth: detail.small ? 0.1 : 0,
        frameDepth: 0.16,
        d: 0.035,
        mullions: detail.small ? 1 : 0,
      });
    }
    if (detail.small && i > 0) {
      const x = i * pitch;
      fbox(out, 'stone', F, x - 0.19, x + 0.19, 1.06, 11.23, 0.01, 0.18, cap);
    }
  }
}

function wing(out, x0, x1, z0, z1, detail, higher) {
  const y = higher ? 12.58 : 11.63;
  abox(out, 'plaster', [x0, 0.45, z0], [x1, y, z1], plaster);
  abox(out, 'stone', [x0 - 0.28, 0.45, z0 - 0.28], [x1 + 0.28, 1.4, z1 + 0.28], shade);
  abox(out, 'stone', [x0 - 0.19, 6.01, z0 - 0.19], [x1 + 0.19, 6.39, z1 + 0.19], cap);
  abox(out, 'stone', [x0 - 0.55, y - 0.19, z0 - 0.55], [x1 + 0.55, y + 0.44, z1 + 0.55], stone);
  for (const [F, run] of [
    [facade([x0, z1], [1, 0]), x1 - x0],
    [facade([x1, z1], [0, -1]), z1 - z0],
    [facade([x1, z0], [-1, 0]), x1 - x0],
    [facade([x0, z0], [0, 1]), z1 - z0],
  ])
    elevation(out, F, run, detail);
  const x = (x0 + x1) / 2;
  gableRoof(out, 'roof', [x, z0], [x, z1], x1 - x0, y + 0.39, higher ? 15.41 : 14.09, clay, {
    overhang: 0.2,
    endSlot: 'plaster',
    endColor: plaster,
  });
}

function link(out, detail) {
  abox(out, 'plaster', [-6.4, 0.47, -11.2], [7.7, 8.8, -2.05], plaster);
  abox(out, 'stone', [-6.55, 8.75, -11.39], [7.85, 9.39, -1.86], stone);
  const F = facade([-6.4, -2.05], [1, 0]);
  for (const u of [2.3, 5.55, 8.8, 12.05]) {
    opening(out, F, u, 2.34, 2.2, 4.68, {
      head: detail.bays > 3 ? 'round' : 'flat',
      glassSlot: 'glass',
      frameSlot: 'stone',
      glass: glazed,
      frame: stone,
      frameWidth: detail.bays > 3 ? 0.13 : 0,
      frameDepth: 0.2,
      d: 0.035,
      mullions: detail.small ? 1 : 0,
    });
  }
}

function entrance(out, detail) {
  const F = facade([0, 15.5], [1, 0]);
  abox(out, 'stone', [8.42, 0.44, 14.16], [23.31, 2.27, 21.07], shade);
  for (let i = 0; i < detail.stairs; i++) {
    const t = i / detail.stairs;
    const z = 20.9 + t * 4.83;
    const h = 2.21 - t * 1.73;
    abox(
      out,
      'paving',
      [9.4 - t * 1.6, 0, z],
      [22.19 + t * 1.6, h, z + 4.92 / detail.stairs],
      paving,
    );
  }
  abox(out, 'stone', [7.53, 7.26, 14.02], [24.35, 8.5, 20.75], stone);
  abox(out, 'stone', [7.82, 12.7, 14.02], [24.21, 13.88, 20.12], stone);
  for (const x of [8.72, 13.45, 18.4, 23.24]) {
    column(out, x, 19.89, 2.25, 7.52, 0.338, detail);
    column(out, x, 19.63, 8.47, 12.93, 0.275, detail);
  }
  fbox(out, 'iron', F, 8.17, 23.91, 9.19, 9.33, 4.41, 4.52, metal);
  for (let i = 0; i < detail.bars; i++) {
    const u = 8.32 + (15.43 * i) / detail.bars;
    fbox(out, 'iron', F, u - 0.026, u + 0.026, 8.51, 9.23, 4.43, 4.49, metal);
  }
  gableRoof(out, 'roof', [15.9, 14.1], [15.9, 20.7], 17, 13.86, 16.15, clay, {
    overhang: 0.09,
    endSlot: 'stone',
    endColor: plaster,
  });
}

function plaza(out, detail) {
  abox(out, 'paving', [-28.1, 0, -15.82], [31.5, 0.48, 36.6], paving);
  for (const dx of [-1, 1]) {
    const x = dx * 16.75;
    abox(out, 'garden', [x - 5.8, 0.46, 27.33], [x + 4.7, 0.55, 35.81], turf);
    if (detail.small)
      for (let i = 0; i < 4; i++) {
        const a = x - 4.25 + i * 2.55;
        abox(out, 'garden', [a - 0.84, 0.52, 32.59], [a + 0.8, 1.11, 34.72], hedge);
      }
  }
  const center = [-4.33, 0.49, 21.1];
  const oval = (height, size) =>
    Array.from({ length: detail.sides * 2 }, (_, i) => {
      const a = (-Math.PI * i) / detail.sides;
      return [center[0] + 6.95 * size * Math.cos(a), height, center[2] + 3.8 * size * Math.sin(a)];
    });
  loft(out, 'stone', [oval(0.49, 1), oval(0.84, 1)], stone, { cap: false });
  loft(out, 'garden', [oval(0.77, 0.94), oval(0.87, 0.94)], turf);
}

function build(out, detail) {
  plaza(out, detail);
  wing(out, -26.35, -6.1, -12.15, 14.6, detail, false);
  wing(out, 7.4, 28.93, -14.6, 15.4, detail, true);
  link(out, detail);
  entrance(out, detail);
}

export const buildSkyline = (out) => build(out, options.skyline);
export const buildDistrict = (out) => build(out, options.district);
export const buildStreet = (out) => build(out, options.street);
export const buildCloseup = (out) => build(out, options.closeup);
