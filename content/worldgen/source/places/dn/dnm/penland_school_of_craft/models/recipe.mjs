// Penland School of Craft: The Craft House at Penland School: a long rustic lodge with a stone ground storey, a dark wood gallery porch under a red metal roof, and a red main roof with two small gabled dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'penland_school_of_craft',
  title: 'Penland School of Craft',
  anchor: [-82.11524479,35.94448322],
  heading: -2.291,
  description: 'The Craft House at Penland School: a long rustic lodge with a stone ground storey, a dark wood gallery porch under a red metal roof, and a red main roof with two small gabled dormers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '6e5241', trim: 'e8e5da', roof: '96483e', base: '6a6258', glass: '2f373d', door: 'e8e5da' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,-0.6,25,17,0] },
      h: 3.2,
      floors: 1,
      slot: 'base',
      face: { style: 'cottage', bay: 3.6, w: 1.6, h: 0.55, lights: [3,2], trim: 'e8e5da', frame: 'e8e5da' },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-1,24.6,15.6,0] },
      y: 3.2,
      h: 5.8,
      floors: [3,2.8],
      face: { style: 'cottage', bay: 2.7, w: 1.15, h: 0.58, lights: [2,3], trim: 'e8e5da', frame: 'e8e5da' },
      base: false,
      roof: { type: 'halfhip', pitch: 30, over: 0.8, dir: 0, gableColor: '6e5241' }
    }
  ],
  parts: [
    { t: 'box', at: [0,3.15,9], size: [25.2,0.3,3.6], color: '594234' },
    {
      t: 'rods',
      color: '4a372a',
      lines: [
        [[-12.3,3.5,10.6],[-12.3,6.3,10.6],0.1],
        [[-9.57,3.5,10.6],[-9.57,6.3,10.6],0.1],
        [[-6.840000000000001,3.5,10.6],[-6.840000000000001,6.3,10.6],0.1],
        [[-4.110000000000001,3.5,10.6],[-4.110000000000001,6.3,10.6],0.1],
        [[-1.3800000000000008,3.5,10.6],[-1.3800000000000008,6.3,10.6],0.1],
        [[1.3499999999999996,3.5,10.6],[1.3499999999999996,6.3,10.6],0.1],
        [[4.079999999999998,3.5,10.6],[4.079999999999998,6.3,10.6],0.1],
        [[6.809999999999999,3.5,10.6],[6.809999999999999,6.3,10.6],0.1],
        [[9.54,3.5,10.6],[9.54,6.3,10.6],0.1],
        [[12.27,3.5,10.6],[12.27,6.3,10.6],0.1],
        [[-12.3,4.45,10.6],[12.3,4.45,10.6],0.07],
        [[-12.3,0,10.6],[-12.3,3.2,10.6],0.14],
        [[-9.57,0,10.6],[-9.57,3.2,10.6],0.14],
        [[-6.840000000000001,0,10.6],[-6.840000000000001,3.2,10.6],0.14],
        [[-4.110000000000001,0,10.6],[-4.110000000000001,3.2,10.6],0.14],
        [[-1.3800000000000008,0,10.6],[-1.3800000000000008,3.2,10.6],0.14],
        [[1.3499999999999996,0,10.6],[1.3499999999999996,3.2,10.6],0.14],
        [[4.079999999999998,0,10.6],[4.079999999999998,3.2,10.6],0.14],
        [[6.809999999999999,0,10.6],[6.809999999999999,3.2,10.6],0.14],
        [[9.54,0,10.6],[9.54,3.2,10.6],0.14],
        [[12.27,0,10.6],[12.27,3.2,10.6],0.14]
      ]
    },
    { t: 'sheet', faces: [[[-12.9,6.15,11.2],[12.9,6.15,11.2],[12.9,6.95,6.75],[-12.9,6.95,6.75]]], color: '96483e' },
    { t: 'box', at: [0,6.02,8.9], size: [25.6,0.14,4.4], color: '7d3a30' },
    { t: 'dormers', mass: 1, edge: 0, n: 2, w: 2, h: 1.7, in: 1.5, roof: 'gable' },
    { t: 'chimneys', at: [[11.6,-1.5,14.6,1.3,1.3,0]], color: '6a6258', pots: false },
    { t: 'door', mass: 0, edge: 0, u: 0.4, w: 1.4, h: 2.4 }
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
