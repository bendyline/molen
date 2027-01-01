// Washington Old Hall: Jacobean stone manor of the Washington family: golden rubble walls, three tall coped gables with mullioned windows and orange pantile roofs between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'washington_old_hall',
  title: 'Washington Old Hall',
  anchor: [-1.51649468,54.90275839],
  heading: 0,
  description: 'Jacobean stone manor of the Washington family: golden rubble walls, three tall coped gables with mullioned windows and orange pantile roofs between them.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'a08a66', trim: 'cdb98f', base: '8d795a', roof: 'a9553a', glass: '2e3438', door: '4a3526' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-4.6,-5.8],[-11.4,-5.8],[-11.4,4.6],[-4.6,4.6]] },
      h: 6.3,
      floors: 2,
      face: { style: 'tudor', bay: 3.2, w: 1.8, h: 0.46, lights: [4,2], surround: 'hood', trim: 'd3bf94', glass: '2e3438' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 43, dir: 90, over: 0.15, verge: 'coped', gableColor: 'a08a66' }
    },
    {
      of: { ring: [[12.5,-6.9],[5,-6.9],[5,3.5],[12.5,3.5]] },
      h: 6.5,
      floors: 2,
      face: { style: 'tudor', bay: 3.2, w: 1.8, h: 0.46, lights: [4,2], surround: 'hood', trim: 'd3bf94', glass: '2e3438' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 43, dir: 90, over: 0.15, verge: 'coped', gableColor: 'a08a66' }
    },
    {
      of: { ring: [[5.2,-5],[-4.8,-5],[-4.8,2.8],[5.2,2.8]] },
      h: 6.2,
      floors: 2,
      face: { style: 'tudor', bay: 3.2, w: 1.8, h: 0.46, lights: [4,2], surround: 'hood', trim: 'd3bf94', glass: '2e3438' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.3 }
    },
    {
      of: { ring: [[4.4,-1],[-1.9,-1],[-1.9,7.4],[4.4,7.4]] },
      h: 8.4,
      floors: 2,
      face: { style: 'tudor', bay: 3.2, w: 1.8, h: 0.46, lights: [4,2], surround: 'hood', trim: 'd3bf94', glass: '2e3438' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 43, dir: 90, over: 0.15, verge: 'coped', gableColor: 'a08a66' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: 'd3bf94', at: [[1.2,8.7,7.45,1.7,0.95,0.08]] },
    { t: 'boxes', slot: 'glass', color: '2e3438', at: [[1.2,8.819999999999999,7.52,1.45,0.7,0.06]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd3bf94',
      at: [[0.84,8.819999999999999,7.57,0.09,0.7,0.04],[1.56,8.819999999999999,7.57,0.09,0.7,0.04]],
      near: 2
    },
    { t: 'boxes', slot: 'trim', color: 'd3bf94', at: [[-8,6.7,4.65,1.7,0.95,0.08]] },
    { t: 'boxes', slot: 'glass', color: '2e3438', at: [[-8,6.82,4.72,1.45,0.7,0.06]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd3bf94',
      at: [[-8.36,6.82,4.77,0.09,0.7,0.04],[-7.64,6.82,4.77,0.09,0.7,0.04]],
      near: 2
    },
    { t: 'boxes', slot: 'trim', color: 'd3bf94', at: [[8.7,6.9,3.55,1.7,0.95,0.08]] },
    { t: 'boxes', slot: 'glass', color: '2e3438', at: [[8.7,7.0200000000000005,3.62,1.45,0.7,0.06]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd3bf94',
      at: [[8.34,7.0200000000000005,3.67,0.09,0.7,0.04],[9.059999999999999,7.0200000000000005,3.67,0.09,0.7,0.04]],
      near: 2
    },
    { t: 'chimneys', at: [[-10.4,-3,11.4,1,0.8],[11.6,-3,11.8,1,0.8],[3,-3.2,11.6,1.3,0.8],[-4.4,-1,10.6,0.8,1.1]] },
    { t: 'door', mass: 3, edge: 2, w: 1.3, h: 2.3, head: 'tudor', surround: 'hood' }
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
