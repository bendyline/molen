// Historic Arkansas Museum: The museum center, a low brick building with pale bands and metal roofs, beside the small historic houses: white clapboard and timber buildings with brick chimneys and a picket fence.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'historic_arkansas_museum',
  title: 'Historic Arkansas Museum',
  anchor: [-92.26903204,34.74641752],
  heading: -81.254,
  description: 'The museum center, a low brick building with pale bands and metal roofs, beside the small historic houses: white clapboard and timber buildings with brick chimneys and a picket fence.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-15.22,-6.73],[-42.01,-6.58],[-42.33,9.11],[-41.84,12.26],[-40.03,15.95],[-36.9,16.96],[-27.38,17.49],[-27.34,24.18],[11.42,24.42],[11.36,19.22],[30.04,19.57],[30.12,8.88],[35.82,8.76],[35.89,-0.44],[42.34,-0.44],[42.34,-10.13],[23.3,-9.68],[23.27,-17.87],[29.94,-18.14],[30.06,-22.14],[0.5,-22.31],[0.65,-24.56],[-14.96,-24.39]]
    }
  ],
  parts: [],
  ground: {
    x: -52.2,
    z: -28.7,
    step: 6,
    nx: 18,
    h: [0.5,0.4,0.3,0.1,0.1,0,0,0,0,0,0,0,0,0,0,0,0,0,0.5,0.3,0.2,0.1,0.1,0,0,0,0,0,0,0,0,0,0,0,0,0,0.5,0.4,0.2,0.1,0.1,0,0,0,0,0,0,0,0,0,0,0,0,0,0.5,0.4,0.3,0.2,0.1,0,0,0,0,0,0,0,0,0,0,0,0,0,0.5,0.4,0.2,0.1,0.1,0,0,0,0,0,0,0,0,0,0,0,0,0,0.4,0.3,0.2,0.1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.4,0.3,0.2,0,0,0,0,0,0,0,0,0.1,0.1,0.1,0.1,0.1,0,0,0.3,0.2,0.1,0,0,0,0,0,0,0,0.1,0.1,0.1,0.2,0.2,0.2,0.1,0.1,0.2,0.1,0,0,0,0,0,0,0,0,0.1,0.2,0.3,0.3,0.4,0.3,0.3,0.3,0.1,0,0,0,0,0,0.1,0.1,0.1,0.1,0.2,0.3,0.4,0.4,0.5,0.5,0.5,0.5,0,0,0,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.2,0.4,0.5,0.6,0.7,0.8,0.7,0.7,0,0,0,0.1,0.1,0.2,0.2,0.3,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1,0.9,0,0,0.1,0.2,0.3,0.3,0.4,0.5,0.6,0.6,0.7,0.9,1,1.1,1.1,1.2,1.2,1.2,0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.1,1.2,1.3,1.4,1.4,1.4,1.3,0.1,0.2,0.3,0.4,0.5,0.7,0.8,1.1,1.2,1.3,1.4,1.5,1.5,1.6,1.6,1.6,1.6,1.5,0.1,0.3,0.4,0.6,0.7,0.9,1.2,1.4,1.6,1.7,1.8,1.9,1.9,1.8,1.8,1.8,1.8,1.7,0.2,0.3,0.5,0.7,0.9,1.2,1.5,1.8,2,2.1,2.1,2.1,2.1,2.1,2.1,2,2,1.9]
  }
};

const design = {
  front: 7,
  tone: { wall: 'a86a52', wall2: 'e8e6de', trim: 'd8d2c4', roof: '6c7074', base: '8a7a6c', door: '43352a', glass: '33404a' },
  mat: { wall: 'brick', wall2: 'wood_painted_lap', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 4.6, w: 2, h: 0.56, sillAt: 0.22, frame: 'd8d2c4' },
      cornice: 'band',
      corniceColor: 'd8d2c4',
      roof: { type: 'flat', parapet: 0.7, coping: 'd8d2c4' }
    },
    {
      of: { rect: [-5,0,34,16,0] },
      y: 5.6,
      h: 1.6,
      face: 'blank',
      base: false,
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [-41,32,9.6,6.4,0] },
      h: 5.8,
      floors: 2,
      face: { style: 'georgian', bay: 2.8, w: 0.95, h: 0.55, lights: [3,3], surround: 'flat', trim: '3f4a44', frame: 'eeeae0' },
      color: 'e8e6de',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.35, color: '4a4440' }
    },
    {
      of: { rect: [27.2,30,9.4,5.6,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 0.95, h: 0.55, lights: [3,3], surround: 'flat', trim: '3f4a44', frame: 'eeeae0' },
      color: 'e8e6de',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.35, color: '4a4440' }
    },
    {
      of: { rect: [-27.4,34.2,9.4,5.4,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 0.95, h: 0.55, lights: [3,3], surround: 'flat', trim: '3f4a44', frame: 'eeeae0' },
      color: '8a6e54',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.35, color: '4a4440' }
    },
    {
      of: { rect: [37.8,33.6,5.4,11.8,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 0.95, h: 0.55, lights: [3,3], surround: 'flat', trim: '3f4a44', frame: 'eeeae0' },
      color: '9a5e48',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [-7,58.6,12.4,5.6,0] },
      h: 3.3,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 0.95, h: 0.55, lights: [3,3], surround: 'flat', trim: '3f4a44', frame: 'eeeae0' },
      color: 'e8e6de',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.35, color: '4a4440' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 7, w: 3, h: 3.2, lights: 2 },
    {
      t: 'chimneys',
      at: [[-45.9,32,10.6,1.1,2],[31.5,30,6.6,0.8,1.2],[-31.8,34.2,6.2,0.8,1.2],[-1.2,58.6,6.6,0.8,1.2]],
      color: '96503e'
    },
    { t: 'box', at: [-48,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-47.65,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-47.3,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-46.95,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-46.6,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-46.25,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-45.9,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-45.55,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-45.2,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-44.85,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-44.5,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-44.15,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-43.8,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-43.45,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-43.1,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-42.75,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-42.4,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-42.05,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-41.7,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-41.35,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-41,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-40.65,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-40.3,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-39.95,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-39.6,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-39.25,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-38.9,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-38.55,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-38.2,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-37.85,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-37.5,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-37.15,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-36.8,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-36.45,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-36.1,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-35.75,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-35.4,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-35.05,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-34.7,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-34.35,0,40], size: [0.14,1.05,0.06], color: 'f0eee6', deg: 0, near: 2 },
    { t: 'box', at: [-41.2,0.7,39.95], size: [14,0.12,0.05], color: 'f0eee6', deg: 0 }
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
