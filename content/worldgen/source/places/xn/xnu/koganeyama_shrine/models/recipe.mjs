// Koganeyama Shrine: Koganeyama Shrine at Wakuya: a worship hall of unpainted dark wood under a swept grey metal roof with a porch, red and white bell ropes and a railed step, wooden lanterns in front and the small fenced main sanctuary behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'koganeyama_shrine',
  title: 'Koganeyama Shrine',
  anchor: [141.13904383,38.55985473],
  heading: 52,
  description: 'Koganeyama Shrine at Wakuya: a worship hall of unpainted dark wood under a swept grey metal roof with a porch, red and white bell ropes and a railed step, wooden lanterns in front and the small fenced main sanctuary behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'jp',
  ground: false,
  tone: { wall: '74614c', roof: '767b84', trim: '54432f', base: '8e887c', glass: '241a12', door: '43321f' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam', base: 'stone_drywall' },
  masses: [
    { of: { rect: [0,0,9,7.4,0] }, h: 1, floors: 1, face: 'blank', slot: 'base', base: false, roof: { type: 'flat' } },
    {
      of: { rect: [0,-0.3,7.6,5.8,0] },
      y: 1,
      h: 3.3,
      floors: 1,
      face: { style: 'shoji', bay: 2.1, w: 1.7, h: 0.6, sillAt: 0.06, frame: '3a2c1e', trim: '3a2c1e', glass: '241a12' },
      base: false,
      cornice: 'band',
      corniceColor: '54432f',
      corniceScale: 1.6,
      roof: {
        type: 'irimoya',
        over: 1.5,
        lift: 0.6,
        gableColor: '74614c',
        rafters: '54432f',
        brackets: false,
        color: '767b84',
        cap: '4a4e56',
        rise: 2.9
      }
    },
    {
      of: { rect: [0,-9,4.2,3.6,0] },
      h: 2.8,
      floors: 1,
      face: 'blank',
      base: { h: 1, out: 0.3, color: '8e887c' },
      roof: { type: 'gable', rise: 1.8, over: 0.9, gableColor: '74614c', color: '5a5c62' }
    }
  ],
  parts: [
    { t: 'boxes', color: '54432f', at: [[-1.9,0,5,0.3,3.4,0.3,0],[1.9,0,5,0.3,3.4,0.3,0],[0,3.2,5,4.3,0.3,0.26,0]] },
    { t: 'sheet', color: '767b84', faces: [[[-2.6,3.55,5.7],[2.6,3.55,5.7],[2.4,4.55,3],[-2.4,4.55,3]]] },
    { t: 'boxes', color: 'b7342a', at: [[-0.55,1.6,5.05,0.12,1.6,0.1,0],[0.15,1.6,5.05,0.12,1.6,0.1,0]] },
    { t: 'boxes', color: 'e8e4da', at: [[-0.2,1.6,5.05,0.12,1.6,0.1,0],[0.5,1.6,5.05,0.12,1.6,0.1,0]] },
    { t: 'balustrade', mass: 0, edges: [0,1,3], y: 1, h: 0.7, out: -0.1, color: '8a7458' },
    { t: 'door', mass: 1, edge: 0, w: 2.2, h: 2.5, color: '2c2015', surround: 'flat' },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 3.2, h: 1, out: 0.3 },
    { t: 'finial', at: [0,-0.3], y: 7.2, h: 0.5, kind: 'ball', color: 'c9a548' },
    { t: 'box', at: [-4.6,0,9], size: [0.22,2.2,0.22], color: '54432f' },
    { t: 'box', at: [-4.6,2.2,9], size: [0.6,0.55,0.6], color: '6b5a42' },
    { t: 'turned', at: [-4.6,9], color: '33352f', layers: [[2.75,0.65],[2.9,0.42],[3.15,0.06]] },
    { t: 'box', at: [4.6,0,9], size: [0.22,2.2,0.22], color: '54432f' },
    { t: 'box', at: [4.6,2.2,9], size: [0.6,0.55,0.6], color: '6b5a42' },
    { t: 'turned', at: [4.6,9], color: '33352f', layers: [[2.75,0.65],[2.9,0.42],[3.15,0.06]] },
    { t: 'box', at: [-2.9,0,6.4], size: [0.22,2.2,0.22], color: '54432f' },
    { t: 'box', at: [-2.9,2.2,6.4], size: [0.6,0.55,0.6], color: '6b5a42' },
    { t: 'turned', at: [-2.9,6.4], color: '33352f', layers: [[2.75,0.65],[2.9,0.42],[3.15,0.06]] },
    { t: 'box', at: [2.9,0,6.4], size: [0.22,2.2,0.22], color: '54432f' },
    { t: 'box', at: [2.9,2.2,6.4], size: [0.6,0.55,0.6], color: '6b5a42' },
    { t: 'turned', at: [2.9,6.4], color: '33352f', layers: [[2.75,0.65],[2.9,0.42],[3.15,0.06]] },
    {
      t: 'boxes',
      color: '8a7254',
      at: [[-4.4,0,-11.9,0.12,1.5,0.12,0],[-3.8500000000000005,0,-11.9,0.12,1.5,0.12,0],[-3.3000000000000007,0,-11.9,0.12,1.5,0.12,0],[-2.750000000000001,0,-11.9,0.12,1.5,0.12,0],[-2.200000000000001,0,-11.9,0.12,1.5,0.12,0],[-1.650000000000001,0,-11.9,0.12,1.5,0.12,0],[-1.100000000000001,0,-11.9,0.12,1.5,0.12,0],[-0.5500000000000009,0,-11.9,0.12,1.5,0.12,0],[-8.881784197001252e-16,0,-11.9,0.12,1.5,0.12,0],[0.5499999999999992,0,-11.9,0.12,1.5,0.12,0],[1.0999999999999992,0,-11.9,0.12,1.5,0.12,0],[1.6499999999999992,0,-11.9,0.12,1.5,0.12,0],[2.1999999999999993,0,-11.9,0.12,1.5,0.12,0],[2.749999999999999,0,-11.9,0.12,1.5,0.12,0],[3.299999999999999,0,-11.9,0.12,1.5,0.12,0],[3.8499999999999988,0,-11.9,0.12,1.5,0.12,0],[4.399999999999999,0,-11.9,0.12,1.5,0.12,0],[-4.4,0,-11.35,0.12,1.5,0.12,0],[4.4,0,-11.35,0.12,1.5,0.12,0],[-4.4,0,-10.799999999999999,0.12,1.5,0.12,0],[4.4,0,-10.799999999999999,0.12,1.5,0.12,0],[-4.4,0,-10.249999999999998,0.12,1.5,0.12,0],[4.4,0,-10.249999999999998,0.12,1.5,0.12,0],[-4.4,0,-9.699999999999998,0.12,1.5,0.12,0],[4.4,0,-9.699999999999998,0.12,1.5,0.12,0],[-4.4,0,-9.149999999999997,0.12,1.5,0.12,0],[4.4,0,-9.149999999999997,0.12,1.5,0.12,0],[-4.4,0,-8.599999999999996,0.12,1.5,0.12,0],[4.4,0,-8.599999999999996,0.12,1.5,0.12,0],[-4.4,0,-8.049999999999995,0.12,1.5,0.12,0],[4.4,0,-8.049999999999995,0.12,1.5,0.12,0],[-4.4,0,-7.499999999999996,0.12,1.5,0.12,0],[4.4,0,-7.499999999999996,0.12,1.5,0.12,0],[-4.4,0,-6.949999999999996,0.12,1.5,0.12,0],[4.4,0,-6.949999999999996,0.12,1.5,0.12,0],[-4.4,0,-6.399999999999996,0.12,1.5,0.12,0],[4.4,0,-6.399999999999996,0.12,1.5,0.12,0],[-4.4,0,-5.849999999999996,0.12,1.5,0.12,0],[4.4,0,-5.849999999999996,0.12,1.5,0.12,0],[-4.4,0,-5.299999999999996,0.12,1.5,0.12,0],[4.4,0,-5.299999999999996,0.12,1.5,0.12,0],[0,1.15,-11.9,9,0.12,0.16,0],[-4.4,1.15,-8.4,0.16,0.12,6.9,0],[4.4,1.15,-8.4,0.16,0.12,6.9,0]]
    }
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
