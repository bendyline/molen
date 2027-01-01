// Saint Leo Abbey: Saint Leo Abbey in Florida: the white Romanesque abbey church with red roofs, a deep arched doorway and a square bell tower at its south-west corner, and the flat-roofed monastery ranges running east and north from it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'saint_leo_abbey',
  title: 'Saint Leo Abbey',
  anchor: [-82.2595538,28.3377332],
  heading: 0.001425,
  description: 'Saint Leo Abbey in Florida: the white Romanesque abbey church with red roofs, a deep arched doorway and a square bell tower at its south-west corner, and the flat-roofed monastery ranges running east and north from it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -50.6,
    z: -69.1,
    step: 6,
    nx: 18,
    h: [-3.9,-3.7,-3.6,-3.6,-3.6,-3.6,-3.6,-3.5,-3.4,-3.3,-3.3,-3.3,-3.2,-3.2,-3.4,-3.6,-3.8,-4.2,-3.6,-3.5,-3.4,-3.4,-3.5,-3.4,-3.4,-3.3,-3.2,-3.1,-3,-2.9,-2.9,-2.9,-3,-3.2,-3.4,-3.8,-3.3,-3.2,-3.2,-3.2,-3.3,-3.3,-3.2,-3.1,-2.9,-2.8,-2.6,-2.6,-2.5,-2.5,-2.7,-2.9,-3.1,-3.5,-3,-3,-2.9,-3,-3,-3,-2.9,-2.8,-2.7,-2.5,-2.4,-2.3,-2.2,-2.1,-2.3,-2.5,-2.7,-3,-2.7,-2.7,-2.7,-2.7,-2.7,-2.7,-2.6,-2.5,-2.4,-2.2,-2.1,-2,-1.9,-1.8,-1.9,-2.1,-2.3,-2.6,-2.5,-2.4,-2.4,-2.4,-2.4,-2.4,-2.3,-2.3,-2.1,-2,-1.8,-1.7,-1.6,-1.5,-1.6,-1.7,-1.8,-2.1,-2.2,-2.1,-2.1,-2,-2,-2,-1.9,-1.8,-1.7,-1.6,-1.5,-1.4,-1.3,-1.2,-1.3,-1.3,-1.4,-1.7,-2,-1.8,-1.7,-1.7,-1.7,-1.6,-1.5,-1.4,-1.3,-1.2,-1.1,-1.1,-1,-0.9,-1,-1,-1.1,-1.3,-1.7,-1.5,-1.4,-1.3,-1.3,-1.2,-1.1,-1,-0.9,-0.9,-0.8,-0.8,-0.7,-0.7,-0.7,-0.7,-0.7,-0.9,-1.5,-1.3,-1.2,-1.1,-1,-0.9,-0.8,-0.7,-0.6,-0.6,-0.5,-0.5,-0.5,-0.4,-0.5,-0.5,-0.5,-0.7,-1.3,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,-0.2,-0.3,-0.3,-0.4,-0.5,-1.1,-0.9,-0.7,-0.6,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,0,0,0,0,-0.1,-0.1,-0.2,-0.3,-0.9,-0.7,-0.5,-0.3,-0.2,-0.1,0,0,0.1,0.1,0.1,0.1,0.1,0.1,0,0,-0.1,-0.2,-0.7,-0.5,-0.3,-0.1,0,0.2,0.2,0.3,0.3,0.3,0.3,0.3,0.2,0.2,0.1,0.1,0,0,-0.5,-0.3,-0.1,0.1,0.3,0.4,0.4,0.5,0.5,0.5,0.4,0.4,0.3,0.3,0.2,0.2,0.1,0.1,-0.3,-0.1,0.1,0.3,0.5,0.6,0.6,0.6,0.6,0.6,0.6,0.5,0.4,0.3,0.3,0.3,0.3,0.3,-0.1,0.2,0.4,0.5,0.7,0.8,0.8,0.8,0.8,0.7,0.7,0.6,0.5,0.4,0.4,0.4,0.4,0.4,0.1,0.3,0.5,0.7,0.8,0.9,0.9,0.9,0.8,0.8,0.7,0.6,0.5,0.4,0.4,0.4,0.4,0.5,0.3,0.5,0.7,0.8,1,1,1,1,0.9,0.8,0.6,0.5,0.5,0.4,0.4,0.4,0.4,0.5,0.4,0.7,0.9,1,1.1,1.1,1.1,1,0.9,0.7,0.6,0.5,0.5,0.4,0.4,0.4,0.4,0.5,0.6,0.8,0.9,1,1.1,1.2,1.1,1.1,1,0.8,0.6,0.6,0.5,0.4,0.5,0.5,0.5,0.5,0.7,0.8,1,1.1,1.2,1.2,1.2,1.1,1,0.8,0.7,0.6,0.6,0.5,0.5,0.6,0.6,0.6,0.8,0.9,1,1.1,1.2,1.3,1.2,1.2,1.1,0.9,0.8,0.7,0.6,0.6,0.6,0.7,0.7,0.7,0.8,0.9,1,1.1,1.2,1.3,1.3,1.3,1.2,1.1,1,1,0.9,0.9,0.9,1,1,0.9,0.9,1,1,1.1,1.2,1.2,1.3,1.4,1.4,1.3,1.3,1.3,1.2,1.2,1.2,1.3,1.3,1.2]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'f0eee9',
    trim: 'e2cc9c',
    roof: 'b5523f',
    roof2: 'dddad2',
    base: 'd9d2c3',
    glass: '4a4f55',
    door: '7b4a2c',
    gold: 'd9b04a'
  },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'tile_ceramic', roof2: 'membrane', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-32.2,38.6,11.8,47.6,0] },
      h: 14,
      floors: [9.2,4.8],
      face: { style: 'romanesque', bay: 5.2, w: 1.9, h: 0.6, sillAt: 0.22, lights: [2,3], surround: 'none', rows: { "0": null } },
      faces: { "0": 'blank', "2": 'blank' },
      pilasters: { bay: 5.2, w: 0.5, d: 0.22, caps: false },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 25, dir: 90, verge: 'coped', over: 0.4 }
    },
    {
      of: { rect: [-22.3,45.8,8,32.8,0] },
      h: 6.3,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 3, h: 0.66, sillAt: 0.1, glass: '7d6f58', lights: [1,1], sill: false },
      faces: { "0": { style: 'romanesque', n: 1, bay: 99, w: 1.3 }, "2": 'blank' },
      cornice: 'eaves',
      roof: { type: 'shed', down: 0, rise: 2.8, over: 0.4 }
    },
    {
      of: { rect: [-40.6,43.6,5,27.2,0] },
      h: 6.3,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.4 },
      cornice: 'eaves',
      roof: { type: 'shed', down: 180, rise: 2.4, over: 0.4 }
    },
    {
      of: { ring: [[-46.2,39.5],[-46.2,42.1],[-45.1,43.7],[-42.6,44.2],[-42.6,37.9],[-44.9,38.2]] },
      h: 5.2,
      floors: 1,
      face: { style: 'romanesque', bay: 2, w: 0.7 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: {
        ring: [[-18.8,29.3],[-5.7,29.3],[-4.4,29.8],[-4.1,31.7],[0.3,31.7],[0.3,29.6],[46.1,29.4],[45.8,14.4],[19.8,14.6],[19.8,12.5],[6.7,12.2],[6.7,14.9],[-18.8,14.3]]
      },
      h: 11,
      floors: 3,
      face: { bay: 3.4, w: 1.3, h: 0.5, lights: [2,2], surround: 'none' },
      cornice: 'modern',
      courses: [1],
      roof: { type: 'flat', parapet: 0.6, slot: 'roof2' }
    },
    {
      of: { ring: [[-28,14.7],[-15.1,14.3],[-15.4,8.3],[-18,8.3],[-18.3,0.6],[-13.3,0.4],[-13.2,-64.8],[-27.9,-64.8]] },
      h: 10.7,
      floors: 3,
      face: { bay: 3.4, w: 1.3, h: 0.5, lights: [2,2], surround: 'none' },
      cornice: 'modern',
      courses: [1],
      roof: { type: 'flat', parapet: 0.6, slot: 'roof2' }
    },
    {
      of: { rect: [-32.2,62.7,9.4,1.6,0] },
      y: 0,
      h: 11.6,
      floors: 1,
      face: 'blank',
      color: 'efe4c6',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-40.2,60.9],
      w: 7.4,
      h: 24,
      stages: [1.05,1,0.92],
      shrink: 0.99,
      faces: [{"style":"romanesque","bay":99,"w":0.8,"h":0.22},null],
      belfry: { n: 3, bay: 1.7, w: 1.15, h: 0.52, sillAt: 0.34, surround: 'arch' },
      cornice: 'classical',
      top: 'pyramid',
      topH: 1.9,
      over: 0.5,
      finial: 'cross',
      finialH: 2.2
    },
    {
      t: 'tower',
      at: [-40.2,60.9],
      w: 7.42,
      y: 16.3,
      h: 1.6,
      stages: 1,
      belfry: false,
      faces: [null],
      cornice: 'simple',
      color: 'e2cc9c',
      top: 'none'
    },
    { t: 'relief', mass: 6, edge: 0, w: 6.4, y: 1.2, h: 3.7199999999999998, d: 0.16, color: 'e2cc9c' },
    { t: 'relief', mass: 6, edge: 0, w: 4.608, y: 1.2, h: 3.36, d: 0.21000000000000002, color: 'd8bf8c' },
    {
      t: 'door',
      mass: 6,
      edge: 0,
      y: 1.2,
      w: 4.6,
      h: 6.4,
      head: 'round',
      lights: [2,1],
      surround: 'arch',
      color: '7b4a2c'
    },
    { t: 'rose', mass: 6, edge: 0, y: 6.1, r: 1.3, petals: 6 },
    { t: 'steps', mass: 6, edge: 0, n: 7, w: 9.4, h: 1.2, out: 3.4, color: 'b06a55' }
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
