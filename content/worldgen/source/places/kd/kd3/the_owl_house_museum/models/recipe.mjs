// The Owl House (museum): The Owl House: a low white Karoo house with a dark-roofed veranda and white cross-braced rail along the street, and a yard of cement figures, owls, bottle stacks and an arch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_owl_house_museum',
  title: 'The Owl House (museum)',
  anchor: [24.55298927,-31.86761997],
  heading: 69.775,
  description: 'The Owl House: a low white Karoo house with a dark-roofed veranda and white cross-braced rail along the street, and a yard of cement figures, owls, bottle stacks and an arch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[10.35,9.19],[10.36,4.05],[5.7,4.23],[5.9,-2.19],[1,-2.09],[0.86,-0.26],[-6.68,-0.33],[-6.58,-8.67],[-10.1,-8.62],[-10.1,8.95]]
    }
  ],
  parts: []
};

const design = {
  front: 9,
  ground: false,
  tone: { wall: 'e9e4d8', trim: 'f2efe6', roof: '45464a', glass: '3e4f50', door: '4f6a52', base: 'a89a86' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 3.9,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1.2, h: 0.55, lights: [2,3], frame: '4f6a52', trim: '4f6a52' },
      base: { h: 0.55, color: 'a89a86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 16, over: 0.15 }
    }
  ],
  parts: [
    { t: 'box', slot: 'base', at: [-1.2,0,10.4], size: [17.8,0.5,2.6] },
    {
      t: 'sheet',
      one: false,
      slot: 'roof',
      color: '45464a',
      faces: [[[-10.4,3.6,9],[8,3.6,9],[8,2.85,11.95],[-10.4,2.85,11.95]]]
    },
    {
      t: 'boxes',
      color: 'f2efe6',
      at: [[-9.9,0.5,11.6,0.14,2.4,0.14],[-6.5,0.5,11.6,0.14,2.4,0.14],[-3.1,0.5,11.6,0.14,2.4,0.14],[0.3,0.5,11.6,0.14,2.4,0.14],[3.7,0.5,11.6,0.14,2.4,0.14],[7.5,0.5,11.6,0.14,2.4,0.14]]
    },
    { t: 'box', color: 'f2efe6', at: [-1.2,2.7,11.75], size: [18.2,0.2,0.14] },
    {
      t: 'rods',
      color: 'f2efe6',
      lines: [
        [[-9.8,0.5,11.55],[-8.100000000000001,1.4,11.55],0.03],
        [[-9.8,1.4,11.55],[-8.100000000000001,0.5,11.55],0.03],
        [[-9.8,1.4,11.55],[-8.100000000000001,1.4,11.55],0.05],
        [[-9.8,0.5,11.55],[-8.100000000000001,0.5,11.55],0.04],
        [[-8.100000000000001,0.5,11.55],[-6.400000000000001,1.4,11.55],0.03],
        [[-8.100000000000001,1.4,11.55],[-6.400000000000001,0.5,11.55],0.03],
        [[-8.100000000000001,1.4,11.55],[-6.400000000000001,1.4,11.55],0.05],
        [[-8.100000000000001,0.5,11.55],[-6.400000000000001,0.5,11.55],0.04],
        [[-6.400000000000001,0.5,11.55],[-4.700000000000001,1.4,11.55],0.03],
        [[-6.400000000000001,1.4,11.55],[-4.700000000000001,0.5,11.55],0.03],
        [[-6.400000000000001,1.4,11.55],[-4.700000000000001,1.4,11.55],0.05],
        [[-6.400000000000001,0.5,11.55],[-4.700000000000001,0.5,11.55],0.04],
        [[-4.700000000000001,0.5,11.55],[-3.000000000000001,1.4,11.55],0.03],
        [[-4.700000000000001,1.4,11.55],[-3.000000000000001,0.5,11.55],0.03],
        [[-4.700000000000001,1.4,11.55],[-3.000000000000001,1.4,11.55],0.05],
        [[-4.700000000000001,0.5,11.55],[-3.000000000000001,0.5,11.55],0.04],
        [[-3.000000000000001,0.5,11.55],[-1.300000000000001,1.4,11.55],0.03],
        [[-3.000000000000001,1.4,11.55],[-1.300000000000001,0.5,11.55],0.03],
        [[-3.000000000000001,1.4,11.55],[-1.300000000000001,1.4,11.55],0.05],
        [[-3.000000000000001,0.5,11.55],[-1.300000000000001,0.5,11.55],0.04],
        [[-1.300000000000001,0.5,11.55],[0.399999999999999,1.4,11.55],0.03],
        [[-1.300000000000001,1.4,11.55],[0.399999999999999,0.5,11.55],0.03],
        [[-1.300000000000001,1.4,11.55],[0.399999999999999,1.4,11.55],0.05],
        [[-1.300000000000001,0.5,11.55],[0.399999999999999,0.5,11.55],0.04],
        [[0.399999999999999,0.5,11.55],[2.0999999999999988,1.4,11.55],0.03],
        [[0.399999999999999,1.4,11.55],[2.0999999999999988,0.5,11.55],0.03],
        [[0.399999999999999,1.4,11.55],[2.0999999999999988,1.4,11.55],0.05],
        [[0.399999999999999,0.5,11.55],[2.0999999999999988,0.5,11.55],0.04],
        [[2.0999999999999988,0.5,11.55],[3.799999999999999,1.4,11.55],0.03],
        [[2.0999999999999988,1.4,11.55],[3.799999999999999,0.5,11.55],0.03],
        [[2.0999999999999988,1.4,11.55],[3.799999999999999,1.4,11.55],0.05],
        [[2.0999999999999988,0.5,11.55],[3.799999999999999,0.5,11.55],0.04],
        [[3.799999999999999,0.5,11.55],[5.499999999999999,1.4,11.55],0.03],
        [[3.799999999999999,1.4,11.55],[5.499999999999999,0.5,11.55],0.03],
        [[3.799999999999999,1.4,11.55],[5.499999999999999,1.4,11.55],0.05],
        [[3.799999999999999,0.5,11.55],[5.499999999999999,0.5,11.55],0.04],
        [[5.499999999999999,0.5,11.55],[7.199999999999999,1.4,11.55],0.03],
        [[5.499999999999999,1.4,11.55],[7.199999999999999,0.5,11.55],0.03],
        [[5.499999999999999,1.4,11.55],[7.199999999999999,1.4,11.55],0.05],
        [[5.499999999999999,0.5,11.55],[7.199999999999999,0.5,11.55],0.04],
        [[7.199999999999999,0.5,11.55],[8.899999999999999,1.4,11.55],0.03],
        [[7.199999999999999,1.4,11.55],[8.899999999999999,0.5,11.55],0.03],
        [[7.199999999999999,1.4,11.55],[8.899999999999999,1.4,11.55],0.05],
        [[7.199999999999999,0.5,11.55],[8.899999999999999,0.5,11.55],0.04]
      ],
      near: 1
    },
    { t: 'steps', at: [9.2,10.6], deg: 90, w: 2.2, n: 3, h: 0.5, out: 0.3 },
    { t: 'door', mass: 0, edge: 9, u: 0.52, w: 1.1, h: 2.3, color: '4f6a52' },
    { t: 'gate', at: [13.2,2.4], deg: 90, w: 4.2, h: 3.2, thick: 0.6, arches: [{"w":2.4,"h":2.4}], color: 'b4aa96' },
    { t: 'box', color: 'a8a294', at: [13.2,3.2,2.4], size: [0.3,1.9,0.3] },
    {
      t: 'sculpt',
      at: [13.2,2.4],
      y: 5.1,
      h: 0.9,
      tall: 0.9,
      color: '8e887a',
      deg: 0,
      shapes: [
        { ball: [0,0.34,0], r: [0.22,0.32,0.2] },
        { ball: [0,0.7,0.02], r: [0.2,0.17,0.17], k: 0.04 },
        { limb: [[0.1,0.8,0,0.05],[0.18,0.94,0,0.01]], mirror: true },
        { limb: [[0.2,0.5,0,0.09],[0.5,0.62,0,0.03]], mirror: true }
      ]
    },
    {
      t: 'sculpt',
      at: [13.2,0.8],
      y: 3.2,
      h: 0.9,
      tall: 0.9,
      color: '8e887a',
      deg: 0,
      shapes: [
        { ball: [0,0.34,0], r: [0.22,0.32,0.2] },
        { ball: [0,0.7,0.02], r: [0.2,0.17,0.17], k: 0.04 },
        { limb: [[0.1,0.8,0,0.05],[0.18,0.94,0,0.01]], mirror: true },
        { limb: [[0.2,0.5,0,0.09],[0.5,0.62,0,0.03]], mirror: true }
      ]
    },
    {
      t: 'sculpt',
      at: [13.2,4],
      y: 3.2,
      h: 0.9,
      tall: 0.9,
      color: '8e887a',
      deg: 0,
      shapes: [
        { ball: [0,0.34,0], r: [0.22,0.32,0.2] },
        { ball: [0,0.7,0.02], r: [0.2,0.17,0.17], k: 0.04 },
        { limb: [[0.1,0.8,0,0.05],[0.18,0.94,0,0.01]], mirror: true },
        { limb: [[0.2,0.5,0,0.09],[0.5,0.62,0,0.03]], mirror: true }
      ]
    },
    {
      t: 'sculpt',
      at: [2,-3.4],
      y: 1.6,
      h: 0.9,
      tall: 0.9,
      color: '8e887a',
      deg: 0,
      shapes: [
        { ball: [0,0.34,0], r: [0.22,0.32,0.2] },
        { ball: [0,0.7,0.02], r: [0.2,0.17,0.17], k: 0.04 },
        { limb: [[0.1,0.8,0,0.05],[0.18,0.94,0,0.01]], mirror: true },
        { limb: [[0.2,0.5,0,0.09],[0.5,0.62,0,0.03]], mirror: true }
      ]
    },
    { t: 'box', color: 'a8a294', at: [2,0,-3.4], size: [0.4,1.65,0.4] },
    { t: 'turned', at: [0.4,-5], n: 8, color: '6a3f22', layers: [[0,0.55],[1.5,0.5]] },
    { t: 'turned', at: [0.4,-5], n: 8, color: 'a8a294', layers: [[1.5,0.62],[1.68,0.62]] },
    { t: 'turned', at: [6,-2.8], n: 8, color: '3f6a3c', layers: [[0,0.55],[1.5,0.5]] },
    { t: 'turned', at: [6,-2.8], n: 8, color: 'a8a294', layers: [[1.5,0.62],[1.68,0.62]] },
    { t: 'turned', at: [13,-2], n: 8, color: '6a3f22', layers: [[0,0.55],[1.5,0.5]] },
    { t: 'turned', at: [13,-2], n: 8, color: 'a8a294', layers: [[1.5,0.62],[1.68,0.62]] },
    { t: 'turned', at: [10,-9.4], n: 8, color: '3f6a3c', layers: [[0,0.55],[1.5,0.5]] },
    { t: 'turned', at: [10,-9.4], n: 8, color: 'a8a294', layers: [[1.5,0.62],[1.68,0.62]] },
    {
      t: 'statue',
      at: [3,-5.5],
      deg: 200,
      h: 1.5,
      kind: 'person',
      pose: 'stand',
      arms: 'raise',
      wear: 'robe',
      color: 'a8a294',
      pedestal: [0,0],
      detail: 0.6,
      near: 2
    },
    {
      t: 'statue',
      at: [5.2,-6.8],
      deg: 170,
      h: 1.68,
      kind: 'person',
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      hat: 'crown',
      color: 'a8a294',
      pedestal: [0,0],
      detail: 0.6,
      near: 2
    },
    {
      t: 'statue',
      at: [7.6,-4.6],
      deg: 150,
      h: 1.8599999999999999,
      kind: 'person',
      pose: 'stand',
      arms: 'raise',
      wear: 'robe',
      color: 'a8a294',
      pedestal: [0,0],
      detail: 0.6,
      near: 2
    },
    {
      t: 'statue',
      at: [9.6,-6.6],
      deg: 190,
      h: 1.5,
      kind: 'person',
      pose: 'kneel',
      arms: 'out',
      wear: 'robe',
      hat: 'crown',
      color: 'a8a294',
      pedestal: [0,0],
      detail: 0.6,
      near: 2
    },
    {
      t: 'statue',
      at: [2.2,-8.4],
      deg: 210,
      h: 1.68,
      kind: 'person',
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      color: 'a8a294',
      pedestal: [0,0],
      detail: 0.6,
      near: 2
    },
    {
      t: 'statue',
      at: [7,-8.8],
      deg: 160,
      h: 1.8599999999999999,
      kind: 'person',
      pose: 'stand',
      arms: 'raise',
      wear: 'robe',
      hat: 'crown',
      color: 'a8a294',
      pedestal: [0,0],
      detail: 0.6,
      near: 2
    },
    {
      t: 'statue',
      at: [11.4,-4.2],
      deg: 140,
      h: 1.5,
      kind: 'person',
      pose: 'stand',
      arms: 'pray',
      wear: 'robe',
      color: 'a8a294',
      pedestal: [0,0],
      detail: 0.6,
      near: 2
    },
    {
      t: 'statue',
      at: [12.2,-7.6],
      deg: 180,
      h: 1.68,
      kind: 'person',
      pose: 'kneel',
      arms: 'out',
      wear: 'robe',
      hat: 'crown',
      color: 'a8a294',
      pedestal: [0,0],
      detail: 0.6,
      near: 2
    },
    {
      t: 'statue',
      at: [4.4,-9.6],
      deg: 190,
      h: 1.8599999999999999,
      kind: 'person',
      pose: 'stand',
      arms: 'down',
      wear: 'robe',
      color: 'a8a294',
      pedestal: [0,0],
      detail: 0.6,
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
