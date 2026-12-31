// Kansas City Power and Light Building: A buff stone Art Deco tower with strong vertical piers, stepped setbacks and a glazed lantern crown; its west side is a blank windowless wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kansas_city_power_and_light_building',
  title: 'Kansas City Power and Light Building',
  anchor: [-94.58471723,39.09755591],
  heading: -87.138,
  description: 'A buff stone Art Deco tower with strong vertical piers, stepped setbacks and a glazed lantern crown; its west side is a blank windowless wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-19.92,15.72],[19.95,15.12],[19.56,-15.95],[-20.31,-15.34]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd3c29e', trim: 'e2d5b6', roof: '8d877b', base: '4d4a46', glass: '333d45', door: '30302e', wall2: 'cbb891' },
  mat: { wall: 'stone_limestone', wall2: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 74,
      floors: [8,6,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5,3.5],
      face: {
        bay: 3.1,
        w: 1.5,
        h: 0.66,
        lights: [2,1],
        surround: 'none',
        sill: false,
        rows: { "0": { style: 'shop', bay: 5.6, w: 4.2 }, "1": { head: 'round', h: 0.8 } }
      },
      faces: { "2": 'blank' },
      pilasters: { bay: 3.1, w: 0.7, d: 0.28, y: 14, caps: false, under: -1.5, edges: [0,1,3] },
      base: { h: 1.4 },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [1,0,29,27,0] },
      y: 74,
      h: 25,
      floors: 7,
      face: { bay: 2.9, w: 1.4, h: 0.68, surround: 'none', sill: false },
      pilasters: { bay: 2.9, w: 0.75, d: 0.35, caps: false, under: -2 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [1,0,22,21,0] },
      y: 99,
      h: 13,
      floors: 3,
      face: { bay: 2.6, w: 1.3, h: 0.7, surround: 'none', sill: false },
      pilasters: { bay: 2.6, w: 0.8, d: 0.5, caps: false, under: -2.6 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [1,0,17,16,0] },
      y: 112,
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 2.6, w: 1.4, h: 0.72 },
      pilasters: { bay: 2.6, w: 0.8, d: 0.6, caps: false, under: -2.4 },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { circle: [1,0,6.4,8,22.5] },
      y: 121,
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 2.2, w: 1.4, h: 0.75 },
      pilasters: { bay: 2.4, w: 0.7, d: 0.6, caps: false, under: -2.4 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [1,0],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'd8c8a4',
      layers: [[129,5.2],[131,5.2],[131,4.2],[135,4.2],[135,3.2],[137,3.2]]
    },
    {
      t: 'turned',
      at: [1,0],
      n: 12,
      slot: 'glass',
      color: 'c98f7a',
      layers: [[137,2.7],[143,2.3],[145.5,1.2],[147,0.2]]
    },
    {
      t: 'rods',
      near: 1,
      color: 'b9a98a',
      lines: [
        [[4,137,0],[3.2,144.5,0],0.22],
        [[3.121320343559643,137,2.1213203435596424],[2.555634918610405,144.5,1.5556349186104046],0.22],
        [[1.0000000000000002,137,3],[1.0000000000000002,144.5,2.2],0.22],
        [[-1.1213203435596424,137,2.121320343559643],[-0.5556349186104046,144.5,1.5556349186104048],0.22],
        [[-2,137,3.6739403974420594e-16],[-1.2000000000000002,144.5,2.6942229581241775e-16],0.22],
        [[-1.1213203435596428,137,-2.1213203435596424],[-0.555634918610405,144.5,-1.5556349186104046],0.22],
        [[0.9999999999999994,137,-3],[0.9999999999999996,144.5,-2.2],0.22],
        [[3.121320343559642,137,-2.121320343559643],[2.555634918610404,144.5,-1.555634918610405],0.22]
      ]
    },
    { t: 'box', at: [-10,98,13.6], size: [1.1,3.4,0.9], slot: 'trim' },
    { t: 'box', at: [-4.5,98,13.6], size: [1.1,3.4,0.9], slot: 'trim' },
    { t: 'box', at: [1,98,13.6], size: [1.1,3.4,0.9], slot: 'trim' },
    { t: 'box', at: [6.5,98,13.6], size: [1.1,3.4,0.9], slot: 'trim' },
    { t: 'box', at: [12,98,13.6], size: [1.1,3.4,0.9], slot: 'trim' },
    { t: 'box', at: [-10,98,-13.6], size: [1.1,3.4,0.9], slot: 'trim' },
    { t: 'box', at: [-4.5,98,-13.6], size: [1.1,3.4,0.9], slot: 'trim' },
    { t: 'box', at: [1,98,-13.6], size: [1.1,3.4,0.9], slot: 'trim' },
    { t: 'box', at: [6.5,98,-13.6], size: [1.1,3.4,0.9], slot: 'trim' },
    { t: 'box', at: [12,98,-13.6], size: [1.1,3.4,0.9], slot: 'trim' },
    { t: 'door', edge: 0, w: 5, h: 6, head: 'round', surround: 'arch' }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
