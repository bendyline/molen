// Garrison Church, Potsdam: The rebuilt tower of the Potsdam Garrison Church: red brick with pale sandstone pilasters and cornices, a tall arched portal, diminishing storeys with clock faces and a flat viewing platform, without the historic cap, between low base wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'garrison_church_potsdam',
  title: 'Garrison Church, Potsdam',
  anchor: [13.05382919,52.39550064],
  heading: 9.92624551,
  description: 'The rebuilt tower of the Potsdam Garrison Church: red brick with pale sandstone pilasters and cornices, a tall arched portal, diminishing storeys with clock faces and a flat viewing platform, without the historic cap, between low base wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a65f45', trim: 'd8c9a8', roof: '7a7670', base: 'b9ab8e', glass: '2c3238', door: '4a3424', gold: 'd2a23f' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,-3.45,42.2,10.700000000000001,0] },
      h: 12,
      floors: [6,6],
      face: { style: 'arched', bay: 4.2, w: 1.7, h: 0.68, surround: 'arch', trim: 'd8c9a8', lights: [2,4] },
      base: { h: 1.4, out: 0.2 },
      cornice: 'classical',
      pilasters: { bay: 4.2, w: 0.7, d: 0.2, color: 'd8c9a8' },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-0.09999999999999964,0.5,19.8,17,0] },
      h: 25,
      floors: [9,10,6],
      face: { style: 'arched', bay: 6, w: 2.4, h: 0.7, surround: 'arch', trim: 'd8c9a8', lights: [2,4] },
      base: { h: 2.4, out: 0.35 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.8,
      dentils: true,
      pilasters: { bay: 6, w: 1.1, d: 0.35, color: 'd8c9a8' },
      roof: { type: 'flat', parapet: 0.9 },
      y: 0.02
    },
    {
      of: { rect: [-0.10000000000000009,0.4500000000000002,12.8,13.1,0] },
      y: 25,
      h: 18,
      floors: [11,7],
      face: {
        style: 'arched',
        bay: 12,
        w: 3.2,
        h: 0.76,
        surround: 'arch',
        trim: 'd8c9a8',
        lights: [2,4],
        n: 1,
        rows: { "1": { style: 'arched', w: 1.4, h: 0.45, n: 1 } }
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.8,
      pilasters: { bay: 5.6, w: 1, d: 0.3, color: 'd8c9a8' },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-0.20000000000000018,0.5,9.6,9.8,0] },
      y: 43,
      h: 13,
      floors: 1,
      face: { style: 'arched', bay: 9, w: 3, h: 0.7, surround: 'arch', trim: 'd8c9a8', n: 1 },
      cornice: 'classical',
      corniceScale: 1.6,
      pilasters: { bay: 4.4, w: 0.8, d: 0.25, color: 'd8c9a8' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.19999999999999996,0.5000000000000002,7.6,7.800000000000001,0] },
      y: 56,
      h: 2.4,
      floors: 1,
      face: 'blank',
      color: 'd8c9a8',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.1 }
    }
  ],
  parts: [
    { t: 'portal', mass: 1, edge: 0, w: 7, h: 8, d: 0.7, rise: 2, doorW: 3.4, doorH: 6 },
    { t: 'clock', mass: 2, edge: 0, y: 13.6, r: 1.6 },
    { t: 'clock', mass: 2, edge: 1, y: 13.6, r: 1.6 },
    { t: 'clock', mass: 2, edge: 2, y: 13.6, r: 1.6 },
    { t: 'clock', mass: 2, edge: 3, y: 13.6, r: 1.6 },
    { t: 'balustrade', mass: 4, edges: 'all', kind: 'iron', h: 1.3, y: 2.4, d: -0.2 },
    { t: 'turned', at: [-5.8,-5.4], n: 8, slot: 'trim', layers: [[43.8,0.5],[44.6,0.9],[45.6,0.5],[47,0.1]] },
    { t: 'turned', at: [5.6,-5.4], n: 8, slot: 'trim', layers: [[43.8,0.5],[44.6,0.9],[45.6,0.5],[47,0.1]] },
    { t: 'turned', at: [-5.8,6.2], n: 8, slot: 'trim', layers: [[43.8,0.5],[44.6,0.9],[45.6,0.5],[47,0.1]] },
    { t: 'turned', at: [5.6,6.2], n: 8, slot: 'trim', layers: [[43.8,0.5],[44.6,0.9],[45.6,0.5],[47,0.1]] }
  ],
  bury: 1.72
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
