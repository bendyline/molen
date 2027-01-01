// Sultan of Ternate Mosque: Sultan mosque of Ternate: a square hall under a tall stack of red hipped roofs ending in a sharp point, a small tiered gate pavilion, side halls with pointed roofs and a cream wall with arched openings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sultan_of_ternate_mosque',
  title: 'Sultan of Ternate Mosque',
  anchor: [127.38534448,0.798466],
  heading: 90,
  description: 'Sultan mosque of Ternate: a square hall under a tall stack of red hipped roofs ending in a sharp point, a small tiered gate pavilion, side halls with pointed roofs and a cream wall with arched openings.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-2.29,15.12],[-2.29,18.11],[3.98,18.11],[3.98,15.12],[12.64,15.12],[12.94,-18.02],[-12.74,-18.31],[-13.33,14.83]]
    },
    { ring: [[-31.84,-9.66],[-32.74,10.65],[-14.23,11.24],[-13.33,-9.06]] },
    { ring: [[31.75,11.84],[32.34,-8.16],[14.43,-8.76],[13.83,11.24]] }
  ],
  parts: [],
  ground: {
    x: -37.8,
    z: -33.2,
    step: 6,
    nx: 14,
    h: [-0.3,-0.5,-0.8,-1.1,-1.4,-1.7,-1.7,-1.7,-1.7,-1.6,-1.6,-1.5,-1.5,-1.5,0.1,-0.2,-0.5,-0.7,-1,-1.2,-1.3,-1.3,-1.4,-1.4,-1.4,-1.5,-1.5,-1.5,0.4,0.1,-0.1,-0.3,-0.4,-0.6,-0.7,-0.9,-1.1,-1.2,-1.3,-1.5,-1.5,-1.5,0.7,0.5,0.2,0.2,0.1,0,-0.2,-0.5,-0.8,-1,-1.2,-1.5,-1.5,-1.5,1.1,0.8,0.6,0.5,0.5,0.4,0.1,-0.2,-0.6,-0.8,-1.1,-1.4,-1.4,-1.4,1.4,1.1,0.8,0.7,0.6,0.4,0.1,-0.2,-0.6,-0.7,-0.9,-1.1,-1.1,-1.1,1.7,1.4,1.1,0.9,0.7,0.4,0.1,-0.2,-0.6,-0.7,-0.7,-0.8,-0.8,-0.8,2,1.6,1.3,1,0.7,0.4,0.1,-0.2,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,2,1.6,1.3,1,0.7,0.4,0.1,-0.2,-0.6,-0.6,-0.6,-0.6,-0.5,-0.4,2,1.6,1.3,1,0.7,0.4,0.1,-0.2,-0.6,-0.6,-0.6,-0.6,-0.4,-0.2,2,1.6,1.3,1,0.7,0.4,0.1,-0.2,-0.6,-0.6,-0.6,-0.6,-0.3,0]
  }
};

const design = {
  front: 5,
  tone: { wall: 'd9c48e', trim: '9a3c34', roof: '8e3632', base: '9a8c70', glass: '2e2a24', door: '5a2a20' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.55 },
      base: { h: 0.6, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 1, top: 7.2 }
    },
    {
      of: { rect: [0,-1.6,20,20,0] },
      y: 6.8,
      h: 1.3,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 29, over: 1.2, top: 9.65 }
    },
    {
      of: { rect: [0,-1.6,16,16,0] },
      y: 9.2,
      h: 1.2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 29, over: 1.2, top: 11.95 }
    },
    {
      of: { rect: [0,-1.6,12.4,12.4,0] },
      y: 11.5,
      h: 1.2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 29, over: 1.2, top: 14.25 }
    },
    {
      of: { rect: [0,-1.6,9,9,0] },
      y: 13.8,
      h: 1.2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 29, over: 1.2, top: 16.55 }
    },
    {
      of: { rect: [0,-1.6,6,6,0] },
      y: 16.1,
      h: 1.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 7.5, over: 1.1 }
    },
    {
      of: 'plan:1',
      h: 3.6,
      face: { style: 'arched', bay: 3.4, w: 1.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 25, over: 0.7, top: 5.6 }
    },
    {
      of: 'plan:2',
      h: 3.6,
      face: { style: 'arched', bay: 3.4, w: 1.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 25, over: 0.7, top: 5.6 }
    },
    {
      of: { rect: [-23,0.7,7,7,0] },
      y: 5.2,
      h: 0.8,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 4.6, over: 1.1 }
    },
    {
      of: { rect: [23,1.5,7,7,0] },
      y: 5.2,
      h: 0.8,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 4.6, over: 1.1 }
    },
    {
      of: { rect: [0.6,-24.8,7,6,0] },
      h: 5,
      face: 'blank',
      base: { h: 0.4, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 1, top: 6.6 }
    },
    {
      of: { rect: [0.6,-24.8,3.8,3.8,0] },
      y: 6.3,
      h: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 3.8, over: 1.1 }
    }
  ],
  parts: [
    { t: 'window', mass: 10, edge: 2, y: 0.1, w: 2.8, h: 4, head: 'round', glass: '2a201a', frame: 'e8dcb8' },
    { t: 'front', mass: 11, edge: 2, shape: 'triangle', h: 1.6, w: 5, thick: 0.4 },
    { t: 'finial', at: [0,-1.6], y: 25, kind: 'spire', h: 3 },
    { t: 'wall', path: [[-30,-26],[-3.2,-26]], h: 2.6, thick: 0.6, color: 'd9c48e' },
    { t: 'wall', path: [[3.8,-26],[32,-26]], h: 2.6, thick: 0.6, color: 'd9c48e' },
    { t: 'wall', near: 1, path: [[-30,-26],[-3.2,-26]], y: 2.6, h: 0.4, thick: 0.85, color: '9a3c34' },
    { t: 'wall', near: 1, path: [[3.8,-26],[32,-26]], y: 2.6, h: 0.4, thick: 0.85, color: '9a3c34' },
    { t: 'box', near: 1, at: [-27,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' },
    { t: 'box', near: 1, at: [-23,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' },
    { t: 'box', near: 1, at: [-19,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' },
    { t: 'box', near: 1, at: [-15,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' },
    { t: 'box', near: 1, at: [-11,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' },
    { t: 'box', near: 1, at: [-7,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' },
    { t: 'box', near: 1, at: [8,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' },
    { t: 'box', near: 1, at: [12,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' },
    { t: 'box', near: 1, at: [16,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' },
    { t: 'box', near: 1, at: [20,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' },
    { t: 'box', near: 1, at: [24,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' },
    { t: 'box', near: 1, at: [28,0.5,-26.33], size: [1.6,1.5,0.08], color: '3a2e24' }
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
