// Chun Castle: Iron Age hillfort on Chun Downs: two rings of tumbled granite walling with a west entrance marked by upright granite posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chun_castle',
  title: 'Chun Castle',
  anchor: [-5.6337,50.14863712],
  heading: -10,
  description: 'Iron Age hillfort on Chun Downs: two rings of tumbled granite walling with a west entrance marked by upright granite posts.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -40.2,
    z: -36.3,
    step: 6,
    nx: 15,
    h: [0.7,0.5,0.3,0,-0.2,-0.5,-0.7,-0.9,-1.2,-1.5,-1.8,-2.2,-2.6,-3,-3.4,0.9,0.7,0.5,0.3,0,-0.3,-0.5,-0.7,-0.9,-1.2,-1.6,-1.9,-2.3,-2.7,-3.2,1,0.8,0.6,0.4,0.2,0,-0.2,-0.4,-0.7,-1,-1.3,-1.7,-2.1,-2.5,-2.9,1.1,0.9,0.7,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.8,-1.1,-1.5,-1.9,-2.3,-2.7,1,0.9,0.7,0.5,0.3,0.2,0,-0.2,-0.4,-0.7,-1,-1.3,-1.6,-2,-2.5,1,0.9,0.7,0.5,0.3,0.2,0.1,-0.1,-0.3,-0.6,-0.8,-1.1,-1.4,-1.8,-2.2,0.8,0.7,0.6,0.4,0.2,0.2,0.1,-0.1,-0.2,-0.5,-0.7,-1,-1.3,-1.6,-2,0.7,0.6,0.5,0.4,0.2,0.2,0.1,-0.1,-0.2,-0.4,-0.6,-0.8,-1.1,-1.4,-1.8,0.6,0.5,0.4,0.3,0.2,0.1,0.1,-0.1,-0.2,-0.3,-0.5,-0.7,-0.9,-1.2,-1.5,0.5,0.4,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-1,-1.3,0.4,0.4,0.3,0.2,0.2,0.1,0,0,-0.1,-0.1,-0.2,-0.4,-0.5,-0.7,-1,0.3,0.3,0.2,0.2,0.1,0.1,0,0,0,0,-0.1,-0.2,-0.3,-0.4,-0.7,0.2,0.2,0.1,0.1,0.1,0.1,0,0,0,0,0.1,0.1,0,-0.1,-0.4,0.1,0.1,0,0,0,0,0,0,0,0.1,0.3,0.4,0.3,0.3,-0.1]
  }
};

