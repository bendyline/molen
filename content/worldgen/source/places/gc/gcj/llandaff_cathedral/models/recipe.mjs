// Llandaff Cathedral: Llandaff Cathedral: a long buff-grey stone church without transepts under a steep slate roof, its west gable with three tall lancets over a round-arched door between two unequal towers, the crenellated and pinnacled Jasper tower to the north and the Prichard tower with its tall stone spire to the south.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'llandaff_cathedral',
  title: 'Llandaff Cathedral',
  anchor: [-3.2177818,51.4957522],
  heading: 105,
  description: 'Llandaff Cathedral: a long buff-grey stone church without transepts under a steep slate roof, its west gable with three tall lancets over a round-arched door between two unequal towers, the crenellated and pinnacled Jasper tower to the north and the Prichard tower with its tall stone spire to the south.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23,
    z: -46.1,
    step: 6,
    nx: 10,
    h: [-4,-3.6,-3.3,-3,-2.7,-2.4,-2.1,-1.8,-1.5,-1.2,-3.7,-3.3,-2.9,-2.6,-2.3,-1.9,-1.6,-1.4,-1.1,-0.8,-3.3,-2.9,-2.5,-2.2,-1.9,-1.5,-1.3,-1,-0.7,-0.4,-3,-2.6,-2.2,-1.8,-1.5,-1.2,-0.9,-0.6,-0.3,0,-2.7,-2.3,-1.9,-1.5,-1.1,-0.8,-0.5,-0.2,0.1,0.4,-2.4,-2,-1.5,-1.1,-0.8,-0.5,-0.2,0.2,0.5,0.8,-2.1,-1.6,-1.2,-0.8,-0.5,-0.1,0.2,0.5,0.8,1.1,-1.8,-1.4,-0.9,-0.5,-0.2,0.2,0.6,0.9,1.2,1.4,-1.5,-1.1,-0.6,-0.2,0.2,0.5,0.9,1.3,1.5,1.8,-1.3,-0.8,-0.3,0.1,0.5,0.9,1.2,1.6,1.8,2.1,-1,-0.5,-0.1,0.4,0.8,1.2,1.6,1.9,2.2,2.5,-0.7,-0.3,0.2,0.7,1.1,1.5,1.9,2.2,2.5,2.9,-0.5,0,0.5,1,1.4,1.8,2.2,2.5,2.8,3.2,-0.3,0.2,0.8,1.2,1.7,2.1,2.5,2.8,3.2,3.5,0,0.5,1,1.5,2,2.4,2.8,3.2,3.5,3.9,0.3,0.8,1.3,1.8,2.2,2.7,3.1,3.5,3.9,4.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '9d9078', trim: 'c2b696', roof: '50525a', base: '827662', glass: '343a46', door: '5c4128' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [4,3.6,11.6,69,0] },
      h: 15.5,
      floors: [8,7],
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 1.5,
        h: 0.64,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'arch',
        trim: 'c2b696',
        frame: 'cbc3ac',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.3, gableColor: '9d9078', verge: 'coped' }
    },
    {
      of: { rect: [-5.1,0.5,6.6,58,0] },
      h: 8.4,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 2.2,
        h: 0.62,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'arch',
        trim: 'c2b696',
        frame: 'cbc3ac'
      },
      base: { h: 0.9, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 30, down: 180, over: 0.2 }
    },
    {
      of: { rect: [12.8,0.5,6,58,0] },
      h: 8.4,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 2.2,
        h: 0.62,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'arch',
        trim: 'c2b696',
        frame: 'cbc3ac'
      },
      base: { h: 0.9, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 30, down: 0, over: 0.2 }
    },
    {
      of: { rect: [1.6,-36,10,11.6,0] },
      y: 0.02,
      h: 9.5,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.7,
        h: 0.62,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'arch',
        trim: 'c2b696',
        frame: 'cbc3ac'
      },
      base: { h: 0.9, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.3, gableColor: '9d9078', verge: 'coped' }
    },
    {
      of: { rect: [18.6,-12.6,10,9.6,0] },
      y: 0.03,
      h: 8,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1,
        h: 0.55,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'arch',
        trim: 'c2b696',
        frame: 'cbc3ac'
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 50, over: 0.3 }
    },
    {
      of: { rect: [-13,19.6,11.6,12,0] },
      y: 0.04,
      h: 8,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.4,
        h: 0.6,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'arch',
        trim: 'c2b696',
        frame: 'cbc3ac'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.3, gableColor: '9d9078', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-3.6,33.8],
      w: 9.4,
      h: 31,
      y: 0.02,
      stages: [1.3,1,1.2],
      belfry: { n: 2, w: 1.3, h: 4.6 },
      buttress: true,
      top: 'crenel',
      color: '9d9078',
      quoins: 'c2b696'
    },
    { t: 'box', at: [-3.6,30.6,33.8], size: [10.2,0.5,10.2], color: 'c2b696' },
    {
      t: 'turned',
      at: [-8.1,29.299999999999997],
      layers: [[31,0.75],[34.42,0.675],[34.8,0.8999999999999999],[38.6,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'turned',
      at: [-8.1,38.3],
      layers: [[31,0.75],[34.42,0.675],[34.8,0.8999999999999999],[38.6,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'turned',
      at: [0.8999999999999999,29.299999999999997],
      layers: [[31,0.75],[34.42,0.675],[34.8,0.8999999999999999],[38.6,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'turned',
      at: [0.8999999999999999,38.3],
      layers: [[31,0.75],[34.42,0.675],[34.8,0.8999999999999999],[38.6,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'turned',
      at: [-8.2,33.8],
      layers: [[31,0.4],[32.89,0.36000000000000004],[33.1,0.48],[35.2,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'turned',
      at: [0.9999999999999996,33.8],
      layers: [[31,0.4],[32.89,0.36000000000000004],[33.1,0.48],[35.2,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'turned',
      at: [-3.6,29.199999999999996],
      layers: [[31,0.4],[32.89,0.36000000000000004],[33.1,0.48],[35.2,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'turned',
      at: [-3.6,38.4],
      layers: [[31,0.4],[32.89,0.36000000000000004],[33.1,0.48],[35.2,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'tower',
      at: [14.4,34.2],
      w: 9,
      h: 29,
      y: 0.03,
      stages: [1.3,1,1.2],
      belfry: { n: 2, w: 1.3, h: 5 },
      buttress: true,
      top: 'spire',
      topH: 28,
      topColor: 'a29b8c',
      color: '9d9078',
      quoins: 'c2b696'
    },
    { t: 'box', at: [14.4,28.7,34.2], size: [9.7,0.45,9.7], color: 'c2b696' },
    {
      t: 'turned',
      at: [10.5,30.300000000000004],
      layers: [[29,0.8],[33.95,0.7200000000000001],[34.5,0.96],[40,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'turned',
      at: [10.5,38.1],
      layers: [[29,0.8],[33.95,0.7200000000000001],[34.5,0.96],[40,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'turned',
      at: [18.3,30.300000000000004],
      layers: [[29,0.8],[33.95,0.7200000000000001],[34.5,0.96],[40,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'turned',
      at: [18.3,38.1],
      layers: [[29,0.8],[33.95,0.7200000000000001],[34.5,0.96],[40,0.05]],
      color: 'c2b696',
      n: 6
    },
    { t: 'finial', at: [14.4,34.2], y: 56.6, kind: 'cross', h: 2, color: '6c6658' },
    { t: 'window', mass: 0, edge: 0, x: 3, y: 8, w: 1.5, h: 7, head: 'pointed', surround: 'arch', trim: 'c2b696' },
    { t: 'window', mass: 0, edge: 0, x: 5.8, y: 8, w: 1.5, h: 8.4, head: 'pointed', surround: 'arch', trim: 'c2b696' },
    { t: 'window', mass: 0, edge: 0, x: 8.6, y: 8, w: 1.5, h: 7, head: 'pointed', surround: 'arch', trim: 'c2b696' },
    { t: 'portal', mass: 0, edge: 0, w: 4.8, h: 6, d: 0.7, rise: 1.8, doorW: 2.8, doorH: 4.2 },
    { t: 'rose', mass: 0, edge: 0, y: 18.6, r: 1.2, petals: 8 },
    { t: 'finial', at: [4,37.9], y: 22.6, kind: 'cross', h: 1.8, color: '6c6658' },
    { t: 'window', mass: 0, edge: 2, y: 11.4, w: 6, h: 6.4, head: 'pointed', lights: [5,3] },
    {
      t: 'turned',
      at: [-1.6,-30.6],
      layers: [[14,0.55],[16.7,0.49500000000000005],[17,0.66],[20,0.05]],
      color: 'c2b696',
      n: 6
    },
    {
      t: 'turned',
      at: [9.6,-30.6],
      layers: [[14,0.55],[16.7,0.49500000000000005],[17,0.66],[20,0.05]],
      color: 'c2b696',
      n: 6
    },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.6, w: 0.8, d: 0.8, h: 7 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.6, w: 0.8, d: 0.8, h: 7 }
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
