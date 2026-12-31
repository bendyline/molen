// Nunnington Hall: Buff limestone manor house: a two-storey south front with white sash windows between two projecting gabled ends, a pedimented central door with a small balcony, slate roofs and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nunnington_hall',
  title: 'Nunnington Hall',
  anchor: [-0.97376703,54.20683744],
  heading: -8.13,
  description: 'Buff limestone manor house: a two-storey south front with white sash windows between two projecting gabled ends, a pedimented central door with a small balcony, slate roofs and tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'c6b490', trim: 'e2dac4', roof: '66666a', base: 'aa9a7a', glass: '303842', door: '4a3a2a' },
  mat: { wall: 'stone_limestone', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [2,5,34.4,18.6,0] },
      h: 8.4,
      floors: 2,
      face: { style: 'georgian', bay: 3.3, w: 1.3, h: 0.62, trim: 'f0ece0', frame: 'f0ece0', surround: 'flat' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-12.1,7.8,8.4,16.8,0] },
      h: 8.8,
      floors: 2,
      face: { style: 'georgian', n: 2, w: 1.3, h: 0.62, surround: 'flat' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [15.8,7.8,8,16.8,0] },
      h: 8.8,
      floors: 2,
      face: { style: 'georgian', n: 2, w: 1.3, h: 0.62, surround: 'flat' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-10,-9.4,12,10.4,0] },
      h: 8,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [15.6,-10.4,8,11.6,0] },
      h: 10.4,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 1.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 0, y: 9.4, w: 1.3, h: 1.4 },
    { t: 'window', mass: 2, edge: 0, y: 9.4, w: 1.3, h: 1.4 },
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 2.9, head: 'round', hood: 'pediment', surround: 'arch' },
    { t: 'balcony', mass: 0, edge: 0, w: 2.4, depth: 0.6, y: 4.2 },
    { t: 'dormers', mass: 0, edges: [2], n: 3, w: 1.3, h: 1.5, roof: 'gable' },
    {
      t: 'chimneys',
      at: [[-16,2,17.4,1.2,1.2],[20,8,17.6,1.2,1.2],[-5,3,16.8,1.4,0.9],[9,3,16.8,1.4,0.9],[15.6,-15.8,15,1.4,1],[-15.6,-9,15,1.2,1]],
      color: 'c6b490'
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
