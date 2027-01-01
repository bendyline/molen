// Museum of Old Taiwan Tiles: A weathered two-storey Chiayi shophouse with a stepped pediment carrying the museum name, grilled timber windows upstairs, the wooden museum doorway on the left and a turquoise shopfront on the right.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_old_taiwan_tiles',
  title: 'Museum of Old Taiwan Tiles',
  anchor: [120.44600447,23.483383],
  heading: 66.801,
  description: 'A weathered two-storey Chiayi shophouse with a stepped pediment carrying the museum name, grilled timber windows upstairs, the wooden museum doorway on the left and a turquoise shopfront on the right.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'bdb5a4', trim: 'a49c8c', roof: '8c9498', base: '8a8478', glass: '39403f', door: '4a3020' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: { rect: [-0.15000000000000036,0,15.5,12.2,0] },
      h: 7.4,
      floors: 2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.05 }
    }
  ],
  parts: [
    { t: 'box', at: [7.75,6.9,0], size: [0.35,1.25,12.3], color: 'bdb5a4', deg: 0 },
    { t: 'box', at: [7.8,8.15,0], size: [0.5,0.18,12.5], color: 'a49c8c', deg: 0 },
    { t: 'box', at: [7.75,8.3,0.2], size: [0.35,0.75,6], color: 'bdb5a4', deg: 0 },
    { t: 'box', at: [7.8,9.05,0.2], size: [0.5,0.16,6.3], color: 'a49c8c', deg: 0 },
    { t: 'box', at: [7.75,9.2,0.2], size: [0.35,0.6,2.4], color: 'bdb5a4', deg: 0 },
    { t: 'box', at: [7.8,9.8,0.2], size: [0.5,0.16,2.7], color: 'a49c8c', deg: 0 },
    { t: 'box', at: [7.98,8.85,0.2], size: [0.06,0.65,0.65], color: '6e7678', deg: 0 },
    { t: 'box', at: [7.98,7.35,2.9], size: [0.06,0.5,0.48], color: '5b564c', deg: 0 },
    { t: 'box', at: [7.98,7.35,2.12], size: [0.06,0.5,0.48], color: '5b564c', deg: 0 },
    { t: 'box', at: [7.98,7.35,1.3399999999999999], size: [0.06,0.5,0.48], color: '5b564c', deg: 0 },
    { t: 'box', at: [7.98,7.35,0.56], size: [0.06,0.5,0.48], color: '5b564c', deg: 0 },
    { t: 'box', at: [7.98,7.35,-0.2200000000000002], size: [0.06,0.5,0.48], color: '5b564c', deg: 0 },
    { t: 'box', at: [7.98,7.35,-1.0000000000000004], size: [0.06,0.5,0.48], color: '5b564c', deg: 0 },
    { t: 'box', at: [7.98,7.35,-1.7799999999999998], size: [0.06,0.5,0.48], color: '5b564c', deg: 0 },
    { t: 'box', at: [7.98,7.35,-2.56], size: [0.06,0.5,0.48], color: '5b564c', deg: 0 },
    { t: 'box', at: [7.95,6.55,0], size: [0.55,0.25,12.4], color: 'a49c8c', deg: 0 },
    { t: 'box', at: [7.7,0,-6], size: [0.35,7,0.4], color: 'b0a897', deg: 0 },
    { t: 'box', at: [7.7,0,-2], size: [0.35,7,0.4], color: 'b0a897', deg: 0 },
    { t: 'box', at: [7.7,0,2], size: [0.35,7,0.4], color: 'b0a897', deg: 0 },
    { t: 'box', at: [7.7,0,6], size: [0.35,7,0.4], color: 'b0a897', deg: 0 },
    { t: 'box', at: [8,4.3,4], size: [0.2,1.9,3.2], color: '5a4536', deg: 0 },
    { t: 'box', at: [8.14,4.3999999999999995,2.8], size: [0.06,1.7,0.66], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.14,4.3999999999999995,3.6], size: [0.06,1.7,0.66], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.14,4.3999999999999995,4.4], size: [0.06,1.7,0.66], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.14,4.3999999999999995,5.2], size: [0.06,1.7,0.66], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.2,5.554,4], size: [0.06,0.08,3.2], color: '8a867c', deg: 0 },
    { t: 'box', at: [8,4.3,0], size: [0.2,1.9,3], color: '5a4536', deg: 0 },
    { t: 'box', at: [8.14,4.3999999999999995,-1.125], size: [0.06,1.7,0.61], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.14,4.3999999999999995,-0.375], size: [0.06,1.7,0.61], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.14,4.3999999999999995,0.375], size: [0.06,1.7,0.61], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.14,4.3999999999999995,1.125], size: [0.06,1.7,0.61], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.2,5.554,0], size: [0.06,0.08,3], color: '8a867c', deg: 0 },
    { t: 'box', at: [8,4.3,-4], size: [0.2,1.9,3.2], color: '5a4536', deg: 0 },
    { t: 'box', at: [8.14,4.3999999999999995,-5.199999999999999], size: [0.06,1.7,0.66], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.14,4.3999999999999995,-4.3999999999999995], size: [0.06,1.7,0.66], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.14,4.3999999999999995,-3.5999999999999996], size: [0.06,1.7,0.66], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.14,4.3999999999999995,-2.7999999999999994], size: [0.06,1.7,0.66], deg: 0, slot: 'glass' },
    { t: 'box', at: [8.2,5.554,-4], size: [0.06,0.08,3.2], color: '8a867c', deg: 0 },
    { t: 'box', at: [8.05,3.45,0], size: [1.1,0.18,12.3], color: '8a8478', deg: 0 },
    { t: 'box', at: [7.75,0,3], size: [0.25,3.3,5.4], color: '6a4730', deg: 0 },
    { t: 'box', at: [7.9,0,4.1], size: [0.1,2.5,1.4], color: '2c2420', deg: 0 },
    { t: 'box', at: [7.9,0,2], size: [0.1,2.5,1.6], color: '39302a', deg: 0 },
    { t: 'box', at: [7.92,2.6,3], size: [0.1,0.45,4.8], color: 'b98a50', deg: 0 },
    { t: 'box', at: [8.25,1.6,1], size: [0.12,2.4,0.4], color: '8e3430', deg: 0 },
    { t: 'box', at: [7.95,0,-5.4], size: [0.6,3.9,0.8], color: '62b8b4', deg: 0 },
    { t: 'box', at: [7.95,0,-0.9], size: [0.6,3.9,0.7], color: '62b8b4', deg: 0 },
    { t: 'box', at: [7.95,2.7,-3.15], size: [0.6,1.2,3.8], color: '62b8b4', deg: 0 },
    { t: 'box', at: [7.8,0,-3.15], size: [0.2,2.7,3.8], color: '3c3a38', deg: 0 },
    { t: 'box', at: [7.95,0.9,-3.15], size: [0.06,1.6,2.4], color: 'd8d8d0', deg: 0 },
    { t: 'box', at: [8.3,3,-3.15], size: [0.06,0.6,2.6], color: 'eef0ec', deg: 0 }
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
