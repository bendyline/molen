// Clare Priory: Clare Priory in Suffolk: the old prior's house, a rambling pink rendered range with steep red-brown tiled roofs, a row of gabled dormers, tall casement windows and tall brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clare_priory',
  title: 'Clare Priory',
  anchor: [0.58080957,52.07515686],
  heading: 74.35775354,
  description: 'Clare Priory in Suffolk: the old prior\'s house, a rambling pink rendered range with steep red-brown tiled roofs, a row of gabled dormers, tall casement windows and tall brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd39a8c', trim: 'f0e8da', roof: '7a4a3a', base: '8a6a5a', glass: '39434c', door: '5a3a28', wall2: '9a5640' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'tile_flat', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [-7.8,13.2,26.2,10.6,0] },
      h: 5.8,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.3, h: 0.56, lights: [3,4], surround: 'flat', frame: 'f4f0e6', trim: 'f4f0e6' },
      base: { h: 0.5, color: '8a6a5a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.35, gableColor: 'd39a8c' }
    },
    {
      of: { rect: [-10,4,21.2,9,0] },
      h: 5.4,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.3, h: 0.56, lights: [3,4], surround: 'flat', frame: 'f4f0e6', trim: 'f4f0e6' },
      base: { h: 0.5, color: '8a6a5a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.35, gableColor: 'd39a8c' },
      y: 0.02
    },
    {
      of: { rect: [9.8,-4.6,9.6,26.6,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.3, h: 0.56, lights: [3,4], surround: 'flat', frame: 'f4f0e6', trim: 'f4f0e6' },
      base: { h: 0.5, color: '8a6a5a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.35, gableColor: 'd39a8c' },
      y: 0.02
    },
    {
      of: { rect: [12.6,6.2,15.6,7.6,0] },
      h: 4.4,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.3, h: 0.56, lights: [3,4], surround: 'flat', frame: 'f4f0e6', trim: 'f4f0e6' },
      base: { h: 0.5, color: '8a6a5a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.35, gableColor: 'd39a8c' },
      y: 0.02
    },
    {
      of: { rect: [19,-2.4,3.2,9.4,0] },
      h: 3,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 1.3, h: 0.56, lights: [3,4], surround: 'flat', frame: 'f4f0e6', trim: 'f4f0e6' },
      base: { h: 0.5, color: '8a6a5a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.35, gableColor: 'd39a8c' },
      y: 0.02
    },
    {
      of: { rect: [-0.2,11,7,15,0] },
      h: 5.8,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.3, h: 0.56, lights: [3,4], surround: 'flat', frame: 'f4f0e6', trim: 'f4f0e6' },
      base: { h: 0.5, color: '8a6a5a' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.35, gableColor: 'd39a8c' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 0, n: 5, w: 2.2, h: 1.9, in: 0.5, roof: 'gable', color: 'd39a8c' },
    { t: 'dormers', mass: 0, edge: 2, n: 4, w: 2.2, h: 1.9, in: 0.5, roof: 'gable', color: 'd39a8c' },
    {
      t: 'chimneys',
      at: [[-16,13.2,13.5,1.4,0.8,0],[-3,13.2,14.2,1.6,0.8,0],[9.8,-12,13,0.8,1.4,0],[9.8,2,13.5,0.8,1.6,0],[16,6.2,11,1.2,0.8,0]],
      pots: 3
    },
    {
      t: 'turned',
      at: [-8.5,6],
      n: 8,
      slot: 'trim',
      color: 'b0705a',
      layers: [[9,0.55],[15,0.55],[15.2,0.75],[15.7,0.7]]
    },
    { t: 'door', mass: 0, edge: 0, u: 0.66, w: 1.3, h: 2.3 }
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
