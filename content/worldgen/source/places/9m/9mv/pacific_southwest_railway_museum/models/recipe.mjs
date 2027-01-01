// Pacific Southwest Railway Museum: The wooden Campo depot of 1916 beside the main track, in ochre board and batten with a long shingle roof, a brick chimney and a freight room with a loading dock at the far end. The museum runs its trains from here.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pacific_southwest_railway_museum',
  title: 'Pacific Southwest Railway Museum',
  anchor: [-116.4721437,32.6138678],
  heading: -0.340531,
  description: 'The wooden Campo depot of 1916 beside the main track, in ochre board and batten with a long shingle roof, a brick chimney and a freight room with a loading dock at the far end. The museum runs its trains from here.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  tone: { wall: 'a8621f', trim: '6f3c1c', roof: 'a8a090', base: '6e6558', glass: '2e2a26', door: '6d3c1e', wall2: '94503a' },
  mat: { wall: 'wood_board_batten', wall2: 'brick', roof: 'shingle_cedar', trim: 'wood_plain', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-1.9000000000000001,0.6749999999999998,8.5,23.950000000000003,0] },
      h: 4.1,
      floors: 1,
      face: 'blank',
      base: { h: 0.25, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.75, verge: 'board' }
    },
    {
      of: { rect: [3.825,-8.085,5.25,6.470000000000001,0] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 30, over: 0.7, verge: 'board' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 0, x: 3.9, w: 3.7, y: 4.05, h: 0.62, d: 0.09, color: 'f3f1ea' },
    { t: 'relief', mass: 0, edge: 0, x: 3.9, w: 2.2, y: 4.2, h: 0.32, d: 0.12, color: '20242c' },
    { t: 'door', mass: 0, edge: 0, x: 3, w: 1.05, h: 2.25, surround: 'flat', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, x: 1.25, y: 1.15, w: 0.85, h: 1.15, head: 'flat', surround: 'flat', lights: [2,2] },
    { t: 'window', mass: 0, edge: 0, x: 5, y: 1.15, w: 0.85, h: 1.15, head: 'flat', surround: 'flat', lights: [2,2] },
    { t: 'window', mass: 0, edge: 0, x: 7.2, y: 1.15, w: 0.85, h: 1.15, head: 'flat', surround: 'flat', lights: [2,2] },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 5.7,
      w: 0.7,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [1,4],
      glass: '5a3418'
    },
    { t: 'window', mass: 0, edge: 1, x: 6.1, y: 1, w: 0.95, h: 2, head: 'flat', surround: 'flat', lights: [2,2] },
    { t: 'window', mass: 0, edge: 1, x: 8, y: 1, w: 0.95, h: 2, head: 'flat', surround: 'flat', lights: [2,2] },
    { t: 'relief', mass: 0, edge: 1, x: 4.7, w: 1.4, y: 1, h: 2, d: 0.07, color: '9b5719' },
    { t: 'door', mass: 0, edge: 1, x: 10.6, w: 1.1, h: 2.4, lights: [2,3] },
    { t: 'window', mass: 0, edge: 1, x: 12.3, y: 1, w: 0.95, h: 2, head: 'flat', surround: 'flat', lights: [2,2] },
    { t: 'relief', mass: 0, edge: 1, x: 10.7, w: 0.9, y: 2.85, h: 0.35, d: 0.12, color: 'f0eee6' },
    { t: 'window', mass: 0, edge: 1, x: 15.2, y: 1.4, w: 0.9, h: 1.4, head: 'flat', surround: 'flat', lights: [2,2] },
    { t: 'relief', mass: 1, edge: 1, w: 2.4, y: 1, h: 2.5, d: 0.08, color: '8f501f' },
    { t: 'relief', mass: 1, edge: 0, x: 3.6, w: 1.9, y: 1, h: 2.4, d: 0.08, color: '8f501f' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8d7a62',
      at: [[4.6,0.75,-3.9,4,0.2,1.9],[7.3,0.75,-8.1,1.7,0.2,6.4],[3,0,-3.2,0.2,0.76,0.2],[6.2,0,-3.2,0.2,0.76,0.2],[7.9,0,-5.4,0.2,0.76,0.2],[7.9,0,-10.9,0.2,0.76,0.2]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8d7a62',
      at: [[2.9499999999999997,0.5,-2.6,1.2,0.12,0.5],[2.95,0.25,-2.15,1.2,0.12,0.5]]
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 1.700000000000001,
      w: 1.2,
      y: 1,
      h: 1.9,
      d: 0.06,
      slot: 'glass',
      color: '2e2a26'
    },
    { t: 'relief', mass: 0, edge: 3, x: 6.9, w: 1.2, y: 1, h: 1.9, d: 0.06, slot: 'glass', color: '2e2a26' },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 12.100000000000001,
      w: 1.2,
      y: 1,
      h: 1.9,
      d: 0.06,
      slot: 'glass',
      color: '2e2a26'
    },
    { t: 'relief', mass: 0, edge: 3, x: 17.3, w: 1.2, y: 1, h: 1.9, d: 0.06, slot: 'glass', color: '2e2a26' },
    { t: 'relief', mass: 0, edge: 3, x: 21.9, w: 1.2, y: 1, h: 1.9, d: 0.06, slot: 'glass', color: '2e2a26' },
    { t: 'chimneys', slot: 'wall2', color: '8f4a34', at: [[0.3,3.6,8.5,0.85,0.85]], pots: 0 },
    { t: 'rods', color: '2c2c2c', lines: [[[-6.4,3.4,-1],[-6.4,9.6,-1],0.07],[[-6.4,9.1,-1],[-6.4,8.4,0.5],0.09]] }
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
