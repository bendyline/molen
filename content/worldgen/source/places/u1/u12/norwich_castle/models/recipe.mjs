// Norwich Castle: Norwich Castle keep: a tall square block of cream limestone with flat buttress strips, tiers of small Norman blind arches above a plain lower storey, a battlemented parapet and a flagpole.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'norwich_castle',
  title: 'Norwich Castle',
  anchor: [1.29606475,52.6284167],
  heading: 10.12467166,
  description: 'Norwich Castle keep: a tall square block of cream limestone with flat buttress strips, tiers of small Norman blind arches above a plain lower storey, a battlemented parapet and a flagpole.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[13.51,13.79],[13.07,-6.19],[16.38,-6.24],[16.23,-14.31],[-16.78,-13.57],[-16.18,14.49]]}],
  parts: []
};

const design = {
  tone: { wall: 'd8c29a', trim: 'e2d0ac', roof: '8a8478', base: 'bca57e', glass: '4a3f32', door: '4a3424' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 21,
      floors: [7,4.8,4.6,4.6],
      face: {
        style: 'romanesque',
        bay: 4.6,
        w: 0.9,
        h: 0.46,
        rows: {
          "0": { style: 'slits', bay: 6, w: 0.4, h: 0.22, surround: 'none' },
          "1": { style: 'arched', bay: 2.3, w: 0.9, h: 0.6, surround: 'arch' },
          "2": { style: 'arched', bay: 2.3, w: 1, h: 0.7, surround: 'arch' },
          "3": { style: 'arched', bay: 1.55, w: 0.7, h: 0.62, surround: 'arch' }
        }
      },
      base: { h: 1.6, out: 0.35 },
      courses: [1,2,3],
      cornice: 'simple',
      pilasters: { bay: 5.5, w: 1.2, d: 0.35, caps: false },
      quoins: false,
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.3, gap: 0.9, h: 1 } }
    }
  ],
  parts: [
    { t: 'box', at: [-16,0,-13], size: [2.4,23.2,2.4], slot: 'wall', deg: -1 },
    { t: 'box', at: [15.6,0,-13.4], size: [2.4,23.2,2.4], slot: 'wall', deg: -1 },
    { t: 'box', at: [-15.6,0,13.8], size: [2.4,23.2,2.4], slot: 'wall', deg: -1 },
    { t: 'box', at: [15.8,0,13.4], size: [2.4,23.2,2.4], slot: 'wall', deg: -1 },
    { t: 'door', mass: 0, edge: 5, u: 0.8, w: 2.4, h: 4, head: 'round', surround: 'arch' },
    { t: 'flag', at: [-9,22,9], h: 9 }
  ],
  bury: 1.23
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
