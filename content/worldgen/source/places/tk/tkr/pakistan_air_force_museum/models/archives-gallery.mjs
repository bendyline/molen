/** Closed ribbed front, pillared canopy, wooden door and shallow roof of the archive gallery. */
import {
  face,
  transform,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const tone = {
  siding: rgb('dcd8c8'),
  seam: rgb('b9b5a6'),
  roof: rgb('9a9993'),
  edge: rgb('cfcabb'),
  slab: rgb('b3a58c'),
  glass: rgb('8f9c94'),
  frame: rgb('c9c4b2'),
  louver: rgb('8d8f8c'),
  post: rgb('b58f55'),
  tiles: rgb('9a5642'),
  door: rgb('a97938'),
  panel: rgb('8a5e29'),
  opening: rgb('39413f'),
  emblem: rgb('23467c'),
  badge: rgb('d9b13a'),
  planter: rgb('b5705f'),
  leaves: rgb('5f7d45'),
};

/** A convex solid between two rings of the same length, every face turned away from its middle. */
export function solid(out, slot, low, high, color) {
  const all = [...low, ...high];
  const middle = [0, 1, 2].map((i) => all.reduce((sum, p) => sum + p[i], 0) / all.length);
  const outside = (points) => {
    const [a, b, c] = points;
    const u = b.map((v, i) => v - a[i]),
      w = c.map((v, i) => v - a[i]);
    const normal = [
      u[1] * w[2] - u[2] * w[1],
      u[2] * w[0] - u[0] * w[2],
      u[0] * w[1] - u[1] * w[0],
    ];
    const away = normal.reduce((sum, n, i) => sum + n * (a[i] - middle[i]), 0);
    return away < 0 ? points.toReversed() : points;
  };
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    face(out, slot, outside([low[i], low[j], high[j], high[i]]), color);
  }
  for (const ring of [low, high])
    for (let i = 1; i < ring.length - 1; i++)
      triangle(out, slot, outside([ring[0], ring[i], ring[i + 1]]), color);
}

/** A flat upright shape given by its outline in x and y, between two depths. */
export const slab = (out, slot, outline, near, far, color) =>
  solid(
    out,
    slot,
    outline.map(([x, y]) => [x, y, near]),
    outline.map(([x, y]) => [x, y, far]),
    color,
  );

export const disc = (x, y, radius, sides) =>
  Array.from({ length: sides }, (_, i) => {
    const a = (Math.PI * 2 * (i + 0.5)) / sides;
    return [x + Math.cos(a) * radius, y + Math.sin(a) * radius];
  });

export function shallowGalleryRoof(out, { width, depth, eave, ridge }, lod) {
  const w = width / 2,
    d = depth / 2;
  const near = -d,
    far = d;
  const a = [-w, eave, near],
    b = [w, eave, near],
    c = [-w, eave, far],
    e = [w, eave, far];
  const p = [0, ridge, near],
    q = [0, ridge, far];
  face(out, 'roof', [a, c, q, p], tone.roof);
  face(out, 'roof', [p, q, e, b], tone.roof);
  if (lod > 0)
    box(out, 'trim', [-0.045, ridge - 0.035, near], [0.045, ridge + 0.075, far], tone.edge);
}

function door(out, lod) {
  const wide = 3.4;
  box(out, 'trim', [-wide, 0.02, -0.3], [wide, 2.75, 0.04], tone.door);
  slab(
    out,
    'trim',
    [
      [-wide - 0.22, 2.75],
      [wide + 0.22, 2.75],
      [wide + 0.22, 2.98],
      [0, 3.95],
      [-wide - 0.22, 2.98],
    ],
    -0.42,
    0.04,
    tone.door,
  );
  for (const s of [-1, 1]) {
    box(out, 'trim', [s * 1.15 - 0.62, 0.05, -0.34], [s * 1.15 + 0.62, 2.3, -0.2], tone.opening);
    if (lod > 1) {
      for (const y of [0.25, 1.32])
        box(
          out,
          'trim',
          [s * 2.55 - 0.48, y, -0.35],
          [s * 2.55 + 0.48, y + 0.88, -0.2],
          tone.panel,
        );
      box(out, 'trim', [s * 3.2 - 0.14, 0.02, -0.39], [s * 3.2 + 0.14, 2.75, -0.2], tone.panel);
    }
  }
  if (lod > 1) slab(out, 'trim', disc(0, 3.3, 0.3, 12), -0.47, -0.4, tone.badge);
}

