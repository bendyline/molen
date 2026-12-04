/** Original medium-fi exterior of the Habib Bank Plaza tower. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.57 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque office window glazing',
    roughness: 0.43,
  },
};
const pale = rgb('d2cbc0');
const concrete = rgb('b7b1a7');
const deep = rgb('655f58');
const trim = rgb('7b8079');
const shade = rgb('4d6267');
const tints = ['556668', '526063', '636d6a', '596b71', '687878'].map(rgb);
const beige = rgb('afa591');
const roof = rgb('858279');

const podiumTop = 8.95;
const studyTop = 101;
const architecturalTop = 95.5;
const towerRiseScale = (architecturalTop - podiumTop) / (studyTop - podiumTop);

function towerHeight(y) {
  return y <= podiumTop ? y : podiumTop + (y - podiumTop) * towerRiseScale;
}

function towerBox(out, slot, lower, upper, color) {
  const resize = ([x, y, z]) => [x, towerHeight(y), z];
  box(out, slot, resize(lower), resize(upper), color);
}

function band(out, slot, y0, y1, rx, rz, sides, tint) {
  loft(
    out,
    slot,
    [
      radialRing(towerHeight(y0), rx, rz, sides, [0, -1.5]),
      radialRing(towerHeight(y1), rx, rz, sides, [0, -1.5]),
    ],
    tint,
  );
}

function quad(out, slot, points, tint) {
  for (const ids of [
    [0, 1, 2],
    [0, 2, 3],
  ]) {
    const panel = ids.map((i) => points[i]);
    out.addTriangle(
      slot,
      'palette:#ffffff',
      panel,
      normalFor(...panel),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tint,
    );
  }
}

function towerBays(out, detail) {
  const n = [12, 19, 27, 34][detail];
  const rows = [6, 11, 22, 22][detail];
  band(out, 'stone', 8.15, 92.9, 14.32, 13.22, n, deep);
  const point = (t, y, r) => [
    15.95 * r * Math.sin(t),
    towerHeight(y),
    -1.5 + 14.9 * r * Math.cos(t),
  ];
  const step = (Math.PI * 2) / n;
  for (let side = 0; side < n; side++) {
    const mid = (side + 0.35) * step;
    for (let row = 0; row < rows; row++) {
      const low = 9.0 + (82.0 * row) / rows;
      const high = 9.0 + (82.0 * (row + 1)) / rows;
      const bottom = low + (detail >= 2 ? 0.6 : 1.1);
      const top = high - (detail >= 2 ? 0.54 : 0.66);
      const u = mid - step / 2,
        v = mid + step / 2;
      const a = point(u, low, 1),
        b = point(v, low, 1),
        c = point(v, high, 1),
        d = point(u, high, 1);
      const inner = detail === 0 ? 0.96 : 0.93;
      const g0 = point(mid - step * 0.25, bottom, inner),
        g1 = point(mid + step * 0.25, bottom, inner);
      const g2 = point(mid + step * 0.32, top, inner),
        g3 = point(mid - step * 0.32, top, inner);
      const faceColor = tints[(side + Math.floor(row / 3)) % tints.length];
      if (detail === 0) {
        quad(out, 'stone', [a, b, c, d], pale);
        const f0 = point(mid - step * 0.24, bottom, 1.04),
          f1 = point(mid + step * 0.24, bottom, 1.04);
        const f2 = point(mid + step * 0.3, top, 1.04),
          f3 = point(mid - step * 0.3, top, 1.04);
        quad(out, 'glass', [f0, f1, f2, f3], faceColor);
      } else {
        quad(out, 'stone', [a, b, g1, g0], beige);
        quad(out, 'stone', [b, c, g2, g1], concrete);
        quad(out, 'stone', [c, d, g3, g2], pale);
        quad(out, 'stone', [d, a, g0, g3], pale);
        quad(out, 'glass', [g0, g1, g2, g3], faceColor);
        if (detail === 3 && side % 2 === 0)
          beam(
            out,
            'metal',
            point(mid, bottom, inner + 0.002),
            point(mid, top, inner + 0.002),
            0.081,
            0.055,
            trim,
          );
      }
    }
  }
}

function buildHabib(out, detail) {
  const n = [12, 19, 27, 34][detail];
  const podium = (y, w, d) => chamferedRectangle(0, y, 0, w, d, 1.26);
  loft(out, 'stone', [podium(-0.6, 46, 34), podium(1.15, 46, 34)], beige);
  loft(out, 'stone', [podium(1.1, 40, 29), podium(7, 40, 29)], concrete);
  loft(out, 'metal', [podium(6.95, 42, 30), podium(7.66, 42, 30)], deep);
  loft(out, 'stone', [podium(7.65, 42, 30), podium(8.95, 41, 29.6)], pale);
  box(out, 'glass', [-15.85, 1.22, 14.36], [15.85, 6.64, 14.65], shade);
  for (const x of [-13, -8.7, -4.35, 0, 4.35, 8.7, 13]) {
    box(out, 'stone', [x - 0.24, 1.21, 14.52], [x + 0.24, 6.84, 15.28], pale);
  }
  box(out, 'stone', [-8.35, -0.25, 13.68], [8.35, 0.51, 17.53], beige);
  box(out, 'stone', [-7.81, 0.46, 13.61], [7.81, 1.12, 16.5], pale);
  towerBays(out, detail);
  band(out, 'stone', 91, 93.42, 16.05, 15.04, n, pale);
  band(out, 'metal', 93.4, 94.48, 16.19, 15.14, n, deep);
  band(out, 'stone', 94.48, 96.0, 16.1, 15.09, n, pale);
  band(out, 'metal', 95.98, 96.68, 16.15, 15.16, n, deep);
  band(out, 'roof', 96.66, 97.45, 15.81, 14.78, n, roof);
  towerBox(out, 'stone', [-17.85, 7.8, -8.25], [-12.63, 97.63, 6.45], pale);
  towerBox(out, 'metal', [-17.9, 8.26, -5.53], [-17.79, 96.9, 3.46], deep);
  towerBox(out, 'stone', [-18.15, 94.93, -8.77], [-10.86, 101.0, 7.03], pale);
  towerBox(out, 'metal', [-18.21, 97.75, -8.31], [-10.98, 98.68, 7.14], deep);
  towerBox(out, 'roof', [-13.7, 96.82, -11.2], [8.4, 98.82, 6.86], roof);
  if (detail >= 2) {
    for (let i = 0; i < 22; i++) {
      const y = 9.2 + i * 3.73;
      towerBox(out, 'metal', [-17.99, y, -3.2], [-17.85, y + 0.29, 1.42], trim);
    }
    towerBox(out, 'stone', [-18.28, 8, -5.41], [-17.9, 96.71, -4.88], pale);
    towerBox(out, 'stone', [-18.29, 8, 2.89], [-17.9, 96.71, 3.44], pale);
  }
}

export const buildSkyline = (out) => buildHabib(out, 0);
export const buildDistrict = (out) => buildHabib(out, 1);
export const buildStreet = (out) => buildHabib(out, 2);
export const buildCloseup = (out) => buildHabib(out, 3);
