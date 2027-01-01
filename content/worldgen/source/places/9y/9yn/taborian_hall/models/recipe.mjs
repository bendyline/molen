// Taborian Hall: The 1918 Taborian Hall on West Ninth Street in Little Rock, home of the Dreamland Ballroom: a three-storey red brick corner block with pale pilasters and a bracketed cornice on the narrow front, round attic windows along the side and shops with striped awnings below.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taborian_hall',
  title: 'Taborian Hall',
  anchor: [-92.28044673,34.74161107],
  heading: -80.538,
  description: 'The 1918 Taborian Hall on West Ninth Street in Little Rock, home of the Dreamland Ballroom: a three-storey red brick corner block with pale pilasters and a bracketed cornice on the narrow front, round attic windows along the side and shops with striped awnings below.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-2.33,-6.04],[-0.84,-6.03],[-0.85,-4.54],[-15.25,-4.38],[-15.2,13.77],[15.61,13.61],[15.37,-5.76],[15.12,-5.76],[15.09,-5.95],[7.14,-5.87],[7.18,-13.1],[-2.54,-13.21]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8b4a3b', trim: 'd8d0bc', roof: '6c6862', base: '7a4538', glass: '343d44', door: 'd8d0bc' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 13.2,
      floors: [4.8,4,4.4],
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.5,
        h: 0.55,
        lights: [2,2],
        surround: 'lintel',
        trim: 'd8d0bc',
        frame: 'e2ddd0',
        head: 'flat'
      },
      faces: {
        "0": 'blank',
        "1": 'blank',
        "3": {
          style: 'classical',
          bay: 5.6,
          n: 3,
          w: 3.5,
          h: 0.62,
          lights: [3,2],
          surround: 'lintel',
          trim: 'd8d0bc',
          frame: 'e2ddd0',
          head: 'flat',
          edge: 0.9,
          rows: { "0": { style: 'shop', bay: 5.6, n: 3, w: 4, h: 0.72, frame: 'e2ddd0' } }
        },
        "5": 'blank',
        "6": 'blank',
        "7": 'blank'
      },
      base: { h: 0.5, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.6,
      corniceColor: 'd8d0bc',
      dentils: true,
      roof: { type: 'flat', parapet: 0.9, coping: 'd8d0bc' }
    }
  ],
  parts: [
    { t: 'fins', mass: 0, edge: 3, bay: 5.9, w: 0.6, depth: 0.22, y: 5, h: 7.6, color: 'd8d0bc' },
    { t: 'window', mass: 0, edge: 4, u: 0.0625, y: 12.05, w: 0.8, h: 0.8, head: 'round', near: 2 },
    { t: 'window', mass: 0, edge: 4, u: 0.1875, y: 12.05, w: 0.8, h: 0.8, head: 'round', near: 2 },
    { t: 'window', mass: 0, edge: 4, u: 0.3125, y: 12.05, w: 0.8, h: 0.8, head: 'round', near: 2 },
    { t: 'window', mass: 0, edge: 4, u: 0.4375, y: 12.05, w: 0.8, h: 0.8, head: 'round', near: 2 },
    { t: 'window', mass: 0, edge: 4, u: 0.5625, y: 12.05, w: 0.8, h: 0.8, head: 'round', near: 2 },
    { t: 'window', mass: 0, edge: 4, u: 0.6875, y: 12.05, w: 0.8, h: 0.8, head: 'round', near: 2 },
    { t: 'window', mass: 0, edge: 4, u: 0.8125, y: 12.05, w: 0.8, h: 0.8, head: 'round', near: 2 },
    { t: 'window', mass: 0, edge: 4, u: 0.9375, y: 12.05, w: 0.8, h: 0.8, head: 'round', near: 2 },
    { t: 'portal', mass: 0, edge: 3, w: 3, h: 4.4, d: 0.35, doorW: 1.8, doorH: 3.2, rise: 0.8 },
    { t: 'canopy', mass: 0, edge: 3, u: 0.18, y: 3.3, w: 5.2, depth: 1.3, color: 'c9a9a0' },
    { t: 'canopy', mass: 0, edge: 3, u: 0.82, y: 3.3, w: 5.2, depth: 1.3, color: 'c9a9a0' }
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
