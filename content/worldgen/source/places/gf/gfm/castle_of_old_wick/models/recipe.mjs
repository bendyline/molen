// Castle of Old Wick: The Old Man of Wick: the roofless rectangular keep of the Castle of Old Wick, a plain brown flagstone tower with broken wall tops and very few openings, standing alone on a narrow cliff headland.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_old_wick',
  title: 'Castle of Old Wick',
  anchor: [-3.08150991,58.42325203],
  heading: 58,
  description: 'The Old Man of Wick: the roofless rectangular keep of the Castle of Old Wick, a plain brown flagstone tower with broken wall tops and very few openings, standing alone on a narrow cliff headland.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '726658', trim: '857868', base: '655b4e' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', trim: 'stone_sandstone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-4.6,-3.8],[4.6,-3.8],[4.6,3.8],[-4.6,3.8],[-4.6,-3.8]],
      h: [13.5,11.2,11.6,12.6,13.5],
      thick: 1.6,
      ragged: 0.12,
      step: 1.1,
      holes: [
        { edge: 1, at: 0.5, w: 0.5, h: 1.2, sill: 5.5 },
        { edge: 2, at: 0.35, w: 0.45, h: 1, sill: 3.2 },
        { edge: 2, at: 0.6, w: 0.45, h: 1, sill: 8 },
        { edge: 3, at: 0.5, w: 1.2, h: 2.2, sill: 0, head: 'round' }
      ]
    },
    { t: 'wall', path: [[4.9,3.6],[8.2,3.2]], h: [5.5,1.5], thick: 1.4, ragged: 0.3 },
    { t: 'wall', path: [[-4.6,4.8],[-11,6.5]], h: [1.4,0.7], thick: 1.2, ragged: 0.4 }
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
