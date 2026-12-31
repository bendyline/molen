// St. Joseph the Worker Chapel, Victorias: The chapel of St Joseph the Worker in Victorias: a low modern concrete church with lattice side walls and a flat projecting roof, a tall end wall covered in a blue and ochre mosaic mural between white piers, and an open white bell tower with a cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_joseph_the_worker_chapel_victorias',
  title: 'St. Joseph the Worker Chapel, Victorias',
  anchor: [123.06647,10.878981],
  heading: 25,
  description: 'The chapel of St Joseph the Worker in Victorias: a low modern concrete church with lattice side walls and a flat projecting roof, a tall end wall covered in a blue and ochre mosaic mural between white piers, and an open white bell tower with a cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'c9c4b4', trim: 'ecebe4', roof: 'b8b6ac', base: '8a867a', glass: '2a2c2c', door: '4a3424' },
  mat: { wall: 'concrete_plain', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-0.4,-2,19,33,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'slits', bay: 2.2, w: 1.8, h: 0.75, sillAt: 0.12, surround: 'flat', frame: 'ecebe4' },
      base: { h: 0.4 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    { of: { rect: [-0.4,17,16.4,4.4,0] }, h: 10, floors: 1, face: 'blank', base: false, roof: { type: 'flat' }, y: 0.02 }
  ],
  parts: [
    { t: 'box', at: [-0.4,5.4,-2], size: [23,0.5,37.4], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,10,17.4], size: [21.4,0.45,6.8], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,0.8,19.24], size: [16,9,0.08], color: '3f6f9c', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,5.2,19.29], size: [16,0.7,0.05], color: 'b88a4a', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,0.8,19.29], size: [16,0.8,0.05], color: 'c9c0a4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-6.9,1.8,19.34], size: [0.85,1.5,0.05], color: 'ece4d0', slot: 'trim', deg: 0 },
    { t: 'box', at: [-6.9,3.35,19.34], size: [0.45,0.45,0.05], color: 'c49a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [-5.8,1.8,19.34], size: [0.85,1.5,0.05], color: 'b88a4a', slot: 'trim', deg: 0 },
    { t: 'box', at: [-5.8,3.35,19.34], size: [0.45,0.45,0.05], color: 'c49a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [-4.7,1.8,19.34], size: [0.85,1.5,0.05], color: '8aa4b4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-4.7,3.35,19.34], size: [0.45,0.45,0.05], color: 'c49a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [-2.6,1.8,19.34], size: [0.85,1.5,0.05], color: 'a85a3c', slot: 'trim', deg: 0 },
    { t: 'box', at: [-2.6,3.35,19.34], size: [0.45,0.45,0.05], color: 'c49a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [-1.5,1.8,19.34], size: [0.85,1.5,0.05], color: 'ece4d0', slot: 'trim', deg: 0 },
    { t: 'box', at: [-1.5,3.35,19.34], size: [0.45,0.45,0.05], color: 'c49a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [0.7,1.8,19.34], size: [0.85,1.5,0.05], color: 'b88a4a', slot: 'trim', deg: 0 },
    { t: 'box', at: [0.7,3.35,19.34], size: [0.45,0.45,0.05], color: 'c49a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.8,1.8,19.34], size: [0.85,1.5,0.05], color: '8aa4b4', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.8,3.35,19.34], size: [0.45,0.45,0.05], color: 'c49a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [3.9,1.8,19.34], size: [0.85,1.5,0.05], color: 'a85a3c', slot: 'trim', deg: 0 },
    { t: 'box', at: [3.9,3.35,19.34], size: [0.45,0.45,0.05], color: 'c49a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [5,1.8,19.34], size: [0.85,1.5,0.05], color: 'ece4d0', slot: 'trim', deg: 0 },
    { t: 'box', at: [5,3.35,19.34], size: [0.45,0.45,0.05], color: 'c49a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [6.1,1.8,19.34], size: [0.85,1.5,0.05], color: 'b88a4a', slot: 'trim', deg: 0 },
    { t: 'box', at: [6.1,3.35,19.34], size: [0.45,0.45,0.05], color: 'c49a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,2.3,19.34], size: [0.85,1.5,0.05], color: 'f4f0e4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,3.8499999999999996,19.34], size: [0.45,0.45,0.05], color: 'c49a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [-6.6,6.3,19.3], size: [1.5,1.6,0.04], color: '6a9a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [-4.8,6.8999999999999995,19.3], size: [1.5,1.6,0.04], color: 'b88a4a', slot: 'trim', deg: 0 },
    { t: 'box', at: [-2.4,6.3,19.3], size: [1.5,1.6,0.04], color: '8a5a48', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.6,6.8999999999999995,19.3], size: [1.5,1.6,0.04], color: '6a9a78', slot: 'trim', deg: 0 },
    { t: 'box', at: [4,6.3,19.3], size: [1.5,1.6,0.04], color: 'b88a4a', slot: 'trim', deg: 0 },
    { t: 'box', at: [5.8,6.8999999999999995,19.3], size: [1.5,1.6,0.04], color: '8a5a48', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,6,19.31], size: [0.9,3.4,0.05], color: 'ece4d0', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,8,19.32], size: [4.4,0.9,0.04], color: 'a85a3c', slot: 'trim', deg: 0 },
    { t: 'box', at: [-8.6,0,19.6], size: [0.8,10,0.8], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.6,0,19.6], size: [0.8,10,0.8], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [2.8,0,19.6], size: [0.8,10,0.8], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [7.8,0,19.6], size: [0.8,10,0.8], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,0.4,-18.56], size: [15,3.6,0.1], color: '32302c', slot: 'glass', deg: 0 },
    { t: 'box', at: [-0.4,5.9,-17.4], size: [17,3,2.4], color: '8c8a7c', slot: 'wall', deg: 0 },
    { t: 'box', at: [-8.2,6.3,-18.63], size: [1.1,1.8,0.04], color: '7a8a86', slot: 'trim', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-6.639999999999999,6.55,-18.63],
      size: [1.1,1.8,0.04],
      color: '9a8a70',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-5.079999999999999,6.8,-18.63],
      size: [1.1,1.8,0.04],
      color: '6e6a62',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-3.5199999999999996,6.3,-18.63],
      size: [1.1,1.8,0.04],
      color: '7a8a86',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-1.959999999999999,6.55,-18.63],
      size: [1.1,1.8,0.04],
      color: '9a8a70',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-0.3999999999999986,6.8,-18.63],
      size: [1.1,1.8,0.04],
      color: '6e6a62',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [1.1600000000000001,6.3,-18.63],
      size: [1.1,1.8,0.04],
      color: '7a8a86',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [2.7200000000000006,6.55,-18.63],
      size: [1.1,1.8,0.04],
      color: '9a8a70',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [4.280000000000001,6.8,-18.63],
      size: [1.1,1.8,0.04],
      color: '6e6a62',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [5.840000000000002,6.3,-18.63],
      size: [1.1,1.8,0.04],
      color: '7a8a86',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [7.400000000000002,6.55,-18.63],
      size: [1.1,1.8,0.04],
      color: '9a8a70',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-0.4,8.9,-17.4], size: [17.6,0.3,3], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-7,0,-19.6], size: [0.6,5.4,0.6], color: 'c9c4b4', slot: 'wall', deg: 0 },
    { t: 'box', at: [-3,0,-19.6], size: [0.6,5.4,0.6], color: 'c9c4b4', slot: 'wall', deg: 0 },
    { t: 'box', at: [2,0,-19.6], size: [0.6,5.4,0.6], color: 'c9c4b4', slot: 'wall', deg: 0 },
    { t: 'box', at: [6,0,-19.6], size: [0.6,5.4,0.6], color: 'c9c4b4', slot: 'wall', deg: 0 },
    { t: 'box', at: [-2.6,5.4,11.4], size: [0.5,17,0.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.8,5.4,11.4], size: [0.5,17,0.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-2.6,5.4,15.4], size: [0.5,17,0.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.8,5.4,15.4], size: [0.5,17,0.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,12,11.4], size: [4.9,0.3,0.55], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,12,15.4], size: [4.9,0.3,0.55], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-2.6,12,13.4], size: [0.55,0.3,3.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.8,12,13.4], size: [0.55,0.3,3.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,14.6,11.4], size: [4.9,0.3,0.55], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,14.6,15.4], size: [4.9,0.3,0.55], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-2.6,14.6,13.4], size: [0.55,0.3,3.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.8,14.6,13.4], size: [0.55,0.3,3.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,17.2,11.4], size: [4.9,0.3,0.55], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,17.2,15.4], size: [4.9,0.3,0.55], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-2.6,17.2,13.4], size: [0.55,0.3,3.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.8,17.2,13.4], size: [0.55,0.3,3.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,19.8,11.4], size: [4.9,0.3,0.55], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,19.8,15.4], size: [4.9,0.3,0.55], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-2.6,19.8,13.4], size: [0.55,0.3,3.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.8,19.8,13.4], size: [0.55,0.3,3.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,22.1,11.4], size: [4.9,0.3,0.55], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,22.1,15.4], size: [4.9,0.3,0.55], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-2.6,22.1,13.4], size: [0.55,0.3,3.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [1.8,22.1,13.4], size: [0.55,0.3,3.5], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-1.1,12,15.45], size: [0.22,10.4,0.22], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [0.3,12,15.45], size: [0.22,10.4,0.22], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,22.4,13.4], size: [1.6,4,1.6], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,26.4,13.4], size: [0.4,3.6,0.4], color: 'ecebe4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-0.4,28.3,13.4], size: [2.2,0.4,0.4], color: 'ecebe4', slot: 'trim', deg: 0 }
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
