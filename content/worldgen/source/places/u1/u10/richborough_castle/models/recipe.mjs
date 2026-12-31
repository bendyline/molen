// Richborough Castle: Richborough Roman fort: very thick, tall walls of rough pale flint rubble with thin brick courses, broken into lumpy tops, surviving on the north, west and south around a grass interior with the low cross-shaped base of a monumental arch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'richborough_castle',
  title: 'Richborough Castle',
  anchor: [1.33184198,51.29290406],
  heading: -6,
  description: 'Richborough Roman fort: very thick, tall walls of rough pale flint rubble with thin brick courses, broken into lumpy tops, surviving on the north, west and south around a grass interior with the low cross-shaped base of a monumental arch.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -85.1,
    z: -70.1,
    step: 7,
    nx: 25,
    h: [0,-0.2,-0.3,-0.4,-0.5,-0.6,-0.6,-0.6,-0.6,-0.7,-0.7,-0.7,-0.8,-1,-1.1,-1.2,-1.3,-1.4,-1.4,-1.5,-1.6,-1.7,-1.8,-1.9,-2,0,-0.2,-0.3,-0.4,-0.5,-0.5,-0.5,-0.6,-0.5,-0.5,-0.6,-0.6,-0.7,-0.9,-1.1,-1.2,-1.3,-1.4,-1.4,-1.4,-1.5,-1.6,-1.7,-1.8,-2,-0.1,-0.2,-0.3,-0.4,-0.5,-0.5,-0.5,-0.5,-0.4,-0.4,-0.5,-0.6,-0.7,-0.8,-1,-1.1,-1.2,-1.3,-1.4,-1.4,-1.5,-1.6,-1.7,-1.8,-2,-0.2,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.3,-0.3,-0.3,-0.5,-0.6,-0.8,-0.9,-1,-1.1,-1.2,-1.3,-1.4,-1.4,-1.5,-1.7,-1.8,-2,-0.1,-0.2,-0.3,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,-0.1,-0.2,-0.3,-0.5,-0.7,-0.9,-1,-1.1,-1.2,-1.3,-1.4,-1.4,-1.6,-1.7,-1.9,-2.1,0,-0.2,-0.3,-0.3,-0.3,-0.2,-0.1,0,0,0,-0.1,-0.2,-0.4,-0.6,-0.8,-0.9,-1.1,-1.2,-1.3,-1.4,-1.5,-1.7,-1.8,-2.1,-2.5,0,-0.1,-0.2,-0.1,-0.1,0,0.1,0.1,0.2,0.1,0,-0.1,-0.3,-0.5,-0.7,-0.9,-1,-1.1,-1.2,-1.4,-1.6,-1.8,-2,-2.5,-2.9,0.1,0,0,0,0.1,0.2,0.2,0.3,0.3,0.2,0.1,0,-0.2,-0.4,-0.6,-0.8,-0.9,-1.1,-1.2,-1.4,-1.7,-2,-2.3,-2.9,-3.5,0.2,0.1,0.1,0.1,0.2,0.2,0.3,0.3,0.3,0.2,0.2,0.1,-0.1,-0.3,-0.5,-0.6,-0.8,-1,-1.2,-1.5,-1.9,-2.4,-2.8,-3.4,-4.2,0.4,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.1,0,-0.2,-0.4,-0.6,-0.8,-1,-1.3,-1.7,-2.2,-2.8,-3.4,-4.1,-4.9,0.6,0.5,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.3,0.2,0.2,0,-0.1,-0.3,-0.5,-0.7,-1,-1.4,-2,-2.6,-3.3,-4.1,-4.8,-5.7,0.8,0.6,0.6,0.5,0.5,0.5,0.4,0.4,0.4,0.3,0.2,0.2,0.1,0,-0.2,-0.3,-0.6,-1,-1.5,-2.3,-3,-3.9,-4.8,-5.7,-6.5,1,0.8,0.7,0.6,0.6,0.5,0.4,0.4,0.4,0.4,0.3,0.2,0.1,0,-0.1,-0.3,-0.6,-1.2,-1.8,-2.6,-3.6,-4.6,-5.6,-6.6,-7.4,1.2,1.1,1,0.8,0.7,0.6,0.5,0.5,0.4,0.4,0.4,0.3,0.2,0.1,-0.1,-0.4,-0.8,-1.4,-2.1,-3.1,-4.2,-5.3,-6.4,-7.4,-8.2,1.4,1.3,1.2,1,0.8,0.7,0.6,0.5,0.4,0.4,0.4,0.4,0.2,0,-0.2,-0.6,-1,-1.8,-2.6,-3.7,-4.8,-6,-7.1,-8.2,-8.9,1.6,1.5,1.3,1.2,1,0.8,0.7,0.6,0.5,0.4,0.4,0.3,0.1,-0.1,-0.4,-0.9,-1.4,-2.2,-3.1,-4.3,-5.5,-6.8,-7.8,-8.8,-9.5,1.7,1.6,1.4,1.2,1.1,0.9,0.7,0.6,0.5,0.4,0.3,0.2,-0.1,-0.4,-0.7,-1.3,-2,-2.8,-3.9,-5,-6.3,-7.5,-8.5,-9.3,-9.9,1.9,1.7,1.5,1.3,1.1,0.9,0.8,0.6,0.4,0.2,0,-0.2,-0.5,-0.9,-1.3,-2,-2.7,-3.6,-4.6,-5.8,-7,-8.1,-9,-9.8,-10.3,1.9,1.8,1.6,1.4,1.2,0.9,0.7,0.5,0.2,-0.1,-0.4,-0.7,-1,-1.5,-2.1,-2.8,-3.6,-4.5,-5.5,-6.6,-7.7,-8.7,-9.6,-10.2,-10.6,2,1.8,1.6,1.4,1.2,0.9,0.6,0.2,-0.1,-0.5,-0.9,-1.4,-1.8,-2.5,-3.1,-3.9,-4.7,-5.6,-6.5,-7.5,-8.4,-9.3,-10,-10.5,-11,1.9,1.8,1.6,1.3,1,0.6,0.2,-0.2,-0.6,-1.1,-1.7,-2.3,-2.8,-3.5,-4.3,-5,-5.9,-6.7,-7.5,-8.4,-9.1,-9.9,-10.5,-10.9,-11.3]
  }
};

