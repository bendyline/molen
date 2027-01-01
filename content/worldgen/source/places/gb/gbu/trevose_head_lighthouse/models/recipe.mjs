// Trevose Head Lighthouse: Trevose Head Lighthouse in Cornwall: a white round tower with a white-railed gallery and a white octagonal lantern with dark panes, above curved ranges of white keepers’ buildings with slate roofs, a gabled porch and green doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trevose_head_lighthouse',
  title: 'Trevose Head Lighthouse',
  anchor: [-5.03521876,50.54921853],
  heading: 28,
  description: 'Trevose Head Lighthouse in Cornwall: a white round tower with a white-railed gallery and a white octagonal lantern with dark panes, above curved ranges of white keepers’ buildings with slate roofs, a gabled porch and green doors.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.1,2.74],[-0.34,3.15],[-2.06,2.35],[-3.03,0.93],[-3.16,-0.94],[-2.52,-2.57],[-1.02,-3.79],[0.41,-3.91],[1.61,-3.69],[5.94,-3.62],[7.13,-6.63],[3.62,-8.4],[2.3,-6.84],[-0.17,-7.03],[-2.61,-6.38],[-4.61,-4.89],[-5.83,-2.73],[-6.45,-0.26],[-5.96,2.27],[-4.8,4.46],[-2.65,6.1],[-0.08,6.88],[2.55,6.56],[4.12,8.3],[7.29,6.19]]
    },
    {
      ring: [[5.94,-3.62],[1.61,-3.69],[2.74,-2.78],[3.53,-1.69],[3.82,-0.34],[3.51,1.1],[2.61,2.23],[1.53,3.02],[6.1,2.74],[6.67,5.02],[7.29,6.19],[4.12,8.3],[3.79,12.13],[5.45,14.04],[7.28,12.21],[6.41,11.39],[10.79,7.12],[9.49,5.87],[8.77,4.12],[8.15,-0.29],[8.79,-5.14],[9.59,-6.86],[11.09,-8.08],[6.04,-13.13],[4.84,-13.78],[3.35,-12.13],[3.62,-8.4],[7.13,-6.63]]
    }
  ],
  parts: [],
  ground: {
    x: -10.8,
    z: -18.2,
    step: 6,
    nx: 6,
    h: [-5.9,-3.6,-1.4,0.8,2.6,4.3,-4.7,-2.4,-0.5,1.3,3.1,4.8,-3.7,-1.9,0,1.7,3.5,5.1,-3.3,-1.5,0.3,1.9,3.5,5.2,-3.1,-1.4,0.2,1.9,3.5,5.1,-3.6,-1.8,-0.1,1.6,3.2,4.8,-4.3,-2.5,-0.7,0.9,2.7,4.4,-5.5,-3.7,-1.8,0.1,1.9,3.8]
  }
};

const design = {
  tone: { wall: 'f4f3ef', trim: 'eeede8', roof: '5f6468', base: '2f7a52', glass: '313c44', door: '23704a' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 3,
      color: 'f4f3ef',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: '2f7a52' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '5f6468' }
    },
    {
      of: 'plan:1',
      h: 3,
      color: 'f4f3ef',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: '2f7a52' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '5f6468' }
    },
    {
      of: { rect: [-0.2,4.4,3.4,3.4,-20] },
      h: 3.4,
      color: 'f4f3ef',
      floors: 1,
      face: 'blank',
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.3, color: '5f6468' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,-0.3],
      h: 19,
      r: 3.4,
      top: 2.65,
      color: 'f4f3ef',
      door: false,
      windows: { n: 3, deg: [20,200], from: 7, to: 16, w: 0.55, h: 1.1 },
      gallery: { out: 0.7, style: 'corbel', color: 'e6e5e0' },
      lantern: {
        r: 1.95,
        h: 3,
        sill: 0.9,
        n: 8,
        color: 'f0efea',
        sillColor: 'f0efea',
        roof: 'f2f1ec',
        top: 'cone',
        rise: 1.1,
        vane: true
      }
    },
    {
      near: 1,
      t: 'turned',
      at: [0,-0.3],
      n: 16,
      slot: 'trim',
      color: 'e2e1dc',
      layers: [[17.2,2.9],[17.22,3.05],[17.5,3.05],[17.52,2.9]]
    },
    { t: 'door', mass: 2, edge: 0, w: 1.1, h: 2.3, color: '23704a' }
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
