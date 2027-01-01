// Coverham Abbey: A long two-storey house of pale grey Dales stone under stone-slate roofs with chimneys, beside the standing fragment of the abbey church wall with its pointed arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'coverham_abbey',
  title: 'Coverham Abbey',
  anchor: [-1.83878226,54.27298861],
  heading: 79.9920202,
  description: 'A long two-storey house of pale grey Dales stone under stone-slate roofs with chimneys, beside the standing fragment of the abbey church wall with its pointed arches.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-19.12,19.16],[-11.53,19.26],[19.04,20.58],[19.4,3.47],[8.89,2.86],[8.49,9.16],[5.86,9.06],[8.59,-19.5],[2.34,-20.25],[-0.28,8.67],[-18.56,7.93]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: 'aaa395', trim: 'bdb6a6', roof: '6f6c66', base: '8f887a', glass: '333b40', door: '4a3a2c' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 5.8,
      floors: 2,
      face: { style: 'cottage', bay: 3.3, w: 1.1, h: 0.5, lights: [2,2], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.35, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[-16,14,11.5,1.6,0.8],[1,14.5,11.8,1.6,0.8],[16,14.5,11.5,1.6,0.8],[5.4,-16,11.2,0.8,1.6]] },
    { t: 'door', edge: 1, u: 0.5, w: 1.4, h: 2.4, head: 'pointed' },
    {
      t: 'wall',
      path: [[-22,-4],[-7,-4]],
      h: [7.6,8.2],
      thick: 1.1,
      ragged: 0.22,
      step: 1.1,
      holes: [
        { edge: 0, at: 4.5, n: 1, bay: 4, w: 2.6, h: 4.2, sill: 0, head: 'pointed' },
        { edge: 0, at: 11, n: 1, bay: 4, w: 2.6, h: 4.4, sill: 0, head: 'pointed' }
      ]
    },
    { t: 'wall', path: [[-22,-4],[-22,5]], h: [3,7.5], thick: 1.1, ragged: 0.45, step: 0.9 },
    { t: 'wall', path: [[-7,-4],[-7,1.5]], h: [6.4,2.5], thick: 1.1, ragged: 0.4, step: 0.9 }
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
