// Cape San Blas Light: The Cape San Blas Light at Port St. Joe: a white iron skeleton tower round a white stair tube with a black watch room and lantern, between two white keepers’ houses with deep porches, one roofed grey and one red.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_san_blas_light',
  title: 'Cape San Blas Light',
  anchor: [-85.30649112,29.81320353],
  heading: 0,
  description: 'The Cape San Blas Light at Port St. Joe: a white iron skeleton tower round a white stair tube with a black watch room and lantern, between two white keepers’ houses with deep porches, one roofed grey and one red.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f1f1ec', trim: 'f4f3ee', roof: '6d747a', base: '8a5a48', glass: '2f3a42', door: '3c4a40' },
  mat: { wall: 'wood_painted_lap', trim: 'metal_painted', roof: 'shingle_asphalt', base: 'brick' },
  masses: [
    {
      of: { rect: [9,-23,9,12,0] },
      h: 7,
      color: 'f1f1ec',
      floors: 2,
      face: { style: 'cottage', bay: 2.4, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: '6e7a64' },
      base: { h: 1 },
      cornice: 'eaves',
      corniceColor: '6e7a64',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3, color: '8b9096' }
    },
    {
      of: { rect: [34,-32,9,12,0] },
      h: 7,
      color: 'f1f1ec',
      floors: 2,
      face: { style: 'cottage', bay: 2.4, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: '6e7a64' },
      base: { h: 1 },
      cornice: 'eaves',
      corniceColor: '6e7a64',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3, color: '9a3c34' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 23.5,
      r: 4.4,
      top: 1.6,
      n: 4,
      legs: 4,
      stages: 4,
      tube: 0.9,
      tubeColor: 'f1f1ec',
      color: 'e9e9e4',
      gallery: { out: 0.85, style: 'plain', color: '1f2124', deck: 'eeede8' },
      watch: { r: 1.7, h: 2.2, out: 0.5, color: '1f2124' },
      lantern: { r: 1.45, h: 1.9, sill: 0.35, n: 8, color: '1f2124', roof: '1f2124', top: 'dome', rise: 0.9, vane: true }
    },
    {
      t: 'veranda',
      mass: 0,
      edges: 'all',
      depth: 2.4,
      h: 3,
      y: 1,
      bay: 2.6,
      color: 'f4f3ee',
      rail: true,
      roofColor: '8b9096'
    },
    {
      t: 'veranda',
      mass: 1,
      edges: 'all',
      depth: 2.4,
      h: 3,
      y: 1,
      bay: 2.6,
      color: 'f4f3ee',
      rail: true,
      roofColor: '9a3c34'
    },
    { t: 'chimneys', at: [[9,-23,11.6,0.8,0.8,0],[34,-32,11.6,0.8,0.8,0]], color: '9a5443' }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
