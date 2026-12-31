// Museum of Cambridge: The Museum of Cambridge, a former inn on Castle Street: cream rendered walls under steep brown tile roofs with small gabled dormers, the name painted large on the south gable, and a brick garden wall before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_cambridge',
  title: 'Museum of Cambridge',
  anchor: [0.11475263,52.21078745],
  heading: -30.964,
  description: 'The Museum of Cambridge, a former inn on Castle Street: cream rendered walls under steep brown tile roofs with small gabled dormers, the name painted large on the south gable, and a brick garden wall before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd8c49a', trim: 'ece6d4', roof: '7a5444', base: '6f665a', glass: '333d44', door: '4a4438', wall2: '8d6a52' },
  mat: { wall: 'plaster_lime', wall2: 'brick', roof: 'tile_flat' },
  masses: [
    {
      of: { ring: [[1,6.2],[6.5,5.9],[5.5,-6],[0.6,-5.8]] },
      h: 5.2,
      floors: 2,
      face: { style: 'cottage', bay: 2.8, w: 1.2, h: 0.5 },
      faces: { "0": 'blank' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.25, gables: [0,2] }
    },
    {
      of: { ring: [[-5.8,3],[0.8,3.4],[0.6,-5.8],[-6.3,-5.2]] },
      h: 5,
      floors: 2,
      face: { style: 'cottage', bay: 2.6, w: 1, h: 0.48 },
      faces: { "1": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.25 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 1, n: 3, w: 1.5, h: 1.3, in: 0.1, roof: 'gable' },
    { t: 'dormers', mass: 1, edge: 0, n: 1, w: 1.8, h: 1.2, in: 0.3, roof: 'gable' },
    { t: 'door', mass: 0, edge: 1, u: 0.3, w: 1.1, h: 2.2 },
    { t: 'chimneys', at: [[-1,-1,11,1.2,0.7],[3.4,-3.5,11.4,0.9,0.6]], slot: 'wall2' },
    { t: 'wall', path: [[-8,7.6],[-2.6,7.7]], thick: 0.4, h: 2.2, slot: 'wall2' },
    { t: 'wall', path: [[-0.8,7.7],[6.6,7.6]], thick: 0.4, h: 2.2, slot: 'wall2' },
    { t: 'sign', at: [3.8,6.1], deg: -3.1, y: 5.75, h: 0.58, text: 'MUSEUM', color: '2a2826', w: 2.6, weight: 0.18 },
    { t: 'sign', at: [3.8,6.1], deg: -3.1, y: 4.92, h: 0.58, text: 'OF', color: '2a2826', w: 1, weight: 0.18 },
    { t: 'sign', at: [3.8,6.1], deg: -3.1, y: 4.09, h: 0.58, text: 'CAMBRIDGE', color: '2a2826', w: 4, weight: 0.18 }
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
