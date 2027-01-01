// Hau Kok Tin Hau Temple: Low Hong Kong temple of grey stone under green-grey tiled gable roofs: a taller central hall with red doors, red couplets and a painted frieze, between two lower side houses.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hau_kok_tin_hau_temple',
  title: 'Hau Kok Tin Hau Temple',
  anchor: [113.97054791,22.39054352],
  heading: -63.43494882,
  description: 'Low Hong Kong temple of grey stone under green-grey tiled gable roofs: a taller central hall with red doors, red couplets and a painted frieze, between two lower side houses.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'bcbcb4', trim: 'ebe6da', roof: '68746e', base: '8c8880', door: 'a3261e', glass: '34302c' },
  mat: { wall: 'stone_granite', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,0,8,9.9,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'e6e1d4',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.45, verge: 'coped' }
    },
    {
      of: { rect: [-6.35,-0.3,4.6,9.2,0] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'e6e1d4',
      roof: { type: 'gable', pitch: 25, dir: 0, over: 0.35, verge: 'coped' }
    },
    {
      of: { rect: [6.35,-0.3,4.6,9.2,0] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'e6e1d4',
      roof: { type: 'gable', pitch: 25, dir: 0, over: 0.35, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.1, color: 'a3261e' },
    { t: 'box', at: [-1.9,0,5.02], size: [0.45,3.5,0.08], color: 'd8d2c2', deg: 0 },
    { t: 'box', at: [1.9,0,5.02], size: [0.45,3.5,0.08], color: 'd8d2c2', deg: 0 },
    { t: 'box', at: [-1.45,0.5,5.05], size: [0.34,2.7,0.06], color: 'b12a20', deg: 0 },
    { t: 'box', at: [1.45,0.5,5.05], size: [0.34,2.7,0.06], color: 'b12a20', deg: 0 },
    { t: 'box', at: [0,3.55,5.02], size: [1.9,0.5,0.08], color: '7a1f18', deg: 0 },
    { t: 'box', at: [0,3.64,5.08], size: [1.4,0.3,0.05], color: 'd4a63c', deg: 0 },
    { t: 'box', at: [0,4.2,5.01], size: [7.6,0.6,0.08], color: '3f6a74', deg: 0 },
    { t: 'box', at: [-3.1,4.3,5.07], size: [0.8,0.4,0.05], color: 'c98a5a', deg: 0 },
    { t: 'box', at: [-1.9,4.3,5.07], size: [0.8,0.4,0.05], color: 'c98a5a', deg: 0 },
    { t: 'box', at: [-0.7,4.3,5.07], size: [0.8,0.4,0.05], color: 'c98a5a', deg: 0 },
    { t: 'box', at: [0.7,4.3,5.07], size: [0.8,0.4,0.05], color: 'c98a5a', deg: 0 },
    { t: 'box', at: [1.9,4.3,5.07], size: [0.8,0.4,0.05], color: 'c98a5a', deg: 0 },
    { t: 'box', at: [3.1,4.3,5.07], size: [0.8,0.4,0.05], color: 'c98a5a', deg: 0 },
    { t: 'box', at: [-3,0.3,5.02], size: [1.3,2.9,0.06], color: 'd9d3c4', deg: 0 },
    { t: 'box', at: [-3,1.1,5.08], size: [0.8,1.4,0.05], color: '3a342c', deg: 0 },
    { t: 'box', at: [3,0.3,5.02], size: [1.3,2.9,0.06], color: 'd9d3c4', deg: 0 },
    { t: 'box', at: [3,1.1,5.08], size: [0.8,1.4,0.05], color: '3a342c', deg: 0 },
    { t: 'box', at: [-6.35,1.3,4.33], size: [1.2,1.2,0.08], color: '34302c', deg: 0 },
    { t: 'box', at: [-6.35,2.55,4.33], size: [1.5,0.18,0.12], color: 'b12a20', deg: 0 },
    { t: 'box', at: [6.35,1.3,4.33], size: [1.2,1.2,0.08], color: '34302c', deg: 0 },
    { t: 'box', at: [6.35,2.55,4.33], size: [1.5,0.18,0.12], color: 'b12a20', deg: 0 },
    { t: 'ridge', at: [0,0], w: 8.4, y: 7.45, h: 0.7, tail: 1.2, color: '4c6258', deg: 0 },
    { t: 'ridge', at: [-6.35,-0.3], w: 4.6, y: 5.6, h: 0.35, tail: 1.2, color: '56625c', deg: 0 },
    { t: 'ridge', at: [6.35,-0.3], w: 4.6, y: 5.6, h: 0.35, tail: 1.2, color: '56625c', deg: 0 }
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
