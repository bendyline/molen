// Graffiti House: Cream clapboard house with a low metal hip roof, two dark-framed upper windows around a sign, a white porch with railing and a metal roof, and a lower wing at the right.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'graffiti_house',
  title: 'Graffiti House',
  anchor: [-77.89067655,38.50249182],
  heading: -19.654,
  description: 'Cream clapboard house with a low metal hip roof, two dark-framed upper windows around a sign, a white porch with railing and a metal roof, and a lower wing at the right.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e4ded0', trim: 'eeebe2', roof: '9a9c9a', base: '8a8478', glass: '34404a', door: '5c3624' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-2.9,-1.6,9.2,12,0] },
      h: 6.3,
      floors: 2,
      face: { bay: 3.8, w: 1.05, h: 0.62, lights: [2,3], surround: 'flat', trim: '5a2c2a', frame: 'e6e4da' },
      faces: {
        "0": {
          bay: 3.8,
          w: 1.05,
          h: 0.62,
          lights: [2,3],
          surround: 'flat',
          trim: '5a2c2a',
          frame: 'e6e4da',
          rows: { "0": 'blank' }
        }
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, over: 0.6 }
    },
    {
      of: { rect: [4.55,-0.6,5.7,12,0] },
      h: 3.2,
      floors: 1,
      face: { bay: 2.8, w: 0.9, h: 0.5, surround: 'flat', trim: '5a2c2a' },
      faces: { "0": 'blank' },
      roof: { type: 'shed', pitch: 10, down: 90, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-1.7,0,5.7], size: [11.6,0.6,2.6], color: 'b8b0a0', deg: 0 },
    { t: 'box', at: [-7.3,0.6,6.85], size: [0.18,2.5,0.18], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.6,0.6,6.85], size: [0.18,2.5,0.18], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.9,0.6,6.85], size: [0.18,2.5,0.18], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [0.8,0.6,6.85], size: [0.18,2.5,0.18], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [3.9,0.6,6.85], size: [0.18,2.5,0.18], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-1.7,3.05,6.85], size: [11.6,0.3,0.22], color: 'eeebe2', deg: 0, slot: 'trim' },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'a4a7a6',
      faces: [[[-7.8,4.2,4.42],[-7.8,3.36,7.4],[4.4,3.36,7.4],[4.4,4.2,4.42]]]
    },
    { t: 'box', at: [-4.8,1.45,6.9], size: [5.2,0.12,0.1], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-7.2,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-6.88,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-6.5600000000000005,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-6.24,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.92,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.6,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-5.28,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.96,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.640000000000001,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4.32,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-4,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.68,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.3600000000000003,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-3.04,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.7199999999999998,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'box', at: [-2.4000000000000004,0.6,6.9], size: [0.07,0.9,0.07], color: 'eeebe2', deg: 0, slot: 'trim' },
    { t: 'door', mass: 0, edge: 0, x: 5.3, y: 0.6, w: 1, h: 2.2 },
    { t: 'door', mass: 0, edge: 0, x: 7.5, y: 0.6, w: 1.1, h: 2.3 },
    { t: 'window', mass: 0, edge: 0, x: 2, y: 1.3, w: 1.1, h: 1.6 },
    { t: 'box', at: [-2.9,4.45,4.45], size: [2.6,0.9,0.08], color: 'f4f3ee', deg: 0, slot: 'trim' },
    { t: 'flag', at: [-6,9.6], h: 8, color: '2c3f7a' },
    { t: 'flag', at: [1.5,9.6], h: 8, color: 'a8343a' },
    { t: 'chimneys', at: [[-2.9,-5,8,0.7,0.7]], color: '9a6b58' }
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
