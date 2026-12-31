// Staverns Fortress: The citadel blockhouse on its islet off Stavern: a thick grey stone storey, a dark timber gun floor and a large grey pyramid roof, with a stone wall beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'staverns_fortress',
  title: 'Staverns Fortress',
  anchor: [10.0496442,58.9957012],
  heading: 45,
  description: 'The citadel blockhouse on its islet off Stavern: a thick grey stone storey, a dark timber gun floor and a large grey pyramid roof, with a stone wall beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9a9488', wall2: '4a3f38', trim: 'b4aea0', roof: '74777a', base: '807a70', glass: '1e1c1a' },
  mat: { wall: 'stone_drywall', wall2: 'wood_vertical', roof: 'shingle_cedar', trim: 'stone_granite' },
  masses: [
    {
      of: { ring: [[6.8,3.9],[12.1,-6.6],[3.4,-11],[-1.9,-0.5]] },
      h: 5.4,
      floors: 1,
      face: { style: 'slits', bay: 4, w: 0.7, h: 0.22, sillAt: 0.55 },
      base: { h: 1, out: 0.4 },
      cornice: 'simple',
      roof: { type: 'none' }
    },
    {
      of: { ring: [[6.8,3.9],[12.1,-6.6],[3.4,-11],[-1.9,-0.5]] },
      grow: 0.3,
      y: 5.4,
      h: 2.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 1.8, w: 0.9, h: 0.4, sillAt: 0.3 },
      roof: { type: 'pyramid', rise: 6.4, over: 0.8, finial: 'ball' }
    },
    {
      of: { ring: [[-2.9,-0.7],[0.6,-5.3],[-4.7,-8],[-7.3,-3]] },
      h: 3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [{"t":"door","edge":3,"mass":0,"w":1.4,"h":2.4,"head":"round"}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
