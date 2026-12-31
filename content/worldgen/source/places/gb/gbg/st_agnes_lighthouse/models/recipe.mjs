// St Agnes Lighthouse: The old St Agnes Lighthouse on the Isles of Scilly: a short, very broad white tower with two string courses, a railed gallery and a glazed lantern with a white domed cap, behind a white house with two gables and brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_agnes_lighthouse',
  title: 'St Agnes Lighthouse',
  anchor: [-6.34549275,49.89250898],
  heading: 30,
  description: 'The old St Agnes Lighthouse on the Isles of Scilly: a short, very broad white tower with two string courses, a railed gallery and a glazed lantern with a white domed cap, behind a white house with two gables and brick chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -9.8,
    z: -26.9,
    step: 6,
    nx: 5,
    h: [-3.1,-2.5,-2,-1.5,-1.1,-2.6,-2.1,-1.5,-1,-0.6,-2.2,-1.6,-1,-0.5,-0.2,-1.7,-1.1,-0.5,0,0.3,-1.2,-0.6,0,0.4,0.8,-0.7,-0.1,0.4,0.8,1.2,-0.3,0.3,0.8,1.2,1.5]
  }
};

const design = {
  tone: { wall: 'f3f2ee', trim: 'e8e6de', roof: '686b70', base: 'd8d5cc', glass: '2f3a42', door: '3f6b58' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'stucco' },
  masses: [
    {
      of: { rect: [-2.4,-17.6,6.2,10,0] },
      h: 5.4,
      color: 'f3f2ee',
      floors: 2,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'e8e6de' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'e8e6de',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.3, color: '686b70' }
    },
    {
      of: { rect: [5.4,-17.6,6.2,10,0] },
      h: 5.4,
      color: 'f3f2ee',
      floors: 2,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'e8e6de' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'e8e6de',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.3, color: '686b70' }
    },
    {
      of: { rect: [1.5,-17,1.6,7,0] },
      h: 4.6,
      color: 'f3f2ee',
      floors: 1,
      face: 'blank',
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'f3f2ee' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 15.5,
      r: 4.7,
      top: 3.75,
      color: 'f3f2ee',
      door: { deg: 30, w: 1.2, h: 2.3 },
      windows: { n: 3, deg: [30,200], from: 4.5, to: 12.5, w: 0.65, h: 0.95 },
      gallery: { out: 0.65, style: 'corbel', color: 'e4e2da' },
      lantern: {
        r: 2.55,
        h: 2.5,
        sill: 0.9,
        n: 16,
        color: 'e8e7e1',
        sillColor: 'f3f2ee',
        roof: 'f0efea',
        top: 'dome',
        rise: 1.7,
        vane: true
      }
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'e4e2da',
      layers: [[6,4.3999999999999995],[6.02,4.55],[6.35,4.55],[6.369999999999999,4.3999999999999995]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'e4e2da',
      layers: [[10.6,4.05],[10.62,4.2],[10.95,4.2],[10.969999999999999,4.05]]
    },
    { t: 'chimneys', at: [[-5.2,-17.6,11.2,0.9,0.8,0],[8.2,-17.6,11.2,0.9,0.8,0]], color: '8d4f3c' }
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
