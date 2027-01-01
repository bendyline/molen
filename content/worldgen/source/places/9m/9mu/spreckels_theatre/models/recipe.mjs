// Spreckels Theatre: The Spreckels Building and Theatre on Broadway in San Diego, 1912: a broad six-storey Beaux-Arts office block faced in cream white with gilded ornament, a heavy cornice, black awnings at the street and the theatre marquee and vertical sign at the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'spreckels_theatre',
  title: 'Spreckels Theatre',
  anchor: [-117.1633666,32.7152243],
  heading: 179.226,
  description: 'The Spreckels Building and Theatre on Broadway in San Diego, 1912: a broad six-storey Beaux-Arts office block faced in cream white with gilded ornament, a heavy cornice, black awnings at the street and the theatre marquee and vertical sign at the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-31.92,36.71],[30.88,37.06],[31.38,-36.55],[-31.43,-36.9]],
      holes: [
        [[2.49,18.34],[2.58,11.81],[-13.5,11.59],[-13.41,-31.62],[-17.68,-31.68],[-17.86,18.06]],
        [[18.25,-31.45],[13.97,-31.5],[13.39,11.44],[10.13,11.4],[10.03,18.44],[17.57,18.54]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'd9d2c4', trim: 'e6e0d2', roof: '8b877e', base: '8f8880', glass: '3a444c', door: '2a2a2e', gold: 'c9a23e' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 28,
      floors: [5.4,4.4,4,4,4,3.2,3],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 2.2,
        h: 0.66,
        lights: [2,2],
        surround: 'none',
        rows: { "0": { style: 'shop', bay: 6, w: 4.6 }, "6": { w: 1.6, h: 0.55 } }
      },
      courtFace: { style: 'mill', bay: 4 },
      courses: [1,2,5],
      cornice: 'classical',
      corniceScale: 2.2,
      dentils: true,
      pilasters: { bay: 3.6, w: 0.7, d: 0.22, y: 9.8, under: 6.2, color: 'e6e0d2' },
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 0, x: 2.8999999999999986, w: 5.4, depth: 1.5, y: 3.7, thick: 0.8, color: '1f2023' },
    { t: 'canopy', mass: 0, edge: 0, x: 9.899999999999999, w: 5.4, depth: 1.5, y: 3.7, thick: 0.8, color: '1f2023' },
    { t: 'canopy', mass: 0, edge: 0, x: 16.9, w: 5.4, depth: 1.5, y: 3.7, thick: 0.8, color: '1f2023' },
    { t: 'canopy', mass: 0, edge: 0, x: 40.9, w: 5.4, depth: 1.5, y: 3.7, thick: 0.8, color: '1f2023' },
    { t: 'canopy', mass: 0, edge: 0, x: 47.9, w: 5.4, depth: 1.5, y: 3.7, thick: 0.8, color: '1f2023' },
    { t: 'canopy', mass: 0, edge: 0, x: 54.9, w: 5.4, depth: 1.5, y: 3.7, thick: 0.8, color: '1f2023' },
    { t: 'box', at: [-2,4,38.9], size: [11,2,4], color: 'efece2' },
    { t: 'box', at: [-2,3.85,38.9], size: [11.3,0.15,4.3], color: 'c9a24a' },
    { t: 'box', at: [-2,6,38.9], size: [11.3,0.18,4.3], color: 'c9a24a' },
    { t: 'sign', at: [-2,40.96], deg: 0, y: 4.5, h: 1, text: 'SPRECKELS', color: '26262a', w: 10.4 },
    { t: 'sign', at: [-2,39.9], y: 6.3, h: 0.9, text: 'SPRECKELS', color: 'e8e2d0', board: '2a3440' },
    { t: 'box', at: [-2,9.82,38.199999999999996], size: [0.35,18.46,2.6], color: '24344a' },
    {
      t: 'sign',
      at: [-2.2,38.199999999999996],
      deg: 90,
      y: 10.6,
      h: 1.3,
      text: 'S\nP\nR\nE\nC\nK\nE\nL\nS',
      color: 'f4f0e0'
    },
    {
      t: 'sign',
      at: [-1.8,38.199999999999996],
      deg: -90,
      y: 10.6,
      h: 1.3,
      text: 'S\nP\nR\nE\nC\nK\nE\nL\nS',
      color: 'f4f0e0'
    },
    { t: 'door', mass: 0, edge: 0, x: 29.9, w: 7, h: 3.7, lights: [6,1] },
    { t: 'relief', mass: 0, edge: 0, x: 4.899999999999999, y: 23.4, w: 0.9, h: 2, d: 0.5, color: 'b99240' },
    { t: 'relief', mass: 0, edge: 0, x: 15.899999999999999, y: 23.4, w: 0.9, h: 2, d: 0.5, color: 'b99240' },
    { t: 'relief', mass: 0, edge: 0, x: 26.5, y: 23.4, w: 0.9, h: 2, d: 0.5, color: 'b99240' },
    { t: 'relief', mass: 0, edge: 0, x: 37.3, y: 23.4, w: 0.9, h: 2, d: 0.5, color: 'b99240' },
    { t: 'relief', mass: 0, edge: 0, x: 47.9, y: 23.4, w: 0.9, h: 2, d: 0.5, color: 'b99240' },
    { t: 'relief', mass: 0, edge: 0, x: 58.9, y: 23.4, w: 0.9, h: 2, d: 0.5, color: 'b99240' },
    { t: 'flag', at: [-12,30], y: 28, h: 10 },
    { t: 'flag', at: [12,30], y: 28, h: 10 }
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
