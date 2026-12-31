// Grand Post Office: Main post office of 1909 in the First Turkish National style: a long marble front with pointed arches, tiled friezes and giant columns between two domed corner pavilions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grand_post_office',
  title: 'Grand Post Office',
  anchor: [28.97404859,41.01440767],
  heading: 33.024,
  description: 'Main post office of 1909 in the First Turkish National style: a long marble front with pointed arches, tiled friezes and giant columns between two domed corner pavilions.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-24.19,13.32],[-24.49,17],[-19.92,21.56],[-15.24,22.55],[14.57,21.7],[22.28,19.91],[23.91,14.56],[47.04,12.96],[46.24,-20.11],[37.89,-22.21],[-11.3,-21.4],[-11.09,-23.15],[-34.83,-23.3],[-35.02,-17.8],[-39.9,-17.05],[-40.16,-10.43],[-47.8,-9.77],[-46.81,12.43]]
    }
  ],
  parts: [],
  ground: {
    x: -52.5,
    z: -32.1,
    step: 6,
    nx: 19,
    h: [-2.5,-2.4,-2.3,-2.3,-2.3,-2.3,-2.4,-2.5,-2.6,-2.7,-2.7,-2.7,-2.7,-2.6,-2.6,-2.5,-2.4,-2.4,-2.4,-2.2,-2,-2,-2,-2,-1.9,-2,-2.1,-2.3,-2.4,-2.4,-2.4,-2.4,-2.4,-2.4,-2.4,-2.3,-2.3,-2.2,-1.7,-1.7,-1.6,-1.6,-1.5,-1.5,-1.6,-1.6,-1.8,-1.9,-2,-2.1,-2.1,-2.1,-2.1,-2.2,-2.1,-2.1,-2,-1.2,-1.2,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.3,-1.4,-1.6,-1.7,-1.8,-1.8,-1.9,-1.9,-1.9,-1.8,-1.8,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.5,-0.6,-0.7,-0.9,-1.1,-1.3,-1.4,-1.5,-1.5,-1.5,-1.6,-1.6,-1.6,0.1,0.1,0,0.1,0.2,0.2,0.1,0,-0.1,-0.3,-0.5,-0.8,-0.9,-1,-1.1,-1.1,-1.2,-1.3,-1.3,0.8,0.8,0.8,0.9,0.9,0.9,0.8,0.7,0.5,0.4,0.1,-0.2,-0.4,-0.5,-0.6,-0.8,-0.8,-0.9,-1,1.6,1.6,1.7,1.7,1.7,1.6,1.5,1.4,1.2,1,0.7,0.5,0.2,0,-0.1,-0.3,-0.4,-0.5,-0.6,2.6,2.5,2.5,2.5,2.5,2.4,2.3,2.1,1.9,1.6,1.4,1.1,0.8,0.6,0.4,0.2,0,-0.1,-0.2,3.5,3.4,3.4,3.4,3.3,3.2,3,2.8,2.5,2.3,2,1.7,1.4,1.2,0.9,0.7,0.5,0.4,0.3,4.4,4.4,4.3,4.2,4.1,4,3.8,3.5,3.2,2.9,2.6,2.3,2,1.7,1.5,1.2,1,0.9,0.8]
  }
};

