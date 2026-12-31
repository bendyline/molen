// IRT Powerhouse: Power station of 1904 filling a Manhattan block: tan brick and terracotta, a long row of giant arched windows between pilasters, a deep cornice, and one tall round chimney above the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'irt_powerhouse',
  title: 'IRT Powerhouse',
  anchor: [-73.9920964,40.7719012],
  heading: 28.989,
  description: 'Power station of 1904 filling a Manhattan block: tan brick and terracotta, a long row of giant arched windows between pilasters, a deep cornice, and one tall round chimney above the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[121.49,31.73],[121.61,-30.12],[-89.25,-30.91],[-89.22,-29.9],[-121.81,-29.94],[-121.88,30.59]]}],
  parts: []
};

const design = {
  front: 5,
  tone: { wall: 'a08c74', trim: 'b9ab92', roof: '77726a', base: '8a8276', glass: '39444a', door: '3c342c' },
  mat: { wall: 'brick', roof: 'membrane', base: 'stone_granite', trim: 'stone_limestone' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 26,
      floors: [5.5,12,4.5,4],
      face: {
        style: 'classical',
        bay: 9,
        w: 3,
        h: 0.6,
        surround: 'flat',
        rows: { "1": { style: 'arched', bay: 9, w: 5, h: 0.86, head: 'round', surround: 'arch', lights: [4,5] } }
      },
      base: { h: 2, out: 0.3 },
      courses: [1,2,3],
      cornice: 'classical',
      corniceScale: 2,
      pilasters: { bay: 9, w: 1.6, d: 0.45 },
      roof: { type: 'flat', parapet: 2.2 }
    },
    {
      of: { rect: [0,-0.3,222,40,0] },
      y: 26,
      h: 4.5,
      floors: 1,
      face: { style: 'classical', bay: 9, w: 3, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 14, dir: 0 }
    }
  ],
  parts: [
    { t: 'turned', at: [-22,-8], layers: [[26,7],[34,6.6],[106,4.8],[108,5.3],[110,5.1]], color: 'b8b2a6', slot: 'wall' }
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
