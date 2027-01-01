// Russ Building: Gothic tower with flanking stepped shoulders, gold stone fins and pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'russ_building',
  title: 'Russ Building',
  anchor: [-122.402881,37.7913997],
  heading: 80.991,
  description: 'Gothic tower with flanking stepped shoulders, gold stone fins and pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building and 6 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[41.34,-23.46],[-41.86,-23.03],[-41.5,22.89],[0.35,22.6],[0.3,15.43],[41.42,15.25]]}],
  parts: [
    { ring: [[-21.3,-23.12],[-41.86,-23.03],[-41.5,22.89],[-27.14,22.78],[-27.11,-7.56],[-21.14,-7.56]] },
    { ring: [[29.4,-8.39],[29.47,15.27],[41.42,15.25],[41.34,-23.46],[20.55,-23.41],[20.55,-8.36]] },
    { ring: [[-6.18,15.59],[5.81,15.34],[5.65,-4.75],[-6.33,-4.5]] },
    { ring: [[-21.19,-4.23],[-15.92,-4.35],[-16.26,-23.27],[-21.3,-23.12]] },
    { ring: [[16.25,-23.37],[16.43,-4.95],[20.74,-4.98],[20.55,-23.41]] },
    {
      ring: [[-11.55,-7.71],[-11.61,-4.38],[12.13,-4.92],[12.11,-7.79],[16.44,-8.05],[16.2,-20.04],[12.16,-20.2],[12.18,-23.3],[-12.22,-23.11],[-12.08,-19.5],[-16.15,-19.44],[-16.1,-7.72]]
    }
  ]
};

const design = {
  tone: { wall: 'c9a878', trim: 'd8bd92', roof: '6e6a62', base: '8d7a5c', glass: '2f3a40' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: 2,
      face: { style: 'arched', bay: 4.2, w: 2.6, h: 0.7, sill: false },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:0',
      h: 50,
      floors: 14,
      face: { bay: 2.6, w: 1.2, h: 0.56, lights: [1,2], surround: 'none', sill: false },
      cornice: 'corbel',
      pilasters: { bay: 5.2, w: 0.7, d: 0.3, color: 'wall', slot: 'wall', caps: false, under: 0 },
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 0.9, gap: 0.9, h: 0.8 } }
    },
    {
      of: 'part:1',
      h: 50,
      floors: 14,
      face: { bay: 2.6, w: 1.2, h: 0.56, lights: [1,2], surround: 'none', sill: false },
      cornice: 'corbel',
      pilasters: { bay: 5.2, w: 0.7, d: 0.3, color: 'wall', slot: 'wall', caps: false, under: 0 },
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 0.9, gap: 0.9, h: 0.8 } }
    },
    {
      of: 'part:2',
      h: 74,
      floors: 20,
      face: { bay: 2.6, w: 1.2, h: 0.56, lights: [1,2], surround: 'none', sill: false },
      cornice: 'corbel',
      pilasters: { bay: 5.2, w: 0.7, d: 0.3, color: 'wall', slot: 'wall', caps: false, under: 0 },
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 0.9, gap: 0.9, h: 0.8 } }
    },
    {
      of: 'part:3',
      h: 68,
      floors: 18,
      face: { bay: 2.6, w: 1.2, h: 0.56, lights: [1,2], surround: 'none', sill: false },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'part:4',
      h: 68,
      floors: 18,
      face: { bay: 2.6, w: 1.2, h: 0.56, lights: [1,2], surround: 'none', sill: false },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'part:5',
      h: 120,
      floors: 31,
      face: { bay: 2.6, w: 1.2, h: 0.56, lights: [1,2], surround: 'none', sill: false },
      cornice: 'corbel',
      pilasters: { bay: 5.2, w: 0.75, d: 0.35, color: 'wall', slot: 'wall', caps: false, under: 0 },
      roof: { type: 'flat', parapet: 1.6, crenel: { w: 1.1, gap: 1.1, h: 1.4 } }
    },
    {
      of: { rect: [0,-13.5,24,12] },
      y: 120,
      h: 7.4,
      floors: 2,
      face: { style: 'gothic', bay: 3, w: 1.4 },
      roof: { type: 'flat', parapet: 1.2, crenel: true }
    }
  ],
  parts: [{"t":"flag","at":[0,127,-13],"h":12}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
