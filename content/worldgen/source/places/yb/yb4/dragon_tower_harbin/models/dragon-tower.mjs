import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.58, metallic: 0.22 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.55, metallic: 0.34 },
  podium: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.24 },
};
const silver = rgb('afbbc0');
const shell = rgb('a3adae');
const white = rgb('d2d6d4');
const gray = rgb('979d9d');
const glass = rgb('47595f');
const red = rgb('a56154');
const sections = [
  [0.8, 24.4],
  [14, 21.3],
  [31, 17.4],
  [51, 13.7],
  [74, 10.4],
  [97, 8.1],
  [122, 6.4],
  [146, 5.1],
  [170, 4.1],
  [182, 3.8],
];
const center = [0, 0];
const hex = Math.PI / 4;
function ring(out, slot, profile, sides, color, cap = true) {
  lathe(
    out,
    slot,
    center,
    profile.map(([y, r]) => [y, r, r]),
    sides,
    color,
    { capTop: cap },
  );
}
function lattice(out, detail) {
  const skyline = detail === 'skyline';
  const body = skyline ? [sections[0], sections[3], sections[6], sections.at(-1)] : sections;
  const point = (n, [y, r]) => [r * Math.cos((n + 0.5) * hex), y, r * Math.sin((n + 0.5) * hex)];
  for (let row = 0; row < body.length - 1; row++) {
    const low = body[row],
      high = body[row + 1];
    const scale = Math.max(0.51, 1.21 - row * 0.08);
    for (let i = 0; i < 8; i++) {
      const a = point(i, low),
        b = point(i + 1, low),
        c = point(i + 1, high),
        d = point(i, high);
      beam(out, 'steel', a, d, scale, scale, silver);
      if (skyline) {
        const angle = (i + 1) * hex;
        const offset = (p) => [p[0] - Math.sin(angle) * 1.25, p[1], p[2] + Math.cos(angle) * 1.25];
        quad4(out, 'steel', offset(a), a, c, offset(c), silver);
      } else {
        beam(out, 'steel', a, c, scale * 0.5, scale * 0.5, white);
        if (detail === 'master') beam(out, 'steel', b, d, scale * 0.5, scale * 0.5, white);
        beam(out, 'steel', a, b, scale * 0.67, scale * 0.61, silver);
        if (detail === 'master') {
          const mid = [(a[0] + d[0]) * 0.5, (a[1] + d[1]) * 0.5, (a[2] + d[2]) * 0.5];
          const across = [(b[0] + c[0]) * 0.5, (b[1] + c[1]) * 0.5, (b[2] + c[2]) * 0.5];
          beam(out, 'steel', mid, across, scale * 0.42, scale * 0.37, white);
        }
      }
    }
  }
}

// Fit every tier to the same mapped envelope. Transform normals by inverse transpose.
function build(target, detail) {
  const scale = [1, 1, 1],
    offset = [-1, 0, 7];
  function fit(method) {
    return (slot, ref, points, normal, uv, color) => {
      const n = normal.map((v, j) => v / scale[j]),
        length = Math.hypot(...n);
      return target[method](
        slot,
        ref,
        points.map((p) => p.map((v, j) => v * scale[j] + offset[j])),
        n.map((v) => v / length),
        uv,
        color,
      );
    };
  }
  const out = {
    addQuad: fit('addQuad'),
    addTriangle: fit('addTriangle'),
    addConvexPolygon: fit('addConvexPolygon'),
  };

  const s = detail === 'master' ? 32 : detail === 'district' ? 16 : 8;
  ring(
    out,
    'podium',
    [
      [-1.5, 34],
      [0.8, 34],
      [1.05, 32],
      [3.05, 30.5],
    ],
    s,
    gray,
  );
  ring(
    out,
    'glass',
    [
      [3.05, 29.1],
      [11.0, 25.6],
    ],
    s,
    glass,
    false,
  );
  ring(
    out,
    'metal',
    [
      [10.9, 26.1],
      [12.1, 26],
      [15.8, 18.0],
      [16.2, 14.0],
    ],
    s,
    shell,
  );
  ring(
    out,
    'glass',
    [
      [14.8, 3.45],
      [176, 3.62],
    ],
    s,
    glass,
    false,
  );
  lattice(out, detail);
  ring(
    out,
    'metal',
    [
      [176, 3.92],
      [178.3, 7.95],
      [181, 15.8],
    ],
    s,
    shell,
    false,
  );
  ring(
    out,
    'glass',
    [
      [181, 15.68],
      [185.6, 18.7],
      [188.7, 18.7],
    ],
    s,
    glass,
    false,
  );
  ring(
    out,
    'metal',
    [
      [188.65, 18.75],
      [189.4, 19.3],
      [190.36, 19.3],
      [190.7, 8.6],
    ],
    s,
    white,
    false,
  );
  ring(
    out,
    'glass',
    [
      [191, 4.75],
      [200.9, 4.75],
    ],
    s,
    glass,
    false,
  );
  ring(
    out,
    'metal',
    [
      [200.5, 4.8],
      [201.6, 5.8],
      [203.9, 8.1],
    ],
    s,
    shell,
    false,
  );
  ring(
    out,
    'glass',
    [
      [203.83, 8.05],
      [207.1, 8.4],
    ],
    s,
    glass,
    false,
  );
  ring(
    out,
    'metal',
    [
      [207.0, 8.4],
      [208.7, 7.7],
      [210.1, 4.68],
      [213.0, 3.4],
    ],
    s,
    white,
    false,
  );
  ring(
    out,
    'steel',
    [
      [213.0, 2.5],
      [220.5, 2.45],
      [233, 1.98],
      [254, 1.65],
      [284, 1.12],
      [311, 0.62],
      [329, 0.22],
      [336, 0.1],
    ],
    s,
    silver,
  );
  if (detail === 'master') {
    for (let j = 0; j < 32; j++) {
      const angle = (j * 2 * Math.PI) / 32;
      const p = (r, y) => [r * Math.cos(angle), y, r * Math.sin(angle)];
      beam(out, 'steel', p(15.75, 181), p(18.73, 188.69), 0.18, 0.18, silver);
      beam(out, 'steel', p(8.09, 203.9), p(8.44, 207.0), 0.12, 0.12, silver);
    }
    for (const [y, r] of [
      [234, 2.02],
      [256, 1.73],
      [274, 1.38],
      [316, 0.58],
      [322, 0.41],
    ]) {
      ring(
        out,
        'steel',
        [
          [y, r],
          [y + 1.6, r - 0.06],
        ],
        16,
        red,
        false,
      );
    }
  }
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
