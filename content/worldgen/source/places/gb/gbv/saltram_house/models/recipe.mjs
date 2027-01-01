// Saltram House: Saltram House near Plymouth: a three-storey Georgian mansion in pale cream render, the entrance front with a canted bay at each end, a pedimented centre with a coat of arms, white quoins and a Doric porch carrying a balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'saltram_house',
  title: 'Saltram House',
  anchor: [-4.08239225,50.38161263],
  heading: -84.289,
  description: 'Saltram House near Plymouth: a three-storey Georgian mansion in pale cream render, the entrance front with a canted bay at each end, a pedimented centre with a coat of arms, white quoins and a Doric porch carrying a balcony.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-25.36,-20.02],[-25.55,20.18],[11.97,20.26],[12.04,7.63],[24.68,7.7],[24.79,-19.87]]}],
  parts: [],
  ground: {
    x: -33.6,
    z: -25.5,
    step: 6,
    nx: 12,
    h: [0,0.1,0.3,0.4,0.4,0.4,0.3,0.3,0.2,0.1,-0.1,-0.2,0,0.1,0.2,0.3,0.3,0.3,0.2,0.2,0,-0.2,-0.3,-0.5,0,0.1,0.2,0.3,0.2,0.2,0.1,0,-0.2,-0.4,-0.6,-0.9,0,0.1,0.2,0.2,0.2,0.2,0,-0.1,-0.3,-0.6,-0.9,-1.3,-0.1,0.1,0.2,0.2,0.2,0.1,-0.1,-0.2,-0.5,-0.8,-1.3,-1.8,-0.1,0,0.1,0.1,0.1,0,-0.1,-0.4,-0.7,-1.1,-1.6,-2.2,-0.2,-0.1,0,0,0,-0.1,-0.3,-0.6,-1,-1.5,-2.1,-2.7,-0.2,-0.2,-0.1,-0.1,-0.1,-0.3,-0.5,-0.9,-1.3,-1.9,-2.5,-3.3,-0.3,-0.2,-0.2,-0.2,-0.3,-0.5,-0.8,-1.2,-1.7,-2.4,-3.1,-3.9,-0.5,-0.4,-0.4,-0.5,-0.6,-0.8,-1.1,-1.6,-2.1,-2.9,-3.7,-4.5]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd8d2c0', trim: 'ece8dc', roof: '5c626a', base: 'a49c8a', door: '3a3a36' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13.2,
      floors: [4.8,4.8,3.6],
      face: {
        style: 'georgian',
        bay: 2.9,
        w: 1.25,
        h: 0.58,
        lights: [3,4],
        surround: 'flat',
        frame: 'f2efe6',
        trim: 'ece8dc',
        rows: {
          "2": { style: 'georgian', bay: 2.9, w: 1.2, h: 0.5, lights: [3,2], surround: 'flat', frame: 'f2efe6', trim: 'ece8dc' }
        }
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      base: { h: 0.7, color: 'a49c8a' },
      roof: { type: 'hip', pitch: 14, over: 0 }
    },
    {
      of: { ring: [[-25.4,-20],[-28.3,-18.2],[-28.3,-14.4],[-25.4,-12.6]] },
      h: 13.3,
      floors: [4.8,4.8,3.7],
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.25,
        h: 0.58,
        lights: [3,4],
        surround: 'flat',
        frame: 'f2efe6',
        trim: 'ece8dc',
        rows: {
          "2": { style: 'georgian', bay: 2.9, w: 1.2, h: 0.5, lights: [3,2], surround: 'flat', frame: 'f2efe6', trim: 'ece8dc' }
        },
        edge: 0.25
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      base: { h: 0.7, color: 'a49c8a' },
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { ring: [[-25.4,12.8],[-28.3,14.6],[-28.3,18.4],[-25.4,20.2]] },
      h: 13.3,
      floors: [4.8,4.8,3.7],
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.25,
        h: 0.58,
        lights: [3,4],
        surround: 'flat',
        frame: 'f2efe6',
        trim: 'ece8dc',
        rows: {
          "2": { style: 'georgian', bay: 2.9, w: 1.2, h: 0.5, lights: [3,2], surround: 'flat', frame: 'f2efe6', trim: 'ece8dc' }
        },
        edge: 0.25
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      base: { h: 0.7, color: 'a49c8a' },
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, x: 20.1, shape: 'triangle', w: 12.4, h: 3.2, thick: 0.5, finial: 'ball' },
    { t: 'box', at: [-25.8,13.9,0], size: [0.3,1.5,2.6], color: 'a89c84' },
    { t: 'box', at: [-25.56,0.9,-6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,1.82,-6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,2.74,-6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,3.66,-6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,4.58,-6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,5.500000000000001,-6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,6.420000000000001,-6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,7.340000000000001,-6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,8.26,-6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,9.180000000000001,-6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,10.100000000000001,-6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,11.020000000000001,-6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,11.940000000000001,-6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,0.9,6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,1.82,6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,2.74,6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,3.66,6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,4.58,6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,5.500000000000001,6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,6.420000000000001,6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,7.340000000000001,6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,8.26,6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,9.180000000000001,6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,10.100000000000001,6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,11.020000000000001,6.2], size: [0.2,0.5,0.6], color: 'ece8dc', near: 1 },
    { t: 'box', at: [-25.56,11.940000000000001,6.2], size: [0.2,0.5,0.95], color: 'ece8dc', near: 1 },
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      x: 20.1,
      w: 7,
      depth: 2.8,
      h: 4.7,
      n: 4,
      r: 0.32,
      order: 'doric',
      ped: 0,
      rail: true,
      color: 'ece8dc'
    },
    { t: 'door', mass: 0, edge: 0, x: 20.1, w: 1.7, h: 3.2, steps: 1, head: 'round', color: '3a3a36' },
    { t: 'front', mass: 0, edge: 1, x: 4.5, shape: 'triangle', w: 9, h: 2.4, thick: 0.4 },
    { t: 'front', mass: 0, edge: 1, x: 33, shape: 'triangle', w: 9, h: 2.4, thick: 0.4 },
    { t: 'door', mass: 0, edge: 1, x: 18.7, w: 1.8, h: 3.2, hood: 'pediment', steps: 2 },
    {
      t: 'chimneys',
      at: [[-19,-9,17.4,2,0.9,90],[-19,9,17.4,2,0.9,90],[-5,-12,18.6,2.2,0.9],[-5,10,18.6,2.2,0.9],[12,-10,18,2,0.9],[18,0,17.4,2,0.9]]
    },
    { t: 'finial', at: [-25,-20], y: 14, kind: 'ball', h: 1.1 },
    { t: 'finial', at: [-25,-12.6], y: 14, kind: 'ball', h: 1.1 },
    { t: 'finial', at: [-25,-6.3], y: 14, kind: 'ball', h: 1.1 },
    { t: 'finial', at: [-25,6.5], y: 14, kind: 'ball', h: 1.1 },
    { t: 'finial', at: [-25,12.8], y: 14, kind: 'ball', h: 1.1 },
    { t: 'finial', at: [-25,20.2], y: 14, kind: 'ball', h: 1.1 }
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
