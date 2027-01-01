// Fort Abercrombie: Fort Abercrombie in North Dakota: two square log blockhouses with a wider upper floor under a pointed shingle roof and small three-cornered bays with their own roofs on the ground floor, short lengths of log palisade beside them, and the old log guardhouse north of the county road. The pieces stand on their three mapped outlines; the lawn and the road between them stay free.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_abercrombie',
  title: 'Fort Abercrombie',
  anchor: [-96.7190563,46.4441431],
  heading: -0.3141592653589793,
  description: 'Fort Abercrombie in North Dakota: two square log blockhouses with a wider upper floor under a pointed shingle roof and small three-cornered bays with their own roofs on the ground floor, short lengths of log palisade beside them, and the old log guardhouse north of the county road. The pieces stand on their three mapped outlines; the lawn and the road between them stay free.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: '70695f',
    wall2: '766f65',
    trim: '6b645a',
    roof: '6e6960',
    base: '9a917f',
    glass: '1c1a18',
    door: '3b342d',
    metal: '5a5249'
  },
  mat: { wall: 'wood_log', wall2: 'wood_vertical', trim: 'wood_vertical', roof: 'shingle_cedar', base: 'stone_drywall' },
  masses: [
    {
      of: {
        ring: [[-96,15.8],[-94.1,15.8],[-92.2,13.9],[-90.3,15.8],[-88.4,15.8],[-88.4,17.8],[-86.5,19.7],[-88.4,21.6],[-88.4,23.6],[-90.3,23.6],[-92.2,25.5],[-94.1,23.6],[-96,23.6],[-96,21.6],[-97.9,19.7],[-96,17.8]]
      },
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.1, color: '9a917f' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, top: 4.1, over: 0.45 }
    },
    {
      of: { rect: [-92.2,19.7,7.8,8,0] },
      y: 3,
      h: 3.1,
      floors: 1,
      face: {
        style: 'cottage',
        n: 2,
        w: 0.95,
        h: 0.24,
        sillAt: 0.5,
        lights: [1,1],
        surround: 'none',
        glass: '1c1a18',
        frame: '4a443c'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 31, over: 0.75 }
    },
    {
      of: {
        ring: [[102.27,44.04],[104.11,43.58],[105.5,41.27],[107.8,42.66],[109.64,42.2],[110.13,44.14],[112.43,45.52],[111.05,47.82],[111.53,49.76],[109.69,50.22],[108.3,52.53],[106,51.14],[104.16,51.6],[103.67,49.66],[101.37,48.28],[102.75,45.98]]
      },
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.1, color: '9a917f' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, top: 4.1, over: 0.45 }
    },
    {
      of: { rect: [106.9,46.9,7.8,8,-14] },
      y: 3,
      h: 3.1,
      floors: 1,
      face: {
        style: 'cottage',
        n: 2,
        w: 0.95,
        h: 0.24,
        sillAt: 0.5,
        lights: [1,1],
        surround: 'none',
        glass: '1c1a18',
        frame: '4a443c'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 31, over: 0.75 }
    },
    {
      of: { rect: [65.2,-102.6,8.6,6.1,90] },
      h: 2.9,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 0.9,
        h: 0.34,
        lights: [2,2],
        surround: 'none',
        glass: '2c2a27',
        frame: '5e564b',
        n: 2
      },
      base: { h: 0.3, out: 0.08 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 33, over: 0.4 }
    }
  ],
  parts: [
    { t: 'finial', at: [-92.2,8.3,19.7], h: 2.8, kind: 'spire', color: '3b342d' },
    { t: 'finial', at: [106.9,8.3,46.9], h: 2.8, kind: 'spire', color: '3b342d' },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[-87.9,23],[-60,29.4]],
      h: 3.2,
      thick: 0.34,
      crenel: { w: 0.7, gap: 0.16, h: 0.5, t: 0.26, style: 'pointed' }
    },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[-95.4,15.2],[-99.6,-4]],
      h: 3.2,
      thick: 0.34,
      crenel: { w: 0.7, gap: 0.16, h: 0.5, t: 0.26, style: 'pointed' }
    },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[102.2,49.8],[74,54]],
      h: 3.2,
      thick: 0.34,
      crenel: { w: 0.7, gap: 0.16, h: 0.5, t: 0.26, style: 'pointed' }
    },
    {
      t: 'wall',
      slot: 'wall2',
      path: [[108.4,42.4],[104,22]],
      h: 3.2,
      thick: 0.34,
      crenel: { w: 0.7, gap: 0.16, h: 0.5, t: 0.26, style: 'pointed' }
    },
    { t: 'door', near: 1, mass: 0, edge: 9, w: 1, h: 2, color: '2a2520' },
    { t: 'door', near: 1, mass: 4, edge: 0, w: 1.1, h: 2.1, color: '2a2520' },
    { t: 'chimneys', near: 1, slot: 'base', at: [[65.2,-99.4,5.6,0.9,0.8]] },
    { t: 'flag', at: [4,18], h: 15, color: 'b04038' }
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
