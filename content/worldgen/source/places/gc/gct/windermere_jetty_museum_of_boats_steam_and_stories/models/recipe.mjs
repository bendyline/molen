// Windermere Jetty: Windermere Jetty, the lakeside museum of boats: a cluster of tall gabled boat sheds clad all over in dark metal, with large square openings towards the lake.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'windermere_jetty_museum_of_boats_steam_and_stories',
  title: 'Windermere Jetty',
  anchor: [-2.922161,54.37078714],
  heading: -3.814,
  description: 'Windermere Jetty, the lakeside museum of boats: a cluster of tall gabled boat sheds clad all over in dark metal, with large square openings towards the lake.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '33343a', trim: '2a2b30', base: '2c2c30', roof: '3a3c42', glass: '3f525a', door: '18191c' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[-8.5,-7.1],[-31,-7.1],[-31,6.9],[-8.5,6.9]] },
      h: 5.4,
      face: { style: 'modern', bay: 6, w: 2.2, h: 0.6, sillAt: 0.05, frame: '17181b' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.15, verge: 'board', maxGable: 40, color: '3a3c42' },
      gableColor: '33343a',
      faces: { "2": 'blank' }
    },
    {
      of: { ring: [[31,-7.1],[-8.5,-7.1],[-8.5,6.9],[31,6.9]] },
      h: 4.4,
      face: { style: 'modern', bay: 6, w: 2.2, h: 0.6, sillAt: 0.05, frame: '17181b' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.15, verge: 'board', maxGable: 40, color: '3a3c42' },
      gableColor: '33343a'
    },
    {
      of: { ring: [[4.8,-26],[-15.4,-26],[-15.4,-7.1],[4.8,-7.1]] },
      h: 5.6,
      face: { style: 'modern', bay: 6, w: 2.2, h: 0.6, sillAt: 0.05, frame: '17181b' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.15, verge: 'board', maxGable: 40, color: '3a3c42' },
      gableColor: '33343a'
    },
    {
      of: { ring: [[18.7,6.9],[-8.5,6.9],[-8.5,34.9],[18.7,34.9]] },
      h: 5.8,
      face: { style: 'modern', bay: 6, w: 2.2, h: 0.6, sillAt: 0.05, frame: '17181b' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.15, verge: 'board', maxGable: 40, color: '3a3c42' },
      gableColor: '33343a'
    },
    {
      of: { ring: [[28.19,-21.26],[12.56,-29.97],[4.83,-16.01],[4.76,-7.13],[20.46,-7.31]] },
      h: 4.6,
      face: { style: 'modern', bay: 6, w: 2.2, h: 0.6, sillAt: 0.05, frame: '17181b' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 30, over: 0.15, verge: 'board', maxGable: 40, color: '3a3c42' },
      gableColor: '33343a'
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, w: 6, h: 4.6, head: 'flat', steps: 0 },
    { t: 'door', mass: 3, edge: 1, u: 0.3, w: 5, h: 4.4, head: 'flat', steps: 0 },
    { t: 'door', mass: 2, edge: 1, w: 5, h: 4.4, head: 'flat', steps: 0 },
    {
      t: 'rods',
      color: 'a89a84',
      near: 2,
      lines: [
        [[-33,-1,-22],[-33,1.6,-22],0.16],
        [[-33,-1,-19.7],[-33,1.9000000000000001,-19.7],0.16],
        [[-33,-1,-17.4],[-33,2.2,-17.4],0.16],
        [[-33,-1,-15.100000000000001],[-33,1.6,-15.100000000000001],0.16],
        [[-33,-1,-12.8],[-33,1.9000000000000001,-12.8],0.16],
        [[-33,-1,-10.5],[-33,2.2,-10.5],0.16],
        [[-33,-1,-8.200000000000001],[-33,1.6,-8.200000000000001],0.16],
        [[-33,-1,-5.900000000000002],[-33,1.9000000000000001,-5.900000000000002],0.16],
        [[-33,-1,-3.6000000000000014],[-33,2.2,-3.6000000000000014],0.16],
        [[-33,-1,-1.3000000000000007],[-33,1.6,-1.3000000000000007],0.16],
        [[-33,-1,1],[-33,1.9000000000000001,1],0.16],
        [[-33,-1,3.299999999999997],[-33,2.2,3.299999999999997],0.16],
        [[-33,-1,5.599999999999998],[-33,1.6,5.599999999999998],0.16],
        [[-33,-1,7.899999999999999],[-33,1.9000000000000001,7.899999999999999],0.16],
        [[-33,-1,10.199999999999996],[-33,2.2,10.199999999999996],0.16],
        [[-33,-1,12.5],[-33,1.6,12.5],0.16],
        [[-33,-1,14.799999999999997],[-33,1.9000000000000001,14.799999999999997],0.16],
        [[-33,-1,17.099999999999994],[-33,2.2,17.099999999999994],0.16],
        [[-33,-1,19.4],[-33,1.6,19.4],0.16],
        [[-33,-1,21.699999999999996],[-33,1.9000000000000001,21.699999999999996],0.16],
        [[-33,-1,24],[-33,2.2,24],0.16],
        [[-33,-1,26.299999999999997],[-33,1.6,26.299999999999997],0.16],
        [[-33,-1,28.599999999999994],[-33,1.9000000000000001,28.599999999999994],0.16],
        [[-33,-1,30.9],[-33,2.2,30.9],0.16]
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
