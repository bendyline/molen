// Merchants Exchange Building (San Francisco): The 1904 Merchants Exchange on California Street: a fifteen-storey pale stone office block over a rusticated base with giant columns at the entrance, the name cut above them, rows of windows and a heavy top cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'merchants_exchange_building_san_francisco',
  title: 'Merchants Exchange Building (San Francisco)',
  anchor: [-122.40215389,37.79256753],
  heading: 81.573,
  description: 'The 1904 Merchants Exchange on California Street: a fifteen-storey pale stone office block over a rusticated base with giant columns at the entrance, the name cut above them, rows of windows and a heavy top cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'd3ccbb', trim: 'e2ddcf', roof: '77756f', base: 'b9b3a4', glass: '343c42', door: '2c2a26' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[27.3,17.5],[27.2,-18.8],[-27.7,-18.3],[-27.2,18.3]] },
      h: 12.6,
      floors: [6,3.4,3.2],
      face: {
        style: 'classical',
        bay: 5.2,
        w: 3.2,
        h: 0.7,
        lights: [3,2],
        surround: 'flat',
        trim: 'e0dacb',
        frame: '3c3a33',
        head: 'flat',
        rows: { "0": { style: 'shop', bay: 5.2, w: 3.4, h: 0.8, frame: '2c2a26' } }
      },
      base: { h: 0.9, out: 0.2 },
      courses: [2],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[27.3,17.5],[27.2,-18.8],[-27.7,-18.3],[-27.2,18.3]] },
      grow: -0.25,
      y: 12.6,
      h: 36.4,
      floors: 9,
      face: {
        style: 'classical',
        bay: 3.6,
        w: 2.2,
        h: 0.66,
        lights: [3,2],
        surround: 'flat',
        trim: 'e0dacb',
        frame: '3c3a33',
        head: 'flat'
      },
      base: false,
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[27.3,17.5],[27.2,-18.8],[-27.7,-18.3],[-27.2,18.3]] },
      grow: -0.25,
      y: 49,
      h: 8.6,
      floors: 2,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.9,
        h: 0.75,
        lights: [3,2],
        surround: 'arch',
        trim: 'e0dacb',
        frame: '3c3a33',
        head: 'flat'
      },
      pilasters: { bay: 3.6, w: 0.8, d: 0.35, caps: true },
      base: false,
      cornice: 'classical',
      corniceScale: 1.9,
      dentils: true,
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [-1,-1,30,22,0] },
      y: 57.6,
      h: 4.2,
      floors: 1,
      face: { bay: 3, w: 1.4, h: 0.5 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'column', at: [-28.07,-5.3], h: 9.2, r: 0.62, color: 'ddd8ca', order: 'doric' },
    { t: 'column', at: [-28.02,-1.75], h: 9.2, r: 0.62, color: 'ddd8ca', order: 'doric' },
    { t: 'column', at: [-27.98,1.76], h: 9.2, r: 0.62, color: 'ddd8ca', order: 'doric' },
    { t: 'column', at: [-27.93,5.31], h: 9.2, r: 0.62, color: 'ddd8ca', order: 'doric' },
    { t: 'box', at: [-28,9.2,0.01], size: [1.5,1.2,19], color: 'e2ddcf' },
    { t: 'sign', mass: 0, edge: 2, y: 9.3, h: 0.75, text: 'THE MERCHANTS EXCHANGE', color: '6e685a', w: 17, d: 0.06 }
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
