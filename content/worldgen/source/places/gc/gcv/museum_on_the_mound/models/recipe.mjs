// Museum on the Mound: The Bank of Scotland's head office on the Mound in Edinburgh, which contains the museum: a sandstone palace front with a green copper dome, a gilded figure and two small domed towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_on_the_mound',
  title: 'Museum on the Mound',
  anchor: [-3.19300392,55.95025557],
  heading: -9.462,
  description: 'The Bank of Scotland\'s head office on the Mound in Edinburgh, which contains the museum: a sandstone palace front with a green copper dome, a gilded figure and two small domed towers.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -40.8,
    z: -29,
    step: 6,
    nx: 15,
    h: [-3.4,-3.7,-4,-4.4,-4.6,-4.8,-4.8,-4.8,-4.9,-5.1,-5.4,-5.8,-6.2,-6.5,-6.8,-2.2,-2.5,-2.8,-3.1,-3.3,-3.5,-3.6,-3.7,-3.9,-4.1,-4.5,-5,-5.5,-5.9,-6.2,-1,-1.4,-1.6,-1.9,-2.2,-2.4,-2.5,-2.7,-2.9,-3.2,-3.6,-4.2,-4.7,-5.2,-5.6,0.2,-0.2,-0.5,-0.8,-1.1,-1.3,-1.5,-1.7,-2,-2.3,-2.8,-3.3,-3.9,-4.4,-4.8,1.3,0.9,0.6,0.2,-0.1,-0.4,-0.6,-0.8,-1.1,-1.5,-1.9,-2.5,-3,-3.6,-4,2.4,2,1.5,1.2,0.8,0.6,0.3,0.1,-0.2,-0.6,-1,-1.6,-2.2,-2.7,-3.1,3.4,2.9,2.4,2.1,1.7,1.4,1.1,0.9,0.6,0.2,-0.2,-0.8,-1.3,-1.8,-2.1,4.3,3.8,3.3,2.9,2.6,2.2,1.9,1.6,1.3,1,0.6,0.1,-0.3,-0.8,-1.1,5.2,4.6,4.1,3.7,3.4,3,2.6,2.3,2.1,1.8,1.4,1,0.5,0.1,-0.2,6,5.5,4.9,4.5,4.1,3.7,3.4,3.1,2.8,2.6,2.3,1.8,1.4,1,0.7]
  }
};

