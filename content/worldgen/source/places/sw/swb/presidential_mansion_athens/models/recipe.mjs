// Presidential Mansion, Athens: White neoclassical palace of three storeys with slightly projecting end blocks, a columned entrance with a balcony above, a roof balustrade, the Greek flag and striped sentry boxes of the Evzone guard at the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'presidential_mansion_athens',
  title: 'Presidential Mansion, Athens',
  anchor: [23.74081559,37.97263358],
  heading: -82.405,
  description: 'White neoclassical palace of three storeys with slightly projecting end blocks, a columned entrance with a balcony above, a roof balustrade, the Greek flag and striped sentry boxes of the Evzone guard at the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e8e3d6', trim: 'f3efe4', base: 'c4bca9', roof: 'a89c8a', glass: '3a444c', door: '4a3a2a' },
  mat: { wall: 'plaster_lime', roof: 'membrane', base: 'stone_marble' },
  masses: [
    {
      of: { ring: [[22.4,-13.4],[-22.2,-13.4],[-22.2,14.2],[22.4,14.2]] },
      h: 13.6,
      floors: [4.6,5,3.6],
      face: {
        style: 'classical',
        bay: 3.5,
        w: 1.3,
        h: 0.62,
        trim: 'f3efe4',
        frame: '6a6a66',
        surround: 'hood',
        rows: { "0": { head: 'flat', surround: 'flat', h: 0.55 }, "2": { surround: 'flat', h: 0.5 } }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-13,-14.6],[-22.4,-14.6],[-22.4,0],[-13,0]] },
      h: 13.8,
      floors: [4.6,5,3.6],
      face: {
        style: 'classical',
        bay: 3.5,
        w: 1.3,
        h: 0.62,
        trim: 'f3efe4',
        frame: '6a6a66',
        surround: 'hood',
        rows: { "0": { head: 'flat', surround: 'flat', h: 0.55 }, "2": { surround: 'flat', h: 0.5 } }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { ring: [[22.6,-14.6],[13,-14.6],[13,0],[22.6,0]] },
      h: 13.8,
      floors: [4.6,5,3.6],
      face: {
        style: 'classical',
        bay: 3.5,
        w: 1.3,
        h: 0.62,
        trim: 'f3efe4',
        frame: '6a6a66',
        surround: 'hood',
        rows: { "0": { head: 'flat', surround: 'flat', h: 0.55 }, "2": { surround: 'flat', h: 0.5 } }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0,1,2,3], y: 14.1, h: 1, color: 'f3efe4' },
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 13,
      depth: 3.4,
      h: 5.8,
      cols: 6,
      r: 0.34,
      ped: 0,
      order: 'doric',
      color: 'f3efe4',
      entab: 0.8
    },
    { t: 'balustrade', mass: 1, edges: [0], y: 14.3, h: 1, color: 'f3efe4' },
    { t: 'balustrade', mass: 2, edges: [0], y: 14.3, h: 1, color: 'f3efe4' },
    { t: 'door', mass: 0, edge: 0, w: 2.4, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'flag', at: [0,-6], y: 13.6, h: 8, color: '1f5aa6' },
    { t: 'boxes', slot: 'trim', color: 'f4f3ee', at: [[-9,0,-18.4,1.4,2.5,1.4]] },
    { t: 'turned', at: [-9,-18.4], n: 4, color: '6a8aa0', slot: 'trim', layers: [[2.5,1.25],[3.3,0.05]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a5aa8',
      near: 1,
      at: [[-9.5,2.2,-19.2,0.25,0.3,0.2],[-9,2.2,-19.2,0.25,0.3,0.2],[-8.5,2.2,-19.2,0.25,0.3,0.2]]
    },
    { t: 'boxes', slot: 'trim', color: '2a2a2a', near: 1, at: [[-9,0,-19.14,0.7,1.9,0.08]] },
    { t: 'boxes', slot: 'trim', color: 'f4f3ee', at: [[9,0,-18.4,1.4,2.5,1.4]] },
    { t: 'turned', at: [9,-18.4], n: 4, color: '6a8aa0', slot: 'trim', layers: [[2.5,1.25],[3.3,0.05]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a5aa8',
      near: 1,
      at: [[8.5,2.2,-19.2,0.25,0.3,0.2],[9,2.2,-19.2,0.25,0.3,0.2],[9.5,2.2,-19.2,0.25,0.3,0.2]]
    },
    { t: 'boxes', slot: 'trim', color: '2a2a2a', near: 1, at: [[9,0,-19.14,0.7,1.9,0.08]] }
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
