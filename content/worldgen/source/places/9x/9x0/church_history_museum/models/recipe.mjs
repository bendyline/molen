// Church History Museum: The Church History Museum across from Temple Square: pale stone with tall narrow piers and dark strips of glass, and a high carved entrance wall under a deep flat canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_history_museum',
  title: 'Church History Museum',
  anchor: [-111.89448983,40.77095452],
  heading: 88.995,
  description: 'The Church History Museum across from Temple Square: pale stone with tall narrow piers and dark strips of glass, and a high carved entrance wall under a deep flat canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[28.92,-23.34],[-28.74,-23.9],[-29.14,-0.61],[4.32,-0.25],[3.92,22.36],[28.34,23.01]]}],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'd3d0c8', trim: 'e0ded6', roof: '8f8c86', base: 'a49d92', glass: '232a33', door: '3a302a' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 16,
      floors: 1,
      face: { style: 'curtain', bay: 1.6 },
      pilasters: { bay: 3.2, w: 1.5, d: 0.55, color: 'd3d0c8' },
      base: { h: 1 },
      cornice: 'band',
      corniceColor: 'e0ded6',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [18.5,17,17,12,0] },
      h: 19.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 0, x: 2, y: 5.8, w: 1.5, h: 1.4, d: 0.1, color: 'bfbcb4' },
    { t: 'relief', mass: 1, edge: 0, x: 5.05, y: 5.8, w: 2.2, h: 1.5999999999999999, d: 0.19, color: 'dad7cf' },
    { t: 'relief', mass: 1, edge: 0, x: 7.5, y: 5.8, w: 1.85, h: 1.7999999999999998, d: 0.16, color: 'c8c5bd' },
    { t: 'relief', mass: 1, edge: 0, x: 9.950000000000001, y: 5.8, w: 1.5, h: 1.4, d: 0.13, color: 'bfbcb4' },
    { t: 'relief', mass: 1, edge: 0, x: 12.4, y: 5.8, w: 2.2, h: 1.5999999999999999, d: 0.1, color: 'dad7cf' },
    { t: 'relief', mass: 1, edge: 0, x: 15.45, y: 5.8, w: 1.85, h: 1.7999999999999998, d: 0.19, color: 'c8c5bd' },
    { t: 'relief', mass: 1, edge: 0, x: 2.3, y: 7.699999999999999, w: 1.5, h: 1.4, d: 0.16, color: 'bfbcb4' },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 4.75,
      y: 7.699999999999999,
      w: 2.2,
      h: 1.5999999999999999,
      d: 0.13,
      color: 'dad7cf'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 7.2,
      y: 7.699999999999999,
      w: 1.85,
      h: 1.7999999999999998,
      d: 0.1,
      color: 'c8c5bd'
    },
    { t: 'relief', mass: 1, edge: 0, x: 10.25, y: 7.699999999999999, w: 1.5, h: 1.4, d: 0.19, color: 'bfbcb4' },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 12.700000000000001,
      y: 7.699999999999999,
      w: 2.2,
      h: 1.5999999999999999,
      d: 0.16,
      color: 'dad7cf'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 15.15,
      y: 7.699999999999999,
      w: 1.85,
      h: 1.7999999999999998,
      d: 0.13,
      color: 'c8c5bd'
    },
    { t: 'relief', mass: 1, edge: 0, x: 2, y: 9.6, w: 1.5, h: 1.4, d: 0.1, color: 'bfbcb4' },
    { t: 'relief', mass: 1, edge: 0, x: 5.05, y: 9.6, w: 2.2, h: 1.5999999999999999, d: 0.19, color: 'dad7cf' },
    { t: 'relief', mass: 1, edge: 0, x: 7.5, y: 9.6, w: 1.85, h: 1.7999999999999998, d: 0.16, color: 'c8c5bd' },
    { t: 'relief', mass: 1, edge: 0, x: 9.950000000000001, y: 9.6, w: 1.5, h: 1.4, d: 0.13, color: 'bfbcb4' },
    { t: 'relief', mass: 1, edge: 0, x: 12.4, y: 9.6, w: 2.2, h: 1.5999999999999999, d: 0.1, color: 'dad7cf' },
    { t: 'relief', mass: 1, edge: 0, x: 15.45, y: 9.6, w: 1.85, h: 1.7999999999999998, d: 0.19, color: 'c8c5bd' },
    { t: 'relief', mass: 1, edge: 0, x: 2.3, y: 11.5, w: 1.5, h: 1.4, d: 0.16, color: 'bfbcb4' },
    { t: 'relief', mass: 1, edge: 0, x: 4.75, y: 11.5, w: 2.2, h: 1.5999999999999999, d: 0.13, color: 'dad7cf' },
    { t: 'relief', mass: 1, edge: 0, x: 7.2, y: 11.5, w: 1.85, h: 1.7999999999999998, d: 0.1, color: 'c8c5bd' },
    { t: 'relief', mass: 1, edge: 0, x: 10.25, y: 11.5, w: 1.5, h: 1.4, d: 0.19, color: 'bfbcb4' },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 12.700000000000001,
      y: 11.5,
      w: 2.2,
      h: 1.5999999999999999,
      d: 0.16,
      color: 'dad7cf'
    },
    { t: 'relief', mass: 1, edge: 0, x: 15.15, y: 11.5, w: 1.85, h: 1.7999999999999998, d: 0.13, color: 'c8c5bd' },
    { t: 'relief', mass: 1, edge: 0, x: 2, y: 13.399999999999999, w: 1.5, h: 1.4, d: 0.1, color: 'bfbcb4' },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 5.05,
      y: 13.399999999999999,
      w: 2.2,
      h: 1.5999999999999999,
      d: 0.19,
      color: 'dad7cf'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 7.5,
      y: 13.399999999999999,
      w: 1.85,
      h: 1.7999999999999998,
      d: 0.16,
      color: 'c8c5bd'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 9.950000000000001,
      y: 13.399999999999999,
      w: 1.5,
      h: 1.4,
      d: 0.13,
      color: 'bfbcb4'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 12.4,
      y: 13.399999999999999,
      w: 2.2,
      h: 1.5999999999999999,
      d: 0.1,
      color: 'dad7cf'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 0,
      x: 15.45,
      y: 13.399999999999999,
      w: 1.85,
      h: 1.7999999999999998,
      d: 0.19,
      color: 'c8c5bd'
    },
    { t: 'door', mass: 1, edge: 0, w: 8, h: 3.8, lights: [6,1], color: '2c2622' },
    { t: 'relief', mass: 1, edge: 0, w: 9.4, y: 3.9, h: 0.6, d: 0.5, color: 'e0ded6' },
    { t: 'boxes', color: 'cbc8c0', at: [[18.5,16.6,25.6,19,1.7,6.4,0]] },
    { t: 'boxes', color: 'a9a69e', at: [[18.5,16.3,25.4,18,0.3,5.8,0]] },
    { t: 'boxes', color: 'dcd9d2', at: [[8.6,0,23.2,2.1,20.6,2.1,0]] },
    { t: 'boxes', color: 'dcd9d2', at: [[28.4,0,23.2,2.1,20.6,2.1,0]] },
    { t: 'boxes', color: 'dcd9d2', at: [[2.4,0,0.4,2.1,20.6,2.1,0]] },
    { t: 'boxes', color: 'dcd9d2', at: [[-2.6,0,0.4,2.1,20.6,2.1,0]] },
    { t: 'flag', at: [-20,6], y: 0, h: 10, color: 'b5372e' }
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
