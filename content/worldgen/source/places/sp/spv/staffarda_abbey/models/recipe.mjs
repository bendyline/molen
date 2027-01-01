// Staffarda Abbey: Staffarda Abbey near Saluzzo: a red brick Cistercian church with a high gabled nave, lower aisles and three apses, a square bell tower with a pointed brick cone, and tiled ranges round the cloister.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'staffarda_abbey',
  title: 'Staffarda Abbey',
  anchor: [7.4373237,44.7209142],
  heading: 100,
  description: 'Staffarda Abbey near Saluzzo: a red brick Cistercian church with a high gabled nave, lower aisles and three apses, a square bell tower with a pointed brick cone, and tiled ranges round the cloister.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -64.4,
    z: -51.3,
    step: 6,
    nx: 20,
    h: [-3.1,-3,-2.9,-2.9,-2.8,-2.6,-2.6,-2.5,-2.4,-2.3,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.3,-2.9,-2.8,-2.7,-2.6,-2.5,-2.4,-2.3,-2.2,-2.1,-2,-2,-1.9,-1.8,-1.8,-1.8,-1.8,-1.9,-1.9,-1.9,-2,-2.7,-2.6,-2.5,-2.4,-2.3,-2.1,-2,-1.9,-1.7,-1.7,-1.6,-1.6,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.6,-1.7,-2.6,-2.4,-2.3,-2.2,-2.1,-1.9,-1.8,-1.6,-1.4,-1.4,-1.3,-1.2,-1.2,-1.1,-1.1,-1.2,-1.2,-1.2,-1.3,-1.4,-2.4,-2.3,-2.2,-2,-1.9,-1.7,-1.5,-1.3,-1.2,-1.1,-1,-0.9,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.9,-1.1,-2.3,-2.2,-2,-1.9,-1.7,-1.5,-1.3,-1.1,-1,-0.9,-0.7,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.7,-0.8,-2.2,-2,-1.8,-1.7,-1.5,-1.3,-1,-0.9,-0.8,-0.7,-0.5,-0.3,-0.3,-0.2,-0.2,-0.2,-0.3,-0.3,-0.4,-0.6,-2.1,-1.9,-1.7,-1.5,-1.4,-1.2,-0.9,-0.8,-0.6,-0.5,-0.3,-0.2,-0.1,0,0.1,0,0,-0.2,-0.3,-0.4,-2.1,-1.9,-1.7,-1.5,-1.3,-1.1,-0.8,-0.6,-0.5,-0.3,-0.2,0,0.1,0.2,0.2,0.2,0.1,0,-0.1,-0.3,-2.1,-1.8,-1.6,-1.4,-1.2,-1,-0.8,-0.6,-0.4,-0.2,-0.1,0.1,0.2,0.3,0.4,0.3,0.3,0.1,0,-0.1,-2.1,-1.8,-1.6,-1.4,-1.2,-1,-0.8,-0.5,-0.3,-0.1,0,0.2,0.3,0.4,0.4,0.4,0.3,0.2,0.1,0,-2.1,-1.9,-1.6,-1.4,-1.1,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.2,0.3,0.4,0.4,0.4,0.4,0.3,0.2,0,-2.1,-1.9,-1.6,-1.4,-1.2,-1,-0.7,-0.5,-0.3,-0.1,0.1,0.3,0.4,0.4,0.4,0.4,0.4,0.3,0.2,0.1,-2.2,-1.9,-1.7,-1.4,-1.2,-1,-0.8,-0.5,-0.2,-0.1,0.1,0.3,0.4,0.4,0.4,0.4,0.4,0.4,0.2,0.1,-2.2,-2,-1.7,-1.5,-1.2,-1,-0.7,-0.5,-0.2,-0.1,0.1,0.2,0.4,0.4,0.4,0.4,0.4,0.3,0.2,0.1,-2.3,-2,-1.8,-1.5,-1.3,-1,-0.7,-0.5,-0.2,-0.1,0.1,0.2,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0,-2.3,-2.1,-1.8,-1.5,-1.3,-1,-0.8,-0.5,-0.3,-0.1,0,0.2,0.2,0.3,0.3,0.2,0.2,0.2,0.1,-0.1,-2.4,-2.1,-1.8,-1.5,-1.3,-1,-0.8,-0.6,-0.4,-0.2,0,0.1,0.1,0.2,0.2,0.2,0.1,0.1,0,-0.2,-2.5,-2.2,-1.9,-1.6,-1.2,-1.1,-0.9,-0.7,-0.5,-0.3,-0.2,-0.1,0,0,0.1,0.1,0.1,0,-0.2,-0.3]
  }
};

