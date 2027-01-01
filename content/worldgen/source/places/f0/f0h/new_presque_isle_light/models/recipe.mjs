// New Presque Isle Light: New Presque Isle Light on Lake Huron: a very tall slender white brick tower with a bracketed dark gallery, a watch room with arched windows and a lantern with a red cap, joined to the white gabled keepers’ house with a red chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'new_presque_isle_light',
  title: 'New Presque Isle Light',
  anchor: [-83.49232055,45.35651879],
  heading: -28,
  description: 'New Presque Isle Light on Lake Huron: a very tall slender white brick tower with a bracketed dark gallery, a watch room with arched windows and a lantern with a red cap, joined to the white gabled keepers’ house with a red chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f3f2ee', trim: 'e8e6de', roof: '6f625a', base: '74857a', glass: '2f3a42', door: '2f5a48' },
  mat: { wall: 'brick', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [10.3,-5.2,9.8,12.8,-3] },
      h: 4.2,
      color: 'f3f2ee',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: '2f5a48' },
      base: { h: 0.8 },
      cornice: 'eaves',
      corniceColor: '2f5a48',
      roof: { type: 'gable', pitch: 42, dir: 87, over: 0.3, color: '6f625a' }
    },
    {
      of: { rect: [4,0,4.6,3.2,-3] },
      h: 3,
      color: 'f3f2ee',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: '2f5a48' },
      base: { h: 0.8 },
      cornice: 'eaves',
      corniceColor: '2f5a48',
      roof: { type: 'gable', pitch: 32, dir: 0, over: 0.3, color: '6f625a' }
    },
    {
      of: { rect: [13.4,36,11,8.5,0] },
      h: 3.6,
      color: 'f3f2ee',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: '2f5a48' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: '2f5a48',
      roof: { type: 'gambrel', lower: 1.4, lowerRise: 2.4, upper: 28, dir: 0, over: 0.3, color: '8d2c30' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 28.5,
      r: 3.6,
      top: 2.15,
      color: 'f3f2ee',
      door: false,
      windows: { n: 4, deg: [0,180], from: 7, to: 24, w: 0.6, h: 1.1 },
      gallery: { out: 0.9, style: 'brackets', color: '24302c' },
      watch: { r: 1.8, h: 2.3, out: 0.55, color: '30383a' },
      lantern: { r: 1.45, h: 1.9, sill: 0.4, n: 10, color: '2a3032', roof: 'a8262c', top: 'dome', rise: 1, vane: true }
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: '74857a',
      layers: [[0,3.6],[0.02,3.75],[1,3.75],[1.02,3.6]]
    },
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.3, h: 1.3, roof: 'gable' },
    { t: 'chimneys', at: [[10.3,-3,9.8,0.9,0.8,-3]], color: '9a5443' }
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
