// Bank of Italy Building (San Jose): The Bank of Italy Building in San Jose: a tan brick tower of thirteen storeys with a cream terracotta crown and bracketed cornice, topped by a slim lantern tower with a green cap and spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bank_of_italy_building_san_jose_california',
  title: 'Bank of Italy Building (San Jose)',
  anchor: [-121.89016995,37.33600744],
  heading: 58.299,
  description: 'The Bank of Italy Building in San Jose: a tan brick tower of thirteen storeys with a cream terracotta crown and bracketed cornice, topped by a slim lantern tower with a green cap and spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[19.71,10.19],[19.89,-7.27],[4.8,-7.67],[4.78,-9.91],[-2.34,-10.12],[-2.34,-7.88],[-20,-8.19],[-20.31,9.47]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: '99744f', trim: 'd8ccb0', base: 'bcae92', roof: '6f685e', glass: '2a323a', door: '2f261c' },
  mat: { wall: 'brick', trim: 'stone_limestone', base: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: 2,
      slot: 'base',
      face: { style: 'classical', bay: 3.3, w: 2.2, h: 0.72, surround: 'flat', rows: { "0": { style: 'shop' } } },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 8,
      h: 33,
      floors: 9,
      face: { bay: 2.9, w: 1.6, h: 0.58, surround: 'lintel' },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.1,
      y: 41,
      h: 11,
      floors: [3.5,4.5,3],
      color: 'd8ccb0',
      face: { bay: 2.9, w: 1.6, h: 0.7, surround: 'flat', rows: { "1": { head: 'round', surround: 'arch', h: 0.78 } } },
      pilasters: { bay: 2.9, w: 0.55, d: 0.25, under: 0.6 },
      courses: [1],
      base: false,
      cornice: 'classical',
      corniceScale: 2.4,
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-4.3,4.6],[4.3,4.6],[4.3,-4],[-4.3,-4]] },
      y: 52,
      h: 6,
      floors: 1,
      color: 'd8ccb0',
      face: { style: 'arched', bay: 2.4, w: 1.3, h: 0.68 },
      base: false,
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [0,0.3,3.1,8,22.5] },
      y: 58,
      h: 8.5,
      floors: 1,
      color: 'd8ccb0',
      face: { style: 'arched', bay: 2.2, w: 1.4, h: 0.76, sillAt: 0.1, glass: '1f2428' },
      pilasters: { bay: 2.3, w: 0.35, d: 0.3, under: 0.5 },
      base: false,
      cornice: 'classical',
      corniceScale: 1.8,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0.3,2.2,8,22.5] },
      y: 66.5,
      h: 3.4,
      floors: 1,
      color: 'd8ccb0',
      face: { style: 'arched', bay: 1.7, w: 0.9, h: 0.7 },
      base: false,
      cornice: 'simple',
      roof: { type: 'bell', rise: 4.6, over: 0.35, color: '5f8272', finial: false }
    }
  ],
  parts: [
    {
      t: 'turned',
      slot: 'trim',
      at: [-3.9,-3.6],
      n: 8,
      color: 'd8ccb0',
      layers: [[58.5,0.45],[60.4,0.35],[61,0.5],[61.8,0.1]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [-3.9,4.2],
      n: 8,
      color: 'd8ccb0',
      layers: [[58.5,0.45],[60.4,0.35],[61,0.5],[61.8,0.1]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [3.9,-3.6],
      n: 8,
      color: 'd8ccb0',
      layers: [[58.5,0.45],[60.4,0.35],[61,0.5],[61.8,0.1]]
    },
    {
      t: 'turned',
      slot: 'trim',
      at: [3.9,4.2],
      n: 8,
      color: 'd8ccb0',
      layers: [[58.5,0.45],[60.4,0.35],[61,0.5],[61.8,0.1]]
    },
    { t: 'turned', slot: 'trim', at: [0,0.3], n: 8, color: 'd8ccb0', layers: [[74,0.8],[75.6,0.75],[76.4,0.35]] },
    { t: 'finial', at: [0,0.3], y: 76.2, h: 5.3, kind: 'spire', color: '5f8272' },
    { t: 'door', mass: 0, edge: 7, w: 3.4, h: 3.6 }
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
