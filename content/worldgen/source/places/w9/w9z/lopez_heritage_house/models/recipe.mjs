// Lopez Heritage House: White Beaux Arts mansion (Nelly's Garden) facing a long lawn: two tall floors, a two-tier columned central porch under a curved crest, a balustraded parapet with urns and red oval windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lopez_heritage_house',
  title: 'Lopez Heritage House',
  anchor: [122.56217086,10.71865898],
  heading: 0,
  description: 'White Beaux Arts mansion (Nelly\'s Garden) facing a long lawn: two tall floors, a two-tier columned central porch under a curved crest, a balustraded parapet with urns and red oval windows.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-9.74,1.82],[-10.91,3.29],[-8.27,5.64],[-10.62,8.57],[-6.81,11.8],[-4.17,8.86],[-1.53,11.5],[0.24,9.45],[2.29,10.92],[4.05,8.86],[7.57,12.09],[13.14,5.93],[4.93,-1.7],[7.57,-5.22],[7.86,-6.69],[7.57,-8.15],[6.4,-9.33],[4.64,-9.91],[2.88,-9.62],[1.41,-8.45],[-0.35,-6.39],[-7.39,-12.26],[-12.67,-6.1],[-9.74,-3.75],[-12.38,-0.53]]
    }
  ],
  parts: [],
  ground: {
    x: -21.7,
    z: -17,
    step: 6,
    nx: 8,
    h: [1.1,0.8,0.4,0.1,-0.2,-0.5,-0.8,-1.1,1.2,0.8,0.5,0.2,-0.1,-0.4,-0.7,-1.1,1.2,0.8,0.5,0.2,-0.1,-0.4,-0.7,-1.1,1.2,0.8,0.5,0.2,-0.1,-0.4,-0.7,-1.1,0.9,0.6,0.3,0,-0.3,-0.6,-1,-1.3,0.6,0.3,0,-0.3,-0.7,-1,-1.3,-1.6,0.3,0,-0.3,-0.6,-1,-1.3,-1.6,-2,-0.2,-0.5,-0.8,-1.2,-1.5,-1.8,-2.1,-2.4]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ecebe6', trim: 'f6f4ee', roof: 'a4544a', base: 'cfccc4', glass: '343c46', door: '6a5a48' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', base: 'stone_limestone', trim: 'stucco' },
  masses: [
    {
      of: { rect: [-1.2,7.2,19.6,9,0] },
      h: 10.4,
      floors: [1.2,4.8,4.4],
      face: {
        style: 'arched',
        bay: 3.3,
        w: 1.3,
        h: 0.66,
        surround: 'arch',
        rows: { "0": 'blank', "2": { head: 'flat', h: 0.58, surround: 'lintel' } }
      },
      base: { h: 1.2, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.8, color: '8a8780' }
    },
    {
      of: 'plan',
      y: 0.02,
      h: 8.6,
      floors: [1,3.8,3.8],
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.6, rows: { "0": 'blank', "2": { head: 'flat' } } },
      courses: [2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 14, over: 0.3, top: 1.6 }
    },
    {
      of: { rect: [-14,5.5,6.2,7,0] },
      h: 5.4,
      floors: [1,4.4],
      face: { style: 'georgian', bay: 2.8, w: 1.1, rows: { "0": 'blank' } },
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 6.6,
      depth: 2.2,
      n: 4,
      h: 4.6,
      r: 0.28,
      order: 'ionic',
      ped: 0,
      y: 1.2,
      steps: 0
    },
    { t: 'balustrade', mass: 0, edge: 0, u: 0.5, y: 6.1, d: 2, kind: 'stone' },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-4.2,6.1,13.6,0.5,4.3,0.5,0],[-3.1,6.1,13.6,0.5,4.3,0.5,0],[0.7,6.1,13.6,0.5,4.3,0.5,0],[1.8,6.1,13.6,0.5,4.3,0.5,0],[-1.2,10.4,12.8,6.8,0.6,2.4,0]]
    },
    { t: 'door', mass: 0, edge: 0, y: 1.2, w: 2.2, h: 3.4, head: 'round', surround: 'arch', steps: 0 },
    { t: 'window', mass: 0, edge: 0, y: 6.3, w: 2.2, h: 3.1, head: 'round' },
    { t: 'front', mass: 0, edge: 0, shape: 'arch', w: 7, h: 2.2, y: 11, thick: 0.6, finial: 'ball' },
    { t: 'relief', mass: 0, edge: 0, y: 11.3, w: 3, h: 1.1, d: 0.35, color: 'f6f4ee' },
    { t: 'balustrade', mass: 0, edge: 0, y: 11.2, d: -0.15, kind: 'stone' },
    { t: 'finial', at: [-10.6,11.5], y: 11.2, h: 1.1, color: 'f6f4ee' },
    { t: 'finial', at: [-8,11.5], y: 11.2, h: 1.1, color: 'f6f4ee' },
    { t: 'finial', at: [-5.4,11.5], y: 11.2, h: 1.1, color: 'f6f4ee' },
    { t: 'finial', at: [3,11.5], y: 11.2, h: 1.1, color: 'f6f4ee' },
    { t: 'finial', at: [5.6,11.5], y: 11.2, h: 1.1, color: 'f6f4ee' },
    { t: 'finial', at: [8.2,11.5], y: 11.2, h: 1.1, color: 'f6f4ee' },
    { t: 'relief', mass: 0, edge: 0, u: 0.04, y: 7.3, w: 0.7, h: 1.4, d: 0.12, color: 'a4432f' },
    { t: 'relief', mass: 0, edge: 0, u: 0.96, y: 7.3, w: 0.7, h: 1.4, d: 0.12, color: 'a4432f' },
    { t: 'relief', mass: 0, edge: 0, u: 0.01, y: 1.2, w: 0.6, h: 8.6, d: 0.3, color: 'f6f4ee' },
    { t: 'relief', mass: 0, edge: 0, u: 0.295, y: 1.2, w: 0.6, h: 8.6, d: 0.3, color: 'f6f4ee' },
    { t: 'relief', mass: 0, edge: 0, u: 0.705, y: 1.2, w: 0.6, h: 8.6, d: 0.3, color: 'f6f4ee' },
    { t: 'relief', mass: 0, edge: 0, u: 0.99, y: 1.2, w: 0.6, h: 8.6, d: 0.3, color: 'f6f4ee' },
    { t: 'steps', mass: 0, edge: 0, w: 4, n: 6, h: 1.2, out: 2.2 },
    { t: 'balustrade', edge: 0, mass: 2, y: 5.4, d: -0.15, kind: 'stone' }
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
