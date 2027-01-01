// Narnala Fort: The Mahakali gate and a stretch of the wall of Narnala, a hill fort in the forests of the Satpura range. The gate of pale stone has a tall pointed arch between two wings with balconies, and pointed battlements; round towers strengthen the wall along the edge of the plateau.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'narnala',
  title: 'Narnala Fort',
  anchor: [77.0254605,21.2339678],
  heading: 0,
  description: 'The Mahakali gate and a stretch of the wall of Narnala, a hill fort in the forests of the Satpura range. The gate of pale stone has a tall pointed arch between two wings with balconies, and pointed battlements; round towers strengthen the wall along the edge of the plateau.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -47.6,
    z: -40.8,
    step: 6,
    nx: 20,
    h: [2.4,1.8,1.2,0.7,0.4,0.1,-0.3,-0.5,-0.8,-1.3,-2,-2.7,-3.2,-3.5,-3.9,-4.8,-6.1,-7.4,-9,-10.7,1.6,1.3,1,0.8,0.6,0.4,0.2,0,-0.2,-0.7,-1.3,-2,-2.5,-2.9,-3.2,-4,-5.1,-6.2,-7.7,-9.6,0.7,0.8,0.9,0.9,0.8,0.7,0.6,0.5,0.4,0,-0.7,-1.3,-1.8,-2.2,-2.6,-3.2,-4.1,-4.9,-6.5,-8.4,-0.3,0.1,0.5,0.7,0.8,0.8,0.9,0.9,0.9,0.5,-0.1,-0.8,-1.2,-1.6,-1.9,-2.5,-3.2,-3.8,-5.4,-7.3,-1.8,-1.2,-0.6,-0.2,0.1,0.4,0.6,0.7,0.8,0.6,0.1,-0.5,-0.9,-1.2,-1.6,-2.1,-2.8,-3.5,-4.9,-6.6,-3.4,-2.6,-1.7,-1.1,-0.6,-0.1,0.3,0.5,0.8,0.7,0.2,-0.2,-0.6,-0.9,-1.2,-1.8,-2.4,-3.1,-4.4,-5.9,-5.1,-4,-3,-2.1,-1.4,-0.7,-0.2,0.2,0.6,0.6,0.2,-0.1,-0.4,-0.7,-1,-1.6,-2.2,-2.8,-3.9,-5.3,-7.3,-6.1,-4.8,-3.7,-2.8,-1.8,-1.1,-0.6,-0.1,0,-0.2,-0.4,-0.7,-1.1,-1.4,-1.8,-2.4,-2.9,-3.8,-4.9,-9.6,-8.1,-6.6,-5.3,-4.1,-2.9,-2,-1.4,-0.8,-0.6,-0.7,-0.8,-1,-1.4,-1.7,-2.1,-2.5,-2.9,-3.6,-4.5,-12,-10.3,-8.7,-7.1,-5.7,-4.3,-3.3,-2.6,-1.9,-1.6,-1.5,-1.5,-1.7,-2,-2.4,-2.7,-2.9,-3.2,-3.7,-4.4]
  }
};

