// Fort Shaw: A surviving white frame house of old Fort Shaw: a low house under a grey gable roof with dormers and red brick chimneys, a porch on white posts toward the road and two gabled wings behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_shaw',
  title: 'Fort Shaw',
  anchor: [-111.8207913,47.5089069],
  heading: 3.141593,
  description: 'A surviving white frame house of old Fort Shaw: a low house under a grey gable roof with dormers and red brick chimneys, a porch on white posts toward the road and two gabled wings behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e9e7e0', trim: 'f4f2ec', roof: '75777c', roof2: '75777c', base: 'b4ada0', glass: '3a4450', door: '6a5a4a' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0.25,4.5,15.5,13,0] },
      h: 3.8,
      floors: 1,
      face: { bay: 3.2, w: 1, h: 0.56, lights: [2,2], surround: 'flat' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.5, verge: 'board' }
    },
    {
      of: { rect: [-5.25,-6.5,6.5,9,0] },
      h: 3.6,
      floors: 1,
      face: { bay: 3.2, w: 1, h: 0.56, lights: [2,2], surround: 'flat' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.5, verge: 'board' },
      y: 0.02
    },
    {
      of: { rect: [4.5,-6.5,7,9,0] },
      h: 3.6,
      floors: 1,
      face: { bay: 3.2, w: 1, h: 0.56, lights: [2,2], surround: 'flat' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.5, verge: 'board' },
      y: 0.02
    },
    {
      of: { rect: [-9,4.5,3,7,0] },
      h: 2.9,
      floors: 1,
      face: { bay: 3.2, w: 1, h: 0.56, lights: [2,2], surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [10,1.5,4,3,0] },
      h: 2.7,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'veranda', mass: 0, edge: 0, depth: 2.2, h: 3, bay: 2.9, r: 0.11, color: 'f4f2ec', roofColor: '6d6f74' },
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.6, h: 1.3, in: 1.1, roof: 'gable' },
    { t: 'chimneys', at: [[-4,4.5,9.6,0.9,0.7],[5,4.5,9.6,1,0.7]], color: '8a4c3a' },
    { t: 'door', mass: 0, edge: 0, w: 1.3, h: 2.5, y: 0.5 }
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
