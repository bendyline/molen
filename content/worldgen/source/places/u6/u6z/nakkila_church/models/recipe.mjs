// Nakkila Church: Nakkila Church: a white functionalist church with a tall flat-roofed nave, narrow vertical windows between thin ribs, a rounded east end with a low curved annex, and a slender white tower with a dark cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nakkila_church',
  title: 'Nakkila Church',
  anchor: [22.0037577,61.3679937],
  heading: 85,
  description: 'Nakkila Church: a white functionalist church with a tall flat-roofed nave, narrow vertical windows between thin ribs, a rounded east end with a low curved annex, and a slender white tower with a dark cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'eceae4', trim: 'f6f4ee', roof: '4a4e52', base: 'b8b4aa', glass: '37424c', door: '33302c' },
  mat: { wall: 'plaster_lime', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [4,4.5,15,35,0] },
      h: 15,
      floors: 1,
      face: {
        style: 'modern',
        bay: 3,
        w: 0.55,
        h: 0.82,
        sillAt: 0.08,
        lights: [1,4],
        surround: 'none',
        edge: 1.5,
        frame: 'd8d8d4'
      },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'band',
      corniceColor: '55595c',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { apse: [4,-13,7.5,180,16,0.5] },
      h: 16.2,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '55595c',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { apse: [4,-17,5.3,180,14,3] },
      h: 4,
      floors: 1,
      face: { style: 'ribbon', h: 0.4 },
      cornice: 'modern',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [-7.6,-14.5,8,13,0] },
      h: 5,
      floors: 1,
      face: { style: 'modern', bay: 3 },
      cornice: 'modern',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'fins', near: 1, mass: 0, edge: 1, y: 1, h: 13.6, bay: 3, w: 0.22, d: 0.35, color: 'f6f4ee' },
    { t: 'fins', near: 1, mass: 0, edge: 3, y: 1, h: 13.6, bay: 3, w: 0.22, d: 0.35, color: 'f6f4ee' },
    { t: 'prism', of: { rect: [-8,15,5.6,4.8,0] }, y: 0, h: 36, inset: 0.6, slot: 'wall', top: 'wall' },
    { t: 'box', at: [-8,36,15], size: [3.6,3.2,2.9], slot: 'wall', deg: 0 },
    { t: 'box', near: 1, at: [-8,29,17], size: [1.8,0.45,0.3], slot: 'glass', color: '3a3e42', deg: 0 },
    { t: 'box', near: 1, at: [-8,30.3,17], size: [1.8,0.45,0.3], slot: 'glass', color: '3a3e42', deg: 0 },
    { t: 'box', near: 1, at: [-8,31.6,17], size: [1.8,0.45,0.3], slot: 'glass', color: '3a3e42', deg: 0 },
    { t: 'box', near: 1, at: [-8,32.9,17], size: [1.8,0.45,0.3], slot: 'glass', color: '3a3e42', deg: 0 },
    { t: 'box', near: 1, at: [-8,34.2,17], size: [1.8,0.45,0.3], slot: 'glass', color: '3a3e42', deg: 0 },
    { t: 'rods', color: '26282a', lines: [[[-8,39.2,15],[-8,43.4,15],0.16],[[-9.3,41.9,15],[-6.7,41.9,15],0.16]] },
    { t: 'canopy', mass: 0, edge: 0, w: 8, depth: 2, y: 3.2, color: '55595c' },
    { t: 'door', mass: 0, edge: 0, w: 4, h: 2.8, head: 'flat' },
    { t: 'window', mass: 0, edge: 0, y: 3.8, w: 5, h: 0.8, head: 'flat' }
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
