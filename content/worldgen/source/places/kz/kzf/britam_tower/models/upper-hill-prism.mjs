/** Britam's folded, narrowing curtain wall and helical architectural mast. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  mast: { graph: 'metal_painted', slot: 'trim', metallic: 0.35, roughness: 0.62 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.58 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.27, roughness: 0.68 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Britam green-blue solar glass',
    slot: 'window',
    metallic: 0.22,
    roughness: 0.24,
  },
};
const green = [0.21, 0.36, 0.39],
  blue = [0.18, 0.3, 0.35],
  gray = [0.48, 0.52, 0.52],
  light = [0.64, 0.7, 0.68];
const ground = [0.56, 0.55, 0.5],
  glass = [0.13, 0.27, 0.31];
const tint = (a, k) => a.map((v) => v * k);
const low = [
  [-18, -16],
  [18, -16],
  [19, 12],
  [3.5, 18.4],
  [-15, 15],
  [-19.4, 7],
];
const high = [
  [-7.3, -5.1, 117.8],
  [5.4, -6.15, 122.5],
  [10.3, 0.71, 127.5],
  [0.91, 6.4, 133.1],
  [-6.7, 3.75, 129.4],
  [-8.2, -0.91, 124.3],
];
const z = 0.53,
  x = 0.92;
const mix = (a, b, u) => a + (b - a) * u;
function at(i, t) {
  const [cx, cz] = low[i],
    [rx, rz, top] = high[i];
  const glue = t * (0.8 + 0.2 * t);
  const topShape = Math.max(0, (t - 0.78) / 0.22);
  return [mix(cx, rx, glue), 7.3 + 112 * t + (top - 119.3) * topShape, mix(cz, rz, glue)];
}
function prism(out, tier) {
  const n = [13, 23, 32][tier],
    sideTint = [0.92, 1.04, 0.94, 1.12, 0.96, 0.84];
  for (let side = 0; side < low.length; side++) {
    const next = (side + 1) % low.length;
    const face = (a, b) => [at(next, a), at(side, a), at(side, b), at(next, b)];
    const panelBrightness = sideTint[side];
    for (let j = 0; j < n; j++) {
      const a = j / n,
        b = (j + 1) / n,
        panel = face(a, b);
      const nrm = normalFor(...panel.slice(0, 3));
      const color = tint(
        side === 2 || side === 4 ? green : blue,
        panelBrightness * (0.94 + 0.025 * (j % 5)),
      );
      quad(out, 'glass', panel, nrm, color);
      if (tier === 0) continue;
      const wash = (v, amount) => v.map((k, i) => k + (i === 1 ? 0 : nrm[i] * amount));
      const belt = face(a, a + 0.055 / n).map((v) => wash(v, 0.044));
      quad(out, 'trim', belt, normalFor(...belt.slice(0, 3)), tint(gray, 0.73));
      if (tier < 2) continue;
      const r = Math.ceil(Math.hypot(panel[0][0] - panel[1][0], panel[0][2] - panel[1][2]) / 3.9);
      const shift = (p, q, t) =>
        wash(
          p.map((v, i) => mix(v, q[i], t)),
          0.07,
        );
      for (let k = 0; k < r; k++) {
        const s = (k + 0.15) / r,
          u = s + 0.014 / r;
        const f = [
          shift(panel[0], panel[1], s),
          shift(panel[0], panel[1], u),
          shift(panel[3], panel[2], u),
          shift(panel[3], panel[2], s),
        ];
        quad(out, 'trim', f, normalFor(...f.slice(0, 3)), gray);
      }
    }
  }
  const center = [x, 128.7, z];
  for (let i = 0; i < low.length; i++) {
    const ps = [at((i + 1) % low.length, 1), at(i, 1), center];
    if (normalFor(...ps)[1] < 0) ps.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      ps,
      normalFor(...ps),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      gray,
    );
  }
}
function mast(out, tier) {
  const base = 133.1,
    top = 200.1,
    n = [12, 30, 78][tier];
  box(out, 'mast', [x - 0.74, 127.5, z - 0.74], [x + 0.74, 133.2, z + 0.74], gray);
  tube(out, 'mast', [x, base, z], [x, 193, z], [0.41, 0.35, 0.32][tier], gray, [4, 6, 8][tier]);
  tube(out, 'mast', [x, 192.7, z], [x, top, z], [0.24, 0.2, 0.18][tier], light, [4, 6, 8][tier]);
  for (const side of tier === 0 ? [0] : [0, Math.PI]) {
    const positions = Array.from({ length: n + 1 }, (_, i) => {
      const r = i / n,
        a = side + 5 * Math.PI * r;
      const width = 1.09 - 0.63 * r;
      return [x + Math.cos(a) * width, base + 63.8 * r, z + Math.sin(a) * width];
    });
    tubePath(out, 'mast', positions, [0.13, 0.11, 0.09][tier], light, [3, 4, 6][tier]);
  }
}
function plinth(out, tier) {
  // The sloping grade crosses the low podium. Keep every surface within the
  // retained tower outline and let the independently mapped parkade stand apart.
  box(out, 'base', [-19.55, -3.6, -19.55], [19.55, 0.25, 19.55], ground);
  box(out, 'glass', [-17.75, 0.25, -16.65], [17.84, 13.78, 18.9], glass);
  box(out, 'roof', [-19.35, 13.76, -18.83], [19.35, 14.63, 19.45], gray);
  box(out, 'glass', [-15.2, 0.25, 17.5], [16.22, 8.18, 19.58], tint(green, 0.91));
  box(out, 'roof', [-16.4, 8.13, 18.45], [17.2, 8.58, 19.92], light);
  if (tier === 0) return;
  for (const x of [-14.5, -8.45, -1.95, 4.74, 11.1, 15.6]) {
    box(out, 'trim', [x - 0.21, 0.25, 19.58], [x + 0.21, 8.15, 19.78], gray);
  }
}
function build(out, tier) {
  plinth(out, tier);
  prism(out, tier);
  mast(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
