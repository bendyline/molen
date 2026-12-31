// Turnberry Lighthouse: Turnberry Lighthouse on the Ayrshire coast beside the castle remains: a tall white round tower with an ochre gallery and black domed lantern, joined to flat-roofed white keepers’ rooms with ochre copings and chimneys and a slate-roofed lean-to.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'turnberry_lighthouse',
  title: 'Turnberry Lighthouse',
  anchor: [-4.84454526,55.32588983],
  heading: 5,
  description: 'Turnberry Lighthouse on the Ayrshire coast beside the castle remains: a tall white round tower with an ochre gallery and black domed lantern, joined to flat-roofed white keepers’ rooms with ochre copings and chimneys and a slate-roofed lean-to.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-8.99,17.34],[-3.53,17.37],[-3.66,19.77],[12.71,19.7],[12.85,13.55],[9.8,13.82],[-8.98,13.58]]}],
  parts: [],
  ground: {
    x: -17.3,
    z: -12,
    step: 6,
    nx: 7,
    h: [-5.8,-3.2,-1,-1,-0.9,-0.9,-1.1,-5.7,-3.1,-0.4,-0.4,-0.3,-0.3,-0.5,-5.7,-3.2,-0.2,0,0.2,0,-0.8,-5.7,-3.5,-0.4,0.3,0.8,0.3,-1,-4.4,-2.8,-0.5,0.3,0.9,0.6,-0.2,-2.1,-1.3,-0.4,0.3,0.8,0.9,0.6,-1.5,-1,-0.4,0,0.2,0.5,0.9,-1.5,-1,-0.5,-0.4,-0.9,-0.9,-0.7]
  }
};

const design = {
  bury: 2,
  tone: { wall: 'f4f2ea', trim: 'ece9df', roof: '6c7178', base: 'd8d4c6', glass: '34424c', door: '3a4a48' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'stucco' },
  masses: [
    {
      of: { ring: [[-9.6,13.8],[9.8,13.8],[9.8,4.3],[-9.6,4.6]] },
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.2, w: 0.9, h: 0.45, lights: [2,2], surround: 'flat', trim: 'c99a46' },
      base: { h: 0.4 },
      cornice: 'band',
      corniceColor: 'c99a46',
      roof: { type: 'flat', parapet: 0.6, coping: 'c99a46' }
    },
    {
      of: 'plan',
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.85, h: 0.45, lights: [2,2], surround: 'flat', trim: 'c99a46' },
      cornice: 'eaves',
      roof: { type: 'shed', pitch: 22, down: 90, over: 0.2 }
    },
    {
      of: { rect: [0,3,4,3.4,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'c99a46',
      roof: { type: 'flat', parapet: 0.3, coping: 'c99a46' }
    },
    {
      of: { rect: [-4.6,-5.5,4,3.6,0] },
      h: 2.6,
      floors: 1,
      face: { style: 'cottage', bay: 2, w: 0.7, h: 0.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0.1,0],
      h: 15.8,
      r: 2.75,
      top: 2.1,
      curve: 0.2,
      color: 'f4f2ea',
      door: false,
      windows: { n: 3, deg: 270, from: 5, to: 13, w: 0.35, h: 1, frame: false },
      gallery: { out: 0.75, style: 'corbel', color: 'd3a85a' },
      lantern: {
        r: 1.6,
        h: 2.2,
        sill: 0.85,
        n: 14,
        bars: 'diamond',
        color: '1e2228',
        roof: '1e2438',
        sillColor: 'd3a85a',
        top: 'dome',
        rise: 1.3,
        rod: 0.8
      }
    },
    {
      t: 'turned',
      at: [0.1,0],
      n: 24,
      slot: 'trim',
      color: 'e4e2da',
      layers: [[13.7,2.25],[13.719999999999999,2.4],[14,2.4],[14.02,2.25]]
    },
    {
      t: 'turned',
      at: [0.1,0],
      n: 24,
      slot: 'trim',
      color: 'd3a85a',
      layers: [[15.15,2.3000000000000003],[15.17,2.45],[15.5,2.45],[15.52,2.3000000000000003]]
    },
    {
      t: 'chimneys',
      at: [[-8,6,8.6,1.4,0.8,0],[-2.5,9,8.6,1.4,0.8,0],[4,9,8.6,1.4,0.8,0],[8.5,6,8.6,1.4,0.8,0]],
      color: 'f4f2ea',
      potColor: 'c99a46'
    },
    {
      t: 'wall',
      path: [[-13,-8],[-13,14],[-10,22],[14,22]],
      h: 1.1,
      thick: 0.45,
      color: 'e4e2da',
      slot: 'trim',
      near: 1
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
