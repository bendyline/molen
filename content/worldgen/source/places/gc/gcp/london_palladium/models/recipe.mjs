// London Palladium: Stone theatre front with Corinthian columns, a pediment with figures, gilt PALLADIUM lettering and a lit canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'london_palladium',
  title: 'London Palladium',
  anchor: [-0.1401218,51.51451237],
  heading: 63.435,
  description: 'Stone theatre front with Corinthian columns, a pediment with figures, gilt PALLADIUM lettering and a lit canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'e3ddcf', trim: 'efeade', base: 'a9a294', roof: '6a6a68', glass: '2c343c', door: '3a2416', gold: 'd8a840' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  ground: false,
  masses: [
    {
      of: { ring: [[-5,5.2],[-31.6,5.2],[-31.6,26.6],[-5,26.6]] },
      h: 14.6,
      floors: [5.6,6,3],
      base: { h: 0.4 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      face: 'blank',
      faces: {
        "2": {
          style: 'arched',
          n: 7,
          w: 1.8,
          h: 0.68,
          sillAt: 0.08,
          surround: 'arch',
          rows: { "0": { h: 0.8, w: 2.2, sillAt: 0.02, glass: '2a1c14' }, "2": 'blank' }
        }
      },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[38.3,5],[-37.9,5.1],[-37.9,-17],[-22.6,-16.5],[-22.1,-26.6],[22,-23.8],[21.5,-10],[38.7,-9.4]] },
      h: 14,
      color: '9a7460',
      face: { style: 'georgian', bay: 4.6, w: 1, h: 0.45 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { ring: [[8,-23],[-22,-23],[-22,2],[8,2]] },
      y: 14,
      h: 8,
      color: '8c6c5a',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'column', at: [-30.6,27.15], y: 2.6, h: 9.2, r: 0.42, order: 'corinthian', color: 'f2eee2' },
    { t: 'column', at: [-26.6,27.15], y: 2.6, h: 9.2, r: 0.42, order: 'corinthian', color: 'f2eee2' },
    { t: 'column', at: [-22.6,27.15], y: 2.6, h: 9.2, r: 0.42, order: 'corinthian', color: 'f2eee2' },
    { t: 'column', at: [-14,27.15], y: 2.6, h: 9.2, r: 0.42, order: 'corinthian', color: 'f2eee2' },
    { t: 'column', at: [-10,27.15], y: 2.6, h: 9.2, r: 0.42, order: 'corinthian', color: 'f2eee2' },
    { t: 'column', at: [-6,27.15], y: 2.6, h: 9.2, r: 0.42, order: 'corinthian', color: 'f2eee2' },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'e3ddcf',
      at: [[-30.6,0,27.15,1.3,2.6,1],[-26.6,0,27.15,1.3,2.6,1],[-22.6,0,27.15,1.3,2.6,1],[-14,0,27.15,1.3,2.6,1],[-10,0,27.15,1.3,2.6,1],[-6,0,27.15,1.3,2.6,1]]
    },
    { t: 'boxes', slot: 'trim', color: 'efeade', at: [[-18.3,11.8,27,27,1,1.1]] },
    { t: 'front', mass: 0, edge: 2, shape: 'triangle', w: 27, h: 3.6, thick: 0.8, out: 0.5 },
    { t: 'canopy', mass: 0, edge: 2, w: 11, depth: 3, y: 4.3, thick: 1.2, color: '1c1814' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'ffd470',
      at: [[-23.5,4.15,29.55,0.22,0.22,0.22],[-22.81,4.15,29.55,0.22,0.22,0.22],[-22.12,4.15,29.55,0.22,0.22,0.22],[-21.43,4.15,29.55,0.22,0.22,0.22],[-20.740000000000002,4.15,29.55,0.22,0.22,0.22],[-20.05,4.15,29.55,0.22,0.22,0.22],[-19.36,4.15,29.55,0.22,0.22,0.22],[-18.67,4.15,29.55,0.22,0.22,0.22],[-17.98,4.15,29.55,0.22,0.22,0.22],[-17.29,4.15,29.55,0.22,0.22,0.22],[-16.6,4.15,29.55,0.22,0.22,0.22],[-15.91,4.15,29.55,0.22,0.22,0.22],[-15.22,4.15,29.55,0.22,0.22,0.22],[-14.530000000000001,4.15,29.55,0.22,0.22,0.22],[-13.84,4.15,29.55,0.22,0.22,0.22],[-13.15,4.15,29.55,0.22,0.22,0.22]],
      near: 2
    },
    { t: 'statue', at: [-31,26.9], y: 14.9, h: 1.8, color: 'e8e4d8' },
    { t: 'statue', at: [-18.3,26.9], y: 18.2, h: 2.4, color: 'e8e4d8' },
    { t: 'statue', at: [-5.6,26.9], y: 14.9, h: 1.8, color: 'e8e4d8' },
    { t: 'sign', at: [-18.3,27.62], deg: 0, y: 11.85, h: 0.8, text: 'PALLADIUM', color: 'd8a840', w: 9, gap: 0.6 }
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
