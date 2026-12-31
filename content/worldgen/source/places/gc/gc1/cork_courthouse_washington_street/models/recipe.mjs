// Cork Courthouse, Washington Street: Cork Courthouse on Washington Street: a pale grey limestone block with a giant portico of eight Corinthian columns over a broad flight of steps, a statue group on the pediment and a green copper dome behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cork_courthouse_washington_street',
  title: 'Cork Courthouse, Washington Street',
  anchor: [-8.47884582,51.8979345],
  heading: -8.746,
  description: 'Cork Courthouse on Washington Street: a pale grey limestone block with a giant portico of eight Corinthian columns over a broad flight of steps, a statue group on the pediment and a green copper dome behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'bfbcb0', trim: 'cfccc0', base: '9b9990', roof: '6c6c6a', glass: '2c3338', door: '6a3c22' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-27,11.2],[26.9,11.2],[26.9,-18.3],[-27,-18.3]] },
      h: 15.4,
      floors: [2.6,6.2,6.6],
      face: {
        bay: 4.4,
        w: 1.6,
        h: 0.5,
        surround: 'hood',
        rows: { "0": { h: 0.45, surround: 'flat' }, "1": { surround: 'pediment' } }
      },
      pilasters: { bay: 8.8, w: 1, d: 0.3, y: 2.6, under: 0.4 },
      base: { h: 2.6, out: 0.25 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 2.2,
      dentils: true,
      roof: { type: 'flat', parapet: 1.3 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 27.5,
      depth: 6.6,
      y: 2.6,
      h: 12.8,
      n: 8,
      r: 0.72,
      order: 'corinthian',
      ped: 4.6,
      rows: 1
    },
    { t: 'door', mass: 0, edge: 0, x: 21.75, w: 2.4, h: 4.6, y: 2.6, surround: 'flat' },
    { t: 'door', mass: 0, edge: 0, x: 26.95, w: 2.4, h: 4.6, y: 2.6, surround: 'flat' },
    { t: 'door', mass: 0, edge: 0, x: 32.150000000000006, w: 2.4, h: 4.6, y: 2.6, surround: 'flat' },
    { t: 'steps', mass: 0, edge: 0, n: 13, w: 26, h: 2.6, out: 11 },
    { t: 'statue', at: [0,16.9], y: 19.9, h: 2.8, color: 'b4b0a4' },
    {
      t: 'dome',
      at: [0,1],
      y: 15.4,
      r: 7,
      drum: 4.6,
      rise: 6.2,
      shape: 'dome',
      n: 16,
      wins: 8,
      ribs: 16,
      dome: '5f8c7c',
      lantern: false
    },
    { t: 'flag', at: [0,1], y: 26.2, h: 5.5, color: '3a8a58' }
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
