// Seneca Falls: The Wesleyan Chapel of the 1848 women's rights convention, a plain brick meeting house with a gabled front, beside the brick visitor center and the long stone wall that carries the Declaration of Sentiments.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'seneca_falls',
  title: 'Seneca Falls',
  anchor: [-76.7996867,42.9107837],
  heading: -0.009643,
  description: 'The Wesleyan Chapel of the 1848 women\'s rights convention, a plain brick meeting house with a gabled front, beside the brick visitor center and the long stone wall that carries the Declaration of Sentiments.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-7.24,9.8],[7.43,9.88],[7.24,-9.8],[-7.21,-9.88]] },
    { ring: [[-29.51,12.21],[-30.48,-19.5],[-47.31,-18.89],[-46.35,12.59]] }
  ],
  parts: []
};

const design = {
  front: 0,
  bury: 2.5,
  tone: {
    wall: 'a15c47',
    wall2: 'a9674d',
    trim: 'e4ded0',
    roof: '6b6660',
    roof2: '8d8a83',
    base: 'a7a094',
    glass: '55646c',
    door: '5b4634'
  },
  mat: {
    wall: 'brick',
    wall2: 'brick',
    trim: 'wood_painted_lap',
    base: 'stone_limestone',
    roof: 'shingle_cedar',
    roof2: 'membrane',
    door: 'wood_painted_lap'
  },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.1, w: 1.15, h: 0.56, lights: [4,5], surround: 'lintel' },
      faces: { "2": 'blank' },
      base: { h: 0.55, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 27, over: 0.35 }
    },
    {
      of: 'plan:1',
      h: 9.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.7, w: 1.6, h: 0.56, lights: [3,3], surround: 'lintel' },
      base: { h: 1, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8, slot: 'roof2' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.3, w: 1.5, h: 2.7, lights: 1, surround: 'flat' },
    { t: 'door', mass: 0, edge: 0, u: 0.7, w: 1.5, h: 2.7, lights: 1, surround: 'flat' },
    { t: 'relief', mass: 0, edge: 0, w: 1.5, y: 8.3, h: 0.75, d: 0.08, color: 'e4ded0' },
    {
      t: 'portico',
      mass: 1,
      edge: 3,
      w: 5.2,
      depth: 2.2,
      h: 3.9,
      n: 4,
      order: 'doric',
      ped: 0,
      color: 'e4ded0',
      near: 1
    },
    { t: 'door', mass: 1, edge: 3, w: 1.8, h: 2.8, lights: 1, near: 1 },
    { t: 'wall', path: [[-19,12.5],[-19,-17.5]], h: 2.2, thick: 0.7, color: '6f757a', slot: 'base' },
    { t: 'wall', path: [[-17.9,12.5],[-17.9,-17.5]], h: 0.45, thick: 0.5, color: '8b8f90', slot: 'base', near: 1 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
