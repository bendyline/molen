/** Rounded exhibition wings on a glazed Nakanoshima museum base. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  enamel: { graph: 'metal_painted', slot: 'wall', metallic: 0.24, roughness: 0.58 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.27, roughness: 0.62 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  masonry: { graph: 'brick_longformat', slot: 'wall', metallic: 0, roughness: 0.9 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.85 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'exhibition window glass',
    slot: 'window',
    metallic: 0.14,
    roughness: 0.26,
  },
};
const tau = 2 * Math.PI,
  white = [0.79, 0.83, 0.82],
  pale = [0.66, 0.71, 0.7],
  stone = [0.53, 0.55, 0.51];
const aluminum = [0.48, 0.54, 0.53],
  glass = [0.115, 0.24, 0.29],
  brick = [0.52, 0.34, 0.25],
  asphalt = [0.48, 0.53, 0.51];
const tint = (x, k) => x.map((v) => v * k);
const profile = [
  [-5.7, 30.9, 25.5, 0, 0],
  [0, 30.9, 25.5, 0, 0],
  [2.2, 31.2, 26, 0, 0],
  [2.2, 28.1, 23.5, 0, 0],
  [5.4, 28.5, 23.9, 0, 0],
  [6.4, 29.2, 24.2, 0, 0],
  [9.1, 37.75, 28.8, 1, 0],
  [10.3, 38.3, 29.4, 1, 0],
  [11.8, 37.1, 28.6, 1, 0],
  [11.9, 30.3, 24.4, -1.4, -3.4],
  [13.75, 30.3, 24.4, -1.4, -3.4],
  [15.1, 30.1, 24.2, -1.4, -3.4],
  [17.4, 30.1, 24.2, -1.4, -3.4],
  [18.9, 29.9, 24.0, -1.4, -3.4],
  [22.4, 29.9, 24.0, -1.4, -3.4],
  [22.8, 29.2, 23.8, -1.4, -3.4],
];
const slots = [
  'base',
  'base',
  'base',
  'glass',
  'trim',
  'enamel',
  'enamel',
  'glass',
  'enamel',
  'enamel',
  'glass',
  'enamel',
  'glass',
  'enamel',
  'enamel',
];
function point(theta, [h, rx, rz, x, z]) {
  return [x + rx * Math.cos(theta), h, z + rz * Math.sin(theta)];
}
function face(out, slot, points, toward, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * toward[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}
function build(out, segments, mode) {
  const details = mode !== 0;
  for (let i = 0; i < segments; i++) {
    const a = (i * tau) / segments,
      b = ((i + 1) * tau) / segments,
      m = (a + b) / 2;
    const radial = [Math.cos(m), 0, Math.sin(m)];
    for (let j = 0; j + 1 < profile.length; j++) {
      let slot = slots[j];
      const low = j === 2;
      const isWindow = slot === 'glass' && (!low || Math.sin(m) > -0.19);
      const palette = isWindow
        ? glass
        : slot === 'base'
          ? stone
          : slot === 'trim'
            ? aluminum
            : j === 6
              ? pale
              : white;
      if (slot === 'glass' && !isWindow) slot = 'enamel';
      const delves = isWindow ? 0.035 : 0.02;
      const tone = tint(palette, 0.94 + delves * (i % 5));
      const rowA = profile[j],
        rowB = profile[j + 1];
      const axis = rowA[0] === rowB[0] ? [0, 1, 0] : radial;
      face(out, slot, [point(a, rowA), point(b, rowA), point(b, rowB), point(a, rowB)], axis, tone);
      if (isWindow && details) {
        const lifted = ([y, r1, r2, x, z]) => [y, r1 + 0.055, r2 + 0.055, x, z];
        const e = a + 0.0021;
        face(
          out,
          'trim',
          [
            point(a, lifted(rowA)),
            point(e, lifted(rowA)),
            point(e, lifted(rowB)),
            point(a, lifted(rowB)),
          ],
          radial,
          aluminum,
        );
      }
    }
    const top = profile.at(-1);
    face(out, 'roof', [[-1.4, 22.8, -3.4], point(a, top), point(b, top)], [0, 1, 0], asphalt);
  }
  // The retained Nakanoshima terrain falls approximately 5.6 m toward the plaza.
  // Continue the footing down to the grade without lowering the museum or flattening the site.
  const forecourtGrade = -5.64;
  box(out, 'base', [-19.2, -6.12, 34.8], [19.2, -5.5, 36.0], stone);
  const walls = mode === 2 ? 8 : 4;
  for (const sign of [-1, 1]) {
    const x = sign * 21.3;
    for (let i = 0; i < walls; i++) {
      const front = 34.8 - (i * 11.8) / walls;
      const rear = front - 11.8 / walls;
      const top = -4.88 + (i * 6.03) / (walls - 1);
      box(out, 'masonry', [x - 2.45, -6.15, rear], [x + 2.45, top, front], brick);
    }
  }
  const steps = mode === 2 ? 42 : mode === 1 ? 22 : 6;
  for (let i = 0; i < steps; i++) {
    const t = (i + 1) / steps;
    const front = 35.15 - (i * 12.6) / steps;
    const width = 17.9 - (i * 2.05) / steps;
    const top = forecourtGrade + (2.19 - forecourtGrade) * t;
    box(out, 'base', [-width, -6.12, front - 12.6 / steps], [width, top, front], stone);
  }
  box(out, 'base', [-16, 0, 16], [16, 2.19, 22.7], stone);
  box(out, 'base', [-11.9, 0, 21], [14, 2.19, 25.79], stone);
  box(out, 'glass', [-11.6, 2.19, 21.47], [13.7, 4.13, 25.53], glass);
  if (details) {
    box(out, 'trim', [-11.8, 3.96, 25.47], [13.9, 4.16, 25.76], aluminum);
    box(out, 'enamel', [-11.9, 4.16, 25.0], [14, 4.46, 25.68], pale);
  }
}

// Size the orbital form against the retained mapped envelope. Trial dimensions are in meters.
const spanX = 0.72;
const spanZ = 1.2271;
const place = ([x, y, z]) => [x * spanX, y, z * spanZ];
function planeNormal([x, y, z]) {
  const n = [x / spanX, y, z / spanZ];
  const length = Math.hypot(...n);
  return n.map((value) => value / length);
}
function fit(out) {
  return Object.fromEntries(
    ['addQuad', 'addTriangle'].map((method) => [
      method,
      (slot, ref, points, normal, uv, tint) =>
        out[method](slot, ref, points.map(place), planeNormal(normal), uv, tint),
    ]),
  );
}

export const buildSkyline = (out) => build(fit(out), 24, 0);
export const buildDistrict = (out) => build(fit(out), 54, 1);
export const buildMaster = (out) => build(fit(out), 108, 2);
