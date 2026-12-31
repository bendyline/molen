// Ulster Museum: Classical stone museum with engaged columns joined to a brutalist concrete extension of projecting blocks and slit windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ulster_museum',
  title: 'Ulster Museum',
  anchor: [-5.93535651,54.58229644],
  heading: -14.036,
  description: 'Classical stone museum with engaged columns joined to a brutalist concrete extension of projecting blocks and slit windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'cac4b4', wall2: '9c988e', trim: 'dad5c6', base: '8c887e', roof: '6c6c6a', glass: '2a3640', door: '2a2a2c' },
  mat: { wall: 'stone_limestone', wall2: 'concrete_plain', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[0,-21],[-36.4,-21],[-36.4,21],[0,21]] },
      h: 17,
      floors: 3,
      base: { h: 1.2, out: 0.2 },
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 1.9,
        h: 0.6,
        surround: 'flat',
        trim: 'd8d2c2',
        rows: { "0": { h: 0.55, w: 1.8 }, "1": { h: 0.72 } }
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: { ring: [[38,-20],[0,-20],[0,25],[38,25]] },
      h: 17,
      floors: 4,
      y: 0.02,
      slot: 'wall2',
      face: { style: 'ribbon', bay: 9, w: 6.5, h: 0.14, rows: { "0": { style: 'curtain', bay: 3 }, "2": 'blank' } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      u: 0.5,
      w: 14,
      depth: 1,
      y: 5.6,
      h: 9.4,
      cols: 4,
      r: 0.55,
      ped: 0,
      order: 'ionic',
      rows: 1,
      entab: 1,
      color: 'dad5c6'
    },
    { t: 'column', at: [-3.64,-21.6], y: 5.6, h: 9.4, r: 0.55, order: 'ionic', color: 'dad5c6' },
    { t: 'column', at: [-6.552,-21.6], y: 5.6, h: 9.4, r: 0.55, order: 'ionic', color: 'dad5c6' },
    { t: 'column', at: [-29.847999999999995,-21.6], y: 5.6, h: 9.4, r: 0.55, order: 'ionic', color: 'dad5c6' },
    { t: 'column', at: [-32.76,-21.6], y: 5.6, h: 9.4, r: 0.55, order: 'ionic', color: 'dad5c6' },
    { t: 'boxes', slot: 'wall', color: 'cac4b4', at: [[-18.2,17.4,-21,11,3.4,1.2]] },
    { t: 'front', mass: 0, edge: 0, u: 0.5, shape: 'triangle', w: 6, h: 1.6, thick: 0.6, y: 20.8 },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '9c988e',
      at: [[8,9,-21.6,11,4.2,3.6],[19,12.6,-22.2,10,4.8,4.8],[30,8,-21.4,12,4.6,3.2],[25,14.5,-20.6,8,4,2],[39.4,10,-8,3.4,5,12],[39,13,10,2.6,4.5,9]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: '2a3640',
      at: [[8,10.4,-23.45,10,0.5,0.1],[19,14.4,-24.65,9,0.5,0.1],[30,9.8,-23.05,11,0.5,0.1]],
      near: 1
    },
    { t: 'boxes', slot: 'base', color: '8c887e', at: [[-18,0,-25,20,0.5,6],[-18,0.5,-23.6,20,0.5,3.2]] }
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
