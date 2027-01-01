// Minton's Playhouse: Six-storey hotel block with a rounded corner and fire escapes; the jazz club at street level carries a lit name sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'minton_s_playhouse',
  title: 'Minton\'s Playhouse',
  anchor: [-73.9524591,40.8046462],
  heading: 118.887,
  description: 'Six-storey hotel block with a rounded corner and fire escapes; the jazz club at street level carries a lit name sign.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8d7662', trim: 'b7a48c', base: '8f7c68', roof: '4c4844', glass: '2f3840', door: '8a2a20' },
  mat: { wall: 'brick', base: 'stone_sandstone', roof: 'membrane' },
  ground: false,
  masses: [
    {
      of: { ring: [[-15.4,-17.4],[-15.7,14.4],[-15.5,15.9],[-14.8,16.9],[-13.7,17.45],[-12.3,17.2],[15.2,0.1],[15.4,-17.3]] },
      h: 21,
      floors: [4.4,3.4,3.3,3.3,3.3,3.3],
      base: { h: 0.6, out: 0.12 },
      courses: [1,2,5],
      cornice: 'corbel',
      corniceScale: 1.8,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.3,
        h: 0.6,
        surround: 'lintel',
        rows: { "0": { style: 'shop', bay: 4, w: 2.4, h: 0.7 } }
      },
      faces: { "2": 'blank' },
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'canopy', edge: 0, u: 0.74, w: 14, depth: 1, y: 3.4, thick: 1.3, color: '1c3478' },
    { t: 'door', edge: 0, u: 0.74, w: 1.9, h: 3, steps: 1 },
    { t: 'boxes', slot: 'trim', color: '1c2f78', at: [[16,7,-8.5,0.25,7,1.2]] },
    { t: 'balcony', edge: 4, u: 0.5, w: 3.4, depth: 0.9, y: 6.4, rail: '24262a', color: '2a2c30' },
    { t: 'balcony', edge: 4, u: 0.5, w: 3.4, depth: 0.9, y: 9.7, rail: '24262a', color: '2a2c30' },
    { t: 'balcony', edge: 4, u: 0.5, w: 3.4, depth: 0.9, y: 13, rail: '24262a', color: '2a2c30' },
    { t: 'balcony', edge: 4, u: 0.5, w: 3.4, depth: 0.9, y: 16.3, rail: '24262a', color: '2a2c30' },
    { t: 'sign', at: [-16.96,4], deg: 90, y: 3.66, h: 0.8, text: 'MINTON\'S', color: 'ffc23a', w: 6.1 },
    { t: 'sign', at: [-16.96,10.9], deg: 90, y: 3.66, h: 0.8, text: 'PLAYHOUSE', color: 'f26a2c', w: 5.3 },
    { t: 'sign', at: [16.2,-8.5], deg: -90, y: 7.35, h: 0.9, text: 'C\nE\nC\nI\nL', color: 'cfe0ff' }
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
