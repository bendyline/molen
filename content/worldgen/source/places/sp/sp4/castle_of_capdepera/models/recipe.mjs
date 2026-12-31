// Castle of Capdepera: Fourteenth-century walled hilltop above Capdepera in Majorca. Battlemented golden stone walls climb the hill from a square gate tower in the south to the church of Our Lady of Hope, and an old watchtower with a round mill tower on top stands inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_capdepera',
  title: 'Castle of Capdepera',
  anchor: [3.4330543,39.7044714],
  heading: 3,
  description: 'Fourteenth-century walled hilltop above Capdepera in Majorca. Battlemented golden stone walls climb the hill from a square gate tower in the south to the church of Our Lady of Hope, and an old watchtower with a round mill tower on top stands inside.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[11.81,-23.13],[18.93,-27.64],[14.93,-33.64],[7.81,-29.13]] },
    { ring: [[10.68,-9.49],[8.88,-4.34],[6.3,-5.36],[4.08,0.75],[16.73,5.14],[20.52,-6.1]] },
    { ring: [[11.94,-38.09],[13.22,-35.62],[17.24,-37.9],[15.73,-40.35]] },
    { ring: [[15.73,-40.35],[17.24,-37.9],[21.71,-40.43],[20.2,-42.89]] },
    {
      ring: [[20.79,-58.1],[21.3,-57.2],[14.16,-52.69],[15.39,-51.15],[13.61,-50.13],[14.6,-48.8],[0.58,-39.78],[-6,-29.33],[-42.93,7.81],[-54.06,23.8],[-11.74,36.76],[-13.11,41.44],[-7.26,43.2],[-5.67,38.52],[20.54,47.04],[21.22,51.14],[26.11,52.27],[25.68,48.38],[42.66,34.6],[47.12,36.21],[46.63,31.18],[42.4,29.56],[39.32,10.17],[35.82,-8.29],[39.7,-8.94],[39.2,-13.98],[35.1,-13.08],[29.53,-40.61],[35.2,-42.06],[32.94,-49.99],[33.4,-50.02],[31.2,-56.8],[30.41,-58.6],[27.22,-62.58]],
      holes: [
        [[41.26,33.99],[37.94,10.24],[26.9,-46.69],[15.51,-40.11],[12.04,-44.99],[2.03,-38.49],[-4.78,-28.01],[-41.48,9.11],[-51.79,23.22],[-45.23,25.41],[-44.23,22.6],[-39.77,24.2],[-40.55,26.78],[20.96,46.33],[28.61,38.57],[31.31,41.87]]
      ]
    },
    { ring: [[-5.02,33.43],[3.86,35.95],[5.04,32.21],[-3.84,29.45]] }
  ],
  parts: [],
  ground: {
    x: -58.2,
    z: -67.1,
    step: 6,
    nx: 20,
    h: [-19,-17,-15,-13.4,-11.8,-10.5,-9.3,-8.1,-6.9,-5.7,-4.8,-3.9,-3,-2.4,-1.7,-1.5,-1.2,-1.1,-1,-1,-18.4,-16.3,-14.2,-12.6,-11,-9.6,-8.3,-7.1,-5.9,-4.7,-3.7,-2.9,-2.1,-1.6,-1,-0.8,-0.7,-0.6,-0.6,-0.6,-17.7,-15.6,-13.5,-11.8,-10.1,-8.7,-7.4,-6.1,-4.9,-3.6,-2.7,-1.9,-1.2,-0.7,-0.3,-0.2,-0.1,-0.1,-0.2,-0.2,-17.1,-14.9,-12.8,-11.1,-9.3,-7.8,-6.5,-5.1,-3.9,-2.7,-1.8,-1.1,-0.5,-0.2,0.1,0.2,0.2,0.2,0.1,0.1,-16.4,-14.3,-12.1,-10.4,-8.6,-7,-5.6,-4.2,-3,-1.9,-1.1,-0.5,0,0.2,0.4,0.5,0.5,0.5,0.4,0.3,-15.8,-13.6,-11.5,-9.7,-7.8,-6.2,-4.7,-3.2,-2.1,-1.1,-0.4,0.1,0.5,0.6,0.7,0.7,0.7,0.7,0.5,0.3,-15.2,-13.1,-10.9,-9.1,-7.2,-5.5,-4.1,-2.6,-1.6,-0.6,0,0.4,0.6,0.7,0.7,0.7,0.7,0.6,0.4,0.1,-14.7,-12.6,-10.4,-8.5,-6.6,-4.9,-3.5,-2,-1,-0.1,0.5,0.6,0.8,0.8,0.7,0.7,0.7,0.6,0.2,-0.2,-14.2,-12.1,-10,-8.1,-6.2,-4.5,-3,-1.6,-0.7,0.1,0.6,0.7,0.8,0.7,0.5,0.4,0.3,0.1,-0.4,-0.9,-13.9,-11.8,-9.7,-7.8,-6,-4.2,-2.9,-1.5,-0.6,0.2,0.7,0.7,0.7,0.5,0.3,0.1,-0.1,-0.3,-0.9,-1.6,-13.5,-11.4,-9.4,-7.5,-5.7,-4,-2.7,-1.4,-0.6,0.1,0.6,0.6,0.5,0.3,0,-0.4,-0.7,-1.1,-1.9,-2.6,-13.3,-11.3,-9.4,-7.6,-5.8,-4.2,-3,-1.8,-1,-0.3,0.1,0.1,0,-0.2,-0.6,-1,-1.6,-2.2,-3,-3.8,-13.2,-11.3,-9.4,-7.6,-6,-4.4,-3.3,-2.1,-1.4,-0.8,-0.4,-0.4,-0.5,-0.8,-1.2,-1.7,-2.4,-3.2,-4.1,-5.1,-13.2,-11.4,-9.5,-7.9,-6.3,-4.8,-3.8,-2.7,-2,-1.6,-1.2,-1.2,-1.3,-1.7,-2.2,-2.7,-3.6,-4.4,-5.3,-6.3,-13.3,-11.6,-9.9,-8.3,-6.9,-5.4,-4.5,-3.5,-2.8,-2.4,-2.1,-2.1,-2.2,-2.6,-3.2,-3.8,-4.7,-5.6,-6.6,-7.6,-13.5,-11.9,-10.2,-8.7,-7.4,-6.1,-5.2,-4.3,-3.7,-3.4,-3.1,-3.2,-3.3,-3.8,-4.3,-5,-5.9,-6.9,-7.9,-9.1,-13.9,-12.4,-10.9,-9.5,-8.3,-7.1,-6.3,-5.5,-5,-4.6,-4.4,-4.5,-4.7,-5.1,-5.7,-6.4,-7.3,-8.3,-9.4,-10.5,-14.4,-13,-11.5,-10.2,-9.1,-8,-7.3,-6.7,-6.2,-5.9,-5.7,-5.9,-6,-6.5,-7.1,-7.8,-8.7,-9.7,-10.7,-11.9,-15,-13.6,-12.2,-11,-10,-9.1,-8.4,-7.9,-7.5,-7.3,-7.1,-7.3,-7.5,-7.9,-8.6,-9.2,-10.1,-11.1,-12.1,-13.3,-15.7,-14.3,-13.1,-11.9,-11,-10.2,-9.6,-9.1,-8.7,-8.6,-8.5,-8.7,-9,-9.4,-10,-10.7,-11.6,-12.4,-13.5,-14.6,-16.3,-15.1,-13.9,-12.8,-12,-11.3,-10.8,-10.3,-10,-10,-10,-10.2,-10.5,-10.9,-11.6,-12.2,-13,-13.9,-14.9,-16,-17.3,-16.1,-15,-13.9,-13.2,-12.5,-12,-11.7,-11.4,-11.5,-11.5,-11.8,-12.1,-12.5,-13.1,-13.7,-14.6,-15.4,-16.4,-17.5]
  }
};

