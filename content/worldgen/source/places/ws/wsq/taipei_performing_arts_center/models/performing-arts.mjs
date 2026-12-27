/** OMA's raised glass cube and its three cantilevered auditoria at Jiantan. */

import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.22 },
  metal: { slot: 'wall', graph: 'metal_stainless_beadblasted', roughness: 0.72, metallic: 0.27 },
  edge: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.18 },
  floor: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  grass: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.95, metallic: 0 },
};

const glass = ['334656', '415261', '384859', '3d5260', '4b5d69', '394857'].map(rgb);
const silver = ['afb7b5', 'c1c5be', 'b8bfbc', 'c8cbc4', 'b5bcb7'].map(rgb);
const globeMetal = ['b8bfbc', 'bcc1bd', 'b7bdba', 'c1c5bf', 'b9c0bd'].map(rgb);
const blueBox = ['919fa5', 'a0abb1', 'a5afb4', '939fa2'].map(rgb);
const mullion = rgb('869697');
const concrete = rgb('bab7aa');
const mutedRoof = rgb('9eaaa4');
const plazaStripe = rgb('9b988b');
const roofGrass = rgb('839368');
const lobbyTint = rgb('50676d');

const halfX = 29.8;
const halfZ = 25.2;
const lowerEdge = 10.3;
const roof = 55;
const detail = {
  skyline: { waves: 5, floors: 2, globeSides: 18, globeRings: 9, trim: false, paving: 5 },
  district: { waves: 12, floors: 5, globeSides: 28, globeRings: 16, trim: false, paving: 9 },
  street: { waves: 22, floors: 8, globeSides: 42, globeRings: 23, trim: true, paving: 15 },
  closeup: { waves: 36, floors: 12, globeSides: 60, globeRings: 30, trim: true, paving: 23 },
};

function corrugatedWalls(out, options) {
  if (options.waves > 5)
    for (let j = 1; j <= 10; j++) {
      const y = 9.8 + j * 4.04;
      for (const sign of [-1, 1]) {
        beam(
          out,
          'edge',
          [-halfX - 0.48, y, sign * (halfZ + 0.37)],
          [halfX + 0.48, y, sign * (halfZ + 0.37)],
          0.34,
          0.53,
          mullion,
        );
        beam(
          out,
          'edge',
          [sign * (halfX + 0.37), y, -halfZ - 0.48],
          [sign * (halfX + 0.37), y, halfZ + 0.48],
          0.34,
          0.53,
          mullion,
        );
      }
    }
  const walls = [
    [facade([-halfX, halfZ], [1, 0]), halfX * 2],
    [facade([halfX, halfZ], [0, -1]), halfZ * 2],
    [facade([halfX, -halfZ], [-1, 0]), halfX * 2],
    [facade([-halfX, -halfZ], [0, 1]), halfZ * 2],
  ];
  for (const [side, [F, length]] of walls.entries()) {
    const depthAt = (i) => (i === 0 || i === options.waves ? 0 : (i % 3) * 0.23);
    for (let i = 0; i < options.waves; i++) {
      const u0 = (length * i) / options.waves;
      const u1 = (length * (i + 1)) / options.waves;
      const d0 = depthAt(i);
      const d1 = depthAt(i + 1);
      for (let floor = 0; floor < options.floors; floor++) {
        const y0 = lowerEdge + ((roof - lowerEdge - 0.58) * floor) / options.floors;
        const y1 = lowerEdge + ((roof - lowerEdge - 0.58) * (floor + 1)) / options.floors;
        quad4(
          out,
          'glass',
          F.P(u0, y0, d0),
          F.P(u1, y0, d1),
          F.P(u1, y1, d1),
          F.P(u0, y1, d0),
          glass[(i * 3 + floor + side) % glass.length],
        );
      }
      if (options.trim) {
        fbox(
          out,
          'edge',
          F,
          u0 - 0.032,
          u0 + 0.032,
          lowerEdge,
          roof - 0.65,
          d0,
          d0 + 0.045,
          mullion,
        );
        for (const y of [18.1, 25.8, 35.4, 45.22, 51.1])
          beam(out, 'edge', F.P(u0, y, d0 + 0.028), F.P(u1, y, d1 + 0.028), 0.045, 0.065, mullion);
      }
    }
  }
}

