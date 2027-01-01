// Teatro Arthur Azevedo: Teatro Arthur Azevedo in São Luís: a pink theatre with a grey banded ground floor, white pilasters, pedimented balcony windows with little round windows above, and a broad pink pediment with a carved emblem.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'teatro_arthur_azevedo',
  title: 'Teatro Arthur Azevedo',
  anchor: [-44.302476,-2.5290505],
  heading: 182.386,
  description: 'Teatro Arthur Azevedo in São Luís: a pink theatre with a grey banded ground floor, white pilasters, pedimented balcony windows with little round windows above, and a broad pink pediment with a carved emblem.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[11.5,-23.56],[-10.62,-24.13],[-11.31,23.67],[11.4,24.22]]}], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'c98a82', trim: 'ddd8cc', base: '8c938e', roof: '8a6a58', glass: '39444a', door: '7a8a86', wall2: '8c938e' },
  mat: { wall: 'stucco', wall2: 'stone_limestone', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [5,5,2.6],
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 1.1,
        h: 0.72,
        sillAt: 0.08,
        frame: '7a8a86',
        surround: 'flat',
        trim: '9aa09a',
        glass: '39444a',
        rows: { "0": { h: 0.6, surround: 'flat' }, "2": { h: 0.4, head: 'round', w: 0.8 } }
      },
      faces: {
        "2": {
          style: 'georgian',
          bay: 3,
          w: 1.3,
          h: 0.72,
          sillAt: 0.08,
          frame: '7a8a86',
          surround: 'pediment',
          trim: '9aa09a',
          glass: '39444a',
          n: 7,
          rows: { "0": 'blank', "2": 'blank' }
        }
      },
      cornice: 'classical',
      corniceScale: 1.5,
      base: { h: 0.6, out: 0.08, color: '8c938e' },
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0.04999999999999982,20.9,23.200000000000003,6.800000000000001,0] },
      y: 0.02,
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 1.4, h: 0.72, sillAt: 0.04, frame: '7a8a86', glass: '6a7a78' },
      cornice: 'band',
      corniceColor: '9aa09a',
      base: false,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0.04999999999999982,0.05000000000000071,22.299999999999997,47.5,0] },
      y: 12.6,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [0.09999999999999964,21.075000000000003,16.2,6.150000000000002,0] },
      y: 12.55,
      h: 3.4,
      floors: 1,
      face: 'blank',
      faces: { "2": { style: 'georgian', bay: 3, w: 1, h: 0.55, n: 3, frame: '7a8a86' } },
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', dir: 90, pitch: 23, over: 0.35, gableColor: 'c98a82' }
    },
    {
      of: { rect: [0,-2.5,18,37,0] },
      y: 15.1,
      h: 0.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 20 }
    }
  ],
  parts: [
    { t: 'box', at: [-10.95,5.1,24.12], size: [0.45,7.2,0.3], color: 'ddd8cc' },
    { t: 'box', at: [-7.5,5.1,24.12], size: [0.45,7.2,0.3], color: 'ddd8cc' },
    { t: 'box', at: [-4.5,5.1,24.12], size: [0.45,7.2,0.3], color: 'ddd8cc' },
    { t: 'box', at: [-1.5,5.1,24.12], size: [0.45,7.2,0.3], color: 'ddd8cc' },
    { t: 'box', at: [1.5,5.1,24.12], size: [0.45,7.2,0.3], color: 'ddd8cc' },
    { t: 'box', at: [4.5,5.1,24.12], size: [0.45,7.2,0.3], color: 'ddd8cc' },
    { t: 'box', at: [7.5,5.1,24.12], size: [0.45,7.2,0.3], color: 'ddd8cc' },
    { t: 'box', at: [10.95,5.1,24.12], size: [0.45,7.2,0.3], color: 'ddd8cc' },
    { t: 'turned', near: 1, at: [-9,24.080000000000002], color: 'ddd8cc', layers: [[11,0.5],[11.9,0.5]] },
    { t: 'turned', near: 1, at: [-6,24.080000000000002], color: 'ddd8cc', layers: [[11,0.5],[11.9,0.5]] },
    { t: 'turned', near: 1, at: [-3,24.080000000000002], color: 'ddd8cc', layers: [[11,0.5],[11.9,0.5]] },
    { t: 'turned', near: 1, at: [0,24.080000000000002], color: 'ddd8cc', layers: [[11,0.5],[11.9,0.5]] },
    { t: 'turned', near: 1, at: [3,24.080000000000002], color: 'ddd8cc', layers: [[11,0.5],[11.9,0.5]] },
    { t: 'turned', near: 1, at: [6,24.080000000000002], color: 'ddd8cc', layers: [[11,0.5],[11.9,0.5]] },
    { t: 'turned', near: 1, at: [9,24.080000000000002], color: 'ddd8cc', layers: [[11,0.5],[11.9,0.5]] },
    { t: 'box', near: 1, at: [-9,11.15,24.6], size: [0.55,0.6,0.06], color: '39444a' },
    { t: 'box', near: 1, at: [-6,11.15,24.6], size: [0.55,0.6,0.06], color: '39444a' },
    { t: 'box', near: 1, at: [-3,11.15,24.6], size: [0.55,0.6,0.06], color: '39444a' },
    { t: 'box', near: 1, at: [0,11.15,24.6], size: [0.55,0.6,0.06], color: '39444a' },
    { t: 'box', near: 1, at: [3,11.15,24.6], size: [0.55,0.6,0.06], color: '39444a' },
    { t: 'box', near: 1, at: [6,11.15,24.6], size: [0.55,0.6,0.06], color: '39444a' },
    { t: 'box', near: 1, at: [9,11.15,24.6], size: [0.55,0.6,0.06], color: '39444a' },
    { t: 'balcony', mass: 0, edge: 2, x: 5.4, w: 2.3, depth: 0.8, y: 5.2 },
    { t: 'balcony', mass: 0, edge: 2, x: 8.4, w: 2.3, depth: 0.8, y: 5.2 },
    { t: 'balcony', mass: 0, edge: 2, x: 14.4, w: 2.3, depth: 0.8, y: 5.2 },
    { t: 'balcony', mass: 0, edge: 2, x: 17.4, w: 2.3, depth: 0.8, y: 5.2 },
    { t: 'canopy', mass: 1, edge: 2, x: 17.6, w: 4, depth: 2.6, y: 3.6, thick: 0.35, color: '3a3438' },
    { t: 'box', at: [-10.9,12.6,24], size: [0.5,2.6,0.3], color: 'ddd8cc' },
    { t: 'box', at: [10.9,12.6,24], size: [0.5,2.6,0.3], color: 'ddd8cc' },
    { t: 'turned', at: [0.1,24.200000000000003], color: 'ddd8cc', layers: [[16.6,0.2],[17.2,0.8],[18,0.5],[18.4,0.1]] }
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
