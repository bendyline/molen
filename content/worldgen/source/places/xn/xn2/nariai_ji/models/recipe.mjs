// Nariai-ji: Nariai-ji, the main hall: a weathered timber hall on a raised veranda under a grey hip and gable roof, with a large front gable over a porch on carved posts and curtains in five colors hung around the eaves.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nariai_ji',
  title: 'Nariai-ji',
  anchor: [135.18745581,35.59554578],
  heading: 87.61405597,
  description: 'Nariai-ji, the main hall: a weathered timber hall on a raised veranda under a grey hip and gable roof, with a large front gable over a porch on carved posts and curtains in five colors hung around the eaves.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  eastern: 'jp',
  tone: { wall: '75695a', roof: '747a7c', trim: '4c4238', base: '8f8a80', glass: '2e2822', door: '4c4238' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-1.6,-0.5,23,22,0] },
      h: 1.6,
      floors: 1,
      face: 'blank',
      slot: 'base',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.6,-0.5,19,18,0] },
      y: 1.6,
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 3.6, w: 2.6, h: 0.65, sillAt: 0.08, frame: '4c4238' },
      base: false,
      cornice: 'none',
      roof: {
        type: 'irimoya',
        pitch: 34,
        over: 3.2,
        gablet: 0.62,
        dir: 90,
        lift: 1,
        gableColor: '4c4238',
        rafters: '75695a',
        cap: '5c6264'
      }
    }
  ],
  parts: [
    { t: 'gable', mass: 1, edge: 1, w: 10, h: 0.5, rise: 3.4, out: 2.2 },
    {
      t: 'karahafu',
      mass: 1,
      edge: 1,
      w: 7,
      depth: 6,
      y: 3.9,
      rise: 1.3,
      posts: true,
      post: 0.3,
      color: '747a7c',
      trim: '4c4238',
      wood: '75695a'
    },
    { t: 'box', at: [11.55,3.5,-8.6], size: [0.1,1.7,0.7], color: '5a3f86', near: 1 },
    { t: 'box', at: [11.55,3.5,-7.8999999999999995], size: [0.1,1.7,0.7], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [11.55,3.5,-7.199999999999999], size: [0.1,1.7,0.7], color: 'b03a34', near: 1 },
    { t: 'box', at: [11.55,3.5,-6.5], size: [0.1,1.7,0.7], color: 'd3a42c', near: 1 },
    { t: 'box', at: [11.55,3.5,-5.8], size: [0.1,1.7,0.7], color: '3f7a4c', near: 1 },
    { t: 'box', at: [11.55,3.5,-5.1], size: [0.1,1.7,0.7], color: '5a3f86', near: 1 },
    { t: 'box', at: [11.55,3.5,-4.4], size: [0.1,1.7,0.7], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [11.55,3.5,-3.7], size: [0.1,1.7,0.7], color: 'b03a34', near: 1 },
    { t: 'box', at: [11.55,3.5,-3], size: [0.1,1.7,0.7], color: 'd3a42c', near: 1 },
    { t: 'box', at: [11.55,3.5,-2.3], size: [0.1,1.7,0.7], color: '3f7a4c', near: 1 },
    { t: 'box', at: [11.55,3.5,-1.5999999999999996], size: [0.1,1.7,0.7], color: '5a3f86', near: 1 },
    { t: 'box', at: [11.55,3.5,-0.9000000000000004], size: [0.1,1.7,0.7], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [11.55,3.5,-0.20000000000000107], size: [0.1,1.7,0.7], color: 'b03a34', near: 1 },
    { t: 'box', at: [11.55,3.5,0.5], size: [0.1,1.7,0.7], color: 'd3a42c', near: 1 },
    { t: 'box', at: [11.55,3.5,1.1999999999999993], size: [0.1,1.7,0.7], color: '3f7a4c', near: 1 },
    { t: 'box', at: [11.55,3.5,1.9000000000000004], size: [0.1,1.7,0.7], color: '5a3f86', near: 1 },
    { t: 'box', at: [11.55,3.5,2.5999999999999996], size: [0.1,1.7,0.7], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [11.55,3.5,3.299999999999999], size: [0.1,1.7,0.7], color: 'b03a34', near: 1 },
    { t: 'box', at: [11.55,3.5,4], size: [0.1,1.7,0.7], color: 'd3a42c', near: 1 },
    { t: 'box', at: [11.55,3.5,4.699999999999999], size: [0.1,1.7,0.7], color: '3f7a4c', near: 1 },
    { t: 'box', at: [11.55,3.5,5.4], size: [0.1,1.7,0.7], color: '5a3f86', near: 1 },
    { t: 'box', at: [11.55,3.5,6.1], size: [0.1,1.7,0.7], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [11.55,3.5,6.799999999999999], size: [0.1,1.7,0.7], color: 'b03a34', near: 1 },
    { t: 'box', at: [11.55,3.5,7.499999999999998], size: [0.1,1.7,0.7], color: 'd3a42c', near: 1 },
    { t: 'box', at: [11.55,3.5,8.199999999999998], size: [0.1,1.7,0.7], color: '3f7a4c', near: 1 },
    { t: 'box', at: [-6.9,3.5,-10.45], size: [0.8,1.7,0.1], color: '5a3f86', near: 1 },
    { t: 'box', at: [-6.1000000000000005,3.5,-10.45], size: [0.8,1.7,0.1], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [-5.300000000000001,3.5,-10.45], size: [0.8,1.7,0.1], color: 'b03a34', near: 1 },
    { t: 'box', at: [-4.5,3.5,-10.45], size: [0.8,1.7,0.1], color: 'd3a42c', near: 1 },
    { t: 'box', at: [-3.7,3.5,-10.45], size: [0.8,1.7,0.1], color: '3f7a4c', near: 1 },
    { t: 'box', at: [-2.9000000000000004,3.5,-10.45], size: [0.8,1.7,0.1], color: '5a3f86', near: 1 },
    { t: 'box', at: [-2.0999999999999996,3.5,-10.45], size: [0.8,1.7,0.1], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [-1.2999999999999998,3.5,-10.45], size: [0.8,1.7,0.1], color: 'b03a34', near: 1 },
    { t: 'box', at: [-0.5,3.5,-10.45], size: [0.8,1.7,0.1], color: 'd3a42c', near: 1 },
    { t: 'box', at: [0.2999999999999998,3.5,-10.45], size: [0.8,1.7,0.1], color: '3f7a4c', near: 1 },
    { t: 'box', at: [1.0999999999999996,3.5,-10.45], size: [0.8,1.7,0.1], color: '5a3f86', near: 1 },
    { t: 'box', at: [1.9000000000000004,3.5,-10.45], size: [0.8,1.7,0.1], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [2.700000000000001,3.5,-10.45], size: [0.8,1.7,0.1], color: 'b03a34', near: 1 },
    { t: 'box', at: [3.5,3.5,-10.45], size: [0.8,1.7,0.1], color: 'd3a42c', near: 1 },
    { t: 'box', at: [4.300000000000001,3.5,-10.45], size: [0.8,1.7,0.1], color: '3f7a4c', near: 1 },
    { t: 'box', at: [5.1,3.5,-10.45], size: [0.8,1.7,0.1], color: '5a3f86', near: 1 },
    { t: 'box', at: [5.9,3.5,-10.45], size: [0.8,1.7,0.1], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [6.700000000000001,3.5,-10.45], size: [0.8,1.7,0.1], color: 'b03a34', near: 1 },
    { t: 'box', at: [7.5,3.5,-10.45], size: [0.8,1.7,0.1], color: 'd3a42c', near: 1 },
    { t: 'box', at: [8.3,3.5,-10.45], size: [0.8,1.7,0.1], color: '3f7a4c', near: 1 },
    { t: 'box', at: [9.1,3.5,-10.45], size: [0.8,1.7,0.1], color: '5a3f86', near: 1 },
    { t: 'box', at: [9.9,3.5,-10.45], size: [0.8,1.7,0.1], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [-6.9,3.5,9.45], size: [0.8,1.7,0.1], color: '5a3f86', near: 1 },
    { t: 'box', at: [-6.1000000000000005,3.5,9.45], size: [0.8,1.7,0.1], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [-5.300000000000001,3.5,9.45], size: [0.8,1.7,0.1], color: 'b03a34', near: 1 },
    { t: 'box', at: [-4.5,3.5,9.45], size: [0.8,1.7,0.1], color: 'd3a42c', near: 1 },
    { t: 'box', at: [-3.7,3.5,9.45], size: [0.8,1.7,0.1], color: '3f7a4c', near: 1 },
    { t: 'box', at: [-2.9000000000000004,3.5,9.45], size: [0.8,1.7,0.1], color: '5a3f86', near: 1 },
    { t: 'box', at: [-2.0999999999999996,3.5,9.45], size: [0.8,1.7,0.1], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [-1.2999999999999998,3.5,9.45], size: [0.8,1.7,0.1], color: 'b03a34', near: 1 },
    { t: 'box', at: [-0.5,3.5,9.45], size: [0.8,1.7,0.1], color: 'd3a42c', near: 1 },
    { t: 'box', at: [0.2999999999999998,3.5,9.45], size: [0.8,1.7,0.1], color: '3f7a4c', near: 1 },
    { t: 'box', at: [1.0999999999999996,3.5,9.45], size: [0.8,1.7,0.1], color: '5a3f86', near: 1 },
    { t: 'box', at: [1.9000000000000004,3.5,9.45], size: [0.8,1.7,0.1], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [2.700000000000001,3.5,9.45], size: [0.8,1.7,0.1], color: 'b03a34', near: 1 },
    { t: 'box', at: [3.5,3.5,9.45], size: [0.8,1.7,0.1], color: 'd3a42c', near: 1 },
    { t: 'box', at: [4.300000000000001,3.5,9.45], size: [0.8,1.7,0.1], color: '3f7a4c', near: 1 },
    { t: 'box', at: [5.1,3.5,9.45], size: [0.8,1.7,0.1], color: '5a3f86', near: 1 },
    { t: 'box', at: [5.9,3.5,9.45], size: [0.8,1.7,0.1], color: 'd8d4c8', near: 1 },
    { t: 'box', at: [6.700000000000001,3.5,9.45], size: [0.8,1.7,0.1], color: 'b03a34', near: 1 },
    { t: 'box', at: [7.5,3.5,9.45], size: [0.8,1.7,0.1], color: 'd3a42c', near: 1 },
    { t: 'box', at: [8.3,3.5,9.45], size: [0.8,1.7,0.1], color: '3f7a4c', near: 1 },
    { t: 'box', at: [9.1,3.5,9.45], size: [0.8,1.7,0.1], color: '5a3f86', near: 1 },
    { t: 'box', at: [9.9,3.5,9.45], size: [0.8,1.7,0.1], color: 'd8d4c8', near: 1 },
    { t: 'turned', at: [11.1,-10], layers: [[1.6,0.18],[5.3,0.18]], color: '75695a', n: 6 },
    { t: 'turned', at: [11.1,-7.6], layers: [[1.6,0.18],[5.3,0.18]], color: '75695a', n: 6 },
    { t: 'turned', at: [11.1,-5.2], layers: [[1.6,0.18],[5.3,0.18]], color: '75695a', n: 6 },
    { t: 'turned', at: [11.1,-2.8000000000000007], layers: [[1.6,0.18],[5.3,0.18]], color: '75695a', n: 6 },
    { t: 'turned', at: [11.1,-0.40000000000000036], layers: [[1.6,0.18],[5.3,0.18]], color: '75695a', n: 6 },
    { t: 'turned', at: [11.1,2], layers: [[1.6,0.18],[5.3,0.18]], color: '75695a', n: 6 },
    { t: 'turned', at: [11.1,4.399999999999999], layers: [[1.6,0.18],[5.3,0.18]], color: '75695a', n: 6 },
    { t: 'turned', at: [11.1,6.800000000000001], layers: [[1.6,0.18],[5.3,0.18]], color: '75695a', n: 6 },
    { t: 'turned', at: [11.1,9.2], layers: [[1.6,0.18],[5.3,0.18]], color: '75695a', n: 6 },
    { t: 'balustrade', mass: 0, edges: 'all', color: '75695a' },
    { t: 'steps', at: [11.6,0], deg: -90, w: 4.6, h: 1.6, n: 7, out: 0.3, color: '75695a' },
    {
      t: 'turned',
      at: [19,-8],
      layers: [[0,1],[0.5,1],[0.6,0.4],[2.2,0.35],[2.4,0.9],[2.8,0.55],[3.6,0.55],[3.7,1.3],[4.4,0.35],[4.9,0.05]],
      color: 'a5a398',
      n: 6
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
