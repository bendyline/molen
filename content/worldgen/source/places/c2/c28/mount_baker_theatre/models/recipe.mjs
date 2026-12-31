// Mount Baker Theatre: Spanish style theatre block with red tile eaves and a tall white corner tower with a red dome and the name BAKER.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_baker_theatre',
  title: 'Mount Baker Theatre',
  anchor: [-122.4777085,48.7523258],
  heading: 0,
  description: 'Spanish style theatre block with red tile eaves and a tall white corner tower with a red dome and the name BAKER.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'e6dfcc', trim: 'f2ecdc', base: '4d6a58', roof: 'b04a34', glass: '2e3a40', door: '3a2a20' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  ground: false,
  masses: [
    {
      of: { ring: [[-13,-38.7],[-20.3,-38.7],[-20.3,38.7],[-13,38.7]] },
      h: 5.6,
      face: { style: 'shop', bay: 4.6, w: 3.4, h: 0.66 },
      cornice: 'band',
      roof: { type: 'shed', pitch: 24, down: 180, over: 0.6 }
    },
    {
      of: { ring: [[20.2,31],[-13,31],[-13,38.7],[20.2,38.7]] },
      h: 5.6,
      face: { style: 'shop', bay: 4.6, w: 3.4, h: 0.66 },
      cornice: 'band',
      roof: { type: 'shed', pitch: 24, down: 90, over: 0.6 }
    },
    {
      of: { ring: [[20.3,-38.7],[-13,-38.7],[-13,31],[20.3,31]] },
      h: 10.6,
      face: 'blank',
      faces: { "1": 'blank' },
      cornice: 'simple',
      corniceColor: 'a2402e',
      roof: { type: 'flat', parapet: 0.8, color: '8c877c' }
    },
    {
      of: { ring: [[18,-36],[-8,-36],[-8,-8],[18,-8]] },
      y: 10.6,
      h: 5,
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'a2402e',
      roof: { type: 'flat', parapet: 0.6, color: '8c877c' }
    },
    {
      of: { circle: [-11,27,3.6,8,22.5] },
      h: 25,
      y: 0.02,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-11,27,3.15,8,22.5] },
      y: 25,
      h: 5,
      face: { style: 'arched', n: 1, w: 1.1, h: 0.72 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-11,27,2.55,8,22.5] },
      y: 30,
      h: 2.4,
      face: { style: 'arched', n: 1, w: 0.7, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 3.4, color: 'b8362c', ribs: true, finial: 'spire' }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 1, u: 0.42, w: 11, depth: 2.6, y: 3.9, thick: 2.1, color: '2a4a40' },
    { t: 'boxes', slot: 'glass', color: '14181a', at: [[-23,4.3,-6.1,0.1,1.2,8]] },
    { t: 'boxes', slot: 'wall', color: 'e6dfcc', at: [[-20.45,5.7,-6,0.5,2.2,13]] },
    { t: 'boxes', slot: 'roof', color: 'b04a34', at: [[-20.8,7.9,-6,1.4,0.45,13.8]] },
    { t: 'boxes', slot: 'trim', color: 'f6f2e6', at: [[-14.75,12.8,27,0.2,10.4,2.5],[-11,12.8,30.75,2.5,10.4,0.2]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2f6a48',
      at: [[11,3.3,39.3,13,0.25,1.2],[-20.9,3.3,17,1.2,0.25,12],[-20.9,3.3,-26,1.2,0.25,12]]
    },
    { t: 'sign', at: [-14.93,27], deg: 90, y: 13.3, h: 1.25, text: 'B\nA\nK\nE\nR', color: 'a2402e', weight: 0.18 },
    { t: 'sign', at: [-14.93,27], deg: 90, y: 22.35, h: 0.55, text: 'MT', color: 'a2402e' },
    { t: 'sign', at: [-11,30.93], deg: 0, y: 13.3, h: 1.25, text: 'B\nA\nK\nE\nR', color: 'a2402e', weight: 0.18 },
    { t: 'sign', at: [-11,30.93], deg: 0, y: 22.35, h: 0.55, text: 'MT', color: 'a2402e' }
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
