// Cathedral Basilica of St. Joseph: Cathedral Basilica of St. Joseph — San José basilica with central dome, pedimented portico and paired bell towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathedral_basilica_of_st_joseph_san_jose_california',
  title: 'Cathedral Basilica of St. Joseph',
  anchor: [-121.8904582,37.3340932],
  heading: 60,
  description: 'Cathedral Basilica of St. Joseph — San José basilica with central dome, pedimented portico and paired bell towers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-8.79,13.13],[-14.86,13.2],[-14.63,21.83],[-8.56,21.77],[-8.43,26.77],[11.06,26.25],[11.14,21.35],[17,21.18],[16.77,12.55],[10.91,12.72],[10.61,7.06],[12.14,6.31],[13.09,4.66],[22.47,4.59],[22.13,-14.8],[12.77,-14.72],[11.6,-16.49],[10.16,-17.32],[9.84,-26.27],[-9.64,-25.74],[-9.34,-16.79],[-10.67,-15.9],[-11.82,-14.38],[-21.18,-14.31],[-20.98,5.28],[-11.29,5.11],[-10.21,6.56],[-8.88,7.6]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  tone: { wall: 'e6dcc6', trim: 'f0e8d6', roof: '4f5662', base: 'b7ac98', glass: '39434d', door: '5b3324', gold: 'd2a23f' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 14.5,
      floors: [8,6.5],
      face: { style: 'arched', bay: 5, w: 1.7, rows: { "1": { h: 0.42, head: 'round' } } },
      base: { h: 1.8, out: 0.16 },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 5, w: 0.8, d: 0.2 },
      roof: { type: 'gable', pitch: 27, maxGable: 22, over: 0.4 }
    },
    { of: { circle: [0.6,-4.7,9.6,8,22.5] }, h: 19, floors: 1, face: 'blank', cornice: 'simple', roof: { type: 'flat' } }
  ],
  parts: [
    {
      t: 'dome',
      at: [0.6,-4.7],
      y: 19,
      r: 8.4,
      n: 'round',
      drum: 5.2,
      rise: 8.6,
      wins: 12,
      ribs: 16,
      lantern: 3.4,
      lanternR: 1.5,
      finial: 'cross',
      finialH: 2
    },
    {
      t: 'tower',
      at: [-11.6,17.4],
      w: 6.4,
      h: 18.5,
      stages: [1.3,1],
      shrink: 0.98,
      belfry: { n: 1, w: 1.5, h: 0.5, surround: 'pediment', head: 'round' },
      cornice: 'classical',
      top: 'none',
      deg: -1.5
    },
    {
      t: 'tower',
      at: [13.8,17.1],
      w: 6.4,
      h: 18.5,
      stages: [1.3,1],
      shrink: 0.98,
      belfry: { n: 1, w: 1.5, h: 0.5, surround: 'pediment', head: 'round' },
      cornice: 'classical',
      top: 'none',
      deg: -1.5
    },
    {
      t: 'dome',
      at: [-11.6,17.4],
      y: 18.4,
      r: 2.9,
      n: 8,
      columns: 8,
      drum: 5.4,
      rise: 3.4,
      ribs: 8,
      lantern: 1.6,
      lanternR: 0.55,
      finial: 'cross',
      finialH: 1.6
    },
    {
      t: 'dome',
      at: [13.8,17.1],
      y: 18.4,
      r: 2.9,
      n: 8,
      columns: 8,
      drum: 5.4,
      rise: 3.4,
      ribs: 8,
      lantern: 1.6,
      lanternR: 0.55,
      finial: 'cross',
      finialH: 1.6
    },
    { t: 'portico', edge: 4, w: 15.4, depth: 4.6, h: 13, n: 4, r: 0.72, order: 'corinthian', ped: 3.6, back: 3, y: 1.5 },
    { t: 'door', edge: 4, x: 5.05, y: 1.5, w: 2.2, h: 4.4, head: 'round' },
    { t: 'door', edge: 4, x: 9.75, y: 1.5, w: 2.2, h: 4.4, head: 'round' },
    { t: 'door', edge: 4, x: 14.45, y: 1.5, w: 2.2, h: 4.4, head: 'round' },
    { t: 'rose', edge: 4, x: 5.05, y: 9.4, r: 0.95, petals: 8 },
    { t: 'rose', edge: 4, x: 9.75, y: 9.4, r: 0.95, petals: 8 },
    { t: 'rose', edge: 4, x: 14.45, y: 9.4, r: 0.95, petals: 8 },
    { t: 'steps', edge: 4, n: 9, w: 15.6, h: 1.5, out: 4.8 }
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
