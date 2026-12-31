// Steuben House: Long Dutch sandstone house at Historic New Bridge Landing with a flared gambrel roof, white dormers, brick chimneys and a long porch on white posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'steuben_house',
  title: 'Steuben House',
  anchor: [-74.0307421,40.91368593],
  heading: 65.772,
  description: 'Long Dutch sandstone house at Historic New Bridge Landing with a flared gambrel roof, white dormers, brick chimneys and a long porch on white posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a6a54', trim: 'f2efe6', roof: '6e6254', base: '7a6258', glass: '30343a', door: '2f5a40' },
  mat: { wall: 'stone_drywall', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0,-1.7,21.2,9.4,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 1.1, h: 0.56, sillAt: 0.22, frame: 'f2efe6', trim: 'f2efe6', shutters: '2f5a40' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'gambrel', lower: 1.7, lowerRise: 2.5, upper: 28, over: 0.45, gableColor: '9a5c48' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      color: '6e6254',
      faces: [
        [[-9.6,2.95,5.9],[10.9,2.95,5.9],[10.9,3.62,3],[-9.6,3.62,3]],
        [[-9.6,2.88,5.9],[-9.6,3.55,3],[10.9,3.55,3],[10.9,2.88,5.9]]
      ]
    },
    { t: 'box', at: [0.65,2.7,5.65], size: [20.5,0.24,0.16], color: 'f2efe6', deg: 0 },
    { t: 'box', at: [-9.4,0,5.65], size: [0.18,2.75,0.18], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [-6.880000000000001,0,5.65], size: [0.18,2.75,0.18], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [-4.36,0,5.65], size: [0.18,2.75,0.18], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [-1.8399999999999999,0,5.65], size: [0.18,2.75,0.18], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [0.6799999999999997,0,5.65], size: [0.18,2.75,0.18], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [3.1999999999999993,0,5.65], size: [0.18,2.75,0.18], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [5.720000000000001,0,5.65], size: [0.18,2.75,0.18], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [8.24,0,5.65], size: [0.18,2.75,0.18], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [10.76,0,5.65], size: [0.18,2.75,0.18], color: 'f4f2ea', deg: 0 },
    { t: 'box', at: [0.65,0,4.4], size: [20.5,0.22,2.8], color: '6a6258', deg: 0 },
    { t: 'door', u: 0.4, w: 1.2, h: 2.5 },
    { t: 'door', u: 0.74, w: 1.2, h: 2.5 },
    { t: 'dormers', edge: 0, n: 3, w: 1.3, h: 1.5, in: 0.6, roof: 'gable' },
    { t: 'chimneys', at: [[-10,-1.7,9.4,0.8,1],[10,-1.7,9.4,0.8,1]], color: '9a5444' },
    { t: 'window', edge: 3, u: 0.38, y: 4.6, w: 0.9, h: 1.2 },
    { t: 'window', edge: 3, u: 0.62, y: 4.6, w: 0.9, h: 1.2 }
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
