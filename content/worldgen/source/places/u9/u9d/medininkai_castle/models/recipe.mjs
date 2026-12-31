// Medininkai Castle: Fourteenth-century castle east of Vilnius with the largest walled yard in the region. A long square of high fieldstone walls under narrow red tile caps, with two gate towers, is watched by a tall restored corner tower with a steep tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'medininkai_castle',
  title: 'Medininkai Castle',
  anchor: [25.6500319,54.5394919],
  heading: 9,
  description: 'Fourteenth-century castle east of Vilnius with the largest walled yard in the region. A long square of high fieldstone walls under narrow red tile caps, with two gate towers, is watched by a tall restored corner tower with a steep tiled roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-58.58,79.74],[-58.07,35.29],[-64.05,35.18],[-64.53,79.8]]}],
  parts: [],
  ground: {
    x: -72.3,
    z: -94.1,
    step: 8,
    nx: 20,
    h: [-7.8,-7.8,-7.7,-7.6,-7.5,-7.4,-7.4,-7.3,-7.3,-7.2,-7.2,-7.1,-7.1,-7,-7,-6.9,-7,-7,-7.1,-7,-7.3,-7.3,-7.2,-7.1,-7.1,-7.1,-7,-7,-6.9,-6.8,-6.8,-6.7,-6.6,-6.6,-6.6,-6.6,-6.6,-6.6,-6.6,-6.7,-6.8,-6.7,-6.7,-6.7,-6.6,-6.6,-6.6,-6.5,-6.5,-6.4,-6.3,-6.3,-6.3,-6.2,-6.2,-6.2,-6.2,-6.2,-6.2,-6.2,-6.3,-6.2,-6.2,-6.2,-6.1,-6.1,-6.1,-6.1,-6,-6,-5.9,-5.9,-5.9,-5.8,-5.7,-5.7,-5.7,-5.7,-5.7,-5.8,-5.6,-5.6,-5.6,-5.6,-5.6,-5.6,-5.6,-5.6,-5.5,-5.5,-5.5,-5.4,-5.3,-5.2,-5.3,-5.2,-5.2,-5.2,-5.3,-5.3,-5,-5,-5,-5.1,-5.1,-5.1,-5.1,-5,-5,-5,-4.9,-4.9,-4.8,-4.8,-4.7,-4.7,-4.7,-4.7,-4.7,-4.8,-4.4,-4.4,-4.4,-4.4,-4.4,-4.4,-4.4,-4.4,-4.5,-4.5,-4.4,-4.3,-4.2,-4.2,-4.2,-4.1,-4.1,-4,-4.1,-4.2,-3.6,-3.6,-3.6,-3.7,-3.7,-3.7,-3.8,-3.8,-3.8,-3.8,-3.7,-3.7,-3.6,-3.6,-3.5,-3.4,-3.4,-3.4,-3.5,-3.5,-2.9,-2.8,-2.9,-2.9,-3,-2.9,-3,-3.1,-3.1,-3,-3,-3,-2.9,-2.8,-2.8,-2.7,-2.7,-2.7,-2.8,-2.8,-2,-2.1,-2.1,-2.1,-2.2,-2.2,-2.2,-2.3,-2.3,-2.3,-2.3,-2.2,-2.2,-2.1,-2.1,-2,-2,-2,-2,-2,-1.2,-1.2,-1.3,-1.2,-1.3,-1.4,-1.4,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.4,-1.3,-1.3,-1.3,-1.2,-1.2,-1.3,-0.3,-0.3,-0.4,-0.3,-0.4,-0.5,-0.6,-0.7,-0.6,-0.6,-0.7,-0.7,-0.7,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,0.6,0.6,0.5,0.6,0.5,0.4,0.3,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.3,0.3,0.2,0.2,1.5,1.5,1.4,1.5,1.4,1.3,1.2,1.1,1.1,1,1,1,1,1,1.1,1.1,1.1,1,0.9,0.9,2.4,2.4,2.4,2.4,2.3,2.2,2.1,2,1.9,1.8,1.8,1.8,1.8,1.8,1.8,1.8,1.8,1.7,1.7,1.6,3.3,3.3,3.2,3.2,3.1,3,2.9,2.8,2.7,2.6,2.6,2.5,2.5,2.5,2.5,2.4,2.4,2.4,2.4,2.3,4.1,4.1,4,3.9,3.9,3.8,3.7,3.6,3.5,3.4,3.3,3.3,3.2,3.2,3.1,3.1,3.1,3.1,3,3,4.9,4.9,4.8,4.7,4.6,4.5,4.5,4.3,4.1,4.1,4.1,4,3.9,3.8,3.8,3.8,3.7,3.7,3.6,3.6,5.6,5.6,5.5,5.4,5.3,5.2,5.2,5,4.8,4.7,4.7,4.6,4.5,4.5,4.4,4.4,4.3,4.2,4.2,4.2,6.2,6.2,6.1,6,5.9,5.8,5.7,5.6,5.5,5.3,5.2,5.2,5.1,5,5,5,4.9,4.8,4.8,4.7,6.8,6.6,6.6,6.5,6.4,6.3,6.2,6.1,6,5.9,5.8,5.7,5.7,5.6,5.6,5.5,5.4,5.3,5.3,5.2,7.1,7.1,7,7,6.8,6.7,6.7,6.5,6.5,6.4,6.4,6.2,6.1,6.1,6.1,6,5.9,5.8,5.8,5.7,7.4,7.4,7.4,7.3,7.2,7.2,7.1,7,6.9,6.9,6.8,6.7,6.6,6.6,6.5,6.5,6.4,6.3,6.2,6.1,7.7,7.7,7.6,7.6,7.5,7.4,7.3,7.3,7.3,7.3,7.2,7.1,7.1,7,7,6.9,6.8,6.7,6.7,6.6,7.9,7.9,7.9,7.8,7.7,7.6,7.6,7.6,7.6,7.6,7.6,7.5,7.5,7.5,7.4,7.3,7.2,7.2,7.1,7.1]
  }
};

