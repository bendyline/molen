// Chester Cathedral Library: A range of dark red Chester sandstone west of the cathedral: buttressed walls, pointed windows in two tiers, a parapet and a steep slate roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chester_cathedral_library',
  title: 'Chester Cathedral Library',
  anchor: [-2.89183671,53.19197425],
  heading: 66.038,
  description: 'A range of dark red Chester sandstone west of the cathedral: buttressed walls, pointed windows in two tiers, a parapet and a steep slate roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[14.65,7.32],[15.12,-1.67],[-6.1,-3.27],[-6.02,-6.96],[-10.11,-7.01],[-10.27,-3.56],[-14.76,-3.6],[-15.18,6.59]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  tone: { wall: '93584a', trim: 'ab7564', roof: '5b5f66', base: '7a4a40', glass: '2e343c', door: '3e2a20' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: 2,
      face: { style: 'gothic', bay: 3.6, w: 1.5, h: 0.66, head: 'pointed', lights: [3,3], trim: 'ab7564' },
      base: { h: 0.7, out: 0.2 },
      courses: true,
      cornice: 'corbel',
      corniceColor: 'ab7564',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'buttresses', edges: [7], n: 7, w: 0.8, d: 0.9, h: 7.6 },
    { t: 'door', edge: 0, w: 1.7, h: 2.9, head: 'pointed' },
    { t: 'chimneys', at: [[-9,0,15.4,0.9,1.2,0],[11,1.4,15.4,0.9,1.2,0]] }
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
