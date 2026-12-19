/** Quanzhou Grand Theatre, a single sculpted envelope around opera and concert halls. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  band: { slot: 'wall', graph: 'metal_painted', metallic: 0.31, roughness: 0.68 },
  lip: { slot: 'trim', graph: 'metal_painted', metallic: 0.3, roughness: 0.61 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.18, roughness: 0.37 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.87 },
};

const silver = rgb('ccccbd');
const pale = rgb('d4d4c7');
const recess = rgb('88938e');
const gold = rgb('a19f84');
const glass = rgb('586c72');
const dark = rgb('4d5960');
const paving = rgb('a5a59a');

function heightWave(a, level) {
  return 1.6 * Math.sin(2 * a - 0.39 * level) + 2.1 * Math.sin(a + 0.54 * level);
}

function point(a, y, scale, wave = 0) {
  const swell = 1 + 0.065 * Math.sin(a + 0.51) - 0.059 * Math.cos(3 * a - 0.14);
  return [
    scale * 42.7 * swell * Math.cos(a) - 1.1 * Math.sin(a),
    y + wave,
    scale * 56.7 * swell * Math.sin(a),
  ];
}

const ring = (n, y, scale, wave = () => 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (-2 * Math.PI * i) / n;
    return point(a, y, scale, wave(a));
  });

function baseSkin(out, detail) {
  const n = detail.sides;
  loft(out, 'base', [ring(n, 0, 1.026), ring(n, 1.65, 1.025), ring(n, 2.25, 0.986)], paving);
  loft(
    out,
    'glazing',
    [ring(n, 2.14, 0.933), ring(n, 13, 0.984), ring(n, 25, 0.97), ring(n, 31.12, 0.925)],
    glass,
  );
  if (detail.sides > 18) {
    for (let i = 0; i < n; i++) {
      const a = (-i * Math.PI * 2) / n;
      const b = point(a, 2.23, 0.939);
      const middle = point(a, 13.1, 0.989);
      const top = point(a, 27.0, 0.963);
      for (const [from, to] of [
        [b, middle],
        [middle, top],
      ])
        beam(out, 'lip', from, to, 0.11, 0.12, dark);
    }
  }
  for (let i = 0; i < detail.steps; i++) {
    const t = i / detail.steps;
    box(
      out,
      'base',
      [-11.4 + t * 1.1, 0, 60.8],
      [11.6 - t * 1.2, 0.18 + 2.1 * t, 69.25 - t * 8.5],
      paving,
    );
  }
}

function band(out, detail, level, center, lower, upper, lean) {
  const n = detail.sides;
  const bottom = (a) => heightWave(a, level) * lower;
  const high = (a) => heightWave(a, level + 0.28) * upper;
  const smooth = (a) => 0.44 * Math.sin(a - level * 0.57);
  const width = 1.021 + lean;
  loft(
    out,
    'band',
    [
      ring(n, center - 0.35, width - 0.018, bottom),
      ring(n, center + 0.33, width, bottom),
      ring(n, center + 2.04, width + 0.007, (a) => high(a) + smooth(a)),
    ],
    silver,
    { cap: false },
  );
  if (n > 18) {
    loft(
      out,
      'lip',
      [ring(n, center + 1.98, width + 0.008, high), ring(n, center + 2.16, width + 0.005, high)],
      level % 2 === 0 ? pale : gold,
      { cap: false },
    );
  }
  if (!detail.pattern) return;
  for (let i = 0; i < n; i++) {
    const a = (-2 * Math.PI * (i + 0.34)) / n;
    const b = a - (2 * Math.PI * 0.28) / n;
    const top = (a) => center + 1.02 + 0.45 * high(a) + 0.55 * bottom(a);
    const p = [
      point(a, top(a) - 0.16, width + 0.011),
      point(b, top(b) - 0.16, width + 0.011),
      point(b, top(b) + 0.12, width + 0.011),
      point(a, top(a) + 0.12, width + 0.011),
    ];
    quad(out, 'lip', p, normalFor(...p.slice(0, 3)), recess);
  }
}

function envelope(out, detail) {
  const layout = [
    [6.0, 0.51, 0.53, 0.005],
    [10.55, 0.71, 0.67, 0.027],
    [15.0, 0.79, 0.77, 0.034],
    [19.58, 0.88, 0.81, 0.023],
    [24.01, 0.86, 0.78, 0.005],
    [28.25, 0.69, 0.64, -0.024],
  ];
  if (detail.sides <= 18) {
    const simplified = [
      [6.1, 0.4, 0.46, 0.013],
      [12.86, 0.64, 0.67, 0.023],
      [20.22, 0.75, 0.7, 0.02],
      [27.6, 0.5, 0.57, -0.021],
    ];
    simplified.forEach((data, i) => {
      band(out, detail, i, ...data);
    });
  } else {
    layout.forEach((data, i) => {
      band(out, detail, i, ...data);
    });
  }
  const edge = (a) => 0.7 * Math.sin(a + 1.1) + 0.46 * Math.cos(2 * a);
  loft(
    out,
    'band',
    [
      ring(detail.sides, 29.1, 0.953, edge),
      ring(detail.sides, 31.93, 0.958, edge),
      ring(detail.sides, 34.72, 0.875, edge),
    ],
    pale,
    { cap: false },
  );
  loft(
    out,
    'roof',
    [ring(detail.sides, 34.72, 0.875, edge), ring(detail.sides, 35.8, 0.49)],
    silver,
    { cap: false },
  );
  loft(out, 'roof', [ring(detail.sides, 35.755, 0.49), ring(detail.sides, 35.8, 0.483)], silver);
}

function build(out, detail) {
  baseSkin(out, detail);
  envelope(out, detail);
}

export const buildSkyline = outward((out) => build(out, { sides: 18, steps: 1, pattern: false }), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, { sides: 28, steps: 5, pattern: false }));
export const buildStreet = outward((out) => build(out, { sides: 60, steps: 10, pattern: false }));
export const buildCloseup = outward((out) => build(out, { sides: 100, steps: 14, pattern: true }));
