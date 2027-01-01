// Mercer Art Gallery: The Mercer Art Gallery in Harrogate, the old Promenade Room: a one-storey stone front with tall round-headed windows, a pedimented centre with paired columns and blue doors, a balustrade and steep slate pavilion roofs with iron crests.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mercer_art_gallery',
  title: 'Mercer Art Gallery',
  anchor: [-1.54684345,53.9942504],
  heading: -8.13,
  description: 'The Mercer Art Gallery in Harrogate, the old Promenade Room: a one-storey stone front with tall round-headed windows, a pedimented centre with paired columns and blue doors, a balustrade and steep slate pavilion roofs with iron crests.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.68,5.1],[-2.86,3.88],[-2.44,9.62],[12.48,8.21],[12.81,10.91],[18.2,10.44],[16.51,-8.77],[-10.08,-6.37],[-10.62,-11.23],[-17.99,-10.51]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'b49a74', trim: 'cdb891', roof: '5b5f63', base: '8f7c5c', glass: '333c42', door: '1f7c8a' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 7.2,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.7, h: 0.64, sillAt: 0.18, surround: 'arch' },
      base: { h: 0.9 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [13.4,-5.6,5.400000000000002,5.400000000000001,0] },
      y: 7.2,
      h: 0.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 5.2, color: '5b5f63' }
    },
    {
      of: { rect: [-7.2,-3.6000000000000005,5.4,5.4,0] },
      y: 7.2,
      h: 0.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 5.2, color: '5b5f63' }
    },
    {
      of: { rect: [2,2.25,18,9.5,0] },
      y: 7.2,
      h: 0.4,
      floors: 1,
      face: 'blank',
      roof: { type: 'hip', pitch: 30, color: '5b5f63' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edge: 6, kind: 'stone', y: 7.4, d: -0.15 },
    { t: 'front', mass: 0, edge: 6, shape: 'triangle', w: 7, h: 2.4, thick: 0.6, out: 0.3 },
    { t: 'relief', mass: 0, edge: 6, y: 0.9, w: 3.2, h: 4, d: 0.14, color: '2a2e30' },
    { t: 'door', mass: 0, edge: 6, w: 2.4, h: 3.6, color: '1f7c8a' },
    {
      t: 'turned',
      at: [6.300000000000001,-7.8709999999999996],
      color: 'cdb891',
      n: 8,
      layers: [[0,0.34],[1.2,0.34],[1.25,0.24],[5.6,0.2],[6,0.36],[6.3,0.36]]
    },
    {
      t: 'turned',
      at: [5.4,-7.951999999999999],
      color: 'cdb891',
      n: 8,
      layers: [[0,0.34],[1.2,0.34],[1.25,0.24],[5.6,0.2],[6,0.36],[6.3,0.36]]
    },
    {
      t: 'turned',
      at: [1,-8.348],
      color: 'cdb891',
      n: 8,
      layers: [[0,0.34],[1.2,0.34],[1.25,0.24],[5.6,0.2],[6,0.36],[6.3,0.36]]
    },
    {
      t: 'turned',
      at: [0.10000000000000009,-8.429],
      color: 'cdb891',
      n: 8,
      layers: [[0,0.34],[1.2,0.34],[1.25,0.24],[5.6,0.2],[6,0.36],[6.3,0.36]]
    },
    { t: 'relief', mass: 0, edge: 6, x: 10.7, y: 1.4, w: 0.65, h: 3.8, d: 0.62, color: '2f5f9a' },
    { t: 'relief', mass: 0, edge: 6, x: 16, y: 1.4, w: 0.65, h: 3.8, d: 0.62, color: '2f5f9a' },
    {
      t: 'rods',
      color: '26282a',
      lines: [
        [[12.5,12.9,-5.6],[12.5,14,-5.6],0.05],
        [[13.4,12.9,-5.6],[13.4,14,-5.6],0.05],
        [[14.3,12.9,-5.6],[14.3,14,-5.6],0.05],
        [[12.5,13.6,-5.6],[14.3,13.6,-5.6],0.04]
      ]
    },
    {
      t: 'rods',
      color: '26282a',
      lines: [
        [[-8.1,12.9,-3.6],[-8.1,14,-3.6],0.05],
        [[-7.2,12.9,-3.6],[-7.2,14,-3.6],0.05],
        [[-6.3,12.9,-3.6],[-6.3,14,-3.6],0.05],
        [[-8.1,13.6,-3.6],[-6.3,13.6,-3.6],0.04]
      ]
    },
    { t: 'chimneys', at: [[7,-1,10.8,1,0.6,0],[-1,-1,10.8,1,0.6,0]] }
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
