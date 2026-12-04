/** UTEC's 2015 Vertical Campus: exposed inclined ribs, open galleries and planted terraces. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.9, metallic: 0 },
  tube: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.14 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.15 },
  garden: { localRef: 'palette:#ffffff', slot: 'roof', roughness: 0.94, metallic: 0 },
};

const concrete = [0.654, 0.64, 0.597];
const pale = [0.731, 0.712, 0.659];
const pavement = [0.58, 0.573, 0.532];
const window = [0.203, 0.318, 0.346];
const rail = [0.406, 0.441, 0.414];
const plant = [0.263, 0.359, 0.204];
const darkPlant = [0.214, 0.307, 0.181];
const terraceY = [0.45, 4.68, 10.65, 14.35, 18.05, 21.75, 25.45, 29.15, 32.85, 36.55, 40.25];
const tint = (color, m) => color.map((v) => v * m);

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function rectangularRib(out, y0, y1, x, z0, z1, width, span0, span1, color) {
  const section = (y, z, span) => [
    [x - width / 2, y, z + span / 2],
    [x + width / 2, y, z + span / 2],
    [x + width / 2, y, z - span / 2],
    [x - width / 2, y, z - span / 2],
  ];
  const low = section(y0, z0, span0),
    high = section(y1, z1, span1);
  panel(out, 'concrete', high, color);
  panel(out, 'concrete', [...low].reverse(), color);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    panel(out, 'concrete', [low[i], low[j], high[j], high[i]], color);
  }
}

function volume(out, x0, x1, z0, z1, y0, y1, tier, index) {
  box(out, 'glass', [x0, y0, z0], [x1, y1, z1], tint(window, 0.86 + (index % 5) * 0.065));
  const count = tier === 'skyline' ? 0 : tier === 'district' ? 3 : 9;
  for (let i = 1; i < count; i++) {
    const x = x0 + ((x1 - x0) * i) / count;
    for (const z of [z0, z1]) {
      box(out, 'tube', [x - 0.071, y0, z - 0.066], [x + 0.071, y1, z + 0.066], rail);
    }
  }
  if (count > 0) box(out, 'tube', [x0, y0 + 1.06, z1 - 0.047], [x1, y0 + 1.14, z1 + 0.083], rail);
}

function plantedEdge(out, x0, x1, z, y, tier, index) {
  box(out, 'concrete', [x0, y, z], [x1, y + 0.63, z + 1.42], tint(concrete, 1.03));
  box(
    out,
    'garden',
    [x0 + 0.17, y + 0.6, z + 0.17],
    [x1 - 0.17, y + 0.75, z + 1.26],
    tint(plant, 0.84 + (index % 4) * 0.065),
  );
  if (tier === 'skyline') return;
  const count = tier === 'district' ? 2 : 5;
  for (let i = 0; i < count; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.56)) / count;
    const d = 0.42 + ((i + index) % 3) * 0.09;
    box(
      out,
      'garden',
      [x - d, y + 0.73, z - 0.12],
      [x + d, y + 1.04 + 0.07 * ((i + index) % 4), z + 1.37],
      darkPlant,
    );
  }
}

function campus(out, tier) {
  const sky = tier === 'skyline';
  box(out, 'foundation', [-59.9, 0, -18.8], [59.8, 0.45, 26.2], pavement);
  const positions = [-57.2, -38.4, -19.5, -0.1, 19.3, 38.7, 58];
  for (let i = 0; i < positions.length; i++) {
    const x = positions[i];
    const color = tint(pale, 0.937 + (i % 4) * 0.027);
    rectangularRib(out, 0.45, 42.95, x, -15.1, -26.8, 1.55, 5.7, 3.2, color);
    if (!sky || i % 2 === 0)
      rectangularRib(out, 0.45, 40.45, x, 14.2, -13.5, 1.68, 3.6, 2.6, tint(concrete, 1.07));
    if (!sky && i % 2 === 0)
      rectangularRib(out, 11.3, 26.4, x, -20.4, 0.7, 0.96, 2.5, 2.1, concrete);
  }

  for (let level = 0; level < terraceY.length - 1; level++) {
    const y = terraceY[level],
      next = terraceY[level + 1];
    const drift = y / 43;
    const north = -18.4 - 12.4 * drift;
    const south = 25.2 - 31.9 * drift;
    const west = -58.8 + 4.6 * drift;
    const east = 59.1 - 7.2 * drift;
    const plate = level < 2 ? 0.82 : 0.51;
    const step = 0.06 + 0.86 * (level % 3);
    box(
      out,
      'concrete',
      [west, y, north],
      [east, y + plate, south - step],
      tint(pale, 0.94 + (level % 4) * 0.022),
    );
    if (sky && level % 2 !== 0) continue;
    const retreat = [5.5, 8.2, 5.1, 10.6, 6.6, 10.3, 4.9, 7.2, 4.2, 6.9][level];
    const split = 39.8 + ((level * 3) % 7) * 1.26;
    if (level !== 5) {
      volume(
        out,
        west + 4.8,
        west + split,
        north + 8.9,
        south - retreat,
        y + plate,
        next,
        tier,
        level,
      );
    }
    if (level !== 0) {
      volume(
        out,
        east - 53.5 + ((level * 2) % 5) * 2.6,
        east - 3.1,
        north + (level === 4 ? 11.8 : 8.9),
        south - 7.5,
        y + plate,
        next,
        tier,
        level + 1,
      );
    }
    const plantZ = south - 3.1;
    if (level % 2 === 0 || !sky) {
      plantedEdge(out, west + 3, west + 17.3, plantZ, y + plate, tier, level);
      plantedEdge(
        out,
        east - 28.3,
        east - 4.4,
        plantZ - 0.2 - (level % 3) * 0.37,
        y + plate,
        tier,
        level + 1,
      );
    }
    if (!sky) {
      box(
        out,
        'tube',
        [west + 1, y + plate + 1.04, north + 0.41],
        [east - 1, y + plate + 1.11, north + 0.53],
        rail,
      );
      for (const x of positions.slice(1, -1))
        box(
          out,
          'tube',
          [x - 0.046, y + plate, north + 0.42],
          [x + 0.046, y + plate + 1.09, north + 0.52],
          rail,
        );
    }
  }

  box(out, 'roof', [-57.5, 40.21, -27.12], [55.8, 42.23, -6.08], tint(concrete, 0.84));
  box(out, 'concrete', [-60.2, 41.75, -32.1], [58.9, 43, -23.3], pale);
  box(out, 'concrete', [-60.2, 41.75, -23.3], [-54.9, 43, -4.1], pale);
  box(out, 'concrete', [52.8, 41.75, -23.3], [58.9, 43, -4.1], pale);
  box(out, 'concrete', [-54.9, 42.38, -7], [52.8, 43, -4.1], pale);
  if (tier !== 'master') return;

  const runs = [
    [4.8, 10.65, -2.2, 15.1],
    [14.4, 18.05, 3.2, 6.2],
    [21.75, 25.45, -3, 2.7],
  ];
  for (const [y0, y1, z0, z1] of runs) {
    const count = 18;
    for (let i = 0; i < count; i++) {
      const z = z0 + ((z1 - z0) * i) / count;
      const y = y1 - ((y1 - y0) * (i + 1)) / count;
      box(out, 'concrete', [-12.35, y, z], [-8.75, y + 0.19, z + (z1 - z0) / count], pale);
    }
  }
}

export const buildMaster = (out) => campus(out, 'master');
export const buildDistrict = (out) => campus(out, 'district');
export const buildSkyline = (out) => campus(out, 'skyline');
