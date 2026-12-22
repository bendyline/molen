/** West office and hotel tower behind the lower Meieki-dori retail and bus-terminal wing. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.2 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.33, metallic: 0.12 },
};
const glass = [0.233, 0.378, 0.433];
const dark = [0.17, 0.289, 0.324];
const ice = [0.347, 0.492, 0.536];
const pale = [0.674, 0.719, 0.7];
const trim = [0.511, 0.586, 0.591];
const concrete = [0.534, 0.551, 0.53];
const lawn = [0.317, 0.416, 0.246];
const tint = (c, s) => c.map((v) => v * s);

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function curtain(out, bounds, tier, division) {
  const [x0, y0, z0, x1, y1, z1] = bounds;
  const corners = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  const short = tier === 'skyline';
  const n = short ? Math.max(2, Math.round(division / 3.6)) : division;
  const locate = (a, b, t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
  for (let side = 0; side < 4; side++) {
    const a = corners[side],
      b = corners[(side + 1) % 4];
    const m = short ? 3 : tier === 'district' ? 5 : side % 2 === 0 ? 19 : 15;
    for (let floor = 0; floor < n; floor++) {
      const yLow = y0 + ((y1 - y0) * floor) / n,
        yHigh = y0 + ((y1 - y0) * (floor + 1)) / n;
      for (let bay = 0; bay < m; bay++) {
        const s = bay / m,
          t = (bay + 1) / m;
        const hue = floor % 6 === 1 ? ice : bay % 5 === 0 ? dark : glass;
        const color = tint(hue, 0.92 + 0.047 * ((floor * 3 + bay * 5 + side) % 6));
        face(
          out,
          'glass',
          [
            locate(a, b, s, yLow),
            locate(a, b, t, yLow),
            locate(a, b, t, yHigh),
            locate(a, b, s, yHigh),
          ],
          color,
        );
      }
    }
    if (short) continue;
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    const nudge = (p) => [p[0] - (dz / length) * 0.058, p[1], p[2] + (dx / length) * 0.058];
    for (let i = 1; i < m; i++) {
      const s = (i - 0.035) / m,
        t = (i + 0.035) / m;
      face(
        out,
        'metal',
        [locate(a, b, s, y0), locate(a, b, t, y0), locate(a, b, t, y1), locate(a, b, s, y1)].map(
          nudge,
        ),
        i % 4 === 1 ? pale : trim,
      );
    }
    for (let i = 1; i < n; i++) {
      const y = y0 + (y1 - y0) * (i / n);
      const w = i % 5 === 0 ? 0.47 : 0.14;
      face(
        out,
        'metal',
        [
          locate(a, b, 0, y - w),
          locate(a, b, 1, y - w),
          locate(a, b, 1, y + w),
          locate(a, b, 0, y + w),
        ].map(nudge),
        i % 5 === 0 ? pale : trim,
      );
    }
  }
  box(out, 'metal', [x0 - 0.11, y1 - 0.41, z0 - 0.12], [x1 + 0.11, y1, z1 + 0.12], pale);
}

function westernTower(out, tier) {
  box(out, 'concrete', [-39.6, 0, -59.2], [38.3, 3.55, -7.9], concrete);
  curtain(out, [-38.7, 3.55, -58.1, 37.7, 78.8, 0.8], tier, 16);
  curtain(out, [-33.8, 78.8, -57.8, 36.1, 117.52, -6.4], tier, 8);
  curtain(out, [-34.82, 119.16, -58.5, 36.82, 206.7, -6], tier, 19);
  box(out, 'metal', [-34.55, 116.9, -58.32], [36.52, 119.17, -5.9], trim);
  curtain(out, [-28.7, 206.7, -52.3, 31.1, 211.1, -11.3], tier, 2);
  box(out, 'roof', [-27.5, 210.5, -51.3], [30.63, 211.1, -12.1], concrete);
  box(out, 'metal', [-22.1, 211.1, -49.7], [6.1, 220, -26.3], trim);
  box(out, 'roof', [-17.1, 211.1, -24.7], [19.6, 216.3, -14.4], tint(concrete, 0.86));
  for (const x of [-34.7, 35.8])
    box(out, 'metal', [x - 0.14, 120.1, -6.34], [x + 0.14, 206.76, -5.68], pale);
}

function lowerWing(out, tier) {
  box(out, 'concrete', [-50.4, 0, -10.8], [49.1, 0.38, 48.5], concrete);
  box(out, 'glass', [-48.8, 0.43, -7.6], [47.7, 6.2, 31.6], dark);
  for (const x of [-42, -28, -13.5, 0.9, 15.4, 29.9, 44.5])
    box(out, 'concrete', [x - 0.64, 0.38, 38.5], [x + 0.64, 7.01, 39.82], concrete);
  box(out, 'metal', [-50.1, 6.7, 31.6], [48, 7.4, 45.4], pale);
  curtain(out, [-48.23, 7.03, -10.3, 48.01, 35.9, 41.4], tier, 7);
  curtain(out, [-46.5, 36.84, -7.2, 48.85, 59.61, 39.8], tier, 5);
  curtain(out, [-44.24, 59.61, -7.5, 46.82, 75.1, 35.45], tier, 3);
  curtain(out, [-30.2, 75.1, -12.5, 46.51, 89.38, 30.8], tier, 3);
  box(out, 'roof', [-30.22, 89.35, -12.62], [46.7, 90, 31.12], concrete);
  box(out, 'metal', [-49, 35.89, -10.61], [48.21, 36.85, 43], pale);
  box(out, 'metal', [-46.78, 58.68, -7.65], [49.05, 60.05, 41.03], trim);
  box(out, 'glass', [-51.7, 65.28, 5.1], [-38.9, 71.21, 21.3], ice);
  box(out, 'metal', [-52.2, 70.9, 4.81], [-39.01, 71.52, 21.65], pale);
  if (tier === 'skyline') return;
  for (const x of [-31.5, -22.2, -12.9, -3.6]) {
    box(out, 'roof', [x, 75.08, 33.11], [x + 6, 75.32, 35.13], lawn);
  }
  for (let i = 0; i < 8; i++) {
    const x = -45.1 + 10.7 * i;
    box(out, 'glass', [x, 0.4, 31.62], [x + 4.6, 4.9, 31.86], ice);
  }
}

function gateTower(out, tier) {
  westernTower(out, tier);
  lowerWing(out, tier);
}

export const buildMaster = layered((out) => gateTower(out, 'master'));
export const buildDistrict = layered((out) => gateTower(out, 'district'));
export const buildSkyline = layered((out) => gateTower(out, 'skyline'));
