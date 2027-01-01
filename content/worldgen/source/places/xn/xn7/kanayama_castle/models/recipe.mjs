// Kanayama Castle: Hilltop castle of the 15th and 16th centuries at Ota, shown at its rebuilt main gate: stepped terraces of dry stone wall on both sides of a rising passage, a timber shelter on the upper terrace and the round Moon Pond in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kanayama_castle',
  title: 'Kanayama Castle',
  anchor: [139.3769051,36.3165451],
  heading: 0.341707,
  description: 'Hilltop castle of the 15th and 16th centuries at Ota, shown at its rebuilt main gate: stepped terraces of dry stone wall on both sides of a rising passage, a timber shelter on the upper terrace and the round Moon Pond in front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-5.8,3.04],[5.69,3.05],[5.8,-3.04],[-5.68,-3.04]]}],
  parts: [],
  ground: {
    x: -28.8,
    z: -37.6,
    step: 6,
    nx: 12,
    h: [5.6,6.2,6,6,5.8,5.5,5,5.3,5.8,6.5,7.1,7.8,5.1,5.4,5.2,5.1,5,4.8,4.6,4.9,5.3,5.9,6.5,7.2,4.6,4.5,4.4,4.2,4.2,4.1,4.2,4.4,4.7,5.3,5.9,6.5,3.6,3.6,3.5,3.4,3.3,3.2,3.5,3.7,4.1,4.6,5.3,5.7,2.3,2.4,2.4,2.4,2.5,2.5,2.7,3,3.4,4,4.6,5,1.1,1.2,1.2,1.2,1.2,1.5,1.9,2.3,2.8,3.4,4,4.2,0.1,0.1,0,0,0,0.4,0.8,1.3,2,2.7,3.2,3.5,-0.9,-0.8,-1,-1.2,-1.1,-0.7,-0.3,0.3,1,1.8,2.4,2.9,-1.7,-1.8,-2.1,-2.4,-2.2,-1.8,-1.4,-0.7,0.1,0.9,1.8,2.4]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: 'a59c89',
    wall2: '86725f',
    roof: '8a7c6d',
    roof2: '8d9862',
    trim: 'b1a894',
    base: '968d7a',
    glass: '4b5740',
    door: '4a3c31',
    metal: '6a5a4a'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'wood_vertical',
    roof: 'shingle_cedar',
    roof2: 'gravel',
    trim: 'stone_drywall',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { ring: [[-8.4,4.8],[10.4,4.8],[10.4,-7.2],[-8,-7.4]] },
      h: 4.3,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'roof2', color: 'c3b592' }
    },
    {
      of: { ring: [[-11.6,1],[11.9,1],[11.7,-11.2],[-10.8,-11.6]] },
      h: 2.3,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'roof2', color: '8d9862' }
    },
    {
      of: { ring: [[-11.5,-16.9],[12.6,-16.5],[12.8,-25.6],[-11.4,-25.8]] },
      h: 2.1,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'roof2', color: '8d9862' }
    },
    {
      of: { ring: [[-8.6,-20],[15.6,-19.7],[15.8,-29],[-8.4,-29.2]] },
      h: 4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'roof2', color: '8d9862' }
    },
    {
      of: { ring: [[15.4,-12.8],[25.6,-9.8],[27,-21],[15.6,-21]] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'roof2', color: '8d9862' }
    },
    {
      of: 'plan',
      y: 4.3,
      h: 2.7,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'gable', dir: 0, pitch: 19, over: 0.9, trim: '6f6052' }
    }
  ],
  parts: [
    { t: 'relief', mass: 5, edge: 3, y: 0.3, w: 4.2, h: 1.9, d: 0.05, color: '2f2a26' },
    { t: 'relief', mass: 5, edge: 2, y: 0.3, u: 0.72, w: 5, h: 1.9, d: 0.05, color: '2f2a26' },
    { t: 'fins', mass: 5, edges: [0,1,2,3], y: 0, h: 2.6, bay: 0.8, w: 0.08, d: 0.08, color: '6f5d4d' },
    { t: 'steps', mass: 2, edge: 0, x: 12.2, n: 10, w: 2.4, h: 2.1, out: 0.2 },
    {
      t: 'turned',
      at: [-18.4,-19.5],
      slot: 'trim',
      color: 'a89f8b',
      layers: [[-1.5,6.4],[0.35,6.4],[0.4,4.7],[0.85,4.6],[0.85,3.95],[0.5,3.9]]
    },
    { t: 'turned', at: [-18.4,-19.5], slot: 'glass', color: '4b5740', layers: [[0.45,3.9],[0.6,3.9]] },
    {
      t: 'rods',
      near: 1,
      color: '5f5246',
      lines: [
        [[-13.2,0,-9],[-13.2,1.1,-9],0.07],
        [[-13.2,1,-9],[-12.6,1,-11.6],0.05],
        [[-12.6,0,-11.6],[-12.6,1.1,-11.6],0.07],
        [[-12.6,1,-11.6],[-11.9,1,-14],0.05],
        [[-11.9,0,-14],[-11.9,1.1,-14],0.07]
      ]
    },
    { t: 'wall', path: [[-14.8,-26.6],[-11.4,-30.6],[-5,-33]], thick: 1.2, h: 1.8 }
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
