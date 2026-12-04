/** Hooba's brick brise-soleil, deep glazed reveals and the recessed showroom entry. */
import {
  abox,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'clay_fired', roughness: 0.86, metallic: 0 },
  masonry: { slot: 'wall', graph: 'brick_stack', roughness: 0.89, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.22 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.22 },
  leaf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.95, metallic: 0 },
};

const clay = ['a86d50', 'a5694d', 'a97050', 'aa6c50', 'a4694e', 'ac7150'].map(rgb);
const deepClay = rgb('785543');
const sidewalk = rgb('a79c8c');
const roofColor = rgb('a18b72');
const frame = rgb('585653');
const glass = ['455658', '4e5f5d', '687978', '546263', '6a7168'].map(rgb);
const green = ['6c7852', '626e47', '75885a', '566347'].map(rgb);

const halfX = 6.85;
const halfZ = 7.35;
const screenBottom = 0.39;
const screenTop = 23.81;
const rightCorner = [halfX, halfZ];
const ring = [[-halfX, halfZ], rightCorner, [halfX, -halfZ], [-halfX, -halfZ]];
const facadePlans = [
  {
    face: wallFace(ring[0], ring[1]),
    openings: [
      [3.22, 8.25, screenBottom, 4.56, 2.8, 'entry'],
      [2.18, 5.32, 6.3, 10.5, 1.55, 'plant'],
      [9.42, 12.01, 9.8, 13.46, 0.94, 'glass'],
      [6.18, 9.82, 14.23, 18.95, 1.28, 'plant'],
      [2.95, 5.52, 19.9, 22.05, 0.82, 'glass'],
    ],
  },
  {
    face: wallFace(ring[1], ring[2]),
    openings: [
      [1.38, 4.58, screenBottom, 3.61, 1.24, 'glass'],
      [7.95, 11.5, 5.3, 9.94, 1.74, 'plant'],
      [2.45, 5.42, 10.85, 14.85, 1.29, 'glass'],
      [9.1, 12.76, 15.45, 18.52, 1.35, 'plant'],
      [3.31, 6.31, 19.1, 22.23, 1.02, 'glass'],
    ],
  },
];

const detail = {
  skyline: { columns: 0, rows: 0, rings: 0, revealDetail: false },
  district: { columns: 8, rows: 18, rings: 4, revealDetail: false },
  street: { columns: 15, rows: 38, rings: 4, revealDetail: true },
  closeup: { columns: 22, rows: 60, rings: 8, revealDetail: true },
};

function plane(out, slot, F, a, b, y0, y1, d, tint) {
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), tint);
}

function partition(low, high, count, cuts) {
  const result = [low, high, ...cuts];
  for (let i = 1; i < count; i++) {
    const offset = low + ((high - low) * i) / count;
    if (cuts.every((cut) => Math.abs(cut - offset) > (high - low) / (count * 3)))
      result.push(offset);
  }
  return [...new Set(result)].sort((a, b) => a - b);
}

function perforatedBrick(out, F, a, b, bottom, top, tint, shape, beveled) {
  const centerU = (a + b) / 2;
  const centerY = (bottom + top) / 2;
  const square = [
    [b, centerY],
    [b, top],
    [centerU, top],
    [a, top],
    [a, centerY],
    [a, bottom],
    [centerU, bottom],
    [b, bottom],
  ];
  const radius = Math.min((b - a) * 0.37, (top - bottom) * 0.34);
  const at = (angle) => [centerU + radius * Math.cos(angle), centerY + radius * Math.sin(angle)];
  for (let i = 0; i < shape; i++) {
    const outerIndex = shape === 4 ? i * 2 + 1 : i;
    const outerNext = (outerIndex + 8 / shape) % 8;
    const offset = shape === 4 ? Math.PI / 4 : 0;
    const inner = at(offset + (i * 2 * Math.PI) / shape);
    const innerNext = at(offset + ((i + 1) * 2 * Math.PI) / shape);
    const left = F.P(...inner, 0);
    const right = F.P(...innerNext, 0);
    quad4(
      out,
      'brick',
      F.P(...square[outerIndex], 0),
      F.P(...square[outerNext], 0),
      right,
      left,
      tint,
    );
    if (beveled)
      quad4(out, 'brick', left, right, F.P(...innerNext, -0.16), F.P(...inner, -0.16), deepClay);
  }
}

function plantedReveal(out, F, a, b, y, recess, fine) {
  const near = -0.57;
  const far = -recess + 0.18;
  fbox(out, 'masonry', F, a + 0.27, b - 0.31, y + 0.12, y + 0.48, far, near, deepClay);
  const clumps = fine ? 7 : 3;
  for (let i = 0; i < clumps; i++) {
    const t0 = a + 0.42 + ((b - a - 0.92) * i) / clumps;
    const t1 = t0 + (b - a - 0.92) / clumps + 0.07;
    const h = 0.43 + ((i * 3) % 5) * 0.13;
    const front = near - 0.14 - (i % 3) * 0.08;
    fbox(
      out,
      'leaf',
      F,
      t0,
      t1,
      y + 0.47,
      y + h + 0.41,
      front - 0.27,
      front,
      green[i % green.length],
    );
  }
}

