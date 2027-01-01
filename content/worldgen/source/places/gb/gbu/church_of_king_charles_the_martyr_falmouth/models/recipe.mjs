// Church of King Charles the Martyr, Falmouth: The Church of King Charles the Martyr in Falmouth: a low, broad church of brown rubble stone with granite dressings and slate roofs, gabled ends and porches, and a square west tower with blue clock faces, battlements and four pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_king_charles_the_martyr_falmouth',
  title: 'Church of King Charles the Martyr, Falmouth',
  anchor: [-5.06769691,50.15306],
  heading: 90,
  description: 'The Church of King Charles the Martyr in Falmouth: a low, broad church of brown rubble stone with granite dressings and slate roofs, gabled ends and porches, and a square west tower with blue clock faces, battlements and four pinnacles.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.5,
    z: -20.5,
    step: 6,
    nx: 8,
    h: [-4.9,-4.3,-3.6,-2.9,-2.2,-1.4,-0.6,0,-4.2,-3.5,-2.8,-2.1,-1.4,-0.6,0.2,0.9,-3.5,-2.8,-2.1,-1.3,-0.6,0.2,1,1.7,-2.8,-2,-1.3,-0.5,0.2,1,1.8,2.6,-2,-1.3,-0.5,0.3,1.1,1.9,2.7,3.5,-1.3,-0.5,0.3,1.1,2,2.8,3.7,4.5,-0.5,0.3,1.2,2.1,3,3.8,4.7,5.7,0.4,1.3,2.2,3.1,4,5,5.9,6.9]
  }
};

const design = {
  front: 0,
  tone: { wall: '8a7c6a', trim: 'b7b0a0', roof: '5c6068', base: '766b5c', glass: '2b3138', door: '33465c', gold: 'c9a640' },
  mat: { wall: 'stone_drywall', trim: 'stone_granite', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.3,-1.2,11.4,30,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 5.2, w: 2.1, h: 0.56, sillAt: 0.24, surround: 'arch', trim: 'b7b0a0', lights: [3,3] },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-9.4,-1.8,6.8,28.8,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 5.2, w: 2.1, h: 0.56, sillAt: 0.24, surround: 'arch', trim: 'b7b0a0', lights: [3,3] },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 36, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [6.9,-1.4,3.2,29.4,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'arched', bay: 5.2, w: 2.1, h: 0.56, sillAt: 0.24, surround: 'arch', trim: 'b7b0a0', lights: [3,3] },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, rise: 2 }
    },
    {
      of: { rect: [10.8,-7.3,5.4,9.4,0] },
      h: 5.8,
      floors: 1,
      face: { style: 'arched', bay: 5.2, w: 2.1, h: 0.56, sillAt: 0.24, surround: 'arch', trim: 'b7b0a0', lights: [3,3] },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, over: 0.3, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-11.6,-10,3,6,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 5.2, w: 2.1, h: 0.56, sillAt: 0.24, surround: 'arch', trim: 'b7b0a0', lights: [3,3] },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, over: 0.3, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-13.6,8.4,3,4.2,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, over: 0.3, dir: 0, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 3, w: 2.2, h: 3.4, head: 'pointed', surround: 'arch' },
    { t: 'window', mass: 0, edge: 2, y: 2.4, w: 4.6, h: 5.6, head: 'round' },
    {
      t: 'tower',
      at: [-0.3,12.8],
      w: 6.2,
      h: 23,
      stages: [9,7,7],
      shrink: 0.97,
      belfry: { n: 1, w: 1, h: 0.45, head: 'round' },
      clock: { r: 1.25, at: 0.72 },
      quoins: 'b7b0a0',
      top: 'crenel',
      crenel: { w: 0.6, gap: 0.5, h: 0.7 },
      parapet: 1,
      pinnacles: 2.6,
      y: 0.02
    },
    { t: 'rods', color: '4a4a4c', lines: [[[-0.3,23,12.8],[-0.3,28,12.8],0.08]] }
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