function globe(out, options) {
  const center = [0.25, 34.4, 36.5];
  const radius = [20.0, 17.6, 15.1];
  const ring = (lat) =>
    Array.from({ length: options.globeSides }, (_, j) => {
      const lon = (j * 2 * Math.PI) / options.globeSides;
      return [
        center[0] + radius[0] * Math.cos(lat) * Math.sin(lon),
        center[1] + radius[1] * Math.sin(lat),
        center[2] + radius[2] * Math.cos(lat) * Math.cos(lon),
      ];
    });
  const bottom = [center[0], center[1] - radius[1], center[2]];
  const top = [center[0], center[1] + radius[1], center[2]];
  let lower = ring(Math.PI / options.globeRings - Math.PI / 2);
  for (let j = 0; j < lower.length; j++)
    tri(out, 'metal', bottom, lower[(j + 1) % lower.length], lower[j], globeMetal[1]);
  for (let i = 2; i < options.globeRings; i++) {
    const upper = ring((Math.PI * i) / options.globeRings - Math.PI / 2);
    for (let j = 0; j < upper.length; j++) {
      const k = (j + 1) % upper.length;
      quad4(
        out,
        'metal',
        lower[j],
        lower[k],
        upper[k],
        upper[j],
        globeMetal[(i + Math.floor(j / 6)) % globeMetal.length],
      );
    }
    lower = upper;
  }
  for (let j = 0; j < lower.length; j++)
    tri(out, 'metal', lower[j], lower[(j + 1) % lower.length], top, globeMetal[3]);
  abox(out, 'metal', [-15.2, 24.7, 18.3], [14, 44.2, 33.8], silver[2]);
  abox(out, 'floor', [1.01, 0.14, 36.52], [3.41, 0.85, 38.8], concrete);
  for (const [start, end] of [
    [
      [2.2, 0.78, 37.6],
      [-12.85, 23.9, 35.3],
    ],
    [
      [2.2, 0.78, 37.6],
      [12.65, 20.8, 40.7],
    ],
  ])
    beam(out, 'metal', start, end, 1.64, 1.84, silver[0]);
}

function grandTheatre(out, options) {
  const profile = [
    [-22.3, 12.1],
    [-30.0, 13.4],
    [-59.5, 27.7],
    [-65.6, 34.8],
    [-62.8, 42.9],
    [-42.6, 46.9],
    [-26.1, 49.1],
    [-21.8, 47.5],
  ];
  const front = profile.map(([x, y]) => [x, y, 13.2]);
  const back = profile.map(([x, y]) => [x, y, -27.5]);
  const frontCenter = [-36, 32, 13.2];
  const backCenter = [-36, 32, -27.5];
  for (let i = 0; i < profile.length; i++) {
    const next = (i + 1) % profile.length;
    tri(out, 'metal', front[next], front[i], frontCenter, silver[(i + 1) % silver.length]);
    tri(out, 'metal', back[i], back[next], backCenter, silver[i % silver.length]);
    quad4(
      out,
      'metal',
      front[i],
      front[next],
      back[next],
      back[i],
      silver[(i + 2) % silver.length],
    );
  }
  if (options.trim) {
    for (const z of [-27.56, 13.26])
      for (const y of [30.1, 33.2, 36.5, 40.0])
        beam(out, 'edge', [-51.0, y, z], [-24.5, y, z], 0.072, 0.1, mullion);
  }
  for (const z of [-12.4, 8.5])
    beam(out, 'metal', [-38.7, 0.64, z], [-45.2, 23.95, z * 1.1], 2.19, 2.08, silver[1]);
}

