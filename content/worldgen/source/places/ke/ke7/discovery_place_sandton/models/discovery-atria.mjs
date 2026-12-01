/** Curved Sandton office wings with daylight atria, layered floors and fins. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  fins: { graph: 'metal_painted', slot: 'trim', metallic: 0.26, roughness: 0.6 },
  floorline: { graph: 'metal_painted', slot: 'wall', metallic: 0.16, roughness: 0.64 },
  podium: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.88 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'solar-control curtain wall',
    slot: 'window',
    metallic: 0.17,
    roughness: 0.23,
  },
  garden: {
    localRef: 'palette:#ffffff',
    name: 'setback roof band planting',
    slot: 'roof',
    metallic: 0,
    roughness: 0.97,
  },
};
const tau = 2 * Math.PI;
const silver = [0.66, 0.7, 0.68],
  high = [0.72, 0.76, 0.73],
  stone = [0.54, 0.53, 0.48],
  roof = [0.43, 0.47, 0.43];
const glass = [0.158, 0.31, 0.34],
  atrium = [0.36, 0.52, 0.52],
  shade = [0.24, 0.28, 0.27],
  green = [0.23, 0.38, 0.22];
const tint = (c, f) => c.map((x) => x * f);
const wings = [
  { center: [-58.6, 0], r: [48.8, 37.5], height: 37.2, atrium: true, form: 0.52 },
  { center: [0.8, -9.7], r: [35.4, 33.5], height: 30.3, atrium: false, form: -0.29 },
  { center: [59.6, 3.7], r: [49.7, 35.9], height: 39.8, atrium: true, form: 0.95 },
];
function trace(w, a, y, scale) {
  const ab = 1 + 0.045 * Math.sin(3 * a + w.form) + 0.033 * Math.cos(2 * a - w.form);
  const drift = Math.max(0, y - 4.4) / w.height;
  return [
    w.center[0] + Math.cos(a) * w.r[0] * scale * ab + drift * 1.82,
    y,
    w.center[1] + Math.sin(a) * w.r[1] * scale * ab - drift * 1.3,
  ];
}
function plate(out, key, points, dir, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, x, i) => sum + x * dir[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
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
  else quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
function wing(out, w, sections, floors, tier) {
  const floorHeight = (w.height - 3.7) / floors,
    detail = tier !== 0;
  const flareAt = (j) => 1 + 0.012 * Math.sin(j * 0.63 + w.form);
  for (let i = 0; i < sections; i++) {
    const a = (i * tau) / sections,
      b = ((i + 1) * tau) / sections,
      m = (a + b) / 2;
    const d = [Math.cos(m), 0, Math.sin(m)];
    const t = (a, y, r) => trace(w, a, y, r);
    const strips = (name, y0, y1, x0, x1, c) =>
      plate(out, name, [t(a, y0, x0), t(b, y0, x0), t(b, y1, x1), t(a, y1, x1)], d, c);
    strips('podium', 0, 0.52, 0.96, 0.935, stone);
    strips('glass', 0.52, 3.7, 0.935, flareAt(0), tint(glass, 0.88));
    for (let j = 0; j < floors; j++) {
      const y0 = 3.7 + j * floorHeight,
        y1 = y0 + floorHeight;
      const flare = flareAt(j);
      const height = detail ? 0.56 : floorHeight * 0.19;
      strips(
        'floorline',
        y0,
        y0 + height,
        flare,
        flare + 0.008,
        tint(silver, 0.94 + 0.033 * (j % 4)),
      );
      strips(
        'glass',
        y0 + height,
        y1,
        flare + 0.008,
        flareAt(j + 1),
        tint(glass, 0.87 + 0.043 * ((i + j * 5) % 5)),
      );
    }
    if (detail) {
      const exterior = 1.026 + 0.005 * Math.sin(i * 0.8 + w.form);
      const interior = 0.982;
      const tangent = [-Math.sin(a), 0, Math.cos(a)];
      plate(
        out,
        'fins',
        [
          t(a, 3.8, interior),
          t(a, 3.8, exterior),
          t(a, w.height - 0.1, exterior),
          t(a, w.height - 0.1, interior),
        ],
        tangent,
        high,
      );
    }
    const upper = w.height;
    const span = w.atrium ? 0.49 : 0.28;
    plate(
      out,
      'floorline',
      [
        t(a, upper, flareAt(floors)),
        t(b, upper, flareAt(floors)),
        t(b, upper, 0.91),
        t(a, upper, 0.91),
      ],
      [0, 1, 0],
      silver,
    );
    const grass = w.atrium && Math.sin(m) > 0.28 && Math.sin(m) < 0.87;
    plate(
      out,
      grass ? 'garden' : 'roof',
      [t(a, upper, 0.91), t(b, upper, 0.91), t(b, upper, span), t(a, upper, span)],
      [0, 1, 0],
      grass ? tint(green, 0.84 + 0.086 * (i % 4)) : roof,
    );
    const peak = [w.center[0], upper + (w.atrium ? 0.72 : 0.18), w.center[1]];
    plate(
      out,
      w.atrium ? 'glass' : 'roof',
      [peak, t(a, upper, span), t(b, upper, span)],
      [0, 1, 0],
      w.atrium ? tint(atrium, 0.87 + 0.088 * (i % 3)) : roof,
    );
  }
}
function build(out, tier) {
  const cells = tier === 0 ? 12 : tier === 1 ? 32 : 60,
    floors = tier === 0 ? 3 : tier === 1 ? 7 : 9;
  for (const w of wings) wing(out, w, cells, floors, tier);
  box(out, 'podium', [-79, 0, 12], [78, 0.47, 35], stone);
  box(out, 'glass', [-33, 0.47, 17], [37, 6.28, 34], glass);
  box(out, 'floorline', [-35, 6.28, 16.5], [38, 6.84, 36.1], silver);
  box(out, 'fins', [-28, 3.3, 34.2], [31, 3.45, 34.42], shade);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
