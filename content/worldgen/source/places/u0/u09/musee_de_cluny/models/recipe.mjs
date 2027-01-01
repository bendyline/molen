// Musée de Cluny: The late-Gothic town house of the abbots of Cluny in Paris: steep slate roofs with stone dormers, an octagonal stair tower and a battlemented court wall, joined to the brick and stone halls of the Roman baths and a metal-clad entrance building.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'musee_de_cluny',
  title: 'Musée de Cluny',
  anchor: [2.34377085,48.85058225],
  heading: 28.301,
  description: 'The late-Gothic town house of the abbots of Cluny in Paris: steep slate roofs with stone dormers, an octagonal stair tower and a battlemented court wall, joined to the brick and stone halls of the Roman baths and a metal-clad entrance building.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -58.9,
    z: -32.9,
    step: 6,
    nx: 21,
    h: [-0.4,-0.5,-0.6,-0.7,-0.8,-1,-1.2,-1.2,-1.2,-1.3,-1.4,-1.5,-1.4,-1.4,-1.2,-1,-0.7,-0.3,0,0.5,0.9,-0.5,-0.5,-0.7,-0.7,-0.9,-1,-1.1,-1.1,-1.1,-1.2,-1.2,-1.2,-1.2,-1.1,-1,-0.7,-0.5,-0.1,0.3,0.7,1.2,-0.4,-0.5,-0.7,-0.7,-0.8,-0.9,-1,-1,-1,-1,-1,-1,-0.9,-0.8,-0.7,-0.5,-0.2,0.1,0.5,1,1.4,-0.4,-0.5,-0.6,-0.7,-0.7,-0.9,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.6,-0.4,-0.3,-0.2,0.1,0.4,0.8,1.2,1.6,-0.3,-0.3,-0.4,-0.5,-0.6,-0.7,-0.7,-0.7,-0.6,-0.6,-0.4,-0.3,-0.2,-0.1,0,0.1,0.4,0.7,1.1,1.5,1.9,-0.1,-0.2,-0.3,-0.3,-0.4,-0.5,-0.5,-0.4,-0.4,-0.3,-0.1,0,0.1,0.3,0.4,0.5,0.7,1,1.3,1.7,2.1,0.1,0,0,-0.1,-0.2,-0.2,-0.2,-0.1,-0.1,0,0.2,0.3,0.4,0.6,0.6,0.8,0.9,1.2,1.5,1.9,2.3,0.3,0.3,0.3,0.2,0.2,0.1,0.2,0.2,0.2,0.4,0.5,0.6,0.6,0.7,0.8,1,1.2,1.4,1.7,2.1,2.5,0.5,0.6,0.6,0.6,0.5,0.5,0.5,0.5,0.5,0.7,0.8,0.8,0.9,0.9,1,1.2,1.4,1.6,1.9,2.3,2.7,0.8,0.9,0.9,0.9,0.9,0.8,0.8,0.8,0.8,0.9,1,1,1.1,1.1,1.2,1.3,1.5,1.8,2.1,2.5,2.9,1.1,1.2,1.3,1.3,1.3,1.2,1.2,1.1,1.1,1.2,1.2,1.3,1.3,1.4,1.4,1.5,1.7,2,2.4,2.7,3.1,1.5,1.6,1.7,1.7,1.6,1.6,1.5,1.5,1.5,1.4,1.5,1.5,1.5,1.6,1.6,1.8,1.9,2.2,2.6,3,3.4]
  }
};

