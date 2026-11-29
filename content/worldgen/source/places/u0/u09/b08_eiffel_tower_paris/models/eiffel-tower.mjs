import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.76, metallic: 0.45 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  panels: { slot: 'wall', graph: 'metal_painted', roughness: 0.7, metallic: 0.3 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.29, metallic: 0.15 },
};

const iron = rgb('76614e');
const brace = rgb('6d5846');
const crest = rgb('96816a');
const floor = rgb('5a4d3f');
const stone = rgb('b6a992');
const glass = rgb('4d5553');
const steel = rgb('9d9c96');
const red = rgb('a4573d');
const [ex, ez] = site.east;
const d = Math.SQRT1_2;
const A = [(ex - ez) * d, (ex + ez) * d];
const B = [-A[1], A[0]];
const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
const local = (x, y, z) => [A[0] * x + B[0] * z, y, A[1] * x + B[1] * z];
const mix = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const boxRing = (half) =>
  corners.map(([x, z]) => {
    const p = local(x * half, 0, z * half);
    return [p[0], p[2]];
  });
const y1 = 57.63;
const y2 = 115.73;
const y3 = 276.13;

const profile = [
  [3.4, 1, 10.2],
  [15, 0.896, 9.2],
  [28, 0.793, 8.4],
  [44, 0.685, 7.5],
  [y1, 0.608, 7.0],
  [76, 0.496, 6.0],
  [96, 0.397, 5.3],
  [y2, 0.314, 4.5],
];

function legRing(center, y) {
  const i = profile.findIndex((row) => row[0] >= y);
  const [yB, rB, wB] = profile[Math.max(i, 0)];
  const [yA, rA, wA] = profile[Math.max(i - 1, 0)];
  const t = yA === yB ? 0 : (y - yA) / (yB - yA);
  const r = mix(rA, rB, t);
  const w = mix(wA, wB, t);
  return corners.map(([x, z]) => {
    const p = local(x * w, y, z * w);
    return [p[0] + r * center[0], y, p[2] + r * center[1]];
  });
}

function lattice(out, rings, level, lower) {
  const drawingCorners = level ? [0, 1, 2, 3] : lower ? [0, 2] : [0, 1, 2, 3];
  for (const corner of drawingCorners)
    beamPath(
      out,
      'iron',
      rings.map((r) => r[corner]),
      lower ? 1.25 : 1.12,
      lower ? 1.6 : 1.2,
      iron,
    );
  if (!level) return;
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1],
      b = rings[i];
    const thickness = lower ? 0.46 : 0.34;
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      if (level >= 2) beam(out, 'iron', a[j], a[k], thickness, 0.62, brace);
      const swap = (i + j) % 2 === 0;
      beam(out, 'iron', a[swap ? j : k], b[swap ? k : j], thickness, 0.54, brace);
      if (level >= 2)
        beam(out, 'iron', a[swap ? k : j], b[swap ? j : k], thickness * 0.89, 0.46, iron);
      if (level >= 3) {
        const left = between(a[j], b[j], 0.5);
        const right = between(a[k], b[k], 0.5);
        beam(out, 'iron', left, right, 0.21, 0.34, crest);
        beam(out, 'iron', between(a[j], a[k], 0.5), between(b[j], b[k], 0.5), 0.19, 0.29, brace);
      }
    }
  }
}

function abutments(out, level) {
  for (let i = 0; i < site.footings.length; i++) {
    const [x, z] = site.centers[i];
    if (level === 0) {
      const ring = boxRing(10).map(([u, v]) => [u + x, v + z]);
      extrude(out, 'stone', ring, -3.4, 3.4, stone);
    } else {
      const ring = site.footings[i];
      extrude(out, 'stone', ring, -3.4, 2.86, stone);
      if (level >= 2) {
        const cap = ring.map(([u, v]) => [mix(x, u, 1.012), mix(z, v, 1.012)]);
        extrude(out, 'stone', cap, 2.86, 3.4, stone);
      }
    }
    const bays = [4, 4, 9, 18][level];
    const rings = Array.from({ length: bays + 1 }, (_, j) =>
      legRing([x, z], mix(3.4, y2, j / bays)),
    );
    lattice(out, rings, level, true);
  }
  if (level >= 1) for (const ring of site.booths) extrude(out, 'panels', ring, -1.9, 3.1, floor);
}

