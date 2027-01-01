// Schloss Meseberg: Schloss Meseberg: a white Baroque palace under a tall red tile roof with two rows of dormers and tall white chimneys, a pedimented centre over the court door with a double stair, and a curved gable on the lake side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'schloss_meseberg',
  title: 'Schloss Meseberg',
  anchor: [13.1011359,52.9725359],
  heading: 136,
  description: 'Schloss Meseberg: a white Baroque palace under a tall red tile roof with two rows of dormers and tall white chimneys, a pedimented centre over the court door with a double stair, and a curved gable on the lake side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-21.23,8.39],[21.49,8.15],[21.57,-9.52],[-21.28,-9.42]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e6e3da', trim: 'f0ede4', roof: 'a2543c', base: 'bdb8ac', glass: '39434c', door: '5a4030' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 10.8,
      floors: [2.8,4.4,3.6],
      face: { style: 'classical', bay: 3.05, w: 1.25, h: 0.62, lights: [2,3], surround: 'flat', trim: 'd8d4c8', frame: 'f2f0ea' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      quoins: 'd8d4c8',
      roof: { type: 'mansard', lower: 3.6, lowerRise: 4.4, upper: 26, over: 0.55 }
    },
    {
      of: { rect: [0,-9.6,12.4,1.2,0] },
      y: 0.02,
      h: 11,
      floors: [2.8,4.4,3.6],
      face: {
        style: 'classical',
        bay: 2.9,
        w: 1.25,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8d4c8',
        frame: 'f2f0ea',
        rows: { "1": { head: 'round', h: 0.7 } }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,9.4,11,1,0] },
      y: 0.03,
      h: 11,
      floors: [2.8,4.4,3.6],
      face: {
        style: 'classical',
        bay: 2.7,
        w: 1.25,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: 'd8d4c8',
        frame: 'f2f0ea',
        rows: { "1": { head: 'round', h: 0.7 } }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 2, shape: 'triangle', w: 12.4, h: 3.4, thick: 0.7, color: 'e6e3da' },
    { t: 'relief', mass: 1, edge: 2, y: 11.5, w: 4, h: 1.3, d: 0.5, color: 'c9c3b4' },
    {
      t: 'front',
      mass: 2,
      edge: 0,
      shape: 'baroque',
      w: 7.6,
      h: 4.4,
      thick: 0.7,
      color: 'e6e3da',
      finial: 'ball',
      urns: true,
      holes: [{"x":0,"y":0.8,"w":1.2,"h":1.6,"head":"round"}]
    },
    { t: 'relief', mass: 1, edge: 2, x: 0.6000000000000005, y: 3.4, w: 0.45, h: 7.1, d: 0.22, color: 'f4f2ea' },
    { t: 'relief', mass: 1, edge: 2, x: 4.2, y: 3.4, w: 0.45, h: 7.1, d: 0.22, color: 'f4f2ea' },
    { t: 'relief', mass: 1, edge: 2, x: 8.2, y: 3.4, w: 0.45, h: 7.1, d: 0.22, color: 'f4f2ea' },
    { t: 'relief', mass: 1, edge: 2, x: 11.8, y: 3.4, w: 0.45, h: 7.1, d: 0.22, color: 'f4f2ea' },
    { t: 'door', mass: 1, edge: 2, y: 2.8, w: 1.8, h: 3.4, head: 'round' },
    { t: 'box', at: [0,0,-11.4], size: [3.2,2.8,2.2], color: 'c4c0b4', deg: 0 },
    { t: 'box', at: [-1.9,0,-11], size: [0.64,2.4299999999999997,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [-2.52,0,-11], size: [0.64,2.0599999999999996,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [-3.1399999999999997,0,-11], size: [0.64,1.69,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [-3.76,0,-11], size: [0.64,1.3199999999999998,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [-4.38,0,-11], size: [0.64,0.9499999999999997,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [-5,0,-11], size: [0.64,0.5800000000000001,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [-5.619999999999999,0,-11], size: [0.64,0.20999999999999996,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [1.9,0,-11], size: [0.64,2.4299999999999997,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [2.52,0,-11], size: [0.64,2.0599999999999996,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [3.1399999999999997,0,-11], size: [0.64,1.69,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [3.76,0,-11], size: [0.64,1.3199999999999998,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [4.38,0,-11], size: [0.64,0.9499999999999997,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [5,0,-11], size: [0.64,0.5800000000000001,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'box', at: [5.619999999999999,0,-11], size: [0.64,0.20999999999999996,1.4], color: 'c4c0b4', deg: 0, near: 1 },
    { t: 'dormers', mass: 0, edge: 2, n: 4, x: -13.5, w: 1.1, h: 1.3, roof: 'round' },
    { t: 'dormers', mass: 0, edge: 2, bay: 4, w: 1.1, h: 1.3, roof: 'round' },
    { t: 'dormers', mass: 0, edge: 0, bay: 4, w: 1.1, h: 1.3, roof: 'round' },
    {
      t: 'chimneys',
      at: [[-14,-2.6,20.2,1.3,1],[-7,-2.6,20.4,1.3,1],[7,-2.6,20.4,1.3,1],[14,-2.6,20.2,1.3,1],[-7,2.8,20.4,1.3,1],[7,2.8,20.4,1.3,1]],
      color: 'eae6dc'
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
