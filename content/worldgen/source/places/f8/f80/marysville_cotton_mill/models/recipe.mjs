// Marysville Cotton Mill: The great brick cotton mill at Marysville on the Nashwaak: four storeys of round-headed windows between brick piers, 130 m long, with a square stair tower under a tall dark mansard cap on the middle of the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'marysville_cotton_mill',
  title: 'Marysville Cotton Mill',
  anchor: [-66.58886304,45.9782435],
  heading: -90,
  description: 'The great brick cotton mill at Marysville on the Nashwaak: four storeys of round-headed windows between brick piers, 130 m long, with a square stair tower under a tall dark mansard cap on the middle of the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 11,
  ground: false,
  tone: {
    wall: '9a5c46',
    wall2: '8e5241',
    trim: 'c8b8a0',
    roof: '4a4744',
    roof2: '3c3c40',
    base: '8a8078',
    glass: '1e252e',
    door: '4a3228'
  },
  mat: { wall: 'brick', wall2: 'brick', roof: 'membrane', roof2: 'slate' },
  masses: [
    {
      of: { rect: [-0.15000000000000568,-0.09999999999999964,129.5,31.8,0] },
      h: 19.4,
      floors: 4,
      face: { style: 'arched', bay: 3.4, w: 1.6, h: 0.68, surround: 'hood', trim: 'b07c60', lights: [2,3] },
      base: { h: 1 },
      courses: true,
      pilasters: { bay: 3.4, w: 0.55, d: 0.25 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0.10000000000000009,-17.05,9.399999999999999,8.9,0] },
      y: 0.02,
      h: 30.5,
      floors: [5,5,5,5,5,5],
      slot: 'wall2',
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.62 },
      base: { h: 1 },
      courses: [4,5],
      quoins: false,
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.9, lowerRise: 7.6, deck: true, slot: 'roof2', over: 0.25 }
    },
    {
      of: { rect: [-22.15,24.299999999999997,20.299999999999997,16.999999999999996,0] },
      h: 11,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.6, h: 0.65 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-4.05,24.200000000000003,15.9,16.8,0] },
      y: 0.02,
      h: 11.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.4, w: 1.6, h: 0.65 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0,3.7,15.2,23.4,0] },
      y: 19.4,
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 1.2 },
      roof: { type: 'hip', pitch: 16 }
    },
    {
      of: { rect: [-66.6,3.1999999999999997,3.3999999999999915,10.8,0] },
      h: 8,
      floors: 2,
      face: 'mill',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 1, edges: 'all', y: 38.1, h: 0.7 },
    { t: 'bands', mass: 0, ys: [5.4,10.1,14.8], h: 0.35, out: 0.32, color: 'c4ac90' },
    { t: 'bands', mass: 1, ys: [20.4,25.4], h: 0.45, out: 0.3, color: 'c4ac90' },
    { near: 1, t: 'window', mass: 1, edge: 2, y: 22, w: 1.8, h: 2.8, head: 'round' },
    { near: 1, t: 'window', mass: 1, edge: 2, y: 27, w: 1.8, h: 2.8, head: 'round' },
    { t: 'door', mass: 1, edge: 2, w: 2.4, h: 3.6, head: 'round', surround: 'arch' },
    { t: 'rods', color: '2c2c30', lines: [[[0,38,-17],[0,41.4,-17],0.08]] },
    { t: 'chimneys', at: [[-40,0,21.4,1.2,1.2],[40,0,21.4,1.2,1.2]] }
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
