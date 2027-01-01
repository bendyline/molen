// John C. Campbell Folk School: Keith House, the main building of the John C. Campbell Folk School in Brasstown: a cream-white clapboard house with green window frames, grey shingled roofs with a central dormer gable, red brick chimneys and a low wing with a red door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'john_c_campbell_folk_school',
  title: 'John C. Campbell Folk School',
  anchor: [-83.9628558,35.0390689],
  heading: 0.531542,
  description: 'Keith House, the main building of the John C. Campbell Folk School in Brasstown: a cream-white clapboard house with green window frames, grey shingled roofs with a central dormer gable, red brick chimneys and a low wing with a red door.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.7,
    z: -22.7,
    step: 6,
    nx: 7,
    h: [4,3.3,2.6,1.9,1.2,0.5,-0.1,3.5,2.8,2.1,1.4,0.7,0.1,-0.3,2.7,2.2,1.6,0.9,0.2,-0.2,-0.7,2,1.5,0.9,0.3,-0.2,-0.6,-1,1.3,0.8,0.3,-0.2,-0.5,-0.9,-1.3,0.7,0.3,-0.2,-0.5,-0.7,-1,-1.2,0.4,0.1,-0.3,-0.5,-0.8,-1,-0.9,0.3,0,0,-0.1,-0.4,-0.6,-0.6,0.6,0.5,0.4,0.4,0.2,0.1,0]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e9e3d0', trim: 'efeadb', roof: '686a6e', base: '9a9284', glass: '33413f', door: '8c2f2a' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', trim: 'wood_painted_lap', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [6.6,10.6,12.8,8.3,0] },
      h: 6.1,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 1.55,
        w: 1.1,
        h: 0.55,
        sillAt: 0.3,
        lights: [2,3],
        surround: 'flat',
        trim: '2f5848',
        frame: '2f5848',
        glass: '33413f'
      },
      base: { h: 0.5, out: 0.05, color: '9a9284' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.6, color: '686a6e', cap: '54565a' }
    },
    {
      of: { rect: [-5.3,11.1,11,7.25,0] },
      h: 3.5,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.7,
        w: 1.15,
        h: 0.5,
        sillAt: 0.3,
        lights: [2,3],
        surround: 'flat',
        trim: '2f5848',
        frame: '2f5848',
        glass: '33413f'
      },
      base: { h: 0.5, out: 0.05, color: '9a9284' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, over: 0.6, color: '686a6e', cap: '54565a', dir: 0, gableColor: 'e9e3d0' }
    },
    {
      of: { rect: [3.5,-2.4,17.4,19,0] },
      h: 6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 2.7,
        w: 1.15,
        h: 0.5,
        sillAt: 0.3,
        lights: [2,3],
        surround: 'flat',
        trim: '2f5848',
        frame: '2f5848',
        glass: '33413f'
      },
      base: { h: 0.5, out: 0.05, color: '9a9284' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 33, over: 0.6, color: '686a6e', cap: '54565a' },
      y: 0.02
    },
    {
      of: { rect: [-6.5,0.6,9,6.8,0] },
      h: 4.2,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.7,
        w: 1.15,
        h: 0.5,
        sillAt: 0.3,
        lights: [2,3],
        surround: 'flat',
        trim: '2f5848',
        frame: '2f5848',
        glass: '33413f'
      },
      base: { h: 0.5, out: 0.05, color: '9a9284' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, over: 0.6, color: '686a6e', cap: '54565a', dir: 0, gableColor: 'e9e3d0' },
      y: 0.02
    },
    {
      of: { rect: [-8.25,-7.9,8.5,4.55,0] },
      h: 3.2,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.7,
        w: 1.15,
        h: 0.5,
        sillAt: 0.3,
        lights: [2,3],
        surround: 'flat',
        trim: '2f5848',
        frame: '2f5848',
        glass: '33413f'
      },
      base: { h: 0.5, out: 0.05, color: '9a9284' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, over: 0.6, color: '686a6e', cap: '54565a', dir: 0, gableColor: 'e9e3d0' },
      y: 0.02
    },
    {
      of: { rect: [-8.1,-14,5.4,9,0] },
      h: 3.2,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.7,
        w: 1.15,
        h: 0.5,
        sillAt: 0.3,
        lights: [2,3],
        surround: 'flat',
        trim: '2f5848',
        frame: '2f5848',
        glass: '33413f'
      },
      base: { h: 0.5, out: 0.05, color: '9a9284' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, over: 0.6, color: '686a6e', cap: '54565a', dir: 90, gableColor: 'e9e3d0' },
      y: 0.02
    },
    {
      of: { rect: [2.1,-13.4,9,6.8,0] },
      h: 3.4,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.7,
        w: 1.15,
        h: 0.5,
        sillAt: 0.3,
        lights: [2,3],
        surround: 'flat',
        trim: '2f5848',
        frame: '2f5848',
        glass: '33413f'
      },
      base: { h: 0.5, out: 0.05, color: '9a9284' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.6, color: '686a6e', cap: '54565a', dir: 90, gableColor: 'e9e3d0' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'gable', mass: 2, edge: 0, x: 6, w: 5.2, rise: 2.3, out: 0.3, window: true },
    { t: 'dormers', mass: 1, edges: [0], n: 2, w: 1.6, h: 1.2, roof: 'hip' },
    { t: 'dormers', mass: 0, edges: [0], n: 1, w: 2.6, h: 1.2, roof: 'hip' },
    { t: 'chimneys', slot: 'trim', color: '9a4a38', at: [[2.5,3.2,11.6,1.2,0.9],[-7.5,0.6,8.2,1,0.8]], pots: 0 },
    { t: 'door', mass: 1, edge: 0, x: 8, w: 1.3, h: 2.4, color: '8c2f2a' },
    { t: 'door', mass: 1, edge: 0, x: 2.6, w: 1.1, h: 2.3, color: '8c2f2a' },
    { t: 'canopy', mass: 1, edge: 0, x: 8, y: 2.7, w: 3.2, depth: 1.4, color: '686a6e' },
    { t: 'sign', at: [-7.7,14.86], deg: 0, y: 2.35, h: 0.26, text: 'CRAFT SHOP', color: '2b2a26', board: 'e9e3d0' },
    { t: 'rods', color: '4a4440', lines: [[[3.6,0,17.6],[3.6,2.4,17.6],0.05]] },
    { t: 'turned', at: [3.6,17.6], n: 8, slot: 'paint', color: 'b42a2c', layers: [[2.05,1.35],[2.2,1.3],[2.65,0.12]] },
    { t: 'box', at: [3.6,0.6,17.6], size: [1.1,0.08,1.1], color: '6a5138', slot: 'paint' },
    { t: 'rods', color: '4a4440', lines: [[[8.8,0,17.4],[8.8,2.4,17.4],0.05]] },
    { t: 'turned', at: [8.8,17.4], n: 8, slot: 'paint', color: 'b42a2c', layers: [[2.05,1.35],[2.2,1.3],[2.65,0.12]] },
    { t: 'box', at: [8.8,0.6,17.4], size: [1.1,0.08,1.1], color: '6a5138', slot: 'paint' }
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
