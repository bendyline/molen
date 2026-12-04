import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  band: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.95 },
  plinth: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.96 },
  void: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const red = rgb('a34e41'),
  vermilion = rgb('b25e4e'),
  trim = rgb('cea18a');
const masonry = rgb('ac7d6a'),
  roof = rgb('755f55'),
  dark = rgb('513c34');
const xa = 54.5,
  zr = -9.3,
  zf = 7.21;
const bandY = 5.49,
  second = 10.39;

function faceFrame(out, dir) {
  if (dir === 'south') return out;
  const p = ([x, y, z]) => [z, y, -x];
  return {
    addQuad(slot, ref, points, normal, uv, color) {
      out.addQuad(slot, ref, points.map(p), p(normal), uv, color);
    },
    addTriangle(slot, ref, points, normal, uv, color) {
      out.addTriangle(slot, ref, points.map(p), p(normal), uv, color);
    },
  };
}

function arch(out, cx, y, z, span, r, shoulder, peak, top, steps, tier) {
  const near = z - 0.32,
    far = z + 0.32;
  box(out, 'brick', [cx - span, y, near], [cx - r, top, far], red);
  box(out, 'brick', [cx + r, y, near], [cx + span, top, far], red);
  const at = (i, grow) => {
    const a = Math.PI * (1 - i / steps);
    return [cx + (r + grow) * Math.cos(a), y + shoulder + (peak - shoulder + grow) * Math.sin(a)];
  };
  for (let i = 0; i < steps; i++) {
    const a = at(i, 0),
      b = at(i + 1, 0);
    quad4(out, 'brick', [...a, far], [...b, far], [b[0], top, far], [a[0], top, far], red);
    quad4(
      out,
      'brick',
      [...b, near],
      [...a, near],
      [a[0], top, near],
      [b[0], top, near],
      vermilion,
    );
    quad4(out, 'band', [...a, near], [...b, near], [...b, far], [...a, far], masonry);
    if (tier === 2) {
      const c = at(i + 1, 0.24),
        d = at(i, 0.24);
      quad4(
        out,
        'band',
        [...a, far + 0.012],
        [...b, far + 0.012],
        [...c, far + 0.012],
        [...d, far + 0.012],
        trim,
      );
    }
  }
}

function panel(out, x, y, z, r, h, tier) {
  const shoulder = y + h * 0.58;
  quad4(
    out,
    'void',
    [x - r, y, z],
    [x + r, y, z],
    [x + r, shoulder, z],
    [x - r, shoulder, z],
    dark,
  );
  const n = tier === 2 ? 8 : 5;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    tri(
      out,
      'void',
      [x, shoulder, z],
      [x + r * Math.cos(a), shoulder + h * 0.42 * Math.sin(a), z],
      [x + r * Math.cos(b), shoulder + h * 0.42 * Math.sin(b), z],
      dark,
    );
  }
}

function bullseye(out, x, y, z, r, steps) {
  for (let i = 0; i < steps; i++) {
    const a = (2 * Math.PI * i) / steps,
      b = (2 * Math.PI * (i + 1)) / steps;
    const p = (angle, width) => [x + width * Math.cos(angle), y + width * Math.sin(angle), z];
    tri(out, 'void', [x, y, z], p(a, r), p(b, r), dark);
    quad4(out, 'band', p(a, r), p(a, r + 0.19), p(b, r + 0.19), p(b, r), trim);
  }
}

function cap(out, x, z, y, r, h, steps) {
  profile(
    out,
    [
      [y, r * 0.92, r * 0.92],
      [y + h * 0.11, r, r, 'band', trim],
      [y + h * 0.22, r * 0.82, r * 0.82, 'roof', roof],
      [y + h * 0.39, r * 0.9, r * 0.9, 'roof', roof],
      [y + h * 0.61, r * 0.73, r * 0.73, 'roof', roof],
      [y + h * 0.83, r * 0.32, r * 0.32, 'roof', roof],
      [y + h, r * 0.07, r * 0.07, 'band', trim],
    ],
    steps,
    [x, z],
  );
}

