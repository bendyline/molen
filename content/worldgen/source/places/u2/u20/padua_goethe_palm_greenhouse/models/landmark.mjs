/** The restored octagonal greenhouse and the standing multi-stem fan palm it protects. */
import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
const tau = 2 * Math.PI;
const frame = rgb('466258');
const cream = rgb('e0d4b8');
const stone = rgb('bba393');
const sill = rgb('b5af9e');
const panes = ['87a4aa', '758f8f', '95afb6'].map(rgb);
const leaf = ['67834d', '718e53', '83925d', '546c45', '697c47', '889860'].map(rgb);
const bark = ['80563e', '9d6b48', '9b7653', '835d46'].map(rgb);

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.89 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.18 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'greenhouse-glazing',
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.28],
    doubleSided: true,
    roughness: 0.32,
    metallic: 0.07,
  },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.94 },
  leaf: {
    slot: 'door',
    localRef: 'palette:#ffffff',
    name: 'fan-palm-fronds',
    doubleSided: true,
    roughness: 0.94,
  },
  soil: { slot: 'foundation', graph: 'gravel', roughness: 0.97 },
};

const angle = (i) => ((1 - 2 * i) * Math.PI) / 8;
const point = (i, r, y) => [Math.sin(angle(i)) * r, y, Math.cos(angle(i)) * r];
const octagon = (r, y) => Array.from({ length: 8 }, (_, i) => point(i, r, y));
const xz = ([x, , z]) => [x, z];

function base(out) {
  const r = site.octagonRadius;
  lathe(
    out,
    'masonry',
    [0, 0],
    [
      [-0.24, r, r],
      [0.19, r, r],
      [0.29, r - 0.08, r - 0.08],
    ],
    8,
    sill,
    { rotation: -Math.PI / 8, capTop: false },
  );
  fan(out, 'soil', octagon(r - 0.09, 0.15).reverse(), rgb('a9a391'));
  const [x, z] = site.palm;
  lathe(
    out,
    'soil',
    [x, z],
    [
      [0.15, 1.6, 1.54],
      [0.25, 1.6, 1.54],
      [0.3, 1.52, 1.48],
    ],
    12,
    rgb('907d60'),
  );
}

function tower(out, tier) {
  const r = site.octagonRadius - 0.08;
  const wallTop = 10.83;
  const paneBands = [0.35, 3.53, 7.18, wallTop];
  for (let i = 0; i < 8; i++) {
    const a = point(i, r, 0),
      b = point(i + 1, r, 0);
    const f = wallFace(xz(a), xz(b));
    const rear = i >= 3 && i <= 5;
    beam(out, 'masonry', point(i, r, 0.24), point(i, r, wallTop + 0.13), 0.19, 0.23, cream);
    if (rear) {
      fbox(out, 'masonry', f, 0.02, f.length - 0.02, 0.25, wallTop, -0.13, 0.025, stone);
      continue;
    }
    for (let j = 0; j < paneBands.length - 1; j++) {
      const h = paneBands[j],
        next = paneBands[j + 1],
        pad = 0.115;
      const q = (u, y) => f.P(u, y, -0.032);
      quad4(
        out,
        'glass',
        q(pad, h + 0.065),
        q(pad, next - 0.063),
        q(f.length - pad, next - 0.063),
        q(f.length - pad, h + 0.065),
        panes[(i + j) % panes.length],
      );
      fbox(out, 'frame', f, 0.025, f.length - 0.025, h - 0.042, h + 0.042, -0.041, 0.022, frame);
      if (tier >= 1) {
        for (const u of [pad, f.length - pad - 0.055])
          fbox(out, 'frame', f, u, u + 0.055, h, next, -0.055, 0.029, frame);
      }
      if (tier > 0 && i === 0 && j === 0) {
        const doorWidth = 1.1,
          u = (f.length - doorWidth) / 2,
          v = u + doorWidth,
          lintel = 0.35 + 2.35;
        for (const p of [u, v])
          fbox(out, 'frame', f, p - 0.04, p + 0.04, h, lintel, -0.07, 0.052, frame);
        fbox(out, 'frame', f, u, v, lintel - 0.035, lintel + 0.035, -0.07, 0.052, frame);
        if (tier > 1)
          fbox(out, 'frame', f, v - 0.135, v - 0.108, 1.16, 1.36, 0.059, 0.113, rgb('777d72'));
      }
    }
  }
  beamPath(out, 'masonry', octagon(r + 0.04, wallTop + 0.04), 0.18, 0.145, cream, true);
  beamPath(out, 'frame', octagon(r + 0.06, 11.08), 0.12, 0.12, frame, true);
  beamPath(out, 'frame', octagon(r - 0.2, 12.09), 0.1, 0.11, frame, true);
  for (let i = 0; i < 8; i++) {
    const a = point(i, r + 0.055, 11.11),
      b = point(i + 1, r + 0.055, 11.11);
    const c = point(i + 1, r - 0.2, 12.1),
      d = point(i, r - 0.2, 12.1);
    const midA = point(i, r - 0.035, 11.59),
      midB = point(i + 1, r - 0.035, 11.59);
    quad4(out, 'glass', a, d, c, b, panes[(i + 2) % 3]);
    beam(out, 'frame', a, d, 0.09, 0.09, frame);
    if (tier >= 1) beam(out, 'frame', midA, midB, 0.064, 0.064, frame);
    const apex = [0, site.peak - 0.09, 0];
    tri(out, 'glass', d, apex, c, panes[(i + 1) % 3]);
    beam(out, 'frame', d, apex, 0.1, 0.09, frame);
  }
  lathe(
    out,
    'frame',
    [0, 0],
    [
      [12.78, 0.33, 0.33],
      [12.93, 0.34, 0.34],
      [site.peak, 0.24, 0.24],
    ],
    8,
    frame,
  );
}

