// Kyoto International Manga Museum: The Kyoto International Manga Museum in the former Tatsuike Primary School: ochre three-storey school wings with rows of tall windows, a clock and red banner on the long wing, a small arched-window pavilion and the glass hall with fine white fins facing the lawn yard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kyoto_international_manga_museum',
  title: 'Kyoto International Manga Museum',
  anchor: [135.75901267,35.01169392],
  heading: -90,
  description: 'The Kyoto International Manga Museum in the former Tatsuike Primary School: ochre three-storey school wings with rows of tall windows, a clock and red banner on the long wing, a small arched-window pavilion and the glass hall with fine white fins facing the lawn yard.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 11,
  tone: { wall: 'c3a066', trim: 'd8c49a', roof: '6a6c6e', base: '8c847a', glass: '2e3a42', door: '6a2a22' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: {
        ring: [[-32.7,-13.6],[-32.7,4.5],[20.6,4.5],[20.6,3.8],[33.1,3.8],[33.1,-12.6],[-1.4,-12.6],[-1.4,-13.8],[-12.2,-13.8],[-12.2,-10.1],[-21.2,-10.4],[-21.2,-13.6]]
      },
      h: 12,
      floors: 3,
      face: { style: 'georgian', bay: 2.8, w: 1.35, h: 0.7, lights: [2,3], frame: '4a4038', surround: 'none' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 18, over: 0.2 }
    },
    {
      of: { rect: [26.85,23.9,12.5,40.4,0] },
      y: 0.02,
      h: 13,
      floors: 3,
      face: { style: 'georgian', bay: 2.5, w: 1.3, h: 0.72, lights: [2,3], frame: '4a4038', surround: 'none', edge: 0.6 },
      base: { h: 0.6, out: 0.08 },
      courses: [2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [-7.4,9.15,10.6,9.3,0] },
      y: 0.02,
      h: 9,
      floors: 2,
      face: { style: 'arched', bay: 3.2, w: 1.5, h: 0.68, lights: [2,3], frame: '4a4038' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-27.1,9.15,11.2,9.3,0] },
      y: 0.02,
      h: 11.5,
      floors: 3,
      face: { style: 'georgian', bay: 2.6, w: 1.3, h: 0.68, lights: [2,3], frame: '4a4038', surround: 'none' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-17.1,2.25,8.8,4.5,0] },
      y: 0.02,
      h: 11.4,
      floors: 3,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [9.25,5.85,22.7,2.7,0] },
      y: 0.02,
      h: 14,
      floors: 3,
      face: { style: 'curtain', bay: 1.5, frame: 'dfe4e4', glass: '6a8a96' },
      color: 'c8ccca',
      base: false,
      cornice: 'simple',
      corniceColor: 'e4e6e4',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      near: 1,
      color: 'e8ebea',
      at: [[-1.6,3.4,7.5,0.12,10.6,0.22],[-0.3800000000000001,3.4,7.5,0.12,10.6,0.22],[0.8399999999999999,3.4,7.5,0.12,10.6,0.22],[2.06,3.4,7.5,0.12,10.6,0.22],[3.28,3.4,7.5,0.12,10.6,0.22],[4.5,3.4,7.5,0.12,10.6,0.22],[5.720000000000001,3.4,7.5,0.12,10.6,0.22],[6.9399999999999995,3.4,7.5,0.12,10.6,0.22],[8.16,3.4,7.5,0.12,10.6,0.22],[9.38,3.4,7.5,0.12,10.6,0.22],[10.6,3.4,7.5,0.12,10.6,0.22],[11.82,3.4,7.5,0.12,10.6,0.22],[13.040000000000001,3.4,7.5,0.12,10.6,0.22],[14.26,3.4,7.5,0.12,10.6,0.22],[15.479999999999999,3.4,7.5,0.12,10.6,0.22],[16.7,3.4,7.5,0.12,10.6,0.22],[17.919999999999998,3.4,7.5,0.12,10.6,0.22],[19.139999999999997,3.4,7.5,0.12,10.6,0.22],[20.36,3.4,7.5,0.12,10.6,0.22]]
    },
    { t: 'box', at: [9.25,3.3,7.9], size: [22.7,0.25,1.5], color: 'e4e6e4' },
    { t: 'steps', mass: 5, edge: 0, n: 4, w: 21, h: 0.7, out: 2.6 },
    { t: 'clock', mass: 1, edge: 2, u: 0.72, y: 10.9, r: 0.95 },
    { t: 'box', at: [20.45,3.4,29.6], size: [0.1,7.2,1.1], color: 'b0302a', near: 1 },
    { t: 'box', at: [20.45,3.4,27.9], size: [0.1,7.2,0.8], color: 'ece8dc', near: 1 },
    { t: 'box', at: [20.3,0,17], size: [0.3,4,4], color: '6a2a22' },
    { t: 'box', at: [20.14,0,17], size: [0.1,3,2.4], color: '2a1a16' },
    { t: 'box', at: [19.9,3.6,10], size: [1.5,0.3,9], color: '2c3c5a' },
    { t: 'chimneys', at: [[26,8,15.4,4,3]], color: 'b8b4a8' }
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
