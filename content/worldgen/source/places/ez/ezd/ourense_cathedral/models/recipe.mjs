// Ourense Cathedral: Ourense Cathedral: a Romanesque and Gothic cathedral of tan granite with a high plain west front above a broad flight of stairs, a rose window between tall piers, a square bell tower with a domed belfry on its left, an octagonal lantern tower over the crossing, and tiled roofs over nave, transept and chapels.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ourense_cathedral',
  title: 'Ourense Cathedral',
  anchor: [-7.8631892,42.3364265],
  heading: 95,
  description: 'Ourense Cathedral: a Romanesque and Gothic cathedral of tan granite with a high plain west front above a broad flight of stairs, a rose window between tall piers, a square bell tower with a domed belfry on its left, an octagonal lantern tower over the crossing, and tiled roofs over nave, transept and chapels.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 5.4,
  tone: {
    wall: 'b8a083',
    wall2: 'ab9376',
    trim: 'c4ad90',
    base: 'a08a6e',
    roof: '99674a',
    roof2: 'a79a84',
    glass: '34383c',
    door: '3f4a42'
  },
  mat: {
    wall: 'stone_granite',
    wall2: 'stone_granite',
    trim: 'stone_granite',
    base: 'stone_granite',
    roof: 'tile_ceramic',
    roof2: 'stone_granite'
  },
  masses: [
    {
      of: {
        ring: [[4.1,-43.7],[-3.2,-46.3],[-10.6,-45],[-26.8,-44.7],[-27.2,-31.6],[-26.2,-30.8],[-27.1,-15.9],[-24.2,-12.8],[-24.2,-4.8],[-22.5,3.9],[-25.5,7.9],[-24,16.9],[-10.5,15],[-8.4,31.2],[-15.3,33.2],[-13.4,43.4],[-3,41.4],[23.8,36.2],[25.7,35.8],[24.2,28.6],[25.8,26.9],[27.1,14.2],[27.8,-8.1],[24.3,-8],[22.6,-17.4],[20.8,-17.6],[20.6,-24.7],[18.9,-34.3],[16.5,-36.5]]
      },
      h: 9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'romanesque', bay: 7, w: 0.9, h: 0.42, sillAt: 0.42, lights: [1,3], surround: 'arch' },
      base: false,
      cornice: 'simple',
      corniceScale: 0.6,
      roof: { type: 'hip', pitch: 17, top: 2.4, over: 0.3 }
    },
    {
      of: { rect: [3.58,8.86,11.5,62,-12] },
      h: 20,
      floors: [14,6],
      face: { style: 'romanesque', bay: 6.2, w: 1.2, h: 0.6, sillAt: 0.2, lights: [1,3], surround: 'arch', rows: { "0": null } },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'gable', pitch: 23, over: 0.3 }
    },
    {
      of: { rect: [5.75,17.6,23.6,43,-12] },
      h: 13.4,
      floors: [8,5.4],
      face: { style: 'romanesque', bay: 6.2, w: 1.1, h: 0.6, sillAt: 0.2, lights: [1,3], surround: 'arch', rows: { "0": null } },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.5,
      roof: { type: 'gable', pitch: 20, over: 0.3, maxGable: 30 }
    },
    {
      of: { rect: [-2.04,-15.2,47.6,12.4,-12] },
      h: 19,
      floors: [12,7],
      face: { style: 'romanesque', bay: 6, w: 1.2, h: 0.62, sillAt: 0.16, lights: [1,3], surround: 'arch', rows: { "0": null } },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'gable', pitch: 23, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-4.29,-25.76,11.5,11,-12] },
      h: 19,
      floors: 1,
      face: { style: 'romanesque', bay: 6, w: 1.1, h: 0.3, sillAt: 0.62, lights: [1,3], surround: 'arch' },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'gable', pitch: 23, over: 0.3 }
    },
    {
      of: { circle: [-5.41,-31.04,6,12,15] },
      y: 0.02,
      h: 18.4,
      floors: 1,
      face: { style: 'romanesque', bay: 2.8, w: 1.1, h: 0.3, sillAt: 0.62, lights: [1,3], surround: 'arch' },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'cone', rise: 3.2 }
    },
    {
      of: { circle: [-5.41,-31.04,12.6,14,15] },
      y: 0.02,
      h: 11.6,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.1, h: 0.4, sillAt: 0.45, lights: [1,3], surround: 'arch' },
      base: false,
      cornice: 'simple',
      roof: { type: 'cone', rise: 4.4 }
    },
    {
      of: { circle: [-2,-15,7,8,10.5] },
      y: 17,
      h: 13,
      floors: [5,4.2,3.8],
      face: { bay: 99, n: 2, w: 1.2, h: 0.72, sillAt: 0.12, head: 'round', lights: [1,3], surround: 'arch', rows: { "0": null } },
      base: false,
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 3.4, over: 0.3 }
    },
    {
      of: { rect: [10.75,39.44,25.7,3,-12] },
      y: 0.02,
      h: 22.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.5, slot: 'roof2' }
    },
    { of: { rect: [-12.94,-11.14,0.1,0.1,-12] }, y: 1, h: 0.1, hidden: true },
    {
      of: { rect: [-7.63,38.34,11,11,-12] },
      y: 0.02,
      h: 26.5,
      floors: [9,9,8.5],
      face: {
        bay: 99,
        n: 1,
        w: 0.9,
        h: 0.22,
        lights: [1,2],
        surround: 'flat',
        rows: { "2": { n: 2, w: 0.8, h: 0.4, head: 'round' } }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      pilasters: { bay: 2.6, w: 0.7, d: 0.3, y: 18, under: 0.4, edges: 'all' },
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { rect: [-7.63,38.34,8.6,8.6,-12] },
      y: 26.4,
      h: 9.2,
      floors: [7.6,1.6],
      face: {
        bay: 99,
        n: 2,
        w: 1.7,
        h: 0.74,
        sillAt: 0.1,
        head: 'round',
        lights: [1,1],
        surround: 'arch',
        glass: '2c2a28',
        rows: { "1": null }
      },
      base: { h: 0.8, out: 0.15 },
      quoins: 'c4ad90',
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', slot: 'roof2' }
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [-7.63,38.34],
      y: 35.5,
      r: 3.9,
      n: 8,
      deg: -12,
      drum: 0.9,
      rise: 4,
      wins: 0,
      ribs: 8,
      dome: 'a89a82',
      roofSlot: 'roof2',
      lantern: 2.6,
      lanternR: 0.75,
      finial: 'cross',
      finialH: 2.4
    },
    { t: 'balustrade', near: 2, mass: 10, edges: 'all', y: 26.5, h: 0.95 },
    {
      near: 1,
      t: 'turned',
      at: [-13.68,34.41],
      slot: 'trim',
      n: 4,
      layers: [[26.5,0.4],[27.62,0.4],[27.62,0.5],[29.7,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-3.71,32.29],
      slot: 'trim',
      n: 4,
      layers: [[26.5,0.4],[27.62,0.4],[27.62,0.5],[29.7,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-1.58,42.27],
      slot: 'trim',
      n: 4,
      layers: [[26.5,0.4],[27.62,0.4],[27.62,0.5],[29.7,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-11.56,44.39],
      slot: 'trim',
      n: 4,
      layers: [[26.5,0.4],[27.62,0.4],[27.62,0.5],[29.7,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-12.26,35.33],
      slot: 'trim',
      n: 4,
      layers: [[35.5,0.36],[36.34,0.36],[36.34,0.44999999999999996],[37.9,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-4.63,33.71],
      slot: 'trim',
      n: 4,
      layers: [[35.5,0.36],[36.34,0.36],[36.34,0.44999999999999996],[37.9,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-3.01,41.34],
      slot: 'trim',
      n: 4,
      layers: [[35.5,0.36],[36.34,0.36],[36.34,0.44999999999999996],[37.9,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-10.64,42.96],
      slot: 'trim',
      n: 4,
      layers: [[35.5,0.36],[36.34,0.36],[36.34,0.44999999999999996],[37.9,0.03]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-1.15,-5.2,43.81,1.5,28.4,1.5,-12],[4.71,-5.2,42.56,1.7,28.4,1.5,-12],[15.57,-5.2,40.25,1.7,28.4,1.5,-12],[23.01,-5.2,38.67,2.2,28.4,1.5,-12]]
    },
    {
      near: 1,
      t: 'turned',
      at: [-1.22,43.52],
      slot: 'trim',
      n: 4,
      layers: [[23.1,1.05],[23.87,1.05],[23.87,1.3125],[25.3,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [4.65,42.27],
      slot: 'trim',
      n: 4,
      layers: [[23.1,1.05],[23.87,1.05],[23.87,1.3125],[25.3,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [15.51,39.96],
      slot: 'trim',
      n: 4,
      layers: [[23.1,1.05],[23.87,1.05],[23.87,1.3125],[25.3,0.03]]
    },
    {
      near: 1,
      t: 'turned',
      at: [22.94,38.38],
      slot: 'trim',
      n: 4,
      layers: [[23.1,1.05],[23.87,1.05],[23.87,1.3125],[25.3,0.03]]
    },
    { t: 'rose', mass: 8, edge: 0, x: 11.8, y: 17, r: 2.35, petals: 8 },
    { t: 'window', mass: 8, edge: 0, x: 11.8, y: 7.6, w: 6.4, h: 3.9, head: 'round', lights: [5,2], surround: 'arch' },
    { t: 'door', mass: 8, edge: 0, x: 10.1, y: 0.4, w: 2.4, h: 5.3, head: 'round', surround: 'arch', lights: false },
    { t: 'door', mass: 8, edge: 0, x: 13.5, y: 0.4, w: 2.4, h: 5.3, head: 'round', surround: 'arch', lights: false },
    { t: 'door', mass: 8, edge: 0, x: 3.3, y: 0.4, w: 2, h: 3.3, head: 'round', surround: 'arch', lights: false },
    { t: 'rose', near: 1, mass: 8, edge: 0, x: 3.3, y: 6.4, r: 0.95, petals: 4 },
    { t: 'rose', near: 1, mass: 8, edge: 0, x: 3.3, y: 9.6, r: 1.05, petals: 4 },
    { t: 'door', mass: 8, edge: 0, x: 21.1, y: 0.4, w: 2, h: 3.3, head: 'round', surround: 'arch', lights: false },
    { t: 'rose', near: 1, mass: 8, edge: 0, x: 21.1, y: 6.4, r: 0.95, petals: 4 },
    { t: 'rose', near: 1, mass: 8, edge: 0, x: 21.1, y: 9.6, r: 1.05, petals: 4 },
    { t: 'bands', near: 2, mass: 8, edge: 0, ys: [13.2] },
    { t: 'boxes', slot: 'base', at: [[10.47,-5.6,43.69,16,5.6,4.6,-12]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      at: [[11.06,-5.6,46.43,15.4,5.239999999999999,0.94,-12],[11.25,-5.6,47.33,15.4,4.88,0.94,-12],[11.44,-5.6,48.23,15.4,4.52,0.94,-12],[11.63,-5.6,49.13,15.4,4.16,0.94,-12],[11.82,-5.6,50.03,15.4,3.8,0.94,-12],[12.01,-5.6,50.93,15.4,3.4399999999999995,0.94,-12],[12.2,-5.6,51.83,15.4,3.0799999999999996,0.94,-12],[12.4,-5.6,52.73,15.4,2.7199999999999998,0.94,-12],[12.59,-5.6,53.63,15.4,2.36,0.94,-12],[12.78,-5.6,54.53,15.4,2,0.94,-12],[12.97,-5.6,55.43,15.4,1.6399999999999997,0.94,-12],[13.16,-5.6,56.33,15.4,1.2799999999999994,0.94,-12]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[2.65,-5.6,45.35,0.7,6.6,4.8,-12],[3.9,-5.6,51.22,0.7,4.4,6.8,-12],[5.48,-5.6,58.65,1.3,2.9,1.3,-12],[18.3,-5.6,42.03,0.7,6.6,4.8,-12],[19.55,-5.6,47.89,0.7,4.4,6.8,-12],[21.13,-5.6,55.33,1.3,2.9,1.3,-12]]
    },
    { t: 'portal', mass: 3, edge: 1, w: 7.4, h: 8.6, d: 1.4, doorW: 3, doorH: 5 },
    { t: 'portal', mass: 3, edge: 3, w: 7.4, h: 8.6, d: 1.4, doorW: 3, doorH: 5 },
    { t: 'rose', near: 1, mass: 3, edge: 1, y: 14.6, r: 1.5, petals: 8 },
    { t: 'rose', near: 1, mass: 3, edge: 3, y: 14.6, r: 1.5, petals: 8 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
