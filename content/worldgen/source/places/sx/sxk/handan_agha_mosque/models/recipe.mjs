// Handan Agha Mosque: The Handan Agha Mosque in Haskoy: a pale blue plastered house-like mosque with low tiled roofs, a single-storey entrance wing and a white minaret with one gallery and a dark cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'handan_agha_mosque',
  title: 'Handan Agha Mosque',
  anchor: [28.95107917,41.03814031],
  heading: 138.0127875,
  description: 'The Handan Agha Mosque in Haskoy: a pale blue plastered house-like mosque with low tiled roofs, a single-storey entrance wing and a white minaret with one gallery and a dark cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a9cbd6', trim: 'eef0ee', roof: '93563f', base: 'b5b2a8', glass: '343c44', door: '3a2a20' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stucco' },
  masses: [
    {
      of: { ring: [[6.75,-8.97],[-7.28,-8.86],[-7.15,3.6],[6.75,3.5]] },
      h: 7,
      floors: [3.5,3.5],
      face: { style: 'georgian', bay: 2.9, w: 1, h: 0.55, rows: { "1": { head: 'round', h: 0.6 } } },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 19, over: 0.55 }
    },
    {
      of: { ring: [[6.75,3.5],[-3.6,3.55],[-3.55,9.35],[6.75,9.21]] },
      y: 0.02,
      h: 3.8,
      floors: 1,
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.5 },
      faces: { "1": 'blank' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 16, over: 0.5 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 2, u: 0.3, w: 1.4, h: 2.5 },
    { t: 'canopy', mass: 1, edge: 2, u: 0.3, w: 3.4, depth: 1.5, y: 2.9, color: 'a9cbd6' },
    { t: 'rods', color: 'eef0ee', lines: [[[-1.8,0,10.7],[-1.8,2.9,10.7],0.09],[[1.2,0,10.7],[1.2,2.9,10.7],0.09]] },
    { t: 'box', at: [-6.2,0,5.1], size: [2,4.2,2], slot: 'wall', color: 'ecebe4' },
    {
      t: 'turned',
      at: [-6.2,5.1],
      n: 12,
      color: 'ecebe4',
      layers: [[4.2,0.8320000000000001],[11.2,0.8]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-6.2,5.1],
      n: 12,
      color: 'd9d2c2',
      layers: [[11.2,0.8],[11.45,0.944],[11.7,1.136],[11.95,1.344],[12.2,1.56],[12.36,1.56]]
    },
    {
      t: 'turned',
      at: [-6.2,5.1],
      n: 12,
      color: 'cfc8b8',
      layers: [[12.36,1.4880000000000002],[13.25,1.4880000000000002]],
      capBottom: false
    },
    {
      t: 'turned',
      at: [-6.2,5.1],
      n: 12,
      color: 'ecebe4',
      layers: [[12.36,0.656],[15.2,0.6400000000000001],[15.399999999999999,0.8]]
    },
    {
      t: 'turned',
      at: [-6.2,5.1],
      n: 12,
      slot: 'roof',
      color: '3a3f44',
      layers: [[15.399999999999999,0.784],[17.799999999999997,0.05]]
    },
    { t: 'finial', at: [-6.2,5.1], y: 17.749999999999996, h: 1.1, kind: 'crescent', color: 'c9a648' }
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
