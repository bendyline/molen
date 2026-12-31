// Custard Factory: Alfred Bird's custard works in Digbeth, now studios and shops: Devonshire House of 1902 with its red brick and yellow terracotta front on High Street Deritend, and the plain factory ranges behind it round a court, painted in strong colors along Gibb Street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'custard_factory',
  title: 'Custard Factory',
  anchor: [-1.88449496,52.4752],
  heading: -3,
  description: 'Alfred Bird\'s custard works in Digbeth, now studios and shops: Devonshire House of 1902 with its red brick and yellow terracotta front on High Street Deritend, and the plain factory ranges behind it round a court, painted in strong colors along Gibb Street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[19.58,28.31],[56.85,-29.66],[50.32,-33.63],[28.55,-49.16],[-5.82,-36.03],[-28.26,-28.47],[-35.46,-26.47],[-44.96,-22.6],[-54.09,-32.56],[-58.09,-29.3],[-34.52,-2.75],[-21.11,8.88],[-23.42,14.58],[-27.53,20.02],[-32.45,34.15],[-40.16,31.73],[-43.07,38.87],[-18.68,45.98],[17.03,49.12]],
      holes: [[[13.74,-27.18],[3.47,-11.68],[22.08,1.31],[33.12,-14.69]]]
    }
  ],
  parts: []
};

