// Tower of Amfikleia: An old square stone tower at Amfikleia: thick rubble walls with small openings and a broken top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tower_of_amfikleia',
  title: 'Tower of Amfikleia',
  anchor: [22.5813889,38.6423333],
  heading: 0,
  description: 'An old square stone tower at Amfikleia: thick rubble walls with small openings and a broken top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'ab9d85', trim: 'bcae94', base: '8f836f' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-3.4,3.4],[3.4,3.4],[3.4,-3.4],[-3.4,-3.4]],
      closed: true,
      thick: 1,
      h: [10.5,11,9,8],
      ragged: 0.22,
      step: 1.1,
      holes: [
        { edge: 0, at: 3.4, n: 1, w: 1.1, h: 2, sill: 0, head: 'round' },
        { edge: 0, at: 3.4, n: 1, w: 0.6, h: 1, sill: 5.4, head: 'flat' },
        { edge: 1, at: 3.4, n: 1, w: 0.6, h: 1, sill: 4.6, head: 'flat' },
        { edge: 2, at: 3.4, n: 1, w: 0.6, h: 0.9, sill: 3.4, head: 'flat' },
        { edge: 3, at: 3.4, n: 1, w: 0.6, h: 0.9, sill: 6, head: 'flat' }
      ]
    },
    { t: 'box', at: [0,0,4.1], size: [2.2,0.4,0.8], color: '8f836f', deg: 0 }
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
