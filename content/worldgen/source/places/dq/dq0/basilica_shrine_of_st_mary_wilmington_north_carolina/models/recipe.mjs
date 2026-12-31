// Basilica Shrine of St. Mary: The Basilica Shrine of St. Mary: a Spanish Baroque church of red brick with two square belfries capped by small domes, a curved and finialled gable with an octagonal window between them, a mosaic over the door, and a broad low green dome over the crossing with arched gables round it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'basilica_shrine_of_st_mary_wilmington_north_carolina',
  title: 'Basilica Shrine of St. Mary',
  anchor: [-77.94340976,34.23221277],
  heading: 85.91438322,
  description: 'The Basilica Shrine of St. Mary: a Spanish Baroque church of red brick with two square belfries capped by small domes, a curved and finialled gable with an octagonal window between them, a mosaic over the door, and a broad low green dome over the crossing with arched gables round it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  ground: false,
  tone: {
    wall: '9c5a44',
    wall2: '87402f',
    trim: 'c4b49c',
    roof: '7faa9c',
    roof2: 'a0624a',
    base: '8a7466',
    glass: '2e3842',
    door: '4a2c22',
    gold: 'c0a050'
  },
  mat: { wall: 'brick', roof: 'metal_copper', roof2: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [2.95,11.5,13.6,15.4,0] },
      h: 13.4,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.4, h: 0.6, sillAt: 0.22, frame: 'd8ccb4', surround: 'arch', trim: '87402f' },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      corniceColor: '87402f',
      base: { h: 1, out: 0.2, color: '8a7466' },
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [0.25,-0.9,19.5,14.4,0] },
      y: 0.02,
      h: 11.8,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.4, h: 0.6, sillAt: 0.22, frame: 'd8ccb4', surround: 'arch', trim: '87402f' },
      cornice: 'corbel',
      corniceColor: '87402f',
      base: { h: 1, out: 0.2 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [0.55,-11.8,12,8,0] },
      y: 0.04,
      h: 10,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.4, h: 0.6, sillAt: 0.22, frame: 'd8ccb4', surround: 'arch', trim: '87402f' },
      cornice: 'corbel',
      corniceColor: '87402f',
      roof: { type: 'hip', pitch: 18, slot: 'roof2' }
    },
    {
      of: { apse: [0.55,-15.5,4.6,180,7,0] },
      y: 0.06,
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 2.8, w: 0.9, h: 0.6, sillAt: 0.22, frame: 'd8ccb4', surround: 'arch', trim: '87402f' },
      cornice: 'simple',
      corniceColor: '87402f',
      roof: { type: 'hip', pitch: 24, slot: 'roof2' }
    },
    {
      of: { rect: [5.4,-17,6.6,6,0] },
      y: 0.08,
      h: 4.4,
      floors: 1,
      face: { style: 'mill', bay: 2.2, w: 1, h: 0.4 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-2.35,17.3],
      w: 4.6,
      h: 21.5,
      stages: [2.4,0.8,1.1],
      belfry: { n: 1, w: 1.4, h: 0.72, head: 'round' },
      quoins: false,
      top: 'none',
      color: '9c5a44'
    },
    { t: 'box', at: [-2.35,9.6,17.3], size: [5.15,0.5,5.15], color: '87402f' },
    { t: 'box', at: [-2.35,15.6,17.3], size: [5.15,0.5,5.15], color: '87402f' },
    { t: 'box', at: [-2.35,21.1,17.3], size: [5.15,0.5,5.15], color: '87402f' },
    {
      t: 'turned',
      at: [-4.45,15.200000000000001],
      layers: [[21.6,0.28],[22.5,0.28],[22.8,0.4],[23.3,0.05]],
      color: '9c5a44',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.25,15.200000000000001],
      layers: [[21.6,0.28],[22.5,0.28],[22.8,0.4],[23.3,0.05]],
      color: '9c5a44',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-0.25,19.400000000000002],
      layers: [[21.6,0.28],[22.5,0.28],[22.8,0.4],[23.3,0.05]],
      color: '9c5a44',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-4.45,19.400000000000002],
      layers: [[21.6,0.28],[22.5,0.28],[22.8,0.4],[23.3,0.05]],
      color: '9c5a44',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.35,17.3],
      layers: [[21.6,1.9],[22.8,1.9],[23,2.15],[23.2,2.15],[23.3,1.75],[24.4,1.55],[25.2,0.95],[25.6,0.35],[25.8,0.45],[26.5,0.4],[26.9,0.08]],
      color: 'a0624a',
      n: 8
    },
    { t: 'finial', at: [-2.35,17.3], y: 26.9, kind: 'cross', h: 1.2 },
    {
      t: 'tower',
      at: [8.25,17.3],
      w: 4.6,
      h: 21.5,
      stages: [2.4,0.8,1.1],
      belfry: { n: 1, w: 1.4, h: 0.72, head: 'round' },
      quoins: false,
      top: 'none',
      color: '9c5a44'
    },
    { t: 'box', at: [8.25,9.6,17.3], size: [5.15,0.5,5.15], color: '87402f' },
    { t: 'box', at: [8.25,15.6,17.3], size: [5.15,0.5,5.15], color: '87402f' },
    { t: 'box', at: [8.25,21.1,17.3], size: [5.15,0.5,5.15], color: '87402f' },
    {
      t: 'turned',
      at: [6.15,15.200000000000001],
      layers: [[21.6,0.28],[22.5,0.28],[22.8,0.4],[23.3,0.05]],
      color: '9c5a44',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [10.35,15.200000000000001],
      layers: [[21.6,0.28],[22.5,0.28],[22.8,0.4],[23.3,0.05]],
      color: '9c5a44',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [10.35,19.400000000000002],
      layers: [[21.6,0.28],[22.5,0.28],[22.8,0.4],[23.3,0.05]],
      color: '9c5a44',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [6.15,19.400000000000002],
      layers: [[21.6,0.28],[22.5,0.28],[22.8,0.4],[23.3,0.05]],
      color: '9c5a44',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [8.25,17.3],
      layers: [[21.6,1.9],[22.8,1.9],[23,2.15],[23.2,2.15],[23.3,1.75],[24.4,1.55],[25.2,0.95],[25.6,0.35],[25.8,0.45],[26.5,0.4],[26.9,0.08]],
      color: 'a0624a',
      n: 8
    },
    { t: 'finial', at: [8.25,17.3], y: 26.9, kind: 'cross', h: 1.2 },
    { t: 'front', mass: 0, edge: 0, x: 6.8, shape: 'baroque', w: 6.1, h: 5.4, thick: 0.6, finial: 'cross', urns: true },
    { t: 'rose', mass: 0, edge: 0, x: 6.8, y: 12.6, r: 1.1, petals: 8 },
    { t: 'box', at: [-0.34999999999999964,1,19.35], size: [0.6,8,0.45], color: '87402f' },
    { t: 'box', at: [0.75,1,19.35], size: [0.6,8,0.45], color: '87402f' },
    { t: 'box', at: [5.15,1,19.35], size: [0.6,8,0.45], color: '87402f' },
    { t: 'box', at: [6.25,1,19.35], size: [0.6,8,0.45], color: '87402f' },
    { t: 'box', at: [2.95,9,19.4], size: [7.6,0.8,0.6], color: '87402f' },
    { t: 'box', at: [2.95,5.9,19.4], size: [7.6,0.4,0.55], color: '87402f' },
    { t: 'door', mass: 0, edge: 0, x: 6.8, w: 2.6, h: 4.2, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 0, x: 6.8, y: 4.3, w: 2.2, h: 1.3, head: 'round', frame: 'c0a050', glass: 'b09458' },
    { t: 'window', mass: 0, edge: 0, x: 4.05, y: 2, w: 0.9, h: 2.8, head: 'round', frame: 'c4b49c' },
    { t: 'window', mass: 0, edge: 0, x: 9.55, y: 2, w: 0.9, h: 2.8, head: 'round', frame: 'c4b49c' },
    { t: 'steps', mass: 0, edge: 0, w: 7, h: 1, n: 5, out: 0.6 },
    { t: 'front', mass: 1, edge: 1, shape: 'arch', w: 12.6, h: 4.2, thick: 0.6 },
    { t: 'window', at: [10.1,-0.9], deg: -90, y: 12.3, w: 5.6, h: 2.9, head: 'round', frame: 'c4b49c' },
    { t: 'front', mass: 1, edge: 3, shape: 'arch', w: 12.6, h: 4.2, thick: 0.6 },
    { t: 'window', at: [-9.6,-0.9], deg: 90, y: 12.3, w: 5.6, h: 2.9, head: 'round', frame: 'c4b49c' },
    { t: 'bay', mass: 1, edge: 3, x: 3.4, w: 3.6, depth: 1.4, h: 7, shape: 'bow', floors: 2, roof: 'hip' },
    {
      t: 'dome',
      at: [0.55,-0.9],
      y: 12.2,
      r: 6.6,
      n: 8,
      drum: 2.6,
      wins: 8,
      rise: 4.6,
      ribs: 16,
      shape: 'dome',
      dome: '7faa9c',
      lantern: 2.6,
      lanternR: 1.1,
      finial: 'cross',
      finialH: 1.4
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
