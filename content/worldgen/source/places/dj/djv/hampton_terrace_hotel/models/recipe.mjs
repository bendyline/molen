// Hampton Terrace Hotel: The Hampton Terrace Hotel above North Augusta, a long yellow timber hotel of 1903 with two belvedere towers either side of a pedimented centre; it burned down in 1916 and houses stand on the site today.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hampton_terrace_hotel',
  title: 'Hampton Terrace Hotel',
  anchor: [-81.96888889,33.5025],
  heading: 0,
  description: 'The Hampton Terrace Hotel above North Augusta, a long yellow timber hotel of 1903 with two belvedere towers either side of a pedimented centre; it burned down in 1916 and houses stand on the site today.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -71.4,
    z: -26.4,
    step: 6,
    nx: 25,
    h: [-7.2,-6.9,-6.6,-6.2,-5.8,-5.3,-4.4,-3.4,-2.6,-1.8,-1,-0.4,0.2,0.7,1.3,1.8,2.3,2.8,3.4,3.5,3.6,3.7,3.7,3.7,3.7,-7.3,-7,-6.7,-6.3,-5.8,-5.3,-4.4,-3.4,-2.6,-1.8,-1,-0.3,0.2,0.7,1.3,1.8,2.3,2.7,3.2,3.4,3.5,3.6,3.6,3.7,3.7,-7.3,-7.1,-6.8,-6.3,-5.8,-5.3,-4.4,-3.4,-2.6,-1.8,-1,-0.3,0.2,0.8,1.3,1.7,2.2,2.6,3,3.2,3.4,3.6,3.6,3.7,3.7,-7.4,-7.1,-6.8,-6.4,-5.9,-5.3,-4.4,-3.5,-2.6,-1.8,-1,-0.4,0.2,0.7,1.2,1.6,2,2.4,2.7,2.9,3.1,3.2,3.3,3.4,3.4,-7.5,-7.2,-6.9,-6.4,-5.9,-5.4,-4.5,-3.6,-2.7,-1.9,-1.1,-0.4,0.1,0.6,1,1.4,1.7,2,2.3,2.5,2.6,2.8,2.9,3,3,-7.5,-7.2,-6.9,-6.5,-6,-5.4,-4.6,-3.7,-2.9,-2,-1.1,-0.5,0,0.5,0.8,1.2,1.5,1.7,1.9,2.1,2.2,2.3,2.4,2.5,2.6,-7.6,-7.3,-7,-6.6,-6.1,-5.6,-4.7,-3.9,-3.1,-2.3,-1.5,-0.9,-0.4,0.1,0.4,0.7,1,1.2,1.4,1.5,1.6,1.7,1.8,1.9,1.9,-7.6,-7.4,-7.2,-6.7,-6.2,-5.7,-4.9,-4.1,-3.4,-2.6,-1.9,-1.3,-0.8,-0.3,0,0.3,0.5,0.7,0.8,0.9,1,1,1.1,1.2,1.2]
  }
};

