// Kenwood House: Kenwood House on Hampstead Heath: a cream stucco villa with a giant four-column portico and pediment on the north side between yellow-brown brick wings, and on the garden side a pilastered front between a low orangery and library with arched windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kenwood_house',
  title: 'Kenwood House',
  anchor: [-0.16742773,51.57152364],
  heading: -26.565,
  description: 'Kenwood House on Hampstead Heath: a cream stucco villa with a giant four-column portico and pediment on the north side between yellow-brown brick wings, and on the garden side a pilastered front between a low orangery and library with arched windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'e0d8c2', wall2: '96825f', trim: 'ece6d4', roof: '666b6d', base: 'bdb6a2', glass: '2f3942', door: '453329' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-23.8,11,24,18,0] },
      h: 13,
      floors: [4.4,5,3.6],
      face: { style: 'georgian', bay: 3.4, w: 1.3, h: 0.64, lights: [3,4], surround: 'lintel', frame: 'f2eee0' },
      base: { h: 0.9, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [-42.5,4.4,13,29,0] },
      y: 0.02,
      h: 9.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4.2, w: 1.3, h: 0.56, frame: 'f2eee0' },
      base: { h: 0.6, out: 0.08 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'ece6d4',
      roof: { type: 'hip', pitch: 25, over: 0.5 }
    },
    {
      of: { rect: [-7,4.8,10,24.4,0] },
      y: 0.04,
      h: 9.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4.2, w: 1.3, h: 0.56, frame: 'f2eee0' },
      base: { h: 0.6, out: 0.08 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'ece6d4',
      roof: { type: 'hip', pitch: 25, over: 0.5 }
    },
    {
      of: { rect: [-54.4,13.6,11.4,8.2,0] },
      y: 0.03,
      h: 6.6,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 2.1, h: 0.72, sillAt: 0.1, head: 'round', surround: 'arch', frame: 'f2eee0' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { rect: [3.2,12.6,20.4,18,0] },
      y: 0.05,
      h: 7.6,
      floors: 1,
      face: { style: 'arched', bay: 3.9, w: 2.2, h: 0.72, sillAt: 0.1, head: 'round', surround: 'arch', frame: 'f2eee0' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { ring: [[13.4,-4],[16.4,-4],[34.1,-15.3],[43.8,-14.4],[56.6,-22.9],[61,-22.6],[58.9,11],[19.5,8.1],[13.4,8]] },
      y: 0.06,
      h: 6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.52, frame: 'f2eee0' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 2,
      w: 13,
      depth: 4.6,
      h: 9.6,
      n: 4,
      r: 0.5,
      order: 'ionic',
      ped: 2.7,
      color: 'ece6d4'
    },
    { t: 'door', mass: 0, edge: 2, w: 2.2, h: 3.6, hood: 'pediment' },
    {
      t: 'window',
      mass: 1,
      edge: 2,
      y: 1,
      w: 3.6,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      frame: 'f2eee0',
      lights: [5,5]
    },
    {
      t: 'window',
      mass: 2,
      edge: 2,
      y: 1,
      w: 3.6,
      h: 4.4,
      head: 'round',
      surround: 'arch',
      frame: 'f2eee0',
      lights: [5,5]
    },
    { t: 'box', at: [-30,5.3,20.15], size: [0.6,7.2,0.28], color: 'f4f0e2' },
    { t: 'box', at: [-27.5,5.3,20.15], size: [0.6,7.2,0.28], color: 'f4f0e2' },
    { t: 'box', at: [-25,5.3,20.15], size: [0.6,7.2,0.28], color: 'f4f0e2' },
    { t: 'box', at: [-22.6,5.3,20.15], size: [0.6,7.2,0.28], color: 'f4f0e2' },
    { t: 'box', at: [-20.1,5.3,20.15], size: [0.6,7.2,0.28], color: 'f4f0e2' },
    { t: 'box', at: [-17.6,5.3,20.15], size: [0.6,7.2,0.28], color: 'f4f0e2' },
    { t: 'gable', mass: 0, edge: 0, u: 0.5, w: 13.6, h: 0.2, rise: 2.5, out: 0.35, trim: 'f4f0e2' },
    { t: 'chimneys', at: [[-32,8,18,2,1],[-15.5,8,18,2,1],[-42,-2,13.4,1.4,1],[-7,-2,13.4,1.4,1]], color: 'd6ccb4' }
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