function add(a, b, s = 1) {
  return a.map((v, i) => v + b[i] * s);
}

function palmLeaf(out, base, a, size, pitch, segments, seed, tier) {
  const axis = [Math.cos(a), 0, Math.sin(a)],
    side = [-axis[2], 0, axis[0]];
  const joint = add(add(base, axis, size * 0.49), [0, 1, 0], (pitch + 0.24) * size * 0.55);
  if (tier > 0) beam(out, 'leaf', base, joint, 0.027, 0.025, leaf[(seed + 1) % leaf.length]);
  const fanWidth = tier === 0 ? 1.37 : 1.58;
  for (let l = 0; l < segments; l++) {
    const s = ((l + 0.5) / segments) * 2 - 1,
      lean = s * fanWidth;
    const direction = add(
      axis.map((v) => v * Math.cos(lean)),
      side,
      Math.sin(lean),
    );
    const length = size * (0.61 + 0.12 * (1 - Math.abs(s)));
    const stem = add(joint, side, s * size * 0.043);
    const mid = add(add(stem, direction, length * 0.6), [0, 1, 0], length * (pitch + 0.11) * 0.62);
    const tip = add(add(stem, direction, length), [0, 1, 0], length * (pitch - 0.11));
    const tangent = [-direction[2], 0, direction[0]],
      w = size * (tier === 0 ? 0.081 : 0.053);
    const left = add(mid, tangent, w),
      right = add(mid, tangent, -w);
    const color = leaf[(seed + (l % 3)) % leaf.length];
    tri(out, 'leaf', stem, right, left, color);
    tri(out, 'leaf', left, right, tip, color);
  }
}

function palm(out, tier) {
  const mature = [
    [0.12, -0.32, 10.47],
    [-0.43, -0.2, 9.61],
    [0.49, -0.15, 8.76],
    [0.05, -0.68, 9.33],
    [-0.31, 0.34, 8.21],
    [0.12, 0.25, 10.05],
    [0.49, 0.52, 7.58],
    [-0.7, 0.37, 6.35],
    [0.59, -0.68, 7.19],
    [-0.67, -0.61, 6.3],
    [-0.27, 0.7, 5.35],
    [0.91, 0.3, 5.31],
    [0.07, 0.71, 4.28],
    [0.71, 0.12, 3.18],
    [-0.64, 0.86, 3.65],
    [-0.96, -0.03, 3.03],
    [0.51, -0.76, 2.72],
    [0.93, -0.4, 2.42],
    [-0.3, -1.06, 2.8],
    [-0.63, 0.69, 2.44],
    [0.31, 1.0, 2.54],
    [0.16, -0.12, 4.62],
    [-0.32, 0.25, 3.25],
    [0.08, -0.66, 3.22],
  ];
  const [cx, cz] = site.palm;
  for (let j = 0; j < [4, 10, 19, mature.length][tier]; j++) {
    const [x, z, height] = mature[j];
    const twist = j * 2.3999632297,
      dx = Math.cos(twist),
      dz = Math.sin(twist);
    const stemRadius = j < 10 ? 0.103 : 0.079;
    const origin = [cx + x * 0.62, cz + z * 0.62];
    const upper = [cx + x + dx * 0.11, height, cz + z + dz * 0.11];
    const count = tier === 0 ? 2 : tier === 1 ? 4 : 7;
    const sections = Array.from({ length: count }, (_, i) => {
      const f = i / (count - 1),
        wide = stemRadius * (1 - 0.23 * f) + (i % 2 === 0 ? 0.017 : 0);
      return [height * f + 0.27 * (1 - f), wide, wide];
    });
    const rings = sections.map(([y, w, d], i) =>
      octagon(1, y).map(([u, h, v]) => {
        const f = i / (sections.length - 1);
        return [
          origin[0] * (1 - f) + upper[0] * f + u * w,
          h,
          origin[1] * (1 - f) + upper[2] * f + v * d,
        ];
      }),
    );
    for (let i = 0; i < rings.length - 1; i++)
      for (let k = 0; k < 8; k++) {
        if (tier === 0 && k % 2 !== 0) continue;
        const next = (k + (tier === 0 ? 2 : 1)) % 8;
        quad4(
          out,
          'wood',
          rings[i][k],
          rings[i + 1][k],
          rings[i + 1][next],
          rings[i][next],
          bark[(j + i + k) % 4],
        );
      }
    if (tier >= 2) {
      for (let i = 1; i <= Math.floor(height / 0.48); i++) {
        const f = (i * 0.48) / height;
        const center = [origin[0] * (1 - f) + upper[0] * f, origin[1] * (1 - f) + upper[2] * f];
        const w = stemRadius * (1 - 0.24 * f);
        lathe(
          out,
          'wood',
          center,
          [
            [i * 0.48 - 0.035, w, w],
            [i * 0.48 + 0.025, w + 0.039, w + 0.039],
            [i * 0.48 + 0.065, w, w],
          ],
          5,
          bark[(2 * i + j) % 4],
          { capTop: false },
        );
      }
    }
    const countLeaves = [3, 6, 9, 11][tier],
      segments = [4, 7, 9, 12][tier];
    for (let k = 0; k < countLeaves; k++) {
      const a = twist + (k * tau) / countLeaves;
      const tilt = ((k % 5) - 2) * 0.24;
      const size = (j < 8 ? 1.28 : 1.09) + 0.125 * Math.cos(twist + k);
      const p = [upper[0], upper[1] + (k % 3) * 0.1, upper[2]];
      palmLeaf(out, p, a, size, tilt, segments, k + j, tier);
    }
  }
}

function build(out, tier) {
  base(out);
  tower(out, tier);
  palm(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