const design = {
  bury: 3,
  tone: { wall: '968d80', wall2: 'a8644a', roof: 'b0603f', trim: 'b9a890', base: '8a8174', glass: '33393b', door: '4a3424' },
  mat: { wall: 'stone_drywall', wall2: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-67.6,82.4],[-12.1,81],[-12.1,78],[-64.6,79.8]] },
      h: 10.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.3, maxGable: 5 }
    },
    {
      of: { ring: [[1.2,80.6],[59.1,77.4],[56.2,75.4],[1.2,77.4]] },
      h: 9.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.3, maxGable: 5 }
    },
    {
      of: { ring: [[59.1,77.4],[61.5,-2.3],[59.1,-2.2],[56.2,75.4]] },
      h: 10.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.3, maxGable: 5 }
    },
    {
      of: { ring: [[62,-14.8],[64.2,-75.4],[61.9,-75.4],[59.6,-14.6]] },
      h: 11,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.3, maxGable: 5 }
    },
    {
      of: { ring: [[49.8,-80.9],[-64.4,-64.4],[-62.5,-62.2],[49.8,-78.4]] },
      h: 11.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.3, maxGable: 5 }
    },
    {
      of: { ring: [[-64.4,-64.4],[-66.1,11.4],[-63.5,11.4],[-62.5,-62.2]] },
      h: 10.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.3, maxGable: 5 }
    },
    {
      of: { ring: [[-66.2,16.6],[-67.6,82.4],[-64.6,79.8],[-63.6,16.6]] },
      h: 10.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.3, maxGable: 5 }
    },
    {
      of: { rect: [56.9,-82.2,14.6,14.2,-1] },
      h: 9,
      floors: [4.5,4.5],
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.4 },
      base: { h: 1, out: 0.35 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [56.9,-82.2,14.4,14,-1] },
      y: 9,
      h: 13,
      floors: [4.6,4.4,4],
      slot: 'wall2',
      face: { style: 'romanesque', bay: 4.8, w: 1, h: 0.44, surround: 'none' },
      base: false,
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 8.6, over: 0.4, finial: 'spire' }
    },
    {
      of: { rect: [60.5,-8.6,13.8,12.6,-1] },
      h: 7.4,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.3 },
      base: { h: 1, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [60.5,-8.6,13.6,12.4,-1] },
      y: 7.4,
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'romanesque', bay: 4.6, w: 0.9, h: 0.4, surround: 'none' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.35 }
    },
    {
      of: { rect: [-5.4,82.8,13.6,13,-1] },
      h: 7.4,
      floors: 1,
      face: { style: 'slits', bay: 5, w: 0.5, h: 0.3 },
      base: { h: 1, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-5.4,82.8,13.4,12.8,-1] },
      y: 7.4,
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'romanesque', bay: 4.6, w: 0.9, h: 0.4, surround: 'none' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.35 }
    },
    {
      of: 'plan',
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 5 },
      slot: 'trim',
      color: '8f7a62',
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-66.1,13.97],
      deg: 91.5,
      w: 5.8,
      h: 8.6,
      thick: 0.6,
      arches: [{"w":3.4,"h":4.4}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [-63.7,14.03],
      deg: 271.5,
      w: 5.8,
      h: 8.6,
      thick: 0.6,
      arches: [{"w":3.4,"h":4.4}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'wall',
      at: [[-64.96,-3,16.36,1.04,11.56,1.8,91.5],[-64.84,-3,11.64,1.04,11.56,1.8,91.5],[-64.9,4.46,14,3.6,4.08,1.8,91.5]]
    },
    { t: 'door', mass: 9, edge: 1, w: 3.2, h: 4.6, head: 'pointed', surround: 'arch' },
    { t: 'door', mass: 9, edge: 3, w: 3.2, h: 4.6, head: 'pointed', surround: 'arch' },
    { t: 'door', mass: 11, edge: 0, w: 3.2, h: 4.6, head: 'pointed', surround: 'arch' },
    { t: 'door', mass: 11, edge: 2, w: 3.2, h: 4.6, head: 'pointed', surround: 'arch' },
    { t: 'door', mass: 7, edge: 0, y: 4.6, w: 1.4, h: 2.6, head: 'round', surround: 'arch' },
    { t: 'sheet', slot: 'door', color: '6e5a44', faces: [[[52.6,0.1,-74],[56,4.6,-74],[56,4.6,-75.2],[52.6,0.1,-75.2]]] }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
