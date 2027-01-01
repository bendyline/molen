// St Doulagh's Church: St Doulagh's Church near Dublin: a small grey stone church with very steep roofs, a tall east gable with two lancets and a small round window, and a square battlemented tower rising from the old stone-roofed half.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_doulagh_s_church',
  title: 'St Doulagh\'s Church',
  anchor: [-6.17906032,53.41515579],
  heading: 95.19442891,
  description: 'St Doulagh\'s Church near Dublin: a small grey stone church with very steep roofs, a tall east gable with two lancets and a small round window, and a square battlemented tower rising from the old stone-roofed half.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8f8b81', trim: 'a9a498', roof: '6c6a65', base: '77736a', glass: '2b3036', door: '3a2c22' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-2.3,2,7.2,19.4,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 0.6, h: 0.5, sillAt: 0.3, surround: 'arch' },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 58, over: 0.2, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [3.3,-5.6,4.6,11.4,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 0.6, h: 0.5, sillAt: 0.3, surround: 'arch' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 56, over: 0.1, dir: 90, color: '7d7a72' }
    },
    {
      of: { rect: [3,-5.9,4.8,4.8,0] },
      h: 14.2,
      floors: [4.5,4.5,4.2],
      y: 0.02,
      face: {
        style: 'lancet',
        bay: 3.6,
        w: 0.45,
        h: 0.4,
        sillAt: 0.3,
        surround: 'arch',
        n: 1,
        rows: { "2": { n: 2, w: 0.55, h: 0.45 } }
      },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.55, h: 0.8 } }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, x: 2.5, y: 2, w: 0.7, h: 3.6, head: 'pointed', surround: 'arch' },
    { t: 'window', mass: 0, edge: 2, x: 4.7, y: 2, w: 0.7, h: 3.6, head: 'pointed', surround: 'arch' },
    { t: 'rose', mass: 0, edge: 2, y: 7.2, r: 0.6, petals: 4 },
    { t: 'buttresses', mass: 0, edges: [2], n: 2, w: 0.7, d: 0.6, h: 3.8 },
    {
      t: 'portal',
      mass: 0,
      edge: 3,
      u: 0.8,
      w: 2.2,
      h: 2.6,
      d: 1.2,
      doorW: 1.2,
      doorH: 2.1,
      rise: 1.3,
      roofColor: '6c6a65'
    },
    { t: 'door', mass: 1, edge: 1, u: 0.8, w: 1.2, h: 2.2, head: 'pointed', surround: 'arch' }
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
