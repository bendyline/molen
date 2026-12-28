/** Undulating retail frontage, planted upper terraces and the recessed south entry. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'metal_painted', metallic: 0.25, roughness: 0.57 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.18, roughness: 0.35 },
  stone: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.82 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.35, roughness: 0.49 },
};

const pale = rgb('c0b8a3');
const silver = rgb('a5acaa');
const dim = rgb('93978f');
const soffit = rgb('8a8e84');
const glazing = ['516d72', '58787c', '4f656a', '617c7c'].map(rgb);
const base = rgb('a4a397');
const roof = rgb('8b918a');
const lawn = rgb('698070');
const height = 43.8;

function sample(i, count) {
  const t = i / count;
  const x = -128 + 256 * t;
  const arch = Math.sin(Math.PI * t);
  const wave = Math.sin(Math.PI * (4 * t - 0.25));
  const sweep = Math.cos(Math.PI * 4 * t);
  return {
    x,
    front: 61.6 + 9.3 * arch + 7 * sweep,
    back: -60.1 - 7.4 * arch + 2.5 * wave,
    top: 34.1 + 4.8 * arch + 3.6 * wave,
    ribbon: 15.2 + 4.5 * arch + 3.2 * Math.cos(Math.PI * (4 * t - 0.25)),
  };
}

function faces(out, slots, a, b, colors) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const points = [a[i], b[i], b[j], a[j]];
    quad(out, slots[i], points, normalFor(points[0], points[1], points[2]), colors[i]);
  }
}

function ribbon(out, detail, profile, slots, color) {
  const rings = Array.from({ length: detail.sections + 1 }, (_, i) =>
    profile(sample(i, detail.sections)),
  );
  for (let i = 0; i < rings.length - 1; i++) faces(out, slots, rings[i], rings[i + 1], color);
  for (const [i, sign] of [
    [0, -1],
    [rings.length - 1, 1],
  ]) {
    const corners = sign === 1 ? [...rings[i]].reverse() : rings[i];
    quad(out, slots[0], corners, normalFor(corners[0], corners[1], corners[2]), color[0]);
  }
}

function shape(out, detail) {
  box(out, 'stone', [-132.5, -1.6, -67.1], [132.5, 0.52, 81.7], base);
  box(out, 'stone', [-72.6, -1.6, 75.9], [76.1, 0.5, 87.3], base);
  const slab = (x, y0, y1, front, back) => [
    [x, y0, front],
    [x, y1, front],
    [x, y1, back],
    [x, y0, back],
  ];
  ribbon(
    out,
    detail,
    ({ x, front, back, ribbon: y }) => slab(x, 0.5, y + 1.2, front - 5.5, back + 2.3),
    ['glass', 'roof', 'glass', 'roof'],
    [glazing[0], roof, glazing[2], soffit],
  );
  ribbon(
    out,
    detail,
    ({ x, front, back, ribbon: y }) => [
      [x, y - 1.25, front],
      [x, y + 3.1, front - 1.24],
      [x, y + 3.1, back],
      [x, y - 1.25, back],
    ],
    ['panel', 'roof', 'panel', 'panel'],
    [pale, roof, silver, soffit],
  );
  ribbon(
    out,
    detail,
    ({ x, front, back, ribbon: y, top }) => slab(x, y + 2.9, top - 1.15, front - 6.6, back + 2),
    ['glass', 'roof', 'glass', 'roof'],
    [glazing[1], roof, glazing[2], soffit],
  );
  ribbon(
    out,
    detail,
    ({ x, front, back, top }) => [
      [x, top - 4.1, front - 3.27],
      [x, top, front - 0.65],
      [x, top - 0.85, back],
      [x, top - 3.94, back + 0.4],
    ],
    ['panel', 'roof', 'panel', 'panel'],
    [silver, roof, dim, soffit],
  );
  box(out, 'glass', [-17.9, 0.5, 67.6], [24, 26.87, 71.6], glazing[0]);
  box(out, 'metal', [-20.0, 11.45, 67.1], [26.4, 12.25, 77.9], silver);
  box(out, 'roof', [-31.4, 39.95, -18.0], [27.9, height, 5.65], dim);
  for (const x of [-61.7, 53.45]) {
    box(out, 'roof', [x - 24.5, 36.5, -48], [x + 23.8, 42.02, -23.8], roof);
    box(out, 'panel', [x - 24.75, 41.94, -48.7], [x + 24.1, 42.78, -47.56], silver);
    if (detail.sections > 16)
      box(out, 'roof', [x - 21.7, 41.99, -46.34], [x + 20.85, 42.11, -27.67], lawn);
  }
}

function curtain(out, detail) {
  if (detail.sections <= 7) return;
  const count = detail.sections * 2;
  for (let i = 1; i < count; i++) {
    const { x, front, ribbon, top } = sample(i, count);
    box(out, 'metal', [x - 0.095, 0.52, front - 5.65], [x + 0.095, ribbon, front - 5.24], silver);
    box(
      out,
      'metal',
      [x - 0.075, ribbon + 3.08, front - 6.78],
      [x + 0.075, top - 4.02, front - 6.34],
      dim,
    );
  }
  if (detail.sections <= 16) return;
  for (let x = -16.9; x <= 23.7; x += 3.2)
    box(out, 'metal', [x, 0.52, 71.52], [x + 0.1, 26.81, 71.69], silver);
}

// Use the same site fit for all levels. Normals use the inverse transpose.
function build(target, detail) {
  const scale = [0.7, 0.96, 0.92],
    offset = [-19, 0, 30];
  function fit(method) {
    return (slot, ref, points, normal, uv, color) => {
      const n = normal.map((v, j) => v / scale[j]),
        length = Math.hypot(...n);
      return target[method](
        slot,
        ref,
        points.map((p) => p.map((v, j) => v * scale[j] + offset[j])),
        n.map((v) => v / length),
        uv,
        color,
      );
    };
  }
  const out = {
    addQuad: fit('addQuad'),
    addTriangle: fit('addTriangle'),
    addConvexPolygon: fit('addConvexPolygon'),
  };

  shape(out, detail);
  curtain(out, detail);
}

export const buildSkyline = layered((out) => build(out, { sections: 7 }));
export const buildDistrict = layered((out) => build(out, { sections: 12 }));
export const buildStreet = layered((out) => build(out, { sections: 20 }));
export const buildCloseup = layered((out) => build(out, { sections: 32 }));
