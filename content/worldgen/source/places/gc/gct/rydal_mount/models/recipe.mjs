// Rydal Mount: Rydal Mount, the house of Wordsworth above Rydal Water: a cream roughcast house with a dark slate roof, tall round chimneys, a wide bay window and a taller gabled wing at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rydal_mount',
  title: 'Rydal Mount',
  anchor: [-2.98239916,54.44876446],
  heading: 80.538,
  description: 'Rydal Mount, the house of Wordsworth above Rydal Water: a cream roughcast house with a dark slate roof, tall round chimneys, a wide bay window and a taller gabled wing at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e4dcc4', trim: 'f0ece0', roof: '55585a', base: 'b8b09c', glass: '333c44', door: '3a4a3a' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stucco' },
  masses: [
    {
      of: { rect: [3,0.4,11.6,16.6,0] },
      h: 5.3,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.5,
        h: 0.52,
        sillAt: 0.28,
        surround: 'flat',
        trim: 'cfc6ae',
        frame: 'f4f2ea',
        lights: [3,3]
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.3, gableColor: 'e4dcc4' }
    },
    {
      of: { rect: [3.4,-5.6,11.4,5,0] },
      h: 6.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.5,
        h: 0.52,
        sillAt: 0.28,
        surround: 'flat',
        trim: 'cfc6ae',
        frame: 'f4f2ea',
        lights: [3,3]
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.3, gableColor: 'e4dcc4' },
      y: 0.02
    },
    {
      of: { rect: [-6,-4.6,5.2,7.8,0] },
      h: 4,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1,
        h: 0.52,
        sillAt: 0.28,
        surround: 'flat',
        trim: 'cfc6ae',
        frame: 'f4f2ea',
        lights: [3,3]
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 33, dir: 0, over: 0.3, gableColor: 'e4dcc4' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'bay', mass: 0, edge: 1, x: 8.4, w: 4, depth: 1.1, h: 2.9, shape: 'cant', floors: 1, roof: 'hip' },
    { t: 'box', at: [3,8.4,7.4], size: [0.9,1.6,0.9], slot: 'wall', deg: 0 },
    { t: 'turned', at: [3,7.4], n: 8, slot: 'wall', layers: [[9.1,0.38],[10.6,0.3],[10.75,0.42],[10.9,0.28]] },
    { t: 'box', at: [3,8.200000000000001,0.5], size: [0.9,1.6,0.9], slot: 'wall', deg: 0 },
    {
      t: 'turned',
      at: [3,0.5],
      n: 8,
      slot: 'wall',
      layers: [[8.9,0.38],[10.4,0.3],[10.55,0.42],[10.700000000000001,0.28]]
    },
    { t: 'box', at: [7.6,8.8,-5.6], size: [0.9,1.6,0.9], slot: 'wall', deg: 0 },
    { t: 'turned', at: [7.6,-5.6], n: 8, slot: 'wall', layers: [[9.5,0.38],[11,0.3],[11.15,0.42],[11.3,0.28]] },
    { t: 'door', mass: 0, edge: 1, x: 2.2, w: 1.1, h: 2.3 }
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
