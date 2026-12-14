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

const halfX = 7.49;
const halfZ = 5.2;
const screenBottom = 0.28;
const roofLevel = 21.44;
const screenTop = 21.98;
const highTop = 24.76;
const highScreenEnd = -1.58;
const highScreenDepth = -0.48;
const rightCorner = [halfX, halfZ];
const ring = [[-halfX, halfZ], rightCorner, [halfX, -halfZ], [-halfX, -halfZ]];
const facadePlans = [
  {
    face: wallFace(ring[0], ring[1]),
    openings: [
      [5.47, 6.98, screenBottom, 3.22, 2.06, 'entry'],
      [9.06, 9.77, 3.37, 6.34, 1.35, 'plant'],
      [10.38, 14.32, 3.73, 6.18, 0.84, 'glass'],
      [5.31, 5.95, 5.1, 10.03, 1.24, 'plant'],
      [7.4, 7.98, 11.25, 16.47, 1.4, 'plant'],
      [10.36, 10.99, 11.14, 13.35, 0.98, 'plant'],
      [12.93, 13.56, 14.78, 19.85, 1.18, 'plant'],
    ],
    bands: [
      [0.63, 2.86, 2.65, 4.64], [5.44, 9.1, 4.16, 6.23],
      [0.7, 4.87, 6.03, 9.88], [6.74, 9.73, 8.46, 10.02], [10.9, 14.63, 7.86, 9.92],
      [0.7, 2.65, 9.98, 11.98], [3.47, 7.4, 11.35, 13.39], [8.2, 10.02, 11.4, 13.31], [11.29, 13.75, 11.39, 13.4],
      [0.7, 2.62, 13.33, 15.34], [3.55, 4.89, 14.79, 16.47], [8.21, 9.93, 14.85, 16.5], [10.37, 12.93, 14.88, 16.53], [13.56, 14.83, 14.86, 16.56],
      [0.7, 2.59, 16.82, 18.73], [3.69, 5.22, 18.16, 19.91], [5.66, 6.59, 18.19, 19.92], [6.97, 9.77, 18.14, 19.91], [13.56, 14.74, 18.19, 19.9],
    ],
  },
  {
    face: wallFace(ring[1], ring[2]),
    openings: [
      [1.5, 4.35, 4.17, 6.94, 0.74, 'glass'],
      [5.63, 9.68, 4.11, 6.92, 0.9, 'plant'],
      [0.01, 0.68, 11.64, 13.8, 1.03, 'plant'],
      [0.94, 1.66, 15.32, 17.33, 1.05, 'plant'],
      [9.01, 9.82, 15.38, 17.36, 1.2, 'plant'],
      [1.9, 2.66, 18.65, 20.36, 0.89, 'plant'],
    ],
    bands: [
      [5.63, 9.68, 0.95, 3.93], [1.5, 4.65, 7.32, 9.51], [5.42, 9.75, 7.32, 9.51],
      [0.77, 1.86, 11.65, 13.8], [2.12, 4.43, 11.64, 13.8], [5.61, 9.32, 11.65, 13.82],
      [1.76, 4.54, 15.34, 17.36], [5.7, 8.89, 15.36, 17.36],
      [0.52, 1.84, 18.63, 20.4], [2.84, 4.75, 18.64, 20.38], [5.56, 9.71, 18.62, 20.37],
    ],
  },
];

