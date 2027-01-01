// Zhongshan Hall: Public hall of the 1930s in tan tile: a broad auditorium front with a shallow stepped gable, five tall arched windows under round lights and the gold name, above a pale porch of three wide arches facing east.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zhongshan_hall',
  title: 'Zhongshan Hall',
  anchor: [121.50963926,25.04323448],
  heading: 14.036,
  description: 'Public hall of the 1930s in tan tile: a broad auditorium front with a shallow stepped gable, five tall arched windows under round lights and the gold name, above a pale porch of three wide arches facing east.',
  estimates: ["Outline and wall positions follow the mapped building and 7 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-6.27,25.11],[-6.13,17.83],[33.1,18.62],[33.04,19.47],[40.64,19.79],[41.43,-16.09],[33.89,-16.16],[33.89,-15.04],[-5.54,-15.5],[-5.41,-22.79],[-16.1,-23.18],[-16.17,-11.17],[-15.32,-11.11],[-15.31,-16.68],[-9.41,-16.49],[-9.48,-12.29],[-6.66,-12.16],[-6.72,-5.73],[-11.77,-5.86],[-11.91,8.12],[-6.85,8.25],[-7.05,14.15],[-12.03,14.29],[-11.97,13.43],[-16.7,13.49],[-16.9,24.98]]
    },
    {
      ring: [[-41.24,-28.88],[-41.36,-19.38],[-43,-19.25],[-43.53,18.81],[-37.95,18.81],[-37.95,21.04],[-36.84,21.04],[-36.9,24.12],[-37.43,24.25],[-37.29,24.78],[-16.9,24.98],[-16.7,13.49],[-11.97,13.43],[-11.51,-10.39],[-15.45,-10.52],[-15.32,-11.11],[-16.17,-11.17],[-16.04,-28.49]]
    },
    {
      ring: [[-59.86,-19.77],[-60,-12.48],[-59.15,-12.42],[-59.4,-0.09],[-57.96,0.11],[-58.42,18.35],[-59.8,18.41],[-60.13,38.3],[-43.59,38.63],[-43.47,29.11],[-44.91,28.91],[-44.91,25.57],[-48.85,25.44],[-48.65,19.53],[-43.59,19.66],[-43.39,0.38],[-48.45,0.25],[-48.32,-5.93],[-43.27,-5.79],[-43,-19.25]]
    },
    { ring: [[-54.16,-33.74],[-51.6,-33.55],[-51.53,-38.86],[-59.4,-39.12],[-59.86,-19.77],[-54.22,-19.5]] },
    {
      ring: [[-54.22,-19.5],[-41.36,-19.38],[-41.24,-28.88],[-36.45,-28.69],[-36.31,-33.74],[-47.2,-33.81],[-47.4,-29.02],[-54.09,-29.02]]
    },
    { ring: [[8.89,25.51],[9.02,18.22],[-6.13,17.83],[-6.27,25.11]] },
    { ring: [[-5.41,-22.79],[-5.54,-15.5],[9.55,-15.37],[9.67,-22.65]] }
  ]
};

