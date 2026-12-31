// Jackson Barracks: An antebellum range of Jackson Barracks: a two-storey brick block with white two-tier galleries along both long sides under a broad hip roof with chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jackson_barracks',
  title: 'Jackson Barracks',
  anchor: [-90.01018662,29.95163972],
  heading: -68.199,
  description: 'An antebellum range of Jackson Barracks: a two-storey brick block with white two-tier galleries along both long sides under a broad hip roof with chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '9a5a48', trim: 'efece4', roof: '5d5855', base: '8a5343', glass: '333b42', door: 'e8e4da' },
  mat: { wall: 'brick', trim: 'plaster_lime', roof: 'slate' },
  masses: [
    {
      of: { rect: [0.1,0.1,25.8,12.2,0] },
      h: 8.2,
      floors: 2,
      face: { bay: 2.87, w: 1.1, h: 0.66, lights: [2,3], surround: 'flat', trim: 'efece4' },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0.1,0.1,27,17.6,0] },
      y: 8.15,
      h: 0.45,
      slot: 'trim',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    }
  ],
  parts: [
    { t: 'box', at: [-12.9,0,-8.4], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [-12.9,4.35,-8.4], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [-10.030000000000001,0,-8.4], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [-10.030000000000001,4.35,-8.4], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [-7.16,0,-8.4], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [-7.16,4.35,-8.4], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [-4.290000000000001,0,-8.4], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [-4.290000000000001,4.35,-8.4], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [-1.42,0,-8.4], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [-1.42,4.35,-8.4], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [1.450000000000001,0,-8.4], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [1.450000000000001,4.35,-8.4], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [4.3199999999999985,0,-8.4], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [4.3199999999999985,4.35,-8.4], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [7.1899999999999995,0,-8.4], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [7.1899999999999995,4.35,-8.4], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [10.06,0,-8.4], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [10.06,4.35,-8.4], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [12.930000000000001,0,-8.4], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [12.930000000000001,4.35,-8.4], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [0.1,4.1,-7.35], size: [26.8,0.25,2.5], color: 'e4e0d6', deg: 0 },
    { t: 'box', at: [0.1,5.3,-8.4], size: [26,0.1,0.1], color: 'efece4', deg: 0 },
    { t: 'box', at: [0.1,4.75,-8.4], size: [26,0.06,0.06], color: 'efece4', deg: 0, near: 2 },
    { t: 'box', at: [-12.9,0,8.6], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [-12.9,4.35,8.6], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [-10.030000000000001,0,8.6], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [-10.030000000000001,4.35,8.6], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [-7.16,0,8.6], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [-7.16,4.35,8.6], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [-4.290000000000001,0,8.6], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [-4.290000000000001,4.35,8.6], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [-1.42,0,8.6], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [-1.42,4.35,8.6], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [1.450000000000001,0,8.6], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [1.450000000000001,4.35,8.6], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [4.3199999999999985,0,8.6], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [4.3199999999999985,4.35,8.6], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [7.1899999999999995,0,8.6], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [7.1899999999999995,4.35,8.6], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [10.06,0,8.6], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [10.06,4.35,8.6], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [12.930000000000001,0,8.6], size: [0.42,4.1,0.42], color: 'efece4', deg: 0 },
    { t: 'box', at: [12.930000000000001,4.35,8.6], size: [0.3,3.75,0.3], color: 'efece4', deg: 0 },
    { t: 'box', at: [0.1,4.1,7.55], size: [26.8,0.25,2.5], color: 'e4e0d6', deg: 0 },
    { t: 'box', at: [0.1,5.3,8.6], size: [26,0.1,0.1], color: 'efece4', deg: 0 },
    { t: 'box', at: [0.1,4.75,8.6], size: [26,0.06,0.06], color: 'efece4', deg: 0, near: 2 },
    { t: 'door', mass: 0, edge: 2, w: 1.5, h: 2.8 },
    { t: 'door', mass: 0, edge: 0, w: 1.5, h: 2.8 },
    {
      t: 'chimneys',
      at: [[-9,-2.4,14,1.2,0.9],[-3,2.4,14,1.2,0.9],[3,-2.4,14,1.2,0.9],[9,2.4,14,1.2,0.9]],
      color: '8f4c3c'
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
