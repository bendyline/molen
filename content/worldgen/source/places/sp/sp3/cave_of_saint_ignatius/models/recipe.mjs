// Cave of Saint Ignatius: Sandstone Jesuit house above the cave of Saint Ignatius: a tall arched range between two gabled pavilions on rusticated arches, and the lower church with its curved baroque front at the east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cave_of_saint_ignatius',
  title: 'Cave of Saint Ignatius',
  anchor: [1.83085969,41.72174808],
  heading: 36.384,
  description: 'Sandstone Jesuit house above the cave of Saint Ignatius: a tall arched range between two gabled pavilions on rusticated arches, and the lower church with its curved baroque front at the east end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -44.6,
    z: -15.9,
    step: 6,
    nx: 16,
    h: [3.7,3.9,4,4.2,4.3,4.3,4.3,4.4,4.5,4.7,4.8,4.8,4.7,4.6,4.5,4.4,2.2,2.3,2.4,2.5,2.6,2.6,2.6,2.7,2.8,3,3.1,3,2.9,2.8,2.6,2.5,0.7,0.7,0.8,0.8,0.9,0.9,1,1.1,1.1,1.2,1.2,1.2,1.1,0.9,0.8,0.6,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.7,-0.6,-0.7,-0.8,-0.8,-0.7,-0.8,-1,-1.1,-1.3,-2.3,-2.3,-2.4,-2.4,-2.4,-2.4,-2.3,-2.4,-2.5,-2.6,-2.7,-2.7,-2.8,-2.9,-3.1,-3.5,-3.8,-3.9,-4,-4,-4,-4.1,-4.2,-4.3,-4.4,-4.4,-4.5,-4.6,-4.7,-5,-5.3,-5.6,-5.3,-5.4,-5.6,-5.7,-5.8,-5.9,-6,-6.1,-6.2,-6.2,-6.3,-6.5,-6.8,-7.1,-7.4,-7.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'bda983', wall2: 'cdb98f', trim: 'd8c8a2', roof: 'a5704f', base: 'a3926f', glass: '38404a', door: '5a3a26' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-33.5,4,13,14.6,0] },
      h: 22,
      floors: [5,5,4,4,3.5],
      face: { style: 'arched', bay: 3.2, w: 1.2, rows: { "4": { head: 'flat' } } },
      courses: [2,4],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 18, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [-14,0.3,26,20.6,0] },
      h: 18,
      floors: [5,5,4,4],
      face: { style: 'arched', bay: 3.1, w: 1.2, rows: { "3": { head: 'flat', h: 0.5 } } },
      courses: [2,3],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 17, over: 0.4 }
    },
    {
      of: { rect: [5.5,0,13,22.6,0] },
      h: 22.6,
      floors: [5,5,4,4,3.5],
      face: { style: 'arched', bay: 3.2, w: 1.2, rows: { "4": { head: 'flat' } } },
      courses: [2,4],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 18, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [25.6,2.4,27.2,23.4,0] },
      h: 12.5,
      floors: [6,4],
      color: 'c6b28a',
      face: { style: 'blank' },
      faces: { "0": { style: 'arched', bay: 2.6, w: 1, h: 0.5 }, "2": { style: 'arched', bay: 5, w: 1.4 } },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 3.4, w: 0.7, d: 0.45, edges: [0] },
      roof: { type: 'hip', pitch: 16 }
    }
  ],
  parts: [
    { t: 'arcade', mass: 1, edge: 0, depth: 0.08, h: 7, bay: 4.3, n: 6, open: 6, w: 2.9, thick: 1.1, color: 'b09d78' },
    { t: 'balustrade', mass: 3, edges: [0,1,2], d: -0.3 },
    {
      t: 'front',
      mass: 3,
      edge: 1,
      shape: 'baroque',
      w: 17,
      h: 8,
      thick: 0.9,
      finial: 'cross',
      finialH: 2.4,
      holes: [{"y":1.4,"w":2.2,"h":2.4}]
    },
    { t: 'portal', mass: 3, edge: 1, w: 7, h: 8.5, d: 0.7, rise: 1.6, doorW: 3, doorH: 5 },
    { t: 'window', mass: 3, edge: 1, y: 10.6, w: 2, h: 3, head: 'round' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0cfa8',
      at: [[39.6,0,-2.6,0.7,9,0.7,0],[39.6,0,7.4,0.7,9,0.7,0],[39.6,0,-6.3,0.6,12,0.6,0],[39.6,0,11.1,0.6,12,0.6,0]]
    },
    { t: 'turned', at: [39,-7], slot: 'trim', layers: [[12,0.6],[13,0.9],[13.8,0.3],[15,0.05]] },
    { t: 'turned', at: [39,12], slot: 'trim', layers: [[12,0.6],[13,0.9],[13.8,0.3],[15,0.05]] }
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
