// St Bartholomew-the-Great: St Bartholomew-the-Great in Smithfield, London: the surviving Norman choir of a priory with round-headed clerestory windows in rubble stone, a slim red brick tower with battlements and a white bell lantern at its southwest corner, a gabled stone and flint porch in front of it, a brick gallery along Cloth Fair, a low tiled cloister and a Lady Chapel at the east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_bartholomew_the_great',
  title: 'St Bartholomew-the-Great',
  anchor: [-0.09947499,51.51895111],
  heading: 26.56505118,
  description: 'St Bartholomew-the-Great in Smithfield, London: the surviving Norman choir of a priory with round-headed clerestory windows in rubble stone, a slim red brick tower with battlements and a white bell lantern at its southwest corner, a gabled stone and flint porch in front of it, a brick gallery along Cloth Fair, a low tiled cloister and a Lady Chapel at the east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  bury: 0.9,
  tone: {
    wall: 'a89c86',
    wall2: '8d5f4b',
    trim: 'd9d1bf',
    base: '77746d',
    roof: '5f5550',
    roof2: 'cfc8b8',
    glass: '3a3f42',
    door: '6a3f2a'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'brick',
    trim: 'stone_limestone',
    base: 'stone_drywall',
    roof: 'tile_flat',
    roof2: 'membrane'
  },
  masses: [
    {
      of: { rect: [-3.04,5.41,10.2,36.4,26.6] },
      h: 14.8,
      floors: [9.6,5.2],
      face: { style: 'romanesque', bay: 4.6, w: 2, h: 0.6, sillAt: 0.22, lights: [3,2], surround: 'arch', rows: { "0": null } },
      base: false,
      cornice: 'corbel',
      corniceScale: 0.6,
      roof: { type: 'gable', pitch: 36, over: 0.3, verge: 'coped' }
    },
    {
      of: { circle: [4.93,-10.51,5.1,12,41.6] },
      y: 0.02,
      h: 14,
      floors: [9,5],
      face: { style: 'romanesque', bay: 2.6, w: 1.2, h: 0.6, sillAt: 0.2, surround: 'arch', rows: { "0": null } },
      base: false,
      cornice: 'simple',
      roof: { type: 'cone', rise: 3.2 }
    },
    {
      of: { rect: [-3.67,6.44,22.8,33.6,26.6] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 2.6, h: 0.62, sillAt: 0.2, lights: [4,3], surround: 'arch', trim: 'd9d1bf' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 14, over: 0.2, maxGable: 26 }
    },
    {
      of: { circle: [3.76,-8.41,11.2,14,26.6] },
      y: 0.02,
      h: 6.6,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2, h: 0.62, sillAt: 0.2, lights: [4,3], surround: 'arch', trim: 'd9d1bf' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 2.6 }
    },
    {
      of: { rect: [-8.5,-2.46,6.9,19.4,26.6] },
      h: 11.6,
      floors: [6.6,5],
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 5,
        w: 1.6,
        h: 0.62,
        sillAt: 0.18,
        lights: [3,5],
        surround: 'none',
        frame: 'eeeae0',
        rows: { "0": { style: 'gothic', bay: 5, w: 2.6, h: 0.62, sillAt: 0.2, lights: [4,3], surround: 'arch', trim: 'd9d1bf' } }
      },
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'shed', pitch: 12, down: 206.6 }
    },
    {
      of: { rect: [-4.2,-13.96,6.6,7.4,26.6] },
      h: 13.4,
      floors: 4,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3, w: 1.3, h: 0.58, lights: [4,4], surround: 'none', frame: 'eeeae0' },
      base: false,
      cornice: 'simple',
      corniceScale: 0.4,
      roof: { type: 'hip', pitch: 34, over: 0.3 }
    },
    {
      of: { rect: [-16.1,8.04,10.6,5.4,26.6] },
      h: 11.4,
      floors: [6,5.4],
      slot: 'base',
      face: { style: 'gothic', bay: 99, n: 1, w: 2.4, h: 0.56, sillAt: 0.2, lights: [3,3], surround: 'arch', trim: 'd9d1bf' },
      base: false,
      quoins: 'd9d1bf',
      cornice: 'none',
      roof: { type: 'gable', pitch: 44, verge: 'coped' }
    },
    {
      of: { rect: [3.97,15.3,10.2,9.2,26.6] },
      h: 9.6,
      floors: 1,
      slot: 'base',
      face: { style: 'gothic', bay: 99, w: 3.6, h: 0.5, sillAt: 0.36, lights: [4,3], surround: 'arch', trim: 'd9d1bf', n: 1 },
      base: false,
      quoins: 'd9d1bf',
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, verge: 'coped' }
    },
    {
      of: { rect: [13.51,-3.3,8,5.8,26.6] },
      h: 7.4,
      floors: 2,
      face: 'tudor',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 38 }
    },
    {
      of: { rect: [-10.57,22.22,10.6,1.4,26.6] },
      y: 0.02,
      h: 14.4,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      quoins: 'd9d1bf',
      cornice: 'none',
      roof: { type: 'gable', dir: 116.6, pitch: 38, verge: 'coped', slot: 'base', color: '77746d' }
    },
    {
      of: { rect: [11.46,-25.13,11,18.4,26.6] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 2.4, h: 0.6, sillAt: 0.22, lights: [3,3], surround: 'arch', trim: 'd9d1bf' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'gable', pitch: 36, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [10.54,28.09,21,8.6,26.6] },
      h: 4.2,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 2.7, h: 0.72, sillAt: 0.16, lights: [4,3], surround: 'arch', trim: 'd9d1bf' },
      base: { h: 0.5, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 32, over: 0.4 }
    },
    {
      of: { rect: [-4.35,27.46,5.9,4.2,26.6] },
      y: 0.02,
      h: 7.4,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      quoins: 'd9d1bf',
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 116.6, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-2.07,22.9],
      w: 6.1,
      d: 6.2,
      deg: 26.6,
      h: 21.8,
      stages: [2.2,1.5,1.2],
      shrink: 1,
      slot: 'wall2',
      quoins: 'd9d1bf',
      face: { bay: 99, n: 1, w: 0.9, h: 0.2, head: 'round', lights: [2,3], surround: 'flat', trim: 'd9d1bf' },
      belfry: {
        n: 1,
        w: 1.7,
        h: 0.52,
        sillAt: 0.24,
        lights: [3,4],
        head: 'segment',
        surround: 'arch',
        trim: 'd9d1bf',
        glass: '3a3f42'
      },
      trim: 'd9d1bf',
      cornice: 'simple',
      top: 'crenel',
      parapet: 1.5
    },
    {
      t: 'cupola',
      at: [-2.61,21.51],
      y: 21.8,
      r: 1.05,
      n: 8,
      drum: 2.6,
      rise: 2.8,
      shape: 'spire',
      wins: 8,
      slot: 'trim',
      dome: 'd9d1bf',
      roofSlot: 'roof2',
      finial: 'vane',
      finialH: 1.4
    },
    { t: 'door', mass: 12, edge: 0, w: 2.6, h: 4.2, head: 'round', surround: 'arch', color: '6a3f2a', lights: false },
    { t: 'relief', mass: 12, edge: 0, y: 5, w: 5.4, h: 2.3, d: 0.12, color: 'd9d1bf' },
    {
      near: 1,
      t: 'window',
      mass: 12,
      edge: 0,
      x: 1.4,
      y: 5.3,
      w: 0.9,
      h: 1.7,
      head: 'pointed',
      lights: [1,2],
      surround: 'none'
    },
    {
      near: 1,
      t: 'window',
      mass: 12,
      edge: 0,
      x: 4.5,
      y: 5.3,
      w: 0.9,
      h: 1.7,
      head: 'pointed',
      lights: [1,2],
      surround: 'none'
    },
    { t: 'statue', near: 2, at: [-5.43,29.6], y: 5.2, h: 1.7, pedestal: [0.5,0.3], color: 'd9d1bf', deg: 26.6 },
    {
      t: 'boxes',
      near: 3,
      slot: 'trim',
      color: 'd9d1bf',
      at: [[-7.55,4.35,28.27,0.6,0.6,0.1,26.6],[-6.44,4.35,28.83,0.6,0.6,0.1,26.6],[-5.33,4.35,29.38,0.6,0.6,0.1,26.6],[-4.22,4.35,29.94,0.6,0.6,0.1,26.6],[-3.11,4.35,30.49,0.6,0.6,0.1,26.6]]
    },
    {
      t: 'boxes',
      near: 3,
      slot: 'trim',
      color: 'd9d1bf',
      at: [[-14.83,5.4,20.93,0.6,0.6,0.1,26.6],[-13.72,5.4,21.49,0.6,0.6,0.1,26.6],[-12.62,5.4,22.04,0.6,0.6,0.1,26.6],[-11.51,5.4,22.6,0.6,0.6,0.1,26.6],[-10.4,5.4,23.15,0.6,0.6,0.1,26.6],[-9.29,5.4,23.71,0.6,0.6,0.1,26.6],[-8.18,5.4,24.27,0.6,0.6,0.1,26.6],[-7.07,5.4,24.82,0.6,0.6,0.1,26.6],[-14.28,6.0200000000000005,21.21,0.6,0.6,0.1,26.6],[-13.17,6.0200000000000005,21.77,0.6,0.6,0.1,26.6],[-12.06,6.0200000000000005,22.32,0.6,0.6,0.1,26.6],[-10.95,6.0200000000000005,22.88,0.6,0.6,0.1,26.6],[-9.84,6.0200000000000005,23.43,0.6,0.6,0.1,26.6],[-8.74,6.0200000000000005,23.99,0.6,0.6,0.1,26.6],[-7.63,6.0200000000000005,24.54,0.6,0.6,0.1,26.6],[-14.83,6.640000000000001,20.93,0.6,0.6,0.1,26.6],[-13.72,6.640000000000001,21.49,0.6,0.6,0.1,26.6],[-12.62,6.640000000000001,22.04,0.6,0.6,0.1,26.6],[-11.51,6.640000000000001,22.6,0.6,0.6,0.1,26.6],[-10.4,6.640000000000001,23.15,0.6,0.6,0.1,26.6],[-9.29,6.640000000000001,23.71,0.6,0.6,0.1,26.6],[-8.18,6.640000000000001,24.27,0.6,0.6,0.1,26.6],[-7.07,6.640000000000001,24.82,0.6,0.6,0.1,26.6]]
    },
    {
      t: 'boxes',
      near: 3,
      slot: 'trim',
      color: 'd9d1bf',
      at: [[-14.83,11.8,20.93,0.6,0.6,0.1,26.6],[-13.72,11.8,21.49,0.6,0.6,0.1,26.6],[-12.62,11.8,22.04,0.6,0.6,0.1,26.6],[-11.51,11.8,22.6,0.6,0.6,0.1,26.6],[-10.4,11.8,23.15,0.6,0.6,0.1,26.6],[-9.29,11.8,23.71,0.6,0.6,0.1,26.6],[-8.18,11.8,24.27,0.6,0.6,0.1,26.6],[-7.07,11.8,24.82,0.6,0.6,0.1,26.6],[-14.28,12.42,21.21,0.6,0.6,0.1,26.6],[-13.17,12.42,21.77,0.6,0.6,0.1,26.6],[-12.06,12.42,22.32,0.6,0.6,0.1,26.6],[-10.95,12.42,22.88,0.6,0.6,0.1,26.6],[-9.84,12.42,23.43,0.6,0.6,0.1,26.6],[-8.74,12.42,23.99,0.6,0.6,0.1,26.6],[-7.63,12.42,24.54,0.6,0.6,0.1,26.6]]
    },
    { t: 'rose', mass: 9, edge: 0, y: 14, r: 1.05, petals: 6 },
    {
      near: 1,
      t: 'window',
      mass: 9,
      edge: 0,
      x: 2.6,
      y: 8,
      w: 1.7,
      h: 3.1,
      head: 'round',
      lights: [2,2],
      surround: 'arch'
    },
    {
      near: 1,
      t: 'window',
      mass: 9,
      edge: 0,
      x: 5.3,
      y: 8,
      w: 1.7,
      h: 3.1,
      head: 'round',
      lights: [2,2],
      surround: 'arch'
    },
    {
      near: 1,
      t: 'window',
      mass: 9,
      edge: 0,
      x: 8,
      y: 8,
      w: 1.7,
      h: 3.1,
      head: 'round',
      lights: [2,2],
      surround: 'arch'
    },
    { t: 'window', mass: 9, edge: 0, x: 4.4, y: 1.4, w: 3, h: 3.6, head: 'round', lights: [3,3], surround: 'arch' },
    { t: 'buttresses', near: 1, mass: 9, edges: [0], n: 1, w: 0.9, d: 0.9, h: 12.4 },
    { t: 'buttresses', near: 1, mass: 11, edges: [0], bay: 4.2, w: 0.7, d: 0.7, h: 3.7, color: 'd9d1bf' },
    { t: 'buttresses', near: 1, mass: 10, edges: [1,3], bay: 4.4, w: 0.7, d: 0.7, h: 6.6 },
    { t: 'chimneys', at: [[-5.89,-15.92,20,1.6,0.9,26.6]], color: '8d5f4b', slot: 'wall2' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
