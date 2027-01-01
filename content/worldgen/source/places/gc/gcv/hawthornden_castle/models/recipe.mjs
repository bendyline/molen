// Hawthornden Castle: Hawthornden Castle above the North Esk: a pink sandstone house with steep slate roofs, crow-stepped gables, dormer windows and tall chimneys, beside the broken square stump of the old keep.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hawthornden_castle',
  title: 'Hawthornden Castle',
  anchor: [-3.141932,55.8609012],
  heading: 145,
  description: 'Hawthornden Castle above the North Esk: a pink sandstone house with steep slate roofs, crow-stepped gables, dormer windows and tall chimneys, beside the broken square stump of the old keep.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.3,
    z: -20.9,
    step: 6,
    nx: 8,
    h: [2,1.8,1.6,1.4,1.1,0.9,0.7,0.6,1.9,1.5,1.3,1,0.7,0.5,0.4,0.3,1.7,1.3,1,0.7,0.4,0.2,0,-0.1,1.5,1,0.7,0.3,0,-0.2,-0.4,-0.5,1.4,0.9,0.3,-0.1,-0.4,-0.7,-0.9,-1.1,1.2,0.6,0,-0.5,-0.9,-1.2,-1.5,-1.8,1,0.3,-0.3,-0.9,-1.3,-1.8,-2.1,-2.5,0.7,0.1,-0.6,-1.3,-1.9,-2.3,-2.8,-3.2]
  }
};

const design = {
  tone: { wall: 'b4897a', trim: 'c9aa98', roof: '5c6168', base: '8d6e60' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-9.6,-2.8],[-7,-1.2],[14.2,-1.4],[14.9,7.5],[2.6,10.9],[-9.6,10.6]] },
      h: 10,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.05, h: 0.55, lights: [3,4], surround: 'flat', trim: 'c9aa98', frame: 'e6e2d8' },
      base: { h: 0.8 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, over: 0.2, verge: 'stepped' }
    },
    {
      of: { ring: [[-7.4,10.3],[2.6,10.6],[2.9,14.2],[-5.5,16.5]] },
      y: 0.02,
      h: 7.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.05, h: 0.55, lights: [3,4], surround: 'flat', trim: 'c9aa98', frame: 'e6e2d8' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, verge: 'stepped' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 2, n: 3, w: 1.3, h: 1.7, roof: 'gable' },
    { t: 'dormers', mass: 0, edge: 4, n: 3, w: 1.3, h: 1.7, roof: 'gable' },
    { t: 'chimneys', at: [[-6,3.6,18.5,2,1.2,0],[6,3,17.5,1.8,1.1,0],[13.6,3,16.5,1.2,2,0]], pots: true },
    { t: 'turned', at: [-9.6,10.6], slot: 'wall', color: 'b4897a', layers: [[0,1.8],[12,1.8]] },
    { t: 'turned', at: [-9.6,10.6], slot: 'roof', color: '5c6168', layers: [[12,2.1],[16.5,0.05]] },
    {
      t: 'wall',
      path: [[-15.4,-6.9],[-10.2,-13.4],[-1.6,-6.8],[-7.6,-1.6]],
      h: [17.5,18.5,14,16.5],
      thick: 1.6,
      ragged: 0.12,
      step: 1.8,
      closed: true,
      color: 'a67c6c',
      holes: [
        { edge: 0, w: 1.2, h: 1.6, sill: 5 },
        { edge: 0, w: 1.4, h: 2, sill: 9.5 },
        { edge: 0, w: 1.1, h: 1.4, sill: 13.2 },
        { edge: 1, w: 1.2, h: 1.6, sill: 5 },
        { edge: 1, w: 1.4, h: 2, sill: 9.5 },
        { edge: 1, w: 1.1, h: 1.4, sill: 13.2 },
        { edge: 3, w: 1.2, h: 1.6, sill: 5 },
        { edge: 3, w: 1.4, h: 2, sill: 9.5 },
        { edge: 3, w: 1.1, h: 1.4, sill: 13.2 }
      ]
    },
    {
      t: 'wall',
      path: [[-8.8,-13],[-5.5,-16.2],[-0.2,-11.7],[-4,-8.4]],
      h: [6,7.5,6],
      thick: 1.2,
      ragged: 0.2,
      step: 1.8,
      color: 'a67c6c'
    }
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
