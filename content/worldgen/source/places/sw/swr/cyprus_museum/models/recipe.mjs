// Cyprus Museum: The Cyprus Museum in Nicosia: a low ochre sandstone building with red tiled roofs round inner courts, entered through a white marble portico of four Ionic columns under a pediment.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cyprus_museum',
  title: 'Cyprus Museum',
  anchor: [33.35574924,35.17173162],
  heading: 20.095,
  description: 'The Cyprus Museum in Nicosia: a low ochre sandstone building with red tiled roofs round inner courts, entered through a white marble portico of four Ionic columns under a pediment.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b8905c', trim: 'e6e0d2', roof: 'b0603f', base: 'a07c50', glass: 'e4e0d6', door: '5a3a26' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [0.25,14.3,56.5,13.600000000000001,0] },
      h: 7.6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.3,
        h: 0.52,
        sillAt: 0.24,
        surround: 'flat',
        trim: 'f2efe6',
        lights: [2,5],
        shutters: { color: 'eeeae0', kind: 'louvre' }
      },
      base: { h: 0.9, color: 'a07c50' },
      cornice: 'classical',
      corniceColor: 'e6e0d2',
      roof: { type: 'hip', pitch: 22, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [0.25,-14.8,56.5,13.600000000000001,0] },
      h: 7.6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.3,
        h: 0.52,
        sillAt: 0.24,
        surround: 'flat',
        trim: 'f2efe6',
        lights: [2,5],
        shutters: { color: 'eeeae0', kind: 'louvre' }
      },
      base: { h: 0.9, color: 'a07c50' },
      cornice: 'classical',
      corniceColor: 'e6e0d2',
      roof: { type: 'hip', pitch: 22, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [-21,-0.25,14,19.5,0] },
      h: 7.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.3,
        h: 0.52,
        sillAt: 0.24,
        surround: 'flat',
        trim: 'f2efe6',
        lights: [2,5],
        shutters: { color: 'eeeae0', kind: 'louvre' }
      },
      base: { h: 0.9, color: 'a07c50' },
      cornice: 'classical',
      corniceColor: 'e6e0d2',
      roof: { type: 'hip', pitch: 22, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [21.5,-0.25,14,19.5,0] },
      h: 7.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.3,
        h: 0.52,
        sillAt: 0.24,
        surround: 'flat',
        trim: 'f2efe6',
        lights: [2,5],
        shutters: { color: 'eeeae0', kind: 'louvre' }
      },
      base: { h: 0.9, color: 'a07c50' },
      cornice: 'classical',
      corniceColor: 'e6e0d2',
      roof: { type: 'hip', pitch: 22, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [0,-1,14,22,0] },
      h: 8.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 4.6,
        w: 1.3,
        h: 0.52,
        sillAt: 0.24,
        surround: 'flat',
        trim: 'f2efe6',
        lights: [2,5],
        shutters: { color: 'eeeae0', kind: 'louvre' }
      },
      base: { h: 0.9, color: 'a07c50' },
      cornice: 'classical',
      corniceColor: 'e6e0d2',
      roof: { type: 'hip', pitch: 22, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [0,20.2,10.8,4.399999999999999,0] },
      h: 9.2,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 5,
      edge: 0,
      w: 9.4,
      depth: 3.4,
      y: 1,
      h: 8.2,
      n: 4,
      r: 0.42,
      order: 'ionic',
      ped: 2.3,
      rows: 1,
      steps: 5,
      color: 'e6e0d2'
    },
    { t: 'door', mass: 5, edge: 0, y: 1, w: 2.4, h: 4, head: 'round' },
    { t: 'window', mass: 5, edge: 0, x: 1.8000000000000003, y: 2.2, w: 1, h: 2.8 },
    { t: 'window', mass: 5, edge: 0, x: 9, y: 2.2, w: 1, h: 2.8 }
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
