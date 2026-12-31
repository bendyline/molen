// Tulloch Castle: A cream-walled Scottish castle house, now a hotel: a battlemented tower block with a round corner turret and flag at one end, and a slate-roofed range with stone gables beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tulloch_castle',
  title: 'Tulloch Castle',
  anchor: [-4.4334312,57.6093808],
  heading: 87,
  description: 'A cream-walled Scottish castle house, now a hotel: a battlemented tower block with a round corner turret and flag at one end, and a slate-roofed range with stone gables beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30,
    z: -20.8,
    step: 6,
    nx: 11,
    h: [4.6,3.6,2.8,2,1.2,0.4,-0.4,-1.2,-1.9,-2.6,-3.3,4.5,3.6,2.7,1.8,1,0.2,-0.6,-1.4,-2.1,-2.8,-3.5,4.4,3.5,2.6,1.7,0.9,0.1,-0.7,-1.5,-2.2,-2.9,-3.5,4.3,3.4,2.6,1.7,0.8,0,-0.8,-1.6,-2.3,-3,-3.6,4.2,3.4,2.5,1.6,0.8,0,-0.8,-1.6,-2.3,-3,-3.7,4.2,3.3,2.5,1.7,0.8,-0.1,-0.9,-1.7,-2.4,-3.1,-3.8,4.3,3.4,2.5,1.7,0.8,-0.1,-0.9,-1.7,-2.4,-3.1,-3.8,4.3,3.5,2.6,1.7,0.7,-0.1,-0.9,-1.7,-2.4,-3.2,-3.9]
  }
};

const design = {
  tone: { wall: 'd6c6a2', wall2: 'c6b690', trim: 'e5d8b8', roof: '575b63', base: 'a8997a', glass: '333c45', door: '553a28' },
  mat: { wall: 'stucco', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [13.5,-2,19,28,0] },
      h: 12.6,
      floors: [4.4,4.2,4],
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.58, surround: 'flat', lights: [2,3] },
      base: { h: 0.8, out: 0.12 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.6 } }
    },
    {
      of: { ring: [[-25.1,-13.8],[-20,-14],[-19.9,-16.4],[4,-16.3],[4,-6],[-25.4,-6]] },
      h: 9.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.56 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 0, verge: 'coped' },
      y: 0.02
    },
    {
      of: { ring: [[-25.4,-6],[-17,-6],[-17,12.3],[-19.5,16.6],[-22.2,16.6],[-24.7,14.6],[-25.6,13.4]] },
      h: 9.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.56 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 90, verge: 'coped' }
    },
    {
      of: { ring: [[-17,4],[4,4],[4,9.8],[-5.9,9.5],[-6,12.3],[-17,12.3]] },
      h: 9.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.56 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 44, dir: 0, verge: 'coped' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turret', mass: 0, corner: 0, r: 1.9, y: 8.6, h: 7.6, corbel: true, top: 'crenel' },
    { t: 'tower', at: [21.6,11], r: 2.1, n: 'round', h: 17, stages: [1], belfry: false, top: 'crenel', y: 0.02 },
    { t: 'flag', at: [21.6,11], y: 17, h: 4 },
    { t: 'gable', mass: 2, edge: 5, w: 4.6, h: 3.4, rise: 2, window: true },
    { t: 'gable', mass: 1, edge: 2, u: 0.3, w: 4, h: 2.4, rise: 2, window: true },
    { t: 'gable', mass: 1, edge: 2, u: 0.75, w: 4, h: 2.4, rise: 2, window: true },
    { t: 'gable', mass: 3, edge: 2, w: 4, h: 2.4, rise: 2, window: true },
    { t: 'dormers', mass: 1, n: 4, w: 1.3, h: 1.5, roof: 'gable', in: 0.6 },
    {
      t: 'chimneys',
      at: [[-23,-10,16.5,1.8,0.8,0],[-8,-11,16.5,1.8,0.8,0],[2,-11,16.5,1.8,0.8,0],[-21,3,16.5,0.8,1.8,0],[-21,14,16.5,0.8,1.8,0],[8,-12,17,1.8,0.8,0],[18,6,17,0.8,1.8,0]],
      pots: 3
    },
    { t: 'door', mass: 0, edge: 1, w: 1.8, h: 3, head: 'round', surround: 'arch', steps: 3 }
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
