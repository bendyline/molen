// Ponce de Leon Inlet Light: Ponce de Leon Inlet Light in Florida: a very tall tapering tower of orange-red brick with a column of white-silled arched windows, a black bracketed gallery and a black lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ponce_de_leon_inlet_light',
  title: 'Ponce de Leon Inlet Light',
  anchor: [-80.92805264,29.08063014],
  heading: 12,
  description: 'Ponce de Leon Inlet Light in Florida: a very tall tapering tower of orange-red brick with a column of white-silled arched windows, a black bracketed gallery and a black lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b4533e', trim: 'e8e2d4', roof: '222427', base: '8a857d', glass: '2f3a42', door: '4a3228' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'metal_painted', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,5.6,3.6,3.6,0] },
      h: 3,
      color: 'b4533e',
      floors: 1,
      face: 'blank',
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'e8e2d4',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.3, color: '8a857d' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 45,
      r: 4.4,
      top: 2.45,
      color: 'b4533e',
      door: false,
      windows: { n: 6, deg: 0, from: 7, to: 40, w: 0.75, h: 1.5, frame: 'e8e2d4' },
      gallery: { out: 1, style: 'brackets', color: '222427' },
      watch: { r: 2.05, h: 2.4, out: 0.55, color: '222427' },
      lantern: { r: 1.75, h: 2.6, sill: 0.5, n: 16, color: '222427', roof: '222427', top: 'dome', rise: 1.2, vane: true }
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'e8e2d4',
      layers: [[42.6,2.7],[42.620000000000005,2.85],[42.95,2.85],[42.970000000000006,2.7]]
    },
    { t: 'door', mass: 0, edge: 0, w: 1.2, h: 2.4 }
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
