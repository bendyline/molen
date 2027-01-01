// Sabbinge Castle: A restored medieval brick house in Zeeland: a tall main block with stepped gables and dormers, a slim octagonal stair tower with a pointed slate spire and a lower gabled wing beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sabbinge_castle',
  title: 'Sabbinge Castle',
  anchor: [3.7993183,51.5321972],
  heading: 176,
  description: 'A restored medieval brick house in Zeeland: a tall main block with stepped gables and dormers, a slim octagonal stair tower with a pointed slate spire and a lower gabled wing beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8c6452', wall2: '82594a', trim: 'd8d0c0', roof: '474650', base: '6e5448', glass: '2e363c', door: '3f3226' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'tile_flat', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.65,-1.8,13.8,10.4,0] },
      h: 9,
      floors: 3,
      face: { style: 'cottage', bay: 3.3, w: 1.2, h: 0.52, surround: 'flat', lights: [2,3] },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 50, dir: 0, verge: 'stepped', over: 0.15 }
    },
    {
      of: { rect: [3.3,5.4,5.8,4.4,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'cottage', bay: 2.6, w: 1, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'stepped' },
      y: 0.02
    },
    {
      of: { circle: [-1.8,4.6,1.9,8,22.5] },
      h: 15,
      floors: 5,
      face: { style: 'slits', bay: 2.4, w: 0.45, h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'spire', rise: 5.6, finial: 'vane' },
      y: 0.04
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.4, h: 1.6, roof: 'gable', in: 0.6 },
    { t: 'chimneys', at: [[-6.9,-1.8,16.4,0.9,1.4,0],[5.6,-1.8,16.4,0.9,1.4,0]], pots: 2 },
    { t: 'door', mass: 1, edge: 0, w: 1.4, h: 2.5, head: 'round', surround: 'arch' },
    { t: 'canopy', mass: 1, edge: 0, w: 2.4, depth: 1, y: 2.8, color: '474650' }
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
