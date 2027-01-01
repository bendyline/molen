// Memphis Tennessee Garrison House: The home of the teacher and civil rights leader Memphis Tennessee Garrison in Huntington, West Virginia, on a corner of 10th Avenue: a frame house of about 1920 with its gable to the north, a corner stoop under a metal awning, and additions at the back.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'memphis_tennessee_garrison_house',
  title: 'Memphis Tennessee Garrison House',
  anchor: [-82.42564925,38.41544408],
  heading: 77.005,
  description: 'The home of the teacher and civil rights leader Memphis Tennessee Garrison in Huntington, West Virginia, on a corner of 10th Avenue: a frame house of about 1920 with its gable to the north, a corner stoop under a metal awning, and additions at the back.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'dfe0da', roof: '5f6165', trim: 'f0efe9', base: '9b9a94', glass: '3b454b', door: '5b4333', metal: 'c9ccca' },
  mat: {
    wall: 'wood_painted_lap',
    roof: 'shingle_asphalt',
    trim: 'wood_painted_lap',
    base: 'concrete_plain',
    metal: 'metal_painted'
  },
  masses: [
    {
      of: { ring: [[-6.4,4.4],[1.8,4.4],[1.8,-3.4],[-6.4,-3.4]] },
      h: 6.5,
      floors: 2,
      face: 'blank',
      base: { h: 0.75, out: 0.04 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 40, over: 0.4 }
    },
    {
      of: { ring: [[1.8,4.4],[6.8,4.4],[6.8,0.6],[1.8,0.6]] },
      h: 3.5,
      face: 'blank',
      base: { h: 0.75, out: 0.04 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    },
    {
      of: { ring: [[1.8,0.6],[6.8,0.6],[6.8,-4.6],[1.8,-4.6]] },
      h: 5.9,
      face: 'blank',
      base: { h: 0.75, out: 0.04 },
      cornice: 'none',
      roof: { type: 'shed', down: -90, pitch: 9, over: 0.3 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, x: 6.2, y: 0.85, w: 1, h: 2.1, lights: true, surround: 'flat', color: '5b4333' },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,3],
      mass: 0,
      edge: 3,
      x: 5.35,
      y: 0.95,
      w: 0.34,
      h: 1.95,
      near: 1
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,3],
      mass: 0,
      edge: 3,
      x: 7.05,
      y: 0.95,
      w: 0.34,
      h: 1.95,
      near: 1
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [4,2],
      mass: 0,
      edge: 3,
      x: 2.4,
      y: 1.5,
      w: 1.5,
      h: 1.6
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 3,
      x: 2.2,
      y: 4.3,
      w: 0.95,
      h: 1.55
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 3,
      x: 5.7,
      y: 4.3,
      w: 0.95,
      h: 1.55
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [3,2],
      mass: 0,
      edge: 3,
      x: 3.5,
      y: 7.25,
      w: 0.6,
      h: 1.05,
      near: 1
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [3,2],
      mass: 0,
      edge: 3,
      x: 4.3,
      y: 7.25,
      w: 0.6,
      h: 1.05,
      near: 1
    },
    { t: 'boxes', slot: 'base', color: '9b9a94', at: [[-7.15,0,2.8,1.5,0.8,2.2,0]] },
    {
      t: 'boxes',
      slot: 'base',
      color: 'b5b2a9',
      near: 1,
      at: [[-8.05,0,2.8,0.3,0.6,1.4,0],[-8.35,0,2.8,0.3,0.4,1.4,0],[-8.65,0,2.8,0.3,0.2,1.4,0]]
    },
    {
      t: 'sheet',
      slot: 'metal',
      color: 'f0efe9',
      faces: [
        [[-6.42,3.6,1.55],[-6.42,3.6,4.05],[-8,3.15,4.05],[-8,3.15,1.55]],
        [[-8,3.15,1.55],[-8,3.15,4.05],[-8,2.95,4.05],[-8,2.95,1.55]]
      ]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: 'f0efe9',
      near: 1,
      lines: [
        [[-7.82,0.8,1.8],[-7.82,3.18,1.8],0.035],
        [[-7.82,0.8,2.02],[-7.82,3.18,2.02],0.035],
        [[-7.82,0.8,3.8],[-7.82,3.18,3.8],0.035],
        [[-7.82,0.8,4.02],[-7.82,3.18,4.02],0.035]
      ]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: 'f0efe9',
      near: 2,
      lines: [
        [[-7.82,0.85,1.8],[-7.82,1.23,2.02],0.022],
        [[-7.82,1.23,2.02],[-7.82,1.61,1.8],0.022],
        [[-7.82,1.61,1.8],[-7.82,1.99,2.02],0.022],
        [[-7.82,1.99,2.02],[-7.82,2.37,1.8],0.022],
        [[-7.82,2.37,1.8],[-7.82,2.75,2.02],0.022],
        [[-7.82,2.75,2.02],[-7.82,3.13,1.8],0.022],
        [[-7.82,0.85,3.8],[-7.82,1.23,4.02],0.022],
        [[-7.82,1.23,4.02],[-7.82,1.61,3.8],0.022],
        [[-7.82,1.61,3.8],[-7.82,1.99,4.02],0.022],
        [[-7.82,1.99,4.02],[-7.82,2.37,3.8],0.022],
        [[-7.82,2.37,3.8],[-7.82,2.75,4.02],0.022],
        [[-7.82,2.75,4.02],[-7.82,3.13,3.8],0.022]
      ]
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 2,
      x: 1.5,
      y: 1.5,
      w: 0.95,
      h: 1.6
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 2,
      x: 4.1,
      y: 1.5,
      w: 0.95,
      h: 1.6
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 2,
      x: 6.7,
      y: 1.5,
      w: 0.95,
      h: 1.6
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 2,
      x: 2.2,
      y: 4.3,
      w: 0.95,
      h: 1.55
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 2,
      x: 6,
      y: 4.3,
      w: 0.95,
      h: 1.55
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 0,
      x: 2.4,
      y: 1.5,
      w: 0.95,
      h: 1.6
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 0,
      x: 7,
      y: 1.5,
      w: 0.95,
      h: 1.6
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 0,
      x: 4.6,
      y: 2.95,
      w: 0.7,
      h: 1.2
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 0,
      x: 2.4,
      y: 4.3,
      w: 0.95,
      h: 1.55
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 0,
      edge: 0,
      x: 7,
      y: 4.3,
      w: 0.95,
      h: 1.55
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      at: [1.78,-4],
      deg: 90,
      y: 1.8,
      w: 0.6,
      h: 0.95,
      near: 1
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      at: [1.78,-4],
      deg: 90,
      y: 4.3,
      w: 0.6,
      h: 0.95,
      near: 1
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 2,
      edge: 2,
      x: 2.5,
      y: 1.6,
      w: 0.85,
      h: 1.3
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 2,
      edge: 2,
      x: 2.5,
      y: 4,
      w: 0.85,
      h: 1.3
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 1,
      edge: 0,
      x: 2.5,
      y: 1.6,
      w: 0.85,
      h: 1.35
    },
    { t: 'door', mass: 2, edge: 1, x: 1.4, y: 0.85, w: 0.85, h: 2, surround: 'flat' },
    { t: 'door', mass: 2, edge: 1, x: 3.9, y: 3.75, w: 0.85, h: 1.95, surround: 'flat' },
    {
      t: 'window',
      head: 'flat',
      surround: 'flat',
      frame: 'f0efe9',
      trim: 'f0efe9',
      lights: [1,2],
      mass: 1,
      edge: 1,
      x: 1.9,
      y: 1.6,
      w: 0.85,
      h: 1.35
    },
    {
      t: 'boxes',
      slot: 'metal',
      color: '6a6f70',
      near: 1,
      at: [[7.45,3.6,-3.4,1.2,0.08,1.3,0],[7.45,3.36,-2.6,0.9,0.05,0.27,0],[7.45,3.12,-2.33,0.9,0.05,0.27,0],[7.45,2.88,-2.06,0.9,0.05,0.27,0],[7.45,2.64,-1.79,0.9,0.05,0.27,0],[7.45,2.4,-1.52,0.9,0.05,0.27,0],[7.45,2.16,-1.25,0.9,0.05,0.27,0],[7.45,1.92,-0.98,0.9,0.05,0.27,0],[7.45,1.68,-0.71,0.9,0.05,0.27,0],[7.45,1.44,-0.44,0.9,0.05,0.27,0],[7.45,1.2,-0.17,0.9,0.05,0.27,0],[7.45,0.96,0.1,0.9,0.05,0.27,0],[7.45,0.72,0.37,0.9,0.05,0.27,0],[7.45,0.48,0.64,0.9,0.05,0.27,0],[7.45,0.24,0.91,0.9,0.05,0.27,0]]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: '6a6f70',
      near: 2,
      lines: [
        [[7,3.55,-2.75],[7,0.05,1.2],0.05],
        [[7,4.6,-2.75],[7,1.1,1.2],0.03],
        [[7,0,-4],[7,4.65,-4],0.04],
        [[7,0,-2.75],[7,4.65,-2.75],0.04],
        [[7,0,1.2],[7,1.1,1.2],0.03],
        [[7.9,3.55,-2.75],[7.9,0.05,1.2],0.05],
        [[7.9,4.6,-2.75],[7.9,1.1,1.2],0.03],
        [[7.9,0,-4],[7.9,4.65,-4],0.04],
        [[7.9,0,-2.75],[7.9,4.65,-2.75],0.04],
        [[7.9,0,1.2],[7.9,1.1,1.2],0.03]
      ]
    },
    { t: 'chimneys', at: [[-1.2,-1.5,10.6,0.62,0.62,0]], pots: 0, color: '8d5240' },
    { t: 'bands', mass: 0, ys: [3.55], h: 0.14, d: 0.03, slot: 'trim', near: 2, edges: [3] }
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
