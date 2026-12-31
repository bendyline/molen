// Hogarth's House: Hogarth's House: a three-storey dark red brick Georgian house with white sashes, a white oriel bay with arched windows over the door, dormers and tall chimneys, beside a low red-tiled wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hogarth_s_house',
  title: 'Hogarth\'s House',
  anchor: [-0.25545597,51.48684847],
  heading: -36,
  description: 'Hogarth\'s House: a three-storey dark red brick Georgian house with white sashes, a white oriel bay with arched windows over the door, dormers and tall chimneys, beside a low red-tiled wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '82503f', trim: 'e8e5dc', roof: '6e4a3c', base: '6c544a', glass: '2b3236', door: 'd8d6ce' },
  mat: { wall: 'brick', roof: 'tile_flat', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[-0.5,6.6],[14.5,6.6],[14.5,-2.4],[-0.5,-2.4]] },
      h: 8.8,
      floors: [3,3,2.8],
      face: { bay: 2.7, w: 1.15, h: 0.62, lights: [3,4], surround: 'flat', trim: 'e8e5dc' },
      faces: { "1": 'blank', "3": { bay: 4, w: 1, h: 0.55, surround: 'flat' } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 36, over: 0.25, gables: [1,3] }
    },
    {
      of: { ring: [[-5.8,6.6],[-0.5,6.6],[-0.5,-4.2],[-5.8,-4.2]] },
      h: 2.9,
      floors: 1,
      y: 0.02,
      face: { bay: 2.4, w: 1.3, h: 0.55, lights: [3,3], surround: 'flat' },
      roof: { type: 'hip', pitch: 36, color: 'a85c40', over: 0.2 }
    },
    {
      of: { ring: [[14.5,6.5],[42,6.5],[42,1.6],[14.5,1.6]] },
      h: 2.6,
      floors: 1,
      y: 0.02,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    {
      t: 'bay',
      mass: 0,
      edge: 2,
      u: 0.62,
      w: 3.4,
      depth: 1,
      y: 3.1,
      h: 3.4,
      floors: 1,
      color: 'e8e5dc',
      shape: 'cant',
      roof: 'flat'
    },
    { t: 'door', mass: 0, edge: 2, u: 0.62, w: 1.1, h: 2.4, surround: 'flat' },
    { t: 'dormers', mass: 0, edges: [2], n: 3, w: 1.2, h: 1.2, in: 0.7, roof: 'gable', color: 'e8e5dc' },
    { t: 'chimneys', at: [[0.2,2.1,14,0.9,1.6],[9,2.1,13.8,0.9,1.4],[13.9,2.1,14,0.9,1.6]], color: '8a5646' }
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
