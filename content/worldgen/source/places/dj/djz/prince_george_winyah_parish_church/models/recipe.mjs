// Prince George Winyah Parish Church: Prince George Winyah church in Georgetown: a red brick church with tall white round-headed sash windows, a curved front gable and a square west tower that turns eight-sided, with a clock, an arched belfry and a small dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'prince_george_winyah_parish_church',
  title: 'Prince George Winyah Parish Church',
  anchor: [-79.2809022,33.3687578],
  heading: -2.261947,
  description: 'Prince George Winyah church in Georgetown: a red brick church with tall white round-headed sash windows, a curved front gable and a square west tower that turns eight-sided, with a clock, an arched belfry and a small dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9b5646', trim: 'e8e4da', roof: '55545a', roof2: 'c9c7c0', base: '7c4a3e', glass: '2c3540', door: 'e2ddd2' },
  mat: { wall: 'brick', trim: 'plaster_lime', roof: 'slate', roof2: 'metal_painted' },
  masses: [
    {
      of: { rect: [0,-3.6,13.6,24,0] },
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.45,
        h: 0.66,
        sillAt: 0.18,
        surround: 'arch',
        trim: 'e8e4da',
        frame: 'e8e4da',
        lights: [3,6]
      },
      base: { h: 0.8, out: 0.12 },
      cornice: 'simple',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 34, over: 0.4, dir: 90, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, shape: 'baroque', h: 5.4, thick: 0.5, w: 13.4, urns: false },
    {
      t: 'tower',
      at: [0,11.6],
      w: 6.2,
      d: 6,
      h: 14,
      stages: [7.6,6.4],
      shrink: 0.99,
      belfry: { n: 1, w: 1.2, h: 0.5, head: 'round' },
      faces: { "0": null },
      top: 'flat',
      y: 0.02
    },
    { t: 'box', at: [0,14,11.6], size: [6.7,0.4,6.5], color: 'e8e4da', deg: 0 },
    {
      t: 'cupola',
      at: [0,11.6],
      y: 14.4,
      r: 2.75,
      n: 8,
      drum: 4.2,
      wins: 0,
      color: 'b2685a',
      slot: 'trim',
      rise: 0.2,
      shape: 'saucer',
      finial: false
    },
    {
      t: 'sheet',
      color: '4a4640',
      faces: [
        [[0.9774999999999999,16.5,14.28],[0.8465398321992887,16.98875,14.28],[0.4887500000000001,17.346539832199287,14.28],[5.985461230832689e-17,17.4775,14.28],[-0.48874999999999974,17.346539832199287,14.28],[-0.8465398321992887,16.98875,14.28],[-0.9774999999999999,16.5,14.28],[-0.8465398321992886,16.01125,14.28],[-0.4887500000000004,15.653460167800711,14.28],[-1.7956383692498063e-16,15.5225,14.28],[0.4887500000000001,15.653460167800711,14.28],[0.8465398321992884,16.01125,14.28]]
      ],
      slot: 'trim'
    },
    {
      t: 'sheet',
      color: 'ecebe4',
      faces: [
        [[0.85,16.5,14.36],[0.7361215932167728,16.925,14.36],[0.4250000000000001,17.236121593216772,14.36],[5.204748896376251e-17,17.35,14.36],[-0.4249999999999998,17.236121593216772,14.36],[-0.7361215932167728,16.925,14.36],[-0.85,16.5,14.36],[-0.7361215932167728,16.075,14.36],[-0.4250000000000004,15.763878406783228,14.36],[-1.5614246689128752e-16,15.65,14.36],[0.4250000000000001,15.763878406783228,14.36],[0.7361215932167726,16.075,14.36]]
      ],
      slot: 'trim'
    },
    {
      t: 'rods',
      color: '26221e',
      lines: [[[0,16.5,14.42],[0,17.1375,14.42],0.07],[[0,16.5,14.42],[0.425,16.5,14.42],0.07]]
    },
    {
      t: 'sheet',
      color: '4a4640',
      faces: [
        [[2.68,16.5,10.6225],[2.68,16.98875,10.75346016780071],[2.68,17.346539832199287,11.11125],[2.68,17.4775,11.6],[2.68,17.346539832199287,12.08875],[2.68,16.98875,12.446539832199289],[2.68,16.5,12.577499999999999],[2.68,16.01125,12.446539832199289],[2.68,15.653460167800711,12.08875],[2.68,15.5225,11.6],[2.68,15.653460167800711,11.11125],[2.68,16.01125,10.75346016780071]]
      ],
      slot: 'trim'
    },
    {
      t: 'sheet',
      color: 'ecebe4',
      faces: [
        [[2.7600000000000002,16.5,10.75],[2.7600000000000002,16.925,10.863878406783227],[2.7600000000000002,17.236121593216772,11.174999999999999],[2.7600000000000002,17.35,11.6],[2.7600000000000002,17.236121593216772,12.024999999999999],[2.7600000000000002,16.925,12.336121593216772],[2.7600000000000002,16.5,12.45],[2.7600000000000002,16.075,12.336121593216772],[2.7600000000000002,15.763878406783228,12.025],[2.7600000000000002,15.65,11.6],[2.7600000000000002,15.763878406783228,11.174999999999999],[2.7600000000000002,16.075,10.863878406783227]]
      ],
      slot: 'trim'
    },
    {
      t: 'rods',
      color: '26221e',
      lines: [
        [[2.8200000000000003,16.5,11.6],[2.8200000000000003,17.1375,11.6],0.07],
        [[2.8200000000000003,16.5,11.6],[2.8200000000000003,16.5,11.174999999999999],0.07]
      ]
    },
    {
      t: 'sheet',
      color: '4a4640',
      faces: [
        [[-2.68,16.5,12.577499999999999],[-2.68,16.98875,12.446539832199289],[-2.68,17.346539832199287,12.08875],[-2.68,17.4775,11.6],[-2.68,17.346539832199287,11.11125],[-2.68,16.98875,10.75346016780071],[-2.68,16.5,10.6225],[-2.68,16.01125,10.75346016780071],[-2.68,15.653460167800711,11.11125],[-2.68,15.5225,11.6],[-2.68,15.653460167800711,12.08875],[-2.68,16.01125,12.446539832199289]]
      ],
      slot: 'trim'
    },
    {
      t: 'sheet',
      color: 'ecebe4',
      faces: [
        [[-2.7600000000000002,16.5,12.45],[-2.7600000000000002,16.925,12.336121593216772],[-2.7600000000000002,17.236121593216772,12.025],[-2.7600000000000002,17.35,11.6],[-2.7600000000000002,17.236121593216772,11.175],[-2.7600000000000002,16.925,10.863878406783227],[-2.7600000000000002,16.5,10.75],[-2.7600000000000002,16.075,10.863878406783227],[-2.7600000000000002,15.763878406783228,11.174999999999999],[-2.7600000000000002,15.65,11.6],[-2.7600000000000002,15.763878406783228,12.025],[-2.7600000000000002,16.075,12.336121593216772]]
      ],
      slot: 'trim'
    },
    {
      t: 'rods',
      color: '26221e',
      lines: [
        [[-2.8200000000000003,16.5,11.6],[-2.8200000000000003,17.1375,11.6],0.07],
        [[-2.8200000000000003,16.5,11.6],[-2.8200000000000003,16.5,12.025],0.07]
      ]
    },
    { t: 'turned', color: 'e8e4da', at: [0,11.6], layers: [[18.8,2.95],[19.15,2.9]] },
    {
      t: 'cupola',
      at: [0,11.6],
      y: 19.15,
      r: 2.25,
      n: 8,
      drum: 3.8,
      wins: 8,
      head: 'round',
      color: 'b2685a',
      slot: 'trim',
      rise: 2.3,
      shape: 'dome',
      dome: 'c4c2ba',
      finial: 'cross',
      finialH: 1.8
    },
    { t: 'door', at: [0,14.6], w: 0.1, h: 0.1, near: 3 },
    {
      t: 'sheet',
      color: 'e2ddd2',
      faces: [
        [[-1.1,0.2,14.649999999999999],[1.1,0.2,14.649999999999999],[1.1,3.2,14.649999999999999],[0.7,3.85,14.649999999999999],[0,4.1,14.649999999999999],[-0.7,3.85,14.649999999999999],[-1.1,3.2,14.649999999999999]]
      ],
      slot: 'door'
    },
    {
      t: 'sheet',
      color: '2c3540',
      faces: [[[-0.7,8.6,14.68],[0.7,8.6,14.68],[0.7,10.6,14.68],[0,11.3,14.68],[-0.7,10.6,14.68]]],
      slot: 'glass'
    },
    { t: 'door', mass: 0, edge: 0, x: 1.8999999999999995, w: 1.4, h: 3, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 0, x: 11.7, w: 1.4, h: 3, head: 'round', surround: 'arch' },
    { t: 'wall', path: [[-10,3],[-10,17],[-3.4,17]], h: 1.6, thick: 0.45, color: '8a5848' },
    { t: 'wall', path: [[3.4,17],[10,17],[10,3]], h: 1.6, thick: 0.45, color: '8a5848' }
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
