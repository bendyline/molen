// Mount Grace Priory: Mount Grace Priory: the honey-brown roofless church of the Carthusians with its slim square bell tower still standing over it, the walled great cloister to the north with the line of the monks’ cells, and the rebuilt cell house with a red tile roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_grace_priory',
  title: 'Mount Grace Priory',
  anchor: [-1.3098993,54.380182],
  heading: 3,
  description: 'Mount Grace Priory: the honey-brown roofless church of the Carthusians with its slim square bell tower still standing over it, the walled great cloister to the north with the line of the monks’ cells, and the rebuilt cell house with a red tile roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a38c66', trim: 'b9a47e', roof: 'a4573f', base: '7e6d52', glass: '34383a', door: '5a4230' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [43,-48,12,7.4,0] },
      h: 4.6,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.45 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [1,4],
      w: 5.6,
      h: 20,
      y: 0.02,
      stages: [2.4,1,1.2],
      shrink: 0.97,
      belfry: { n: 1, w: 1.5, h: 0.7, head: 'pointed' },
      buttress: 0.7,
      top: 'crenel',
      crenel: { w: 0.8, gap: 0.6, h: 0.9 },
      pinnacles: true,
      color: 'a38c66'
    },
    {
      t: 'wall',
      path: [[-2,0],[-20,0]],
      h: [7.6,6.4],
      thick: 1,
      color: 'a38c66',
      ragged: 0.06,
      step: 1.1,
      holes: [{"edge":0,"n":2,"bay":7,"sill":1.4,"w":2.2,"h":4.2,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-20,0],[-20,9]],
      h: [9,6],
      thick: 1,
      color: 'a38c66',
      ragged: 0.06,
      step: 1.1,
      holes: [{"edge":0,"n":1,"bay":4,"sill":1.4,"w":3.4,"h":5.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-20,9],[-2,9]],
      h: [5,7],
      thick: 1,
      color: 'a38c66',
      ragged: 0.2,
      step: 1.1,
      holes: [{"edge":0,"n":2,"bay":7,"sill":1.2,"w":2,"h":3.4,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[4,1],[24,1]],
      h: [6,7],
      thick: 1,
      color: 'a38c66',
      ragged: 0.06,
      step: 1.1,
      holes: [{"edge":0,"n":3,"bay":5.6,"sill":1.6,"w":2.2,"h":3.8,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[24,1],[24,8.6]],
      h: [11,9],
      thick: 1,
      color: 'a38c66',
      ragged: 0.06,
      step: 1.1,
      holes: [{"edge":0,"n":1,"bay":4,"sill":1.4,"w":4.6,"h":7,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[24,8.6],[4,8.6]],
      h: [4,6],
      thick: 1,
      color: 'a38c66',
      ragged: 0.25,
      step: 1.1,
      holes: [{"edge":0,"n":3,"bay":6,"sill":1.2,"w":2,"h":3.2,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-2,9],[-9,9],[-9,17],[-2,17]],
      h: [9,10,5,4],
      thick: 1,
      color: 'a38c66',
      ragged: 0.14,
      step: 1.1,
      holes: [{"edge":1,"n":1,"bay":4,"sill":0.6,"w":4.4,"h":6.6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[4,8.6],[4,17],[12,17]],
      h: [10,8,3],
      thick: 1,
      color: 'a38c66',
      ragged: 0.06,
      step: 1.1,
      holes: [{"edge":0,"n":1,"bay":4,"sill":0.6,"w":3.4,"h":5.6,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-2,1.6],[-2,7.6]],
      h: [9.6,9.6],
      thick: 1,
      color: 'a38c66',
      ragged: 0.06,
      step: 1.1,
      holes: [{"edge":0,"n":1,"bay":4,"sill":0,"w":3.6,"h":7,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[4,1.6],[4,7.6]],
      h: [9,9],
      thick: 1,
      color: 'a38c66',
      ragged: 0.06,
      step: 1.1,
      holes: [{"edge":0,"n":1,"bay":4,"sill":0,"w":3.6,"h":7,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[-36,-10],[-36,-76],[36,-76],[36,-10]],
      h: [3.6,3.2,3.6,3],
      thick: 0.9,
      color: 'a38c66',
      ragged: 0.15,
      step: 1.1,
      holes: [
        { edge: 0, n: 5, bay: 12, sill: 0, w: 1.3, h: 2.1, head: 'pointed' },
        { edge: 1, n: 5, bay: 12, sill: 0, w: 1.3, h: 2.1, head: 'pointed' },
        { edge: 2, n: 5, bay: 12, sill: 0, w: 1.3, h: 2.1, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[-36,-10],[-4,-10],[36,-10]],
      h: [2.6,3.4,2.4],
      thick: 0.9,
      color: '8d7a5a',
      ragged: 0.3,
      step: 1.6,
      holes: [{"edge":0,"n":1,"bay":4,"sill":0,"w":1.6,"h":2.2,"head":"pointed"}]
    },
    { t: 'wall', path: [[-36,-58],[-50,-58]], h: 1.6, thick: 0.9, color: '8d7a5a', ragged: 0.3, step: 1.6 },
    { t: 'wall', path: [[36,-58],[50,-58]], h: 1.6, thick: 0.9, color: '8d7a5a', ragged: 0.3, step: 1.6 },
    { t: 'wall', path: [[-36,-40],[-50,-40]], h: 1.6, thick: 0.9, color: '8d7a5a', ragged: 0.3, step: 1.6 },
    { t: 'wall', path: [[36,-40],[50,-40]], h: 1.6, thick: 0.9, color: '8d7a5a', ragged: 0.3, step: 1.6 },
    { t: 'wall', path: [[-36,-26],[-50,-26]], h: 1.6, thick: 0.9, color: '8d7a5a', ragged: 0.3, step: 1.6 },
    { t: 'wall', path: [[36,-26],[50,-26]], h: 1.6, thick: 0.9, color: '8d7a5a', ragged: 0.3, step: 1.6 },
    { t: 'wall', path: [[-50,-76],[-50,-14],[-36,-14]], h: 1.4, thick: 0.9, color: '8d7a5a', ragged: 0.3, step: 1.6 },
    { t: 'wall', path: [[50,-76],[50,-14]], h: 1.4, thick: 0.9, color: '8d7a5a', ragged: 0.3, step: 1.6 },
    { t: 'wall', path: [[-36,-76],[-50,-76]], h: 1.4, thick: 0.9, color: '8d7a5a', ragged: 0.3, step: 1.6 },
    { t: 'wall', path: [[36,-76],[50,-76]], h: 1.4, thick: 0.9, color: '8d7a5a', ragged: 0.3, step: 1.6 },
    { t: 'wall', path: [[-30,-6],[-30,0],[-30,5]], h: [3,9.4,5], thick: 1.2, color: 'a38c66', ragged: 0.12, step: 1.1 },
    {
      t: 'wall',
      path: [[-30,5],[-30,22],[-6,22],[24,22],[24,9]],
      h: [3,1.6,2.2,1.2,2.4],
      thick: 0.9,
      color: '8d7a5a',
      ragged: 0.3,
      step: 1.6
    },
    { t: 'wall', path: [[4,17],[4,30],[-16,30],[-16,22]], h: 1, thick: 0.9, color: '8d7a5a', ragged: 0.3, step: 1.6 }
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
