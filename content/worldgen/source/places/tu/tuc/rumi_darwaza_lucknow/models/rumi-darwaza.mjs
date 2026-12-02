import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  masonry: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.92 },
  carving: { slot: 'trim', graph: 'plaster_lime', roughness: 0.89 },
  dome: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.91 },
  recess: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.94 },
};
const lime = rgb('c5a983'),
  darkLime = rgb('b99b75'),
  trim = rgb('d7bb92');
const stone = rgb('a68a69'),
  roof = rgb('bc9b78'),
  shadow = rgb('625044');
const TAU = 2 * Math.PI;

function archEdge(cx, base, spring, crown, radius, steps, foils = 0, depth = 0) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const u = t * 2 - 1;
    const rise = 1 - Math.pow(Math.abs(u), 1.57);
    const lobe = foils ? Math.sin(Math.PI * foils * t) ** 2 * depth : 0;
    return [cx + u * radius, base + spring + Math.max(0, rise * (crown - spring) - lobe)];
  });
}

function gateWall(out, cx, halfSpan, opening, z0, z1, top, steps, lobe = 0) {
  const { halfWidth, spring, peak } = opening;
  box(out, 'lime', [cx - halfSpan, 0, z0], [cx - halfWidth, top, z1], lime);
  box(out, 'lime', [cx + halfWidth, 0, z0], [cx + halfSpan, top, z1], lime);
  const edge = archEdge(cx, 0, spring, peak, halfWidth, steps, lobe, 0.39);
  for (let i = 0; i < steps; i++) {
    const [a, b] = edge.slice(i, i + 2);
    const aFront = [a[0], a[1], z1],
      bFront = [b[0], b[1], z1];
    const aBack = [a[0], a[1], z0],
      bBack = [b[0], b[1], z0];
    quad4(out, 'lime', aFront, bFront, [b[0], top, z1], [a[0], top, z1], lime);
    quad4(out, 'lime', bBack, aBack, [a[0], top, z0], [b[0], top, z0], darkLime);
    quad4(out, 'masonry', aBack, bBack, bFront, aFront, stone);
    quad4(out, 'lime', [a[0], top, z1], [b[0], top, z1], [b[0], top, z0], [a[0], top, z0], lime);
  }
}

function archFace(out, cx, base, halfWidth, spring, peak, z, direction, steps, width, foils = 0) {
  const inner = archEdge(cx, base, spring, peak, halfWidth, steps, foils, 0.44);
  const outer = archEdge(cx, base, spring, peak + width * 1.2, halfWidth + width, steps);
  const face = (slot, verts, color) =>
    quad4(out, slot, ...(direction > 0 ? verts : verts.slice().reverse()), color);
  for (let i = 1; i < inner.length; i++) {
    const xy = ([x, y]) => [x, y, z];
    face('carving', [xy(inner[i - 1]), xy(inner[i]), xy(outer[i]), xy(outer[i - 1])], trim);
  }
  for (const sign of [-1, 1]) {
    const x0 = cx + sign * halfWidth;
    const x1 = cx + sign * (halfWidth + width);
    const pts = [
      [Math.min(x0, x1), base, z],
      [Math.max(x0, x1), base, z],
      [Math.max(x0, x1), base + spring, z],
      [Math.min(x0, x1), base + spring, z],
    ];
    face('carving', pts, trim);
  }
}

function blindNiche(out, x, y, z, s, dir, tier) {
  const half = s * 0.47,
    h = s * 1.08;
  const decorate = (slot, verts, color) =>
    quad4(out, slot, ...(dir > 0 ? verts : verts.slice().reverse()), color);
  decorate(
    'recess',
    [
      [x - half, y, z],
      [x + half, y, z],
      [x + half, y + h, z],
      [x - half, y + h, z],
    ],
    shadow,
  );
  const steps = tier > 1 ? 8 : 4;
  const cap = archEdge(x, y, h, h + s * 0.55, half, steps);
  for (let i = 0; i < steps; i++) {
    const [a, b] = cap.slice(i, i + 2);
    const vertices = [
      [x, y + h, z],
      [b[0], b[1], z],
      [a[0], a[1], z],
    ];
    tri(out, 'recess', ...(dir > 0 ? vertices : vertices.reverse()), shadow);
  }
  if (tier > 1) archFace(out, x, y, half, h, h + s * 0.55, z + dir * 0.012, dir, steps, 0.19);
}

