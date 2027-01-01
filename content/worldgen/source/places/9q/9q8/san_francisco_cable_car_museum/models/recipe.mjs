// San Francisco Cable Car Museum: The Cable Car Barn and Powerhouse at Washington and Mason Streets, San Francisco: a red brick industrial hall with rows of tall arched windows, a corbelled parapet, flags on the roof, a tall brick smokestack and the museum entrance at the corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'san_francisco_cable_car_museum',
  title: 'San Francisco Cable Car Museum',
  anchor: [-122.41192081,37.79491559],
  heading: 81.469,
  description: 'The Cable Car Barn and Powerhouse at Washington and Mason Streets, San Francisco: a red brick industrial hall with rows of tall arched windows, a corbelled parapet, flags on the roof, a tall brick smokestack and the museum entrance at the corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-3.23,31.51],[-3.21,25.06],[42.14,24.95],[41.83,-31.88],[1.72,-31.7],[1.64,-29.55],[-13.41,-29.43],[-13.17,11.88],[-17.7,11.92],[-17.69,19.79],[-41.78,19.76],[-41.66,31.7]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 3,
  tone: { wall: '8f4a38', trim: 'a4604a', roof: '6a6660', base: '6e3e32', glass: '35444e', door: '2e241f' },
  mat: { wall: 'brick', roof: 'membrane', base: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [5.2,6.4],
      face: {
        style: 'arched',
        bay: 5.2,
        w: 2.5,
        h: 0.68,
        sillAt: 0.14,
        lights: [3,4],
        surround: 'arch',
        frame: 'd9d4c8',
        rows: { "0": { style: 'arched', head: 'segment', w: 1.8, h: 0.55, sillAt: 0.2, frame: 'd9d4c8', surround: 'arch' } }
      },
      base: { h: 0.8, out: 0.1 },
      courses: true,
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [14,-3,26,40,0] },
      y: 11.6,
      h: 1.4,
      face: 'blank',
      slot: 'trim',
      color: '5e4a44',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 14, dir: 90, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [36,20],
      layers: [[0,2.4],[14,2.1],[23,1.75],[23.6,2.15],[24.6,2.15],[25,1.8],[26,1.8]],
      n: 12,
      color: '8f4a38'
    },
    { t: 'door', mass: 0, edge: 3, u: 0.12, w: 2.8, h: 4, head: 'segment', surround: 'arch' },
    { t: 'sign', mass: 0, edge: 3, u: 0.5, y: 4.5, text: 'CABLE CAR MUSEUM', h: 0.9, color: 'ece6d6', board: '3a2a24' },
    { t: 'sign', mass: 0, edge: 3, u: 0.5, y: 11.75, text: 'CABLE CAR BARN', h: 0.65, color: 'e8e0cc' },
    { t: 'flag', at: [30,-30], y: 12.4, h: 6 },
    { t: 'flag', at: [14,-30], y: 12.4, h: 6 }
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
