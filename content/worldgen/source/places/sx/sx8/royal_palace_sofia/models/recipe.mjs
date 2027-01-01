// Royal Palace (Sofia): The former palace of the Bulgarian kings, now the National Art Gallery and the Ethnographic Museum: a long pale yellow building with slate mansard roofs, a taller west pavilion and a central entrance under a square dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_palace_sofia',
  title: 'Royal Palace (Sofia)',
  anchor: [23.3272017,42.6963728],
  heading: 38,
  description: 'The former palace of the Bulgarian kings, now the National Art Gallery and the Ethnographic Museum: a long pale yellow building with slate mansard roofs, a taller west pavilion and a central entrance under a square dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[1.76,21.55],[1.86,24.54],[8.58,24.58],[8.48,21.6],[35.34,21.77],[35.57,-9.31],[50.88,-9.31],[50.97,-25.25],[16.6,-25.4],[16.51,-9.46],[19.49,-9.57],[19.35,-3.33],[-2.2,-3.48],[-2.3,2.45],[-21.05,2.34],[-21.19,-4.25],[-50.73,-4.28],[-50.75,21.36]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'ebcf9f', trim: 'f4ecd8', roof: '4d5157', base: 'bdb3a0', glass: '39424a', door: '5b4030', gold: '8a8f94' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [6.2,6.4],
      face: {
        style: 'classical',
        bay: 3.5,
        w: 1.35,
        h: 0.46,
        lights: [2,3],
        surround: 'flat',
        rows: { "1": { surround: 'pediment', h: 0.5 } }
      },
      base: { h: 1.4, out: 0.14 },
      courses: true,
      cornice: 'classical',
      dentils: true,
      pilasters: { bay: 10.5, w: 0.8, d: 0.16, y: 6.4 },
      roof: { type: 'mansard', lower: 1.5, lowerRise: 2, upper: 6, over: 0.3 }
    },
    {
      of: { rect: [-37.6,8.6,26.6,26,0] },
      h: 14.8,
      floors: [6.2,8.6],
      face: {
        style: 'classical',
        bay: 4.3,
        w: 1.4,
        h: 0.44,
        lights: [2,3],
        surround: 'flat',
        rows: { "1": { head: 'round', surround: 'arch', w: 1.6, h: 0.56 } }
      },
      faces: { "3": 'blank' },
      base: { h: 1.4, out: 0.16 },
      courses: true,
      quoins: true,
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: true,
      roof: { type: 'mansard', lower: 2.6, lowerRise: 4.8, upper: 7, over: 0.4, crest: true }
    },
    {
      of: { rect: [33.8,-17.4,34.6,16.1,0] },
      h: 14.8,
      floors: [6.2,5.2,3.4],
      face: {
        style: 'classical',
        bay: 3.8,
        w: 1.35,
        h: 0.46,
        lights: [2,3],
        surround: 'flat',
        rows: { "1": { head: 'round', surround: 'arch', h: 0.6 }, "2": { h: 0.5, surround: 'flat' } }
      },
      base: { h: 1.4, out: 0.16 },
      courses: true,
      quoins: true,
      cornice: 'classical',
      corniceScale: 1.2,
      dentils: true,
      roof: { type: 'mansard', lower: 2.6, lowerRise: 4.8, upper: 7, over: 0.4, crest: true }
    },
    {
      of: { rect: [-20.4,20.6,7.4,3.2,0] },
      h: 15.2,
      floors: [6.2,9],
      face: {
        style: 'classical',
        bay: 99,
        w: 2.4,
        h: 0.44,
        lights: [2,3],
        surround: 'flat',
        rows: { "1": { head: 'round', surround: 'arch', w: 2.5, h: 0.56 } }
      },
      base: { h: 1.4, out: 0.16 },
      courses: true,
      quoins: true,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [5.2,20.6,8.2,7.8,0] },
      h: 14.4,
      floors: [6.2,8.2],
      face: {
        style: 'classical',
        bay: 99,
        w: 2.4,
        h: 0.44,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": 'blank', "1": { head: 'round', surround: 'arch', w: 2.6, h: 0.56 } }
      },
      base: { h: 1.4, out: 0.16 },
      courses: true,
      quoins: true,
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.7, lowerRise: 4.6, upper: 16, over: 0.3 }
    },
    {
      of: { rect: [33.4,20.6,4.4,3,0] },
      h: 13.4,
      floors: [6.2,7.2],
      face: {
        style: 'classical',
        bay: 99,
        w: 1.4,
        h: 0.44,
        lights: [2,3],
        surround: 'flat',
        rows: { "1": { head: 'round', surround: 'arch', w: 1.6, h: 0.56 } }
      },
      base: { h: 1.4, out: 0.16 },
      courses: true,
      quoins: true,
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 3, x: 7.8, y: 7.2, w: 2.7, h: 6, head: 'round', lights: [3,4] },
    { t: 'window', mass: 1, edge: 3, x: 13, y: 7.2, w: 2.7, h: 6, head: 'round', lights: [3,4] },
    { t: 'window', mass: 1, edge: 3, x: 18.2, y: 7.2, w: 2.7, h: 6, head: 'round', lights: [3,4] },
    { t: 'window', mass: 1, edge: 3, x: 7.8, y: 2.2, w: 1.7, h: 2.9, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 1, edge: 3, x: 13, y: 2.2, w: 1.7, h: 2.9, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 1, edge: 3, x: 18.2, y: 2.2, w: 1.7, h: 2.9, head: 'flat', lights: [2,3] },
    { near: 1, t: 'relief', mass: 1, edge: 3, x: 5.2, y: 6.4, w: 0.95, h: 7.5, d: 0.5, color: 'f4ecd8' },
    { near: 1, t: 'relief', mass: 1, edge: 3, x: 10.4, y: 6.4, w: 0.95, h: 7.5, d: 0.5, color: 'f4ecd8' },
    { near: 1, t: 'relief', mass: 1, edge: 3, x: 15.6, y: 6.4, w: 0.95, h: 7.5, d: 0.5, color: 'f4ecd8' },
    { near: 1, t: 'relief', mass: 1, edge: 3, x: 20.8, y: 6.4, w: 0.95, h: 7.5, d: 0.5, color: 'f4ecd8' },
    {
      t: 'front',
      mass: 1,
      edge: 3,
      shape: 'baroque',
      w: 12,
      h: 5.2,
      thick: 0.8,
      finial: 'ball',
      urns: [-1,1],
      holes: [{"y":1,"w":1.6,"h":2}]
    },
    {
      t: 'front',
      near: 1,
      mass: 1,
      edge: 0,
      u: 0.3,
      shape: 'arch',
      w: 4.4,
      h: 3,
      thick: 0.7,
      urns: [-1,1],
      holes: [{"y":0.5,"w":1.2,"h":1.5}]
    },
    {
      t: 'front',
      mass: 3,
      edge: 0,
      shape: 'baroque',
      w: 7.2,
      h: 4.4,
      thick: 0.8,
      finial: 'ball',
      urns: [-1,1],
      holes: [{"y":0.8,"w":1.6,"h":1.9}]
    },
    { t: 'front', near: 1, mass: 4, edge: 0, shape: 'arch', w: 6.4, h: 2.4, thick: 0.7, urns: [-1,1] },
    { t: 'front', near: 1, mass: 5, edge: 0, shape: 'arch', w: 4, h: 2, thick: 0.6, urns: [-1,1] },
    { t: 'dormers', near: 1, mass: 1, edges: [0,2,3], bay: 5.4, w: 1.5, h: 1.6, in: 0.5, roof: 'round' },
    { t: 'dormers', near: 1, mass: 2, edges: [0,1,2,3], bay: 5.4, w: 1.5, h: 1.6, in: 0.5, roof: 'round' },
    { t: 'dormers', near: 1, mass: 0, edges: [17,3], bay: 7, w: 1.3, h: 0.9, in: 0.4, roof: 'round' },
    {
      t: 'chimneys',
      color: 'f4ecd8',
      at: [[-42,5.2,24.6,1.7,1.3],[-33.4,5.2,24,1.7,1.3],[-8,8,17.4,1.6,1],[15,8,17.4,1.6,1],[24,10,17.4,1.6,1],[26,-18,24,1.7,1.2],[42,-18,24,1.7,1.2]]
    },
    { t: 'door', mass: 4, edge: 0, y: 1.6, w: 2.2, h: 3.8, head: 'round' },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      color: 'c9c0ae',
      at: [[5.2,0,26.6,7.6,1.6,4.2,0],[9.2,0,26.8,0.5,1.34,3,0],[1.2,0,26.8,0.5,1.34,3,0],[9.7,0,26.8,0.5,1.06,3,0],[0.7,0,26.8,0.5,1.06,3,0],[10.2,0,26.8,0.5,0.78,3,0],[0.2,0,26.8,0.5,0.78,3,0],[10.7,0,26.8,0.5,0.5,3,0],[-0.3,0,26.8,0.5,0.5,3,0],[11.2,0,26.8,0.5,0.22,3,0],[-0.8,0,26.8,0.5,0.22,3,0]]
    },
    { t: 'box', slot: 'trim', color: '4a4d4f', at: [5.2,6,26.7], size: [8,0.4,4.6] },
    {
      t: 'rods',
      near: 1,
      color: '3f4345',
      lines: [
        [[1.6,1.6,28.6],[1.6,6,28.6],0.13],
        [[3.9,1.6,28.6],[3.9,6,28.6],0.13],
        [[6.5,1.6,28.6],[6.5,6,28.6],0.13],
        [[8.8,1.6,28.6],[8.8,6,28.6],0.13],
        [[1.4,7.4,28.8],[9,7.4,28.8],0.07],
        [[1.4,7.4,28.8],[1.4,7.4,24.6],0.07],
        [[9,7.4,28.8],[9,7.4,24.6],0.07],
        [[1.4,6.4,28.8],[1.4,7.4,28.8],0.04],
        [[2.35,6.4,28.8],[2.35,7.4,28.8],0.04],
        [[3.3,6.4,28.8],[3.3,7.4,28.8],0.04],
        [[4.25,6.4,28.8],[4.25,7.4,28.8],0.04],
        [[5.2,6.4,28.8],[5.2,7.4,28.8],0.04],
        [[6.15,6.4,28.8],[6.15,7.4,28.8],0.04],
        [[7.1,6.4,28.8],[7.1,7.4,28.8],0.04],
        [[8.05,6.4,28.8],[8.05,7.4,28.8],0.04],
        [[9,6.4,28.8],[9,7.4,28.8],0.04]
      ]
    },
    { t: 'flag', at: [5.2,19.6,19.4], h: 9 }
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
