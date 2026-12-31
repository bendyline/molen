// McGulpin Point Light: The 1869 McGulpin Point light near Mackinaw City: a cream brick house with a steep red roof, cross gables with carved bargeboards and dark green shutters, and an octagonal brick tower at its corner with red drip courses, a red corbelled gallery and a black lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mcgulpin_point_light',
  title: 'McGulpin Point Light',
  anchor: [-84.773009,45.7870625],
  heading: -0.390295,
  description: 'The 1869 McGulpin Point light near Mackinaw City: a cream brick house with a steep red roof, cross gables with carved bargeboards and dark green shutters, and an octagonal brick tower at its corner with red drip courses, a red corbelled gallery and a black lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'cdb584', trim: 'e8dfc8', roof: 'b0282c', base: '98907f', glass: '37424a', door: '3a4a3c' },
  mat: { wall: 'brick', trim: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.25,-0.8,5.9,15.3,0] },
      h: 4.2,
      floors: 1,
      faces: { "2": 'blank', "3": 'blank' },
      face: { style: 'victorian', bay: 2.4, w: 0.95, h: 0.56, surround: 'lintel', trim: 'e8dfc8', lights: [1,2] },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, dir: 90, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [-0.25,4.09,5.94,5.57,0] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [-4.17,4.13,2.05,5.55,0] },
      y: 0.03,
      h: 2.5,
      floors: 1,
      face: { style: 'victorian', bay: 3.2, w: 0.95, h: 0.4, surround: 'lintel', trim: 'e8dfc8', lights: [1,2], sillAt: 0.4 },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'shed', pitch: 22, down: 180, over: 0.3 }
    },
    {
      of: { rect: [4.83,2.19,4.35,9.29,0] },
      y: 0.04,
      h: 2.9,
      floors: 1,
      face: { style: 'victorian', bay: 2.4, w: 0.95, h: 0.56, surround: 'lintel', trim: 'e8dfc8', lights: [1,2] },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-2.55,-7.6],
      n: 8,
      deg: 0,
      h: 10.2,
      r: 1.95,
      top: 1.7,
      color: 'cdb584',
      door: false,
      windows: { n: 3, from: 2.2, to: 8.6, w: 0.7, h: 1.2, deg: [-90,180] },
      gallery: { out: 0.55, style: 'corbel', color: '23262a', deck: '9c2b28' },
      iron: '23262a',
      lantern: { r: 1.3, h: 1.8, n: 8, color: '23262a', sillColor: '23262a', roof: '23262a', top: 'cone', rise: 0.95, vane: true }
    },
    { t: 'turned', at: [-2.55,-7.6], n: 8, slot: 'roof', deg: 22.5, layers: [[4.3,2.09],[4.58,1.9]] },
    { t: 'turned', at: [-2.55,-7.6], n: 8, slot: 'roof', deg: 22.5, layers: [[6.9,2.06],[7.180000000000001,1.87]] },
    { t: 'turned', at: [-2.55,-7.6], n: 8, slot: 'base', deg: 22.5, layers: [[-0.8,2.25],[0.7,2.22],[0.75,2]] },
    { t: 'turned', at: [-2.55,-7.6], n: 8, slot: 'roof', deg: 22.5, layers: [[9.2,1.82],[9.75,2.15],[10.05,2.15]] },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.34,
      y: 1.15,
      w: 0.95,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      trim: 'e8dfc8',
      lights: [1,2],
      shutters: { color: '2f4a3a', kind: 'louvre', w: 0.45 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.52,
      y: 1.15,
      w: 0.95,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      trim: 'e8dfc8',
      lights: [1,2],
      shutters: { color: '2f4a3a', kind: 'louvre', w: 0.45 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.28,
      y: 1.1,
      w: 0.95,
      h: 1.7,
      head: 'flat',
      surround: 'lintel',
      trim: 'e8dfc8',
      lights: [1,2]
    },
    { t: 'door', mass: 0, edge: 2, u: 0.6, w: 1.1, h: 2.4, y: 0.6, steps: 3 },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.3,
      y: 4.3,
      w: 0.75,
      h: 1.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'e8dfc8',
      lights: [1,2]
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      u: 0.65,
      y: 4.3,
      w: 0.75,
      h: 1.3,
      head: 'flat',
      surround: 'lintel',
      trim: 'e8dfc8',
      lights: [1,2]
    },
    {
      t: 'window',
      at: [-3.3,3.2],
      deg: 90,
      y: 4.5,
      w: 0.75,
      h: 1.4,
      head: 'flat',
      surround: 'lintel',
      trim: 'e8dfc8',
      lights: [1,2]
    },
    {
      t: 'window',
      at: [-3.3,5],
      deg: 90,
      y: 4.5,
      w: 0.75,
      h: 1.4,
      head: 'flat',
      surround: 'lintel',
      trim: 'e8dfc8',
      lights: [1,2]
    },
    { t: 'chimneys', at: [[0,3.2,9.6,0.9,1,0]], color: 'cdb584' },
    {
      t: 'rods',
      slot: 'trim',
      near: 1,
      lines: [
        [[-3.62,8.3,4.08],[-3.62,6.5,4.08],0.07],
        [[-3.62,6.9,3.35],[-3.62,6.9,4.8],0.06],
        [[-0.25,8.4,-8.86],[-0.25,6.6,-8.86],0.07],
        [[-0.95,7,-8.86],[0.45,7,-8.86],0.06]
      ]
    }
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
