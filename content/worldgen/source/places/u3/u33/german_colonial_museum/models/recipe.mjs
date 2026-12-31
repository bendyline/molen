// German Colonial Museum: The German Colonial Museum beside Lehrter station in Berlin, open 1899 to 1915 and gone since: a pale round exhibition hall under a broad ribbed dome with a tall lantern, with a low front range of arched windows and a gabled entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'german_colonial_museum',
  title: 'German Colonial Museum',
  anchor: [13.3681,52.5225],
  heading: -33,
  description: 'The German Colonial Museum beside Lehrter station in Berlin, open 1899 to 1915 and gone since: a pale round exhibition hall under a broad ribbed dome with a tall lantern, with a low front range of arched windows and a gabled entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd8d0bc', trim: 'e8e2d0', roof: '6c7270', base: 'a8a090', glass: '2f3a40', door: '4a3a2c' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { circle: [0,-3,17,16] },
      h: 10,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 2, h: 0.5, surround: 'arch', trim: 'e8e2d0', frame: '5a5248', sillAt: 0.36 },
      base: { h: 1, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,-3,15.6,16] },
      y: 10,
      h: 2.6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.6, surround: 'none', trim: 'e8e2d0', frame: '5a5248' },
      base: false,
      cornice: 'classical',
      roof: { type: 'dome', rise: 9, over: 0.5, ribs: '858c88' }
    },
    {
      of: { rect: [0,17,30,9,0] },
      y: 0.02,
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 3.8, w: 2, h: 0.66, surround: 'arch', trim: 'e8e2d0', frame: '5a5248' },
      base: { h: 0.8, out: 0.15 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [0,18.5,9,9,0] },
      y: 0.03,
      h: 8.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.15 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 26, over: 0.4, gables: [0,2] }
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [0,-3],
      y: 21.2,
      r: 3,
      drum: 3.4,
      rise: 2.8,
      n: 8,
      columns: true,
      wins: 8,
      lantern: { r: 1, h: 2 },
      dome: '6c7270',
      color: 'd8d0bc',
      finial: 'spire'
    },
    { t: 'door', mass: 3, edge: 0, w: 3, h: 5.2, head: 'round', surround: 'arch', color: '4a3a2c' },
    { t: 'finial', at: [-12,21.4], y: 7.3, h: 1.4 },
    { t: 'finial', at: [-6,21.4], y: 7.3, h: 1.4 },
    { t: 'finial', at: [6,21.4], y: 7.3, h: 1.4 },
    { t: 'finial', at: [12,21.4], y: 7.3, h: 1.4 },
    { t: 'steps', at: [0,23.3], w: 8, n: 3, h: 0.5, out: 0.4 }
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
