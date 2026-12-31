// Bahal Temple: Red-brick Buddhist temple of the 11th to 13th centuries at Bahal in North Sumatra. A square cella with a deep doorway stands on two moulded terraces, carries a round drum on top, and faces a low brick platform across a flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bahal_temple',
  title: 'Bahal Temple',
  anchor: [99.7307173,1.40575319],
  heading: 27,
  description: 'Red-brick Buddhist temple of the 11th to 13th centuries at Bahal in North Sumatra. A square cella with a deep doorway stands on two moulded terraces, carries a round drum on top, and faces a low brick platform across a flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'c67a4e', wall2: 'b56a42', roof: 'a4694b', trim: 'b86e48', base: 'a9613f', glass: '2a201c', door: '2a201c' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'brick', roof2: 'thatch', trim: 'brick', base: 'brick' },
  masses: [
    {
      of: { rect: [0,0,9.2,9.2,0] },
      h: 1.95,
      floors: 1,
      face: 'blank',
      base: { h: 0.62, out: 0.32, color: 'a9613f' },
      cornice: 'corbel',
      corniceScale: 0.7,
      pilasters: { bay: 1.5, w: 0.34, d: 0.09, y: 0.62, caps: false },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,6.6,6.6,0] },
      y: 1.95,
      h: 1.85,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.26, color: 'b56a42' },
      cornice: 'corbel',
      corniceScale: 0.7,
      pilasters: { bay: 1.3, w: 0.3, d: 0.08, y: 0.5, caps: false },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,4.3,4.3,0] },
      y: 3.8,
      h: 4.1,
      floors: 1,
      face: 'blank',
      base: { h: 0.7, out: 0.22, color: 'b56a42' },
      courses: true,
      cornice: 'corbel',
      pilasters: { bay: 1.4, w: 0.42, d: 0.13, y: 0.7, caps: true },
      roof: { type: 'flat' }
    },
    { of: { rect: [0,0,5.4,5.4,0] }, y: 7.9, h: 0.38, floors: 1, face: 'blank', base: false, roof: { type: 'flat' } },
    { of: { rect: [0,0,4.9,4.9,0] }, y: 8.28, h: 0.34, floors: 1, face: 'blank', base: false, roof: { type: 'flat' } },
    { of: { rect: [0,0,4.3,4.3,0] }, y: 8.62, h: 0.3, floors: 1, face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: { rect: [14.6,0,11.6,10.4,0] },
      h: 1.25,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.28, color: 'a9613f' },
      cornice: 'corbel',
      corniceScale: 0.5,
      roof: { type: 'flat', slot: 'roof2', color: '8b8a57' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[8.9,2.05],[9.1,2.12],[9.3,2.12],[9.35,1.92],[9.6,1.92],[9.65,1.82],[10.9,1.84],[10.95,1.98],[11.2,1.98],[11.25,2.08],[11.5,2.05],[11.55,1.8],[11.8,1.7],[11.85,1.35],[12,1.2]]
    },
    {
      t: 'portal',
      mass: 2,
      edge: 1,
      y: 0,
      w: 2.5,
      h: 3.05,
      d: 0.75,
      doorW: 1.15,
      doorH: 2.5,
      head: 'flat',
      lights: [1,1],
      doorColor: '2a201c',
      color: 'c67a4e'
    },
    { t: 'relief', mass: 2, edge: 1, w: 1.7, y: 2.62, h: 0.2, d: 0.86, color: 'd8c6ad' },
    { t: 'relief', mass: 2, edge: 0, w: 1.2, y: 0.85, h: 2, d: 0.16, color: 'b56a42' },
    { t: 'relief', mass: 2, edge: 2, w: 1.2, y: 0.85, h: 2, d: 0.16, color: 'b56a42' },
    { t: 'relief', mass: 2, edge: 3, w: 1.2, y: 0.85, h: 2, d: 0.16, color: 'b56a42' },
    { t: 'steps', mass: 0, edge: 1, n: 8, w: 2.1, h: 1.95, out: 0.4, color: 'b56a42', sides: true },
    { t: 'steps', mass: 1, edge: 1, n: 8, w: 2.1, h: 1.85, out: 0.1, going: 0.17, color: 'b56a42' },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'c67a4e',
      at: [[7.5,-0.6,-1.28,1,1.55,0.5,0],[6.6,-0.6,-1.28,1,2.15,0.5,0],[5.7,-0.6,-1.28,0.9,2.7,0.5,0],[4.95,-0.6,-1.28,0.8,3.25,0.5,0],[4.2,1.9,-1.28,0.8,1.5,0.5,0],[3.5,1.9,-1.28,0.7,2.35,0.5,0]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'c67a4e',
      at: [[7.5,-0.6,1.28,1,1.55,0.5,0],[6.6,-0.6,1.28,1,2.15,0.5,0],[5.7,-0.6,1.28,0.9,2.7,0.5,0],[4.95,-0.6,1.28,0.8,3.25,0.5,0],[4.2,1.9,1.28,0.8,1.5,0.5,0],[3.5,1.9,1.28,0.7,2.35,0.5,0]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'a9613f',
      at: [[0,-0.6,5.9,8.2,0.95,3.4,0],[0,-0.6,5.6,7.4,1.3,2.8,0],[0,-0.6,5.3,6.6,1.65,2.2,0]]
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
