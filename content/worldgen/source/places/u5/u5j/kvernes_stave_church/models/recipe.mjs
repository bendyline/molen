// Kvernes Stave Church: Red-painted timber church with a long, steep tiled roof, a wooden ridge turret with a thin spire, two gabled porches on the south side and slanting timber props against the walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kvernes_stave_church',
  title: 'Kvernes Stave Church',
  anchor: [7.7218608,63.0054707],
  heading: 87,
  description: 'Red-painted timber church with a long, steep tiled roof, a wooden ridge turret with a thin spire, two gabled porches on the south side and slanting timber props against the walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -12.3,
    z: -17.8,
    step: 6,
    nx: 5,
    h: [-1.8,-1.4,-1.1,-0.8,-0.7,-1.5,-1.1,-0.7,-0.4,-0.2,-1.3,-0.8,-0.3,0.1,0.3,-1.1,-0.6,0,0.4,0.7,-0.9,-0.3,0.2,0.7,1,-0.9,-0.2,0.4,0.9,1.3,-0.9,-0.2,0.5,1,1.5,-1,-0.2,0.6,1.1,1.6]
  }
};

const design = {
  front: 3,
  tone: { wall: '8c382b', trim: 'd8cfbd', base: '8d877c', roof: '9c6248', glass: '39424a', door: '6a2a20' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[4.8,-8.5],[-3.4,-8.5],[-3.4,10.6],[4.8,10.6]] },
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.35, h: 1.2, sillAt: 0.56, surround: 'flat', edge: 1.2 },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.45, verge: 'board' }
    },
    {
      of: { ring: [[5.3,-13.5],[-3,-13.5],[-3,-8.5],[5.3,-8.5]] },
      h: 4.4,
      floors: 1,
      face: { style: 'georgian', bay: 4, w: 1.2, h: 1.2, sillAt: 0.52 },
      faces: { "0": 'blank' },
      color: '4e2e26',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.35, verge: 'board', gableColor: '4e2e26' }
    },
    {
      of: { ring: [[2.7,10.6],[-2.1,10.6],[-2.1,14.2],[2.7,14.2]] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.3, verge: 'board' },
      y: 0.02
    },
    {
      of: { ring: [[-3.4,-12],[-8,-12],[-8,-7.6],[-3.4,-7.6]] },
      h: 2.9,
      floors: 1,
      face: { style: 'georgian', bay: 3, w: 0.9, h: 0.8 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.35 },
      y: 0.02
    },
    {
      of: { ring: [[7.3,-0.1],[4.8,-0.1],[4.8,3.3],[7.3,3.3]] },
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.3, verge: 'board' },
      y: 0.02
    },
    {
      of: { ring: [[7.3,-8.2],[4.8,-8.2],[4.8,-5.2],[7.3,-5.2]] },
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.3, verge: 'board' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 3, w: 1.3, h: 2.2, head: 'flat', surround: 'flat' },
    { t: 'door', mass: 2, edge: 2, w: 1.5, h: 2.5, head: 'flat', surround: 'flat' },
    { t: 'window', mass: 1, edge: 0, y: 5.4, w: 0.9, h: 1 },
    { t: 'boxes', slot: 'wall2', color: '7d7468', at: [[0.7,7.4,4,2.7,4.4,2.7]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '332c27',
      near: 1,
      at: [[0.7,10.2,5.4,1,0.9,0.12],[0.7,10.2,2.6,1,0.9,0.12],[2.1,10.2,4,0.12,0.9,1],[-0.7,10.2,4,0.12,0.9,1]]
    },
    {
      t: 'turned',
      at: [0.7,4],
      n: 8,
      slot: 'roof2',
      color: '6b635a',
      layers: [[11.7,1.85],[13,0.95],[13.4,0.8],[13.5,0.95],[13.9,0.55],[18.4,0.06]]
    },
    { t: 'finial', at: [0.7,4], y: 18.3, h: 1.2, kind: 'cross' },
    {
      t: 'rods',
      color: '6d5a48',
      lines: [
        [[7,0,-6],[4.9,3.9,-7.2],0.14],
        [[7,0,-2.4],[4.9,3.9,-3.6],0.14],
        [[7,0,6.8],[4.9,3.9,5.6],0.14],
        [[7,0,10.4],[4.9,3.9,9.200000000000001],0.14]
      ]
    },
    {
      t: 'rods',
      color: '6d5a48',
      lines: [
        [[-5.6,0,-4],[-3.5,3.9,-4],0.14],
        [[-5.6,0,0],[-3.5,3.9,0],0.14],
        [[-5.6,0,4],[-3.5,3.9,4],0.14],
        [[-5.6,0,8],[-3.5,3.9,8],0.14]
      ]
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
