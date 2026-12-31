// Muncaster Castle: Muncaster Castle above Eskdale: a long grey-pink stone house with battlements everywhere, a tall square pele tower at one end, a second square tower at the other and lower ranges with mullioned windows between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'muncaster_castle',
  title: 'Muncaster Castle',
  anchor: [-3.3809087,54.3546501],
  heading: 32.005,
  description: 'Muncaster Castle above Eskdale: a long grey-pink stone house with battlements everywhere, a tall square pele tower at one end, a second square tower at the other and lower ranges with mullioned windows between them.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'a1958a', trim: 'bcb1a3', roof: '5d6065', base: '857a70', glass: '2e383f', door: '40302a' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [3.5,-5.4,41,17.6,0] },
      h: 9.4,
      floors: 2,
      face: { style: 'tudor', bay: 4, w: 1.6, h: 0.5, head: 'flat', lights: [3,2], surround: 'hood', frame: 'd6cfc0' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [29.3,7.3,11.8,20,0] },
      y: 0.02,
      h: 19.6,
      floors: 4,
      face: { style: 'tudor', bay: 5, w: 1.4, h: 0.45, head: 'flat', lights: [2,2], surround: 'hood', frame: 'd6cfc0' },
      base: { h: 1, out: 0.18 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.3, crenel: { w: 0.9, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [30.6,-10,15.4,14.4,0] },
      h: 12,
      floors: 3,
      face: { style: 'tudor', bay: 4, w: 1.4, h: 0.48, head: 'flat', lights: [3,2], surround: 'hood', frame: 'd6cfc0' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [-19.6,9.9,13,12.2,0] },
      y: 0.02,
      h: 8.4,
      floors: 2,
      face: { style: 'tudor', bay: 4, w: 1.6, h: 0.5, head: 'flat', lights: [3,2], surround: 'hood', frame: 'd6cfc0' },
      base: { h: 0.7, out: 0.12 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.65 } }
    },
    {
      of: { rect: [-32.4,-1.4,12.4,22.8,0] },
      y: 0.02,
      h: 13.4,
      floors: 3,
      face: { style: 'tudor', bay: 5.6, w: 1.4, h: 0.45, head: 'flat', lights: [2,2], surround: 'hood', frame: 'd6cfc0' },
      base: { h: 0.9, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 0.85, gap: 0.75, h: 0.8 } }
    },
    {
      of: { rect: [-17,-5.4,18,15,0] },
      h: 8.6,
      floors: 2,
      face: { style: 'tudor', bay: 4, w: 1.3, h: 0.45, head: 'flat', lights: [3,2], surround: 'hood', frame: 'd6cfc0' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.65 } }
    }
  ],
  parts: [
    { t: 'bay', mass: 0, edge: 0, u: 0.45, w: 6, depth: 1.8, h: 4.4, y: 0, shape: 'cant', roof: 'flat' },
    { t: 'bay', mass: 1, edge: 1, u: 0.65, w: 2.6, depth: 0.9, h: 3.4, y: 7, shape: 'cant', roof: 'flat' },
    { t: 'box', at: [23.9,22.4,16.8], size: [1.3,3.2,1.3], color: 'a1958a' },
    { t: 'box', at: [34.7,21.6,16.8], size: [1.3,1.6,1.3], color: 'a1958a' },
    { t: 'box', at: [34.7,21.6,-2.2], size: [1.3,1.6,1.3], color: 'a1958a' },
    { t: 'box', at: [23.9,21.6,-2.2], size: [1.3,1.6,1.3], color: 'a1958a' },
    { t: 'flag', at: [29.3,7.3], y: 19.6, h: 6 },
    {
      t: 'chimneys',
      at: [[-6,-6,13,1.2,0.9],[4,-6,13,1.2,0.9],[15,-6,13,1.2,0.9],[-32,-4,17,1.2,1]],
      pots: true,
      color: '938779'
    },
    { t: 'ivy', mass: 1, edge: 0, u: 0.14, w: 2.6, h: 9, seed: 3 },
    { t: 'door', mass: 1, edge: 1, u: 0.25, w: 1.8, h: 3, head: 'pointed', surround: 'arch' },
    { t: 'door', mass: 0, edge: 0, u: 0.2, w: 1.6, h: 2.8 }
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
