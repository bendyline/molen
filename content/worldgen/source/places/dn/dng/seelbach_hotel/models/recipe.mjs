// Seelbach Hotel: The Seelbach of 1905: a three-storey pale stone base with tall arches and dark canopies, six floors of dark red brick, and a stone crown of two storeys under a deep cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'seelbach_hotel',
  title: 'Seelbach Hotel',
  anchor: [-85.75801871,38.25082082],
  heading: -81.607,
  description: 'The Seelbach of 1905: a three-storey pale stone base with tall arches and dark canopies, six floors of dark red brick, and a stone crown of two storeys under a deep cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-33.28,30.92],[33.24,30.35],[33.02,-1.62],[-20.27,-1.34],[-20.34,-3.46],[-24.15,-3.6],[-24.22,-31.33],[-33.67,-31.12]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: '8d5443',
    wall2: 'd8cdb6',
    trim: 'e0d6c0',
    roof: '5b5b5d',
    base: 'c9bda4',
    glass: '303942',
    door: '241f1c',
    gold: 'c9a14c'
  },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'membrane', base: 'stone_limestone', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: [5,4,4],
      slot: 'wall2',
      face: {
        style: 'classical',
        bay: 4.4,
        w: 1.9,
        h: 0.62,
        rows: { "0": { style: 'arched', w: 3, h: 0.86, head: 'round' }, "2": { head: 'flat' } }
      },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 13,
      h: 19.2,
      floors: 6,
      face: { style: 'georgian', bay: 3.1, w: 1.2, h: 0.6, surround: 'lintel', trim: 'd8cdb6', frame: 'e6ded0' },
      cornice: 'band',
      corniceColor: 'd8cdb6',
      base: false,
      quoins: 'd8cdb6',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 32.2,
      h: 7.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.1, w: 1.2, h: 0.6, rows: { "1": { style: 'arched', head: 'round' } } },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-4,14,30,14,0] },
      y: 39.6,
      h: 4,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4 },
      y2: 0
    }
  ],
  parts: [
    { t: 'balcony', edge: 0, u: 0.5, w: 22, depth: 1.1, y: 9 },
    { t: 'balustrade', mass: 0, edge: 0, y: 13.45, h: 0.01 },
    { t: 'canopy', edge: 0, u: 0.4, w: 9, depth: 3.2, y: 4.1, color: '1d1c1b' },
    { t: 'canopy', edge: 0, u: 0.62, w: 9, depth: 3.2, y: 4.1, color: '1d1c1b' },
    { t: 'boxes', slot: 'trim', color: 'd9b15a', at: [[-6.699999999999996,4.02,34,9.1,0.14,0.2]] },
    { t: 'boxes', slot: 'trim', color: 'd9b15a', at: [[7.93,4.02,34,9.1,0.14,0.2]] },
    { t: 'door', edge: 0, u: 0.4, w: 3, h: 3.8, steps: 0, color: '241f1c' },
    { t: 'door', edge: 0, u: 0.62, w: 3, h: 3.8, steps: 0, color: '241f1c' },
    { t: 'rods', color: 'd8d8d8', lines: [[[-4,9.2,31.6],[-2.4,12.6,34.6],0.07],[[4,9.2,31.6],[5.6,12.6,34.6],0.07]] },
    { t: 'boxes', slot: 'trim', color: 'a8322e', at: [[-2.7,10.9,34,0.06,1.3,1.6]] },
    { t: 'boxes', slot: 'trim', color: '27407a', at: [[5.3,10.9,34,0.06,1.3,1.6]] },
    { near: 2, t: 'turned', at: [-9,31.2], slot: 'trim', layers: [[10.6,0.1],[11.1,0.75],[11.6,0.1]] },
    { near: 2, t: 'turned', at: [-3,31.2], slot: 'trim', layers: [[10.6,0.1],[11.1,0.75],[11.6,0.1]] },
    { near: 2, t: 'turned', at: [3,31.2], slot: 'trim', layers: [[10.6,0.1],[11.1,0.75],[11.6,0.1]] },
    { near: 2, t: 'turned', at: [9,31.2], slot: 'trim', layers: [[10.6,0.1],[11.1,0.75],[11.6,0.1]] }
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