const design = {
  front: 4,
  tone: { wall: 'b59a78', wall2: 'ded0ac', trim: '8a5a44', roof: '7a6a5c', base: '8a8078', glass: '303a42', door: '3a2a22' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'membrane' },
  ground: false,
  masses: [
    {
      of: 'part:0',
      h: 19.5,
      floors: [6,4.5,4.5,4.5],
      face: { style: 'classical', bay: 4.2, w: 1.5, surround: 'flat' },
      faces: { "4": 'blank' },
      courses: [1],
      cornice: 'band',
      corniceColor: '8a5a44',
      roof: { type: 'flat', parapet: 0.8, coping: '8a5a44' }
    },
    {
      of: 'part:1',
      h: 15,
      floors: 4,
      face: { style: 'georgian', bay: 3.6, w: 1.4, surround: 'flat' },
      courses: [1],
      cornice: 'band',
      corniceColor: '8a5a44',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: 'part:2',
      h: 17,
      floors: 4,
      face: { style: 'georgian', bay: 3.6, w: 1.4, surround: 'flat' },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    { of: 'part:3', h: 15, floors: 4, face: 'georgian', roof: { type: 'flat', parapet: 0.8 } },
    { of: 'part:4', h: 11, floors: 3, face: 'georgian', roof: { type: 'flat', parapet: 0.8 } },
    { of: 'part:5', h: 11, floors: 3, face: 'georgian', roof: { type: 'flat', parapet: 0.6 } },
    { of: 'part:6', h: 11, floors: 3, face: 'georgian', roof: { type: 'flat', parapet: 0.6 } },
    {
      of: { rect: [47.5,2,13,28,0] },
      h: 9.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 4, shape: [[0,1],[0.1,1],[0.64,0.55],[0.66,0.34],[1,0.3]], w: 35.8, h: 5.2, thick: 0.7 },
    { t: 'window', mass: 0, edge: 4, x: 10.8, y: 12.4, w: 2.1, h: 4.6, head: 'round' },
    { t: 'window', mass: 0, edge: 4, x: 14.4, y: 12.4, w: 2.1, h: 4.6, head: 'round' },
    { t: 'window', mass: 0, edge: 4, x: 18, y: 12.4, w: 2.1, h: 4.6, head: 'round' },
    { t: 'window', mass: 0, edge: 4, x: 21.6, y: 12.4, w: 2.1, h: 4.6, head: 'round' },
    { t: 'window', mass: 0, edge: 4, x: 25.2, y: 12.4, w: 2.1, h: 4.6, head: 'round' },
    { t: 'rose', mass: 0, edge: 4, x: 10.8, y: 18.6, r: 0.75, petals: 6 },
    { t: 'rose', mass: 0, edge: 4, x: 14.4, y: 18.6, r: 0.75, petals: 6 },
    { t: 'rose', mass: 0, edge: 4, x: 18, y: 18.6, r: 0.75, petals: 6 },
    { t: 'rose', mass: 0, edge: 4, x: 21.6, y: 18.6, r: 0.75, petals: 6 },
    { t: 'rose', mass: 0, edge: 4, x: 25.2, y: 18.6, r: 0.75, petals: 6 },
    { t: 'window', mass: 0, edge: 4, x: 3.5, y: 11.4, w: 1.5, h: 3.4, head: 'round' },
    { t: 'rose', mass: 0, edge: 4, x: 6.399999999999999, y: 16.6, r: 1.1, petals: 6 },
    { t: 'window', mass: 0, edge: 4, x: 3.5, y: 6, w: 1.8, h: 3, head: 'flat' },
    { t: 'window', mass: 0, edge: 4, x: 32.5, y: 11.4, w: 1.5, h: 3.4, head: 'round' },
    { t: 'rose', mass: 0, edge: 4, x: 29.6, y: 16.6, r: 1.1, petals: 6 },
    { t: 'window', mass: 0, edge: 4, x: 32.5, y: 6, w: 1.8, h: 3, head: 'flat' },
    { t: 'relief', mass: 0, edge: 4, y: 17.6, w: 35.6, h: 0.3, d: 0.2, color: '8a5a44' },
    { t: 'relief', mass: 0, edge: 4, y: 20.4, w: 9, h: 1.7, d: 0.85, color: 'b59a78' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'e2bc52',
      at: [[41.95,20.6,-0.9999999999999998,0.12,0.25,1.3,0],[41.95,21.2,-0.9999999999999998,0.12,0.25,1.1,0],[41.99,20.6,-0.9999999999999998,0.12,1.35,0.24,0],[41.95,20.6,1.8,0.12,0.25,1.3,0],[41.95,21.2,1.8,0.12,0.25,1.1,0],[41.99,20.6,1.8,0.12,1.35,0.24,0],[41.95,20.6,4.6,0.12,0.25,1.3,0],[41.95,21.2,4.6,0.12,0.25,1.1,0],[41.99,20.6,4.6,0.12,1.35,0.24,0]]
    },
    { t: 'boxes', slot: 'wall', at: [[42.6,9.4,1.9,3,3.6,17,0]] },
    { t: 'boxes', slot: 'trim', color: 'ded0ac', at: [[43,13,1.9,4.2,0.45,18,0]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'glass',
      at: [[44.15,9.9,-4.1,0.1,2.4,1.7,0],[44.15,9.9,-1.1,0.1,2.4,1.7,0],[44.15,9.9,1.9,0.1,2.4,1.7,0],[44.15,9.9,4.9,0.1,2.4,1.7,0],[44.15,9.9,7.9,0.1,2.4,1.7,0]]
    },
    {
      t: 'arcade',
      mass: 7,
      edges: 'all',
      depth: 0.06,
      thick: 0.4,
      h: 7.4,
      bay: 8.4,
      w: 5.8,
      open: 6,
      head: 'round',
      color: 'ded0ac',
      roof: 0
    },
    { t: 'boxes', near: 1, slot: 'glass', color: '2c2624', at: [[54.12,0.2,-6.4,0.1,4.6,5.2,0]] },
    { t: 'boxes', near: 1, slot: 'glass', color: '2c2624', at: [[54.12,0.2,2,0.1,4.6,5.2,0]] },
    { t: 'boxes', near: 1, slot: 'glass', color: '2c2624', at: [[54.12,0.2,10.4,0.1,4.6,5.2,0]] },
    { t: 'steps', mass: 7, edge: 1, n: 4, w: 24, h: 0.7, out: 1.6 },
    { t: 'flag', at: [40.5,1.9], y: 24.6, h: 6, color: 'b02a2a' }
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
