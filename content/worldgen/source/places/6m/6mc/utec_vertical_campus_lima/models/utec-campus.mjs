/** UTEC's 2015 Vertical Campus: exposed inclined ribs, open galleries and planted terraces. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { armendarizProfile, facadeBands } from './campus-profile.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.9, metallic: 0 },
  tube: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.14 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.15 },
  garden: { localRef: 'palette:#ffffff', slot: 'roof', roughness: 0.94, metallic: 0 },
};

const concrete = [0.77, 0.759, 0.725];
const pale = [0.844, 0.825, 0.783];
const pavement = [0.705, 0.68, 0.627];
const window = [0.182, 0.249, 0.257];
const rail = [0.406, 0.441, 0.414];
const plant = [0.263, 0.359, 0.204];
const darkPlant = [0.214, 0.307, 0.181];
const terraceY = [0.45, 4.68, 10.65, 14.35, 18.05, 21.75, 25.45, 29.15, 32.85, 36.55, 40.25];
const tint = (color, m) => color.map((v) => v * m);
const interpolate = (a, b, f) => a + (b - a) * f;
const ribs = [-57.2, -38.4, -19.5, -0.1, 19.3, 38.7, 58];

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function northEdge(x, level) {
  const index = Math.max(
    1,
    armendarizProfile.findIndex(([station]) => station >= x),
  );
  const [x0, b0, t0] = armendarizProfile[index - 1];
  const [x1, b1, t1] = armendarizProfile[index];
  const f = (x - x0) / (x1 - x0);
  return interpolate(interpolate(b0, b1, f), interpolate(t0, t1, f), Math.max(0, level) / 43);
}

function slab(out, slot, outline, bottom, top, color) {
  for (let i = 0; i < outline.length; i++) {
    const [x, z] = outline[i];
    const [u, v] = outline[(i + 1) % outline.length];
    panel(
      out,
      slot,
      [
        [x, bottom, z],
        [x, top, z],
        [u, top, v],
        [u, bottom, v],
      ],
      color,
    );
  }
  const indices = earcut(outline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices
      .slice(i, i + 3)
      .map((index) => [outline[index][0], top, outline[index][1]]);
    const visible = normalFor(a, b, c)[1] > 0 ? [a, b, c] : [a, c, b];
    tri(out, slot, ...visible, color);
    if (slot === 'concrete') {
      const underside = visible.toReversed().map(([x, , z]) => [x, bottom, z]);
      tri(out, slot, ...underside, color);
    }
  }
}

function terraceOutline(left, right, south, height, sky) {
  const between = armendarizProfile
    .filter(([x], i) => x > left && x < right && (!sky || i % 2 === 1))
    .map(([x]) => x);
  return [left, ...between, right]
    .map((x) => [x, northEdge(x, height)])
    .concat([
      [right, south - 5.5],
      [right - 10, south - 2.1],
      [left + 15, south],
      [left, south - 3.4],
    ]);
}

function retainingBase(out, tier) {
  const section =
    tier === 'skyline'
      ? armendarizProfile.filter((_, i) => i % 2 === 0 || i === armendarizProfile.length - 1)
      : armendarizProfile;
  for (let i = 1; i < section.length; i++) {
    const [x, z] = section[i - 1],
      [u, v] = section[i];
    panel(
      out,
      'foundation',
      [
        [x, -6, z - 0.65],
        [x, 4.45, z + 2.16],
        [u, 4.45, v + 2.16],
        [u, -6, v - 0.65],
      ],
      pale,
    );
    panel(
      out,
      'concrete',
      [
        [x, 4.45, z + 2.16],
        [x, 4.45, z + 3.65],
        [u, 4.45, v + 3.65],
        [u, 4.45, v + 2.16],
      ],
      pavement,
    );
  }
  slab(out, 'foundation', terraceOutline(-59, 60, 25, 0, tier === 'skyline'), -0.5, 0.18, pavement);
}

function bridgeFronts(out, tier) {
  const skyline = tier === 'skyline';
  for (const [i, rows] of facadeBands.entries()) {
    const [x0, x1] = [ribs[i] + 1.2, ribs[i + 1] - 0.86];
    for (const [j, [y, height]] of rows.entries()) {
      if (skyline && j % 2 === 0) continue;
      const bottom = y - height / 2,
        top = y + height / 2;
      const at = (x, y) => [x, y, northEdge(x, y) + 1.16 + ((j + i) % 3) * 0.45];
      const a = at(x0, bottom),
        b = at(x1, bottom),
        c = at(x1, top),
        d = at(x0, top);
      panel(out, 'concrete', [a, d, c, b], tint(pale, 0.91 + (i % 3) * 0.036));
      if (!skyline) {
        const rear = (p) => [p[0], p[1], p[2] + 0.97];
        panel(out, 'concrete', [d, c, rear(c), rear(d)], pavement);
      }
    }
  }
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
  if (count > 0) {
    box(out, 'concrete', [x0, y0, z1 - 0.29], [x1, y0 + 0.75, z1 + 0.32], pale);
    box(out, 'concrete', [x0, y1 - 0.47, z1 - 0.33], [x1, y1, z1 + 0.28], pale);
    box(out, 'concrete', [x0, y0, z1 - 0.35], [x0 + 0.45, y1, z1 + 0.25], concrete);
  }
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
  retainingBase(out, tier);
  bridgeFronts(out, tier);
  for (let i = 0; i < ribs.length; i++) {
    const x = ribs[i];
    const color = tint(pale, 0.937 + (i % 4) * 0.027);
    const width = i === 0 || i === ribs.length - 1 ? 3.2 : 2.28;
    rectangularRib(
      out,
      3.6,
      42.95,
      x,
      northEdge(x, 3.6) + 3.7,
      northEdge(x, 42.95) + 2.2,
      width,
      6.4,
      4.4,
      color,
    );
    if (!sky || i % 2 === 0)
      rectangularRib(out, 0.17, 40.45, x, 14.2, -13.5, 1.68, 3.6, 2.6, tint(concrete, 1.07));
    if (!sky && i % 2 === 0)
      rectangularRib(out, 11.3, 26.4, x, northEdge(x, 11.3) + 7.4, 0.7, 1.13, 2.5, 2.1, concrete);
  }

  for (let level = 0; level < terraceY.length - 1; level++) {
    const y = terraceY[level],
      next = terraceY[level + 1];
    const drift = y / 43;
    const south = [25.2, 25.2, 23.1, 20.3, 17.6, 12.5, 8.2, 3.4, -0.4, -4.5][level];
    const west = -58.8 + 4.6 * drift;
    const east = 59.1 - 7.2 * drift;
    const plate = level < 2 ? 0.82 : 0.51;
    const step = 0.06 + 0.86 * (level % 3);
    if (level > 0)
      slab(
        out,
        'concrete',
        terraceOutline(west, east, south - step, y, sky),
        y,
        y + plate,
        tint(pale, 0.94 + (level % 4) * 0.022),
      );
    if (sky && level % 2 !== 0) continue;
    const retreat = [5.5, 8.2, 5.1, 10.6, 6.6, 10.3, 4.9, 7.2, 4.2, 6.9][level];
    const split = 39.8 + ((level * 3) % 7) * 1.26;
    if (![0, 3, 5].includes(level)) {
      const left = west + 4.8;
      volume(
        out,
        left,
        west + split,
        northEdge(left, y) + 4.8,
        south - retreat,
        y + plate,
        next,
        tier,
        level,
      );
    }
    if (![0, 4, 7].includes(level)) {
      const left = east - 53.5 + ((level * 2) % 5) * 2.6;
      volume(
        out,
        left,
        east - 3.1,
        northEdge(left, y) + (level === 4 ? 9.4 : 5.8),
        south - 7.5,
        y + plate,
        next,
        tier,
        level + 1,
      );
    }
    const plantZ = south - 3.1;
    if ([0, 2, 4, 7, 9].includes(level)) {
      if (level === 0) plantedEdge(out, -38.7, -24.8, plantZ, 0.19, tier, level);
      else plantedEdge(out, west + 3, west + 17.3, plantZ, y + plate, tier, level);
      plantedEdge(
        out,
        east - 28.3,
        east - 4.4,
        plantZ - 0.2 - (level % 3) * 0.37,
        level === 0 ? 0.19 : y + plate,
        tier,
        level + 1,
      );
    }
    if (!sky && level > 0) {
      const posts = ribs.filter((x) => x > west && x < east);
      for (let i = 1; i < posts.length; i++) {
        const a = posts[i - 1],
          b = posts[i];
        beam(
          out,
          'tube',
          [a, y + plate + 1.07, northEdge(a, y) + 0.63],
          [b, y + plate + 1.07, northEdge(b, y) + 0.63],
          0.07,
          0.12,
          rail,
        );
      }
    }
  }

  slab(
    out,
    'roof',
    terraceOutline(-57.5, 58, -6.08, 40.5, sky),
    40.21,
    42.23,
    tint(concrete, 0.84),
  );
  const canopy = armendarizProfile.map(([x]) => [x, northEdge(x, 43) - 0.75]);
  slab(
    out,
    'concrete',
    canopy.concat(canopy.toReversed().map(([x, z]) => [x, z + 4.6])),
    41.75,
    43,
    pale,
  );
  box(out, 'concrete', [-60.2, 41.75, -13.3], [-54.9, 43, -4.1], pale);
  box(out, 'concrete', [52.8, 41.75, -31.3], [59.9, 43, -4.1], pale);
  box(out, 'concrete', [-54.9, 42.38, -7], [52.8, 43, -4.1], pale);

  for (const [left, right, back, front] of [
    [-57, -44, 20.5, 26.5],
    [4.5, 18.5, 22.1, 29.2],
  ]) {
    box(out, 'foundation', [left, -0.76, back], [right, 0.21, front], pavement);
    box(out, 'glass', [left + 0.85, 0.22, back + 0.06], [right - 0.86, 3.77, back + 0.27], window);
    box(out, 'concrete', [left, 3.63, back - 0.42], [right, 4.07, front - 1.4], pale);
    if (!sky) {
      for (const f of [0.1, 0.33, 0.55, 0.77, 0.9]) {
        const x = interpolate(left, right, f);
        box(out, 'tube', [x - 0.052, 0.25, back + 0.26], [x + 0.052, 3.63, back + 0.38], rail);
      }
    }
  }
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

export const buildMaster = outward((out) => campus(out, 'master'), { grade: -4 });
export const buildDistrict = outward((out) => campus(out, 'district'), {
  grade: -4,
  maxTriangles: 4000,
});
export const buildSkyline = outward((out) => campus(out, 'skyline'), {
  grade: -4,
  maxTriangles: 1000,
});
