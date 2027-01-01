// Grand Hotel (Point Clear, Alabama): Grand Hotel at Point Clear on Mobile Bay: long low two-storey wings in gray-green board and batten under brown shingle roofs, radiating from eight-sided pavilions with deep porches, the tallest one with a small round cupola.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grand_hotel_point_clear_alabama',
  title: 'Grand Hotel (Point Clear, Alabama)',
  anchor: [-87.9357653,30.4837379],
  heading: -0.286252,
  description: 'Grand Hotel at Point Clear on Mobile Bay: long low two-storey wings in gray-green board and batten under brown shingle roofs, radiating from eight-sided pavilions with deep porches, the tallest one with a small round cupola.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: '77796c',
    wall2: '8a5a47',
    trim: 'a5a494',
    roof: '6d655e',
    base: '8d8478',
    glass: '4a565c',
    door: '5a4236',
    roof2: '7fa393'
  },
  mat: {
    wall: 'wood_vertical',
    wall2: 'brick',
    trim: 'wood_painted_lap',
    roof: 'shingle_asphalt',
    base: 'stone_ashlar',
    roof2: 'metal_copper'
  },
  masses: [
    {
      of: {
        ring: [[-38.1,75.9],[-11.5,60.7],[-11.5,50],[-13,34],[-13.9,26.9],[-13.9,15.1],[-4.2,4.5],[2.2,-1.2],[8.3,-3.2],[8.1,-42.3],[18.9,-42.3],[18.9,-51.4],[21.9,-51.4],[21.8,-30.9],[30,-30.9],[30,-26.7],[40.6,-26.7],[40.2,-14.2],[36,-13.8],[36,-6.6],[29.3,-6.5],[29.2,24.1],[24,24.6],[23.3,37.7],[25.5,38.9],[36.4,33],[48.1,29.8],[51.8,38.9],[43,45.3],[31,50.5],[73.5,77.9],[67.5,88.5],[34.5,68.4],[27,67],[12,62.3],[-29.1,84.7],[-32.5,86]]
      },
      h: 6.4,
      floors: 2,
      face: { style: 'modern', bay: 4.4, w: 2.3, h: 0.5, lights: [2,1], frame: 'c9c8ba', surround: 'flat', trim: '8f907f' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, over: 0.9, max: 4.2, trim: '565047' }
    },
    {
      of: { ring: [[-4.5,-42.4],[18.8,-42.4],[19.2,-74.6],[28.7,-108],[2.4,-109.1],[-3.7,-76.9]] },
      y: 0.02,
      h: 6.6,
      floors: 2,
      face: { style: 'modern', bay: 4.4, w: 2.3, h: 0.5, lights: [2,1], frame: 'c9c8ba', surround: 'flat', trim: '8f907f' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, over: 0.9, max: 4.2, trim: '565047' }
    },
    {
      of: { circle: [-19.5,41,7.6,8,22.5] },
      y: 0.02,
      h: 6.3,
      floors: 2,
      face: { style: 'modern', bay: 4, w: 3, h: 0.6, lights: [3,1], frame: 'c9c8ba' },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-19.5,41,6.4,8,22.5] },
      y: 6.2,
      h: 3.7,
      floors: 1,
      face: { style: 'modern', bay: 9, n: 1, w: 2.9, h: 0.5, lights: [2,1], frame: 'c9c8ba', surround: 'flat', trim: '8f907f' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 2.3, over: 1.3, finial: false }
    },
    {
      of: { circle: [-9.8,9.4,7,8,22.5] },
      y: 0.02,
      h: 6.6,
      floors: 2,
      face: { style: 'modern', bay: 4, w: 3, h: 0.6, lights: [3,1], frame: 'c9c8ba' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 2.6, over: 1, finial: false }
    },
    {
      of: { circle: [19,68.4,6.6,8,22.5] },
      y: 0.02,
      h: 6.6,
      floors: 2,
      face: { style: 'modern', bay: 4, w: 3, h: 0.6, lights: [3,1], frame: 'c9c8ba' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 2.4, over: 1, finial: false }
    },
    {
      of: { circle: [-19.5,41,7.6,8,22.5] },
      y: 3.95,
      h: 2.3,
      hidden: true,
      floors: 1,
      face: 'blank',
      roof: { type: 'none' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      near: 1,
      mass: 2,
      edges: 'all',
      depth: 3,
      extend: false,
      inset: -0.9,
      y: 0.15,
      h: 2.7,
      n: 2,
      r: 0.13,
      beam: 0.3,
      order: 'square',
      color: '6b4a3b',
      rise: 0.75,
      roofColor: '9b9a92'
    },
    {
      t: 'colonnade',
      near: 1,
      mass: 4,
      edges: 'all',
      depth: 3,
      extend: false,
      inset: -0.9,
      y: 0.15,
      h: 2.7,
      n: 2,
      r: 0.13,
      beam: 0.3,
      order: 'square',
      color: '6b4a3b',
      rise: 0.75,
      roofColor: '9b9a92'
    },
    {
      t: 'colonnade',
      near: 1,
      mass: 6,
      edges: 'all',
      depth: 1.9,
      inset: -0.5,
      y: 0,
      h: 2.1,
      n: 2,
      r: 0.1,
      beam: 0.25,
      order: 'square',
      color: '6b4a3b',
      rise: 0.55,
      roofColor: '6d655e',
      rail: 1,
      railColor: 'a5a494'
    },
    {
      t: 'tower',
      at: [-19.5,41],
      y: 11.4,
      n: 'round',
      w: 2.7,
      h: 2.5,
      stages: [1,2],
      shrink: 1,
      slot: 'wall2',
      color: '8a5a47',
      belfry: { n: 1, w: 0.8, h: 0.6 },
      cornice: 'simple',
      top: 'dome',
      topH: 0.7,
      topColor: '7fa393',
      topSlot: 'roof2',
      finial: 'vane',
      finialH: 1.4
    },
    {
      t: 'canopy',
      mass: 0,
      edge: 16,
      w: 8,
      depth: 7,
      y: 3.6,
      thick: 0.5,
      posts: 3,
      r: 0.2,
      color: '6d655e',
      postColor: '6b4a3b'
    },
    { t: 'door', mass: 0, edge: 16, w: 3, h: 2.6, color: '5a4236' },
    {
      t: 'chimneys',
      near: 1,
      from: 7,
      at: [[7,30,13.4,2,1.3],[14,-20,12.4,1.6,1.1],[6,-80,12.4,1.6,1.1]],
      color: '8a5a47'
    }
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
