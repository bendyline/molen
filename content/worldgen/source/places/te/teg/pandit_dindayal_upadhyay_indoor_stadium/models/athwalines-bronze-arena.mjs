/** Shallow radially seamed bronze arena roof, folded concourse trim and four external stairs. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  footing: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  walls: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.52, roughness: 0.55 },
  seams: { graph: 'metal_painted', slot: 'trim', metallic: 0.56, roughness: 0.54 },
  recess: {
    localRef: 'palette:#ffffff',
    name: 'arena shaded entrance glazing',
    slot: 'window',
    metallic: 0.14,
    roughness: 0.36,
  },
};
const tau = Math.PI * 2;
const bronze = [0.64, 0.54, 0.4];
const upper = [0.64, 0.58, 0.47];
const light = [0.74, 0.7, 0.61];
const foundation = [0.59, 0.57, 0.5];
const dark = [0.3, 0.32, 0.3];
const seam = [0.49, 0.44, 0.36];
const tint = (c, s) => c.map((v) => v * s);
const at = (angle, radius, y) => [radius * Math.cos(angle), y, radius * Math.sin(angle)];

function surface(out, slot, points, dir, color) {
  const normal = normalFor(...points.slice(0, 3));
  const pts =
    normal.reduce((sum, n, i) => sum + n * dir[i], 0) >= 0 ? points : [...points].reverse();
  if (pts.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      pts,
      normalFor(...pts),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, slot, pts, normalFor(...pts.slice(0, 3)), color);
}
function panel(out, slot, a, b, first, second, dir, color) {
  surface(
    out,
    slot,
    [at(a, ...first), at(b, ...first), at(b, ...second), at(a, ...second)],
    dir,
    color,
  );
}
function rotatedBox(out, slot, a, x0, x1, y0, y1, z0, z1, color) {
  const dir = (x, y, z) => [
    x * Math.cos(a) + z * Math.sin(a),
    y,
    z * Math.cos(a) - x * Math.sin(a),
  ];
  const via = {
    addQuad: (key, ref, points, normal, uv, c) =>
      out.addQuad(
        key,
        ref,
        points.map((pt) => dir(...pt)),
        dir(...normal),
        uv,
        c,
      ),
  };
  box(via, slot, [x0, y0, z0], [x1, y1, z1], color);
}
function bowl(out, tier) {
  const sectors = [16, 40, 76][tier];
  const ribs = [3, 6, 11][tier];
  for (let i = 0; i < sectors; i++) {
    const a = (i * tau) / sectors;
    const b = ((i + 1) * tau) / sectors;
    const center = (a + b) / 2;
    const outward = [Math.cos(center), 0, Math.sin(center)];
    panel(out, 'footing', a, b, [44.8, 0], [44.8, 2.86], outward, foundation);
    panel(out, 'footing', a, b, [44.8, 2.86], [48.15, 3.65], [0, 1, 0], light);
    panel(
      out,
      'recess',
      a,
      b,
      [43.62, 1.4],
      [44.2, 13.56],
      outward,
      tint(dark, 0.92 + (i % 7) * 0.024),
    );
    panel(out, 'walls', a, b, [48.15, 3.65], [47.17, 4.63], outward, foundation);
    panel(out, 'walls', a, b, [47.7, 11.28], [51.65, 13.05], outward, light);
    const lowerA = at(a, 49.35, 13.0);
    const lowerB = at(b, 49.35, 13.0);
    const highA = at(a, 52, 19.9);
    const highB = at(b, 52, 19.9);
    const fold = at(center, 51.12, 16.28);
    surface(out, 'walls', [lowerA, lowerB, fold], outward, tint(bronze, 0.88 + (i % 5) * 0.028));
    surface(out, 'walls', [lowerB, highB, fold], outward, tint(bronze, 1.04));
    surface(out, 'walls', [highB, highA, fold], outward, tint(upper, 0.93 + (i % 4) * 0.028));
    surface(out, 'walls', [highA, lowerA, fold], outward, tint(upper, 0.88));
    panel(out, 'seams', a, b, [52, 19.9], [51.7, 20.41], outward, seam);
    const peak = [0, 25.3, 0];
    const arch = (f) => [51.7 * (1 - f), 20.41 + 4.89 * Math.sin((f * Math.PI) / 2)];
    for (let j = 0; j < ribs - 1; j++) {
      const start = arch(j / ribs);
      const end = arch((j + 1) / ribs);
      panel(
        out,
        'roof',
        a,
        b,
        start,
        end,
        [0, 1, 0],
        tint(bronze, 0.94 + 0.025 * ((i + j * 2) % 6)),
      );
      if (tier > 0) {
        const res = (r, y, angle) => [
          r * Math.cos(angle),
          Math.min(25.275, y + 0.04),
          r * Math.sin(angle),
        ];
        surface(
          out,
          'seams',
          [res(...start, a), res(...start, a + 0.0018), res(...end, a + 0.0018), res(...end, a)],
          [0, 1, 0],
          seam,
        );
      }
    }
    const inner = arch(1 - 1 / ribs);
    surface(out, 'roof', [at(a, ...inner), at(b, ...inner), peak], [0, 1, 0], upper);
    const spacing = tier === 0 ? 2 : 1;
    if (i % spacing === 0) {
      const [x, , z] = at(a, 46.45, 0);
      if (tier === 0) box(out, 'walls', [x - 0.54, 0, z - 0.54], [x + 0.54, 12.1, z + 0.54], light);
      else tube(out, 'walls', [x, 0.1, z], at(a, 47.9, 12.36), 0.56, light, 4);
    }
  }
}
function approaches(out, tier) {
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    const steps = [3, 7, 14][tier];
    for (let i = 0; i < steps; i++) {
      rotatedBox(
        out,
        'footing',
        a,
        -5.9,
        5.9,
        (3.68 * i) / steps,
        (3.68 * (i + 1)) / steps,
        46.07,
        57.4 - (10.3 * i) / steps,
        i % 2 === 0 ? light : foundation,
      );
    }
    rotatedBox(out, 'walls', a, -6.31, -5.89, 0.08, 3.91, 47.04, 54.9, foundation);
    rotatedBox(out, 'walls', a, 5.89, 6.31, 0.08, 3.91, 47.04, 54.9, foundation);
    rotatedBox(out, 'seams', a, -6.19, 6.19, 8.78, 9.12, 43.9, 47.86, seam);
    const count = [0, 3, 6][tier];
    for (let i = 0; i < count; i++) {
      const x = -4.915 + (9.83 * (i + 0.5)) / count;
      rotatedBox(out, 'recess', a, x - 0.62, x + 0.62, 3.73, 8.16, 43.46, 44.38, dark);
    }
  }
}
function build(out, tier) {
  bowl(out, tier);
  approaches(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
