// Mezhyhirya Residence: The Honka club house of the Mezhyhirya estate, a very large golden log house on a stone ground floor. It has a long dark gabled roof with cross gables and chimneys, and open verandas on the river side, where the ground falls away.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mezhyhirya_residence',
  title: 'Mezhyhirya Residence',
  anchor: [30.47407251,50.61485815],
  heading: 62.784,
  description: 'The Honka club house of the Mezhyhirya estate, a very large golden log house on a stone ground floor. It has a long dark gabled roof with cross gables and chimneys, and open verandas on the river side, where the ground falls away.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -27.3,
    z: -20.2,
    step: 6,
    nx: 10,
    h: [-0.9,-1.3,-1.8,-2.2,-2.7,-2.9,-2.9,-2.9,-3.1,-3.1,0,-0.5,-0.9,-1.4,-1.8,-2,-2,-2.1,-2.4,-2.4,0.8,0.4,0,-0.5,-0.9,-1.4,-1.5,-1.5,-1.7,-1.7,1.2,1,0.8,0.4,-0.1,-0.5,-0.7,-0.6,-0.7,-0.9,1.7,1.5,1.2,1,0.7,0.4,0.1,0.1,-0.1,-0.3,2.1,1.9,1.7,1.5,1.2,1,0.7,0.5,0.3,0.2,2.5,2.3,2.1,1.9,1.7,1.4,1.2,1,0.7,0.6,3,2.7,2.5,2.3,2,1.8,1.7,1.4,1.2,0.9,3.4,3,2.7,2.5,2,1.7,1.7,1.7,1.7,1.4,3.7,3.2,2.7,2.5,2.1,1.8,1.7,1.7,1.7,1.7]
  }
};

const design = {
  front: 0,
  tone: { wall: 'cf9650', wall2: 'cdb98f', trim: '9a5f30', roof: '565a60', base: 'b9a888', glass: '3a444a', door: '6b4226' },
  mat: { wall: 'wood_log', wall2: 'stone_limestone', trim: 'wood_plain', roof: 'shingle_asphalt', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-0.3,3.6,36.6,21.4,0] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.8, w: 1.5, h: 0.56 },
      base: { h: 0.8 },
      cornice: 'simple',
      corniceColor: 'dccba4',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.3,3.6,35.8,20.6,0] },
      y: 3.6,
      h: 8,
      floors: [4.2,3.8],
      face: { style: 'chalet', bay: 3.5, w: 1.6, h: 0.52, lights: [3,3], surround: 'flat', trim: 'a8672f' },
      courses: true,
      courseColor: 'a8672f',
      cornice: 'eaves',
      roof: { type: 'gable', dir: 0, pitch: 41, over: 1.3, verge: 'board', maxGable: 24, trim: 'a8672f' }
    },
    {
      of: { rect: [-10.6,14,8.6,5.2,0] },
      h: 11.8,
      floors: [3.6,4.3,3.9],
      face: { style: 'chalet', bay: 3.6, w: 2, h: 0.6, lights: [3,3], surround: 'flat', trim: 'a8672f' },
      courses: true,
      courseColor: 'a8672f',
      roof: { type: 'gable', dir: 90, pitch: 46, over: 0.9, verge: 'board', trim: 'a8672f' }
    },
    {
      of: { rect: [6.4,13.6,6.4,4.6,0] },
      h: 11.6,
      floors: [3.6,4.2,3.8],
      face: { style: 'chalet', bay: 3, w: 1.8, h: 0.6, lights: [3,3], surround: 'flat', trim: 'a8672f' },
      courses: true,
      courseColor: 'a8672f',
      roof: { type: 'gable', dir: 90, pitch: 46, over: 0.8, verge: 'board', trim: 'a8672f' }
    },
    {
      of: { rect: [0,18.6,30,6,0] },
      h: 2.1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'dccba4',
      roof: { type: 'flat', slot: 'base' }
    },
    {
      of: { rect: [-0.3,-11.4,30,8.6,0] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.2, w: 2.4, h: 0.7 },
      cornice: 'simple',
      corniceColor: 'dccba4',
      roof: { type: 'flat', slot: 'base' }
    },
    { of: { rect: [-0.3,-11.2,29.4,8,0] }, y: 3.7, h: 3.9, hidden: true },
    { of: { rect: [-0.3,-11.2,29.4,8,0] }, y: 7.8, h: 3.6, hidden: true },
    {
      of: { rect: [-0.3,-11.2,29.8,8.6,0] },
      y: 7.55,
      h: 0.3,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'a8672f',
      roof: { type: 'flat', slot: 'trim', color: 'a8672f' }
    },
    {
      of: { rect: [-0.3,-11,30.4,9.4,0] },
      y: 11.4,
      h: 0.3,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: 'a8672f',
      roof: { type: 'shed', down: 270, rise: 3, over: 0.5 }
    }
  ],
  parts: [
    { t: 'gable', mass: 1, edge: 0, u: 0.5, w: 4.4, rise: 3, h: 0.4, window: { w: 1.8, h: 1.4, y: 0.6 } },
    { t: 'dormers', mass: 1, edge: 0, us: [0.82,0.1], n: 2, w: 2.2, h: 1.3, in: 2.6 },
    { t: 'dormers', mass: 1, edge: 2, n: 4, w: 2.4, h: 1.4, in: 2.6 },
    {
      t: 'chimneys',
      at: [[-9,1,22.4,1.3,1.3],[-6,5.2,21.6,1.1,1.1],[7.4,2.2,22.6,1.4,1.4],[13,5.8,21.2,1.1,1.1]],
      color: '4c4a4a',
      pots: 0
    },
    {
      t: 'colonnade',
      mass: 6,
      edges: [1,2,3],
      depth: 0.5,
      inset: 0.3,
      h: 3.4,
      bay: 4.2,
      r: 0.3,
      color: 'dccba4',
      rail: 'stone',
      roof: 0,
      beam: 0.5
    },
    {
      t: 'colonnade',
      mass: 7,
      edges: [1,2,3],
      depth: 0.5,
      inset: 0.3,
      h: 3.2,
      bay: 4.2,
      r: 0.2,
      color: 'b87f41',
      railColor: 'a8672f',
      rail: 1,
      roof: 0,
      beam: 0.4
    },
    { t: 'balustrade', mass: 4, edges: 'all', kind: 'stone', y: 2.1, color: 'dccba4' },
    {
      t: 'portico',
      mass: 1,
      edge: 0,
      u: 0.5,
      w: 6.4,
      depth: 2.6,
      y: -1.4,
      h: 5.2,
      cols: 4,
      r: 0.24,
      order: 'square',
      color: 'b87f41',
      steps: 0,
      ped: 0,
      rail: 1
    },
    { t: 'door', mass: 1, edge: 0, u: 0.5, w: 2.2, h: 3 },
    { t: 'steps', mass: 4, edge: 0, n: 9, w: 7, h: 2.1, out: 0.3, color: 'dccba4' },
    { t: 'steps', mass: 0, edge: 3, n: 12, w: 4, h: 3.4, out: 0.6, color: 'dccba4' }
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