const detail = {
  skyline: { columns: 0, rows: 0, rings: 0, revealDetail: false },
  district: { columns: 8, rows: 16, rings: 4, revealDetail: false },
  street: { columns: 19, rows: 39, rings: 8, revealDetail: true },
  closeup: { columns: 38, rows: 80, rings: 8, revealDetail: true },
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
  const inset = Math.min(0.27, (b - a) * 0.2);
  fbox(out, 'masonry', F, a + inset, b - inset, y + 0.12, y + 0.48, far, near, deepClay);
  const clumps = b - a < 1 ? 1 : fine ? 7 : 3;
  const plantedWidth = b - a - 2 * inset;
  for (let i = 0; i < clumps; i++) {
    const t0 = a + inset + (plantedWidth * i) / clumps;
    const t1 = t0 + (plantedWidth * 0.88) / clumps;
    const h = (clumps === 1 ? 1.29 : 0.43) + ((i * 3) % 5) * 0.13;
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
  const floor = kind === 'entry' ? 0.02 : y0;
  const at = (u, y, z = d) => F.P(u, y, z);
  quad4(out, 'masonry', at(a, floor), at(a, floor, back), at(a, y1, back), at(a, y1), deepClay);
  quad4(out, 'masonry', at(b, floor, back), at(b, floor), at(b, y1), at(b, y1, back), clay[0]);
  quad4(out, 'masonry', at(a, y1), at(a, y1, back), at(b, y1, back), at(b, y1), deepClay);
  quad4(out, 'masonry', at(a, floor), at(b, floor), at(b, floor, back), at(a, floor, back), clay[3]);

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
    for (let step = 0; step < 4; step++) {
      fbox(
        out,
        'concrete',
        F,
        a + 0.035,
        b - 0.035,
        -0.27,
        0.19 + 0.15 * step,
        -0.42 - step * 0.41,
        0.018 - step * 0.41,
        sidewalk,
      );
    }
    fbox(out, 'concrete', F, a, b, 0.02, 0.64, back, -1.63, sidewalk);
    plane(out, 'metal', F, a, b, y0 + 2.82, y0 + 2.89, back + 0.07, frame);
  }
  if (kind === 'plant') plantedReveal(out, F, a, b, y0, recess, fine);
}

function screen(out, { face: F, openings: openingsAtStreet, bands }, options, side) {
  const openings = options.columns
    ? openingsAtStreet
    : openingsAtStreet.filter(([a, b, y0, y1]) => b - a > 1.3 || y1 - y0 > 4.0);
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
      const perforated = options.rings && bands.some(
        ([u0, u1, low, top]) => u0 <= mid && mid <= u1 && low <= centerY && centerY <= top,
      );
      if (!perforated) plane(out, 'brick', F, a, b, y0, y1, 0, tint);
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
          options.columns >= 38 && index % 3 === 0,
        );
      }
      if (perforated)
        plane(out, 'glass', F, a, b, y0, y1, -0.6, glass[((i + j) % 9 > 5 ? 2 : 0) + (j % 2)]);
    }
  }
  for (const opening of openings) drawReveal(out, F, opening, options.revealDetail);
  if (side === 0) {
    fbox(out, 'masonry', F, 0.02, 5.3, 5.02, 5.37, -0.11, 0.24, clay[2]);
    fbox(out, 'masonry', F, 5.95, 9.03, 6.25, 6.55, -0.11, 0.27, clay[0]);
    fbox(out, 'masonry', F, 10.99, 14.95, 9.93, 10.26, -0.11, 0.3, clay[2]);
  }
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
    [-halfX, -1.18, -halfZ],
    [halfX, 0.17, halfZ + 0.14],
    sidewalk,
  );
  abox(out, 'concrete', [-halfX, roofLevel - 0.25, -halfZ], [halfX, roofLevel, halfZ], roofColor);
  abox(out, 'masonry', [-halfX, roofLevel, halfZ - 0.35], [halfX, screenTop, halfZ], clay[3]);
  abox(out, 'masonry', [-halfX, roofLevel, -halfZ], [halfX, screenTop, -halfZ + 0.32], clay[3]);
  abox(
    out,
    'masonry',
    [-halfX, roofLevel, -halfZ + 0.32],
    [-halfX + 0.36, screenTop, halfZ - 0.35],
    clay[3],
  );
  abox(out, 'masonry', [halfX - 0.36, roofLevel, -halfZ + 0.32], [halfX, screenTop, halfZ - 0.35], clay[3]);
  abox(out, 'masonry', [-halfX, roofLevel, highScreenDepth], [highScreenEnd, highTop - 0.21, halfZ], clay[1]);
  abox(out, 'concrete', [-halfX + 0.04, highTop - 0.21, highScreenDepth + 0.04], [highScreenEnd - 0.025, highTop, halfZ - 0.04], roofColor);
  abox(out, 'concrete', [-6.47, roofLevel, -4.47], [-2.8, roofLevel + 0.28, -1.77], roofColor);

  for (const [i, plan] of facadePlans.entries()) screen(out, plan, options, i);
  for (let i = 2; i < ring.length; i++)
    rearElevation(out, wallFace(ring[i], ring[(i + 1) % ring.length]), i - 2, options.revealDetail);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
