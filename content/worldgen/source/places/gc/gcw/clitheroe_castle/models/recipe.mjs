// Clitheroe Castle: Clitheroe Castle keep: a small square roofless tower of grey limestone with flat corner pilasters, a broken top, round-headed openings and the large hole in one wall, on a rock knoll, with a flag.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clitheroe_castle',
  title: 'Clitheroe Castle',
  anchor: [-2.39314571,53.87079669],
  heading: -48.36646066,
  description: 'Clitheroe Castle keep: a small square roofless tower of grey limestone with flat corner pilasters, a broken top, round-headed openings and the large hole in one wall, on a rock knoll, with a flag.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.2,
    z: -11.5,
    step: 6,
    nx: 7,
    h: [-2.8,-1.9,-1.2,-0.6,-1,-1.7,-2.5,-1.8,-0.9,-0.1,-0.2,-0.3,-1,-2.2,-1,-0.2,0,0.1,-0.2,-1,-2.1,-0.6,-0.2,0,0,-0.7,-1.4,-2.6,-0.8,-0.4,-0.3,-0.7,-1.2,-2.3,-3.7,-1,-1,-1.2,-1.5,-2.5,-3.6,-5]
  }
};

const design = {
  tone: { wall: '8f8a7e', base: '6e6a62' },
  mat: { wall: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'wall',
      path: [[-5.5,-6.1],[-6.2,5.3],[5.4,5.9],[6.1,-5.6]],
      h: [13.6,14,13.2,13.8],
      thick: 1.9,
      ragged: 0.06,
      step: 1.6,
      color: '8f8a7e',
      holes: [
        { edge: 1, at: 7.4, w: 3.2, h: 3.4, sill: 7.6, head: 'round' },
        { edge: 1, at: 3.4, w: 1.2, h: 2.4, sill: 2.4, head: 'round' },
        { edge: 0, at: 5.7, w: 1, h: 1.8, sill: 8, head: 'round' },
        { edge: 0, at: 8, w: 1.6, h: 3, sill: 0.4, head: 'round' },
        { edge: 2, at: 4, w: 0.9, h: 1.7, sill: 5, head: 'round' },
        { edge: 2, at: 8, w: 0.9, h: 1.7, sill: 9, head: 'round' },
        { edge: 3, at: 5.8, w: 1, h: 1.6, sill: 6 }
      ],
      closed: true
    },
    {
      t: 'box',
      at: [1.1901208885716024,10.95,5.682247632167496],
      size: [3.7,0.36,2.08],
      color: 'b0a998',
      deg: 2.96,
      near: 1
    },
    {
      t: 'box',
      at: [1.1901208885716024,7.42,5.682247632167496],
      size: [3.5,0.23,2.06],
      color: 'b0a998',
      deg: 2.96,
      near: 2
    },
    {
      t: 'box',
      at: [-2.804539051196832,4.75,5.4756272904553365],
      size: [1.7,0.36,2.08],
      color: 'b0a998',
      deg: 2.96,
      near: 1
    },
    {
      t: 'box',
      at: [-2.804539051196832,2.2199999999999998,5.4756272904553365],
      size: [1.5,0.23,2.06],
      color: 'b0a998',
      deg: 2.96,
      near: 2
    },
    {
      t: 'box',
      at: [-5.849342041581168,9.75,-0.41071532282098655],
      size: [1.5,0.36,2.08],
      color: 'b0a998',
      deg: 93.51,
      near: 2
    },
    {
      t: 'box',
      at: [-5.849342041581168,7.82,-0.41071532282098655],
      size: [1.3,0.23,2.06],
      color: 'b0a998',
      deg: 93.51,
      near: 2
    },
    {
      t: 'box',
      at: [-5.990304619763042,3.35,1.8849609504266853],
      size: [2.1,0.36,2.08],
      color: 'b0a998',
      deg: 93.51,
      near: 1
    },
    {
      t: 'box',
      at: [-5.990304619763042,0.22000000000000003,1.8849609504266853],
      size: [1.9000000000000001,0.23,2.06],
      color: 'b0a998',
      deg: 93.51,
      near: 2
    },
    {
      t: 'box',
      at: [5.6430284542840266,6.65,1.9073896796195706],
      size: [1.4,0.36,2.08],
      color: 'b0a998',
      deg: -86.52,
      near: 2
    },
    {
      t: 'box',
      at: [5.6430284542840266,4.82,1.9073896796195706],
      size: [1.2,0.23,2.06],
      color: 'b0a998',
      deg: -86.52,
      near: 2
    },
    {
      t: 'box',
      at: [5.886056908568052,10.649999999999999,-2.085220640760859],
      size: [1.4,0.36,2.08],
      color: 'b0a998',
      deg: -86.52,
      near: 2
    },
    {
      t: 'box',
      at: [5.886056908568052,8.82,-2.085220640760859],
      size: [1.2,0.23,2.06],
      color: 'b0a998',
      deg: -86.52,
      near: 2
    },
    {
      t: 'box',
      at: [0.3053804349323581,7.55,-5.849768084701191],
      size: [1.5,0.36,2.08],
      color: 'b0a998',
      deg: -177.53,
      near: 2
    },
    {
      t: 'box',
      at: [0.3053804349323581,5.82,-5.849768084701191],
      size: [1.3,0.23,2.06],
      color: 'b0a998',
      deg: -177.53,
      near: 2
    },
    {
      t: 'wall',
      path: [[-4.5,-4.99],[-6.61,-5.1],[-6.5,-7.21],[-4.39,-7.1]],
      h: 14.6,
      thick: 0.6,
      ragged: 0.06,
      step: 1.8,
      closed: true,
      color: '8f8a7e'
    },
    {
      t: 'wall',
      path: [[-5.2,6.41],[-7.31,6.3],[-7.2,4.19],[-5.09,4.3]],
      h: 15,
      thick: 0.6,
      ragged: 0.06,
      step: 1.8,
      closed: true,
      color: '8f8a7e'
    },
    {
      t: 'wall',
      path: [[6.4,7.01],[4.29,6.9],[4.4,4.79],[6.51,4.9]],
      h: 14,
      thick: 0.6,
      ragged: 0.06,
      step: 1.8,
      closed: true,
      color: '8f8a7e'
    },
    {
      t: 'wall',
      path: [[7.1,-4.49],[4.99,-4.6],[5.1,-6.71],[7.21,-6.6]],
      h: 14.8,
      thick: 0.6,
      ragged: 0.06,
      step: 1.8,
      closed: true,
      color: '8f8a7e'
    },
    { t: 'wall', path: [[-5.5,-6.1],[-6.2,5.3],[5.4,5.9],[6.1,-5.6],[-5.5,-6.1]], h: 1.6, thick: 2.5, color: '827d72' },
    { t: 'flag', at: [4,-4], y: 12, h: 6, color: '4a3f8a' },
    { t: 'wall', path: [[-6,5],[-12,8],[-17,6]], h: [3.4,2.4,1.6], thick: 1.2, ragged: 0.3, step: 1.8, color: '8f8a7e' },
    { t: 'ivy', path: [[-7,6.6],[-1,6.9]], w: 4, h: 3, color: '4a5e30', seed: 4 }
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
