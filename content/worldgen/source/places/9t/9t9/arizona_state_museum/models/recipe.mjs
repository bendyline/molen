// Arizona State Museum: The Arizona State Museum’s north building at the University of Arizona in Tucson: a long red brick hall with end pavilions, three arched doors under a lettered band, a row of tall arched windows with banners above and low red tile hip roofs with wide eaves.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'arizona_state_museum',
  title: 'Arizona State Museum',
  anchor: [-110.955759,32.23252316],
  heading: 0,
  description: 'The Arizona State Museum’s north building at the University of Arizona in Tucson: a long red brick hall with end pavilions, three arched doors under a lettered band, a row of tall arched windows with banners above and low red tile hip roofs with wide eaves.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 6,
  tone: { wall: '95503c', trim: 'cdb89a', roof: 'a4523c', base: '7c4434', glass: '33434e', door: '2c221e' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'brick' },
  masses: [
    {
      of: { rect: [-1,5.05,62,46.7,0] },
      h: 12.4,
      floors: [5.4,7],
      face: {
        style: 'arched',
        bay: 5,
        w: 2.1,
        h: 0.62,
        sillAt: 0.14,
        lights: [3,4],
        surround: 'arch',
        frame: 'e2ddd0',
        rows: { "0": { style: 'georgian', w: 1.4, h: 0.5, frame: 'e2ddd0' } }
      },
      faces: {
        "0": {
          style: 'arched',
          n: 9,
          w: 2.3,
          h: 0.72,
          sillAt: 0.1,
          lights: [3,5],
          surround: 'arch',
          frame: 'e2ddd0',
          edge: 1.6,
          rows: { "0": 'blank' }
        }
      },
      base: { h: 0.8, out: 0.1 },
      courses: true,
      cornice: 'classical',
      corniceColor: 'cdb89a',
      roof: { type: 'hip', pitch: 18, over: 1 }
    },
    {
      of: { rect: [-25,11.7,13.7,36.4,0] },
      y: 0.02,
      h: 13,
      floors: [5.4,7.6],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.1,
        h: 0.6,
        sillAt: 0.14,
        lights: [3,4],
        surround: 'arch',
        frame: 'e2ddd0',
        rows: { "0": { style: 'georgian', w: 1.4, h: 0.5, frame: 'e2ddd0' } }
      },
      base: { h: 0.8, out: 0.1 },
      courses: true,
      cornice: 'classical',
      corniceColor: 'cdb89a',
      roof: { type: 'hip', pitch: 20, over: 1 }
    },
    {
      of: { rect: [22.8,11.7,13.7,36.4,0] },
      y: 0.02,
      h: 13,
      floors: [5.4,7.6],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.1,
        h: 0.6,
        sillAt: 0.14,
        lights: [3,4],
        surround: 'arch',
        frame: 'e2ddd0',
        rows: { "0": { style: 'georgian', w: 1.4, h: 0.5, frame: 'e2ddd0' } }
      },
      base: { h: 0.8, out: 0.1 },
      courses: true,
      cornice: 'classical',
      corniceColor: 'cdb89a',
      roof: { type: 'hip', pitch: 20, over: 1 }
    },
    {
      of: { rect: [-38,-20.9,12.2,17,0] },
      y: 0.02,
      h: 10,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.6, h: 0.55, frame: 'e2ddd0' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.8 }
    },
    {
      of: { rect: [37.5,-6.4,13,24,0] },
      y: 0.02,
      h: 10,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 1.6, h: 0.55, frame: 'e2ddd0' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 0.8 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      depth: 0.6,
      h: 5.2,
      bay: 6,
      w: 3.4,
      open: 4.4,
      thick: 0.6,
      head: 'round',
      color: '9c5640',
      roof: 0
    },
    { t: 'door', mass: 0, edge: 0, x: 19, w: 2.6, h: 3.9, head: 'round' },
    { t: 'door', mass: 0, edge: 0, x: 25, w: 2.6, h: 3.9, head: 'round' },
    { t: 'door', mass: 0, edge: 0, x: 31, w: 2.6, h: 3.9, head: 'round' },
    { t: 'door', mass: 0, edge: 0, x: 37, w: 2.6, h: 3.9, head: 'round' },
    { t: 'door', mass: 0, edge: 0, x: 43, w: 2.6, h: 3.9, head: 'round' },
    {
      t: 'sign',
      mass: 0,
      edge: 0,
      x: 31,
      y: 5.5,
      text: 'ARIZONA STATE MUSEUM',
      h: 0.62,
      color: '2a2420',
      board: 'e8e2d4'
    },
    { t: 'box', at: [-7.468000000000001,8.3,28.72], size: [1.7,3.2,0.1], color: '7a2a30' },
    { t: 'box', at: [-1,8.3,28.72], size: [1.7,3.2,0.1], color: '2e4a86' },
    { t: 'box', at: [5.468000000000001,8.3,28.72], size: [1.7,3.2,0.1], color: '35668c' }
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
