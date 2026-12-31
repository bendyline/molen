// Hereford Cathedral Library: The library building of Hereford Cathedral: two pink sandstone gables facing west, one with a tall mullioned window in a canted bay, one with a round-headed window, joined to low cloister ranges; the cathedral itself is not part of this model.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hereford_cathedral_library',
  title: 'Hereford Cathedral Library',
  anchor: [-2.71661033,52.05405127],
  heading: 3.576,
  description: 'The library building of Hereford Cathedral: two pink sandstone gables facing west, one with a tall mullioned window in a canted bay, one with a round-headed window, joined to low cloister ranges; the cathedral itself is not part of this model.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'a7887a', trim: 'bfa595', roof: '6a6e72', base: '8a7064', glass: '39434d', door: '4a3428' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-23,10.2,16,9.6,0] },
      h: 9.4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'lancet', bay: 3, w: 0.8, h: 0.6 } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-25.7,0.5999999999999999,10.600000000000001,5.6,0] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1 },
      faces: { "3": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-22,4.4,10,2.8,0] },
      h: 7,
      floors: 2,
      face: 'slits',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [6.999999999999999,14.399999999999999,44.8,7.6,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'gothic', bay: 3.6, w: 1.8, h: 0.7 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 35, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [26.4,-3.8499999999999996,5.599999999999998,29.099999999999998,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'gothic', bay: 3.6, w: 1.8, h: 0.7 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 35, dir: 90 },
      y: 0.04
    }
  ],
  parts: [
    { t: 'bay', mass: 0, edge: 3, u: 0.5, w: 4.2, depth: 0.8, y: 0.1, h: 11.6, shape: 'cant', floors: 1, roof: 'flat' },
    { t: 'boxes', slot: 'glass', at: [[-31.86,4.4,10.2,0.1,6.4,2.4]] },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-31.95,4.4,9.399999999999999,0.1,6.4,0.14],[-31.95,4.4,10.2,0.1,6.4,0.14],[-31.95,4.4,11,0.1,6.4,0.14],[-31.95,6.4,10.2,0.1,0.18,2.4],[-31.95,8.6,10.2,0.1,0.18,2.4]]
    },
    { t: 'window', mass: 1, edge: 3, y: 5, w: 1.9, h: 2.6, head: 'round' },
    { t: 'door', mass: 1, edge: 3, w: 1.2, h: 2.4, head: 'pointed', steps: 0 },
    { t: 'turret', mass: 1, corner: 1, w: 1.8, h: 10.4 },
    { t: 'buttresses', mass: 0, edges: [3], n: 1, w: 0.9, d: 0.9, h: 8.6 },
    { t: 'buttresses', mass: 0, edges: [0], n: 3, w: 0.9, d: 1, h: 8.6 },
    { t: 'boxes', slot: 'roof', at: [[-23,12.6,10.2,7,1.6,3.2]] }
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
