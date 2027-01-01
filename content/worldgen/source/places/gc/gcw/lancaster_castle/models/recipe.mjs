// Lancaster Castle: Lancaster Castle in weathered sandstone: John of Gaunt's gatehouse with two battlemented half-octagon towers beside a pointed arch, a tall square keep behind and crenellated ranges round the courts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lancaster_castle',
  title: 'Lancaster Castle',
  anchor: [-2.80561847,54.04994103],
  heading: -63.43494882,
  description: 'Lancaster Castle in weathered sandstone: John of Gaunt\'s gatehouse with two battlemented half-octagon towers beside a pointed arch, a tall square keep behind and crenellated ranges round the courts.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[0.88,22.18],[25.89,14.57],[27.78,21.07],[35.06,15.27],[35.76,6.88],[42.35,-5.03],[40,-6.2],[42.58,-6.91],[46.58,-14.59],[35.22,-21.26],[31.22,-13.97],[32.09,-11.07],[29.57,-12.56],[22.05,-0.56],[16.17,-21.33],[-10.57,-14.83],[-37.53,-11.93],[-46.47,-11.38],[-45.37,-2.13],[-38.47,-2.44],[-36.59,8.77],[-25.69,7.04],[-27.34,-4.49],[-8.13,-8.01],[-2.41,10.5]],
      holes: [[[19.54,1.87],[2.69,6.18],[4.33,12.21],[21.11,7.75]]]
    },
    {
      ring: [[-0.6,-32.94],[-0.93,-35.53],[-3.35,-40.78],[-7.27,-44.31],[-12.6,-45.96],[-18.16,-44.93],[-22.79,-42.03],[-25.69,-37.25],[-25.54,-31.06],[-24.91,-28.23],[-34.55,-26.35],[-33.85,-21.02],[-35.65,-20.71],[-37.85,-19.61],[-39.25,-17.73],[-39.8,-15.7],[-39.1,-13.5],[-37.53,-11.93],[-10.57,-14.83],[16.17,-21.33],[17.35,-24.47],[16.95,-27.21],[15.07,-29.41],[12.56,-30.51],[10.13,-30.28],[8.96,-34.59]]
    },
    {
      ring: [[-16.36,51.57],[-25.85,46.71],[-27.42,39.66],[-25.46,37.3],[-26.4,33.85],[-27.81,32.99],[-26.09,28.21],[-20.36,27.5],[-18.48,23.04],[-18.95,17.39],[-20.83,13.23],[-25.69,11.74],[-25.69,7.04],[-32.35,8.22],[-37.53,11.98],[-39.57,15.35],[-41.13,20.05],[-40.91,25.23],[-38.87,29.31],[-35.5,32.52],[-35.26,32.99],[-40.43,34.4],[-38.62,42.32],[-36.43,48.67],[-35.1,48.2],[-33.38,53.21],[-30.87,55.1],[-28.36,55.8],[-30.08,62.55],[-28.83,66.22],[-24.91,67.01],[-23.34,65.45],[-17.86,67.01],[-16.76,69.21],[-12.37,69.76],[-9.78,68.27],[-8.68,63.8],[9.5,61.76],[9.35,60.66],[18.83,59.64],[29.41,54.15],[29.03,52.98],[34.28,48.59],[40.24,42.87],[32.63,35.1],[29.57,35.27],[27.46,37.3],[27.54,40.59],[23.15,44.35],[21.65,46.86],[14.05,50.87],[15.23,53.22],[8.17,54],[7.71,51.1],[5.35,48.74],[1.44,49.14],[-0.05,51.26],[0.33,55.18],[-4.52,55.65],[-5.46,52.98],[-7.43,52.98]]
    },
    { ring: [[56.93,1.4],[48.24,-13.65],[44,-5.26],[49.57,2.34],[49.8,16.52],[57.56,20.29]] }
  ],
  parts: [],
  ground: {
    x: -50.5,
    z: -49.7,
    step: 6,
    nx: 20,
    h: [-4.5,-4,-3.6,-3.1,-2.6,-2.3,-1.9,-1.6,-1.3,-1.1,-0.9,-0.7,-0.5,-0.3,0,0.2,0.5,0.7,0.9,1,-4,-3.5,-3,-2.6,-2.2,-1.8,-1.5,-1.3,-1.1,-0.9,-0.6,-0.5,-0.3,-0.1,0.2,0.4,0.6,0.8,1.1,1.2,-3.5,-3,-2.6,-2.1,-1.8,-1.5,-1.2,-1,-0.8,-0.7,-0.5,-0.4,-0.2,0,0.3,0.5,0.7,0.9,1,1.2,-3.1,-2.6,-2.1,-1.8,-1.4,-1.1,-0.9,-0.8,-0.7,-0.5,-0.4,-0.3,-0.1,0.1,0.3,0.5,0.7,0.8,1,1.1,-2.7,-2.2,-1.8,-1.4,-1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,0,0.2,0.3,0.4,0.6,0.7,0.7,0.8,-2.5,-2,-1.5,-1.2,-0.8,-0.6,-0.5,-0.4,-0.3,-0.2,-0.2,-0.1,0,0.2,0.3,0.3,0.4,0.4,0.4,0.5,-2.3,-1.8,-1.4,-1,-0.6,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,0,0.1,0.1,0.1,0.1,0.1,0.1,0,0,-2.2,-1.7,-1.3,-0.9,-0.6,-0.3,-0.2,-0.1,-0.1,0,0,0,0,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,-2.1,-1.6,-1.2,-0.9,-0.5,-0.3,-0.1,-0.1,0,0,0,0,0,-0.1,-0.3,-0.4,-0.6,-0.7,-0.9,-1.1,-2.1,-1.7,-1.2,-0.9,-0.6,-0.3,-0.2,-0.1,-0.1,0,0,0,-0.2,-0.4,-0.6,-0.8,-1,-1.3,-1.5,-1.8,-2.1,-1.7,-1.3,-1,-0.6,-0.4,-0.3,-0.2,-0.2,-0.1,-0.2,-0.2,-0.4,-0.6,-0.9,-1.2,-1.5,-1.8,-2.1,-2.5,-2.3,-1.8,-1.4,-1.1,-0.9,-0.6,-0.5,-0.4,-0.4,-0.4,-0.4,-0.5,-0.7,-1,-1.3,-1.6,-2,-2.5,-2.9,-3.2,-2.4,-2,-1.7,-1.4,-1.2,-0.9,-0.8,-0.7,-0.6,-0.7,-0.8,-0.9,-1.1,-1.4,-1.8,-2.2,-2.7,-3.1,-3.6,-4,-2.7,-2.3,-2,-1.7,-1.5,-1.3,-1.1,-1,-1,-1.1,-1.2,-1.3,-1.6,-2,-2.4,-2.9,-3.4,-3.9,-4.4,-4.8,-3,-2.7,-2.4,-2.1,-1.9,-1.7,-1.6,-1.5,-1.5,-1.6,-1.7,-2,-2.3,-2.6,-3.1,-3.6,-4.2,-4.7,-5.2,-5.7,-3.4,-3.1,-2.8,-2.5,-2.4,-2.2,-2.1,-2,-2.1,-2.2,-2.4,-2.6,-3,-3.5,-4,-4.5,-5,-5.6,-6.1,-6.6,-3.9,-3.6,-3.4,-3.1,-2.9,-2.7,-2.7,-2.7,-2.7,-2.9,-3.2,-3.5,-3.9,-4.3,-4.8,-5.4,-6,-6.5,-7,-7.5,-4.3,-4.1,-3.9,-3.6,-3.5,-3.4,-3.4,-3.4,-3.5,-3.8,-4.1,-4.4,-4.8,-5.3,-5.8,-6.4,-7,-7.5,-8,-8.5,-4.9,-4.7,-4.5,-4.3,-4.2,-4.1,-4.2,-4.3,-4.5,-4.7,-5.1,-5.5,-5.9,-6.3,-6.9,-7.4,-8,-8.5,-9.1,-9.5,-5.5,-5.3,-5.1,-5,-5,-5,-5.1,-5.3,-5.5,-5.7,-6.1,-6.5,-7,-7.4,-8,-8.5,-9.1,-9.5,-10,-10.5,-6.1,-5.9,-5.9,-5.8,-5.8,-5.9,-6,-6.2,-6.5,-6.8,-7.1,-7.6,-8,-8.5,-9.1,-9.6,-10.1,-10.5,-10.9,-11.4,-6.7,-6.7,-6.6,-6.6,-6.7,-6.8,-6.9,-7.2,-7.5,-7.8,-8.2,-8.6,-9.1,-9.6,-10.1,-10.6,-11.1,-11.5,-11.9,-12.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a8957a', trim: 'bba98c', roof: '67655f', base: '8b7a63', glass: '2c3238', door: '4a3424' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 3,
      face: { style: 'arched', bay: 4.4, w: 1, h: 0.45, surround: 'arch', trim: 'c0ae92', glass: '2c3238' },
      courtFace: { style: 'arched', bay: 4.4, w: 1, h: 0.45, surround: 'arch', trim: 'c0ae92', glass: '2c3238' },
      base: { h: 1 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    },
    {
      of: 'plan:1',
      grow: -0.3,
      h: 12.6,
      floors: 2,
      face: { style: 'gothic', bay: 4.2, w: 1.7, h: 0.65, trim: 'c0ae92' },
      base: { h: 1 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    },
    {
      of: 'plan:2',
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 1, h: 0.45, surround: 'arch', trim: 'c0ae92', glass: '2c3238' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    },
    {
      of: 'plan:3',
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 1, h: 0.45, surround: 'arch', trim: 'c0ae92', glass: '2c3238' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    },
    {
      of: { rect: [-18,-4,17,16,-12] },
      y: 0.02,
      h: 22,
      floors: [6,5,5,6],
      face: { style: 'arched', bay: 5, w: 1, h: 0.45, surround: 'arch', trim: 'c0ae92', glass: '2c3238' },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [13,21.4,8,9,-17] },
      h: 16,
      floors: [7,4.5,4.5],
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.45, rows: { "0": 'blank' }, trim: 'c0ae92' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [6.3,24.2],
      n: 8,
      w: 7.8,
      deg: -17,
      h: 21.5,
      color: 'b7a488',
      stages: [1.2,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.9, h: 0.55 },
      face: { bay: 99, w: 0.8, h: 0.45, head: 'pointed' },
      cornice: 'corbel',
      top: 'crenel',
      crenel: { w: 0.9, gap: 0.6, h: 0.9 },
      y: 0.02
    },
    {
      t: 'tower',
      at: [19.7,20.1],
      n: 8,
      w: 7.8,
      deg: -17,
      h: 21.5,
      color: 'b7a488',
      stages: [1.2,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.9, h: 0.55 },
      face: { bay: 99, w: 0.8, h: 0.45, head: 'pointed' },
      cornice: 'corbel',
      top: 'crenel',
      crenel: { w: 0.9, gap: 0.6, h: 0.9 },
      y: 0.02
    },
    {
      t: 'tower',
      at: [7.3,23],
      y: 21.4,
      n: 8,
      w: 3.2,
      h: 5.2,
      stages: 1,
      belfry: false,
      top: 'crenel',
      crenel: { w: 0.6, gap: 0.45, h: 0.6 }
    },
    {
      t: 'tower',
      at: [18.7,19.5],
      y: 21.4,
      n: 8,
      w: 3.2,
      h: 5.2,
      stages: 1,
      belfry: false,
      top: 'crenel',
      crenel: { w: 0.6, gap: 0.45, h: 0.6 }
    },
    { t: 'door', mass: 5, edge: 0, w: 4.2, h: 6, head: 'pointed', color: '2b211a' },
    { t: 'window', mass: 5, edge: 0, y: 9, w: 2, h: 2.6, head: 'pointed' },
    {
      t: 'tower',
      at: [-25.5,-9],
      y: 0.02,
      n: 8,
      w: 5.2,
      h: 27,
      stages: [3,1],
      shrink: 1,
      belfry: { n: 1, w: 0.8, h: 0.5 },
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [-10.5,1],
      y: 22,
      w: 3,
      h: 5,
      n: 8,
      stages: 1,
      belfry: false,
      top: 'crenel',
      crenel: { w: 0.6, gap: 0.45, h: 0.6 }
    },
    { t: 'flag', at: [7.3,23], y: 27, h: 5 }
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
