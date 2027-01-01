// Universal Islands of Adventure: The Port of Entry of Universal's Islands of Adventure in Orlando: the Pharos lighthouse at the gate and the seaport street behind it. Visitors walk through here to the islands round the lagoon.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'universal_islands_of_adventure',
  title: 'Universal Islands of Adventure',
  anchor: [-81.468381,28.4720977],
  heading: -0.14189526818713902,
  description: 'The Port of Entry of Universal\'s Islands of Adventure in Orlando: the Pharos lighthouse at the gate and the seaport street behind it. Visitors walk through here to the islands round the lagoon.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  deg: 0,
  tone: {
    wall: 'cfa468',
    wall2: 'dcc9a0',
    roof: 'a5583a',
    roof2: '3f8583',
    trim: 'dfd0ac',
    base: 'a08c6c',
    glass: '37464a',
    door: '6a4a30',
    metal: '3f8583',
    gold: 'c79a3a'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stone_sandstone',
    trim: 'stone_sandstone',
    roof: 'tile_ceramic',
    roof2: 'metal_copper',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: {
        ring: [[-41,13.6],[-29,10.7],[-18.5,8],[-11.9,0.4],[6.2,-1.6],[7.6,3.4],[12.9,12.8],[26.6,23.2],[17.6,30.1],[-41.4,46.1]]
      },
      h: 7.6,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, slot: 'base', color: 'bdb3a0' }
    },
    {
      of: {
        ring: [[-55.5,-22.9],[-8.4,-36.3],[-6,-28.9],[1.4,-28.2],[0.6,-17.7],[-13,-15.8],[-29,-14.5],[-40,-13],[-48.4,-4.2],[-52.4,-12.4]]
      },
      h: 7.8,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'd8bd8c',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, slot: 'base', color: 'bdb3a0' }
    },
    {
      of: {
        ring: [[-16.5,-52.1],[38.5,-67.9],[45.8,-54.1],[33.5,-50.7],[27.4,-54.6],[19.2,-43.6],[13.3,-33],[4.4,-36],[-2,-39.3],[-7.5,-33.7],[-12,-37.3]]
      },
      h: 6.8,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'c08a5c',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, slot: 'base', color: 'bdb3a0' }
    },
    {
      of: {
        ring: [[-69.8,36.7],[-84.5,38],[-88.5,47.5],[-84,58.3],[-64.5,56.9],[-67.6,44.8],[-51.6,45.2],[-43.4,40],[-42.6,30.7],[-51.2,33.2],[-57.8,33.9]]
      },
      h: 7.2,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'd9b98a',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, slot: 'base', color: 'bdb3a0' }
    },
    {
      of: {
        ring: [[-104,9],[-107,20.8],[-98.8,25.2],[-82.9,23.4],[-73.8,18.2],[-63.8,4.8],[-70,-18.5],[-103.8,-15.7],[-111.5,1]]
      },
      h: 6.2,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'c99a62',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7, slot: 'base', color: 'bdb3a0' }
    },
    {
      of: { rect: [-5.5,5.6,11,9.5,0] },
      h: 11,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'c98468',
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 26, over: 0.7 }
    },
    {
      of: { rect: [4.4,6.6,7,8,0] },
      h: 14.2,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'e0cda2',
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 5.4, slot: 'roof2', color: '3f8583' },
      near: 1
    },
    {
      of: { rect: [16,22.4,12,9.5,37] },
      h: 10.6,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'cf9a56',
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      near: 1
    },
    {
      of: { rect: [-34.5,19.4,11,13,-15] },
      h: 10.4,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'e2cfa6',
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      near: 1
    },
    {
      of: { rect: [-33.5,-20.2,11.5,10,-8] },
      h: 11.4,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'b9724c',
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 26, over: 0.7 }
    },
    {
      of: { rect: [-13,-25.2,9,12,-15] },
      h: 10.2,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'dfc393',
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      near: 1
    },
    {
      of: { rect: [31,-57.6,13,9,-15] },
      h: 10.4,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'd9b078',
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      near: 1
    },
    {
      of: { rect: [-89,5,20,17,-15] },
      h: 10.6,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'd6b27a',
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      near: 1
    },
    {
      of: { rect: [-77,48,13,12,-12] },
      h: 10.6,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'c47e5a',
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 26, over: 0.7 },
      near: 1
    },
    {
      of: {
        ring: [[-18.65,10.06],[-18.65,5.54],[-21.84,2.35],[-26.36,2.35],[-29.55,5.54],[-29.55,10.06],[-26.36,13.25],[-21.84,13.25]]
      },
      h: 12,
      floors: 3,
      face: { style: 'arched', bay: 3.2, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'e3d2a8',
      cornice: 'corbel',
      roof: { type: 'dome', rise: 5.4, slot: 'roof2', color: '3f8583', finial: true }
    },
    {
      of: {
        ring: [[18.33,-38.06],[18.33,-41.74],[15.74,-44.33],[12.06,-44.33],[9.47,-41.74],[9.47,-38.06],[12.06,-35.47],[15.74,-35.47]]
      },
      h: 12.4,
      floors: 3,
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'dcc08e',
      cornice: 'corbel',
      roof: { type: 'dome', rise: 4.6, slot: 'roof', color: 'a5583a', finial: true }
    },
    {
      of: {
        ring: [[-17.82,-18.29],[-17.82,-21.51],[-20.09,-23.78],[-23.31,-23.78],[-25.58,-21.51],[-25.58,-18.29],[-23.31,-16.02],[-20.09,-16.02]]
      },
      near: 1,
      h: 13.2,
      floors: 3,
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'dba86a',
      cornice: 'corbel',
      roof: { type: 'onion', rise: 5.6, slot: 'roof2', color: 'b07c2e', finial: true }
    },
    {
      of: {
        ring: [[-40.83,-8.55],[-40.83,-11.85],[-43.15,-14.17],[-46.45,-14.17],[-48.77,-11.85],[-48.77,-8.55],[-46.45,-6.23],[-43.15,-6.23]]
      },
      near: 1,
      h: 12,
      floors: 3,
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'e0cfa8',
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5.4, color: 'a5583a', finial: true }
    },
    {
      of: {
        ring: [[37.2,27],[31.5,26.2],[30.7,31.6],[22,33.9],[19.8,41.9],[33.8,48.9],[41.6,49.9],[42.8,41.5],[52.4,42.3],[52.8,37.7],[44.5,36.8],[44.3,30.2]]
      },
      near: 1,
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'd8bd8c',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.7 }
    },
    {
      of: { ring: [[51.9,3.1],[60.1,5.1],[61.3,-10.4],[60,-15.5],[48,-10.9]] },
      near: 1,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'cfa468',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.7 }
    },
    {
      of: { ring: [[44.5,-39.3],[52,-34.3],[59,-39.3],[54.3,-54.2],[40.8,-48.1]] },
      near: 1,
      h: 4.6,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'dcc9a0',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.7 }
    },
    {
      of: { rect: [57.5,32.2,8.4,9,6] },
      near: 1,
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.56, lights: [2,3], surround: 'arch', frame: '4a5a58' },
      color: 'cfa468',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.7 }
    }
  ],
  parts: [
    {
      t: 'rock',
      at: [73.6,3.4],
      w: 15.4,
      d: 13.4,
      h: 4.4,
      shape: 'table',
      rough: 0.1,
      seed: 5,
      slot: 'base',
      color: '9c8260'
    },
    {
      t: 'turned',
      at: [73.6,3.7],
      slot: 'wall2',
      color: 'e0d0a8',
      layers: [[2,4.7],[8.6,4.3],[8.61,4.8],[9.6,4.8],[9.61,3.6],[28.6,2.35],[28.61,2.35],[29.6,3.2],[30.6,3.2],[30.61,2],[34.4,1.85],[35,2.5],[35.7,2.5]]
    },
    { t: 'turned', at: [73.6,3.7], slot: 'glass', color: 'd9c26a', layers: [[35.6,1.25],[38.3,1.25]] },
    {
      t: 'turned',
      at: [73.6,3.7],
      slot: 'roof2',
      color: '3f8583',
      layers: [[38.2,2.15],[38.6,2.2],[39.7,1.7],[40.7,0.8],[41.2,0.3],[43,0.05]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'e0d0a8',
      near: 1,
      lines: [
        [[75.44999999999999,35.6,3.7],[75.44999999999999,38.3,3.7],0.16],
        [[74.9081475451951,35.6,5.008147545195113],[74.9081475451951,38.3,5.008147545195113],0.16],
        [[73.6,35.6,5.550000000000001],[73.6,38.3,5.550000000000001],0.16],
        [[72.29185245480488,35.6,5.008147545195113],[72.29185245480488,38.3,5.008147545195113],0.16],
        [[71.75,35.6,3.7000000000000006],[71.75,38.3,3.7000000000000006],0.16],
        [[72.29185245480488,35.6,2.391852454804887],[72.29185245480488,38.3,2.391852454804887],0.16],
        [[73.6,35.6,1.85],[73.6,38.3,1.85],0.16],
        [[74.9081475451951,35.6,2.391852454804887],[74.9081475451951,38.3,2.391852454804887],0.16]
      ]
    },
    {
      t: 'turned',
      at: [73.6,3.7],
      slot: 'trim',
      color: 'b9834f',
      near: 1,
      n: 16,
      layers: [[14.6,3.32],[14.8,3.5],[15.3,3.48],[15.5,3.24]]
    },
    {
      t: 'turned',
      at: [73.6,3.7],
      slot: 'trim',
      color: 'b9834f',
      near: 1,
      n: 16,
      layers: [[21.6,2.86],[21.8,3.04],[22.3,3.02],[22.5,2.78]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      near: 1,
      at: [[76.8822,12,3.7,0.5,1.9,0.9,0],[73.6,12,6.982200000000001,0.5,1.9,0.9,90],[70.31779999999999,12,3.7000000000000006,0.5,1.9,0.9,180],[73.6,12,0.41780000000000017,0.5,1.9,0.9,270],[76.12238559106255,17.6,5.1563,0.5,1.9,0.9,30],[72.1437,17.6,6.222385591062556,0.5,1.9,0.9,120],[71.07761440893744,17.6,2.2437,0.5,1.9,0.9,210],[75.0563,17.6,1.1776144089374445,0.5,1.9,0.9,300],[74.8253,24.6,5.822281854514145,0.5,1.9,0.9,60],[71.47771814548585,24.6,4.9253,0.5,1.9,0.9,150],[72.37469999999999,24.6,1.5777181454858553,0.5,1.9,0.9,240],[75.72228185451414,24.6,2.474699999999999,0.5,1.9,0.9,330]]
    },
    {
      t: 'boxes',
      slot: 'door',
      near: 1,
      at: [[77.89836992698635,4.4,4.851744750706217,0.5,3,1.7,15],[74.75174475070621,4.4,7.998369926986355,0.5,3,1.7,75],[70.45337482371986,4.4,6.846625176280137,0.5,3,1.7,135],[69.30163007301364,4.4,2.5482552492937827,0.5,3,1.7,195],[72.44825524929378,4.4,-0.5983699269863543,0.5,3,1.7,255],[76.74662517628013,4.4,0.5533748237198628,0.5,3,1.7,315]]
    },
    { t: 'gate', at: [-8.3,-7.9], deg: 90, w: 17.6, h: 9.6, thick: 7, color: 'b98a5c', arches: [{"w":7.4,"h":6.6}] },
    {
      t: 'boxes',
      deg: 0,
      slot: 'wall',
      color: 'e0cda2',
      near: 1,
      at: [[-8.3,9.6,-13.6,5,4.6,4.6],[-8.3,9.6,-2.2,5,4.6,4.6]]
    },
    {
      t: 'turned',
      at: [-8.3,-13.6],
      slot: 'roof2',
      color: '3f8583',
      near: 1,
      n: 8,
      layers: [[14,2.9],[15.6,2.1],[17.4,0.9],[19,0.06]]
    },
    {
      t: 'turned',
      at: [-8.3,-2.2],
      slot: 'roof2',
      color: '3f8583',
      near: 1,
      n: 8,
      layers: [[14,2.9],[15.6,2.1],[17.4,0.9],[19,0.06]]
    },
    { t: 'gate', at: [-74.9,28], deg: 104, w: 19, h: 8.6, thick: 7, color: 'c79a66', arches: [{"w":8,"h":6}] },
    { t: 'minaret', at: [-1.6,-20.6], r: 1.7, h: 19, balconies: 2, top: 'onion', topColor: 'b07c2e', near: 1 },
    { t: 'minaret', at: [-40.4,14.6], r: 1.4, h: 16.5, balconies: 1, top: 'onion', topColor: '3f8583', near: 1 },
    { t: 'dome', at: [-89,5], y: 13, r: 3.6, drum: 1.6, rise: 4, dome: 'a5583a', near: 1 },
    {
      t: 'turned',
      at: [29,-28],
      slot: 'roof2',
      color: 'c65a34',
      near: 1,
      n: 8,
      layers: [[3.5,3.6],[4.3,1.872],[5.4,0.7200000000000001],[7,0.06]]
    },
    { t: 'turned', at: [29,-28], slot: 'trim', color: '7a6a52', near: 1, n: 5, layers: [[0,0.14],[7.4,0.1]] },
    {
      t: 'turned',
      at: [31.5,-20.5],
      slot: 'roof2',
      color: 'd9a441',
      near: 1,
      n: 8,
      layers: [[3.5,3.6],[4.3,1.872],[5.4,0.7200000000000001],[7,0.06]]
    },
    { t: 'turned', at: [31.5,-20.5], slot: 'trim', color: '7a6a52', near: 1, n: 5, layers: [[0,0.14],[7.4,0.1]] },
    {
      t: 'turned',
      at: [33,-12.5],
      slot: 'roof2',
      color: '3f8583',
      near: 1,
      n: 8,
      layers: [[3.5,3.6],[4.3,1.872],[5.4,0.7200000000000001],[7,0.06]]
    },
    { t: 'turned', at: [33,-12.5], slot: 'trim', color: '7a6a52', near: 1, n: 5, layers: [[0,0.14],[7.4,0.1]] },
    {
      t: 'turned',
      at: [33,-4.5],
      slot: 'roof2',
      color: 'c65a34',
      near: 1,
      n: 8,
      layers: [[3.5,3.6],[4.3,1.872],[5.4,0.7200000000000001],[7,0.06]]
    },
    { t: 'turned', at: [33,-4.5], slot: 'trim', color: '7a6a52', near: 1, n: 5, layers: [[0,0.14],[7.4,0.1]] },
    {
      t: 'turned',
      at: [31,3.5],
      slot: 'roof2',
      color: 'd9a441',
      near: 1,
      n: 8,
      layers: [[3.5,3.6],[4.3,1.872],[5.4,0.7200000000000001],[7,0.06]]
    },
    { t: 'turned', at: [31,3.5], slot: 'trim', color: '7a6a52', near: 1, n: 5, layers: [[0,0.14],[7.4,0.1]] }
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
