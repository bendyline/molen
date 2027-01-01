// Allied Arts Building: Lynchburg’s Art Deco skyscraper: a narrow buff-brick slab with strong vertical piers over a gray-green stone base, stepping up toward one end to a chamfered crown with antennas.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'allied_arts_building',
  title: 'Allied Arts Building',
  anchor: [-79.1442877,37.4151231],
  heading: -34,
  description: 'Lynchburg’s Art Deco skyscraper: a narrow buff-brick slab with strong vertical piers over a gray-green stone base, stepping up toward one end to a chamfered crown with antennas.',
  estimates: ["Outline and wall positions follow the mapped building and 4 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[18.28,6.01],[18.16,-6.09],[-18.81,-5.57],[-18.88,6.41]] },
    { ring: [[-9.01,6.19],[5.86,5.35],[17.5,5.48],[17.63,-5.3],[-9.14,-5.06]] },
    {
      ring: [[6.04,-3.39],[2.22,-3.67],[0.83,-2.04],[0.81,2.23],[2.58,3.43],[5.74,2.98],[5.86,5.35],[17.5,5.48],[17.63,-5.3],[6.18,-5.3]]
    },
    { ring: [[15.22,1.65],[15.31,-2.29],[14.07,-3.42],[7.88,-3.59],[5.84,-2.67],[5.74,2.13],[8.3,3],[14.29,3.03]] }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a68f68', trim: 'c2ae88', roof: '706a60', base: '5f6456', glass: '343c44', door: '3b332a', wall2: '69705f' },
  mat: { wall: 'brick', wall2: 'stone_granite', roof: 'membrane' },
  masses: [
    {
      of: 'part:0',
      h: 9,
      floors: 2,
      slot: 'wall2',
      face: { bay: 3.2, w: 1.7, h: 0.62 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: 'part:1',
      grow: 0.2,
      h: 13,
      floors: 4,
      slot: 'wall2',
      face: { bay: 2.2, w: 1.05, h: 0.6, lights: [1,2], surround: 'none', sill: false, frame: '5b5348', glass: '343c44' },
      cornice: 'simple',
      roof: { type: 'none' }
    },
    {
      of: 'part:1',
      h: 40,
      floors: [3.076923076923077,3.076923076923077,3.076923076923077,3.076923076923077,3.076923076923077,3.076923076923077,3.076923076923077,3.076923076923077,3.076923076923077,3.076923076923077,3.076923076923077,3.076923076923077,3.076923076923077],
      face: {
        bay: 2.2,
        w: 1.05,
        h: 0.6,
        lights: [1,2],
        surround: 'none',
        sill: false,
        frame: '5b5348',
        glass: '343c44',
        rows: { "0": 'blank', "1": 'blank', "2": 'blank', "3": 'blank' }
      },
      pilasters: { bay: 2.2, w: 0.75, d: 0.45, y: 13, caps: false, under: -1.2, color: 'bda77e' },
      base: false,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'part:2',
      y: 40,
      h: 10.3,
      floors: 3,
      face: { bay: 2.2, w: 1.05, h: 0.6, lights: [1,2], surround: 'none', sill: false, frame: '5b5348', glass: '343c44' },
      pilasters: { bay: 2.2, w: 0.75, d: 0.45, y: 0, caps: false, under: -1.3, color: 'bda77e' },
      base: false,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'part:3',
      y: 50.3,
      h: 4.6,
      floors: 1,
      face: { bay: 2.2, w: 1.05, h: 0.7, lights: [1,2], surround: 'none', sill: false, frame: '5b5348', glass: '343c44' },
      pilasters: { bay: 2.2, w: 0.75, d: 0.45, y: 0, caps: false, under: -1.1, color: 'bda77e' },
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 2.6, h: 3.8, head: 'flat', surround: 'flat' },
    {
      t: 'rods',
      color: 'b9bcbe',
      lines: [[[10,54.9,0],[10,61,0],0.12],[[13,54.9,-2],[13,59,-2],0.08],[[8,54.9,2],[8,58,2],0.08]]
    },
    { t: 'turned', at: [12,1.5], layers: [[55.8,0.2],[56.2,1.2],[56.6,1.2],[57,0.2]], color: 'e0e0dc' }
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
