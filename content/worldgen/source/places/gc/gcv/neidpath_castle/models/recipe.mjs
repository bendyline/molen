// Neidpath Castle: Neidpath Castle above the Tweed by Peebles: a tall, massive L-shaped tower house of tan rubble with rounded corners, a broken west side, small scattered windows, a gabled cap-house with a big chimney, low slate-roofed outbuildings and ruined courtyard walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'neidpath_castle',
  title: 'Neidpath Castle',
  anchor: [-3.2155451,55.651908],
  heading: 62,
  description: 'Neidpath Castle above the Tweed by Peebles: a tall, massive L-shaped tower house of tan rubble with rounded corners, a broken west side, small scattered windows, a gabled cap-house with a big chimney, low slate-roofed outbuildings and ruined courtyard walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[1.02,3.77],[1.01,7.39],[7.2,7.24],[6.89,-7.62],[-7.13,-7.44],[-7.04,3.87]]}],
  parts: [],
  ground: {
    x: -14.5,
    z: -47.6,
    step: 6,
    nx: 8,
    h: [13,12.3,11.5,10.8,10.2,9.5,8.9,8.2,11.6,10.8,10.1,9.4,8.9,8.2,7.6,6.8,10,9.3,8.6,8,7.4,6.8,6.2,5.5,8.5,7.8,7.1,6.5,5.9,5.4,4.7,4.1,6.9,6.3,5.6,5,4.5,3.9,3.3,2.7,5.4,4.8,4.2,3.6,3.1,2.5,2,1.4,4.1,3.4,2.8,2.3,1.7,1.2,0.6,0.1,2.7,2.1,1.5,0.9,0.4,-0.1,-0.6,-1.1,1.4,0.8,0.1,-0.4,-0.9,-1.3,-1.7,-2.2,0.1,-0.5,-1.1,-1.6,-2,-2.4,-2.8,-3.2,-1.2,-1.8,-2.3,-2.7,-3.1,-3.5,-3.8,-4.2,-2.4,-2.9,-3.4,-3.8,-4.2,-4.5,-4.8,-5]
  }
};

const design = {
  front: 2,
  tone: { wall: '968468', roof: '52565c', base: '807058', trim: 'a69478', glass: '24282c', door: '6a747c' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 19,
      floors: 6,
      face: {
        style: 'cottage',
        bay: 4.6,
        w: 0.7,
        h: 1.1,
        sillAt: 0.4,
        frame: 'd0ccc0',
        surround: 'flat',
        trim: 'a69478',
        lights: [2,3],
        edge: 2
      },
      base: { h: 1.2, out: 0.3 },
      cornice: 'corbel',
      corniceColor: 'a69478',
      roof: { type: 'flat', parapet: 1.2, color: '56544e', coping: 'a69478' }
    },
    {
      of: { rect: [-0.8000000000000003,-0.2999999999999998,9.2,11.4,0] },
      y: 19,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.15, verge: 'coped', gableColor: '968468' }
    },
    {
      of: { rect: [9.45,2.5,4.3,13,0] },
      h: 4.2,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 0.7,
        h: 1.1,
        sillAt: 0.3,
        frame: 'd0ccc0',
        surround: 'flat',
        trim: 'a69478',
        lights: [2,3],
        edge: 2
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.2, gableColor: '968468' }
    },
    {
      of: { ring: [[9.4,-11.2],[13,-30.5],[19.6,-29.3],[16.1,-10.2]] },
      h: 3.8,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 0.7,
        h: 1.1,
        sillAt: 0.3,
        frame: 'd0ccc0',
        surround: 'flat',
        trim: 'a69478',
        lights: [2,3],
        edge: 2
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, over: 0.2, gableColor: '968468' }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[3.4,-2.5,27,1.2,2.2],[-5,0.3,25,1.4,0.9]], pots: 2, color: '968468' },
    { t: 'turned', at: [-7,-7.3], color: '968468', layers: [[18.2,0.5],[19.2,1.15],[21.4,1.1]] },
    { t: 'turned', at: [6.9,-7.5], color: '968468', layers: [[18.2,0.5],[19.2,1.15],[21.4,1.1]] },
    { t: 'turned', at: [7.1,7.1], color: '968468', layers: [[18.2,0.5],[19.2,1.15],[21.4,1.1]] },
    { t: 'wall', path: [[-7.6,3.6],[-7.6,-1]], h: [21,12], thick: 1.4, color: '8a7a62', ragged: 0.45, step: 1.4 },
    {
      t: 'wall',
      path: [[-3,9.4],[-3,4.6]],
      h: [15,17],
      thick: 1.3,
      color: '8a7a62',
      ragged: 0.35,
      step: 1.4,
      holes: [{"edge":0,"at":2.4,"w":1.2,"h":2.4,"sill":9,"head":"round"}]
    },
    { t: 'door', mass: 0, edge: 4, w: 1.2, h: 2.2, color: '6a747c', steps: 3 },
    { t: 'flag', at: [1,-5.6], y: 24, h: 3, color: '2a5aa0' },
    {
      t: 'wall',
      path: [[12,-31],[12,-42],[6,-43]],
      h: [6,8,3],
      thick: 1.2,
      color: '8a7a62',
      ragged: 0.4,
      step: 1.4,
      holes: [{"edge":0,"bay":3.6,"w":1.1,"h":1.6,"sill":2.4,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[18,-33],[18,-41],[13,-42]],
      h: [3,5,2],
      thick: 1,
      color: '8a7a62',
      ragged: 0.4,
      step: 1.4,
      holes: [{"edge":0,"at":4,"w":1.6,"h":2.2,"sill":0.2,"head":"round"}]
    },
    {
      t: 'wall',
      path: [[7,-43],[-8,-30],[-10,-14]],
      h: [2.6,2,2.4],
      thick: 0.9,
      color: '8a7a62',
      ragged: 0.2,
      step: 1.4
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
