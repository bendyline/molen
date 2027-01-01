// Sodankylä Old Church: The old church of Sodankyla, a small tarred timber church from the 17th century: dark vertical boards on a fieldstone footing, a steep weathered shingle roof with carved wooden spikes on the gable ends and a gabled porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sodankyla_old_church',
  title: 'Sodankylä Old Church',
  anchor: [26.59685117,67.41461791],
  heading: 108.43494882,
  description: 'The old church of Sodankyla, a small tarred timber church from the 17th century: dark vertical boards on a fieldstone footing, a steep weathered shingle roof with carved wooden spikes on the gable ends and a gabled porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.68,7.84],[5.11,-7.52],[-4.64,-7.78],[-4.96,7.56]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '523228', trim: '3a261e', roof: '4c4a48', base: '77736a', glass: '2b3036', door: '35221a' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 7,
        w: 1,
        h: 0.3,
        sillAt: 0.42,
        frame: 'd8d2c4',
        lights: [2,3],
        surround: 'flat',
        trim: 'd8d2c4'
      },
      faces: { "1": 'blank' },
      base: { h: 0.5, out: 0.25, color: '77736a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.55, gableColor: '523228', verge: 'board' }
    },
    {
      of: { rect: [-0.3,8.9,4.4,3,0] },
      h: 2.7,
      floors: 1,
      face: 'blank',
      base: { h: 0.4, out: 0.2, color: '77736a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: '523228', verge: 'board' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.6, h: 2.1, color: '241610' },
    { t: 'window', mass: 0, edge: 3, x: 4.8, y: 4.6, w: 0.9, h: 1, lights: [2,2], frame: 'd8d2c4' },
    { t: 'window', mass: 0, edge: 1, x: 4.8, y: 4.4, w: 0.9, h: 1, lights: [2,2], frame: 'd8d2c4' },
    {
      t: 'turned',
      at: [0,7],
      layers: [[8.6,0.14],[9.3,0.14],[9.6,0.26],[11.8,0.18],[12.1,0.08],[13.2,0.05]],
      color: '7a5a38',
      n: 6
    },
    { t: 'finial', at: [0,7], y: 13.2, kind: 'vane', h: 0.9, color: 'a0522c' },
    {
      t: 'turned',
      at: [0,-7],
      layers: [[8.6,0.14],[9.3,0.14],[9.6,0.26],[11.8,0.18],[12.1,0.08],[13.2,0.05]],
      color: '7a5a38',
      n: 6
    },
    { t: 'finial', at: [0,-7], y: 13.2, kind: 'vane', h: 0.9, color: 'a0522c' }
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
