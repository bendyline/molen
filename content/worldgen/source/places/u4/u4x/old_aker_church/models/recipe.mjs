// Old Aker Church: Old Aker Church in Oslo: a Romanesque stone basilica with red tiled roofs, lower side aisles, apses, and a square crossing tower with paired round-headed openings under a tall green copper pyramid.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_aker_church',
  title: 'Old Aker Church',
  anchor: [10.74712859,59.92371246],
  heading: 90,
  description: 'Old Aker Church in Oslo: a Romanesque stone basilica with red tiled roofs, lower side aisles, apses, and a square crossing tower with paired round-headed openings under a tall green copper pyramid.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -13.8,
    z: -25,
    step: 6,
    nx: 6,
    h: [0.3,-0.1,-0.6,-1.2,-1.9,-2.9,0.5,0.1,-0.4,-1,-1.6,-2.5,0.6,0.3,-0.2,-0.7,-1.3,-2.2,0.7,0.4,0,-0.5,-1.1,-1.9,0.7,0.4,0.1,-0.4,-1,-1.7,0.7,0.5,0.2,-0.3,-0.9,-1.6,0.7,0.5,0.2,-0.3,-0.8,-1.5,0.6,0.5,0.2,-0.2,-0.7,-1.4,0.6,0.5,0.2,-0.2,-0.6,-1.3,0.5,0.4,0.2,-0.1,-0.5,-1.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a48b68', trim: 'bca582', roof: 'a8503a', base: '8a765a', glass: '2b323e', door: '48281a' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,9,10,22,0] },
      h: 10.4,
      floors: [6,4.4],
      face: { style: 'romanesque', bay: 5, w: 0.9, h: 0.45, sillAt: 0.35, rows: { "0": 'blank' } },
      faces: { "0": { style: 'romanesque', bay: 5, w: 0.9, h: 0.45, sillAt: 0.35 } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.4, gableColor: 'a48b68' }
    },
    {
      of: { rect: [-7.25,5.4,4.5,29,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 0.9, h: 0.45, sillAt: 0.35 },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 30 }
    },
    {
      of: { rect: [7.35,5.6,4.7,29,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 0.9, h: 0.45, sillAt: 0.35 },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 30 }
    },
    {
      of: { rect: [0.2,-12.6,9.6,8.2,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 0.9, h: 0.45, sillAt: 0.35 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.4, gableColor: 'a48b68' }
    },
    {
      of: { apse: [0.6,-16.6,4,-90,8] },
      h: 5.6,
      floors: 1,
      face: { style: 'romanesque', bay: 3, w: 0.9, h: 0.45, sillAt: 0.35 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 2.6 }
    },
    {
      of: { apse: [-6.6,-12.4,2.3,-90,6] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'cone', rise: 1.6 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0,-3.8],
      w: 9.4,
      h: 27,
      stages: [2.4,1,1],
      shrink: 0.98,
      belfry: { n: 2, w: 1.2, h: 0.55, head: 'round' },
      top: 'pyramid',
      topH: 11,
      topColor: '7fb0a0',
      finial: 'cross'
    },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.8, head: 'round' },
    { t: 'window', mass: 0, edge: 0, y: 7, w: 1.1, h: 2.2, head: 'round' },
    { t: 'door', mass: 2, edge: 1, x: 8, w: 1.4, h: 2.8, head: 'round' }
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
