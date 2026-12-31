// Illinois Governor's Mansion: The Illinois Governor’s Mansion in Springfield: a tall red brick Italianate house with a deep white bracketed cornice, a slate roof with a railed deck, a central front gable, tall hooded windows, brick chimneys and a two-level white porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'illinois_governor_s_mansion',
  title: 'Illinois Governor\'s Mansion',
  anchor: [-89.65017145,39.79636],
  heading: -90,
  description: 'The Illinois Governor’s Mansion in Springfield: a tall red brick Italianate house with a deep white bracketed cornice, a slate roof with a railed deck, a central front gable, tall hooded windows, brick chimneys and a two-level white porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8f4c3c', trim: 'e8e3d6', roof: '4c5058', base: 'a89c88', glass: '26303a', door: '3a2a20' },
  mat: { wall: 'brick', roof: 'slate', trim: 'wood_painted_lap', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-14.8,-0.04999999999999982,20.4,24.700000000000003,0] },
      h: 11.6,
      floors: [3.8,4.2,3.6],
      face: { style: 'victorian', bay: 3.6, w: 1.25, h: 0.66, lights: [1,2], surround: 'hood', frame: 'ece8dc', trim: 'e4ded0' },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.8,
      dentils: true,
      corniceColor: 'e4ded0',
      roof: { type: 'mansard', lower: 2, lowerRise: 3, deck: true, over: 0.8 },
      quoins: 'e4ded0'
    },
    {
      of: { rect: [8.2,1.2999999999999998,25.6,21.4,0] },
      h: 9.6,
      floors: [3.4,3.4,2.8],
      face: { style: 'victorian', bay: 3.6, w: 1.25, h: 0.66, lights: [1,2], surround: 'hood', frame: 'ece8dc', trim: 'e4ded0' },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.8,
      dentils: true,
      corniceColor: 'e4ded0',
      roof: { type: 'hip', pitch: 30, over: 0.7 },
      y: 0.02,
      quoins: 'e4ded0'
    },
    {
      of: { rect: [23.1,0.6499999999999999,4.199999999999999,7.7,0] },
      y: 0.04,
      h: 5,
      floors: 1,
      face: { style: 'victorian', bay: 3.6, w: 1.25, h: 0.66, lights: [1,2], surround: 'hood', frame: 'ece8dc', trim: 'e4ded0' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 3, u: 0.5, w: 8, h: 2.6, out: 0.3, window: true },
    {
      t: 'portico',
      mass: 0,
      edge: 3,
      u: 0.5,
      w: 8.4,
      depth: 4,
      h: 4,
      n: 4,
      r: 0.24,
      order: 'ionic',
      y: 1,
      ped: 0,
      rail: 0
    },
    {
      t: 'portico',
      mass: 0,
      edge: 3,
      u: 0.5,
      w: 8,
      depth: 3.6,
      h: 3.6,
      n: 4,
      r: 0.2,
      order: 'ionic',
      y: 5.3,
      ped: 0,
      rail: 1,
      open: true
    },
    { t: 'door', mass: 0, edge: 3, u: 0.5, y: 1, w: 1.8, h: 3.2, head: 'round' },
    { t: 'steps', mass: 0, edge: 3, u: 0.5, w: 5, n: 6, h: 1, out: 0.35 },
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'iron', y: 14.6, h: 0.8, d: -2.2 },
    {
      t: 'chimneys',
      at: [[-20,-10,18.2,1.5,0.9],[-20,10,18.2,1.5,0.9],[-8,-10,18.2,1.5,0.9],[-8,10,18.2,1.5,0.9],[8,0,15,1.3,0.9]],
      color: '87463a'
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
