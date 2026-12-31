// Abbey Theatre: Ireland's national theatre, rebuilt in 1966 as a plain grey-brown brick box with a tall stage tower; a pale stone portico of 1991 stands at the entrance, with a glazed bar over an open porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abbey_theatre',
  title: 'Abbey Theatre',
  anchor: [-6.2571216,53.3485419],
  heading: 0.255872,
  description: 'Ireland\'s national theatre, rebuilt in 1966 as a plain grey-brown brick box with a tall stage tower; a pale stone portico of 1991 stands at the entrance, with a glazed bar over an open porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: '8b8378', wall2: 'cbbfab', roof: '7d7f7f', trim: 'd8cdb9', base: '6f6a62', glass: '3a3f42', door: '2c2f31' },
  mat: { wall: 'brick', wall2: 'stone_granite', roof: 'membrane', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[18.8,15.6],[18.8,-16.1],[-18.6,-16.1],[-18.6,16.1]] },
      h: 11.6,
      floors: [3.6,8],
      face: 'blank',
      faces: {
        "1": {
          none: false,
          bay: 4.1,
          w: 3,
          h: 0.6,
          sillAt: 0.14,
          lights: [3,1],
          surround: 'none',
          rows: { "1": { none: true, h: 0.01, w: 0.01 } }
        }
      },
      base: { h: 0.5, out: 0.06 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [6.4,-0.5,19,22,0] },
      h: 19.5,
      floors: 1,
      face: 'blank',
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-10.6,0,9.6,22,0] },
      h: 14.4,
      floors: 1,
      face: 'blank',
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-20.1,0.05,3,12.1,0] },
      y: 4.3,
      h: 4.1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'relief', mass: 3, edge: 3, y: 0.35, w: 11.6, h: 3.4, d: 0.04, slot: 'glass', color: '4a3a30' },
    { t: 'relief', mass: 3, edge: 2, y: 0.35, w: 2.6, h: 3.4, d: 0.04, slot: 'glass', color: '4a3a30' },
    { t: 'relief', mass: 3, edge: 0, y: 0.35, w: 2.6, h: 3.4, d: 0.04, slot: 'glass', color: '4a3a30' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'cbbfab',
      at: [[-21.75,0,-5.98,0.75,8.4,0.62],[-21.75,0,-2.9700000000000006,0.75,8.4,0.62],[-21.75,0,0.03999999999999915,0.75,8.4,0.62],[-21.75,0,3.049999999999999,0.75,8.4,0.62],[-21.75,0,6.059999999999999,0.75,8.4,0.62],[-21.75,3.9,0.04,0.7,0.6,12.6],[-21.75,8.4,0.04,0.8,0.95,12.75],[-20.1,8.42,0.04,3.2,0.5,12.7],[-19.05,0,-6.02,0.7,8.4,0.5],[-19.05,0,6.1,0.7,8.4,0.5],[-20.3,8.42,-6.02,2.6,0.9,0.5],[-20.3,8.42,6.1,2.6,0.9,0.5]]
    },
    {
      t: 'rods',
      near: 2,
      color: 'e6e6e2',
      lines: [
        [[-21.7,4.5,-4.475],[-21.7,8.4,-4.475],0.04],
        [[-21.7,5.7,-5.675],[-21.7,5.7,-3.2749999999999995],0.04],
        [[-21.7,7,-5.675],[-21.7,7,-3.2749999999999995],0.035],
        [[-21.7,4.5,-1.4649999999999999],[-21.7,8.4,-1.4649999999999999],0.04],
        [[-21.7,5.7,-2.665],[-21.7,5.7,-0.2649999999999999],0.04],
        [[-21.7,7,-2.665],[-21.7,7,-0.2649999999999999],0.035],
        [[-21.7,4.5,1.545],[-21.7,8.4,1.545],0.04],
        [[-21.7,5.7,0.345],[-21.7,5.7,2.745],0.04],
        [[-21.7,7,0.345],[-21.7,7,2.745],0.035],
        [[-21.7,4.5,4.555],[-21.7,8.4,4.555],0.04],
        [[-21.7,5.7,3.3549999999999995],[-21.7,5.7,5.755],0.04],
        [[-21.7,7,3.3549999999999995],[-21.7,7,5.755],0.035]
      ]
    },
    { t: 'box', at: [-22.2,4,0.04], size: [0.12,0.42,6.4], color: '3f78c9', slot: 'trim' },
    { t: 'door', mass: 0, edge: 2, x: 14.6, w: 2.4, h: 2.6, surround: 'none', lights: [2,1], color: '8a3a2c' },
    { t: 'door', mass: 0, edge: 2, x: 17.6, w: 2.4, h: 2.6, surround: 'none', lights: [2,1], color: '8a3a2c' },
    { t: 'relief', mass: 0, edge: 1, y: 3.7, w: 36.6, h: 0.5, d: 0.5, color: 'cbbfab' },
    { t: 'sign', at: [-22.3,0.04], deg: 90, y: 4.07, h: 0.29, text: 'THE ABBEY THEATRE', color: 'eef4ff', w: 6 }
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
