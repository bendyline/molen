// Taiwan Salt Museum: White museum under two pyramid roofs like salt heaps, the western one reaching the ground.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taiwan_salt_museum',
  title: 'Taiwan Salt Museum',
  anchor: [120.10548707,23.1553539],
  heading: 0,
  description: 'White museum under two pyramid roofs like salt heaps, the western one reaching the ground.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'eeeee8', trim: 'f6f6f2', base: 'b0aca0', roof: 'e6e8e4', glass: '2e4652', door: '2a3a40' },
  mat: { wall: 'concrete_panel', roof: 'metal_painted' },
  masses: [
    {
      of: { ring: [[28.5,-17],[-7,-17],[-7,11.6],[28.5,11.6]] },
      h: 10.6,
      floors: [4.2,6.4],
      face: { style: 'modern', bay: 5, w: 2, h: 0.35, rows: { "0": { style: 'curtain', bay: 3 } } },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[35.2,-22],[28,-22],[28,2.4],[35.2,2.4]] },
      h: 15,
      floors: 3,
      y: 0.02,
      face: { style: 'slits', bay: 4, w: 0.8, h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[28,11],[-18,11],[-18,15],[28,15]] },
      h: 4,
      floors: 1,
      y: 0.03,
      face: { style: 'curtain', bay: 3 },
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'turned', at: [-14,-3], n: 4, deg: 45, slot: 'roof', color: 'e6e8e4', layers: [[0,29.694],[23,0.05]] },
    {
      t: 'turned',
      at: [14,-4],
      n: 4,
      deg: 45,
      slot: 'roof',
      color: 'e6e8e4',
      layers: [[10.6,21.209999999999997],[23.5,0.05]]
    },
    { t: 'finial', at: [-14,-3], y: 22.9, h: 1.6, kind: 'spire' },
    { t: 'finial', at: [14,-4], y: 23.4, h: 1.6, kind: 'spire' },
    { t: 'boxes', slot: 'roof', color: 'e6e8e4', at: [[-0.5,12,-6,6,8,6],[-0.5,20,-6,7,0.6,7]] },
    { t: 'boxes', slot: 'trim', color: 'c43a34', at: [[9,6.6,15.2,19,3.6,0.4]] },
    { t: 'boxes', slot: 'trim', color: '3f8a58', at: [[9,5.4,15.25,19,1.2,0.4]] },
    { t: 'boxes', slot: 'trim', color: 'f4f2ee', at: [[9,8.1,15.45,15,0.9,0.08]], near: 1 },
    { t: 'boxes', slot: 'trim', color: 'eeeee8', at: [[10,4.4,13.4,39,0.4,4.4]] }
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
