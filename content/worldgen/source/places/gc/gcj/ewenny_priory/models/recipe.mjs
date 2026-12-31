// Ewenny Priory: Ewenny Priory Church: a low Norman church of rough grey stone with slate roofs and a broad square crossing tower crowned with stepped battlements and corner pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ewenny_priory',
  title: 'Ewenny Priory',
  anchor: [-3.5677366,51.4887425],
  heading: 66,
  description: 'Ewenny Priory Church: a low Norman church of rough grey stone with slate roofs and a broad square crossing tower crowned with stepped battlements and corner pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  tone: { wall: '8b877b', trim: '9d998c', roof: '4e5259', base: '6e6a5f', glass: '2c343a', door: '3a2e22' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-3.1,8.5,12.4,27,0] },
      h: 6.8,
      floors: 1,
      face: { style: 'romanesque', bay: 6, w: 1.1, h: 0.4, sillAt: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 90, verge: 'coped', maxGable: 18 }
    },
    {
      of: { rect: [4,-6,18,8.8,0] },
      y: 0.02,
      h: 7.2,
      floors: 1,
      face: { style: 'romanesque', bay: 4.5, w: 1, h: 0.42, sillAt: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, verge: 'coped' }
    },
    {
      of: { rect: [-0.2,-16,9.2,12.6,0] },
      y: 0.04,
      h: 6,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1, h: 0.4, sillAt: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 90, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.3,-6],
      w: 8.6,
      h: 17.5,
      y: 0.02,
      stages: [3.2,1.1],
      shrink: 0.98,
      belfry: { n: 2, w: 0.7, h: 0.45, head: 'round' },
      quoins: true,
      top: 'crenel',
      crenel: { w: 0.9, gap: 0.7, h: 1.1, style: 'square' },
      pinnacles: true
    },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 2.8, head: 'round', hood: true },
    { t: 'window', mass: 1, edge: 1, y: 2.4, w: 2.2, h: 3.2, head: 'round' },
    { t: 'wall', path: [[14,4],[14,26],[6,26]], h: [1.5,1.5,1.5], thick: 0.7 }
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
