// Drummond Castle: Drummond Castle: a tall square tower house with a corbelled battlemented top beside a later mansion with steep slate roofs, stepped gables and conical turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'drummond_castle',
  title: 'Drummond Castle',
  anchor: [-3.87055,56.3406215],
  heading: 76,
  description: 'Drummond Castle: a tall square tower house with a corbelled battlemented top beside a later mansion with steep slate roofs, stepped gables and conical turrets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.23,30.29],[-13.71,15.24],[-4.45,14.99],[-2.48,15.98],[-2.8,20.69],[-0.75,20.68],[-0.54,24.66],[23.3,24.12],[23.57,7.99],[2.37,8.84],[2.45,3.06],[-3.41,3.3],[-10.04,1.15],[-11.54,-31.81],[-17.84,-31.16],[-23.57,-30.04],[-22.81,-7.16],[-19.75,-7.08],[-19.8,30.77]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '96796a', wall2: '8a7a70', trim: 'c2b4a4', roof: '4a4e56', base: '7a685c', glass: '2a3238', door: '3a2a22' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 10.5,
      floors: 3,
      face: { style: 'victorian', bay: 3.4, w: 1.1, h: 0.55, surround: 'none', frame: 'e6e0d0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, verge: 'stepped', maxGable: 20, over: 0.2 }
    },
    {
      of: { rect: [18,-13,13,11,14] },
      h: 22,
      floors: [4,4,4,4,3,3],
      face: { style: 'cottage', bay: 4.4, w: 0.9, h: 0.45, surround: 'none' },
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.9, gap: 0.6, h: 0.6 } },
      slot: 'wall2',
      color: '877870'
    },
    {
      of: { rect: [18.4,-13,7,6,14] },
      y: 22,
      h: 2.6,
      slot: 'wall2',
      color: '877870',
      face: 'cottage',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, verge: 'stepped' }
    },
    {
      of: { rect: [27,-8,7,9,14] },
      y: 0.02,
      h: 9,
      floors: 2,
      face: { style: 'victorian', bay: 3.4, w: 1.1, h: 0.55, surround: 'none', frame: 'e6e0d0' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, verge: 'stepped' }
    },
    {
      of: { circle: [-4,-9.5,2.6,12] },
      y: 0.02,
      h: 13,
      floors: 3,
      face: { style: 'cottage', bay: 3, w: 0.8, h: 0.45 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6.5, finial: 'spire' }
    },
    {
      of: { circle: [-4.5,25,2.6,12] },
      y: 0.02,
      h: 13,
      floors: 3,
      face: { style: 'cottage', bay: 3, w: 0.8, h: 0.45 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6.5, finial: 'spire' }
    },
    {
      of: { circle: [-31,-8,2.6,12] },
      y: 0.02,
      h: 13,
      floors: 3,
      face: { style: 'cottage', bay: 3, w: 0.8, h: 0.45 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6.5, finial: 'spire' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [12], n: 6, w: 1.6, h: 1.6, in: 0.3, roof: 'gable' },
    { t: 'dormers', mass: 0, edges: [8], n: 3, w: 1.6, h: 1.6, in: 0.3, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-17,-18,19,1.8,0.9,70],[-16,2,19,1.8,0.9,70],[-13,18,19,1.8,0.9,70],[10,15,19,0.9,1.8,70],[21,-17,27,1.6,0.9,14]]
    },
    { t: 'flag', at: [15,-12], y: 23, h: 8, color: '2a5aa8' },
    { t: 'door', mass: 0, edge: 12, u: 0.5, w: 1.8, h: 2.8, head: 'round' }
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