function arches(out, level) {
  const segments = [4, 8, 14, 24][level];
  for (let i = 0; i < 4; i++) {
    const a = site.centers[i],
      b = site.centers[(i + 1) % 4];
    const patches = Array.from({ length: segments + 1 }, (_, j) => {
      const t = j / segments;
      const y = 20 + 33 * Math.sin(Math.PI * t);
      const span = mix(0.86, 0.747, Math.sin(Math.PI * t));
      const [x, z] = between(a, b, t);
      return [x * span, y, z * span];
    });
    beamPath(out, 'iron', patches, 1.38, 1.35, iron);
    if (level <= 1) continue;
    const band = patches.map(([x, y, z]) => [x * 0.997, y + 2.95, z * 0.997]);
    beamPath(out, 'iron', band, 0.72, 0.83, crest);
    for (let j = 0; j < segments; j++) {
      beam(out, 'iron', patches[j], band[j + 1], 0.42, 0.47, brace);
      if (level >= 2) beam(out, 'iron', band[j], patches[j + 1], 0.35, 0.41, iron);
      if (level >= 3) {
        beam(out, 'iron', patches[j], band[j], 0.25, 0.38, crest);
        const p = patches[j].map((x, k) => (k === 1 ? x - 1.05 : x * 1.003));
        beam(
          out,
          'iron',
          p,
          patches[j + 1].map((x, k) => (k === 1 ? x - 1.05 : x * 1.003)),
          0.31,
          0.39,
          brace,
        );
      }
    }
  }
}

function platform(out, y, half, level, height) {
  const outline = boxRing(half);
  extrude(out, 'panels', outline, y - 2.3, y + 1.1, floor, { bottom: true });
  const crown = boxRing(half + 0.45);
  extrude(out, 'iron', crown, y + height, y + height + 0.54, crest, { bottom: true });
  const count = level === 0 ? 2 : Math.max(4, Math.ceil(half / (level >= 2 ? 3 : 5)));
  for (let i = 0; i < 4; i++) {
    const [x, z] = outline[i],
      [u, v] = outline[(i + 1) % 4];
    const p = (j, y, scale = 1) => [mix(x, u, j / count) * scale, y, mix(z, v, j / count) * scale];
    for (let j = 0; j < count; j++) {
      const a = p(j, y + 0.4),
        b = p(j + 1, y + 0.4),
        c = p(j + 1, y + height),
        d = p(j, y + height);
      if (half <= 8 || y > 100) quad4(out, 'glass', ...[a, b, c, d].reverse(), glass);
      if (level >= 1) {
        beam(out, 'iron', a, d, 0.2, 0.24, crest);
        if (level >= 2 && half > 8) {
          beam(out, 'iron', p(j, y - 2.2, 1.006), p(j + 1, y + 0.7, 1.006), 0.25, 0.32, crest);
          beam(out, 'iron', p(j + 1, y - 2.2, 1.006), p(j, y + 0.7, 1.006), 0.25, 0.32, brace);
        }
      }
    }
  }
}

function summit(out, level) {
  const rings = [
    [y2, 17.4],
    [140, 13.0],
    [167, 10.1],
    [193, 8.3],
    [218, 6.9],
    [250, 5.8],
    [y3, 5.1],
  ];
  const steps = [4, 5, 12, 24][level];
  const trunk = Array.from({ length: steps + 1 }, (_, i) => {
    const y = mix(y2, y3, i / steps);
    const at = rings.findIndex((p) => p[0] >= y - 1e-7);
    const [B, wB] = rings[at],
      [A, wA] = rings[Math.max(0, at - 1)];
    const half = at === 0 ? wB : mix(wA, wB, (y - A) / (B - A));
    return corners.map(([x, z]) => local(x * half, y, z * half));
  });
  lattice(out, trunk, level, false);
  if (level === 0) {
    // Keep the upper tower readable against the sky with a sparse lattice.
    for (let side = 0; side < 4; side++) {
      const next = (side + 1) % 4;
      beam(out, 'iron', trunk[0][side], trunk[2][next], 0.5, 0.58, brace);
      beam(out, 'iron', trunk[2][next], trunk[4][side], 0.46, 0.54, brace);
    }
  }
  platform(out, y3, 8.35, level, 5);
  extrude(out, 'panels', boxRing(4.6), y3 + 4.8, 292.5, iron, { bottom: true });
  if (level >= 1) platform(out, 290.4, 4.5, level, 2);
  extrude(out, 'iron', boxRing(2.6), 292.5, 305.4, iron);
  extrude(out, 'panels', boxRing(1.65), 305.4, 315, steel);
  extrude(out, 'panels', boxRing(1.15), 315, 321.8, red);
  extrude(out, 'panels', boxRing(0.72), 321.8, site.roofHeight, steel);
  if (level >= 2) {
    for (const [x, z] of corners) {
      beam(
        out,
        'iron',
        local(3.1 * x, 292, 3.1 * z),
        local(1.85 * x, 309, 1.85 * z),
        0.19,
        0.24,
        crest,
      );
      beam(
        out,
        'iron',
        local(3.7 * x, 288.1, 3.7 * z),
        local(3.7 * x, 294.3, 3.7 * z),
        0.24,
        0.3,
        steel,
      );
    }
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  abutments(out, level);
  arches(out, level);
  platform(out, y1, 34.3, level, 5.2);
  platform(out, y2, 19.6, level, 4.2);
  if (level >= 1) {
    for (const ring of site.pavilions) {
      extrude(out, 'glass', ring, y1 + 1.12, y1 + 6.42, glass);
      extrude(out, 'panels', ring, y1 + 6.42, y1 + 6.8, iron);
    }
  }
  summit(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