const design = {
  deg: -1.3,
  tone: {
    wall: 'c7ab7c',
    trim: 'd2b98d',
    roof: '63696b',
    base: 'a88f66',
    glass: '37414a',
    door: '4a3729',
    gold: 'd9a83c',
    roof2: '8fbda6',
    metal: 'd9a83c'
  },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate', base: 'stone_ashlar', roof2: 'metal_copper' },
  masses: [
    {
      of: { rect: [0.27,7.7,51,13,-1.3] },
      h: 13,
      floors: [4.6,4.6,3.6],
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.25,
        h: 0.58,
        lights: [2,2],
        surround: 'pediment',
        rows: {
          "0": { style: 'georgian', bay: 3.4, w: 1.2, h: 0.6, surround: 'none' },
          "2": { style: 'classical', bay: 3.4, w: 1.15, h: 0.48, surround: 'flat' }
        }
      },
      base: { h: 1 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: true,
      roof: { type: 'hip', pitch: 22, over: 0, top: 2.4 }
    },
    {
      of: { rect: [-0.42,-5.39,33,14.8,-1.3] },
      h: 13.4,
      floors: [4.8,5.2,3.2],
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.25,
        h: 0.58,
        lights: [2,2],
        surround: 'pediment',
        rows: {
          "0": { style: 'georgian', bay: 3.4, w: 1.2, h: 0.6, surround: 'none' },
          "2": { style: 'classical', bay: 3.4, w: 1.15, h: 0.48, surround: 'flat' }
        }
      },
      base: { h: 1 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: true,
      roof: { type: 'flat', color: '7a7a74' }
    },
    {
      of: { rect: [-0.45,-6.39,17,16,-1.3] },
      h: 17.6,
      floors: [4.8,8.4,4],
      face: {
        style: 'classical',
        bay: 5.4,
        w: 1.25,
        h: 0.58,
        lights: [2,2],
        surround: 'pediment',
        rows: {
          "0": { style: 'georgian', bay: 5.4, w: 1.3, h: 0.6, surround: 'none' },
          "1": null,
          "2": { style: 'classical', bay: 5.4, w: 1.2, h: 0.55, surround: 'flat' }
        }
      },
      base: { h: 1 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: true,
      roof: { type: 'flat', color: '7a7a74' }
    },
    {
      of: { rect: [-22.28,5.41,6,7,-1.3] },
      h: 13.6,
      floors: [4.6,4.8,3.6],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.25,
        h: 0.58,
        lights: [2,2],
        surround: 'pediment',
        rows: {
          "0": { style: 'georgian', bay: 3.4, w: 1.2, h: 0.6, surround: 'none' },
          "2": { style: 'classical', bay: 3.4, w: 1.15, h: 0.48, surround: 'flat' }
        }
      },
      base: { h: 1 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [22.69,3.89,6,7.2,-1.3] },
      h: 13.6,
      floors: [4.6,4.8,3.6],
      face: {
        style: 'classical',
        bay: 3,
        w: 1.25,
        h: 0.58,
        lights: [2,2],
        surround: 'pediment',
        rows: {
          "0": { style: 'georgian', bay: 3.4, w: 1.2, h: 0.6, surround: 'none' },
          "2": { style: 'classical', bay: 3.4, w: 1.15, h: 0.48, surround: 'flat' }
        }
      },
      base: { h: 1 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-0.44,-1.59,5.2,8,21.2] },
      y: 17.4,
      h: 4.4,
      floors: 1,
      face: { style: 'classical', bay: 99, n: 1, w: 1.3, h: 0.6, head: 'round', surround: 'flat' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 2,
      edge: 2,
      x: 3.0999999999999996,
      y: 5.6,
      w: 2.6,
      h: 6.4,
      head: 'round',
      lights: [2,4],
      surround: 'arch'
    },
    { t: 'window', mass: 2, edge: 2, x: 8.5, y: 5.6, w: 2.6, h: 6.4, head: 'round', lights: [2,4], surround: 'arch' },
    { t: 'window', mass: 2, edge: 2, x: 13.9, y: 5.6, w: 2.6, h: 6.4, head: 'round', lights: [2,4], surround: 'arch' },
    { t: 'relief', mass: 2, edge: 2, x: 0.9000000000000004, y: 5, w: 0.85, h: 8, d: 0.42, color: 'd2b98d' },
    { t: 'relief', mass: 2, edge: 2, x: 5.2, y: 5, w: 0.85, h: 8, d: 0.42, color: 'd2b98d' },
    { t: 'relief', mass: 2, edge: 2, x: 6.4, y: 5, w: 0.85, h: 8, d: 0.42, color: 'd2b98d' },
    { t: 'relief', mass: 2, edge: 2, x: 10.6, y: 5, w: 0.85, h: 8, d: 0.42, color: 'd2b98d' },
    { t: 'relief', mass: 2, edge: 2, x: 11.8, y: 5, w: 0.85, h: 8, d: 0.42, color: 'd2b98d' },
    { t: 'relief', mass: 2, edge: 2, x: 16.1, y: 5, w: 0.85, h: 8, d: 0.42, color: 'd2b98d' },
    { t: 'relief', mass: 2, edge: 2, y: 13, w: 16.6, h: 0.9, d: 0.6, color: 'd2b98d' },
    { t: 'relief', mass: 1, edge: 2, x: 31.6, y: 5, w: 0.8, h: 7.6, d: 0.3, color: 'd2b98d', near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 26.4, y: 5, w: 0.8, h: 7.6, d: 0.3, color: 'd2b98d', near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 5.799999999999999, y: 5, w: 0.8, h: 7.6, d: 0.3, color: 'd2b98d', near: 1 },
    { t: 'relief', mass: 1, edge: 2, x: 1.1999999999999993, y: 5, w: 0.8, h: 7.6, d: 0.3, color: 'd2b98d', near: 1 },
    { t: 'gable', mass: 2, edge: 2, w: 7, h: 0.4, rise: 2.4, out: 0.45 },
    { t: 'balustrade', mass: 2, edges: 'all', near: 1 },
    { t: 'balustrade', mass: 1, edges: [1,2,3], near: 1 },
    { t: 'balustrade', mass: 0, edges: [0], near: 2 },
    {
      t: 'dome',
      at: [-0.44,-1.59],
      y: 21.9,
      r: 5,
      n: 16,
      drum: 0.2,
      rise: 6,
      shape: 'dome',
      ribs: 8,
      color: 'd2b98d',
      dome: '8fbda6',
      roofSlot: 'roof2',
      lantern: 3,
      lanternR: 1.1,
      finial: false
    },
    { t: 'relief', mass: 5, edge: 0, y: 4.2, w: 2.2, h: 1.9, d: 0.35, near: 2, color: 'c7ab7c' },
    { t: 'relief', mass: 5, edge: 1, y: 4.2, w: 2.2, h: 1.9, d: 0.35, near: 2, color: 'c7ab7c' },
    { t: 'relief', mass: 5, edge: 2, y: 4.2, w: 2.2, h: 1.9, d: 0.35, near: 2, color: 'c7ab7c' },
    { t: 'relief', mass: 5, edge: 3, y: 4.2, w: 2.2, h: 1.9, d: 0.35, near: 2, color: 'c7ab7c' },
    { t: 'relief', mass: 5, edge: 4, y: 4.2, w: 2.2, h: 1.9, d: 0.35, near: 2, color: 'c7ab7c' },
    { t: 'relief', mass: 5, edge: 5, y: 4.2, w: 2.2, h: 1.9, d: 0.35, near: 2, color: 'c7ab7c' },
    { t: 'relief', mass: 5, edge: 6, y: 4.2, w: 2.2, h: 1.9, d: 0.35, near: 2, color: 'c7ab7c' },
    { t: 'relief', mass: 5, edge: 7, y: 4.2, w: 2.2, h: 1.9, d: 0.35, near: 2, color: 'c7ab7c' },
    { t: 'statue', at: [-0.44,-1.59], y: 31.6, h: 3.4, pedestal: [0.8,0.5], color: 'd9a83c' },
    {
      t: 'tower',
      at: [-22.28,5.41],
      w: 4.6,
      h: 7.6,
      y: 13.2,
      deg: -1.3,
      stages: [1],
      face: 'blank',
      belfry: { n: 1, w: 2, h: 0.66, head: 'round' },
      cornice: 'classical',
      top: 'dome',
      topH: 3.4,
      topSlot: 'base',
      topColor: '8d826a',
      finial: false,
      near: 0
    },
    { t: 'statue', at: [-22.28,5.41], y: 24, h: 2, pedestal: [0.7,0.5], color: '7d7560', near: 1 },
    {
      t: 'tower',
      at: [22.69,3.89],
      w: 4.6,
      h: 7.6,
      y: 13.2,
      deg: -1.3,
      stages: [1],
      face: 'blank',
      belfry: { n: 1, w: 2, h: 0.66, head: 'round' },
      cornice: 'classical',
      top: 'dome',
      topH: 3.4,
      topSlot: 'base',
      topColor: '8d826a',
      finial: false,
      near: 0
    },
    { t: 'statue', at: [22.69,3.89], y: 24, h: 2, pedestal: [0.7,0.5], color: '7d7560', near: 1 },
    { t: 'statue', at: [-7.9,-13.22], y: 18.6, h: 1.9, pedestal: [0.8,0.5], color: '9c8a66', near: 2 },
    { t: 'statue', at: [6.69,-13.56], y: 18.6, h: 1.9, pedestal: [0.8,0.5], color: '9c8a66', near: 2 },
    { t: 'statue', at: [-15.86,-11.24], y: 14.4, h: 1.9, pedestal: [0.8,0.5], color: '9c8a66', near: 2 },
    { t: 'statue', at: [14.73,-11.94], y: 14.4, h: 1.9, pedestal: [0.8,0.5], color: '9c8a66', near: 2 },
    { t: 'flag', at: [-7.65,18.4,-10.83], h: 7, color: '2f5fa8' },
    { t: 'flag', at: [6.55,18.4,-11.15], h: 7, color: '2f5fa8' },
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      x: 25.4,
      w: 7,
      depth: 2.4,
      h: 5,
      n: 4,
      r: 0.32,
      order: 'corinthian',
      ped: 0,
      rail: true,
      color: 'd2b98d'
    },
    { t: 'door', mass: 0, edge: 0, x: 25.4, w: 1.8, h: 3.4, steps: 3, surround: 'flat' },
    { t: 'gable', mass: 0, edge: 0, x: 25.4, w: 8, h: 0.6, rise: 2, out: 0.25, near: 1 },
    {
      t: 'chimneys',
      color: 'b99d70',
      pots: 4,
      at: [[-13.13,-5.7,18.6,1.1,3,-1.3],[12.26,-6.28,18.6,1.1,3,-1.3],[-11.82,8.27,18.4,1.1,3,-1.3],[12.78,7.71,18.4,1.1,3,-1.3]]
    },
    {
      t: 'wall',
      slot: 'base',
      color: 'a88f66',
      path: [[-36.4,-12.6],[-36.2,-14.2],[34.9,-24.6],[35.8,-3]],
      h: 1.4,
      thick: 0.8
    }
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
