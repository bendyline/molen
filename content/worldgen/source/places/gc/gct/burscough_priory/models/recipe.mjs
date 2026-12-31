// Burscough Priory: The ruins of Burscough Priory: two tall broken piers of weathered buff sandstone, clustered with shafts and projecting ledges, with the stumps of the arches springing from their tops.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'burscough_priory',
  title: 'Burscough Priory',
  anchor: [-2.8562851,53.5830359],
  heading: 127,
  description: 'The ruins of Burscough Priory: two tall broken piers of weathered buff sandstone, clustered with shafts and projecting ledges, with the stumps of the arches springing from their tops.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a39a86', trim: 'b3a88f', base: '8c8474', roof: '8c8474' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', base: 'stone_sandstone', roof: 'stone_drywall' },
  masses: [],
  parts: [
    { t: 'box', at: [-4.6,0,0], size: [3.4,0.5,2.8], slot: 'wall', color: '8c8474', deg: 0 },
    { t: 'box', at: [-4.5,0.5,0], size: [2.7,4.6,2.1], slot: 'wall', color: 'a39a86', deg: 0 },
    { t: 'box', at: [-4.4,5.1,0], size: [2.5,1.6,1.9], slot: 'wall', color: 'b3a88f', deg: 0 },
    { t: 'box', at: [-4.3,6.7,0], size: [2.1,0.9,1.75], slot: 'wall', color: 'a39a86', deg: 0 },
    { t: 'box', at: [-4.05,7.6,0], size: [1.5,0.55,1.55], slot: 'wall', color: 'b3a88f', deg: 0 },
    { t: 'box', at: [-3.8,8.15,0], size: [0.8,0.45,1.1], slot: 'wall', color: 'a39a86', deg: 0 },
    { t: 'box', at: [-6.1,0,0.2], size: [1,1.9,1.6], slot: 'wall', color: 'a39a86', deg: 0 },
    { t: 'box', at: [-6.6,0,0.3], size: [0.8,0.9,1.4], slot: 'wall', color: '8c8474', deg: 0 },
    {
      t: 'turned',
      at: [-3.1,0.75],
      n: 8,
      slot: 'trim',
      color: 'b3a88f',
      layers: [[0.5,0.42000000000000004],[1,0.42000000000000004],[1.2,0.28],[5,0.28],[5.3,0.406],[5.6,0.406]]
    },
    {
      t: 'turned',
      at: [-3.1,-0.75],
      n: 8,
      slot: 'trim',
      color: 'b3a88f',
      layers: [[0.5,0.42000000000000004],[1,0.42000000000000004],[1.2,0.28],[5,0.28],[5.3,0.406],[5.6,0.406]]
    },
    {
      t: 'turned',
      at: [-4.3,1.1],
      n: 8,
      slot: 'trim',
      color: 'b3a88f',
      layers: [[0.5,0.30000000000000004],[1,0.30000000000000004],[1.2,0.2],[5,0.2],[5.3,0.29],[5.6,0.29]]
    },
    { t: 'box', at: [-3.05,5.55,0], size: [0.9,0.5,2.1], slot: 'wall', color: 'b3a88f', deg: 0 },
    { t: 'box', at: [-2.8,6.05,0], size: [0.7,0.55,1.7], slot: 'wall', color: 'a39a86', deg: 0 },
    { t: 'box', at: [3.9,0,0], size: [3.3,0.5,3], slot: 'wall', color: '8c8474', deg: 0 },
    { t: 'box', at: [3.9,0.5,0], size: [2.6,3.6,2.3], slot: 'wall', color: 'a39a86', deg: 0 },
    { t: 'box', at: [4,4.1,0], size: [2.2,2.6,2.1], slot: 'wall', color: 'b3a88f', deg: 0 },
    { t: 'box', at: [3.9,6.7,0], size: [2.35,2,2], slot: 'wall', color: 'a39a86', deg: 0 },
    { t: 'box', at: [3.55,8.7,0], size: [2.8,0.9,1.9], slot: 'wall', color: 'b3a88f', deg: 0 },
    { t: 'box', at: [3.9,9.6,0], size: [2.3,0.7,1.7], slot: 'wall', color: 'a39a86', deg: 0 },
    { t: 'box', at: [4.35,10.3,0], size: [1.1,0.55,1.4], slot: 'wall', color: 'b3a88f', deg: 0 },
    { t: 'box', at: [2.3,8,0], size: [0.9,0.6,1.8], slot: 'wall', color: 'a39a86', deg: 0 },
    { t: 'box', at: [2.65,7.4,0], size: [0.8,0.6,1.8], slot: 'wall', color: 'b3a88f', deg: 0 },
    { t: 'box', at: [-4.9,7.6,0.3], size: [0.5,0.5,0.7], slot: 'wall', color: 'b3a88f', deg: 0, near: 1 },
    { t: 'box', at: [-3.55,7.6,-0.3], size: [0.4,0.35,0.6], slot: 'wall', color: '8c8474', deg: 0, near: 1 },
    { t: 'box', at: [-4.5,8.15,0.4], size: [0.45,0.65,0.5], slot: 'wall', color: 'b3a88f', deg: 0, near: 1 },
    { t: 'box', at: [3,9.6,0.3], size: [0.5,0.45,0.6], slot: 'wall', color: '8c8474', deg: 0, near: 1 },
    { t: 'box', at: [4.9,9.6,-0.2], size: [0.45,0.75,0.7], slot: 'wall', color: 'b3a88f', deg: 0, near: 1 },
    { t: 'box', at: [3.8,10.3,0.2], size: [0.4,0.6,0.6], slot: 'wall', color: '8c8474', deg: 0, near: 1 },
    { t: 'box', at: [5.2,8.7,0.1], size: [0.5,0.5,1], slot: 'wall', color: 'b3a88f', deg: 0, near: 1 },
    { t: 'box', at: [2.2,8.6,0.2], size: [0.4,0.45,0.8], slot: 'wall', color: '8c8474', deg: 0, near: 1 },
    { t: 'box', at: [-5.6,1.9,0.5], size: [0.5,0.45,0.8], slot: 'wall', color: 'b3a88f', deg: 0, near: 1 },
    { t: 'box', at: [2.45,0,0], size: [0.8,2.3,2], slot: 'wall', color: 'b3a88f', deg: 0 },
    {
      t: 'turned',
      at: [2.3,0.8],
      n: 8,
      slot: 'trim',
      color: 'b3a88f',
      layers: [[2.3,0.375],[2.8,0.375],[3,0.25],[5.8999999999999995,0.25],[6.199999999999999,0.3625],[6.499999999999999,0.3625]]
    },
    {
      t: 'turned',
      at: [2.3,-0.8],
      n: 8,
      slot: 'trim',
      color: 'b3a88f',
      layers: [[2.3,0.375],[2.8,0.375],[3,0.25],[5.8999999999999995,0.25],[6.199999999999999,0.3625],[6.499999999999999,0.3625]]
    },
    {
      t: 'turned',
      at: [4.6,1.2],
      n: 8,
      slot: 'trim',
      color: 'b3a88f',
      layers: [[0.5,0.33],[1,0.33],[1.2,0.22],[5.8,0.22],[6.1,0.319],[6.3999999999999995,0.319]]
    },
    { t: 'box', at: [2.4,6.4,0], size: [0.9,0.35,2.2], slot: 'wall', color: 'b3a88f', deg: 0 },
    { t: 'box', at: [5.3,4.3,0], size: [0.5,0.35,2.3], slot: 'wall', color: 'b3a88f', deg: 0 },
    {
      t: 'rock',
      at: [-6.9,1.6],
      w: 1.4,
      d: 1.1199999999999999,
      h: 0.5599999999999999,
      shape: 'boulder',
      color: 'a39a86',
      seed: -12
    },
    { t: 'rock', at: [-6,1.9], w: 1, d: 0.8, h: 0.4, shape: 'boulder', color: 'a39a86', seed: -9 },
    { t: 'rock', at: [5.8,1.5], w: 1.2, d: 0.96, h: 0.48, shape: 'boulder', color: 'a39a86', seed: 26 }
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
