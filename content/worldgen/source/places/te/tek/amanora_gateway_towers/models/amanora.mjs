/** Gateway Towers 98 and 99, stepped balcony bands and their elevated link. */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.83 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.19, roughness: 0.35 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.23, roughness: 0.55 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.85 },
};

const concrete = rgb('c0c1b5');
const accent = rgb('a6aca6');
const white = rgb('c8c9bd');
const slate = rgb('687982');
const glass = ['546f76', '608083', '628083', '526a73', '678389'].map(rgb);
const paving = rgb('a5a69b');
const green = rgb('73846c');
/** Published heights and floors; the link is on floor 23. */
const LINK = 75.2;
const towers = [
  { x: -27, z: 2.4, h: 148, stories: 43, sign: -1 },
  { x: 27, z: -2.9, h: 145, stories: 45, sign: 1 },
];

function plan(tower, y, width, depth, inset = 0) {
  const x = tower.x + tower.sign * inset;
  const z = tower.z;
  const bevel = Math.min(2.31, width * 0.19, depth * 0.42);
  return [
    [x + width - bevel, y, z + depth],
    [x + width, y, z + depth - bevel],
    [x + width, y, z - depth + bevel],
    [x + width - bevel, y, z - depth],
    [x - width + bevel, y, z - depth],
    [x - width, y, z - depth + bevel],
    [x - width, y, z + depth - bevel],
    [x - width + bevel, y, z + depth],
  ];
}

function shape(fraction) {
  const step = fraction > 0.95 ? 3 : fraction > 0.9 ? 2 : fraction > 0.83 ? 1 : 0;
  return {
    width: 19.2 - 2.66 * step,
    depth: 9.8 - 0.68 * step,
    shift: 0.72 * step + Math.sin(fraction * Math.PI) * 0.32,
  };
}

function vault(out, detail, t) {
  const n = detail.levels === 0 ? t.stories : detail.levels;
  const floorH = (t.h - 7.8) / n;
  loft(out, 'wall', [plan(t, 0.75, 17.6, 8.65), plan(t, 4.2, 17.6, 8.65)], concrete);
  for (let i = 0; i < n; i++) {
    const f = i / n;
    const { width, depth, shift } = shape(f);
    const y0 = 4.13 + i * floorH;
    const y1 = y0 + floorH;
    const wallStart = plan(t, y0, width - 1.47, depth - 1.36, shift);
    const wallEnd = plan(t, y1 - 0.52, width - 1.47, depth - 1.36, shift);
    const a = plan(t, y1 - 0.54, width - 0.24, depth - 0.16, shift);
    const b = plan(t, y1 - 0.19, width, depth, shift);
    const tint = glass[(i + (t.sign > 0 ? 2 : 0)) % glass.length];
    loft(out, 'glazing', [wallStart, wallEnd], tint, { cap: false });
    loft(out, 'wall', [a, b], i % 5 === 0 ? accent : white, { cap: true });
    if (detail.levels > 15 || detail.levels === 0) {
      loft(
        out,
        'metal',
        [
          plan(t, y1 - 0.45, width - 0.08, depth - 0.04, shift),
          plan(t, y1 - 0.03, width - 0.08, depth - 0.04, shift),
        ],
        slate,
        { cap: false },
      );
    }
    if (detail.levels === 0)
      for (let column = -3; column <= 3; column++) {
        const x = t.x + column * width * 0.225 + shift * t.sign;
        if (Math.abs(column) > 2 && i % 4 === 0) continue;
        for (const z of [t.z + depth - 1.35, t.z - depth + 1.35])
          box(out, 'metal', [x, y0, z - 0.052], [x + 0.061, y1 - 0.52, z + 0.052], slate);
      }
  }
  const centerX = t.x + t.sign * 2.58;
  const y = t.h - 3.85;
  loft(
    out,
    'roof',
    [plan(t, y - 0.12, 11.5, 7.72, 2.5), plan(t, y + 0.2, 11.28, 7.54, 2.5)],
    green,
  );
  box(
    out,
    'wall',
    [centerX - 7, y - 0.18, t.z - 7.24],
    [centerX + 7.3, y + 2.1, t.z + 3.36],
    concrete,
  );
  box(
    out,
    'glazing',
    [centerX - 6.93, y + 2, t.z - 6.79],
    [centerX + 7.2, t.h - 0.24, t.z + 2.9],
    glass[1],
  );
  box(
    out,
    'wall',
    [centerX - 7.33, t.h - 0.44, t.z - 7.15],
    [centerX + 7.48, t.h, t.z + 3.36],
    white,
  );
  if (detail.levels !== 8) {
    box(
      out,
      'metal',
      [centerX - 9.5, y + 0.1, t.z + 6.2],
      [centerX + 8.1, y + 0.63, t.z + 6.48],
      slate,
    );
  }
}

function podium(out, detail) {
  box(out, 'base', [-51, 0, -16.7], [51, 0.68, 16.9], paving);
  box(out, 'wall', [-48.4, 0.62, -13.7], [48.2, 3.04, 13.6], concrete);
  const a = [-12.9, LINK, 2.4];
  const b = [12.9, LINK, -2.9];
  beam(out, 'wall', a, b, 4.6, 1.1, white);
  for (const side of [-1, 1]) {
    const z = 2.05 * side;
    beam(
      out,
      'metal',
      [a[0], a[1] + 1.42, a[2] + z],
      [b[0], b[1] + 1.42, b[2] + z],
      0.11,
      0.11,
      slate,
    );
    if (detail.levels === 8) continue;
    for (let i = 0; i <= 10; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / 10;
      const zz = a[2] + ((b[2] - a[2]) * i) / 10 + z;
      beam(out, 'metal', [x, LINK + 0.15, zz], [x, LINK + 1.43, zz], 0.081, 0.081, slate);
    }
  }
}

function build(out, detail) {
  podium(out, detail);
  for (const tower of towers) vault(out, detail, tower);
}

export const buildSkyline = (out) => build(out, { levels: 8 });
export const buildDistrict = (out) => build(out, { levels: 25 });
export const buildStreet = (out) => build(out, { levels: 44 });
export const buildCloseup = (out) => build(out, { levels: 0 });
