// Albin Polasek House and Studio: The sculptor Albin Polasek’s villa on Lake Osceola: ochre stucco under a gray-blue tile roof, an outside stair to the upper floor, a navy awning over the door, a chimney with a red ball and a courtyard entered through an arched gateway set with terracotta tiles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'albin_polasek_house_and_studio',
  title: 'Albin Polasek House and Studio',
  anchor: [-81.34409872,28.59645362],
  heading: 86.987,
  description: 'The sculptor Albin Polasek’s villa on Lake Osceola: ochre stucco under a gray-blue tile roof, an outside stair to the upper floor, a navy awning over the door, a chimney with a red ball and a courtyard entered through an arched gateway set with terracotta tiles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c9913f', trim: 'e2b866', roof: '59626c', base: 'a8793a', glass: '2e3636', door: '3a2a20' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-10,1.4],[9.8,1.5],[9.9,-6.3],[-9.8,-7.1]] },
      h: 6.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 0.95, h: 1.35, lights: [2,3], frame: '4a3a2c', surround: 'flat', trim: 'e2b866' },
      base: false,
      cornice: 'eaves',
      corniceColor: '8a6a44',
      roof: { type: 'gable', pitch: 24, over: 0.45, dir: 0, gables: [1,3] }
    },
    {
      of: { ring: [[-10.2,6.5],[2.9,7.2],[2.9,1.4],[-10,1.4]] },
      h: 6,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 0.95, h: 1.35, lights: [2,3], frame: '4a3a2c', surround: 'flat', trim: 'e2b866' },
      base: false,
      cornice: 'eaves',
      corniceColor: '8a6a44',
      roof: { type: 'hip', pitch: 24, over: 0.45 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.28, w: 1.4, h: 2.7, head: 'round' },
    { t: 'canopy', mass: 0, edge: 0, u: 0.28, y: 2.8, w: 2.8, depth: 1.3, color: '2a3666' },
    {
      t: 'sheet',
      faces: [
        [[3,0.1,2.65],[9.6,0.1,2.65],[3,3.2,2.65]],
        [[3,3.2,1.55],[9.6,0.1,1.55],[3,0.1,1.55]],
        [[3,3.2,1.55],[3,3.2,2.65],[9.6,0.1,2.65],[9.6,0.1,1.55]]
      ],
      color: 'b8823a'
    },
    {
      t: 'boxes',
      at: [[9.2,0.2,2.75,0.14,0.8,0.14],[8.66,0.49,2.75,0.14,0.8,0.14],[8.12,0.78,2.75,0.14,0.8,0.14],[7.58,1.07,2.75,0.14,0.8,0.14],[7.04,1.36,2.75,0.14,0.8,0.14],[6.5,1.65,2.75,0.14,0.8,0.14],[5.96,1.94,2.75,0.14,0.8,0.14],[5.42,2.23,2.75,0.14,0.8,0.14],[4.88,2.52,2.75,0.14,0.8,0.14],[4.34,2.81,2.75,0.14,0.8,0.14],[3.8,3.1,2.75,0.14,0.8,0.14]],
      color: 'e8dcc0'
    },
    { t: 'rods', lines: [[[9.2,1,2.75],[3.8,3.9,2.75],0.09]], color: 'e8dcc0' },
    {
      t: 'boxes',
      at: [[2.98,1.2,6.4,0.06,0.4,0.4],[2.98,1.95,6.4,0.06,0.4,0.4],[2.98,2.7,6.4,0.06,0.4,0.4],[2.98,3.45,6.4,0.06,0.4,0.4],[2.98,4.2,6.4,0.06,0.4,0.4],[2.98,4.95,6.4,0.06,0.4,0.4]],
      color: 'a85a40'
    },
    {
      t: 'gate',
      at: [6.6,10],
      deg: 0,
      w: 3.4,
      h: 4.2,
      thick: 0.6,
      arches: [{"w":2,"h":3.2,"head":"round"}],
      roof: false,
      color: 'c9913f'
    },
    {
      t: 'boxes',
      at: [[5.2,1.6,10.33,0.36,0.36,0.06],[5.3,2.7,10.33,0.36,0.36,0.06],[5.95,3.6,10.33,0.36,0.36,0.06],[7.25,3.6,10.33,0.36,0.36,0.06],[7.9,2.7,10.33,0.36,0.36,0.06],[8,1.6,10.33,0.36,0.36,0.06]],
      color: 'a85a40'
    },
    { t: 'boxes', at: [[-2.3,0,10,14.4,1,0.35],[9.6,0,10,2.6,1,0.35],[10.9,0,6,0.35,1,8]], color: 'c9913f' },
    { t: 'chimneys', at: [[-3,-2.8,9.4,1,0.9,0]], color: 'c9913f', pots: false },
    { t: 'turned', at: [-3,-2.8], layers: [[9.4,0.18],[9.6,0.34],[9.9,0.36],[10.15,0.2],[10.2,0.02]], color: '9a3e30' }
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
