// The Claridge Hotel (Atlantic City): The Claridge, the 1930 skyscraper hotel by the Atlantic City boardwalk: a tall brown brick slab over a pale stone base, with stone trimmed top floors that step back in a crown to a white cupola.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_claridge_hotel_atlantic',
  title: 'The Claridge Hotel (Atlantic City)',
  anchor: [-74.43192468,39.35773037],
  heading: 61.699,
  description: 'The Claridge, the 1930 skyscraper hotel by the Atlantic City boardwalk: a tall brown brick slab over a pale stone base, with stone trimmed top floors that step back in a crown to a white cupola.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[45.69,13.11],[58.51,12.67],[58.51,-11.19],[47.25,-11.22],[47.36,-21.66],[34.24,-21.63],[34.16,21.84],[45.73,21.78]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8d6549', wall2: 'd8cfba', trim: 'd8cfba', roof: '77726a', base: '8a8276', glass: '323c46', door: '3a322c' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.10000000000000142,0.05000000000000071,68.2,43.5,0] },
      h: 11,
      floors: [5.5,5.5],
      slot: 'wall2',
      face: { style: 'arched', bay: 4.4, w: 2.4, h: 0.72, lights: [3,4], frame: 'e2ddd0', trim: 'd8cfba' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0.10000000000000142,0.05000000000000071,68.2,43.5,0] },
      y: 11,
      h: 61,
      floors: 17,
      face: { style: 'georgian', bay: 3.6, w: 1.45, h: 0.55, lights: [2,2], surround: 'none', frame: 'e2ddd0', trim: 'd8cfba' },
      base: false,
      cornice: 'band',
      corniceColor: 'd8cfba',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0.10000000000000142,0.05000000000000071,68.2,43.5,0] },
      grow: 0.05,
      y: 72,
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.6, h: 0.66, lights: [2,3], frame: 'e2ddd0', trim: 'd8cfba' },
      courses: [1],
      base: false,
      cornice: 'classical',
      corniceScale: 2,
      dentils: true,
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [0,0,48,32,0] },
      y: 80,
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.6, h: 0.66, lights: [2,3], frame: 'e2ddd0', trim: 'd8cfba' },
      base: false,
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [0,0,24,22,0] },
      y: 87,
      h: 5.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.4, w: 1.6, h: 0.66, lights: [2,3], frame: 'e2ddd0', trim: 'd8cfba' },
      base: false,
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [0,0,14,14,0] },
      y: 92.5,
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.4, w: 1.6, h: 0.66, lights: [2,3], frame: 'e2ddd0', trim: 'd8cfba' },
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 25, color: 'b8b2a2' }
    },
    {
      of: 'plan',
      h: 12,
      floors: [5,3.5,3.5],
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.8,
        w: 2,
        h: 0.55,
        lights: [2,2],
        surround: 'none',
        frame: 'e2ddd0',
        trim: 'd8cfba',
        rows: { "0": { style: 'shop', bay: 5, w: 3.8, h: 0.7, frame: '3a322c' } }
      },
      faces: { "7": 'blank' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [34.35,11,-20.6], size: [0.25,61,1.8], color: 'd8cfba' },
    { t: 'box', at: [34.35,11,-12], size: [0.25,61,1.8], color: 'd8cfba' },
    { t: 'box', at: [34.35,11,12], size: [0.25,61,1.8], color: 'd8cfba' },
    { t: 'box', at: [34.35,11,20.6], size: [0.25,61,1.8], color: 'd8cfba' },
    { t: 'box', at: [-33,10.5,21.9], size: [2.2,62,0.25], color: 'd8cfba' },
    { t: 'box', at: [-33,72,21.9], size: [2.4,8,0.35], color: 'd8cfba' },
    { t: 'box', at: [-33,10.5,-21.8], size: [2.2,62,0.25], color: 'd8cfba' },
    { t: 'box', at: [-33,72,-21.8], size: [2.4,8,0.35], color: 'd8cfba' },
    { t: 'box', at: [33.2,10.5,21.9], size: [2.2,62,0.25], color: 'd8cfba' },
    { t: 'box', at: [33.2,72,21.9], size: [2.4,8,0.35], color: 'd8cfba' },
    { t: 'box', at: [33.2,10.5,-21.8], size: [2.2,62,0.25], color: 'd8cfba' },
    { t: 'box', at: [33.2,72,-21.8], size: [2.4,8,0.35], color: 'd8cfba' },
    {
      t: 'cupola',
      at: [0,0],
      y: 96.8,
      r: 3.6,
      n: 8,
      drum: 5.5,
      rise: 3.4,
      shape: 'dome',
      columns: true,
      lantern: true,
      color: 'e8e4d8',
      dome: 'cfc8b4'
    },
    { t: 'box', at: [60.2,4.2,0], size: [3.4,1.1,14], color: '3a1e1c' },
    { t: 'box', at: [61.6,0,-6], size: [0.3,4.2,0.3], color: 'c9a24a' },
    { t: 'box', at: [61.6,0,6], size: [0.3,4.2,0.3], color: 'c9a24a' },
    { t: 'sign', at: [61.96,0], deg: -90, y: 4.45, h: 0.65, text: 'THE CLARIDGE HOTEL', color: 'e0b860', w: 13 },
    { t: 'sign', at: [58.62,0], deg: -90, y: 9.1, h: 1.5, text: 'CLARIDGE', color: 'c4342c', w: 20 },
    { t: 'box', at: [58.9,7.4,-7], size: [0.9,0.25,2.4], color: '8a2e2a', near: 1 },
    { t: 'box', at: [58.9,7.4,-3.5], size: [0.9,0.25,2.4], color: '8a2e2a', near: 1 },
    { t: 'box', at: [58.9,7.4,0], size: [0.9,0.25,2.4], color: '8a2e2a', near: 1 },
    { t: 'box', at: [58.9,7.4,3.5], size: [0.9,0.25,2.4], color: '8a2e2a', near: 1 },
    { t: 'box', at: [58.9,7.4,7], size: [0.9,0.25,2.4], color: '8a2e2a', near: 1 }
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
