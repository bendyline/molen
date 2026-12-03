import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const baseStone = rgb('aaa492');
const sashStone = rgb('b8aa92');
const trim = rgb('bcb29e');
const granite = rgb('a59a85');
const brown = rgb('8d8270');
const recess = rgb('595950');
const copper = rgb('78a495');

const localSquare = (half, center = [0, 0]) => [
  [center[0] - half, center[1] + half],
  [center[0] + half, center[1] + half],
  [center[0] + half, center[1] - half],
  [center[0] - half, center[1] - half],
];
const faces = (ring) => ring.map((corner, i) => wallFace(corner, ring[(i + 1) % ring.length]));

function profile(out, slot, heights, tint, center) {
  loft(
    out,
    slot,
    heights.map(([y, half]) => localSquare(half, center).map(([u, z]) => [u, y, z])),
    tint,
  );
}

function port(out, face, u, y, half, spring, level) {
  const p = (x, height, d) => face.P(u + x, y + height, d);
  const top = roundArch(half, [3, 4, 6, 8][level]);
  const outline = [[-half, 0], [half, 0], ...top.toReversed().map(([x, h]) => [x, h + spring])];
  fan(
    out,
    'dark',
    outline.map(([x, h]) => p(x, h, 0.028)),
    recess,
  );
  if (level > 0) {
    for (const side of [-1, 1])
      fbox(
        out,
        'trim',
        face,
        u + side * half - 0.16,
        u + side * half + 0.16,
        y,
        y + spring,
        0.012,
        0.22,
        trim,
      );
    const band = roundArch(half + 0.15, [3, 4, 6, 8][level]);
    for (let i = 1; i < top.length; i++) {
      const [a, b] = top[i - 1],
        [c, d] = top[i],
        [aa, bb] = band[i - 1],
        [cc, dd] = band[i];
      const ring = [
        p(a, b + spring, 0.052),
        p(c, d + spring, 0.052),
        p(cc, dd + spring, 0.052),
        p(aa, bb + spring, 0.052),
      ];
      fan(out, 'trim', ring, trim);
    }
  }
}

function decking(out, site, extent, level) {
  const ring = outwardRing(site.fortLocal);
  const step = site.approachGrade;
  extrude(out, 'wall', ring, -1.15, 8.79, baseStone, { topSlot: 'paving', topColor: trim });
  if (level > 0) {
    extrude(out, 'trim', ring, 8.61, 9.36, trim, {
      holes: [ring.map(([u, z]) => [u * 0.977, z * 0.977])],
    });
    for (const entry of site.gates) {
      const edge = wallFace(ring[entry.edge], ring[(entry.edge + 1) % ring.length]);
      port(out, edge, edge.length * entry.offset, 0.08, entry.half, 2.88, level);
    }
  }

  for (const sign of [-1, 1]) {
    const stair = sign > 0 ? step.front : step.back;
    const [begin, end] = stair;
    const count = [2, 6, 14, 21][level];
    const left = sign > 0 ? -3.35 : -2.8;
    const right = sign > 0 ? 3.35 : 2.8;
    for (let i = 0; i < count; i++) {
      const z0 = sign * (begin + ((end - begin) * i) / count);
      const z1 = sign * (begin + ((end - begin) * (i + 1)) / count);
      const h = 8.79 + ((extent.first - 8.79) * (i + 1)) / count;
      extrude(
        out,
        'trim',
        [
          [left, z0],
          [left, z1],
          [right, z1],
          [right, z0],
        ],
        8.69,
        h,
        sashStone,
        { bottom: false },
      );
    }
    if (level > 0) {
      for (const u of [left - 0.45, right + 0.45]) {
        const [a, b] = [sign * begin, sign * end];
        const points = [
          [u - 0.23, 9.27, a],
          [u + 0.23, 9.27, a],
          [u + 0.23, extent.first + 0.66, b],
          [u - 0.23, extent.first + 0.66, b],
        ];
        fan(out, 'trim', sign > 0 ? points.toReversed() : points, granite);
      }
    }
  }
}