function otherVolumes(out, options) {
  // Two rear cores, separated by the narrow notch between their mapped parts.
  for (const [left, right] of [
    [-29.8, -7],
    [12, 29.8],
  ]) {
    abox(out, 'glass', [left, 0.13, -46.8], [right, 54.5, -25], glass[0]);
    abox(out, 'metal', [left, 54.5, -46.8], [right, 54.9, -25], blueBox[0]);
    if (options.trim)
      for (let j = 1; j < 12; j++)
        abox(out, 'edge', [left, 4.5 * j, -47], [right, 4.5 * j + 0.24, -46.72], mullion);
  }

  abox(out, 'metal', [22.7, 13.3, -19.9], [57.8, 35.9, 8.8], blueBox[1]);
  abox(out, 'metal', [24.2, 35.87, -20.05], [58.02, 36.54, 9.02], blueBox[2]);
  abox(out, 'grass', [27.65, 36.55, -17.2], [50.8, 36.7, 5.85], roofGrass);
  for (const z of [-16.0, 5.8])
    beam(out, 'metal', [42.7, 0.08, z], [45.6, 13.5, z], 1.57, 1.66, silver[0]);
  if (options.trim) {
    for (let i = 0; i < 11; i++) {
      const x = 25.5 + 2.48 * i;
      abox(
        out,
        'edge',
        [x - 0.045, 13.4, 8.8],
        [x + 0.045, 35.4, 8.92],
        blueBox[i % blueBox.length],
      );
    }
    for (const z of [-20.1, 9.07])
      beam(out, 'edge', [25, 36.8, z], [53.4, 36.8, z], 0.116, 0.105, mullion);
  }
}

function podium(out, options) {
  abox(out, 'floor', [-66, -0.625, -47], [58, 0.14, 49], concrete);
  for (let i = 0; i < options.paving; i++) {
    const a = -31 + (i * 79) / options.paving;
    abox(out, 'floor', [-55.2, 0.141, a], [54.6, 0.151, a + 0.22], plazaStripe, { bottom: false });
  }
  abox(out, 'floor', [-halfX, 9.15, -halfZ], [halfX, lowerEdge, halfZ], concrete);
  abox(out, 'glass', [-13.2, 0.125, -15.1], [12.2, 9.14, 15.8], lobbyTint);
  abox(
    out,
    'floor',
    [-halfX - 0.32, roof - 0.61, -halfZ - 0.32],
    [halfX + 0.32, roof - 0.23, halfZ + 0.32],
    mutedRoof,
  );
  abox(out, 'grass', [-20.8, roof - 0.22, -21], [18.8, roof - 0.08, 19.8], roofGrass);
  for (const z of [-halfZ, halfZ])
    abox(out, 'floor', [-halfX, roof - 0.25, z - 0.31], [halfX, roof, z + 0.31], mutedRoof);
  for (const x of [-halfX, halfX])
    abox(
      out,
      'floor',
      [x - 0.31, roof - 0.25, -halfZ + 0.31],
      [x + 0.31, roof, halfZ - 0.31],
      mutedRoof,
    );
  for (const x of [-20.6, 20.4]) {
    for (const z of [-20.2, 20.0])
      abox(out, 'floor', [x - 0.69, 0.125, z - 0.69], [x + 0.69, 9.16, z + 0.69], concrete);
  }
}

function build(out, options) {
  podium(out, options);
  corrugatedWalls(out, options);
  grandTheatre(out, options);
  otherVolumes(out, options);
  globe(out, options);
}

export const buildSkyline = (out) => build(out, detail.skyline);
export const buildDistrict = (out) => build(out, detail.district);
export const buildStreet = (out) => build(out, detail.street);
export const buildCloseup = (out) => build(out, detail.closeup);
