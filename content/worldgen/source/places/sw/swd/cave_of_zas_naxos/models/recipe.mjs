// Cave of Zas: Cave of Zas: a long low mouth under a level cream and grey marble lip, with loose pale blocks before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cave_of_zas_naxos',
  title: 'Cave of Zas',
  anchor: [25.49891131,37.0349061],
  heading: 69,
  description: 'Cave of Zas: a long low mouth under a level cream and grey marble lip, with loose pale blocks before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'd7c9af', wall: '918367' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '918367',
      toward: [0.03,1],
      w: 9,
      h: 2.5,
      wide: 21,
      high: 5.6,
      arch: 3.4,
      skew: 0.2,
      stain: '938674',
      ledges: 0.15,
      seed: 23
    },
    { t: 'rock', at: [-2.4,1.6], w: 1.5, d: 1.2000000000000002, h: 0.8, shape: 'boulder', color: 'd3c6ae', seed: 2 },
    { t: 'rock', at: [-0.6,2.4], w: 1.1, d: 0.8800000000000001, h: 0.6, shape: 'boulder', color: 'cfc2ab', seed: 3 },
    { t: 'rock', at: [1.4,1.9], w: 1.3, d: 1.04, h: 0.7, shape: 'boulder', color: 'd8ccb5', seed: 4 },
    { t: 'rock', at: [3,2.8], w: 0.9, d: 0.7200000000000001, h: 0.5, shape: 'boulder', color: 'cbbda4', seed: 5 }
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
