// Wood Islands Lighthouse: The Wood Islands lighthouse on Prince Edward Island: a white shingled keeper’s house with a red gable roof and red trim, a square tapering tower built into one end with a red-edged gallery and small red lantern, and a lower red-roofed annex.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wood_islands_lighthouse',
  title: 'Wood Islands Lighthouse',
  anchor: [-62.74621,45.94991],
  heading: 0,
  description: 'The Wood Islands lighthouse on Prince Edward Island: a white shingled keeper’s house with a red gable roof and red trim, a square tapering tower built into one end with a red-edged gallery and small red lantern, and a lower red-roofed annex.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f2f0ea', trim: 'f2f0ea', roof: 'a82a28', base: '9a9186', glass: '35404a', door: 'a82a28' },
  mat: { wall: 'wood_painted_shingle', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-1.8,-0.6,10.4,7.6,0] },
      h: 4.6,
      floors: [2.5,2.1],
      face: { style: 'georgian', bay: 2.7, w: 0.85, h: 0.55, surround: 'flat', trim: 'a82a28', lights: [2,2] },
      base: { h: 0.45 },
      cornice: 'eaves',
      corniceColor: 'a82a28',
      quoins: false,
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4, verge: 'board' }
    },
    {
      of: { rect: [-9.4,-0.8,4.8,5.4,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: { style: 'georgian', bay: 2.7, w: 0.85, h: 0.55, surround: 'flat', trim: 'a82a28', lights: [2,2] },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'a82a28',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.3, verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [4.2,0.3],
      n: 4,
      deg: 0,
      h: 13,
      r: 3.3,
      top: 2.3,
      color: 'f2f0ea',
      door: false,
      windows: { n: 3, from: 2.2, to: 10.6, w: 0.8, h: 1.4, deg: [0,90], frame: 'a82a28' },
      gallery: { out: 0.65, style: 'corbel', rail: false, color: 'a82a28', deck: 'a82a28' },
      iron: 'a82a28',
      lantern: { r: 1.1, h: 1.5, n: 8, color: 'a82a28', sillColor: 'f2f0ea', roof: 'a82a28', top: 'dome', rise: 0.8, vane: true }
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'f6f4ee',
      lines: [
        [[2,13.25,-1.9],[3.47,14.1,-1.9],0.05],
        [[2,14.1,-1.9],[3.47,13.25,-1.9],0.05],
        [[2,14.1,-1.9],[3.47,14.1,-1.9],0.07],
        [[3.47,13.25,-1.9],[4.93,14.1,-1.9],0.05],
        [[3.47,14.1,-1.9],[4.93,13.25,-1.9],0.05],
        [[3.47,14.1,-1.9],[4.93,14.1,-1.9],0.07],
        [[4.93,13.25,-1.9],[6.4,14.1,-1.9],0.05],
        [[4.93,14.1,-1.9],[6.4,13.25,-1.9],0.05],
        [[4.93,14.1,-1.9],[6.4,14.1,-1.9],0.07],
        [[6.4,13.25,-1.9],[6.4,14.1,-0.43],0.05],
        [[6.4,14.1,-1.9],[6.4,13.25,-0.43],0.05],
        [[6.4,14.1,-1.9],[6.4,14.1,-0.43],0.07],
        [[6.4,13.25,-0.43],[6.4,14.1,1.03],0.05],
        [[6.4,14.1,-0.43],[6.4,13.25,1.03],0.05],
        [[6.4,14.1,-0.43],[6.4,14.1,1.03],0.07],
        [[6.4,13.25,1.03],[6.4,14.1,2.5],0.05],
        [[6.4,14.1,1.03],[6.4,13.25,2.5],0.05],
        [[6.4,14.1,1.03],[6.4,14.1,2.5],0.07],
        [[6.4,13.25,2.5],[4.93,14.1,2.5],0.05],
        [[6.4,14.1,2.5],[4.93,13.25,2.5],0.05],
        [[6.4,14.1,2.5],[4.93,14.1,2.5],0.07],
        [[4.93,13.25,2.5],[3.47,14.1,2.5],0.05],
        [[4.93,14.1,2.5],[3.47,13.25,2.5],0.05],
        [[4.93,14.1,2.5],[3.47,14.1,2.5],0.07],
        [[3.47,13.25,2.5],[2,14.1,2.5],0.05],
        [[3.47,14.1,2.5],[2,13.25,2.5],0.05],
        [[3.47,14.1,2.5],[2,14.1,2.5],0.07],
        [[2,13.25,2.5],[2,14.1,1.03],0.05],
        [[2,14.1,2.5],[2,13.25,1.03],0.05],
        [[2,14.1,2.5],[2,14.1,1.03],0.07],
        [[2,13.25,1.03],[2,14.1,-0.43],0.05],
        [[2,14.1,1.03],[2,13.25,-0.43],0.05],
        [[2,14.1,1.03],[2,14.1,-0.43],0.07],
        [[2,13.25,-0.43],[2,14.1,-1.9],0.05],
        [[2,14.1,-0.43],[2,13.25,-1.9],0.05],
        [[2,14.1,-0.43],[2,14.1,-1.9],0.07]
      ]
    },
    { t: 'door', mass: 0, edge: 0, x: 3, w: 1.1, h: 2.3, color: 'a82a28', steps: 1 },
    { t: 'chimneys', at: [[-2.6,-1.4,8.8,0.65,0.65,0]], color: '8c4a3a' },
    {
      t: 'beacon',
      at: [14,-1],
      n: 4,
      deg: 0,
      h: 5,
      r: 1.35,
      top: 0.9,
      color: 'f2f0ea',
      windows: false,
      door: { w: 0.8, h: 1.7, color: 'a82a28' },
      gallery: { out: 0.4, style: 'plain', color: 'a82a28' },
      iron: '2c3033',
      lantern: { r: 0.65, h: 1.1, n: 8, color: 'a82a28', sillColor: 'f2f0ea', roof: 'a82a28', top: 'cone' }
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'd8d0bc',
      at: [[-12,0,8.5,0.18,1,0.18,0],[-9.7,0,8.5,0.18,1,0.18,0],[-7.4,0,8.5,0.18,1,0.18,0],[-5.1000000000000005,0,8.5,0.18,1,0.18,0],[-2.8000000000000007,0,8.5,0.18,1,0.18,0],[-0.5,0,8.5,0.18,1,0.18,0],[1.799999999999999,0,8.5,0.18,1,0.18,0],[4.099999999999998,0,8.5,0.18,1,0.18,0],[6.399999999999999,0,8.5,0.18,1,0.18,0],[8.7,0,8.5,0.18,1,0.18,0],[11,0,8.5,0.18,1,0.18,0],[13.299999999999997,0,8.5,0.18,1,0.18,0]]
    },
    { t: 'rods', near: 2, slot: 'trim', color: 'e8e2d0', lines: [[[-12,0.85,8.5],[13.3,0.85,8.5],0.03]] }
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