const design = {
  bury: 6,
  tone: {
    wall: 'c9a97c',
    wall2: 'd9c096',
    roof: 'b5835a',
    roof2: 'a89877',
    trim: 'd2b688',
    base: 'b39870',
    glass: '3a352e',
    door: '33291f'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_sandstone',
    roof: 'tile_ceramic',
    roof2: 'gravel',
    trim: 'stone_sandstone',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: {
        ring: [[14.6,-48.8],[0.6,-39.8],[-6,-29.3],[-42.9,7.8],[-54.1,23.8],[-52.46,24.95],[-41.36,9.09],[-4.43,-28.05],[2.06,-38.36],[15.68,-47.12]]
      },
      h: 6.4,
      floors: 1,
      face: { style: 'slits', bay: 8, w: 0.22, h: 0.16, sillAt: 0.62 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: 'b8a27c' }
    },
    {
      of: { ring: [[-54.1,23.8],[-5.7,38.5],[21.5,47.3],[22.02,45.68],[-5.19,36.88],[-53.61,22.17]] },
      h: 6.6,
      floors: 1,
      face: { style: 'slits', bay: 8, w: 0.22, h: 0.16, sillAt: 0.62 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: 'b8a27c' }
    },
    {
      of: {
        ring: [[42.7,34.6],[42.4,29.6],[39.3,10.2],[35.1,-13.1],[29.5,-40.6],[27.54,-40.2],[33.14,-12.72],[37.33,10.54],[40.41,29.82],[40.7,34.72]]
      },
      h: 6.6,
      floors: 1,
      face: { style: 'slits', bay: 8, w: 0.22, h: 0.16, sillAt: 0.62 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: 'b8a27c' }
    },
    {
      of: { ring: [[31.4,43.8],[43.4,34],[42,32],[30,41.6]] },
      h: 8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: 'b8a27c' }
    },
    {
      of: { ring: [[20.4,43.2],[21.2,51.1],[26.1,52.3],[27,45.6],[26.2,41.4]] },
      h: 10,
      floors: 3,
      face: { style: 'slits', bay: 5, w: 0.45, h: 0.24, rows: { "0": { none: true } } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 1.1, h: 1.1 }, slot: 'roof2', color: 'b8a27c' }
    },
    {
      of: { ring: [[-11,34.2],[-13.1,41.4],[-7.3,43.2],[-5,36]] },
      h: 8.6,
      floors: 2,
      face: { style: 'slits', bay: 5 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 1.1, h: 1.1 }, slot: 'roof2', color: 'b8a27c' }
    },
    {
      of: { ring: [[41,34.4],[47.1,36.2],[46.6,31.2],[41,28.8]] },
      h: 8.8,
      floors: 2,
      face: { style: 'slits', bay: 5 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 1.1, h: 1.1 }, slot: 'roof2', color: 'b8a27c' }
    },
    {
      of: { ring: [[34.6,-7.6],[39.7,-8.9],[39.2,-14],[33.6,-13.4]] },
      h: 8.6,
      floors: 2,
      face: { style: 'slits', bay: 5 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 1.1, h: 1.1 }, slot: 'roof2', color: 'b8a27c' }
    },
    {
      of: {
        ring: [[14.6,-48.8],[13.6,-50.1],[15.4,-51.1],[14.2,-52.7],[21.3,-57.2],[20.8,-58.1],[27.2,-62.6],[30.4,-58.6],[33.4,-50],[35.2,-42.1],[29.5,-40.6],[26.9,-46.7],[15.5,-40.1],[12.2,-45]]
      },
      h: 7,
      floors: 1,
      face: { style: 'slits', bay: 7, w: 0.3 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: 'b8a27c' }
    },
    {
      of: { rect: [23.2,-51.2,8.8,12.4,-30] },
      h: 10.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'romanesque', bay: 5.5, w: 0.75, h: 0.2, sillAt: 0.72 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, slot: 'roof2', color: 'b8a27c' }
    },
    {
      of: 'plan',
      h: 7.6,
      floors: 2,
      face: { style: 'slits', bay: 4 },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, slot: 'roof2', color: 'b8a27c' }
    },
    {
      of: 'plan:1',
      h: 6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4 },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 21, over: 0.35 }
    },
    {
      of: 'plan:2',
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3 },
      roof: { type: 'shed', down: 120, rise: 0.8 }
    },
    {
      of: 'plan:3',
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3 },
      roof: { type: 'shed', down: 120, rise: 0.8 }
    },
    { of: 'plan:4', h: 1, hidden: true },
    { of: 'plan:5', h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'gate',
      at: [29.3,46.16],
      deg: -39.1,
      w: 6.2,
      h: 8.6,
      thick: 0.6,
      arches: [{"w":2.1,"h":3.4}],
      head: 'round',
      color: 'd9ba8a',
      slot: 'wall2',
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [27.4,43.84],
      deg: 140.9,
      w: 6.2,
      h: 8.6,
      thick: 0.6,
      arches: [{"w":2.1,"h":3.4}],
      head: 'round',
      color: 'd9ba8a',
      slot: 'wall2',
      cornice: 'none'
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'd9ba8a',
      at: [[30.01,-2,43.65,1.8899999999999997,10.56,2.4,-39.1],[26.69,-2,46.35,1.8899999999999997,10.56,2.4,-39.1],[28.35,3.46,45,2.3000000000000003,5.08,2.4,-39.1]]
    },
    {
      t: 'wall',
      path: [[14.77,-48.53],[0.83,-39.57],[-5.75,-29.1],[-42.65,8.01],[-53.84,23.98]],
      y: 6.35,
      h: 0.5,
      thick: 0.55,
      crenel: { w: 1, gap: 1.4, h: 1.1, t: 0.5 },
      color: 'c9a97c',
      top: 'b8a27c'
    },
    {
      t: 'wall',
      path: [[-54.01,23.49],[-5.6,38.19],[21.6,47]],
      y: 6.55,
      h: 0.5,
      thick: 0.55,
      crenel: { w: 1, gap: 1.4, h: 1.1, t: 0.5 },
      color: 'c9a97c',
      top: 'b8a27c'
    },
    {
      t: 'wall',
      path: [[42.38,34.62],[42.08,29.63],[38.98,10.25],[34.79,-13.04],[29.19,-40.54]],
      y: 6.55,
      h: 0.5,
      thick: 0.55,
      crenel: { w: 1, gap: 1.4, h: 1.1, t: 0.5 },
      color: 'c9a97c',
      top: 'b8a27c'
    },
    {
      t: 'wall',
      path: [[31.2,43.55],[43.2,33.75]],
      y: 7.95,
      h: 0.5,
      thick: 0.55,
      crenel: { w: 1, gap: 1.4, h: 1.1, t: 0.5 },
      color: 'c9a97c',
      top: 'b8a27c'
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'd2b688',
      at: [[30.19,6.3,46.47,2.9,2.2,1,-39.1],[29.22,5.7,47.19,0.32,0.62,0.8,-39.1],[29.85,5.7,46.68,0.32,0.62,0.8,-39.1],[30.47,5.7,46.18,0.32,0.62,0.8,-39.1],[31.09,5.7,45.68,0.32,0.62,0.8,-39.1],[29.45,8.48,47.39,0.62,0.95,0.46,-39.1],[30.34,8.48,46.66,0.62,0.95,0.46,-39.1],[31.24,8.48,45.94,0.62,0.95,0.46,-39.1]]
    },
    { t: 'boxes', color: 'c9a97c', at: [[27.29,8.58,47.66,0.95,1.05,0.5,-39.1],[31.25,8.58,44.45,0.95,1.05,0.5,-39.1]] },
    { t: 'turned', at: [14.6,-28.6], layers: [[7.4,2.45],[12.6,2.2],[12.7,2.32],[13,2.32],[13.1,2]], color: 'c9a97c' },
    {
      t: 'gate',
      at: [20.35,-46.3],
      deg: -30,
      y: 10.9,
      w: 2.2,
      h: 2.6,
      thick: 0.7,
      arches: [{"w":1.1,"h":1.9}],
      color: 'd9c096',
      slot: 'wall2',
      cornice: 'none'
    },
    { t: 'door', mass: 9, edge: 0, w: 1.7, h: 2.8, y: 0, head: 'round', surround: 'arch' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
