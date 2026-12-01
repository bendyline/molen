/** Curved glass tower, rounded podium, open crown and integrated parking wing. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  aluminum: { graph: 'metal_painted', slot: 'trim', roughness: 0.47, metallic: 0.15 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.28, metallic: 0.14 },
};

const tau = 2 * Math.PI;
const curtain = [0.3, 0.482, 0.557];
const dark = [0.244, 0.369, 0.408];
const pale = [0.836, 0.88, 0.867];
const underside = [0.602, 0.631, 0.638];
const roof = [0.565, 0.598, 0.606];
const base = [0.594, 0.576, 0.543];
const tint = (color, amount) => color.map((v) => v * amount);

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function office(out, tier) {
  const master = tier === 'master';
  const skyline = tier === 'skyline';
  const count = master ? 48 : skyline ? 18 : 30;
  const floors = master ? 17 : skyline ? 5 : 9;
  const step = -tau / count;
  const p = (theta, y, offset = 0) => [
    (19.4 + offset) * Math.cos(theta),
    y,
    (15.55 + offset) * Math.sin(theta) + (0.55 * y) / 106,
  ];
  for (let i = 0; i < count; i++) {
    const a = i * step;
    const b = a + step;
    const face = (slot, y0, y1, offset, color) =>
      panel(
        out,
        slot,
        [p(a, y0, offset), p(b, y0, offset), p(b, y1, offset), p(a, y1, offset)],
        color,
      );
    for (let j = 0; j < floors; j++) {
      const y0 = 13.3 + (83.15 * j) / floors;
      const y1 = 13.3 + (83.15 * (j + 1)) / floors;
      const separator = y1 - (y1 - y0) * 0.085;
      const color = tint(curtain, 0.89 + ((i * 23 + j * 13) % 13) * 0.02);
      face('glass', y0, separator, 0, color);
      face('aluminum', separator, y1, 0.035, skyline ? underside : pale);
    }
    if (!skyline && i % 2 === 0) {
      const w = 0.0047;
      panel(
        out,
        'aluminum',
        [
          p(a + w, 13.3, 0.073),
          p(a - w, 13.3, 0.073),
          p(a - w, 96.45, 0.073),
          p(a + w, 96.45, 0.073),
        ],
        underside,
      );
    }
  }
  profile(
    out,
    [
      [0.2, 9.5, 8.67, 'stone', base],
      [96.41, 9.5, 8.67, 'glass', dark],
      [103.9, 9.5, 8.67, 'stone', underside],
    ],
    skyline ? 10 : 20,
    [0, 0.45],
  );
  if (!skyline) {
    for (let i = 0; i < 12; i++) {
      const angle = (i * tau) / 12;
      const [x, , z] = p(angle, 0, -0.88);
      box(out, 'aluminum', [x - 0.22, 96.36, z - 0.22], [x + 0.22, 104.23, z + 0.22], pale);
    }
  }
  profile(
    out,
    [
      [103.94, 19.46, 15.61, 'aluminum', underside],
      [104.68, 19.72, 15.83, 'aluminum', pale],
      [106, 19.72, 15.83, 'roof', pale],
    ],
    count,
    [0, 0.55],
  );
}

function podium(out, tier) {
  const master = tier === 'master';
  const skyline = tier === 'skyline';
  const count = master ? 36 : skyline ? 14 : 24;
  profile(
    out,
    [
      [0, 27.6, 22.3, 'stone', base],
      [0.68, 27.6, 22.3, 'stone', base],
      [0.95, 26.9, 21.9, 'aluminum', pale],
      [6.15, 25.3, 20.95, 'glass', dark],
      [6.58, 26.05, 21.11, 'aluminum', pale],
      [12.85, 23.35, 18.85, 'glass', curtain],
      [13.62, 23.6, 19.06, 'roof', pale],
    ],
    count,
  );
  box(out, 'stone', [-10.02, 0, 20.9], [10.02, 0.33, 27.82], base);
  box(out, 'aluminum', [-10.27, 4.89, 19.65], [10.27, 5.48, 27.4], pale);
  for (const x of [-9.38, 9.38]) {
    box(out, 'aluminum', [x - 0.16, 0.33, 26.58], [x + 0.16, 5.16, 26.9], pale);
  }
  box(out, 'stone', [-65.2, 0, -21.2], [-15.1, 19.48, 13.9], pale);
  box(out, 'roof', [-64.8, 19.48, -20.8], [-15.5, 20.02, 13.48], roof);
  if (skyline) return;
  for (let floor = 0; floor < 6; floor++) {
    const y = 1.06 + floor * 2.97;
    box(out, 'glass', [-63.85, y, 13.86], [-19.2, y + 1.81, 14.01], dark);
    box(out, 'aluminum', [-64.5, y + 1.72, 13.92], [-17.8, y + 1.97, 14.19], pale);
  }
  for (const x of [-64.2, -55, -45.8, -36.6, -27.4, -18.2]) {
    box(out, 'stone', [x - 0.195, 0, 13.96], [x + 0.195, 18.55, 14.34], pale);
  }
}

function park(out, tier) {
  podium(out, tier);
  office(out, tier);
}

export const buildMaster = (out) => park(out, 'master');
export const buildDistrict = (out) => park(out, 'district');
export const buildSkyline = (out) => park(out, 'skyline');
