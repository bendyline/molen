// Chatillon–DeMenil House: Greek Revival mansion on Demenil Place in St Louis, enlarged from a farmhouse of 1848: a two-storey block with a portico of four tall Ionic columns under a triangular pediment on the side toward the river.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chatillon_demenil_house',
  title: 'Chatillon–DeMenil House',
  anchor: [-90.2160882,38.5923696],
  heading: -0.15077,
  description: 'Greek Revival mansion on Demenil Place in St Louis, enlarged from a farmhouse of 1848: a two-storey block with a portico of four tall Ionic columns under a triangular pediment on the side toward the river.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.6,
    z: -12.6,
    step: 6,
    nx: 8,
    h: [0.2,0.4,0.7,0.5,0.1,-0.3,-0.9,-1.5,0.1,0.3,0.5,0.3,-0.1,-0.5,-1.1,-1.6,-0.2,0,0.2,0.1,-0.3,-0.8,-1.2,-1.7,-0.4,-0.2,-0.1,-0.2,-0.6,-1,-1.5,-1.9,-0.6,-0.6,-0.5,-0.5,-0.9,-1.3,-1.7,-2.1,-0.9,-0.9,-0.9,-0.9,-1.3,-1.7,-2,-2.4]
  }
};

const design = {
  front: 1,
  tone: { wall: 'dcc4b0', roof: '6f6b67', trim: 'f3f0e8', base: 'b3a792', glass: '36424b', door: '4d3a2c', metal: '2f3235' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'plaster_lime', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [3.1,-0.4249999999999998,14.600000000000001,15.15,0] },
      h: 9.2,
      floors: [4.8,4.4],
      face: { style: 'classical', bay: 3.3, w: 1.15, h: 0.6, lights: [2,3], surround: 'lintel', head: 'flat' },
      base: { h: 0.9 },
      cornice: 'classical',
      dentils: true,
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { rect: [-8.35,3.3,8.3,7.6,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'classical', bay: 3, w: 1.05, h: 0.54, lights: [2,3], surround: 'lintel', head: 'flat' },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 1,
      u: 0.5,
      w: 10.9,
      depth: 2.5,
      y: 0.9,
      h: 8.3,
      n: 4,
      r: 0.42,
      order: 'ionic',
      ped: 2.6,
      back: 2.4
    },
    { t: 'steps', mass: 0, edge: 1, u: 0.5, n: 5, w: 4.4, h: 0.9, out: 2.7 },
    { t: 'door', mass: 0, edge: 1, u: 0.5, y: 0.9, w: 1.7, h: 3, surround: 'lintel', lights: [2,2] },
    { t: 'balcony', mass: 0, edge: 1, u: 0.5, w: 6.6, depth: 1.3, y: 4.9, color: 'f3f0e8', rail: '2f3235' },
    { t: 'door', mass: 0, edge: 1, u: 0.5, y: 5, w: 1.4, h: 2.7, surround: 'lintel', lights: [2,2] },
    { t: 'door', mass: 1, edge: 0, u: 0.5, y: 0.7, w: 1.3, h: 2.5, surround: 'flat', steps: 4 },
    { t: 'door', mass: 1, edge: 3, u: 0.5, y: 0.7, w: 1.2, h: 2.4, surround: 'flat', steps: 4 },
    {
      t: 'chimneys',
      at: [[-2.9,-6.9,12.8,1.3,0.7],[8.9,-6.9,12.8,1.3,0.7],[-2.9,6,12.8,1.3,0.7],[8.9,6,12.8,1.3,0.7],[-11.8,3.3,9.6,0.7,1.2]],
      color: 'c9ab95'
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
