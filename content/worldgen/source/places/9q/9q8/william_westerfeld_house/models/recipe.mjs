// William Westerfeld House: The Westerfeld House of 1889 on Alamo Square in San Francisco: a tall Stick-style house in olive and tan boards with dark trim, stacked bay windows, a bracketed cornice and a square corner tower with a steep flared roof, gablets and finials.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'william_westerfeld_house',
  title: 'William Westerfeld House',
  anchor: [-122.43639457,37.77731205],
  heading: -90,
  description: 'The Westerfeld House of 1889 on Alamo Square in San Francisco: a tall Stick-style house in olive and tan boards with dark trim, stacked bay windows, a bracketed cornice and a square corner tower with a steep flared roof, gablets and finials.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-1.6,-6.04],[-1.36,-4.63],[-10.57,-3.21],[-10.57,-2.27],[-11.51,-2.27],[-10.33,5.76],[-9.15,5.52],[-9.15,6.23],[-4.67,5.52],[-4.67,6.7],[0.76,5.99],[0.76,6.47],[12.32,4.58],[11.38,-1.79],[12.32,-2.03],[11.62,-6.04],[10.67,-6.04],[10.67,-6.51],[3.12,-5.57],[3.12,-6.75]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: '93895f', trim: 'c9b98a', roof: '5c4038', base: '6e6450', glass: '26303a', door: '4a3226' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: [2.6,3.9,3.7,3.4],
      face: {
        style: 'victorian',
        bay: 2.3,
        w: 0.95,
        h: 0.66,
        lights: [1,2],
        surround: 'hood',
        frame: '4a3a2c',
        trim: 'b3a478',
        rows: { "0": { style: 'georgian', w: 0.9, h: 0.5, surround: 'flat' } }
      },
      base: { h: 0.5, out: 0.08 },
      courses: [1,2,3],
      cornice: 'classical',
      corniceScale: 1.7,
      dentils: true,
      corniceColor: '5c4a38',
      roof: { type: 'mansard', lower: 1.1, lowerRise: 1.5, deck: true, over: 0.5 }
    }
  ],
  parts: [
    { t: 'bay', mass: 0, edge: 4, u: 0.72, w: 3.6, depth: 1.2, y: 2.6, h: 11, shape: 'cant', floors: 3, roof: 'flat' },
    { t: 'bay', mass: 0, edge: 1, u: 0.28, w: 3, depth: 0.9, y: 2.6, h: 11, shape: 'cant', floors: 3, roof: 'flat' },
    { t: 'bay', mass: 0, edge: 17, u: 0.45, w: 3.4, depth: 0.9, y: 2.6, h: 11, shape: 'cant', floors: 3, roof: 'flat' },
    { t: 'gable', mass: 0, edge: 4, u: 0.72, w: 3.8, h: 1.6, out: 1.2, window: true },
    { t: 'gable', mass: 0, edge: 1, u: 0.28, w: 3.2, h: 1.5, out: 0.9, window: true },
    { t: 'gable', mass: 0, edge: 1, u: 0.72, w: 2.8, h: 1.3, out: 0.2, window: true },
    { t: 'gable', mass: 0, edge: 17, u: 0.45, w: 3.6, h: 1.6, out: 0.9, window: true },
    {
      t: 'tower',
      at: [-8.3,-1.2],
      deg: -8,
      w: 4.4,
      d: 4.4,
      y: 0.02,
      h: 20.4,
      stages: [4,1.2,1.3],
      belfry: { n: 3, w: 0.75, h: 0.68, head: 'round' },
      cornice: 'classical',
      top: 'none'
    },
    { t: 'box', at: [-8.3,20.4,-1.2], deg: -8, size: [5.4,0.5,5.4], color: '5c4a38' },
    {
      t: 'turned',
      at: [-8.3,-1.2],
      color: '5c4038',
      layers: [[20.9,3.2],[21.6,2.5],[23.2,1.65],[24.3,1.15],[24.7,1.3],[25.2,0.45],[25.6,0.15]]
    },
    {
      t: 'sheet',
      color: 'c9b98a',
      faces: [
        [[-9.4,20.9,1.2500000000000002],[-7.200000000000001,20.9,1.2500000000000002],[-8.3,22.6,1.2500000000000002]]
      ]
    },
    { t: 'box', at: [-8.3,21.15,1.2700000000000002], size: [0.6,0.7,0.05], slot: 'glass', bars: false },
    {
      t: 'sheet',
      color: 'c9b98a',
      faces: [
        [[-5.8500000000000005,20.9,-0.09999999999999987],[-5.8500000000000005,20.9,-2.3],[-5.8500000000000005,22.6,-1.2]]
      ]
    },
    { t: 'box', at: [-5.83,21.15,-1.2], size: [0.05,0.7,0.6], slot: 'glass', bars: false },
    {
      t: 'sheet',
      color: 'c9b98a',
      faces: [
        [[-7.200000000000001,20.9,-3.6500000000000004],[-9.4,20.9,-3.6500000000000004],[-8.3,22.6,-3.6500000000000004]]
      ]
    },
    { t: 'box', at: [-8.3,21.15,-3.67], size: [0.6,0.7,0.05], slot: 'glass', bars: false },
    { t: 'sheet', color: 'c9b98a', faces: [[[-10.75,20.9,-2.3],[-10.75,20.9,-0.09999999999999987],[-10.75,22.6,-1.2]]] },
    { t: 'box', at: [-10.770000000000001,21.15,-1.2], size: [0.05,0.7,0.6], slot: 'glass', bars: false },
    {
      t: 'rods',
      color: '33302c',
      lines: [
        [[-8.3,25.5,-1.2],[-8.3,27.4,-1.2],0.07],
        [[-10.3,20.8,-3.2],[-10.3,22.3,-3.2],0.08],
        [[-6.3,20.8,-3.2],[-6.3,22.3,-3.2],0.08],
        [[-10.3,20.8,0.8],[-10.3,22.3,0.8],0.08],
        [[-6.3,20.8,0.8],[-6.3,22.3,0.8],0.08]
      ]
    },
    { t: 'door', mass: 0, edge: 4, u: 0.24, y: 2.6, w: 1.5, h: 3, color: '4a3226', hood: 'pediment' },
    { t: 'steps', mass: 0, edge: 4, u: 0.24, w: 2, n: 13, h: 2.6, out: 0.28 },
    { t: 'chimneys', at: [[1,1,17.4,0.9,0.7],[8,-1,17.4,0.9,0.7]], color: '7a4a3a' }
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
