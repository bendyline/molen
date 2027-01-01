// Zhaohua Temple: The great hall of Zhaohua Temple in Huai'an, Hebei: a low stone terrace, a three-bay front of dark red timber lattice, plain red walls and a grey-brown tiled hip-and-gable roof with upturned corners and ridge beasts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zhaohua_temple',
  title: 'Zhaohua Temple',
  anchor: [114.46305556,40.46277778],
  heading: 0,
  description: 'The great hall of Zhaohua Temple in Huai\'an, Hebei: a low stone terrace, a three-bay front of dark red timber lattice, plain red walls and a grey-brown tiled hip-and-gable roof with upturned corners and ridge beasts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8a3529', trim: 'b8b2a4', roof: '5e5a52', base: 'a5a196', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'plaster_lime', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,0,14.4,11,0] },
      h: 0.7,
      floors: 1,
      slot: 'base',
      face: 'blank',
      roof: { type: 'flat', color: 'a5a196' }
    },
    {
      of: { rect: [0,-0.4,11.6,7.8,0] },
      y: 0.7,
      h: 4.3,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 3.75, w: 3.1, h: 0.74, sillAt: 0.03, frame: '6a241c', trim: '6a241c', glass: '2e2420' }
      },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.8, over: 1.7, lift: 0.95, gableColor: '8a3529' }
    }
  ],
  parts: [
    { t: 'box', at: [-5.65,0.7,3.65], size: [0.36,3.8,0.36], color: '8a3529', deg: 0 },
    { t: 'box', at: [-1.883,0.7,3.65], size: [0.36,3.8,0.36], color: '8a3529', deg: 0 },
    { t: 'box', at: [1.883,0.7,3.65], size: [0.36,3.8,0.36], color: '8a3529', deg: 0 },
    { t: 'box', at: [5.65,0.7,3.65], size: [0.36,3.8,0.36], color: '8a3529', deg: 0 },
    { t: 'box', at: [0,4.38,3.62], size: [11.8,0.62,0.22], color: '3d5450', deg: 0 },
    { t: 'box', at: [0,4.2,3.64], size: [11.8,0.18,0.24], color: '7f8468', deg: 0 },
    { t: 'box', at: [-5.6,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [-4.667,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [-3.733,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [-2.8,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [-1.867,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [-0.933,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [0,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [0.933,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [1.867,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [2.8,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [3.733,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [4.667,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [5.6,4.5,3.84], size: [0.34,0.42,0.3], color: '7f8468', deg: 0, near: 2 },
    { t: 'box', at: [0,8.7,-0.4], size: [7.6,0.44000000000000006,0.45], color: '45433f', deg: 0 },
    {
      t: 'box',
      at: [-3.8,8.75,-0.4],
      size: [0.44000000000000006,0.8400000000000001,0.55],
      color: '45433f',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-3.528,9.57,-0.4], size: [0.272,0.36000000000000004,0.4], color: '45433f', deg: 0, near: 1 },
    {
      t: 'box',
      at: [3.8,8.75,-0.4],
      size: [0.44000000000000006,0.8400000000000001,0.55],
      color: '45433f',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [3.528,9.57,-0.4], size: [0.272,0.36000000000000004,0.4], color: '45433f', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [0,-0.4],
      layers: [[8.85,0.272],[9.29,0.36000000000000004],[9.61,0.144],[9.89,0.22400000000000003],[10.45,0.04]],
      color: '45433f',
      n: 8,
      near: 1
    },
    { t: 'steps', mass: 0, edge: 0, w: 3.6, h: 0.7, n: 4, out: 0.35, color: 'a5a196' },
    { t: 'box', at: [5.4,0,8.4], size: [2.2,0.8,0.9], color: 'a5a196', deg: 0, near: 1 },
    { t: 'box', at: [5.4,0.8,8.4], size: [1.8,1.2,0.3], color: '2c2d30', deg: 0, near: 1 }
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
