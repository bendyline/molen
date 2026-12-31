// Kilravock Castle: Kilravock Castle: a tall square tower of pinkish stone with a corbelled battlement, set against buff harled house ranges of three to five storeys under steep slate roofs with crow gables and chimneys, round a small court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kilravock_castle',
  title: 'Kilravock Castle',
  anchor: [-3.98161814,57.51894064],
  heading: -48.36646066,
  description: 'Kilravock Castle: a tall square tower of pinkish stone with a corbelled battlement, set against buff harled house ranges of three to five storeys under steep slate roofs with crow gables and chimneys, round a small court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 8,
  tone: { wall: 'b3a48d', wall2: 'a27c67', trim: 'c5b69c', roof: '4c5158', base: '877b6a', glass: '333c44', door: '43342a' },
  mat: { wall: 'stucco', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-13,6.8,22,11,0] },
      h: 9,
      floors: [3.2,3,2.8],
      face: { style: 'georgian', bay: 3.4, w: 0.95, h: 0.55, surround: 'flat', trim: 'd5ccb8', frame: 'e8e4da', lights: [2,3] },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [12,2,9.4,19,0] },
      h: 14,
      floors: [3,2.8,2.8,2.8,2.6],
      face: { style: 'georgian', bay: 3.4, w: 0.95, h: 0.55, surround: 'flat', trim: 'd5ccb8', frame: 'e8e4da', lights: [2,3] },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'stepped', over: 0.1 },
      y: 0.02
    },
    {
      of: { rect: [20,-1.5,7,21,0] },
      h: 9.4,
      floors: [3.4,3,3],
      face: { style: 'georgian', bay: 3.4, w: 0.95, h: 0.55, surround: 'flat', trim: 'd5ccb8', frame: 'e8e4da', lights: [2,3] },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [-20.5,-5,7.2,14,0] },
      h: 7,
      floors: [3.6,3.4],
      face: { style: 'georgian', bay: 3.4, w: 0.95, h: 0.55, surround: 'flat', trim: 'd5ccb8', frame: 'e8e4da', lights: [2,3] },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped', over: 0.2 }
    },
    {
      of: { rect: [1.6,-5.6,10,10.4,0] },
      y: 0.02,
      h: 19,
      floors: [4,3.8,3.8,3.8,3.6],
      slot: 'wall2',
      face: { style: 'slits', bay: 4.6, w: 0.7, h: 0.35 },
      base: { h: 0.6 },
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [1,-12,6.4,5,0] },
      h: 5.4,
      floors: [2.8,2.6],
      face: { style: 'georgian', bay: 3.4, w: 0.95, h: 0.55, surround: 'flat', trim: 'd5ccb8', frame: 'e8e4da', lights: [2,3] },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, verge: 'coped', over: 0.2 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[-22,6.8,16.4,0.9,1.6],[-10,6.8,16.4,0.9,1.6],[12,10.8,21,1.8,0.9],[12,-6.8,21,1.8,0.9],[20,3,15,1.6,0.9],[-20.5,-11,12,1.6,0.9]],
      color: '9d8c76',
      pots: 2
    },
    { t: 'cupola', at: [3.6,-5], y: 19, r: 1.4, drum: 1.6, rise: 1.4, shape: 'spire', n: 4 },
    { t: 'rods', lines: [[[0,19,-6],[0,26.5,-6],0.07]], color: 'd8d4cc' },
    { t: 'door', mass: 1, edge: 2, w: 1.5, h: 2.5, hood: true }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
