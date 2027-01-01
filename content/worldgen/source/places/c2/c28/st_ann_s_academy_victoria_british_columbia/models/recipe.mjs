// St. Ann's Academy (Victoria, British Columbia): A long grey-buff convent school with red roofs and dormers, a gabled centre pavilion with a raised double stair, and a red-domed cupola with a cross behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_ann_s_academy_victoria_british_columbia',
  title: 'St. Ann\'s Academy (Victoria, British Columbia)',
  anchor: [-123.36388545,48.41897528],
  heading: 35.538,
  description: 'A long grey-buff convent school with red roofs and dormers, a gabled centre pavilion with a raised double stair, and a red-domed cupola with a cross behind it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 6 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[24.28,13.17],[23.15,-11.6],[11.88,-11.34],[12.69,13.66]] },
    {
      ring: [[-14.86,-1.74],[-14.84,0.68],[-4.63,-0.03],[-5.99,-18.3],[-29.92,-17.03],[-30.39,-21.09],[-46.97,-20.45],[-46.65,-0.21]]
    },
    {
      ring: [[42.73,-4.64],[42.65,-8.48],[46.51,-8.56],[46.53,-16.36],[42.36,-16.07],[42.15,-20.78],[-5.99,-18.3],[-4.89,-2.77]]
    },
    { ring: [[9.3,-11.2],[26.28,-11.64],[25.96,-23.34],[8.93,-22.63]] },
    { ring: [[14.83,20.4],[16.95,23.03],[20.68,22.79],[22.8,20.31],[22.41,13.29],[14.56,13.54]] },
    { ring: [[-44.67,11.77],[-32.09,11.31],[-32.6,-1],[-45.06,-0.38]] }
  ],
  ground: {
    x: -51.5,
    z: -27.9,
    step: 6,
    nx: 19,
    h: [-1.5,-1.4,-1.4,-1.5,-1.5,-1.5,-1.5,-1.5,-1.4,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.2,-1,-0.8,-0.6,-1.3,-1.3,-1.3,-1.4,-1.4,-1.4,-1.3,-1.3,-1.3,-1.2,-1.2,-1.2,-1.2,-1.2,-1.1,-1,-0.8,-0.6,-0.3,-1.2,-1.3,-1.3,-1.3,-1.3,-1.3,-1.2,-1.1,-1,-1,-1,-1,-1,-1,-0.9,-0.7,-0.6,-0.3,0,-1,-1.1,-1.1,-1.1,-1.2,-1.1,-0.9,-0.8,-0.8,-0.7,-0.6,-0.6,-0.7,-0.6,-0.6,-0.5,-0.3,0,0.3,-0.7,-0.7,-0.8,-0.9,-0.8,-0.8,-0.6,-0.5,-0.3,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,0.1,0.3,0.6,-0.2,-0.3,-0.4,-0.4,-0.4,-0.4,-0.3,-0.1,0.1,0.2,0.4,0.5,0.4,0.3,0.3,0.4,0.4,0.7,0.9,0.3,0.2,0.2,0.2,0.1,0.2,0.2,0.4,0.6,0.9,1.1,1.2,1.2,1.1,1,1,1,1.1,1.3,0.9,0.9,0.9,0.8,0.7,0.8,0.8,1,1.3,1.6,1.8,2,2.1,2,1.8,1.6,1.6,1.6,1.8,1.6,1.6,1.5,1.5,1.4,1.4,1.5,1.7,2,2.3,2.7,2.9,3,2.9,2.6,2.4,2.3,2.3,2.3,2.3,2.2,2.2,2.1,2.1,2.1,2.2,2.4,2.7,3.1,3.5,3.8,3.8,3.7,3.5,3.2,3,3,2.9,2.9,2.9,2.8,2.8,2.8,2.8,2.9,3.1,3.5,3.9,4.2,4.5,4.6,4.5,4.3,4,3.8,3.6,3.6]
  }
};

const design = {
  front: 0,
  tone: { wall: 'b3a78c', trim: 'ddd6c3', roof: 'a24a40', base: '8e8676', glass: '32383c', door: '5a3426' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: 'part:0',
      h: 13.6,
      floors: [2.8,3.8,3.6,3.4],
      face: { style: 'arched', bay: 3, w: 1.15, h: 0.62, surround: 'arch' },
      base: { h: 1.2 },
      courses: [1,2,3],
      cornice: 'simple',
      quoins: 'ddd6c3',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.6, verge: 'board', trim: 'ddd6c3', gableColor: 'b3a78c' }
    },
    {
      of: 'part:1',
      h: 12.4,
      floors: [2.8,3.4,3.2,3],
      face: { style: 'victorian', bay: 3, w: 1.15, h: 0.6, head: 'segment' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.5 }
    },
    {
      of: 'part:2',
      h: 9.6,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1.4, h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, over: 0.5, maxGable: 20 }
    },
    {
      of: 'part:3',
      h: 12,
      floors: 3,
      face: { style: 'arched', bay: 3, w: 1.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 34, over: 0.4 }
    },
    {
      of: 'part:4',
      h: 2.9,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:5',
      h: 4.4,
      floors: 1,
      face: { bay: 3, w: 1.2 },
      roof: { type: 'hip', pitch: 26, over: 0.5, color: '55524e' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 1, edges: [7,3], bay: 4.4, w: 1.6, h: 1.8, in: 0.7, roof: 'gable' },
    {
      t: 'portico',
      mass: 0,
      edge: 3,
      w: 5.4,
      depth: 2.6,
      y: 2.9,
      h: 4,
      n: 4,
      r: 0.16,
      order: 'square',
      ped: 0,
      open: false
    },
    { t: 'door', mass: 0, edge: 3, w: 1.8, h: 3, y: 2.9, head: 'round' },
    { t: 'window', mass: 0, edge: 3, y: 14.6, w: 1, h: 1.7, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 3, x: 4.6, y: 14.4, w: 0.85, h: 1.35, head: 'round' },
    { t: 'window', mass: 0, edge: 3, x: 8, y: 14.4, w: 0.85, h: 1.35, head: 'round' },
    { t: 'box', at: [13.200000000000001,0,19], size: [2,1.5,7], slot: 'base' },
    { t: 'box', at: [24,0,19], size: [2,1.5,7], slot: 'base' },
    { t: 'box', at: [13.200000000000001,1.5,17], size: [2,1.4,3], slot: 'base' },
    { t: 'box', at: [24,1.5,17], size: [2,1.4,3], slot: 'base' },
    {
      t: 'tower',
      at: [17.6,-11.3],
      w: 4.6,
      n: 8,
      y: 13,
      h: 10.2,
      stages: [1.6,1],
      shrink: 0.86,
      belfry: { n: 1, w: 1, h: 0.66, head: 'round' },
      color: 'ddd6c3',
      top: 'bell',
      topH: 3,
      topColor: 'a24a40',
      topSlot: 'roof'
    },
    {
      t: 'cupola',
      at: [17.6,-11.3],
      y: 26,
      r: 1.1,
      n: 8,
      drum: 1.8,
      wins: 8,
      color: 'ddd6c3',
      slot: 'trim',
      shape: 'bell',
      rise: 1.6,
      dome: 'a24a40',
      finial: 'cross',
      finialH: 2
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