const design = {
  tone: { wall: 'b8a585', wall2: '8d7b63', trim: 'cbb996', roof: '9a8a6e', base: '8b7a60', glass: '2e2820', door: '4a3524' },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_basalt',
    trim: 'stone_sandstone',
    roof: 'stone_sandstone',
    base: 'stone_sandstone'
  },
  masses: [
    { of: { rect: [0,-0.04999999999999982,11.2,8.9,0] }, h: 9.6, hidden: true },
    {
      of: { rect: [8.55,1.3,6.1,9.8,0] },
      h: 8.6,
      floors: [4.6,4],
      face: {
        style: 'islamic',
        bay: 9,
        n: 1,
        w: 1.5,
        h: 0.56,
        head: 'pointed',
        surround: 'arch',
        glass: '2e2820',
        lights: [1,1]
      },
      base: { h: 1, out: 0.18 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, color: '9a8a6e', crenel: { w: 0.85, gap: 0.3, h: 1.1, style: 'pointed' } }
    },
    {
      of: { rect: [-8.55,1.3,6.1,9.8,0] },
      h: 8.6,
      floors: [4.6,4],
      face: {
        style: 'islamic',
        bay: 9,
        n: 1,
        w: 1.5,
        h: 0.56,
        head: 'pointed',
        surround: 'arch',
        glass: '2e2820',
        lights: [1,1]
      },
      base: { h: 1, out: 0.18 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, color: '9a8a6e', crenel: { w: 0.85, gap: 0.3, h: 1.1, style: 'pointed' } }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [0,3.1],
      w: 11.1,
      h: 9.9,
      thick: 1.6,
      arches: [{"w":5.6,"h":8,"head":"pointed"}],
      crenel: { w: 0.85, gap: 0.3, h: 1.1, style: 'pointed' },
      cornice: 'corbel'
    },
    { t: 'gate', at: [0,0.9], w: 11, h: 9.7, thick: 3.2, arches: [{"w":3.5,"h":5.6,"head":"pointed"}], cornice: 'none' },
    {
      t: 'gate',
      at: [0,-2.3],
      deg: 180,
      w: 11.1,
      h: 9.75,
      thick: 3.4,
      arches: [{"w":3.9,"h":6,"head":"pointed"}],
      cornice: 'simple'
    },
    {
      t: 'bay',
      mass: 1,
      edge: 0,
      w: 3,
      depth: 1.1,
      y: 4.7,
      h: 2.7,
      shape: 'box',
      floors: 1,
      face: { style: 'islamic', n: 1, bay: 9, w: 1.5, h: 0.66, head: 'pointed', glass: '2e2820', lights: [1,1] },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 28, over: 0.45 }
    },
    {
      t: 'bay',
      mass: 2,
      edge: 0,
      w: 3,
      depth: 1.1,
      y: 4.7,
      h: 2.7,
      shape: 'box',
      floors: 1,
      face: { style: 'islamic', n: 1, bay: 9, w: 1.5, h: 0.66, head: 'pointed', glass: '2e2820', lights: [1,1] },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 28, over: 0.45 }
    },
    { t: 'relief', mass: 1, edge: 0, x: 2.1999999999999997, w: 0.32, y: 3.95, h: 0.75, d: 0.75, color: 'cbb996' },
    { t: 'relief', mass: 1, edge: 0, x: 3.9, w: 0.32, y: 3.95, h: 0.75, d: 0.75, color: 'cbb996' },
    { t: 'relief', mass: 2, edge: 0, x: 2.1999999999999997, w: 0.32, y: 3.95, h: 0.75, d: 0.75, color: 'cbb996' },
    { t: 'relief', mass: 2, edge: 0, x: 3.9, w: 0.32, y: 3.95, h: 0.75, d: 0.75, color: 'cbb996' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd6c6a4',
      at: [[0,8.35,3.93,10,0.62,0.1,0],[-4.2,1.2,3.93,1.3,6.6,0.08,0],[4.2,1.2,3.93,1.3,6.6,0.08,0]]
    },
    { t: 'rose', mass: 1, edge: 0, x: 3.05, y: 3.1, r: 0.42, petals: 8 },
    { t: 'rose', mass: 2, edge: 0, x: 3.05, y: 3.1, r: 0.42, petals: 8 },
    {
      t: 'wall',
      slot: 'wall2',
      color: '8d7b63',
      path: [[-39,-15],[-24,-6],[-11.4,0.5]],
      h: 5.6,
      thick: 2,
      crenel: { w: 1.1, gap: 0.4, h: 1, style: 'pointed' }
    },
    {
      t: 'wall',
      slot: 'wall2',
      color: '8d7b63',
      path: [[11.4,0.5],[25,3.5],[40,3]],
      h: 5.6,
      thick: 2,
      crenel: { w: 1.1, gap: 0.4, h: 1, style: 'pointed' }
    },
    { t: 'wall', slot: 'wall2', color: '8d7b63', path: [[40,3],[52,-10],[57,-32]], h: 5.2, thick: 2 },
    {
      t: 'tower',
      slot: 'wall2',
      color: '8d7b63',
      at: [41,3.4],
      n: 8,
      w: 8.4,
      h: 9.4,
      stages: [1.7,1],
      shrink: 0.96,
      face: 'blank',
      belfry: { n: 1, w: 1.7, h: 0.72, sillAt: 0.12, head: 'pointed', surround: 'arch', lights: [1,1], glass: '2a241d' },
      cornice: 'corbel',
      top: 'crenel'
    },
    {
      t: 'tower',
      slot: 'wall2',
      color: '8d7b63',
      at: [-39.5,-15.4],
      n: 'round',
      w: 7.6,
      h: 7.4,
      stages: 1,
      shrink: 0.95,
      belfry: false,
      slits: false,
      cornice: 'corbel',
      top: 'crenel'
    },
    {
      t: 'tower',
      slot: 'wall2',
      color: '8d7b63',
      at: [57.4,-33],
      n: 'round',
      w: 7,
      h: 6.6,
      stages: 1,
      shrink: 0.95,
      belfry: false,
      slits: false,
      cornice: 'corbel',
      top: 'crenel'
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
