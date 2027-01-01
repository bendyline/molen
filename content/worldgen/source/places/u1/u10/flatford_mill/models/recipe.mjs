// Flatford Mill: The red brick mill house at Flatford on the Stour: two tall storeys under a steep tile roof, a wall gable on the yard front, round-headed iron windows and a white weatherboarded hoist at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'flatford_mill',
  title: 'Flatford Mill',
  anchor: [1.0216318,51.9588544],
  heading: -23.199,
  description: 'The red brick mill house at Flatford on the Stour: two tall storeys under a steep tile roof, a wall gable on the yard front, round-headed iron windows and a white weatherboarded hoist at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9c5a40', trim: 'e8e4d8', roof: '8a5343', base: '74493a', glass: '37424a', door: 'e4e0d4', wall2: 'e2ded2' },
  mat: { wall: 'brick', wall2: 'wood_painted_lap', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-1.2999999999999998,5.55,19.200000000000003,7.4,0] },
      h: 5.8,
      floors: 2,
      face: { style: 'cottage', bay: 3.1, w: 1.1, h: 0.45 },
      faces: {
        "0": {
          style: 'arched',
          bay: 3.2,
          w: 1.5,
          h: 0.62,
          frame: 'e8e4d8',
          lights: [3,4],
          rows: { "1": { style: 'cottage', w: 1, h: 0.4 } }
        }
      },
      base: { h: 0.35 },
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.3 }
    },
    {
      of: { ring: [[1.25,1.9],[8.35,1.9],[10.37,-8.27],[3.82,-8.88]] },
      y: 0.02,
      h: 5.5,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.1 },
      roof: { type: 'gable', pitch: 45, over: 0.3 }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 0, u: 0.34, w: 6.8, h: 2.9, out: 0.25, window: true },
    { t: 'dormers', mass: 0, edge: 2, n: 3, w: 1.2, h: 1.1, roof: 'gable' },
    { t: 'door', mass: 0, edge: 0, u: 0.73, w: 1.15, h: 2.5 },
    { t: 'boxes', slot: 'wall2', color: 'e2ded2', at: [[7.2,5,9.7,2.6,2.5,1.5]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '6e4a3e',
      faces: [
        [[5.75,7.45,10.6],[7.2,8.35,10.6],[7.2,8.35,8.9],[5.75,7.45,8.9]],
        [[7.2,8.35,10.6],[8.65,7.45,10.6],[8.65,7.45,8.9],[7.2,8.35,8.9]],
        [[5.75,7.45,10.55],[8.65,7.45,10.55],[7.2,8.35,10.55]]
      ]
    },
    { t: 'boxes', at: [[7.2,5.8,10.48,0.9,0.9,0.08]], slot: 'glass' },
    { t: 'chimneys', at: [[-7.5,5.5,11.8,1.4,0.8],[6,-4,11.2,1.1,0.8]] }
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
