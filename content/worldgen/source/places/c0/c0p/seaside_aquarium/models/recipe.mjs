// Seaside Aquarium: The Seaside Aquarium on the Promenade: a tall beachfront hall clad in dark weathered shingles with a bowed roofline, rows of white-framed windows, a rubble-stone base at one end and a yellow AQUARIUM sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'seaside_aquarium',
  title: 'Seaside Aquarium',
  anchor: [-123.92924405,45.99525102],
  heading: 0,
  description: 'The Seaside Aquarium on the Promenade: a tall beachfront hall clad in dark weathered shingles with a bowed roofline, rows of white-framed windows, a rubble-stone base at one end and a yellow AQUARIUM sign.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 4,
  tone: { wall: '4c433a', trim: 'd9d6cc', roof: '5b5854', base: 'a7a298', glass: '46586a', door: '4a3a30' },
  mat: { wall: 'wood_painted_shingle', roof: 'membrane', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-15.1,3.7],[-15.1,12.7],[15.4,12.7],[15.4,-15.2],[-11.2,-15.2]] },
      h: 9,
      floors: [4.6,4.4],
      face: 'blank',
      faces: { "2": { style: 'georgian', bay: 4, w: 1.4, h: 0.45, head: 'flat' } },
      base: { h: 0.5, out: 0.08 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { rect: [1.6,-1.25,27,27.6,0] },
      y: 9,
      h: 0.3,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 3.2, dir: 0, verge: 'none', gableColor: '55493f', color: '6a645c' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 4,
      u: 0.1,
      y: 5.8,
      w: 1.25,
      h: 1.9,
      head: 'flat',
      frame: 'eceae2',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      u: 0.22,
      y: 5.8,
      w: 1.25,
      h: 1.9,
      head: 'flat',
      frame: 'eceae2',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      u: 0.48,
      y: 5.8,
      w: 1.25,
      h: 1.9,
      head: 'flat',
      frame: 'eceae2',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      u: 0.6,
      y: 5.8,
      w: 1.25,
      h: 1.9,
      head: 'flat',
      frame: 'eceae2',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      u: 0.72,
      y: 5.8,
      w: 1.25,
      h: 1.9,
      head: 'flat',
      frame: 'eceae2',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      u: 0.84,
      y: 5.8,
      w: 1.25,
      h: 1.9,
      head: 'flat',
      frame: 'eceae2',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.2,
      y: 5.8,
      w: 1.25,
      h: 1.9,
      head: 'flat',
      frame: 'eceae2',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.55,
      y: 5.8,
      w: 1.25,
      h: 1.9,
      head: 'flat',
      frame: 'eceae2',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.85,
      y: 5.8,
      w: 1.25,
      h: 1.9,
      head: 'flat',
      frame: 'eceae2',
      lights: [1,2],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      u: 0.09,
      y: 2.9,
      w: 1.1,
      h: 1.1,
      head: 'flat',
      frame: 'eceae2',
      lights: [2,1],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      u: 0.17,
      y: 2.9,
      w: 1.1,
      h: 1.1,
      head: 'flat',
      frame: 'eceae2',
      lights: [2,1],
      surround: 'flat'
    },
    {
      t: 'window',
      mass: 0,
      edge: 4,
      u: 0.25,
      y: 2.9,
      w: 1.1,
      h: 1.1,
      head: 'flat',
      frame: 'eceae2',
      lights: [2,1],
      surround: 'flat'
    },
    { t: 'relief', mass: 0, edge: 4, u: 0.7, w: 10.4, y: 0.5, h: 4, d: 0.1, color: 'dddbd2' },
    { t: 'relief', mass: 0, edge: 4, x: 9.1, w: 1.05, y: 1.3, h: 3, d: 0.16, color: '46586a' },
    { t: 'relief', mass: 0, edge: 4, x: 10.363, w: 1.05, y: 1.3, h: 3, d: 0.16, color: '46586a' },
    { t: 'relief', mass: 0, edge: 4, x: 11.626, w: 1.05, y: 1.3, h: 3, d: 0.16, color: '46586a' },
    { t: 'relief', mass: 0, edge: 4, x: 12.889, w: 1.05, y: 1.3, h: 3, d: 0.16, color: '46586a' },
    { t: 'relief', mass: 0, edge: 4, x: 14.152, w: 1.05, y: 1.3, h: 3, d: 0.16, color: '46586a' },
    { t: 'relief', mass: 0, edge: 4, x: 15.415, w: 1.05, y: 1.3, h: 3, d: 0.16, color: '46586a' },
    { t: 'relief', mass: 0, edge: 4, x: 16.677999999999997, w: 1.05, y: 1.3, h: 3, d: 0.16, color: '46586a' },
    { t: 'relief', mass: 0, edge: 4, x: 17.941, w: 1.05, y: 1.3, h: 3, d: 0.16, color: '46586a' },
    { t: 'relief', mass: 0, edge: 4, u: 0.2, w: 6.4, y: 0.5, h: 1.6, d: 0.12, color: 'c9ced2' },
    { t: 'relief', mass: 0, edge: 0, u: 0.5, w: 8.7, y: 0.3, h: 4.3, d: 0.2, color: 'a7a298', slot: 'base' },
    { t: 'door', mass: 0, edge: 0, u: 0.3, w: 1.6, h: 2.6 },
    { t: 'rods', color: '8a857c', lines: [[[-15.1,6.4,11.8],[-20.5,6.4,11.8],0.08]] },
    { t: 'box', at: [-18.2,4.7,11.8], size: [6,1.8,0.22], color: 'e8b32c' },
    { t: 'box', at: [-20.6,5.1,11.8], size: [0.4,1,0.3], color: '1d1a18' },
    { t: 'box', at: [-19.92,5.1,11.8], size: [0.4,1,0.3], color: '1d1a18' },
    { t: 'box', at: [-19.240000000000002,5.1,11.8], size: [0.4,1,0.3], color: '1d1a18' },
    { t: 'box', at: [-18.560000000000002,5.1,11.8], size: [0.4,1,0.3], color: '1d1a18' },
    { t: 'box', at: [-17.880000000000003,5.1,11.8], size: [0.4,1,0.3], color: '1d1a18' },
    { t: 'box', at: [-17.200000000000003,5.1,11.8], size: [0.4,1,0.3], color: '1d1a18' },
    { t: 'box', at: [-16.520000000000003,5.1,11.8], size: [0.4,1,0.3], color: '1d1a18' },
    { t: 'box', at: [-15.84,5.1,11.8], size: [0.4,1,0.3], color: '1d1a18' }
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
