// Meadow Garden (Augusta, Georgia): Meadow Garden, George Walton's house: a white clapboard cottage raised on a basement, with a long columned veranda, dark green shutters, a steep wood-shingle roof with three white dormers and white chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'meadow_garden_augusta_georgia',
  title: 'Meadow Garden (Augusta, Georgia)',
  anchor: [-81.97979183,33.47379681],
  heading: 54.462,
  description: 'Meadow Garden, George Walton\'s house: a white clapboard cottage raised on a basement, with a long columned veranda, dark green shutters, a steep wood-shingle roof with three white dormers and white chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'eeede6', trim: 'f6f4ee', roof: '6e6258', base: 'e2e0d8', glass: '2e3636', door: '27342c' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { ring: [[-8.8,4.6],[9.5,4.6],[9.5,-7.4],[-8.8,-7.4]] },
      h: 5,
      floors: [1.8,3.2],
      face: {
        bay: 3,
        w: 1,
        h: 0.66,
        lights: [3,4],
        surround: 'flat',
        trim: 'f6f4ee',
        rows: { "0": { h: 0.5 } },
        shutters: { color: '26402f', kind: 'louvre' }
      },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, gables: [1,3], gableColor: 'eeede6', over: 0.3 }
    },
    {
      of: { ring: [[-8.8,7.8],[9.5,7.8],[9.5,4.6],[-8.8,4.6]] },
      y: 0.02,
      h: 1.8,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'none' },
      hidden: true
    },
    {
      of: { ring: [[-9,7.9],[9.7,7.9],[9.7,4.4],[-9,4.4]] },
      y: 4.75,
      h: 0.25,
      floors: 1,
      face: 'blank',
      color: 'f6f4ee',
      base: false,
      roof: { type: 'shed', down: 90, pitch: 13, color: '6e6258' }
    }
  ],
  parts: [
    { t: 'box', at: [0.35,1.6,6.2], size: [18.4,0.25,3.2], color: 'd8d6cc' },
    { t: 'column', at: [-8.6,7.6], y: 1.8, h: 3, r: 0.11, order: 'square' },
    { t: 'column', at: [-5.6,7.6], y: 1.8, h: 3, r: 0.11, order: 'square' },
    { t: 'column', at: [-2.6,7.6], y: 1.8, h: 3, r: 0.11, order: 'square' },
    { t: 'column', at: [0.4,7.6], y: 1.8, h: 3, r: 0.11, order: 'square' },
    { t: 'column', at: [3.4,7.6], y: 1.8, h: 3, r: 0.11, order: 'square' },
    { t: 'column', at: [6.4,7.6], y: 1.8, h: 3, r: 0.11, order: 'square' },
    { t: 'column', at: [9.3,7.6], y: 1.8, h: 3, r: 0.11, order: 'square' },
    { t: 'box', at: [-8.6,0,7.45], size: [0.7,1.6,0.6], color: 'e2e0d8' },
    { t: 'box', at: [-2.6,0,7.45], size: [0.7,1.6,0.6], color: 'e2e0d8' },
    { t: 'box', at: [3.4,0,7.45], size: [0.7,1.6,0.6], color: 'e2e0d8' },
    { t: 'box', at: [9.3,0,7.45], size: [0.7,1.6,0.6], color: 'e2e0d8' },
    {
      t: 'rods',
      color: 'f6f4ee',
      lines: [
        [[-8.6,2.75,7.6],[-6,2.75,7.6],0.07],
        [[-2.6,2.75,7.6],[9.3,2.75,7.6],0.07],
        [[-8.4,1.85,7.6],[-8.4,2.75,7.6],0.04],
        [[-7.9,1.85,7.6],[-7.9,2.75,7.6],0.04],
        [[-7.4,1.85,7.6],[-7.4,2.75,7.6],0.04],
        [[-6.9,1.85,7.6],[-6.9,2.75,7.6],0.04],
        [[-6.4,1.85,7.6],[-6.4,2.75,7.6],0.04],
        [[-2.4000000000000004,1.85,7.6],[-2.4000000000000004,2.75,7.6],0.04],
        [[-1.9000000000000004,1.85,7.6],[-1.9000000000000004,2.75,7.6],0.04],
        [[-1.4000000000000004,1.85,7.6],[-1.4000000000000004,2.75,7.6],0.04],
        [[-0.9000000000000004,1.85,7.6],[-0.9000000000000004,2.75,7.6],0.04],
        [[-0.40000000000000036,1.85,7.6],[-0.40000000000000036,2.75,7.6],0.04],
        [[0.09999999999999964,1.85,7.6],[0.09999999999999964,2.75,7.6],0.04],
        [[0.5999999999999996,1.85,7.6],[0.5999999999999996,2.75,7.6],0.04],
        [[1.0999999999999996,1.85,7.6],[1.0999999999999996,2.75,7.6],0.04],
        [[1.5999999999999996,1.85,7.6],[1.5999999999999996,2.75,7.6],0.04],
        [[2.0999999999999996,1.85,7.6],[2.0999999999999996,2.75,7.6],0.04],
        [[2.5999999999999996,1.85,7.6],[2.5999999999999996,2.75,7.6],0.04],
        [[3.0999999999999996,1.85,7.6],[3.0999999999999996,2.75,7.6],0.04],
        [[3.5999999999999996,1.85,7.6],[3.5999999999999996,2.75,7.6],0.04],
        [[4.1,1.85,7.6],[4.1,2.75,7.6],0.04],
        [[4.6,1.85,7.6],[4.6,2.75,7.6],0.04],
        [[5.1,1.85,7.6],[5.1,2.75,7.6],0.04],
        [[5.6,1.85,7.6],[5.6,2.75,7.6],0.04],
        [[6.1,1.85,7.6],[6.1,2.75,7.6],0.04],
        [[6.6,1.85,7.6],[6.6,2.75,7.6],0.04],
        [[7.1,1.85,7.6],[7.1,2.75,7.6],0.04],
        [[7.6,1.85,7.6],[7.6,2.75,7.6],0.04],
        [[8.1,1.85,7.6],[8.1,2.75,7.6],0.04],
        [[8.6,1.85,7.6],[8.6,2.75,7.6],0.04],
        [[9.1,1.85,7.6],[9.1,2.75,7.6],0.04]
      ]
    },
    { t: 'box', near: 1, at: [-7.4,2.2,4.66], size: [0.36,1.9,0.08], color: '27392f' },
    { t: 'box', near: 1, at: [-6,2.2,4.66], size: [0.36,1.9,0.08], color: '27392f' },
    { t: 'box', near: 1, at: [-4.4,2.2,4.66], size: [0.36,1.9,0.08], color: '27392f' },
    { t: 'box', near: 1, at: [-3,2.2,4.66], size: [0.36,1.9,0.08], color: '27392f' },
    { t: 'box', near: 1, at: [-1.4,2.2,4.66], size: [0.36,1.9,0.08], color: '27392f' },
    { t: 'box', near: 1, at: [0,2.2,4.66], size: [0.36,1.9,0.08], color: '27392f' },
    { t: 'box', near: 1, at: [1.5999999999999999,2.2,4.66], size: [0.36,1.9,0.08], color: '27392f' },
    { t: 'box', near: 1, at: [3,2.2,4.66], size: [0.36,1.9,0.08], color: '27392f' },
    { t: 'box', near: 1, at: [7.1,2.2,4.66], size: [0.36,1.9,0.08], color: '27392f' },
    { t: 'box', near: 1, at: [8.5,2.2,4.66], size: [0.36,1.9,0.08], color: '27392f' },
    { t: 'door', mass: 0, edge: 0, x: 14.2, w: 1.1, h: 2.5, y: 1.8 },
    {
      t: 'boxes',
      color: '8a8a84',
      at: [[-4.3,0,9.9,2.4,0.3,0.36,0],[-4.3,0,9.56,2.4,0.6,0.36,0],[-4.3,0,9.22,2.4,0.8999999999999999,0.36,0],[-4.3,0,8.88,2.4,1.2,0.36,0],[-4.3,0,8.540000000000001,2.4,1.5,0.36,0],[-4.3,0,8.2,2.4,1.7999999999999998,0.36,0]]
    },
    { t: 'dormers', mass: 0, edges: [0], n: 3, w: 1.5, h: 1.7, in: 0.8, roof: 'gable', color: 'f6f4ee' },
    { t: 'chimneys', at: [[-6.2,-1.4,10.4,1.1,0.8],[5.4,-1.4,10.4,1.1,0.8]], color: 'eeede6' }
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