const design = {
  tone: { wall: '96907f', base: '7d776a' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-74,-60],[-44,-60.5],[-22,-60.8]],
      h: [5,6.4,7.6],
      thick: 3.3,
      ragged: 0.22,
      color: '96907f',
      step: 2.4
    },
    {
      t: 'wall',
      path: [[-22,-60.8],[-4,-61],[14,-61]],
      h: [7.6,8.6,6],
      thick: 3.3,
      ragged: 0.22,
      color: '96907f',
      step: 2.4
    },
    {
      t: 'wall',
      path: [[14,-61],[40,-61.5],[68,-62]],
      h: [5,4.2,1.8],
      thick: 3.3,
      ragged: 0.35,
      color: '96907f',
      step: 2.4
    },
    {
      t: 'box',
      at: [-48,1.5,-60.4],
      size: [47.006666203768,0.16,3.42],
      color: '8e6f5c',
      deg: -0.9548412538721853,
      near: 1
    },
    {
      t: 'box',
      at: [-48,3.1,-60.4],
      size: [47.006666203768,0.16,3.42],
      color: '8e6f5c',
      deg: -0.9548412538721853,
      near: 1
    },
    {
      t: 'box',
      at: [-4,1.5,-60.9],
      size: [31.0006249938966,0.16,3.42],
      color: '8e6f5c',
      deg: -0.35809395932357624,
      near: 1
    },
    {
      t: 'box',
      at: [-4,3.1,-60.9],
      size: [31.0006249938966,0.16,3.42],
      color: '8e6f5c',
      deg: -0.35809395932357624,
      near: 1
    },
    { t: 'box', at: [-36,3.6,-62.25], size: [3.4,1.3,0.3], color: '57534a', deg: 0, near: 1 },
    { t: 'box', at: [-8,3.9,-62.7], size: [5,1.6,0.3], color: '57534a', deg: 0, near: 1 },
    { t: 'box', at: [3,2.2,-62.7], size: [2.4,1.2,0.3], color: '57534a', deg: 0, near: 1 },
    {
      t: 'rock',
      at: [-33,-61.2],
      y: 3.6,
      w: 9,
      d: 3.9,
      h: 2.4,
      shape: [[0,0.8],[0.45,1],[1,0.7]],
      rough: 0.12,
      seed: 3,
      color: '96907f',
      slot: 'wall',
      near: 1
    },
    {
      t: 'rock',
      at: [-13,-61.4],
      y: 5.4,
      w: 11,
      d: 3.9,
      h: 2.4,
      shape: [[0,0.8],[0.45,1],[1,0.7]],
      rough: 0.12,
      seed: 8,
      color: '96907f',
      slot: 'wall',
      near: 1
    },
    {
      t: 'rock',
      at: [0,-61],
      y: 6.4,
      w: 6,
      d: 3.4,
      h: 2.4,
      shape: [[0,0.8],[0.45,1],[1,0.7]],
      rough: 0.12,
      seed: 5,
      color: '96907f',
      slot: 'wall',
      near: 1
    },
    {
      t: 'rock',
      at: [9,-61.2],
      y: 3.8,
      w: 8,
      d: 3.9,
      h: 2.4,
      shape: [[0,0.8],[0.45,1],[1,0.7]],
      rough: 0.12,
      seed: 12,
      color: '96907f',
      slot: 'wall',
      near: 1
    },
    {
      t: 'rock',
      at: [-48,-60.6],
      y: 3,
      w: 7,
      d: 3.8,
      h: 2.4,
      shape: [[0,0.8],[0.45,1],[1,0.7]],
      rough: 0.12,
      seed: 2,
      color: '96907f',
      slot: 'wall',
      near: 1
    },
    {
      t: 'rock',
      at: [-76,-5],
      y: 6.6,
      w: 3.6,
      d: 8,
      h: 2.4,
      shape: [[0,0.8],[0.45,1],[1,0.7]],
      rough: 0.12,
      seed: 7,
      color: '96907f',
      slot: 'wall',
      near: 1
    },
    {
      t: 'wall',
      path: [[-75.5,-58],[-75.8,-30],[-76,-12]],
      h: [6,5.6,6],
      thick: 3.3,
      ragged: 0.22,
      color: '96907f',
      step: 2.4
    },
    { t: 'wall', path: [[-76,-12],[-76.2,2]], h: [8.4,8], thick: 3.3, ragged: 0.22, color: '96907f', step: 2.4 },
    {
      t: 'wall',
      path: [[-76.4,10],[-76.8,34],[-77,50]],
      h: [5.4,4.8,3],
      thick: 3.3,
      ragged: 0.22,
      color: '96907f',
      step: 2.4
    },
    {
      t: 'box',
      at: [-75.8,1.5,-34.5],
      size: [40.001951173084436,0.16,3.42],
      color: '8e6f5c',
      deg: 90.55896548083217,
      near: 1
    },
    {
      t: 'box',
      at: [-75.8,3.1,-34.5],
      size: [40.001951173084436,0.16,3.42],
      color: '8e6f5c',
      deg: 90.55896548083217,
      near: 1
    },
    {
      t: 'box',
      at: [-76.7,1.5,22.5],
      size: [18.004210059878837,0.16,3.42],
      color: '8e6f5c',
      deg: 91.20604877921997,
      near: 1
    },
    {
      t: 'box',
      at: [-76.7,3.1,22.5],
      size: [18.004210059878837,0.16,3.42],
      color: '8e6f5c',
      deg: 91.20604877921997,
      near: 1
    },
    {
      t: 'wall',
      path: [[-72,57],[-42,57.6],[-10,58]],
      h: [3.6,6.6,6.4],
      thick: 3.3,
      ragged: 0.22,
      color: '96907f',
      step: 2.4
    },
    {
      t: 'wall',
      path: [[-10,58],[12,58.3],[34,58.6]],
      h: [6,5,2.4],
      thick: 3.3,
      ragged: 0.3,
      color: '96907f',
      step: 2.4
    },
    {
      t: 'box',
      at: [-25,1.5,57.8],
      size: [29.00266654815868,0.16,3.42],
      color: '8e6f5c',
      deg: 0.7638984609299924,
      near: 1
    },
    {
      t: 'box',
      at: [-25,3.1,57.8],
      size: [29.00266654815868,0.16,3.42],
      color: '8e6f5c',
      deg: 0.7638984609299924,
      near: 1
    },
    { t: 'box', at: [-30,3.6,59.45], size: [4.5,1.5,0.3], color: '57534a', deg: 0, near: 1 },
    { t: 'box', at: [2,3.5,59.85], size: [3,1.2,0.3], color: '57534a', deg: 0, near: 1 },
    { t: 'wall', path: [[72,-52],[73,-30],[73.5,-14]], h: 1.4, thick: 2.6, ragged: 0.5, color: '96907f', step: 2.4 },
    {
      t: 'wall',
      path: [[-76,-56.8],[-78.97,-58.03],[-80.2,-61],[-78.97,-63.97],[-76,-65.2],[-73.03,-63.97],[-71.8,-61]],
      h: 2.6,
      thick: 1.6,
      ragged: 0.4,
      color: '96907f',
      step: 2.4
    },
    { t: 'box', at: [4,0,-4], size: [30,0.9,9], color: '8a8576', deg: 0 },
    { t: 'box', at: [4,0,-4], size: [9,0.93,24], color: '8a8576', deg: 0 }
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
