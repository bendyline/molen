/** Residential shaft and the stepped, river-facing bow of Alvear Tower. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.83, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.16 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.3, metallic: 0.18 },
};

const tau = 2 * Math.PI;
const glaze = [0.25, 0.43, 0.51];
const shadow = [0.21, 0.34, 0.41];
const pale = [0.85, 0.889, 0.879];
const deck = [0.64, 0.659, 0.641];
const plinth = [0.59, 0.573, 0.542];
const tint = (color, amount) => color.map((v) => v * amount);
const power = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.59);
const portions = [
  { base: 10.4, top: 164.2, x: 23.8, z: 15.5, shift: -1.8, floors: 37 },
  { base: 164.2, top: 194.2, x: 21.2, z: 14.2, shift: -0.3, floors: 7 },
  { base: 194.2, top: 217.3, x: 17.1, z: 12.5, shift: 1.3, floors: 6 },
  { base: 217.3, top: 235.2, x: 13.5, z: 10.8, shift: 2.6, floors: 4 },
];

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function point(part, theta, h, outward = 0) {
  const taper = 1 - 0.017 * h;
  const bow = part.top === 235.2 ? 2.9 * Math.pow(h, 2) : 0.35 * h;
  return [
    (part.x * taper + outward) * power(Math.cos(theta)) * (1 - 0.103 * Math.sin(theta)),
    part.base + (part.top - part.base) * h,
    part.shift + bow + (part.z * taper + outward) * power(Math.sin(theta)),
  ];
}

function shaft(out, part, sides, floors, frames) {
  const step = -tau / sides;
  const ring = (y, offset = 0) =>
    Array.from({ length: sides }, (_, i) => point(part, i * step, y, offset));
  for (let i = 0; i < sides; i++) {
    const a = i * step;
    const b = a + step;
    for (let j = 0; j < floors; j++) {
      const low = j / floors;
      const high = (j + 1) / floors;
      const trim = high - 0.19 / floors;
      const face = (slot, start, end, rgb) =>
        panel(
          out,
          slot,
          [point(part, a, start), point(part, b, start), point(part, b, end), point(part, a, end)],
          rgb,
        );
      face('glass', low, trim, tint(glaze, 0.91 + ((i * 11 + j * 17) % 11) * 0.019));
      face('glass', trim, high, shadow);
    }
    if (i % frames === 0) {
      const w = 0.0085 * (frames + 1);
      const q = a + w;
      const r = a - w;
      panel(
        out,
        'frame',
        [
          point(part, q, 0, 0.24),
          point(part, r, 0, 0.24),
          point(part, r, 1, 0.24),
          point(part, q, 1, 0.24),
        ],
        pale,
      );
    }
  }
  out.addConvexPolygon('roof', 'palette:#ffffff', ring(1), [0, 1, 0], ([x, , z]) => [x, z], deck);
}

function lobby(out, tier) {
  box(out, 'stone', [-28.3, 0, -19.4], [28.3, 0.84, 19.4], plinth);
  box(out, 'glass', [-23.18, 0.84, -16.4], [23.18, 10.47, 16.3], shadow);
  box(out, 'frame', [-25.22, 9.82, -17.3], [25.22, 10.7, 17.55], pale);
  box(out, 'roof', [-11.8, 4.45, -19.2], [11.8, 4.92, -16.11], deck);
  if (tier === 'skyline') return;
  for (let i = -4; i <= 4; i++) {
    const x = i * 5.1;
    box(out, 'frame', [x - 0.22, 0.84, -16.6], [x + 0.22, 9.99, -16.22], pale);
    box(out, 'frame', [x - 0.22, 0.84, 16.22], [x + 0.22, 9.99, 16.6], pale);
  }
}

function tower(out, tier) {
  lobby(out, tier);
  const master = tier === 'master';
  const district = tier === 'district';
  for (const part of portions) {
    const count = master ? 44 : district ? 28 : 14;
    const floors = master
      ? part.floors
      : district
        ? Math.ceil(part.floors / 2.8)
        : Math.ceil(part.floors / 7);
    shaft(out, part, count, floors, master ? 2 : district ? 2 : 3);
  }
}

export const buildMaster = (out) => tower(out, 'master');
export const buildDistrict = (out) => tower(out, 'district');
export const buildSkyline = (out) => tower(out, 'skyline');
