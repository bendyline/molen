// Washington Marriott Marquis: The Marriott Marquis convention hotel: a long glass block banded with silver sunshades and white fins, with a framed viewing box on the avenue front, and a preserved red brick office building set into its east corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'washington_marriott_marquis',
  title: 'Washington Marriott Marquis',
  anchor: [-77.0249842,38.9036172],
  heading: 0.001841,
  description: 'The Marriott Marquis convention hotel: a long glass block banded with silver sunshades and white fins, with a framed viewing box on the avenue front, and a preserved red brick office building set into its east corner.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[58.36,41.35],[65.82,26.02],[55.38,21.35],[60.04,8.35],[74.45,8.61],[74.09,-48.08],[-12.57,-48.01],[-12.87,-17.8],[-74.44,-17.69]]
    }
  ]
};

const design = {
  front: 8,
  ground: false,
  tone: { wall: '8da0ab', trim: 'dfe3e4', base: 'c4c2bc', roof: '8a8c8c', glass: '466072', door: '2c3034', wall2: '985a48' },
  mat: { wall: 'metal_painted', wall2: 'brick', trim: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'part:0',
      h: 38,
      floors: [6,3.2,3.2,3.2,3.2,3.2,3.2,3.2,3.2,3.2,3.2],
      face: { style: 'curtain', bay: 3.6, rows: { "0": { style: 'curtain', bay: 6 } } },
      pilasters: { bay: 18, w: 0.9, d: 1, y: 0, under: -1.5, caps: false },
      base: false,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'part:0',
      grow: -3,
      y: 38,
      h: 7.3,
      floors: 2,
      face: { style: 'curtain', bay: 3.6 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[60.6,41.8],[74.4,48.4],[74.45,8.7],[60.2,8.45],[55.6,21.3],[66,26],[58.6,41.3]] },
      y: 0.02,
      h: 33,
      floors: [5.4,4.2,3.4,3.4,3.4,3.4,3.4,3.2,3.2],
      slot: 'wall2',
      face: {
        bay: 3.2,
        w: 1.3,
        h: 0.6,
        surround: 'lintel',
        trim: 'd8d2c2',
        rows: { "0": { head: 'round', w: 2, surround: 'arch' }, "7": { head: 'round' } }
      },
      quoins: 'd8d2c2',
      courses: [1,2,7],
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [7.6,10.8,14,17.2,20.4,23.6,26.8,30,33.2,36.4], h: 0.34, out: 0.7, color: 'dfe3e4' },
    { t: 'relief', mass: 0, edge: 8, u: 0.55, w: 24, y: 27, h: 7.4, d: 2.2, color: 'e9ebec' },
    { t: 'relief', mass: 0, edge: 8, u: 0.55, w: 21.6, y: 28.2, h: 5, d: 2.3, slot: 'glass', color: '33475a' },
    { t: 'canopy', mass: 0, edge: 8, u: 0.4, w: 20, depth: 3, y: 5.6, color: 'cfd3d4' }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
