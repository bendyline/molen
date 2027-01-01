// Bilstein Castle (Lennestadt): Bilstein Castle above Lennestadt: white rendered ranges on a U plan with steep brown slate roofs and rows of small dormers, a stout and a second round tower under dark cone roofs at the open end, and the gate between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bilstein_castle_lennestadt',
  title: 'Bilstein Castle (Lennestadt)',
  anchor: [8.018433,51.0958599],
  heading: -0.542972,
  description: 'Bilstein Castle above Lennestadt: white rendered ranges on a U plan with steep brown slate roofs and rows of small dormers, a stout and a second round tower under dark cone roofs at the open end, and the gate between them.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.8,
    z: -28.4,
    step: 6,
    nx: 9,
    h: [10.3,9.9,9.4,8.8,8,7.1,6.1,4.8,3.4,8.6,8.2,7.8,7.1,6.3,5.4,4.4,3.3,1.9,6.7,6.4,5.9,5.4,4.6,3.8,2.8,1.7,0.4,4.8,4.6,4.1,3.6,2.9,2.1,1.1,0.1,-1.1,2.9,2.6,2.3,1.7,1.1,0.3,-0.5,-1.6,-2.7,0.9,0.7,0.4,-0.1,-0.7,-1.5,-2.3,-3.3,-4.3,-1.1,-1.3,-1.5,-1.9,-2.5,-3.2,-4,-4.9,-5.9,-3.1,-3.2,-3.5,-3.8,-4.3,-5,-5.8,-6.6,-7.5,-5.2,-5.3,-5.5,-5.7,-6.1,-6.8,-7.5,-8.2,-9.1,-7.1,-7.2,-7.4,-7.7,-8,-8.5,-9.1,-9.8,-10.7,-9.1,-9.1,-9.3,-9.5,-9.8,-10.2,-10.8,-11.4,-12.1]
  }
};

const design = {
  front: 1,
  tone: { wall: 'e8e4da', trim: '8a7a68', roof: '6b5a52', roof2: '4c525c', base: '8a8276', glass: '343b44', door: '6a3a32' },
  mat: { wall: 'plaster_lime', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-17.1,20.8],[-16.4,8],[13,8.3],[14.3,9.4],[12.5,11.5],[7.3,24.7]] },
      h: 11.2,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 2.9,
        w: 1.05,
        h: 0.52,
        sillAt: 0.3,
        lights: [2,3],
        frame: 'd8d4ca',
        surround: 'flat',
        trim: '8a7a68'
      },
      cornice: 'eaves',
      base: { h: 1.4, out: 0.15, color: '8a8276' },
      roof: { type: 'hip', pitch: 46, over: 0.35, color: '6b5a52' }
    },
    {
      of: { ring: [[-17.4,13.5],[-16.2,3.4],[-14.2,-5.9],[-12.7,-5.7],[-10.8,-15.2],[-10.5,-17],[-1.8,-17.6],[-5.9,13.5]] },
      h: 11.1,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 2.9,
        w: 1.05,
        h: 0.52,
        sillAt: 0.3,
        lights: [2,3],
        frame: 'd8d4ca',
        surround: 'flat',
        trim: '8a7a68'
      },
      cornice: 'eaves',
      base: { h: 1.4, out: 0.15, color: '8a8276' },
      roof: { type: 'hip', pitch: 48, over: 0.35, color: '6b5a52' }
    },
    {
      of: { rect: [9.6,-2.3,7,32.6,0] },
      h: 10.9,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 2.9,
        w: 1.05,
        h: 0.52,
        sillAt: 0.3,
        lights: [2,3],
        frame: 'd8d4ca',
        surround: 'flat',
        trim: '8a7a68'
      },
      cornice: 'eaves',
      base: { h: 1.4, out: 0.15, color: '8a8276' },
      roof: { type: 'hip', pitch: 48, over: 0.35, color: '6b5a52' }
    },
    {
      of: { circle: [12.6,-19.9,4.3,10,0] },
      h: 13,
      floors: 3,
      y: 0.02,
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 0.8,
        h: 0.52,
        sillAt: 0.3,
        lights: [2,3],
        frame: 'd8d4ca',
        surround: 'flat',
        trim: '8a7a68'
      },
      cornice: 'eaves',
      base: { h: 1.4, out: 0.2, color: '8a8276' },
      roof: { type: 'cone', rise: 7.4, over: 0.4, color: '4c525c' }
    },
    {
      of: { circle: [-8.3,-18.9,4.3,10,0] },
      h: 12,
      floors: 3,
      y: 0.02,
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 0.8,
        h: 0.52,
        sillAt: 0.3,
        lights: [2,3],
        frame: 'd8d4ca',
        surround: 'flat',
        trim: '8a7a68'
      },
      cornice: 'eaves',
      base: { h: 1.4, out: 0.2, color: '8a8276' },
      roof: { type: 'cone', rise: 6, over: 0.4, color: '4c525c' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [0], n: 3, w: 1.1, h: 1.2, roof: 'hip' },
    { t: 'dormers', mass: 0, edges: [1,4,5], n: 5, w: 1.1, h: 1.2, roof: 'hip' },
    { t: 'dormers', mass: 1, edges: [1], n: 2, w: 1.1, h: 1.2, roof: 'hip' },
    { t: 'dormers', mass: 1, edges: [6,7], n: 6, w: 1.1, h: 1.2, roof: 'hip' },
    { t: 'dormers', mass: 2, edges: [1,3], n: 7, w: 1.1, h: 1.2, roof: 'hip' },
    { t: 'chimneys', at: [[-12,16,19,1,1],[1,16,19.5,1,1],[9.6,-6,17,1,1],[-9,-4,17.5,1,1]], color: '8a5a48' },
    { t: 'wall', path: [[-2.2,-18.4],[0,-18.4]], h: 6, thick: 1.2, color: 'e8e4da' },
    { t: 'wall', path: [[3.4,-18.4],[6.4,-18.4]], h: 6, thick: 1.2, color: 'e8e4da' },
    { t: 'box', at: [1.7,4.2,-18.4], size: [3.4,1.8,1.1], color: 'e8e4da', deg: 0 },
    { t: 'door', mass: 0, edge: 1, u: 0.55, w: 1.8, h: 2.8, head: 'round', color: '6a3a32' }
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
