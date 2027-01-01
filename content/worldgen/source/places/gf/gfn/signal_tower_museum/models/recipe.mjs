// Signal Tower Museum: The signal tower of 1813 in Arbroath, shore station of the Bell Rock lighthouse: a white round tower with string courses and a corbelled battlement, a mast with a red ball on an iron cone, and in front of it a white two-storey house with slate roofs and rows of chimney pots.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'signal_tower_museum',
  title: 'Signal Tower Museum',
  anchor: [-2.5863751,56.55462427],
  heading: -58.671,
  description: 'The signal tower of 1813 in Arbroath, shore station of the Bell Rock lighthouse: a white round tower with string courses and a corbelled battlement, a mast with a red ball on an iron cone, and in front of it a white two-storey house with slate roofs and rows of chimney pots.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  bury: 1,
  tone: { wall: 'edecea', trim: 'e2e0da', roof: '5f686f', base: 'cfccc4', glass: '3a4247', door: '8e3b36' },
  mat: { wall: 'plaster_lime', trim: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.1,1,26.8,10.3,0] },
      h: 5.6,
      floors: [2.9,2.7],
      face: { bay: 3.7, n: 7, w: 1, h: 0.54, lights: [2,2], surround: 'none', frame: '9a3f38' },
      faces: { "1": { bay: 4.6, n: 2, w: 1, h: 0.54, lights: [2,2], surround: 'none', frame: '9a3f38' }, "3": 'blank' },
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.3 }
    },
    {
      of: { circle: [0,-2.7,4.15,20,0] },
      h: 3.4,
      floors: 1,
      face: { bay: 3, w: 0.9, h: 0.5, lights: [2,2], surround: 'none', frame: '9a3f38' },
      cornice: 'simple',
      roof: { type: 'flat', color: '7d868c' }
    },
    { of: { circle: [0,-2.7,2.62,20,0] }, h: 13.8, floors: 1, face: 'blank', cornice: 'none', roof: { type: 'none' } },
    {
      of: { circle: [0,-2.7,3.02,20,0] },
      y: 13.8,
      h: 1.1,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', crenel: { w: 0.55, gap: 0.4, h: 0.65 }, parapet: 0.35, color: '9a9c98' }
    }
  ],
  parts: [
    { t: 'turned', at: [0,-2.7], slot: 'trim', color: 'e8e6e0', n: 20, layers: [[13,2.63],[13.8,3.03]] },
    {
      t: 'turned',
      near: 1,
      at: [0,-2.7],
      slot: 'trim',
      color: 'd9d6ce',
      n: 20,
      layers: [[7.9,2.66],[7.98,2.82],[8.14,2.82],[8.200000000000001,2.66]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0,-2.7],
      slot: 'trim',
      color: 'd9d6ce',
      n: 20,
      layers: [[11.4,2.66],[11.48,2.82],[11.64,2.82],[11.700000000000001,2.66]]
    },
    { t: 'box', near: 1, slot: 'glass', color: '3a4247', at: [0,8.6,-0.1], size: [0.12,1.5,0.8], deg: 90 },
    { t: 'box', near: 1, slot: 'glass', color: '3a4247', at: [0,12,-0.1], size: [0.12,0.7,0.8], deg: 90 },
    { t: 'box', near: 1, slot: 'glass', color: '3a4247', at: [0,5,-0.1], size: [0.12,1.4,0.8], deg: 90 },
    { t: 'box', near: 1, slot: 'glass', color: '3a4247', at: [-2.25,8.6,-4], size: [0.12,1.5,0.8], deg: 210 },
    { t: 'box', near: 1, slot: 'glass', color: '3a4247', at: [-2.25,12,-4], size: [0.12,0.7,0.8], deg: 210 },
    { t: 'box', near: 1, slot: 'glass', color: '3a4247', at: [-2.25,5,-4], size: [0.12,1.4,0.8], deg: 210 },
    { t: 'box', near: 1, slot: 'glass', color: '3a4247', at: [2.25,8.6,-4], size: [0.12,1.5,0.8], deg: 330 },
    { t: 'box', near: 1, slot: 'glass', color: '3a4247', at: [2.25,12,-4], size: [0.12,0.7,0.8], deg: 330 },
    { t: 'box', near: 1, slot: 'glass', color: '3a4247', at: [2.25,5,-4], size: [0.12,1.4,0.8], deg: 330 },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'd9d6ce',
      at: [[0,8.44,-0.06,0.14,0.15,1.15,90],[0,10.1,-0.06,0.14,0.16,1.1,90]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'd9d6ce',
      at: [[0,4.84,-0.06,0.14,0.15,1.15,90],[0,6.5,-0.06,0.14,0.16,1.1,90]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'd9d6ce',
      at: [[-2.29,8.44,-4.02,0.14,0.15,1.15,210],[-2.29,10.1,-4.02,0.14,0.16,1.1,210]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'd9d6ce',
      at: [[-2.29,4.84,-4.02,0.14,0.15,1.15,210],[-2.29,6.5,-4.02,0.14,0.16,1.1,210]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'd9d6ce',
      at: [[2.29,8.44,-4.02,0.14,0.15,1.15,330],[2.29,10.1,-4.02,0.14,0.16,1.1,330]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'd9d6ce',
      at: [[2.29,4.84,-4.02,0.14,0.15,1.15,330],[2.29,6.5,-4.02,0.14,0.16,1.1,330]]
    },
    { t: 'rods', slot: 'trim', color: '4b4f52', lines: [[[0,14.9,-2.7],[0,22.6,-2.7],0.07]] },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '9aa6a6',
      lines: [
        [[2.1,15.2,-2.7],[0,18.1,-2.7],0.05],
        [[1.05,15.2,-0.88],[0,18.1,-2.7],0.05],
        [[-1.05,15.2,-0.88],[0,18.1,-2.7],0.05],
        [[-2.1,15.2,-2.7],[0,18.1,-2.7],0.05],
        [[-1.05,15.2,-4.52],[0,18.1,-2.7],0.05],
        [[1.05,15.2,-4.52],[0,18.1,-2.7],0.05]
      ]
    },
    {
      t: 'turned',
      at: [0,-2.7],
      slot: 'door',
      color: 'b3322c',
      n: 10,
      layers: [[18.2,0.1],[18.4,0.42],[18.75,0.56],[19.1,0.42],[19.3,0.1]]
    },
    { t: 'box', near: 2, slot: 'trim', color: '4b4f52', at: [0,21.7,-2.7], size: [1,0.06,0.06] },
    { t: 'box', slot: 'wall', color: 'e6e4df', at: [-9.6,6,1], size: [1.1,4,3.4] },
    {
      t: 'boxes',
      near: 1,
      slot: 'roof',
      color: 'c98a5a',
      at: [[-9.6,10,-0.4099999999999999,0.26,0.6,0.26,0],[-9.6,10,0.06000000000000005,0.26,0.6,0.26,0],[-9.6,10,0.53,0.26,0.6,0.26,0],[-9.6,10,1,0.26,0.6,0.26,0],[-9.6,10,1.47,0.26,0.6,0.26,0],[-9.6,10,1.94,0.26,0.6,0.26,0],[-9.6,10,2.41,0.26,0.6,0.26,0]]
    },
    { t: 'box', slot: 'wall', color: 'e6e4df', at: [9.4,6,1], size: [1.1,4,3.4] },
    {
      t: 'boxes',
      near: 1,
      slot: 'roof',
      color: 'c98a5a',
      at: [[9.4,10,-0.4099999999999999,0.26,0.6,0.26,0],[9.4,10,0.06000000000000005,0.26,0.6,0.26,0],[9.4,10,0.53,0.26,0.6,0.26,0],[9.4,10,1,0.26,0.6,0.26,0],[9.4,10,1.47,0.26,0.6,0.26,0],[9.4,10,1.94,0.26,0.6,0.26,0],[9.4,10,2.41,0.26,0.6,0.26,0]]
    },
    { t: 'box', slot: 'wall', color: 'e6e4df', at: [-3.7,6,1.4], size: [0.9,3.7,1.6] },
    {
      t: 'boxes',
      near: 1,
      slot: 'roof',
      color: 'c98a5a',
      at: [[-3.7,9.7,0.9299999999999999,0.26,0.6,0.26,0],[-3.7,9.7,1.4,0.26,0.6,0.26,0],[-3.7,9.7,1.8699999999999999,0.26,0.6,0.26,0]]
    },
    { t: 'box', slot: 'wall', color: 'e6e4df', at: [3.6,6,1.4], size: [0.9,3.7,1.6] },
    {
      t: 'boxes',
      near: 1,
      slot: 'roof',
      color: 'c98a5a',
      at: [[3.6,9.7,0.9299999999999999,0.26,0.6,0.26,0],[3.6,9.7,1.4,0.26,0.6,0.26,0],[3.6,9.7,1.8699999999999999,0.26,0.6,0.26,0]]
    },
    { t: 'door', near: 1, mass: 0, edge: 1, w: 1, h: 2.1, color: '8e3b36' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
