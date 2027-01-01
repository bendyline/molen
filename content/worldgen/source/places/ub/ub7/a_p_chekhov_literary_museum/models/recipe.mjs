// A.P. Chekhov Literary Museum: The former Taganrog boys gymnasium where Chekhov studied: a long two-storey classical school under a low hipped metal roof with chimneys, with an iron entrance porch in the middle of the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'a_p_chekhov_literary_museum',
  title: 'A.P. Chekhov Literary Museum',
  anchor: [38.92130163,47.21546184],
  heading: 35.538,
  description: 'The former Taganrog boys gymnasium where Chekhov studied: a long two-storey classical school under a low hipped metal roof with chimneys, with an iron entrance porch in the middle of the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 11,
  tone: { wall: 'e7dcc0', trim: 'f4f1e8', roof: '78807f', base: 'a99c88', glass: '37434c', door: '5a3a28' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: {
        ring: [[-55,-13.8],[-5.3,-15.4],[3.7,-15.8],[54.5,-17.5],[55.3,6.9],[21.2,8],[21.7,19.2],[13.8,19.3],[13.5,9.5],[-13.2,10.4],[-12.9,19.2],[-21,19.5],[-21.4,9.8],[-54.3,10.9]]
      },
      h: 10.6,
      floors: [5.2,5],
      face: {
        bay: 3.7,
        w: 1.35,
        h: 0.62,
        sillAt: 0.22,
        surround: 'flat',
        lights: [2,3],
        rows: { "1": { surround: 'hood', h: 0.66 } },
        head: 'flat'
      },
      base: { h: 0.9, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1,
      quoins: true,
      roof: { type: 'hip', pitch: 19, over: 0.6 }
    },
    {
      of: { rect: [-0.9,-15,17,3.4,-1.9] },
      y: 10.6,
      h: 2.3,
      floors: 1,
      face: { bay: 2.4, w: 0.9, h: 1, surround: 'none', head: 'flat' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 14, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-0.8,0,-15.78], size: [3.4,4.4,0.2], color: 'e7dcc0', slot: 'wall' },
    { t: 'door', at: [-0.8,-15.96], deg: 180, w: 2, h: 3.6, head: 'round', surround: 'flat' },
    { t: 'box', at: [-0.8,4.15,-17.6], size: [7.4,0.25,4], color: '5c6262', slot: 'roof' },
    { t: 'box', at: [-0.8,4.4,-17.4], size: [5.6,0.25,3], color: '6c7373', slot: 'roof' },
    { t: 'box', at: [-4.2,0,-19.4], size: [0.2,4.15,0.2], color: '44484a', slot: 'trim' },
    { t: 'box', at: [-2.2,0,-19.4], size: [0.2,4.15,0.2], color: '44484a', slot: 'trim' },
    { t: 'box', at: [0.6,0,-19.4], size: [0.2,4.15,0.2], color: '44484a', slot: 'trim' },
    { t: 'box', at: [2.6,0,-19.4], size: [0.2,4.15,0.2], color: '44484a', slot: 'trim' },
    {
      t: 'chimneys',
      at: [[-40,-3,14.6,0.9,0.9,0],[-24,-3,14.6,0.9,0.9,0],[-10,-3,14.6,0.9,0.9,0],[9,-3,14.6,0.9,0.9,0],[26,-3,14.6,0.9,0.9,0],[42,-3,14.6,0.9,0.9,0]]
    },
    { t: 'finial', at: [-0.9,-15], y: 13.6, kind: 'cross', h: 1.8 }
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
