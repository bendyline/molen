// Church of St. Polyeuctus: Excavated brick substructures of the lost church: long banded brick walls, round-arched vault openings, a flight of steps and fallen marble blocks in an overgrown hollow.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_st_polyeuctus',
  title: 'Church of St. Polyeuctus',
  anchor: [28.95296032,41.01422885],
  heading: 59,
  description: 'Excavated brick substructures of the lost church: long banded brick walls, round-arched vault openings, a flight of steps and fallen marble blocks in an overgrown hollow.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.9,
    z: -22.4,
    step: 6,
    nx: 9,
    h: [0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.8,-0.9,-1,0.7,0.4,0.2,-0.1,-0.2,-0.5,-0.7,-0.9,-1.1,0.8,0.6,0.3,0.1,-0.2,-0.4,-0.7,-0.9,-1.1,1,0.7,0.5,0.2,-0.1,-0.3,-0.7,-0.9,-1.1,1.1,0.9,0.6,0.3,0,-0.3,-0.6,-0.9,-1.2,1.3,1,0.7,0.4,0.1,-0.3,-0.6,-0.9,-1.2,1.5,1.1,0.8,0.5,0.1,-0.2,-0.6,-0.9,-1.2,1.6,1.3,0.9,0.5,0.1,-0.2,-0.6,-0.9,-1.2,1.7,1.4,1,0.5,0.1,-0.2,-0.6,-0.9,-1.3]
  }
};

const design = {
  tone: { wall: 'a9735a', base: '9a8a74', trim: 'c9b89c' },
  mat: { wall: 'brick' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'gate',
      at: [0,-17],
      w: 6.4,
      h: 4.6,
      thick: 2.4,
      arches: [{"w":3.6,"h":3.4}],
      crenel: false,
      roof: 0,
      color: 'a9735a',
      deg: 0
    },
    {
      t: 'gate',
      at: [-13,-17],
      w: 6.4,
      h: 4.6,
      thick: 2.4,
      arches: [{"w":3.6,"h":3.4}],
      crenel: false,
      roof: 0,
      color: 'a9735a',
      deg: 0
    },
    {
      t: 'gate',
      at: [13,-17],
      w: 6.4,
      h: 4.6,
      thick: 2.4,
      arches: [{"w":3.6,"h":3.4}],
      crenel: false,
      roof: 0,
      color: 'a9735a',
      deg: 0
    },
    { t: 'wall', path: [[-19,-17],[-16.3,-17]], h: 3.6, thick: 1.8, ragged: 0.3, step: 1.4, color: 'a9735a' },
    { t: 'wall', path: [[-9.7,-17],[-3.3,-17]], h: 3, thick: 1.8, ragged: 0.3, step: 1.4, color: 'a9735a' },
    { t: 'wall', path: [[3.3,-17],[9.7,-17]], h: 3.8, thick: 1.8, ragged: 0.3, step: 1.4, color: 'a9735a' },
    { t: 'wall', path: [[16.3,-17],[19,-17]], h: 2.8, thick: 1.8, ragged: 0.3, step: 1.4, color: 'a9735a' },
    {
      t: 'wall',
      path: [[-19,-17],[-19,2],[-19,19]],
      h: [3.6,2.8,1.4],
      thick: 1.8,
      ragged: 0.3,
      step: 1.4,
      color: 'a9735a'
    },
    { t: 'wall', path: [[19,-17],[19,0],[19,19]], h: [2.8,3.2,1.2], thick: 1.8, ragged: 0.3, step: 1.4, color: 'a9735a' },
    { t: 'wall', path: [[-7,-12],[-7,15]], h: 2.8, thick: 1.8, ragged: 0.3, step: 1.4, color: 'a9735a' },
    { t: 'wall', path: [[7,-12],[7,15]], h: 2.6, thick: 1.8, ragged: 0.3, step: 1.4, color: 'a9735a' },
    { t: 'wall', path: [[-19,19],[-9,19]], h: 1.4, thick: 1.8, ragged: 0.3, step: 1.4, color: 'a9735a' },
    { t: 'wall', path: [[9,19],[19,19]], h: 1.2, thick: 1.8, ragged: 0.3, step: 1.4, color: 'a9735a' },
    { t: 'wall', path: [[-19,-5],[-11,-5]], h: 2, thick: 1.8, ragged: 0.3, step: 1.4, color: 'a9735a' },
    { t: 'wall', path: [[11,4],[19,4]], h: 2.2, thick: 1.8, ragged: 0.3, step: 1.4, color: 'a9735a' },
    { t: 'box', at: [-7,0.55,1.5], size: [1.95,0.16,20], color: 'd0bfa6', deg: 0 },
    { t: 'box', at: [-7,1.4500000000000002,1.5], size: [1.95,0.16,20], color: 'd0bfa6', deg: 0 },
    { t: 'box', at: [7,0.55,1.5], size: [1.95,0.16,20], color: 'd0bfa6', deg: 0 },
    { t: 'box', at: [7,1.4500000000000002,1.5], size: [1.95,0.16,20], color: 'd0bfa6', deg: 0 },
    { t: 'box', at: [0,0,-10], size: [4.4,0.25,0.7], color: 'b4a892', deg: 0 },
    { t: 'box', at: [0,0,-10.7], size: [4.4,0.5,0.7], color: 'b4a892', deg: 0 },
    { t: 'box', at: [0,0,-11.4], size: [4.4,0.75,0.7], color: 'b4a892', deg: 0 },
    { t: 'box', at: [0,0,-12.1], size: [4.4,1,0.7], color: 'b4a892', deg: 0 },
    { t: 'box', at: [0,0,-12.8], size: [4.4,1.25,0.7], color: 'b4a892', deg: 0 },
    { t: 'box', at: [0,0,-13.5], size: [4.4,1.5,0.7], color: 'b4a892', deg: 0 },
    { t: 'box', at: [-3,0,4], size: [1.8,0.8,1.2], color: 'cdc7ba', deg: 25 },
    { t: 'box', at: [2.5,0,9], size: [1.2,0.6,1], color: 'cdc7ba', deg: -30 },
    { t: 'box', at: [-13,0,8], size: [1.6,0.9,1.1], color: 'cdc7ba', deg: 10 },
    { t: 'box', at: [13,0,-9], size: [2,0.7,1.2], color: 'cdc7ba', deg: 55 },
    { t: 'box', at: [1,0,17], size: [1.4,0.5,1.4], color: 'cdc7ba', deg: 5 },
    { t: 'box', at: [-12,0,-11], size: [1,0.8,1], color: 'cdc7ba', deg: 40 }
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
