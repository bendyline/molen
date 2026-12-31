// International Hotel (San Francisco): The rebuilt International Hotel at Kearny and Jackson Streets: a tan street block of seven storeys with tall dark windows over shopfronts and a large pale panel on Kearny Street, and a residential tower with bay windows rising behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'international_hotel_san_francisco',
  title: 'International Hotel (San Francisco)',
  anchor: [-122.40481295,37.79610176],
  heading: -8.881,
  description: 'The rebuilt International Hotel at Kearny and Jackson Streets: a tan street block of seven storeys with tall dark windows over shopfronts and a large pale panel on Kearny Street, and a residential tower with bay windows rising behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.04,8.57],[6.98,8.71],[6.95,10.39],[13.39,10.43],[13.45,8.53],[16.09,8.46],[15.98,-10.65],[-16.33,-10.21],[-16.07,4.88],[5.9,4.96]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 7,
  tone: { wall: 'b9966c', trim: 'd9cbb0', roof: '6e6a62', base: '8d7458', glass: '2e383c', door: '2a2824' },
  mat: { wall: 'stone_sandstone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 24.5,
      floors: [5.2,3.2,3.2,3.2,3.2,3.2,3.3],
      face: {
        style: 'classical',
        bay: 3.2,
        w: 1.7,
        h: 0.6,
        lights: [2,2],
        surround: 'none',
        frame: '2f3430',
        head: 'flat',
        rows: { "0": { style: 'shop', bay: 3.2, w: 2.4, h: 0.74, frame: '33302a', glass: '283038' } }
      },
      base: { h: 0.7, out: 0.1 },
      courses: [1,5],
      cornice: 'band',
      corniceColor: 'd9cbb0',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [4.6,-1.2,22,17,0] },
      y: 24.5,
      h: 19.5,
      floors: 6,
      color: 'c2a47c',
      face: { style: 'classical', bay: 3.4, w: 1.7, h: 0.6, lights: [2,2], surround: 'none', frame: '2f3430', head: 'flat' },
      base: false,
      courses: [],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'bay',
      mass: 1,
      edge: 0,
      u: 0.14,
      w: 3,
      depth: 0.8,
      y: 0.3,
      h: 18,
      floors: 6,
      shape: 'cant',
      color: 'dbd3c2',
      roof: 'flat'
    },
    {
      t: 'bay',
      mass: 1,
      edge: 0,
      u: 0.38,
      w: 3,
      depth: 0.8,
      y: 0.3,
      h: 18,
      floors: 6,
      shape: 'cant',
      color: 'dbd3c2',
      roof: 'flat'
    },
    {
      t: 'bay',
      mass: 1,
      edge: 0,
      u: 0.62,
      w: 3,
      depth: 0.8,
      y: 0.3,
      h: 18,
      floors: 6,
      shape: 'cant',
      color: 'dbd3c2',
      roof: 'flat'
    },
    {
      t: 'bay',
      mass: 1,
      edge: 0,
      u: 0.86,
      w: 3,
      depth: 0.8,
      y: 0.3,
      h: 18,
      floors: 6,
      shape: 'cant',
      color: 'dbd3c2',
      roof: 'flat'
    },
    { t: 'box', at: [-16.28,14.2,-1], size: [0.14,8.8,9.5], color: 'ddd5c4' },
    { t: 'canopy', mass: 0, edge: 7, u: 0.55, y: 3.1, w: 6, depth: 1.4, color: '3c4246' }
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
