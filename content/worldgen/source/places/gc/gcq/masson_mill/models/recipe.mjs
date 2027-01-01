// Masson Mill: Arkwright’s Masson Mill on the Derwent: a red brick mill of five storeys with Venetian windows in the middle bay and a white cupola, a stair tower with a red tank house, later tall red blocks and glazed sheds, and a tall chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'masson_mill',
  title: 'Masson Mill',
  anchor: [-1.56159252,53.11270119],
  heading: -59,
  description: 'Arkwright’s Masson Mill on the Derwent: a red brick mill of five storeys with Venetian windows in the middle bay and a white cupola, a stair tower with a red tank house, later tall red blocks and glazed sheds, and a tall chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 14,
  ground: false,
  tone: { wall: '9a5646', wall2: '8a5648', trim: 'd8cfbc', roof: '57585c', base: '6e4a40', glass: '48545c', door: '4a2c28' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [11.7,-5.1,42.6,14.2,0] },
      h: 16.5,
      floors: 5,
      slot: 'wall2',
      face: { style: 'mill', bay: 2.6, w: 1.2, h: 0.56 },
      base: { h: 0.5 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.35 }
    },
    {
      of: { rect: [36.2,-8.15,6.399999999999999,8.3,0] },
      y: 0.02,
      h: 21,
      floors: 6,
      face: { style: 'mill', bay: 2.4, w: 1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [-33.1,-10.5,47,23,0] },
      h: 19,
      floors: 5,
      face: { style: 'mill', bay: 2.9, w: 1.7, h: 0.66 },
      cornice: 'classical',
      courses: [4],
      pilasters: { bay: 5.8, w: 0.6, d: 0.18 },
      roof: { type: 'flat', parapet: 0.9, coping: 'd8cfbc' }
    },
    {
      of: { rect: [-28.5,7.3,56.8,12.6,0] },
      y: 0.02,
      h: 8.2,
      floors: 2,
      face: { style: 'mill', bay: 2.5, w: 2, h: 0.7 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [9.5,7.7,19.200000000000003,11.4,0] },
      h: 11,
      floors: 3,
      face: { style: 'mill', bay: 2.6, w: 1.4 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [31.6,15.1,25,26.2,0] },
      y: 0.02,
      h: 14,
      floors: 4,
      face: { style: 'mill', bay: 2.8, w: 1.5, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [49.099999999999994,0.15000000000000036,19.4,21.7,0] },
      h: 10.5,
      floors: 3,
      slot: 'wall2',
      face: { style: 'mill', bay: 2.8, w: 1.3 },
      roof: { type: 'hip', pitch: 24 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall2', color: '9c6250', at: [[11.5,0,-12.4,9,17.6,0.5]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e4ddcc',
      at: [[11.5,1.2,-12.72,1.9,2.3,0.14],[9.6,1.2,-12.72,0.95,1.75,0.14],[13.4,1.2,-12.72,0.95,1.75,0.14]]
    },
    {
      t: 'boxes',
      at: [[11.5,1.3499999999999999,-12.83,1.35,1.95,0.08],[9.6,1.3499999999999999,-12.83,0.6,1.4,0.08],[13.4,1.3499999999999999,-12.83,0.6,1.4,0.08]],
      slot: 'glass'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e4ddcc',
      at: [[11.5,4.5,-12.72,1.9,2.3,0.14],[9.6,4.5,-12.72,0.95,1.75,0.14],[13.4,4.5,-12.72,0.95,1.75,0.14]]
    },
    {
      t: 'boxes',
      at: [[11.5,4.65,-12.83,1.35,1.95,0.08],[9.6,4.65,-12.83,0.6,1.4,0.08],[13.4,4.65,-12.83,0.6,1.4,0.08]],
      slot: 'glass'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e4ddcc',
      at: [[11.5,7.8,-12.72,1.9,2.3,0.14],[9.6,7.8,-12.72,0.95,1.75,0.14],[13.4,7.8,-12.72,0.95,1.75,0.14]]
    },
    {
      t: 'boxes',
      at: [[11.5,7.95,-12.83,1.35,1.95,0.08],[9.6,7.95,-12.83,0.6,1.4,0.08],[13.4,7.95,-12.83,0.6,1.4,0.08]],
      slot: 'glass'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e4ddcc',
      at: [[11.5,11.1,-12.72,1.9,2.3,0.14],[9.6,11.1,-12.72,0.95,1.75,0.14],[13.4,11.1,-12.72,0.95,1.75,0.14]]
    },
    {
      t: 'boxes',
      at: [[11.5,11.25,-12.83,1.35,1.95,0.08],[9.6,11.25,-12.83,0.6,1.4,0.08],[13.4,11.25,-12.83,0.6,1.4,0.08]],
      slot: 'glass'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e4ddcc',
      at: [[11.5,14.4,-12.72,1.9,2.3,0.14],[9.6,14.4,-12.72,0.95,1.75,0.14],[13.4,14.4,-12.72,0.95,1.75,0.14]]
    },
    {
      t: 'boxes',
      at: [[11.5,14.55,-12.83,1.35,1.95,0.08],[9.6,14.55,-12.83,0.6,1.4,0.08],[13.4,14.55,-12.83,0.6,1.4,0.08]],
      slot: 'glass'
    },
    { t: 'cupola', at: [11.5,-5], y: 19.6, r: 1.5, drum: 2.4, rise: 1.5, n: 8, color: 'e6e2d6', dome: '6a7076' },
    { t: 'boxes', slot: 'trim', color: '8a3a34', at: [[36.2,22.4,-8.2,4.2,4.2,4.6]] },
    { t: 'boxes', slot: 'trim', color: 'd8cfbc', at: [[36.2,26.6,-8.2,4.8,0.45,5.2]] },
    {
      t: 'turned',
      slot: 'wall',
      at: [50,-5],
      n: 10,
      color: '955a4a',
      layers: [[0,1.6],[33,1.05],[33.1,1.35],[34.6,1.35],[34.7,1.05],[36,1.05]]
    },
    { t: 'door', mass: 0, edge: 2, u: 0.2, w: 1.8, h: 2.8, head: 'round' }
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
