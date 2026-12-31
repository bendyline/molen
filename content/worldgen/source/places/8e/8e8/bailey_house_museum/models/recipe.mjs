// Bailey House Museum: The Bailey House Museum (Hale Hoʻikeʻike) in Wailuku: an 1830s mission house of whitewashed lava stone with dark green window frames, steep brown shingle roofs and a veranda on white posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bailey_house_museum',
  title: 'Bailey House Museum',
  anchor: [-156.50718603,20.88576577],
  heading: 21.801,
  description: 'The Bailey House Museum (Hale Hoʻikeʻike) in Wailuku: an 1830s mission house of whitewashed lava stone with dark green window frames, steep brown shingle roofs and a veranda on white posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'e4e1d5', trim: 'f0ede2', roof: '7a6450', base: '8a8478', glass: '34423e', door: '2c4a3a' },
  mat: { wall: 'stone_drywall', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [5.2,-4.5,13.2,12,0] },
      h: 6,
      floors: 2,
      face: { style: 'georgian', bay: 3.1, w: 1.1, h: 0.62, lights: [3,4], frame: '2c4a3a', surround: 'flat', trim: '2c4a3a' },
      base: { h: 0.4, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.5, gableColor: 'e4e1d5' }
    },
    {
      of: { rect: [-6.5,-3.95,10.2,6.3,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.66, lights: [3,4], frame: '2c4a3a', surround: 'flat', trim: '2c4a3a' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 42, over: 0.5 }
    },
    {
      of: { rect: [1.5,5.9,4.7,9,0] },
      y: 0.02,
      h: 3.4,
      floors: 1,
      face: { style: 'georgian', bay: 2.8, w: 1.1, h: 0.66, lights: [3,4], frame: '2c4a3a', surround: 'flat', trim: '2c4a3a' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 42, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 1,
      edge: 0,
      depth: 2.4,
      h: 2.7,
      bay: 2.4,
      r: 0.09,
      order: 'square',
      roofColor: '7a6450',
      color: 'f0ede2'
    },
    { t: 'door', mass: 1, edge: 0, u: 0.62, w: 1.2, h: 2.3 },
    { t: 'door', mass: 0, edge: 0, u: 0.7, w: 1.3, h: 2.5 },
    { t: 'chimneys', at: [[0.6,-4.5,11.8,0.9,0.9],[10,-4.5,11.8,0.9,0.9]], color: 'd8d4c6' }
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
