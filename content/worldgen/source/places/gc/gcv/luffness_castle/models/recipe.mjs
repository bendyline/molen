// Luffness Castle: Luffness House: a tall Scottish tower house of pinkish-brown stone with crow-stepped gables, round turrets with conical roofs and lower ranges around it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'luffness_castle',
  title: 'Luffness Castle',
  anchor: [-2.8438339,56.0140305],
  heading: 0,
  description: 'Luffness House: a tall Scottish tower house of pinkish-brown stone with crow-stepped gables, round turrets with conical roofs and lower ranges around it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.9,
    z: -35.4,
    step: 6,
    nx: 12,
    h: [-2.3,-2.2,-2.2,-2.1,-1.9,-1.8,-1.5,-1.2,-0.9,-0.6,-0.2,0.4,-2,-2,-1.9,-1.8,-1.7,-1.5,-1.3,-1,-0.8,-0.4,0,0.6,-1.6,-1.6,-1.5,-1.4,-1.4,-1.2,-1.1,-0.9,-0.6,-0.3,0.1,0.7,-1.2,-1.2,-1.2,-1.1,-1.1,-1,-0.9,-0.7,-0.4,-0.1,0.3,0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.6,-0.4,-0.1,0.1,0.5,1,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.3,-0.1,0.1,0.4,0.7,1.2,0.3,0.2,0.1,0,0,0,0,0.2,0.4,0.6,0.9,1.4,0.8,0.7,0.6,0.5,0.5,0.5,0.5,0.6,0.7,1,1.3,1.7,1.3,1.2,1.1,1,0.9,0.9,0.9,1,1.1,1.3,1.6,1.9,1.8,1.7,1.6,1.5,1.5,1.4,1.4,1.5,1.5,1.7,1.9,2.3,2.3,2.2,2.1,2,2,1.9,1.9,1.9,2,2.1,2.4,2.7,2.7,2.6,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.7,2.8,3,3.1,3,2.9,2.9,2.9,2.9,2.9,2.9,3,3.1,3.3,3.5]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a58a79', trim: 'c2ab96', roof: '555b64', base: '8a7466', glass: '37424c', door: '4a3226' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [7.4,19,20.6,11.6,0] },
      h: 10.4,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.05, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c2ab96' },
      roof: { type: 'gable', pitch: 46, dir: 0, verge: 'stepped', over: 0.1, maxGable: 18 }
    },
    {
      of: { rect: [1.2,9.4,9.2,14,0] },
      h: 9.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.05, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c2ab96' },
      roof: { type: 'gable', pitch: 46, dir: 90, verge: 'stepped', over: 0.1, maxGable: 18 }
    },
    {
      of: { rect: [-14,-3.8,22.6,14.6,0] },
      h: 8.4,
      floors: 3,
      face: { style: 'georgian', bay: 3.2, w: 1.05, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c2ab96' },
      roof: { type: 'gable', pitch: 46, dir: 0, verge: 'stepped', over: 0.1, maxGable: 18 }
    },
    {
      of: { rect: [-9.2,-16,12.6,11,0] },
      h: 8,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.05, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c2ab96' },
      roof: { type: 'gable', pitch: 46, dir: 90, verge: 'stepped', over: 0.1, maxGable: 18 }
    },
    {
      of: { rect: [-4,-26.4,14.6,9.4,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.05, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c2ab96' },
      roof: { type: 'gable', pitch: 46, dir: 0, verge: 'stepped', over: 0.1, maxGable: 18 }
    },
    {
      of: { rect: [19.6,13.5,12.4,8.2,0] },
      h: 5.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.05, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c2ab96' },
      roof: { type: 'gable', pitch: 46, dir: 0, verge: 'stepped', over: 0.1, maxGable: 18 }
    },
    {
      of: { rect: [2.6,7.8,7,7,0] },
      h: 14.6,
      floors: 4,
      face: { style: 'georgian', bay: 3, w: 1.05, h: 0.55, lights: [2,3], surround: 'flat', trim: 'c2ab96', n: 1 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.6, h: 0.6 } }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [17.6,24.6],
      r: 2.1,
      n: 'round',
      h: 13.4,
      stages: [1],
      belfry: false,
      top: 'cone',
      topH: 4.2,
      topColor: '555b64'
    },
    {
      t: 'tower',
      at: [-2.6,24.6],
      r: 2.1,
      n: 'round',
      h: 13.4,
      stages: [1],
      belfry: false,
      top: 'cone',
      topH: 4.2,
      topColor: '555b64'
    },
    {
      t: 'tower',
      at: [-24.6,3.4],
      r: 2.1,
      n: 'round',
      h: 11.4,
      stages: [1],
      belfry: false,
      top: 'cone',
      topH: 4.2,
      topColor: '555b64'
    },
    {
      t: 'chimneys',
      at: [[-2,19,17.6,2.2,0.9],[16.6,19,17.6,2.2,0.9],[-23.8,-3.8,17,0.9,2.2],[-4,-3.8,17,0.9,2.2],[-9.2,-11.4,15.6,2,0.8]],
      color: 'a58a79'
    },
    { t: 'door', mass: 0, edge: 0, x: 11, w: 1.8, h: 2.9, head: 'round', steps: 2 },
    { t: 'dormers', mass: 0, edge: 0, n: 3, w: 1.4, h: 1.5 }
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
