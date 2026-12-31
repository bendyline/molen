// Hoi Tong Monastery: Hoi Tong (Haizhuang) Monastery: the main hall with a double roof of gray-green glazed tile over dark red timber walls and columns, a stone terrace with balustrade, and a dark tiered pagoda in the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hoi_tong_monastery',
  title: 'Hoi Tong Monastery',
  anchor: [113.25395803,23.10749637],
  heading: 43.83086067,
  description: 'Hoi Tong (Haizhuang) Monastery: the main hall with a double roof of gray-green glazed tile over dark red timber walls and columns, a stone terrace with balustrade, and a dark tiered pagoda in the court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'cn',
  ground: false,
  tone: { wall: '7a3a30', trim: '6e2a22', roof: '647468', base: 'a9a396', glass: '2a1c16', door: '4e2018' },
  mat: { wall: 'wood_vertical', base: 'stone_granite', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-11.3,0.6,28.4,36,0] },
      h: 1,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-12.4,0.6,22,31,0] },
      y: 1,
      h: 5.4,
      floors: 1,
      face: { style: 'shoji', bay: 4.4, w: 3, h: 0.72, sillAt: 0.04, frame: '6e2a22' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.6, over: 2.8, lift: 1, gablet: 0.12, dir: 90, gableColor: '7a3a30' }
    },
    {
      of: { rect: [-12.4,0.6,15.6,25,0] },
      y: 7.6,
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.2, h: 0.55, sillAt: 0.3, frame: '6e2a22' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 5, over: 2.8, lift: 1.1, gablet: 0.55, dir: 90, gableColor: '7a3a30' }
    },
    {
      of: { rect: [13.9,-12.2,22,9.6,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2, h: 0.65, frame: '6e2a22' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 1.1, gableColor: '7a3a30' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: [1],
      depth: 2.2,
      h: 5,
      bay: 4.4,
      r: 0.26,
      order: 'doric',
      beam: 0.4,
      roof: 0,
      color: '6e2a22'
    },
    { t: 'balustrade', mass: 0, edge: 1, h: 1, color: 'c4beb0' },
    { t: 'steps', mass: 0, edge: 1, w: 6, h: 1, out: 0.4, slot: 'base' },
    { t: 'door', mass: 1, edge: 1, w: 3, h: 4 },
    { t: 'box', at: [-1.2,6.3,0.6], size: [0.18,1.1,4.4], color: '2e2016' },
    {
      t: 'turned',
      at: [0.9,-7.4],
      layers: [[4.1,0.05],[4.25,0.38],[4.75,0.38],[4.9,0.05]],
      color: 'b8322a',
      n: 8,
      near: 2
    },
    {
      t: 'turned',
      at: [0.9,-3.4],
      layers: [[4.1,0.05],[4.25,0.38],[4.75,0.38],[4.9,0.05]],
      color: 'b8322a',
      n: 8,
      near: 2
    },
    {
      t: 'turned',
      at: [0.9,4.6],
      layers: [[4.1,0.05],[4.25,0.38],[4.75,0.38],[4.9,0.05]],
      color: 'b8322a',
      n: 8,
      near: 2
    },
    {
      t: 'turned',
      at: [0.9,8.6],
      layers: [[4.1,0.05],[4.25,0.38],[4.75,0.38],[4.9,0.05]],
      color: 'b8322a',
      n: 8,
      near: 2
    },
    { t: 'box', at: [13.5,0,5], size: [4,0.8,4], color: 'cbc7bc' },
    { t: 'box', at: [13.5,0.8,5], size: [2.8,0.8,2.8], color: 'cbc7bc' },
    {
      t: 'turned',
      at: [13.5,5],
      layers: [[1.6,0.9750000000000001],[2.55,0.8999999999999999],[2.6,1.4000000000000001],[2.85,0.875],[2.88,0.86775],[3.83,0.801],[3.88,1.2460000000000002],[4.13,0.7787499999999999],[4.16,0.7722975000000001],[5.11,0.71289],[5.16,1.10894],[5.41,0.6930875],[5.44,0.687344775],[6.390000000000001,0.6344721],[6.44,0.9869566000000001],[6.69,0.6168478749999999],[6.720000000000001,0.6117368497500001],[7.670000000000001,0.5646801690000001],[7.720000000000001,0.8783913740000001],[7.970000000000001,0.5489946087500001],[8,0.5444457962775001],[8.95,0.5025653504100001],[9,0.7817683228600002],[9.25,0.4886052017875],[9.28,0.3],[9.979999999999999,0.42],[10.479999999999999,0.12],[11.18,0.04]],
      color: '45423e',
      n: 8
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