function pedestal(out, site, extent, level) {
  const center = site.coreCenter;
  const [foundation, lower, pedestalBase, gallery] = site.halfSpans;
  profile(
    out,
    'wall',
    [
      [8.76, foundation],
      [12.54, foundation],
      [12.84, foundation - 0.24],
      [extent.first, foundation - 0.24],
    ],
    baseStone,
    center,
  );
  profile(
    out,
    'wall',
    [
      [extent.first, lower],
      [17.88, lower],
      [18.3, lower - 0.38],
      [19.02, lower - 0.48],
    ],
    sashStone,
    center,
  );
  profile(
    out,
    'wall',
    [
      [18.98, pedestalBase + 0.83],
      [20.06, pedestalBase + 0.83],
      [23.77, pedestalBase + 0.63],
      [25.55, pedestalBase + 0.46],
    ],
    granite,
    center,
  );
  profile(
    out,
    'trim',
    [
      [23.89, pedestalBase + 0.94],
      [24.33, pedestalBase + 0.96],
      [24.7, pedestalBase + 0.32],
    ],
    trim,
    center,
  );
  profile(
    out,
    'wall',
    [
      [25.48, pedestalBase + 0.07],
      [26.13, pedestalBase + 0.07],
      [27.46, pedestalBase - 0.67],
      [29.31, pedestalBase - 1.48],
      [30.06, pedestalBase - 1.81],
      [40.33, pedestalBase - 1.81],
    ],
    granite,
    center,
  );
  profile(
    out,
    'trim',
    [
      [40.21, gallery - 0.45],
      [40.79, gallery - 0.21],
      [41.0, gallery + 0.09],
      [42.12, gallery + 0.09],
      [42.34, gallery - 0.09],
    ],
    trim,
    center,
  );
  profile(
    out,
    'wall',
    [
      [42.31, gallery - 1.11],
      [44.06, gallery - 1.11],
      [44.21, gallery - 1.02],
      [45.69, gallery - 1.19],
      [46.27, gallery - 1.33],
    ],
    sashStone,
    center,
  );
  profile(
    out,
    'trim',
    [
      [45.85, gallery - 1.02],
      [46.3, gallery - 1.0],
      [46.49, gallery - 1.27],
    ],
    trim,
    center,
  );
  profile(
    out,
    'copper',
    [
      [46.4, gallery - 1.3],
      [46.94, gallery - 1.3],
    ],
    copper,
    center,
  );
  if (level === 0) return;

  for (const side of faces(localSquare(pedestalBase + 0.51, center))) {
    const x = side.length * 0.5;
    port(out, side, x, 19.02, 0.74, 1.55, level);
    const count = level === 1 ? 5 : 9;
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) * side.length) / count;
      fbox(out, 'wall', side, u - 0.42, u + 0.42, 24.93, 25.93, -0.13, 0.09, brown);
      if (level > 1) {
        const disk = Array.from({ length: 8 }, (_, j) => {
          const t = (j * Math.PI) / 4;
          return side.P(u + 0.36 * Math.cos(t), 25.47 + 0.42 * Math.sin(t), 0.121);
        });
        fan(out, 'trim', disk, trim);
      }
    }
  }

  for (const side of faces(localSquare(pedestalBase - 1.8, center))) {
    const span = side.length;
    const count = 3;
    for (let i = 0; i < count; i++) {
      const u = span / 2 + (i - 1) * 2.42;
      fbox(out, 'dark', side, u - 0.92, u + 0.92, 32.46, 38.91, -0.02, 0.061, recess);
      for (const shift of [-0.96, 0.96])
        fbox(
          out,
          'trim',
          side,
          u + shift - 0.15,
          u + shift + 0.15,
          31.92,
          39.23,
          0.031,
          0.27,
          sashStone,
        );
    }
    for (const u of [1.5, span - 1.5]) {
      const count = level === 1 ? 5 : 12;
      for (let i = 0; i < count; i++) {
        const h = 30.19 + (i * 9.3) / count;
        const width = i % 2 ? 0.83 : 0.63;
        fbox(out, 'wall', side, u - width, u + width, h, h + 7.7 / count, 0.02, 0.18, baseStone);
      }
    }
  }
  for (const side of faces(localSquare(gallery + 0.08, center))) {
    fbox(out, 'trim', side, 0.16, side.length - 0.16, 41.59, 41.85, 0.02, 0.19, trim);
    const count = level === 1 ? 5 : level === 2 ? 12 : 19;
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) * side.length) / count;
      fbox(out, 'trim', side, u - 0.21, u + 0.21, 41.83, 42.36, -0.1, 0.16, trim);
    }
  }
}

export function buildFort(sink, site, level) {
  const out = withFootprintCaps(sink);
  const extent = { first: 14.1 };
  decking(out, site, extent, level);
  pedestal(out, site, extent, level);
}
