// Sea Lion Rocks railway station: Small cream station house with a slate roof, a gable with dark red boards and the name board facing the platform, red window frames and a lower wing with a brown door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sea_lion_rocks_railway_station',
  title: 'Sea Lion Rocks railway station',
  anchor: [-4.41709233,54.17733593],
  heading: -35,
  description: 'Small cream station house with a slate roof, a gable with dark red boards and the name board facing the platform, red window frames and a lower wing with a brown door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  tone: { wall: 'e6dfc4', trim: '8e3a34', roof: '575a60', base: '8a8478', glass: '333e46', door: '6a3028' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: { rect: [1.6,-0.4,6.8,9.6,2] },
      h: 3,
      floors: 1,
      face: { bay: 2.6, w: 1.3, h: 0.46, sillAt: 0.34, lights: [3,2], surround: 'flat', trim: '8e3a34', frame: '8e3a34' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 0.45, verge: 'board', trim: '6e2c2a', gableColor: 'e6dfc4', dir: 92 }
    },
    {
      of: { rect: [-4.3,1.4,5,5.8,2] },
      h: 2.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, over: 0.45, verge: 'board', trim: '6e2c2a', gableColor: 'e6dfc4', dir: 2 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 2.2, h: 2.2 },
    { t: 'relief', mass: 0, edge: 0, w: 3.8, y: 2.85, h: 0.75, d: 0.09, color: '8e3a34' },
    { t: 'relief', mass: 0, edge: 0, w: 3.5, y: 2.97, h: 0.51, d: 0.13, color: 'f2efe2' },
    { t: 'relief', mass: 0, edge: 0, w: 2.8, y: 3.11, h: 0.22, d: 0.17, color: '5a2a28' },
    { t: 'chimneys', at: [[-5.4,1.4,4.9,0.55,0.55]], color: 'b0a890' },
    { t: 'rods', color: '3a3c3a', lines: [[[-2,0,6.6],[-2,2.2,6.6],0.04]] },
    { t: 'turned', at: [-2,6.6], layers: [[1.85,1.25],[2.3,0.05]], n: 8, color: 'b8342c', slot: 'trim' },
    { t: 'rods', color: '3a3c3a', lines: [[[2.8,0,7.2],[2.8,2.2,7.2],0.04]] },
    { t: 'turned', at: [2.8,7.2], layers: [[1.85,1.25],[2.3,0.05]], n: 8, color: '2e4e9a', slot: 'trim' },
    { t: 'box', at: [-2,0.7,6.6], size: [0.9,0.06,0.9], color: '2e3230', deg: 0 },
    { t: 'box', at: [2.8,0.7,7.2], size: [0.9,0.06,0.9], color: '2e3230', deg: 0 }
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
