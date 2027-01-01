// Philips Natuurkundig Laboratorium: The former Philips Physics Laboratory, now NatLab: flat-roofed yellow-brown brick wings in a comb plan, with a taller windowless front block with narrow slits, a brick chimney and a glazed ground floor with a terrace canopy on Kastanjelaan.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'philips_natuurkundig_laboratorium',
  title: 'Philips Natuurkundig Laboratorium',
  anchor: [5.4544852,51.4462426],
  heading: -0.48892,
  description: 'The former Philips Physics Laboratory, now NatLab: flat-roofed yellow-brown brick wings in a comb plan, with a taller windowless front block with narrow slits, a brick chimney and a glazed ground floor with a terrace canopy on Kastanjelaan.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a98560', trim: 'd9d3c4', roof: '67625c', base: '6e5a48', glass: '34414a' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [0.5,35.75,53,18.5,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    },
    {
      of: { rect: [-17.5,43,19,22,0] },
      h: 13.5,
      floors: 1,
      face: { style: 'slits', bay: 2.6, w: 0.8, h: 0.7 },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.7, color: '67625c' }
    },
    {
      of: { rect: [48.5,36.5,43,19,0] },
      h: 8.4,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    },
    {
      of: { rect: [18.3,49,15.4,10,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    },
    {
      of: { rect: [-31.4,-8,10.2,100,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    },
    {
      of: { rect: [-44,-46.25,15,14.900000000000006,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    },
    {
      of: { rect: [-44.05,-19.85,15.100000000000001,14.9,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    },
    {
      of: { rect: [-44.05,7.5,15.100000000000001,15,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    },
    {
      of: { rect: [22.05,-17.55,8.899999999999999,88.30000000000001,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    },
    {
      of: { rect: [10.600000000000001,-51.65,14.000000000000002,12.700000000000003,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    },
    {
      of: { rect: [10.600000000000001,-30.5,14.000000000000002,13,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    },
    {
      of: { rect: [10.600000000000001,-9.45,14.000000000000002,12.9,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    },
    {
      of: { rect: [10.600000000000001,11.700000000000001,14.000000000000002,12.8,0] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 3.6, w: 2.4, h: 0.55, frame: 'e8e6e0' },
      base: { h: 0.6, out: 0.08, color: '6e5a48' },
      cornice: 'band',
      corniceColor: 'd9d3c4',
      roof: { type: 'flat', parapet: 0.5, color: '67625c' }
    }
  ],
  parts: [
    { t: 'box', at: [-5,0,40], size: [3.6,17,3.6], color: '9a7452', slot: 'wall', deg: 0 },
    { t: 'box', at: [-5,17,40], size: [4,0.4,4], color: 'd9d3c4', slot: 'trim', deg: 0 },
    { t: 'box', at: [2,3.4,49], size: [16,0.35,6], color: 'd9d3c4', slot: 'trim', deg: 0 },
    { t: 'box', at: [-5,0,51.6], size: [0.18,3.4,0.18], color: '44464a', slot: 'wall', deg: 0 },
    { t: 'box', at: [2,0,51.6], size: [0.18,3.4,0.18], color: '44464a', slot: 'wall', deg: 0 },
    { t: 'box', at: [9,0,51.6], size: [0.18,3.4,0.18], color: '44464a', slot: 'wall', deg: 0 },
    { t: 'box', at: [-17,3.2,54.6], size: [9,0.5,1.6], color: '2e2e30', slot: 'wall', deg: 0 },
    { t: 'box', at: [-17,0,55], size: [0.3,3.2,0.3], color: '2e2e30', slot: 'wall', deg: 0 },
    { t: 'door', mass: 0, edge: 0, x: 30, w: 3, h: 3, color: '2c3032' }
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
