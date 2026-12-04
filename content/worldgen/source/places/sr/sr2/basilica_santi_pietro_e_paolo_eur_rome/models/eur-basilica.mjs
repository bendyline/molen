import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.87, metallic: 0 },
  step: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  slate: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.89, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.7, metallic: 0.05 },
  shadow: {
    localRef: 'palette:#ffffff',
    name: 'recessed portal and oculi',
    slot: 'window',
    roughness: 0.7,
    metallic: 0,
  },
};

const pale = [0.81, 0.76, 0.63];
const trim = [0.91, 0.86, 0.72];
const shadow = [0.2, 0.18, 0.15];
const roof = [0.23, 0.25, 0.255];
const paving = [0.57, 0.55, 0.48];

function circle(cx, cy, cz, r, count) {
  return Array.from({ length: count }, (_, index) => {
    const angle = (-index * Math.PI * 2) / count;
    return [cx + r * Math.cos(angle), cy, cz + r * Math.sin(angle)];
  });
}
function round(out, slot, levels, count, color) {
  loft(
    out,
    slot,
    levels.map(([height, radius]) => circle(0, height, 0, radius, count)),
    color,
  );
}
function polygon(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}
function darkPanel(out, x, low, width, height, z) {
  polygon(
    out,
    'shadow',
    [
      [x - width / 2, low, z],
      [x + width / 2, low, z],
      [x + width / 2, low + height, z],
      [x - width / 2, low + height, z],
    ],
    shadow,
  );
}

function church(out, detail) {
  const sides = [16, 28, 48][detail];
  const stages = [5, 9, 16][detail];
  box(out, 'step', [-36, 0, -26], [36, 1.3, 40], paving);
  box(out, 'stone', [-17.8, 1.3, -17.8], [17.8, 32.6, 17.8], pale);
  box(out, 'stone', [-13.5, 1.3, -26], [13.5, 22.0, 25.0], pale);
  box(out, 'stone', [-26, 1.3, -12.2], [26, 21.5, 12.2], pale);
  box(out, 'stone', [-18, 30.5, -18], [18, 32.7, 18], trim);
  box(out, 'stone', [-13.85, 20.7, -26.4], [13.85, 22.1, 25.4], trim);
  box(out, 'stone', [-26.35, 20.45, -12.55], [26.35, 21.65, 12.55], trim);
  round(
    out,
    'stone',
    [
      [32.55, 16.38],
      [34.3, 16.38],
    ],
    sides,
    pale,
  );
  const profiles = Array.from({ length: stages + 1 }, (_, index) => {
    const angle = (Math.PI * index) / (2 * stages);
    return [34.3 + 16 * Math.sin(angle), Math.max(0.39, 16 * Math.cos(angle))];
  });
  round(out, 'slate', profiles, sides, roof);
  round(
    out,
    'stone',
    [
      [50.22, 0.87],
      [52.46, 0.87],
      [53.0, 0.55],
    ],
    Math.min(sides, 16),
    trim,
  );
  if (detail) {
    tube(out, 'metal', [0, 52.7, 0], [0, 55.15, 0], 0.08, roof, 6);
    tube(out, 'metal', [-0.66, 54.52, 0], [0.66, 54.52, 0], 0.075, roof, 6);
  }
  const approachSteps = detail === 2 ? 7 : 3;
  for (let index = 0; index < approachSteps; index++) {
    const inside = 39.99 + (6 * index) / approachSteps;
    box(
      out,
      'stone',
      [-19, 0, inside],
      [19, (1.3 * (approachSteps - index)) / approachSteps, inside + 6 / approachSteps],
      trim,
    );
  }
  for (const side of [-1, 1]) {
    const x = side * 25;
    box(out, 'stone', [x - 10, 7.65, 16.0], [x + 10, 8.9, 28.2], pale);
    box(out, 'stone', [x - 10, 1.3, 16.0], [x + 10, 8.1, 17.15], pale);
    for (let pillar = -2; pillar <= 2; pillar++) {
      const px = x + pillar * 4.45;
      box(out, 'stone', [px - 0.56, 1.3, 27.0], [px + 0.56, 7.7, 28.05], trim);
    }
    box(out, 'stone', [side * 12.0 - 1.15, 1.3, 35.5], [side * 12.0 + 1.15, 3.78, 37.8], trim);
    if (detail) {
      const statueX = side * 12.0;
      tube(out, 'stone', [statueX, 3.6, 36.68], [statueX, 7.8, 36.68], 0.53, trim, 7);
      tube(out, 'stone', [statueX, 7.36, 36.68], [statueX, 8.0, 36.68], 0.38, trim, 7);
      tube(
        out,
        'stone',
        [statueX, 6.86, 36.68],
        [statueX + side * 0.62, 5.88, 37.06],
        0.22,
        pale,
        6,
      );
    }
  }
  for (const x of [-5.35, 0, 5.35]) {
    const width = x === 0 ? 4.2 : 2.75;
    const top = x === 0 ? 13.8 : 7.2;
    box(
      out,
      'stone',
      [x - width / 2 - 0.35, 1.3, 24.8],
      [x + width / 2 + 0.35, top + 0.55, 25.52],
      trim,
    );
    darkPanel(out, x, 1.38, width, top - 1.4, 25.57);
  }
  if (detail) {
    for (const x of [-3.3, -1.1, 1.1, 3.3]) darkPanel(out, x, 24.2, 0.36, 4.9, 17.83);
    for (const x of [-10.3, 10.3]) darkPanel(out, x, 16.55, 0.45, 3.6, 25.03);
    for (let i = 0; i < sides / 2; i++) {
      const angle = (i * Math.PI * 4) / sides;
      const first = [16 * Math.cos(angle), 34.31, 16 * Math.sin(angle)];
      const second = [15.3 * Math.cos(angle), 38.42, 15.3 * Math.sin(angle)];
      tube(out, 'slate', first, second, 0.048, roof, 4);
    }
  }
}

export function buildMaster(out) {
  church(out, 2);
}
export function buildDistrict(out) {
  church(out, 1);
}
export function buildSkyline(out) {
  church(out, 0);
}
