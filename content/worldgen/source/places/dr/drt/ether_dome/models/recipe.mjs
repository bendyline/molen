// Ether Dome: Granite hospital pavilion with a columned portico and pediment, chimneys and a small green dome over the old operating theatre.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ether_dome',
  title: 'Ether Dome',
  anchor: [-71.0679037,42.3635502],
  heading: 180,
  description: 'Granite hospital pavilion with a columned portico and pediment, chimneys and a small green dome over the old operating theatre.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[11.71,-11.03],[12.82,-17.2],[-7.7,-20.73],[-8.81,-14.78],[-40.13,-20.07],[-43,-3.08],[-35.72,-1.76],[-39.03,15.89],[-22.7,20.96],[-19.84,4.64],[22.3,11.92],[22.74,8.83],[39.73,11.7],[42.82,-5.73]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  tone: { wall: 'bcb9b0', trim: 'd0cdc4', base: '8e8b84', roof: '5c6064', glass: '333b44', door: '3a3a38' },
  mat: { wall: 'stone_granite', roof: 'slate' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: [3.4,4.2,3.8,2.6],
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      face: { style: 'georgian', bay: 3.9, w: 1.4, h: 0.62, surround: 'flat', rows: { "3": { h: 0.5 } } },
      roof: { type: 'hip', pitch: 18, over: 0.4 }
    },
    {
      of: { ring: [[13,-21.2],[-9,-21.2],[-9,-10],[13,-10]] },
      h: 14,
      floors: [3.4,10.6],
      y: 0.02,
      face: 'blank',
      faces: { "0": { style: 'georgian', n: 7, w: 1.4, h: 0.6, rows: { "0": 'blank' } } },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.5, maxGable: 24 }
    },
    { of: { circle: [0,-9,6,16] }, h: 18.6, y: 0.02, face: 'blank', cornice: 'classical', roof: { type: 'flat' } },
    {
      of: { circle: [0,-9,3.3,8,22.5] },
      y: 18.6,
      h: 2.6,
      face: { style: 'arched', n: 1, w: 1.4, h: 0.7 },
      cornice: 'simple',
      corniceColor: '5c8474',
      color: '7a9a8a',
      roof: { type: 'dome', rise: 2.6, color: '5c8a78', ribs: true, finial: 'ball' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 1,
      edge: 0,
      w: 21,
      depth: 3.4,
      y: 3.6,
      h: 10.4,
      cols: 8,
      r: 0.55,
      order: 'ionic',
      ped: 0,
      color: 'd6d3ca',
      steps: 0
    },
    { t: 'front', mass: 1, edge: 0, shape: 'triangle', w: 22, h: 4.2, y: 14, thick: 0.6, out: 3.4 },
    { t: 'window', mass: 1, edge: 0, y: 14.5, w: 3.4, h: 1.7, head: 'round' },
    { t: 'chimneys', at: [[-30,-8,21,2.4,1.1],[-18,-9,21,2.4,1.1],[24,-2,21,2.4,1.1],[34,-1,21,2.4,1.1]] }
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
