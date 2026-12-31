// St. Mary's Church, Osnabrück: St. Marien, the Gothic market church of Osnabruck: a sandstone hall church with four steep gables over tall pointed windows toward the square, a pinnacled choir and a west tower with a tiered dark slate spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_church_osnabruck',
  title: 'St. Mary\'s Church, Osnabrück',
  anchor: [8.04189786,52.27782184],
  heading: 87.95459151,
  description: 'St. Marien, the Gothic market church of Osnabruck: a sandstone hall church with four steep gables over tall pointed windows toward the square, a pinnacled choir and a west tower with a tiered dark slate spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'a79676', trim: 'c2b290', roof: '474b53', base: '877961', glass: '303848', door: '43403c' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-10,25.2],[17,25.2],[17,-9.2],[-10,-9.2]] },
      h: 16.5,
      floors: 1,
      face: { style: 'lancet', bay: 8.4, w: 3, h: 0.78, sillAt: 0.14, lights: [3,5], frame: 'c2b290' },
      base: { h: 1.2, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [3.5,8,13,34.3,0] },
      y: 16.5,
      h: 0.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 62, dir: 90, over: 0.4, gableColor: 'a79676' }
    },
    {
      of: { rect: [12.3,-5,9.5,8.2,0] },
      y: 16.5,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 60, dir: 0, over: 0.2, gableColor: 'a79676', verge: 'coped' }
    },
    {
      of: { rect: [-5.4,-5,9.3,8.2,0] },
      y: 16.5,
      h: 0.32,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 60, dir: 0, over: 0.2, gableColor: 'a79676', verge: 'coped' }
    },
    {
      of: { rect: [12.3,3.4,9.5,8.2,0] },
      y: 16.5,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 60, dir: 0, over: 0.2, gableColor: 'a79676', verge: 'coped' }
    },
    {
      of: { rect: [-5.4,3.4,9.3,8.2,0] },
      y: 16.5,
      h: 0.32,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 60, dir: 0, over: 0.2, gableColor: 'a79676', verge: 'coped' }
    },
    {
      of: { rect: [12.3,11.8,9.5,8.2,0] },
      y: 16.5,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 60, dir: 0, over: 0.2, gableColor: 'a79676', verge: 'coped' }
    },
    {
      of: { rect: [-5.4,11.8,9.3,8.2,0] },
      y: 16.5,
      h: 0.32,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 60, dir: 0, over: 0.2, gableColor: 'a79676', verge: 'coped' }
    },
    {
      of: { rect: [12.3,20.2,9.5,8.2,0] },
      y: 16.5,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 60, dir: 0, over: 0.2, gableColor: 'a79676', verge: 'coped' }
    },
    {
      of: { rect: [-5.4,20.2,9.3,8.2,0] },
      y: 16.5,
      h: 0.32,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 60, dir: 0, over: 0.2, gableColor: 'a79676', verge: 'coped' }
    },
    {
      of: { ring: [[-10.1,-9.2],[-10,-19.5],[-2.6,-25],[8,-25.2],[16.6,-18.5],[16.6,-9.2]] },
      h: 11,
      floors: 1,
      face: { style: 'lancet', bay: 6, w: 2.4, h: 0.78, sillAt: 0.14, lights: [3,5], frame: 'c2b290' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 16 }
    },
    {
      of: { ring: [[-3,-9.2],[-3,-17],[0.5,-20.5],[6.5,-20.5],[10,-17],[10,-9.2]] },
      h: 21,
      floors: [12,9],
      face: { style: 'lancet', bay: 5, w: 1.8, h: 0.7, rows: { "0": 'blank' }, frame: 'c2b290' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 55 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [4,22.5],
      w: 9.4,
      d: 9.2,
      h: 44,
      stages: [2.6,1,1.1],
      shrink: 0.99,
      belfry: { n: 2, w: 1.5, h: 0.6, head: 'pointed' },
      top: 'none'
    },
    {
      t: 'tower',
      at: [4,22.5],
      r: 4.4,
      n: 8,
      y: 43.8,
      h: 6.5,
      belfry: { n: 1, w: 1.1, h: 0.55 },
      top: 'bell',
      topH: 8,
      topColor: '3c4046'
    },
    {
      t: 'tower',
      at: [4,22.5],
      r: 1.9,
      n: 8,
      y: 56,
      h: 5,
      belfry: { n: 1, w: 0.7, h: 0.7 },
      top: 'spire',
      topH: 15,
      topColor: '3c4046',
      finial: 'cross'
    },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', h: 9, thick: 0.5, finial: 'cross' },
    { t: 'clock', mass: 0, edge: 0, x: 19.5, y: 19, r: 1.6 },
    {
      t: 'portal',
      mass: 0,
      edge: 1,
      x: 10,
      w: 4.6,
      h: 5.6,
      d: 1.2,
      rise: 4,
      doorW: 2.4,
      doorH: 4.2,
      roofColor: 'c2b290'
    },
    { t: 'door', mass: 0, edge: 0, x: 14, w: 2.6, h: 4.4, head: 'pointed' },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 8.4, w: 1.1, d: 1.3, h: 18, pinnacle: 4.5 },
    { t: 'buttresses', mass: 10, edges: [1,2,3], n: 2, w: 0.9, d: 1.4, h: 12.5, pinnacle: 4 },
    { t: 'balustrade', mass: 10, y: 11.2, h: 1.1, color: 'c2b290' }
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