const design = {
  deg: -11.8,
  tone: {
    wall: 'd6c7a3',
    wall2: '8c6449',
    trim: 'e0d4b6',
    roof: '5b626b',
    roof2: '7a563f',
    base: 'b59d7b',
    glass: '36424a',
    door: '8c2f25'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'metal_painted',
    trim: 'stone_limestone',
    roof: 'slate',
    roof2: 'metal_painted',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { rect: [31.15,-4.46,42,9.8,-11.8] },
      h: 9.6,
      floors: [5,4.6],
      face: { style: 'tudor', bay: 4, w: 1.7, h: 0.6, lights: [2,2], stoneBars: true, surround: 'hood' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 57, over: 0.3, verge: 'coped', trim: 'd8caa8', crest: true }
    },
    {
      of: { rect: [48.62,-0.76,9.9,12.4,-11.8] },
      h: 9.4,
      floors: [5,4.6],
      face: { style: 'tudor', bay: 4, w: 1.7, h: 0.6, lights: [2,2], stoneBars: true, surround: 'hood' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 57, over: 0.3, verge: 'coped', trim: 'd8caa8', dir: 78.2 }
    },
    {
      of: { rect: [12.6,-11.4,8.6,17.4,-8] },
      h: 9.4,
      floors: [5,4.6],
      face: { style: 'tudor', bay: 4, w: 1.7, h: 0.6, lights: [2,2], stoneBars: true, surround: 'hood' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 57, over: 0.3, verge: 'coped', trim: 'd8caa8', dir: 82 }
    },
    {
      of: { rect: [10.6,14.8,6,20,-7.6] },
      h: 8.4,
      floors: [4.6,3.8],
      face: { style: 'tudor', bay: 4, w: 1.7, h: 0.6, lights: [2,2], stoneBars: true, surround: 'hood', rows: { "0": null } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 55, over: 0.3, verge: 'coped', trim: 'd8caa8', dir: 82.4 }
    },
    {
      of: { rect: [0.6,13.6,13.8,27.6,-7.5] },
      h: 11.4,
      floors: [5,3.6,2.8],
      face: { style: 'classical', bay: 4, w: 1.5, h: 0.56 },
      faces: {  },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    },
    {
      of: { rect: [-11.2,10.4,8.6,23.4,-6.5] },
      h: 3.5,
      floors: 1,
      face: { style: 'curtain', h: 0.86, sillAt: 0.04, glass: '46555c' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-11.2,11,9.6,25.2,-6.5] },
      y: 3.5,
      h: 6.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', down: -6.5, rise: 3.2, over: 0, slot: 'roof2', color: '7a563f', trim: '7a563f' }
    },
    {
      of: { rect: [-24.6,-11.6,16.4,22.4,-7] },
      h: 14.4,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: 'b59d7b',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, color: '9a8f78' }
    },
    {
      of: { rect: [-36.4,-7,6.6,15.4,-7.2] },
      h: 8.4,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: 'b59d7b',
      roof: { type: 'flat', parapet: 0.5, color: '9a8f78' }
    },
    {
      of: { rect: [-0.4,-9.4,18.6,18.4,-8.6] },
      h: 9.8,
      floors: [5.2,4.6],
      face: { style: 'arched', bay: 4.6, w: 1.7 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32, over: 0.3 }
    },
    {
      of: { circle: [33.77,0.3,3.35,8,10.7] },
      y: 0.02,
      h: 18.6,
      floors: 1,
      face: 'blank',
      courses: false,
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 1.2 }
    }
  ],
  parts: [
    {
      t: 'dormers',
      mass: 0,
      edge: 0,
      us: [0.1,0.27,0.43,0.68],
      n: 4,
      w: 2.5,
      h: 2.7,
      in: 0.1,
      rise: 3,
      slot: 'wall',
      near: 1
    },
    { t: 'dormers', mass: 0, edge: 2, n: 5, w: 2.2, h: 2.4, in: 0.1, rise: 2.6, slot: 'wall', near: 1 },
    { t: 'dormers', mass: 1, edges: [1,3], n: 2, w: 2.2, h: 2.4, in: 0.1, rise: 2.6, slot: 'wall', near: 1 },
    { t: 'dormers', mass: 3, edge: 1, n: 3, w: 2, h: 2.2, in: 0.1, rise: 2.4, slot: 'wall', near: 1 },
    { t: 'dormers', mass: 2, edges: [1], n: 2, w: 2, h: 2.2, in: 0.1, rise: 2.4, slot: 'wall', near: 1 },
    { t: 'balustrade', mass: 0, edge: 0, d: 0.12, near: 2 },
    {
      t: 'arcade',
      mass: 3,
      edge: 1,
      depth: 0.5,
      h: 4.4,
      bay: 4.4,
      w: 3.4,
      open: 3.7,
      head: 'pointed',
      thick: 0.4,
      roof: 0
    },
    { t: 'window', mass: 10, edge: 6, y: 3, w: 0.9, h: 1.9, head: 'flat', lights: [1,2], surround: 'flat' },
    { t: 'window', mass: 10, edge: 5, y: 5.2, w: 0.9, h: 1.9, head: 'flat', lights: [1,2], surround: 'flat' },
    { t: 'window', mass: 10, edge: 4, y: 7.4, w: 0.9, h: 1.9, head: 'flat', lights: [1,2], surround: 'flat' },
    { t: 'window', mass: 10, edge: 6, y: 9.4, w: 0.9, h: 1.9, head: 'flat', lights: [1,2], surround: 'flat' },
    { t: 'window', mass: 10, edge: 5, y: 11.6, w: 0.9, h: 1.9, head: 'flat', lights: [1,2], surround: 'flat' },
    { t: 'window', mass: 10, edge: 4, y: 13.8, w: 0.9, h: 1.9, head: 'flat', lights: [1,2], surround: 'flat' },
    { t: 'door', mass: 10, edge: 4, w: 1.4, h: 2.5, color: '8c2f25', head: 'segment' },
    { t: 'turret', at: [30.48,2.11], w: 1.7, y: 9.5, h: 11.6, corbel: true, n: 8, topH: 2.6, near: 1 },
    {
      t: 'wall',
      path: [[14.6,25],[20.2,21.9]],
      h: 6.4,
      thick: 1,
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      color: 'd2c29c'
    },
    {
      t: 'gate',
      at: [23.9,20],
      deg: -29,
      w: 8.2,
      h: 7,
      thick: 1.2,
      color: 'd2c29c',
      arches: [{"w":3.8,"h":4.6,"u":0.38,"head":"segment"},{"w":1.2,"h":2.8,"u":0.84,"head":"segment"}],
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      cornice: 'none'
    },
    {
      t: 'wall',
      path: [[27.6,17.9],[43.6,9.1]],
      h: 6.4,
      thick: 1,
      crenel: { w: 1.3, gap: 0.9, h: 1.1, t: 0.5 },
      color: 'd2c29c'
    },
    {
      t: 'bay',
      mass: 2,
      edge: 1,
      x: 12,
      w: 3.4,
      depth: 2.4,
      y: 3.6,
      h: 7,
      shape: 'bow',
      floors: 1,
      face: { style: 'gothic', bay: 99, n: 1, w: 0.7 },
      roof: { type: 'cone', rise: 2.8 }
    },
    {
      t: 'chimneys',
      color: 'd2c29c',
      pots: 0,
      at: [[17.05,-1.52,21,2,1,-11.8],[36.63,-5.61,21,2,1,-11.8],[45.93,-7.55,21,2,1,-11.8],[12.6,-16,20,2,1,-8]]
    },
    { t: 'relief', mass: 6, edge: 0, x: 7.4, y: 2.2, w: 2.5, h: 3, d: 0.7, slot: 'glass', color: '8b9a98' },
    { t: 'relief', mass: 6, edge: 0, x: 2.2, y: 3.6, w: 0.8, h: 2, d: 0.06, slot: 'glass', color: '2f3539' },
    { t: 'fins', mass: 6, edges: [0,3,1], bay: 1.9, w: 0.06, d: 0.05, color: '6d4b36', near: 2 },
    { t: 'bands', mass: 6, ys: [2.2,4.3], h: 0.06, out: 0.04, color: '6d4b36', near: 3 },
    { t: 'relief', mass: 7, edge: 2, x: 5.4, y: 1, w: 3.6, h: 9, d: 0.05, slot: 'base', color: '8d7759', near: 1 },
    { t: 'relief', mass: 7, edge: 2, x: 11, y: 1, w: 3.6, h: 9, d: 0.05, slot: 'base', color: '8d7759', near: 1 },
    { t: 'relief', mass: 7, edge: 0, x: 5.4, y: 1, w: 3.6, h: 8, d: 0.05, slot: 'base', color: '8d7759', near: 1 },
    { t: 'relief', mass: 7, edge: 0, x: 11, y: 1, w: 3.6, h: 8, d: 0.05, slot: 'base', color: '8d7759', near: 1 },
    { t: 'relief', mass: 7, edge: 3, x: 6, y: 1, w: 4.4, h: 10, d: 0.05, slot: 'base', color: '8d7759', near: 1 },
    { t: 'relief', mass: 7, edge: 3, x: 15.4, y: 1, w: 4.4, h: 10, d: 0.05, slot: 'base', color: '8d7759', near: 1 },
    { t: 'bands', mass: 7, ys: [3,6,9,12], h: 0.35, out: 0.1, slot: 'base', color: 'a8674b', near: 2 },
    {
      t: 'wall',
      slot: 'base',
      color: 'b59d7b',
      path: [[-28.6,24.6],[-30.6,6.8],[-16.6,4.9]],
      h: [5,7.5,6],
      thick: 1.5,
      ragged: 0.4,
      holes: [{"edge":0,"at":9,"w":2.4,"h":4,"head":"round"}]
    },
    { t: 'wall', slot: 'base', color: 'b59d7b', path: [[-28.6,24.4],[-16.8,23]], h: 3.2, thick: 1.3, ragged: 0.3 },
    {
      t: 'wall',
      slot: 'base',
      color: 'b59d7b',
      closed: true,
      path: [[-54.2,4],[-44.4,2.4],[-43,13.2],[-52.2,14.4]],
      h: 5,
      thick: 1.3,
      ragged: 0.4
    },
    { t: 'wall', slot: 'base', color: 'b59d7b', path: [[-44,2.2],[-33,0.6]], h: 4.6, thick: 1.3, ragged: 0.35 },
    { t: 'wall', slot: 'base', color: 'b59d7b', path: [[-29.4,-23.4],[-30.4,-27.6]], h: 9, thick: 1.4, ragged: 0.25 },
    { t: 'wall', slot: 'base', color: 'b59d7b', path: [[-17.8,-25],[-18.4,-28.8]], h: 9, thick: 1.4, ragged: 0.25 }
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
