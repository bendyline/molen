// Schloss Jagerhof: Schloss Jägerhof in Düsseldorf, the Goethe Museum: a symmetrical pink rococo house with grey stone pilasters, a canted three-storey centre with a balcony under a tall slate mansard crowned by a carved crest, and dark mansards with round-headed dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'schloss_jagerhof',
  title: 'Schloss Jagerhof',
  anchor: [6.78770334,51.2309358],
  heading: 61.69924423,
  description: 'Schloss Jägerhof in Düsseldorf, the Goethe Museum: a symmetrical pink rococo house with grey stone pilasters, a canted three-storey centre with a balcony under a tall slate mansard crowned by a carved crest, and dark mansards with round-headed dormers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd99f90', trim: 'bdb4a6', roof: '474d57', base: '9d968a', glass: '384450', door: 'e8e4da' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,0.5,23,13.2,0] },
      h: 11,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.3,
        h: 0.7,
        head: 'segment',
        lights: [2,4],
        surround: 'flat',
        trim: 'bdb4a6',
        frame: 'eeebe2'
      },
      base: { h: 1.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.1, lowerRise: 3.2, upper: 22, over: 0.15 }
    },
    {
      of: { rect: [-14.6,0.6,6.2,14.4,0] },
      h: 11,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.3,
        h: 0.7,
        head: 'segment',
        lights: [2,4],
        surround: 'flat',
        trim: 'bdb4a6',
        frame: 'eeebe2'
      },
      quoins: 'bdb4a6',
      base: { h: 1.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.1, lowerRise: 3.2, upper: 22, over: 0.15 },
      y: 0.02
    },
    {
      of: { rect: [14.6,0.9,6.2,14.6,0] },
      h: 11,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.3,
        h: 0.7,
        head: 'segment',
        lights: [2,4],
        surround: 'flat',
        trim: 'bdb4a6',
        frame: 'eeebe2'
      },
      quoins: 'bdb4a6',
      base: { h: 1.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.1, lowerRise: 3.2, upper: 22, over: 0.15 },
      y: 0.02
    },
    {
      of: { ring: [[-5.4,6.6],[-3.2,9.5],[2.7,9.6],[5.2,7.6],[5.3,-6.6],[3.6,-8.6],[-3.6,-8.7],[-5.3,-6.6]] },
      h: 15,
      floors: [5,5,3.6],
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.3,
        h: 0.7,
        head: 'segment',
        lights: [2,4],
        surround: 'flat',
        trim: 'bdb4a6',
        frame: 'eeebe2',
        rows: { "2": { h: 0.55, head: 'segment' } }
      },
      quoins: 'bdb4a6',
      base: { h: 1.1 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.5, lowerRise: 3.6, upper: 20, over: 0.15 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-5.35,1.1,6.85], size: [0.55,13.4,0.35], color: 'bdb4a6', deg: 0 },
    { t: 'box', at: [-3.2,1.1,9.5], size: [0.55,13.4,0.35], color: 'bdb4a6', deg: 0 },
    { t: 'box', at: [2.7,1.1,9.6], size: [0.55,13.4,0.35], color: 'bdb4a6', deg: 0 },
    { t: 'box', at: [5.25,1.1,7.75], size: [0.55,13.4,0.35], color: 'bdb4a6', deg: 0 },
    { t: 'box', at: [-17.6,1.1,7.85], size: [0.55,9.6,0.2], color: 'bdb4a6', deg: 0 },
    { t: 'box', at: [-11.6,1.1,7.85], size: [0.55,9.6,0.2], color: 'bdb4a6', deg: 0 },
    { t: 'box', at: [11.6,1.1,8.25], size: [0.55,9.6,0.2], color: 'bdb4a6', deg: 0 },
    { t: 'box', at: [17.6,1.1,8.25], size: [0.55,9.6,0.2], color: 'bdb4a6', deg: 0 },
    { t: 'box', at: [-0.25,15,9.55], size: [6.4,1.2,0.5], color: 'c2b8a4', deg: 0 },
    { t: 'box', at: [-0.25,16.2,9.55], size: [3.6,1.7,0.5], color: 'b4a995', deg: 0 },
    { t: 'box', at: [-0.25,17.9,9.55], size: [1.6,0.9,0.45], color: 'b4a995', deg: 0 },
    { t: 'box', at: [-2.6,16.2,9.55], size: [0.9,1,0.6], color: 'a89d8a', deg: 0 },
    { t: 'box', at: [2.1,16.2,9.55], size: [0.9,1,0.6], color: 'a89d8a', deg: 0 },
    { t: 'box', at: [-0.25,6,10], size: [4.6,0.3,1.1], color: 'bdb4a6', deg: 0 },
    {
      t: 'rods',
      color: '34363a',
      lines: [
        [[-2.5,7.3,10.5],[2,7.3,10.5],0.06],
        [[-2.5,6.3,10.5],[-2.5,7.3,10.5],0.035],
        [[-2.091,6.3,10.5],[-2.091,7.3,10.5],0.035],
        [[-1.682,6.3,10.5],[-1.682,7.3,10.5],0.035],
        [[-1.2730000000000001,6.3,10.5],[-1.2730000000000001,7.3,10.5],0.035],
        [[-0.8640000000000001,6.3,10.5],[-0.8640000000000001,7.3,10.5],0.035],
        [[-0.45500000000000007,6.3,10.5],[-0.45500000000000007,7.3,10.5],0.035],
        [[-0.04600000000000026,6.3,10.5],[-0.04600000000000026,7.3,10.5],0.035],
        [[0.363,6.3,10.5],[0.363,7.3,10.5],0.035],
        [[0.7719999999999998,6.3,10.5],[0.7719999999999998,7.3,10.5],0.035],
        [[1.1809999999999996,6.3,10.5],[1.1809999999999996,7.3,10.5],0.035],
        [[1.5899999999999999,6.3,10.5],[1.5899999999999999,7.3,10.5],0.035],
        [[1.9989999999999997,6.3,10.5],[1.9989999999999997,7.3,10.5],0.035]
      ],
      near: 2
    },
    { t: 'box', at: [-0.25,1.1,9.65], size: [2.6,4.2,0.2], color: 'bdb4a6', deg: 0 },
    { t: 'box', at: [-0.25,1.1,9.8], size: [1.9,3.7,0.15], color: 'eeebe2', deg: 0 },
    { t: 'box', at: [-0.25,1.4,9.9], size: [1.6,3.1,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [-0.25,0,10.5], size: [6,0.55,1.8], color: 'a8a296', deg: 0 },
    { t: 'box', at: [-0.25,0.55,10.2], size: [4.6,0.55,1.1], color: 'a8a296', deg: 0 },
    { t: 'box', at: [-15.9,11.9,7.55], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [-15.9,12.15,8.02], size: [0.9,1.15,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [-15.9,13.6,7.55], size: [1.8,0.3,1.1], color: '6a7078', deg: 0 },
    { t: 'box', at: [-13.3,11.9,7.55], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [-13.3,12.15,8.02], size: [0.9,1.15,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [-13.3,13.6,7.55], size: [1.8,0.3,1.1], color: '6a7078', deg: 0 },
    { t: 'box', at: [-9.6,11.9,6.9], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [-9.6,12.15,7.37], size: [0.9,1.15,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [-9.6,13.6,6.9], size: [1.8,0.3,1.1], color: '6a7078', deg: 0 },
    { t: 'box', at: [-7,11.9,6.9], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [-7,12.15,7.37], size: [0.9,1.15,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [-7,13.6,6.9], size: [1.8,0.3,1.1], color: '6a7078', deg: 0 },
    { t: 'box', at: [6.6,11.9,6.9], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [6.6,12.15,7.37], size: [0.9,1.15,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [6.6,13.6,6.9], size: [1.8,0.3,1.1], color: '6a7078', deg: 0 },
    { t: 'box', at: [9.2,11.9,6.9], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [9.2,12.15,7.37], size: [0.9,1.15,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [9.2,13.6,6.9], size: [1.8,0.3,1.1], color: '6a7078', deg: 0 },
    { t: 'box', at: [13.3,11.9,7.55], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [13.3,12.15,8.02], size: [0.9,1.15,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [13.3,13.6,7.55], size: [1.8,0.3,1.1], color: '6a7078', deg: 0 },
    { t: 'box', at: [15.9,11.9,7.55], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [15.9,12.15,8.02], size: [0.9,1.15,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [15.9,13.6,7.55], size: [1.8,0.3,1.1], color: '6a7078', deg: 0 },
    { t: 'box', at: [-15.9,11.9,-6.35], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 180 },
    { t: 'box', at: [-15.9,12.15,-6.819999999999999], size: [0.9,1.15,0.06], deg: 180, slot: 'glass' },
    { t: 'box', at: [-15.9,13.6,-6.35], size: [1.8,0.3,1.1], color: '6a7078', deg: 180 },
    { t: 'box', at: [-13.3,11.9,-6.35], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 180 },
    { t: 'box', at: [-13.3,12.15,-6.819999999999999], size: [0.9,1.15,0.06], deg: 180, slot: 'glass' },
    { t: 'box', at: [-13.3,13.6,-6.35], size: [1.8,0.3,1.1], color: '6a7078', deg: 180 },
    { t: 'box', at: [-9,11.9,-5.85], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 180 },
    { t: 'box', at: [-9,12.15,-6.319999999999999], size: [0.9,1.15,0.06], deg: 180, slot: 'glass' },
    { t: 'box', at: [-9,13.6,-5.85], size: [1.8,0.3,1.1], color: '6a7078', deg: 180 },
    { t: 'box', at: [-5.8,11.9,-5.85], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 180 },
    { t: 'box', at: [-5.8,12.15,-6.319999999999999], size: [0.9,1.15,0.06], deg: 180, slot: 'glass' },
    { t: 'box', at: [-5.8,13.6,-5.85], size: [1.8,0.3,1.1], color: '6a7078', deg: 180 },
    { t: 'box', at: [6,11.9,-5.85], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 180 },
    { t: 'box', at: [6,12.15,-6.319999999999999], size: [0.9,1.15,0.06], deg: 180, slot: 'glass' },
    { t: 'box', at: [6,13.6,-5.85], size: [1.8,0.3,1.1], color: '6a7078', deg: 180 },
    { t: 'box', at: [9.2,11.9,-5.85], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 180 },
    { t: 'box', at: [9.2,12.15,-6.319999999999999], size: [0.9,1.15,0.06], deg: 180, slot: 'glass' },
    { t: 'box', at: [9.2,13.6,-5.85], size: [1.8,0.3,1.1], color: '6a7078', deg: 180 },
    { t: 'box', at: [13.3,11.9,-6.35], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 180 },
    { t: 'box', at: [13.3,12.15,-6.819999999999999], size: [0.9,1.15,0.06], deg: 180, slot: 'glass' },
    { t: 'box', at: [13.3,13.6,-6.35], size: [1.8,0.3,1.1], color: '6a7078', deg: 180 },
    { t: 'box', at: [15.9,11.9,-6.35], size: [1.5,1.7,0.9], color: 'd8d4c8', deg: 180 },
    { t: 'box', at: [15.9,12.15,-6.819999999999999], size: [0.9,1.15,0.06], deg: 180, slot: 'glass' },
    { t: 'box', at: [15.9,13.6,-6.35], size: [1.8,0.3,1.1], color: '6a7078', deg: 180 },
    { t: 'chimneys', at: [[-9,0,16.8,1,1.6],[9,0,16.8,1,1.6]], color: '8d8a84' }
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
