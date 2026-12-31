// Jidu Temple: The great hall of the Jidu Temple in Jiyuan: a low stone terrace, a five-bay front of weathered red columns and lattice doors with a blue name board, and a broad yellow-brown tiled hip-and-gable roof with a tall finial on the ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jidu_temple',
  title: 'Jidu Temple',
  anchor: [112.5765218,35.1087208],
  heading: 13,
  description: 'The great hall of the Jidu Temple in Jiyuan: a low stone terrace, a five-bay front of weathered red columns and lattice doors with a blue name board, and a broad yellow-brown tiled hip-and-gable roof with a tall finial on the ridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8f8a80', trim: 'b8b2a4', roof: 'b98b52', base: 'a19b8f', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,0.5,18.4,13,0] },
      h: 0.8,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: 'a19b8f' }
    },
    {
      of: { rect: [0,-0.2,15,9.2,0] },
      y: 0.8,
      h: 5,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 3, w: 2.5, h: 0.72, sillAt: 0.03, frame: '7c3428', trim: '7c3428', glass: '2e2420' } },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.6, over: 1.8, lift: 0.8, gableColor: '7c3428' }
    }
  ],
  parts: [
    { t: 'box', at: [-7.35,0.8,4.65], size: [0.4,4.4,0.4], color: '7c3428', deg: 0 },
    { t: 'box', at: [-4.41,0.8,4.65], size: [0.4,4.4,0.4], color: '7c3428', deg: 0 },
    { t: 'box', at: [-1.47,0.8,4.65], size: [0.4,4.4,0.4], color: '7c3428', deg: 0 },
    { t: 'box', at: [1.47,0.8,4.65], size: [0.4,4.4,0.4], color: '7c3428', deg: 0 },
    { t: 'box', at: [4.41,0.8,4.65], size: [0.4,4.4,0.4], color: '7c3428', deg: 0 },
    { t: 'box', at: [7.35,0.8,4.65], size: [0.4,4.4,0.4], color: '7c3428', deg: 0 },
    { t: 'box', at: [0,5.18,4.52], size: [15.2,0.62,0.22], color: '5b4a3a', deg: 0 },
    { t: 'box', at: [0,5,4.54], size: [15.2,0.18,0.24], color: '8c7a58', deg: 0 },
    { t: 'box', at: [-7.3,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [-6.177,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [-5.054,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [-3.931,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [-2.808,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [-1.685,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [-0.562,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [0.562,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [1.685,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [2.808,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [3.931,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [5.054,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [6.177,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [7.3,5.3,4.74], size: [0.34,0.42,0.3], color: '8c7a58', deg: 0, near: 2 },
    { t: 'box', at: [0,1,4.52], size: [2.4,3,0.1], color: '201714', deg: 0 },
    { t: 'box', at: [0,4.35,5.05], size: [2.6,0.85,0.12], color: '27447c', deg: 0, near: 1 },
    { t: 'box', at: [0,4.6,5.13], size: [1.8,0.35,0.06], color: 'c9a33c', deg: 0, near: 1 },
    { t: 'box', at: [-6.9,1,5.7], size: [0.5,2.6,0.5], color: 'b02b20', deg: 0, near: 1 },
    { t: 'box', at: [6.9,1,5.7], size: [0.5,2.6,0.5], color: 'b02b20', deg: 0, near: 1 },
    { t: 'box', at: [0,10.2,-0.2], size: [9.4,0.6875,0.45], color: '75603c', deg: 0 },
    { t: 'box', at: [-4.7,10.25,-0.2], size: [0.6875,1.3125,0.55], color: '75603c', deg: 0, near: 1 },
    { t: 'box', at: [-4.275,11.475,-0.2], size: [0.42500000000000004,0.5625,0.4], color: '75603c', deg: 0, near: 1 },
    { t: 'box', at: [4.7,10.25,-0.2], size: [0.6875,1.3125,0.55], color: '75603c', deg: 0, near: 1 },
    { t: 'box', at: [4.275,11.475,-0.2], size: [0.42500000000000004,0.5625,0.4], color: '75603c', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [0,-0.2],
      layers: [[10.35,0.42500000000000004],[11.0375,0.5625],[11.5375,0.22499999999999998],[11.975,0.35000000000000003],[12.85,0.04]],
      color: '6f7a5c',
      n: 8
    },
    { t: 'steps', mass: 0, edge: 0, w: 4.4, h: 0.8, n: 5, out: 0.4, color: 'a19b8f' },
    {
      t: 'turned',
      at: [0,9.5],
      layers: [[0,0.5],[0.5,0.9],[1.3,0.8],[1.7,0.95],[1.9,0.2]],
      color: '4f4a40',
      n: 8,
      near: 1
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
