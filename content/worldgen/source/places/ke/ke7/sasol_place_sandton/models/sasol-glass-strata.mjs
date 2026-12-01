/** Interlocking Sandton office wings with rounded curtain walls and slate base. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  slate: { graph: 'slate', slot: 'foundation', metallic: 0, roughness: 0.88 },
  floorband: { graph: 'metal_painted', slot: 'wall', metallic: 0.22, roughness: 0.64 },
  reveals: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.57 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.87 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'blue-gray reflective glazing',
    slot: 'window',
    metallic: 0.23,
    roughness: 0.24,
  },
};
const tau = 2 * Math.PI;
const slate = [0.31, 0.32, 0.3],
  spandrel = [0.091, 0.128, 0.144],
  silver = [0.44, 0.49, 0.49];
const glass = [0.14, 0.29, 0.35],
  azure = [0.23, 0.37, 0.4],
  roof = [0.45, 0.48, 0.47];
const tint = (c, f) => c.map((v) => v * f);
const wings = [
  { center: [-37, -3.8], rx: 54.5, rz: 32.6, y: 44.2, shift: 0.85, phase: -0.4 },
  { center: [34.8, 4.5], rx: 55.6, rz: 28.1, y: 47, shift: -0.65, phase: 0.77 },
];
function point(wing, a, y, r) {
  const { center, rx, rz, shift, phase } = wing;
  const t = y / 47;
  const bias = 1 + 0.13 * Math.cos(3 * a + phase) + 0.04 * Math.sin(5 * a + phase);
  return [
    center[0] + r * (rx * Math.cos(a) + 8.0 * Math.sin(a) * shift) * bias + t * 6.4 * shift,
    y,
    center[1] + r * (rz * Math.sin(a) - 8.1 * Math.cos(a) * shift) * bias - t * 1.6,
  ];
}
function face(out, key, points, dir, c) {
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
      c,
    );
  else quad(out, key, p, normalFor(...p.slice(0, 3)), c);
}
function modelWing(out, wing, sides, levels, tier) {
  const base = 5.25,
    mid = 7.8,
    max = wing.y;
  const flareAt = (j) => 1 + 0.014 * Math.sin(j * 0.81 + wing.phase);
  for (let i = 0; i < sides; i++) {
    const a = (i * tau) / sides,
      b = ((i + 1) * tau) / sides,
      m = (a + b) / 2;
    const d = [Math.cos(m), 0, Math.sin(m)];
    const q = (a, y, r) => point(wing, a, y, r);
    const belt = (surface, y0, y1, r0, r1, shade) =>
      face(out, surface, [q(a, y0, r0), q(b, y0, r0), q(b, y1, r1), q(a, y1, r1)], d, shade);
    const front = Math.sin(m) > 0.12;
    belt('slate', 0, base, 0.935, 0.935, tint(slate, 0.86 + 0.037 * (i % 7)));
    belt('glazing', base, mid, 0.935, flareAt(0), tint(glass, 0.83 + 0.04 * (i % 4)));
    for (let j = 0; j < levels; j++) {
      const y0 = mid + (j * (max - mid)) / levels,
        y1 = mid + ((j + 1) * (max - mid)) / levels;
      const flare = flareAt(j);
      const ratio = Math.sin(m) < -0.45 ? 0.83 : front ? 0.71 : 0.5;
      const glassUpper = y0 + (y1 - y0) * ratio;
      belt(
        'glazing',
        y0,
        glassUpper,
        flare,
        flare + 0.002,
        tint(j % 4 === 1 ? azure : glass, 0.88 + 0.064 * ((i * 7 + j * 5) % 5)),
      );
      belt(
        'floorband',
        glassUpper,
        y1,
        flare + 0.002,
        flareAt(j + 1),
        tint(spandrel, 0.92 + 0.06 * (i % 3)),
      );
      if (tier !== 0 && i % 3 === 0) {
        const h = a + 0.00185;
        face(
          out,
          'reveals',
          [
            q(a, y0, flare + 0.0028),
            q(h, y0, flare + 0.0028),
            q(h, glassUpper, flare + 0.0048),
            q(a, glassUpper, flare + 0.0048),
          ],
          d,
          silver,
        );
      }
    }
    face(
      out,
      'floorband',
      [q(a, max, flareAt(levels)), q(b, max, flareAt(levels)), q(b, max, 0.94), q(a, max, 0.94)],
      [0, 1, 0],
      silver,
    );
    face(
      out,
      'roof',
      [
        [wing.center[0] + wing.shift * 6.4, max, wing.center[1] - 1.6],
        q(a, max, 0.94),
        q(b, max, 0.94),
      ],
      [0, 1, 0],
      roof,
    );
    if (tier !== 0) {
      belt('reveals', base - 0.09, base + 0.07, 0.943, 0.943, silver);
      belt('reveals', max - 0.2, max, flareAt(levels) + 0.001, flareAt(levels) + 0.001, silver);
    }
  }
}
function build(out, tier) {
  const panels = tier === 0 ? 14 : tier === 1 ? 34 : 68,
    levels = tier === 0 ? 4 : tier === 1 ? 8 : 10;
  for (const w of wings) modelWing(out, w, panels, levels, tier);
  box(out, 'slate', [-58, 0, 16], [47, 0.46, 39], tint(slate, 1.25));
  box(out, 'glazing', [-27, 0.46, 14], [27.6, 8.15, 30.7], glass);
  box(out, 'floorband', [-29, 8.15, 13.8], [29, 8.89, 31.95], spandrel);
  box(out, 'reveals', [-29.5, 8.86, 29.89], [29.5, 9.15, 31.96], silver);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
