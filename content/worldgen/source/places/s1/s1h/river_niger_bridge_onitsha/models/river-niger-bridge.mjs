/** The 1965 Niger crossing with continuous open steelwork and concrete river piers. */

import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: {
    slot: 'trim',
    graph: 'metal_painted',
    roughness: 0.72,
    metallic: 0.19,
    doubleSided: true,
  },
  footing: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  deck: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.94, metallic: 0 },
  rail: { slot: 'trim', graph: 'metal_stainless', roughness: 0.73, metallic: 0.16 },
};

const steel = ['747b77', '7d847f', '6e7673', '80857d'].map(rgb);
const repairs = ['74736b', '7e7c72', '706e64', '7a7769'].map(rgb);
const paving = rgb('5f615c');
const walkway = rgb('969388');
const painted = rgb('acab9c');
const stone = rgb('aaa392');
const pier = rgb('918b7d');

const start = -702;
const deckY = 20.6;
const width = 7.55;
const sections = [95, 95, 128, 128, 128, 128, 128, 128, 128, 128, 95, 95];
const detail = {
  skyline: { count: 3, solid: false, ties: 0, secondaries: false },
  district: { count: 8, solid: false, ties: 3, secondaries: false },
  street: { count: 10, solid: true, ties: 5, secondaries: true },
  closeup: { count: 15, solid: true, ties: 8, secondaries: true },
};

function strip(out, a, b, size, tint) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length = Math.hypot(dx, dy);
  const ox = (size * dy) / (2 * length),
    oy = (-size * dx) / (2 * length);
  quad4(
    out,
    'steel',
    [a[0] + ox, a[1] + oy, a[2]],
    [b[0] + ox, b[1] + oy, b[2]],
    [b[0] - ox, b[1] - oy, b[2]],
    [a[0] - ox, a[1] - oy, a[2]],
    tint,
  );
}
function member(out, a, b, size, tint, solid) {
  if (solid) beam(out, 'steel', a, b, size, size * 0.8, tint);
  else strip(out, a, b, size, tint);
}

function footing(out, x, land) {
  if (land) {
    abox(out, 'footing', [x - 2.5, 0, -8.15], [x + 2.5, deckY - 0.44, 8.1], stone);
    return;
  }
  abox(out, 'footing', [x - 1.98, 0, -4.8], [x + 1.98, deckY - 1.63, 4.8], pier);
  abox(out, 'footing', [x - 2.52, deckY - 1.63, -7.03], [x + 2.52, deckY - 0.39, 7.03], stone);
}

function girder(out, x0, x1, i, options) {
  const { count, solid } = options;
  const top = i < 2 ? 30.25 : i > 9 ? 28.85 : 31.22;
  const tint = i > 9 ? repairs : steel;
  const across = 5.49;
  const lower = deckY + 0.31;
  const stations = Array.from({ length: count + 1 }, (_, j) => {
    return x0 + ((x1 - x0) * j) / count;
  });
  abox(out, 'deck', [x0, deckY - 0.44, -6.0], [x1, deckY, 6.0], paving);
  for (const z of [-6.04, 6.04])
    abox(out, 'footing', [x0, deckY - 0.21, z - 0.75], [x1, deckY + 0.16, z + 0.75], walkway);
  for (const sign of [-1, 1]) {
    const z = across * sign;
    member(out, [x0, lower, z], [x1, lower, z], 0.64, tint[0], solid);
    member(out, [x0 + 0.11, top, z], [x1 - 0.11, top, z], 0.45, tint[1], solid);
    for (let j = 0; j < count; j++) {
      const a = stations[j];
      const b = stations[j + 1];
      const lift = j % 2 === 0;
      member(
        out,
        [a, lift ? lower : top, z],
        [b, lift ? top : lower, z],
        options.solid ? 0.41 : 0.61,
        tint[j % tint.length],
        solid,
      );
      if (options.secondaries) {
        member(out, [b, lower, z], [b, top, z], 0.19, tint[2], solid);
        if (i > 9 || j % 2 === 0)
          member(out, [a, lift ? top : lower, z], [b, lift ? lower : top, z], 0.2, tint[3], solid);
      }
    }
  }
  if (options.ties) {
    abox(
      out,
      'rail',
      [x0, deckY + 1.01, -width + 0.77],
      [x1, deckY + 1.14, -width + 0.89],
      painted,
    );
    abox(out, 'rail', [x0, deckY + 1.01, width - 0.89], [x1, deckY + 1.14, width - 0.77], painted);
  }
  const countTies = options.ties;
  for (let level = 0; level < countTies; level++) {
    const x = x0 + ((x1 - x0) * (level + 0.5)) / countTies;
    beam(out, 'steel', [x, top - 0.29, -across], [x, top - 0.29, across], 0.36, 0.36, tint[2]);
    if (options.secondaries) {
      const dx = (x1 - x0) / (countTies * 2);
      beam(
        out,
        'steel',
        [x - dx, top - 0.3, -across],
        [x + dx, top - 0.3, across],
        0.24,
        0.26,
        tint[2],
      );
      for (const z of [-6.71, 6.71])
        abox(
          out,
          'rail',
          [x - 0.066, deckY + 0.13, z - 0.069],
          [x + 0.066, deckY + 1.1, z + 0.069],
          painted,
        );
    }
  }
}

function build(out, options) {
  let station = start;
  footing(out, station, true);
  for (const [i, length] of sections.entries()) {
    girder(out, station, station + length, i, options);
    station += length;
    footing(out, station, i === sections.length - 1);
  }
  // Small cap at the highest continuous truss portal.
  abox(out, 'steel', [-1.9, 31.24, -5.8], [-1.4, 31.4, 5.8], steel[1]);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