function chhatri(out, x, z, base, size, top, steps) {
  profile(
    out,
    [
      [base, 1.28 * size, 1.28 * size],
      [base + size * 0.28, 1.32 * size, 1.32 * size, 'masonry', stone],
    ],
    8,
    [x, z],
  );
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8;
    const dx = x + size * Math.cos(a),
      dz = z + size * Math.sin(a);
    box(
      out,
      'carving',
      [dx - size * 0.12, base + size * 0.24, dz - size * 0.12],
      [dx + size * 0.12, base + size * 1.33, dz + size * 0.12],
      trim,
    );
  }
  profile(
    out,
    [
      [base + size * 1.27, 1.3 * size, 1.3 * size],
      [base + size * 1.47, 1.41 * size, 1.41 * size, 'carving', trim],
      [base + size * 1.66, 1.12 * size, 1.12 * size, 'dome', roof],
      [base + size * 1.99, 0.88 * size, 0.88 * size, 'dome', roof],
      [top - size * 0.22, 0.28 * size, 0.28 * size, 'dome', roof],
      [top, 0.08 * size, 0.08 * size, 'carving', trim],
    ],
    steps,
    [x, z],
  );
}

function build(out, tier) {
  const steps = tier === 0 ? 8 : tier === 1 ? 16 : 30;
  const westOpening = { halfWidth: 8.25, spring: 8.2, peak: 18.35 };
  gateWall(out, 0, 13.8, westOpening, 0.4, 6.6, 23, steps, tier ? 11 : 0);
  for (const x of [-9.2, 0, 9.2])
    gateWall(
      out,
      x,
      4.6,
      { halfWidth: x === 0 ? 3.95 : 3.07, spring: 4.0, peak: x === 0 ? 8.7 : 7.0 },
      -5.5,
      0.4,
      14.2,
      steps,
      tier ? 5 : 0,
    );
  box(out, 'lime', [-13.8, 14.2, -5.5], [13.8, 23, 0.4], darkLime);
  box(out, 'carving', [-14.25, 21.85, -5.62], [14.25, 22.38, 6.7], trim);
  profile(
    out,
    [
      [22.38, 9, 5.4],
      [25.8, 8.7, 5.1, 'lime', lime],
      [26.4, 9.1, 5.3, 'carving', trim],
    ],
    5,
    [0, 0.6],
  );
  if (tier) {
    archFace(out, 0, 0, 8.25, 8.2, 18.35, 6.69, 1, steps, 0.83, 11);
    archFace(out, 0, 0, 9.38, 8.35, 19.75, 6.76, 1, steps, 0.61);
    archFace(out, 0, 0, 10.24, 8.4, 20.63, 6.82, 1, steps, 0.36);
    for (const x of [-9.2, 0, 9.2])
      archFace(out, x, 0, x === 0 ? 3.95 : 3.07, 4, x === 0 ? 8.7 : 7, -5.56, -1, steps, 0.46, 5);
    for (const end of [-1, 1]) {
      for (let i = 0; i < 5; i++)
        blindNiche(out, end * (1.0 + i * 1.44), 19.9, 6.66, 0.78, 1, tier);
      for (let i = 0; i < 5; i++)
        blindNiche(out, end * (1.0 + i * 1.44), 16.3, -5.53, 0.78, -1, tier);
    }
  }
  for (const sign of [-1, 1]) {
    const a = Math.min(sign * 13.8, sign * 37.0),
      b = Math.max(sign * 13.8, sign * 37.0);
    box(out, 'lime', [a, 0, -4.6], [b, 12.0, 3.6], lime);
    box(out, 'masonry', [a, 0, -4.75], [b, 0.92, 3.92], stone);
    box(out, 'carving', [a, 5.3, -4.78], [b, 5.65, 3.8], trim);
    box(out, 'carving', [a, 10.8, -4.86], [b, 11.28, 3.86], trim);
    box(out, 'carving', [a, 11.82, -4.85], [b, 12.36, 3.91], trim);
    for (let i = 0; i < 7; i++) {
      const x = sign * (15.6 + i * 3.0);
      if (tier)
        for (const z of [3.62, -4.62]) {
          const dir = Math.sign(z);
          blindNiche(out, x, 0.98, z, 1.48, dir, tier);
          blindNiche(out, x, 5.95, z, 1.65, dir, tier);
          blindNiche(out, x, 10, z, 1.25, dir, tier);
        }
      if (tier === 2)
        profile(
          out,
          [
            [12.06, 0.32, 0.32],
            [12.35, 0.39, 0.39, 'carving', trim],
            [12.93, 0.09, 0.09, 'dome', roof],
          ],
          8,
          [x, 3.48],
        );
    }
    const buttress = sign * 36.4;
    profile(
      out,
      [
        [0, 2.65, 2.65],
        [11.9, 2.6, 2.6, 'lime', lime],
        [12.4, 2.9, 2.9, 'carving', trim],
        [14.8, 2.5, 2.5, 'lime', darkLime],
      ],
      8,
      [buttress, -0.2],
    );
    chhatri(out, buttress, -0.2, 14.8, 1.77, 19.13, tier ? 12 : 8);
    const turret = sign * 11.7;
    profile(
      out,
      [
        [16.3, 1.1, 1.1],
        [22.4, 0.99, 0.99, 'lime', lime],
        [24.9, 0.62, 0.62, 'lime', darkLime],
        [25.2, 0.86, 0.86, 'carving', trim],
      ],
      8,
      [turret, 4.9],
    );
    chhatri(out, turret, 4.9, 25.2, 0.63, 27.2, tier ? 12 : 8);
  }
  chhatri(out, 0, 1.2, 26.2, 2.78, 34.37, tier ? 16 : 8);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export function buildSkyline(out) {
  gateWall(out, 0, 13.8, { halfWidth: 8.25, spring: 8.2, peak: 18.35 }, -0.2, 6.6, 23, 5);
  for (const x of [-9.2, 0, 9.2])
    gateWall(
      out,
      x,
      4.6,
      { halfWidth: x === 0 ? 3.95 : 3.07, spring: 4, peak: x === 0 ? 8.7 : 7 },
      -5.5,
      -0.2,
      14.2,
      4,
    );
  box(out, 'lime', [-13.8, 14.2, -5.5], [13.8, 22.5, 0.4], darkLime);
  profile(
    out,
    [
      [22.38, 9, 5.4],
      [26.4, 8.7, 5.1, 'lime', lime],
    ],
    5,
    [0, 0.6],
  );
  for (const side of [-1, 1]) {
    const a = Math.min(side * 13.8, side * 37),
      b = Math.max(side * 13.8, side * 37);
    box(out, 'lime', [a, 0, -4.6], [b, 12, 3.6], lime);
    profile(
      out,
      [
        [0, 2.65, 2.65],
        [17.8, 2.45, 2.45, 'lime', lime],
        [19.13, 0.2, 0.2, 'dome', roof],
      ],
      8,
      [side * 36.4, -0.2],
    );
    profile(
      out,
      [
        [16.3, 1.1, 1.1],
        [25.8, 0.86, 0.86, 'lime', lime],
        [27.2, 0.14, 0.14, 'dome', roof],
      ],
      8,
      [side * 11.7, 4.9],
    );
  }
  for (const [x, z] of [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
  ])
    box(out, 'carving', [x - 0.35, 26.2, z - 0.35], [x + 0.35, 29.85, z + 0.35], trim);
  profile(
    out,
    [
      [29.8, 3.88, 3.88],
      [30.8, 3.48, 3.48, 'dome', roof],
      [34.37, 0.24, 0.24, 'dome', roof],
    ],
    8,
    [0, 1.2],
  );
}
