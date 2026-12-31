// Weaver Hall Museum and Workhouse: Weaver Hall in Northwich, the former union workhouse of 1837: a long two-storey red brick range with white sash windows and a white string course, a central gabled bay with a date stone and doorcase, and a small white clock turret with a blue face on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'weaver_hall_museum_and_workhouse',
  title: 'Weaver Hall Museum and Workhouse',
  anchor: [-2.51384047,53.25414782],
  heading: -82.614,
  description: 'Weaver Hall in Northwich, the former union workhouse of 1837: a long two-storey red brick range with white sash windows and a white string course, a central gabled bay with a date stone and doorcase, and a small white clock turret with a blue face on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8e4638', roof: '555a62', base: '7a4a3c', trim: 'dedacd', glass: '2c383e', door: '24365a' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [0.05000000000000071,7.25,55.1,9.3,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'georgian', bay: 3.1, w: 1.45, h: 0.6, lights: [4,4], frame: 'dedacd', trim: 'c8bfae' },
      courses: true,
      cornice: 'eaves',
      corniceColor: 'dedacd',
      roof: { type: 'gable', pitch: 32, over: 0.3 }
    },
    {
      of: { rect: [0,8.125,13.6,8.25,0] },
      h: 7.2,
      floors: 2,
      face: 'blank',
      courses: true,
      cornice: 'eaves',
      corniceColor: 'dedacd',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.25, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-22.75,-1.1,8.899999999999999,7.8,0] },
      h: 6.2,
      floors: 2,
      face: { style: 'georgian', bay: 3.1, w: 1.45, h: 0.6, lights: [4,4], frame: 'dedacd', trim: 'c8bfae' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 0.2 },
      y: 0.03
    },
    {
      of: { rect: [7.4,-4.35,6,14.3,0] },
      h: 6.2,
      floors: 2,
      face: { style: 'georgian', bay: 3.1, w: 1.45, h: 0.6, lights: [4,4], frame: 'dedacd', trim: 'c8bfae' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, over: 0.2 },
      y: 0.04
    },
    {
      of: { rect: [12.4,1.25,4.199999999999999,3.5,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'georgian', bay: 3.1, w: 1.45, h: 0.6, lights: [4,4], frame: 'dedacd', trim: 'c8bfae' },
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.05
    },
    {
      of: { rect: [-11.3,1.5999999999999999,5,2.4,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'georgian', bay: 3.1, w: 1.45, h: 0.6, lights: [4,4], frame: 'dedacd', trim: 'c8bfae' },
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.06
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-5.2,12.31],
      deg: 0,
      y: 4.1,
      w: 1.5,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [4,4],
      frame: 'dedacd',
      trim: 'c8bfae'
    },
    {
      t: 'window',
      at: [-2.6,12.31],
      deg: 0,
      y: 4.1,
      w: 1.5,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [4,4],
      frame: 'dedacd',
      trim: 'c8bfae'
    },
    {
      t: 'window',
      at: [0,12.31],
      deg: 0,
      y: 4.1,
      w: 1.5,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [4,4],
      frame: 'dedacd',
      trim: 'c8bfae'
    },
    {
      t: 'window',
      at: [2.6,12.31],
      deg: 0,
      y: 4.1,
      w: 1.5,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [4,4],
      frame: 'dedacd',
      trim: 'c8bfae'
    },
    {
      t: 'window',
      at: [5.2,12.31],
      deg: 0,
      y: 4.1,
      w: 1.5,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [4,4],
      frame: 'dedacd',
      trim: 'c8bfae'
    },
    {
      t: 'window',
      at: [-4.8,12.31],
      deg: 0,
      y: 0.9,
      w: 1.5,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [4,4],
      frame: 'dedacd',
      trim: 'c8bfae'
    },
    {
      t: 'window',
      at: [-2.4,12.31],
      deg: 0,
      y: 0.9,
      w: 1.5,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [4,4],
      frame: 'dedacd',
      trim: 'c8bfae'
    },
    {
      t: 'window',
      at: [2.4,12.31],
      deg: 0,
      y: 0.9,
      w: 1.5,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [4,4],
      frame: 'dedacd',
      trim: 'c8bfae'
    },
    {
      t: 'window',
      at: [4.8,12.31],
      deg: 0,
      y: 0.9,
      w: 1.5,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [4,4],
      frame: 'dedacd',
      trim: 'c8bfae'
    },
    {
      t: 'portal',
      at: [0,12.280000000000001],
      deg: 0,
      w: 2.6,
      h: 3.4,
      d: 0.25,
      rise: 0.15,
      doorW: 1.3,
      doorH: 2.6,
      head: 'flat',
      color: 'dedacd',
      roofColor: 'dedacd'
    },
    { t: 'box', at: [0,7.4,12.3], size: [2.3,1.1,0.08], color: 'd8d0bc' },
    { t: 'sign', at: [0,12.360000000000001], deg: 0, y: 7.6, h: 0.32, text: 'A.D.\n1837', color: '4a443a', w: 2 },
    { t: 'box', at: [0,8,7.4], size: [2.2,4.2,2.2], color: 'dedacd' },
    { t: 'box', at: [0,12.2,7.4], size: [2.6,0.3,2.6], color: 'c8c2b0' },
    { t: 'turned', at: [0,7.4], color: '6a7076', layers: [[12.5,1.2],[13.1,0.9],[13.8,0.15]] },
    { t: 'rods', lines: [[[0,13.8,7.4],[0,15.4,7.4],0.05]], color: '2a2c2e' },
    { t: 'clock', at: [0,8.55], deg: 0, y: 11.2, r: 0.75 },
    {
      t: 'chimneys',
      at: [[-20,7.2,11.6,0.8,1.4],[-8,7.2,11.8,0.8,1.4],[-4.4,7.2,11.8,0.8,1.4],[4.4,7.2,11.8,0.8,1.4],[17,7.2,11.6,0.8,1.4],[26,7.2,11.6,0.8,1.4]],
      pots: 3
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