function drawReveal(out, F, opening, fine) {
  const [a, b, y0, y1, recess, kind] = opening;
  const back = -recess;
  const d = kind === 'entry' ? 0.05 : 0;
  const at = (u, y, z = d) => F.P(u, y, z);
  quad4(out, 'masonry', at(a, y0), at(a, y0, back), at(a, y1, back), at(a, y1), deepClay);
  quad4(out, 'masonry', at(b, y0, back), at(b, y0), at(b, y1), at(b, y1, back), clay[0]);
  quad4(out, 'masonry', at(a, y1), at(a, y1, back), at(b, y1, back), at(b, y1), deepClay);
  quad4(out, 'masonry', at(a, y0), at(b, y0), at(b, y0, back), at(a, y0, back), clay[3]);

  const panels = fine ? 4 : 1;
  for (let i = 0; i < panels; i++) {
    const x0 = a + ((b - a) * i) / panels;
    const x1 = a + ((b - a) * (i + 1)) / panels;
    plane(
      out,
      'glass',
      F,
      x0,
      x1,
      y0,
      y1,
      back + 0.018,
      glass[(i + (kind === 'entry' ? 2 : 0)) % glass.length],
    );
    if (i > 0) plane(out, 'metal', F, x0 - 0.031, x0 + 0.031, y0, y1, back + 0.035, frame);
  }
  if (kind === 'entry') {
    for (let step = 0; step < 3; step++) {
      fbox(
        out,
        'concrete',
        F,
        a - 0.28,
        b + 0.22,
        0,
        0.14 * (step + 1),
        0.5 - step * 0.4,
        1.01 - step * 0.4,
        sidewalk,
      );
    }
    plane(out, 'metal', F, a, b, y0 + 2.82, y0 + 2.89, back + 0.07, frame);
  }
  if (kind === 'plant') plantedReveal(out, F, a, b, y0, recess, fine);
}

function screen(out, { face: F, openings }, options, side) {
  const us = partition(
    0,
    F.length,
    options.columns,
    openings.flatMap(([a, b]) => [a, b]),
  );
  const ys = partition(
    screenBottom,
    screenTop,
    options.rows,
    openings.flatMap(([, , a, b]) => [a, b]),
  );
  for (let i = 1; i < us.length; i++) {
    const [a, b] = [us[i - 1], us[i]];
    const mid = (a + b) / 2;
    for (let j = 1; j < ys.length; j++) {
      const [y0, y1] = [ys[j - 1], ys[j]];
      const centerY = (y0 + y1) / 2;
      if (
        openings.some(
          ([u0, u1, low, top]) => u0 < mid && mid < u1 && low < centerY && centerY < top,
        )
      )
        continue;
      const tint = clay[(i * 2 + j * 5 + side) % clay.length];
      const index = i * 3 + j * 5 + side;
      if (!options.rings || index % 13 < 3) plane(out, 'brick', F, a, b, y0, y1, 0, tint);
      else {
        perforatedBrick(
          out,
          F,
          a,
          b,
          y0,
          y1,
          tint,
          options.rings,
          options.rings === 8 && index % 7 === 0,
        );
      }
      if (options.rings)
        plane(out, 'glass', F, a, b, y0, y1, -0.6, glass[((i + j) % 9 > 5 ? 2 : 0) + (j % 2)]);
    }
  }
  for (const opening of openings) drawReveal(out, F, opening, options.revealDetail);
  plane(out, 'masonry', F, 0, F.length, 0, screenBottom, -0.1, deepClay);
}

function rearElevation(out, face, side, fine) {
  plane(out, 'masonry', face, 0, face.length, 0, screenTop, 0, clay[2 + side]);
  if (side === 1) return;
  for (let floor = 0; floor < 5; floor++) {
    const y0 = 1.55 + floor * 4.18;
    const width = face.length * 0.32;
    const mid = face.length * 0.58;
    plane(out, 'glass', face, mid - width / 2, mid + width / 2, y0, y0 + 1.23, 0.035, glass[floor]);
    if (fine) plane(out, 'metal', face, mid - 0.03, mid + 0.03, y0, y0 + 1.23, 0.051, frame);
  }
}

function build(out, options) {
  abox(
    out,
    'concrete',
    [-halfX - 0.42, 0, -halfZ - 0.3],
    [halfX + 0.5, 0.16, halfZ + 0.69],
    sidewalk,
  );
  abox(out, 'concrete', [-halfX, screenTop, -halfZ], [halfX, 24.22, halfZ], roofColor);
  abox(out, 'masonry', [-halfX, 24.22, halfZ - 0.35], [halfX, 24.76, halfZ], clay[3]);
  abox(out, 'masonry', [-halfX, 24.22, -halfZ], [halfX, 24.76, -halfZ + 0.32], clay[3]);
  abox(
    out,
    'masonry',
    [-halfX, 24.22, -halfZ + 0.32],
    [-halfX + 0.36, 24.76, halfZ - 0.35],
    clay[3],
  );
  abox(out, 'masonry', [halfX - 0.36, 24.22, -halfZ + 0.32], [halfX, 24.76, halfZ - 0.35], clay[3]);
  abox(out, 'concrete', [-4.5, 24.22, -5.3], [-1.43, 24.66, -2.42], roofColor);

  for (const [i, plan] of facadePlans.entries()) screen(out, plan, options, i);
  for (let i = 2; i < ring.length; i++)
    rearElevation(out, wallFace(ring[i], ring[(i + 1) % ring.length]), i - 2, options.revealDetail);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
