// Old Man House: Old Man House, the great winter longhouse of the Suquamish on Agate Pass, reconstructed as one shed-roofed hall of split cedar planks along the beach.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_man_house',
  title: 'Old Man House',
  anchor: [-122.5577,47.72425271],
  heading: -31,
  description: 'Old Man House, the great winter longhouse of the Suquamish on Agate Pass, reconstructed as one shed-roofed hall of split cedar planks along the beach.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8c7662', trim: '766150', roof: '7e6c5c', base: '7a6654', door: '2b231d', glass: '2b231d' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_plain', roof: 'wood_vertical', base: 'wood_painted_lap', door: 'wood_plain' },
  masses: [
    {
      of: { rect: [0,0,189,16,0] },
      y: -0.9,
      h: 4,
      floors: [0.9,0.78,0.78,0.78,0.76],
      face: 'blank',
      courses: true,
      courseColor: '74604f',
      pilasters: { bay: 3.9, w: 0.26, d: 0.3, y: 0, under: -0.3, caps: false, color: '6d5949', edges: [0,2] },
      roof: { type: 'shed', down: -90, rise: 2.3, over: 0.8, trim: '6d5949' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, x: 13.5, y: 0.9, w: 1.5, h: 2.1, color: '2b231d', lights: [1,1], surround: 'none' },
    { t: 'door', mass: 0, edge: 0, x: 40.5, y: 0.9, w: 1.5, h: 2.1, color: '2b231d', lights: [1,1], surround: 'none' },
    { t: 'door', mass: 0, edge: 0, x: 67.5, y: 0.9, w: 1.5, h: 2.1, color: '2b231d', lights: [1,1], surround: 'none' },
    { t: 'door', mass: 0, edge: 0, x: 94.5, y: 0.9, w: 1.5, h: 2.1, color: '2b231d', lights: [1,1], surround: 'none' },
    { t: 'door', mass: 0, edge: 0, x: 121.5, y: 0.9, w: 1.5, h: 2.1, color: '2b231d', lights: [1,1], surround: 'none' },
    { t: 'door', mass: 0, edge: 0, x: 148.5, y: 0.9, w: 1.5, h: 2.1, color: '2b231d', lights: [1,1], surround: 'none' },
    { t: 'door', mass: 0, edge: 0, x: 175.5, y: 0.9, w: 1.5, h: 2.1, color: '2b231d', lights: [1,1], surround: 'none' },
    { t: 'door', mass: 0, edge: 2, x: 40.5, y: 0.9, w: 1.3, h: 1.9, color: '2b231d', lights: [1,1], surround: 'none' },
    { t: 'door', mass: 0, edge: 2, x: 94.5, y: 0.9, w: 1.3, h: 1.9, color: '2b231d', lights: [1,1], surround: 'none' },
    { t: 'door', mass: 0, edge: 2, x: 148.5, y: 0.9, w: 1.3, h: 1.9, color: '2b231d', lights: [1,1], surround: 'none' },
    { t: 'box', at: [-67,4.55,0.6], size: [2.6,0.35,1.5], slot: 'roof', color: '5f5045', deg: 0 },
    { t: 'box', at: [-40,4.55,0.6], size: [2.6,0.35,1.5], slot: 'roof', color: '5f5045', deg: 0 },
    { t: 'box', at: [-13,4.55,0.6], size: [2.6,0.35,1.5], slot: 'roof', color: '5f5045', deg: 0 },
    { t: 'box', at: [13,4.55,0.6], size: [2.6,0.35,1.5], slot: 'roof', color: '5f5045', deg: 0 },
    { t: 'box', at: [40,4.55,0.6], size: [2.6,0.35,1.5], slot: 'roof', color: '5f5045', deg: 0 },
    { t: 'box', at: [67,4.55,0.6], size: [2.6,0.35,1.5], slot: 'roof', color: '5f5045', deg: 0 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '857161',
      faces: [
        [[-90.35,3.24,-8.7],[-90.35,5.74,8.7],[-89.65,5.74,8.7],[-89.65,3.24,-8.7]],
        [[-84.35,3.24,-8.7],[-84.35,5.74,8.7],[-83.65,5.74,8.7],[-83.65,3.24,-8.7]],
        [[-78.35,3.24,-8.7],[-78.35,5.74,8.7],[-77.65,5.74,8.7],[-77.65,3.24,-8.7]],
        [[-72.35,3.24,-8.7],[-72.35,5.74,8.7],[-71.65,5.74,8.7],[-71.65,3.24,-8.7]],
        [[-66.35,3.24,-8.7],[-66.35,5.74,8.7],[-65.65,5.74,8.7],[-65.65,3.24,-8.7]],
        [[-60.35,3.24,-8.7],[-60.35,5.74,8.7],[-59.65,5.74,8.7],[-59.65,3.24,-8.7]],
        [[-54.35,3.24,-8.7],[-54.35,5.74,8.7],[-53.65,5.74,8.7],[-53.65,3.24,-8.7]],
        [[-48.35,3.24,-8.7],[-48.35,5.74,8.7],[-47.65,5.74,8.7],[-47.65,3.24,-8.7]],
        [[-42.35,3.24,-8.7],[-42.35,5.74,8.7],[-41.65,5.74,8.7],[-41.65,3.24,-8.7]],
        [[-36.35,3.24,-8.7],[-36.35,5.74,8.7],[-35.65,5.74,8.7],[-35.65,3.24,-8.7]],
        [[-30.35,3.24,-8.7],[-30.35,5.74,8.7],[-29.65,5.74,8.7],[-29.65,3.24,-8.7]],
        [[-24.35,3.24,-8.7],[-24.35,5.74,8.7],[-23.65,5.74,8.7],[-23.65,3.24,-8.7]],
        [[-18.35,3.24,-8.7],[-18.35,5.74,8.7],[-17.65,5.74,8.7],[-17.65,3.24,-8.7]],
        [[-12.35,3.24,-8.7],[-12.35,5.74,8.7],[-11.65,5.74,8.7],[-11.65,3.24,-8.7]],
        [[-6.35,3.24,-8.7],[-6.35,5.74,8.7],[-5.65,5.74,8.7],[-5.65,3.24,-8.7]],
        [[-0.35,3.24,-8.7],[-0.35,5.74,8.7],[0.35,5.74,8.7],[0.35,3.24,-8.7]],
        [[5.65,3.24,-8.7],[5.65,5.74,8.7],[6.35,5.74,8.7],[6.35,3.24,-8.7]],
        [[11.65,3.24,-8.7],[11.65,5.74,8.7],[12.35,5.74,8.7],[12.35,3.24,-8.7]],
        [[17.65,3.24,-8.7],[17.65,5.74,8.7],[18.35,5.74,8.7],[18.35,3.24,-8.7]],
        [[23.65,3.24,-8.7],[23.65,5.74,8.7],[24.35,5.74,8.7],[24.35,3.24,-8.7]],
        [[29.65,3.24,-8.7],[29.65,5.74,8.7],[30.35,5.74,8.7],[30.35,3.24,-8.7]],
        [[35.65,3.24,-8.7],[35.65,5.74,8.7],[36.35,5.74,8.7],[36.35,3.24,-8.7]],
        [[41.65,3.24,-8.7],[41.65,5.74,8.7],[42.35,5.74,8.7],[42.35,3.24,-8.7]],
        [[47.65,3.24,-8.7],[47.65,5.74,8.7],[48.35,5.74,8.7],[48.35,3.24,-8.7]],
        [[53.65,3.24,-8.7],[53.65,5.74,8.7],[54.35,5.74,8.7],[54.35,3.24,-8.7]],
        [[59.65,3.24,-8.7],[59.65,5.74,8.7],[60.35,5.74,8.7],[60.35,3.24,-8.7]],
        [[65.65,3.24,-8.7],[65.65,5.74,8.7],[66.35,5.74,8.7],[66.35,3.24,-8.7]],
        [[71.65,3.24,-8.7],[71.65,5.74,8.7],[72.35,5.74,8.7],[72.35,3.24,-8.7]],
        [[77.65,3.24,-8.7],[77.65,5.74,8.7],[78.35,5.74,8.7],[78.35,3.24,-8.7]],
        [[83.65,3.24,-8.7],[83.65,5.74,8.7],[84.35,5.74,8.7],[84.35,3.24,-8.7]],
        [[89.65,3.24,-8.7],[89.65,5.74,8.7],[90.35,5.74,8.7],[90.35,3.24,-8.7]]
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
