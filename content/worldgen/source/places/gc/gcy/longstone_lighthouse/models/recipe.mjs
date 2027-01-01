// Longstone Lighthouse: Longstone Lighthouse on the Farne Islands: a red tower with one broad white band on a high dark grey drum, a small white fog signal turret against it and a long flat-roofed red building on the walled platform beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'longstone_lighthouse',
  title: 'Longstone Lighthouse',
  anchor: [-1.61085308,55.643781],
  heading: -8,
  description: 'Longstone Lighthouse on the Farne Islands: a red tower with one broad white band on a high dark grey drum, a small white fog signal turret against it and a long flat-roofed red building on the walled platform beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -11.3,
    z: -11.3,
    step: 6,
    nx: 8,
    h: [-0.7,-0.8,-0.9,-0.4,-0.3,-1.3,-1.8,-1.6,-0.2,-0.3,-0.3,-0.2,-0.4,-1.6,-2.1,-2,0,0,0,0,-0.6,-1.8,-2.1,-2,0,0,0,0,-0.8,-1.9,-2.1,-2,-0.2,-0.5,-0.5,-0.4,-1,-2.1,-2.1,-2,-0.6,-1.6,-1.7,-1.5,-1.7,-2,-2,-1.9]
  }
};

const design = {
  tone: { wall: 'a82a2e', trim: 'eeede8', roof: '8c3034', base: '57544f', glass: '333e46', door: '6a2a2a' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: { circle: [0,0,6.8,20] },
      h: 5,
      floors: 1,
      color: '57544f',
      slot: 'base',
      face: 'blank',
      base: { h: 1, out: 0.5, color: '4b4843' },
      cornice: 'band',
      corniceColor: '8a867e',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [14,6.5,19,12,8] },
      h: 4,
      floors: 1,
      color: '57544f',
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '8a867e',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [16,6.8,14,7.5,8] },
      h: 3.6,
      color: 'a82a2e',
      floors: 1,
      face: { style: 'cottage', bay: 2.3, w: 0.8, h: 0.48, lights: [2,2], surround: 'flat', trim: 'eeede8' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'eeede8' },
      y: 4
    },
    {
      of: { rect: [8,4.5,3.5,5,8] },
      h: 2.4,
      color: 'a82a2e',
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'a82a2e' },
      y: 4
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      y: 5,
      h: 14.5,
      r: 3.7,
      top: 2.45,
      color: 'a82a2e',
      marks: [[4,10,"efeee8"]],
      door: false,
      windows: { n: 3, deg: [0,250], from: 2.4, to: 12, w: 0.6, h: 0.9 },
      gallery: { out: 0.8, style: 'corbel', color: 'a02a2c' },
      lantern: {
        r: 1.95,
        h: 2.7,
        sill: 0.6,
        n: 12,
        bars: 'diamond',
        color: 'a82a2e',
        roof: 'a82a2e',
        top: 'dome',
        rise: 1,
        vane: true
      }
    },
    {
      t: 'turned',
      at: [3.9,1.2],
      n: 12,
      slot: 'trim',
      color: 'eeede8',
      layers: [[5,1.4],[12.6,1.35],[12.8,1.75],[13.2,1.75],[13.25,1.3],[14.4,1.3],[15,0.2]]
    },
    { t: 'balustrade', mass: 2, edges: 'all', y: 3.9, color: 'eeede8' },
    { t: 'door', mass: 1, edge: 0, u: 0.3, w: 1.1, h: 2.2, color: '3a3630' }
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
