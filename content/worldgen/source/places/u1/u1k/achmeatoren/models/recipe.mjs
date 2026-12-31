// Achmeatoren: The dark slab tower of Achmea in Leeuwarden: a near-black shaft with a tight grid of small square windows and a glazed lookout floor at the top, beside a lower pale block.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'achmeatoren',
  title: 'Achmeatoren',
  anchor: [5.79194587,53.1980802],
  heading: 4.97,
  description: 'The dark slab tower of Achmea in Leeuwarden: a near-black shaft with a tight grid of small square windows and a glazed lookout floor at the top, beside a lower pale block.',
  estimates: ["Outline and wall positions follow the mapped building and 3 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-4.06,12.97],[16.41,12.99],[16.37,-6.04],[-4.11,-6.06]] },
    { ring: [[-4.11,-6.06],[6.67,-6.09],[6.73,-15.61],[-16.62,-15.74],[-16.6,9.21],[-4.04,9.2]] },
    { ring: [[10.82,14.91],[10.47,12.96],[-4.06,12.97],[-4.07,14.95]] }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '393c43', wall2: 'cfccc2', trim: '6a6e74', roof: '4a4c50', base: '2e3034', glass: '8fa9ba' },
  mat: { wall: 'metal_painted', wall2: 'concrete_panel', roof: 'membrane' },
  masses: [
    {
      of: 'part:0',
      h: 106,
      floors: 29,
      face: { bay: 2.1, w: 1.05, h: 0.42, surround: 'none', sill: false, frame: '9aa0a6' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: 'part:0',
      y: 106,
      h: 8.6,
      floors: [4.4,4.2],
      face: { bay: 2.1, w: 1.05, h: 0.45, sill: false, rows: { "0": { style: 'ribbon', h: 0.9 } } },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'part:1',
      h: 70,
      floors: 20,
      slot: 'wall2',
      face: { bay: 2.4, w: 1.2, h: 0.42, surround: 'none', sill: false, glass: '33414c' },
      roof: { type: 'flat', parapet: 0.9 }
    },
    { of: 'part:2', h: 10, floors: 2, face: { style: 'curtain', bay: 2.4 }, roof: { type: 'flat' } }
  ],
  parts: [{"t":"box","at":[3,115.8,3],"size":[9,2.6,8],"color":"55585e"}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
