// Oldmasters Museum: Alphonse Balat's Palace of Fine Arts in Brussels, home of the Oldmasters Museum: a pale stone front with four free-standing granite columns, each carrying a statue, over three arched doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oldmasters_museum',
  title: 'Oldmasters Museum',
  anchor: [4.3576838,50.84181656],
  heading: 41.987,
  description: 'Alphonse Balat\'s Palace of Fine Arts in Brussels, home of the Oldmasters Museum: a pale stone front with four free-standing granite columns, each carrying a statue, over three arched doors.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -52.7,
    z: -38.6,
    step: 6,
    nx: 19,
    h: [-1,-0.8,-0.7,-0.5,-0.3,-0.2,0.1,0.2,0.5,0.9,1.3,2,2.8,3.7,4.6,5.5,6.4,7.1,7.9,-0.9,-0.7,-0.6,-0.5,-0.3,-0.1,0,0.2,0.4,0.7,1.2,1.7,2.5,3.4,4.3,5.2,6.2,7.1,7.8,-0.9,-0.7,-0.6,-0.5,-0.3,-0.2,0,0.2,0.3,0.5,1,1.5,2.2,3,4,5,5.9,6.9,7.6,-0.9,-0.7,-0.6,-0.4,-0.4,-0.2,-0.1,0.1,0.2,0.5,0.8,1.4,2,2.7,3.7,4.7,5.6,6.5,7.4,-1,-0.8,-0.7,-0.5,-0.4,-0.3,-0.1,0,0.1,0.3,0.7,1.1,1.8,2.5,3.3,4.3,5.3,6.2,7,-1.3,-1,-0.8,-0.7,-0.6,-0.4,-0.3,-0.1,0,0.2,0.5,1,1.5,2.2,3,3.8,4.8,5.8,6.6,-1.5,-1.3,-1.1,-0.9,-0.8,-0.6,-0.4,-0.3,-0.1,0.1,0.4,0.8,1.3,1.9,2.7,3.5,4.4,5.3,6.2,-1.8,-1.5,-1.3,-1.1,-1,-0.8,-0.6,-0.4,-0.2,0,0.3,0.6,1.2,1.8,2.4,3.2,4,4.9,5.7,-2.1,-1.8,-1.6,-1.4,-1.2,-1,-0.8,-0.6,-0.4,-0.1,0.2,0.5,0.9,1.6,2.2,2.9,3.8,4.5,5.3,-2.4,-2.1,-1.8,-1.6,-1.4,-1.2,-1,-0.7,-0.5,-0.3,0.1,0.4,0.9,1.4,2,2.7,3.5,4.2,4.9,-2.7,-2.4,-2.1,-1.8,-1.6,-1.4,-1.1,-0.9,-0.7,-0.3,0,0.3,0.8,1.3,1.9,2.6,3.3,4,4.7,-3.1,-2.7,-2.4,-2.1,-1.8,-1.5,-1.2,-1,-0.7,-0.4,-0.1,0.3,0.7,1.2,1.8,2.5,3.2,3.8,4.5,-3.4,-3,-2.6,-2.3,-2,-1.7,-1.4,-1.1,-0.8,-0.5,-0.1,0.3,0.7,1.2,1.8,2.4,3,3.7,4.2,-3.8,-3.4,-3,-2.6,-2.3,-1.9,-1.5,-1.3,-0.9,-0.5,-0.1,0.3,0.7,1.2,1.7,2.3,2.9,3.5,4.1]
  }
};

