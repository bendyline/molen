// St. Helena Church: Neo-Gothic Catholic church in pale stone: a tall gabled nave front with paired lancets and a cross, lower half-gabled aisles, a pointed gabled porch up a flight of steps and small pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_helena_church',
  title: 'St. Helena Church',
  anchor: [27.1143789,38.45473212],
  heading: 100.0079798,
  description: 'Neo-Gothic Catholic church in pale stone: a tall gabled nave front with paired lancets and a cross, lower half-gabled aisles, a pointed gabled porch up a flight of steps and small pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'cdbb98', trim: 'ddd0b2', roof: '8a5a48', base: 'a99d86', glass: '333a44', door: '5a3424' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-0.4,-1.2,8,26,0] },
      h: 13,
      face: { style: 'lancet', bay: 4.4, w: 1, h: 0.3, sillAt: 0.66 },
      faces: { "2": 'blank' },
      base: { h: 1.3, out: 0.18 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped', over: 0.3, gableColor: 'cdbb98' }
    },
    {
      of: { rect: [6.1,-1.1,5,25.9,0] },
      h: 8,
      face: { style: 'lancet', bay: 4.3, w: 1.2, h: 0.55 },
      base: { h: 1.3, out: 0.18 },
      cornice: 'none',
      roof: { type: 'shed', pitch: 30, down: 0 }
    },
    {
      of: { rect: [-6.5,-1.1,4.2,25.9,0] },
      h: 8,
      face: { style: 'lancet', bay: 4.3, w: 1.2, h: 0.55 },
      base: { h: 1.3, out: 0.18 },
      cornice: 'none',
      roof: { type: 'shed', pitch: 30, down: 180 }
    },
    {
      of: { rect: [-0.4,12.9,5.4,2.6,0] },
      h: 6,
      face: 'blank',
      base: { h: 1.3, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped', over: 0.2, gableColor: 'ddd0b2' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, y: 10.3, w: 2.6, h: 5.2, head: 'pointed', glass: '333a44', frame: 'ddd0b2' },
    { t: 'rose', mass: 0, edge: 0, y: 16, r: 0.6 },
    { t: 'window', mass: 3, edge: 0, y: 1.3, w: 2.7, h: 4.3, head: 'pointed', glass: '3a241a', frame: 'ddd0b2' },
    { t: 'door', mass: 3, edge: 0, y: 1.3, w: 1.7, h: 3 },
    { t: 'steps', mass: 3, edge: 0, w: 4.6, h: 1.3, n: 7, out: 0.34 },
    { t: 'finial', at: [-0.4,11.8], y: 17.3, kind: 'cross', h: 1.6 },
    {
      t: 'turned',
      at: [-4.4,11.6],
      layers: [[0,0.45],[14,0.45],[14,0.62],[14.4,0.62],[15.8,0.05]],
      n: 4,
      deg: 45,
      color: 'ddd0b2'
    },
    {
      t: 'turned',
      at: [3.6,11.6],
      layers: [[0,0.45],[14,0.45],[14,0.62],[14.4,0.62],[15.8,0.05]],
      n: 4,
      deg: 45,
      color: 'ddd0b2'
    },
    {
      t: 'turned',
      at: [-8.4,11.6],
      layers: [[0,0.45],[9.6,0.45],[9.6,0.62],[10,0.62],[11.4,0.05]],
      n: 4,
      deg: 45,
      color: 'ddd0b2'
    },
    {
      t: 'turned',
      at: [8.4,11.6],
      layers: [[0,0.45],[9.6,0.45],[9.6,0.62],[10,0.62],[11.4,0.05]],
      n: 4,
      deg: 45,
      color: 'ddd0b2'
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
