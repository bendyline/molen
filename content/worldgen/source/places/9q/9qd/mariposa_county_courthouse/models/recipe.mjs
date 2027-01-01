// The Courthouse That Wrote Mining Law: The Mariposa County Courthouse of 1854: a white clapboard Greek Revival block with a gable front, black shutters, a brown shingle roof and a tall square clock tower just behind the pediment.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mariposa_county_courthouse',
  title: 'The Courthouse That Wrote Mining Law',
  anchor: [-119.9663817,37.48521839],
  heading: 54.462,
  description: 'The Mariposa County Courthouse of 1854: a white clapboard Greek Revival block with a gable front, black shutters, a brown shingle roof and a tall square clock tower just behind the pediment.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'e6e4dc', trim: 'eeece4', base: '8e877a', roof: '6e493c', glass: '262c32', door: 'd8d5cc' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { ring: [[-12.5,3.9],[12.8,3.9],[12.8,-7.2],[-12.5,-7.2]] },
      h: 6.8,
      floors: 2,
      face: {
        style: 'classical',
        bay: 2.4,
        w: 0.95,
        h: 0.6,
        lights: [3,4],
        surround: 'flat',
        frame: 'eeece4',
        shutters: { color: '24272b', kind: 'louvre' }
      },
      base: { h: 0.5, out: 0.08 },
      quoins: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.45, gableColor: 'e6e4dc' }
    },
    {
      of: { ring: [[3.8,7.4],[12.8,7.4],[12.8,3.7],[3.8,3.7]] },
      y: 0.02,
      h: 3.3,
      floors: 1,
      face: { bay: 3, w: 0.9, h: 0.55, shutters: { color: '24272b', kind: 'louvre' } },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { ring: [[-10.9,-0.05],[-7.7,-0.05],[-7.7,-3.25],[-10.9,-3.25]] },
      y: 6.8,
      h: 8.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.35, gap: 0.3, h: 0.35 } }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, w: 1.7, h: 3, surround: 'flat', color: 'd8d5cc', hood: true },
    { t: 'window', mass: 0, edge: 3, y: 7.5, r: 0.7 },
    { t: 'boxes', slot: 'trim', color: '2a2a2a', near: 1, at: [[-12.62,6.15,-1.65,0.08,0.3,3.6,0]] },
    { t: 'clock', mass: 2, edge: 0, y: 5.1, r: 0.95 },
    { t: 'clock', mass: 2, edge: 1, y: 5.1, r: 0.95 },
    { t: 'clock', mass: 2, edge: 2, y: 5.1, r: 0.95 },
    { t: 'clock', mass: 2, edge: 3, y: 5.1, r: 0.95 },
    { t: 'window', mass: 2, edge: 0, y: 6.6, w: 1, h: 1.4, head: 'round' },
    { t: 'window', mass: 2, edge: 1, y: 6.6, w: 1, h: 1.4, head: 'round' },
    { t: 'window', mass: 2, edge: 2, y: 6.6, w: 1, h: 1.4, head: 'round' },
    { t: 'window', mass: 2, edge: 3, y: 6.6, w: 1, h: 1.4, head: 'round' },
    {
      t: 'boxes',
      slot: 'trim',
      color: '26282a',
      near: 1,
      at: [[-12.6,1.25,-5.23,0.12,1.7,0.42,0],[-12.6,1.25,-3.67,0.12,1.7,0.42,0],[-12.6,4.3,-5.23,0.12,1.7,0.42,0],[-12.6,4.3,-3.67,0.12,1.7,0.42,0],[-12.6,4.3,-2.83,0.12,1.7,0.42,0],[-12.6,4.3,-1.2699999999999998,0.12,1.7,0.42,0],[-12.6,1.25,-0.43000000000000005,0.12,1.7,0.42,0],[-12.6,1.25,1.13,0.12,1.7,0.42,0],[-12.6,4.3,-0.43000000000000005,0.12,1.7,0.42,0],[-12.6,4.3,1.13,0.12,1.7,0.42,0],[-10.879999999999999,1.25,4,0.42,1.7,0.12,0],[-9.32,1.25,4,0.42,1.7,0.12,0],[-10.879999999999999,4.3,4,0.42,1.7,0.12,0],[-9.32,4.3,4,0.42,1.7,0.12,0],[-6.08,1.25,4,0.42,1.7,0.12,0],[-4.52,1.25,4,0.42,1.7,0.12,0],[-6.08,4.3,4,0.42,1.7,0.12,0],[-4.52,4.3,4,0.42,1.7,0.12,0],[-1.28,1.25,4,0.42,1.7,0.12,0],[0.28,1.25,4,0.42,1.7,0.12,0],[-1.28,4.3,4,0.42,1.7,0.12,0],[0.28,4.3,4,0.42,1.7,0.12,0],[3.5199999999999996,1.25,-7.3,0.42,1.7,0.12,0],[5.08,1.25,-7.3,0.42,1.7,0.12,0],[3.5199999999999996,4.3,4,0.42,1.7,0.12,0],[5.08,4.3,4,0.42,1.7,0.12,0],[8.32,1.25,-7.3,0.42,1.7,0.12,0],[9.879999999999999,1.25,-7.3,0.42,1.7,0.12,0],[8.32,4.3,4,0.42,1.7,0.12,0],[9.879999999999999,4.3,4,0.42,1.7,0.12,0]]
    },
    { t: 'flag', at: [-13.6,-1.6], h: 11, color: 'a03838' }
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
