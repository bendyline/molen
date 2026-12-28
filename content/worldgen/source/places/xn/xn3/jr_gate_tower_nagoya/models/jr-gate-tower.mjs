/** West office and hotel tower behind the lower Meieki-dori retail and bus-terminal wing. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.2 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.33, metallic: 0.12 },
};
const glass = [0.105, 0.174, 0.242];
const dark = [0.048, 0.076, 0.117];
const ice = [0.174, 0.251, 0.318];
const pale = [0.674, 0.719, 0.7];
const trim = [0.511, 0.586, 0.591];
const concrete = [0.534, 0.551, 0.53];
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
  const n = short ? Math.max(2, Math.round(division / 5)) : tier === 'district' ? Math.ceil(division * 0.61) : division;
  const locate = (a, b, t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
  for (let side = 0; side < 4; side++) {
    const a = corners[side],
      b = corners[(side + 1) % 4];
    const m = short ? 3 : tier === 'district' ? 6 : side % 2 === 0 ? 21 : 8;
    for (let floor = 0; floor < n; floor++) {
      const yLow = y0 + ((y1 - y0) * floor) / n,
        yHigh = y0 + ((y1 - y0) * (floor + 1)) / n;
      for (let bay = 0; bay < m; bay++) {
        const s = bay / m,
          t = (bay + 1) / m;
        const hue = floor % 12 === 1 ? ice : bay % 5 === 0 ? dark : glass;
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
    const nudge = (p) => [p[0] - (dz / length) * 0.014, p[1], p[2] + (dx / length) * 0.014];
    for (let i = 1; i < m; i++) {
      const s = (i - 0.042) / m,
        t = (i + 0.042) / m;
      face(
        out,
        'metal',
        [locate(a, b, s, y0), locate(a, b, t, y0), locate(a, b, t, y1), locate(a, b, s, y1)].map(
          nudge,
        ),
        i % 4 === 1 ? pale : trim,
      );
    }
    // Reserve horizontal mullions for the glazed terrace above the striped shops.
    if (y0 < 50 || y0 >= 67) continue;
    for (let i = 1; i < n; i++) {
      const y = y0 + (y1 - y0) * (i / n);
      const w = i % 5 === 0 ? 0.19 : 0.09;
      face(
        out,
        'metal',
        [
          locate(a, b, 0, y - w),
          locate(a, b, 1, y - w),
          locate(a, b, 1, y + w),
          locate(a, b, 0, y + w),
        ].map(nudge),
        i % 5 === 0 ? trim : dark,
      );
    }
  }
  box(out, 'metal', [x0 - 0.11, y1 - 0.41, z0 - 0.12], [x1 + 0.11, y1, z1 + 0.12], pale);
}

// Keep the notch beside the attached station hall on the back edge of
// OSM way 51080885. The shaft and retail block share this occupied base.
function westernTower(out, tier) {
  box(out, 'concrete', [-45.8, 0, -25.3], [48.8, 0.44, 27.1], concrete);
  box(out, 'concrete', [-45.8, 0, -32.1], [6.2, 0.43, -25.2], concrete);
  box(out, 'glass', [-45.4, 0.39, -31.9], [5.95, 67.1, -24.6], dark);
  box(out, 'roof', [-45.5, 67, -32], [6.05, 67.55, -24.4], trim);
  // The western podium faces the hall. Group its bands more sparsely in
  // the skyline silhouette, where only the crown and top of this wall read.
  const bands = tier === 'skyline' ? 2 : 10;
  for (let i = 0; i < bands; i++) {
    const y = 8.6 + (49.5 * i) / bands;
    box(out, 'metal', [-45.68, y, -32.08], [5.98, y + 2.14, -31.78], pale);
  }
  if (tier !== 'skyline')
    for (let i = 0; i < 8; i++) {
      const x = -44.1 + 6.82 * i;
      box(out, 'metal', [x, 0.43, -32.03], [x + 0.29, 64.5, -31.85], trim);
    }
  curtain(out, [-45.4, 0.4, -25, 48.2, 67, 2.5], tier, 15);
  curtain(out, [-39.8, 67, -24.9, 34.1, 109.7, 3.9], tier, 10);
  curtain(out, [-39.7, 109.7, -24.8, 34, 211.1, 3.7], tier, 21);
  box(out, 'metal', [-39.9, 109.1, -25.15], [34.2, 110.3, 4], dark);
  box(out, 'metal', [-29.5, 211, -22], [-7, 220, -8.5], trim);
  box(out, 'roof', [-6, 211, -19], [27.1, 215.9, -0.3], concrete);
  // Raised silver strips run continuously past the upper office floors.
  const count = tier === 'skyline' ? 5 : 42;
  const width = tier === 'skyline' ? 1.1 : 0.42;
  for (let i = 0; i <= count; i++) {
    const x = -39.6 + (73.5 * i) / count;
    for (const z of [-25.24, 3.55]) {
      if (tier === 'district') {
        const u = z > 0 ? z + 0.67 : z;
        const a = x - width / 2;
        const b = x + width / 2;
        const strip = [[a, 67, u], [b, 67, u], [b, 211.5, u], [a, 211.5, u]];
        face(out, 'metal', z > 0 ? strip : strip.reverse(), pale);
      } else {
        box(out, 'metal', [x - width / 2, 67, z], [x + width / 2, 211.5, z + 0.67], pale);
      }
    }
  }
  if (tier === 'skyline') return;
  for (const x of [-40.12, 33.86])
    for (let i = 1; i < 16; i++) {
      const z = -25 + (28.6 * i) / 16;
      if (tier === 'district') {
        const u = x < 0 ? x : x + 0.67;
        const strip = [[u, 67, z - 0.18], [u, 67, z + 0.18], [u, 211.48, z + 0.18], [u, 211.48, z - 0.18]];
        face(out, 'metal', x < 0 ? strip : strip.reverse(), pale);
      } else {
        box(out, 'metal', [x, 67, z - 0.18], [x + 0.67, 211.48, z + 0.18], pale);
      }
    }
}

function lowerWing(out, tier) {
  box(out, 'glass', [-44.9, 0.38, 2.1], [47.7, 7.25, 17.2], dark);
  for (const x of [-42, -28, -13.5, 0.9, 15.4, 29.9, 44.5])
    box(out, 'concrete', [x - 0.52, 0.4, 22.5], [x + 0.52, 7.1, 23.55], concrete);
  box(out, 'metal', [-45.8, 6.7, 16.9], [48.5, 7.4, 26.6], pale);
  curtain(out, [-45.1, 7.03, 1.9, 48.1, 50.4, 25.1], tier, 10);
  curtain(out, [-44.1, 50.4, 1.9, 48.4, 66.9, 24.6], tier, 4);
  curtain(out, [-39, 66.9, 3.5, 47.7, 76.1, 22.7], tier, 2);
  curtain(out, [-27.1, 76.1, 3.5, 45.7, 89.8, 19.7], tier, 3);
  box(out, 'roof', [-27.3, 89.55, 3.3], [45.9, 90, 19.9], concrete);
  box(out, 'metal', [-44.5, 66.48, 3.1], [48.6, 67.15, 25], trim);
  box(out, 'metal', [-38.8, 75.9, 4.2], [9.5, 76.8, 23.2], pale);
  // The light horizontal retail bands stop at a dark vertical recess.
  const count = tier === 'skyline' ? 4 : 10;
  for (let i = 0; i < count; i++) {
    const y = 7.9 + (42.2 * i) / count;
    const h = tier === 'skyline' ? 4.6 : 2.52;
    box(out, 'metal', [-45.58, y, 25], [10.1, y + h, 25.64], pale);
    box(out, 'metal', [16.5, y, 25], [48.48, y + h, 25.64], pale);
    if (tier === 'skyline') continue;
    box(out, 'metal', [-45.58, y, 2.8], [-44.9, y + h, 25.02], pale);
    box(out, 'metal', [47.98, y, 2.8], [48.48, y + h, 25.02], pale);
  }
  if (tier !== 'master') return;
  for (let i = 0; i < 8; i++) {
    const x = -42 + 10.7 * i;
    box(out, 'glass', [x, 0.42, 17.1], [x + 4.6, 5.4, 17.46], ice);
    box(out, 'metal', [x + 2.2, 0.42, 17.28], [x + 2.4, 5.5, 17.61], trim);
  }
  for (let i = 0; i < 36; i++) {
    const x = -38.25 + 1.35 * i;
    box(out, 'metal', [x, 76.62, 5.2], [x + 0.26, 77.55, 23.35], pale);
  }
}

function gateTower(out, tier) {
  westernTower(out, tier);
  lowerWing(out, tier);
}

export const buildMaster = layered(outward((out) => gateTower(out, 'master')));
export const buildDistrict = layered(outward((out) => gateTower(out, 'district')));
export const buildSkyline = layered(outward((out) => gateTower(out, 'skyline')));
