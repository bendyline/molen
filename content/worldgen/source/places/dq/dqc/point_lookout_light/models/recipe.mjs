// Point Lookout Light: Point Lookout Light in Maryland: a white two-storey keeper’s house on a raised basement with a red hipped roof, a red-roofed front porch with white railing and stairs, a red brick chimney and a red lantern on top of the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'point_lookout_light',
  title: 'Point Lookout Light',
  anchor: [-76.32207719,38.03880331],
  heading: 29,
  description: 'Point Lookout Light in Maryland: a white two-storey keeper’s house on a raised basement with a red hipped roof, a red-roofed front porch with white railing and stairs, a red brick chimney and a red lantern on top of the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[8.55,6.32],[8.77,-5.9],[-9.55,-5.97],[-9.56,6.14]]}], parts: [] };

const design = {
  tone: { wall: 'f0eee6', trim: 'eeece4', roof: '9a3e32', base: 'c8c4b8', glass: '34414a', door: '4a3a34' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 8.4,
      floors: [2,3.2,3.2],
      face: {
        style: 'cottage',
        bay: 3,
        w: 1,
        h: 0.55,
        sillAt: 0.22,
        lights: [2,2],
        surround: 'flat',
        trim: 'eeece4',
        rows: { "0": { h: 0.45, w: 0.8, sillAt: 0.3 } }
      },
      base: false,
      cornice: 'eaves',
      corniceColor: 'eeece4',
      roof: { type: 'hip', pitch: 25, over: 0.55 }
    }
  ],
  parts: [
    { t: 'box', at: [0,1.75,7.6], size: [13,0.25,3], slot: 'trim' },
    {
      t: 'rods',
      slot: 'trim',
      color: 'eeece4',
      lines: [
        [[-6.3,0,8.95],[-6.3,4.75,8.95],0.1],
        [[-3.8,0,8.95],[-3.8,4.75,8.95],0.1],
        [[-1.3,0,8.95],[-1.3,4.75,8.95],0.1],
        [[1.3,0,8.95],[1.3,4.75,8.95],0.1],
        [[3.8,0,8.95],[3.8,4.75,8.95],0.1],
        [[6.3,0,8.95],[6.3,4.75,8.95],0.1]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[-6.8,4.7,9.4],[6.8,4.7,9.4],[6.8,5.55,6.1],[-6.8,5.55,6.1]],
        [[-6.8,5.55,6.1],[6.8,5.55,6.1],[6.8,4.65,9.4],[-6.8,4.65,9.4]]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'eeece4',
      near: 1,
      lines: [
        [[-6.3,3,8.95],[-1.3,3,8.95],0.06],
        [[1.3,3,8.95],[6.3,3,8.95],0.06],
        [[-6.3,2,8.95],[-6.3,3,8.95],0.03],
        [[-5.795999999999999,2,8.95],[-5.795999999999999,3,8.95],0.03],
        [[-5.292,2,8.95],[-5.292,3,8.95],0.03],
        [[-4.788,2,8.95],[-4.788,3,8.95],0.03],
        [[-4.284,2,8.95],[-4.284,3,8.95],0.03],
        [[-3.78,2,8.95],[-3.78,3,8.95],0.03],
        [[-3.276,2,8.95],[-3.276,3,8.95],0.03],
        [[-2.772,2,8.95],[-2.772,3,8.95],0.03],
        [[-2.268,2,8.95],[-2.268,3,8.95],0.03],
        [[-1.7640000000000002,2,8.95],[-1.7640000000000002,3,8.95],0.03],
        [[1.7640000000000002,2,8.95],[1.7640000000000002,3,8.95],0.03],
        [[2.268,2,8.95],[2.268,3,8.95],0.03],
        [[2.7719999999999994,2,8.95],[2.7719999999999994,3,8.95],0.03],
        [[3.2760000000000007,2,8.95],[3.2760000000000007,3,8.95],0.03],
        [[3.7800000000000002,2,8.95],[3.7800000000000002,3,8.95],0.03],
        [[4.284,2,8.95],[4.284,3,8.95],0.03],
        [[4.788000000000001,2,8.95],[4.788000000000001,3,8.95],0.03],
        [[5.292000000000001,2,8.95],[5.292000000000001,3,8.95],0.03],
        [[5.796,2,8.95],[5.796,3,8.95],0.03],
        [[6.3,2,8.95],[6.3,3,8.95],0.03],
        [[-1.3,3,9],[-1.3,1.1,12],0.06],
        [[1.3,3,9],[1.3,1.1,12],0.06]
      ]
    },
    { t: 'box', at: [0,0,9.3], size: [2.4,1.75,0.36], slot: 'trim', color: '9aa8b0' },
    { t: 'box', at: [0,0,9.66], size: [2.4,1.53,0.36], slot: 'trim', color: '9aa8b0' },
    { t: 'box', at: [0,0,10.020000000000001], size: [2.4,1.31,0.36], slot: 'trim', color: '9aa8b0' },
    { t: 'box', at: [0,0,10.38], size: [2.4,1.0899999999999999,0.36], slot: 'trim', color: '9aa8b0' },
    { t: 'box', at: [0,0,10.74], size: [2.4,0.87,0.36], slot: 'trim', color: '9aa8b0' },
    { t: 'box', at: [0,0,11.100000000000001], size: [2.4,0.6499999999999999,0.36], slot: 'trim', color: '9aa8b0' },
    { t: 'box', at: [0,0,11.46], size: [2.4,0.42999999999999994,0.36], slot: 'trim', color: '9aa8b0' },
    { t: 'box', at: [0,0,11.82], size: [2.4,0.20999999999999996,0.36], slot: 'trim', color: '9aa8b0' },
    { t: 'door', mass: 0, edge: 3, u: 0.5, y: 2, w: 1.2, h: 2.4 },
    {
      t: 'beacon',
      at: [0,2.4],
      y: 9.6,
      h: 2.6,
      r: 1.55,
      top: 1.5,
      n: 8,
      curve: 0,
      color: '9a3028',
      door: false,
      windows: { n: 1, deg: 0, from: 1.2, to: 1.8, w: 0.45, h: 0.6 },
      gallery: { out: 0.6, style: 'plain', color: '9a3028' },
      lantern: {
        r: 1.15,
        h: 1.5,
        sill: 0.45,
        n: 8,
        color: '9a3028',
        roof: '9a3028',
        sillColor: '9a3028',
        top: 'dome',
        rise: 0.85,
        rod: 0.6,
        ball: 0.25
      }
    },
    { t: 'chimneys', at: [[-5,-1,12.4,0.9,0.9,0]], color: '9c5140', potColor: '5a2e26' }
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
