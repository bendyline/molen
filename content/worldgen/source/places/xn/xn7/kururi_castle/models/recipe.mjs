// Kururi Castle: Small reconstructed hilltop keep: black boarded ground storey with a white gable, a white upper room with a railed balcony, two grey tile roofs, and a white tiled wall beside the steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kururi_castle',
  title: 'Kururi Castle',
  anchor: [140.0899728,35.2876199],
  heading: 48,
  description: 'Small reconstructed hilltop keep: black boarded ground storey with a white gable, a white upper room with a railed balcony, two grey tile roofs, and a white tiled wall beside the steps.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.2,
    z: -10.9,
    step: 6,
    nx: 7,
    h: [5.3,4.1,2.8,1.8,1.1,0.4,-0.2,4.4,3.3,2.2,1.1,0.3,-0.1,-0.6,3.2,2,1,0.1,-0.7,-1.2,-1.7,1.8,0.6,-0.4,-1.2,-2,-2.7,-3.5,-0.1,-1,-2,-2.8,-3.7,-4.9,-5.8,-2,-2.9,-3.7,-4.6,-6,-7.2,-8.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ecebe4', wall2: '3a3b3e', trim: 'f2f1ec', roof: '50555e', base: '908a7e', glass: '2c3036', door: '33261e' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-0.7,0,13,11.2,0] },
      y: 1.6,
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 4, w: 1, h: 0.34, sillAt: 0.45 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 1.3 }
    },
    {
      of: { rect: [-0.7,5,6,2.6,0] },
      y: 5.8,
      h: 0.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.5, gableColor: 'f2f0ea' }
    },
    {
      of: { rect: [-0.7,0,6.6,5.8,0] },
      y: 7.4,
      h: 2.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-0.7,0,6.4,5.6,0] },
      y: 9.8,
      h: 2.8,
      floors: 1,
      face: { style: 'shoji', bay: 2.4, w: 1.4, h: 0.55 },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3, over: 1.4, lift: 0.6, gablet: 0.6, gableColor: 'eeece6' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-0.7,0,14,12.2,0] }, h: 1.6, inset: 0.5, slot: 'base', top: '8d897c' },
    { t: 'balcony', mass: 2, edge: 0, w: 7.6, depth: 0.9, y: 0 },
    { t: 'balcony', mass: 2, edge: 2, w: 7.6, depth: 0.9, y: 0 },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 2.8, surround: 'flat' },
    { t: 'steps', mass: 0, edge: 0, n: 7, w: 3, h: 1.6, out: 2.4, color: '948c7e' },
    { t: 'boxes', slot: 'trim', color: '50555e', at: [[-3.6,15.3,0,0.4,1,0.6,0],[2.2,15.3,0,0.4,1,0.6,0]] },
    { t: 'wall', path: [[-16,7.6],[-3.6,7.6]], h: 2.2, thick: 0.5, color: 'ecebe4' },
    { t: 'boxes', slot: 'roof', at: [[-9.8,2.2,7.6,12.8,0.3,0.9,0]] }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
