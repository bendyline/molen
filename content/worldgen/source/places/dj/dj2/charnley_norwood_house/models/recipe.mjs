// Charnley–Norwood House: The Charnley–Norwood House in Ocean Springs, Louis Sullivan’s 1890 cottage: one low storey of ochre boards under a broad shingled hip roof with little dormers, a deep porch with a white railing and wide steps, and an octagonal bay.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'charnley_norwood_house',
  title: 'Charnley–Norwood House',
  anchor: [-88.80894438,30.39549203],
  heading: -90,
  description: 'The Charnley–Norwood House in Ocean Springs, Louis Sullivan’s 1890 cottage: one low storey of ochre boards under a broad shingled hip roof with little dormers, a deep porch with a white railing and wide steps, and an octagonal bay.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'bd9a58', trim: 'c9a866', roof: '6e655a', base: '8a7a66', glass: '26303a', door: '6a3c28' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [-6.55,-1.9999999999999996,7.299999999999999,14.399999999999999,0] },
      h: 3.9,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 1.1,
        h: 0.55,
        sillAt: 0.3,
        lights: [3,2],
        surround: 'flat',
        frame: '7a4a30',
        trim: '8a5a38'
      },
      base: { h: 0.9, out: 0.06, color: 'e6e2d4' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-12.4,11.2],[-4,11],[-2.9,9.9],[-2.9,5.2],[-12.4,5.2],[-13.2,6.3],[-13.2,10.1]] },
      h: 3.9,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 1.3,
        h: 0.55,
        sillAt: 0.3,
        lights: [3,2],
        surround: 'flat',
        frame: '7a4a30',
        trim: '8a5a38'
      },
      base: { h: 0.9, out: 0.06, color: 'e6e2d4' },
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [4.8,-0.2999999999999998,15.6,9,0] },
      h: 3.9,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 1.3,
        h: 0.55,
        sillAt: 0.3,
        lights: [3,2],
        surround: 'flat',
        frame: '7a4a30',
        trim: '8a5a38'
      },
      base: { h: 0.9, out: 0.06, color: 'e6e2d4' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.8 },
      y: 0.04
    },
    {
      of: { rect: [-11.7,-1.9999999999999996,3,14.399999999999999,0] },
      y: 0.06,
      h: 0.9,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: 'e6e2d4',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '8a8274' }
    },
    {
      of: { rect: [-8.1,1,10.4,20.4,0] },
      y: 3.9,
      h: 0.2,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: '7a4a30',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    },
    {
      of: { rect: [-6.75,-10.399999999999999,7.5,2.4000000000000004,0] },
      y: 0.08,
      h: 3.5,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.6,
        w: 1.3,
        h: 0.55,
        sillAt: 0.3,
        lights: [3,2],
        surround: 'flat',
        frame: '7a4a30',
        trim: '8a5a38'
      },
      base: { h: 0.9, out: 0.06, color: 'e6e2d4' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [-13,0.8999999999999999,-9], size: [0.38,3,0.38], color: 'c9a866' },
    { t: 'box', at: [-13,0.8999999999999999,-5.9], size: [0.38,3,0.38], color: 'c9a866' },
    { t: 'box', at: [-13,0.8999999999999999,-1.8], size: [0.38,3,0.38], color: 'c9a866' },
    { t: 'box', at: [-13,0.8999999999999999,1.4], size: [0.38,3,0.38], color: 'c9a866' },
    { t: 'box', at: [-13,0.8999999999999999,4.9], size: [0.38,3,0.38], color: 'c9a866' },
    {
      t: 'rods',
      color: 'eeeae0',
      lines: [
        [[-13.1,1.8,-9],[-13.1,1.8,-5.9],0.06],
        [[-13.1,1.02,-9],[-13.1,1.02,-5.9],0.045],
        [[-13.1,0.9,-9],[-13.1,1.8,-9],0.035],
        [[-13.1,0.9,-8.557142857142857],[-13.1,1.8,-8.557142857142857],0.035],
        [[-13.1,0.9,-8.114285714285714],[-13.1,1.8,-8.114285714285714],0.035],
        [[-13.1,0.9,-7.671428571428572],[-13.1,1.8,-7.671428571428572],0.035],
        [[-13.1,0.9,-7.228571428571429],[-13.1,1.8,-7.228571428571429],0.035],
        [[-13.1,0.9,-6.7857142857142865],[-13.1,1.8,-6.7857142857142865],0.035],
        [[-13.1,0.9,-6.342857142857143],[-13.1,1.8,-6.342857142857143],0.035],
        [[-13.1,0.9,-5.9],[-13.1,1.8,-5.9],0.035]
      ],
      near: 1
    },
    {
      t: 'rods',
      color: 'eeeae0',
      lines: [
        [[-13.1,1.8,1.4],[-13.1,1.8,4.9],0.06],
        [[-13.1,1.02,1.4],[-13.1,1.02,4.9],0.045],
        [[-13.1,0.9,1.4],[-13.1,1.8,1.4],0.035],
        [[-13.1,0.9,1.8375],[-13.1,1.8,1.8375],0.035],
        [[-13.1,0.9,2.275],[-13.1,1.8,2.275],0.035],
        [[-13.1,0.9,2.7125000000000004],[-13.1,1.8,2.7125000000000004],0.035],
        [[-13.1,0.9,3.1500000000000004],[-13.1,1.8,3.1500000000000004],0.035],
        [[-13.1,0.9,3.5875000000000004],[-13.1,1.8,3.5875000000000004],0.035],
        [[-13.1,0.9,4.025],[-13.1,1.8,4.025],0.035],
        [[-13.1,0.9,4.4625],[-13.1,1.8,4.4625],0.035],
        [[-13.1,0.9,4.9],[-13.1,1.8,4.9],0.035]
      ],
      near: 1
    },
    { t: 'steps', mass: 3, edge: 3, x: 9.2, w: 6.6, n: 5, h: 0.9, out: 0.42 },
    { t: 'door', mass: 0, edge: 3, x: 7.2, y: 0.9, w: 1.5, h: 2.5, color: '6a3c28', lights: [2,2] },
    { t: 'box', at: [-10.9,5.0249999999999995,-1.5], size: [1.3,0.65,2], color: '6e655a' },
    { t: 'box', at: [-11.57,5.155,-1.5], size: [0.05,0.35,1.5], slot: 'glass' },
    { t: 'box', at: [-10.9,5.0249999999999995,5], size: [1.3,0.65,2], color: '6e655a' },
    { t: 'box', at: [-11.57,5.155,5], size: [0.05,0.35,1.5], slot: 'glass' },
    { t: 'chimneys', at: [[-7,2,8.6,1.4,1],[2,0,7.4,0.9,0.8]], color: '96604a' }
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
