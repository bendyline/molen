// Aşiyan Museum: Aşiyan, the poet Tevfik Fikret’s house above the Bosphorus in Istanbul: a white timber house on a rough stone basement with broad-eaved tiled roofs, a balcony with a white railing over a tiled porch roof, canted bay windows and a stair up to the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'asiyan_museum',
  title: 'Aşiyan Museum',
  anchor: [29.0534497,41.08265873],
  heading: 41.987,
  description: 'Aşiyan, the poet Tevfik Fikret’s house above the Bosphorus in Istanbul: a white timber house on a rough stone basement with broad-eaved tiled roofs, a balcony with a white railing over a tiled porch roof, canted bay windows and a stair up to the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  bury: 4,
  front: 0,
  tone: { wall: 'e8e5da', trim: 'f4f2ea', roof: '95604a', base: '8a8072', glass: '34424c', door: 'e4e0d2' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0.2,0,14,13,0] },
      h: 2.1,
      floors: 1,
      color: '807668',
      slot: 'base',
      face: { style: 'arched', bay: 3.2, w: 1.3, h: 1.1, sillAt: 0.2, lights: [4,2], frame: 'eeeae0' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-3.9,0,5.8,13,0] },
      y: 2.1,
      h: 6.2,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 1.25, h: 0.64, lights: [2,4], frame: 'f4f2ea', surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 1.1 }
    },
    {
      of: { rect: [3.1,-1.1,8.2,10.8,0] },
      y: 2.12,
      h: 6,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1.2, h: 0.66, lights: [2,4], frame: 'f4f2ea', surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 23, over: 1 }
    },
    {
      of: { rect: [3.1,5.3,8.2,2.1,0] },
      y: 2.1,
      h: 2.85,
      floors: 1,
      face: { style: 'georgian', bay: 2.5, w: 1.3, h: 0.66, sillAt: 0.2, lights: [2,4], frame: 'f4f2ea', head: 'round' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [3.3,5.05,6.95], size: [9,0.16,1.9], color: '95604a' },
    { t: 'box', at: [3.3,4.92,7.82], size: [9,0.12,0.18], color: 'f4f2ea' },
    {
      t: 'rods',
      color: 'f4f2ea',
      lines: [
        [[-0.7,3.7,6.4],[-0.7,4.95,7.7],0.07],
        [[2.1,3.7,6.4],[2.1,4.95,7.7],0.07],
        [[7.2,3.7,6.4],[7.2,4.95,7.7],0.07]
      ]
    },
    {
      t: 'rods',
      color: 'f2efe6',
      lines: [
        [[-1,6.07,6.6],[7.3,6.07,6.6],0.07],
        [[-1,5.12,6.6],[-1,6.07,6.6],0.04],
        [[-0.5388888888888889,5.12,6.6],[-0.5388888888888889,6.07,6.6],0.04],
        [[-0.07777777777777772,5.12,6.6],[-0.07777777777777772,6.07,6.6],0.04],
        [[0.3833333333333335,5.12,6.6],[0.3833333333333335,6.07,6.6],0.04],
        [[0.8444444444444446,5.12,6.6],[0.8444444444444446,6.07,6.6],0.04],
        [[1.3055555555555554,5.12,6.6],[1.3055555555555554,6.07,6.6],0.04],
        [[1.766666666666667,5.12,6.6],[1.766666666666667,6.07,6.6],0.04],
        [[2.2277777777777783,5.12,6.6],[2.2277777777777783,6.07,6.6],0.04],
        [[2.688888888888889,5.12,6.6],[2.688888888888889,6.07,6.6],0.04],
        [[3.1500000000000004,5.12,6.6],[3.1500000000000004,6.07,6.6],0.04],
        [[3.6111111111111107,5.12,6.6],[3.6111111111111107,6.07,6.6],0.04],
        [[4.072222222222223,5.12,6.6],[4.072222222222223,6.07,6.6],0.04],
        [[4.533333333333334,5.12,6.6],[4.533333333333334,6.07,6.6],0.04],
        [[4.9944444444444445,5.12,6.6],[4.9944444444444445,6.07,6.6],0.04],
        [[5.455555555555557,5.12,6.6],[5.455555555555557,6.07,6.6],0.04],
        [[5.916666666666668,5.12,6.6],[5.916666666666668,6.07,6.6],0.04],
        [[6.377777777777778,5.12,6.6],[6.377777777777778,6.07,6.6],0.04],
        [[6.83888888888889,5.12,6.6],[6.83888888888889,6.07,6.6],0.04],
        [[7.300000000000001,5.12,6.6],[7.300000000000001,6.07,6.6],0.04]
      ]
    },
    {
      t: 'rods',
      color: 'f2efe6',
      lines: [
        [[7.3,6.07,4.5],[7.3,6.07,6.6],0.07],
        [[7.3,5.12,4.5],[7.3,6.07,4.5],0.04],
        [[7.3,5.12,4.92],[7.3,6.07,4.92],0.04],
        [[7.3,5.12,5.34],[7.3,6.07,5.34],0.04],
        [[7.3,5.12,5.76],[7.3,6.07,5.76],0.04],
        [[7.3,5.12,6.18],[7.3,6.07,6.18],0.04],
        [[7.3,5.12,6.6],[7.3,6.07,6.6],0.04]
      ]
    },
    { t: 'bay', mass: 3, edge: 0, u: 0.76, w: 3.1, depth: 1.15, h: 2.85, y: 0, shape: 'cant', roof: 'flat' },
    { t: 'bay', mass: 2, edge: 1, u: 0.5, w: 3, depth: 1, h: 2.9, y: 0, shape: 'cant', roof: 'flat' },
    { t: 'door', mass: 3, edge: 0, u: 0.2, w: 1.4, h: 2.4, color: 'e4e0d2' },
    { t: 'steps', mass: 0, edge: 0, u: 0.46, n: 8, w: 1.5, h: 2.1, out: 2.4 },
    {
      t: 'rods',
      color: 'f4f2ea',
      lines: [
        [[-1.3,3.05,6.6],[-1.3,0.95,8.9],0.07],
        [[-1.3,2.1,6.6],[-1.3,3.05,6.6],0.04],
        [[-1.3,1.8,6.9399999999999995],[-1.3,2.75,6.9399999999999995],0.04],
        [[-1.3,1.5,7.279999999999999],[-1.3,2.4499999999999997,7.279999999999999],0.04],
        [[-1.3,1.2000000000000002,7.619999999999999],[-1.3,2.15,7.619999999999999],0.04],
        [[-1.3,0.9000000000000001,7.96],[-1.3,1.8499999999999999,7.96],0.04],
        [[-1.3,0.6000000000000001,8.3],[-1.3,1.5499999999999998,8.3],0.04],
        [[-1.3,0.30000000000000027,8.64],[-1.3,1.25,8.64],0.04],
        [[0.1,3.05,6.6],[0.1,0.95,8.9],0.07],
        [[0.1,2.1,6.6],[0.1,3.05,6.6],0.04],
        [[0.1,1.8,6.9399999999999995],[0.1,2.75,6.9399999999999995],0.04],
        [[0.1,1.5,7.279999999999999],[0.1,2.4499999999999997,7.279999999999999],0.04],
        [[0.1,1.2000000000000002,7.619999999999999],[0.1,2.15,7.619999999999999],0.04],
        [[0.1,0.9000000000000001,7.96],[0.1,1.8499999999999999,7.96],0.04],
        [[0.1,0.6000000000000001,8.3],[0.1,1.5499999999999998,8.3],0.04],
        [[0.1,0.30000000000000027,8.64],[0.1,1.25,8.64],0.04]
      ]
    },
    { t: 'box', at: [-6.7,3,-5.4], size: [2,6,2], color: '948a7a' },
    { t: 'chimneys', at: [[-1.6,-1,11.6,0.9,0.9]], color: 'ded9cc' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
