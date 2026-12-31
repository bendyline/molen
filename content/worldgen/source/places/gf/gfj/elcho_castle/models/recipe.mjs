// Elcho Castle: Sixteenth-century tower house above the Tay: tall rubble-stone walls with small windows, a corbelled wall-walk, round angle turrets with slate cones, projecting towers and cap houses with crow-stepped gables.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'elcho_castle',
  title: 'Elcho Castle',
  anchor: [-3.354573,56.3746111],
  heading: -4.764,
  description: 'Sixteenth-century tower house above the Tay: tall rubble-stone walls with small windows, a corbelled wall-walk, round angle turrets with slate cones, projecting towers and cap houses with crow-stepped gables.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-2.76,10.16],[-2.62,2.54],[12.62,2.82],[12.7,-10.12],[-11.82,-10.51],[-12.21,10.04]]}],
  parts: [],
  ground: {
    x: -17.6,
    z: -15.7,
    step: 6,
    nx: 7,
    h: [-0.5,-0.7,-0.8,-0.9,-1,-1.1,-1.2,-0.1,-0.3,-0.4,-0.6,-0.7,-0.8,-0.9,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.6,0.6,0.5,0.3,0.1,0,-0.1,-0.2,1,0.8,0.6,0.5,0.3,0.2,0.1,1.3,1.1,0.9,0.8,0.7,0.5,0.3,1.5,1.4,1.3,1.1,1,0.8,0.6]
  }
};

const design = {
  front: 1,
  tone: { wall: '8a7a68', trim: 'a59582', roof: '62636a', base: '776a5a', glass: '26282e', door: '3a2c22' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: 4,
      face: { style: 'slits', bay: 5, w: 0.8, h: 0.34 },
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [2,-3.8,18,8.4,0] },
      y: 12.6,
      h: 1.8,
      floors: 1,
      face: { style: 'slits', bay: 4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [-7.4,6.2,6.4,6.6,0] },
      y: 0.02,
      h: 16.2,
      floors: 5,
      face: { style: 'slits', bay: 3.4, w: 0.7, h: 0.34 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [10,1.2,5,4.4,0] },
      y: 0.04,
      h: 15,
      floors: 5,
      face: { style: 'slits', bay: 3, w: 0.6 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.15, verge: 'stepped' }
    },
    {
      of: { rect: [-7.6,-7.4,6.4,5,0] },
      y: 12.6,
      h: 4.2,
      floors: 1,
      face: { style: 'slits', bay: 2.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, over: 0.15, verge: 'stepped' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-11.7,-10],
      slot: 'wall',
      n: 12,
      layers: [[9.6,0.3],[11.2,1.45],[15.2,1.45],[15.3,1.7],[15.6,1.6]]
    },
    {
      t: 'turned',
      at: [12.3,-9.7],
      slot: 'wall',
      n: 12,
      layers: [[9.6,0.3],[11.2,1.45],[15.2,1.45],[15.3,1.7],[15.6,1.6]]
    },
    {
      t: 'turned',
      at: [-11.9,2.4],
      slot: 'wall',
      n: 12,
      layers: [[9.6,0.3],[11.2,1.45],[15.2,1.45],[15.3,1.7],[15.6,1.6]]
    },
    { t: 'turned', at: [1,2.6], slot: 'wall', n: 12, layers: [[9.6,0.3],[11.2,1.45],[15.2,1.45],[15.3,1.7],[15.6,1.6]] },
    { t: 'turned', at: [-11.7,-10], slot: 'roof', n: 12, layers: [[15.6,1.72],[17.9,0.05]] },
    { t: 'turned', at: [12.3,-9.7], slot: 'roof', n: 12, layers: [[15.6,1.72],[17.9,0.05]] },
    { t: 'turned', at: [-11.9,2.4], slot: 'roof', n: 12, layers: [[15.6,1.72],[17.9,0.05]] },
    { t: 'turned', at: [1,2.6], slot: 'roof', n: 12, layers: [[15.6,1.72],[17.9,0.05]] },
    { t: 'boxes', slot: 'glass', at: [[1.2,8.2,2.56,1,1.4,0.14,0]] },
    { t: 'boxes', slot: 'glass', at: [[6,4.6,2.56,1,1.4,0.14,0]] },
    { t: 'boxes', slot: 'glass', at: [[-0.5,3.2,2.56,1,1.4,0.14,0]] },
    { t: 'boxes', slot: 'glass', at: [[4.6,8.6,2.58,0.8,1.2,0.14,0]] },
    { t: 'boxes', slot: 'glass', at: [[-0.4,8.4,2.58,0.8,1.2,0.14,0]] },
    { t: 'boxes', slot: 'glass', at: [[7.2,8.4,2.58,0.8,1.2,0.14,0]] },
    { t: 'boxes', slot: 'glass', at: [[3,1.6,2.58,0.8,1.2,0.14,0]] },
    { t: 'door', mass: 0, edge: 0, u: 0.4, w: 1.3, h: 2.3, head: 'round', steps: 0 },
    { t: 'chimneys', at: [[10.6,-3.8,19.4,1.2,2.4,0],[-6.8,-3.8,19.2,1.2,2.2,0],[-7.4,9,20.4,2.4,0.9,0]] },
    { t: 'flag', at: [-7.4,19.4,6.2], h: 4, color: '2e5aa8' }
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
