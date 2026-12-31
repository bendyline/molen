// Canelobre Cave: The entrance of the Canelobre Cave: a long pale terrace building with a deep open gallery under a flat roof, set on the mountain side, and the arched cave door in a wall of tan rubble stone beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'canelobre_cave',
  title: 'Canelobre Cave',
  anchor: [-0.41184809,38.51034965],
  heading: 81,
  description: 'The entrance of the Canelobre Cave: a long pale terrace building with a deep open gallery under a flat roof, set on the mountain side, and the arched cave door in a wall of tan rubble stone beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -27.2,
    z: -13.9,
    step: 6,
    nx: 9,
    h: [7.6,7.2,7,6.9,6.8,6.7,6.7,6.7,6.8,4.4,4.1,4,3.8,3.8,3.7,3.6,3.7,3.8,1.8,1.5,1.3,1.1,0.9,0.7,0.6,0.7,0.8,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-1.8,-1.8,-1.9,-3.2,-3.4,-3.5,-3.7,-4,-4.2,-4.3,-4.3,-4.4]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ddd5c4', wall2: 'b59a72', trim: 'e6dfd0', roof: 'c2b49a', base: 'a8987c', glass: '2f3a40', door: '3a3430' },
  mat: { wall: 'plaster_lime', wall2: 'stone_drywall', roof: 'membrane' },
  masses: [
    {
      of: { rect: [1,0,30,10,0] },
      h: 3.6,
      face: { style: 'modern', bay: 3.6, w: 1.2, h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [1,-1.8,28,6.4,0] },
      y: 3.6,
      h: 3.4,
      face: { style: 'curtain', bay: 2.4 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [1,0,30.6,10.6,0] },
      y: 7,
      h: 0.55,
      face: 'blank',
      slot: 'trim',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      at: [[-13.4,3.6,4.7,0.35,3.4,0.35],[-9.8,3.6,4.7,0.35,3.4,0.35],[-6.2,3.6,4.7,0.35,3.4,0.35],[-2.5999999999999996,3.6,4.7,0.35,3.4,0.35],[1,3.6,4.7,0.35,3.4,0.35],[4.6,3.6,4.7,0.35,3.4,0.35],[8.200000000000001,3.6,4.7,0.35,3.4,0.35],[11.799999999999999,3.6,4.7,0.35,3.4,0.35],[15.4,3.6,4.7,0.35,3.4,0.35]],
      color: 'e6dfd0'
    },
    { t: 'balustrade', mass: 0, edges: [0,1,3], y: 3.6, h: 1, color: 'e6dfd0' },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[-23,-7.6],[-19.2,-9],[-14.6,-9],[-10.8,-7.6]],
      h: [3.4,6.4,6.4,3.4],
      thick: 1.4,
      color: 'b59a72',
      ragged: 0.03,
      holes: [{"edge":1,"at":2.3,"w":2.4,"h":3.3,"head":"round","sill":0}]
    },
    { t: 'box', at: [-16.9,0,-9.8], size: [2.8,3.5,0.2], color: '1d1a17', slot: 'paint', deg: 0 },
    { t: 'boxes', at: [[-16.9,3.7,-8.28,3.2,1,0.1]], color: '6c6258', slot: 'paint' },
    { t: 'boxes', at: [[-19,3.4,-8.2,0.35,0.6,0.35],[-14.8,3.4,-8.2,0.35,0.6,0.35]], color: '2a2622', slot: 'paint' }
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
