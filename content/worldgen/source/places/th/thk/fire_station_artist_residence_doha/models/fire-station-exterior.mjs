/** Original 1982 station, adapted with the documented bronze screen, gallery doors and drill tower. */
import {
  abox,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  galleryEntries,
  grounded,
  joinZ,
  roofPanels,
  splitX,
  streetIndex,
  studio,
  studioTop,
  tower,
  towerTop,
  wing,
  wingTop,
} from './retained-plan.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
  shutter: { slot: 'trim', graph: 'metal_painted', roughness: 0.67, metallic: 0.15 },
  mesh: { slot: 'trim', graph: 'metal_standing_seam', roughness: 0.59, metallic: 0.26 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88 },
  bronze: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.57, metallic: 0.39 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.34, metallic: 0.25 },
};
const pale = rgb('ded9c9'),
  stone = rgb('c6c0ac'),
  light = rgb('e3dfd1'),
  roof = rgb('b4b3a5');
const dock = rgb('c2bba9'),
  frame = rgb('67665d'),
  lintel = rgb('d6d1c1'),
  charcoal = rgb('5b5b57');
const glass = ['343c3e', '49514d', '475355', '525858'].map(rgb);
const bronze = ['a16d40', 'a77345', '9f6c42', 'ad7949', 'aa7349'].map(rgb);
const reveals = [
  '82593c',
  '865d40',
  '986f4a',
  'ba875b',
  'b78055',
  '986848',
  '76543f',
  '79563d',
].map(rgb);
const yellows = ['cfa447', 'c4973a', 'ce9b34', 'c79c42'].map(rgb);
const baseTop = 4.75;
const studioEdges = studio.map((a, i) => wallFace(a, studio[(i + 1) % studio.length]));
const eastIndex = studioEdges.findIndex((F) => F.normal[0] > 0.96 && F.length > 18);

const at = ([x, z], y) => [x, y, z];
const raised = ([x, y, z], d) => [x, y + d, z];
function plane(out, F, material, u0, u1, lo, hi, depth, color) {
  if (u1 - u0 <= 0.008 || hi - lo <= 0.006) return;
  quad4(
    out,
    material,
    F.P(u0, lo, depth),
    F.P(u1, lo, depth),
    F.P(u1, hi, depth),
    F.P(u0, hi, depth),
    color,
  );
}

function lowerWalls(out, tier) {
  for (const [i, edge] of grounded.entries()) {
    const points = tier === 0 ? edge.filter((_, j) => j % 2 === 0 || j === edge.length - 1) : edge;
    for (let j = 0; j < points.length - 1; j++) {
      const a = points[j],
        b = points[j + 1];
      const [x, , z] = a,
        [X, , Z] = b;
      quad4(
        out,
        'foundation',
        raised(a, -0.54),
        raised(b, -0.54),
        raised(b, 0.05),
        raised(a, 0.05),
        stone,
      );
      quad4(
        out,
        'plaster',
        raised(a, 0.05),
        raised(b, 0.05),
        [X, baseTop, Z],
        [x, baseTop, z],
        i % 3 === 0 ? light : pale,
      );
    }
  }
}
function galleryDoors(out, tier) {
  for (const { i, doors } of galleryEntries) {
    const F = studioEdges[i];
    for (const [j, entry] of doors.entries()) {
      const { u0, u1, ground, steps } = entry;
      const doorTop = 4.36;
      const glazed = i === streetIndex ? j === 0 || j === 1 : j === doors.length - 1;
      const tint = glazed ? glass[2] : yellows[j % yellows.length];
      plane(out, F, 'shutter', u0 - 0.1, u1 + 0.1, ground - 0.16, doorTop + 0.12, 0.022, frame);
      plane(out, F, glazed ? 'window' : 'shutter', u0, u1, ground - 0.014, doorTop, 0.034, tint);
      if (glazed) {
        const m = (u0 + u1) * 0.5;
        plane(out, F, 'shutter', m - 0.05, m + 0.05, ground, doorTop, 0.048, frame);
        plane(out, F, 'shutter', u0, u1, doorTop - 0.8, doorTop - 0.72, 0.047, frame);
      }
      if (tier >= 2 && !glazed) {
        for (let y = ground + 0.12; y < doorTop - 0.14; y += tier === 3 ? 0.24 : 0.32)
          plane(
            out,
            F,
            'shutter',
            u0 + 0.035,
            u1 - 0.035,
            y,
            y + 0.025,
            0.05,
            yellows[(j + 2) % yellows.length],
          );
      }
      const a = Math.min(ground - 0.04, steps[0] - 0.035),
        b = Math.min(ground - 0.04, steps[2] - 0.035);
      quad4(
        out,
        'foundation',
        F.P(u0, a, 0.043),
        F.P(u1, b, 0.043),
        F.P(u1, ground, 0.043),
        F.P(u0, ground, 0.043),
        dock,
      );
    }
  }
}

