/** Kimmel Center's steel and glass vault over the brick perimeter and two halls. */
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', metallic: 0, roughness: 0.85 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.88 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    metallic: 0.19,
    roughness: 0.39,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.76],
    doubleSided: true,
  },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.27, roughness: 0.62 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.83 },
  timber: { slot: 'wall', graph: 'wood_plain', metallic: 0, roughness: 0.83 },
};

const brick = ['985f50', 'a1725f', '865a52', 'a16c58'].map(rgb);
const base = rgb('a49a8b');
const grey = rgb('839094');
const purlin = rgb('a2afa9');
const glass = ['91a7a8', '87989d', '889b9f', '9ba9a4'].map(rgb);
const floor = rgb('958982');
const timber = rgb('856450');

const width = 26.5176;
const span = 53.34;
const spring = 18.12;
const rise = 26.42;
const curve = (t, z) => [width * Math.cos(t), spring + rise * Math.sin(t), z];

function face(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}

function roofVault(out, detail) {
  const n = detail.arch;
  const runs = detail.ribs;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n;
    const b = (Math.PI * (i + 1)) / n;
    for (let j = 0; j < runs; j++) {
      const z0 = -span + (2 * span * j) / runs;
      const z1 = -span + (2 * span * (j + 1)) / runs;
      face(
        out,
        'glazing',
        [curve(a, z0), curve(b, z0), curve(b, z1), curve(a, z1)],
        glass[(i + j * 3) % glass.length],
      );
    }
    for (let j = 0; j <= runs; j++) {
      if (detail.arch === 8 && j !== 0 && j !== runs && j % 2) continue;
      const z = -span + (2 * span * j) / runs;
      const p = curve(a, z);
      const q = curve(b, z);
      beam(out, 'frame', p, q, detail.arch > 13 ? 0.29 : 0.42, 0.2, j % 4 ? grey : purlin);
    }
    if (detail.arch > 8 && i % 2 === 0) {
      beam(out, 'frame', curve(a, -span), curve(a, span), 0.19, 0.18, purlin);
    }
  }
  for (const z of [-span, span]) {
    const sign = Math.sign(z);
    for (let i = 0; i < n; i++) {
      const a = curve((Math.PI * i) / n, z);
      const b = curve((Math.PI * (i + 1)) / n, z);
      const points = [[b[0], spring - 0.15, z], [a[0], spring - 0.15, z], a, b];
      if (sign < 0) points.reverse();
      face(out, 'glazing', points, glass[(i * 3) % glass.length]);
      if (detail.arch > 8) {
        const x = a[0];
        beam(
          out,
          'frame',
          [x, spring - 0.18, z + 0.13 * sign],
          [x, Math.max(spring + 0.76, a[1]), z + 0.13 * sign],
          0.08,
          0.11,
          grey,
        );
      }
    }
    if (detail.arch > 8)
      for (const y of [21.2, 25.9, 30.6, 35.3, 40.0]) {
        const delta = (y - spring) / rise;
        const x = width * Math.sqrt(1 - delta * delta);
        beam(out, 'frame', [-x, y, z + 0.14 * sign], [x, y, z + 0.14 * sign], 0.11, 0.09, purlin);
      }
  }
}

function perimeter(out, detail) {
  // Seat the slab into the viewer terrain and leave the Spruce Street sidewalk clear.
  box(out, 'base', [-38.98, -0.92, -59.1], [34.16, 0.63, -49.9], base);
  box(out, 'base', [-38.98, -0.92, -49.9], [37.64, 0.63, 58.85], base);
  for (const side of [-1, 1]) {
    const a = side < 0 ? -38.01 : 25.98;
    const b = side < 0 ? -25.97 : 37.3;
    const t = side < 0 ? 16.78 : 17.6;
    const rear = side < 0 ? -58.22 : -49.76;
    box(out, 'brick', [a, 0.59, rear], [b, t, 57.56], side > 0 ? brick[1] : brick[0]);
    box(out, 'base', [a - 0.07, t - 0.43, rear - 0.05], [b + 0.08, t + 0.25, 57.64], base);
    box(out, 'brick', [a - 0.12, 3.0, rear - 0.13], [b + 0.12, 3.37, 57.67], brick[2]);
    box(out, 'roof', [a + 0.23, t + 0.18, rear + 0.51], [b - 0.21, t + 0.55, 57.13], floor);
    if (detail.arch < 10) continue;
    const x = side < 0 ? a - 0.025 : b - 0.02;
    for (let i = 0; i < detail.facade; i++) {
      const first = Math.max(-54.3, rear + 0.45);
      const z = first + (i * (51.8 - first)) / detail.facade;
      const y = i % 3 !== 0 ? 8.5 : 5.21;
      box(
        out,
        'glazing',
        [x - 0.055, y, z],
        [x + 0.074, y + 2.54, z + 2.2],
        glass[i % glass.length],
      );
    }
  }
  box(out, 'brick', [-38.11, 0.62, -58.16], [33.95, 17.48, -53.07], brick[0]);
  box(out, 'brick', [25.98, 0.59, -53.07], [33.95, 17.48, -49.76], brick[1]);
  box(out, 'glazing', [-25.9, 0.65, 53.12], [25.89, spring + 0.12, 53.4], glass[1]);
  box(out, 'base', [-29.65, 4.73, 53.22], [29.61, 5.45, 57.18], base);
  box(out, 'brick', [-38.13, 0.6, 54.88], [-25.4, 15.25, 57.83], brick[1]);
  box(out, 'brick', [25.4, 0.6, 55.01], [37.42, 16.4, 57.84], brick[0]);
  if (detail.arch < 10) return;
  for (let i = 0; i <= detail.facade; i++) {
    const x = -25.7 + (i * 51.4) / detail.facade;
    box(out, 'frame', [x - 0.061, 0.6, 53.44], [x + 0.06, 18.23, 53.62], grey);
  }
  for (const y of [2.8, 7.92, 11.0, 15.5]) {
    box(out, 'frame', [-25.91, y, 53.42], [25.91, y + 0.12, 53.61], grey);
  }
}

function halls(out, detail) {
  loft(
    out,
    'timber',
    [
      chamferedRectangle(1.8, 0.62, -22.7, 38, 42, 7.45),
      chamferedRectangle(1.8, 19.1, -22.7, 41.6, 44.2, 8.3),
      chamferedRectangle(1.8, 27.8, -22.7, 29.5, 31.9, 6),
    ],
    timber,
  );
  const n = detail.arch > 10 ? 22 : 8;
  loft(
    out,
    'brick',
    [
      radialRing(0.63, 10.07, 13.6, n, [-8.1, 24.9]),
      radialRing(12.7, 12.64, 16.4, n, [-8.1, 24.9]),
      radialRing(15.26, 11.7, 15.5, n, [-8.1, 24.9]),
    ],
    brick[2],
  );
}

function build(out, detail) {
  perimeter(out, detail);
  halls(out, detail);
  roofVault(out, detail);
}

export const buildSkyline = (out) => build(out, { arch: 8, ribs: 4, facade: 0 });
export const buildDistrict = (out) => build(out, { arch: 14, ribs: 11, facade: 17 });
export const buildStreet = (out) => build(out, { arch: 24, ribs: 22, facade: 24 });
export const buildCloseup = (out) => build(out, { arch: 36, ribs: 35, facade: 38 });
