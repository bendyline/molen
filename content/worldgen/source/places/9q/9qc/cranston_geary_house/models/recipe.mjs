// The State Architect's Only House: Craftsman house with a dark lower storey, gray board-and-batten upper storey, broad gables with deep bracketed eaves, a porch on heavy brick piers and a brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cranston_geary_house',
  title: 'The State Architect\'s Only House',
  anchor: [-121.47597388,38.57969337],
  heading: 17.103,
  description: 'Craftsman house with a dark lower storey, gray board-and-batten upper storey, broad gables with deep bracketed eaves, a porch on heavy brick piers and a brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  tone: { wall: '4a3c3c', wall2: '5d5866', trim: '4e5a48', roof: '3e3a38', base: '7c4a3c', glass: '39464e', door: '4a2c20' },
  mat: { wall: 'wood_painted_lap', wall2: 'wood_vertical', roof: 'shingle_asphalt', base: 'brick' },
  masses: [
    {
      of: { rect: [-1.3,-0.4,11.8,11.6,0] },
      h: 3.3,
      floors: 1,
      face: { bay: 2.2, w: 1.15, h: 0.56, lights: [2,2], surround: 'flat', trim: 'c9c4a8', frame: 'd8d4bc' },
      base: { h: 0.7 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.3,-0.4,11.8,11.6,0] },
      y: 3.3,
      h: 2.9,
      floors: 1,
      face: { bay: 2.2, w: 1.15, h: 0.56, lights: [2,2], surround: 'flat', trim: 'c9c4a8', frame: 'd8d4bc' },
      slot: 'wall2',
      courses: false,
      roof: { type: 'gable', over: 0.9, verge: 'board', trim: '3c3630', pitch: 25, dir: 0, gableColor: '5d5866' }
    },
    {
      of: { rect: [3.7,0.6,3.4,4.2,0] },
      h: 3.3,
      floors: 1,
      face: { bay: 1.3, w: 1, h: 0.56, lights: [2,2], surround: 'flat', trim: 'c9c4a8', frame: 'd8d4bc' },
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [3.6,0.6,3.6,4.4,0] },
      y: 3.32,
      h: 3.3,
      floors: 1,
      face: { bay: 1.35, w: 1.05, h: 0.66, lights: [2,2], surround: 'flat', trim: 'c9c4a8', frame: 'd8d4bc' },
      slot: 'wall2',
      roof: { type: 'gable', over: 0.9, verge: 'board', trim: '3c3630', pitch: 27, dir: 0, gableColor: '5d5866' }
    },
    {
      of: { rect: [-2.6,3.4,4.2,4.4,0] },
      y: 6.2,
      h: 1.5,
      floors: 1,
      face: { bay: 1.1, w: 0.85, h: 0.6, lights: [2,2], surround: 'flat', trim: 'c9c4a8', frame: 'd8d4bc' },
      slot: 'wall2',
      roof: { type: 'gable', over: 0.6, verge: 'board', trim: '3c3630', pitch: 26, dir: 90, gableColor: '5d5866' }
    }
  ],
  parts: [
    { t: 'box', at: [6.6,0,5], size: [0.95,3,0.95], color: '7c4a3c', deg: 0, slot: 'base' },
    { t: 'box', at: [6.6,0,-2.4], size: [0.95,3,0.95], color: '7c4a3c', deg: 0, slot: 'base' },
    { t: 'box', at: [6.6,0,-5.6], size: [0.95,3,0.95], color: '7c4a3c', deg: 0, slot: 'base' },
    { t: 'box', at: [2.6,0,6.1], size: [0.95,3,0.95], color: '7c4a3c', deg: 0, slot: 'base' },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3e3a38',
      faces: [
        [[4.55,3.75,-6.2],[7.7,3,-6.2],[7.7,3,-1.6],[4.55,3.75,-1.6]],
        [[2,3.75,5.45],[2,3,7.2],[7.7,3,7.2],[5.4,3.75,5.45]],
        [[4.55,3.75,2.8],[5.4,3.75,5.45],[7.7,3,7.2],[7.7,3,2.8]]
      ]
    },
    { t: 'box', at: [6.6,2.75,-4], size: [1,0.3,4.2], color: '3c3630', deg: 0 },
    { t: 'box', at: [4.5,2.75,6.1], size: [5.2,0.3,0.5], color: '3c3630', deg: 0 },
    { t: 'wall', path: [[7.5,-5.9],[7.5,-2.2]], h: 1.1, thick: 0.35, color: '7c4a3c', slot: 'base' },
    { t: 'wall', path: [[7.5,3.4],[7.5,6.9],[2,6.9]], h: 1.1, thick: 0.35, color: '7c4a3c', slot: 'base' },
    { t: 'door', mass: 0, edge: 1, u: 0.2, y: 0.7, w: 1.3, h: 2.3 },
    { t: 'steps', mass: 0, edge: 1, u: 0.2, n: 4, w: 2, h: 0.7, out: 2.8 },
    { t: 'chimneys', at: [[-3.6,0.8,10.6,1.2,0.9]], color: '8a5546' }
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
