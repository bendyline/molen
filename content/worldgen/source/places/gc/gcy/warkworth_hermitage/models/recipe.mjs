// Warkworth Hermitage: A chapel cut into a sandstone cliff by the river: a flight of steps up to an arched doorway, small round-headed windows and a four-lobed opening in the dressed rock face.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'warkworth_hermitage',
  title: 'Warkworth Hermitage',
  anchor: [-1.62090043,55.3470148],
  heading: 50.19442891,
  description: 'A chapel cut into a sandstone cliff by the river: a flight of steps up to an arched doorway, small round-headed windows and a four-lobed opening in the dressed rock face.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a68a68', trim: 'bda47f', base: '8f785c', roof: 'a68a68', glass: '1e1a16', door: '4a3222' },
  mat: { wall: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[6.5,-0.6],[-6.5,-0.6],[-6.5,1.6],[6.5,1.6]] },
      h: 6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'a68a68' }
    },
    {
      of: { ring: [[4.4,1.3],[-4,1.3],[-4,2],[4.4,2]] },
      h: 5,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'b59a76',
      y: 0.02,
      roof: { type: 'flat', color: 'b59a76' }
    }
  ],
  parts: [
    {
      t: 'rock',
      at: [0,-2.6],
      w: 19,
      d: 6.6,
      h: 8.6,
      shape: [[0,1],[0.5,0.93],[0.8,0.8],[1,0.45]],
      rough: 0.11,
      seed: 7,
      color: '9a7f5f'
    },
    { t: 'rock', at: [-8,0.6], w: 5, d: 4, h: 5.4, shape: 'boulder', rough: 0.11, seed: 3, color: '8f775a' },
    { t: 'rock', at: [8.2,0.2], w: 5.4, d: 4, h: 6.4, shape: 'boulder', rough: 0.11, seed: 9, color: '8f775a' },
    { t: 'door', mass: 1, edge: 2, w: 1.2, h: 2.3, y: 1.6, head: 'round', surround: 'arch', steps: 0 },
    { t: 'window', mass: 1, edge: 2, x: 0, u: 0.2, y: 2.4, w: 0.7, h: 1.3, head: 'round', lights: [1,2] },
    { t: 'rose', mass: 1, edge: 2, u: 0.74, y: 3.2, r: 0.45, petals: 4 },
    { t: 'window', mass: 1, edge: 2, u: 0.9, y: 2.2, w: 0.55, h: 1, head: 'round', lights: [1,1] },
    {
      t: 'boxes',
      slot: 'base',
      at: [[-0.2,0,4.4,1.8,0.23,0.34],[-0.2,0,4.0600000000000005,1.8,0.46,0.34],[-0.2,0,3.72,1.8,0.6900000000000001,0.34],[-0.2,0,3.3800000000000003,1.8,0.92,0.34],[-0.2,0,3.04,1.8,1.1500000000000001,0.34],[-0.2,0,2.7,1.8,1.3800000000000001,0.34],[-0.2,0,2.3600000000000003,1.8,1.61,0.34]]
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
