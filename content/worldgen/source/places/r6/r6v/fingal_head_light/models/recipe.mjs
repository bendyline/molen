// Fingal Head Light: The small 1879 Fingal Head light: a short white round tower with a blue foot band, a flat-roofed entrance porch, a corbelled gallery with a black railing and a white domed lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fingal_head_light',
  title: 'Fingal Head Light',
  anchor: [153.5708278,-28.2000194],
  heading: -42,
  description: 'The small 1879 Fingal Head light: a short white round tower with a blue foot band, a flat-roofed entrance porch, a corbelled gallery with a black railing and a white domed lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f2f1ec', trim: 'eeede6', roof: 'eceae2', base: '26305a', glass: '2f3a44', door: 'e8e6de' },
  mat: { wall: 'plaster_lime', trim: 'stucco', roof: 'metal_painted', base: 'stucco' },
  masses: [
    {
      of: { rect: [0,2.3,2.5,1.8,0] },
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.3, color: '26305a' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.15 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 4.6,
      r: 2.15,
      top: 1.95,
      color: 'f2f1ec',
      marks: [[0,0.35,"26305a"]],
      door: false,
      windows: { n: 1, from: 2, w: 0.55, h: 0.8, deg: [62], frame: '26305a' },
      gallery: { out: 0.6, style: 'corbel', color: '23262a' },
      iron: '23262a',
      lantern: {
        r: 1.2,
        h: 1.7,
        sill: 0.55,
        n: 10,
        color: 'eeede6',
        sillColor: 'f2f1ec',
        roof: 'eceae2',
        top: 'dome',
        rise: 0.9,
        vane: true
      }
    },
    {
      t: 'boxes',
      slot: 'wall',
      near: 1,
      at: [[0.7,3.55,2.17,0.24,0.7,0.55,-18],[1.84,3.55,1.34,0.24,0.7,0.55,-54],[2.28,3.55,0,0.24,0.7,0.55,90],[1.84,3.55,-1.34,0.24,0.7,0.55,-126],[0.7,3.55,-2.17,0.24,0.7,0.55,-162],[-0.7,3.55,-2.17,0.24,0.7,0.55,-198],[-1.84,3.55,-1.34,0.24,0.7,0.55,-234],[-2.28,3.55,0,0.24,0.7,0.55,270],[-1.84,3.55,1.34,0.24,0.7,0.55,-306],[-0.7,3.55,2.17,0.24,0.7,0.55,-342]]
    },
    { t: 'door', mass: 0, edge: 0, w: 1.4, h: 2.3, color: 'dddbd2' }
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
