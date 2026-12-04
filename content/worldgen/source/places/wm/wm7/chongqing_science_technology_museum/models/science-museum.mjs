/** Two fan-shaped public volumes in gallery stone and glazing around the entry court. */

import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.86, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.72, metallic: 0.16 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.19 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.22 },
};

const stone = ['c7c1af', 'b8b29f', 'cec7b6', 'b4afa4', 'd0c8b7'].map(rgb);
const glass = ['547986', '668b97', '5e8290', '7396a2', '587783', '628693'].map(rgb);
const roofs = ['a0adb0', 'a6b2b7', '959fa5', 'a8b6b8', 'a3adb2'].map(rgb);
const paving = rgb('a9a8a0');
const frame = rgb('869698');
const foundation = rgb('9c9d93');
const shop = rgb('536a72');

// z, outer x, inner x, outer eave, roof ridge, inner eave.
const west = [
  [-72, -24, 8, 28, 37, 24],
  [-58, -49, 5, 42, 53, 31],
  [-42, -66, -6, 49, 57, 33],
  [-18, -80, -12, 46, 55, 31],
  [10, -91, -19, 38, 49, 28],
  [35, -96, -31, 33, 41, 25],
  [55, -102, -46, 28, 33, 24],
  [65, -98, -58, 24, 29, 24],
];
const east = [
  [-66, 41, -1, 24, 31, 19],
  [-52, 63, 11, 35, 41, 25],
  [-33, 79, 15, 40, 44, 29],
  [-12, 88, 21, 36, 42, 28],
  [15, 93, 28, 32, 38, 27],
  [38, 98, 38, 28, 35, 24],
  [57, 103, 51, 24, 30, 22],
  [65, 100, 64, 21, 25, 20],
];

const detail = {
  skyline: { columns: 1, rows: 4, seams: false, stairs: 4 },
  district: { columns: 4, rows: 6, seams: false, stairs: 7 },
  street: { columns: 8, rows: 8, seams: true, stairs: 13 },
  closeup: { columns: 13, rows: 11, seams: true, stairs: 18 },
};
const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
function facet(out, slot, a, b, c, d, tint, reverse) {
  const corners = reverse ? [d, c, b, a] : [a, b, c, d];
  tri(out, slot, corners[0], corners[1], corners[2], tint);
  tri(out, slot, corners[0], corners[2], corners[3], tint);
}

function facadeField(out, a, b, c, d, inner, options, seed, reverse) {
  const at = (u, v) => mix(mix(a, b, u), mix(d, c, u), v);
  for (let row = 0; row < options.rows; row++) {
    const v0 = row / options.rows;
    const v1 = (row + 1) / options.rows;
    const cladding = inner ? row === 0 && seed % 3 === 0 : row % 4 < 2 && row < options.rows - 1;
    const tints = cladding ? stone : glass;
    for (let x = 0; x < options.columns; x++) {
      const u0 = x / options.columns;
      const u1 = (x + 1) / options.columns;
      facet(
        out,
        cladding ? 'stone' : 'glass',
        at(u0, v0),
        at(u1, v0),
        at(u1, v1),
        at(u0, v1),
        tints[(seed + row * 3 + x * 2) % tints.length],
        reverse,
      );
    }
    if (options.seams && row > 0) beam(out, 'trim', at(0, v0), at(1, v0), 0.105, 0.15, frame);
  }
  if (options.seams)
    for (let x = 1; x < options.columns; x++) {
      const u = x / options.columns;
      beam(out, 'trim', at(u, 0), at(u, 1), 0.13, 0.18, frame);
    }
}

function crossSection([z, outerX, innerX, outerY, ridgeY, innerY], side) {
  return {
    exterior: [outerX, outerY, z - 3],
    outsideGrade: [outerX - side * 2.1, 0.95, z],
    peak: [outerX * 0.45 + innerX * 0.55, ridgeY, z - 1.2],
    interior: [innerX, innerY, z + 1],
    insideGrade: [innerX + side * 0.8, 1.25, z],
  };
}
function galleries(out, profiles, side, options) {
  const right = side > 0;
  const frameSections = profiles.map((profile) => crossSection(profile, side));
  for (let i = 0; i < frameSections.length - 1; i++) {
    const a = frameSections[i];
    const b = frameSections[i + 1];
    facadeField(
      out,
      a.outsideGrade,
      b.outsideGrade,
      b.exterior,
      a.exterior,
      false,
      options,
      i + side + 4,
      right,
    );
    facadeField(
      out,
      a.insideGrade,
      b.insideGrade,
      b.interior,
      a.interior,
      true,
      options,
      i + 4,
      !right,
    );
    facet(out, 'roof', a.exterior, b.exterior, b.peak, a.peak, roofs[i % roofs.length], right);
    facet(
      out,
      'roof',
      a.peak,
      b.peak,
      b.interior,
      a.interior,
      roofs[(i + 2) % roofs.length],
      right,
    );
    if (options.seams) {
      beam(out, 'trim', a.peak, b.peak, 0.115, 0.14, frame);
      beam(out, 'trim', b.exterior, b.peak, 0.09, 0.1, frame);
      beam(out, 'trim', b.peak, b.interior, 0.09, 0.1, frame);
    }
  }
  for (const [i, index] of [0, frameSections.length - 1].entries()) {
    const a = frameSections[index];
    facadeField(
      out,
      a.outsideGrade,
      a.insideGrade,
      a.interior,
      a.exterior,
      i === 1,
      options,
      7 + i,
      right === Boolean(i),
    );
    tri(
      out,
      'roof',
      ...(right === Boolean(i)
        ? [a.interior, a.exterior, a.peak]
        : [a.exterior, a.interior, a.peak]),
      roofs[3],
    );
  }
}

function court(out, options) {
  abox(out, 'paving', [-104, 0, -75], [104, 0.91, 70], paving);
  abox(out, 'stone', [-34, 0.91, -67], [37, 4.65, -45], foundation);
  abox(out, 'glass', [-23, 4.65, -65], [29, 22.35, -47.8], shop);
  abox(out, 'roof', [-25, 22.29, -66], [31, 23.01, -46.2], roofs[3]);
  for (let step = 0; step < options.stairs; step++) {
    const u = step / options.stairs;
    const rear = 13 + u * 9;
    const high = 1.17 + u * 3.1;
    abox(out, 'paving', [-17, 0.92, rear], [16, high, rear + 9.1 / options.stairs], stone[1]);
  }
  abox(out, 'stone', [-25, 0.91, 13], [-17, 4.36, 26], stone[2]);
  abox(out, 'stone', [16, 0.91, 13], [24, 4.36, 26], stone[0]);
}

function build(out, options) {
  court(out, options);
  galleries(out, west, -1, options);
  galleries(out, east, 1, options);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
