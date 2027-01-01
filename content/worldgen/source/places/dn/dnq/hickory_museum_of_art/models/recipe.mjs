// Hickory Museum of Art: The Hickory Museum of Art in the former Claremont High School: a three-storey dark red brick school with stone bands, large white sash windows and projecting end pavilions with three tall round arches on stone columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hickory_museum_of_art',
  title: 'Hickory Museum of Art',
  anchor: [-81.33408893,35.73613144],
  heading: 1.273,
  description: 'The Hickory Museum of Art in the former Claremont High School: a three-storey dark red brick school with stone bands, large white sash windows and projecting end pavilions with three tall round arches on stone columns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '7e4438', trim: 'd5cdb9', roof: '77736c', base: 'd5cdb9', door: '2f3438', glass: '333d47' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-0.2,1.2,44.4,19.2,0] },
      h: 13.2,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.9,
        w: 2.3,
        h: 0.66,
        sillAt: 0.18,
        lights: [4,3],
        surround: 'flat',
        frame: 'e8e3d6',
        trim: 'd5cdb9',
        edge: 1
      },
      base: { h: 1, out: 0.12 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'd5cdb9',
      roof: { type: 'flat', parapet: 0.9, coping: 'd5cdb9' }
    },
    {
      of: { rect: [30.7,-0.45,17.3,35.1,0] },
      y: 0.02,
      h: 14.9,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.9,
        w: 2.3,
        h: 0.66,
        sillAt: 0.18,
        lights: [4,3],
        surround: 'flat',
        frame: 'e8e3d6',
        trim: 'd5cdb9',
        edge: 1
      },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, coping: 'd5cdb9' }
    },
    {
      of: { rect: [-31.1,-0.45,17.3,35.1,0] },
      y: 0.02,
      h: 14.9,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.9,
        w: 2.3,
        h: 0.66,
        sillAt: 0.18,
        lights: [4,3],
        surround: 'flat',
        frame: 'e8e3d6',
        trim: 'd5cdb9',
        edge: 1
      },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, coping: 'd5cdb9' }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [27.3,17.220000000000002],
      deg: 0,
      y: 5.2,
      w: 2.5,
      h: 7.2,
      head: 'round',
      surround: 'arch',
      lights: [3,6],
      frame: 'e8e3d6',
      trim: 'd5cdb9'
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [27.3,17.12],
      deg: 0,
      y: 1.2,
      w: 2,
      h: 2.4,
      lights: [3,3],
      frame: 'e8e3d6'
    },
    {
      t: 'window',
      at: [30.7,17.220000000000002],
      deg: 0,
      y: 5.2,
      w: 2.5,
      h: 7.2,
      head: 'round',
      surround: 'arch',
      lights: [3,6],
      frame: 'e8e3d6',
      trim: 'd5cdb9'
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [30.7,17.12],
      deg: 0,
      y: 1.2,
      w: 2,
      h: 2.4,
      lights: [3,3],
      frame: 'e8e3d6'
    },
    {
      t: 'window',
      at: [34.1,17.220000000000002],
      deg: 0,
      y: 5.2,
      w: 2.5,
      h: 7.2,
      head: 'round',
      surround: 'arch',
      lights: [3,6],
      frame: 'e8e3d6',
      trim: 'd5cdb9'
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [34.1,17.12],
      deg: 0,
      y: 1.2,
      w: 2,
      h: 2.4,
      lights: [3,3],
      frame: 'e8e3d6'
    },
    { t: 'box', at: [25.6,4.4,17.400000000000002], size: [0.42,6.9,0.42], color: 'd5cdb9', near: 1 },
    { t: 'box', at: [29,4.4,17.400000000000002], size: [0.42,6.9,0.42], color: 'd5cdb9', near: 1 },
    { t: 'box', at: [32.4,4.4,17.400000000000002], size: [0.42,6.9,0.42], color: 'd5cdb9', near: 1 },
    { t: 'box', at: [35.8,4.4,17.400000000000002], size: [0.42,6.9,0.42], color: 'd5cdb9', near: 1 },
    { t: 'box', at: [24,4.4,17.150000000000002], size: [2.1,8.6,0.1], color: 'd5cdb9', near: 1 },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [24,17.240000000000002],
      deg: 0,
      y: 5.2,
      w: 1.3,
      h: 2.8,
      lights: [2,4],
      frame: 'e8e3d6'
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [24,17.240000000000002],
      deg: 0,
      y: 9.5,
      w: 1.3,
      h: 2.8,
      lights: [2,4],
      frame: 'e8e3d6'
    },
    { t: 'box', at: [37.4,4.4,17.150000000000002], size: [2.1,8.6,0.1], color: 'd5cdb9', near: 1 },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [37.4,17.240000000000002],
      deg: 0,
      y: 5.2,
      w: 1.3,
      h: 2.8,
      lights: [2,4],
      frame: 'e8e3d6'
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [37.4,17.240000000000002],
      deg: 0,
      y: 9.5,
      w: 1.3,
      h: 2.8,
      lights: [2,4],
      frame: 'e8e3d6'
    },
    { t: 'box', at: [30.7,4.1,17.3], size: [15.8,0.45,0.4], color: 'd5cdb9' },
    { t: 'box', at: [30.7,13.3,17.3], size: [17.5,0.5,0.4], color: 'd5cdb9' },
    { t: 'box', at: [30.7,14.1,17.220000000000002], size: [10.5,1.3,0.22], color: 'd5cdb9' },
    {
      t: 'window',
      at: [-34.5,17.220000000000002],
      deg: 0,
      y: 5.2,
      w: 2.5,
      h: 7.2,
      head: 'round',
      surround: 'arch',
      lights: [3,6],
      frame: 'e8e3d6',
      trim: 'd5cdb9'
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [-34.5,17.12],
      deg: 0,
      y: 1.2,
      w: 2,
      h: 2.4,
      lights: [3,3],
      frame: 'e8e3d6'
    },
    {
      t: 'window',
      at: [-31.1,17.220000000000002],
      deg: 0,
      y: 5.2,
      w: 2.5,
      h: 7.2,
      head: 'round',
      surround: 'arch',
      lights: [3,6],
      frame: 'e8e3d6',
      trim: 'd5cdb9'
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [-31.1,17.12],
      deg: 0,
      y: 1.2,
      w: 2,
      h: 2.4,
      lights: [3,3],
      frame: 'e8e3d6'
    },
    {
      t: 'window',
      at: [-27.700000000000003,17.220000000000002],
      deg: 0,
      y: 5.2,
      w: 2.5,
      h: 7.2,
      head: 'round',
      surround: 'arch',
      lights: [3,6],
      frame: 'e8e3d6',
      trim: 'd5cdb9'
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [-27.700000000000003,17.12],
      deg: 0,
      y: 1.2,
      w: 2,
      h: 2.4,
      lights: [3,3],
      frame: 'e8e3d6'
    },
    { t: 'box', at: [-36.2,4.4,17.400000000000002], size: [0.42,6.9,0.42], color: 'd5cdb9', near: 1 },
    { t: 'box', at: [-32.800000000000004,4.4,17.400000000000002], size: [0.42,6.9,0.42], color: 'd5cdb9', near: 1 },
    { t: 'box', at: [-29.400000000000002,4.4,17.400000000000002], size: [0.42,6.9,0.42], color: 'd5cdb9', near: 1 },
    { t: 'box', at: [-26,4.4,17.400000000000002], size: [0.42,6.9,0.42], color: 'd5cdb9', near: 1 },
    { t: 'box', at: [-37.800000000000004,4.4,17.150000000000002], size: [2.1,8.6,0.1], color: 'd5cdb9', near: 1 },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [-37.800000000000004,17.240000000000002],
      deg: 0,
      y: 5.2,
      w: 1.3,
      h: 2.8,
      lights: [2,4],
      frame: 'e8e3d6'
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [-37.800000000000004,17.240000000000002],
      deg: 0,
      y: 9.5,
      w: 1.3,
      h: 2.8,
      lights: [2,4],
      frame: 'e8e3d6'
    },
    { t: 'box', at: [-24.400000000000002,4.4,17.150000000000002], size: [2.1,8.6,0.1], color: 'd5cdb9', near: 1 },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [-24.400000000000002,17.240000000000002],
      deg: 0,
      y: 5.2,
      w: 1.3,
      h: 2.8,
      lights: [2,4],
      frame: 'e8e3d6'
    },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [-24.400000000000002,17.240000000000002],
      deg: 0,
      y: 9.5,
      w: 1.3,
      h: 2.8,
      lights: [2,4],
      frame: 'e8e3d6'
    },
    { t: 'box', at: [-31.1,4.1,17.3], size: [15.8,0.45,0.4], color: 'd5cdb9' },
    { t: 'box', at: [-31.1,13.3,17.3], size: [17.5,0.5,0.4], color: 'd5cdb9' },
    { t: 'box', at: [-31.1,14.1,17.220000000000002], size: [10.5,1.3,0.22], color: 'd5cdb9' },
    { t: 'portal', mass: 0, edge: 0, w: 4, h: 4.6, d: 0.5, doorW: 2.2, doorH: 3.4, rise: 0.5 },
    { t: 'box', at: [-0.2,4.7,11], size: [2.6,6.6,0.2], color: 'd5cdb9', near: 1 },
    { t: 'window', head: 'flat', surround: 'none', at: [-0.2,11.2], deg: 0, y: 5.4, w: 1.6, h: 2.4, frame: 'e8e3d6' },
    { t: 'window', head: 'flat', surround: 'none', at: [-0.2,11.2], deg: 0, y: 8.4, w: 1.6, h: 2.4, frame: 'e8e3d6' },
    { t: 'box', at: [-0.2,13.4,11], size: [11,1.1,0.2], color: 'd5cdb9' }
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
