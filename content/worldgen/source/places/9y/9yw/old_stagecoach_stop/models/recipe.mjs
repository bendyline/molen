// Old Stagecoach Stop: A long white clapboard house with a two-storey gallery across its front, an open stair up to the upper walk and a low grey shingle roof; the old stagecoach stop on the courthouse square.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_stagecoach_stop',
  title: 'Old Stagecoach Stop',
  anchor: [-92.2004105,37.8291922],
  heading: 0.005622,
  description: 'A long white clapboard house with a two-storey gallery across its front, an open stair up to the upper walk and a low grey shingle roof; the old stagecoach stop on the courthouse square.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'e6e4dc', trim: 'f2f0ea', roof: '77736b', base: '8a8076', glass: '2c3238', door: '3a3430' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [1.2,0,9.6,18.4,0] },
      h: 5.7,
      floors: 2,
      face: { style: 'georgian', bay: 2.5, w: 0.9, h: 0.62, trim: 'ecebe4', frame: 'ecebe4' },
      cornice: 'eaves',
      corniceColor: 'ecebe4',
      base: { h: 0.35, out: 0.05 },
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.35 }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'f0eee6',
      at: [[-5.75,0,-8.967,0.22,2.63,0.22,90],[-5.75,0,-6.72525,0.22,2.63,0.22,90],[-5.75,0,-4.4835,0.22,2.63,0.22,90],[-5.75,0,-2.2417499999999997,0.22,2.63,0.22,90],[-5.75,0,0,0.22,2.63,0.22,90],[-5.75,0,2.2417500000000015,0.22,2.63,0.22,90],[-5.75,0,4.483499999999999,0.22,2.63,0.22,90],[-5.75,0,6.725249999999999,0.22,2.63,0.22,90],[-5.75,0,8.967,0.22,2.63,0.22,90],[-4.75,2.6100000000000003,0,18.3,0.24,2.3,90],[-5.75,2.85,-8.967,0.22,2.63,0.22,90],[-5.75,2.85,-6.72525,0.22,2.63,0.22,90],[-5.75,2.85,-4.4835,0.22,2.63,0.22,90],[-5.75,2.85,-2.2417499999999997,0.22,2.63,0.22,90],[-5.75,2.85,0,0.22,2.63,0.22,90],[-5.75,2.85,2.2417500000000015,0.22,2.63,0.22,90],[-5.75,2.85,4.483499999999999,0.22,2.63,0.22,90],[-5.75,2.85,6.725249999999999,0.22,2.63,0.22,90],[-5.75,2.85,8.967,0.22,2.63,0.22,90],[-4.75,5.46,0,18.3,0.24,2.3,90]]
    },
    {
      near: 1,
      t: 'rods',
      color: 'f0eee6',
      lines: [
        [[-5.779999999999999,3.4000000000000004,-8.967],[-5.779999999999999,3.4000000000000004,8.967],0.06],
        [[-5.779999999999999,3.85,-8.967],[-5.779999999999999,3.85,8.967],0.06]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: '77736b',
      faces: [[[-3.6,6,-9.15],[-6.25,5.7,-9.15],[-6.25,5.7,9.15],[-3.6,6,9.15]]]
    },
    { t: 'door', edge: 3, x: 2.799999999999999, w: 1.05, h: 2.2, y: 2.85, steps: 0, color: '302c2a' },
    { t: 'door', edge: 3, x: 7.1, w: 1.05, h: 2.2, y: 2.85, steps: 0, color: '302c2a' },
    { t: 'door', edge: 3, x: 11.299999999999999, w: 1.05, h: 2.2, y: 2.85, steps: 0, color: '302c2a' },
    { t: 'door', edge: 3, x: 15.6, w: 1.05, h: 2.2, y: 2.85, steps: 0, color: '302c2a' },
    { t: 'door', edge: 3, x: 6.2, w: 1.05, h: 2.3, steps: 0, color: '302c2a' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8d4c8',
      at: [[-6.55,0,3.6,0.95,0.285,0.44],[-6.55,0.285,3.18,0.95,0.285,0.44],[-6.55,0.57,2.7600000000000002,0.95,0.285,0.44],[-6.55,0.855,2.34,0.95,0.285,0.44],[-6.55,1.14,1.9200000000000002,0.95,0.285,0.44],[-6.55,1.4249999999999998,1.5,0.95,0.285,0.44],[-6.55,1.71,1.08,0.95,0.285,0.44],[-6.55,1.9949999999999999,0.6600000000000001,0.95,0.285,0.44],[-6.55,2.28,0.2400000000000002,0.95,0.285,0.44],[-6.55,2.565,-0.17999999999999972,0.95,0.285,0.44]]
    },
    {
      t: 'rods',
      color: 'ecebe4',
      lines: [
        [[-7.02,0.95,3.8],[-7.02,3.8,-0.4],0.07],
        [[-7.02,0,3.6],[-7.02,0.98,3.6],0.05],
        [[-7.02,0.57,2.7600000000000002],[-7.02,1.5499999999999998,2.7600000000000002],0.05],
        [[-7.02,1.14,1.9200000000000002],[-7.02,2.12,1.9200000000000002],0.05],
        [[-7.02,1.71,1.08],[-7.02,2.69,1.08],0.05],
        [[-7.02,2.28,0.2400000000000002],[-7.02,3.26,0.2400000000000002],0.05]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'e9e6da', at: [[-6.1,3.55,0.4,0.1,0.75,2.4]] },
    { t: 'chimneys', at: [[1.2,8.4,9.4,1.1,0.7]] },
    { t: 'flag', at: [-6,0.4], h: 4.6 }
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
