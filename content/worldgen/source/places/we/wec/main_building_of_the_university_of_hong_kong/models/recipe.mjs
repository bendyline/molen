// Main Building of the University of Hong Kong: Edwardian Baroque university building of 1912: red brick with pale stone dressings, two-storey colonnades over a rusticated ground floor, domed corner turrets and a central clock tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'main_building_of_the_university_of_hong_kong',
  title: 'Main Building of the University of Hong Kong',
  anchor: [114.13786298,22.28404752],
  heading: 0.807,
  description: 'Edwardian Baroque university building of 1912: red brick with pale stone dressings, two-storey colonnades over a rusticated ground floor, domed corner turrets and a central clock tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 4,
  tone: { wall: 'e6cdb9', trim: 'f0dfce', roof: 'cfcac0', base: 'c4b3a2', glass: '3c474d', door: '5b3a2a', gold: 'b9bcbc' },
  mat: { wall: 'stone_granite', trim: 'stucco', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: {
        ring: [[41.7,-31.1],[14.3,-31.2],[14.2,-32.7],[-42.4,-32.9],[-42.4,38.4],[-24.2,38.4],[-24.3,34.8],[26.9,34.9],[26.6,37.7],[41.3,37.7]],
        holes: [
          [[9.9,8.3],[9.8,23],[23.4,23.3],[23.5,8.5]],
          [[-22.5,-17.2],[-22.6,-2.6],[-8.5,-2.5],[-8.4,-16.8]],
          [[-21.9,8.2],[-21.9,23.1],[-8.7,23.2],[-8.6,8.3]],
          [[9.8,-16.3],[9.8,-2.4],[23.5,-2.3],[23.6,-16.2]]
        ]
      },
      h: 4.9,
      floors: 1,
      face: { bay: 4.2, w: 1.7, h: 0.54, head: 'segment', lights: [2,3], surround: 'arch' },
      courtFace: { bay: 4.2, w: 1.7, h: 0.6, head: 'round', surround: 'none' },
      base: { h: 0.8, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[41.7,-31.1],[14.3,-31.2],[14.2,-32.7],[-42.4,-32.9],[-42.4,38.4],[-24.2,38.4],[-24.3,34.8],[26.9,34.9],[26.6,37.7],[41.3,37.7]],
        holes: [
          [[9.9,8.3],[9.8,23],[23.4,23.3],[23.5,8.5]],
          [[-22.5,-17.2],[-22.6,-2.6],[-8.5,-2.5],[-8.4,-16.8]],
          [[-21.9,8.2],[-21.9,23.1],[-8.7,23.2],[-8.6,8.3]],
          [[9.8,-16.3],[9.8,-2.4],[23.5,-2.3],[23.6,-16.2]]
        ]
      },
      grow: -3.2,
      y: 4.9,
      h: 8.6,
      floors: 2,
      color: 'a05c48',
      face: { bay: 4.2, w: 1.5, h: 0.66, lights: [2,4], surround: 'flat' },
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[41.7,-31.1],[14.3,-31.2],[14.2,-32.7],[-42.4,-32.9],[-42.4,38.4],[-24.2,38.4],[-24.3,34.8],[26.9,34.9],[26.6,37.7],[41.3,37.7]],
        holes: [
          [[9.9,8.3],[9.8,23],[23.4,23.3],[23.5,8.5]],
          [[-22.5,-17.2],[-22.6,-2.6],[-8.5,-2.5],[-8.4,-16.8]],
          [[-21.9,8.2],[-21.9,23.1],[-8.7,23.2],[-8.6,8.3]],
          [[9.8,-16.3],[9.8,-2.4],[23.5,-2.3],[23.6,-16.2]]
        ]
      },
      grow: -0.05,
      y: 13.5,
      h: 1.15,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 1.1,
      roof: { type: 'flat', parapet: 0.95, color: '8d8a84' }
    },
    {
      of: { rect: [37.3,-26.7,8.6,8.6,0] },
      h: 15.3,
      floors: [4.9,5.2,5.2],
      color: 'a05c48',
      face: { bay: 9, n: 1, w: 2, h: 0.6, lights: [2,3], surround: 'arch', rows: { "0": null, "2": { head: 'round' } } },
      base: false,
      quoins: 'e6cdb9',
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8, color: '8d8a84' }
    },
    {
      of: { rect: [-38,-28.5,8.6,8.6,0] },
      h: 15.3,
      floors: [4.9,5.2,5.2],
      color: 'a05c48',
      face: { bay: 9, n: 1, w: 2, h: 0.6, lights: [2,3], surround: 'arch', rows: { "0": null, "2": { head: 'round' } } },
      base: false,
      quoins: 'e6cdb9',
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8, color: '8d8a84' }
    },
    {
      of: { rect: [-38,34,8.6,8.6,0] },
      h: 15.3,
      floors: [4.9,5.2,5.2],
      color: 'a05c48',
      face: { bay: 9, n: 1, w: 2, h: 0.6, lights: [2,3], surround: 'arch', rows: { "0": null, "2": { head: 'round' } } },
      base: false,
      quoins: 'e6cdb9',
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8, color: '8d8a84' }
    },
    {
      of: { rect: [37,33.3,8.6,8.6,0] },
      h: 15.3,
      floors: [4.9,5.2,5.2],
      color: 'a05c48',
      face: { bay: 9, n: 1, w: 2, h: 0.6, lights: [2,3], surround: 'arch', rows: { "0": null, "2": { head: 'round' } } },
      base: false,
      quoins: 'e6cdb9',
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8, color: '8d8a84' }
    },
    {
      of: { rect: [-0.6,-29.5,29.8,11,0] },
      h: 15,
      floors: [4.9,5.1,5],
      color: 'a05c48',
      face: { bay: 3.5, w: 1.4, h: 0.62, lights: [2,3], surround: 'flat', rows: { "0": null } },
      base: false,
      quoins: 'e6cdb9',
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6, color: '8d8a84' }
    },
    {
      of: { rect: [-0.3,-34.4,10.2,9.2,0] },
      h: 15.2,
      floors: [4.9,5.2,5.1],
      color: 'a05c48',
      face: {
        bay: 3.1,
        w: 1.5,
        h: 0.64,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { head: 'round', w: 2, h: 0.72, sillAt: 0.03, surround: 'arch' }, "2": { head: 'round' } }
      },
      base: false,
      quoins: 'e6cdb9',
      courses: true,
      cornice: 'classical',
      pilasters: { bay: 3.1, w: 0.6, d: 0.18, y: 5, color: 'e6cdb9' },
      roof: { type: 'gable', rise: 2.9, dir: 90, over: 0.5, gableColor: 'e6cdb9' }
    },
    {
      of: { rect: [0.6,33.5,18.8,8.8,0] },
      h: 15.2,
      floors: [4.9,5.2,5.1],
      color: 'a05c48',
      face: {
        bay: 3.4,
        w: 1.6,
        h: 0.64,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { head: 'round', w: 2.2, h: 0.72, sillAt: 0.03, surround: 'arch' } }
      },
      base: false,
      quoins: 'e6cdb9',
      courses: true,
      cornice: 'classical',
      pilasters: { bay: 3.4, w: 0.6, d: 0.18, y: 5, color: 'e6cdb9' },
      roof: { type: 'gable', rise: 3.4, dir: 90, over: 0.5, gableColor: 'e6cdb9', maxGable: 24 }
    },
    {
      of: { rect: [0.7,5.5,17.6,47,0] },
      y: 12,
      h: 5,
      floors: 1,
      color: 'a05c48',
      face: { bay: 5.4, w: 3.4, h: 0.62, head: 'round', lights: [4,3], surround: 'arch' },
      pilasters: { bay: 5.4, w: 0.7, d: 0.22, color: 'e6cdb9' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.5, gableColor: 'e6cdb9', maxGable: 24 }
    },
    { of: { rect: [23.4,-28.7,18.6,4.8,0] }, y: 0.01, h: 4.9, hidden: true },
    { of: { rect: [-24.6,-30.4,18.4,4.8,0] }, y: 0.01, h: 4.9, hidden: true },
    { of: { rect: [39.2,3.2,4.8,52,0] }, y: 0.01, h: 4.9, hidden: true },
    { of: { rect: [-39.9,2.8,4.8,54,0] }, y: 0.01, h: 4.9, hidden: true }
  ],
  parts: [
    {
      near: 1,
      t: 'colonnade',
      mass: 11,
      edge: 2,
      y: 4.95,
      h: 8,
      depth: 0.55,
      inset: 0.6,
      bay: 3.7,
      r: 0.36,
      order: 'ionic',
      beam: 0.55,
      roof: 0,
      color: 'e6cdb9',
      rail: 1
    },
    {
      near: 1,
      t: 'colonnade',
      mass: 12,
      edge: 2,
      y: 4.95,
      h: 8,
      depth: 0.55,
      inset: 0.6,
      bay: 3.7,
      r: 0.36,
      order: 'ionic',
      beam: 0.55,
      roof: 0,
      color: 'e6cdb9',
      rail: 1
    },
    {
      near: 1,
      t: 'colonnade',
      mass: 13,
      edge: 1,
      y: 4.95,
      h: 8,
      depth: 0.55,
      inset: 0.6,
      bay: 4,
      r: 0.36,
      order: 'ionic',
      beam: 0.55,
      roof: 0,
      color: 'e6cdb9',
      rail: 1
    },
    {
      near: 1,
      t: 'colonnade',
      mass: 14,
      edge: 3,
      y: 4.95,
      h: 8,
      depth: 0.55,
      inset: 0.6,
      bay: 4,
      r: 0.36,
      order: 'ionic',
      beam: 0.55,
      roof: 0,
      color: 'e6cdb9',
      rail: 1
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'e6cdb9',
      at: [[23.4,9.1,-29.7,18.6,0.35,2.6],[-24.6,9.1,-31.4,18.4,0.35,2.6],[40.2,9.1,3.2,2.6,0.35,52],[-40.9,9.1,2.8,2.6,0.35,54]]
    },
    {
      t: 'tower',
      at: [-0.3,-23.8],
      w: 6,
      y: 14.6,
      h: 9.4,
      stages: [6.6,2.8],
      shrink: 1,
      color: 'a05c48',
      face: { n: 1, bay: 99, w: 1.2, h: 0.4, head: 'round', surround: 'arch' },
      belfry: { n: 1, w: 1.3, h: 0.5, head: 'round' },
      clock: { r: 1.25, at: 0.58 },
      quoins: 'e6cdb9',
      cornice: 'classical',
      pinnacles: 2.2,
      top: 'none'
    },
    {
      t: 'dome',
      at: [-0.3,-23.8],
      y: 24,
      r: 2.3,
      n: 8,
      drum: 4.6,
      rise: 2,
      columns: 8,
      dome: 'e6cdb9',
      roofSlot: 'wall',
      finial: false
    },
    {
      near: 1,
      t: 'dome',
      at: [-0.3,-23.8],
      y: 30.4,
      r: 1.05,
      n: 8,
      drum: 1.6,
      rise: 1.2,
      wins: 4,
      dome: 'e6cdb9',
      roofSlot: 'wall',
      finialH: 4
    },
    {
      t: 'dome',
      at: [37.3,-26.7],
      y: 15.9,
      r: 2.7,
      n: 8,
      drum: 4.4,
      rise: 2.3,
      wins: 8,
      head: 'round',
      dome: 'ecd9c8',
      roofSlot: 'wall',
      finial: false
    },
    {
      near: 1,
      t: 'dome',
      at: [37.3,-26.7],
      y: 22.4,
      r: 0.85,
      n: 8,
      drum: 1.1,
      rise: 0.8,
      wins: 4,
      dome: 'ecd9c8',
      roofSlot: 'wall',
      finialH: 1.8
    },
    {
      t: 'dome',
      at: [-38,-28.5],
      y: 15.9,
      r: 2.7,
      n: 8,
      drum: 4.4,
      rise: 2.3,
      wins: 8,
      head: 'round',
      dome: 'ecd9c8',
      roofSlot: 'wall',
      finial: false
    },
    {
      near: 1,
      t: 'dome',
      at: [-38,-28.5],
      y: 22.4,
      r: 0.85,
      n: 8,
      drum: 1.1,
      rise: 0.8,
      wins: 4,
      dome: 'ecd9c8',
      roofSlot: 'wall',
      finialH: 1.8
    },
    {
      t: 'dome',
      at: [-38,34],
      y: 15.9,
      r: 2.7,
      n: 8,
      drum: 4.4,
      rise: 2.3,
      wins: 8,
      head: 'round',
      dome: 'ecd9c8',
      roofSlot: 'wall',
      finial: false
    },
    {
      near: 1,
      t: 'dome',
      at: [-38,34],
      y: 22.4,
      r: 0.85,
      n: 8,
      drum: 1.1,
      rise: 0.8,
      wins: 4,
      dome: 'ecd9c8',
      roofSlot: 'wall',
      finialH: 1.8
    },
    {
      t: 'dome',
      at: [37,33.3],
      y: 15.9,
      r: 2.7,
      n: 8,
      drum: 4.4,
      rise: 2.3,
      wins: 8,
      head: 'round',
      dome: 'ecd9c8',
      roofSlot: 'wall',
      finial: false
    },
    {
      near: 1,
      t: 'dome',
      at: [37,33.3],
      y: 22.4,
      r: 0.85,
      n: 8,
      drum: 1.1,
      rise: 0.8,
      wins: 4,
      dome: 'ecd9c8',
      roofSlot: 'wall',
      finialH: 1.8
    },
    {
      near: 1,
      t: 'dome',
      at: [12.4,-32.6],
      y: 15.4,
      r: 1.65,
      n: 8,
      drum: 2.8,
      rise: 1.5,
      wins: 8,
      dome: 'ecd9c8',
      roofSlot: 'wall',
      finialH: 1.6
    },
    {
      near: 1,
      t: 'dome',
      at: [-13.6,-32.6],
      y: 15.4,
      r: 1.65,
      n: 8,
      drum: 2.8,
      rise: 1.5,
      wins: 8,
      dome: 'ecd9c8',
      roofSlot: 'wall',
      finialH: 1.6
    },
    { t: 'rose', mass: 8, edge: 2, y: 16.4, r: 0.75, petals: 0, near: 2 },
    { t: 'rose', mass: 9, edge: 0, y: 16.6, r: 0.8, petals: 0, near: 2 }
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
