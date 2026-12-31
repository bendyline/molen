// Hillsborough Castle: Hillsborough Castle: a long two-storey Georgian house of warm sandstone with slate roofs, a pedimented giant portico to the garden and a flat colonnaded portico to the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hillsborough_castle',
  title: 'Hillsborough Castle',
  anchor: [-6.0857191,54.4613617],
  heading: 277,
  description: 'Hillsborough Castle: a long two-storey Georgian house of warm sandstone with slate roofs, a pedimented giant portico to the garden and a flat colonnaded portico to the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -52.7,
    z: -46.7,
    step: 6,
    nx: 19,
    h: [3.1,3,2.8,2.5,2.3,1.9,1.5,0.9,0.3,-0.4,-1.2,-2,-2.8,-3.5,-4.3,-5,-5.6,-6.1,-6.3,3.3,3.2,3,2.7,2.4,2,1.6,1,0.4,-0.3,-1.1,-2,-2.8,-3.5,-4.3,-5,-5.6,-6.1,-6.3,3.5,3.3,3.1,2.9,2.6,2.1,1.7,1.1,0.5,-0.3,-1.1,-2,-2.8,-3.5,-4.2,-4.9,-5.5,-6,-6.2,3.7,3.5,3.3,3,2.6,2.2,1.7,1.1,0.5,-0.3,-1.1,-1.9,-2.8,-3.5,-4.2,-4.9,-5.4,-5.9,-6.2,3.8,3.6,3.4,3.1,2.7,2.3,1.8,1.2,0.5,-0.3,-1.1,-1.9,-2.7,-3.4,-4.2,-4.8,-5.4,-5.8,-6.1,3.9,3.7,3.5,3.2,2.8,2.3,1.8,1.2,0.5,-0.2,-1,-1.8,-2.6,-3.3,-4.1,-4.7,-5.3,-5.7,-6.1,4,3.8,3.5,3.2,2.8,2.4,1.9,1.3,0.6,-0.2,-0.9,-1.7,-2.5,-3.3,-4,-4.6,-5.2,-5.6,-5.9,4.1,3.9,3.6,3.3,2.9,2.4,1.9,1.3,0.6,-0.2,-0.9,-1.7,-2.4,-3.2,-3.9,-4.5,-5,-5.4,-5.8,4.1,3.9,3.6,3.3,2.9,2.5,1.9,1.3,0.6,-0.2,-0.9,-1.6,-2.3,-3,-3.7,-4.2,-4.7,-5.1,-5.5,4.1,4,3.7,3.3,2.9,2.4,1.8,1.2,0.5,-0.1,-0.8,-1.5,-2.2,-2.9,-3.5,-4,-4.4,-4.8,-5.1,4.1,4,3.7,3.3,2.8,2.3,1.8,1.2,0.5,-0.1,-0.8,-1.5,-2.1,-2.7,-3.2,-3.7,-4.1,-4.4,-4.6,4.1,4,3.7,3.3,2.8,2.3,1.7,1.2,0.5,-0.1,-0.8,-1.5,-2,-2.6,-3.1,-3.5,-3.8,-4.1,-4.3,4.2,3.9,3.6,3.2,2.8,2.3,1.7,1.1,0.4,-0.2,-0.9,-1.5,-2,-2.4,-2.9,-3.2,-3.5,-3.7,-3.9,4.2,3.9,3.6,3.1,2.7,2.2,1.6,0.9,0.3,-0.3,-0.9,-1.5,-1.9,-2.4,-2.7,-3.1,-3.3,-3.5,-3.7,4.2,3.9,3.6,3.1,2.5,2,1.5,0.8,0.2,-0.4,-1,-1.5,-2,-2.4,-2.7,-3,-3.2,-3.3,-3.5,4.1,3.8,3.4,2.9,2.4,1.8,1.3,0.7,0.1,-0.5,-1.1,-1.6,-2,-2.4,-2.7,-3,-3.2,-3.3,-3.4]
  }
};