const design = {
  front: 20,
  ground: false,
  tone: { wall: 'e4dcc8', wall2: 'a8482f', trim: 'cfa566', roof: '6b6a66', base: '8b7f70', glass: '3b454b', door: '3f4a40' },
  mat: { wall: 'stucco', wall2: 'brick', trim: 'stone_sandstone', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: 4,
      face: { style: 'mill', bay: 4.2, w: 2.5, h: 0.62, head: 'flat', lights: [4,4], surround: 'none' },
      courtFace: { style: 'mill', bay: 4.2, w: 2.5, h: 0.62, head: 'flat', surround: 'none' },
      cornice: 'band',
      corniceColor: 'd4ccb8',
      roof: { type: 'flat', parapet: 0.8, color: '7c7b77' }
    },
    {
      of: {
        ring: [[-43.1,38.9],[-28.7,43.3],[-18.7,46],[17,49.1],[18.4,34.6],[-16,31.6],[-25.6,29],[-32.5,34.1],[-40.2,31.7]]
      },
      h: 16.8,
      floors: [4.5,4.4,4.1,3.8],
      slot: 'wall2',
      face: {
        style: 'victorian',
        bay: 3,
        w: 1.5,
        h: 0.62,
        head: 'segment',
        lights: [2,3],
        surround: 'arch',
        trim: 'cfa566',
        rows: { "0": { head: 'flat', h: 0.5 } }
      },
      base: { h: 1 },
      courses: true,
      courseColor: 'cfa566',
      cornice: 'classical',
      corniceScale: 0.9,
      corniceColor: 'cfa566',
      roof: { type: 'flat', parapet: 1.1, coping: 'cfa566' }
    },
    {
      of: { ring: [[18.6,34.5],[19.78,28.38],[40.32,-4],[30.8,-10],[10,22.6],[9,33.8]] },
      h: 14.4,
      floors: 4,
      color: 'ead9a6',
      face: { style: 'mill', bay: 3.6, w: 2.3, h: 0.64, head: 'flat', lights: [4,4], surround: 'none' },
      cornice: 'band',
      corniceColor: 'e0b23c',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[40.32,-3.98],[57.04,-29.62],[50.3,-33.6],[33.6,-8.4]] },
      h: 13.4,
      floors: 4,
      color: 'd6588c',
      face: { style: 'mill', bay: 3.6, w: 2.3, h: 0.64, head: 'flat', lights: [4,4], surround: 'none' },
      cornice: 'band',
      corniceColor: 'c44a7c',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-4,-36.4],[28.6,-49.2],[34,-44.8],[27.4,-36],[1,-25.6]] },
      h: 18.6,
      floors: 5,
      color: 'dcd3c4',
      face: { style: 'mill', bay: 4.6, w: 3.2, h: 0.62, head: 'flat', lights: [5,4], surround: 'none', sill: false },
      pilasters: { bay: 4.6, w: 0.5, d: 0.2, slot: 'wall', color: 'dcd3c4', caps: false, under: -0.9 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-34.5,-2.8],[-21.1,8.9],[-23.4,14.6],[-27.5,20],[-30.6,28.6],[-18,30],[-8,8],[-24,-10]] },
      h: 14,
      floors: 4,
      color: 'e9e5da',
      face: { style: 'mill', bay: 3.6, w: 1.3, h: 0.6, head: 'round', lights: [2,3], surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.3, top: 3 }
    },
    {
      of: { ring: [[-54.1,-32.6],[-58.1,-29.3],[-49.5,-19.9],[-34.8,-3.2],[-24.4,-11],[-35.5,-26.5],[-45,-22.6]] },
      h: 9.4,
      floors: 3,
      color: 'e0d8c6',
      face: { style: 'mill', bay: 3.6, w: 1.7, h: 0.55, lights: [3,3], surround: 'none' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, top: 3 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edge: 2,
      u0: 2.4,
      u1: 30.4,
      depth: 0.55,
      thick: 0.5,
      h: 4.9,
      bay: 5.5,
      n: 5,
      w: 4.1,
      open: 4.1,
      slot: 'trim',
      color: 'cfa566',
      roof: 0
    },
    { t: 'relief', mass: 1, edge: 2, x: 2.4, w: 0.95, y: 4.8, h: 13.4, d: 0.5, slot: 'trim', color: 'cfa566' },
    { t: 'relief', mass: 1, edge: 2, x: 8, w: 0.95, y: 4.8, h: 13.4, d: 0.5, slot: 'trim', color: 'cfa566' },
    { t: 'relief', mass: 1, edge: 2, x: 13.6, w: 0.95, y: 4.8, h: 13.4, d: 0.5, slot: 'trim', color: 'cfa566' },
    { t: 'relief', mass: 1, edge: 2, x: 19.2, w: 0.95, y: 4.8, h: 13.4, d: 0.5, slot: 'trim', color: 'cfa566' },
    { t: 'relief', mass: 1, edge: 2, x: 24.8, w: 0.95, y: 4.8, h: 13.4, d: 0.5, slot: 'trim', color: 'cfa566' },
    { t: 'relief', mass: 1, edge: 2, x: 30.4, w: 0.95, y: 4.8, h: 13.4, d: 0.5, slot: 'trim', color: 'cfa566' },
    { t: 'relief', mass: 1, edge: 2, x: 16.4, w: 4.7, y: 7.7, h: 0.9, d: 0.34, slot: 'trim', color: 'c79a5a' },
    { t: 'relief', mass: 1, edge: 2, x: 16.4, w: 4.7, y: 12.1, h: 0.8, d: 0.34, slot: 'trim', color: 'c79a5a' },
    { near: 1, t: 'relief', mass: 1, edge: 2, x: 5.2, w: 4.6, y: 8.1, h: 0.55, d: 0.3, slot: 'trim', color: 'c79a5a' },
    { near: 1, t: 'relief', mass: 1, edge: 2, x: 5.2, w: 4.6, y: 12.4, h: 0.55, d: 0.3, slot: 'trim', color: 'c79a5a' },
    { near: 1, t: 'relief', mass: 1, edge: 2, x: 10.8, w: 4.6, y: 8.1, h: 0.55, d: 0.3, slot: 'trim', color: 'c79a5a' },
    { near: 1, t: 'relief', mass: 1, edge: 2, x: 10.8, w: 4.6, y: 12.4, h: 0.55, d: 0.3, slot: 'trim', color: 'c79a5a' },
    { near: 1, t: 'relief', mass: 1, edge: 2, x: 22, w: 4.6, y: 8.1, h: 0.55, d: 0.3, slot: 'trim', color: 'c79a5a' },
    { near: 1, t: 'relief', mass: 1, edge: 2, x: 22, w: 4.6, y: 12.4, h: 0.55, d: 0.3, slot: 'trim', color: 'c79a5a' },
    { near: 1, t: 'relief', mass: 1, edge: 2, x: 27.6, w: 4.6, y: 8.1, h: 0.55, d: 0.3, slot: 'trim', color: 'c79a5a' },
    { near: 1, t: 'relief', mass: 1, edge: 2, x: 27.6, w: 4.6, y: 12.4, h: 0.55, d: 0.3, slot: 'trim', color: 'c79a5a' },
    {
      t: 'front',
      mass: 1,
      edge: 2,
      x: 16.4,
      w: 8.4,
      h: 6.2,
      shape: [[0,1],[0.2,0.98],[0.34,0.84],[0.42,0.66],[0.44,0.6],[0.56,0.6],[0.58,0.44],[0.8,0.34],[0.86,0.2],[1,0.18]],
      thick: 0.8,
      out: 0.3,
      slot: 'trim',
      color: 'cfa566',
      holes: [{"x":-0.9,"y":1.4,"w":1.1,"h":2.2,"head":"round"},{"x":0.9,"y":1.4,"w":1.1,"h":2.2,"head":"round"}]
    },
    {
      near: 1,
      t: 'turned',
      at: [-16.306703910614523,46.60782122905028],
      slot: 'trim',
      color: 'cfa566',
      n: 6,
      layers: [[17.9,0.5],[19.2,0.42],[19.3,0.6],[19.6,0.3],[20.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-10.722346368715082,47.092737430167595],
      slot: 'trim',
      color: 'cfa566',
      n: 6,
      layers: [[17.9,0.5],[19.2,0.42],[19.3,0.6],[19.6,0.3],[20.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [6.030726256983243,48.547486033519554],
      slot: 'trim',
      color: 'cfa566',
      n: 6,
      layers: [[17.9,0.5],[19.2,0.42],[19.3,0.6],[19.6,0.3],[20.6,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [11.615083798882683,49.03240223463687],
      slot: 'trim',
      color: 'cfa566',
      n: 6,
      layers: [[17.9,0.5],[19.2,0.42],[19.3,0.6],[19.6,0.3],[20.6,0.05]]
    },
    { t: 'relief', mass: 2, edge: 1, w: 36.6, y: 0.1, h: 3.5, d: 0.06, slot: 'trim', color: 'e3b23a' },
    { near: 2, t: 'relief', mass: 2, edge: 1, x: 2.6, w: 2.4, y: 0.4, h: 2.6, d: 0.12, slot: 'glass', color: '2f7a4a' },
    { near: 2, t: 'relief', mass: 2, edge: 1, x: 6.6, w: 2.4, y: 0.4, h: 2.6, d: 0.12, slot: 'glass', color: '3b454b' },
    { near: 2, t: 'relief', mass: 2, edge: 1, x: 10.6, w: 2.4, y: 0.4, h: 2.6, d: 0.12, slot: 'glass', color: '3b454b' },
    { near: 2, t: 'relief', mass: 2, edge: 1, x: 14.6, w: 2.4, y: 0.4, h: 2.6, d: 0.12, slot: 'glass', color: '2f7a4a' },
    { near: 2, t: 'relief', mass: 2, edge: 1, x: 18.6, w: 2.4, y: 0.4, h: 2.6, d: 0.12, slot: 'glass', color: '3b454b' },
    { near: 2, t: 'relief', mass: 2, edge: 1, x: 22.6, w: 2.4, y: 0.4, h: 2.6, d: 0.12, slot: 'glass', color: '3b454b' },
    { near: 2, t: 'relief', mass: 2, edge: 1, x: 26.6, w: 2.4, y: 0.4, h: 2.6, d: 0.12, slot: 'glass', color: '2f7a4a' },
    { near: 2, t: 'relief', mass: 2, edge: 1, x: 30.6, w: 2.4, y: 0.4, h: 2.6, d: 0.12, slot: 'glass', color: '3b454b' },
    { near: 2, t: 'relief', mass: 2, edge: 1, x: 34.6, w: 2.4, y: 0.4, h: 2.6, d: 0.12, slot: 'glass', color: '3b454b' },
    { t: 'relief', mass: 3, edge: 0, x: 1.4, w: 1.5, y: 4.5, h: 8.2, d: 1.2, slot: 'wall', color: 'f0efe8' },
    { t: 'chimneys', at: [[-14,32.8,20,2,0.9],[6,34.6,20,2,0.9],[-30,34,19.4,1.6,0.9]], color: 'a8482f' }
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
