// Concatedral de San Nicolás, Alicante: The Co-cathedral of Saint Nicholas in Alicante: a plain tall stone church of the early 17th century with a blue tiled dome over the crossing, a square bell tower with a small dark dome, the domed Communion chapel beside it and a cloister to the north.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'concatedral_de_san_nicolas_alicante',
  title: 'Concatedral de San Nicolás, Alicante',
  anchor: [-0.48257681,38.34561432],
  heading: 160.25316339,
  description: 'The Co-cathedral of Saint Nicholas in Alicante: a plain tall stone church of the early 17th century with a blue tiled dome over the crossing, a square bell tower with a small dark dome, the domed Communion chapel beside it and a cloister to the north.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 7 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[24.21,-4.13],[24.38,-5.32],[23.86,-5.26],[22.63,-32.31],[-18.64,-31.7],[-26.51,-27.81],[-30.6,-20.57],[-29.78,-11.07],[-29.84,-1.89],[-17.1,-2.04],[-17.08,-2.79]]
    },
    { ring: [[-13.16,-31.73],[-13.12,-26.99],[6.29,-26.98],[6.1,-32.03]] },
    { ring: [[5.93,-7.96],[5.7,-10.78],[6.29,-11.07],[6.29,-26.98],[-13.12,-26.99],[-12.08,-7.7]] },
    {
      ring: [[12.66,-4.55],[12.76,-8.99],[11.68,-10.12],[6.49,-10.24],[5.73,-9.52],[5.92,-4.47],[6.34,-3.58],[11.9,-3.82]]
    },
    {
      ring: [[28.24,-5.67],[24.38,-5.32],[24.21,-4.13],[15.38,-3.82],[14.96,8.47],[16.43,8.5],[16.23,7.68],[29.14,7.09]]
    },
    { ring: [[-29.84,-1.89],[-30.82,31.35],[-16.84,31.88],[-16.6,27.74],[-13.86,27.74],[-13.1,-2.1]] },
    { ring: [[15.8,23.45],[31.03,21.21],[29.14,7.09],[16.23,7.68]] }
  ],
  ground: {
    x: -35.7,
    z: -36.8,
    step: 6,
    nx: 13,
    h: [-2.9,-2.5,-2.1,-1.8,-1.4,-1,-0.7,-0.5,-0.3,-0.2,-0.1,-0.1,-0.1,-2.7,-2.3,-1.9,-1.6,-1.2,-0.8,-0.6,-0.3,-0.2,-0.1,0,0,0,-2.5,-2.2,-1.8,-1.4,-1,-0.7,-0.4,-0.2,-0.1,0,0.1,0,0,-2.4,-2,-1.6,-1.2,-0.9,-0.6,-0.3,-0.1,0,0.1,0.1,0,0,-2.2,-1.9,-1.5,-1.1,-0.8,-0.5,-0.2,0,0.1,0.2,0.1,0,0,-2,-1.7,-1.3,-0.9,-0.6,-0.3,-0.1,0,0.1,0.2,0.1,0.1,0,-1.8,-1.5,-1.1,-0.7,-0.5,-0.2,0,0.1,0.2,0.2,0.1,0.1,0,-1.6,-1.2,-0.8,-0.5,-0.3,0,0.1,0.2,0.3,0.2,0.2,0.1,0,-1.3,-0.9,-0.6,-0.3,-0.1,0.1,0.3,0.4,0.4,0.3,0.3,0.1,0,-1,-0.6,-0.3,-0.1,0.1,0.3,0.4,0.5,0.5,0.4,0.3,0.2,0.1,-0.6,-0.3,0,0.2,0.4,0.4,0.5,0.6,0.5,0.5,0.4,0.3,0.2,-0.2,0.1,0.3,0.5,0.6,0.6,0.7,0.7,0.6,0.6,0.5,0.4,0.3,0.1,0.3,0.5,0.7,0.8,0.9,0.9,0.8,0.8,0.7,0.6,0.5,0.5,0.3,0.5,0.7,0.9,1,1.1,1.1,1,0.9,0.9,0.8,0.7,0.7]
  }
};

