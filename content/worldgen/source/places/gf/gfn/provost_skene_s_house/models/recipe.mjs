// Provost Skene's House: Provost Skene's House in Aberdeen: a tall rubble granite town house of four and five storeys round a small court, with two round corner turrets under conical slate caps, crow-stepped gables, big chimneys and an arched gateway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'provost_skene_s_house',
  title: 'Provost Skene\'s House',
  anchor: [-2.09750748,57.14827572],
  heading: -51.633,
  description: 'Provost Skene\'s House in Aberdeen: a tall rubble granite town house of four and five storeys round a small court, with two round corner turrets under conical slate caps, crow-stepped gables, big chimneys and an arched gateway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9c8b7c', trim: 'b4a596', roof: '50555e', base: '857568', glass: '323a42', door: '4a3020' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.10000000000000009,-2.85,14.600000000000001,8.3,0] },
      h: 13,
      floors: 4,
      face: { style: 'georgian', bay: 2.8, w: 0.9, h: 0.5, lights: [2,3], surround: 'flat', trim: 'b4a596', frame: 'e8e4da' },
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.2, gableColor: '9c8b7c' }
    },
    {
      of: { rect: [-11.25,-0.25,8.100000000000001,13.9,0] },
      h: 9.6,
      floors: 3,
      face: { style: 'georgian', bay: 2.8, w: 0.9, h: 0.5, lights: [2,3], surround: 'flat', trim: 'b4a596', frame: 'e8e4da' },
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.15, verge: 'stepped', gableColor: '9c8b7c', maxGable: 18 },
      y: 0.02
    },
    {
      of: { rect: [10.95,-1,7.3,11.6,0] },
      h: 14.6,
      floors: 4,
      face: { style: 'georgian', bay: 2.8, w: 0.9, h: 0.5, lights: [2,3], surround: 'flat', trim: 'b4a596', frame: 'e8e4da' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1 },
      y: 0.02
    },
    {
      of: { circle: [-6.8,1.4,1.9,16,0] },
      h: 16.6,
      floors: 5,
      face: { style: 'slits', bay: 2.4, w: 0.5, h: 0.35 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 3.8, color: '50555e', finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [7.3,2.2,1.9,16,0] },
      h: 16.6,
      floors: 5,
      face: { style: 'slits', bay: 2.4, w: 0.5, h: 0.35 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 3.8, color: '50555e', finial: 'ball' },
      y: 0.02
    },
    {
      of: { rect: [-5.1,2.35,4.2,2.0999999999999996,0] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'shed', down: 0, pitch: 30 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, x: 8.4, w: 1.6, h: 2.8, head: 'round', surround: 'arch' },
    { t: 'dormers', mass: 0, edge: 0, n: 3, w: 1, h: 1.2, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-11.2,5.4,17.6,1.7,0.9],[-11.2,-6,17.2,1.7,0.9],[-1,-2.8,21,2,0.9],[12,-5,17.6,1.6,0.9]],
      color: '8e7e70'
    }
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
