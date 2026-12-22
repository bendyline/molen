import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.76 },
  pitch: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.87 },
  seats: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.7 },
};
const concrete = rgb('b5b1a4');
const foundation = rgb('a29e91');
const gray = rgb('a9ada6');
const light = rgb('c8c9bd');
const black = rgb('505958');
const blue = rgb('6a929e');
const steel = rgb('9daaa7');
const white = rgb('d6d3c0');
const grass = ['68855a', '759061', '6f895c'].map(rgb);

function top(out, slot, x0, z0, x1, z1, y, paint) {
  quad4(out, slot, [x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], paint);
}
function marking(out, a, b, y, width) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz),
    w = width / 2;
  const x = (-dz / len) * w,
    z = (dx / len) * w;
  quad4(
    out,
    'pitch',
    [a[0] + x, y, a[1] + z],
    [b[0] + x, y, b[1] + z],
    [b[0] - x, y, b[1] - z],
    [a[0] - x, y, a[1] - z],
    white,
  );
}
function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, color) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color);
  box('base', -72, 0, -55.73, 72, 0.34, 55.73, foundation);
  top(out, 'pitch', -56.68, -38, 56.68, 38, 0.358, grass[0]);
  for (let i = 0; i < 10; i++) {
    top(out, 'pitch', -52.5 + i * 10.5, -34, -42 + i * 10.5, 34, 0.364, grass[i % 3]);
  }
  for (const side of [-1, 1]) {
    marking(out, [-52.5, side * 34], [52.5, side * 34], 0.368, 0.17);
    marking(out, [side * 52.5, -34], [side * 52.5, 34], 0.368, 0.17);
    for (const [d, w] of [
      [16.5, 20.16],
      [5.5, 9.16],
    ]) {
      marking(out, [side * (52.5 - d), -w], [side * (52.5 - d), w], 0.368, 0.15);
      for (const direction of [-1, 1])
        marking(out, [side * (52.5 - d), direction * w], [side * 52.5, direction * w], 0.368, 0.15);
    }
  }
  marking(out, [0, -34], [0, 34], 0.368, 0.17);
  const circleSteps = detail === 0 ? 12 : 32;
  const round = (t) => [9.15 * Math.cos(t), 9.15 * Math.sin(t)];
  for (let i = 0; i < circleSteps; i++)
    marking(
      out,
      round((i * 2 * Math.PI) / circleSteps),
      round(((i + 1) * 2 * Math.PI) / circleSteps),
      0.369,
      0.14,
    );

  function stand(width, near, far, height, kind, reverse) {
    const rows = detail === 0 ? 3 : detail === 1 ? 8 : 15;
    const sectionCount = detail === 0 ? 6 : detail === 1 ? 10 : 14;
    const P = (u, z, y) =>
      kind === 'long' ? [reverse * u, y, reverse * z] : [reverse * z, y, -reverse * u];
    const a = P(-width, far, 0.34),
      b = P(width, far, 0.34),
      c = P(width, far, height),
      d = P(-width, far, height);
    quad4(out, 'wall', a, b, c, d, concrete);
    quad4(
      out,
      'wall',
      P(-width, near, 0.34),
      P(-width, far, 0.34),
      P(-width, far, height),
      P(-width, near, 0.53),
      concrete,
    );
    quad4(
      out,
      'wall',
      P(width, far, 0.34),
      P(width, near, 0.34),
      P(width, near, 0.53),
      P(width, far, height),
      concrete,
    );
    for (let i = 0; i < rows; i++) {
      const z = near + ((far - near) * i) / rows,
        z1 = near + ((far - near) * (i + 1)) / rows;
      const y = 0.51 + ((height - 0.51) * i) / rows,
        y1 = 0.51 + ((height - 0.51) * (i + 1)) / rows;
      for (let j = 0; j < sectionCount; j++) {
        const u = -width + (2 * width * j) / sectionCount,
          v = -width + (2 * width * (j + 1)) / sectionCount;
        const seat =
          (Math.floor(j / 2) + Math.floor(i / Math.max(1, rows / 3))) % 2 === 0 ? black : light;
        quad4(out, 'seats', P(u, z, y), P(u, z1, y), P(v, z1, y), P(v, z, y), seat);
        quad4(out, 'wall', P(u, z1, y), P(u, z1, y1), P(v, z1, y1), P(v, z1, y), gray);
      }
    }
  }
  stand(53.64, 37.76, 52.77, 10.8, 'long', -1);
  stand(53.64, 37.76, 52.77, 9.9, 'long', 1);
  stand(36.72, 56.37, 68.5, 8.95, 'end', -1);
  stand(36.72, 56.37, 68.5, 8.95, 'end', 1);

  const left = -55.67,
    right = 55.67;
  quad4(
    out,
    'roof',
    [left, 20.8, -53.11],
    [left, 17.67, -36.65],
    [right, 17.67, -36.65],
    [right, 20.8, -53.11],
    blue,
  );
  quad4(
    out,
    'trim',
    [left, 17.47, -36.67],
    [right, 17.47, -36.67],
    [right, 17.82, -36.67],
    [left, 17.82, -36.67],
    steel,
  );
  quad4(
    out,
    'trim',
    [right, 20.48, -53.15],
    [left, 20.48, -53.15],
    [left, 20.81, -53.15],
    [right, 20.81, -53.15],
    steel,
  );
  const supportCount = detail === 0 ? 5 : detail === 1 ? 9 : 13;
  for (let i = 0; i < supportCount; i++) {
    const x = -53.2 + (i * 106.4) / (supportCount - 1);
    beam(out, 'trim', [x, 0.34, -53.04], [x, 20.76, -53.04], 0.5, 0.53, steel);
    if (detail > 0) {
      beam(out, 'trim', [x, 14.62, -52.87], [x, 17.59, -37.01], 0.28, 0.34, steel);
      beam(out, 'trim', [x, 20.7, -52.94], [x, 17.59, -37.01], 0.21, 0.26, steel);
    }
  }
  if (detail > 0) {
    for (const x of [-51.82, -25.25, 0, 25.25, 51.82]) {
      box('wall', x - 2, 0.35, 52.69, x + 2, 4.98, 55.2, concrete);
      box('trim', x - 1.65, 0.55, 55.12, x + 1.65, 3.7, 55.31, black);
    }
    for (const x of [-52.56, 52.56]) {
      for (const z of [-3.66, 3.66])
        beam(out, 'pitch', [x, 0.366, z], [x, 2.806, z], 0.11, 0.11, white);
      beam(out, 'pitch', [x, 2.806, -3.66], [x, 2.806, 3.66], 0.11, 0.11, white);
    }
  }
  if (detail < 2) return;
  for (const x of [-66.43, 66.43])
    for (const z of [-49.28, 49.28]) {
      box('trim', x - 0.29, 0.35, z - 0.2, x + 0.29, 23.86, z + 0.2, steel);
      box('trim', x - 1.43, 23.2, z - 0.57, x + 1.45, 24.36, z + 0.57, steel);
    }
}
export const buildSkyline = outward((out) => make(out, 0));
export const buildDistrict = outward((out) => make(out, 1));
export const buildMaster = outward((out) => make(out, 2));
