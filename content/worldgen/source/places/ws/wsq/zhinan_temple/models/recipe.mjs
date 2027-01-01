// Zhinan Temple: Zhinan Temple above Muzha in Taipei: ranges of halls on terraces up the hillside, with red columns and white balustrades under yellow glazed tile roofs, the main hall rising highest behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zhinan_temple',
  title: 'Zhinan Temple',
  anchor: [121.58703066,24.97854016],
  heading: 41.09950626,
  description: 'Zhinan Temple above Muzha in Taipei: ranges of halls on terraces up the hillside, with red columns and white balustrades under yellow glazed tile roofs, the main hall rising highest behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-45.98,16.7],[-30.99,33.07],[31.14,33.46],[46.22,17.81],[45.84,-7.73],[27.23,-7.65],[28.17,-32.53],[-28.49,-31.6],[-29.06,-9.19],[-45.35,-9.35]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  tone: { wall: 'e8e2d2', trim: 'a8382c', roof: 'd39a34', base: 'b0aa9c', glass: '4a2a22', door: '7a2a20' },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 2.6, h: 0.62 },
      base: { h: 1, out: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [0,11,44,24,0] },
      y: 6,
      h: 6.4,
      face: { style: 'shoji', bay: 4.4, w: 2.8, h: 0.65 },
      cornice: 'band',
      roof: { type: 'irimoya', pitch: 30, over: 2.4, dir: 0 }
    },
    {
      of: { rect: [-32,9,20,30,0] },
      y: 6,
      h: 4.6,
      face: { style: 'shoji', bay: 4.4, w: 2.8, h: 0.65 },
      cornice: 'band',
      roof: { type: 'irimoya', pitch: 28, over: 1.8, dir: 90 }
    },
    {
      of: { rect: [32,9,20,30,0] },
      y: 6,
      h: 4.6,
      face: { style: 'shoji', bay: 4.4, w: 2.8, h: 0.65 },
      cornice: 'band',
      roof: { type: 'irimoya', pitch: 28, over: 1.8, dir: 90 }
    },
    {
      of: { rect: [0,-18,34,20,0] },
      y: 6,
      h: 11,
      floors: 2,
      face: { style: 'shoji', bay: 4.4, w: 2.8, h: 0.65 },
      cornice: 'band',
      roof: { type: 'irimoya', pitch: 24, over: 2.6, dir: 0 }
    },
    {
      of: { rect: [0,-18,24,13,0] },
      y: 19,
      h: 4.4,
      face: { style: 'shoji', bay: 4.4, w: 2.8, h: 0.65 },
      cornice: 'band',
      roof: { type: 'irimoya', pitch: 34, over: 2.6, dir: 0 }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 0, edge: 1, depth: 2.2, h: 5.2, bay: 4.4, order: 'doric', color: 'a8382c', roof: 0 },
    { t: 'balustrade', mass: 0, edges: [0,1,2], y: 6.2, color: 'e8e2d2' },
    { t: 'colonnade', mass: 1, edge: 0, depth: 2.2, h: 5.6, bay: 4.4, order: 'doric', color: 'a8382c', roof: 0 },
    {
      t: 'colonnade',
      mass: 4,
      edge: 0,
      y: 5,
      depth: 2,
      h: 5,
      bay: 4.4,
      order: 'doric',
      color: 'a8382c',
      rise: 1.2,
      roofColor: 'd39a34',
      open: true
    },
    { t: 'door', mass: 1, edge: 0, w: 4, h: 4.4, color: '7a2a20' },
    { t: 'ridge', at: [0,-18], w: 20, y: 27.4, h: 0.7, tail: 2.2, color: 'd39a34' },
    { t: 'ridge', at: [0,11], w: 28, y: 18.6, h: 0.7, tail: 2, color: 'd39a34' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
