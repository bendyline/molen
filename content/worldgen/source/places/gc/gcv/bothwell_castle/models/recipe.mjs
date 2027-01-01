// Bothwell Castle: Bothwell Castle above the Clyde: a ruin of warm red sandstone with a great round donjon broken open to the courtyard, a tall intact round tower with a corbelled crown at the south-east corner, ragged curtain walls and the great hall with its row of arched windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bothwell_castle',
  title: 'Bothwell Castle',
  anchor: [-4.09503257,55.80945975],
  heading: 6.84277341,
  description: 'Bothwell Castle above the Clyde: a ruin of warm red sandstone with a great round donjon broken open to the courtyard, a tall intact round tower with a corbelled crown at the south-east corner, ragged curtain walls and the great hall with its row of arched windows.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -53.2,
    z: -71.3,
    step: 6,
    nx: 19,
    h: [1.4,1.8,2.1,2.4,2.8,3.2,3.6,3.9,4.2,4.5,4.8,5,5.3,5.5,5.8,6,6.2,6.5,6.7,0.8,1.2,1.6,2.1,2.5,2.9,3.3,3.7,4,4.3,4.6,4.9,5.2,5.4,5.6,5.9,6.1,6.4,6.6,0.2,0.7,1.2,1.7,2.1,2.6,3,3.4,3.8,4.1,4.4,4.7,5,5.3,5.5,5.7,6,6.2,6.5,-0.3,0.2,0.7,1.3,1.7,2.2,2.7,3.1,3.5,3.8,4.2,4.5,4.8,5,5.3,5.5,5.8,6,6.3,-0.9,-0.3,0.3,0.8,1.3,1.8,2.3,2.7,3.1,3.5,3.8,4.2,4.5,4.8,5.1,5.3,5.6,5.8,6.1,-1.4,-0.8,-0.2,0.3,0.8,1.4,1.9,2.3,2.7,3.1,3.5,3.9,4.2,4.5,4.8,5.1,5.4,5.6,5.9,-1.9,-1.3,-0.7,-0.2,0.3,0.9,1.4,1.9,2.3,2.7,3.2,3.6,3.9,4.2,4.5,4.8,5.1,5.4,5.7,-2.5,-1.8,-1.2,-0.7,-0.1,0.4,1,1.5,1.9,2.3,2.7,3.1,3.5,3.9,4.2,4.5,4.8,5.1,5.4,-2.9,-2.3,-1.7,-1.2,-0.6,0,0.5,1,1.4,1.9,2.3,2.7,3.1,3.5,3.8,4.2,4.5,4.7,5,-3.3,-2.8,-2.2,-1.7,-1.1,-0.5,0.1,0.5,1,1.4,1.9,2.3,2.7,3.1,3.4,3.8,4.1,4.3,4.6,-3.7,-3.2,-2.7,-2.2,-1.6,-1,-0.4,0,0.5,0.9,1.4,1.8,2.2,2.6,3,3.3,3.6,3.9,4.2,-4.2,-3.6,-3.2,-2.6,-2.1,-1.5,-0.9,-0.5,0,0.5,0.9,1.4,1.7,2.1,2.5,2.8,3.1,3.4,3.7,-4.7,-4.1,-3.6,-3,-2.5,-1.9,-1.4,-0.9,-0.5,0,0.5,0.9,1.3,1.6,2,2.3,2.6,3,3.2,-5.4,-4.8,-4.2,-3.6,-3,-2.4,-1.9,-1.4,-0.9,-0.4,0,0.4,0.8,1.2,1.5,1.8,2.1,2.4,2.7,-6.3,-5.6,-4.9,-4.2,-3.5,-2.9,-2.3,-1.8,-1.3,-0.8,-0.4,0,0.3,0.6,0.9,1.3,1.6,1.9,2.2,-7.5,-6.8,-6,-5.1,-4.1,-3.3,-2.7,-2.1,-1.7,-1.3,-0.9,-0.6,-0.3,0,0.3,0.6,0.9,1.1,1.4,-8.8,-8.1,-7.2,-6.1,-4.9,-3.9,-3.2,-2.7,-2.3,-1.9,-1.6,-1.3,-1,-0.7,-0.5,-0.2,0.1,0.3,0.5]
  }
};

