// Fire Temple of Isfahan: The ruin of a mud-brick sanctuary and fort on a rocky hill west of Isfahan. Broken walls follow the top of the hill, and at the highest point stands a small eight-sided pavilion with arched openings and no roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fire_temple_of_isfahan',
  title: 'Fire Temple of Isfahan',
  anchor: [51.5703418,32.6480376],
  heading: 0,
  description: 'The ruin of a mud-brick sanctuary and fort on a rocky hill west of Isfahan. Broken walls follow the top of the hill, and at the highest point stands a small eight-sided pavilion with arched openings and no roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -42.9,
    z: -14,
    step: 6,
    nx: 15,
    h: [-12,-9.7,-7.7,-6.2,-4.7,-3.9,-3.5,-3.1,-3.3,-3.6,-4.1,-4.8,-5.5,-6.5,-7.5,-10.5,-8.3,-6.2,-4.7,-3.2,-2.3,-2,-1.6,-1.7,-1.9,-2.2,-2.9,-3.7,-4.6,-5.7,-9,-6.8,-4.7,-3.2,-1.7,-0.8,-0.5,-0.1,-0.1,-0.1,-0.3,-1,-1.8,-2.7,-3.9,-9.7,-7.5,-5.4,-3.9,-2.4,-1.5,-1,-0.5,-0.4,-0.3,-0.3,-0.9,-1.5,-2.5,-3.7,-10.9,-8.6,-6.5,-5,-3.5,-2.5,-1.9,-1.3,-1,-0.7,-0.6,-1.1,-1.6,-2.6,-3.9,-12.2,-9.9,-7.9,-6.4,-4.9,-3.8,-3,-2.3,-1.8,-1.3,-1.1,-1.5,-1.8,-2.8,-4.3]
  }
};

const design = {
  tone: { wall: 'b99f80', trim: 'ad9374', roof: 'a88f70', base: 'a58b6c', glass: '4a3c2e' },
  mat: { wall: 'earth_adobe', trim: 'earth_adobe', roof: 'gravel', base: 'earth_adobe' },
  masses: [
    {
      of: { ring: [[-3.5,5.5],[3,7],[13.5,5.4],[14.2,-6],[4,-9],[-4,-6.5]] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'a88f70' }
    },
    { of: { circle: [5.6,-1.4,4.4,8,22.5] }, y: 4.6, h: 4.4, hidden: true },
    {
      of: { rect: [28.5,3.5,10.5,8.5,8] },
      h: 7.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'a88f70' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edges: [0,1,2,3,4,6,7],
      depth: 0,
      thick: 1,
      h: 4.4,
      bay: 3.3,
      w: 1.35,
      open: 2.9,
      head: 'pointed',
      roof: 0
    },
    { t: 'wall', path: [[-3.7,5.8],[3,7.4],[13.9,5.7]], h: [6.4,5,7], thick: 1.1, ragged: 0.22, step: 1.3 },
    { t: 'wall', path: [[14.5,5.6],[14.6,-6.3]], h: 6.2, thick: 1.1, ragged: 0.3, step: 1.4 },
    { t: 'wall', path: [[14.3,-6.4],[4,-9.4],[-4.3,-6.8]], h: 6.4, thick: 1.1, ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-4.4,-6.6],[-3.9,5.6]], h: 6.6, thick: 1.1, ragged: 0.3, step: 1.3 },
    { t: 'wall', path: [[23.4,7.5],[33.4,8.8]], h: 9.4, thick: 1, ragged: 0.12, step: 1.6 },
    { t: 'wall', path: [[33.8,8.6],[34.4,-0.2]], h: 9.2, thick: 1, ragged: 0.2, step: 1.6 },
    { t: 'wall', path: [[23.2,7.2],[24,-1.4],[34,-0.4]], h: [8.8,7], thick: 1, ragged: 0.25, step: 1.6 },
    {
      t: 'wall',
      path: [[-37,-1],[-30,4.5],[-20,8.4],[-11.5,8.2],[-6,6.6]],
      h: [4.2,6.2,6.6,7,4.4],
      thick: 1.6,
      ragged: 0.32,
      step: 1.5
    },
    { t: 'wall', path: [[-29,4],[-27,-5],[-18,-9],[-6,-7.8]], h: [5,3.4,4.4,3.6], thick: 1.3, ragged: 0.5, step: 1.6 },
    { t: 'wall', path: [[-18,8],[-17,-8.6]], h: 4.4, thick: 1.1, ragged: 0.5, step: 1.6 },
    { t: 'wall', path: [[-10.5,8],[-10.4,-1]], h: 4.8, thick: 1.1, ragged: 0.5, step: 1.4 },
    { t: 'wall', path: [[-38.6,-1.6],[-37.4,-0.6]], h: 7, thick: 1, ragged: 0.05, step: 0.8 },
    { t: 'wall', path: [[-8,8.2],[-5.6,8]], h: 7.4, thick: 1.4, ragged: 0.08, step: 1 },
    { t: 'wall', path: [[15,3.6],[19,5.6],[23.4,6.6]], h: [3.4,2.2,3.6], thick: 1.1, ragged: 0.4, step: 1.4 }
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
