// San Dieguito Heritage Museum: The heritage ranch gas station display: a white flat-fronted station with red trim, a porch on red posts, a sign band and an old pump, with a white metal gable shed behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'san_dieguito_heritage_museum',
  title: 'San Dieguito Heritage Museum',
  anchor: [-117.27980298,33.0571936],
  heading: -60.945,
  description: 'The heritage ranch gas station display: a white flat-fronted station with red trim, a porch on red posts, a sign band and an old pump, with a white metal gable shed behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'e9e7df', trim: 'a8352a', roof: 'd4d4cf', base: '8a8478', door: '8e2f26', glass: '2c3236' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [2.4,2,15,5.4,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.8, h: 0.52, sillAt: 0.26, frame: 'a8352a', surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, coping: 'a8352a' }
    },
    {
      of: { rect: [0,-2.9,21,4.6,0] },
      h: 3.6,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.5 }
    },
    {
      of: { rect: [-7.9,1.4,5.2,4,0] },
      h: 2.8,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.3, coping: 'a8352a' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.2, h: 2.5, color: '8e2f26', lights: 2 },
    { t: 'box', at: [2.4,3.45,4.78], size: [8,0.85,0.1], color: 'f4f2ec', deg: 0 },
    { t: 'box', at: [2.4,3.7,4.86], size: [4.4,0.35,0.08], color: '7a1f18', deg: 0 },
    { t: 'box', at: [-7.9,2.85,4.6], size: [5.8,0.18,2.6], color: 'e9e7df', deg: 0 },
    { t: 'box', at: [-10.5,0,5.7], size: [0.12,2.85,0.12], color: 'a8352a', deg: 0 },
    { t: 'box', at: [-8,0,5.7], size: [0.12,2.85,0.12], color: 'a8352a', deg: 0 },
    { t: 'box', at: [-5.5,0,5.7], size: [0.12,2.85,0.12], color: 'a8352a', deg: 0 },
    { t: 'box', at: [1,0,6.6], size: [0.7,0.2,0.5], color: '8a8478', deg: 0 },
    { t: 'box', at: [1,0.2,6.6], size: [0.45,1.5,0.35], color: 'e9e7df', deg: 0 },
    { t: 'box', at: [1,1.7,6.6], size: [0.55,0.55,0.25], color: 'b8352a', deg: 0 },
    { t: 'turned', at: [-4.4,6.2], n: 8, color: 'a8352a', layers: [[0,0.4],[1,0.4],[1.02,0.05]] }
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
