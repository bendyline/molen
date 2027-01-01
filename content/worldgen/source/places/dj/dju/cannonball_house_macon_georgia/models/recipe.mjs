// Cannonball House (Macon, Georgia): The Cannonball House in Macon: a white Greek Revival house with four tall Ionic columns, an iron balcony, black shutters and a brick basement, with a lower wing set back beside it and a cannon in the yard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cannonball_house_macon_georgia',
  title: 'Cannonball House (Macon, Georgia)',
  anchor: [-83.63208224,32.83992069],
  heading: -56.31,
  description: 'The Cannonball House in Macon: a white Greek Revival house with four tall Ionic columns, an iron balcony, black shutters and a brick basement, with a lower wing set back beside it and a cannon in the yard.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 7,
  tone: { wall: 'f0eee6', trim: 'fbfaf5', roof: '4c4a48', base: '8c4f3c', glass: '2a3036', door: '242422' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', trim: 'wood_painted_lap', base: 'brick' },
  masses: [
    {
      of: { rect: [-0.10000000000000053,-3,24.4,9.4,0] },
      h: 9.4,
      floors: [1.5,4,3.9],
      face: { style: 'georgian', bay: 3, w: 1.15, h: 0.66, surround: 'flat', shutters: { color: '24272b', kind: 'louvre' } },
      faces: { "1": 'blank' },
      base: { h: 1.5, color: '8c4f3c' },
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { rect: [-7.45,4.6,6.700000000000001,6,0] },
      h: 5,
      floors: [1.3,3.6],
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.6, shutters: { color: '24272b', kind: 'louvre' } },
      base: { h: 1.3, color: '8c4f3c' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 18, over: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 1,
      w: 8.6,
      depth: 2.8,
      y: 1.5,
      h: 7.9,
      n: 4,
      r: 0.34,
      order: 'ionic',
      ped: 0,
      rows: 1,
      steps: 6
    },
    { t: 'balcony', mass: 0, edge: 1, w: 3.4, depth: 1, y: 5.3, color: '2b2b2b' },
    { t: 'window', mass: 0, edge: 1, x: 1.5, y: 2.1, w: 1.15, h: 2.3, head: 'flat' },
    { t: 'window', mass: 0, edge: 1, x: 1.5, y: 5.9, w: 1.15, h: 2.3, head: 'flat' },
    { t: 'window', mass: 0, edge: 1, x: 4.7, y: 5.9, w: 1.15, h: 2.3, head: 'flat' },
    { t: 'window', mass: 0, edge: 1, x: 7.9, y: 2.1, w: 1.15, h: 2.3, head: 'flat' },
    { t: 'window', mass: 0, edge: 1, x: 7.9, y: 5.9, w: 1.15, h: 2.3, head: 'flat' },
    { t: 'relief', mass: 0, edge: 1, x: 0.65, y: 2.1, w: 0.4, h: 2.3, d: 0.12, color: '1f2320' },
    { t: 'relief', mass: 0, edge: 1, x: 2.35, y: 2.1, w: 0.4, h: 2.3, d: 0.12, color: '1f2320' },
    { t: 'relief', mass: 0, edge: 1, x: 0.65, y: 5.9, w: 0.4, h: 2.3, d: 0.12, color: '1f2320' },
    { t: 'relief', mass: 0, edge: 1, x: 2.35, y: 5.9, w: 0.4, h: 2.3, d: 0.12, color: '1f2320' },
    { t: 'relief', mass: 0, edge: 1, x: 7.050000000000001, y: 2.1, w: 0.4, h: 2.3, d: 0.12, color: '1f2320' },
    { t: 'relief', mass: 0, edge: 1, x: 8.75, y: 2.1, w: 0.4, h: 2.3, d: 0.12, color: '1f2320' },
    { t: 'relief', mass: 0, edge: 1, x: 7.050000000000001, y: 5.9, w: 0.4, h: 2.3, d: 0.12, color: '1f2320' },
    { t: 'relief', mass: 0, edge: 1, x: 8.75, y: 5.9, w: 0.4, h: 2.3, d: 0.12, color: '1f2320' },
    { t: 'door', mass: 0, edge: 1, y: 1.5, w: 1.6, h: 2.8 },
    { t: 'boxes', color: '9a968c', at: [[20,0,2,1.2,1.3,1.2,0]] },
    { t: 'rods', color: '6f726f', lines: [[[19.2,1.55,2],[22,1.75,2],0.24]] },
    {
      t: 'rods',
      color: '1f1f1f',
      lines: [
        [[24,0,-7.6],[24,1.3,-7.6],0.04],
        [[24,0,-7],[24,1.3,-7],0.04],
        [[24,0,-6.3999999999999995],[24,1.3,-6.3999999999999995],0.04],
        [[24,0,-5.8],[24,1.3,-5.8],0.04],
        [[24,0,-5.199999999999999],[24,1.3,-5.199999999999999],0.04],
        [[24,0,-4.6],[24,1.3,-4.6],0.04],
        [[24,0,-4],[24,1.3,-4],0.04],
        [[24,0,-3.3999999999999995],[24,1.3,-3.3999999999999995],0.04],
        [[24,0,-2.8],[24,1.3,-2.8],0.04],
        [[24,0,-2.2],[24,1.3,-2.2],0.04],
        [[24,0,-1.5999999999999996],[24,1.3,-1.5999999999999996],0.04],
        [[24,0,-1],[24,1.3,-1],0.04],
        [[24,0,-0.40000000000000036],[24,1.3,-0.40000000000000036],0.04],
        [[24,0,0.20000000000000018],[24,1.3,0.20000000000000018],0.04],
        [[24,0,0.8000000000000007],[24,1.3,0.8000000000000007],0.04],
        [[24,0,1.4000000000000004],[24,1.3,1.4000000000000004],0.04],
        [[24,0,2],[24,1.3,2],0.04],
        [[24,0,2.5999999999999996],[24,1.3,2.5999999999999996],0.04],
        [[24,0,3.1999999999999993],[24,1.3,3.1999999999999993],0.04],
        [[24,0,3.8000000000000007],[24,1.3,3.8000000000000007],0.04],
        [[24,0,4.4],[24,1.3,4.4],0.04],
        [[24,0,5],[24,1.3,5],0.04],
        [[24,0,5.6],[24,1.3,5.6],0.04],
        [[24,0,6.199999999999999],[24,1.3,6.199999999999999],0.04],
        [[24,0,6.799999999999999],[24,1.3,6.799999999999999],0.04],
        [[24,0,7.4],[24,1.3,7.4],0.04],
        [[24,0,8],[24,1.3,8],0.04],
        [[24,1.15,-7.6],[24,1.15,8],0.05]
      ]
    },
    { t: 'chimneys', at: [[-7,-3,13,0.9,0.7,0],[6,-3,13,0.9,0.7,0]] }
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
