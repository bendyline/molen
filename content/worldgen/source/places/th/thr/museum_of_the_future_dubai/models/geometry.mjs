import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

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
};

const tau = Math.PI * 2;
const silver = [0.75, 0.773, 0.785];
const window = [0.038, 0.053, 0.065];
const grass = [0.19, 0.33, 0.134];
export const footingDepth = 2;

// The north elevation and mapped plan control the unequal lobes and the offset void.
// The stout northeast lobe lies at -X, and the shallower southwest nose bends toward +Z.
function outlines(u) {
  const cosine = Math.cos(u);
  const sine = Math.sin(u);
  return {
    outside: [68.5 * cosine, 46.5 + 30.5 * sine],
    inside: [20 + 35 * cosine, 43.25 + 16.4 * sine + 1.4 * cosine],
    centerZ: 6 * Math.max(0, cosine) ** 2,
    halfDepth: 16.8 - 2.6 * cosine,
  };
}

function torus(u, v, offset = 0) {
  const { outside, inside, centerZ, halfDepth } = outlines(u);
  const mix = (1 - Math.cos(v)) * 0.5;
  return [
    outside[0] * (1 - mix) + inside[0] * mix,
    outside[1] * (1 - mix) + inside[1] * mix,
    centerZ + (halfDepth + offset) * Math.sin(v),
  ];
}

function center(u) {
  const { outside, inside, centerZ } = outlines(u);
  return [(outside[0] + inside[0]) * 0.5, (outside[1] + inside[1]) * 0.5, centerZ];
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
      const shade = 0.975 + ((i * 3 + j * 7) % 8) * 0.003;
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
      const cross = 0.48 + band * (2.13 / (bands - 1));
      for (let i = 0; i < count; i++) {
        const start = ((i + band * 0.44) * tau) / count;
        const stroke = ((0.63 + (i % 4) * 0.14) * tau) / count;
        const crossAt = (t) => face * (cross + 0.19 * Math.sin(7 * start + band * 1.7 + 2.8 * t));
        for (let k = 0; k < 4; k++) {
          const a = start + (stroke * k) / 4;
          const b = start + (stroke * (k + 1)) / 4;
          const va = crossAt(k / 4);
          const vb = crossAt((k + 1) / 4);
          const w = 0.025 + ((i * 5 + band) % 6) * 0.011;
          const corners = [
            torus(a, va - w, 0.16),
            torus(b, vb - w, 0.16),
            torus(b, vb + w, 0.16),
            torus(a, va + w, 0.16),
          ];
          panel(out, 'glass', corners, center((a + b) / 2), window);
        }
      }
    }
  }
}

function mound(out, sides) {
  // The podium toe follows the site plan's narrow road-side siting. The separately mapped
  // landscape extends beyond this modeled core, between the podium and the Emirates Towers.
  const layers = [
    [-footingDepth, 68.5, 22, -2.5],
    [0, 68.5, 22, -2.5],
    [1.8, 67, 21.5, -2.5],
    [8.5, 64, 20, -3],
    [14.5, 57, 17.5, -2.5],
    [16.8, 47.5, 13, -0.5],
  ];
  const point = ([y, radiusX, radiusZ, centerZ], angle) => [
    radiusX * Math.cos(angle),
    y,
    centerZ + radiusZ * Math.sin(angle),
  ];
  const internal = [0, 3, -3];
  for (let layer = 1; layer < layers.length; layer++) {
    for (let i = 0; i < sides; i++) {
      const start = (i * tau) / sides;
      const end = ((i + 1) * tau) / sides;
      const lower = layers[layer - 1];
      const above = layers[layer];
      const color = grass.map((channel) => channel * (0.96 + ((i * 7 + layer * 2) % 9) * 0.009));
      panel(
        out,
        'earth',
        [point(lower, start), point(lower, end), point(above, end), point(above, start)],
        internal,
        color,
      );
    }
  }
  for (const [layer, normal] of [
    [layers[0], [0, -1, 0]],
    [layers.at(-1), [0, 1, 0]],
  ]) {
    out.addConvexPolygon(
      'earth',
      'palette:#ffffff',
      Array.from({ length: sides }, (_, i) => point(layer, (i * tau) / sides)),
      normal,
      ([x, , z]) => [x, z],
      grass,
    );
  }
}

export function buildSkyline(out) {
  mound(out, 16);
  clad(out, 24, 12);
}

export function buildDistrict(out) {
  mound(out, 24);
  clad(out, 44, 20);
  apertures(out, 23, 3);
}

export function buildMaster(out) {
  mound(out, 40);
  clad(out, 64, 36);
  apertures(out, 36, 4);
}
