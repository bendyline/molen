/** The restored Darul Aman state palace and its raised northern arrival. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.87, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.82, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.82, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.65, metallic: 0.19 },
  glass: {
    slot: 'window',
    localRef: 'palette:#5f695e',
    name: 'Palace windows',
    roughness: 0.53,
    metallic: 0.13,
  },
  door: {
    slot: 'door',
    localRef: 'palette:#68523d',
    name: 'Timber entrance',
    roughness: 0.73,
    metallic: 0,
  },
};
const stone = [0.58, 0.55, 0.46],
  pale = [0.75, 0.71, 0.58],
  white = [0.86, 0.82, 0.68],
  shade = [0.29, 0.31, 0.27],
  timber = [0.32, 0.25, 0.18];
const slate = [
  [0.33, 0.37, 0.38],
  [0.37, 0.41, 0.41],
  [0.4, 0.43, 0.42],
];
function face(out, s, p, c) {
  quad(out, s, p, normalFor(...p.slice(0, 3)), c);
}
function pavilion(out, x, z, tier) {
  const n = tier === 2 ? 24 : tier === 1 ? 12 : 6;
  loft(
    out,
    'plaster',
    [chamferedRectangle(x, 19.7, z, 16.8, 15.5, 1), chamferedRectangle(x, 24.1, z, 16.8, 15.5, 1)],
    pale,
  );
  loft(
    out,
    'trim',
    [
      chamferedRectangle(x, 23.68, z, 17.65, 16.15, 1),
      chamferedRectangle(x, 24.28, z, 17.65, 16.15, 1),
    ],
    white,
  );
  const panels = [24.2, 25.05, 27.25, 29.3, 31.32, 32.3];
  const rx = [7.5, 7.4, 6.77, 5.96, 4.0, 1.4],
    rz = [6.72, 6.7, 6.14, 5.48, 3.67, 1.31];
  const rows = tier === 0 ? [0, 2, 4, 5] : [0, 1, 2, 3, 4, 5];
  const rings = rows.map((i) => radialRing(panels[i], rx[i], rz[i], n, [x, z], Math.PI / 8));
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      face(
        out,
        'roof',
        [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]],
        slate[(i + j) % slate.length],
      );
    }
  loft(
    out,
    'roof',
    [radialRing(32.29, 1.47, 1.32, n, [x, z]), radialRing(33, 1.13, 1.0, n, [x, z])],
    slate[0],
  );
  if (tier === 0) return;
  for (const side of [-1, 1])
    for (const offset of [-4.9, 0, 4.9]) {
      const y = 21.05,
        faceZ = z + side * 7.76,
        px = x + offset;
      const a = side > 0 ? faceZ : faceZ - 0.14,
        b = side > 0 ? faceZ + 0.14 : faceZ;
      box(out, 'glass', [px - 0.65, y, a], [px + 0.65, 23.0, b], shade);
    }
}
function window(out, x, y, z, tier, arched) {
  const w = arched ? 1.55 : 1.19,
    h = arched ? 3.28 : 2.5;
  const s = Math.sign(z);
  const p = (a, b, l = 0) => [x + a, y + b, z + s * l];
  const draw = (m, q, c) => face(out, m, s > 0 ? q : q.reverse(), c);
  const steps = tier === 2 ? 8 : 4;
  if (!arched) {
    draw('glass', [p(-w, 0, 0.02), p(w, 0, 0.02), p(w, h, 0.02), p(-w, h, 0.02)], shade);
  } else {
    for (let j = 0; j < steps; j++) {
      const a = -Math.PI / 2 + (j * Math.PI) / steps,
        b = a + Math.PI / steps;
      const px = w * Math.sin(a),
        qx = w * Math.sin(b);
      draw(
        'glass',
        [
          p(px, 0, 0.016),
          p(qx, 0, 0.016),
          p(qx, h + w * 0.58 * Math.cos(b), 0.016),
          p(px, h + w * 0.58 * Math.cos(a), 0.016),
        ],
        shade,
      );
    }
  }
  if (tier === 1) return;
  for (const t of [-1, 1]) {
    const u = t * w;
    draw(
      'trim',
      [p(u - 0.13, 0, 0.04), p(u + 0.13, 0, 0.04), p(u + 0.13, h, 0.04), p(u - 0.13, h, 0.04)],
      white,
    );
  }
  if (arched) {
    const arch = Array.from({ length: steps + 1 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / steps;
      return p(w * Math.sin(a), h + w * 0.58 * Math.cos(a), 0.085);
    });
    beamPath(out, 'trim', arch, 0.22, 0.1, white);
  }
  draw('trim', [p(-w, 0, 0.09), p(w, 0, 0.09), p(w, 0.19, 0.09), p(-w, 0.19, 0.09)], white);
  draw(
    'trim',
    [p(-0.055, 0.2, 0.1), p(0.055, 0.2, 0.1), p(0.055, h, 0.1), p(-0.055, h, 0.1)],
    white,
  );
}
function roof(out, x, z, w, d, y, r) {
  loft(
    out,
    'roof',
    [chamferedRectangle(x, y, z, w, d, 0.55), chamferedRectangle(x, y + r, z, w - 4, d - 4, 0.4)],
    slate[1],
  );
}
function palace(out, tier) {
  box(out, 'base', [-57, 0, -37], [57, 1.27, 31], stone);
  box(out, 'plaster', [-50, 1.27, -5], [50, 20.0, 23], pale);
  for (const x of [-42, 42]) {
    box(out, 'plaster', [x - 8, 1.27, -30], [x + 8, 20, 16], pale);
    roof(out, x, -12, 18.7, 39, 19.8, 2.75);
  }
  roof(out, 0, 9, 101.5, 29.7, 19.83, 3.13);
  for (const x of [-42, 42]) for (const z of [-24.8, 17.6]) pavilion(out, x, z, tier);
  for (const y of tier === 0 ? [8.8, 19.1] : [2.95, 8.8, 14.4, 19.1]) {
    box(out, 'trim', [-50.6, y, 22.72], [50.6, y + 0.45, 23.54], white);
    box(out, 'trim', [-50.4, y, -5.56], [50.4, y + 0.43, -4.84], white);
    for (const x of [-50.6, 50.6])
      box(out, 'trim', [x - 0.39, y, -30.59], [x + 0.39, y + 0.43, 22.9], white);
  }
  box(out, 'plaster', [-12, 1.25, 22.28], [12, 19.35, 27.1], pale);
  for (const x of [-11, -7.4, 7.4, 11])
    loft(
      out,
      'trim',
      [radialRing(4.07, 0.67, 0.64, 8, [x, 27.1]), radialRing(19.52, 0.56, 0.56, 8, [x, 27.1])],
      white,
    );
  box(out, 'trim', [-13.3, 18.65, 22.15], [13.3, 20.1, 27.85], white);
  loft(
    out,
    'roof',
    [
      chamferedRectangle(0, 20.06, 25, 27.7, 7.2, 0.4),
      chamferedRectangle(0, 23.8, 25, 7.4, 6.4, 0.2),
    ],
    slate[1],
  );
  box(out, 'door', [-5.8, 3.1, 26.6], [5.8, 9.4, 27.24], timber);
  box(out, 'glass', [-4.1, 11.6, 26.97], [4.1, 17.3, 27.27], shade);
  for (let i = 0; i < (tier === 0 ? 4 : 8); i++) {
    const dz = tier === 0 ? 1.4 : 0.7;
    const z = 27.34 + i * dz;
    box(
      out,
      'base',
      [-12.55 - i * 0.3, 0, z],
      [12.55 + i * 0.3, 3.84 - (i * 2.6) / (tier === 0 ? 3 : 7), z + dz + 0.06],
      stone,
    );
  }
  if (tier === 0) {
    for (const x of [-42, -27, -15, 15, 27, 42])
      box(out, 'glass', [x - 1.2, 9.66, 22.98], [x + 1.2, 12.53, 23.17], shade);
    return;
  }
  const step = tier === 2 ? 4.75 : 9.5;
  for (const z of [-5.03, 23.04])
    for (let x = -45; x <= 45; x += step) {
      if (z > 0 && Math.abs(x) < 12.3) continue;
      for (const [i, y] of [3.57, 9.45, 14.92].entries()) window(out, x, y, z, tier, i === 1);
    }
  if (tier !== 2) return;
  for (const x of [-48, 48]) {
    for (let i = 0; i < 8; i++) {
      const z = -26 + i * 6.3;
      for (const y of [3.65, 9.51, 15.1])
        box(
          out,
          'glass',
          [x < 0 ? x - 2.07 : x + 1.98, y, z - 1.26],
          [x < 0 ? x - 1.98 : x + 2.07, y + 2.8, z + 1.26],
          shade,
        );
    }
  }
  for (const x of [-4.65, -2.35, 0, 2.35, 4.65])
    box(out, 'trim', [x - 0.12, 3.3, 27.23], [x + 0.12, 9.42, 27.43], white);
}
export const buildModel = (out) => palace(out, 2);
export const buildDistrict = (out) => palace(out, 1);
export const buildSkyline = (out) => palace(out, 0);