function southTower(out, x, z, tier) {
  box(out, 'brick', [x - 2.87, 0, z - 2.89], [x + 2.87, 16.86, z + 2.89], vermilion);
  box(out, 'band', [x - 3.11, 15.57, z - 3.11], [x + 3.11, 15.99, z + 3.11], masonry);
  box(out, 'band', [x - 2.67, 16.71, z - 2.61], [x + 2.67, 17.18, z + 2.61], trim);
  const n = tier === 2 ? 16 : tier === 1 ? 11 : 8;
  cap(out, x, z, 17.17, 1.98, 4.44, n);
  if (tier)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) cap(out, x + 2.22 * i, z + 2.19 * j, 16.87, 0.47, 1.5, 6);
  if (tier) panel(out, x, 11.36, z + 2.91, 0.81, 2.66, tier);
}

function main(out, tier) {
  box(out, 'plinth', [-55.4, 0, -10], [55.1, 0.65, 13.36], masonry);
  box(out, 'brick', [-xa, 0.65, zr], [xa, 10.45, zf], red);
  box(out, 'brick', [-xa, bandY, zf], [xa, 10.45, 8.65], red);
  box(out, 'brick', [32.1, 0.38, -24.9], [53.5, 10.49, 9.66], vermilion);
  box(out, 'brick', [33.1, -2.43, -33.61], [53.7, 10.5, -23.9], red);
  box(out, 'brick', [-53.71, 0, -2.18], [-41.32, 10.47, 20.4], vermilion);
  box(out, 'roof', [-xa - 0.3, 10.45, zr - 0.3], [xa + 0.3, 10.87, 9.19], roof);
  box(out, 'roof', [31.78, 10.44, -33.86], [54.06, 10.9, 9.9], roof);
  box(out, 'roof', [-54.04, 10.43, -2.78], [-41, 10.83, 20.73], roof);
  box(out, 'brick', [-9.0, 0.64, 8.63], [9.0, 13.12, 12.52], vermilion);
  box(out, 'band', [-9.31, 12.6, 8.34], [9.31, 13.13, 12.94], trim);
  for (const x of [-9.9, 9.9]) southTower(out, x, 11.75, tier);
  const panelOut = faceFrame(out, 'east');
  if (tier) {
    const steps = tier === 2 ? 13 : 7;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const x = side * (13.85 + 4.54 * i);
        if (tier === 2 || i % 2 === 0)
          arch(out, x, 0.65, 8.98, 2.27, 1.46, 2.71, 3.77, bandY, steps, tier);
        for (const j of [-0.89, 0.89]) panel(out, x + j, 6.72, 8.676, 0.66, 2.58, tier);
        if (tier === 2) box(out, 'band', [x - 2.06, 5.55, 8.66], [x + 2.06, 5.83, 9.23], masonry);
      }
      const x = side * 29.73;
      for (const j of [-0.73, 0.73]) panel(out, x + j, 1.05, 9.322, 0.61, 3.51, tier);
      bullseye(out, x, 7.6, 9.331, 0.59, steps);
    }
    const x0 = 10.5;
    arch(panelOut, x0, 0.65, 54.53, 4.1, 1.76, 3.78, 5.22, 8.85, steps, tier);
    panel(panelOut, x0, 0.65, 54.21, 1.48, 5.02, tier);
    bullseye(panelOut, x0, 7.68, 54.855, 0.74, steps);
    for (const z of [-30.8, -26.4, -22, -17.6, -13.2, -8.8, -4.4, 0, 4.4]) {
      for (const y of [1, 5.5]) panel(panelOut, -z, y, 53.727, 0.87, 2.73, tier);
      if (z < -24) panel(panelOut, -z, -1.98, 53.727, 0.79, 1.87, tier);
    }
    for (const i of [-1, 0, 1]) panel(out, i * 3.97, 1.05, 12.54, i === 0 ? 1.32 : 0.9, 4.44, tier);
    bullseye(out, 0, 9.1, 12.548, 0.79, steps);
    box(out, 'band', [-7.2, 5.72, 12.2], [7.2, 6.0, 12.63], trim);
  }
}

export const buildMaster = (out) => main(out, 2);
export const buildDistrict = (out) => main(out, 1);
export const buildSkyline = (out) => main(out, 0);
