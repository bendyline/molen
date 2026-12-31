// Thorsen House: Greene and Greene shingled Craftsman house with low gable roofs on deep eaves, window bands, porches and a brick garden wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'thorsen_house',
  title: 'Thorsen House',
  anchor: [-122.25182788,37.86902211],
  heading: -6.582,
  description: 'Greene and Greene shingled Craftsman house with low gable roofs on deep eaves, window bands, porches and a brick garden wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.2,
    z: -17.3,
    step: 6,
    nx: 8,
    h: [-1.2,-0.8,-0.3,0.2,0.7,1.3,2.1,2.8,-1.3,-0.8,-0.3,0.1,0.6,1.2,2,2.7,-1.3,-0.8,-0.4,0.1,0.5,1.2,1.8,2.6,-1.3,-0.8,-0.4,0.1,0.5,1.1,1.7,2.4,-1.3,-0.8,-0.3,0,0.3,0.9,1.5,2.3,-1.4,-0.7,-0.4,-0.1,0.2,0.8,1.4,2.1,-1.5,-0.9,-0.5,-0.3,0.1,0.6,1.2,1.9,-1.7,-1.1,-0.7,-0.5,-0.1,0.4,0.9,1.6]
  }
};

const design = {
  tone: { wall: '5c4430', trim: '45321f', base: '9c5f45', roof: '55534b', glass: '49565e', door: '7a4626' },
  mat: { wall: 'wood_painted_shingle', base: 'brick', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { ring: [[12.9,-11.9],[-12.7,-11.9],[-12.7,0],[12.9,0]] },
      h: 6.4,
      floors: 2,
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'eaves',
      face: { style: 'ribbon', bay: 4.2, w: 2.6, h: 0.5, frame: '3a2a1e', lights: [3,1] },
      roof: { type: 'gable', pitch: 20, dir: 0, over: 1.4, verge: 'board' }
    },
    {
      of: { ring: [[-1.6,-4],[-11.1,-4],[-11.1,12],[-1.6,12]] },
      h: 6.4,
      floors: 2,
      y: 0.02,
      base: { h: 0.7, out: 0.1 },
      courses: [1],
      cornice: 'eaves',
      face: { style: 'ribbon', bay: 4.4, w: 2.8, h: 0.5, frame: '3a2a1e', lights: [3,1] },
      roof: { type: 'gable', pitch: 20, dir: 90, over: 1.4, verge: 'board' }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 2, u: 0.78, w: 6, h: 1, rise: 1.6, out: 0.5, window: { w: 2.4, h: 0.9, head: 'flat' } },
    { t: 'canopy', mass: 0, edge: 2, u: 0.62, w: 7, depth: 2.4, y: 3.2, color: '4a3626', posts: 3, postColor: '3a2a1e' },
    { t: 'canopy', mass: 1, edge: 2, w: 10.6, depth: 1.5, y: 3, color: '4a3626' },
    { t: 'door', mass: 0, edge: 2, u: 0.62, w: 1.8, h: 2.6, steps: 3 },
    { t: 'bay', mass: 1, edge: 2, w: 5.4, depth: 1.3, y: 0.7, h: 2.4, shape: 'cant' },
    { t: 'balcony', mass: 0, edge: 2, u: 0.3, w: 5, depth: 1, y: 3.3, rail: '3a2a1e' },
    { t: 'chimneys', at: [[-9,-3,10.6,1.5,1.1],[7,-8,10,1.1,0.9]], pots: 2 },
    { t: 'wall', path: [[-12.7,15.5],[0,15.5],[0,3.2],[14.5,3.2]], thick: 0.6, h: 1.6, color: 'a5684a', slot: 'base' },
    { t: 'boxes', slot: 'base', color: 'a5684a', at: [[0,0,15.5,1,2.3,1],[-12.7,0,15.5,1,2.3,1],[14.5,0,3.2,1,2.3,1]] }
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
