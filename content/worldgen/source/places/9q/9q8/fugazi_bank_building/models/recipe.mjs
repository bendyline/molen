// Fugazi Bank Building: The old Transamerica flatiron: a white terracotta bank with tall arched windows, a heavy bracketed cornice and a rounded corner tip that carries a small round upper storey and flagpole.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fugazi_bank_building',
  title: 'Fugazi Bank Building',
  anchor: [-122.4037265,37.79599371],
  heading: 0,
  description: 'The old Transamerica flatiron: a white terracotta bank with tall arched windows, a heavy bracketed cornice and a rounded corner tip that carries a small round upper storey and flagpole.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[15.07,16.98],[17.66,18.16],[19.31,16.74],[13.42,-18.41],[-19.14,-12.99]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ddd3bd', trim: 'e9e2cf', base: 'b9b0a0', roof: '8a867e', glass: '303a42', door: '1e1c1a' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: [9.6,4.4],
      face: {
        style: 'arched',
        bay: 4.3,
        w: 2.4,
        h: 0.78,
        sillAt: 0.14,
        lights: [3,4],
        surround: 'arch',
        rows: { "1": { head: 'flat', w: 1.5, h: 0.55, lights: [2,2], surround: 'flat' } }
      },
      pilasters: { bay: 4.3, w: 0.7, d: 0.22, under: 4.5 },
      base: { h: 1.2, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [16.2,14.6,3.3,16,0] },
      y: 0.02,
      h: 14.3,
      floors: [4.8,5.2,4.3],
      face: { style: 'classical', bay: 2.4, w: 1.1, h: 0.62, surround: 'hood', rows: { "0": 'blank', "2": { head: 'flat' } } },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [15.8,14.2,2.7,16,0] },
      y: 14.3,
      h: 3.9,
      floors: 1,
      face: { style: 'classical', bay: 1.9, w: 0.8, h: 0.55 },
      base: false,
      cornice: 'classical',
      roof: { type: 'saucer', rise: 1, over: 0.2 }
    }
  ],
  parts: [
    { t: 'prism', of: { circle: [16.25,14.65,3.42,16,0] }, h: 4.6, color: '2b2826', slot: 'base' },
    { t: 'column', at: [19.647586747892117,15.24908621295091], h: 4.6, r: 0.3, color: '1c1a19' },
    { t: 'column', at: [18.22883870541111,17.476074552797023], h: 4.6, r: 0.3, color: '1c1a19' },
    { t: 'column', at: [15.65091378704909,18.04758674789212], h: 4.6, r: 0.3, color: '1c1a19' },
    { t: 'boxes', slot: 'base', color: '16140f', at: [[18.55,0,17.1,1.7,3.4,0.4,-45]] },
    { t: 'boxes', slot: 'trim', color: 'c9c2b0', at: [[18.6,5.3,17.15,2.2,0.35,0.9,-45]] },
    { t: 'flag', at: [15.8,14.2], y: 19.2, h: 6, color: 'b9b4ac' }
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
