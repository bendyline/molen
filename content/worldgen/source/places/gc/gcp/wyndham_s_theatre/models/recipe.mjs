// Wyndham's Theatre: Wyndham’s Theatre on Charing Cross Road: a pale stone front in the French classical manner, end pavilions with great round-headed windows, a carved pediment over the middle, balconies, a balustrade with urns and a dark canopy over the doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wyndham_s_theatre',
  title: 'Wyndham\'s Theatre',
  anchor: [-0.128056,51.511109],
  heading: 90,
  description: 'Wyndham’s Theatre on Charing Cross Road: a pale stone front in the French classical manner, end pavilions with great round-headed windows, a carved pediment over the middle, balconies, a balustrade with urns and a dark canopy over the doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[12.38,13.43],[12.57,-13.89],[-12.89,-13.7],[-12.89,13.8]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'c6c0b0', trim: 'd6d1c4', base: '8a8274', roof: '6a6a68', glass: '28303a', door: '3c2418' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 14.6,
      floors: [4.6,5.6,4.4],
      face: 'blank',
      faces: {
        "2": {
          style: 'palazzo',
          bay: 3.6,
          w: 1.2,
          h: 0.62,
          surround: 'flat',
          trim: 'd6d1c4',
          frame: 'e6e2d8',
          rows: { "0": 'blank' }
        },
        "3": {
          style: 'palazzo',
          bay: 2.6,
          w: 1.2,
          h: 0.62,
          surround: 'pediment',
          trim: 'd6d1c4',
          frame: 'e6e2d8',
          n: 9,
          edge: 0.6,
          rows: {
            "0": 'blank',
            "1": { style: 'arched', bay: 2.6, w: 1.2, h: 0.66, surround: 'arch', trim: 'd6d1c4', frame: 'e6e2d8' }
          }
        }
      },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: true,
      base: false,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-9.325,10.525,7.450000000000001,7.050000000000001,0] },
      y: 0.03,
      h: 17.4,
      floors: [4.6,7,2.8,3],
      face: 'blank',
      faces: {
        "0": {
          style: 'palazzo',
          bay: 2.6,
          w: 1,
          h: 0.6,
          surround: 'flat',
          trim: 'd6d1c4',
          frame: 'e6e2d8',
          n: 3,
          edge: 0.4,
          rows: { "0": 'blank', "1": 'blank', "2": 'blank' }
        },
        "3": {
          style: 'palazzo',
          bay: 3,
          w: 1.2,
          h: 0.62,
          surround: 'pediment',
          trim: 'd6d1c4',
          frame: 'e6e2d8',
          rows: { "0": 'blank' }
        }
      },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [9.575,10.525,5.950000000000001,7.050000000000001,0] },
      y: 0.05,
      h: 14.9,
      floors: [4.6,7,3.3],
      face: 'blank',
      faces: {
        "0": {
          style: 'palazzo',
          bay: 2.6,
          w: 1,
          h: 0.62,
          surround: 'flat',
          trim: 'd6d1c4',
          frame: 'e6e2d8',
          n: 2,
          rows: { "0": 'blank', "1": 'blank' }
        }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [0,-7.5,18,9,0] },
      y: 14.6,
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a8a294',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'window', at: [-9.3,14.11], y: 5.3, w: 4, h: 5.6, head: 'round', lights: [3,3], frame: '3a342c' },
    {
      t: 'rods',
      color: 'd6d1c4',
      lines: [
        [[-11.6,8.9,14.23],[-11.49,9.61,14.23],0.22],
        [[-11.49,9.61,14.23],[-11.16,10.25,14.23],0.22],
        [[-11.16,10.25,14.23],[-10.65,10.76,14.23],0.22],
        [[-10.65,10.76,14.23],[-10.01,11.09,14.23],0.22],
        [[-10.01,11.09,14.23],[-9.3,11.2,14.23],0.22],
        [[-9.3,11.2,14.23],[-8.59,11.09,14.23],0.22],
        [[-8.59,11.09,14.23],[-7.95,10.76,14.23],0.22],
        [[-7.95,10.76,14.23],[-7.44,10.25,14.23],0.22],
        [[-7.44,10.25,14.23],[-7.11,9.61,14.23],0.22],
        [[-7.11,9.61,14.23],[-7,8.9,14.23],0.22]
      ]
    },
    { t: 'window', at: [9.6,14.11], y: 5.3, w: 3.4, h: 5.2, head: 'round', lights: [3,3], frame: '3a342c' },
    {
      t: 'rods',
      color: 'd6d1c4',
      lines: [
        [[7.6,8.8,14.23],[7.7,9.42,14.23],0.22],
        [[7.7,9.42,14.23],[7.98,9.98,14.23],0.22],
        [[7.98,9.98,14.23],[8.42,10.42,14.23],0.22],
        [[8.42,10.42,14.23],[8.98,10.7,14.23],0.22],
        [[8.98,10.7,14.23],[9.6,10.8,14.23],0.22],
        [[9.6,10.8,14.23],[10.22,10.7,14.23],0.22],
        [[10.22,10.7,14.23],[10.78,10.42,14.23],0.22],
        [[10.78,10.42,14.23],[11.22,9.98,14.23],0.22],
        [[11.22,9.98,14.23],[11.5,9.42,14.23],0.22],
        [[11.5,9.42,14.23],[11.6,8.8,14.23],0.22]
      ]
    },
    { t: 'sheet', slot: 'trim', color: 'd6d1c4', faces: [[[-5.4,15.2,13.9],[6.4,15.2,13.9],[0.5,18,13.9]]] },
    {
      t: 'rods',
      color: 'd6d1c4',
      lines: [
        [[-5.7,15.2,14.05],[0.5,18.2,14.05],0.26],
        [[0.5,18.2,14.05],[6.7,15.2,14.05],0.26],
        [[-5.7,15.2,14.05],[6.7,15.2,14.05],0.22]
      ]
    },
    { t: 'turned', at: [0.5,13.97], color: 'b4ac9a', layers: [[15.5,0.25],[16.2,0.55],[16.9,0.3],[17.2,0.08]] },
    { t: 'box', at: [-1.4,15.45,13.97], size: [2.2,0.7,0.16], color: 'b4ac9a' },
    { t: 'box', at: [2.4,15.45,13.97], size: [2.2,0.7,0.16], color: 'b4ac9a' },
    { t: 'box', at: [-5.3,4.7,13.85], size: [0.55,9.6,0.35], color: 'd6d1c4' },
    { t: 'box', at: [-1.4,4.7,13.85], size: [0.55,9.6,0.35], color: 'd6d1c4' },
    { t: 'box', at: [2.4,4.7,13.85], size: [0.55,9.6,0.35], color: 'd6d1c4' },
    { t: 'box', at: [6.3,4.7,13.85], size: [0.55,9.6,0.35], color: 'd6d1c4' },
    { t: 'turned', at: [-3.4,13.55], color: 'd6d1c4', layers: [[5.2,0.5],[5.5,1.35],[5.7,1.35]] },
    {
      t: 'rods',
      color: '3a3a38',
      lines: [
        [[-4.55,6.6,14.7],[-2.25,6.6,14.7],0.06],
        [[-4.45,5.7,14.7],[-4.45,6.6,14.7],0.04],
        [[-4.1000000000000005,5.7,14.7],[-4.1000000000000005,6.6,14.7],0.04],
        [[-3.75,5.7,14.7],[-3.75,6.6,14.7],0.04],
        [[-3.4000000000000004,5.7,14.7],[-3.4000000000000004,6.6,14.7],0.04],
        [[-3.0500000000000003,5.7,14.7],[-3.0500000000000003,6.6,14.7],0.04],
        [[-2.7,5.7,14.7],[-2.7,6.6,14.7],0.04],
        [[-2.3500000000000005,5.7,14.7],[-2.3500000000000005,6.6,14.7],0.04]
      ],
      near: 2
    },
    { t: 'turned', at: [0.5,13.55], color: 'd6d1c4', layers: [[5.2,0.5],[5.5,1.35],[5.7,1.35]] },
    {
      t: 'rods',
      color: '3a3a38',
      lines: [
        [[-0.6499999999999999,6.6,14.7],[1.65,6.6,14.7],0.06],
        [[-0.55,5.7,14.7],[-0.55,6.6,14.7],0.04],
        [[-0.20000000000000007,5.7,14.7],[-0.20000000000000007,6.6,14.7],0.04],
        [[0.1499999999999999,5.7,14.7],[0.1499999999999999,6.6,14.7],0.04],
        [[0.4999999999999998,5.7,14.7],[0.4999999999999998,6.6,14.7],0.04],
        [[0.8499999999999999,5.7,14.7],[0.8499999999999999,6.6,14.7],0.04],
        [[1.2,5.7,14.7],[1.2,6.6,14.7],0.04],
        [[1.5499999999999996,5.7,14.7],[1.5499999999999996,6.6,14.7],0.04]
      ],
      near: 2
    },
    { t: 'turned', at: [4.4,13.55], color: 'd6d1c4', layers: [[5.2,0.5],[5.5,1.35],[5.7,1.35]] },
    {
      t: 'rods',
      color: '3a3a38',
      lines: [
        [[3.2500000000000004,6.6,14.7],[5.550000000000001,6.6,14.7],0.06],
        [[3.3500000000000005,5.7,14.7],[3.3500000000000005,6.6,14.7],0.04],
        [[3.7000000000000006,5.7,14.7],[3.7000000000000006,6.6,14.7],0.04],
        [[4.050000000000001,5.7,14.7],[4.050000000000001,6.6,14.7],0.04],
        [[4.4,5.7,14.7],[4.4,6.6,14.7],0.04],
        [[4.75,5.7,14.7],[4.75,6.6,14.7],0.04],
        [[5.1000000000000005,5.7,14.7],[5.1000000000000005,6.6,14.7],0.04],
        [[5.45,5.7,14.7],[5.45,6.6,14.7],0.04]
      ],
      near: 2
    },
    { t: 'balustrade', mass: 0, edges: [3,2], kind: 'stone', y: 15, d: -0.2 },
    { t: 'balustrade', mass: 1, edges: [0,3], kind: 'stone', y: 17.8, d: -0.2 },
    {
      t: 'turned',
      near: 1,
      at: [-12.7,13.85],
      color: 'd6d1c4',
      layers: [[19,0.34],[19.45,0.16],[19.85,0.42],[20.2,0.22],[20.5,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-10.4,13.85],
      color: 'd6d1c4',
      layers: [[19,0.34],[19.45,0.16],[19.85,0.42],[20.2,0.22],[20.5,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-8.2,13.85],
      color: 'd6d1c4',
      layers: [[19,0.34],[19.45,0.16],[19.85,0.42],[20.2,0.22],[20.5,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6,13.85],
      color: 'd6d1c4',
      layers: [[19,0.34],[19.45,0.16],[19.85,0.42],[20.2,0.22],[20.5,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.6,13.65],
      color: 'd6d1c4',
      layers: [[16.2,0.34],[16.65,0.16],[17.05,0.42],[17.4,0.22],[17.7,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.6,13.65],
      color: 'd6d1c4',
      layers: [[16.2,0.34],[16.65,0.16],[17.05,0.42],[17.4,0.22],[17.7,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [8,13.65],
      color: 'd6d1c4',
      layers: [[16.2,0.34],[16.65,0.16],[17.05,0.42],[17.4,0.22],[17.7,0.04]]
    },
    {
      t: 'turned',
      near: 1,
      at: [12.2,13.65],
      color: 'd6d1c4',
      layers: [[16.2,0.34],[16.65,0.16],[17.05,0.42],[17.4,0.22],[17.7,0.04]]
    },
    { t: 'door', at: [-10,14.11], w: 2.2, h: 3.1, lights: [2,2], color: '3c2418' },
    { t: 'door', at: [-5,13.81], w: 2.2, h: 3.1, lights: [2,2], color: '3c2418' },
    { t: 'door', at: [0,13.81], w: 2.2, h: 3.1, lights: [2,2], color: '3c2418' },
    { t: 'door', at: [5,13.81], w: 2.2, h: 3.1, lights: [2,2], color: '3c2418' },
    { t: 'door', at: [9.8,14.11], w: 2.2, h: 3.1, lights: [2,2], color: '3c2418' },
    { t: 'box', at: [-0.4,3.75,15.05], size: [23.6,0.9,2.2], color: '1e1e20' },
    { t: 'box', at: [-0.4,3.65,15.05], size: [23.8,0.14,2.4], color: 'd9c27a' },
    { t: 'sign', at: [-0.4,16.21], y: 3.95, h: 0.55, w: 15, text: 'WYNDHAM\'S THEATRE', color: 'f2e8c8' }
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