function screenCell(out, F, cell, sides, color) {
  const { left, right, bottom, top } = cell;
  const u = (left + right) * 0.5,
    y = (bottom + top) * 0.5;
  const a = (right - left) * 0.5,
    b = (top - bottom) * 0.5;
  const outer = [],
    mouth = [],
    inside = [];
  for (let j = 0; j < sides; j++) {
    const angle = (j / sides + 0.125) * 2 * Math.PI;
    const dx = Math.cos(angle),
      dy = Math.sin(angle);
    const k = 1 / Math.max(Math.abs(dx), Math.abs(dy));
    outer.push(F.P(u + a * k * dx, y + b * k * dy, 0.012));
    // A pointed hexagon with extra vertices halfway up the vertical edges.
    const [du, dv] =
      sides === 8
        ? [
            [0.866, 0.5],
            [0, 1],
            [-0.866, 0.5],
            [-0.866, 0],
            [-0.866, -0.5],
            [0, -1],
            [0.866, -0.5],
            [0.866, 0],
          ][j]
        : [dx, dy];
    mouth.push(F.P(u + a * 0.8 * du, y + b * 0.8 * dv, 0.013));
    inside.push(F.P(u + a * 0.64 * du, y + b * 0.64 * dv, -0.5));
  }
  for (let j = 0; j < sides; j++) {
    const k = (j + 1) % sides;
    quad4(out, 'bronze', outer[j], outer[k], mouth[k], mouth[j], color);
    quad4(
      out,
      'bronze',
      mouth[j],
      mouth[k],
      inside[k],
      inside[j],
      reveals[Math.floor((j * reveals.length) / sides)],
    );
  }
  if (sides === 4) {
    quad4(out, 'window', inside[0], inside[1], inside[2], inside[3], glass[0]);
    return;
  }
  const center = F.P(u, y, -0.5);
  for (let j = 0; j < sides; j++)
    tri(out, 'window', center, inside[j], inside[(j + 1) % sides], glass[0]);
}

function screen(out, F, index, tier) {
  const verticalStart = 5.12,
    verticalEnd = 15.43;
  const horizontalStart = 0.24,
    horizontalEnd = F.length - 0.24;
  const horizontalCount = index === streetIndex ? (tier === 0 ? 6 : 13) : tier === 0 ? 3 : 8;
  const rows = tier === 0 ? 3 : 4,
    sides = [4, 4, 8, 8][tier];
  const step = (horizontalEnd - horizontalStart) / horizontalCount,
    rise = (verticalEnd - verticalStart) / rows;
  plane(out, F, 'bronze', 0, F.length, baseTop, verticalStart, 0.014, bronze[2]);
  plane(out, F, 'bronze', 0, F.length, verticalEnd, studioTop, 0.014, bronze[3]);
  plane(out, F, 'bronze', 0, horizontalStart, verticalStart, verticalEnd, 0.014, bronze[0]);
  plane(out, F, 'bronze', horizontalEnd, F.length, verticalStart, verticalEnd, 0.014, bronze[0]);
  for (let j = 0; j < horizontalCount; j++) {
    for (let row = 0; row < rows; row++) {
      const left = horizontalStart + j * step,
        right = left + step;
      const bottom = verticalStart + row * rise,
        top = bottom + rise;
      const finish = bronze[(j + 2 * row) % bronze.length];
      screenCell(out, F, { left, right, bottom, top }, sides, finish);
    }
  }
}

function studioWalls(out, tier) {
  for (const [i, F] of studioEdges.entries()) {
    const a = studio[i],
      b = studio[(i + 1) % studio.length];
    if (i === streetIndex || i === eastIndex) {
      screen(out, F, i, tier);
      continue;
    }
    const joinsWing =
      (Math.abs(a[0] - splitX) < 0.01 && Math.abs(b[0] - splitX) < 0.01) ||
      (Math.abs(a[1] - joinZ) < 0.01 && Math.abs(b[1] - joinZ) < 0.01);
    const lower = joinsWing ? wingTop : baseTop;
    plane(out, F, 'plaster', 0, F.length, lower, studioTop, 0, pale);
    if (F.length < 2.3) continue;
    const N = Math.max(1, Math.ceil(F.length / (tier === 0 ? 6.8 : 2.85)));
    for (const y of tier === 0 ? [8.0, 12.05] : [6.8, 9.7, 12.75]) {
      for (let j = 0; j < N; j++) {
        const u = (F.length * (j + 0.5)) / N,
          w = Math.min(2.1, (F.length / N) * 0.64);
        plane(
          out,
          F,
          'window',
          u - w * 0.5,
          u + w * 0.5,
          y,
          y + 1.66,
          0.021,
          glass[(i + j) % glass.length],
        );
        if (tier >= 2) {
          plane(out, F, 'shutter', u - 0.036, u + 0.036, y, y + 1.66, 0.034, frame);
          plane(out, F, 'plaster', u - w * 0.52, u + w * 0.52, y - 0.12, y - 0.043, 0.039, lintel);
        }
      }
    }
  }
}

