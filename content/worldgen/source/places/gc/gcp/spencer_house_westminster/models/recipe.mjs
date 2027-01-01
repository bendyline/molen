// Spencer House, Westminster: Spencer House in St James’s, London: a Palladian town palace of stone, with a rusticated arched ground floor, a park front of engaged columns under a wide pediment with statues and urns, balustrades and a terrace on an arcaded wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'spencer_house_westminster',
  title: 'Spencer House, Westminster',
  anchor: [-0.14020286,51.50518852],
  heading: 57.995,
  description: 'Spencer House in St James’s, London: a Palladian town palace of stone, with a rusticated arched ground floor, a park front of engaged columns under a wide pediment with statues and urns, balustrades and a terrace on an arcaded wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.52,17.35],[-14.54,18.44],[14.02,18.32],[13.94,17.39],[24.72,17.34],[24.56,8.46],[17.55,8.47],[17.39,6.61],[15.71,4.03],[13.96,4.03],[12.46,-17.07],[5.55,-17.23],[5.37,-17.99],[-15.29,-17.54],[-14.68,3.23],[-24.63,3.37],[-24.73,17.55]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'c4b59a', trim: 'd8ccb2', roof: '5b6068', base: 'b0a28a', glass: '34424c', door: '5a3426' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 15,
      floors: [5.4,6,3.6],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.4,
        h: 0.62,
        lights: [3,4],
        surround: 'lintel',
        frame: 'eee9dc',
        rows: {
          "0": { style: 'arched', bay: 3.2, w: 1.7, h: 0.68, sillAt: 0.14, surround: 'arch', frame: 'eee9dc' },
          "1": { style: 'georgian', w: 1.4, h: 0.66, surround: 'pediment', frame: 'eee9dc' }
        }
      },
      faces: { "1": 'blank' },
      base: { h: 0.8, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-0.3,17.2,28,3,0] },
      y: 0.02,
      h: 15.05,
      floors: [5.4,9.6],
      face: 'blank',
      faces: {
        "0": {
          style: 'arched',
          n: 7,
          w: 1.7,
          h: 0.68,
          sillAt: 0.14,
          surround: 'arch',
          frame: 'eee9dc',
          edge: 1,
          rows: {
            "1": {
              style: 'georgian',
              n: 7,
              w: 1.5,
              h: 0.52,
              sillAt: 0.14,
              lights: [3,5],
              surround: 'pediment',
              frame: 'eee9dc',
              edge: 1
            }
          }
        }
      },
      base: { h: 0.8, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-4,-2,16,24,0] },
      y: 15,
      h: 1.2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 1,
      edge: 0,
      w: 27,
      depth: 0.7,
      h: 9.4,
      y: 5.4,
      n: 8,
      r: 0.42,
      order: 'doric',
      ped: 4.4,
      open: 0.3
    },
    { near: 1, t: 'rose', mass: 1, edge: 0, y: 16, r: 0.9, petals: 8 },
    {
      near: 1,
      t: 'statue',
      at: [-13.88,19],
      y: 14.9,
      h: 2,
      pedestal: [0.5,0.7],
      stone: 'd8ccb2',
      color: 'd2c8b0',
      wear: 'robe'
    },
    {
      near: 1,
      t: 'statue',
      at: [-7.09,19],
      y: 17.5,
      h: 1.5,
      pedestal: [0.5,0.7],
      stone: 'd8ccb2',
      color: 'd2c8b0',
      wear: 'robe'
    },
    {
      near: 1,
      t: 'statue',
      at: [-0.3,19],
      y: 19.5,
      h: 2,
      pedestal: [0.5,0.7],
      stone: 'd8ccb2',
      color: 'd2c8b0',
      wear: 'robe'
    },
    {
      near: 1,
      t: 'statue',
      at: [6.49,19],
      y: 17.5,
      h: 1.5,
      pedestal: [0.5,0.7],
      stone: 'd8ccb2',
      color: 'd2c8b0',
      wear: 'robe'
    },
    {
      near: 1,
      t: 'statue',
      at: [13.28,19],
      y: 14.9,
      h: 2,
      pedestal: [0.5,0.7],
      stone: 'd8ccb2',
      color: 'd2c8b0',
      wear: 'robe'
    },
    { t: 'box', at: [-0.3,1.7,21.6], size: [30,3.4,4.4], color: 'b8aa90' },
    { near: 1, t: 'box', at: [-12.3,1.25,23.82], size: [2,2.3,0.08], color: '3c362e' },
    { near: 1, t: 'box', at: [-8.3,1.25,23.82], size: [2,2.3,0.08], color: '3c362e' },
    { near: 1, t: 'box', at: [-4.300000000000001,1.25,23.82], size: [2,2.3,0.08], color: '3c362e' },
    { near: 1, t: 'box', at: [-0.3000000000000007,1.25,23.82], size: [2,2.3,0.08], color: '3c362e' },
    { near: 1, t: 'box', at: [3.6999999999999993,1.25,23.82], size: [2,2.3,0.08], color: '3c362e' },
    { near: 1, t: 'box', at: [7.699999999999999,1.25,23.82], size: [2,2.3,0.08], color: '3c362e' },
    { near: 1, t: 'box', at: [11.7,1.25,23.82], size: [2,2.3,0.08], color: '3c362e' },
    {
      near: 2,
      t: 'rods',
      color: 'd8ccb2',
      lines: [
        [[-15.2,4.4,23.6],[14.6,4.4,23.6],0.14],
        [[-15.2,3.4,23.6],[-15.2,4.4,23.6],0.1],
        [[-14.299999999999999,3.4,23.6],[-14.299999999999999,4.4,23.6],0.1],
        [[-13.399999999999999,3.4,23.6],[-13.399999999999999,4.4,23.6],0.1],
        [[-12.5,3.4,23.6],[-12.5,4.4,23.6],0.1],
        [[-11.6,3.4,23.6],[-11.6,4.4,23.6],0.1],
        [[-10.7,3.4,23.6],[-10.7,4.4,23.6],0.1],
        [[-9.799999999999999,3.4,23.6],[-9.799999999999999,4.4,23.6],0.1],
        [[-8.899999999999999,3.4,23.6],[-8.899999999999999,4.4,23.6],0.1],
        [[-7.999999999999999,3.4,23.6],[-7.999999999999999,4.4,23.6],0.1],
        [[-7.1,3.4,23.6],[-7.1,4.4,23.6],0.1],
        [[-6.199999999999999,3.4,23.6],[-6.199999999999999,4.4,23.6],0.1],
        [[-5.299999999999999,3.4,23.6],[-5.299999999999999,4.4,23.6],0.1],
        [[-4.399999999999999,3.4,23.6],[-4.399999999999999,4.4,23.6],0.1],
        [[-3.4999999999999982,3.4,23.6],[-3.4999999999999982,4.4,23.6],0.1],
        [[-2.5999999999999996,3.4,23.6],[-2.5999999999999996,4.4,23.6],0.1],
        [[-1.6999999999999993,3.4,23.6],[-1.6999999999999993,4.4,23.6],0.1],
        [[-0.7999999999999989,3.4,23.6],[-0.7999999999999989,4.4,23.6],0.1],
        [[0.10000000000000142,3.4,23.6],[0.10000000000000142,4.4,23.6],0.1],
        [[1,3.4,23.6],[1,4.4,23.6],0.1],
        [[1.9000000000000021,3.4,23.6],[1.9000000000000021,4.4,23.6],0.1],
        [[2.8000000000000007,3.4,23.6],[2.8000000000000007,4.4,23.6],0.1],
        [[3.700000000000003,3.4,23.6],[3.700000000000003,4.4,23.6],0.1],
        [[4.600000000000001,3.4,23.6],[4.600000000000001,4.4,23.6],0.1],
        [[5.5,3.4,23.6],[5.5,4.4,23.6],0.1],
        [[6.400000000000002,3.4,23.6],[6.400000000000002,4.4,23.6],0.1],
        [[7.300000000000001,3.4,23.6],[7.300000000000001,4.4,23.6],0.1],
        [[8.200000000000003,3.4,23.6],[8.200000000000003,4.4,23.6],0.1],
        [[9.100000000000001,3.4,23.6],[9.100000000000001,4.4,23.6],0.1],
        [[10,3.4,23.6],[10,4.4,23.6],0.1],
        [[10.900000000000002,3.4,23.6],[10.900000000000002,4.4,23.6],0.1],
        [[11.8,3.4,23.6],[11.8,4.4,23.6],0.1],
        [[12.700000000000003,3.4,23.6],[12.700000000000003,4.4,23.6],0.1],
        [[13.600000000000001,3.4,23.6],[13.600000000000001,4.4,23.6],0.1],
        [[14.5,3.4,23.6],[14.5,4.4,23.6],0.1]
      ]
    },
    { near: 1, t: 'balustrade', mass: 0, edges: [13], kind: 'stone', y: 15.5, d: -0.2 },
    { near: 1, t: 'portal', mass: 0, edge: 13, w: 3.6, h: 4.8, d: 0.6, doorW: 1.6, doorH: 3.2, rise: 1.1 },
    { near: 1, t: 'window', mass: 0, edge: 13, y: 6.2, w: 2.2, h: 4.2, head: 'round', lights: [4,5], color: 'eee9dc' },
    {
      near: 1,
      t: 'chimneys',
      at: [[-11,-14,19,2.2,1],[-11,-4,19,2.2,1],[8,-14,19,2.2,1],[8,4,19,2.2,1]],
      pots: true,
      color: '8a7264'
    },
    { t: 'flag', at: [-10,-6], y: 15, h: 8 }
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