const design = {
  tone: { wall: 'e2bd58', wall2: 'efe6cc', trim: 'f4eedb', roof: '5f5a50', base: '8a6f5c', glass: '3a4247', door: '6d4a33' },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'wood_painted_lap',
    roof: 'shingle_asphalt',
    trim: 'wood_painted_lap',
    base: 'brick'
  },
  masses: [
    {
      of: { rect: [0,-6,46,15,0] },
      h: 14,
      floors: 4,
      face: { style: 'georgian', bay: 3.1, w: 1.15, h: 0.56, lights: [2,2], surround: 'flat', trim: 'f2ead2' },
      base: { h: 1 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 31, over: 1.1 }
    },
    {
      of: { rect: [-15.6,-1.6,6.4,6.4,0] },
      h: 18,
      floors: 5,
      face: { style: 'georgian', bay: 99, w: 1.15, h: 0.56, lights: [2,2], surround: 'flat', trim: 'f2ead2', n: 2 },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [15.6,-1.6,6.4,6.4,0] },
      h: 18,
      floors: 5,
      face: { style: 'georgian', bay: 99, w: 1.15, h: 0.56, lights: [2,2], surround: 'flat', trim: 'f2ead2', n: 2 },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,1.6,17,5,0] },
      h: 15.4,
      floors: 4,
      face: { style: 'georgian', bay: 99, w: 1.15, h: 0.56, lights: [2,2], surround: 'flat', trim: 'f2ead2', n: 5 },
      base: { h: 1 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 33, over: 0.9, gableColor: 'efe6cc' }
    },
    {
      of: { rect: [-37.36,-8.02,33,12.8,8] },
      h: 13,
      floors: 4,
      face: { style: 'georgian', bay: 3.1, w: 1.15, h: 0.56, lights: [2,2], surround: 'flat', trim: 'f2ead2' },
      base: { h: 1 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 1.1 }
    },
    {
      of: { rect: [37.36,-8.02,33,12.8,-8] },
      h: 13,
      floors: 4,
      face: { style: 'georgian', bay: 3.1, w: 1.15, h: 0.56, lights: [2,2], surround: 'flat', trim: 'f2ead2' },
      base: { h: 1 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 1.1 }
    },
    {
      of: { rect: [-58.65,-11.01,12,18,8] },
      h: 13.6,
      floors: 4,
      face: { style: 'georgian', bay: 3.1, w: 1.15, h: 0.56, lights: [2,2], surround: 'flat', trim: 'f2ead2' },
      base: { h: 1 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 1.1 }
    },
    {
      of: { rect: [58.65,-11.01,12,18,-8] },
      h: 13.6,
      floors: 4,
      face: { style: 'georgian', bay: 3.1, w: 1.15, h: 0.56, lights: [2,2], surround: 'flat', trim: 'f2ead2' },
      base: { h: 1 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 1.1 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-15.6,-1.6],
      y: 18,
      w: 6.4,
      d: 6.4,
      h: 4.4,
      stages: [1],
      shrink: 1,
      color: 'e2bd58',
      belfry: { n: 3, w: 1.35, h: 0.72, head: 'flat', surround: 'flat', lights: [1,1], glass: '4a4436' },
      cornice: 'eaves',
      top: 'none'
    },
    {
      t: 'tower',
      at: [15.6,-1.6],
      y: 18,
      w: 6.4,
      d: 6.4,
      h: 4.4,
      stages: [1],
      shrink: 1,
      color: 'e2bd58',
      belfry: { n: 3, w: 1.35, h: 0.72, head: 'flat', surround: 'flat', lights: [1,1], glass: '4a4436' },
      cornice: 'eaves',
      top: 'none'
    },
    {
      t: 'dome',
      at: [-15.6,-1.6],
      y: 22.4,
      r: 4.9,
      n: 4,
      drum: 0.1,
      rise: 4.2,
      shape: 'cone',
      wins: 0,
      dome: '5f5a50',
      lantern: 0,
      finial: 'spire',
      finialH: 2
    },
    {
      t: 'dome',
      at: [15.6,-1.6],
      y: 22.4,
      r: 4.9,
      n: 4,
      drum: 0.1,
      rise: 4.2,
      shape: 'cone',
      wins: 0,
      dome: '5f5a50',
      lantern: 0,
      finial: 'spire',
      finialH: 2
    },
    { t: 'veranda', mass: 3, edges: [0], floors: 1, h: 2.9, depth: 3.4, bay: 2.8, y: 0.9, color: 'f4eedb', roof: 0 },
    { t: 'canopy', mass: 3, edge: 0, w: 17.6, depth: 3.7, y: 4.18, thick: 0.22, color: 'e9e1c8' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4eedb',
      at: [[-8.4,4.4,7.3,0.22,2.75,0.22],[-5.6,4.4,7.3,0.22,2.75,0.22],[-2.8,4.4,7.3,0.22,2.75,0.22],[0,4.4,7.3,0.22,2.75,0.22],[2.8,4.4,7.3,0.22,2.75,0.22],[5.6,4.4,7.3,0.22,2.75,0.22],[8.4,4.4,7.3,0.22,2.75,0.22]]
    },
    { t: 'boxes', near: 1, slot: 'trim', color: 'f4eedb', at: [[0,5.25,7.3,16.8,0.12,0.1],[0,4.5,7.3,16.8,0.08,0.08]] },
    { t: 'canopy', mass: 3, edge: 0, w: 18.4, depth: 4, y: 7.15, thick: 0.4, color: '5f5a50', slot: 'roof' },
    {
      t: 'veranda',
      mass: 0,
      edges: [0],
      floors: 1,
      h: 3.2,
      depth: 3,
      bay: 3,
      y: 0.9,
      color: 'f4eedb',
      roofColor: '5f5a50'
    },
    { t: 'window', mass: 3, edge: 0, y: 14.6, w: 3.4, h: 2.2, head: 'round', d: 0.1 },
    { t: 'steps', mass: 3, edge: 0, n: 5, w: 5, h: 0.84, out: 3.7 },
    { t: 'door', mass: 3, edge: 0, y: 0.95, w: 2.4, h: 2.7, lights: [2,2] },
    { t: 'dormers', mass: 0, edges: [0], n: 4, w: 1.8, h: 1.6, in: 1, roof: 'hip' },
    { t: 'dormers', mass: 4, edges: [0], n: 3, w: 1.8, h: 1.6, in: 1, roof: 'hip' },
    { t: 'dormers', mass: 5, edges: [0], n: 3, w: 1.8, h: 1.6, in: 1, roof: 'hip' },
    {
      t: 'cupola',
      at: [0,-6],
      y: 17.4,
      r: 1.6,
      n: 8,
      drum: 2.2,
      wins: 8,
      rise: 2,
      shape: 'bell',
      dome: '5f5a50',
      color: 'efe6cc',
      finial: 'spire'
    },
    { t: 'flag', near: 1, at: [0,21.4,-6], h: 6, color: 'a8382c' },
    {
      t: 'chimneys',
      at: [[-9,-9,21.5,1.5,1],[9,-9,21.5,1.5,1],[-38.71,-9.22,18.5,1.4,1],[38.71,-9.22,18.5,1.4,1]],
      color: '9a5b44'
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
