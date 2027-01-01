// Rua Reidh Lighthouse: Rua Reidh Lighthouse in Wester Ross: a white round tower with ochre window surrounds, an ochre drum under the black domed lantern, rising from a two-storey flat-roofed white house with ochre quoins and white chimney stacks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rua_reidh_lighthouse',
  title: 'Rua Reidh Lighthouse',
  anchor: [-5.81193131,57.85879102],
  heading: -5,
  description: 'Rua Reidh Lighthouse in Wester Ross: a white round tower with ochre window surrounds, an ochre drum under the black domed lantern, rising from a two-storey flat-roofed white house with ochre quoins and white chimney stacks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[7.39,-6.02],[25.59,-8.09],[25.25,-11.46],[7.05,-9.39]]}],
  parts: [],
  ground: {
    x: -13.2,
    z: -15.9,
    step: 6,
    nx: 11,
    h: [-2.6,-1.9,-0.9,0.2,1.3,2.5,3.5,4.4,5.2,6,6.7,-2.4,-1.6,-0.6,0.5,1.6,2.8,3.8,4.7,5.5,6.2,6.9,-2.2,-1.3,-0.3,0.8,1.9,3,4,4.9,5.7,6.4,7.1,-2,-1.1,-0.2,1,2.1,3.2,4.2,5.1,5.8,6.5,7.3,-1.9,-1,0,1.2,2.3,3.4,4.3,5.2,6,6.7,7.4,-1.7,-0.8,0.1,1.3,2.4,3.5,4.4,5.3,6.1,6.8,7.5,-1.6,-0.7,0.2,1.4,2.5,3.6,4.5,5.4,6.1,6.8,7.6,-1.5,-0.6,0.4,1.5,2.6,3.7,4.5,5.4,6.2,6.9,7.6]
  }
};

const design = {
  tone: { wall: 'f2f1ec', trim: 'b9903c', roof: '9b9c98', base: 'b9b6ac', glass: '2f3a42', door: '6a5a3a' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'membrane', base: 'stucco' },
  masses: [
    {
      of: { ring: [[3,1],[15,1.2],[14.8,13.8],[6,13],[5.3,5.4],[3,5]] },
      h: 7,
      color: 'f2f1ec',
      floors: 2,
      face: { style: 'cottage', bay: 2.7, w: 1, h: 0.52, lights: [2,2], surround: 'flat', trim: 'b9903c' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'f2f1ec' },
      quoins: 'b9903c'
    },
    {
      of: { rect: [26.6,6.8,23.4,10.2,-5] },
      h: 3.8,
      color: 'f2f1ec',
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'b9903c' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'f2f1ec' }
    },
    {
      of: { rect: [0,8,2.1,10.2,-5] },
      h: 3,
      color: 'f2f1ec',
      floors: 1,
      face: 'blank',
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'f2f1ec' }
    },
    {
      of: 'plan',
      h: 2.6,
      color: 'eeede8',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, over: 0.3, color: '6d7378' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 16.5,
      r: 2.9,
      top: 2.3,
      color: 'f2f1ec',
      door: false,
      windows: { n: 4, deg: [0,270], from: 5.5, to: 14, w: 0.55, h: 0.95, frame: 'b9903c' },
      gallery: { out: 0.65, style: 'corbel', color: 'b9903c' },
      watch: { r: 2.05, h: 2.1, out: 0.55, color: 'b9903c' },
      lantern: { r: 1.75, h: 2.4, sill: 0.6, n: 12, color: '1c1f22', roof: '1c1f22', top: 'dome', rise: 1.5, vane: true }
    },
    { t: 'chimneys', at: [[6.5,3,9.2,1.7,0.9,5]], color: 'eeede8' },
    { t: 'chimneys', at: [[12,3.5,9.2,1.7,0.9,5]], color: 'eeede8' },
    { t: 'chimneys', at: [[13,11,9.2,1.7,0.9,5]], color: 'eeede8' },
    { t: 'wall', path: [[-4,3],[-9,4],[-9,17],[4,16]], h: 1.4, thick: 0.45, color: 'eeede8', slot: 'trim' }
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
