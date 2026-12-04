/** Parallel concrete box girders and the asymmetric approach viaducts on the Niger. */

import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  girder: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  pier: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  guard: { slot: 'trim', graph: 'metal_painted', roughness: 0.73, metallic: 0.17 },
  asphalt: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.94, metallic: 0 },
};

const grey = ['a7a294', 'b3ac9b', 'a6a395', 'a29e91'].map(rgb);
const pier = rgb('a39f91');
const underside = rgb('938e7f');
const cap = rgb('bab5aa');
const asphalt = rgb('5e605c');
const rail = rgb('8c918b');
const lane = rgb('c9c9b9');
const light = rgb('a8a9a1');

const start = -1070;
const end = 520;
const sections = [40, ...Array(13).fill(55), 90, 150, 150, 150, 90, 55, 55, 55, 40];
const width = 15.05;
const detail = {
  skyline: { mainSegments: 1, pierSplit: false, lit: false, paint: false, lampStep: 0 },
  district: { mainSegments: 3, pierSplit: true, lit: true, paint: false, lampStep: 149 },
  street: { mainSegments: 7, pierSplit: true, lit: true, paint: true, lampStep: 45 },
  closeup: { mainSegments: 10, pierSplit: true, lit: true, paint: true, lampStep: 34 },
};
const roadY = (x) => 28 - (2.15 * Math.abs(x)) / 1070;

function transverseSection(x, side, depth) {
  const y = roadY(x);
  const center = side * 7.77;
  return {
    outer: [x, y - 0.24, side * width],
    inner: [x, y - 0.24, side * 0.55],
    outFoot: [x, y - depth, center + side * 3.9],
    inFoot: [x, y - depth, center - side * 3.9],
    roadOuter: [x, y - 0.019, side * (width - 0.47)],
    roadInner: [x, y - 0.019, side * 0.79],
  };
}

function deckSegment(out, a, b, right, shade) {
  const face = (slot, quad, color, flip) =>
    quad4(out, slot, ...(flip ? quad.toReversed() : quad), color);
  face('girder', [a.outer, b.outer, b.inner, a.inner], shade, !right);
  face('girder', [a.inFoot, b.inFoot, b.outFoot, a.outFoot], underside, !right);
  face('girder', [a.outFoot, b.outFoot, b.outer, a.outer], shade, !right);
  face('girder', [a.inner, b.inner, b.inFoot, a.inFoot], shade, !right);
  face('asphalt', [a.roadOuter, b.roadOuter, b.roadInner, a.roadInner], asphalt, !right);
}

function boxGirders(out, x0, x1, index, options) {
  const main = index >= 14 && index < 19;
  const segments = main ? options.mainSegments : 1;
  const depth = (t) => (main ? 3.15 + 4.22 * Math.pow(Math.abs(2 * t - 1), 2) : 2.54);
  for (const side of [-1, 1]) {
    for (let i = 0; i < segments; i++) {
      const t0 = i / segments,
        t1 = (i + 1) / segments;
      const a = transverseSection(x0 + (x1 - x0) * t0, side, depth(t0));
      const b = transverseSection(x0 + (x1 - x0) * t1, side, depth(t1));
      deckSegment(out, a, b, side > 0, grey[(index + i) % grey.length]);
      if (options.lit) {
        for (const z of [side * (width - 0.23), side * 0.59])
          beam(
            out,
            'girder',
            [a.outer[0], roadY(a.outer[0]) + 0.31, z],
            [b.outer[0], roadY(b.outer[0]) + 0.31, z],
            0.32,
            0.63,
            cap,
          );
      }
    }
  }
}

function support(out, station, special, options) {
  const y = roadY(station) - (special ? 7.28 : 2.45);
  const halfLength = special ? 2.61 : 1.88;
  const footprint = special ? 3.16 : 2.1;
  if (!options.pierSplit) {
    abox(out, 'pier', [station - halfLength, 0, -10.2], [station + halfLength, y, 10.2], pier);
    return;
  }
  for (const z of [-7.58, 7.58]) {
    abox(
      out,
      'pier',
      [station - halfLength, 0, z - footprint],
      [station + halfLength, y - 1.37, z + footprint],
      pier,
    );
    abox(
      out,
      'pier',
      [station - halfLength - 0.38, y - 1.37, z - footprint - 1.2],
      [station + halfLength + 0.38, y, z + footprint + 1.2],
      cap,
    );
  }
}

function lightsAndTrafficLines(out, options) {
  if (!options.lit) return;
  const xPositions = options.lampStep;
  for (let x = 0; x <= Math.max(Math.abs(start), end); x += xPositions) {
    for (const sign of x === 0 ? [1] : [-1, 1]) {
      const station = x * sign;
      if (station <= start || station >= end) continue;
      const y = roadY(station);
      abox(
        out,
        'girder',
        [station - 0.64, y - 0.66, -0.77],
        [station + 0.64, y + 0.036, 0.77],
        cap,
      );
      abox(out, 'guard', [station - 0.12, y, -0.11], [station + 0.12, y + 9, 0.11], light);
      for (const aside of [-1, 1])
        beam(
          out,
          'guard',
          [station, y + 8.55, 0],
          [station, y + 8.8, 2.8 * aside],
          0.075,
          0.11,
          light,
        );
    }
  }
  if (!options.paint) return;
  const stripe = (x, z) => {
    const endX = Math.min(end, x + 5.5);
    const y = roadY(x) + 0.012,
      e = roadY(endX) + 0.012;
    quad4(
      out,
      'asphalt',
      [x, y, z + 0.045],
      [endX, e, z + 0.045],
      [endX, e, z - 0.045],
      [x, y, z - 0.045],
      lane,
    );
  };
  for (let x = start + 5; x < end; x += 12.4)
    for (const z of [-9.46, -5.12, 5.12, 9.46]) stripe(x, z);
}

function build(out, options) {
  let x = start;
  abox(out, 'pier', [start - 4.3, 0, -width], [start, roadY(start) - 0.22, width], pier);
  for (const [i, length] of sections.entries()) {
    const next = x + length;
    boxGirders(out, x, next, i, options);
    if (i !== sections.length - 1) support(out, next, i >= 13 && i < 19, options);
    x = next;
  }
  abox(out, 'pier', [end, 0, -width], [end + 4.3, roadY(end) - 0.22, width], pier);
  lightsAndTrafficLines(out, options);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
