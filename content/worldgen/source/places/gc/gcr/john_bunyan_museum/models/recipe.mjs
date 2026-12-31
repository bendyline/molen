// John Bunyan Museum: Bunyan Meeting and the John Bunyan Museum in Bedford: the red brick chapel of 1849 with a pedimented front, round-headed windows and a porch on columns toward Mill Street, and behind it the brick halls along Castle Lane, one with a shaped gable and the museum with a great arched window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'john_bunyan_museum',
  title: 'John Bunyan Museum',
  anchor: [-0.46374808,52.13674352],
  heading: -3.9,
  description: 'Bunyan Meeting and the John Bunyan Museum in Bedford: the red brick chapel of 1849 with a pedimented front, round-headed windows and a porch on columns toward Mill Street, and behind it the brick halls along Castle Lane, one with a shaped gable and the museum with a great arched window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 10,
  ground: false,
  tone: { wall: '98503c', roof: '565b62', base: '7a5244', trim: 'c2b49a', glass: '2c383e', door: '8c3430' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-13.75,-6.2,15.700000000000001,27.6,0] },
      h: 11,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'arched', bay: 4.4, w: 1.4, h: 0.7, frame: 'e0dccf', trim: 'c2b49a' },
        "3": { style: 'arched', bay: 4.4, w: 1.4, h: 0.7, frame: 'e0dccf', trim: 'c2b49a' }
      },
      base: { h: 0.6, out: 0.08 },
      courses: false,
      cornice: 'classical',
      corniceColor: 'c2b49a',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.35, maxGable: 18 }
    },
    {
      of: { rect: [-14.3,13.55,15.4,12.100000000000001,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'victorian', bay: 3.6, w: 1.2, frame: 'e0dccf' },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.1, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-0.050000000000000266,12.05,13.3,9.100000000000001,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.4, h: 0.66, frame: 'e0dccf', trim: 'c2b49a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, over: 0.2 },
      y: 0.03
    },
    {
      of: { rect: [14.35,14.2,15.7,11.200000000000001,0] },
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.4, h: 0.66, frame: 'e0dccf', trim: 'c2b49a' },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25 },
      y: 0.04
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-18.55,-20.06],
      deg: 180,
      y: 6.4,
      w: 1.5,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: 'e0dccf',
      trim: 'c2b49a'
    },
    {
      t: 'window',
      at: [-13.75,-20.06],
      deg: 180,
      y: 6.4,
      w: 1.5,
      h: 3.2,
      head: 'flat',
      surround: 'pediment',
      lights: [2,4],
      frame: 'e0dccf',
      trim: 'c2b49a'
    },
    {
      t: 'window',
      at: [-8.95,-20.06],
      deg: 180,
      y: 6.4,
      w: 1.5,
      h: 3.2,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      frame: 'e0dccf',
      trim: 'c2b49a'
    },
    { t: 'box', at: [-13.75,5.3,-20.08], size: [15.9,0.28,0.18], color: 'c2b49a' },
    { t: 'box', at: [-21.35,0.6,-20.07], size: [0.55,10.2,0.16], color: 'a65a42' },
    { t: 'box', at: [-16.55,0.6,-20.07], size: [0.55,10.2,0.16], color: 'a65a42' },
    { t: 'box', at: [-10.95,0.6,-20.07], size: [0.55,10.2,0.16], color: 'a65a42' },
    { t: 'box', at: [-6.15,0.6,-20.07], size: [0.55,10.2,0.16], color: 'a65a42' },
    { t: 'door', at: [-19.15,-20.06], deg: 180, w: 1.5, h: 3.2, hood: true, color: '8c3430' },
    { t: 'door', at: [-8.35,-20.06], deg: 180, w: 1.5, h: 3.2, hood: true, color: '8c3430' },
    { t: 'door', at: [-13.75,-20.06], deg: 180, w: 2, h: 3.2 },
    { t: 'turned', at: [-16.25,-21.3], color: 'c2b49a', layers: [[0.4,0.28],[0.65,0.2],[3.7,0.17],[3.95,0.28]] },
    { t: 'turned', at: [-15.25,-21.3], color: 'c2b49a', layers: [[0.4,0.28],[0.65,0.2],[3.7,0.17],[3.95,0.28]] },
    { t: 'turned', at: [-12.25,-21.3], color: 'c2b49a', layers: [[0.4,0.28],[0.65,0.2],[3.7,0.17],[3.95,0.28]] },
    { t: 'turned', at: [-11.25,-21.3], color: 'c2b49a', layers: [[0.4,0.28],[0.65,0.2],[3.7,0.17],[3.95,0.28]] },
    { t: 'box', at: [-13.75,3.95,-20.8], size: [6,0.65,1.6], color: 'c2b49a' },
    { t: 'box', at: [-13.75,0,-20.85], size: [6.2,0.4,1.9], color: '8e8678' },
    { t: 'rods', lines: [[[-13.75,12.3,-20.1],[-13.75,12.3,-20.22],0.75]], color: 'c2b49a' },
    { t: 'front', at: [0,0], mass: 1, edge: 0, shape: 'dutch', h: 3.8, w: 12, thick: 0.3 },
    {
      t: 'window',
      at: [-16.5,19.66],
      deg: 0,
      y: 4.2,
      w: 1.2,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'e0dccf',
      trim: 'c2b49a'
    },
    {
      t: 'window',
      at: [-14.100000000000001,19.66],
      deg: 0,
      y: 4.2,
      w: 1.2,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'e0dccf',
      trim: 'c2b49a'
    },
    {
      t: 'window',
      at: [-19.5,19.66],
      deg: 0,
      y: 1.1,
      w: 1.3,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'e0dccf',
      trim: 'c2b49a'
    },
    {
      t: 'window',
      at: [-14.3,19.66],
      deg: 0,
      y: 1.1,
      w: 1.3,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'e0dccf',
      trim: 'c2b49a'
    },
    {
      t: 'window',
      at: [-9,19.66],
      deg: 0,
      y: 1.1,
      w: 1.3,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'e0dccf',
      trim: 'c2b49a'
    },
    {
      t: 'window',
      at: [14.35,19.860000000000003],
      deg: 0,
      y: 2.7,
      w: 3,
      h: 3.9,
      head: 'round',
      surround: 'arch',
      lights: [5,6],
      frame: 'e0dccf',
      trim: 'c2b49a'
    },
    {
      t: 'window',
      at: [10,19.860000000000003],
      deg: 0,
      y: 0.9,
      w: 1.4,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'e0dccf',
      trim: 'c2b49a'
    },
    {
      t: 'window',
      at: [18.7,19.860000000000003],
      deg: 0,
      y: 0.9,
      w: 1.4,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,4],
      frame: 'e0dccf',
      trim: 'c2b49a'
    },
    { t: 'box', at: [14.35,1.85,19.85], size: [7.6,0.6,0.08], color: '7a3a2a' },
    { t: 'sign', at: [14.35,19.91], deg: 0, y: 1.98, h: 0.36, text: 'JOHN BUNYAN MUSEUM', color: 'e8e2d0', w: 7.2 }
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
