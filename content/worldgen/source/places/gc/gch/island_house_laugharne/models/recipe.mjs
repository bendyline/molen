// Island House, Laugharne: A long grey rubble-stone house with steep slate roofs, dormers, tall stone chimneys and a crenellated street wall with a pointed arch doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'island_house_laugharne',
  title: 'Island House, Laugharne',
  anchor: [-4.46334476,51.76958159],
  heading: -35.538,
  description: 'A long grey rubble-stone house with steep slate roofs, dormers, tall stone chimneys and a crenellated street wall with a pointed arch doorway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: '8d857a', trim: 'b7ab97', roof: '62666c', base: '726b60', glass: '333a40', door: '2f5a3c' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-3.2,-2.2,22,13.4,0] },
      h: 6,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1 },
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.25, maxGable: 18, verge: 'coped' }
    },
    {
      of: { rect: [-10.9,-3,7,17,0] },
      h: 6,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 1 },
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [2,7.2,13,8.2,0] },
      h: 5,
      floors: 2,
      y: 0.02,
      face: { style: 'cottage', bay: 3.4, w: 0.9 },
      roof: { type: 'hip', pitch: 38, over: 0.2 }
    },
    { of: { rect: [12.8,6.5,10.2,4.8,0] }, h: 3.4, floors: 1, face: 'cottage', roof: { type: 'gable', pitch: 35 } },
    { of: { rect: [-16.3,-3,4,10,0] }, h: 4.2, floors: 1, face: 'cottage', roof: { type: 'hip', pitch: 35 } }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [2], n: 3, w: 1.3, h: 1.2, in: 0.6, roof: 'gable' },
    { t: 'chimneys', at: [[7,-2.2,13,1.8,1.1],[7,2.6,11.8,1.5,1],[-10.9,4,11.4,1.4,1]] },
    { t: 'wall', path: [[18,-2],[18,-10.4],[14.6,-10.4]], thick: 0.55, h: 4.6, crenel: { w: 0.6, gap: 0.45, h: 0.5 } },
    {
      t: 'gate',
      at: [12.8,-10.4],
      w: 3.6,
      h: 4.4,
      thick: 0.6,
      arches: [{"w":1.6,"h":2.9,"head":"pointed"}],
      crenel: { w: 0.55, gap: 0.4, h: 0.45 }
    },
    { t: 'box', at: [12.8,0,-10.3], size: [1.56,2.3,0.15], color: '2f5a3c' },
    { t: 'wall', path: [[11,-10.4],[7.8,-10.4]], thick: 0.55, h: 4, crenel: { w: 0.6, gap: 0.45, h: 0.5 } }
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
