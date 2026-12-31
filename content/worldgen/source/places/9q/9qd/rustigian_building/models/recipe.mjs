// The Rustigian Building: A low tan stucco building of the 1920s in downtown Fresno: a triple-arched entrance between slender blue-green columns under a little red tile roof, square upper windows to either side and a stepped parapet with the name tablet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rustigian_building',
  title: 'The Rustigian Building',
  anchor: [-119.78745802,36.73096398],
  heading: 48.468,
  description: 'A low tan stucco building of the 1920s in downtown Fresno: a triple-arched entrance between slender blue-green columns under a little red tile roof, square upper windows to either side and a stepped parapet with the name tablet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b7a48a', trim: 'd5c8b0', roof: '74706a', base: '5d4a42', glass: '2a3d46', door: '96826a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-23.3,22.5],[23.2,22.7],[23.3,-22.6],[-22.8,-22.8]] },
      h: 8,
      floors: 1,
      face: 'blank',
      faces: { "1": { bay: 6, w: 1.8, h: 0.35, surround: 'flat' }, "2": { bay: 6, w: 1.8, h: 0.35 } },
      base: { h: 0.7, out: 0.08 },
      cornice: 'simple',
      corniceColor: '6b584c',
      roof: { type: 'flat', parapet: 1, coping: '6b584c' }
    }
  ],
  parts: [
    { t: 'box', at: [0,9,22.35], size: [15,1.1,0.5], color: 'b7a48a' },
    { t: 'box', at: [0,10.1,22.35], size: [15.4,0.25,0.7], color: '6b584c' },
    {
      t: 'sign',
      at: [0,22.68],
      y: 8.25,
      h: 0.55,
      text: 'H. M. RUSTIGIAN BUILDING',
      color: '6b584c',
      board: 'cbbda2',
      w: 11
    },
    { t: 'door', at: [-4.1,22.650000000000002], w: 2.7, h: 5.2, head: 'round', surround: 'arch', color: '9c8a70' },
    { t: 'door', at: [0,22.650000000000002], w: 2.7, h: 5.2, head: 'round', surround: 'arch', color: '9c8a70' },
    { t: 'door', at: [4.1,22.650000000000002], w: 2.7, h: 5.2, head: 'round', surround: 'arch', color: '9c8a70' },
    { t: 'column', at: [-6.15,23.05], h: 5.5, r: 0.27, color: '2f4f55', order: 'corinthian' },
    { t: 'column', at: [-2.05,23.05], h: 5.5, r: 0.27, color: '2f4f55', order: 'corinthian' },
    { t: 'column', at: [2.05,23.05], h: 5.5, r: 0.27, color: '2f4f55', order: 'corinthian' },
    { t: 'column', at: [6.15,23.05], h: 5.5, r: 0.27, color: '2f4f55', order: 'corinthian' },
    { t: 'box', at: [0,5.5,22.900000000000002], size: [13.4,0.5,0.65], color: 'd5c8b0' },
    {
      t: 'sheet',
      faces: [
        [[-7.6,6.15,23.950000000000003],[7.6,6.15,23.950000000000003],[7.6,7.25,22.650000000000002],[-7.6,7.25,22.650000000000002]]
      ],
      color: 'a2573f'
    },
    { t: 'box', at: [0,6,23.3], size: [15.2,0.16,1.35], color: '7a4233' },
    {
      t: 'rods',
      near: 2,
      color: '8a4634',
      lines: [
        [[-7.5,6.22,23.96],[-7.5,7.3,22.700000000000003],0.08],
        [[-7,6.22,23.96],[-7,7.3,22.700000000000003],0.08],
        [[-6.5,6.22,23.96],[-6.5,7.3,22.700000000000003],0.08],
        [[-6,6.22,23.96],[-6,7.3,22.700000000000003],0.08],
        [[-5.5,6.22,23.96],[-5.5,7.3,22.700000000000003],0.08],
        [[-5,6.22,23.96],[-5,7.3,22.700000000000003],0.08],
        [[-4.5,6.22,23.96],[-4.5,7.3,22.700000000000003],0.08],
        [[-4,6.22,23.96],[-4,7.3,22.700000000000003],0.08],
        [[-3.5,6.22,23.96],[-3.5,7.3,22.700000000000003],0.08],
        [[-3,6.22,23.96],[-3,7.3,22.700000000000003],0.08],
        [[-2.5,6.22,23.96],[-2.5,7.3,22.700000000000003],0.08],
        [[-2,6.22,23.96],[-2,7.3,22.700000000000003],0.08],
        [[-1.5,6.22,23.96],[-1.5,7.3,22.700000000000003],0.08],
        [[-1,6.22,23.96],[-1,7.3,22.700000000000003],0.08],
        [[-0.5,6.22,23.96],[-0.5,7.3,22.700000000000003],0.08],
        [[0,6.22,23.96],[0,7.3,22.700000000000003],0.08],
        [[0.5,6.22,23.96],[0.5,7.3,22.700000000000003],0.08],
        [[1,6.22,23.96],[1,7.3,22.700000000000003],0.08],
        [[1.5,6.22,23.96],[1.5,7.3,22.700000000000003],0.08],
        [[2,6.22,23.96],[2,7.3,22.700000000000003],0.08],
        [[2.5,6.22,23.96],[2.5,7.3,22.700000000000003],0.08],
        [[3,6.22,23.96],[3,7.3,22.700000000000003],0.08],
        [[3.5,6.22,23.96],[3.5,7.3,22.700000000000003],0.08],
        [[4,6.22,23.96],[4,7.3,22.700000000000003],0.08],
        [[4.5,6.22,23.96],[4.5,7.3,22.700000000000003],0.08],
        [[5,6.22,23.96],[5,7.3,22.700000000000003],0.08],
        [[5.5,6.22,23.96],[5.5,7.3,22.700000000000003],0.08],
        [[6,6.22,23.96],[6,7.3,22.700000000000003],0.08],
        [[6.5,6.22,23.96],[6.5,7.3,22.700000000000003],0.08],
        [[7,6.22,23.96],[7,7.3,22.700000000000003],0.08],
        [[7.5,6.22,23.96],[7.5,7.3,22.700000000000003],0.08]
      ]
    },
    { t: 'window', at: [-12,22.650000000000002], y: 5, w: 2.6, h: 1.6, head: 'flat', surround: 'flat', trim: 'd5c8b0' },
    { t: 'door', at: [-12,22.650000000000002], w: 2.3, h: 3.6, color: '96826a' },
    { t: 'window', at: [12,22.650000000000002], y: 5, w: 2.6, h: 1.6, head: 'flat', surround: 'flat', trim: 'd5c8b0' },
    { t: 'door', at: [12,22.650000000000002], w: 2.3, h: 3.6, color: '96826a' },
    { t: 'window', at: [-19,22.650000000000002], y: 5, w: 2.6, h: 1.6, head: 'flat', surround: 'flat', trim: 'd5c8b0' },
    { t: 'door', at: [-19,22.650000000000002], w: 2.3, h: 3.6, color: '96826a' },
    { t: 'window', at: [19,22.650000000000002], y: 5, w: 2.6, h: 1.6, head: 'flat', surround: 'flat', trim: 'd5c8b0' },
    { t: 'door', at: [19,22.650000000000002], w: 2.3, h: 3.6, color: '96826a' },
    { t: 'box', at: [-9.4,0,22.650000000000002], size: [0.7,9.1,0.2], color: 'b7a48a' },
    { t: 'box', at: [9.4,0,22.650000000000002], size: [0.7,9.1,0.2], color: 'b7a48a' },
    { t: 'box', at: [-23,0,22.650000000000002], size: [0.7,9.1,0.2], color: 'b7a48a' },
    { t: 'box', at: [23,0,22.650000000000002], size: [0.7,9.1,0.2], color: 'b7a48a' }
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
