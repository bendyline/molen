// Firck Palace: Firck Palace in Talsi: a grey-green stone mansion with a green metal roof, a three-storey middle bay with a balcony on an arched porch, and a polygonal bay at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'firck_palace',
  title: 'Firck Palace',
  anchor: [22.6029834,57.2425825],
  heading: 286,
  description: 'Firck Palace in Talsi: a grey-green stone mansion with a green metal roof, a three-storey middle bay with a balcony on an arched porch, and a polygonal bay at one end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26,
    z: -17.8,
    step: 6,
    nx: 10,
    h: [-0.6,-0.7,-0.8,-0.8,-0.9,-0.9,-1,-1,-1,-1,-0.3,-0.4,-0.5,-0.5,-0.6,-0.7,-0.7,-0.7,-0.7,-0.7,0,-0.1,-0.2,-0.2,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,0.3,0.2,0.1,0.1,0,-0.1,-0.1,-0.1,-0.1,-0.2,0.6,0.5,0.4,0.3,0.3,0.2,0.2,0.1,0.1,0.1,0.9,0.8,0.7,0.6,0.5,0.4,0.4,0.4,0.3,0.3,1.2,1.1,1,0.8,0.8,0.7,0.6,0.5,0.5,0.5,1.4,1.3,1.2,1.1,1,0.9,0.8,0.7,0.7,0.7]
  }
};

const design = {
  front: 0,
  tone: { wall: '9a9e92', wall2: 'c9b9b2', trim: 'e6e3da', roof: '4f8a68', base: '7d7e76', glass: '343d46', door: '4a3424' },
  mat: { wall: 'plaster_lime', wall2: 'stucco', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-21.4,8],[15.8,9.3],[15.8,-3.4],[16.9,-7.2],[-21,-9.3]] },
      h: 10,
      floors: [2.4,3.9,3.7],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.4,
        h: 0.62,
        surround: 'flat',
        lights: [2,3],
        rows: { "0": { h: 0.4, w: 1.2, surround: 'none' } }
      },
      base: { h: 1.4, out: 0.18 },
      courses: [1],
      cornice: 'classical',
      quoins: 'e6e3da',
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { rect: [-1.4,9,8.8,6,0] },
      h: 12.4,
      y: 0.02,
      floors: [2.4,3.9,3.4,2.7],
      slot: 'wall2',
      face: { style: 'classical', bay: 1.75, w: 1.05, h: 0.62, surround: 'flat', edge: 0.6 },
      faces: { "2": 'blank' },
      courses: [1,3],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { ring: [[4.6,-12.6],[4.3,-6],[-6.1,-6],[-6,-13.1]] },
      h: 10.4,
      floors: 3,
      face: { style: 'classical', bay: 3.4, w: 1.3 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28 }
    },
    {
      of: { ring: [[15.6,6.6],[18.6,6.8],[20.6,4.9],[21.2,1.8],[21.4,-1.1],[20.2,-3.4],[15.6,-3.5]] },
      h: 11.4,
      floors: [2.4,4.6,4.4],
      face: { style: 'arched', bay: 2.8, w: 1.3, h: 0.66, edge: 0.3, rows: { "0": { head: 'flat', h: 0.4 } } },
      base: { h: 1.4, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      at: [0,0],
      mass: 1,
      edge: 0,
      depth: 2.2,
      h: 3.8,
      bay: 2.9,
      w: 2.1,
      open: 3,
      thick: 0.4,
      color: 'd8d4ca'
    },
    { t: 'balustrade', mass: 1, edges: [0], y: 3.9, d: 2.1, kind: 'stone', near: 2 },
    { t: 'door', mass: 1, edge: 0, y: 0.4, w: 1.8, h: 2.8, head: 'round' },
    { t: 'window', at: [-15.4,8.32], y: 5.8, w: 1.9, h: 2.9, head: 'round', surround: 'arch' },
    { t: 'window', at: [11.4,9.3], y: 5.8, w: 1.9, h: 2.9, head: 'round', surround: 'arch' },
    { t: 'dormers', mass: 0, edges: [2], n: 4, w: 1.2, h: 1, roof: 'gable', near: 2 },
    { t: 'chimneys', at: [[-12,0,16.5],[-6,2,17],[5,1,17],[11,0,16]] }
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
