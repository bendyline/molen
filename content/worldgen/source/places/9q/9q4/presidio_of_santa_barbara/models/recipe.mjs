// Presidio of Santa Barbara: El Presidio de Santa Barbara, the rebuilt Spanish garrison: the white adobe chapel with its low tiled gable, arched door and square bell tower with two bells, long low ranges with tiled porches on both sides, and the small old Cuartel across Canon Perdido Street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'presidio_of_santa_barbara',
  title: 'Presidio of Santa Barbara',
  anchor: [-119.6988974,34.422578],
  heading: -0.603985,
  description: 'El Presidio de Santa Barbara, the rebuilt Spanish garrison: the white adobe chapel with its low tiled gable, arched door and square bell tower with two bells, long low ranges with tiled porches on both sides, and the small old Cuartel across Canon Perdido Street.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.2,
    z: -41.7,
    step: 6,
    nx: 15,
    h: [0.5,0.5,0.4,0.3,0.2,0.1,0.1,0,-0.1,-0.2,-0.2,-0.3,-0.3,-0.4,-0.5,0.5,0.4,0.4,0.3,0.2,0.1,0,0,-0.1,-0.2,-0.3,-0.3,-0.3,-0.4,-0.5,0.5,0.4,0.3,0.3,0.2,0.1,0,-0.1,-0.1,-0.2,-0.3,-0.3,-0.4,-0.5,-0.6,0.5,0.4,0.3,0.3,0.2,0.1,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.5,-0.7,0.5,0.4,0.3,0.2,0.2,0.1,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,0.5,0.4,0.3,0.2,0.1,0.1,0,-0.1,-0.2,-0.3,-0.3,-0.4,-0.6,-0.7,-0.8,0.4,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,0.4,0.4,0.3,0.2,0.1,0,-0.2,-0.3,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.8,-0.8,-0.9,-1,0.4,0.3,0.2,0.1,0,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1,-1.1,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.5,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.1,0.3,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.9,-1,-1.1,-1.1,-1.2,0.2,0.1,0,-0.1,-0.2,-0.4,-0.4,-0.5,-0.6,-0.8,-0.9,-1,-1.1,-1.1,-1.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.5,-0.6,-0.8,-0.9,-1,-1.1,-1.2,-1.2,0,-0.1,-0.1,-0.3,-0.4,-0.5,-0.6,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.2,-1.3,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.6,-0.7,-0.8,-0.8,-1,-1,-1.1,-1.2,-1.3,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.7,-0.8,-0.9,-0.9,-1,-1.1,-1.2,-1.2,-1.3]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'eeeae0',
    wall2: 'd9cdb6',
    trim: 'e4ddcd',
    roof: 'a3664e',
    base: 'b7a285',
    glass: '3a322a',
    door: '3b2a20',
    metal: '4a3a2e'
  },
  mat: { wall: 'earth_adobe', wall2: 'earth_adobe', trim: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-6.8,-13.8,34.6,10.4,0] },
      h: 6.6,
      floors: 1,
      face: {
        style: 'cottage',
        head: 'flat',
        bay: 8,
        w: 1,
        h: 0.16,
        lights: [1,2],
        surround: 'none',
        glass: '3a322a',
        frame: '5a4030',
        sillAt: 0.62
      },
      faces: { "1": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 21, over: 0.7, verge: 'none', gables: [1,3] }
    },
    {
      of: { rect: [8.1,-5.9,5.2,5.4,0] },
      h: 7.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.25, color: 'eeeae0' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0, color: 'd9cdb6' }
    },
    {
      of: { rect: [3.6,-0.8,6.8,15.6,0] },
      h: 3.2,
      floors: 1,
      face: {
        style: 'cottage',
        head: 'flat',
        bay: 5.4,
        w: 1,
        h: 0.42,
        lights: [1,2],
        surround: 'none',
        glass: '3a322a',
        frame: '5a4030'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 21, over: 0.6, verge: 'none', gables: [0] }
    },
    {
      of: { rect: [0.05,15.2,13.9,16.4,0] },
      h: 3.5,
      floors: 1,
      face: {
        style: 'cottage',
        head: 'flat',
        bay: 5.4,
        w: 1,
        h: 0.42,
        lights: [1,2],
        surround: 'none',
        glass: '3a322a',
        frame: '5a4030'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, over: 0.6, verge: 'none' }
    },
    {
      of: { rect: [-1.75,26.95,22.9,7.4,0] },
      h: 3.7,
      floors: 1,
      face: {
        style: 'cottage',
        head: 'flat',
        bay: 7,
        w: 1,
        h: 0.42,
        lights: [1,2],
        surround: 'none',
        glass: '3a322a',
        frame: '5a4030'
      },
      faces: { "1": 'blank' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 21, over: 0.6, verge: 'none', gables: [1,3] }
    },
    {
      of: { rect: [3.2,-25.2,7.6,12.4,0] },
      h: 3.2,
      floors: 1,
      face: {
        style: 'cottage',
        head: 'flat',
        bay: 5.4,
        w: 1,
        h: 0.42,
        lights: [1,2],
        surround: 'none',
        glass: '3a322a',
        frame: '5a4030'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 21, over: 0.6, verge: 'none', gables: [] }
    },
    {
      of: { rect: [4.5,-34,10.4,5.6,0] },
      h: 5.8,
      floors: 2,
      face: {
        style: 'cottage',
        head: 'flat',
        bay: 4.4,
        w: 1,
        h: 0.42,
        lights: [1,2],
        surround: 'none',
        glass: '3a322a',
        frame: '5a4030'
      },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 21, over: 0.6, verge: 'none', gables: [1,3] }
    },
    {
      of: { rect: [45.4,40.4,10.2,7.8,2.4] },
      h: 3.3,
      floors: 1,
      face: {
        style: 'cottage',
        head: 'flat',
        bay: 5.4,
        w: 1,
        h: 0.42,
        lights: [1,2],
        surround: 'none',
        glass: '3a322a',
        frame: '5a4030',
        n: 1
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 23, over: 0.6, verge: 'none', gables: [1,3] }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, w: 2, h: 3.2, head: 'round', surround: 'none', color: '35261d' },
    { t: 'relief', near: 2, mass: 0, edge: 1, w: 3.6, y: 3.7, h: 0.18, d: 0.1 },
    { t: 'window', near: 1, mass: 0, edge: 1, y: 5.3, w: 0.9, h: 0.9, head: 'flat', surround: 'none', lights: [1,1] },
    { t: 'window', near: 1, mass: 1, edge: 1, y: 5.4, w: 0.8, h: 0.8, head: 'flat', surround: 'none', lights: [1,1] },
    { t: 'finial', near: 1, at: [10.4,8.5,-13.8], h: 1, kind: 'cross', color: '3b2a20' },
    { t: 'finial', near: 1, at: [9.6,12.1,-5.9], h: 0.9, kind: 'cross', color: '3b2a20' },
    {
      t: 'gate',
      at: [9.7,-5.9],
      y: 7.8,
      deg: -90,
      w: 4.8,
      h: 2.7,
      thick: 1.5,
      arches: [{"u":0.28,"w":1.2,"h":2},{"u":0.72,"w":1.2,"h":2}],
      cornice: 'none'
    },
    {
      t: 'sheet',
      slot: 'wall',
      faces: [
        [[10.45,10.47,-8.3],[10.45,11.08,-8.11],[10.45,11.61,-7.6],[10.45,11.94,-6.81],[10.45,12.07,-5.9],[10.45,11.94,-4.99],[10.45,11.61,-4.2],[10.45,11.08,-3.69],[10.45,10.47,-3.5]],
        [[8.95,10.47,-8.3],[8.95,11.08,-8.11],[8.95,11.61,-7.6],[8.95,11.94,-6.81],[8.95,12.07,-5.9],[8.95,11.94,-4.99],[8.95,11.61,-4.2],[8.95,11.08,-3.69],[8.95,10.47,-3.5]],
        [[10.45,10.47,-8.3],[10.45,11.08,-8.11],[8.95,11.08,-8.11],[8.95,10.47,-8.3]],
        [[10.45,11.08,-8.11],[10.45,11.61,-7.6],[8.95,11.61,-7.6],[8.95,11.08,-8.11]],
        [[10.45,11.61,-7.6],[10.45,11.94,-6.81],[8.95,11.94,-6.81],[8.95,11.61,-7.6]],
        [[10.45,11.94,-6.81],[10.45,12.07,-5.9],[8.95,12.07,-5.9],[8.95,11.94,-6.81]],
        [[10.45,12.07,-5.9],[10.45,11.94,-4.99],[8.95,11.94,-4.99],[8.95,12.07,-5.9]],
        [[10.45,11.94,-4.99],[10.45,11.61,-4.2],[8.95,11.61,-4.2],[8.95,11.94,-4.99]],
        [[10.45,11.61,-4.2],[10.45,11.08,-3.69],[8.95,11.08,-3.69],[8.95,11.61,-4.2]],
        [[10.45,11.08,-3.69],[10.45,10.47,-3.5],[8.95,10.47,-3.5],[8.95,11.08,-3.69]]
      ]
    },
    { t: 'boxes', near: 1, slot: 'roof', color: 'a8623f', at: [[8.1,7.7,-5.9,5.34,0.22,5.54,0]] },
    {
      t: 'turned',
      near: 2,
      at: [9.7,-6.95],
      y: 0,
      slot: 'door',
      color: '4c5a4e',
      layers: [[8.4,0.42],[8.55,0.36],[8.95,0.24],[9.15,0.05]]
    },
    {
      t: 'turned',
      near: 2,
      at: [9.7,-4.8500000000000005],
      y: 0,
      slot: 'door',
      color: '4c5a4e',
      layers: [[8.4,0.42],[8.55,0.36],[8.95,0.24],[9.15,0.05]]
    },
    { t: 'veranda', mass: 2, edge: 1, depth: 2.6, h: 2.6, bay: 3.6, r: 0.12, order: 'square', rise: 0.5, rail: false },
    { t: 'veranda', mass: 3, edge: 1, depth: 2.6, h: 2.7, bay: 3.6, r: 0.12, order: 'square', rise: 0.5, rail: false },
    { t: 'veranda', mass: 5, edge: 1, depth: 2.6, h: 2.6, bay: 3.6, r: 0.12, order: 'square', rise: 0.5, rail: false },
    { t: 'wall', near: 1, path: [[39,36.6],[38.9,44]], h: 2.6, thick: 0.5 },
    { t: 'door', near: 1, mass: 7, edge: 3, w: 1.2, h: 2.2, color: '3b2a20' },
    { t: 'flag', near: 1, at: [17,-21], h: 9, color: 'b8443a' }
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
