/** Low Azcapotzalco arena envelope, metal folds and exterior screen. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.84 },
  apron: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.87 },
  sheets: { graph: 'metal_painted', slot: 'wall', metallic: 0.3, roughness: 0.55 },
  fins: { graph: 'metal_painted', slot: 'trim', metallic: 0.29, roughness: 0.65 },
  glazing: {
    localRef: 'palette:#ffffff',
    name: 'plaza glazing',
    slot: 'window',
    metallic: 0.18,
    roughness: 0.26,
  },
  led: {
    localRef: 'palette:#ffffff',
    name: 'unlit exterior LED surface',
    slot: 'wall',
    metallic: 0.19,
    roughness: 0.57,
  },
};
const tau = 2 * Math.PI;
const pale = [0.7, 0.73, 0.72],
  gray = [0.52, 0.57, 0.57],
  concrete = [0.49, 0.48, 0.45],
  trim = [0.44, 0.5, 0.51];
const bronze = [0.37, 0.3, 0.23];
const window = [0.15, 0.31, 0.35],
  screen = [0.07, 0.095, 0.11];
const tint = (color, f) => color.map((v) => v * f);
const loftPoints = [
  [89, 0],
  [84, 35],
  [62, 64],
  [34, 77],
  [0, 81],
  [-37, 78],
  [-66, 62],
  [-87, 32],
  [-93, -2],
  [-88, -35],
  [-68, -63],
  [-38, -76],
  [0, -81],
  [39, -77],
  [69, -61],
  [85, -33],
];
function shape(s) {
  const k = Math.min(loftPoints.length - 1, Math.floor(s)),
    t = s - k;
  const a = loftPoints[k],
    b = loftPoints[(k + 1) % loftPoints.length];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
function point(steps, i, height, scale) {
  const [x, z] = shape((i * loftPoints.length) / steps);
  return [x * scale, height, z * scale];
}
function face(out, key, points, want, color) {
  const n = normalFor(...points.slice(0, 3));
  const p = n.reduce((sum, v, j) => sum + v * want[j], 0) >= 0 ? points : [...points].reverse();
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
function shell(out, steps, detail) {
  const apex = [3.8, 45, -8.2];
  for (let i = 0; i < steps; i++) {
    const a = (i * tau) / steps,
      b = ((i + 1) * tau) / steps,
      m = (a + b) / 2;
    const facing = [Math.cos(m), 0, Math.sin(m)];
    const front = Math.sin(m) > 0.34;
    const renderScreen = Math.sin(m) > -0.24 && Math.cos(m) > -0.57;
    const q = (j, h, r) => point(steps, j, h, r);
    const ring = (key, y0, r0, y1, r1, color) =>
      face(
        out,
        key,
        [q(i, y0, r0), q(i + 1, y0, r0), q(i + 1, y1, r1), q(i, y1, r1)],
        facing,
        color,
      );
    const cap = (key, a0, b0, a1, b1, color) => face(out, key, [a0, b0, b1, a1], [0, 1, 0], color);
    ring('apron', 0, 1.075, 2.08, 1.075, concrete);
    cap(
      'apron',
      q(i, 2.08, 1.075),
      q(i + 1, 2.08, 1.075),
      q(i, 2.08, 0.95),
      q(i + 1, 2.08, 0.95),
      tint(concrete, 1.06),
    );
    ring(
      front ? 'glazing' : 'sheets',
      2.08,
      0.948,
      11.65,
      0.962,
      front ? tint(window, 0.86 + 0.052 * (i % 6)) : tint(gray, 0.85 + 0.035 * (i % 5)),
    );
    ring('sheets', 11.65, 0.962, 15.55, 1.013, gray);
    ring(
      renderScreen ? 'led' : 'sheets',
      15.55,
      1.013,
      26.25,
      1.025,
      renderScreen ? tint(screen, 0.88 + 0.052 * (i % 5)) : tint(pale, 0.86 + 0.043 * (i % 4)),
    );
    ring('fins', 26.25, 1.025, 27.95, 1.014, tint(pale, 0.91));
    const eaveA = 30.7 + 4.7 * Math.sin(a) + 0.9 * Math.sin(2 * a);
    const eaveB = 30.7 + 4.7 * Math.sin(b) + 0.9 * Math.sin(2 * b);
    const flare = (t) => 1.046 + Math.max(0, Math.sin(t)) * 0.066;
    const lipA = q(i, eaveA, flare(a)),
      lipB = q(i + 1, eaveB, flare(b));
    const midA = q(i, 39.1 + 1.65 * Math.sin(a), 0.82),
      midB = q(i + 1, 39.1 + 1.65 * Math.sin(b), 0.82);
    const deckA = q(i, 43.1 + 0.7 * Math.sin(a), 0.59),
      deckB = q(i + 1, 43.1 + 0.7 * Math.sin(b), 0.59);
    face(
      out,
      'sheets',
      [q(i, 27.95, 1.014), q(i + 1, 27.95, 1.014), lipB, lipA],
      facing,
      tint(front ? bronze : gray, 0.93 + 0.036 * (i % 4)),
    );
    cap(
      front ? 'sheets' : 'roof',
      lipA,
      lipB,
      midA,
      midB,
      tint(front ? bronze : pale, 0.87 + 0.047 * (i % 4)),
    );
    cap('roof', midA, midB, deckA, deckB, tint(pale, 0.99 + 0.024 * (i % 3)));
    face(out, 'roof', [apex, deckA, deckB], [0, 1, 0], tint(pale, 0.96 + 0.02 * (i % 4)));
    if (detail) {
      const seamA = q(i, 26.43, 1.027),
        seamB = q(i + 1, 26.43, 1.027);
      const raised = (p) => [p[0], p[1] + 0.12, p[2]];
      face(out, 'fins', [seamA, seamB, raised(seamB), raised(seamA)], facing, trim);
      if (front) {
        const j = i + 0.026;
        face(
          out,
          'fins',
          [q(i, 2.08, 0.95), q(j, 2.08, 0.95), q(j, 11.65, 0.964), q(i, 11.65, 0.964)],
          facing,
          trim,
        );
      }
    }
  }
  box(out, 'apron', [-64, 0, 65], [61, 0.72, 100], concrete);
  box(out, 'apron', [-61, 0.72, 80], [59, 1.36, 96], tint(concrete, 1.06));
  box(out, 'apron', [-58, 1.36, 79], [56, 2.08, 91.5], tint(concrete, 1.13));
}
export const buildSkyline = (out) => shell(out, 24, false);
export const buildDistrict = (out) => shell(out, 56, true);
export const buildMaster = (out) => shell(out, 112, true);
