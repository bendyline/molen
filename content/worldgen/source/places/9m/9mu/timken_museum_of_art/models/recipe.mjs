// Timken Museum of Art: The Timken Museum of Art in Balboa Park: a low flat travertine box with plain jointed panels, a central glass entrance framed in dark bronze, a thin dark roof line and a tall banner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'timken_museum_of_art',
  title: 'Timken Museum of Art',
  anchor: [-117.1496267,32.73184492],
  heading: 0,
  description: 'The Timken Museum of Art in Balboa Park: a low flat travertine box with plain jointed panels, a central glass entrance framed in dark bronze, a thin dark roof line and a tall banner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e8e3d6', trim: '4a4238', roof: '8d897f', base: 'a9a294', glass: '2a3032', door: '4a4238' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: { rect: [5.7,-0.04999999999999982,19.4,30.700000000000003,0] },
      h: 9.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [-12.350000000000001,-0.15000000000000036,7.1,28.3,0] },
      h: 9.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.1 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [-6.45,0.44999999999999996,5.1,5.1,0] },
      h: 8,
      floors: 1,
      face: { style: 'curtain', bay: 1.8 },
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [15.55,0.8,0], size: [0.25,7.6,10], slot: 'glass', color: '2a2c2c' },
    { t: 'box', at: [15.74,0.8,-5], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [15.74,0.8,-3.333333333333333], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [15.74,0.8,-1.6666666666666665], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [15.74,0.8,0], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [15.74,0.8,1.666666666666667], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [15.74,0.8,3.333333333333334], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [15.74,0.8,5], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [15.76,3.4,0], size: [0.1,0.16,10], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [15.76,6,0], size: [0.1,0.16,10], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [15.950000000000001,8.45,0], size: [1.1,0.35,11], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [-16.099999999999998,0.8,0], size: [0.25,7.6,10], slot: 'glass', color: '2a2c2c' },
    { t: 'box', at: [-16.29,0.8,-5], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [-16.29,0.8,-3.333333333333333], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [-16.29,0.8,-1.6666666666666665], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [-16.29,0.8,0], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [-16.29,0.8,1.666666666666667], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [-16.29,0.8,3.333333333333334], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [-16.29,0.8,5], size: [0.14,7.6,0.14], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [-16.31,3.4,0], size: [0.1,0.16,10], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [-16.31,6,0], size: [0.1,0.16,10], slot: 'trim', color: '4a4238' },
    { t: 'box', at: [-16.5,8.45,0], size: [1.1,0.35,11], slot: 'trim', color: '4a4238' },
    { t: 'box', near: 1, at: [15.44,0.8,-14.3], size: [0.07,8.6,0.12], slot: 'trim', color: 'bdb7a8' },
    { t: 'box', near: 1, at: [15.44,0.8,-12.100000000000001], size: [0.07,8.6,0.12], slot: 'trim', color: 'bdb7a8' },
    { t: 'box', near: 1, at: [15.44,0.8,-9.9], size: [0.07,8.6,0.12], slot: 'trim', color: 'bdb7a8' },
    { t: 'box', near: 1, at: [15.44,0.8,-7.7], size: [0.07,8.6,0.12], slot: 'trim', color: 'bdb7a8' },
    { t: 'box', near: 1, at: [15.44,0.8,-5.5], size: [0.07,8.6,0.12], slot: 'trim', color: 'bdb7a8' },
    { t: 'box', near: 1, at: [15.44,0.8,6.300000000000001], size: [0.07,8.6,0.12], slot: 'trim', color: 'bdb7a8' },
    { t: 'box', near: 1, at: [15.44,0.8,8.5], size: [0.07,8.6,0.12], slot: 'trim', color: 'bdb7a8' },
    { t: 'box', near: 1, at: [15.44,0.8,10.700000000000001], size: [0.07,8.6,0.12], slot: 'trim', color: 'bdb7a8' },
    { t: 'box', near: 1, at: [15.44,0.8,12.900000000000002], size: [0.07,8.6,0.12], slot: 'trim', color: 'bdb7a8' },
    { t: 'box', near: 1, at: [15.44,0.8,15.100000000000001], size: [0.07,8.6,0.12], slot: 'trim', color: 'bdb7a8' },
    { t: 'box', at: [5.7,9.4,-15.45], size: [19.6,0.45,0.2], slot: 'trim' },
    { t: 'box', at: [5.7,9.4,15.35], size: [19.6,0.45,0.2], slot: 'trim' },
    { t: 'box', at: [-4.05,9.4,0], size: [0.2,0.45,30.9], slot: 'trim' },
    { t: 'box', at: [15.45,9.4,0], size: [0.2,0.45,30.9], slot: 'trim' },
    { t: 'box', at: [15.55,2.2,9.5], size: [0.12,6,2.6], slot: 'trim', color: '2a2226' },
    { t: 'box', at: [15.62,3.2,9.5], size: [0.06,3.6,2], slot: 'trim', color: 'a8403a' },
    { t: 'steps', mass: 0, edge: 1, x: 15.4, n: 4, w: 12, h: 0.8, out: 2 }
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
