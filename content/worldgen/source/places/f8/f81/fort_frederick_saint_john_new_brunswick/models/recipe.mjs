// Fort Frederick (Saint John, New Brunswick): A memorial for the old forts: a pale granite boulder on a low stone base with a reddish bronze plaque on its face.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_frederick_saint_john_new_brunswick',
  title: 'Fort Frederick (Saint John, New Brunswick)',
  anchor: [-66.073,45.262],
  heading: 0,
  description: 'A memorial for the old forts: a pale granite boulder on a low stone base with a reddish bronze plaque on its face.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a8a59c', base: '8d8a83', trim: '7a3f34' },
  mat: { wall: 'stone_granite', base: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'boxes', color: '8d8a83', at: [[0,0,0,2.3,0.18,1.5,0]] },
    {
      t: 'rock',
      at: [0,-0.15],
      w: 2.1,
      d: 1.1,
      h: 1.55,
      y: 0.15,
      shape: [[0,0.92],[0.35,1],[0.7,0.86],[0.92,0.6],[1,0.25]],
      rough: 0.07,
      seed: 4,
      color: 'b0ada4'
    },
    { t: 'box', at: [-0.05,0.6,0.42], size: [0.85,0.65,0.16], color: '7a3f34' }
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
