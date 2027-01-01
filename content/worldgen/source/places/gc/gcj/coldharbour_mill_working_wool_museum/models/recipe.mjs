// Coldharbour Mill Working Wool Museum: Coldharbour Mill at Uffculme in Devon, a working wool mill of 1797: a long dark red mill of several storeys with large white small-paned windows, a continuous band of glazing under its slate roof, lower wings in front and a tall tapering brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'coldharbour_mill_working_wool_museum',
  title: 'Coldharbour Mill Working Wool Museum',
  anchor: [-3.33532863,50.90154673],
  heading: -8.13,
  description: 'Coldharbour Mill at Uffculme in Devon, a working wool mill of 1797: a long dark red mill of several storeys with large white small-paned windows, a continuous band of glazing under its slate roof, lower wings in front and a tall tapering brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7e4e42', roof: '565c62', base: '6a5c52', trim: 'a88c78', glass: '3a474e', door: '7a2a26' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-1.5499999999999998,9.2,33.3,14.399999999999999,0] },
      h: 13.2,
      floors: 4,
      face: {
        style: 'mill',
        bay: 3.1,
        w: 1.7,
        h: 0.6,
        lights: [4,3],
        frame: 'e2ded2',
        trim: '8c6a58',
        rows: { "3": { style: 'modern', bay: 1.5, w: 1.3, h: 0.55, lights: [2,2], frame: 'e2ded2' } }
      },
      courses: [3],
      cornice: 'eaves',
      corniceColor: 'e2ded2',
      roof: { type: 'gable', pitch: 27, gables: [1,3], over: 0.3, maxGable: 18 }
    },
    {
      of: { rect: [-4.05,-5.2,28.299999999999997,14.4,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'mill', bay: 3.1, w: 1.7, h: 0.6, lights: [4,3], frame: 'e2ded2', trim: '8c6a58' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.25, maxGable: 18 },
      y: 0.02
    },
    {
      of: { rect: [-21.799999999999997,0.34999999999999964,7.199999999999999,39.3,0] },
      h: 8,
      floors: 2,
      face: { style: 'mill', bay: 3.1, w: 1.7, h: 0.6, lights: [4,3], frame: 'e2ded2', trim: '8c6a58' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.25 }
    },
    {
      of: { rect: [14.2,-4.3,8.200000000000001,12.6,0] },
      h: 7.2,
      floors: 2,
      face: { style: 'mill', bay: 3.1, w: 1.7, h: 0.6, lights: [4,3], frame: 'e2ded2', trim: '8c6a58' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 0.25 },
      y: 0.03
    },
    {
      of: { rect: [20.25,3.05,10.299999999999999,7.9,0] },
      h: 5,
      floors: 1,
      face: { style: 'mill', bay: 3, w: 1.7, h: 0.6, lights: [4,3], frame: 'e2ded2', trim: '8c6a58' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 26, over: 0.25 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [22,0,12.5], size: [3.6,4.5,3.6], color: '74463a' },
    { t: 'turned', at: [22,12.5], color: '8a4e3c', layers: [[4.5,1.65],[30,1.02],[30.4,1.3],[31.2,1.3],[31.4,1],[32,1]] },
    { t: 'turned', at: [22,12.5], color: '2e2624', layers: [[32,0.9],[32.15,0.9]] },
    { t: 'chimneys', at: [[-12,9.2,19.3,1,0.8],[6,9.2,19.3,1,0.8],[-21.8,-8,11.8,0.9,0.8]], pots: 2 },
    { t: 'door', mass: 1, edge: 2, u: 0.62, w: 2, h: 2.7, head: 'segment' },
    { t: 'wall', path: [[-12,-23],[-2,-23]], h: 2.2, thick: 0.5, color: '7c6254' },
    { t: 'wall', path: [[5,-23],[16,-23]], h: 2.2, thick: 0.5, color: '7c6254' },
    { t: 'box', at: [-2,0,-23], size: [0.9,3,0.9], color: '8c3a2e' },
    { t: 'box', at: [-2,3,-23], size: [1.1,0.25,1.1], color: 'b8ac9a' },
    { t: 'box', at: [5,0,-23], size: [0.9,3,0.9], color: '8c3a2e' },
    { t: 'box', at: [5,3,-23], size: [1.1,0.25,1.1], color: 'b8ac9a' },
    {
      t: 'rods',
      lines: [
        [[-1.6,0,-23],[-1.6,2,-23],0.025],
        [[-1.1166666666666667,0,-23],[-1.1166666666666667,2,-23],0.025],
        [[-0.6333333333333333,0,-23],[-0.6333333333333333,2,-23],0.025],
        [[-0.1499999999999999,0,-23],[-0.1499999999999999,2,-23],0.025],
        [[0.3333333333333335,0,-23],[0.3333333333333335,2,-23],0.025],
        [[0.8166666666666669,0,-23],[0.8166666666666669,2,-23],0.025],
        [[1.3000000000000003,0,-23],[1.3000000000000003,2,-23],0.025],
        [[-1.6,2,-23],[1.3,2,-23],0.05]
      ],
      color: '7a2a26',
      near: 2
    },
    {
      t: 'rods',
      lines: [
        [[1.7,0,-23],[1.7,2,-23],0.025],
        [[2.183333333333333,0,-23],[2.183333333333333,2,-23],0.025],
        [[2.6666666666666665,0,-23],[2.6666666666666665,2,-23],0.025],
        [[3.15,0,-23],[3.15,2,-23],0.025],
        [[3.633333333333333,0,-23],[3.633333333333333,2,-23],0.025],
        [[4.116666666666666,0,-23],[4.116666666666666,2,-23],0.025],
        [[4.6,0,-23],[4.6,2,-23],0.025],
        [[1.7,2,-23],[4.6,2,-23],0.05]
      ],
      color: '7a2a26',
      near: 2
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