const design = {
  tone: { wall: '9a988c', base: '7a786e', trim: 'b4b2a6' },
  mat: { wall: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-33.64,-8.54],[-31.09,-14.23],[-27.33,-19.37],[-22.5,-23.75],[-16.79,-27.2],[-10.43,-29.59],[-3.66,-30.83],[3.25,-30.87],[10.04,-29.7],[16.43,-27.37],[22.18,-23.98],[27.07,-19.65],[30.9,-14.55],[33.53,-8.89],[34.85,-2.88],[34.81,3.24],[33.41,9.24],[30.71,14.87],[26.81,19.93],[21.87,24.2],[16.07,27.54],[9.65,29.8],[2.85,30.9],[-4.06,30.79],[-10.82,29.48],[-17.15,27.03],[-22.81,23.51],[-27.58,19.09],[-31.28,13.91],[-33.75,8.2],[-34.91,2.16]],
      thick: 2.6,
      h: 1.7,
      ragged: 0.5,
      step: 2.6,
      color: '9a988c'
    },
    {
      t: 'wall',
      path: [[-21.87,-6.18],[-19.51,-10.6],[-15.98,-14.39],[-11.5,-17.32],[-6.34,-19.23],[-0.8,-19.99],[4.78,-19.56],[10.08,-17.98],[14.78,-15.32],[18.61,-11.76],[21.33,-7.49],[22.78,-2.78],[22.87,2.09],[21.61,6.84],[19.07,11.18],[15.39,14.86],[10.8,17.66],[5.56,19.41],[0,20],[-5.56,19.41],[-10.8,17.66],[-15.39,14.86],[-19.07,11.18],[-21.61,6.84],[-22.87,2.09]],
      thick: 2.8,
      h: 2.1,
      ragged: 0.45,
      step: 2.4,
      color: '8c8a80'
    },
    { t: 'prism', of: { rect: [-35.3,-4.6,0.75,0.55,0] }, h: 2.6, inset: 0.14, color: 'bab8ac' },
    { t: 'prism', of: { rect: [-34.6,-9.4,0.75,0.55,8] }, h: 2.6, inset: 0.14, color: 'bab8ac' },
    { t: 'prism', of: { rect: [-23.2,-2.8,0.75,0.55,16] }, h: 2.2, inset: 0.14, color: 'bab8ac' },
    { t: 'prism', of: { rect: [-22.6,-6.6,0.75,0.55,24] }, h: 2.2, inset: 0.14, color: 'bab8ac' },
    {
      t: 'rock',
      at: [-20.45,-5.78],
      w: 3,
      d: 1.4,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 1,
      color: 'a8a69a',
      near: 1
    },
    {
      t: 'rock',
      at: [-20.67,-26.15],
      w: 2.3,
      d: 1.5,
      h: 1.2,
      shape: 'boulder',
      rough: 0.1,
      seed: 2,
      color: '8e8c82',
      near: 2
    },
    {
      t: 'rock',
      at: [0.83,-20.65],
      w: 2.3,
      d: 2,
      h: 1.1,
      shape: 'boulder',
      rough: 0.1,
      seed: 3,
      color: 'b4b2a6',
      near: 2
    },
    {
      t: 'rock',
      at: [22.93,-25.08],
      w: 1.7,
      d: 1.5,
      h: 1.2,
      shape: 'boulder',
      rough: 0.1,
      seed: 4,
      color: 'a8a69a',
      near: 1
    },
    { t: 'rock', at: [22.89,-4.96], w: 1.4, d: 2, h: 1, shape: 'boulder', rough: 0.1, seed: 5, color: '8e8c82', near: 2 },
    {
      t: 'rock',
      at: [33.99,12.78],
      w: 2.8,
      d: 1.2,
      h: 1,
      shape: 'boulder',
      rough: 0.1,
      seed: 6,
      color: 'b4b2a6',
      near: 2
    },
    {
      t: 'rock',
      at: [12.13,18.27],
      w: 2.5,
      d: 1.9,
      h: 1.1,
      shape: 'boulder',
      rough: 0.1,
      seed: 7,
      color: 'a8a69a',
      near: 1
    },
    {
      t: 'rock',
      at: [-4.49,32.42],
      w: 2.9,
      d: 1.5,
      h: 0.9,
      shape: 'boulder',
      rough: 0.1,
      seed: 8,
      color: '8e8c82',
      near: 2
    },
    {
      t: 'rock',
      at: [-16.68,15.02],
      w: 1.9,
      d: 1.2,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 9,
      color: 'b4b2a6',
      near: 2
    },
    {
      t: 'rock',
      at: [-34.25,4.8],
      w: 1.8,
      d: 2.3,
      h: 1,
      shape: 'boulder',
      rough: 0.1,
      seed: 10,
      color: 'a8a69a',
      near: 1
    },
    {
      t: 'rock',
      at: [-17.04,-14.31],
      w: 2.9,
      d: 1.1,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 11,
      color: '8e8c82',
      near: 2
    },
    {
      t: 'rock',
      at: [-5.52,-30.86],
      w: 2.2,
      d: 1.6,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 12,
      color: 'b4b2a6',
      near: 2
    },
    {
      t: 'rock',
      at: [11.37,-18.6],
      w: 1.4,
      d: 1.5,
      h: 0.9,
      shape: 'boulder',
      rough: 0.1,
      seed: 13,
      color: 'a8a69a',
      near: 1
    },
    {
      t: 'rock',
      at: [32.4,-13.38],
      w: 3,
      d: 1.7,
      h: 0.7,
      shape: 'boulder',
      rough: 0.1,
      seed: 14,
      color: '8e8c82',
      near: 2
    },
    {
      t: 'rock',
      at: [22.22,4.11],
      w: 1.8,
      d: 1.5,
      h: 0.9,
      shape: 'boulder',
      rough: 0.1,
      seed: 15,
      color: 'b4b2a6',
      near: 2
    },
    {
      t: 'rock',
      at: [22.46,22.89],
      w: 2.3,
      d: 1.9,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 16,
      color: 'a8a69a',
      near: 1
    },
    {
      t: 'rock',
      at: [1.69,21.01],
      w: 2.1,
      d: 2.2,
      h: 1.1,
      shape: 'boulder',
      rough: 0.1,
      seed: 17,
      color: '8e8c82',
      near: 2
    },
    {
      t: 'rock',
      at: [-19.4,26.45],
      w: 2.2,
      d: 1.7,
      h: 1.2,
      shape: 'boulder',
      rough: 0.1,
      seed: 18,
      color: 'b4b2a6',
      near: 2
    },
    {
      t: 'rock',
      at: [-22.85,7.23],
      w: 2,
      d: 2,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 19,
      color: 'a8a69a',
      near: 1
    },
    {
      t: 'rock',
      at: [-29.68,-17.07],
      w: 1.9,
      d: 1.5,
      h: 0.9,
      shape: 'boulder',
      rough: 0.1,
      seed: 20,
      color: '8e8c82',
      near: 2
    },
    {
      t: 'rock',
      at: [-8.17,-19.51],
      w: 2.9,
      d: 1.2,
      h: 1.3,
      shape: 'boulder',
      rough: 0.1,
      seed: 21,
      color: 'b4b2a6',
      near: 2
    },
    {
      t: 'rock',
      at: [9.67,-28.02],
      w: 2,
      d: 1.2,
      h: 0.7,
      shape: 'boulder',
      rough: 0.1,
      seed: 22,
      color: 'a8a69a',
      near: 1
    },
    {
      t: 'rock',
      at: [19.81,-12.51],
      w: 1.7,
      d: 1.9,
      h: 0.7,
      shape: 'boulder',
      rough: 0.1,
      seed: 23,
      color: '8e8c82',
      near: 2
    },
    {
      t: 'rock',
      at: [34.8,0.54],
      w: 2.4,
      d: 1.2,
      h: 1.3,
      shape: 'boulder',
      rough: 0.1,
      seed: 24,
      color: 'b4b2a6',
      near: 2
    },
    {
      t: 'rock',
      at: [19.03,12.93],
      w: 2.9,
      d: 2.2,
      h: 1.3,
      shape: 'boulder',
      rough: 0.1,
      seed: 25,
      color: 'a8a69a',
      near: 1
    },
    {
      t: 'rock',
      at: [9.37,30.96],
      w: 1.8,
      d: 1,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 26,
      color: '8e8c82',
      near: 2
    },
    {
      t: 'rock',
      at: [-8.14,17.52],
      w: 1.3,
      d: 1.9,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 27,
      color: 'b4b2a6',
      near: 2
    },
    {
      t: 'rock',
      at: [-30.94,16.47],
      w: 2.2,
      d: 2,
      h: 0.8,
      shape: 'boulder',
      rough: 0.1,
      seed: 28,
      color: 'a8a69a',
      near: 1
    },
    {
      t: 'rock',
      at: [-22.38,-7.86],
      w: 1.7,
      d: 1.5,
      h: 1.3,
      shape: 'boulder',
      rough: 0.1,
      seed: 29,
      color: '8e8c82',
      near: 2
    },
    {
      t: 'rock',
      at: [-17.13,-25.25],
      w: 2.2,
      d: 1,
      h: 1.3,
      shape: 'boulder',
      rough: 0.1,
      seed: 30,
      color: 'b4b2a6',
      near: 2
    },
    { t: 'turned', at: [-9,11], color: '2e3430', slot: 'trim', layers: [[0,1.2],[0.12,1]] },
    { t: 'rock', at: [-10.6,11.3], w: 1.4, d: 1, h: 0.6, shape: 'boulder', seed: 90, color: '9a988c' }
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
