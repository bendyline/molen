// Silent Wings Museum: The Silent Wings Museum in Lubbock, the old airport terminal: a yellow-brown brick control tower with a glazed cab and wing emblem above a curved white entrance canopy with the museum name, low brick wings and a metal hangar with a glass end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'silent_wings_museum',
  title: 'Silent Wings Museum',
  anchor: [-101.83173175,33.65762529],
  heading: -90,
  description: 'The Silent Wings Museum in Lubbock, the old airport terminal: a yellow-brown brick control tower with a glazed cab and wing emblem above a curved white entrance canopy with the museum name, low brick wings and a metal hangar with a glass end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b5713f', trim: 'e6e2da', roof: 'b8b4ac', base: '8c5a38', glass: '31454f', door: '3a4448', wall2: 'a9aeb1' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [3,7,22,30,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 2, h: 0.6 },
      base: { h: 0.5 },
      cornice: 'band',
      corniceColor: 'e6e2da',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-34.8,-35.8],[-9,-10.9],[-4,-6],[-10,6],[-22,-8],[-45,-22]] },
      h: 5.4,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 2 },
      cornice: 'band',
      corniceColor: 'e6e2da',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { ring: [[12,-9],[43,-33.5],[51.5,-25],[40,-13.5],[30,-2],[16,2]] },
      h: 5.4,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 2 },
      cornice: 'band',
      corniceColor: 'e6e2da',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [28.5,14.5,33,31,0] },
      h: 6.2,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 2, h: 0.6 },
      base: { h: 0.5 },
      cornice: 'band',
      corniceColor: 'e6e2da',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { ring: [[-51,-18.5],[-31.6,0.5],[-6,4],[-6,26],[-13,35],[-29,34],[-42,30],[-51,22],[-33,2]] },
      h: 8.6,
      floors: 1,
      slot: 'wall2',
      color: 'a9aeb1',
      face: 'blank',
      faces: { "4": { style: 'curtain', bay: 2 }, "5": { style: 'curtain', bay: 2 }, "6": { style: 'curtain', bay: 2 } },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [3,3.2,8.4,8.4,0] },
      h: 17,
      floors: [6,6,5],
      face: {
        style: 'slits',
        bay: 8,
        w: 1.4,
        h: 0.45,
        rows: { "0": 'blank', "1": { style: 'modern', n: 1, w: 1.4 }, "2": { style: 'modern', n: 1, w: 1.4 } }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [3,3.1999999999999997,7.199999999999999,7.2,0] },
      y: 17,
      h: 3.4,
      floors: 1,
      face: { style: 'curtain', bay: 1.7 },
      slot: 'trim',
      color: '8a9096',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [3,-4.8,12,7.6,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'slits', bay: 3, w: 1, h: 0.2 },
      base: { h: 0.5 },
      cornice: 'band',
      corniceColor: 'e6e2da',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [3,4.6,-10.6], size: [21,0.8,4.6], slot: 'trim' },
    { t: 'box', at: [-7,0,-12], size: [0.5,4.6,0.5], slot: 'wall' },
    { t: 'box', at: [-3,0,-12], size: [0.5,4.6,0.5], slot: 'wall' },
    { t: 'box', at: [3,0,-12], size: [0.5,4.6,0.5], slot: 'wall' },
    { t: 'box', at: [9,0,-12], size: [0.5,4.6,0.5], slot: 'wall' },
    { t: 'box', at: [13,0,-12], size: [0.5,4.6,0.5], slot: 'wall' },
    { t: 'box', near: 2, at: [11.2,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [10.18,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [9.16,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [8.139999999999999,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [7.119999999999999,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [6.1,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [4.059999999999999,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [3.039999999999999,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [2.0199999999999996,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [1,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [-0.02000000000000135,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [-2.0600000000000005,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [-3.080000000000002,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [-4.100000000000001,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [-5.120000000000001,6.2,-12.6], size: [0.7,1.3,0.14], slot: 'trim', color: 'dcdcd6' },
    { t: 'box', near: 2, at: [3,5.4,-12.6], size: [18,0.8,0.1], slot: 'trim', color: '7a8086' },
    { t: 'box', at: [3,0,-8.8], size: [7,3.6,0.2], slot: 'glass', color: '26363e' },
    { t: 'box', near: 1, at: [3,18,-0.65], size: [6,0.7,0.16], slot: 'trim', color: 'c8ccd0' },
    { t: 'box', near: 1, at: [3,17.5,-0.75], size: [1.4,1.9,0.16], slot: 'glass' }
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
