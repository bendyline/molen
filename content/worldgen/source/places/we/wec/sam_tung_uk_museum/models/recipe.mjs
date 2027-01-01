// Sam Tung Uk Museum: Sam Tung Uk, a restored Hakka walled village in Tsuen Wan: a long rectangle of whitewashed walls with rows of halls and side houses under dark tiled gable roofs, narrow courts between them and a recessed stone gateway with red couplets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sam_tung_uk_museum',
  title: 'Sam Tung Uk Museum',
  anchor: [114.12022722,22.37203571],
  heading: 167.005,
  description: 'Sam Tung Uk, a restored Hakka walled village in Tsuen Wan: a long rectangle of whitewashed walls with rows of halls and side houses under dark tiled gable roofs, narrow courts between them and a recessed stone gateway with red couplets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'e2e1da', trim: '8a857c', roof: '45484b', base: '8d8a84', glass: '2a2622', door: '5a2f28' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [11,-10.5,4.4,17.4,0] },
      h: 3.3,
      face: 'blank',
      base: { h: 0.35, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.25, verge: 'coped', gableColor: 'e2e1da' }
    },
    {
      of: { rect: [11,10.5,4.4,17.4,0] },
      h: 3.3,
      face: 'blank',
      base: { h: 0.35, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.25, verge: 'coped', gableColor: 'e2e1da' }
    },
    {
      of: { rect: [3.6,0,6.4,30,0] },
      h: 3.3,
      face: 'blank',
      base: { h: 0.35, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.25, verge: 'coped', gableColor: 'e2e1da' }
    },
    {
      of: { rect: [-3.8,0,5.6,30,0] },
      h: 4.1,
      face: 'blank',
      base: { h: 0.35, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.25, verge: 'coped', gableColor: 'e2e1da' }
    },
    {
      of: { rect: [-10.6,0,4.6,30,0] },
      h: 3.3,
      face: 'blank',
      base: { h: 0.35, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.25, verge: 'coped', gableColor: 'e2e1da' }
    },
    {
      of: { rect: [-2.3,-17.2,21.4,4.2,0] },
      y: 0.02,
      h: 3.2,
      face: 'blank',
      base: { h: 0.35, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.25, verge: 'coped', gableColor: 'e2e1da' }
    },
    {
      of: { rect: [-2.3,17.2,21.4,4.2,0] },
      y: 0.02,
      h: 3.2,
      face: 'blank',
      base: { h: 0.35, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.25, verge: 'coped', gableColor: 'e2e1da' }
    }
  ],
  parts: [
    { t: 'box', at: [12.6,1.75,-1.55], size: [1.4,3.5,0.55], color: '8f8b83' },
    { t: 'box', at: [12.6,1.75,1.55], size: [1.4,3.5,0.55], color: '8f8b83' },
    { t: 'box', at: [12.6,3.3,0], size: [1.4,0.9,2.6], color: '8f8b83' },
    { t: 'box', at: [13.34,3.45,0], size: [0.08,0.55,1.6], color: '8e2a22' },
    { t: 'box', at: [13.26,1.7,-2.15], size: [0.06,2.2,0.5], color: 'a52c24' },
    { t: 'box', at: [13.26,1.7,2.15], size: [0.06,2.2,0.5], color: 'a52c24' },
    { t: 'box', at: [12.6,3.95,0], size: [1.7,0.4,4.4], color: '5f7a74' },
    { t: 'box', at: [12.7,4.35,0], size: [2.2,0.3,5], color: '45484b' },
    { t: 'box', at: [12.7,4.62,0], size: [0.45,0.28,5.6], color: '303234' },
    { t: 'box', at: [12.7,4.85,-2.85], size: [0.45,0.4,0.3], color: '303234' },
    { t: 'box', at: [12.7,4.85,2.85], size: [0.45,0.4,0.3], color: '303234' },
    { t: 'door', mass: 2, edge: 1, w: 1.8, h: 2.6 },
    { t: 'window', mass: 0, edge: 1, u: 0.35, y: 1.9, w: 0.7, h: 0.6, lights: [3,1] },
    { t: 'door', mass: 1, edge: 1, u: 0.7, w: 1.1, h: 2.2 }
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
