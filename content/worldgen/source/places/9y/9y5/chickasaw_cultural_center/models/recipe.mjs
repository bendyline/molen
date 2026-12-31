// Chickasaw Cultural Center: The Chickasaw Cultural Center exhibit hall in Sulphur, Oklahoma: tan stone wings and a dark red glazed front under a very deep timber roof carried on tall forked wooden posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chickasaw_cultural_center',
  title: 'Chickasaw Cultural Center',
  anchor: [-96.99552207,34.49288085],
  heading: -90,
  description: 'The Chickasaw Cultural Center exhibit hall in Sulphur, Oklahoma: tan stone wings and a dark red glazed front under a very deep timber roof carried on tall forked wooden posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-38.2,-20.02],[-38.2,-14.11],[-66.5,-14.36],[-66.75,19.36],[-50.5,19.6],[-50.75,27.97],[-70.44,27.73],[-70.68,36.83],[-41.4,37.32],[-41.4,30.68],[-28.85,30.92],[-28.6,1.39],[38.58,2.13],[38.09,32.15],[70.57,32.4],[71.06,-15.09],[67.86,-15.09],[68.11,-37.49],[16.19,-37.98],[16.19,-30.6],[4.87,-30.84],[4.62,-5.74],[-28.6,-5.99],[-28.36,-20.02]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'c6a26c', wall2: '3f3d3c', trim: 'b98a5a', roof: '6b4a36', base: 'a08458', glass: '27333a', door: '3a2a24' },
  mat: { wall: 'stone_sandstone', wall2: 'metal_painted', roof: 'metal_standing_seam', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 1,
      face: { style: 'modern', bay: 6, w: 2.4, h: 0.5 },
      faces: { "11": { style: 'curtain', bay: 2.4 } },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [4,-1.5999999999999999,56,8,0] },
      h: 9.8,
      floors: 2,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.2 },
      y: 0.02
    },
    {
      of: { rect: [41,-18,42,28,0] },
      h: 12,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-48,2,28,24,0] },
      h: 10,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'shed', pitch: 8, down: 180 },
      y: 0.02
    },
    { of: { rect: [-25,3,6,10,0] }, h: 9.6, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.4 }, y: 0.02 }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 0, w: 54, y: 0.3, h: 8.8, d: 0.08, slot: 'glass', color: '2c3a42' },
    { t: 'relief', mass: 1, edge: 0, x: 1, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 3.45, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 5.9, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 8.350000000000001, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 10.8, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 13.25, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 15.700000000000001, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 18.150000000000002, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 20.6, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 23.05, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 25.5, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 27.950000000000003, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 30.400000000000002, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 32.85, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 35.300000000000004, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 37.75, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 40.2, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 42.650000000000006, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 45.1, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 47.550000000000004, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 50, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 52.45, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, x: 54.900000000000006, y: 0.3, w: 0.12, h: 8.8, d: 0.12, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, w: 54, y: 4.6, h: 0.18, d: 0.14, color: '8a8d90', near: 1 },
    { t: 'relief', mass: 1, edge: 0, w: 18, y: 0.1, h: 6.2, d: 0.15, color: '6e3a32' },
    { t: 'relief', mass: 1, edge: 0, w: 3.6, y: 0.1, h: 3, d: 0.25, slot: 'glass', color: '1c2428' },
    { t: 'relief', mass: 1, edge: 0, w: 5, y: 4, h: 1, d: 0.25, color: 'e8e2d4' },
    { t: 'boxes', color: '6b4a36', at: [[7,11.6,3.5,60,0.35,19,0]] },
    { t: 'boxes', color: 'a86a38', at: [[-21.5,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[-18.6,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[-15.7,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[-12.8,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[-9.9,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[-7,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[-4.100000000000001,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[-1.1999999999999993,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[1.6999999999999993,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[4.599999999999998,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[7.5,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[10.399999999999999,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[13.299999999999997,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[16.199999999999996,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[19.1,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[22,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[24.9,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[27.799999999999997,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[30.699999999999996,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[33.6,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[36.5,11.1,4,0.35,0.5,19.4,0]] },
    { t: 'boxes', color: 'a86a38', at: [[7,10.6,9.5,60,0.5,0.45,0]] },
    { t: 'rods', color: 'a86a38', lines: [[[-20,0,9.5],[-20,10.6,9.5],0.3]] },
    {
      t: 'rods',
      color: 'b9bcbe',
      lines: [
        [[-20,6.6,9.5],[-22.6,10.8,11.5],0.09],
        [[-20,6.6,9.5],[-17.4,10.8,11.5],0.09],
        [[-20,6.6,9.5],[-20,11.2,13],0.09]
      ]
    },
    { t: 'rods', color: 'a86a38', lines: [[[-9,0,9.5],[-9,10.6,9.5],0.3]] },
    {
      t: 'rods',
      color: 'b9bcbe',
      lines: [[[-9,6.6,9.5],[-11.6,10.8,11.5],0.09],[[-9,6.6,9.5],[-6.4,10.8,11.5],0.09],[[-9,6.6,9.5],[-9,11.2,13],0.09]]
    },
    { t: 'rods', color: 'a86a38', lines: [[[2,0,9.5],[2,10.6,9.5],0.3]] },
    {
      t: 'rods',
      color: 'b9bcbe',
      lines: [
        [[2,6.6,9.5],[-0.6000000000000001,10.8,11.5],0.09],
        [[2,6.6,9.5],[4.6,10.8,11.5],0.09],
        [[2,6.6,9.5],[2,11.2,13],0.09]
      ]
    },
    { t: 'rods', color: 'a86a38', lines: [[[13,0,9.5],[13,10.6,9.5],0.3]] },
    {
      t: 'rods',
      color: 'b9bcbe',
      lines: [[[13,6.6,9.5],[10.4,10.8,11.5],0.09],[[13,6.6,9.5],[15.6,10.8,11.5],0.09],[[13,6.6,9.5],[13,11.2,13],0.09]]
    },
    { t: 'rods', color: 'a86a38', lines: [[[24,0,9.5],[24,10.6,9.5],0.3]] },
    {
      t: 'rods',
      color: 'b9bcbe',
      lines: [[[24,6.6,9.5],[21.4,10.8,11.5],0.09],[[24,6.6,9.5],[26.6,10.8,11.5],0.09],[[24,6.6,9.5],[24,11.2,13],0.09]]
    },
    { t: 'rods', color: 'a86a38', lines: [[[33,0,9.5],[33,10.6,9.5],0.3]] },
    {
      t: 'rods',
      color: 'b9bcbe',
      lines: [[[33,6.6,9.5],[30.4,10.8,11.5],0.09],[[33,6.6,9.5],[35.6,10.8,11.5],0.09],[[33,6.6,9.5],[33,11.2,13],0.09]]
    },
    { t: 'boxes', color: 'c6a26c', at: [[-44,0,44,7,1.6,7,0]] },
    { t: 'statue', at: [-44,44], y: 1.6, h: 5, pedestal: [1,0.3], color: '3a2c24' }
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
