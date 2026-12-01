/** Perforated scale shade and recessed glass base of the Kilamba sports arena. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  skin: { slot: 'wall', graph: 'fabric_canvas', metallic: 0, roughness: 0.83 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.15, roughness: 0.35 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.83 },
  membrane: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.83 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.28, roughness: 0.54 },
};
const stone = rgb('b4aea1');
const pale = rgb('ceccbf');
const shade = rgb('a5a497');
const cream = rgb('c3c1b3');
const gray = rgb('7d8581');
const glass = rgb('4c6268');
const trim = rgb('727a75');
const skylight = rgb('8499a0');
const palette = [rgb('cac6b8'), rgb('b4ae9f'), rgb('d5d1c4'), rgb('a6a59a')];

function shell(out, slot, levels, n, color, cap = true) {
  loft(
    out,
    slot,
    levels.map(([y, x, z]) => radialRing(y, x, z, n)),
    color,
    { cap },
  );
}
function base(out, detail) {
  const n = detail.ring;
  shell(
    out,
    'base',
    [
      [0, 65.85, 52.5],
      [0.85, 65.65, 52.34],
      [1.48, 63.4, 51.2],
    ],
    n,
    stone,
  );
  shell(
    out,
    'glass',
    [
      [1.41, 57.8, 44.98],
      [7.05, 58.7, 45.55],
    ],
    n,
    glass,
  );
  shell(
    out,
    'wall',
    [
      [6.96, 59.25, 46.16],
      [7.72, 62.84, 48.85],
    ],
    n,
    gray,
    false,
  );
  for (let j = 0; j < detail.steps; j++) {
    const step = (1.44 * (j + 1)) / detail.steps;
    box(
      out,
      'base',
      [-19.4, 0.03, 40.82],
      [19.4, step, 55.1 - (4.0 * j) / detail.steps],
      j % 2 ? pale : stone,
    );
  }
  if (detail.panels === 0) return;
  for (let j = 0; j < detail.glass; j++) {
    const a = (j / detail.glass) * Math.PI * 2;
    const x = Math.cos(a) * 58.45;
    const z = Math.sin(a) * 45.18;
    beam(out, 'metal', [x, 1.47, z], [x * 1.001, 7.15, z * 1.005], 0.124, 0.25, trim);
  }
  for (const x of [-13.1, 0, 13.1]) {
    beam(out, 'metal', [x, 0.47, 53.5], [x, 1.99, 49.3], 0.076, 0.12, trim);
  }
}
function envelope(out, detail) {
  const n = detail.ring;
  shell(
    out,
    'wall',
    [
      [6.95, 58.8, 45.7],
      [24.12, 59.12, 46.1],
    ],
    n,
    shade,
    false,
  );
  shell(
    out,
    'metal',
    [
      [7.22, 64.94, 50.47],
      [7.91, 65.9, 51.25],
    ],
    n,
    trim,
    false,
  );
  shell(
    out,
    'membrane',
    [
      [24.0, 66.75, 51.5],
      [25.37, 67.0, 51.65],
      [26.25, 66.45, 51.11],
      [27, 65.28, 50.2],
    ],
    n,
    gray,
  );
  shell(
    out,
    'metal',
    [
      [25.67, 66.91, 51.53],
      [26.1, 66.91, 51.53],
    ],
    n,
    pale,
    false,
  );
  if (detail.panels === 0) {
    shell(
      out,
      'skin',
      [
        [7.71, 65.22, 50.61],
        [13.18, 66.15, 51.15],
        [24.1, 66.5, 51.28],
      ],
      n,
      cream,
      false,
    );
    return;
  }
  const pieces = detail.panels;
  const p = (a, y, r) => [(65.48 + r) * Math.cos(a), y, (50.54 + r) * Math.sin(a)];
  for (let i = 0; i < pieces; i++) {
    const a = (-(i + 0.025) / pieces) * Math.PI * 2;
    const b = (-(i + 0.975) / pieces) * Math.PI * 2;
    const mid = (a + b) / 2;
    const crest = i % 2 ? 16.9 : 13.0;
    const bump = 0.87 + 0.41 * Math.sin(4.0 * mid + (i % 2) * 0.34);
    const bottom = p(a, 7.9, 0.12);
    const toe = p(b, 7.9, 0.12);
    const top = p(a, 24.41, 0.99);
    const head = p(b, 24.41, 0.99);
    const protrusion = p(mid, crest, bump + 1.06);
    const frame = [bottom, toe, head, top];
    for (let j = 0; j < 4; j++) {
      const pts = [frame[j], frame[(j + 1) % 4], protrusion];
      out.addTriangle(
        'skin',
        'palette:#ffffff',
        pts,
        normalFor(...pts),
        [
          [0, 0],
          [1, 0],
          [0.5, 1],
        ],
        palette[(i + j) % palette.length],
      );
    }
    if (detail.panels < 100) continue;
    beam(out, 'metal', p(a, 7.68, 0.24), p(a, 24.41, 1.02), 0.054, 0.075, trim);
  }
}
function roofLights(out, detail) {
  if (detail.lights === 0) return;
  const across = detail.lights / 4;
  for (let row = 0; row < 4; row++) {
    const x = -28.6 + 19.1 * row;
    for (let j = 0; j < across; j++) {
      const z = -29 + (58 * (j + 0.5)) / across;
      box(out, 'glass', [x - 1.03, 26.98, z - 1.45], [x + 1.03, 27, z + 1.45], skylight);
    }
  }
}
function build(out, detail) {
  base(out, detail);
  envelope(out, detail);
  roofLights(out, detail);
}
export const buildSkyline = (out) =>
  build(out, { ring: 24, panels: 0, glass: 0, steps: 2, lights: 0 });
export const buildDistrict = (out) =>
  build(out, { ring: 40, panels: 52, glass: 24, steps: 4, lights: 16 });
export const buildStreet = (out) =>
  build(out, { ring: 60, panels: 82, glass: 40, steps: 6, lights: 24 });
export const buildCloseup = (out) =>
  build(out, { ring: 84, panels: 108, glass: 56, steps: 9, lights: 32 });