const design = {
  front: 9,
  tone: { wall: 'cbc6bb', trim: 'd9d4ca', roof: '7b7f82', base: 'b3aa9d', glass: '3c474d', door: '3f322a', gold: '8f8a72' },
  mat: { wall: 'stone_limestone', trim: 'stone_marble', roof: 'metal_standing_seam', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 17.2,
      floors: [4.4,4.2,4.4,4.2],
      face: {
        bay: 4.4,
        w: 1.5,
        h: 0.58,
        lights: [2,3],
        surround: 'flat',
        rows: { "3": { head: 'pointed', surround: 'arch', h: 0.6 } }
      },
      base: { h: 1.4, out: 0.16 },
      courses: [2],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [33.4,-17.5,8.8,9.8,-0.9] },
      h: 20.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.16 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-20.6,-18.75,8.8,9.8,0.4] },
      h: 20.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.16 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [7.2,-17.4,36.4,9.6,-0.9] },
      h: 17.6,
      floors: [9,4.4,4.2],
      face: 'blank',
      faces: {
        "2": {
          bay: 5.15,
          w: 3.5,
          h: 0.62,
          lights: [3,2],
          surround: 'flat',
          rows: {
            "0": {
              n: 7,
              w: 3.4,
              h: 6.2,
              sillAt: 0.09,
              head: 'pointed',
              lights: [4,5],
              surround: 'none',
              sill: false,
              frame: '4a3a30'
            },
            "1": { n: 7 },
            "2": { n: 21, w: 1, h: 0.6, head: 'pointed', lights: [1,2], surround: 'none' }
          }
        }
      },
      cornice: 'classical',
      corniceScale: 1.3,
      corniceColor: 'd9d4ca',
      pilasters: { bay: 5.04, w: 0.8, d: 0.42, y: 9.2, under: 0.7, edges: [2] },
      base: false,
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [0,0,44,16,0] },
      y: 17.2,
      h: 1.6,
      floors: 1,
      face: { style: 'ribbon', h: 0.6 },
      roof: { type: 'hip', pitch: 22, color: '9aa7ad' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 3,
      edge: 2,
      depth: 0.75,
      thick: 0.6,
      h: 8.9,
      open: 7.2,
      bay: 5.1,
      n: 7,
      w: 3.8,
      head: 'pointed',
      roof: 0,
      color: 'd9d4ca',
      keystone: false
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '4d8a8f',
      at: [[22.41,8.02,-23.22,3.3,0.62,0.16,-0.9],[17.321,8.02,-23.14,3.3,0.62,0.16,-0.9],[12.232,8.02,-23.06,3.3,0.62,0.16,-0.9],[7.142,8.02,-22.98,3.3,0.62,0.16,-0.9],[2.053,8.02,-22.9,3.3,0.62,0.16,-0.9],[-3.036,8.02,-22.82,3.3,0.62,0.16,-0.9],[-8.126,8.02,-22.74,3.3,0.62,0.16,-0.9]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: '4d8a8f',
      at: [[22.422,16.15,-22.5,3.7,0.5,0.14,-0.9],[17.332,16.15,-22.42,3.7,0.5,0.14,-0.9],[12.243,16.15,-22.34,3.7,0.5,0.14,-0.9],[7.154,16.15,-22.26,3.7,0.5,0.14,-0.9],[2.064,16.15,-22.18,3.7,0.5,0.14,-0.9],[-3.025,16.15,-22.1,3.7,0.5,0.14,-0.9],[-8.114,16.15,-22.02,3.7,0.5,0.14,-0.9]]
    },
    {
      t: 'front',
      mass: 1,
      edge: 2,
      y: 20.4,
      w: 7.2,
      h: 2.9,
      thick: 0.9,
      shape: [[0,1],[0.2,0.95],[0.36,0.8],[0.46,0.6],[0.52,0.42],[0.72,0.36],[0.8,0.12],[1,0.1]],
      holes: [{"x":0,"y":0.7,"w":1.2,"h":1.2}]
    },
    { t: 'window', mass: 1, edge: 2, y: 10, w: 3.6, h: 8.2, head: 'pointed', lights: [3,5], d: 0.05 },
    { t: 'relief', mass: 1, edge: 2, y: 13.2, w: 3.8, h: 0.5, d: 0.3, color: 'd9d4ca' },
    { t: 'balcony', mass: 1, edge: 2, y: 9.6, w: 5.4, depth: 1.1, rail: 'd9d4ca' },
    { t: 'door', mass: 1, edge: 2, y: 1.4, w: 2.4, h: 5, head: 'pointed' },
    { t: 'relief', mass: 1, edge: 2, y: 7.3, w: 3, h: 0.9, d: 0.12, color: '4d8a8f', near: 2 },
    { t: 'steps', mass: 1, edge: 2, n: 8, w: 5, h: 1.4, out: 1.6 },
    { t: 'rose', mass: 1, edge: 1, y: 19, r: 0.6, petals: 0, near: 2 },
    { t: 'rose', mass: 1, edge: 3, y: 19, r: 0.6, petals: 0, near: 2 },
    {
      t: 'front',
      mass: 2,
      edge: 2,
      y: 20.4,
      w: 7.2,
      h: 2.9,
      thick: 0.9,
      shape: [[0,1],[0.2,0.95],[0.36,0.8],[0.46,0.6],[0.52,0.42],[0.72,0.36],[0.8,0.12],[1,0.1]],
      holes: [{"x":0,"y":0.7,"w":1.2,"h":1.2}]
    },
    { t: 'window', mass: 2, edge: 2, y: 10, w: 3.6, h: 8.2, head: 'pointed', lights: [3,5], d: 0.05 },
    { t: 'relief', mass: 2, edge: 2, y: 13.2, w: 3.8, h: 0.5, d: 0.3, color: 'd9d4ca' },
    { t: 'balcony', mass: 2, edge: 2, y: 9.6, w: 5.4, depth: 1.1, rail: 'd9d4ca' },
    { t: 'door', mass: 2, edge: 2, y: 1.4, w: 2.4, h: 5, head: 'pointed' },
    { t: 'relief', mass: 2, edge: 2, y: 7.3, w: 3, h: 0.9, d: 0.12, color: '4d8a8f', near: 2 },
    { t: 'steps', mass: 2, edge: 2, n: 8, w: 5, h: 1.4, out: 1.6 },
    { t: 'rose', mass: 2, edge: 1, y: 19, r: 0.6, petals: 0, near: 2 },
    { t: 'rose', mass: 2, edge: 3, y: 19, r: 0.6, petals: 0, near: 2 },
    {
      t: 'dome',
      at: [33.4,-18],
      y: 20.4,
      r: 3.2,
      n: 8,
      drum: 2.2,
      rise: 2.9,
      wins: 8,
      ribs: 8,
      dome: 'a9adae',
      ribColor: '9b9fa1',
      finial: 'crescent',
      finialH: 1.8
    },
    {
      t: 'dome',
      at: [-20.6,-19.2],
      y: 20.4,
      r: 3.2,
      n: 8,
      drum: 2.2,
      rise: 2.9,
      wins: 8,
      ribs: 8,
      dome: 'a9adae',
      ribColor: '9b9fa1',
      finial: 'crescent',
      finialH: 1.8
    },
    { t: 'steps', mass: 3, edge: 2, n: 7, w: 26, h: 1.2, out: 3 },
    { near: 2, t: 'flag', at: [7,6.6,-24.4], h: 1.6, color: 'c8202c' }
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
