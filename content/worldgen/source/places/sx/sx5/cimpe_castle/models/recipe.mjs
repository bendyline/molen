// Çimpe Castle: The exposed stretch of Cimpe Castle on the Gallipoli shore: low broken courses of rough masonry backed by an earth bank.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cimpe_castle',
  title: 'Çimpe Castle',
  anchor: [26.7342,40.4965],
  heading: 0,
  description: 'The exposed stretch of Cimpe Castle on the Gallipoli shore: low broken courses of rough masonry backed by an earth bank.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '93866f', base: '85795f' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-11,0.2],[-6,-0.1],[-1,0.1],[2.5,0]],
      h: [1.1,2.6,1.8,2.2],
      thick: 1.6,
      ragged: 0.45,
      step: 1.1
    },
    { t: 'wall', path: [[4.2,0],[8,0.3],[11,0.2]], h: [3,1.4,0.8], thick: 1.8, ragged: 0.4, step: 1 },
    {
      t: 'rampart',
      path: [[-10,-0.4],[10,-0.4]],
      h: 1.1,
      batter: 0.3,
      walk: 0.8,
      slope: 2,
      color: '7c7650',
      top: '858058',
      closed: false
    },
    {
      t: 'rock',
      at: [-3,1.8],
      w: 1.4,
      d: 1.1199999999999999,
      h: 0.7,
      shape: 'boulder',
      seed: 2,
      rough: 0.1,
      color: '8b8069'
    },
    {
      t: 'rock',
      at: [3.2,1.3],
      w: 1.1,
      d: 0.8800000000000001,
      h: 0.55,
      shape: 'boulder',
      seed: 3,
      rough: 0.1,
      color: '8b8069'
    },
    { t: 'rock', at: [8.8,1.9], w: 1, d: 0.8, h: 0.5, shape: 'boulder', seed: 4, rough: 0.1, color: '8b8069' }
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
