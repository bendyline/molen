// Nanyao Temple: The two-storey Guanyin hall of Nanyao Temple in Changhua: stone columns carrying a balustraded gallery, and a dark grey tiled hip-and-gable roof with a red-brown gable bearing a round medallion.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nanyao_temple',
  title: 'Nanyao Temple',
  anchor: [120.5385238,24.0676721],
  heading: 17,
  description: 'The two-storey Guanyin hall of Nanyao Temple in Changhua: stone columns carrying a balustraded gallery, and a dark grey tiled hip-and-gable roof with a red-brown gable bearing a round medallion.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8a4c3e', trim: 'c2baa8', roof: '55585a', base: '96907f', glass: '2c2724', door: '7a2a20', wall2: 'ada596' },
  mat: { wall: 'brick', wall2: 'stone_granite', roof: 'tile_ceramic', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.1,2.8,6,12.6,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.62 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.1,2.8,8.7,15.6,0] },
      y: 4.4,
      h: 0.55,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.1,2.8,6,12.4,0] },
      y: 4.9,
      h: 3.7,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.2, h: 0.6 },
      cornice: 'band',
      corniceColor: 'c2baa8',
      roof: { type: 'irimoya', pitch: 33, dir: 90, over: 1.25, gablet: 0.62, gableColor: '8a4c3e' }
    },
    {
      of: { rect: [0.1,-8.6,8.4,6.2,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 1.3, h: 0.6 },
      color: '9a5646',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.4, color: 'b86a3c' }
    }
  ],
  parts: [
    { t: 'column', at: [-3.9,-4.65], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [-3.9,10.25], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [-1.3,-4.65], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [-1.3,10.25], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [1.5,-4.65], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [1.5,10.25], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [4.1,-4.65], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [4.1,10.25], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [-3.9,-1.9], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [4.1,-1.9], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [-3.9,1], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [4.1,1], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [-3.9,4], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [4.1,4], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [-3.9,7], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'column', at: [4.1,7], r: 0.28, h: 4.4, order: 'doric' },
    { t: 'balustrade', mass: 1, edges: 'all', kind: 'stone', y: 0.55, h: 1 },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 3.1 },
    { t: 'steps', mass: 0, edge: 0, n: 3, w: 4, h: 0.45, out: 2.6 },
    { t: 'turned', at: [0.1,10.25], layers: [[4.95,0.01],[4.96,0.01]], n: 4, color: 'ada596' },
    { t: 'turned', at: [0.1,-4.65], layers: [[4.95,0.01],[4.96,0.01]], n: 4, color: 'ada596' },
    { t: 'ridge', at: [0.1,2.8], deg: 90, w: 6.6, y: 11.05, h: 0.4, tail: 0.5, color: '4a4c4e' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
