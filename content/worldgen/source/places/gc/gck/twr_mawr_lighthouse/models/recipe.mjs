// Tŵr Mawr Lighthouse: Tŵr Mawr on Llanddwyn Island: a squat white tapering tower like a windmill stump with a shallow dark conical cap, a column of small black windows and a lean-to against one side, on a rocky knoll.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'twr_mawr_lighthouse',
  title: 'Tŵr Mawr Lighthouse',
  anchor: [-4.41543577,53.1352104],
  heading: 24,
  description: 'Tŵr Mawr on Llanddwyn Island: a squat white tapering tower like a windmill stump with a shallow dark conical cap, a column of small black windows and a lean-to against one side, on a rocky knoll.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  bury: 2,
  tone: { wall: 'f0eee8', wall2: '8c8578', trim: 'e8e6de', roof: '5a5754', base: '8c8578', glass: '20262a', door: '2e3234' },
  mat: { wall: 'stucco', wall2: 'stone_drywall', trim: 'stucco', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-3.6,-1.3,3.4,3.8,22] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'shed', pitch: 36, down: 200, over: 0.12, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 9.4,
      r: 3.3,
      top: 2.25,
      curve: 0,
      color: 'f2f0ea',
      door: false,
      windows: { n: 3, deg: 165, from: 2.4, to: 7.4, w: 0.6, h: 0.9, frame: false },
      gallery: false,
      lantern: false
    },
    { t: 'turned', at: [0,0], n: 24, slot: 'trim', color: 'e4e2da', layers: [[9.2,2.2],[9.35,2.5],[9.7,2.5],[9.75,2]] },
    { t: 'turned', at: [0,0], n: 24, slot: 'roof', layers: [[9.68,2.45],[9.8,2.45],[11,0.45],[11.05,0.1]] },
    { t: 'turned', at: [0,0], n: 8, slot: 'trim', color: 'e4e2da', layers: [[10.95,0.4],[11.55,0.4],[11.6,0.05]] },
    { near: 1, t: 'boxes', slot: 'glass', color: '20262a', at: [[-3.9,0,-2.95,0.9,1.9,0.2,202]] },
    {
      t: 'wall',
      path: [[-5.4,-3.6],[-1.5,-5],[2.8,-3.8],[4.6,0],[3.4,3.6]],
      h: 1.1,
      thick: 0.45,
      color: '8c8578',
      slot: 'wall2'
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
