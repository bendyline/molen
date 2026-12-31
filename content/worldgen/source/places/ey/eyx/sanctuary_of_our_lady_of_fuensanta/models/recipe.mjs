// Sanctuary of Our Lady of Fuensanta: The Sanctuary of Our Lady of La Fuensanta above Murcia: a white baroque front with two towers with open belfries and pointed caps, a carved stone portal and pediment between them, and a brick church with a tiled dome behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sanctuary_of_our_lady_of_fuensanta',
  title: 'Sanctuary of Our Lady of Fuensanta',
  anchor: [-1.1182205,37.937525],
  heading: 133,
  description: 'The Sanctuary of Our Lady of La Fuensanta above Murcia: a white baroque front with two towers with open belfries and pointed caps, a carved stone portal and pediment between them, and a brick church with a tiled dome behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'b28a64',
    wall2: 'e9e5da',
    trim: 'ddd4bf',
    roof: 'a96a4c',
    roof2: '7f8a62',
    base: '9c8262',
    glass: '2c3038',
    door: '4a3024'
  },
  mat: { wall: 'brick', wall2: 'plaster_lime', roof: 'tile_ceramic', roof2: 'tile_glazed' },
  masses: [
    {
      of: { rect: [0.3,-2.6,15.4,27,0] },
      h: 14,
      floors: 2,
      face: { style: 'arched', bay: 5, w: 1.3, h: 0.3, sillAt: 0.55, surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, over: 0.4, dir: 90 }
    },
    {
      of: { rect: [-8.4,-5,3.6,20,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.3, h: 0.3, sillAt: 0.55, surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, rise: 1.6 }
    },
    {
      of: { rect: [8.7,-5,3.6,20,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.3, h: 0.3, sillAt: 0.55, surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, rise: 1.6 }
    },
    {
      of: { rect: [0,13.299999999999999,8.4,4,0] },
      h: 15.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'gable', pitch: 27, over: 0.4, dir: 90, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-7,13.5,5.9,5.6,0] },
      h: 17.4,
      floors: [6,5.6,5.8],
      slot: 'wall2',
      face: { style: 'georgian', n: 1, w: 0.9, h: 0.3, surround: 'lintel', rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.03
    },
    {
      of: { rect: [7,13.5,5.9,5.6,0] },
      h: 17.4,
      floors: [6,5.6,5.8],
      slot: 'wall2',
      face: { style: 'georgian', n: 1, w: 0.9, h: 0.3, surround: 'lintel', rows: { "0": 'blank' } },
      courses: [2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.03
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [-7,13.5],
      y: 17.8,
      r: 2.65,
      n: 8,
      drum: 4.8,
      wins: 8,
      head: 'round',
      columns: 8,
      color: 'e9e5da',
      rise: 2.2,
      shape: 'bell',
      dome: '5c6270',
      finial: false,
      slot: 'wall2'
    },
    {
      t: 'cupola',
      at: [-7,13.5],
      y: 24.8,
      r: 1.2,
      n: 8,
      drum: 1.8,
      wins: 8,
      color: 'e9e5da',
      slot: 'wall2',
      rise: 1.5,
      shape: 'bell',
      dome: '5c6270',
      finial: false
    },
    { t: 'turned', color: '5c6270', at: [-7,13.5], layers: [[28,0.45],[31,0.04]] },
    { t: 'finial', at: [-7,13.5], y: 30.9, h: 1.2, kind: 'cross' },
    {
      t: 'sheet',
      color: '4a4640',
      faces: [
        [[-6.1375,14.8,16.4],[-6.253053089235921,15.231250000000001,16.4],[-6.56875,15.54694691076408,16.4],[-7,15.662500000000001,16.4],[-7.4312499999999995,15.54694691076408,16.4],[-7.746946910764079,15.231250000000001,16.4],[-7.8625,14.8,16.4],[-7.746946910764079,14.36875,16.4],[-7.43125,14.053053089235922,16.4],[-7,13.9375,16.4],[-6.56875,14.053053089235922,16.4],[-6.253053089235922,14.36875,16.4]]
      ],
      slot: 'trim'
    },
    {
      t: 'sheet',
      color: 'ecebe4',
      faces: [
        [[-6.25,14.8,16.479999999999997],[-6.350480947161671,15.175,16.479999999999997],[-6.625,15.44951905283833,16.479999999999997],[-7,15.55,16.479999999999997],[-7.375,15.44951905283833,16.479999999999997],[-7.649519052838329,15.175,16.479999999999997],[-7.75,14.8,16.479999999999997],[-7.649519052838329,14.425,16.479999999999997],[-7.375,14.150480947161672,16.479999999999997],[-7,14.05,16.479999999999997],[-6.625,14.150480947161672,16.479999999999997],[-6.350480947161671,14.425,16.479999999999997]]
      ],
      slot: 'trim'
    },
    {
      t: 'rods',
      color: '26221e',
      lines: [[[-7,14.8,16.54],[-7,15.3625,16.54],0.07],[[-7,14.8,16.54],[-6.625,14.8,16.54],0.07]]
    },
    {
      t: 'cupola',
      at: [7,13.5],
      y: 17.8,
      r: 2.65,
      n: 8,
      drum: 4.8,
      wins: 8,
      head: 'round',
      columns: 8,
      color: 'e9e5da',
      rise: 2.2,
      shape: 'bell',
      dome: '5c6270',
      finial: false,
      slot: 'wall2'
    },
    {
      t: 'cupola',
      at: [7,13.5],
      y: 24.8,
      r: 1.2,
      n: 8,
      drum: 1.8,
      wins: 8,
      color: 'e9e5da',
      slot: 'wall2',
      rise: 1.5,
      shape: 'bell',
      dome: '5c6270',
      finial: false
    },
    { t: 'turned', color: '5c6270', at: [7,13.5], layers: [[28,0.45],[31,0.04]] },
    { t: 'finial', at: [7,13.5], y: 30.9, h: 1.2, kind: 'cross' },
    {
      t: 'sheet',
      color: '4a4640',
      faces: [
        [[7.8625,14.8,16.4],[7.746946910764079,15.231250000000001,16.4],[7.43125,15.54694691076408,16.4],[7,15.662500000000001,16.4],[6.5687500000000005,15.54694691076408,16.4],[6.253053089235921,15.231250000000001,16.4],[6.1375,14.8,16.4],[6.253053089235921,14.36875,16.4],[6.56875,14.053053089235922,16.4],[7,13.9375,16.4],[7.43125,14.053053089235922,16.4],[7.746946910764078,14.36875,16.4]]
      ],
      slot: 'trim'
    },
    {
      t: 'sheet',
      color: 'ecebe4',
      faces: [
        [[7.75,14.8,16.479999999999997],[7.649519052838329,15.175,16.479999999999997],[7.375,15.44951905283833,16.479999999999997],[7,15.55,16.479999999999997],[6.625,15.44951905283833,16.479999999999997],[6.350480947161671,15.175,16.479999999999997],[6.25,14.8,16.479999999999997],[6.350480947161671,14.425,16.479999999999997],[6.625,14.150480947161672,16.479999999999997],[7,14.05,16.479999999999997],[7.375,14.150480947161672,16.479999999999997],[7.649519052838329,14.425,16.479999999999997]]
      ],
      slot: 'trim'
    },
    {
      t: 'rods',
      color: '26221e',
      lines: [[[7,14.8,16.54],[7,15.3625,16.54],0.07],[[7,14.8,16.54],[7.375,14.8,16.54],0.07]]
    },
    { t: 'box', at: [0,0,15.45], size: [4.6,8.4,0.35], color: 'c2a478', deg: 0 },
    { t: 'box', at: [0,8.4,15.5], size: [5.2,0.45,0.6], color: 'c2a478', deg: 0 },
    { t: 'box', at: [0,8.85,15.42], size: [3,3.8,0.3], color: 'c2a478', deg: 0 },
    { t: 'box', at: [-1.9,0.8,15.74], size: [0.32,7.2,0.3], color: 'd2b88c', deg: 0 },
    { t: 'box', at: [-1.35,0.8,15.74], size: [0.32,7.2,0.3], color: 'd2b88c', deg: 0 },
    { t: 'box', at: [1.35,0.8,15.74], size: [0.32,7.2,0.3], color: 'd2b88c', deg: 0 },
    { t: 'box', at: [1.9,0.8,15.74], size: [0.32,7.2,0.3], color: 'd2b88c', deg: 0 },
    {
      t: 'sheet',
      color: '4a3024',
      faces: [
        [[-1,0.1,15.65],[1,0.1,15.65],[1,3.8,15.65],[0.65,4.5,15.65],[0,4.8,15.65],[-0.65,4.5,15.65],[-1,3.8,15.65]]
      ],
      slot: 'door'
    },
    {
      t: 'sheet',
      color: '6a5844',
      faces: [[[-0.65,9.3,15.59],[0.65,9.3,15.59],[0.65,11.4,15.59],[0,12,15.59],[-0.65,11.4,15.59]]],
      slot: 'trim'
    },
    { t: 'statue', at: [0,15.65], y: 9.3, h: 1.8, pedestal: [0.3,0.6], color: 'e0d0a8' },
    { t: 'sheet', color: 'c2a478', faces: [[[-2,12.65,15.5],[2,12.65,15.5],[0,13.9,15.5]]], slot: 'trim' },
    {
      t: 'dome',
      at: [0.3,-8],
      y: 15.8,
      r: 4.6,
      n: 8,
      drum: 3.4,
      rise: 4.4,
      shape: 'dome',
      dome: '7f8a62',
      roofSlot: 'roof2',
      color: 'b28a64',
      wins: 8,
      ribs: 8,
      ribColor: 'c9a25a',
      lantern: 2.4,
      lanternR: 1,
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