function lowerWing(out, tier) {
  for (const [i, a] of wing.entries()) {
    const b = wing[(i + 1) % wing.length],
      F = wallFace(a, b);
    const isJoint =
      (Math.abs(a[0] - splitX) < 0.012 && Math.abs(b[0] - splitX) < 0.012) ||
      (Math.abs(a[1] - joinZ) < 0.012 && Math.abs(b[1] - joinZ) < 0.012);
    if (isJoint) continue;
    plane(out, F, 'plaster', 0, F.length, baseTop, wingTop, 0, pale);
    if (tier === 0 || F.length < 4) continue;
    plane(out, F, 'mesh', 0, F.length, wingTop - 0.32, wingTop - 0.12, 0.024, frame);
    const N = Math.ceil(F.length / (tier === 1 ? 5.2 : 3.72));
    for (let j = 0; j < N; j++) {
      const u = (F.length * (j + 0.5)) / N,
        w = Math.min(1.32, (F.length / N) * 0.51);
      plane(
        out,
        F,
        'window',
        u - w * 0.5,
        u + w * 0.5,
        1.84,
        3.51,
        0.025,
        glass[(i + 2 * j) % glass.length],
      );
      if (tier >= 2) plane(out, F, 'shutter', u - 0.04, u + 0.04, 1.84, 3.51, 0.036, frame);
    }
  }
}

function drillTower(out, tier) {
  for (const [i, a] of tower.entries()) {
    const b = tower[(i + 1) % tower.length],
      F = wallFace(a, b);
    const L = F.length;
    plane(out, F, 'mesh', 0, L, wingTop, towerTop - 0.9, 0, i === 0 || i === 2 ? charcoal : frame);
    plane(out, F, 'plaster', 0, L, towerTop - 0.91, towerTop, 0, pale);
    const levels = Array.from({ length: 5 }, (_, i) => 8.35 + 3.22 * i);
    for (const y of levels) {
      const u = L * 0.5,
        opening = L * 0.2;
      plane(out, F, 'window', u - opening * 0.5, u + opening * 0.5, y, y + 1.77, 0.015, glass[0]);
      plane(
        out,
        F,
        'plaster',
        u - opening * 0.61,
        u + opening * 0.61,
        y - 0.13,
        y - 0.015,
        0.034,
        stone,
      );
      if (tier >= 2) {
        plane(out, F, 'shutter', u - opening * 0.49, u - opening * 0.44, y, y + 1.77, 0.028, frame);
        plane(out, F, 'shutter', u + opening * 0.44, u + opening * 0.49, y, y + 1.77, 0.027, frame);
      }
    }
    if (tier >= 2) {
      const spacing = tier === 3 ? 0.45 : 0.76;
      for (let u = spacing; u < L - spacing * 0.4; u += spacing) {
        for (let y = wingTop + 0.25; y < towerTop - 1.15; y += 3.22) {
          const level = Math.round((y - wingTop - 0.25) / 3.22);
          const opening = level < 5 && Math.abs(u - L * 0.5) < 1.05;
          if (!opening)
            plane(
              out,
              F,
              'mesh',
              u - 0.022,
              u + 0.022,
              y,
              Math.min(y + 3.21, towerTop - 0.91),
              0.014,
              stone,
            );
        }
      }
    }
  }
}
function roofs(out, tier) {
  const current = roofPanels[tier];
  for (const [name, top, tint] of [
    ['studio', studioTop, roof],
    ['wing', wingTop, light],
    ['tower', towerTop, stone],
  ]) {
    for (const face of current[name]) tri(out, 'roof', ...face.map((p) => at(p, top)), tint);
  }
  if (tier >= 1) {
    for (const x of [3.7, 12.3, 20.9]) {
      abox(out, 'mesh', [x - 0.46, studioTop, -9.22], [x + 0.46, studioTop + 0.32, -7.7], dock, {
        bottom: false,
      });
    }
  }
}

function build(out, tier) {
  lowerWalls(out, tier);
  galleryDoors(out, tier);
  studioWalls(out, tier);
  lowerWing(out, tier);
  drillTower(out, tier);
  roofs(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildMaster = outward((out) => build(out, 3), { grade: -2 });
