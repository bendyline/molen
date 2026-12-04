/** Pabellón M high-rise, glazed public podium and adjacent symphonic vault. */
import {
  beam,
  chamferedRectangle,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.8 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.58 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.64 },
  glass: {
    slot: 'window',
    localRef: 'palette:#506f83',
    name: 'Tinted glazed office shaft and foyer',
    roughness: 0.37,
  },
};
const stone = rgb('adb0a7'),
  light = rgb('c3c4bc'),
  blue = rgb('526a7e');
const tint = rgb('617f8d'),
  deep = rgb('384b5b'),
  silver = rgb('9caaa8');
const roof = rgb('9caaae'),
  deck = rgb('838d8a'),
  darkerRoof = rgb('738e95');

function facade(out, detail) {
  const section = [
    [21.7, 45.5, 39.2, 1.18, 0, -2.3],
    [57.7, 44.9, 38.9, 1.12, -0.05, -2.2],
    [118.3, 42.3, 38.8, 1.4, -1.1, -2.9],
    [181.1, 41.15, 37.65, 1.13, -1.7, -3.4],
    [201.8, 40.7, 34.8, 1.1, -1.9, -4.07],
    [206.65, 38.8, 32.7, 1.16, -1.9, -4.2],
  ];
  const ring = ([y, w, d, ch, x, z]) => chamferedRectangle(x, y, z, w, d, ch);
  const rings = section.map(ring);
  loft(out, 'glass', rings, blue);
  const tops = section.at(-1),
    [, w, d, ch, x, z] = tops;
  loft(out, 'trim', [ring(tops), ring([207.6, w + 0.38, d + 0.42, ch, x, z])], deep);
  const spacing = [26, 9.8, 4.5, 4.01][detail];
  for (let y = 30.2; y < 205.8; y += spacing) {
    const i = section.findIndex((row) => row[0] > y);
    if (i < 1) continue;
    const lo = section[i - 1],
      hi = section[i],
      f = (y - lo[0]) / (hi[0] - lo[0]);
    const [, w, d, ch, x, z] = lo.map((v, j) => v + (hi[j] - v) * f);
    loft(
      out,
      'trim',
      [
        ring([y - 0.035, w + 0.37, d + 0.37, ch, x, z]),
        ring([y + 0.035, w + 0.37, d + 0.37, ch, x, z]),
      ],
      deep,
    );
  }
  if (detail === 0) return;
  const count = [0, 2, 4, 7][detail];
  for (const edge of [1, 3, 5, 7]) {
    const j = (edge + 1) % 8;
    const a = rings[0][edge],
      b = rings[0][j];
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      n = Math.hypot(dx, dz);
    const normal = [-dz / n, dx / n];
    for (let k = 1; k <= count; k++) {
      const f = k / (count + 1);
      const pts = rings.map((r) => {
        const a = r[edge],
          b = r[j];
        return [
          a[0] + (b[0] - a[0]) * f + normal[0] * 0.23,
          a[1],
          a[2] + (b[2] - a[2]) * f + normal[1] * 0.23,
        ];
      });
      for (let i = 1; i < pts.length; i++)
        beam(out, 'trim', pts[i - 1], pts[i], 0.12, 0.12, k % 2 === 0 ? silver : deep);
    }
  }
}

function auditorium(out, detail) {
  const center = [59, -36.3],
    side = [30.5, 23.1];
  const levels = [
    [10.6, 1],
    [14.1, 1],
    [24.0, 0.97],
    [32.4, 0.86],
    [38.2, 0.62],
    [41.0, 0.36],
    [41.45, 0.06],
  ];
  const angles = [12, 20, 30, 42][detail];
  const p = (i, y, ratio) => [
    center[0] + Math.cos((-i * Math.PI * 2) / angles) * side[0] * ratio,
    y,
    center[1] + Math.sin((-i * Math.PI * 2) / angles) * side[1] * ratio,
  ];
  const rings = levels.map(([y, ratio]) =>
    Array.from({ length: angles }, (_, i) => p(i, y, ratio)),
  );
  loft(out, 'glass', rings.slice(0, 3), deep, { cap: false });
  loft(out, 'roof', rings.slice(2), roof, { cap: true });
  if (detail >= 2) {
    for (let i = 0; i < angles; i += 2) {
      for (let j = 3; j < levels.length; j++) {
        const [y0, f0] = levels[j - 1],
          [y1, f1] = levels[j];
        const a = p(i, y0 + 0.1, f0 + 0.008),
          b = p(i, y1 + 0.1, f1 + 0.008);
        beam(out, 'trim', a, b, 0.076, 0.1, darkerRoof);
      }
    }
  }
  box(out, 'glass', [39.1, 5.8, -22.75], [78.9, 13.95, -10.8], tint);
  box(out, 'trim', [37.2, 13.92, -23], [81.3, 14.65, -7.7], silver);
  for (const x of [39.9, 49.5, 59.1, 68.6, 78.6])
    box(out, 'concrete', [x - 0.33, 5.5, -11.13], [x + 0.33, 14.08, -10.44], light);
}

function podium(out, detail) {
  box(out, 'footing', [-35, -3.5, -52], [89, 0.18, 28.1], stone);
  box(out, 'glass', [-33, 0.18, -50.8], [88.1, 8.41, 26], deep);
  box(out, 'glass', [-31.6, 8.35, -47.4], [87.7, 14.6, 25], tint);
  box(out, 'concrete', [-32.8, 14.45, -45.8], [31.9, 21.9, 25.85], light);
  box(out, 'concrete', [28.1, 14.48, -50.8], [86.5, 18.2, 20.28], stone);
  box(out, 'roof', [-33.38, 21.65, -46.2], [32.55, 22.27, 26.41], deck);
  for (const y of [5.1, 10.35, 14.55]) {
    box(out, 'trim', [-33.5, y - 0.11, 25.9], [88.4, y + 0.13, 26.42], silver);
  }
  if (detail > 0)
    for (let x = -30; x < 87; x += 6.15)
      box(out, 'trim', [x - 0.12, 0.28, 26.14], [x + 0.12, 14.56, 26.33], silver);
  if (detail >= 2)
    for (let x = -28; x < 31; x += 6.7)
      box(out, 'glass', [x - 0.17, 14.68, 25.87], [x + 5.48, 18.44, 26.02], blue);
}

function build(out, detail) {
  podium(out, detail);
  facade(out, detail);
  auditorium(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