function canopy(out, depth, lod) {
  const wide = 14.9,
    front = -depth,
    low = 5.45,
    high = 7.05;
  for (const x of [-13.9, -4.9, 4.9, 13.9])
    box(out, 'trim', [x - 0.34, 0, front - 0.34], [x + 0.34, 5.02, front + 0.34], tone.post);
  box(out, 'trim', [-14.4, 4.98, front - 0.3], [14.4, low, front + 0.3], tone.post);
  if (lod > 0)
    for (const x of [-13.9, -4.9, 4.9, 13.9])
      box(out, 'trim', [x - 0.17, 4.98, front + 0.3], [x + 0.17, 5.4, 0.02], tone.post);
  const edge = front - 0.75;
  solid(
    out,
    'roof',
    [
      [-wide, low - 0.12, edge],
      [wide, low - 0.12, edge],
      [wide, high - 0.12, 0.02],
      [-wide, high - 0.12, 0.02],
    ],
    [
      [-wide, low, edge],
      [wide, low, edge],
      [wide, high, 0.02],
      [-wide, high, 0.02],
    ],
    tone.tiles,
  );
}

function gable(out, half, eave, ridge, bottom, lod) {
  const under = (x) => ridge - 0.1 - ((ridge - eave) * Math.abs(x)) / half;
  slab(
    out,
    'siding',
    [
      [-half, eave - 0.06],
      [half, eave - 0.06],
      [0, ridge],
    ],
    0,
    0.2,
    tone.siding,
  );
  const wide = 7.1;
  slab(
    out,
    'trim',
    [
      [-wide, bottom],
      [wide, bottom],
      [wide, under(wide) - 0.1],
      [0, under(0) - 0.1],
      [-wide, under(wide) - 0.1],
    ],
    -0.05,
    0.02,
    tone.glass,
  );
  if (lod > 1) {
    const bays = lod > 2 ? 22 : 12;
    for (let i = 0; i <= bays; i++) {
      const x = -wide + (2 * wide * i) / bays;
      box(
        out,
        'trim',
        [x - 0.04, bottom, -0.1],
        [x + 0.04, under(Math.min(wide, Math.abs(x) + 0.04)) - 0.1, -0.04],
        tone.frame,
      );
    }
    box(out, 'trim', [-wide, bottom + 0.62, -0.1], [wide, bottom + 0.69, -0.04], tone.frame);
  }
  if (lod > 0) {
    slab(out, 'trim', disc(0, bottom + 0.88, 0.76, 16), -0.24, -0.02, tone.emblem);
    slab(out, 'trim', disc(0, bottom + 0.88, 0.36, 10), -0.28, -0.2, tone.badge);
  }
}

export function buildArchiveFront(out, controls, lod) {
  const { frontCenter, frontWidth, floor, eave, ridge, canopyDepth, platformDepth, latticeBottom } =
    controls;
  const r = transform(out, 0, [frontCenter[0], floor, frontCenter[1]]);
  const half = frontWidth / 2;
  // The paved platform with its wide steps, between two planters.
  box(r, 'stone', [-half - 0.75, -1.33, -platformDepth], [half + 0.75, 0, 0.3], tone.slab);
  for (const i of lod > 0 ? [1, 2] : [])
    box(
      r,
      'stone',
      [-6.6, -1.33, -platformDepth - 0.4 * i],
      [6.6, -0.18 * i, -platformDepth + 0.1],
      tone.slab,
    );
  if (lod > 0)
    for (const s of [-1, 1]) {
      const x = [6.9, 9.3].map((v) => v * s).toSorted((a, b) => a - b);
      box(
        r,
        'stone',
        [x[0], -1.4, -platformDepth - 8.6],
        [x[1], 0.45, -platformDepth],
        tone.planter,
      );
      box(
        r,
        'trim',
        [x[0] + 0.3, 0.4, -platformDepth - 8.3],
        [x[1] - 0.3, 0.8, -platformDepth - 0.3],
        tone.leaves,
      );
    }
  box(r, 'siding', [-half, -0.05, 0], [half, eave, 0.24], tone.siding);
  box(r, 'trim', [-half - 0.46, eave - 0.05, -0.32], [half + 0.46, eave + 0.3, 0.05], tone.edge);
  if (lod > 0) {
    for (const x of [9.2, 4.3, -5.4, -10.1])
      box(r, 'trim', [x - 0.05, 0, -0.05], [x + 0.05, eave, 0.02], tone.seam);
    for (const x of [8.2, -9.2])
      box(r, 'trim', [x - 0.62, 2.7, -0.08], [x + 0.62, 4, 0.02], tone.louver);
  }
  if (lod > 0) door(r, lod);
  else box(r, 'trim', [-3.4, 0.02, -0.1], [3.4, 3.2, 0.02], tone.door);
  canopy(r, canopyDepth, lod);
  gable(r, half, eave, ridge, latticeBottom, lod);
}
