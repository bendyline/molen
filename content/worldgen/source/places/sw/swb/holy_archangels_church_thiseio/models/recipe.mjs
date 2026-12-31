// Holy Archangels Church, Thiseio: The church of the Holy Archangels near Thiseio: a tiny Byzantine cross church of pale stone blocks framed in red brick, with a gabled front, a door under a brick arch with a pierced half-round screen, paired arched windows and an octagonal tiled dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_archangels_church_thiseio',
  title: 'Holy Archangels Church, Thiseio',
  anchor: [23.72113011,37.97767653],
  heading: 53.13010235,
  description: 'The church of the Holy Archangels near Thiseio: a tiny Byzantine cross church of pale stone blocks framed in red brick, with a gabled front, a door under a brick arch with a pierced half-round screen, paired arched windows and an octagonal tiled dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c3ab88', trim: 'a2604a', roof: 'a8624a', base: '9c8c74', glass: '2a2522', door: '3a2c22' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic', trim: 'brick' },
  masses: [
    {
      of: { rect: [-0.1,0.3,4.6,9.8,-3] },
      h: 5.2,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 27, over: 0.25, dir: 93 }
    },
    {
      of: { rect: [-0.1,0.2,8.4,4.2,-3] },
      h: 5.32,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 0.6, h: 0.35, sillAt: 0.45, surround: 'arch', trim: 'a2604a' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 27, over: 0.25, dir: 3 }
    },
    {
      of: { rect: [-3.1,0.3,1.9,9.6,-3] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'shed', rise: 0.9, down: 183, over: 0.3 }
    },
    {
      of: { rect: [2.9,0.3,1.9,9.6,-3] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'shed', rise: 0.9, down: 3, over: 0.3 }
    },
    {
      of: { circle: [-0.1,-0.2,1.75,8,19.5] },
      y: 5.6,
      h: 3.1,
      floors: 1,
      face: { style: 'arched', bay: 1.3, n: 1, w: 0.55, h: 0.6, sillAt: 0.24, edge: 0.06, surround: 'arch', trim: 'a2604a' },
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, edges: 'all', ys: [0.7,1.4,2.1,2.8,3.5], h: 0.07, out: 0.03, color: 'a2604a' },
    { t: 'bands', mass: 2, edges: 'all', ys: [0.7,1.4,2.1,2.8,3.5], h: 0.07, out: 0.03, color: 'a2604a' },
    { t: 'bands', mass: 3, edges: 'all', ys: [0.7,1.4,2.1,2.8,3.5], h: 0.07, out: 0.03, color: 'a2604a' },
    { t: 'door', mass: 0, edge: 0, w: 1.4, h: 2.3, head: 'flat', surround: 'flat' },
    { t: 'window', mass: 0, edge: 0, y: 2.55, w: 1.7, h: 1.05, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, x: 1.94, y: 4.35, w: 0.42, h: 1.05, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 2.6599999999999997, y: 4.35, w: 0.42, h: 1.05, head: 'round' },
    {
      t: 'turned',
      at: [-0.1,-0.2],
      layers: [[8.7,2],[8.95,1.95],[9.55,1.45],[10,0.75],[10.2,0.1]],
      n: 8,
      color: 'a8624a',
      deg: 19.5
    },
    {
      t: 'rods',
      color: 'd8d2c4',
      lines: [
        [[-0.1,10.1,-0.2],[-0.1,10.799999999999999,-0.2],0.12],
        [[-0.29600000000000004,10.576,-0.2],[0.096,10.576,-0.2],0.11]
      ]
    },
    { t: 'wall', path: [[-6.4,7.2],[1.8,7]], h: 0.9, thick: 0.45, color: 'b5ab98' }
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
