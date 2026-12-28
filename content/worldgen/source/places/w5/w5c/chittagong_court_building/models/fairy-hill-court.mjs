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
const red = rgb('a5534e'),
  vermilion = rgb('b66158'),
  trim = rgb('bd7667');
const masonry = rgb('ac7d6a'),
  roof = rgb('985751'),
  dark = rgb('513c34');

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
      [y + h * 0.22, r * 0.97, r * 0.97, 'roof', roof],
      [y + h * 0.39, r * 0.9, r * 0.9, 'roof', roof],
      [y + h * 0.61, r * 0.77, r * 0.77, 'roof', roof],
      [y + h * 0.83, r * 0.52, r * 0.52, 'roof', roof],
      [y + h, r * 0.07, r * 0.07, 'band', trim],
    ],
    steps,
    [x, z],
  );
}

function southTower(out, x, z, tier) {
  box(out, 'brick', [x - 2.87, -10, z - 2.89], [x + 2.87, 16.86, z + 2.89], vermilion);
  box(out, 'band', [x - 3.11, 15.57, z - 3.11], [x + 3.11, 15.99, z + 3.11], masonry);
  box(out, 'band', [x - 2.67, 16.71, z - 2.61], [x + 2.67, 17.18, z + 2.61], trim);
  const n = tier === 2 ? 16 : tier === 1 ? 11 : 8;
  cap(out, x, z, 17.17, 2.11, 2.42, n);
  if (tier)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) cap(out, x + 2.22 * i, z + 2.19 * j, 16.87, 0.47, 1.5, 6);
  if (tier) panel(out, x, 11.36, z + 2.91, 0.81, 2.66, tier);
}

// Ground on the east return falls about nine metres to the north.
// Carry the rebated brick foundation below both open terrain surfaces.
function main(builder, tier) {
  const lift = ([x, y, z]) => [x, y + 10, z];
  const out = {
    addConvexPolygon(slot, ref, points, ...args) {
      builder.addConvexPolygon(slot, ref, points.map(lift), ...args);
    },
    addQuad(slot, ref, points, ...args) {
      builder.addQuad(slot, ref, points.map(lift), ...args);
    },
    addTriangle(slot, ref, points, ...args) {
      builder.addTriangle(slot, ref, points.map(lift), ...args);
    },
  };
  const range = (a, u, b, v, h) => {
    box(out, 'plinth', [a, -10, u], [b, -4.65, v], masonry);
    box(out, 'brick', [a + 0.01, -4.74, u + 0.01], [b - 0.01, h, v - 0.01], red);
    box(out, 'roof', [a - 0.14, h - 0.12, u - 0.14], [b + 0.14, h + 0.38, v + 0.14], roof);
    box(out, 'band', [a - 0.17, h - 0.68, u - 0.16], [b + 0.17, h - 0.49, v + 0.16], vermilion);
  };
  range(-60.12, -10.47, -42.49, 25.04, 10.84);
  range(-42.76, -10.62, 35.98, 8.01, 10.86);
  range(35.7, -58.91, 54.46, 18.93, 10.93);
  box(out, 'brick', [-42.67, 5.53, 7.96], [35.89, 10.83, 9.86], red);
  box(out, 'roof', [-42.77, 10.77, 7.87], [35.98, 11.24, 10.03], roof);
  const center = 1.35;
  for (const x of [center - 8.1, center + 8.1]) southTower(out, x, 10.47, tier);
  box(out, 'brick', [center - 5.58, -2.43, 7.96], [center + 5.57, 12.28, 10.21], vermilion);
  box(out, 'plinth', [center - 6.92, -10, 7.95], [center + 6.91, 0.51, 13.11], masonry);
  box(out, 'brick', [center - 6.7, 0.47, 10.11], [center + 6.69, 5.76, 12.95], red);
  box(out, 'band', [center - 6.91, 5.44, 9.97], [center + 6.92, 6.06, 13.13], trim);
  const steps = tier === 2 ? 11 : 6;
  for (const i of [-1, 0, 1]) panel(out, center + i * 3.87, 0.48, 13.01, 1.25, 4.15, tier);
  if (!tier) return;
  const east = faceFrame(out, 'east');
  for (let dir of [-1, 1]) {
    for (let i = 0; i < (dir < 0 ? 7 : 5); i++) {
      const x = center + dir * (13.24 + i * 4.67);
      panel(out, x, 0.17, 8.08, 1.54, 3.87, tier);
      arch(out, x, -0.21, 9.51, 2.32, 1.53, 3.12, 4.08, 5.65, steps, tier);
      for (const j of [-1, 1]) panel(out, x + j * 0.94, 6.42, 9.907, 0.68, 3.17, tier);
      if (tier === 2) {
        for (let k = -1; k <= 1; k++) panel(out, x + k * 0.84, 4.81, 9.88, 0.23, 0.55, tier);
        box(out, 'band', [x - 2.32, 5.69, 9.81], [x + 2.32, 5.95, 10.11], vermilion);
        box(out, 'band', [x + 2.09, 5.88, 9.78], [x + 2.35, 10.24, 10.14], vermilion);
      }
    }
    const x = center + dir * (dir < 0 ? 27.25 : 22.58);
    box(out, 'brick', [x - 2.56, 5.62, 9.83], [x + 2.56, 11.75, 10.31], vermilion);
    for (const j of [-1, 1]) panel(out, x + j * 0.81, 6.33, 10.36, 0.72, 2.7, tier);
    bullseye(out, x, 9.6, 10.37, 0.53, steps);
    bullseye(out, center + dir * 8.1 - 0.72, 14.91, 13.41, 0.43, steps);
    bullseye(out, center + dir * 8.1 + 0.72, 14.91, 13.41, 0.43, steps);
  }
  arch(east, 7.2, 0.53, 54.73, 3.58, 1.91, 3.48, 5.22, 9.29, steps, tier);
  panel(east, 7.2, 0.53, 54.59, 1.66, 5.03, tier);
  bullseye(east, 7.2, 7.82, 55.11, 0.78, steps);
  for (let k = 0; k < 5; k++) {
    const x = -58.26 + k * 3.41;
    panel(out, x, 0.27, 25.09, 1.29, 4.16, tier);
    for (const dir of [-1, 1]) panel(out, x + dir * 0.73, 6.48, 25.11, 0.48, 3.04, tier);
  }
  for (let x = 37.4; x <= 52.8; x += 3.77) {
    panel(out, x, 0.51, 18.98, 1.22, 4.08, tier);
    for (const j of [-1, 1]) panel(out, x + j * 0.78, 6.49, 19, 0.54, 3.17, tier);
  }
  for (let z = -55.86; z < 17.8; z += 4.26) {
    if (Math.abs(z + 7.2) > 3.97)
      for (const y of [1.1, 6.01]) panel(east, -z, y, 54.53, 0.97, 3.14, tier);
    if (z < -41) panel(east, -z, -3.34, 54.52, 0.92, 2.55, tier);
  }
  if (tier === 2) {
    for (let x = -59.1; x < -46; x += 3.38)
      for (const y of [0.27, 6.24]) panel(east, -(x + 70), y, -42.42, 0.94, 3.24, tier);
    for (let i = -4; i <= 4; i++) panel(out, center + i * 1.1, 6.49, 10.25, 0.32, 2.61, tier);
  }
}
export const buildMaster = (out) => main(out, 2);
export const buildDistrict = (out) => main(out, 1);
export const buildSkyline = (out) => main(out, 0);
