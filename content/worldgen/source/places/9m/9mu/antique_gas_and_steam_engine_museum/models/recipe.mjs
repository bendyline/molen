// Antique Gas and Steam Engine Museum: The museum blacksmith shop: vertical boards, a raised false front, an open double door and a horse weathervane.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'antique_gas_and_steam_engine_museum',
  title: 'Antique Gas and Steam Engine Museum',
  anchor: [-117.2541538,33.2280017],
  heading: 0.167565,
  description: 'The museum blacksmith shop: vertical boards, a raised false front, an open double door and a horse weathervane.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8a6246', trim: '9c7656', base: '6f5a48', roof: '6e6a66', glass: '2a2c2c', door: '5a3a2a' },
  mat: { wall: 'wood_vertical', roof: 'metal_painted' },
  masses: [
    {
      of: { ring: [[9,-5.2],[-10,-5.2],[-10,8.3],[9,8.3]] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 5.5, w: 1.1, h: 0.3, sillAt: 0.4, frame: 'd8d2c4' },
      faces: { "2": 'blank' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 17, dir: 90, over: 0.4 }
    },
    {
      of: { ring: [[12,-8.3],[2.4,-8.3],[2.4,8.3],[12,8.3]] },
      h: 3.4,
      floors: 1,
      y: 0.02,
      face: { style: 'cottage', bay: 5, w: 1, h: 0.35, sillAt: 0.4 },
      faces: { "2": 'blank' },
      base: false,
      roof: { type: 'shed', pitch: 9, down: 0, over: 0.3 }
    },
    {
      of: { ring: [[-10,-5.2],[-12.6,-5.2],[-12.6,8.3],[-10,8.3]] },
      h: 3.3,
      floors: 1,
      y: 0.02,
      face: 'blank',
      base: false,
      roof: { type: 'shed', pitch: 12, down: 180, over: 0.3 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall', color: '8a6246', at: [[-0.5,0,8.5,9.6,8,0.3]] },
    { t: 'boxes', slot: 'wall', color: '8a6246', at: [[-7.75,0,8.48,4.9,5.1,0.24],[6.55,0,8.48,4.5,5.1,0.24]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5a3a2a',
      at: [[-0.5,8,8.5,10,0.22,0.42],[-7.75,5.1,8.48,4.9,0.18,0.36],[6.55,5.1,8.48,4.5,0.18,0.36]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9c7656',
      at: [[-10,0,8.67,0.09,5.1,0.06],[-9.38,0,8.67,0.09,5.1,0.06],[-8.76,0,8.67,0.09,5.1,0.06],[-8.14,0,8.67,0.09,5.1,0.06],[-7.52,0,8.67,0.09,5.1,0.06],[-6.9,0,8.67,0.09,5.1,0.06],[-6.28,0,8.67,0.09,5.1,0.06],[-5.66,0,8.67,0.09,5.1,0.06],[-5.04,0,8.67,0.09,8,0.06],[-4.42,0,8.67,0.09,8,0.06],[-3.8,0,8.67,0.09,8,0.06],[3.02,0,8.67,0.09,8,0.06],[3.64,0,8.67,0.09,8,0.06],[4.26,0,8.67,0.09,8,0.06],[4.88,0,8.67,0.09,5.1,0.06],[5.5,0,8.67,0.09,5.1,0.06],[6.12,0,8.67,0.09,5.1,0.06],[6.74,0,8.67,0.09,5.1,0.06],[7.36,0,8.67,0.09,5.1,0.06],[7.98,0,8.67,0.09,5.1,0.06],[8.6,0,8.67,0.09,5.1,0.06]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9c7656',
      at: [[-3.4,4.5,8.69,0.09,3.5,0.06],[-2.78,4.5,8.69,0.09,3.5,0.06],[-2.16,4.5,8.69,0.09,3.5,0.06],[-1.54,4.5,8.69,0.09,3.5,0.06],[-0.92,4.5,8.69,0.09,3.5,0.06],[-0.3,4.5,8.69,0.09,3.5,0.06],[0.32,4.5,8.69,0.09,3.5,0.06],[0.94,4.5,8.69,0.09,3.5,0.06],[1.56,4.5,8.69,0.09,3.5,0.06],[2.18,4.5,8.69,0.09,3.5,0.06]],
      near: 2
    },
    { t: 'boxes', slot: 'trim', color: '1d1916', at: [[-0.5,0,8.7,4.6,3.9,0.08]] },
    { t: 'boxes', slot: 'door', color: '5a3a2a', at: [[-4,0,8.8,2.2,3.9,0.14],[3,0,8.8,2.2,3.9,0.14]] },
    {
      t: 'rods',
      color: '9c7656',
      near: 1,
      lines: [
        [[-5,0.2,8.92],[-3,3.7,8.92],0.08],
        [[-3,0.2,8.92],[-5,3.7,8.92],0.08],
        [[2,0.2,8.92],[4,3.7,8.92],0.08],
        [[4,0.2,8.92],[2,3.7,8.92],0.08]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'e6dfcc', at: [[-0.5,5.7,8.8,6,1.15,0.12]] },
    { t: 'boxes', slot: 'trim', color: '7c2a22', at: [[-7.8,3.6,8.75,3.6,0.8,0.1]], near: 1 },
    {
      t: 'rods',
      color: '1c1a18',
      lines: [
        [[-0.5,8.2,8.5],[-0.5,9.1,8.5],0.04],
        [[-1.1,9.35,8.5],[0,9.35,8.5],0.17],
        [[0,9.35,8.5],[0.35,9.85,8.5],0.11],
        [[0.35,9.85,8.5],[0.65,9.7,8.5],0.07],
        [[-1,9.35,8.5],[-1.25,8.85,8.5],0.06],
        [[-0.75,9.35,8.5],[-0.7,8.85,8.5],0.06],
        [[-0.1,9.35,8.5],[0.2,8.9,8.5],0.06],
        [[-1.1,9.4,8.5],[-1.55,9.15,8.5],0.05]
      ]
    },
    { t: 'boxes', slot: 'roof', color: '6e6a66', at: [[9.4,3.2,10.1,6,0.18,3.4]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5a3a2a',
      at: [[6.6,0,11.6,0.22,3.2,0.22],[12.2,0,11.6,0.22,3.2,0.22],[9,0.9,11,3,0.15,1],[7.8,0,11,0.15,0.9,0.8],[10.2,0,11,0.15,0.9,0.8]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e8e6e0',
      at: [[0.4,0.95,11.2,2.6,0.14,0.4],[-0.6,0,11.2,0.12,0.95,0.5],[1.4,0,11.2,0.12,0.95,0.5]],
      near: 1
    },
    { t: 'sign', at: [-0.5,8.91], deg: 0, y: 5.95, h: 0.68, text: 'BLACKSMITH', color: '2a2420', w: 5.6, weight: 0.19 },
    { t: 'sign', at: [-7.8,8.85], deg: 0, y: 3.82, h: 0.36, text: 'BLACKSMITHS SHOP', color: 'e8e2d0', w: 3.4 }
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
