// East San Jose Carnegie Branch Library: The East San Jose Carnegie library: a small cream Classical building on a tan raised basement, with a heavy dentilled cornice, a pedimented porch on white columns over a flight of steps, and a modern glass wing beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'east_san_jose_carnegie_branch_library',
  title: 'East San Jose Carnegie Branch Library',
  anchor: [-121.86823338,37.34645658],
  heading: 53.13,
  description: 'The East San Jose Carnegie library: a small cream Classical building on a tan raised basement, with a heavy dentilled cornice, a pedimented porch on white columns over a flight of steps, and a modern glass wing beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'dcd8c8', trim: 'f1efe6', roof: '9b978d', base: 'b39b7c', glass: '46565f', door: '2f4a5a' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: { rect: [7.8,4.6,21.2,17.4,0] },
      h: 7.4,
      floors: [2.1,5.3],
      face: 'blank',
      faces: {
        "1": { style: 'georgian', n: 2, w: 1.9, h: 0.5, rows: { "0": { h: 0.4, w: 1.6 } } },
        "2": { style: 'georgian', n: 3, w: 1.6, h: 0.5 },
        "3": { style: 'georgian', n: 2, w: 1.8, h: 0.5 }
      },
      base: { h: 2.1, out: 0.15 },
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9, coping: true }
    },
    {
      of: { rect: [-10.6,2.6,15.4,23.6,0] },
      h: 6.6,
      y: 0.02,
      color: 'c9c4b4',
      face: { style: 'curtain' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [7.8,-9.4,21.2,10.4,0] },
      h: 6,
      y: 0.02,
      face: { style: 'modern', bay: 5, w: 1.6 },
      base: { h: 1.4 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 0, w: 7.4, depth: 2.2, h: 4.5, n: 4, r: 0.26, order: 'ionic', ped: 1.7, y: 2.1 },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.4, y: 2.1, lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.14, y: 3.2, w: 2.2, h: 2.4, lights: [3,3], surround: 'flat', head: 'flat' },
    { t: 'window', mass: 0, edge: 0, u: 0.86, y: 3.2, w: 2.2, h: 2.4, lights: [3,3], surround: 'flat', head: 'flat' },
    { t: 'steps', mass: 0, edge: 0, w: 3.2, n: 10, h: 2.1, out: 0.4 }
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
