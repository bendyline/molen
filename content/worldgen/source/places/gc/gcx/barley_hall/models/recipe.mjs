// Barley Hall: Barley Hall, a medieval townhouse in Coffee Yard in York: a tall timber-framed great hall with close-set posts, white plaster and high mullioned windows, and a jettied two-storey range over the passage beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barley_hall',
  title: 'Barley Hall',
  anchor: [-1.08259785,53.96090898],
  heading: -45,
  description: 'Barley Hall, a medieval townhouse in Coffee Yard in York: a tall timber-framed great hall with close-set posts, white plaster and high mullioned windows, and a jettied two-storey range over the passage beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'e8e1d0', trim: '5b4332', roof: '9c6049', base: '9a8d7b', glass: '46525a', door: '4b3728' },
  mat: { wall: 'plaster_lime', trim: 'wood_vertical', roof: 'tile_flat', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [6.2,-1,15.4,8.4,0] },
      h: 6.9,
      floors: [3.6,3.3],
      face: 'blank',
      faces: {
        "0": {
          n: 3,
          bay: 4.6,
          w: 2.7,
          h: 0.74,
          sillAt: 0.17,
          lights: [6,1],
          head: 'flat',
          surround: 'none',
          frame: '5b4332',
          edge: 1
        }
      },
      base: { h: 0.7, out: 0.06 },
      cornice: 'eaves',
      corniceColor: '5b4332',
      roof: { type: 'gable', pitch: 50, over: 0.4, verge: 'board', trim: '5b4332', gables: [1] }
    },
    {
      of: { rect: [-4.5,-1,5.2,18,0] },
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.05 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-4.5,-1,6.2,18.8,0] },
      y: 2.75,
      h: 3,
      floors: 1,
      face: { bay: 4.4, w: 1.7, h: 0.46, sillAt: 0.34, lights: [4,1], head: 'flat', surround: 'none', frame: '5b4332' },
      base: false,
      cornice: 'eaves',
      corniceColor: '5b4332',
      roof: { type: 'gable', pitch: 50, over: 0.35, verge: 'board', trim: '5b4332', gables: [0,2] }
    }
  ],
  parts: [
    { t: 'fins', mass: 0, edges: [0,1,2], bay: 0.855, y: 0.7, w: 0.2, d: 0.07, color: '5b4332' },
    { t: 'fins', mass: 1, edges: [0,2,3], bay: 0.95, y: 0.5, w: 0.2, d: 0.07, color: '5b4332' },
    { t: 'fins', mass: 2, edges: 'all', bay: 0.88, w: 0.2, d: 0.07, color: '5b4332' },
    { t: 'bands', mass: 0, ys: [0.7,3.45], h: 0.26, out: 0.1, color: '5b4332' },
    { t: 'bands', mass: 2, ys: [0,1], h: 0.24, out: 0.1, color: '5b4332' },
    { t: 'door', mass: 1, edge: 3, x: 4.5, w: 2.3, h: 2.35, head: 'flat', surround: 'flat', color: '3c2d22' },
    { t: 'door', mass: 0, edge: 0, x: 1.1, w: 1.1, h: 2.2, head: 'tudor', surround: 'none', color: '4b3728' },
    { t: 'chimneys', at: [[2.6,-5.6,13.6,1.3,0.8]], color: '9a5c48', pots: 2 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '5b4332',
      faces: [
        [[13.98,6.9,-3.7499999999999996],[13.98,6.9,-3.9499999999999997],[13.98,7.458500000000001,-3.9499999999999997],[13.98,7.458500000000001,-3.7499999999999996]],
        [[13.98,6.9,-2.8],[13.98,6.9,-3],[13.98,8.589,-3],[13.98,8.589,-2.8]],
        [[-6.5,5.75,8.48],[-6.300000000000001,5.75,8.48],[-6.300000000000001,6.389,8.48],[-6.5,6.389,8.48]],
        [[-6.5,6.389,-10.48],[-6.300000000000001,6.389,-10.48],[-6.300000000000001,5.75,-10.48],[-6.5,5.75,-10.48]],
        [[13.98,6.9,-1.8499999999999999],[13.98,6.9,-2.05],[13.98,9.7195,-2.05],[13.98,9.7195,-1.8499999999999999]],
        [[-5.55,5.75,8.48],[-5.3500000000000005,5.75,8.48],[-5.3500000000000005,7.5195,8.48],[-5.55,7.5195,8.48]],
        [[-5.55,7.5195,-10.48],[-5.3500000000000005,7.5195,-10.48],[-5.3500000000000005,5.75,-10.48],[-5.55,5.75,-10.48]],
        [[13.98,6.9,-0.9],[13.98,6.9,-1.1],[13.98,10.85,-1.1],[13.98,10.85,-0.9]],
        [[-4.6,5.75,8.48],[-4.4,5.75,8.48],[-4.4,8.65,8.48],[-4.6,8.65,8.48]],
        [[-4.6,8.65,-10.48],[-4.4,8.65,-10.48],[-4.4,5.75,-10.48],[-4.6,5.75,-10.48]],
        [[13.98,6.9,0.04999999999999996],[13.98,6.9,-0.15000000000000005],[13.98,9.7195,-0.15000000000000005],[13.98,9.7195,0.04999999999999996]],
        [[-3.65,5.75,8.48],[-3.4499999999999997,5.75,8.48],[-3.4499999999999997,7.5195,8.48],[-3.65,7.5195,8.48]],
        [[-3.65,7.5195,-10.48],[-3.4499999999999997,7.5195,-10.48],[-3.4499999999999997,5.75,-10.48],[-3.65,5.75,-10.48]],
        [[13.98,6.9,0.9999999999999999],[13.98,6.9,0.7999999999999999],[13.98,8.589,0.7999999999999999],[13.98,8.589,0.9999999999999999]],
        [[-2.7,5.75,8.48],[-2.5,5.75,8.48],[-2.5,6.389,8.48],[-2.7,6.389,8.48]],
        [[-2.7,6.389,-10.48],[-2.5,6.389,-10.48],[-2.5,5.75,-10.48],[-2.7,5.75,-10.48]],
        [[13.98,6.9,1.9499999999999997],[13.98,6.9,1.7499999999999996],[13.98,7.458500000000001,1.7499999999999996],[13.98,7.458500000000001,1.9499999999999997]]
      ]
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
