// Fort Shaw: A surviving white frame range of old Fort Shaw: a long low house under a steep grey roof with dormers and red brick chimneys, a front cross gable at the west end and a porch on white posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_shaw',
  title: 'Fort Shaw',
  anchor: [-111.82,47.5088889],
  heading: 6,
  description: 'A surviving white frame range of old Fort Shaw: a long low house under a steep grey roof with dormers and red brick chimneys, a front cross gable at the west end and a porch on white posts.',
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
      of: { rect: [1,-1.5,25,10,0] },
      h: 3.8,
      floors: 1,
      face: { bay: 3.2, w: 1, h: 0.56, lights: [2,2], surround: 'flat' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.6 }
    },
    {
      of: { rect: [-14.5,0,9,13,0] },
      h: 3.8,
      floors: 1,
      face: { bay: 3, w: 1, h: 0.56, lights: [2,2], surround: 'flat' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.5, verge: 'board' }
    },
    {
      of: { rect: [18,-2.5,9.5,7.6,0] },
      h: 3.1,
      floors: 1,
      face: { bay: 3, w: 1, h: 0.56, lights: [2,2] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'veranda', mass: 0, edge: 0, depth: 2.6, h: 3, bay: 2.9, r: 0.11, color: 'f4f2ec', roofColor: '6d6f74' },
    { t: 'veranda', mass: 2, edge: 0, depth: 1.8, h: 2.6, bay: 2.6, r: 0.1, color: 'f4f2ec', roofColor: '6d6f74' },
    { t: 'dormers', mass: 0, edges: [0,2], n: 3, w: 1.6, h: 1.3, in: 1.1, roof: 'gable' },
    { t: 'window', mass: 1, edge: 0, y: 4.6, w: 1.6, h: 1.4 },
    { t: 'chimneys', at: [[-14.5,-1,9.8,0.9,0.7],[-3,-1.5,9.8,1,0.7],[8,-1.5,9.8,1,0.7]], color: '8a4c3a' },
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
