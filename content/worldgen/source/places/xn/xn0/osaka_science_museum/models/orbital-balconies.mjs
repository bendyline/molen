// Osaka Science Museum. Coordinates and approximate sizes are in site-reference.json.
import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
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
const silver = [0.475, 0.477, 0.493];
const rail = [0.675, 0.68, 0.695];
const glass = [0.06, 0.089, 0.1];
const inset = [0.021, 0.034, 0.045];
const stone = [0.33, 0.305, 0.29];
const shadow = [0.165, 0.17, 0.177];
const roof = [0.34, 0.345, 0.36];
const course = [0.26, 0.27, 0.28];
const tau = 2 * Math.PI;

// Each belt runs between two rings. Vertical differences also determine the
// exposed side of a flat ledge. Window piers share edges with the glass.
function drum(out, x, z, rx, rz, segments, belts) {
  const point = (a, y, scale) => [x + rx * scale * Math.cos(a), y, z + rz * scale * Math.sin(a)];
  let [lo, inner] = belts[0];
  for (const [hi, outer, slot, tint, pitch] of belts.slice(1)) {
    const delta = hi - lo;
    // Keep window subdivisions on the same chords as the panels above and below.
    for (let i = 0; i < segments; i++) {
      const a = tau * i / segments;
      const b = tau * (i + 1) / segments;
      const m = (a + b) / 2;
      const dir = delta === 0 ? [0, Math.sign(inner - outer), 0] : [Math.cos(m), 0, Math.sin(m)];
      const along = (u, y, scale) => {
        const start = point(a, y, scale);
        const end = point(b, y, scale);
        return start.map((v, k) => v + (end[k] - v) * u);
      };
      const panel = (start, end, key, color) => {
        const points = [along(start, lo, inner), along(end, lo, inner), along(end, hi, outer), along(start, hi, outer)];
        face(out, key, points, dir, color);
      };
      if (pitch) {
        for (let j = 0; j < pitch; j++) {
          const rib = (j + (tint === inset ? 0.14 : 0.065)) / pitch;
          panel(j / pitch, rib, 'trim', silver);
          panel(rib, (j + 1) / pitch, slot, tint);
        }
      } else panel(0, 1, slot, tint);
    }
    lo = hi;
    inner = outer;
  }
  for (let j = 0; j < segments; j++) {
    const a = tau * j / segments;
    const b = tau * (j + 1) / segments;
    for (const [y, scale, side] of [[lo, inner, 1], [belts[0][0], belts[0][1], -1]]) {
      face(out, side > 0 ? 'roof' : 'trim', [[x, y, z], point(a, y, scale), point(b, y, scale)], [0, side, 0], side > 0 ? roof : shadow);
    }
  }
}

function build(out, level) {
  const segments = [16, 32, 80][level];
  const fine = level === 2;
  const panelled = level !== 0;
  const band = (from, to, count) => {
    if (!panelled) return [[to, 1, 'enamel', silver]];
    const rows = [];
    for (let i = 1; i <= count; i++) {
      const h = from + i * (to - from) / count;
      rows.push([h - 0.08, 1, 'enamel', silver], [h, 1, 'trim', i % 2 ? rail : course]);
    }
    return rows;
  };
  // The curved gallery cantilevers over a recessed glazed level. Height
  // controls follow the published 8.5, 6.5, 6.5 and 6.5 m storey heights.
  drum(out, 9.7, -3.2, 38.45, 22.6, segments, [
    [20.75, 1],
    [21.5, 1, 'trim', course],
    ...band(21.5, 28.25, fine ? 6 : 3),
    [28.35, 1, 'trim', rail],
    [30.45, 1, 'glass', inset, panelled ? 2 : 0],
    [31, 1, 'trim', silver],
  ]);
  const low = [[-4.1, 1], [0.28, 1, 'base', stone]];
  for (let floor = 0; floor < 3; floor++) {
    const h = [8.5, 15, 20.6][floor];
    low.push([h - 0.18, 1, 'glass', glass, panelled ? 1 : 0], [h, 1, 'trim', shadow]);
  }
  low.push([21.2, 1, 'trim', shadow]);
  drum(out, 6, -2, 28, 16.3, segments, low);
  // Rounded end on the plaza. The glazed entrance is set in the base,
  // below the recessed strip between the two solid silver drums.
  drum(out, 27.8, -2.3, 16.3, 16.9, segments, [
    [-4.25, 1],
    [0.16, 1, 'base', stone],
    ...band(0.16, 18.1, fine ? 12 : 4),
    [18.5, 1, 'trim', rail],
    [18.5, 0.92, 'trim', silver],
    [21.15, 0.92, 'glass', inset, panelled ? 1 : 0],
  ]);
  box(out, 'glass', [42.8, 0.06, -6.9], [44.18, 3.35, 2.1], glass);
  box(out, 'trim', [42.65, 3.31, -7.2], [44.56, 3.55, 2.4], course);
  if (panelled) for (let i = 0; i <= 6; i++) {
    const z = -6.87 + i * 1.48;
    box(out, 'trim', [44.16, 0.03, z], [44.24, 3.34, z + 0.07], silver);
  }
  // Rear service wing and observatory. The tower steps approximate the
  // three published rooftop floor areas of 113.55, 75.83 and 43.15 m².
  box(out, 'enamel', [-31.45, -4.3, -21.97], [-16.8, 30.75, 21.45], silver);
  box(out, 'base', [-31.56, -4.42, 14.95], [19.18, 0.32, 21.53], stone);
  box(out, 'glass', [-17.1, 0.29, 11.8], [18, 19.92, 16.25], glass);
  drum(out, -29.8, -4.4, 5.9, 5.9, segments / 2, [[-4, 1], [30.82, 1, 'enamel', silver]]);
  drum(out, -21.2, -6, 6, 6, segments / 2, [
    [29.75, 1], [34.1, 1, 'enamel', silver], [34.1, 0.82, 'trim', course],
    [37.25, 0.82, 'enamel', silver], [37.25, 0.62, 'trim', course],
    [39.9, 0.62, 'enamel', silver], [40.5, 0.62, 'trim', rail],
  ]);
  if (panelled) {
    for (const top of [8.5, 15, 21.5, 28]) for (let i = 0; i < 3; i++) {
      const x = -27 + i * 1.75;
      for (const side of [-22.05, 21.38])
        box(out, 'glass', [x, top - 3.8, side], [x + 1.05, top - 1.25, side + 0.16], glass);
    }
    for (let i = 0; i < 18; i++) {
      const x = -16.75 + 1.98 * i;
      box(out, 'trim', [x, 0.24, 16.21], [x + 0.13, 19.98, 16.42], course);
    }
    for (const y of [4.25, 8.5, 11.75, 15, 18.53])
      box(out, 'trim', [-17, y, 16.18], [17.98, y + 0.16, 16.35], shadow);
  }
  // The low garden and raised walk are inside the mapped eastern spur.
  box(out, 'masonry', [31.1, -4, 4.6], [51.1, 0.15, 11.98], stone);
  box(out, 'base', [43.5, -4.2, -7.1], [48.3, 0.04, 5], stone);
}
export const { buildSkyline, buildDistrict, buildMaster } = outwardLevels({
  buildSkyline: (out) => build(out, 0),
  buildDistrict: (out) => build(out, 1),
  buildMaster: (out) => build(out, 2),
});
