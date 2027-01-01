// Trelissick: Trelissick House above the River Fal: a two-storey classical house with a great portico of Ionic columns and a pediment facing down the river, plain grey rendered walls partly covered in creeper, low slate roofs and a pedimented orangery at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trelissick',
  title: 'Trelissick',
  anchor: [-5.03245008,50.2160466],
  heading: 0,
  description: 'Trelissick House above the River Fal: a two-storey classical house with a great portico of Ionic columns and a pediment facing down the river, plain grey rendered walls partly covered in creeper, low slate roofs and a pedimented orangery at one end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.1,
    z: -18.9,
    step: 6,
    nx: 12,
    h: [0.2,0.2,0.2,0.3,0.4,0.5,0.6,0.8,1,1.2,1.4,1.8,0.1,0.1,0.1,0.2,0.2,0.3,0.5,0.7,0.9,1.1,1.4,1.7,-0.1,-0.1,-0.1,0,0.1,0.2,0.3,0.6,0.8,1,1.3,1.7,-0.3,-0.3,-0.3,-0.2,-0.1,0,0.2,0.4,0.7,0.9,1.2,1.5,-0.6,-0.6,-0.5,-0.5,-0.3,-0.2,0,0.2,0.5,0.8,1.1,1.4,-1,-0.9,-0.8,-0.7,-0.6,-0.4,-0.2,0,0.3,0.6,0.9,1.2,-1.3,-1.3,-1.1,-1,-0.8,-0.6,-0.4,-0.2,0.1,0.4,0.7,1.1,-1.8,-1.6,-1.5,-1.3,-1.1,-0.9,-0.6,-0.4,-0.1,0.2,0.5,0.8,-2.2,-2,-1.8,-1.6,-1.4,-1.1,-0.9,-0.6,-0.3,0,0.3,0.6]
  }
};

const design = {
  front: 4,
  tone: { wall: 'b9b1a0', trim: 'e6e1d3', roof: '62666c', base: '8e8676', door: '33415a' },
  mat: { wall: 'stucco', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[-22.3,-0.9],[-26.5,-0.9],[-26.5,7.3],[-23.6,7.3],[-23.6,14.3],[12.9,14.2],[12.9,6.5],[15,6.5],[15,3.6],[7.1,3.6],[7.1,-11.1],[-0.3,-11.1],[-0.3,-14.3],[-10.1,-14.3],[-10.1,-11.1],[-22.3,-11.1]]
      },
      h: 9,
      floors: [4.8,4.2],
      face: { style: 'georgian', bay: 3.4, w: 1.35, h: 0.62, lights: [3,4], surround: 'flat', frame: 'efece2', trim: 'e6e1d3' },
      courses: [1],
      cornice: 'classical',
      base: { h: 0.6, color: '8e8676' },
      roof: { type: 'hip', pitch: 22 }
    },
    {
      of: { ring: [[12.9,6.5],[25.1,6.5],[26.4,9.4],[26.4,11.4],[24.1,13.2],[12.9,13.6]] },
      h: 6,
      floors: 1,
      face: { style: 'georgian', bay: 2.6, w: 1.8, h: 0.76, lights: [3,5], frame: 'efece2', trim: 'e6e1d3' },
      cornice: 'classical',
      base: { h: 0.4, color: '8e8676' },
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 4,
      x: 16.6,
      w: 14.5,
      depth: 4.2,
      h: 8.6,
      n: 6,
      r: 0.46,
      order: 'ionic',
      ped: 2.6,
      color: 'e6e1d3'
    },
    { t: 'door', mass: 0, edge: 4, x: 16.6, w: 1.7, h: 3.1, steps: 0, color: '33415a' },
    { t: 'steps', mass: 0, edge: 4, x: 16.6, w: 15.5, n: 3, h: 0.5, out: 4.6 },
    { t: 'ivy', mass: 0, edge: 4, x: 29.8, w: 10.6, h: 7.6, thick: 0.2, seed: 3 },
    {
      t: 'portico',
      mass: 1,
      edge: 4,
      x: 5.5,
      w: 6.4,
      depth: 1.4,
      h: 5.4,
      n: 4,
      r: 0.28,
      order: 'ionic',
      ped: 1.4,
      color: 'e6e1d3'
    },
    { t: 'chimneys', at: [[-20,3,13.4,1.6,0.8],[-14,-5,13.6,1.6,0.8],[1,-4,13.6,1.6,0.8],[8,8,12.8,1.4,0.8]] }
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