const design = {
  tone: {
    wall: 'cfc6b2',
    trim: 'd9d1bf',
    roof: '8b9094',
    base: 'b9b09d',
    glass: '39424a',
    door: '4d4337',
    metal: '5d6a58',
    roof2: '9fb0b4'
  },
  mat: {
    wall: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'metal_standing_seam',
    base: 'stone_granite',
    roof2: 'metal_painted'
  },
  masses: [
    {
      of: { rect: [37.8,0.5,16.6,27.4,0] },
      h: 18.4,
      floors: [10.6,7.8],
      base: { h: 2.4, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.8,
      dentils: true,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4, color: 'a5a59e' }
    },
    {
      of: { rect: [38,-23.4,16,20.8,0] },
      h: 15.4,
      floors: [6.2,9.2],
      base: { h: 2.4, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4, color: 'a5a59e' }
    },
    {
      of: { rect: [38,23.6,16,19.6,0] },
      h: 15.4,
      floors: [6.2,9.2],
      base: { h: 2.4, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4, color: 'a5a59e' }
    },
    {
      of: { rect: [39.8,-26.9,16.2,13.6,0] },
      h: 15.7,
      floors: [6.2,9.5],
      base: { h: 2.4, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4, color: 'a5a59e' }
    },
    {
      of: { rect: [39.4,27.4,18,12.2,0] },
      h: 15.7,
      floors: [6.2,9.5],
      base: { h: 2.4, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4, color: 'a5a59e' }
    },
    {
      of: { rect: [-3,1.6,66.4,44.8,0] },
      h: 14.4,
      floors: [6.2,8.2],
      base: { h: 2.4, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1,
      dentils: true,
      face: { style: 'arched', bay: 6.4, w: 2.2, h: 0.5, sillAt: 0.2, rows: { "1": null } },
      roof: { type: 'flat', parapet: 0.4, color: 'a5a59e' }
    },
    {
      of: { ring: [[-34.8,-2.9],[-34.9,24],[-38,21],[-40.4,19.4],[-39.8,15.6],[-47.9,17],[-48,3.4],[-46.6,-2.9]] },
      h: 11,
      floors: [5.4,5.6],
      base: { h: 2.4, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.8,
      dentils: true,
      face: { style: 'classical', bay: 4.2, w: 1.4, h: 0.5 },
      roof: { type: 'flat', parapet: 0.4, color: 'a5a59e' }
    },
    {
      of: { circle: [-22.9,24.2,2.9,8,22.5] },
      h: 12.4,
      floors: [6,6],
      base: { h: 2.4, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      dentils: true,
      face: 'blank',
      roof: { type: 'dome', rise: 1.6 }
    },
    {
      of: { rect: [8,1.2,38,25,0] },
      y: 14.4,
      h: 3.2,
      floors: 1,
      face: { style: 'curtain', h: 0.7, glass: '5b6a70', mullion: 3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.2, slot: 'roof2', color: '9fb0b4' }
    },
    {
      of: { rect: [-24,1.2,16,30,0] },
      y: 14.4,
      h: 1.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.2, slot: 'roof2', color: '9fb0b4' }
    }
  ],
  parts: [
    { t: 'box', at: [48.2,0,-9.1], size: [2.5,3,2.5], slot: 'base', color: 'b9b09d', near: 1 },
    { t: 'column', at: [48.2,-9.1], y: 3, h: 11.4, r: 0.86, order: 'corinthian', color: '8f7d76', near: 1 },
    { t: 'box', at: [47.6,14.4,-9.1], size: [3.4,2.6,2.5], slot: 'trim', color: 'd9d1bf' },
    { t: 'box', at: [47.9,17,-9.1], size: [3.9,0.5,3], slot: 'trim', color: 'd9d1bf', near: 1 },
    { t: 'statue', at: [48.2,-9.1], y: 17.5, h: 3.6, pedestal: [1.6,1], color: '5d6a58', near: 1 },
    { t: 'box', at: [48.2,0,-2.7], size: [2.5,3,2.5], slot: 'base', color: 'b9b09d', near: 1 },
    { t: 'column', at: [48.2,-2.7], y: 3, h: 11.4, r: 0.86, order: 'corinthian', color: '8f7d76', near: 1 },
    { t: 'box', at: [47.6,14.4,-2.7], size: [3.4,2.6,2.5], slot: 'trim', color: 'd9d1bf' },
    { t: 'box', at: [47.9,17,-2.7], size: [3.9,0.5,3], slot: 'trim', color: 'd9d1bf', near: 1 },
    { t: 'statue', at: [48.2,-2.7], y: 17.5, h: 3.6, pedestal: [1.6,1], color: '5d6a58', near: 1 },
    { t: 'box', at: [48.2,0,3.7], size: [2.5,3,2.5], slot: 'base', color: 'b9b09d', near: 1 },
    { t: 'column', at: [48.2,3.7], y: 3, h: 11.4, r: 0.86, order: 'corinthian', color: '8f7d76', near: 1 },
    { t: 'box', at: [47.6,14.4,3.7], size: [3.4,2.6,2.5], slot: 'trim', color: 'd9d1bf' },
    { t: 'box', at: [47.9,17,3.7], size: [3.9,0.5,3], slot: 'trim', color: 'd9d1bf', near: 1 },
    { t: 'statue', at: [48.2,3.7], y: 17.5, h: 3.6, pedestal: [1.6,1], color: '5d6a58', near: 1 },
    { t: 'box', at: [48.2,0,10.1], size: [2.5,3,2.5], slot: 'base', color: 'b9b09d', near: 1 },
    { t: 'column', at: [48.2,10.1], y: 3, h: 11.4, r: 0.86, order: 'corinthian', color: '8f7d76', near: 1 },
    { t: 'box', at: [47.6,14.4,10.1], size: [3.4,2.6,2.5], slot: 'trim', color: 'd9d1bf' },
    { t: 'box', at: [47.9,17,10.1], size: [3.9,0.5,3], slot: 'trim', color: 'd9d1bf', near: 1 },
    { t: 'statue', at: [48.2,10.1], y: 17.5, h: 3.6, pedestal: [1.6,1], color: '5d6a58', near: 1 },
    {
      t: 'door',
      mass: 0,
      edge: 1,
      x: 7.299999999999999,
      y: 1.8,
      w: 3,
      h: 6.6,
      head: 'round',
      surround: 'arch',
      steps: 9,
      lights: [2,3],
      color: '4d4337'
    },
    { t: 'relief', mass: 0, edge: 1, x: 7.299999999999999, y: 11.4, w: 2.6, h: 2.8, d: 0.2, color: 'd9d1bf', near: 1 },
    { t: 'statue', at: [46.6,-5.9], y: 11.8, h: 1.8, pedestal: [0.7,0.3], color: '5d6a58', near: 3 },
    {
      t: 'door',
      mass: 0,
      edge: 1,
      x: 13.7,
      y: 1.8,
      w: 3,
      h: 6.6,
      head: 'round',
      surround: 'arch',
      steps: 9,
      lights: [2,3],
      color: '4d4337'
    },
    { t: 'relief', mass: 0, edge: 1, x: 13.7, y: 11.4, w: 2.6, h: 2.8, d: 0.2, color: 'd9d1bf', near: 1 },
    { t: 'statue', at: [46.6,0.5], y: 11.8, h: 1.8, pedestal: [0.7,0.3], color: '5d6a58', near: 3 },
    {
      t: 'door',
      mass: 0,
      edge: 1,
      x: 20.1,
      y: 1.8,
      w: 3,
      h: 6.6,
      head: 'round',
      surround: 'arch',
      steps: 9,
      lights: [2,3],
      color: '4d4337'
    },
    { t: 'relief', mass: 0, edge: 1, x: 20.1, y: 11.4, w: 2.6, h: 2.8, d: 0.2, color: 'd9d1bf', near: 1 },
    { t: 'statue', at: [46.6,6.9], y: 11.8, h: 1.8, pedestal: [0.7,0.3], color: '5d6a58', near: 3 },
    { t: 'relief', mass: 0, edge: 1, y: 18.6, w: 24, h: 2.2, d: -0.8, near: 1 },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 17.3,
      y: 7.6,
      w: 2.2,
      h: 4.6,
      head: 'flat',
      lights: [2,4],
      surround: 'pediment',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      x: 3.4,
      y: 7.6,
      w: 2.2,
      h: 4.6,
      head: 'flat',
      lights: [2,4],
      surround: 'pediment',
      near: 1
    },
    { t: 'relief', mass: 3, edge: 1, y: 8, w: 7, h: 3.6, d: 0.16, color: 'bdb39d' },
    { t: 'relief', mass: 3, edge: 1, y: 7.5, w: 8, h: 0.4, d: 0.4, near: 1 },
    { t: 'relief', mass: 3, edge: 1, y: 11.8, w: 8, h: 0.4, d: 0.4, near: 1 },
    { t: 'gable', mass: 3, edge: 1, w: 9, h: 0.4, rise: 2, out: 0.25 },
    { t: 'relief', mass: 3, edge: 1, x: 1.3999999999999995, y: 6.6, w: 1.1, h: 8, d: 0.3, color: 'd9d1bf', near: 1 },
    { t: 'relief', mass: 3, edge: 1, x: 12.2, y: 6.6, w: 1.1, h: 8, d: 0.3, color: 'd9d1bf', near: 1 },
    { t: 'window', mass: 3, edge: 1, y: 3.5, w: 2.4, h: 2.2, head: 'flat', lights: [2,2], near: 1 },
    { t: 'relief', mass: 4, edge: 1, y: 8, w: 7, h: 3.6, d: 0.16, color: 'bdb39d' },
    { t: 'relief', mass: 4, edge: 1, y: 7.5, w: 8, h: 0.4, d: 0.4, near: 1 },
    { t: 'relief', mass: 4, edge: 1, y: 11.8, w: 8, h: 0.4, d: 0.4, near: 1 },
    { t: 'gable', mass: 4, edge: 1, w: 9, h: 0.4, rise: 2, out: 0.25 },
    { t: 'relief', mass: 4, edge: 1, x: 0.6999999999999993, y: 6.6, w: 1.1, h: 8, d: 0.3, color: 'd9d1bf', near: 1 },
    { t: 'relief', mass: 4, edge: 1, x: 11.5, y: 6.6, w: 1.1, h: 8, d: 0.3, color: 'd9d1bf', near: 1 },
    { t: 'window', mass: 4, edge: 1, y: 3.5, w: 2.4, h: 2.2, head: 'flat', lights: [2,2], near: 1 },
    { t: 'statue', at: [49.6,-20.6], h: 3.6, pedestal: [2,2.4], color: '5d6a58', near: 1 },
    { t: 'statue', at: [49.6,20.2], h: 3.6, pedestal: [2,2.4], color: '5d6a58', near: 1 },
    { t: 'relief', mass: 4, edge: 0, y: 7.4, w: 9, h: 5, d: 0.14, color: 'bdb39d', near: 1 },
    { t: 'relief', mass: 4, edge: 3, y: 7.4, w: 9, h: 5, d: 0.14, color: 'bdb39d', near: 1 },
    { t: 'relief', mass: 3, edge: 2, y: 7.4, w: 9, h: 5, d: 0.14, color: 'bdb39d', near: 1 },
    { t: 'buttresses', mass: 5, edges: [0,2], bay: 6.4, w: 1, d: 0.3, h: 13.8, near: 2 },
    { t: 'balustrade', mass: 0, edges: [1], near: 2 },
    { t: 'balustrade', mass: 1, edges: [1], near: 2 },
    { t: 'balustrade', mass: 2, edges: [1], near: 2 },
    { t: 'balustrade', mass: 3, edges: [1], near: 2 },
    { t: 'balustrade', mass: 4, edges: [1], near: 2 },
    { t: 'flag', at: [45,20.6,0.5], h: 6, color: 'b5352c' }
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
