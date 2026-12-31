// Duke of York's Theatre: The Duke of York's Theatre in St Martin's Lane, London: a pale stuccoed front of five bays with a first floor loggia of columns over a balustrade, the theatre name in raised letters, and a red canopy above dark green doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'duke_of_york_s_theatre',
  title: 'Duke of York\'s Theatre',
  anchor: [-0.1273629,51.5102021],
  heading: 88.727,
  description: 'The Duke of York\'s Theatre in St Martin\'s Lane, London: a pale stuccoed front of five bays with a first floor loggia of columns over a balustrade, the theatre name in raised letters, and a red canopy above dark green doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[9.43,22.26],[8.93,-22.54],[-9.28,-22.39],[-9.22,16.46],[-1.22,16.09],[-1.16,22.03]]}],
  parts: []
};

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'cfcab8', trim: 'dedaca', base: '3a423c', roof: '6a6660', glass: '2c343a', door: '26332e' },
  mat: { wall: 'plaster_lime', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 17.4,
      floors: [4.6,5.8,3.8,3.2],
      face: {
        style: 'georgian',
        bay: 4.5,
        w: 1.6,
        h: 0.6,
        frame: 'eae6da',
        trim: 'dedaca',
        surround: 'flat',
        lights: [3,3],
        rows: { "0": 'blank' }
      },
      faces: {
        "0": 'blank',
        "1": {
          style: 'georgian',
          bay: 3.6,
          w: 1.6,
          h: 0.6,
          frame: 'eae6da',
          trim: 'dedaca',
          surround: 'flat',
          lights: [3,3],
          n: 5,
          rows: { "0": 'blank', "1": { h: 0.55, surround: 'pediment' }, "2": { head: 'round', h: 0.66 }, "3": { h: 0.55 } }
        },
        "2": 'blank'
      },
      courses: [2,3],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'box', at: [-0.2,0,-22.529999999999998], size: [18,4.5,0.16], color: '26332e' },
    { t: 'door', at: [-6.9,-22.65], deg: 180, w: 1.9, h: 3.2, lights: [2,3], color: '2f4038' },
    { t: 'door', at: [-3.5,-22.65], deg: 180, w: 1.9, h: 3.2, lights: [2,3], color: '2f4038' },
    { t: 'door', at: [-0.2,-22.65], deg: 180, w: 1.9, h: 3.2, lights: [2,3], color: '2f4038' },
    { t: 'door', at: [3.1,-22.65], deg: 180, w: 1.9, h: 3.2, lights: [2,3], color: '2f4038' },
    { t: 'door', at: [6.5,-22.65], deg: 180, w: 1.9, h: 3.2, lights: [2,3], color: '2f4038' },
    { t: 'box', at: [-5.2,1.1,-22.669999999999998], size: [1,1.6,0.06], color: '8a1f26', near: 1 },
    { t: 'box', at: [-1.85,1.1,-22.669999999999998], size: [1,1.6,0.06], color: '8a1f26', near: 1 },
    { t: 'box', at: [1.45,1.1,-22.669999999999998], size: [1,1.6,0.06], color: '8a1f26', near: 1 },
    { t: 'box', at: [4.8,1.1,-22.669999999999998], size: [1,1.6,0.06], color: '8a1f26', near: 1 },
    { t: 'box', at: [-0.2,3.4,-23.2], size: [18.4,1.2,1.5], color: '8a1f26' },
    { t: 'box', at: [-0.2,3.3,-23.23], size: [18.6,0.12,1.6], color: 'd8b45a' },
    {
      t: 'sign',
      at: [-0.2,-23.99],
      deg: 180,
      y: 3.72,
      h: 0.6,
      text: 'KEEP TELLING YOURSELF IT\'S ONLY A SHOW',
      color: 'f4efe4',
      w: 17
    },
    { t: 'box', at: [-0.2,4.6,-23.05], size: [18.2,0.3,1.2], color: 'dedaca' },
    { t: 'box', at: [-5.3,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-4.9479999999999995,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-4.596,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-4.244,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-3.892,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-3.54,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-3.1879999999999997,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-2.836,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-2.484,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-2.132,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-1.7800000000000002,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-1.428,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-1.0759999999999996,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-0.7240000000000002,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-0.3719999999999999,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-0.020000000000000462,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [0.33199999999999985,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [0.6840000000000002,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [1.0359999999999996,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [1.388,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [1.7399999999999993,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [2.0919999999999996,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [2.444,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [2.7960000000000003,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [3.1480000000000006,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [3.499999999999999,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [3.8519999999999994,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [4.204,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [4.556,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [4.908,4.9,-23.5], size: [0.14,0.75,0.14], color: 'dedaca', near: 2 },
    { t: 'box', at: [-0.2,5.65,-23.5], size: [10.8,0.18,0.3], color: 'dedaca' },
    { t: 'box', at: [-0.2,4.9,-23.5], size: [10.8,0.7,0.05], color: 'c4c0b0' },
    {
      t: 'turned',
      near: 1,
      at: [-5.2,-23.15],
      color: 'dedaca',
      layers: [[4.9,0.3],[5.1160000000000005,0.264],[5.140000000000001,0.24],[9.32,0.204]]
    },
    { t: 'turned', near: 1, at: [-5.2,-23.15], color: 'dedaca', layers: [[9.32,0.204],[9.656,0.324],[9.8,0.348]] },
    {
      t: 'turned',
      near: 1,
      at: [-1.9,-23.15],
      color: 'dedaca',
      layers: [[4.9,0.3],[5.1160000000000005,0.264],[5.140000000000001,0.24],[9.32,0.204]]
    },
    { t: 'turned', near: 1, at: [-1.9,-23.15], color: 'dedaca', layers: [[9.32,0.204],[9.656,0.324],[9.8,0.348]] },
    {
      t: 'turned',
      near: 1,
      at: [1.5,-23.15],
      color: 'dedaca',
      layers: [[4.9,0.3],[5.1160000000000005,0.264],[5.140000000000001,0.24],[9.32,0.204]]
    },
    { t: 'turned', near: 1, at: [1.5,-23.15], color: 'dedaca', layers: [[9.32,0.204],[9.656,0.324],[9.8,0.348]] },
    {
      t: 'turned',
      near: 1,
      at: [4.8,-23.15],
      color: 'dedaca',
      layers: [[4.9,0.3],[5.1160000000000005,0.264],[5.140000000000001,0.24],[9.32,0.204]]
    },
    { t: 'turned', near: 1, at: [4.8,-23.15], color: 'dedaca', layers: [[9.32,0.204],[9.656,0.324],[9.8,0.348]] },
    {
      t: 'turned',
      near: 1,
      at: [-8.9,-22.8],
      color: 'dedaca',
      layers: [[4.9,0.25],[5.08,0.22000000000000003],[5.1000000000000005,0.2],[9.4,0.17]]
    },
    { t: 'turned', near: 1, at: [-8.9,-22.8], color: 'dedaca', layers: [[9.4,0.17],[9.680000000000001,0.27],[9.8,0.29]] },
    {
      t: 'turned',
      near: 1,
      at: [-7.9,-22.8],
      color: 'dedaca',
      layers: [[4.9,0.25],[5.08,0.22000000000000003],[5.1000000000000005,0.2],[9.4,0.17]]
    },
    { t: 'turned', near: 1, at: [-7.9,-22.8], color: 'dedaca', layers: [[9.4,0.17],[9.680000000000001,0.27],[9.8,0.29]] },
    {
      t: 'turned',
      near: 1,
      at: [7.5,-22.8],
      color: 'dedaca',
      layers: [[4.9,0.25],[5.08,0.22000000000000003],[5.1000000000000005,0.2],[9.4,0.17]]
    },
    { t: 'turned', near: 1, at: [7.5,-22.8], color: 'dedaca', layers: [[9.4,0.17],[9.680000000000001,0.27],[9.8,0.29]] },
    {
      t: 'turned',
      near: 1,
      at: [8.5,-22.8],
      color: 'dedaca',
      layers: [[4.9,0.25],[5.08,0.22000000000000003],[5.1000000000000005,0.2],[9.4,0.17]]
    },
    { t: 'turned', near: 1, at: [8.5,-22.8], color: 'dedaca', layers: [[9.4,0.17],[9.680000000000001,0.27],[9.8,0.29]] },
    { t: 'box', at: [-0.2,9.8,-23], size: [18.2,0.35,1.1], color: 'dedaca' },
    { t: 'box', at: [-0.2,10.15,-22.57], size: [18,0.95,0.2], color: 'cfcab8' },
    {
      t: 'sign',
      at: [-0.2,-22.71],
      deg: 180,
      y: 10.34,
      h: 0.55,
      text: 'THE DUKE OF YORK\'S THEATRE',
      color: '5a3a34',
      w: 15
    },
    { t: 'box', at: [-0.2,11.1,-22.75], size: [18.3,0.22,0.6], color: 'dedaca' },
    { t: 'box', at: [-0.2,6.3,-23.849999999999998], size: [2,2.8,0.25], color: '20242a' },
    { t: 'sign', at: [-0.2,-23.99], deg: 180, y: 8.1, h: 0.45, text: 'NOW\nPLAYING', color: 'f0ece0', w: 1.7 },
    { t: 'box', at: [-8.9,9.8,-23.349999999999998], size: [0.3,6.8,1.3], color: '1d2430' },
    {
      t: 'sign',
      at: [-9.08,-23.349999999999998],
      deg: 90,
      y: 10.2,
      h: 0.5,
      text: 'D\nU\nK\nE\nO\nF\nY\nO\nR\nK\nS',
      color: '7ab8e8'
    },
    {
      t: 'sign',
      at: [-8.72,-23.349999999999998],
      deg: -90,
      y: 10.2,
      h: 0.5,
      text: 'D\nU\nK\nE\nO\nF\nY\nO\nR\nK\nS',
      color: '7ab8e8'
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
