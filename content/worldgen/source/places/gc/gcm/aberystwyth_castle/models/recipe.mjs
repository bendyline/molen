// Aberystwyth Castle: Ruined coastal castle: the tall broken gate tower with its pointed arch and stair turret, a round tower with a cross slit, and low broken curtain walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aberystwyth_castle',
  title: 'Aberystwyth Castle',
  anchor: [-4.0895186,52.4133227],
  heading: 18,
  description: 'Ruined coastal castle: the tall broken gate tower with its pointed arch and stair turret, a round tower with a cross slit, and low broken curtain walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -56.5,
    z: -46.6,
    step: 6,
    nx: 19,
    h: [4.5,4.6,4.7,4.8,1.6,-2.1,-2.3,-1.7,-1,-0.4,0.3,0.8,0.7,0.6,0.5,0.5,0.7,0.9,1.4,4.4,4.6,4.7,4.8,2.9,-0.9,-2.5,-1.5,-0.7,-0.1,0.4,0.6,0.7,0.6,0.6,0.6,0.7,0.9,1.3,4.4,4.5,4.7,4.5,2.8,-0.4,-1.8,-0.9,-0.2,0.3,0.5,0.6,0.7,0.7,0.7,0.7,0.7,0.9,1.2,3.9,2.4,1.1,0.1,-0.5,-1.5,-1.2,-0.6,0,0.2,0.5,0.6,0.7,0.7,0.7,0.7,0.8,0.9,1.2,-1.7,-3,-4,-4.5,-3.3,-2.3,-1.4,-0.7,-0.2,0.2,0.4,0.6,0.7,0.7,0.7,0.7,0.8,0.9,1.1,-7.2,-6.7,-5.8,-4.8,-3.7,-2.6,-1.7,-0.9,-0.4,0.1,0.4,0.7,0.7,0.7,0.7,0.7,0.8,0.9,1.1,-7.3,-7,-6.1,-5.2,-4.1,-2.9,-2,-1.1,-0.5,0,0.3,0.6,0.7,0.8,0.8,0.8,0.9,1,1.1,-7.4,-7.1,-6.4,-5.5,-4.4,-3.3,-2.3,-1.4,-0.7,-0.1,0.3,0.5,0.7,0.8,0.8,0.8,0.9,1,1.2,-7.6,-7.2,-6.6,-5.8,-4.8,-3.7,-2.7,-1.7,-0.9,-0.3,0.3,0.5,0.7,0.8,0.8,0.8,0.8,1,1.1,-7.7,-7.3,-6.9,-6,-5.1,-4.1,-3.1,-2.1,-1.2,-0.5,0.1,0.4,0.6,0.7,0.8,0.9,0.9,1,1.1,-7.7,-7.4,-7.1,-6.3,-5.5,-4.5,-3.5,-2.5,-1.5,-0.8,-0.1,0.3,0.5,0.7,0.8,0.9,0.9,1,1.1,-7.8,-7.6,-7.2,-6.6,-5.8,-4.9,-3.9,-2.9,-1.9,-1,-0.4,0.2,0.4,0.7,0.8,0.8,0.9,1,1.1,-7.8,-7.7,-7.3,-6.9,-6.1,-5.3,-4.2,-3.2,-2.2,-1.2,-0.6,0,0.3,0.6,0.7,0.8,0.9,1,1.1,-7.8,-7.7,-7.4,-7.1,-6.4,-5.5,-4.6,-3.5,-2.6,-1.7,-0.9,-0.3,0.1,0.5,0.7,0.8,0.9,1,1.2,-7.8,-7.8,-7.6,-7.2,-6.6,-5.8,-4.9,-3.9,-3,-2.1,-1.3,-0.6,-0.1,0.3,0.6,0.7,0.9,1,1.2,-7.9,-7.8,-7.7,-7.3,-6.9,-6.1,-5.3,-4.3,-3.3,-2.5,-1.6,-0.9,-0.3,0.1,0.5,0.6,0.8,1,1.2,-6.8,-7.8,-7.7,-7.4,-7,-6.3,-5.5,-4.6,-3.7,-2.8,-2,-1.2,-0.6,-0.1,0.3,0.5,0.7,0.9,1.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '8d8275', base: '7d7266', roof: '7d7266' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[-47,1,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'gate', at: [-47,1], deg: -55, w: 8.4, h: 7.6, thick: 6, arches: [{"w":2.4,"h":4,"head":"pointed"}] },
    { t: 'prism', of: { rect: [-49.8,-2.5,3,4,-55] }, h: 7, inset: 1, slot: 'base', top: '8d897c' },
    {
      t: 'wall',
      path: [[-49.6,0.6],[-46.6,-3.8],[-43.6,-1.6],[-46.4,2.6]],
      h: [8,9.5,9,7],
      thick: 0.9,
      ragged: 0.12,
      step: 1.4,
      y: 7.6,
      closed: true
    },
    { t: 'turned', at: [-44,-3], color: '877c70', n: 12, layers: [[0,2.5],[17.6,2.1],[17.7,2.3],[18.2,2.3]] },
    {
      t: 'boxes',
      color: '877c70',
      at: [[-45.6,18.2,-3,0.8,0.9,0.8,0],[-42.4,18.2,-3,0.8,0.9,0.8,0],[-44,18.2,-4.6,0.8,0.9,0.8,0],[-44,18.2,-1.4,0.8,0.9,0.8,0]]
    },
    { t: 'turned', at: [20,34], color: '857a6e', n: 16, layers: [[0,5],[1.4,4.4],[13,4.1],[13.1,4.4],[13.8,4.4]] },
    { t: 'boxes', color: '2b2724', at: [[20,8.4,38.2,0.35,2.4,0.4,0],[20,9.6,38.2,1.5,0.35,0.45,0]] },
    { t: 'wall', path: [[16,36],[-6,44],[-24,30],[-40,9]], h: [6,4,3,5], thick: 1.4, ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[24,31],[34,14],[42,-6]], h: [6,3.5,4], thick: 1.4, ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[42,-6],[24,-34],[8,-42]], h: [4,2.2,3], thick: 1.4, ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-44,-9],[-30,-26],[-10,-38]], h: [4,2,2.4], thick: 1.4, ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-6,2],[4,0],[5,9],[-5,10]], h: [5,3,7,2], thick: 1.1, ragged: 0.5, step: 1.4, closed: true }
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
