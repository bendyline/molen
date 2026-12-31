// Viking Ship Museum (Roskilde): The Viking Ship Hall on the harbor of Roskilde, a long hall of raw concrete from 1969 for the five ships of Skuldelev. A heavy frame of beams and posts carries an overhanging upper band; the side toward the fjord is glass, and two sloping roof lights rise above the flat roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'viking_ship_museum_roskilde',
  title: 'Viking Ship Museum (Roskilde)',
  anchor: [12.0814606,55.6508988],
  heading: 0.136512,
  description: 'The Viking Ship Hall on the harbor of Roskilde, a long hall of raw concrete from 1969 for the five ships of Skuldelev. A heavy frame of beams and posts carries an overhanging upper band; the side toward the fjord is glass, and two sloping roof lights rise above the flat roof.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[35.67,17.66],[35.63,-17.89],[-35.57,-18.32],[-34.62,18.04]]}],
  parts: [
    { ring: [[2.9,-1.3],[24.49,-1.23],[24.43,-7.01],[2.8,-6.75]] },
    { ring: [[-21.59,-1.26],[-0.19,-1.05],[-0.23,-7],[-21.54,-6.52]] }
  ]
};

const design = {
  front: 2,
  tone: { wall: 'a8a49a', trim: 'b4b0a5', roof: '77756e', base: '8b877d', glass: '2f3d46', door: '3a4146', wall2: '8a867c' },
  mat: { wall: 'concrete_plain', wall2: 'concrete_plain', trim: 'concrete_plain', roof: 'membrane', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      grow: -1.7,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', h: 0.74, sillAt: 0.1, mullion: 2.4 },
      faces: {
        "0": { style: 'modern', bay: 5.9, w: 2.6, h: 0.56, sillAt: 0.2 },
        "3": { style: 'modern', bay: 5.9, w: 2.6, h: 0.56, sillAt: 0.2 }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    { of: 'plan', y: 3.9, h: 2.5, floors: 1, face: 'blank', cornice: 'none', roof: { type: 'flat', parapet: 0.5 } },
    {
      of: 'part:0',
      y: 6.2,
      h: 1,
      floors: 1,
      face: { style: 'ribbon', h: 0.7, sillAt: 0.15, mullion: 1.8 },
      cornice: 'none',
      roof: { type: 'shed', down: 90, rise: 1.5, over: 0.4 }
    },
    {
      of: 'part:1',
      y: 6.2,
      h: 1,
      floors: 1,
      face: { style: 'ribbon', h: 0.7, sillAt: 0.15, mullion: 1.8 },
      cornice: 'none',
      roof: { type: 'shed', down: 90, rise: 1.5, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: [0,1,2,3],
      y: -3.9,
      h: 3.6,
      depth: 0,
      inset: 0.5,
      bay: 5.9,
      r: 0.3,
      beam: 0.4,
      color: 'b4b0a5',
      roof: 0
    },
    { t: 'fins', mass: 1, edges: [0,1,2,3], bay: 5.9, w: 0.55, d: 0.32, color: 'b4b0a5' },
    { t: 'bands', mass: 1, ys: [2], h: 0.55, out: 0.22, color: 'b4b0a5' },
    { t: 'relief', mass: 1, edge: 1, x: 2.97, w: 5, y: 0.35, h: 1.4, d: 0.05, slot: 'glass', color: '2f3d46' },
    { t: 'relief', mass: 1, edge: 1, x: 8.9, w: 5, y: 0.35, h: 1.4, d: 0.05, slot: 'glass', color: '2f3d46' },
    { t: 'relief', mass: 1, edge: 1, x: 14.83, w: 5, y: 0.35, h: 1.4, d: 0.05, slot: 'glass', color: '2f3d46' },
    {
      t: 'relief',
      mass: 1,
      edge: 1,
      x: 20.759999999999998,
      w: 5,
      y: 0.35,
      h: 1.4,
      d: 0.05,
      slot: 'glass',
      color: '2f3d46'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 1,
      x: 26.689999999999998,
      w: 5,
      y: 0.35,
      h: 1.4,
      d: 0.05,
      slot: 'glass',
      color: '2f3d46'
    },
    { t: 'relief', mass: 1, edge: 1, x: 32.62, w: 5, y: 0.35, h: 1.4, d: 0.05, slot: 'glass', color: '2f3d46' },
    { t: 'relief', mass: 1, edge: 1, x: 38.55, w: 5, y: 0.35, h: 1.4, d: 0.05, slot: 'glass', color: '2f3d46' },
    { t: 'relief', mass: 1, edge: 1, x: 44.48, w: 5, y: 0.35, h: 1.4, d: 0.05, slot: 'glass', color: '2f3d46' },
    { t: 'relief', mass: 1, edge: 1, x: 50.41, w: 5, y: 0.35, h: 1.4, d: 0.05, slot: 'glass', color: '2f3d46' },
    {
      t: 'relief',
      mass: 1,
      edge: 1,
      x: 56.339999999999996,
      w: 5,
      y: 0.35,
      h: 1.4,
      d: 0.05,
      slot: 'glass',
      color: '2f3d46'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 1,
      x: 62.269999999999996,
      w: 5,
      y: 0.35,
      h: 1.4,
      d: 0.05,
      slot: 'glass',
      color: '2f3d46'
    },
    {
      t: 'relief',
      mass: 1,
      edge: 1,
      x: 68.19999999999999,
      w: 5,
      y: 0.35,
      h: 1.4,
      d: 0.05,
      slot: 'glass',
      color: '2f3d46'
    },
    { t: 'relief', mass: 1, edge: 2, x: 9.05, w: 5, y: 0.35, h: 1.4, d: 0.05, slot: 'glass', color: '2f3d46' },
    { t: 'relief', mass: 1, edge: 2, x: 15.1, w: 5, y: 0.35, h: 1.4, d: 0.05, slot: 'glass', color: '2f3d46' },
    { t: 'relief', mass: 1, edge: 2, x: 27.2, w: 5, y: 0.35, h: 1.4, d: 0.05, slot: 'glass', color: '2f3d46' },
    { t: 'door', mass: 0, edge: 3, x: 8, w: 3.4, h: 2.8, surround: 'none', lights: [4,1] },
    {
      t: 'canopy',
      mass: 1,
      edge: 3,
      x: 9.7,
      w: 7,
      depth: 3.4,
      y: -0.9,
      thick: 0.3,
      posts: 2,
      color: 'b4b0a5',
      postColor: '8b877d'
    },
    { t: 'relief', mass: 1, edge: 3, x: 9.7, w: 5.6, y: 0.5, h: 0.9, d: 0.08, color: '4d5a5e' }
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
