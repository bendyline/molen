// Monastery of Santa María de la Valldigna: The royal Cistercian monastery of Santa Maria de la Valldigna: a baroque church with a blue-tiled dome, small tiled domes over its side chapels and a slim bell tower, beside the chapter house, the refectory and the battlemented and broken walls of the monastery.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monastery_of_santa_maria_de_la_valldigna',
  title: 'Monastery of Santa María de la Valldigna',
  anchor: [-0.30541436,39.04293428],
  heading: 71.86191784,
  description: 'The royal Cistercian monastery of Santa Maria de la Valldigna: a baroque church with a blue-tiled dome, small tiled domes over its side chapels and a slim bell tower, beside the chapter house, the refectory and the battlemented and broken walls of the monastery.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.3,
    z: -103.1,
    step: 7,
    nx: 17,
    h: [-0.7,-0.5,-0.4,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.4,0.5,0.6,0.6,0.8,0.9,1,-0.6,-0.4,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.5,0.6,0.7,0.8,1,1.1,1.2,-0.4,-0.3,-0.1,0,0.1,0.2,0.3,0.5,0.5,0.6,0.7,0.8,0.9,1,1.1,1.2,1.3,-0.4,-0.2,0,0.1,0.2,0.3,0.5,0.6,0.7,0.8,0.9,1,1,1.1,1.3,1.4,1.5,-0.3,-0.1,0,0.2,0.3,0.5,0.6,0.7,0.8,0.9,1,1.1,1.1,1.3,1.4,1.6,1.6,-0.2,-0.1,0.1,0.2,0.4,0.6,0.7,0.8,0.9,1,1.1,1.2,1.3,1.4,1.6,1.7,1.8,-0.2,0,0.1,0.3,0.5,0.7,0.8,0.9,1.1,1.2,1.3,1.4,1.5,1.6,1.7,1.8,1.9,-0.1,0,0.2,0.4,0.6,0.7,0.9,1,1.2,1.4,1.5,1.6,1.6,1.7,1.8,1.9,2,-0.1,0.1,0.2,0.4,0.6,0.8,0.9,1.1,1.3,1.5,1.6,1.7,1.8,1.8,1.9,2.1,2.1,-0.1,0.1,0.3,0.5,0.7,0.8,0.9,1.2,1.4,1.5,1.6,1.8,1.8,1.9,2,2.2,2.2,-0.2,0,0.3,0.5,0.7,0.8,1,1.2,1.4,1.5,1.7,1.8,1.9,2,2.1,2.2,2.2,-0.3,-0.1,0.2,0.4,0.6,0.8,1,1.3,1.5,1.6,1.7,1.8,2,2,2.1,2.2,2.3,-0.5,-0.2,0.1,0.4,0.6,0.8,1,1.2,1.4,1.6,1.7,1.8,1.9,2,2.1,2.2,2.3,-0.7,-0.4,-0.1,0.2,0.5,0.7,0.9,1.1,1.3,1.5,1.6,1.7,1.8,1.9,2,2.1,2.2,-0.9,-0.6,-0.2,0,0.2,0.5,0.8,1,1.2,1.4,1.5,1.6,1.7,1.8,1.9,2.1,2.2,-1.1,-0.8,-0.5,-0.3,0,0.3,0.6,0.8,0.9,1.1,1.3,1.4,1.5,1.6,1.8,1.9,2.1,-1.3,-1.1,-0.8,-0.6,-0.3,0,0.3,0.5,0.7,0.9,1,1.2,1.3,1.4,1.6,1.8,1.9,-1.5,-1.3,-1,-0.8,-0.5,-0.2,0,0.3,0.4,0.6,0.8,0.9,1.1,1.3,1.5,1.7,1.8,-1.7,-1.5,-1.3,-1,-0.8,-0.5,-0.3,0,0.2,0.4,0.5,0.7,0.9,1.1,1.3,1.5,1.7,-1.7,-1.6,-1.4,-1.2,-1,-0.8,-0.6,-0.3,-0.1,0.1,0.3,0.5,0.8,1,1.2,1.4,1.6,-1.8,-1.7,-1.5,-1.3,-1.1,-0.9,-0.7,-0.6,-0.3,0,0.2,0.4,0.7,0.9,1.1,1.3,1.5,-1.7,-1.6,-1.5,-1.4,-1.2,-1,-0.8,-0.6,-0.3,-0.1,0.1,0.4,0.6,0.9,1.1,1.3,1.4,-1.6,-1.5,-1.4,-1.2,-1.1,-0.9,-0.8,-0.6,-0.3,-0.1,0.1,0.4,0.6,0.8,1,1.3,1.4]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'd8ba8e',
    wall2: 'cbb089',
    trim: 'dcc7a0',
    roof: 'ab845e',
    roof2: '4f5f66',
    base: 'b59b74',
    glass: '4a4740',
    door: '3a2a20',
    gold: '5a5a52'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'stone_ashlar',
    trim: 'stone_limestone',
    roof: 'tile_ceramic',
    roof2: 'tile_glazed',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: { ring: [[-17.2,30.2],[10.8,30.2],[10.8,21.4],[-17.2,21.4]] },
      h: 12,
      floors: [7.4,4.6],
      face: 'blank',
      base: { h: 0.8, out: 0.12 },
      cornice: 'simple',
      corniceColor: 'dcc7a0',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[-10,21.8],[4.6,21.8],[4.6,-28],[-10,-28]] },
      h: 19.2,
      floors: 1,
      face: { style: 'classical', bay: 8, w: 1.8, h: 0.12, sillAt: 0.82, surround: 'flat', lights: [3,4] },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'simple',
      corniceColor: 'dcc7a0',
      roof: { type: 'gable', pitch: 28, over: 0.25, maxGable: 24, gables: [0,2] }
    },
    {
      of: { ring: [[-17.3,-9.4],[11.8,-9.4],[11.8,-23.6],[-17.3,-23.6]] },
      h: 17.4,
      floors: [8,9.4],
      face: { style: 'classical', bay: 7, w: 1.5, h: 0.42, sillAt: 0.4, surround: 'flat', lights: [3,4], rows: { "0": 'blank' } },
      base: { h: 0.8, out: 0.12 },
      cornice: 'simple',
      corniceColor: 'dcc7a0',
      roof: { type: 'gable', pitch: 25, over: 0.25, gables: [1,3] }
    },
    {
      of: { ring: [[-17.2,21.6],[-9.8,21.6],[-9.8,-9.6],[-17.2,-9.6]] },
      h: 13.2,
      floors: [7.4,5.8],
      face: {
        style: 'classical',
        bay: 7.6,
        w: 1.5,
        h: 0.42,
        sillAt: 0.4,
        surround: 'flat',
        lights: [3,4],
        rows: { "0": 'blank' }
      },
      base: { h: 0.8, out: 0.12 },
      cornice: 'simple',
      corniceColor: 'dcc7a0',
      roof: { type: 'shed', down: 180, rise: 2.8, over: 0.2 }
    },
    {
      of: { ring: [[4.4,21.6],[11.2,21.6],[11.2,-9.6],[4.4,-9.6]] },
      h: 13.2,
      floors: [7.4,5.8],
      face: {
        style: 'classical',
        bay: 7.6,
        w: 1.5,
        h: 0.42,
        sillAt: 0.4,
        surround: 'flat',
        lights: [3,4],
        rows: { "0": 'blank' }
      },
      cornice: 'simple',
      corniceColor: 'dcc7a0',
      roof: { type: 'shed', down: 0, rise: 2.8, over: 0.2 }
    },
    {
      of: { ring: [[10.8,23.4],[17.4,23.4],[17.4,-23.4],[10.8,-23.4]] },
      h: 8.2,
      floors: 1,
      face: { style: 'classical', bay: 6, w: 1.5, h: 0.24, sillAt: 0.5, surround: 'flat', lights: [3,4] },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, rise: 2, over: 0.2 }
    },
    {
      of: { ring: [[-16.8,-23.4],[17,-23.4],[17,-30.6],[-16.8,-30.6]] },
      h: 9.4,
      floors: 1,
      face: { style: 'classical', bay: 7, w: 1.5, h: 0.24, sillAt: 0.5, surround: 'flat', lights: [3,4] },
      cornice: 'simple',
      roof: { type: 'shed', down: -90, rise: 2.2, over: 0.2 }
    },
    {
      of: { ring: [[19.6,-9.6],[40.1,-9.6],[40.1,-26],[19.6,-26]] },
      h: 9.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'gothic', bay: 6.4, w: 1.6, h: 0.5, sillAt: 0.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { ring: [[40.4,15.2],[53.2,15.2],[53.2,-9.4],[40.4,-9.4]] },
      h: 8.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'gothic', bay: 5, w: 1.3, h: 0.5, sillAt: 0.3 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, over: 0.3 }
    },
    {
      of: { ring: [[-21.8,39.4],[-14.8,39.4],[-14.8,34.8],[-21.8,34.8]] },
      h: 10.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: { "0": { style: 'slits', n: 1, w: 0.8, h: 0.2, sillAt: 0.6 } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1, gap: 0.7, h: 1.1, style: 'pointed' } }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, x: 12.4, w: 3.2, h: 5.2, color: '2f241c', surround: 'flat' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 20.6,
      y: 8,
      w: 1.4,
      h: 2.2,
      head: 'flat',
      surround: 'flat',
      trim: 'dcc7a0',
      lights: [3,4]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 6,
      y: 8,
      w: 1.4,
      h: 2.2,
      head: 'flat',
      surround: 'flat',
      trim: 'dcc7a0',
      lights: [3,4]
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      y: 14.2,
      w: 3,
      h: 4.4,
      head: 'flat',
      surround: 'flat',
      trim: 'dcc7a0',
      glass: 'b9c3c6',
      lights: [4,5]
    },
    {
      t: 'dome',
      at: [-2.7,-16.4],
      y: 18.4,
      r: 6.4,
      drum: 5.4,
      rise: 6.4,
      n: 8,
      wins: 8,
      shape: 'dome',
      color: 'd8ba8e',
      dome: '4f5f66',
      roofSlot: 'roof2',
      ribs: 8,
      lantern: 2.6
    },
    {
      t: 'dome',
      near: 1,
      at: [-11,25.8],
      y: 12,
      r: 3.1,
      drum: 0.9,
      rise: 2.1,
      n: 8,
      wins: 0,
      color: 'd8ba8e',
      dome: '4f5f66',
      roofSlot: 'roof2',
      ribs: 8,
      lantern: 0.9
    },
    {
      t: 'dome',
      near: 1,
      at: [5.4,25.8],
      y: 12,
      r: 3.1,
      drum: 0.9,
      rise: 2.1,
      n: 8,
      wins: 0,
      color: 'd8ba8e',
      dome: '4f5f66',
      roofSlot: 'roof2',
      ribs: 8,
      lantern: 0.9
    },
    {
      t: 'tower',
      at: [14.1,26.8],
      deg: 0,
      w: 6.6,
      d: 6.6,
      h: 29,
      slot: 'wall2',
      color: 'cbb089',
      stages: [10.6,10.6,7.8],
      shrink: 0.97,
      belfry: { n: 1, w: 1.9, h: 4.6 },
      quoins: true,
      top: 'none'
    },
    {
      t: 'tower',
      at: [14.1,26.8],
      deg: 0,
      y: 29,
      w: 4,
      d: 4,
      h: 4.6,
      slot: 'wall2',
      color: 'cbb089',
      stages: [1],
      belfry: { n: 1, w: 1.1, h: 2.4 },
      top: 'bell',
      topH: 2.6,
      topColor: '4f5f66'
    },
    { t: 'finial', at: [14.1,36,26.8], h: 2, kind: 'cross', color: '4a4a44' },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[17.8,29.4],[80,29.2],[80,2]],
      thick: 1.4,
      h: 9.4,
      crenel: { w: 1.1, gap: 0.8, h: 1.1 },
      color: 'cbb089'
    },
    { t: 'box', at: [24,0,30.14], size: [2,3.4,0.12], slot: 'door', color: '33291f' },
    { t: 'box', at: [44,0,30.14], size: [2.6,4.2,0.12], slot: 'door', color: '33291f' },
    { t: 'box', at: [58,0,30.14], size: [2,3.4,0.12], slot: 'door', color: '33291f' },
    { t: 'box', near: 1, at: [30,5.4,30.14], size: [1.1,1.8,0.12], slot: 'door', color: '4a3d2c' },
    { t: 'box', near: 1, at: [37,5.4,30.14], size: [1.1,1.8,0.12], slot: 'door', color: '4a3d2c' },
    { t: 'box', near: 1, at: [51,5.4,30.14], size: [1.1,1.8,0.12], slot: 'door', color: '4a3d2c' },
    { t: 'box', near: 1, at: [66,5.4,30.14], size: [1.1,1.8,0.12], slot: 'door', color: '4a3d2c' },
    { t: 'box', near: 1, at: [73,5.4,30.14], size: [1.1,1.8,0.12], slot: 'door', color: '4a3d2c' },
    {
      t: 'wall',
      near: 1,
      slot: 'wall2',
      path: [[19,17.2],[39.6,17.2]],
      thick: 0.9,
      h: 4.6,
      ragged: 0.25,
      step: 2.4,
      color: 'cbb089',
      holes: [{"edge":0,"n":4,"bay":4.6,"w":2.2,"h":3,"sill":0.7,"head":"pointed"}]
    },
    {
      t: 'wall',
      near: 1,
      slot: 'wall2',
      path: [[56,26],[70,26],[70,8],[56,8]],
      thick: 0.9,
      h: [6,4,6,3],
      ragged: 0.5,
      step: 2.2,
      color: 'cbb089'
    },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[79.6,-2],[79.6,-60],[79.4,-98.6],[44,-98.6]],
      thick: 1,
      h: [6,4,5,3],
      ragged: 0.45,
      step: 3,
      color: 'cbb089'
    },
    {
      t: 'wall',
      near: 1,
      slot: 'wall2',
      path: [[56,-14],[74,-14],[74,-36],[56,-36],[56,-18]],
      thick: 0.9,
      h: [5,7,4,6,3],
      ragged: 0.45,
      step: 2.4,
      color: 'cbb089'
    },
    {
      t: 'wall',
      near: 1,
      slot: 'wall2',
      path: [[19.4,-84.4],[43.6,-83],[44,-58.4],[18.8,-58.4]],
      closed: true,
      thick: 0.9,
      h: [6,7.5,5,7],
      ragged: 0.35,
      step: 2.4,
      color: 'cbb089',
      holes: [
        { edge: 0, n: 4, bay: 5, w: 1.8, h: 2.8, sill: 0.8, head: 'round' },
        { edge: 2, n: 4, bay: 5, w: 1.8, h: 2.8, sill: 0.8, head: 'round' }
      ]
    },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[13,-92],[50,-91],[51,-51],[13,-51]],
      closed: true,
      thick: 1,
      h: [8,6,8.5,6],
      ragged: 0.4,
      step: 3,
      color: 'cbb089'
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