const design = {
  tone: { wall: 'b5694c', trim: 'd9c8a8', roof: 'a9573c', base: '93654f', glass: '2e2a28', door: '4a2f20' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-49.035000000000004,41],[-37.835,41],[-42.775,-11],[-53.975,-11]], holes: [] },
      h: 16,
      floors: [9,7],
      face: { style: 'romanesque', bay: 6.5, w: 1.1, h: 0.3, sillAt: 0.5, surround: 'arch', rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.35, gableColor: 'b5694c', maxGable: 30 }
    },
    {
      of: { ring: [[-54.435,41],[-48.835,41],[-53.775,-11],[-59.375,-11]], holes: [] },
      h: 9,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.1, h: 0.3, sillAt: 0.5, surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 180, pitch: 22 }
    },
    {
      of: { ring: [[-38.035000000000004,41],[-32.435,41],[-37.375,-11],[-42.975,-11]], holes: [] },
      h: 9,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.1, h: 0.3, sillAt: 0.5, surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'shed', down: 0, pitch: 22 },
      y: 0.02
    },
    {
      of: { ring: [[-59.33,0],[-35.33,0],[-36.185,-9],[-60.185,-9]], holes: [] },
      h: 14,
      floors: [8,6],
      face: { style: 'romanesque', bay: 5, w: 1.1, h: 0.3, sillAt: 0.5, surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.35, gableColor: 'b5694c', maxGable: 30 },
      y: 0.02
    },
    {
      of: { apse: [-48.375,-11,5,270,8,1] },
      h: 13,
      floors: [7,6],
      face: { style: 'romanesque', bay: 5, w: 1.1, h: 0.3, sillAt: 0.5, surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'pointed', rise: 2.6 }
    },
    {
      of: { apse: [-56.575,-11,2.7,270,7,1] },
      h: 7.5,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.1, h: 0.3, sillAt: 0.5, surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'pointed', rise: 1.6 },
      y: 0.02
    },
    {
      of: { apse: [-40.175,-11,2.7,270,7,1] },
      h: 7.5,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.1, h: 0.3, sillAt: 0.5, surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'pointed', rise: 1.6 },
      y: 0.02
    },
    {
      of: { rect: [1,38.5,72,17,0] },
      h: 7.5,
      floors: 2,
      face: { style: 'arched', bay: 3.8, w: 0.9, h: 0.42, rows: { "0": { h: 0.3, w: 0.7 } } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.35, gableColor: 'b5694c', maxGable: 30 },
      y: 0.02
    },
    {
      of: { rect: [3.5,13.2,7,34.4,0] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3.8, w: 0.9, h: 0.42, rows: { "0": { h: 0.3, w: 0.7 } } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.35, gableColor: 'b5694c', maxGable: 30 },
      y: 0.02
    },
    {
      of: { rect: [34.5,12.7,11,35.4,0] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3.8, w: 0.9, h: 0.42, rows: { "0": { h: 0.3, w: 0.7 } } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.35, gableColor: 'b5694c', maxGable: 30 },
      y: 0.02
    },
    {
      of: { rect: [-16,-11,38,14,0] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 3.8, w: 0.9, h: 0.42, rows: { "0": { h: 0.3, w: 0.7 } } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.35, gableColor: 'b5694c', maxGable: 30 },
      y: 0.02
    },
    {
      of: { rect: [13.2,-12.5,21.6,17,0] },
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3.8, w: 0.9, h: 0.42, rows: { "0": { h: 0.3, w: 0.7 } } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.35, gableColor: 'b5694c', maxGable: 30 },
      y: 0.02
    },
    {
      of: { rect: [7,-28.5,10,17,0] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3.8, w: 0.9, h: 0.42, rows: { "0": { h: 0.3, w: 0.7 } } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.35, gableColor: 'b5694c', maxGable: 30 },
      y: 0.02
    },
    {
      of: { rect: [-5.5,-41.5,15,11,0] },
      h: 6,
      floors: 2,
      face: { style: 'arched', bay: 3.8, w: 0.9, h: 0.42, rows: { "0": { h: 0.3, w: 0.7 } } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.35, gableColor: 'b5694c', maxGable: 30 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'arcade', mass: 11, edges: [0], depth: 2.6, h: 3.4, bay: 2.4, roofColor: 'a9573c' },
    { t: 'arcade', mass: 10, edges: [2], depth: 2.6, h: 3.4, bay: 2.4, roofColor: 'a9573c' },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 11.4, h: 3.4, thick: 0.6, finial: 'cross' },
    { t: 'door', mass: 0, edge: 0, w: 2.8, h: 4.4, head: 'round', surround: 'arch' },
    { t: 'rose', mass: 0, edge: 0, y: 9, r: 1.8, petals: 8 },
    { t: 'window', mass: 3, edge: 1, y: 6, w: 2, h: 6, head: 'round' },
    {
      t: 'tower',
      at: [-32,-11.5],
      w: 5.6,
      h: 30,
      stages: [3,1,1],
      shrink: 0.99,
      belfry: { n: 2, w: 1, h: 0.62 },
      top: 'cone',
      topH: 10,
      topColor: 'a8755c',
      finial: 'cross'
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
