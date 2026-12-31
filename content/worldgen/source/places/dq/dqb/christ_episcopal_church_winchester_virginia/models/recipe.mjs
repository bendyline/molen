// Christ Episcopal Church (Winchester, Virginia): Christ Episcopal Church in Winchester: a red brick Gothic Revival church with a central front tower crowned by white battlements and pinnacles, lower side bays with stepped white parapets, three wooden doors under white pointed heads and tall pointed side windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'christ_episcopal_church_winchester_virginia',
  title: 'Christ Episcopal Church (Winchester, Virginia)',
  anchor: [-78.16833657,39.1849435],
  heading: 16.18920626,
  description: 'Christ Episcopal Church in Winchester: a red brick Gothic Revival church with a central front tower crowned by white battlements and pinnacles, lower side bays with stepped white parapets, three wooden doors under white pointed heads and tall pointed side windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '9a5a47', trim: 'e6e2d8', roof: '68746a', base: '8c8478', door: '8a5a32', glass: '39424a' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,1.6,17,32,0] },
      h: 9.6,
      floors: 1,
      face: { style: 'lancet', bay: 5, w: 1.6, h: 0.72, sillAt: 0.16, lights: [3,6], frame: 'e6e2d8', surround: 'hood' },
      faces: { "2": 'blank' },
      base: { h: 0.9, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.4, verge: 'none' }
    },
    {
      of: { rect: [-5.9,-14.9,5.2,2.4,0] },
      y: 0.02,
      h: 11.2,
      floors: 2,
      face: 'blank',
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [5.9,-14.9,5.2,2.4,0] },
      y: 0.02,
      h: 11.2,
      floors: 2,
      face: 'blank',
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-15,6.6,5.6,0] },
      y: 0.04,
      h: 25,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 2, w: 2.3, h: 4.6, head: 'pointed', surround: 'arch', steps: 3 },
    { t: 'rods', lines: [[[-1.9,4.6,-17.95],[-0.2,6.6,-17.95],0.16]], color: 'e6e2d8', near: 1 },
    { t: 'rods', lines: [[[0.2,6.6,-17.95],[1.9,4.6,-17.95],0.16]], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [0,4.4,-17.9], size: [3.3,0.3,0.2], color: 'e6e2d8' },
    { t: 'box', at: [-0.85,5.05,-17.9], size: [2.2,0.28,0.2], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [0.85,5.05,-17.9], size: [2.2,0.28,0.2], color: 'e6e2d8', near: 1 },
    {
      t: 'window',
      mass: 3,
      edge: 2,
      y: 9,
      w: 2.6,
      h: 5.6,
      head: 'pointed',
      lights: [3,6],
      frame: 'e6e2d8',
      surround: 'hood'
    },
    { t: 'clock', mass: 3, edge: 2, y: 16.6, r: 0.9 },
    { t: 'window', mass: 3, edge: 0, x: 2.5, y: 18.8, w: 1.1, h: 3.8, head: 'pointed', frame: 'e6e2d8', glass: '2c2a28' },
    { t: 'window', mass: 3, edge: 0, x: 4.1, y: 18.8, w: 1.1, h: 3.8, head: 'pointed', frame: 'e6e2d8', glass: '2c2a28' },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 1.9999999999999998,
      y: 18.8,
      w: 1.1,
      h: 3.8,
      head: 'pointed',
      frame: 'e6e2d8',
      glass: '2c2a28'
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 3.5999999999999996,
      y: 18.8,
      w: 1.1,
      h: 3.8,
      head: 'pointed',
      frame: 'e6e2d8',
      glass: '2c2a28'
    },
    { t: 'window', mass: 3, edge: 2, x: 2.5, y: 18.8, w: 1.1, h: 3.8, head: 'pointed', frame: 'e6e2d8', glass: '2c2a28' },
    { t: 'window', mass: 3, edge: 2, x: 4.1, y: 18.8, w: 1.1, h: 3.8, head: 'pointed', frame: 'e6e2d8', glass: '2c2a28' },
    {
      t: 'window',
      mass: 3,
      edge: 3,
      x: 1.9999999999999998,
      y: 18.8,
      w: 1.1,
      h: 3.8,
      head: 'pointed',
      frame: 'e6e2d8',
      glass: '2c2a28'
    },
    {
      t: 'window',
      mass: 3,
      edge: 3,
      x: 3.5999999999999996,
      y: 18.8,
      w: 1.1,
      h: 3.8,
      head: 'pointed',
      frame: 'e6e2d8',
      glass: '2c2a28'
    },
    { t: 'box', at: [0,18,-15], size: [7,0.35,6], color: 'e6e2d8' },
    { t: 'door', at: [-5.9,-16.14], deg: 180, w: 2, h: 3.8, head: 'pointed', surround: 'arch' },
    { t: 'window', at: [-5.9,-16.14], deg: 180, y: 6.3, w: 2, h: 3, head: 'pointed', frame: 'e6e2d8' },
    { t: 'door', at: [5.9,-16.14], deg: 180, w: 2, h: 3.8, head: 'pointed', surround: 'arch' },
    { t: 'window', at: [5.9,-16.14], deg: 180, y: 6.3, w: 2, h: 3, head: 'pointed', frame: 'e6e2d8' },
    { t: 'box', at: [-5.9,11.2,-15.9], size: [5.4,0.35,0.5], color: 'e6e2d8' },
    { t: 'box', at: [-7.844,11.549999999999999,-15.9], size: [0.972,0.45,0.45], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-5.9,11.549999999999999,-15.9], size: [0.972,0.8,0.45], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-3.9560000000000004,11.549999999999999,-15.9], size: [0.972,0.45,0.45], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [-5.9,5.2,-16.2], size: [5.3,0.4,0.45], color: 'e6e2d8' },
    { t: 'box', at: [5.9,11.2,-15.9], size: [5.4,0.35,0.5], color: 'e6e2d8' },
    { t: 'box', at: [3.9560000000000004,11.549999999999999,-15.9], size: [0.972,0.45,0.45], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [5.9,11.549999999999999,-15.9], size: [0.972,0.8,0.45], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [7.844,11.549999999999999,-15.9], size: [0.972,0.45,0.45], color: 'e6e2d8', near: 1 },
    { t: 'box', at: [5.9,5.2,-16.2], size: [5.3,0.4,0.45], color: 'e6e2d8' },
    {
      t: 'turned',
      at: [-8.2,-15.9],
      layers: [[10.4,0.45],[11.6,0.42],[11.85,0.62],[12.1,0.36],[14,0.04]],
      color: 'e6e2d8',
      n: 4
    },
    {
      t: 'turned',
      at: [-3.7,-15.9],
      layers: [[10.4,0.45],[11.6,0.42],[11.85,0.62],[12.1,0.36],[14,0.04]],
      color: 'e6e2d8',
      n: 4
    },
    {
      t: 'turned',
      at: [3.7,-15.9],
      layers: [[10.4,0.45],[11.6,0.42],[11.85,0.62],[12.1,0.36],[14,0.04]],
      color: 'e6e2d8',
      n: 4
    },
    {
      t: 'turned',
      at: [8.2,-15.9],
      layers: [[10.4,0.45],[11.6,0.42],[11.85,0.62],[12.1,0.36],[14,0.04]],
      color: 'e6e2d8',
      n: 4
    },
    { t: 'box', at: [0,25,-17.55], size: [6.6,0.9,0.4], color: 'e6e2d8' },
    { t: 'box', at: [0,25,-12.45], size: [6.6,0.9,0.4], color: 'e6e2d8' },
    { t: 'box', at: [-3.05,25,-15], size: [0.4,0.9,4.7], color: 'e6e2d8' },
    { t: 'box', at: [3.05,25,-15], size: [0.4,0.9,4.7], color: 'e6e2d8' },
    { t: 'box', at: [-1.5,25.9,-17.55], size: [0.8,0.7,0.42], color: 'e6e2d8' },
    { t: 'box', at: [-1.5,25.9,-12.45], size: [0.8,0.7,0.42], color: 'e6e2d8' },
    { t: 'box', at: [-3.05,25.9,-16.275], size: [0.42,0.7,0.7], color: 'e6e2d8' },
    { t: 'box', at: [3.05,25.9,-16.275], size: [0.42,0.7,0.7], color: 'e6e2d8' },
    { t: 'box', at: [0,25.9,-17.55], size: [0.8,0.7,0.42], color: 'e6e2d8' },
    { t: 'box', at: [0,25.9,-12.45], size: [0.8,0.7,0.42], color: 'e6e2d8' },
    { t: 'box', at: [-3.05,25.9,-15], size: [0.42,0.7,0.7], color: 'e6e2d8' },
    { t: 'box', at: [3.05,25.9,-15], size: [0.42,0.7,0.7], color: 'e6e2d8' },
    { t: 'box', at: [1.5,25.9,-17.55], size: [0.8,0.7,0.42], color: 'e6e2d8' },
    { t: 'box', at: [1.5,25.9,-12.45], size: [0.8,0.7,0.42], color: 'e6e2d8' },
    { t: 'box', at: [-3.05,25.9,-13.725], size: [0.42,0.7,0.7], color: 'e6e2d8' },
    { t: 'box', at: [3.05,25.9,-13.725], size: [0.42,0.7,0.7], color: 'e6e2d8' },
    {
      t: 'turned',
      at: [-3.1,-17.6],
      layers: [[25,0.45],[26.2,0.42],[26.45,0.62],[26.7,0.36],[28.6,0.04]],
      color: 'e6e2d8',
      n: 4
    },
    {
      t: 'turned',
      at: [3.1,-17.6],
      layers: [[25,0.45],[26.2,0.42],[26.45,0.62],[26.7,0.36],[28.6,0.04]],
      color: 'e6e2d8',
      n: 4
    },
    {
      t: 'turned',
      at: [-3.1,-12.4],
      layers: [[25,0.45],[26.2,0.42],[26.45,0.62],[26.7,0.36],[28.6,0.04]],
      color: 'e6e2d8',
      n: 4
    },
    {
      t: 'turned',
      at: [3.1,-12.4],
      layers: [[25,0.45],[26.2,0.42],[26.45,0.62],[26.7,0.36],[28.6,0.04]],
      color: 'e6e2d8',
      n: 4
    },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 5, w: 0.6, d: 0.5, h: 7.4 }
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
