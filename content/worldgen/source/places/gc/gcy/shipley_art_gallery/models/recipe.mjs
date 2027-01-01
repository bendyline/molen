// Shipley Art Gallery: The Shipley Art Gallery in Gateshead, an Edwardian baroque gallery of weathered buff stone: a projecting entrance with two heavy end piers carrying seated statues, four columns between them, a balustraded parapet and lower windowed wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shipley_art_gallery',
  title: 'Shipley Art Gallery',
  anchor: [-1.60051593,54.94995485],
  heading: -45,
  description: 'The Shipley Art Gallery in Gateshead, an Edwardian baroque gallery of weathered buff stone: a projecting entrance with two heavy end piers carrying seated statues, four columns between them, a balustraded parapet and lower windowed wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-15.92,6.36],[-11.91,6.24],[-12.03,19.94],[6.03,18.36],[6.03,13.51],[16.21,12.06],[16.21,6.24],[21.43,5.88],[20.94,-7.22],[15.73,-6.86],[15.25,-15.1],[6.51,-14.14],[6.51,-20.92],[-21.13,-20.44],[-21.74,-7.22],[-15.8,-7.34]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 7,
  tone: { wall: '9d9078', trim: 'b4a78d', roof: '6a6862', base: '82776a', glass: '2c3840', door: '33261c' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', base: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 6.8,
      floors: 1,
      face: { style: 'georgian', bay: 3.6, w: 1.4, h: 0.5, sillAt: 0.24, surround: 'flat' },
      faces: { "12": 'blank', "13": 'blank' },
      base: { h: 1.1, out: 0.14 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-1,-1,24,24,0] },
      y: 6.8,
      h: 1.8,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20 }
    },
    {
      of: { rect: [19.4,-0.65,6.4,14.6,-2] },
      y: 0.02,
      h: 9,
      floors: 1,
      face: 'blank',
      base: { h: 1.1, out: 0.14 },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 7.3, d: -0.12, near: 1 },
    { t: 'balustrade', mass: 2, edges: [1], kind: 'stone', y: 9.4, d: -0.12 },
    { t: 'box', at: [23.1,0,-5.9], size: [1.8,9.4,3], color: 'a3957c' },
    { t: 'box', near: 2, at: [23.14,1.6,-5.9], size: [1.9,0.16,3.1], color: '82776a' },
    { t: 'box', near: 2, at: [23.14,2.8,-5.9], size: [1.9,0.16,3.1], color: '82776a' },
    { t: 'box', near: 2, at: [23.14,4,-5.9], size: [1.9,0.16,3.1], color: '82776a' },
    { t: 'box', near: 2, at: [23.14,5.2,-5.9], size: [1.9,0.16,3.1], color: '82776a' },
    { t: 'box', near: 2, at: [23.14,6.4,-5.9], size: [1.9,0.16,3.1], color: '82776a' },
    { t: 'box', at: [23.1,9.4,-5.9], size: [2.1,0.45,3.3], color: 'b4a78d' },
    { t: 'box', at: [22.9,9.85,-5.9], size: [1.5,1.2,2], color: '9d9078' },
    {
      t: 'statue',
      at: [22.9,-5.9],
      y: 11.05,
      h: 2.4,
      pose: 'sit',
      seat: false,
      pedestal: [0,0],
      deg: 90,
      color: '7d7464',
      wear: 'robe'
    },
    { t: 'box', at: [23.1,0,4.6], size: [1.8,9.4,3], color: 'a3957c' },
    { t: 'box', near: 2, at: [23.14,1.6,4.6], size: [1.9,0.16,3.1], color: '82776a' },
    { t: 'box', near: 2, at: [23.14,2.8,4.6], size: [1.9,0.16,3.1], color: '82776a' },
    { t: 'box', near: 2, at: [23.14,4,4.6], size: [1.9,0.16,3.1], color: '82776a' },
    { t: 'box', near: 2, at: [23.14,5.2,4.6], size: [1.9,0.16,3.1], color: '82776a' },
    { t: 'box', near: 2, at: [23.14,6.4,4.6], size: [1.9,0.16,3.1], color: '82776a' },
    { t: 'box', at: [23.1,9.4,4.6], size: [2.1,0.45,3.3], color: 'b4a78d' },
    { t: 'box', at: [22.9,9.85,4.6], size: [1.5,1.2,2], color: '9d9078' },
    {
      t: 'statue',
      at: [22.9,4.6],
      y: 11.05,
      h: 2.4,
      pose: 'sit',
      seat: false,
      pedestal: [0,0],
      deg: 90,
      color: '7d7464',
      wear: 'robe'
    },
    { t: 'column', at: [23.3,-3.15], y: 1.1, h: 5.8, r: 0.36, order: 'ionic' },
    { t: 'column', at: [23.3,-1.45], y: 1.1, h: 5.8, r: 0.36, order: 'ionic' },
    { t: 'column', at: [23.3,0.45], y: 1.1, h: 5.8, r: 0.36, order: 'ionic' },
    { t: 'column', at: [23.3,2.15], y: 1.1, h: 5.8, r: 0.36, order: 'ionic' },
    { t: 'box', at: [23.2,6.9,-0.65], size: [1.6,1.3,7.7], color: 'b4a78d' },
    { t: 'box', at: [22.7,1.1,-2.3], size: [0.14,3.9,1.2], color: '2a2420' },
    { t: 'box', at: [22.7,1.1,-0.65], size: [0.14,3.9,1.2], color: '2a2420' },
    { t: 'box', at: [22.7,1.1,1], size: [0.14,3.9,1.2], color: '2a2420' },
    { t: 'box', at: [23.99,5.15,-0.65], size: [0.06,1.3,6.8], color: '1f5f8c' },
    { t: 'sign', at: [24.09,-0.65], deg: -90, text: 'DESIGNS FOR LIFE', h: 0.55, y: 5.55, w: 5.6, color: 'f4f4ee' },
    { t: 'box', at: [24.9,0,-0.65], size: [3.2,0.4,12], color: '948a78' },
    { t: 'box', at: [24.4,0.4,-0.65], size: [2.2,0.35,9], color: '9a907e' },
    { t: 'box', at: [23.9,0.75,-0.65], size: [1.3,0.35,7.4], color: 'a09684' }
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
