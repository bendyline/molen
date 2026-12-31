// Palacio Taranco: A French-style stone palace on a corner block, with a balustraded flat roof, a rounded three-arched entrance porch at the corner and a small arched belvedere above it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palacio_taranco',
  title: 'Palacio Taranco',
  anchor: [-56.20826916,-34.90691773],
  heading: -19.983,
  description: 'A French-style stone palace on a corner block, with a balustraded flat roof, a rounded three-arched entrance porch at the corner and a small arched belvedere above it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-21.8,11.66],[-13.75,11.73],[-13.72,5.22],[-1.09,4.86],[-1.11,11.36],[7.34,11.06],[12.55,13.2],[19.71,-2.17],[21.41,-4.68],[21.95,-7.61],[20.86,-10.34],[17.97,-12.44],[16.05,-12.88],[6.67,-12.9],[-22.56,-12.06]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b7a589', trim: 'cdbd9f', roof: '77746c', base: '8f8574', glass: '30363a', door: '2a2520' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: [2.2,5.8,5],
      face: {
        bay: 3.6,
        w: 1.6,
        h: 0.7,
        surround: 'pediment',
        rows: { "0": { w: 1.2, h: 0.45, surround: 'flat' }, "1": { head: 'round', surround: 'arch' } }
      },
      base: { h: 2.2, out: 0.2 },
      courses: [1,2],
      pilasters: { bay: 3.6, w: 0.45, d: 0.16, y: 2.3 },
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { circle: [17.6,-7.8,5.6,8,22.5] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 3, h: 0.84, sillAt: 0.02, lights: [4,3], glass: '1d1f21', surround: 'arch' },
      base: { h: 0.5 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { ring: [[9.6,-3.6],[16.8,-3.6],[16.8,-10.8],[9.6,-10.8]] },
      y: 13,
      h: 4,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.2 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 13.3, h: 1.1, kind: 'stone' },
    { t: 'balustrade', mass: 1, edges: 'all', y: 8.8, h: 1, kind: 'stone' },
    {
      t: 'cupola',
      at: [13.2,-7.2],
      y: 17.4,
      r: 2.7,
      n: 8,
      drum: 3.2,
      wins: 8,
      columns: 8,
      rise: 0.9,
      shape: 'saucer',
      finial: 'ball',
      slot: 'trim'
    },
    { t: 'finial', at: [9.9,-10.5], y: 17.4, h: 1.6, color: 'cdbd9f' },
    { t: 'finial', at: [16.5,-10.5], y: 17.4, h: 1.6, color: 'cdbd9f' },
    { t: 'finial', at: [9.9,-3.9], y: 17.4, h: 1.6, color: 'cdbd9f' },
    { t: 'finial', at: [16.5,-3.9], y: 17.4, h: 1.6, color: 'cdbd9f' },
    { t: 'portico', at: [-7.4,6.6], w: 12, depth: 2.4, y: 0, h: 5.8, n: 6, r: 0.24, order: 'doric', ped: 0 }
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
