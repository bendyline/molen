// Amsterdamsestraatweg Water Tower: Round brick water tower of 1918: a tall shaft with pilaster strips, a slightly wider tank stage between two pale window bands, and a conical slate roof with a small lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'amsterdamsestraatweg_water_tower',
  title: 'Amsterdamsestraatweg Water Tower',
  anchor: [5.0950658,52.1032851],
  heading: 45,
  description: 'Round brick water tower of 1918: a tall shaft with pilaster strips, a slightly wider tank stage between two pale window bands, and a conical slate roof with a small lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '7a5442', wall2: '87604c', trim: 'cfc3a8', roof: '55585e', base: '6a4c3e', glass: '2c3036', door: '33302c' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'slate' },
  masses: [
    {
      of: { circle: [0,0,5.4,16,11.25] },
      h: 24.6,
      floors: 4,
      face: { style: 'slits', n: 1, w: 0.55, h: 0.7 },
      base: { h: 3.4, out: 0.45 },
      pilasters: { bay: 2.1, w: 0.55, d: 0.2 },
      cornice: 'corbel',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,0,5.95,16,11.25] },
      y: 24.6,
      h: 2.4,
      floors: 1,
      slot: 'trim',
      face: { style: 'georgian', n: 1, w: 1.1, h: 0.55, surround: 'none' },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,5.75,16,11.25] },
      y: 27,
      h: 8.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', n: 1, w: 0.5, h: 0.72 },
      pilasters: { bay: 2.2, w: 0.55, d: 0.2 },
      cornice: 'corbel',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,0,6.05,16,11.25] },
      y: 35.6,
      h: 2.2,
      floors: 1,
      slot: 'trim',
      face: { style: 'georgian', n: 1, w: 1.1, h: 0.55, surround: 'none' },
      cornice: 'classical',
      roof: { type: 'cone', rise: 4.6, over: 0.35 }
    },
    {
      of: { circle: [0,0,1.25,8,22.5] },
      y: 41.4,
      h: 1.4,
      floors: 1,
      face: { style: 'slits', n: 1 },
      cornice: 'eaves',
      roof: { type: 'cone', rise: 1, finial: 'ball' }
    }
  ],
  parts: [{"t":"door","mass":0,"edge":3,"w":1.8,"h":3.2,"head":"round","steps":0}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