const design = {
  tone: {
    wall: 'bda683',
    wall2: 'a98a6b',
    trim: 'cdb999',
    roof: 'a99a82',
    base: 'a28d6e',
    glass: '353a3e',
    door: '5a4232',
    gold: '8a8f94'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'brick',
    trim: 'stone_sandstone',
    roof: 'tile_glazed',
    roof2: 'tile_ceramic',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: 'part:0',
      h: 13,
      floors: 1,
      face: 'blank',
      base: { h: 1.2 },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', slot: 'wall', color: 'ab9c82', parapet: 0.3 }
    },
    {
      of: { ring: [[-16.6,-9.2],[23.7,-9.2],[23,-26.8],[-16.6,-26.8]] },
      h: 20.8,
      floors: [13,7.8],
      face: { style: 'arched', bay: 5.5, w: 1.8, h: 0.5, rows: { "0": null } },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 15, slot: 'roof2', color: 'b98d70', over: 0.2, verge: 'coped' }
    },
    {
      of: { circle: [-16.6,-17.6,8.4,12,0] },
      h: 20.8,
      floors: [13,7.8],
      face: { style: 'slits', bay: 4, w: 1, h: 0.5, rows: { "0": null } },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'cone', rise: 2.2, slot: 'wall', color: 'ab9c82', finial: false }
    },
    {
      of: 'part:1',
      h: 21,
      floors: [13,8],
      face: { style: 'arched', n: 1, bay: 99, w: 2.6, h: 0.5, rows: { "0": null } },
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', slot: 'wall', color: 'ab9c82' }
    },
    {
      of: 'part:2',
      h: 24,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', slot: 'wall', color: 'ab9c82' }
    },
    {
      of: 'part:3',
      h: 30.4,
      floors: [15,7.6,7.8],
      slot: 'wall2',
      face: {
        style: 'slits',
        n: 1,
        bay: 99,
        w: 0.8,
        h: 0.3,
        rows: { "2": { style: 'arched', n: 1, bay: 99, w: 2.2, h: 0.62, lights: [1,1], glass: '2a2c2e' } }
      },
      faces: { "0": 'blank', "2": 'blank', "4": 'blank', "6": 'blank' },
      base: { h: 1 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', slot: 'wall', parapet: 0.7 }
    },
    {
      of: 'part:4',
      h: 13,
      floors: 2,
      face: { style: 'arched', bay: 5, w: 1.2, h: 0.4 },
      cornice: 'simple',
      roof: { type: 'flat', slot: 'wall', color: 'ab9c82', parapet: 0.4 }
    },
    {
      of: { rect: [1.1,1,28.8,8,-1.4] },
      h: 7.6,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: 'b98d70' }
    },
    {
      of: { rect: [1.1,25.2,29.8,5.6,-1.4] },
      h: 7.66,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: 'b98d70' }
    },
    {
      of: { rect: [-10.7,13.7,5.6,17.4,-1.4] },
      h: 7.52,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: 'b98d70' }
    },
    {
      of: { rect: [12.6,13.7,6.2,17.4,-1.4] },
      h: 7.46,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 1.6, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: 'b98d70' }
    },
    {
      of: 'part:5',
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.5, surround: 'none', lights: [2,3] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 14, slot: 'roof2', color: 'b98d70' }
    },
    {
      of: 'part:6',
      h: 14,
      floors: 4,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.5, surround: 'none', lights: [2,3] },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 14, slot: 'roof2', color: 'b98d70' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-2.8,-17.5],
      y: 24,
      r: 8.2,
      n: 'round',
      drum: 4.6,
      rise: 8.2,
      wins: 8,
      ribs: 16,
      ribColor: 'c9d3d8',
      dome: '7ba3c4',
      color: 'c7b08c',
      lantern: 3.6,
      lanternR: 1.25,
      finial: 'cross',
      finialH: 1.8
    },
    {
      t: 'dome',
      at: [9.3,-6.9],
      y: 30.3,
      r: 2.7,
      n: 8,
      drum: 3.4,
      rise: 2.9,
      wins: 8,
      ribs: 8,
      ribColor: '8f9aa6',
      dome: '34507e',
      color: 'a98a6b',
      slot: 'wall2',
      lantern: 1,
      lanternR: 0.4,
      finial: 'cross',
      finialH: 1.6
    },
    { t: 'finial', near: 1, at: [6.2,31,-10], h: 1.5, kind: 'ball', color: 'c7b08c' },
    { t: 'finial', near: 1, at: [12.4,31,-9.9], h: 1.5, kind: 'ball', color: 'c7b08c' },
    { t: 'finial', near: 1, at: [12.4,31,-4.1], h: 1.5, kind: 'ball', color: 'c7b08c' },
    { t: 'finial', near: 1, at: [6.3,31,-3.9], h: 1.5, kind: 'ball', color: 'c7b08c' },
    {
      t: 'dome',
      at: [22.3,1.2],
      y: 13,
      r: 5.5,
      n: 8,
      drum: 4.6,
      rise: 4.9,
      wins: 8,
      ribs: 8,
      ribColor: 'a9aeb2',
      dome: '39465e',
      color: 'c7b08c',
      lantern: 1.8,
      lanternR: 0.6,
      finial: 'cross',
      finialH: 1.2
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'b39d7a',
      at: [[11.3,12.6,-29.4,1.1,6.4,5.2],[11.3,12.6,-6.8,1.1,6.4,4.8],[17.2,12.6,-29.4,1.1,6.4,5.2],[17.2,12.6,-6.8,1.1,6.4,4.8],[22.6,12.6,-29.4,1.1,6.4,5.2],[22.6,12.6,-6.8,1.1,6.4,4.8],[-14.8,12.6,-29.2,1.1,6.4,5],[-14.8,12.6,-6.2,1.1,6.4,5.4],[-25.78,12.6,-12.1,4.6,5.6,1.1,150],[-27.2,12.6,-17.4,4.6,5.6,1.1,180],[-25.78,12.6,-22.7,4.6,5.6,1.1,210]]
    },
    { t: 'portal', mass: 0, edge: 2, w: 8.4, h: 9, d: 0.7, rise: 2, doorW: 3, doorH: 5.6, head: 'round' },
    { t: 'relief', mass: 0, edge: 2, w: 4.4, y: 9.4, h: 3.4, d: 0.5, color: 'cdb999' }
  ],
  bury: 0.94
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
