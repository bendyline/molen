// Nishiyama Onsen Keiunkan: Keiunkan at Nishiyama Onsen, the hot spring inn said to date from 705: a long tan-walled inn on the river bank with dark galleries and shallow eaves on every storey, brown screens, stepped low roofs and a tall red-brown sign tower before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nishiyama_onsen_keiunkan',
  title: 'Nishiyama Onsen Keiunkan',
  anchor: [138.30609111,35.55465205],
  heading: 62.2415,
  description: 'Keiunkan at Nishiyama Onsen, the hot spring inn said to date from 705: a long tan-walled inn on the river bank with dark galleries and shallow eaves on every storey, brown screens, stepped low roofs and a tall red-brown sign tower before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b89c76', trim: '5a3c2c', base: '7a746a', roof: '6e6a64', glass: '2e3032', door: '4a3020' },
  mat: { wall: 'plaster_lime', base: 'stone_drywall', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-19.75,1.2999999999999998,21.5,14.6,0] },
      h: 15.5,
      floors: 5,
      face: { style: 'ribbon', h: 0.5, frame: '46342a', trim: 'b89c76' },
      cornice: 'eaves',
      corniceColor: '5a3c2c',
      base: { h: 1, color: '7a746a' },
      roof: { type: 'hip', rise: 1.8, over: 1.4, color: '6e6a64', cap: '57534e' }
    },
    {
      of: { rect: [-2.3,0.7999999999999998,13.4,14.4,0] },
      h: 12.4,
      floors: 4,
      face: { style: 'ribbon', h: 0.5, frame: '46342a', trim: 'b89c76' },
      cornice: 'eaves',
      corniceColor: '5a3c2c',
      base: { h: 1, color: '7a746a' },
      roof: { type: 'hip', rise: 1.8, over: 1.4, color: '6e6a64', cap: '57534e' }
    },
    {
      of: { rect: [16,-8,16.799999999999997,20,0] },
      h: 18.6,
      floors: 6,
      face: { style: 'ribbon', h: 0.5, frame: '46342a', trim: 'b89c76' },
      cornice: 'eaves',
      corniceColor: '5a3c2c',
      base: { h: 1, color: '7a746a' },
      roof: { type: 'hip', rise: 1.8, over: 1.4, color: '6e6a64', cap: '57534e' }
    },
    {
      of: { rect: [17.2,8.7,26.4,17.4,0] },
      h: 15.5,
      floors: 5,
      face: { style: 'ribbon', h: 0.5, frame: '46342a', trim: 'b89c76' },
      cornice: 'eaves',
      corniceColor: '5a3c2c',
      base: { h: 1, color: '7a746a' },
      roof: { type: 'hip', rise: 1.8, over: 1.4, color: '6e6a64', cap: '57534e' }
    },
    {
      of: { rect: [15.25,-7,13.5,10,0] },
      y: 18.6,
      h: 2.6,
      floors: 1,
      face: { style: 'ribbon', h: 0.5, frame: '46342a', trim: 'b89c76' },
      cornice: 'eaves',
      corniceColor: '5a3c2c',
      roof: { type: 'hip', rise: 1.4, over: 1.4, color: '6e6a64', cap: '57534e' }
    },
    {
      of: { rect: [-20,1,14,10,0] },
      y: 15.5,
      h: 2.6,
      floors: 1,
      face: { style: 'ribbon', h: 0.5, frame: '46342a', trim: 'b89c76' },
      cornice: 'eaves',
      corniceColor: '5a3c2c',
      roof: { type: 'hip', rise: 1.4, over: 1.4, color: '6e6a64', cap: '57534e' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, edges: [0], ys: [3.1,6.2,9.3,12.4], h: 0.22, out: 1.1, color: '6e6a64' },
    { t: 'bands', mass: 0, edges: [0], ys: [4.05,7.15,10.25,13.35], h: 0.16, out: 0.9, color: '5a3c2c' },
    { t: 'bands', mass: 1, edges: [0], ys: [3.1,6.2,9.3], h: 0.22, out: 1.1, color: '6e6a64' },
    { t: 'bands', mass: 1, edges: [0], ys: [4.05,7.15,10.25], h: 0.16, out: 0.9, color: '5a3c2c' },
    { t: 'bands', mass: 3, edges: [0,1], ys: [3.1,6.2,9.3,12.4], h: 0.22, out: 1.1, color: '6e6a64' },
    { t: 'bands', mass: 3, edges: [0,1], ys: [4.05,7.15,10.25,13.35], h: 0.16, out: 0.9, color: '5a3c2c' },
    {
      t: 'boxes',
      at: [[-27,4.15,9.45,5,1.75,0.14],[-20,4.15,9.45,5,1.75,0.14],[-13,4.15,9.45,5,1.75,0.14],[-27,7.25,9.45,5,1.75,0.14],[-20,7.25,9.45,5,1.75,0.14],[-13,7.25,9.45,5,1.75,0.14],[-27,10.350000000000001,9.45,5,1.75,0.14],[-20,10.350000000000001,9.45,5,1.75,0.14],[-13,10.350000000000001,9.45,5,1.75,0.14]],
      color: '8a5a38'
    },
    { t: 'box', at: [-5.5,0,11.6], size: [3.6,21.6,3], color: '5e342a' },
    { t: 'box', at: [-7.2,0,13.12], size: [0.25,21.6,0.12], color: '3e221c', near: 1 },
    { t: 'box', at: [-3.8,0,13.12], size: [0.25,21.6,0.12], color: '3e221c', near: 1 },
    {
      t: 'boxes',
      at: [[-5.5,18,13.14,1.9,2.4,0.1],[-5.5,14,13.14,1.9,2.4,0.1],[-5.5,10,13.14,1.9,2.4,0.1]],
      color: 'd8ccae'
    },
    {
      t: 'sheet',
      color: '4a3a32',
      faces: [
        [[-8,21.6,13.8],[-3,21.6,13.8],[-5.5,23.4,11.6]],
        [[-3,21.6,13.8],[-3,21.6,9.4],[-5.5,23.4,11.6]],
        [[-3,21.6,9.4],[-8,21.6,9.4],[-5.5,23.4,11.6]],
        [[-8,21.6,9.4],[-8,21.6,13.8],[-5.5,23.4,11.6]]
      ]
    }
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
