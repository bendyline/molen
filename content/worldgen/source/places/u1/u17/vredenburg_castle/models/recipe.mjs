// Vredenburg Castle: A citadel that a Habsburg emperor built to hold Utrecht: a walled rectangle of brick with a massive round tower at each corner, a gatehouse and gabled ranges round two courtyards. The townspeople began to pull it down about fifty years later.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vredenburg_castle',
  title: 'Vredenburg Castle',
  anchor: [5.113889,52.0925],
  heading: -6,
  description: 'A citadel that a Habsburg emperor built to hold Utrecht: a walled rectangle of brick with a massive round tower at each corner, a gatehouse and gabled ranges round two courtyards. The townspeople began to pull it down about fifty years later.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -83.3,
    z: -77.3,
    step: 8,
    nx: 22,
    h: [-1.4,-1.3,-1.2,-1.1,-1,-0.9,-0.8,-0.6,-0.5,-0.4,-0.2,-0.1,0,0.1,0.2,0.3,0.5,0.7,0.8,1.1,1.2,1.3,-1.4,-1.3,-1.2,-1.1,-0.9,-0.8,-0.7,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.5,0.6,0.8,1,1.1,1.3,-1.4,-1.2,-1.1,-1,-0.9,-0.8,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.7,0.9,1,1.2,-1.3,-1.2,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.4,0.6,0.7,0.9,1.1,-1.3,-1.2,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.3,-0.2,-0.1,-0.1,-0.1,0,0.1,0.2,0.2,0.3,0.4,0.5,0.7,0.9,-1.3,-1.2,-1.1,-1,-0.8,-0.6,-0.5,-0.4,-0.3,-0.3,-0.2,-0.2,-0.1,0,0.1,0.1,0.1,0.2,0.2,0.3,0.6,0.7,-1.3,-1.1,-1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.3,-0.3,-0.3,-0.2,-0.1,-0.1,0,0,0,0,0.1,0.1,0.3,0.5,-1.2,-1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.3,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,0,0,0.1,0.3,-1,-0.9,-0.8,-0.6,-0.5,-0.5,-0.4,-0.3,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,0.1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.3,-0.3,-0.3,-0.2,-0.1,-0.5,-0.5,-0.4,-0.3,-0.2,-0.2,-0.1,0,0.1,0.1,0.1,0,0,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.4,-0.3,-0.2,-0.2,-0.2,-0.1,-0.1,0,0.1,0.1,0.2,0.2,0.2,0.3,0.2,0.2,0.1,0,-0.1,-0.1,-0.3,-0.3,-0.4,-0.4,-0.3,0.1,0.1,0.2,0.2,0.2,0.3,0.4,0.4,0.4,0.5,0.5,0.4,0.4,0.3,0.2,0.1,-0.1,-0.1,-0.2,-0.3,-0.3,-0.2,0.6,0.5,0.5,0.5,0.5,0.6,0.6,0.6,0.6,0.7,0.7,0.6,0.6,0.6,0.5,0.4,0.2,0.1,0,-0.1,-0.1,-0.1,1,0.9,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.9,0.9,0.9,0.8,0.8,0.8,0.7,0.5,0.4,0.3,0.1,0.1,0,1.6,1.4,1.2,1.1,1.1,1,1,1,1,1.1,1.1,1.1,1,1,1,1,0.8,0.7,0.6,0.4,0.3,0.2,2.1,1.8,1.6,1.5,1.4,1.3,1.3,1.3,1.3,1.3,1.3,1.3,1.2,1.2,1.2,1.2,1,0.9,0.8,0.7,0.6,0.5,2.6,2.3,2.1,1.9,1.7,1.6,1.6,1.6,1.5,1.5,1.5,1.5,1.5,1.4,1.4,1.4,1.2,1.1,1,0.9,0.8,0.8,3.1,2.8,2.5,2.3,2,1.9,1.9,1.8,1.7,1.7,1.6,1.6,1.6,1.6,1.6,1.5,1.4,1.3,1.2,1.1,1,1,3.5,3.2,2.9,2.7,2.4,2.3,2.2,2,2,1.9,1.8,1.7,1.7,1.7,1.7,1.6,1.5,1.4,1.3,1.3,1.2,1.1,4,3.6,3.3,3.1,2.8,2.6,2.5,2.3,2.2,2.1,2,1.9,1.8,1.7,1.7,1.6,1.5,1.5,1.4,1.4,1.3,1.3,4.5,4.1,3.7,3.4,3.2,3,2.8,2.6,2.5,2.4,2.2,2,1.9,1.8,1.8,1.7,1.6,1.6,1.5,1.4,1.4,1.4,4.8,4.5,4.1,3.8,3.6,3.3,3.1,2.9,2.8,2.7,2.5,2.3,2.1,2,1.9,1.8,1.6,1.6,1.5,1.5,1.5,1.5]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a9654c', trim: 'd6c6a4', roof: '55585c', base: '8d6a55', glass: '2f3438', door: '5a3d28', wall2: 'b57257' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'slate', base: 'brick' },
  masses: [
    { of: { rect: [0,0,126,114,0] }, h: 9.5, hidden: true },
    {
      of: { rect: [-17,56,13,13,0] },
      h: 15,
      floors: [6,4,4],
      face: { style: 'tudor', bay: 4, w: 1.5, surround: 'none', rows: { "0": { none: true } } },
      courses: true,
      roof: { type: 'gable', dir: 90, pitch: 54, verge: 'stepped', over: 0 }
    },
    {
      of: { rect: [-31,53,14,10,0] },
      h: 10.5,
      floors: 2,
      face: { style: 'tudor', bay: 4.4, w: 1.5, surround: 'none' },
      roof: { type: 'gable', pitch: 54, verge: 'stepped', over: 0 }
    },
    {
      of: { rect: [-3.5,53,14,10,0] },
      h: 10.5,
      floors: 2,
      face: { style: 'tudor', bay: 4.4, w: 1.5, surround: 'none' },
      roof: { type: 'gable', pitch: 54, verge: 'stepped', over: 0 }
    },
    {
      of: { rect: [-54,0,12,86,0] },
      h: 9.5,
      floors: 2,
      face: { style: 'tudor', bay: 5.4, w: 1.6, surround: 'none' },
      roof: { type: 'gable', pitch: 54, verge: 'stepped', over: 0 }
    },
    {
      of: { rect: [0,-49,86,12,0] },
      h: 9.5,
      floors: 2,
      face: { style: 'tudor', bay: 5.4, w: 1.6, surround: 'none' },
      roof: { type: 'gable', pitch: 54, verge: 'stepped', over: 0 }
    },
    {
      of: { rect: [2,-8,101,10,0] },
      h: 8.5,
      floors: 2,
      face: { style: 'tudor', bay: 5.4, w: 1.6, surround: 'none' },
      roof: { type: 'gable', pitch: 52, verge: 'stepped', over: 0 }
    },
    {
      of: { rect: [-36,-28,11,30,0] },
      h: 11.5,
      floors: 2,
      face: { style: 'gothic', bay: 5, w: 1.7, surround: 'none', rows: { "0": { style: 'tudor', w: 1.4, surround: 'none' } } },
      roof: { type: 'gable', pitch: 56, verge: 'stepped', over: 0 }
    }
  ],
  parts: [
    {
      t: 'wall',
      closed: true,
      path: [[-63,57],[63,57],[63,-57],[-63,-57]],
      thick: 4,
      h: 9.5,
      top: '9b8f7c',
      crenel: { w: 2.6, gap: 1, h: 1.1, t: 0.7 }
    },
    {
      t: 'turned',
      at: [-63,57],
      layers: [[-1,16.3],[9.4,13.5],[9.4,13.9],[10.1,13.9],[10.1,13.4],[14.6,13.2],[14.6,11.9],[13.4,11.9]]
    },
    { t: 'turned', at: [63,57], layers: [[-1,16.3],[9.4,13.5],[15.2,13.2]] },
    { t: 'turned', at: [63,57], slot: 'roof', layers: [[14.9,14.3],[28,0.05]] },
    { t: 'finial', at: [63,27.8,57], h: 2.8, kind: 'vane' },
    { t: 'turned', at: [63,-57], layers: [[-1,16.3],[9.4,13.5],[15.2,13.2]] },
    { t: 'turned', at: [63,-57], slot: 'roof', layers: [[14.9,14.3],[26,0.05]] },
    { t: 'finial', at: [63,25.8,-57], h: 2.8, kind: 'vane' },
    { t: 'turned', at: [-63,-57], layers: [[-1,16.3],[9.4,13.5],[15.2,13.2]] },
    { t: 'turned', at: [-63,-57], slot: 'roof', layers: [[14.9,14.3],[26,0.05]] },
    { t: 'finial', at: [-63,25.8,-57], h: 2.8, kind: 'vane' },
    { t: 'portal', mass: 1, edge: 0, w: 6, h: 8.6, d: 0.7, doorW: 3.6, doorH: 5, rise: 2.4 },
    { t: 'turret', at: [-23.5,62.3], w: 3, h: 19, stages: 1, topH: 5 },
    { t: 'turret', at: [-10.5,62.3], w: 3, h: 19, stages: 1, topH: 5 },
    { t: 'boxes', slot: 'base', at: [[-17,-0.6,75,5,1.3,25]] },
    { t: 'boxes', slot: 'trim', at: [[-19.3,0.7,75,0.4,1,25],[-14.7,0.7,75,0.4,1,25]] },
    { t: 'dormers', mass: 4, edges: [1], n: 5, w: 2.2, h: 1.9 },
    { t: 'dormers', mass: 5, edges: [0], n: 5, w: 2.2, h: 1.9 },
    { t: 'arcade', mass: 6, edges: [0], depth: 3.4, h: 3.8, bay: 4.2, w: 3, open: 3.1 },
    { t: 'tower', at: [-28,-13], w: 5, h: 19, stages: 3, top: 'spire', topH: 8, finial: 'vane' },
    {
      t: 'chimneys',
      at: [[-54,30,21,1.3,0.9],[-54,-20,21,1.3,0.9],[20,-49,21,1.3,0.9],[-20,-49,21,1.3,0.9],[30,-8,18.5,1.3,0.9]]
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
