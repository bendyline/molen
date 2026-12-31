// Duluth Depot: The Duluth Union Depot of 1892 by Peabody and Stearns, a yellow-brick chateau with two cone-roofed round towers toward Michigan Street, together with the long train shed of the railroad museum behind it and the arts center next door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'duluth_depot',
  title: 'Duluth Depot',
  anchor: [-92.10394556,46.78104804],
  heading: -49.461,
  description: 'The Duluth Union Depot of 1892 by Peabody and Stearns, a yellow-brick chateau with two cone-roofed round towers toward Michigan Street, together with the long train shed of the railroad museum behind it and the arts center next door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'c6a35c',
    wall2: '8f8f88',
    trim: 'b08a62',
    roof: '93a09c',
    roof2: '6c6f6e',
    base: '8a7763',
    glass: '384248',
    door: '4a382c',
    metal: '3f4a46'
  },
  mat: {
    wall: 'brick',
    wall2: 'concrete_plain',
    trim: 'stone_sandstone',
    roof: 'slate',
    roof2: 'membrane',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: { rect: [24.5,-28.4,34,22] },
      h: 9,
      floors: 2,
      face: { style: 'victorian', bay: 3.6, w: 1.5, h: 0.55, lights: [2,2], surround: 'lintel' },
      base: { h: 1.2, out: 0.15 },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 50, over: 0.7 }
    },
    {
      of: { rect: [46.4,-25.6,17.6,27.4] },
      h: 5.6,
      floors: 1,
      face: { style: 'victorian', bay: 4.4, w: 1.9, h: 0.58, lights: [2,2], surround: 'lintel' },
      base: { h: 1.2, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 49, over: 0.8 }
    },
    {
      of: { rect: [1.4,-28.4,19,22] },
      h: 5.6,
      floors: 1,
      face: { style: 'victorian', bay: 4.4, w: 1.9, h: 0.58, lights: [2,2], surround: 'lintel' },
      base: { h: 1.2, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 47, over: 0.7 }
    },
    {
      of: { circle: [40,-39,5.5,20] },
      h: 10.2,
      floors: 2,
      face: { style: 'victorian', n: 1, bay: 9, w: 1.05, h: 0.58, lights: [1,2], surround: 'lintel' },
      base: { h: 1.2, out: 0.15 },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 14.4, over: 0.9, finial: 'spire', finialH: 1.6 }
    },
    {
      of: { circle: [7.1,-38.6,4.9,20] },
      h: 8.6,
      floors: 2,
      face: { style: 'victorian', n: 1, bay: 9, w: 0.95, h: 0.58, lights: [1,2], surround: 'lintel' },
      base: { h: 1.2, out: 0.15 },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'cone', rise: 11.4, over: 0.8, finial: 'spire', finialH: 1.4 }
    },
    {
      of: { rect: [24,-38.9,7.2,3] },
      h: 12.6,
      floors: 3,
      slot: 'trim',
      color: 'b9986c',
      face: { style: 'victorian', n: 2, bay: 2.8, w: 1.3, h: 0.56, lights: [2,2], surround: 'lintel' },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, rise: 5.6, verge: 'stepped' }
    },
    {
      of: { ring: [[-57.7,-18.45],[41.9,-18.45],[41.9,-12],[55,-12],[55,1.2],[38.2,1.4],[38.3,18.3],[-57.7,18.3]] },
      h: 6.6,
      floors: 1,
      slot: 'wall2',
      color: '9a958a',
      face: 'blank',
      faces: { "5": { style: 'shop', bay: 5 }, "7": { style: 'shop', bay: 6 } },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5, slot: 'roof2', color: '8b8c88' }
    },
    {
      of: {
        ring: [[-66.2,-41.9],[-49.6,-41.8],[-49.7,-39.6],[-31.7,-39.7],[-24.4,-34],[-22.9,-31.3],[-8.3,-31.5],[-8.1,-18.6],[-61.5,-18.6],[-61.6,-17.1],[-73.2,-17.1],[-73,-29.1],[-64.5,-29.3]]
      },
      h: 9.6,
      floors: 2,
      color: 'b0946a',
      face: { style: 'ribbon', bay: 5, h: 0.34 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.7, slot: 'roof2', color: '8b8c88' }
    },
    {
      of: { circle: [-26.9,-38.9,5,16] },
      h: 11.4,
      floors: 1,
      color: 'b0946a',
      face: { style: 'slits', n: 1, bay: 9, w: 0.4 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5, slot: 'roof2', color: '8b8c88' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 1, edge: 1, n: 1, w: 7, h: 2.6, in: 0.6, roof: 'hip', lights: [4,2] },
    { t: 'dormers', mass: 1, edge: 2, n: 1, w: 4.6, h: 2.2, in: 0.6, roof: 'hip' },
    { t: 'dormers', mass: 1, edge: 0, n: 1, w: 7, h: 2.6, in: 0.6, roof: 'hip', lights: [4,2] },
    { t: 'dormers', mass: 2, edge: 3, n: 1, w: 6, h: 2.4, in: 0.6, roof: 'hip', lights: [4,2] },
    {
      near: 1,
      t: 'turned',
      at: [20.8,-40.5],
      slot: 'trim',
      color: 'b9986c',
      n: 8,
      layers: [[8,0.5],[15.4,0.5],[15.6,0.7],[18,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [27.2,-40.5],
      slot: 'trim',
      color: 'b9986c',
      n: 8,
      layers: [[8,0.5],[15.4,0.5],[15.6,0.7],[18,0.04]]
    },
    { near: 1, t: 'finial', at: [24,18.4,-40.2], h: 2.4, kind: 'spire' },
    { t: 'box', at: [20.5,4.5,-44.9], size: [33,0.5,10.4], deg: 0, slot: 'roof2', color: '3f4a46' },
    { t: 'box', at: [23.4,4.5,-51.2], size: [12,0.5,2.2], deg: 0, slot: 'roof2', color: '3f4a46' },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: '3f4a46',
      lines: [
        [[5.5,0,-45],[5.5,4.5,-45],0.16],
        [[5.5,0,-49.6],[5.5,4.5,-49.6],0.16],
        [[17.8,0,-51.8],[17.8,4.5,-51.8],0.16],
        [[29,0,-51.8],[29,4.5,-51.8],0.16],
        [[36.4,0,-49.6],[36.4,4.5,-49.6],0.16],
        [[17.8,0,-46],[17.8,4.5,-46],0.16],
        [[29,0,-46],[29,4.5,-46],0.16],
        [[11.5,0,-49.6],[11.5,4.5,-49.6],0.16]
      ]
    },
    { t: 'door', mass: 0, edge: 2, w: 3, h: 3.2, lights: [2,3] },
    { t: 'chimneys', at: [[33,-22,21,1.6,1],[12,-24.6,17,1.4,1]], pots: 0 },
    { t: 'box', at: [-9.6,4.2,20.2], size: [95,0.4,3.6], deg: 0, slot: 'roof2', color: '7c7f7c' },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: '3f4a46',
      lines: [
        [[-54,0,21.2],[-54,4.2,21.2],0.14],
        [[-45.9,0,21.2],[-45.9,4.2,21.2],0.14],
        [[-37.8,0,21.2],[-37.8,4.2,21.2],0.14],
        [[-29.700000000000003,0,21.2],[-29.700000000000003,4.2,21.2],0.14],
        [[-21.6,0,21.2],[-21.6,4.2,21.2],0.14],
        [[-13.5,0,21.2],[-13.5,4.2,21.2],0.14],
        [[-5.400000000000006,0,21.2],[-5.400000000000006,4.2,21.2],0.14],
        [[2.6999999999999957,0,21.2],[2.6999999999999957,4.2,21.2],0.14],
        [[10.799999999999997,0,21.2],[10.799999999999997,4.2,21.2],0.14],
        [[18.89999999999999,0,21.2],[18.89999999999999,4.2,21.2],0.14],
        [[27,0,21.2],[27,4.2,21.2],0.14],
        [[35.099999999999994,0,21.2],[35.099999999999994,4.2,21.2],0.14]
      ]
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