const design = {
  front: 0,
  tone: { wall: '8e5c4a', roof: '5e524a', base: '7e5042', trim: '9a6a54', glass: '201815', door: '3a2a20' },
  mat: { wall: 'stone_sandstone', roof: 'gravel' },
  masses: [
    {
      of: { circle: [42,13.2,5.8,20] },
      h: 23,
      floors: 1,
      face: 'blank',
      base: { h: 2, out: 0.5 },
      cornice: 'corbel',
      corniceScale: 1.6,
      corniceColor: '9a6a54',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1, gap: 0.8, h: 0.8 }, coping: '9a6a54' }
    }
  ],
  parts: [
    { t: 'box', at: [42,17,19], size: [0.6,1.3,0.12], color: '201815' },
    { t: 'box', at: [40.4,11,18.75], size: [0.6,1.3,0.12], color: '201815' },
    { t: 'box', at: [44.2,6,18.549999999999997], size: [0.6,1.3,0.12], color: '201815' },
    { t: 'box', at: [41.4,14,18.95], size: [0.6,1.3,0.12], color: '201815' },
    {
      t: 'wall',
      path: [[-35.45,6.61],[-40.94,7.17],[-45.59,4.21],[-47.4,-1],[-45.59,-6.21],[-40.94,-9.17],[-35.45,-8.61]],
      h: [13,19,23,24,25,23,16],
      thick: 3.2,
      color: '8e5c4a',
      ragged: 0.16,
      step: 1.3,
      holes: [
        { edge: 0, at: 5, sill: 7, w: 0.6, h: 1.2, head: 'round' },
        { edge: 2, at: 2, sill: 12, w: 1, h: 2, head: 'pointed' },
        { edge: 3, at: 1.6, sill: 6, w: 0.6, h: 1.4, head: 'round' },
        { edge: 3, at: 2, sill: 17, w: 0.8, h: 1.4, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-35.4,-8.6],[-31.5,-3],[-34,3],[-30,8],[-23,13]],
      h: [16,22,9,17,12],
      thick: 2.8,
      color: '7e5042',
      ragged: 0.3,
      step: 1.4
    },
    { t: 'wall', path: [[-30,11],[-22,16]], h: [12,14], thick: 2.6, color: '8e5c4a', ragged: 0.3, step: 1.4 },
    {
      t: 'wall',
      path: [[-16.8,16.6],[-17.41,18.48],[-19.01,19.64],[-20.99,19.64],[-22.59,18.48],[-23.2,16.6],[-22.59,14.72],[-20.99,13.56],[-19.01,13.56],[-17.41,14.72],[-16.8,16.6]],
      h: 16,
      thick: 1.6,
      color: '8e5c4a',
      ragged: 0.22,
      step: 1.3
    },
    {
      t: 'wall',
      path: [[-16.6,16],[-3,15],[15,14.8],[37,14.4]],
      h: [11,9.5,12,13],
      thick: 2.6,
      color: '8e5c4a',
      ragged: 0.2,
      step: 1.4,
      holes: [
        { edge: 1, bay: 7, w: 0.7, h: 1.4, sill: 4, head: 'round' },
        { edge: 2, bay: 6, w: 1, h: 2, sill: 5, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[42.6,8],[42,-6],[41,-16.4]],
      h: [17,15,13],
      thick: 2.4,
      color: '8e5c4a',
      ragged: 0.25,
      step: 1.4,
      holes: [
        { edge: 0, bay: 3.2, w: 1.4, h: 2.8, sill: 7, head: 'round' },
        { edge: 1, bay: 3.2, w: 1.4, h: 2.8, sill: 7, head: 'round' },
        { edge: 0, bay: 4, w: 0.8, h: 1.2, sill: 2.5, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[31,9],[31,-15]],
      h: [13,11],
      thick: 1.8,
      color: '9a6a54',
      ragged: 0.14,
      step: 1.4,
      holes: [
        { edge: 0, bay: 2.7, w: 1.7, h: 3.6, sill: 5.6, head: 'round' },
        { edge: 0, at: 4, w: 2, h: 3, sill: 0.1, head: 'round' }
      ]
    },
    { t: 'wall', path: [[31,9],[38,9.4]], h: [14,16], thick: 1.8, color: '8e5c4a', ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[31,-5],[41,-5.4]], h: [8,6], thick: 1.4, color: '7e5042', ragged: 0.3, step: 1.4 },
    {
      t: 'wall',
      path: [[41,-16.4],[8,-16.6],[-6,-16.8],[-25,-17],[-30,-18.5]],
      h: [9,4,6,3,5],
      thick: 2.4,
      color: '8e5c4a',
      ragged: 0.35,
      step: 1.4,
      holes: [{"edge":0,"bay":6,"w":0.7,"h":1.3,"sill":3,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[5,-16],[5,-10],[11,-10],[11,-16]],
      h: [5,3,4,6],
      thick: 1.6,
      color: '7e5042',
      ragged: 0.3,
      step: 1.4
    },
    {
      t: 'wall',
      path: [[-4.8,-61.5],[-5.53,-59.27],[-7.43,-57.89],[-9.77,-57.89],[-11.67,-59.27],[-12.4,-61.5],[-11.67,-63.73],[-9.77,-65.11],[-7.43,-65.11],[-5.53,-63.73],[-4.8,-61.5]],
      h: 0.7,
      thick: 1.2,
      color: '9a6a54',
      ragged: 0.25,
      step: 1.3
    },
    {
      t: 'wall',
      path: [[8.8,-63],[8.07,-60.77],[6.17,-59.39],[3.83,-59.39],[1.93,-60.77],[1.2,-63],[1.93,-65.23],[3.83,-66.61],[6.17,-66.61],[8.07,-65.23],[8.8,-63]],
      h: 0.9,
      thick: 1.2,
      color: '9a6a54',
      ragged: 0.25,
      step: 1.3
    },
    {
      t: 'wall',
      path: [[46.2,-38.6],[45.32,-35.9],[43.02,-34.23],[40.18,-34.23],[37.88,-35.9],[37,-38.6],[37.88,-41.3],[40.18,-42.97],[43.02,-42.97],[45.32,-41.3],[46.2,-38.6]],
      h: 0.7,
      thick: 1.2,
      color: '9a6a54',
      ragged: 0.25,
      step: 1.3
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
