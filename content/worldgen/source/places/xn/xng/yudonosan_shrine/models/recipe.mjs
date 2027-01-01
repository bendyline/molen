// Yudonosan Shrine: The great red torii of Yudonosan Shrine: a tall vermilion gate with a black capping beam, four short braced side posts, black foot blocks and a name plaque, with stone lanterns and a stone pillar beside the steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yudonosan_shrine',
  title: 'Yudonosan Shrine',
  anchor: [139.9758246,38.5402718],
  heading: -0.7330382858376184,
  description: 'The great red torii of Yudonosan Shrine: a tall vermilion gate with a black capping beam, four short braced side posts, black foot blocks and a name plaque, with stone lanterns and a stone pillar beside the steps.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16.1,
    z: -7.7,
    step: 6,
    nx: 7,
    h: [-1,-0.5,0.2,1.1,2.1,2.9,3.8,-1.2,-1,-0.4,0.5,1.5,2.4,3.4,-1.7,-1.4,-1,-0.3,0.5,1.5,2.6,-2.3,-2,-1.7,-1.4,-0.6,0.4,1.5,-2.9,-3,-2.8,-2.4,-1.8,-0.9,0.2]
  }
};

const design = {
  deg: 0,
  tone: { wall: 'd8281c', trim: 'd8281c', roof: '1c1a18', base: '9a968a' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', base: 'stone_granite', roof: 'metal_painted' },
  masses: [{"of":{"rect":[0,0,14,8,0]},"h":0.2,"hidden":true}],
  parts: [
    { t: 'torii', at: [0,0], w: 11.6, h: 15.6, r: 0.62, color: 'd8281c', top: '1c1a18', style: 'myojin' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8281c',
      at: [[-5.8,0,-3,0.85,7.4,0.85],[-5.8,4,-1.5,0.4,0.55,3],[-5.8,1.8,-1.5,0.4,0.45,3],[-5.8,0,3,0.85,7.4,0.85],[-5.8,4,1.5,0.4,0.55,3],[-5.8,1.8,1.5,0.4,0.45,3]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '1c1a18',
      at: [[-5.8,0,0,2,1.7,2],[-5.8,0,-3,1.5,1.3,1.5],[-5.8,0,3,1.5,1.3,1.5]]
    },
    { t: 'boxes', slot: 'roof', color: '1c1a18', at: [[-5.8,7.4,-3,1.25,0.45,1.25],[-5.8,7.4,3,1.25,0.45,1.25]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8281c',
      at: [[5.8,0,-3,0.85,7.4,0.85],[5.8,4,-1.5,0.4,0.55,3],[5.8,1.8,-1.5,0.4,0.45,3],[5.8,0,3,0.85,7.4,0.85],[5.8,4,1.5,0.4,0.55,3],[5.8,1.8,1.5,0.4,0.45,3]]
    },
    { t: 'boxes', slot: 'base', color: '1c1a18', at: [[5.8,0,0,2,1.7,2],[5.8,0,-3,1.5,1.3,1.5],[5.8,0,3,1.5,1.3,1.5]] },
    { t: 'boxes', slot: 'roof', color: '1c1a18', at: [[5.8,7.4,-3,1.25,0.45,1.25],[5.8,7.4,3,1.25,0.45,1.25]] },
    { t: 'box', at: [0,11.95,0.55], size: [1.5,2.3,0.12], color: 'c8a040', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,12.1,0.66], size: [1.2,2,0.1], color: '1c1a18', slot: 'trim', deg: 0 },
    {
      t: 'turned',
      at: [-9.5,4.5],
      n: 8,
      slot: 'base',
      layers: [[-0.5,1.1],[0.6,1.1],[0.6,0.45],[2.6,0.35],[2.7,0.8],[3,0.8],[3,0.55],[3.9,0.55],[3.95,0.95],[4.8,0.1]]
    },
    {
      t: 'turned',
      at: [9.5,4.5],
      n: 8,
      slot: 'base',
      layers: [[-0.5,1.1],[0.6,1.1],[0.6,0.45],[2.6,0.35],[2.7,0.8],[3,0.8],[3,0.55],[3.9,0.55],[3.95,0.95],[4.8,0.1]]
    },
    { t: 'boxes', slot: 'base', at: [[8,0,7,0.8,4.4,0.6]] },
    { t: 'rods', color: 'd8d8d4', lines: [[[-12,0,5],[-12,19,5],0.09],[[12,0,5],[12,19,5],0.09]] }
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
