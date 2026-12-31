// Villa of Herodes Atticus: The excavated villa at Loukou: low walls of reddish stone and brick around a long rectangular court with a water channel, ranges of rooms along the sides and column stumps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'villa_of_herodes_atticus',
  title: 'Villa of Herodes Atticus',
  anchor: [22.6854,37.415926],
  heading: -8,
  description: 'The excavated villa at Loukou: low walls of reddish stone and brick around a long rectangular court with a water channel, ranges of rooms along the sides and column stumps.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -34.4,
    z: -22.4,
    step: 6,
    nx: 13,
    h: [1.1,0.6,0.1,-0.3,-0.8,-1.1,-1.4,-1.9,-2.3,-2.8,-3.2,-3.5,-3.9,1.3,0.9,0.5,0,-0.4,-0.8,-1.1,-1.6,-2,-2.5,-2.9,-3.3,-3.7,1.6,1.2,0.8,0.4,0,-0.4,-0.8,-1.3,-1.7,-2.1,-2.5,-3,-3.4,2,1.6,1.2,0.8,0.4,0,-0.5,-0.9,-1.3,-1.8,-2.2,-2.6,-3,2.3,2,1.6,1.2,0.8,0.4,0,-0.4,-0.9,-1.3,-1.7,-2.1,-2.6,2.7,2.3,2,1.6,1.3,0.9,0.5,0.1,-0.4,-0.8,-1.2,-1.6,-2,3,2.7,2.3,2,1.7,1.3,1,0.5,0.1,-0.2,-0.6,-1,-1.5,3.3,3,2.7,2.4,2.1,1.8,1.4,1,0.6,0.2,-0.1,-0.5,-1,3.6,3.4,3.1,2.8,2.5,2.2,1.9,1.5,1.1,0.7,0.4,-0.1,-0.5]
  }
};

const design = {
  tone: { wall: 'b07a55', trim: 'bd9070', base: '96684a' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'wall', path: [[-30,-18],[30,-18],[30,18],[-30,18]], h: 1.8, thick: 0.8, ragged: 0.5, step: 1.3, closed: true },
    { t: 'wall', path: [[-22,-11],[22,-11],[22,11],[-22,11]], h: 1, thick: 0.7, ragged: 0.5, step: 1.3, closed: true },
    { t: 'wall', path: [[-17,-7.4],[17,-7.4]], h: 0.55, thick: 0.5, ragged: 0.2, step: 1.3, color: 'c2b59c' },
    { t: 'wall', path: [[-17,-5],[17,-5]], h: 0.55, thick: 0.5, ragged: 0.2, step: 1.3, color: 'c2b59c' },
    { t: 'wall', path: [[-17,5],[17,5]], h: 0.55, thick: 0.5, ragged: 0.2, step: 1.3, color: 'c2b59c' },
    { t: 'wall', path: [[-17,7.4],[17,7.4]], h: 0.55, thick: 0.5, ragged: 0.2, step: 1.3, color: 'c2b59c' },
    { t: 'wall', path: [[-18,-17.6],[-18,-11.4]], h: 1.5, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[-9,-17.6],[-9,-11.4]], h: 1.5, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[0,-17.6],[0,-11.4]], h: 1.5, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[8,-17.6],[8,-11.4]], h: 1.5, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[17,-17.6],[17,-11.4]], h: 1.5, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[-20,11.4],[-20,17.6]], h: 1.4, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[-12,11.4],[-12,17.6]], h: 1.4, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[-2,11.4],[-2,17.6]], h: 1.4, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[11,11.4],[11,17.6]], h: 1.4, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[21,11.4],[21,17.6]], h: 1.4, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[-29.6,-5],[-22.4,-5]], h: 1.5, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[22.4,-4],[29.6,-4]], h: 1.3, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[-29.6,4],[-22.4,4]], h: 1.5, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'wall', path: [[22.4,5],[29.6,5]], h: 1.3, thick: 0.8, ragged: 0.5, step: 1.3 },
    { t: 'column', at: [-18,-9.2], h: 0.6, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [-18,9.2], h: 1.8000000000000003, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [-14,-9.2], h: 1.4, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [-14,9.2], h: 0.6, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [-10,-9.2], h: 2.2, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [-10,9.2], h: 1.4, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [-6,-9.2], h: 1, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [-6,9.2], h: 2.2, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [-2,-9.2], h: 1.8000000000000003, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [-2,9.2], h: 1, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [2,-9.2], h: 0.6, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [2,9.2], h: 1.8000000000000003, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [6,-9.2], h: 1.4, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [6,9.2], h: 0.6, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [10,-9.2], h: 2.2, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [10,9.2], h: 1.4, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [14,-9.2], h: 1, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [14,9.2], h: 2.2, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [18,-9.2], h: 1.8000000000000003, r: 0.3, color: 'd8d0c0' },
    { t: 'column', at: [18,9.2], h: 1, r: 0.3, color: 'd8d0c0' }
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