const design = {
  tone: { wall: 'b0926a', trim: 'd9c7a4', roof: '5a5f66', base: '8e7a5c', glass: '333b44', door: '3a2a20' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-9,-10.8],[13,-10.8],[13,-36],[-9,-36]] },
      h: 11,
      floors: 2,
      face: {
        bay: 3.8,
        w: 1.5,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        head: 'flat',
        frame: 'f2efe8',
        rows: { "0": { h: 0.66 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.1 }
    },
    {
      of: { ring: [[-36,-13.2],[-8.8,-13.2],[-8.8,-30],[-36,-30]] },
      h: 10,
      floors: 2,
      face: {
        bay: 3.8,
        w: 1.5,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        head: 'flat',
        frame: 'f2efe8',
        rows: { "0": { h: 0.66 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.1 }
    },
    {
      of: { ring: [[-44,-8],[-35,-8],[-35,-36],[-44,-36]] },
      h: 10.6,
      floors: 2,
      face: {
        bay: 3.8,
        w: 1.5,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        head: 'flat',
        frame: 'f2efe8',
        rows: { "0": { h: 0.66 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.1 }
    },
    {
      of: { ring: [[12.8,-26],[35.5,-26],[35.5,-35.2],[12.8,-35.2]] },
      h: 10,
      floors: 2,
      face: {
        bay: 3.8,
        w: 1.5,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        head: 'flat',
        frame: 'f2efe8',
        rows: { "0": { h: 0.66 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.1 }
    },
    {
      of: { ring: [[33,-16.8],[48.2,-16.8],[48.2,-34],[33,-34]] },
      h: 10.6,
      floors: 2,
      face: {
        bay: 3.8,
        w: 1.5,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        head: 'flat',
        frame: 'f2efe8',
        rows: { "0": { h: 0.66 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.1 }
    },
    {
      of: { ring: [[33,-10],[40.3,-10],[40.3,-17],[33,-17]] },
      h: 9,
      floors: 2,
      face: {
        bay: 3.8,
        w: 1.5,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        head: 'flat',
        frame: 'f2efe8',
        rows: { "0": { h: 0.66 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.1 }
    },
    {
      of: { ring: [[-42.5,35.6],[-32.5,35.6],[-32.5,-13],[-42.5,-13]] },
      h: 8.5,
      floors: 2,
      face: {
        bay: 3.8,
        w: 1.5,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        head: 'flat',
        frame: 'f2efe8',
        rows: { "0": { h: 0.66 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.1 }
    },
    {
      of: { ring: [[-47.8,4.7],[-42,4.7],[-42,-3.3],[-47.8,-3.3]] },
      h: 6,
      floors: 2,
      face: {
        bay: 3.8,
        w: 1.5,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        head: 'flat',
        frame: 'f2efe8',
        rows: { "0": { h: 0.66 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.1 }
    },
    {
      of: { ring: [[-33,28.1],[-25.5,28.1],[-25.5,19.3],[-33,19.3]] },
      h: 7,
      floors: 2,
      face: {
        bay: 3.8,
        w: 1.5,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        head: 'flat',
        frame: 'f2efe8',
        rows: { "0": { h: 0.66 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.1 }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 2, w: 13, depth: 3, y: 0.9, h: 8.6, n: 4, r: 0.5, order: 'ionic', ped: 3, back: 0 },
    { t: 'steps', mass: 0, edge: 2, n: 5, w: 13, h: 0.9, out: 5 },
    { t: 'column', at: [-31.1,-10.3], y: 0.6, h: 4.8, r: 0.34, order: 'doric', color: 'd9c7a4' },
    { t: 'column', at: [-29.7,-10.3], y: 0.6, h: 4.8, r: 0.34, order: 'doric', color: 'd9c7a4' },
    { t: 'column', at: [-24.9,-10.3], y: 0.6, h: 4.8, r: 0.34, order: 'doric', color: 'd9c7a4' },
    { t: 'column', at: [-23.5,-10.3], y: 0.6, h: 4.8, r: 0.34, order: 'doric', color: 'd9c7a4' },
    { t: 'column', at: [-17.5,-10.3], y: 0.6, h: 4.8, r: 0.34, order: 'doric', color: 'd9c7a4' },
    { t: 'column', at: [-16.1,-10.3], y: 0.6, h: 4.8, r: 0.34, order: 'doric', color: 'd9c7a4' },
    { t: 'column', at: [-11.3,-10.3], y: 0.6, h: 4.8, r: 0.34, order: 'doric', color: 'd9c7a4' },
    { t: 'column', at: [-9.9,-10.3], y: 0.6, h: 4.8, r: 0.34, order: 'doric', color: 'd9c7a4' },
    { t: 'box', at: [-20.5,5.4,-11.7], size: [23.4,0.9,3.4], color: 'd9c7a4', slot: 'trim' },
    { t: 'box', at: [-20.5,6.3,-11.7], size: [23.8,0.25,3.8], color: 'd9c7a4', slot: 'trim' },
    { t: 'box', at: [-20.5,0,-11], size: [23.4,0.6,4.4], color: 'b8ab90', slot: 'base' },
    { t: 'door', mass: 1, edge: 0, w: 2, h: 3.6, y: 0.6 },
    {
      t: 'chimneys',
      at: [[-30,-22,15,3,1],[-18,-22,15,3,1],[-6,-23,16,1,3],[10,-23,16,1,3],[22,-31,15,3,1],[40,-26,15.5,3,1],[-38,8,13,1,3],[-38,26,13,1,3]],
      color: 'a08862'
    },
    { t: 'balustrade', mass: 0, edges: [2], kind: 'stone' },
    { t: 'flag', at: [2,13,-23], h: 7, color: 'b8313a' }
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
