// Lancaster Priory: Lancaster Priory: a long battlemented church of weathered brown sandstone with large pointed windows, a pinnacled south porch and a tall square west tower with clock faces, belfry openings and corner pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lancaster_priory',
  title: 'Lancaster Priory',
  anchor: [-2.8054552,54.050718],
  heading: 104,
  description: 'Lancaster Priory: a long battlemented church of weathered brown sandstone with large pointed windows, a pinnacled south porch and a tall square west tower with clock faces, belfry openings and corner pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8e7c60', trim: 'a2906e', roof: '666a6e', base: '756650', glass: '2a3038', door: '3e2c20', gold: 'c0983c' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.8,-2.6,12.4,46,0] },
      h: 13.2,
      floors: [1.7,1],
      face: { style: 'gothic', bay: 4.2, w: 2.2, h: 0.62, sillAt: 0.2, frame: 'a2906e', rows: { "0": 'blank' } },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'band',
      corniceColor: 'a2906e',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.6, h: 0.55 } }
    },
    {
      of: { rect: [0.8,-2.6,10.8,44.6,0] },
      y: 13.2,
      h: 0.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0, gableColor: '8e7c60' }
    },
    {
      of: { rect: [10,-3.9,7.6,44.8,0] },
      y: 0.02,
      h: 8.4,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.7, h: 0.66, sillAt: 0.2, head: 'pointed', frame: 'a2906e', lights: [4,3] },
      cornice: 'band',
      corniceColor: 'a2906e',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.6, h: 0.55 } }
    },
    {
      of: { rect: [-9.4,-0.3,7.6,29,0] },
      y: 0.02,
      h: 8.4,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2.7, h: 0.66, sillAt: 0.2, head: 'pointed', frame: 'a2906e', lights: [4,3] },
      cornice: 'band',
      corniceColor: 'a2906e',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.6, h: 0.55 } }
    },
    {
      of: { rect: [-14.8,-6.5,3.8,17,0] },
      y: 0.04,
      h: 6.2,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 1.2, h: 0.5, sillAt: 0.2, head: 'pointed', frame: 'a2906e', lights: [2,2] },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.6, h: 0.55 } }
    },
    {
      of: { rect: [15.9,17.3,4.6,5.8,0] },
      y: 0.06,
      h: 7.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'a2906e',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.6, h: 0.55 } }
    },
    {
      of: { rect: [3.9,21.4,7.2,1.6,0] },
      y: 0.08,
      h: 8.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [3.9,22.4],
      w: 8.2,
      h: 29,
      stages: [1.25,1.1,0.7,1],
      belfry: { n: 2, w: 1.5, h: 0.66, head: 'pointed' },
      buttress: true,
      quoins: 'a2906e',
      top: 'crenel',
      color: '8e7c60'
    },
    { t: 'box', at: [3.9,9.4,22.4], size: [8.5,0.36,8.5], color: 'a2906e' },
    { t: 'box', at: [3.9,18,22.4], size: [8.5,0.36,8.5], color: 'a2906e' },
    { t: 'box', at: [3.9,22.6,22.4], size: [8.5,0.36,8.5], color: 'a2906e' },
    { t: 'box', at: [3.9,28.4,22.4], size: [8.5,0.36,8.5], color: 'a2906e' },
    {
      t: 'turned',
      at: [0.05,18.55],
      layers: [[29.6,0.34],[31.220000000000002,0.34],[31.400000000000002,0.42],[33.2,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [7.75,18.55],
      layers: [[29.6,0.34],[31.220000000000002,0.34],[31.400000000000002,0.42],[33.2,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [0.05,26.25],
      layers: [[29.6,0.34],[31.220000000000002,0.34],[31.400000000000002,0.42],[33.2,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [7.75,26.25],
      layers: [[29.6,0.34],[31.220000000000002,0.34],[31.400000000000002,0.42],[33.2,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    { t: 'door', at: [3.9,26.52], deg: 0, w: 2, h: 3.4, head: 'pointed' },
    { t: 'window', at: [3.9,26.52], deg: 0, y: 11, w: 2.6, h: 4.6, head: 'pointed', frame: 'a2906e', lights: [3,4] },
    { t: 'window', at: [8.02,22.4], deg: -90, y: 11, w: 2.4, h: 4.6, head: 'pointed', frame: 'a2906e', lights: [3,4] },
    { t: 'clock', at: [8.05,22.4], deg: -90, y: 20.3, r: 1.1 },
    { t: 'clock', at: [3.9,26.55], deg: 0, y: 20.3, r: 1.1 },
    { t: 'clock', at: [-0.25,22.4], deg: 90, y: 20.3, r: 1.1 },
    { t: 'clock', at: [3.9,18.25], deg: 180, y: 20.3, r: 1.1 },
    { t: 'window', mass: 0, edge: 2, y: 3.4, w: 6.4, h: 8.6, head: 'pointed', frame: 'a2906e', lights: [6,5] },
    { t: 'door', mass: 5, edge: 1, w: 2.4, h: 3.6, head: 'pointed', surround: 'arch' },
    {
      t: 'turned',
      at: [13.8,14.6],
      layers: [[8,0.34],[9.26,0.34],[9.4,0.42],[10.8,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [18.1,14.6],
      layers: [[8,0.34],[9.26,0.34],[9.4,0.42],[10.8,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [13.8,20], layers: [[8,0.34],[9.26,0.34],[9.4,0.42],[10.8,0.04]], color: 'a2906e', n: 4, near: 1 },
    { t: 'turned', at: [18.1,20], layers: [[8,0.34],[9.26,0.34],[9.4,0.42],[10.8,0.04]], color: 'a2906e', n: 4, near: 1 },
    {
      t: 'turned',
      at: [13.6,-22],
      layers: [[8.9,0.34],[9.8,0.34],[9.9,0.42],[10.9,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,-22],
      layers: [[13.7,0.34],[14.6,0.34],[14.7,0.42],[15.7,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [13.6,-14],
      layers: [[8.9,0.34],[9.8,0.34],[9.9,0.42],[10.9,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,-14],
      layers: [[13.7,0.34],[14.6,0.34],[14.7,0.42],[15.7,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [13.6,-6],
      layers: [[8.9,0.34],[9.8,0.34],[9.9,0.42],[10.9,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,-6],
      layers: [[13.7,0.34],[14.6,0.34],[14.7,0.42],[15.7,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [13.6,2], layers: [[8.9,0.34],[9.8,0.34],[9.9,0.42],[10.9,0.04]], color: 'a2906e', n: 4, near: 1 },
    {
      t: 'turned',
      at: [6.9,2],
      layers: [[13.7,0.34],[14.6,0.34],[14.7,0.42],[15.7,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [13.6,10],
      layers: [[8.9,0.34],[9.8,0.34],[9.9,0.42],[10.9,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,10],
      layers: [[13.7,0.34],[14.6,0.34],[14.7,0.42],[15.7,0.04]],
      color: 'a2906e',
      n: 4,
      near: 1
    },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5, w: 0.8, d: 0.9, h: 7.8 }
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
