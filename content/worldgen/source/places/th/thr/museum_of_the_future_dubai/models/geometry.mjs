import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  shell: { graph: 'metal_stainless_polished', slot: 'wall', roughness: 0.39, metallic: 0.68 },
  earth: {
    localRef: 'palette:#ffffff',
    name: 'planted mound',
    slot: 'foundation',
    roughness: 0.98,
    metallic: 0,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark glazed openings',
    slot: 'window',
    roughness: 0.27,
    metallic: 0.14,
  },
  concrete: { graph: 'concrete_plain', slot: 'trim', roughness: 0.9, metallic: 0 },
};

const tau = Math.PI * 2;
const silver = [0.7, 0.742, 0.748];
const window = [0.085, 0.12, 0.145];
const grass = [0.26, 0.39, 0.18];

function center(u) {
  return [27 * Math.cos(u) + 7.5 * Math.sin(u), 40 + 26 * Math.sin(u), 3.7 * Math.sin(u - 0.5)];
}

function torus(u, v, offset = 0) {
  const [x, y, z] = center(u);
  const radial = Math.cos(v);
  const depth = 15.5 + 1.7 * Math.cos(u - 0.35);
  return [
    x + (12.4 + offset) * radial * Math.cos(u),
    y + (11 + offset) * radial * Math.sin(u),
    z + (depth + offset) * Math.sin(v),
  ];
}

function panel(out, slot, corners, sourceCenter, color) {
  const normal = normalFor(...corners.slice(0, 3));
  const direction = corners[0].map((v, i) => v - sourceCenter[i]);
  const outward = normal.reduce((sum, v, i) => sum + v * direction[i], 0) > 0;
  const points = outward ? corners : corners.toReversed();
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function clad(out, segments, rings) {
  for (let i = 0; i < segments; i++) {
    const u0 = (i * tau) / segments;
    const u1 = ((i + 1) * tau) / segments;
    for (let j = 0; j < rings; j++) {
      const v0 = (j * tau) / rings;
      const v1 = ((j + 1) * tau) / rings;
      const corners = [torus(u0, v0), torus(u1, v0), torus(u1, v1), torus(u0, v1)];
      const shade = 0.962 + ((i * 3 + j * 7) % 8) * 0.009;
      panel(
        out,
        'shell',
        corners,
        center((u0 + u1) / 2),
        silver.map((v) => v * shade),
      );
    }
  }
}

function apertures(out, count, bands) {
  for (const face of [1, -1]) {
    for (let band = 0; band < bands; band++) {
      const cross = 0.76 + band * (1.4 / (bands - 1));
      for (let i = 0; i < count; i++) {
        const start = ((i + band * 0.44) * tau) / count;
        const stroke = ((0.55 + (i % 4) * 0.13) * tau) / count;
        const crossAt = (t) => face * (cross + 0.2 * Math.sin(7 * start + band * 1.7 + 1.2 * t));
        for (let k = 0; k < 3; k++) {
          const a = start + (stroke * k) / 3;
          const b = start + (stroke * (k + 1)) / 3;
          const va = crossAt(k / 3);
          const vb = crossAt((k + 1) / 3);
          const w = 0.029 + ((i * 5 + band) % 6) * 0.009;
          const corners = [
            torus(a, va - w, 0.13),
            torus(b, vb - w, 0.13),
            torus(b, vb + w, 0.13),
            torus(a, va + w, 0.13),
          ];
          panel(out, 'glass', corners, center((a + b) / 2), window);
        }
      }
    }
  }
}

function mound(out, sides) {
  profile(
    out,
    [
      [0, 53, 36, 'earth', grass],
      [1.8, 48, 34, 'earth', grass],
      [5.8, 30, 29, 'earth', grass],
      [9.5, 21, 22, 'earth', grass],
    ],
    sides,
  );
}

export function buildSkyline(out) {
  mound(out, 16);
  clad(out, 24, 12);
}

export function buildDistrict(out) {
  mound(out, 24);
  clad(out, 44, 20);
  apertures(out, 22, 3);
}

export function buildMaster(out) {
  mound(out, 40);
  clad(out, 64, 36);
  apertures(out, 36, 4);
}
