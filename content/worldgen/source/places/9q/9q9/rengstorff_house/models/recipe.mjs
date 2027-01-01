// Rengstorff House: Italianate farmhouse of 1867 at Shoreline, Mountain View: two storeys of cream clapboard with quoins, two canted bay windows crowned by balustrades beside a columned entrance porch, a bracketed centre gable and a dark hip roof with a white-railed deck between two red brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rengstorff_house',
  title: 'Rengstorff House',
  anchor: [-122.08711552,37.43145426],
  heading: -54.162,
  description: 'Italianate farmhouse of 1867 at Shoreline, Mountain View: two storeys of cream clapboard with quoins, two canted bay windows crowned by balustrades beside a columned entrance porch, a bracketed centre gable and a dark hip roof with a white-railed deck between two red brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'ddd8c8', trim: 'efece2', roof: '4d4944', base: 'a9a294', glass: '2d3335', door: '3f5650' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { ring: [[-11,6.3],[9.6,6.35],[9.6,-6.4],[-10.6,-6.5]] },
      h: 8.2,
      floors: [4.3,3.9],
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.05,
        h: 2.2,
        surround: 'hood',
        trim: 'eeebe0',
        frame: '34372f',
        lights: [2,2],
        sillAt: 0.18
      },
      faces: { "1": 'blank' },
      base: { h: 0.9, out: 0.1 },
      quoins: 'efece2',
      courses: [1],
      cornice: 'classical',
      corniceColor: 'efece2',
      dentils: true,
      roof: { type: 'hip', pitch: 27, over: 0.6, top: 10.1 }
    },
    {
      of: { rect: [-0.7,0,9.5,5,0] },
      y: 10.05,
      h: 0.15,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '6a665e' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 1, edges: 'all', y: 0.15, h: 0.85 },
    { t: 'bay', mass: 0, edge: 1, u: 0.2, w: 3.3, depth: 1.1, y: 0.9, h: 3.4, shape: 'cant', roof: 0 },
    { t: 'bay', mass: 0, edge: 1, u: 0.8, w: 3.3, depth: 1.1, y: 0.9, h: 3.4, shape: 'cant', roof: 0 },
    { t: 'balcony', mass: 0, edge: 1, u: 0.2, y: 4.45, w: 3.3, depth: 1.05, color: 'efece2' },
    { t: 'balcony', mass: 0, edge: 1, u: 0.8, y: 4.45, w: 3.3, depth: 1.05, color: 'efece2' },
    { t: 'window', mass: 0, edge: 1, u: 0.15500000000000003, y: 5.1, w: 0.75, h: 2.4, head: 'round' },
    { t: 'window', mass: 0, edge: 1, u: 0.245, y: 5.1, w: 0.75, h: 2.4, head: 'round' },
    { t: 'window', mass: 0, edge: 1, u: 0.755, y: 5.1, w: 0.75, h: 2.4, head: 'round' },
    { t: 'window', mass: 0, edge: 1, u: 0.8450000000000001, y: 5.1, w: 0.75, h: 2.4, head: 'round' },
    { t: 'window', mass: 0, edge: 1, u: 0.5, y: 5.1, w: 1.1, h: 2.4, head: 'round' },
    {
      t: 'portico',
      mass: 0,
      edge: 1,
      u: 0.5,
      w: 3.9,
      depth: 1.9,
      h: 4.2,
      n: 4,
      r: 0.13,
      order: 'square',
      ped: 0,
      y: 0.9
    },
    { t: 'balcony', mass: 0, edge: 1, u: 0.5, y: 5, w: 3.8, depth: 1.8, color: 'efece2' },
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 1.3, h: 3.1, y: 0.9, head: 'round' },
    { t: 'steps', at: [12.2,0], deg: -90, w: 2, n: 5, h: 0.9, out: 0.4 },
    { t: 'gable', mass: 0, edge: 1, u: 0.5, w: 5.8, rise: 1.6, out: 0.25, window: false },
    { t: 'chimneys', at: [[1,5,12.2,1.3,0.8,0],[1,-5,12.2,1.3,0.8,0]], color: '8a4a3a', pots: false }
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
