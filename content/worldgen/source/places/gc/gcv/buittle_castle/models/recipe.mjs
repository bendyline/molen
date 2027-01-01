// Buittle Castle: Buittle Castle near Dalbeattie: on a grassy platform above the Urr Water only two ragged lumps of the gatehouse masonry still stand, one still carrying part of an arch, with low broken stubs round them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'buittle_castle',
  title: 'Buittle Castle',
  anchor: [-3.8447033,54.9353617],
  heading: 5,
  description: 'Buittle Castle near Dalbeattie: on a grassy platform above the Urr Water only two ragged lumps of the gatehouse masonry still stand, one still carrying part of an arch, with low broken stubs round them.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '6e6a60', roof: '6c7244', base: '6e6a60', trim: '6c7244', glass: '222222', door: '333333' },
  mat: { wall: 'stone_drywall', roof: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-7,0],[-1.6,0.4]],
      h: [5.8,6.4],
      thick: 2.4,
      color: '6e6a60',
      ragged: 0.34,
      step: 0.6,
      holes: [{"edge":0,"at":3.4,"w":1.9,"h":3.4,"sill":0.4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[2.6,0.6],[5,0.2],[7.4,-1.6]],
      h: [3,6.2,4],
      thick: 2.6,
      color: '6e6a60',
      ragged: 0.45,
      step: 0.6
    },
    { t: 'wall', path: [[-7,-1],[-8,-5],[-7,-8]], h: [2.4,1.2,0.6], thick: 1.8, color: '6e6a60', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[7.4,-3],[8.5,-8]], h: [1.6,0.6], thick: 1.6, color: '6e6a60', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[-3,-9],[3,-9.6]], h: [0.9,0.5], thick: 1.4, color: '6e6a60', ragged: 0.3, step: 1.4 },
    { t: 'ivy', path: [[-6,1.65],[-4.6,1.75]], w: 1.4, h: 1.2, y: 4.2, color: '6c7244', over: true },
    { t: 'ivy', path: [[3.6,1.75],[5.4,1.4]], w: 1.6, h: 1.4, y: 3.4, color: '6c7244', over: true }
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
