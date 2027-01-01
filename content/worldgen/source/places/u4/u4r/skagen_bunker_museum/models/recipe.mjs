// Skagen Bunker Museum: A concrete wartime bunker buried in dunes, with a stone gabion beside its entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'skagen_bunker_museum',
  title: 'Skagen Bunker Museum',
  anchor: [10.63182524,57.73891449],
  heading: 29.055,
  description: 'A concrete wartime bunker buried in dunes, with a stone gabion beside its entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a9a398', wall2: '77796a', base: 'cdbd97', trim: '8d8a80', roof2: '8d9066' },
  mat: { wall: 'concrete_plain', wall2: 'stone_drywall', base: 'gravel', roof2: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'prism',
      of: { ring: [[3.4,-4.6],[-9.6,-4.6],[-9.6,3.4],[3.4,3.4]] },
      h: 3.3,
      inset: 0.9,
      color: 'a9a398',
      top: '9d978b'
    },
    {
      t: 'prism',
      of: { ring: [[-1,-3],[-6.5,-3],[-6.5,1.5],[-1,1.5]] },
      y: 3.3,
      h: 0.55,
      inset: 0.3,
      color: '9a9488',
      top: '8f8a7e'
    },
    { t: 'boxes', slot: 'trim', color: '2a2926', at: [[-4.9,0,3.2,2.4,2.3,0.3]] },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'a9a398',
      at: [[-4.9,2.3,3.3,3.2,0.45,0.7],[-6.3,0,3.3,0.5,2.3,0.7],[-3.5,0,3.3,0.5,2.3,0.7]]
    },
    { t: 'boxes', slot: 'trim', color: '262522', at: [[-7.9,1.5,3.05,1.3,0.45,0.35]] },
    {
      t: 'prism',
      of: { ring: [[3.6,3.3],[-2.6,3.3],[-2.6,5.2],[3.6,5.2]] },
      h: 3.4,
      inset: 0.35,
      slot: 'wall2',
      color: '77796a',
      top: '8a8b7c'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5c5e58',
      at: [[-1.9,0.15,5.13,0.05,2.9,0.06],[-1.2,0.15,5.13,0.05,2.9,0.06],[-0.5,0.15,5.13,0.05,2.9,0.06],[0.2,0.15,5.13,0.05,2.9,0.06],[0.9,0.15,5.13,0.05,2.9,0.06],[1.6,0.15,5.13,0.05,2.9,0.06],[2.3,0.15,5.13,0.05,2.9,0.06],[3,0.15,5.13,0.05,2.9,0.06],[0.5,0.5,5.05,5.4,0.05,0.06],[0.5,1.1,5.05,5.4,0.05,0.06],[0.5,1.7,5.05,5.4,0.05,0.06],[0.5,2.3,5.05,5.4,0.05,0.06],[0.5,2.9,5.05,5.4,0.05,0.06]],
      near: 2
    },
    {
      t: 'rock',
      at: [6.4,-0.6],
      w: 7.5,
      d: 9,
      h: 3.4,
      seed: 1,
      rough: 0.1,
      color: 'c2b08a',
      top: '7f8456',
      slot: 'base',
      shape: [[0,1.1],[0.3,0.92],[0.6,0.72],[0.85,0.5],[1,0.22]]
    },
    {
      t: 'rock',
      at: [4.2,-4.4],
      w: 8,
      d: 5,
      h: 3.1,
      seed: 2,
      rough: 0.1,
      color: 'c2b08a',
      top: 'a39a68',
      slot: 'base',
      shape: [[0,1.1],[0.3,0.92],[0.6,0.72],[0.85,0.5],[1,0.22]]
    },
    {
      t: 'rock',
      at: [-3,-5.6],
      w: 9,
      d: 4.4,
      h: 2.7,
      seed: 3,
      rough: 0.1,
      color: 'c2b08a',
      top: '7f8456',
      slot: 'base',
      shape: [[0,1.1],[0.3,0.92],[0.6,0.72],[0.85,0.5],[1,0.22]]
    },
    {
      t: 'rock',
      at: [-10.4,-1.6],
      w: 5,
      d: 8,
      h: 2.6,
      seed: 4,
      rough: 0.1,
      color: 'c2b08a',
      top: 'a39a68',
      slot: 'base',
      shape: [[0,1.1],[0.3,0.92],[0.6,0.72],[0.85,0.5],[1,0.22]]
    },
    {
      t: 'rock',
      at: [8.8,3],
      w: 5,
      d: 5,
      h: 1.9,
      seed: 5,
      rough: 0.1,
      color: 'c2b08a',
      top: '7f8456',
      slot: 'base',
      shape: [[0,1.1],[0.3,0.92],[0.6,0.72],[0.85,0.5],[1,0.22]]
    },
    {
      t: 'rock',
      at: [-10,3.2],
      w: 3.4,
      d: 3.4,
      h: 1.4,
      seed: 6,
      rough: 0.1,
      color: 'c2b08a',
      top: 'a39a68',
      slot: 'base',
      shape: [[0,1.1],[0.3,0.92],[0.6,0.72],[0.85,0.5],[1,0.22]]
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
