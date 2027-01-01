// Qizu Pagoda: Qizu Pagoda of Fengxue Temple in Henan, a Tang dynasty brick pagoda: square in plan, a tall plain red first storey with an arched doorway, then close-set corbelled eaves that shrink toward a dark iron finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'qizu_pagoda',
  title: 'Qizu Pagoda',
  anchor: [112.89105523,34.22790777],
  heading: 37.87498365,
  description: 'Qizu Pagoda of Fengxue Temple in Henan, a Tang dynasty brick pagoda: square in plan, a tall plain red first storey with an arched doorway, then close-set corbelled eaves that shrink toward a dark iron finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a5503a', trim: 'b9ab97', roof: 'b86a48', base: '8a7a68', glass: '241a16', door: '2e1e16' },
  mat: { wall: 'stucco', roof: 'stucco', trim: 'stucco' },
  masses: [
    { of: { rect: [0,0,6,6,0] }, h: 0.7, floors: 1, color: '8a7a68', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [0,0,4.9,4.9,0] },
      y: 0.7,
      h: 7.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: { h: 0.6, out: 0.2, color: '7a4434' },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [0,7.859999999999999,0], size: [5.3500000000000005,0.17,5.3500000000000005], color: 'a5503a' },
    { t: 'box', at: [0,8.03,0], size: [5.800000000000001,0.17,5.800000000000001], color: 'b86a48' },
    { t: 'box', at: [0,8.2,0], size: [6.2,0.14,6.2], color: 'b9ab97' },
    {
      t: 'prism',
      of: { rect: [0,0,6.1000000000000005,6.1000000000000005,0] },
      y: 8.34,
      h: 0.42,
      inset: 0.7000000000000002,
      color: 'a2745c'
    },
    { t: 'box', at: [0,8.76,0], size: [4.7,0.1399999999999995,4.7], color: 'b86a48' },
    { t: 'box', at: [0,8.86,0], size: [5.15,0.17,5.15], color: 'a5503a' },
    { t: 'box', at: [0,9.03,0], size: [5.6000000000000005,0.17,5.6000000000000005], color: 'b86a48' },
    { t: 'box', at: [0,9.2,0], size: [6,0.14,6], color: 'b9ab97' },
    { t: 'prism', of: { rect: [0,0,5.9,5.9,0] }, y: 9.34, h: 0.42, inset: 0.6500000000000004, color: 'a2745c' },
    { t: 'box', at: [0,9.76,0], size: [4.6,1.1399999999999995,4.6], color: 'b86a48' },
    { t: 'box', at: [0,10.86,0], size: [5.05,0.17,5.05], color: 'a5503a' },
    { t: 'box', at: [0,11.03,0], size: [5.5,0.17,5.5], color: 'b86a48' },
    { t: 'box', at: [0,11.2,0], size: [5.8999999999999995,0.14,5.8999999999999995], color: 'b9ab97' },
    { t: 'prism', of: { rect: [0,0,5.8,5.8,0] }, y: 11.34, h: 0.42, inset: 0.6749999999999998, color: 'a2745c' },
    { t: 'box', at: [0,11.76,0], size: [4.45,0.9400000000000002,4.45], color: 'b06244' },
    { t: 'box', at: [0,12.66,0], size: [4.9,0.17,4.9], color: 'a5503a' },
    { t: 'box', at: [0,12.83,0], size: [5.3500000000000005,0.17,5.3500000000000005], color: 'b86a48' },
    { t: 'box', at: [0,13,0], size: [5.75,0.14,5.75], color: 'b9ab97' },
    { t: 'prism', of: { rect: [0,0,5.65,5.65,0] }, y: 13.14, h: 0.42, inset: 0.6750000000000003, color: 'a2745c' },
    { t: 'box', at: [0,13.56,0], size: [4.3,0.8399999999999987,4.3], color: 'b06244' },
    { t: 'box', at: [0,14.36,0], size: [4.75,0.17,4.75], color: 'a5503a' },
    { t: 'box', at: [0,14.53,0], size: [5.2,0.17,5.2], color: 'b86a48' },
    { t: 'box', at: [0,14.7,0], size: [5.6,0.14,5.6], color: 'b9ab97' },
    { t: 'prism', of: { rect: [0,0,5.5,5.5,0] }, y: 14.84, h: 0.42, inset: 0.7000000000000002, color: 'a2745c' },
    { t: 'box', at: [0,15.26,0], size: [4.1,0.7400000000000009,4.1], color: 'b06244' },
    { t: 'box', at: [0,15.96,0], size: [4.55,0.17,4.55], color: 'a5503a' },
    { t: 'box', at: [0,16.13,0], size: [5,0.17,5], color: 'b86a48' },
    { t: 'box', at: [0,16.3,0], size: [5.3999999999999995,0.14,5.3999999999999995], color: 'b9ab97' },
    { t: 'prism', of: { rect: [0,0,5.3,5.3,0] }, y: 16.44, h: 0.42, inset: 0.7249999999999999, color: 'a2745c' },
    { t: 'box', at: [0,16.86,0], size: [3.85,0.6400000000000012,3.85], color: 'b06244' },
    { t: 'box', at: [0,17.46,0], size: [4.3,0.17,4.3], color: 'a5503a' },
    { t: 'box', at: [0,17.63,0], size: [4.75,0.17,4.75], color: 'b86a48' },
    { t: 'box', at: [0,17.8,0], size: [5.15,0.14,5.15], color: 'b9ab97' },
    { t: 'prism', of: { rect: [0,0,5.05,5.05,0] }, y: 17.94, h: 0.42, inset: 0.75, color: 'a2745c' },
    { t: 'box', at: [0,18.36,0], size: [3.55,0.5399999999999998,3.55], color: 'b06244' },
    { t: 'box', at: [0,18.86,0], size: [4,0.17,4], color: 'a5503a' },
    { t: 'box', at: [0,19.029999999999998,0], size: [4.45,0.17,4.45], color: 'b86a48' },
    { t: 'box', at: [0,19.2,0], size: [4.85,0.14,4.85], color: 'b9ab97' },
    { t: 'prism', of: { rect: [0,0,4.75,4.75,0] }, y: 19.34, h: 0.42, inset: 0.7749999999999999, color: 'a2745c' },
    { t: 'box', at: [0,19.759999999999998,0], size: [3.2,0.440000000000002,3.2], color: 'b06244' },
    { t: 'box', at: [0,20.16,0], size: [3.6500000000000004,0.17,3.6500000000000004], color: 'a5503a' },
    { t: 'box', at: [0,20.33,0], size: [4.1000000000000005,0.17,4.1000000000000005], color: 'b86a48' },
    { t: 'box', at: [0,20.5,0], size: [4.5,0.14,4.5], color: 'b9ab97' },
    { t: 'prism', of: { rect: [0,0,4.4,4.4,0] }, y: 20.64, h: 0.42, inset: 1.7500000000000002, color: 'a2745c' },
    { t: 'door', mass: 1, edge: 0, w: 1.2, h: 2.4, head: 'round', color: '241610' },
    { t: 'box', at: [0,4.6,2.48], size: [1.1,0.6,0.1], color: 'c9c0ac' },
    {
      t: 'turned',
      at: [0,0],
      layers: [[21,0.7],[21.5,0.75],[21.7,0.3],[22,0.55],[22.3,0.25],[22.6,0.5],[22.9,0.22],[23.2,0.44],[23.5,0.18],[23.8,0.36],[24.1,0.12],[25.6,0.04]],
      color: '4a3c34',
      n: 8
    }
  ],
  bury: 1.46
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
