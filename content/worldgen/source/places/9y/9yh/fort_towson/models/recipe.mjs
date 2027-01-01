// Fort Towson: The ruined range at Fort Towson: low broken stone foundations of a long rectangular building with cross walls and a chimney stump.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_towson',
  title: 'Fort Towson',
  anchor: [-95.25659494,34.02953869],
  heading: -19,
  description: 'The ruined range at Fort Towson: low broken stone foundations of a long rectangular building with cross walls and a chimney stump.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a89c87', base: '968a76' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-10.5,-4],[10.5,-4],[10.5,4],[-10.5,4]],
      h: [0.8,0.6,1,0.7],
      thick: 0.7,
      closed: true,
      ragged: 0.35,
      step: 1
    },
    { t: 'wall', path: [[-3.5,-3.6],[-3.5,3.6]], h: 0.55, thick: 0.6, ragged: 0.4, step: 0.9 },
    { t: 'wall', path: [[3.5,-3.6],[3.5,3.6]], h: 0.55, thick: 0.6, ragged: 0.4, step: 0.9 },
    { t: 'box', at: [-9.3,0,0], size: [1.4,2.2,2], color: '9d917d', deg: 0 },
    { t: 'box', at: [-9.3,2.2,-0.35], size: [1.1,0.7,1], color: '9d917d', deg: 0 }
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
