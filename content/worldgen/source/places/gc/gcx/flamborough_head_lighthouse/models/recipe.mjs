// Flamborough Head Lighthouse: Flamborough Head Lighthouse in Yorkshire: a tall white round tower with a white-railed gallery and a diamond-glazed lantern under a white domed cap, rising beside low flat-roofed white buildings with black chimney pots.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'flamborough_head_lighthouse',
  title: 'Flamborough Head Lighthouse',
  anchor: [-0.0826229,54.1164027],
  heading: 66.038,
  description: 'Flamborough Head Lighthouse in Yorkshire: a tall white round tower with a white-railed gallery and a diamond-glazed lantern under a white domed cap, rising beside low flat-roofed white buildings with black chimney pots.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15,
    z: -14.7,
    step: 6,
    nx: 7,
    h: [-2,-1.7,-1.4,-1.1,-0.8,-0.7,-0.6,-1.4,-1.1,-0.8,-0.6,-0.3,-0.2,0,-0.8,-0.5,-0.3,-0.1,0.1,0.3,0.4,-0.2,0,0.2,0.4,0.6,0.8,0.9,0.3,0.5,0.6,0.8,1,1.2,1.3,0.9,1,1.1,1.3,1.4,1.5,1.7]
  }
};

const design = {
  tone: { wall: 'f3f2ee', trim: 'eeede8', roof: '9b9c98', base: 'd5d3cb', glass: '2f3a42', door: '3c4a44' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'membrane', base: 'stucco' },
  masses: [
    {
      of: { ring: [[-5,-8.4],[5.5,-8.3],[5.5,2],[-5,1.8]] },
      h: 4.8,
      color: 'f3f2ee',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'f3f2ee' }
    },
    {
      of: { rect: [-7.35,-6.5,4.6,4,0] },
      h: 3.6,
      color: 'f3f2ee',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'f3f2ee' }
    },
    {
      of: { rect: [7.6,-5.3,4.1,6,0] },
      h: 7,
      color: 'f3f2ee',
      floors: 2,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'f3f2ee' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0.2,4.9],
      h: 19.5,
      r: 3.3,
      top: 2.3,
      color: 'f3f2ee',
      door: false,
      windows: { n: 3, deg: [0,270,90], from: 6, to: 16.5, w: 0.55, h: 0.85 },
      gallery: { out: 0.75, style: 'corbel', color: 'e8e7e2' },
      watch: { r: 2.05, h: 1.5, out: 0.45, color: 'f3f2ee' },
      lantern: {
        r: 1.85,
        h: 2.8,
        sill: 0.35,
        n: 12,
        bars: 'diamond',
        color: 'e8e7e1',
        roof: 'f2f1ec',
        top: 'dome',
        rise: 1.2,
        vane: true
      }
    },
    {
      near: 1,
      t: 'turned',
      at: [0.2,4.9],
      n: 16,
      slot: 'trim',
      color: 'e4e3dd',
      layers: [[17.4,2.5],[17.419999999999998,2.65],[17.7,2.65],[17.72,2.5]]
    },
    {
      t: 'chimneys',
      at: [[-3.5,-7.6,6.3,0.5,0.5,0],[0,-7.6,6.3,0.5,0.5,0],[3.5,-7.6,6.3,0.5,0.5,0],[-3.5,1,6.3,0.5,0.5,0]],
      color: '22262a'
    },
    { t: 'wall', path: [[-11,-10.5],[12,-10.5],[12,3]], h: 1.2, thick: 0.45, color: '6e5a4c', slot: 'trim' }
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
