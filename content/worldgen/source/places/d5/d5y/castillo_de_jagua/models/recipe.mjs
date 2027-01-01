// Castillo de Jagua: The Castillo de Jagua: a pale coral-limestone fort with a curved battery, a raised square keep, a round domed sentry tower standing high over it and a timber drawbridge to the gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castillo_de_jagua',
  title: 'Castillo de Jagua',
  anchor: [-80.4642918,22.0645736],
  heading: 16,
  description: 'The Castillo de Jagua: a pale coral-limestone fort with a curved battery, a raised square keep, a round domed sentry tower standing high over it and a timber drawbridge to the gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 12,
  ground: false,
  tone: { wall: 'b7ab95', wall2: 'a89c86', trim: 'd2c8b2', roof: 'a85038', base: '8a806c', glass: '2a2c2c', door: '3c2c20' },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[-10.5,10.4],[-15.7,15.3],[-6.1,25.5],[-4.8,33.2],[3.2,29.8],[9.7,25.6],[15.3,20.8],[20.6,15.3],[25.3,8.7],[29.3,1.6],[30.2,-1.3],[20.5,0],[2.8,-18.8],[-20.4,0]]
      },
      h: 5.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      base: { h: 1.2, out: 0.7 },
      roof: { type: 'flat', parapet: 1.1, color: 'a2988a' }
    },
    {
      of: { ring: [[5,-15.5],[2.5,-17.5],[-13.5,-2],[2,14],[18,-1.5]] },
      y: 5.2,
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 4.4, w: 0.8, h: 0.3 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, color: 'a2988a', coping: 'd2c8b2' }
    },
    {
      of: { ring: [[-3.9,-34.1],[6.5,-44],[12.3,-37.6],[6.9,-32.6],[15.1,-24],[8.9,-18.5],[5.9,-21.9],[2.8,-18.8]] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      base: false,
      roof: { type: 'flat', parapet: 0.8, color: 'a2988a' }
    }
  ],
  parts: [
    {
      t: 'turned',
      slot: 'wall',
      at: [-5.5,2],
      layers: [[10.8,1.8199999999999998],[11.600000000000001,2.6],[17,2.6],[17.25,2.9899999999999998],[17.5,2.6]]
    },
    {
      t: 'turned',
      slot: 'trim',
      color: 'c9bfa8',
      at: [-5.5,2],
      layers: [[17.5,2.6],[19.19,1.9500000000000002],[20.1,0.08]]
    },
    { t: 'finial', at: [-5.5,2], y: 19.900000000000002, h: 0.8 },
    { near: 1, t: 'boxes', slot: 'trim', color: '2c2a28', at: [[-5.5,15.5,2,5.304,0.9,0.4],[-5.5,15.5,2,0.4,0.9,5.304]] },
    { t: 'turned', slot: 'wall', at: [-19.6,0], layers: [[5.4,0.84],[6.2,1.2],[7.2,1.2],[7.45,1.38],[7.7,1.2]] },
    {
      t: 'turned',
      slot: 'trim',
      color: 'c9bfa8',
      at: [-19.6,0],
      layers: [[7.7,1.2],[8.48,0.8999999999999999],[8.9,0.08]]
    },
    { t: 'finial', at: [-19.6,0], y: 8.7, h: 0.8 },
    { near: 1, t: 'boxes', slot: 'trim', color: '2c2a28', at: [[-19.6,5.7,0,2.448,0.9,0.4],[-19.6,5.7,0,0.4,0.9,2.448]] },
    { t: 'turned', slot: 'wall', at: [29,0], layers: [[5.4,0.84],[6.2,1.2],[7.2,1.2],[7.45,1.38],[7.7,1.2]] },
    { t: 'turned', slot: 'trim', color: 'c9bfa8', at: [29,0], layers: [[7.7,1.2],[8.48,0.8999999999999999],[8.9,0.08]] },
    { t: 'finial', at: [29,0], y: 8.7, h: 0.8 },
    { near: 1, t: 'boxes', slot: 'trim', color: '2c2a28', at: [[29,5.7,0,2.448,0.9,0.4],[29,5.7,0,0.4,0.9,2.448]] },
    { t: 'turned', slot: 'wall', at: [-4.6,32], layers: [[5.4,0.84],[6.2,1.2],[7.2,1.2],[7.45,1.38],[7.7,1.2]] },
    {
      t: 'turned',
      slot: 'trim',
      color: 'c9bfa8',
      at: [-4.6,32],
      layers: [[7.7,1.2],[8.48,0.8999999999999999],[8.9,0.08]]
    },
    { t: 'finial', at: [-4.6,32], y: 8.7, h: 0.8 },
    { near: 1, t: 'boxes', slot: 'trim', color: '2c2a28', at: [[-4.6,5.7,32,2.448,0.9,0.4],[-4.6,5.7,32,0.4,0.9,2.448]] },
    { t: 'gate', at: [-5.7,-9.7], deg: -44.5, w: 7, h: 12.4, thick: 1.6, arches: [{"x":0,"w":2.6,"h":8.6}] },
    { t: 'boxes', slot: 'trim', at: [[-6.3,12.4,-10.3,2.6,1.2,0.8,-44.5]] },
    { t: 'door', mass: 1, edge: 1, w: 2.4, h: 3.2, steps: 0, head: 'round', surround: 'arch', color: '3c2c20' },
    { t: 'boxes', slot: 'trim', color: '6a4c34', at: [[-10.4,5,-14.3,3,0.35,13,-44.5]] },
    {
      near: 1,
      t: 'rods',
      color: '5a4030',
      lines: [
        [[-7.73,6.2,-9.791500000000001],[-15.78,6.2,-17.991],0.09],
        [[-7.73,5.3,-9.791500000000001],[-7.73,6.2,-9.791500000000001],0.08],
        [[-9.34,5.3,-11.4314],[-9.34,6.2,-11.4314],0.08],
        [[-10.95,5.3,-13.0713],[-10.95,6.2,-13.0713],0.08],
        [[-12.56,5.3,-14.7112],[-12.56,6.2,-14.7112],0.08],
        [[-14.17,5.3,-16.3511],[-14.17,6.2,-16.3511],0.08],
        [[-15.78,5.3,-17.991],[-15.78,6.2,-17.991],0.08],
        [[-7.66,9.8,-9.7202],[-11.23,5.4,-13.3565],0.06],
        [[-5.77,6.2,-11.7215],[-13.819999999999999,6.2,-19.921],0.09],
        [[-5.77,5.3,-11.7215],[-5.77,6.2,-11.7215],0.08],
        [[-7.379999999999999,5.3,-13.3614],[-7.379999999999999,6.2,-13.3614],0.08],
        [[-8.989999999999998,5.3,-15.0013],[-8.989999999999998,6.2,-15.0013],0.08],
        [[-10.6,5.3,-16.6412],[-10.6,6.2,-16.6412],0.08],
        [[-12.209999999999999,5.3,-18.2811],[-12.209999999999999,6.2,-18.2811],0.08],
        [[-13.819999999999999,5.3,-19.921],[-13.819999999999999,6.2,-19.921],0.08],
        [[-5.700000000000001,9.8,-11.6502],[-9.27,5.4,-15.2865],0.06]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'a85038', at: [[13.2,8.6,6.4,11,0.3,3.2,-44.5]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6a4c34',
      at: [[10.2,5.2,10.6,0.2,3.4,0.2],[12.1,5.2,8.73,0.2,3.4,0.2],[14,5.2,6.859999999999999,0.2,3.4,0.2],[15.899999999999999,5.2,4.989999999999999,0.2,3.4,0.2],[17.799999999999997,5.2,3.119999999999999,0.2,3.4,0.2]]
    },
    { t: 'flag', at: [2,-2], y: 10.8, h: 7 }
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
